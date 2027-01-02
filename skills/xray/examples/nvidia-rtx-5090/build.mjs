import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { M, ORIGIN, shift, HOME, SHAPE } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 330, KV = 92, TUNE = { sharpen: 0.6, even: 0.9, bright: 1.4 };
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));

const SOURCES = [
  { label: "Lumafield Voyager, CT scan of an RTX 5090 Founders Edition by Linus Tech Tips, January 2025: 900 radiographs at 120 kV and slices of 0.095 mm. Everything between the two fan axes was measured off it, and the figure is scored against its radiographs", url: "https://voyager.lumafield.com/project/68751aae-be68-46b6-8266-b78a6174b189" },
  { label: "NVIDIA, GeForce RTX 5090 product page: 304 × 137 mm, two slots, 575 W. Its straight front render gives the outline's corners (it shows the RTX 5080, which shares the body)", url: "https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/" },
  { label: "Alphacool, installation manual 5100182: vector drawings of the main board with its holes, the PCIe board and the retention frame. The scan's scale was checked against this hole pattern", url: "https://download.alphacool.com/manual/5100182_Alphacool_ES_RTX_6000_Pro_Workstation-RTX_5090_Founders_Edition_Manual.pdf" },
  { label: "NVIDIA, Designing the Founders Edition: a section through one fan, the open vapour chamber, every part laid out, and the longer fins at the card's two ends", url: "https://www.youtube.com/watch?v=RDr1pr_c6ts" },
  { label: "Tom's Hardware, RTX 5090 Founders Edition review: the card photographed from every side, and on a scale at 1826 g", url: "https://www.tomshardware.com/pc-components/gpus/nvidia-geforce-rtx-5090-review" },
  { label: "Tom's Hardware, the board from behind: which capacitor is which, and the parts under the die", url: "https://www.tomshardware.com/pc-components/gpus/more-geforce-rtx-5090-founders-edition-mysteries-revealed-backside-of-the-pcb" },
  { label: "Tom's Hardware, the board from the front: GB202 in its frame, sixteen memory chips, inductors and power stages", url: "https://www.tomshardware.com/pc-components/gpus/nvidia-shows-off-geforce-rtx-5090-fe-pcb-30-phases-of-stable-575w-power" },
  { label: "Gamers Nexus, tear-down: order of assembly, thermal pads, liquid metal and its barrier, the rear plate with its window", url: "https://www.youtube.com/watch?v=IyeoVe_8T3A" },
  { label: "Gamers Nexus with NVIDIA's thermal engineer: the vapour chamber cut open, the bare cooler, the empty chassis", url: "https://www.youtube.com/watch?v=-p0MEy8BvYY" },
  { label: "Linus Tech Tips, the video the scan was made for: the 12V-2x6 header with all supply pins on one plate and all grounds on another", url: "https://www.youtube.com/watch?v=WzwrLLg1RR4" },
  { label: "LanOC, review with a ruler against the card: 40 mm thick, seven blades, the bracket and every edge", url: "https://lanoc.org/review/video-cards/nvidia-rtx-5090-founders-edition?start=2" },
];

M.mirror("z");
const EXPLODE = M.explode(["tail-screws", "bracket", "trim", "trim-screws", "slot-cover", "top-cover", "pcie", "rear-plate", "display-flex", "retention", "main-board", "heatsink", "fans", "chassis", "display"], { stagger: 0.11, stiffness: 144, damping: 24 }, { yaw: -0.32, pitch: 0.95 });
EXPLODE.order = EXPLODE.order.flatMap((id) => (id === "slot-cover" ? ["wait-for-trim-screws", id] : id === "pcie" ? ["wait-for-slot-cover", "wait-for-top-cover", "wait-for-covers-to-clear", id] : [id]));
const prims = M.prims, views = ["above", "side"];

