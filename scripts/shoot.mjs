import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Browser, nap } from "./browser.mjs";

const list = (text) => text.split(",").map(Number), words = (text) => text.split(",");
const FLAGS = {
  out: [String, "shot.png", "where to write the picture"],
  width: [Number, 1440, "window width in CSS pixels; 390 is a phone"],
  height: [Number, 1000, "window height"],
  scale: [Number, 2, "device pixels per CSS pixel"],
  theme: [String, null, "dark or light, as the system would report it"],
  reduced: [null, false, "report that the reader prefers reduced motion"],
  wait: [Number, 2500, "milliseconds between the figure being ready and the first action"],
  settle: [Number, 0, "wait until the figure has finished developing, for at most this many milliseconds; use it with --reduced, or the idle tour never ends"],
  select: [String, ".xr-plate", "the element to frame; the whole page if it is missing"],
  zoom: [list, null, "x,y,w,h inside that element: frame only this part"],
  "zoom-scale": [Number, 4, "device pixels per CSS pixel for --zoom"],
  hover: [list, null, "fx,fy: rest the pointer at this fraction of the element"],
  drag: [list, null, "fx,fy,gx,gy: press at one fraction, drag to another"],
  hold: [null, false, "keep the button down for the shot, to check that motion is sharp"],
  assembly: [String, null, "click this assembly in the parts list first"],
  apart: [null, false, "take the figure apart first (the same as --key Space)"],
  key: [words, [], "keys to press on the figure, such as v,End,Space; write Comma for a comma"],
  "after-keys": [Number, 1200, "milliseconds to wait after the last key; 0 catches the movement"],
  scroll: [Number, null, "scroll the page this far, in CSS pixels, before the shot"],
  times: [list, [], "more shots this many milliseconds after the first, saved as name-<ms>.png"],
  overlay: [String, null, "lay this picture over the beam, placed by the two boxes below"],
  "ref-box": [list, null, "x0,y0,x1,y1: the object's outline in the picture, in its pixels"],
  "world-box": [list, null, "x0,y0,x1,y1: the same outline in the model, in millimetres"],
  axes: [(text) => words(text).map((a) => "xyz".indexOf(a)), [0, 1], "the model axes that run across and up the picture"],
  alpha: [Number, 0.5, "how strongly the overlay shows"],
};

function read(argv) {
  const want = Object.fromEntries(Object.entries(FLAGS).map(([name, [, fallback]]) => [name, fallback])), rest = [];
  while (argv.length) {
    const word = argv.shift(), flag = word.startsWith("--") ? FLAGS[word.slice(2)] : null;
    if (!word.startsWith("--")) rest.push(word);
    else if (!flag) throw new Error(`unknown option ${word}`);
    else want[word.slice(2)] = flag[0] ? flag[0](argv.shift()) : true;
  }
  return { page: rest[0], want };
}

const frame = (selector) => {
  const node = document.querySelector(selector) ?? document.querySelector("svg") ?? document.body;
  node.scrollIntoView({ block: "center", behavior: "instant" });
  const { left, top, width, height } = node.getBoundingClientRect();
  return { left, top, width, height, pageX: left + scrollX, pageY: top + scrollY };
};
const pin = async ({ url, from, to, axes: [across, up], alpha }) => {
  const stage = document.querySelector(".xr-stage"), view = stage?.__beamState, canvas = stage?.querySelector("canvas");
  if (!view || !canvas) return false;
  const picture = new Image(), sheet = document.createElement("canvas"), pen = sheet.getContext("2d");
  picture.src = url;
  await picture.decode();
  [sheet.width, sheet.height] = [canvas.width, canvas.height];
  const step = [(to[2] - to[0]) / (from[2] - from[0]), (to[3] - to[1]) / (from[3] - from[1])], start = [to[0] - from[0] * step[0], to[1] - from[1] * step[1]];
  const [a, b] = [0, 1].map((row) => [view.rows[row][across] * view.scale, view.rows[row][up] * view.scale]);
  pen.globalAlpha = alpha;
  pen.setTransform(a[0] * step[0], b[0] * step[0], a[1] * step[1], b[1] * step[1], a[0] * start[0] + a[1] * start[1] + view.offset[0], b[0] * start[0] + b[1] * start[1] + view.offset[1]);
  pen.drawImage(picture, 0, 0);
  Object.assign(sheet.style, { position: "absolute", left: `${canvas.offsetLeft}px`, top: `${canvas.offsetTop}px`, width: canvas.style.width, height: canvas.style.height, zIndex: 5, pointerEvents: "none" });
  canvas.parentNode.style.position = "relative";
  canvas.after(sheet);
  return true;
};

