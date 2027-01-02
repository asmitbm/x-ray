import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { dryer, HX } from "./model.mjs";
import { handle } from "./handle.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 540, KV = 85, TUNE = { even: 0.8, bright: 1.15 };
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));

const SOURCES = [
  { label: "Dyson, Supersonic technical specification (UK): the maker's own drawing at full size, measured in its vector lines for every outside edge, the handle buttons, the filter holes and the ribs of the cord sleeve", url: "https://www.dyson.co.uk/content/dam/dyson/for-business/business-refresh/docs/gb-ie/hair-care/supersonic-tech-spec.pdf" },
  { label: "Lumafield, Dead Ringers: CT scan of a genuine Supersonic from 2025. Its 174 usable film frames and 67 turntable frames were solved as cameras, and the metal and plastic inside were placed from them", url: "https://www.lumafield.com/scan-of-the-month/dupes" },
  { label: "US 10,441,050 B2, Hand held appliance (Dyson Technology), Fig. 2: lengthwise section to scale, traced for the body wall, rear cover, duct, nozzle, heater tubes and rear seal", url: "https://patents.google.com/patent/US10441050B2/en" },
  { label: "US 2017/0164711 A1, Electric motor (Dyson Technology): zinc frame, two C-shaped stator cores with four coils, four-pole magnet, two bearings with a spring, aluminium impeller", url: "https://patents.google.com/patent/US20170164711A1/en" },
  { label: "US 9,510,395 B2, Hand held appliance (Dyson Technology): the heater's two wires on mica tubes and fins, with a cut-out and a fuse", url: "https://patents.google.com/patent/US9510395B2/en" },
  { label: "iFixit, Dyson Supersonic motor replacement and its companion guides: how the sleeve, filter, switch plate, handle frame and motor come apart, with the screws", url: "https://www.ifixit.com/Guide/Dyson+Supersonic+HD01+Motor+Replacement/154868" },
  { label: "Shock Risk, Repairing a Dyson Hairdryer: photographs of the heater, fuse, motor and filter cage, and the measured heater resistance", url: "https://www.shockrisk.com/index.php/2026/01/31/repairing-a-dyson-hairdryer/" },
  { label: "Dyson, Supersonic technical specification (US, 120 V): 288 × 77 × 98 mm, glass-filled nylon, V9 motor, 1600 W, 2.7 m cord, 1 lb 13 oz with cord and plug", url: "https://www.dyson.com/content/dam/dyson/for-business/business-refresh/docs/us/hair-care/supersonic-tech-spec-us.pdf" },
  { label: "Dyson, Supersonic user guide (US), page 16: a line drawing of the American plug with its Reset and Test buttons. Read in its vector lines, with the blades as the ruler", url: "https://www.dyson.com/content/dam/dyson/maintenance/user-guides/en_US/personalcare/dysonsupersonichairdryerprofessionaledition/supersonic_user_guide_US.pdf" },
  { label: "US 5,801,912, Shock hazard protection system, Figs. 5 and 8 to 12: the plug of a hair dryer cut open, with reset button, coil, cross bar, contacts and blades in one line", url: "https://patents.google.com/patent/US5801912A/en" },
  { label: "US 5,661,623, Ground fault circuit interrupter plug, Figs. 3 and 5: contacts on spring arms, and ring sensors that both wires pass through", url: "https://patents.google.com/patent/US5661623A/en" },
  { label: "New Atlas, launch report: 27 mm motor, 13 impeller blades, up to 110,000 turns a minute", url: "https://newatlas.com/dyson-supersonic-hair-dryer/43019/" },
];

const made = dryer();
handle(made);
const { M } = made;
const prims = M.prims, views = ["side", "front"];
const EXPLODE = M.explode(["buttons", "cord", "filter", "sleeve", "cover", "boards", "heater", "ring", "switches", "body", "frame", "front-frame", "motor"], { stagger: 0.085 }, { yaw: 0.42, pitch: 0.2 });
const at = (key) => M.marks[key];
const HANDED = [
  { view: "side", what: "the handle's buttons", a: at("button.slide"), b: [HX, 0, -57.8], side: "left", near: { what: "the inductor on the control board", at: [-32.7, -27.7, -1.7], than: at("triac.upper"), behind: "the two power switches" }, source: "Dyson's drawing and Lumafield's scan: with the outlet to the right the buttons are on the left, and the scan shows the inductor on this side of the duct" },
  { view: "front", what: "the thermal fuse", a: at("fuse"), b: [35, -31, -15.5], side: "right", near: { what: "the thermal fuse", at: at("fuse"), than: [-36, 25.6, 8.3], behind: "the control board" }, source: "Lumafield's scan and Shock Risk's photograph into the outlet: the fuse is on the right of the bore, the second strap on the left" },
];

