import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SKILL = join(dirname(fileURLToPath(import.meta.url)), ".."), argv = process.argv.slice(2), want = { to: ".", saw: null }, words = [];
while (argv.length) { const word = argv.shift(); if (word === "--to" || word === "--saw") want[word.slice(2)] = argv.shift(); else words.push(word); }
const asked = words.join(" "), here = resolve(want.to);
if (!asked && !want.saw) { console.log('node scripts/start.mjs "<what the user named>" --to <their folder>\n\nSays whether a finished figure of it ships with the skill, and whether this machine can build a new one.\n\n  --to <folder>   where the work goes; the current folder if left out\n  --saw <number>  the number you read in the picture this script made'); process.exit(1); }

const plain = (text) => ` ${text.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'.]+/g, " ").trim()} `, has = (text, phrase) => text.includes(plain(phrase));
const stamp = (number) => createHash("sha256").update(`xray ${number}`).digest("hex").slice(0, 10), pictureOf = (number) => `xray-look-${stamp(number)}.png`;

if (want.saw) {
  const right = existsSync(join(here, pictureOf(want.saw)));
  for (const file of readdirSync(here).filter((f) => /^xray-look-[0-9a-f]{10}\.png$/.test(f))) if (right) rmSync(join(here, file));
  console.log(right ? "pictures · you can look at them. Go on to the research" : "pictures · that is not the number in the picture. If you cannot open images, stop and tell the user: every step of this skill depends on looking, and a figure nobody looked at is a guess");
  process.exit(right ? 0 : 1);
}

const text = plain(asked), finished = Object.entries(JSON.parse(readFileSync(join(SKILL, "scripts", "finished.json"), "utf8")));
const hit = finished.find(([, f]) => f.also.some((name) => has(text, name)) && !(f.not ?? []).some((name) => has(text, name)));
if (hit) {
  const [slug, f] = hit, page = join(here, `${slug}.html`);
  console.log(`finished · ${f.name} ships with this skill: ${f.exactly}\n`);
  console.log(`Hand this one over. It was measured and corrected over many rounds, and it is the same in every agent. A new one would start from nothing and come out different.\n`);
  console.log(`  node "${join(SKILL, "examples", slug, "build.mjs")}" --to "${here}"          writes ${page}`);
  console.log(`  node "${join(SKILL, "examples", slug, "build.mjs")}" --print --to "${here}"  the light one\n`);
  if (f.known) console.log(`Known fault: ${f.known}\n`);
  console.log("Tell the user it is the finished figure, which version it shows, and what its caption says is estimated. Build a new one only if they want another version or say so; then run this again with that version's full name.");
  process.exit(0);
}
console.log("finished · none of this object. Build it, and start from the nearest one in SKILL.md\n");

const rows = [], say = (ok, name, good, bad) => rows.push({ ok, text: `${ok ? "ok  " : "NO  "} ${name.padEnd(9)} ${ok ? good : bad}` });
const [major, minor] = process.versions.node.split(".").map(Number);
say(major > 20 || (major === 20 && minor >= 10), "Node", process.versions.node, `${process.versions.node}; 20.10 or newer is needed`);

const reach = async (url) => { try { const r = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(8000), headers: { "user-agent": "Mozilla/5.0" } }); return r.status < 500; } catch { return false; } };
const web = (await Promise.all(["https://commons.wikimedia.org/wiki/Main_Page", "https://patents.google.com/", "https://www.ifixit.com/"].map(reach))).filter(Boolean).length;
say(web > 0, "web", `${web} of 3 picture sources answer`, "this shell cannot reach the web, so pictures cannot be downloaded and measured. Ask the user to allow network access before you start");

const number = String(1000 + Math.floor(Math.random() * 9000)), file = join(here, pictureOf(number));
let drawn = false;
try {
  const { Browser, nap } = await import("./browser.mjs"), tab = await Browser.open(), spare = mkdtempSync(join(tmpdir(), "xray-start-")), blank = join(spare, "blank.html");
  writeFileSync(blank, `<!doctype html><title>look</title><body><div style="position:fixed;inset:0;display:grid;place-items:center;background:#0b1016;color:#cfe4f5;font:700 150px ui-monospace,monospace;letter-spacing:.12em">${number}</div>`);
  try {
    await Promise.all(["Page", "Runtime"].map((domain) => tab.ask(`${domain}.enable`)));
    await tab.ask("Emulation.setDeviceMetricsOverride", { width: 640, height: 300, deviceScaleFactor: 1, mobile: false });
    await tab.ask("Page.navigate", { url: pathToFileURL(blank).href });
    for (let n = 0; n < 50 && !(await tab.run(() => document.title === "look" && document.readyState === "complete")); n++) await nap(100);
    const gpu = await tab.run(async () => {
      const adapter = navigator.gpu ? await navigator.gpu.requestAdapter() : null, info = adapter?.info ?? {};
      return { webgpu: !!adapter, slow: !!(info.isFallbackAdapter ?? adapter?.isFallbackAdapter), name: [info.vendor, info.architecture].filter(Boolean).join(" "), webgl: !!document.createElement("canvas").getContext("webgl2") };
    });
    mkdirSync(here, { recursive: true });
    writeFileSync(file, await tab.picture({ x: 0, y: 0, width: 640, height: 300 }));
    drawn = true;
    say(true, "Chrome", "opens and takes pictures", "");
    say(gpu.webgpu, "WebGPU", `${gpu.name || "yes"}${gpu.slow ? ", in software, so the pace check means nothing here" : ""}`, gpu.webgl ? "missing. Pictures will come from the WebGL fallback and Depth cannot be checked. Go on, and say so when you deliver" : "missing, and WebGL too. Nothing can be rendered here: stop and tell the user");
  } finally { await tab.close(); rmSync(spare, { recursive: true, force: true }); }
} catch (error) { say(false, "Chrome", "", `${error.message.split("\n")[0]} Without it you cannot see the figure. Ask the user to install Chrome or to allow you to start it`); }

console.log(rows.map((r) => r.text).join("\n"));
if (drawn) console.log(`\nNow open ${file}, read the number in it, and run:\n  node "${fileURLToPath(import.meta.url)}" --saw <number> --to "${here}"`);
process.exit(rows.some((r) => !r.ok) ? 1 : 0);
