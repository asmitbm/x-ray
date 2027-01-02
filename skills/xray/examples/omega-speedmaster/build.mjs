import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import * as p from "../../kit/parts.mjs";
import { CASE, casePlan } from "./case.mjs";
import { measure, weigh } from "./measure.mjs";
import { round } from "./shapes.mjs";
import { buildWatch } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 560, HEIGHT = 640;
const KV = 96;
const TUNE = { sharpen: 1.1 };

const SOURCES = [
  { label: "Omega, Technical Guide calibre 1861A (TG-19-C-041-FDE, 2006): the labelled map of both sides of the movement, a vector drawing with every lever and bridge drawn in full; the parts plates and parts list; the exploded drawings; 27 mm, 6.87 mm high, 18 jewels, 21,600 beats an hour, 48 hours", url: "https://www.watchdoctor.biz/wp-content/uploads/2018/04/1861.pdf" },
  { label: "Omega, product sheet and front picture of the Speedmaster Professional 3570.50.00: 42 mm, 48.20 mm lug to lug, 20 mm between the lugs, 13.80 mm thick, 150 g on its bracelet, Hesalite crystal, calibre 1861", url: "https://www.omegawatches.com/media/pdf/watches/product-sheet/ch/en-gb/35705000-en-gb.pdf" },
  { label: "Omega, product sheet of the same watch on a leather strap, 311.33.42.30.01.001: 83 g, used to check the weight", url: "https://www.omegawatches.com/media/pdf/watches/product-sheet/dk/en-gb/31133423001001-en-gb.pdf" },
  { label: "The Naked Watchmaker, a Speedmaster 3570.40 with the same case, movement and bracelet, taken apart: the parts lit from behind, the open back straight on, the movement edge on, the case from seven sides", url: "https://thenakedwatchmaker.com/land-omega-speedmaster-professional" },
  { label: "Omega's CT scan of Eugene Cernan's Speedmaster ST 105.003, four slices through the older calibre 321, in FinanzNews", url: "https://www.finews.com/news/english-news/68329-omega-speedmaster-reference-105003-1965-nasa-rolex-daytona-cosmograph" },
  { label: "The Watch Guy, service photographs of a calibre 861: the dial side straight on, the setting works with their cover off, the barrel and its clover spring", url: "https://watchguy.co.uk/?p=2830" },
  { label: "Wikimedia Commons, Speedmaster from the side: heights of the crystal, bezel, crown and push-buttons", url: "https://commons.wikimedia.org/wiki/File:Side_view_on_Omega_Speedmaster_(cropped).jpg" },
  { label: "Chuck Maddox, case sizes measured on many Speedmasters: 43.5 mm across with the crown", url: "https://www.chronomaddox.com/dimensions_of_selected_ome.html" },
];

