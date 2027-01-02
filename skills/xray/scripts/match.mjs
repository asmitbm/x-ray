import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { beamViewMatrix } from "../kit/beam.mjs";
import { Browser, nap } from "./browser.mjs";
import { describe, solveCamera } from "./camera.mjs";
import { compare } from "./compare.mjs";
import { RECORD, boxOf, checkRecord, cornersOf, primsOf, recordScore } from "./figure.mjs";

const list = (text) => text.split(",").map(Number);
const FLAGS = {
  view: [String, null, "the rest view the picture was taken from, by its name in the build"],
  picture: [String, null, "a real X-ray, CT render or straight-on photograph of the object"],
  "ref-box": [list, null, "x0,y0,x1,y1: the object's outline in the picture, in its pixels"],
  "world-box": [list, null, "x0,y0,x1,y1: the same outline in the model, in millimetres"],
  axes: [(text) => { if (!/^[xyz],[xyz]$/.test(text) || text[0] === text[2]) throw new Error(`--axes takes two letters, such as x,z; got "${text}"`); return text.split(",").map((a) => "xyz".indexOf(a)); }, [0, 1], "the model axes that run across and up the picture"],
  marks: [String, null, "instead of the two boxes: a json file of points you can name in an X-ray taken at an angle or from close by, { marks: [{ name, at: [x, y, z] in mm in the model, px: [u, v] in the picture, check?: true }] }. Works out where the tube stood and draws the figure from there. Six or more, eight are better, at different heights. Optional: flat: true when the film lay flat under the object for this --view; mirrored: true or false"],
  crop: [list, null, "x0,y0,x1,y1: with --marks, compare only this part of the picture, in its pixels"],
  mask: [(text) => text.split(";").map(list), [], "x0,y0,x1,y1;…: places to leave out, in the picture's pixels: things that are not part of the object"],
  tile: [Number, 0, "size of a compared tile in mm; a fourteenth of the picture if left out"],
  reach: [Number, 0, "how far in mm to look for a part that sits in the wrong place; a third of a tile if left out"],
  look: [String, "film", "film or depth"],
  without: [(text) => text.split(","), [], "parts to leave out, by id: those the real picture does not show, such as a cord or a cover the scan cut away"],
  spots: [null, false, "also list every small bright spot of the real picture (screws, magnets, contacts) and what the figure has there; for radiographs and CT"],
  out: [String, "match.png", "where to write the comparison sheet"],
  ...RECORD,
};
const want = Object.fromEntries(Object.entries(FLAGS).map(([name, [, fallback]]) => [name, fallback])), rest = [], argv = process.argv.slice(2);
while (argv.length) { const word = argv.shift(), flag = word.startsWith("--") && FLAGS[word.slice(2)]; if (flag) want[word.slice(2)] = flag[0] ? flag[0](argv.shift()) : true; else rest.push(word); }
if (!rest[0] || !want.picture || !(want.marks || (want["ref-box"] && want["world-box"]))) {
  console.log(`node scripts/match.mjs <page.html> --picture <file> --ref-box … --world-box …\nnode scripts/match.mjs <page.html> --picture <file> --marks <file>\n\n${Object.entries(FLAGS).map(([name, [, , says]]) => `  --${name.padEnd(10)} ${says}`).join("\n")}`);
  process.exit(1);
}

checkRecord(want);

