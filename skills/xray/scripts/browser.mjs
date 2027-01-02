import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

const { env, platform } = process, HOMES = {
  darwin: () => ["Google Chrome", "Google Chrome Canary", "Chromium"].map((app) => `/Applications/${app}.app/Contents/MacOS/${app}`),
  linux: () => ["google-chrome-stable", "google-chrome", "chromium", "chromium-browser"].flatMap((name) => ["/usr/bin/", "/usr/local/bin/", "/snap/bin/"].map((folder) => folder + name)),
  win32: () => [env.PROGRAMFILES, env["PROGRAMFILES(X86)"], env.LOCALAPPDATA].filter(Boolean).map((folder) => `${folder}\\Google\\Chrome\\Application\\chrome.exe`),
};

function chromePath() {
  const path = env.CHROME_PATH || (HOMES[platform]?.() ?? []).find((place) => existsSync(place));
  if (!path) throw new Error("Chrome was not found. Set CHROME_PATH to where your browser is.");
  return path;
}

export const nap = (ms) => new Promise((wake) => setTimeout(wake, ms));

export class Browser {
  static async open() {
    const home = mkdtempSync(`${tmpdir()}/xray-shoot-`), flags = ["--headless=new", "--remote-debugging-pipe", `--user-data-dir=${home}`, "--no-first-run", "--hide-scrollbars", "--allow-file-access-from-files", "--ignore-gpu-blocklist", "--enable-unsafe-webgpu", "about:blank"];
    const child = spawn(chromePath(), flags, { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] }), me = new Browser();
    Object.assign(me, { home, child, last: 0, waiting: new Map(), heard: [], session: undefined, over: new Promise((done) => { child.once("exit", done); child.once("error", done); }) });
    me.over.then((why) => { me.gone = `Chrome ${why instanceof Error ? `could not be started (${why.code ?? why.message})` : "stopped by itself"}.`; for (const job of me.waiting.values()) job.fail(new Error(me.gone)); me.waiting.clear(); });
    let text = "";
    child.stdio[4].setEncoding("utf8").on("data", (bit) => {
      const parts = (text + bit).split("\0");
      text = parts.pop();
      for (const part of parts) me.take(JSON.parse(part));
    });
    child.stdio[3].on("error", () => {});
    const { targetInfos } = await me.ask("Target.getTargets"), tab = targetInfos.find((t) => t.type === "page") ?? { targetId: (await me.ask("Target.createTarget", { url: "about:blank" })).targetId };
    me.session = (await me.ask("Target.attachToTarget", { targetId: tab.targetId, flatten: true })).sessionId;
    return me;
  }
  take(message) {
    const job = this.waiting.get(message.id);
    if (job) { this.waiting.delete(message.id); return message.error ? job.fail(new Error(message.error.message)) : job.done(message.result); }
    if (message.method === "Runtime.exceptionThrown") this.heard.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
    if (message.method === "Runtime.consoleAPICalled" && /error|warning|assert/.test(message.params.type)) this.heard.push(`${message.params.type}: ${message.params.args.map((a) => a.value ?? a.description ?? "").join(" ")}`);
    if (message.method === "Log.entryAdded" && message.params.entry.level === "error") this.heard.push(message.params.entry.text);
  }
  ask(method, params = {}) {
    const id = ++this.last;
    return new Promise((done, fail) => {
      if (this.gone) return fail(new Error(this.gone));
      this.waiting.set(id, { done, fail });
      this.child.stdio[3].write(`${JSON.stringify({ id, method, params, sessionId: this.session })}\0`);
    });
  }
  async run(fn, ...args) {
    const { result, exceptionDetails } = await this.ask("Runtime.evaluate", { expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }
  async picture({ x, y, width, height, scale = 1 }) {
    const inView = await this.run((x, y, w, h) => x >= scrollX - 1 && y >= scrollY - 1 && x + w <= scrollX + innerWidth + 1 && y + h <= scrollY + innerHeight + 1, x, y, width, height);
    const { data } = await this.ask("Page.captureScreenshot", { captureBeyondViewport: !inView, clip: { x, y, width, height, scale } });
    return Buffer.from(data, "base64");
  }
  mouse(type, [x, y], held = false) { return this.ask("Input.dispatchMouseEvent", { type, x, y, button: held ? "left" : "none", buttons: held ? 1 : 0, clickCount: type === "mouseMoved" ? 0 : 1 }); }
  async press(name) {
    const signs = { Space: [" ", "Space", 32], Comma: [",", "Comma", 188], Enter: ["\r", "Enter", 13] }, [key, code, number] = signs[name] ?? (name.length === 1 ? [name, /\d/.test(name) ? `Digit${name}` : `Key${name.toUpperCase()}`, name.toUpperCase().charCodeAt(0)] : [name, name, 0]);
    const both = { key: name === "Enter" ? "Enter" : key, code, windowsVirtualKeyCode: number };
    await this.ask("Input.dispatchKeyEvent", { ...both, type: "keyDown", ...(key.length === 1 ? { text: key } : {}) });
    await this.ask("Input.dispatchKeyEvent", { ...both, type: "keyUp" });
  }
  async close() {
    this.child.kill();
    await Promise.race([this.over, nap(2000)]);
    try { rmSync(this.home, { recursive: true, force: true, maxRetries: 4 }); } catch {}
  }
}
