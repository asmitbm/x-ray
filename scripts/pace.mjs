import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { Browser, nap } from "./browser.mjs";

const FLAGS = { width: 1440, height: 1000, scale: 2, least: 57, late: 0.04, hold: 5, sway: 14, rest: 10, tries: 2 }, argv = process.argv.slice(2), pages = [], want = { ...FLAGS };
while (argv.length) { const word = argv.shift(); if (word === "--help") { console.log(`node scripts/pace.mjs page.html [more pages] ${Object.entries(FLAGS).map(([k, v]) => `[--${k} ${v}]`).join(" ")}\nCounts the pictures a page really draws each second while it rocks, turns and comes apart, in both looks.\nFails under --least pictures a second, with more than --late of them arriving late, or if the figure is still working --rest seconds after it stopped.`); process.exit(0); } if (word.startsWith("--")) want[word.slice(2)] = Number(argv.shift()); else pages.push(word); }
if (!pages.length) { console.error("pace: give it a built page, as in node scripts/pace.mjs examples/omega-speedmaster/omega-speedmaster.html"); process.exit(2); }

const HOOK = `window.__ticks=[];{const beat=(t)=>{__ticks.push(t);if(__ticks.length>240)__ticks.shift();requestAnimationFrame(beat)};requestAnimationFrame(beat)}`;

const sh = promisify(execFile);
async function others(home) {
  if (process.platform !== "darwin") return null;
  try {
    const [cards, procs] = await Promise.all([sh("ioreg", ["-r", "-c", "AGXDeviceUserClient", "-l", "-w", "0"], { maxBuffer: 2e8 }), sh("ps", ["-axo", "pid=,command="], { maxBuffer: 2e8 })]);
    const mine = new Set(procs.stdout.split("\n").filter((line) => line.includes(home)).map((line) => line.trim().split(/\s+/)[0])), sum = new Map();
    for (const block of cards.stdout.split("+-o ")) {
      const who = block.match(/"IOUserClientCreator" = "pid (\d+), ([^"]*)"/);
      if (!who || mine.has(who[1])) continue;
      let time = 0;
      for (const m of block.matchAll(/"accumulatedGPUTime"=(\d+)/g)) time += Number(m[1]);
      sum.set(who[2], (sum.get(who[2]) ?? 0) + time);
    }
    return { sum, at: Date.now() };
  } catch { return null; }
}
function crowd(before, after) {
  if (!before || !after) return null;
  const busy = [...after.sum].map(([name, time]) => [name, (time - (before.sum.get(name) ?? time)) / 1e6 / (after.at - before.at)]).sort((a, b) => b[1] - a[1])[0];
  return busy && busy[1] > 0.12 ? `${busy[0]} was using ${(busy[1] * 100).toFixed(0)}% of the graphics card` : null;
}