const addressOf = (page) => {
  if (/^(https?|file):/.test(page)) return page;
  const cut = existsSync(resolve(page)) ? -1 : page.search(/[?#]/), file = cut < 0 ? page : page.slice(0, cut);
  return pathToFileURL(resolve(file)).href + (cut < 0 ? "" : page.slice(cut));
};

async function shoot(page, want) {
  const tab = await Browser.open();
  try {
    await Promise.all(["Page", "Runtime", "Log"].map((domain) => tab.ask(`${domain}.enable`)));
    const metrics = { width: want.width, height: want.height, deviceScaleFactor: want.scale, mobile: want.width < 600 };
    await tab.ask("Emulation.setDeviceMetricsOverride", metrics);
    const features = [["prefers-color-scheme", want.theme], ["prefers-reduced-motion", want.reduced ? "reduce" : null]].filter(([, value]) => value).map(([name, value]) => ({ name, value }));
    if (features.length) await tab.ask("Emulation.setEmulatedMedia", { features });
    await tab.ask("Page.navigate", { url: addressOf(page) });
    for (const late = Date.now() + 20000; Date.now() < late; await nap(120)) if (await tab.run(() => document.readyState === "complete" && location.href !== "about:blank" && !document.querySelector(".xr-stage:not([data-ready])")).catch(() => false)) break;
    await nap(want.wait);
    if (want.assembly) {
      const found = await tab.run((id) => { const key = document.querySelector(`.xr-assembly-key[data-assembly="${id}"]`); key?.click(); return !!key; }, want.assembly);
      if (!found) console.log(`no assembly called ${want.assembly}`);
      await nap(900);
    }
    const keys = want.apart ? [...want.key, "Space"] : want.key;
    if (keys.length) {
      await tab.run(() => document.querySelector("[tabindex='0']")?.focus());
      for (const name of keys) { await tab.press(name); if (want["after-keys"]) await nap(220); }
      await nap(want["after-keys"]);
    }
    let box = await tab.run(frame, want.select);
    const point = (fx, fy) => [box.left + box.width * fx, box.top + box.height * fy];
    if (want.hover) { await tab.mouse("mouseMoved", point(...want.hover)); await nap(1100); }
    if (want.scroll !== null) await tab.run((y) => scrollTo(0, y), want.scroll);
    if (want.drag) {
      const [from, to] = [point(want.drag[0], want.drag[1]), point(want.drag[2], want.drag[3])];
      await tab.mouse("mouseMoved", from);
      await tab.mouse("mousePressed", from, true);
      for (let i = 1; i <= 24; i++) { await tab.mouse("mouseMoved", from.map((v, k) => v + ((to[k] - v) * i) / 24), true); await nap(20); }
      if (!want.hold) { await tab.mouse("mouseReleased", to, true); await nap(1400); }
    }
    if (want.overlay) {
      await tab.run(() => { const stage = document.querySelector(".xr-stage"); if (stage) stage.__parallel = true; dispatchEvent(new Event("resize")); });
      await nap(1200);
      const kind = extname(want.overlay).slice(1).toLowerCase().replace("jpg", "jpeg");
      if (!(await tab.run(pin, { url: `data:image/${kind};base64,${readFileSync(resolve(want.overlay)).toString("base64")}`, from: want["ref-box"], to: want["world-box"], axes: want.axes, alpha: want.alpha }))) console.log("overlay: this page has no live beam to lay it over");
    }
    const area = (b) => { const [x, y, w, h] = want.zoom ?? [-6, -6, b.width + 12, b.height + 12]; return { x: Math.max(0, b.pageX + x), y: Math.max(0, b.pageY + y), width: w, height: h }; };
    const need = area(await tab.run(frame, want.select)), tall = want.scroll === null && need.height > want.height && need.height < 4000;
    if (want.zoom || tall) await tab.ask("Emulation.setDeviceMetricsOverride", { ...metrics, height: tall ? Math.ceil(need.height) + 24 : want.height, deviceScaleFactor: want.zoom ? want["zoom-scale"] : want.scale });
    if (want.zoom || tall) await nap(300);
    const developing = () => tab.run(() => !!document.querySelector(".xr-stage:not([data-settled])"));
    for (const late = Date.now() + want.settle; Date.now() < late && (await developing()); ) await nap(60);
    box = await tab.run(frame, want.select);
    await nap(want.drag && want.hold ? 0 : 150);
    const take = async (path) => {
      mkdirSync(dirname(resolve(path)), { recursive: true });
      writeFileSync(path, await tab.picture(area(box)));
      console.log(`wrote ${path}${want.settle && (await developing()) ? " · taken before the picture had finished" : ""}`);
    };
    await take(want.out);
    const began = Date.now();
    for (const ms of [...want.times].sort((a, b) => a - b)) { await nap(began + ms - Date.now()); await take(want.out.replace(/(\.\w+)?$/, `-${ms}$1`)); }
    const seen = await tab.run(() => ({ says: document.querySelector("[data-readout]")?.textContent ?? "", wide: document.documentElement.scrollWidth - innerWidth }));
    console.log(`frame ${Math.round(box.width)} by ${Math.round(box.height)} at ${Math.round(box.pageX)},${Math.round(box.pageY)}${seen.says ? ` · reads "${seen.says}"` : ""}${seen.wide > 1 ? ` · PAGE IS ${seen.wide} px TOO WIDE` : ""}`);
    console.log(tab.heard.length ? `page errors:\n${[...new Set(tab.heard)].join("\n")}` : "no page errors");
  } finally { await tab.close(); }
}

const { page, want } = process.argv.includes("--help") ? {} : read(process.argv.slice(2));
if (page) await shoot(page, want);
else console.log(`Take pictures of a figure in headless Chrome.\n\n  node scripts/shoot.mjs <page.html, picture.svg or address> [options]\n\n${Object.entries(FLAGS).map(([name, [, fallback, about]]) => `  --${name.padEnd(12)} ${about}${fallback === null || fallback === false || Array.isArray(fallback) ? "" : ` (${fallback})`}`).join("\n")}`);
