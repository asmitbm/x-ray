import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { M, EXPLODE, ENVELOPE, PLUGS } from "./model.mjs";
import { SOURCES, CAPTION, LABEL } from "./card.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (name) => (existsSync(join(HERE, name)) ? JSON.parse(readFileSync(join(HERE, name), "utf8")) : undefined);
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 720, KV = 90, TUNE = { even: 0.4, thin: 1, edge: 1 }, POSE = { front: { yaw: -0.24, pitch: 0.1 } };
const prims = M.prims, views = ["front", "side", "rear"];

const HANDED = [
  { view: "front", what: "the disk drive", a: [-90, 47, 110], b: [-150, -100, 200], side: "right", near: { what: "the screen", at: [-20, 0, 235], than: [-235, 0, 214], behind: "the tube's socket" }, source: "a photograph of the front: the disk slot is on the right" },
  { view: "front", what: "the picture tube", a: [-20, 0, 235], b: [-90, 47, 110], side: "above", near: { what: "the keyboard socket", at: [-40, 90, 28], than: [-272, 30, 23], behind: "the ports" }, source: "the same photograph: the screen is above the slot, the keyboard socket at the lower right" },
  { view: "side", what: "the screen", a: [-20, 0, 235], b: [-235, 0, 214], side: "right", near: { what: "the power board", at: [-150, -112, 200], than: [-90, 47, 110], behind: "the disk drive" }, source: "the photograph of the left side: the face is on the right" },
  { view: "rear", what: "the mains socket", a: PLUGS["analog.inlet"].at, b: [-270, 100, 23], side: "right", near: { what: "the ports", at: [-272, 0, 23], than: [-20, 0, 235], behind: "the screen" }, source: "the photographs of the rear: switch and mains socket on the right, the sound jack on the left" },
];

const THE_HOUSING_ITSELF = ["bezel-face", "bezel-ribs", "bezel-logo", "rear-shell", "rear-slots", "rear-handle", "rear-ribs", "rear-door", "rear-lock", "rear-screws", "rear-feet"];
const REACH_THROUGH_ITS_OPENINGS = ["analog-brightness", "analog-switch"], FOAM_PADS_PRESSED_ON_ITS_WALL = ["analog-sheet"];
const FUSED_INTO_THE_GLASS = [["tube-button", "tube-cone"], ["tube-pins", "tube-cone"], ["tube-gun", "tube-rods"]];
const ONE_MOULDING = [["bezel-face", "bezel-ribs"], ["rear-shell", "rear-handle"], ["rear-shell", "rear-ribs"], ["rear-shell", "rear-slots"], ["rear-handle", "rear-ribs"]], SCREWS_THAT_CUT_THEIR_THREAD = [["rear-screws", "analog-battery"]];
const LOOSE_CABLES = ["wire-coil", "wire-tube", "wire-tube-sleeve", "wire-coating", "wire-anode", "wire-logic", "wire-logic-sleeve", "wire-earth", "wire-ribbon"];
const FOUR_LOOSE_SCREWS = ["chassis-bolts"];
const CHAINS = [
  { name: "picture tube to the bezel", parts: ["tube-face", "tube-band", "tube-screws", "bezel-ribs", "bezel-face"] },
  { name: "coil on the tube's neck", parts: ["coil-line", "coil-frame", "tube-cone"] },
  { name: "ferrite ring in its clamps", parts: ["coil-field", "coil-core", "coil-clamps"] },
  { name: "chassis to the bezel", parts: ["chassis-front", "chassis-screws", "bezel-ribs"] },
  { name: "rear housing to the bezel", parts: ["rear-ribs", "rear-screws", "bezel-ribs"] },
  { name: "logic board on its rails", parts: ["logic-board", "chassis-rails", "chassis-floor"] },
  { name: "power board to the chassis", parts: ["analog-board", "analog-ground", "chassis-gussets"] },
  { name: "drive to the chassis", parts: ["drive-sides", "drive-screws", "drive-carrier", "chassis-bolts", "chassis-floor"] },
  { name: "disk motor to the disk", parts: ["drive-motor", "drive-spindle", "drive-hub", "drive-film"] },
  { name: "stepping motor to the heads", parts: ["drive-stepper", "drive-carriage", "drive-heads"] },
  { name: "eject motor to its crank", parts: ["drive-eject", "drive-gears", "drive-housing"] },
  { name: "slide plate to the disk holder", parts: ["drive-chassis", "drive-slide", "drive-holder"] },
];

