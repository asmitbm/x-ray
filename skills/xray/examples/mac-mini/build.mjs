import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { M, EXPLODE, SOFT, ENVELOPE } from "./model.mjs";
import { BODY, PORTS } from "./housing.mjs";
import { SOURCES, INVENTORY, CAPTION, LABEL } from "./card.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (name) => (existsSync(join(HERE, name)) ? JSON.parse(readFileSync(join(HERE, name), "utf8")) : null);
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 560, KV = 90, TUNE = { even: 0.5 };
const prims = M.prims, views = ["above", "side"], half = BODY.w / 2;

const jack = [PORTS.jack[0], -half, PORTS.jack[1]], usb = [PORTS.usbFront[0], -half, PORTS.usbZ];
const HANDED = [
  { view: "above", what: "the headphone jack", a: jack, b: usb, side: "right", near: { what: "the lid", at: [0, 0, BODY.z1], than: [0, 0, 0], behind: "the foot" }, source: "Apple's front picture: the two USB-C ports at the left, the jack at the right; looked down on with the front at the bottom, left and right stay as they are" },
  { view: "above", what: "the front ports", a: usb, b: [PORTS.usbFront[0], half, PORTS.usbZ], side: "below", near: { what: "the front ports", at: usb, than: [0, 0, 0], behind: "the foot" }, source: "Apple's pictures: the USB-C ports are in the front face, the network, HDMI and power sockets in the rear one" },
  { view: "side", what: "the headphone jack", a: jack, b: usb, side: "right", near: { what: "the front ports", at: usb, than: [0, half, PORTS.usbZ], behind: "the rear ports" }, source: "Apple's front picture: the two USB-C ports at the left, the jack at the right" },
];
const MECHANICS = { chains: [
  { name: "the fan hangs on two posts, one on the board and one under the power supply", parts: ["fan", "logic-board", "power-supply", "housing"] },
  { name: "heat from the M4 to the fins", parts: ["logic-board", "heat-sink"] },
  { name: "the cover snaps into the wire clips on the plate, and the plate is screwed to the housing", parts: ["bottom-cover", "cover-clips", "antenna-plate", "housing"] },
  { name: "the speaker is screwed to the wall", parts: ["speaker", "housing"] },
  { name: "the storage module sits in its socket", parts: ["ssd", "ssd-edge", "logic-board"] },
  { name: "power from the wall to the board", parts: ["power-inlet", "power-supply", "logic-board"] },
] };
const LEDGER = read("ledger.json"), OUTLINES = read("outline.json");
if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the power supply under the lid", part: "power-supply", of: ["power-supply"], view: "above" }],
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  view: views, kv: KV, handed: HANDED, sources: SOURCES, parts: M.parts, inventory: INVENTORY, mechanics: MECHANICS,
  wiring: { min: 10, to: ["wi-fi-antennas", "antenna-connector-board", "power-button", "speaker", "power-supply", "power-inlet"] },
  outside: ["bottom-cover", "power-button", "rear-port-fronts", "front-port-fronts", "audio-front", "power-inlet"],
  size: [BODY.w, BODY.w, BODY.z1], maxEmpty: { above: 0.3, side: 0.45 }, explode: EXPLODE, soft: SOFT, free: ["screw-posts"], envelope: ENVELOPE, ledger: LEDGER, marks: M.marks,
  allow: { "ssd-edge": ["above"] },
  tone: { views, even: TUNE.even, above: { emptiest: 0.13, reason: "between the boards and the side wall there is only the lid and the cover; the CT scan's own projection, put through this same window and curve, reads 0.14 in its emptiest patch" }, side: { emptiest: 0.07, reason: "the 2 mm between the plastic sheet on the logic board and the lowest parts of the power supply are open from wall to wall in the scan" } },
  mass: { groups: [{ name: "the machine without its cord", grams: 670 }], within: 0.1 },
  silhouette: OUTLINES,
});

const bare = prims.map(({ label, ...q }) => q);
const fits = k.fitViews(prims.filter((q) => (q.part === "housing" && q.kind === "shell") || (q.part === "bottom-cover" && q.kind === "cone")), views, WIDTH, HEIGHT, 22);
const tiny = (q) => (q.kind === "box" && Math.max(...q.size) < 2.4) || ["sphere", "array"].includes(q.kind) || (["cyl", "tube", "cone"].includes(q.kind) && Math.max(q.r, q.length) < 1.2);
const initial = k.render(prims.filter((q) => !tiny(q)), { view: views[0], kv: KV, fit: fits[views[0]] });
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label: LABEL, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${k.packPrims(bare)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  riso: { paper: "sky", parts: ["heat-sink", "fan"] },
  fig: "Fig 7",
  title: "Mac mini",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: CAPTION,
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Mac mini seen from above: tap or press Space to take it apart, drag to turn it, arrow keys change the tube voltage" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});
const file = theme === "print" ? "mac-mini-print.html" : "mac-mini.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Mac mini, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${p.pieces(prims)} pieces · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