const ENVELOPE = [p.mirrorPrim({ ...shift(p.shell({ top: { outline: SHAPE.body, depth: 40.1, from: 0, fillet: 0.5, smooth: false }, front: { outline: [[-61.7, -40.1], [62.1, -40.1], [62.1, 0], [-61.7, 0]], depth: 304.4, from: -1.55, fillet: 0.5, smooth: false } }, 0.4, "aluminium", { open: ["-z", "+z"] }), HOME), part: "envelope", label: "envelope" }, "z")];
const seen = (q) => M.seen(q.map((c, i) => c - ORIGIN[i]));
const HANDED = [
  { view: "above", what: "the slot bracket", a: seen([-3.2, 0, 20]), b: seen([302, 0, 20]), side: "left", near: { what: "the fan hubs", at: seen([59.6, 0, 1]), than: seen([59.6, 0, 38]), behind: "the fins' back edge" }, source: "NVIDIA's straight front render: fans toward the viewer, slot down, bracket on the left" },
  { view: "above", what: "the 12V-2x6 connector", a: seen([187.6, 51.9, 20]), b: seen([187.6, -51.9, 20]), side: "above", near: { what: "the front X", at: seen([150.6, 0, 0.7]), than: seen([150.6, 0, 31]), behind: "the main board" }, source: "NVIDIA's front render and Tom's Hardware's review: the connector on the top edge, right of centre" },
  { view: "side", what: "the slot bracket", a: seen([-3.2, -30, 20]), b: seen([302, -30, 20]), side: "left", near: { what: "the PCIe finger", at: seen([90, -74, 35.3]), than: seen([90, 60, 35.3]), behind: "the top edge" }, source: "Tom's Hardware's photograph of the slot edge with the fans up: PCIe finger toward the viewer, bracket on the left" },
  { view: "side", what: "the fans", a: seen([59.6, -30, 5]), b: seen([59.6, -30, 36]), side: "above", near: { what: "the slot cover", at: seen([150, -61, 20]), than: seen([150, 61, 20]), behind: "the top cover" }, source: "the same photograph: fans on top, PCIe finger at the bottom" },
];
const MECHANICS = { chains: [
  { name: "fan drive", parts: ["fan-rotors", "fan-magnets", "fan-bearings", "fan-stators"] }, { name: "fan to heatsink", parts: ["fan-bases", "fan-plates", "fins-bracket", "heat-pipes", "vapour-chamber"] },
  { name: "heat path to the fins", parts: ["gpu", "liquid-metal", "vapour-chamber", "heat-pipes", "fins-tail"] }, { name: "heat path to the middle fins", parts: ["vapour-chamber", "fins-middle"] }, { name: "memory cooling", parts: ["memory", "thermal-pads", "vapour-chamber"] }, { name: "chamber posts", parts: ["chamber-posts", "vapour-chamber"] },
  { name: "GPU clamp", parts: ["retention-frame", "gpu-screws", "standoffs", "vapour-chamber"] }, { name: "clamp on the board", parts: ["retention-frame", "main-board", "gpu"] },
  { name: "rear plate to chassis", parts: ["rear-plate", "plate-screws", "chassis"] }, { name: "heatsink to chassis", parts: ["fins-bracket", "heatsink-clips", "chassis"] }, { name: "trim screws", parts: ["trim-screws", "rear-plate"] },
  { name: "bracket", parts: ["bracket", "bracket-screws", "chassis"] }, { name: "PCIe board", parts: ["pcie-stiffeners", "pcie-screws", "pcie-board", "rear-plate"] }, { name: "PCIe plug", parts: ["pcie-board", "board-sockets", "main-board"] }, { name: "display board", parts: ["displayport", "display-board"] },
] };
const OUTSIDE = ["bracket", "bracket-screws", "pcie-board", "pcie-screws", "tail-screws", "chassis", "top-cover", "slot-cover", "back-trim", "front-panels", "displayport", "hdmi"];
const ONLY_TWO_WIRES_THE_REST_IS_RIBBON = 2, SHEET_ON_EDGE = { above: ["above"], side: ["side"] }, TOO_LIGHT_FOR_THIS_BEAM = ["above"];
const AIR_BETWEEN_FINS_AND_IN_FAN_DUCTS = { above: 0.1, side: 0.03 };
const placeLedger = (ledger) => ({ ...ledger, entries: ledger.entries.map((e) => { const c = e.check; if (!c || !c.part) return e; const off = (i) => (c.what === "size" ? 0 : ORIGIN[i]); return { ...e, value: Array.isArray(e.value) ? e.value.map((v, i) => (v == null ? null : v - off(i))) : e.value - off("xyz".indexOf(c.axis)), check: { ...c, within: c.within?.map((v, i) => v - ORIGIN[i % 3]) } }; }) });
if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the two fans", part: "fan-stators", of: ["fan-rotors", "fan-magnets", "fan-stators", "fan-bearings"], view: "above" }],
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  mechanics: MECHANICS, wiring: { min: ONLY_TWO_WIRES_THE_REST_IS_RIBBON, to: ["logo-light", "board-sockets"] }, view: views, views, kv: KV, envelope: ENVELOPE, ground: ["chassis"],
  detail: { above: { minMedian: 7, maxPlain: 0.2, reason: "two thirds of the card is fin field: parallel plates under 0.4 mm thick with 1.1 mm of air between them, so most rays there cross only the fan, a fin and the trim; the middle holds the full bar" }, side: { minMedian: 5, reason: "seen along the fins and through the open fan ducts, a ray runs inside one plate or in air; the board and chamber between them hold the full bar" }, views: ["side"] }, handed: HANDED, maxEmpty: AIR_BETWEEN_FINS_AND_IN_FAN_DUCTS, allow: { bracket: SHEET_ON_EDGE.above, barrier: TOO_LIGHT_FOR_THIS_BEAM, "liquid-metal": SHEET_ON_EDGE.side, "fan-plates": SHEET_ON_EDGE.side, "tail-plate": SHEET_ON_EDGE.side }, outside: OUTSIDE, explode: EXPLODE, soft: { parts: ["heatsink-clips", "display-flex", "fan-flex*", "logo-lead"], reason: "the clips are springs that let go by bending, and the ribbons and the lead are limp" }, housings: [], free: ["trim-screws", "tail-screws", "fan-*"],
  size: [304.2, 123.5, 40.1], sources: SOURCES, parts: M.parts, ledger: placeLedger(read("ledger.json")), marks: M.marks, mirror: M.mirrored,
  tone: { cell: 0.5, views, even: TUNE.even, bright: TUNE.bright, emptiest: 0.07, reason: "past the pipe ends the fin fields hold under 0.4 mm of aluminium in every 1.5 mm, averaged by the patch", side: { white: 0.07, emptiest: 0.02, reason: "edge-on, the middle fins leave straight air gaps through the whole card, and the chamber is 10 cm of copper that nothing passes" } }, mass: { groups: [{ name: "the card", grams: 1826 }], within: 0.05 },
  silhouette: existsSync(join(HERE, "outline.json")) ? { ...read("outline.json"), source: "NVIDIA's front render and Tom's Hardware's review photographs" } : undefined,
});
if (process.argv.includes("--count")) { const per = {}; for (const q of prims) per[q.part] = (per[q.part] ?? 0) + 1; console.log(Object.entries(per).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a} ${b}`).join("\n")); }

const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 14);
const initial = k.render(prims, { view: "above", kv: KV, fit: fits.above });
const label = "An X-ray of an NVIDIA GeForce RTX 5090 Founders Edition seen from the fan side: two fans with seven blades each, two fields of fine vertical fins crossed by five heat pipes a side, and in the middle the vapour chamber with its field of posts over the small main board, its GPU package, sixteen memory chips and a border of inductors and capacitors.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${k.packPrims(prims)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  fig: "Fig 2",
  title: "NVIDIA GeForce RTX 5090 Founders Edition",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  riso: { paper: "rose", parts: ["heat-pipes"] },
  caption: "The Founders Edition seen from the fan side, slot down and bracket on the left, and from the slot edge with the fans up. It is drawn from a real CT scan of this card, which Linus Tech Tips made with Lumafield. Everything between the two fan axes was measured in the scan's slices, and both ends of the card in its radiographs. Laid over 129 of those radiographs, 95 of every 100 patches agree. The 81 posts in the vapour chamber, the solder balls, the fins between the fan axes and the small parts on both faces of the board stand at their real places. The scan's millimetres were 2.8 percent short, so the scale comes from the hole pattern in Alphacool's drawing. Added up part by part the figure weighs 1,855 g; Tom's Hardware's scale says 1,826 g. Estimated, because a scan this strong cannot show thin or light things: the wick, the thermal pads, the gasket round the liquid metal, the dies inside the chips, the light strips, and the edge of the small board behind the front X. The longer fins at the two ends follow NVIDIA's exploded picture, and the count of 59 at the tail comes off a photograph. Four bars in the long walls and one plate at the tail are drawn where the scan shows them, but nobody says what they are for. The voltage scale is the beam's average energy: 92 kV here is about a 160 kV tube with a copper filter, what it takes to see through this much copper.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of an NVIDIA GeForce RTX 5090 Founders Edition: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the front and edge views" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="above view at ${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});
const file = theme === "print" ? "nvidia-rtx-5090-print.html" : "nvidia-rtx-5090.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "NVIDIA GeForce RTX 5090 Founders Edition, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