const THIN_PLASTIC_AND_RUBBER_THAT_STOP_UNDER_4_PERCENT_AT_THE_85_KV_THE_ZINC_MOTOR_NEEDS = ["sleeve", "o-rings", "filter-cage", "felt", "nozzle", "cover-seal", "handle-buttons", "switch-plate", "switch-seal"], SOLID_STEEL_SEEN_EDGE_ON = { "outlet-ring": ["side"] };
const ALLOW = { ...SOLID_STEEL_SEEN_EDGE_ON, ...Object.fromEntries(THIN_PLASTIC_AND_RUBBER_THAT_STOP_UNDER_4_PERCENT_AT_THE_85_KV_THE_ZINC_MOTOR_NEEDS.map((id) => [id, true])) };
const SEATED = [
  ["frame-screws", "frame-*"], ["frame-pins", "frame-rear"], ["base-screws", "frame-rear"], ["board-screws", "rear-plate"], ["board-screws", "main-board"], ["switch-screws", "switch-tub"], ["switch-screws", "switch-plate"],
  ["cord", "plug"], ["cord", "plug-switch"], ["plug-blades", "plug-switch"], ["cord", "mains-wiring"], ["mains-wiring", "power-board"], ["harness", "power-board"], ["harness", "slide-switch"], ["harness", "heater-terminals"], ["harness", "motor-frame"], ["mains-wiring", "slide-switch"],
  ["power-switches", "power-board"], ["resistors", "power-board"], ["board-link", "power-board"], ["board-link", "main-board"], ["capacitors", "main-board"], ["stator", "motor-board"], ["o-rings", "mains-wiring"],
];
if (process.argv.includes("--audit")) {
  const circle = (r, cx = 0, n = 64) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), r * Math.sin((i / n) * 2 * Math.PI)]);
  const gap = 0.1, outer = [[-48.82 - gap, 16.4], [-48.82 - gap, 38.71 + gap], [35.6, 38.1 + gap], [36.9, 37.7 + gap], [48.82 + gap, 29.3 + gap], [48.82 + gap, 18]], inner = [[-48.82 - gap, 16.4], [48.82 + gap, 16.4]];
  const ENVELOPE = [
    p.shell({ lathe: { profile: outer.slice(1, 5), inner, fillet: 0.2 } }, 0.3, "plastic"),
    p.shell({ top: { outline: circle(19.2 + gap, HX), depth: 172, from: -207.6 - gap, fillet: 0.2, smooth: false } }, 0.3, "plastic"),
    p.shell({ side: { outline: [[HX - 13 - gap, 207], [HX + 13 + gap, 207], [HX + 7.1 + gap, 249.95 + gap], [HX - 7.1 - gap, 249.95 + gap]], depth: 27, from: -13.5, fillet: 0.2, smooth: false }, front: { outline: [[-13 - gap, 207], [13 + gap, 207], [7.1 + gap, 249.95 + gap], [-7.1 - gap, 249.95 + gap]], depth: 27, from: HX - 13.5, fillet: 0.2, smooth: false } }, 0.3, "plastic"),
  ].map((q) => ({ ...q, part: "envelope", label: "envelope" }));
  const run = (q) => q.points.slice(1).reduce((sum, c, i) => sum + Math.hypot(...c.map((v, n) => v - q.points[i][n])), 0);
  const hose = (r, inner, length, material, part) => ({ kind: "cyl", at: [0, 0, 0], axis: "x", r: Math.sqrt(r * r - inner * inner), length, material, part });
  const insulation = prims.filter((q) => q.sheath && q.sheath.r < 3).map((q) => hose(q.sheath.r, q.r, run(q), q.sheath.material, q.part)), CORD = 2700;
  const cable = [...[0, 1].map(() => hose(0.62, 0, CORD, "copper", "cord")), hose(3.5, 0.62 * Math.SQRT2, CORD, "pvc", "cord")];
  const weight = A.massReport([...prims.filter((q) => q.part !== "cord"), ...insulation.filter((q) => q.part !== "cord"), ...cable], { mass: { groups: [{ name: "whole machine with its 2.7 m cord and plug", grams: 822 }], within: 0.2 } });
  console.log(weight.text);
  if (process.argv.includes("--weights")) console.log([...weight.per].sort((a, b) => b[1] - a[1]).map(([id, g]) => `${id} ${g.toFixed(1)}`).join(" · "));
  if (!weight.ok) process.exitCode = 1;
  A.auditOrExit(prims, {
    shows: [{ what: "the motor in the handle", part: "stator", of: ["stator", "rotor", "motor-frame", "bearings", "impeller"], view: "side" }, { what: "the heater", part: "heater-wire", of: ["heater-wire", "heater-frame"], view: "side" }],
    tone: { views, even: TUNE.even, bright: TUNE.bright, emptiest: 0.07, reason: "the head is a ring round an open tube and the handle is hollow because it carries the air; the scan shows both open" },
    judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
    view: views, kv: KV, sources: SOURCES, parts: M.parts, marks: M.marks, envelope: ENVELOPE, housings: [], ground: ["body", "plug"], handed: HANDED, explode: EXPLODE,
    ledger: existsSync(join(HERE, "ledger.json")) ? read("ledger.json") : undefined,
    outside: ["handle-buttons", "cord", "plug", "plug-blades", "plug-switch", "plug-board"], size: [97.6, 77.4, 288.7],
    mechanics: { chains: [
      { name: "fan", parts: ["rotor", "impeller"] },
      { name: "rotor in its bearings", parts: ["rotor", "bearings", "motor-frame"] },
      { name: "motor in the handle", parts: ["stator", "motor-frame", "motor-mount", "frame-rear", "body"] },
      { name: "power slide", parts: ["handle-buttons", "switch-seal", "slide-switch"] },
      { name: "cold shot", parts: ["handle-buttons", "switch-seal", "cold-shot"] },
      { name: "cord pull", parts: ["cord-grip", "strain-relief", "frame-rear"] },
      { name: "leakage trip", parts: ["plug-board", "plug-switch", "plug-blades"] },
      { name: "cartridge lock", parts: ["snap-ring", "cover", "cover-seal", "body"] },
    ] },
    wiring: { min: 20, to: ["main-board", "power-board", "heater-terminals", "thermistor", "slide-switch", "cold-shot", "motor-frame", "mains-wiring", "plug-switch", "plug-board", "plug-blades"] },
    detail: { views, minMedian: 5, maxPlain: 0.2, reason: "a hair dryer is an open tube through a ring and a hollow handle that carries the air, and every rib, wire and chip the scan shows is drawn" },
    allow: ALLOW,
    maxEmpty: 0.1,
    seated: SEATED,
    soft: { parts: ["harness", "mains-wiring", "cord", "snap-ring", "o-rings"], reason: "insulated wires bend, the spring ring is spread to slide along the duct and the rubber rings stretch over the frame" },
    free: ["*"],
    ...(existsSync(join(HERE, "outline.json")) ? { silhouette: read("outline.json") } : {}),
  });
}