const LEVEL = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
let page = resolve(rest[0]), spare = null;
if (want.without.length) {
  const html = readFileSync(page, "utf8"), names = new Set([...html.matchAll(/"part":"([^"]+)"/g)].map((m) => m[1])), strange = want.without.filter((id) => !names.has(id));
  if (strange.length) throw new Error(`no part called ${strange.join(", ")}`);
  if (!html.includes("prims: PRIMS")) throw new Error("--without needs a page that mounts PRIMS");
  spare = mkdtempSync(join(tmpdir(), "xray-match-"));
  page = join(spare, "page.html");
  writeFileSync(page, html.replace("prims: PRIMS", () => `prims: PRIMS.filter((q) => !${JSON.stringify(want.without)}.includes(q.part))`));
}
const kind = extname(want.picture).slice(1).toLowerCase().replace("jpg", "jpeg"), url = `data:image/${kind};base64,${readFileSync(resolve(want.picture)).toString("base64")}`;
const tab = await Browser.open();

async function aimed() {
  const given = JSON.parse(readFileSync(resolve(want.marks), "utf8"));
  const size = await tab.run(async (src) => { const image = new Image(); image.src = src; await image.decode(); return [image.naturalWidth, image.naturalHeight]; }, url);
  if (given.flat && !want.view) throw new Error("flat: true needs --view, the side the film lay under");
  const cam = solveCamera({ marks: given.marks, size, middle: given.middle ?? null, focal: given.focal ?? null, film: true, hold: given.flat ? beamViewMatrix(want.view) : null, mirrored: given.mirrored ?? null });
  const [first, ...more] = describe(cam, { focal: given.focal, eye: "tube" });
  console.log(`tube · ${first}${cam.mirrored ? " · the picture is mirrored" : ""}`);
  for (const line of more) console.log(line);
  if (cam.other !== undefined && cam.other < cam.cost * 1.5 + cam.used.length * 0.5) console.log("  the marks fit almost as well with the tube on the far side and the picture mirrored: add marks at other heights, or say mirrored: true or false");
  const spots = cornersOf(boxOf(primsOf(resolve(rest[0]), want.without))).map(cam.seen), least = (k) => Math.min(...spots.map((s) => s[k])), most = (k) => Math.max(...spots.map((s) => s[k])), rim = 0.02 * Math.max(most(0) - least(0), most(1) - least(1));
  const crop = want.crop ?? [Math.max(0, least(0) - rim), Math.max(0, least(1) - rim), Math.min(size[0], most(0) + rim), Math.min(size[1], most(1) + rim)];
  if (crop[2] - crop[0] < 8 || crop[3] - crop[1] < 8) throw new Error("the figure falls outside the picture: check the marks");
  const [r0, r1, r2] = cam.turn, away = cam.far(cam.centre), plane = dot(r2, cam.centre), foot = [dot(r0, cam.eye), dot(r1, cam.eye)];
  const on = (u, v) => { const down = (v - cam.middle[1]) / (cam.focal * (1 + cam.stretch)), across = ((cam.mirrored ? size[0] - u : u) - cam.middle[0]) / cam.focal - cam.slant * down; return [foot[0] + across * away, foot[1] + down * away]; };
  const o = on(0, 0), a = on(1, 0), b = on(0, 1), map = [a[0] - o[0], b[0] - o[0], o[0], a[1] - o[1], b[1] - o[1], o[1]];
  const ends = [on(crop[0], crop[1]), on(crop[2], crop[1]), on(crop[0], crop[3]), on(crop[2], crop[3])], to = [Math.min, Math.max].flatMap((pick) => [0, 1].map((k) => pick(...ends.map((p) => p[k]))));
  return { camera: { rows: cam.turn, tube: cam.eye, plane, box: to }, map, to, place: (p) => [0, 1, 2].map((k) => r0[k] * p[0] + r1[k] * p[1] + r2[k] * plane), step: (m) => [0, 1, 2].map((k) => r0[k] * m[0] + r1[k] * m[1]) };
}

try {
  await Promise.all(["Page", "Runtime", "Log"].map((domain) => tab.ask(`${domain}.enable`)));
  await tab.ask("Emulation.setDeviceMetricsOverride", { width: 1500, height: 1400, deviceScaleFactor: 2, mobile: false });
  await tab.ask("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await tab.ask("Page.navigate", { url: pathToFileURL(page).href });
  const until = async (test, most = 40000) => { for (const late = Date.now() + most; Date.now() < late; await nap(80)) if (await tab.run(test).catch(() => false)) return true; return false; };
  await until(() => document.readyState === "complete" && !!document.querySelector(".xr-stage[data-ready]"));
  const aim = want.marks ? await aimed() : null;
  const known = await tab.run((view, look, camera) => {
    const stage = document.querySelector(".xr-stage"), button = [...document.querySelectorAll(".xr-view")].find((b) => b.dataset.view === view);
    if (view && !button && document.querySelectorAll(".xr-view").length) return [...document.querySelectorAll(".xr-view")].map((b) => b.dataset.view);
    stage.__parallel = true; stage.__camera = camera; button?.click(); document.querySelector(`.xr-look[data-look="${look}"]`)?.click(); document.querySelector('.xr-pal[data-palette="bone"]')?.click(); dispatchEvent(new Event("resize")); return null;
  }, want.view, want.look, aim?.camera ?? null);
  if (known) throw new Error(`no view called ${want.view}; this figure has ${known.join(", ")}`);
  await nap(300);
  await until(() => !document.querySelector(".xr-stage:not([data-settled])"));
  const spot = await tab.run(() => { const c = document.querySelector(".xr-canvas"); c.scrollIntoView({ block: "center", behavior: "instant" }); const r = c.getBoundingClientRect(), s = document.querySelector(".xr-stage").__beamState; return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height, state: { rows: s.rows, scale: s.scale, offset: s.offset, w: s.w, h: s.h } }; });
  if (aim && aim.camera.rows.flat().some((v, i) => Math.abs(v - spot.state.rows.flat()[i]) > 1e-6)) throw new Error("this page was built before --marks existed: build it again");
  await nap(150);
  const shot = await tab.picture(spot), to = aim?.to ?? want["world-box"];
  const long = Math.max(Math.abs(to[2] - to[0]), Math.abs(to[3] - to[1])), tile = want.tile || long / 14;
  const got = await tab.run(compare, { shot: `data:image/png;base64,${shot.toString("base64")}`, url, state: aim ? { ...spot.state, rows: LEVEL } : spot.state, map: aim?.map, from: want["ref-box"], to, axes: aim ? [0, 1] : want.axes, tile, reach: want.reach || tile / 3, spots: want.spots, mask: want.mask });
  mkdirSync(dirname(resolve(want.out)), { recursive: true });
  writeFileSync(want.out, Buffer.from(got.sheet.split(",")[1], "base64"));
  const seen = got.tiles.filter((t) => t.kind !== "empty"), count = (kind) => seen.filter((t) => t.kind === kind).length, offs = seen.filter((t) => t.best > 0.35).map((t) => t.off).sort((a, b) => a - b);
  const at = (t) => `(${(aim ? aim.place(t.at) : t.at).map((v) => v.toFixed(1)).join(", ")})`, by = (t) => (aim ? aim.step(t.move) : t.move).map((v) => (v > 0 ? "+" : "") + v.toFixed(2)).join(", ");
  console.log(`match · ${aim ? "from where the tube stood" : `${want.view ?? "first"} view`} · compared by ${got.how} · likeness ${got.whole.toFixed(2)} · ${Math.round((100 * count("good")) / Math.max(1, seen.length))}% of ${seen.length} tiles of ${tile.toFixed(1)} mm agree · middle offset ${(offs[Math.floor(offs.length / 2)] ?? 0).toFixed(2)} mm`);
  if (aim) console.log("  places are x, y, z on the level through the middle of the marks; a part higher or lower lies on the line from there to the tube");
  if (count("burnt")) console.log(`  burnt · ${count("burnt")} · the real picture is solid black or white there, so nobody can judge them; without them ${Math.round((100 * count("good")) / Math.max(1, seen.length - count("burnt")))}% agree`);
  for (const [kind, says] of [["missing", "in the real picture, not in the figure"], ["extra", "in the figure, not in the real picture"], ["wrong", "something else is there"]]) if (count(kind)) console.log(`  ${kind} · ${count(kind)} · ${says}: ${seen.filter((t) => t.kind === kind).slice(0, 24).map(at).join(" ")}`);
  if (count("moved")) console.log(`  moved · ${count("moved")} · there, but off by: ${seen.filter((t) => t.kind === "moved").sort((a, b) => b.off - a.off).slice(0, 24).map((t) => `${at(t)} by ${by(t)}`).join(" · ")}`);
  if (got.dots) {
    const lost = got.dots.filter((d) => d.kind === "missing").sort((a, b) => b.bright - a.bright), off = got.dots.filter((d) => d.kind === "moved");
    console.log(`spots · ${got.dots.length} small bright spots in the real picture · ${got.dots.length - lost.length - off.length} have a part under them · ${off.length} have one close by · ${lost.length} have nothing`);
    if (lost.length) console.log(`  nothing at: ${lost.slice(0, 40).map((d) => `${at(d)} r${d.r.toFixed(1)}`).join(" · ")}${lost.length > 40 ? ` · and ${lost.length - 40} more` : ""}`);
    if (off.length) console.log(`  close by: ${off.sort((a, b) => b.off - a.off).slice(0, 24).map((d) => `${at(d)} by ${d.off.toFixed(2)}`).join(" · ")}`);
  }
  console.log(`wrote ${want.out}`);
  recordScore(want, resolve(rest[0]), { agree: Math.round((100 * count("good")) / Math.max(1, seen.length)), tiles: seen.length, ...(count("burnt") ? { burnt: count("burnt") } : {}) });
  if (tab.heard.length) console.log(`page errors:\n${[...new Set(tab.heard)].join("\n")}`);
} finally { await tab.close(); if (spare) rmSync(spare, { recursive: true, force: true }); }
process.exit(0);