async function measure(file) {
  let tab;
  try { tab = await Browser.open(); } catch (error) { return { skipped: error.message }; }
  try {
    await Promise.all(["Page", "Runtime"].map((domain) => tab.ask(`${domain}.enable`)));
    await tab.ask("Emulation.setDeviceMetricsOverride", { width: want.width, height: want.height, deviceScaleFactor: want.scale, mobile: false });
    await tab.ask("Page.addScriptToEvaluateOnNewDocument", { source: HOOK });
    await tab.ask("Page.navigate", { url: pathToFileURL(resolve(file)).href });
    let beam = null;
    for (let n = 0; n < 300 && !beam; n++) { await nap(50); beam = await tab.run(() => document.querySelector(".xr-stage")?.dataset.beam ?? null).catch(() => null); }
    const from = Date.now(), card = await tab.run(async () => { const a = await navigator.gpu?.requestAdapter?.(); return a ? { name: [a.info?.vendor, a.info?.architecture, a.info?.description].filter(Boolean).join(" "), soft: !!(a.isFallbackAdapter ?? a.info?.isFallbackAdapter) } : null; }).catch(() => null);
    if (beam !== "webgpu" || !card || card.soft || /swiftshader|llvmpipe|software/i.test(card.name)) return { skipped: `no graphics card to time it on (${beam ?? "the figure never started"}${card ? `, ${card.name}` : ""})` };
    const box = await tab.run(() => { const stage = document.querySelector(".xr-stage"); stage.scrollIntoView({ block: "center" }); stage.__moved = []; const r = stage.getBoundingClientRect(), c = stage.querySelector("canvas"); return { x: r.left + r.width / 2, y: r.top + r.height / 2, edge: [r.left + 3, r.top + 3], w: Math.round(r.width), h: Math.round(r.height), drawn: c.width / r.width, apart: !!document.querySelector("[data-apart]"), views: document.querySelectorAll(".xr-view[data-view]").length, depth: !!document.querySelector('[data-look="depth"]') }; });
    const before = await others(tab.home), at = [box.x, box.y], rows = [], restless = []; let beats = 0; const settle = async (after) => { const t0 = Date.now(); await nap(250); while (!(await tab.run(() => document.querySelector(".xr-stage").hasAttribute("data-settled")))) { if (Date.now() - t0 > want.rest * 1000) { restless.push(after); return; } if (++beats % 16 === 0) await tab.mouse("mouseMoved", [box.edge[0] + (beats / 16) % 2, box.edge[1]]); await nap(50); } };
    const during = async (name, ms, step) => {
      let n = 0, t0 = Date.now();
      while (Date.now() - t0 < 250) { if (step) await step(n++); await nap(6); }
      await tab.run(() => { document.querySelector(".xr-stage").__moved.length = 0; }); t0 = Date.now();
      while (Date.now() - t0 < ms) { if (step) await step(n++); await nap(step ? 6 : 25); }
      const got = await tab.run(() => { const gaps = __ticks.slice(1).map((v, k) => v - __ticks[k]).sort((a, b) => a - b); return { drawn: document.querySelector(".xr-stage").__moved.slice(), period: gaps[gaps.length >> 1] ?? 16.7 }; });
      const gaps = got.drawn.slice(1).map((v, k) => v - got.drawn[k]), aim = Math.min(60, 1000 / got.period), span = got.drawn.length > 1 ? got.drawn.at(-1) - got.drawn[0] : 0;
      rows.push({ name, rate: span ? (gaps.length * 1000) / span : 0, late: gaps.length ? gaps.filter((g) => g > 1300 / aim).length / gaps.length : 1, aim });
    };
    const turn = async (name) => { await tab.mouse("mousePressed", at, true); await during(name, 1300, (n) => tab.mouse("mouseMoved", [box.x + 0.3 * box.w * Math.sin(n / 26), box.y + 0.08 * box.h * Math.sin(n / 37)], true)); await tab.mouse("mouseReleased", at, true); await tab.mouse("mouseMoved", box.edge); };
    const apart = () => tab.run(() => document.querySelector("[data-apart]").click());
    await nap(Math.max(0, (want.hold + want.sway / 4 - 1.95) * 1000 - (Date.now() - from)));
    if (await tab.run(() => !matchMedia("(prefers-reduced-motion: reduce)").matches)) await during("rocking, slowing down", 1400);
    await tab.mouse("mouseMoved", at); await tab.mouse("mouseMoved", box.edge); await settle("the rocking");
    for (const look of box.depth ? ["film", "depth"] : ["film"]) {
      const said = look === "film" ? "X-ray" : "Depth";
      if (look === "depth") { await tab.run(() => document.querySelector('[data-look="depth"]').click()); await settle("changing to Depth"); }
      await turn(`turning, ${said}`); await settle(`a turn, ${said}`);
      if (box.views > 1) { for (const n of [1, 0]) { await tab.run((n) => document.querySelectorAll(".xr-view[data-view]")[n].click(), n); await during(`changing view, ${said}`, 1900); await settle(`a change of view, ${said}`); } rows.splice(-2, 2, rows.at(-2).late > rows.at(-1).late ? rows.at(-2) : rows.at(-1)); }
      if (box.apart) { await apart(); await during(`coming apart, ${said}`, 900); await settle(`coming apart, ${said}`); await turn(`turning apart, ${said}`); await apart(); await during(`going together, ${said}`, 900); await settle(`going together, ${said}`); }
    }
    return { card: card.name, box, rows, restless, crowd: crowd(before, await others(tab.home)), heard: [...new Set(tab.heard)].slice(0, 3) };
  } finally { await tab.close(); }
}

let failed = false;
for (const page of pages) {
  const name = basename(page, ".html");
  if (!existsSync(page)) { console.log(`${name}: no such page`); failed = true; continue; }
  let best = null, bad = [];
  for (let n = 0; n < want.tries; n++) {
    const got = await measure(page);
    if (got.skipped) { best = got; break; }
    best = best ? { ...got, rows: got.rows.map((row, k) => (best.rows[k] && best.rows[k].rate - 60 * best.rows[k].late > row.rate - 60 * row.late ? best.rows[k] : row)) } : got;
    bad = best.rows.filter((row) => row.rate < Math.min(want.least, row.aim * 0.95) || row.late > want.late);
    if (!bad.length && !got.restless.length) break;
  }
  if (best.crowd && (bad.length || best.restless.length)) best = { skipped: `${best.crowd}, so the times mean nothing. Run it again when the card is free.` };
  if (best.skipped) { console.log(`${name}: pace not measured: ${best.skipped}`); continue; }
  if (!best.rows.some((row) => row.rate)) { console.log(`${name}: pace not measured: the page was built with an older kit. Build it again.`); failed = true; continue; }
  console.log(`${name} · ${best.card} · film ${best.box.w}×${best.box.h} drawn at ${best.box.drawn.toFixed(2)}×`);
  for (const row of best.rows) console.log(`   ${row.name.padEnd(24)} ${row.rate.toFixed(0).padStart(3)} pictures a second · ${(row.late * 100).toFixed(0).padStart(2)}% late${bad.includes(row) ? "   ← too slow" : ""}`);
  if (best.box.drawn < Math.min(2, want.scale) - 0.05) { console.log(`   pace failed: the film is drawn at ${best.box.drawn.toFixed(2)}× on a ${want.scale}× screen. Speed is not bought with resolution.`); failed = true; }
  if (best.restless.length) { console.log(`   pace failed: never came to rest within ${want.rest} s after ${best.restless.join("; ")}`); failed = true; }
  if (best.heard.length) console.log(`   the page said: ${best.heard.join(" | ")}`);
  if (bad.length) { console.log(`   pace failed: ${bad.map((row) => row.name).join("; ")}. Find the pass that costs it (references/vgpu.md, section 5); never drop a part for it.`); failed = true; }
  else if (best.box.drawn >= Math.min(2, want.scale) - 0.05 && !best.restless.length) console.log("   pace passed");
}
process.exit(failed ? 1 : 0);