const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 14);
const initial = k.render(prims, { view: "side", kv: KV, fit: fits.side });
const label = "An X-ray of a Dyson Supersonic hair dryer from the side, outlet to the right: the head is a ring round an open tube, with the wave-wound heater behind the outlet, two ring-shaped boards with their capacitors and power switches behind it, and leads that run down into the handle. The handle holds the slide switch and the cold-shot switch, the small motor in its zinc frame with the impeller below, a honeycomb guard, the push-on splices of the mains wires and the filter. The cord loops up beside the handle to its safety plug, an oval block with a trip coil, a ring sensor and two buttons inside.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });

const live = `
const PRIMS = ${k.packPrims(prims)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;

const body = k.plateHtml({
  riso: { paper: "cream", parts: ["cord", "strain-relief", "cord-grip"] },
  fig: "Fig 4",
  title: "Dyson Supersonic",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: "The HD08, the 120 V machine, with its outlet to the right. The outside is Dyson's own full-size drawing. The metal inside was placed from Lumafield's CT scan of a 2025 dryer: the camera was worked out for each frame of the film, and the parts were then measured in three dimensions, to about 0.5 mm in the head and 1 mm low in the handle. The joints and chips on the two ring-shaped boards were read one by one from pictures focused on each face. Two wavy heating wires run round mica fins, eleven turns each. Behind them sit a bimetal cut-out, the boards, four capacitors and two power switches. The handle holds the slide switch, the cold-shot switch, the motor and the push-on joints of the mains wires. The voltage is 85 kV, because the motor's zinc frame hides everything at less. The scan does not see through that frame either, so the magnet, bearings, pole pieces, vanes and impeller follow Dyson's motor patent and the count of 13 blades. Also estimated: the plastic bodies of the chips, the plastic frame in the handle, the thin leads where other parts hide them, the felt, and what the two small beads by the heater do. The plug is the American one. Its outside follows the line drawing in Dyson's US user guide, with the blades, which always sit 12.7 mm apart, as the ruler. Its inside was not measured on Dyson's plug: it is what such safety plugs hold, arranged as two patents show it. When the current that leaves and the current that returns differ, the ring sensor notices, the coil fires and the contacts open. The cord is 2.7 m long and is drawn short.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Dyson Supersonic hair dryer: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the side and front views" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="side view at ${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});

const file = theme === "print" ? "dyson-supersonic-print.html" : "dyson-supersonic.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Dyson Supersonic, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