const { M, EXPLODE } = buildWatch();
const prims = M.prims;
const LEDGER = JSON.parse(readFileSync(join(HERE, "ledger.json"), "utf8"));
measure(M, LEDGER.traced);
const views = ["above", "below"];
const FLAT = `
const flatten = (prims, up) => prims.flatMap((q) => {
  const turn = (loop) => loop.map(([x, y]) => [x, up * y]), loops = (set) => (Array.isArray(set[0][0]) ? set : [set]), tag = { part: q.part, label: q.label, material: q.material, only: [up < 0 ? "above" : "below"] };
  if (q.kind === "outline" && q.view === "top") return [{ ...q, ...tag, points: loops(q.points).map(turn) }];
  if (q.kind === "outline") { const ys = q.points[0].map((c) => c[0]), zs = q.points[0].map((c) => -c[1]), lo = Math.min, hi = Math.max; return [{ kind: "box", at: [q.z, (lo(...ys) + hi(...ys)) / 2, (lo(...zs) + hi(...zs)) / 2], size: [q.thickness, hi(...ys) - lo(...ys), hi(...zs) - lo(...zs)], ...tag }]; }
  if (q.kind === "shell") return [{ kind: "outline", points: loops(q.faces.top.outline).map(turn), thickness: 3.6, smooth: false, ...tag }];
  return up < 0 ? [q] : [];
});
`;
const flatten = new Function(`${FLAT}return flatten;`)();
const still = [...flatten(prims, -1), ...flatten(prims, 1)];
const HANDED = [
  { view: "above", what: "the crown", a: [22, 0, -2.55], b: [0, 0, -2.55], side: "right", near: { what: "the crystal", at: [0, 0, 5.4], than: [0, 0, -8.2], behind: "the case back" }, source: "Omega's product picture of the 3570.50.00: crown at 3 o'clock on the right, running seconds on the left" },
  { view: "below", what: "the crown", a: [22, 0, -2.55], b: [0, 0, -2.55], side: "right", near: { what: "the case back", at: [0, 0, -8.2], than: [0, 0, 5.4], behind: "the crystal" }, source: "The Naked Watchmaker's photograph of the open back, turned so that 12 o'clock is at the foot" },
  { view: "below", what: "the balance", a: [-1.96, 7.4, -3], b: [2.9, -6.02, -2], side: "below", near: { what: "the chronograph bridge", at: [4.6, 5, -6.8], than: [2, 3, -1.1], behind: "the minute wheel" }, source: "The Naked Watchmaker's photograph of the open back, turned so that 12 o'clock is at the foot" },
];
const MECHANICS = { chains: [
  { name: "winding", parts: ["crown", "stem-1106", "winding-pinion-1108", "crown-wheel-1101", "ratchet-1100", "barrel-arbor-1204", "mainspring-1208", "barrel-1200"] },
  { name: "going train", parts: ["barrel-1200", "centre-wheel-1224", "third-wheel-1240", "fourth-wheel-1243", "escape-wheel-1305", "pallet-fork-1316", "balance-1327", "hairspring", "index-1332", "balance-cock-1030"] },
  { name: "chronograph seconds", parts: ["fourth-wheel-1243", "driving-wheel-1710", "coupling-wheel-1712", "runner-1705", "chronograph-hand"] },
  { name: "chronograph minutes", parts: ["runner-1705", "intermediate-1714", "minute-runner-1708", "register-hands"] },
  { name: "chronograph hours", parts: ["barrel-1200", "hour-drive-1791", "hour-runner-1788", "register-hands"] },
  { name: "start and stop", parts: ["push-buttons", "push-pieces", "operating-lever-1720", "connecting-lever-1840", "cams-1843", "cam-jumper-1845"] },
  { name: "reset", parts: ["push-buttons", "push-pieces", "hour-hammer-1783", "hour-spring-1794"] },
  { name: "setting", parts: ["crown", "stem-1106", "sliding-pinion-1107", "setting-wheels-1113", "minute-wheel-1246", "hour-wheel-1231", "hour-hand"] },
  { name: "minute hand", parts: ["minute-wheel-1246", "cannon-pinion-1218", "minute-hand"] },
] };
const skin = (outline, from, to) => ({ ...p.shell({ top: { outline, depth: to - from, from, smooth: false, fillet: 0.2 } }, 0.4, "steel"), part: "envelope", label: "envelope" });
const ENVELOPE = [skin(casePlan().map(([x, y]) => [Math.abs(x) > 10.2 ? x * 1.025 : x * 0.97, y * 1.02]), CASE.back - 0.6, CASE.apex + 0.6), skin(round(0, 0, CASE.bezel + 0.6, 160), CASE.back - 0.6, CASE.apex + 0.6)];
const BRACELET = ["end-links", "outer-links", "centre-links", "bracelet-pins", "spring-bars"];
if (process.argv.includes("--audit")) {
  const weight = weigh(prims, BRACELET, 63);
  console.log(weight.text);
  if (!weight.ok) process.exitCode = 1;
  A.auditOrExit(prims, {
    shows: [{ what: "the crown", part: "crown", of: ["crown", "stem-1106"], view: "above" }, { what: "the two push-buttons of the chronograph", part: "push-buttons", of: ["push-buttons"], view: "above" }],
    judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
    view: views, kv: KV, sources: SOURCES, handed: HANDED, mechanics: MECHANICS, wiring: { none: "the calibre 1861 is wound by hand and wholly mechanical: no battery, no electronics, no wire" },
    inventory: JSON.parse(readFileSync(join(HERE, "inventory.json"), "utf8")), ledger: LEDGER, marks: M.marks, parts: M.parts, explode: EXPLODE, size: [41.8, 48.2, 13.8],
    envelope: ENVELOPE, allow: Object.fromEntries(Object.keys(LEDGER.faint).map((id) => [id, true])), outside: ["crown", "stem-1106", "push-buttons", "case-tubes", "seals", ...BRACELET], ground: ["case-middle"], free: ["register-hands", ...BRACELET], seated: [["case-middle", "case-tubes"]],
    silhouette: { ...JSON.parse(readFileSync(join(HERE, "outline.json"), "utf8")), source: "The Naked Watchmaker's photographs of the 3570.40, the same case and movement" },
    tone: { views },
  });
  if (!weight.ok) process.exit(1);
}
const fits = k.fitViews(still, views, WIDTH, HEIGHT, 14);
const initial = k.render(still, { view: views[0], kv: KV, fit: fits[views[0]] });
const label = "An X-ray of an Omega Speedmaster Professional 3570.50.00 seen through its dial, with the crown on the right. The steel case, bezel and case back make a bright ring; the lugs and the bracelet run up and down from it. Inside the ring lies the hand-wound calibre 1861: the balance and its hairspring near 12, the coiled mainspring in its barrel near 5, the train of wheels between them, and over them the levers, cams, springs and wheels of the chronograph. Tap to take it apart.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });
const live = `${FLAT}
const plain = new URLSearchParams(location.search).get("engine") === "svg" || !(navigator.gpu || document.createElement("canvas").getContext("webgl2"));
const PRIMS = ${k.packPrims(prims)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: plain ? [...flatten(PRIMS, -1), ...flatten(PRIMS, 1)] : PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  riso: { paper: "sky", parts: ["balance-1327", "hairspring", "balance-cock-1030"] },
  fig: "Fig 3",
  title: "Omega Speedmaster",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: "This is an Omega Speedmaster Professional, reference 3570.50.00, with its hand-wound calibre 1861. The bracelet is cut off after three rows of links on each side. Every lever, bridge and spring of the movement was traced from Omega's own service drawing. We then laid the model over straight photographs of both sides, and nearly all the parts we could compare lie within 0.2 mm of their place. The teeth of most wheels were counted on photographs. The outside was fitted to seven photographs of the same case and lies 0.1 to 0.4 mm from them on average. We found no radiograph of a 1861. Omega has published CT slices of its older sister, the calibre 321; cut at the same heights, six wheels that both share lie within 0.25 mm of where the scan shows them. Some things are estimated: the heights of the wheels between the bridges, to about 0.2 mm; the number of turns in the mainspring and the hairspring; the teeth of the fourth wheel, the chronograph runner and the hour-counter drive, worked out from the gearing; the thickness of the dial and the crystal; the inside of the push-buttons and the links; and how the bracelet hangs. The watch shows 10:08 and the chronograph is stopped at 37 seconds. Below shows it from the back, with 12 o'clock at the foot.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of an Omega Speedmaster: tap or press Space to take it apart, drag to turn it, arrow keys change the tube voltage" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});
const file = theme === "print" ? "omega-speedmaster-print.html" : "omega-speedmaster.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Omega Speedmaster, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