const options = {
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  view: views, handed: HANDED, kv: KV, sources: SOURCES, parts: M.parts, marks: M.marks, explode: EXPLODE, envelope: ENVELOPE, size: [276, 246, 344],
  ledger: read("ledger.json"), silhouette: read("outline.json"),
  outside: [...THE_HOUSING_ITSELF, ...REACH_THROUGH_ITS_OPENINGS, ...FOAM_PADS_PRESSED_ON_ITS_WALL], housings: [], ground: ["bezel-face"],
  tone: {
    views, ...TUNE, pose: POSE, emptiest: 0.08, reason: "a compact Macintosh holds a lot of air: in its upper corners and under the power board there are only the two walls of the case. Apple's own see-through drawing of 1984 is empty in the same places",
    side: { emptiest: 0.06, white: 0.04, reason: "between the logic board and the chassis floor the rays meet only the two side walls, and side on the edge of the glass, its steel band and the disk drive lie one behind another" },
  },
  pose: POSE, shows: [{ what: "the apple in its recess", part: "bezel-logo", of: ["bezel-logo", "bezel-face"], view: ["front", "apart"] }],
  allow: { "bezel-logo": true }, detail: { views, minMedian: 4, maxPlain: 0.2, reason: "the picture tube is an empty glass bulb and fills half of the front" },
  wiring: { min: 40, to: ["analog-headers", "analog-flyback", "analog-inlet", "logic-headers", "drive-plugs", "coil-box", "socket-contacts", "analog-speaker"] },
  mechanics: { chains: CHAINS }, free: FOUR_LOOSE_SCREWS,
  mass: { groups: [{ name: "the whole machine, Apple's 7.5 kg", grams: 7500 }, { name: "the picture tube, Philips' 1.8 kg for one of its size", parts: ["tube-*"], grams: 1800 }], within: 0.15 },
  soft: { parts: LOOSE_CABLES, reason: "cables are unplugged first and hang loose, as in Apple's service manual" },
  seated: [...FUSED_INTO_THE_GLASS, ...ONE_MOULDING, ...SCREWS_THAT_CUT_THEIR_THREAD],
};
if (process.argv.includes("--audit")) A.auditOrExit(prims, options);

const bare = prims.map(({ label, ...q }) => q);
const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 14);
const TOO_FINE_FOR_THE_STILL_DRAWING = new Set(["logic-copper", "logic-solder", "logic-resistors", "logic-capacitors", "logic-ram", "logic-coils", "logic-ttl", "analog-copper", "analog-solder", "analog-resistors", "analog-diodes", "drive-springs", "drive-small"]);
const initial = k.render(prims.filter((q) => q.kind !== "shell" && !TOO_FINE_FOR_THE_STILL_DRAWING.has(q.part)), { view: views[0], kv: KV, fit: fits[views[0]] });
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label: LABEL, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${k.packPrims(bare)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, pose: ${JSON.stringify(POSE)}, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  riso: { paper: "cream", parts: ["coil-line", "coil-field", "tube-gun"] },
  fig: "Fig 15",
  title: "Macintosh Plus",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: CAPTION,
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Macintosh Plus: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the front, the side and the rear" aria-valuemin="30" aria-valuemax="150" aria-valuenow="${KV}"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});
const file = theme === "print" ? "macintosh-plus-print.html" : "macintosh-plus.html";
const html = k.pageHtml({ title: "Macintosh Plus, X-ray", theme, body, script: pageScript() + live });
writeFileSync(pageFile(HERE, file), html);
console.log("wrote", file, `· ${(html.length / 1e6).toFixed(1)} MB · ${prims.length} primitives · ${p.pieces(prims)} pieces · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
