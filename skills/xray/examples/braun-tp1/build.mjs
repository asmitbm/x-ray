import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { tp1 } from "./model.mjs";
import { CARRIER, RADIO, PLAYER, RX, RY, RZ, X, Y, Z } from "./place.mjs";
import { GRILLE, WINDOW, CELLS, ROD, GANG } from "./radio.mjs";
import { AXIS, HUB } from "./turntable.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 760, KV = 62, TUNE = { thin: 0.2 };
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));

const SOURCES = [
  { label: "US 3,027,164, Phonograph (Hasselbach, Bauer and Scherer for Max Braun, filed 1960 on a German application of 23 September 1959): the record player's turntable, friction drive, sprung motor, two-part tone arm, shutter and switch, read off its eight figures to scale", url: "https://patents.google.com/patent/US3027164A/en" },
  { label: "Braun, circuit diagram of the Taschenempfänger T 4 with its alignment plan, as reprinted in the Eurelec Schémathèque: every part of the radio, the waveband switch and the coils on the ferrite rod", url: "https://www.pascalchour.fr/ressources/eurelec/cours/schemateque/schemateque.htm" },
  { label: "Radiomuseum.org, Braun Taschenempfänger T 4: Braun's layout plans of both sides of the board and members' photographs of four opened sets, from which the radio's inside was laid out", url: "https://www.radiomuseum.org/r/braun_taschenempf_t4.html" },
  { label: "Privates Braun-Forum: photographs of opened T 4 and T 41 sets and their back shells with the cells in place; the P 1's pickup (Elac KST 11) and its governed motor, as owners and the service manual describe them", url: "https://www.braun-hifi-forum.de/viewtopic.php?t=5770" },
  { label: "designwissen.net, Braun's own photographs of the TP 1 from 1960 (Rat für Formgebung archive): the face from straight above and both long edges, for the carrier, the cord and the sockets", url: "https://designwissen.net/braun-phono-transistor-tp-1/" },
  { label: "das programm, TP 1: face, back and three-quarter photographs, used for the outside", url: "https://www.dasprogramm.co.uk/shop/braun/view/376" },
  { label: "Radio-Katalog 1960/61 and 1961/62 (Radiomuseum Bocket): transistors, loudspeaker, size and weight of the T 4, cells and playing time of the P 1", url: "https://www.radiomuseum-bocket.de/wiki/index.php/Braun_Phono-Transistor-Kombination_TP1" },
  { label: "Funk-Technik no. 18 of 1959, page 15 of the scan: the record player's motor, friction drive and four Babyzellen (size C)", url: "https://www.worldradiohistory.com/INTERNATIONAL/Funktechnik/50s/Funktechnik-1959-18.pdf" },
  { label: "Radiomuseum.org, Pertrix Nr. 235, the cell the catalogue lists for the P 1: 25 mm across, 47 to 49 mm long", url: "https://www.radiomuseum.org/r/varta_pertrix_nr_235.html" },
  { label: "The Metropolitan Museum of Art, 2002.244a-e: measured size and weight of the tuner, the turntable and the carrier", url: "https://www.metmuseum.org/art/collection/search/492324" },
  { label: "Los Angeles County Museum of Art, M.2018.75a-c, shown with a record on it and the stylus window open (photograph on Wikimedia Commons)", url: "https://collections.lacma.org/object/243561" },
  { label: "Radiomuseum.org, Braun T 3 and T 31: photographs of their loudspeakers out of the case, a pressed dish with a block magnet, used for the T 4's", url: "https://www.radiomuseum.org/r/braun_transistor_3_t3.html" },
  { label: "Philips data sheets for the OC 170, OC 45 and OA 70 (1957 to 1960): case sizes and lead spacing", url: "https://frank.pocnet.net/sheets/046/o/OC170.pdf" },
];

const only = process.argv.find((a) => a.startsWith("--parts="));
const { M, part } = tp1({ only: only ? only.slice(8).split(",") : null });
const prims = M.prims, views = ["side", "right"];
const EXPLODE = M.explode(["cord", "radioBack", "carrier", "tub", "lock", "radioFront", "chassis", "radioCells", "platter", "deck", "motor"], { stagger: 0.2 }, { yaw: 0.72, pitch: -0.3 });

const pt = (a, b, d) => [RX(a), RY(d), RZ(b)];
const HANDED = [
  { view: "side", what: "the loudspeaker holes", a: pt(GRILLE.a, GRILLE.b, 0), b: pt((WINDOW.a0 + WINDOW.a1) / 2, (WINDOW.b0 + WINDOW.b1) / 2, 0), side: "left", near: { what: "the turntable hub", at: [X(AXIS.u), Y(HUB.top), Z(AXIS.w)], than: [X(AXIS.u), CARRIER.back, Z(AXIS.w)], behind: "the carrier's back" }, source: "das programm's straight photograph of the face: holes on the left, scale window on the right" },
  { view: "side", what: "the radio", a: pt(75, 41, 0), b: [X(74.6), Y(0), Z(74.6)], side: "above", near: { what: "the turntable hub", at: [X(AXIS.u), Y(HUB.top), Z(AXIS.w)], than: [X(AXIS.u), CARRIER.back, Z(AXIS.w)], behind: "the carrier's back" }, source: "the same photograph: the radio sits above the record player when the strap is up" },
  { view: "side", what: "the stylus window", a: [X(34.7), Y(0), Z(46.2)], b: [X(AXIS.u), Y(0), Z(AXIS.w)], side: "left", near: { what: "the turntable hub", at: [X(AXIS.u), Y(HUB.top), Z(AXIS.w)], than: [X(AXIS.u), CARRIER.back, Z(AXIS.w)], behind: "the carrier's back" }, source: "Braun's photograph from above, 1960: window left of the turntable, slot above the window" },
  { view: "right", what: "the turntable hub", a: [X(AXIS.u), Y(HUB.top), Z(AXIS.w)], b: [X(AXIS.u), CARRIER.back, Z(AXIS.w)], side: "left", near: { what: "the plain side wall", at: [CARRIER.x, 0, 0], than: [-CARRIER.x, 0, 0], behind: "the side with the cord" }, source: "Braun's photograph of the plain long edge, 1960: face and hub towards the left when the radio is up" },
];

const UNSEEN_AT_62_KV = ["strap", "liner", "cloth", "cone", "lens", "scale", "drum", "cord", "cell-box", "knob", "band-knob", "tune-wheel", "volume-wheel", "ring", "lining"];
const THIN_PLATES_SEEN_FACE_ON = { "gang-vanes": ["side"] };
const SOLID_METAL_ALONG_THE_BEAM = { eyelets: true, magnet: true, magnets: ["side"], "voice-coil": ["side"], bush: ["side"], rod: ["right"] };
const ALLOW = { ...Object.fromEntries(UNSEEN_AT_62_KV.map((id) => [id, true])), ...THIN_PLATES_SEEN_FACE_ON, ...SOLID_METAL_ALONG_THE_BEAM };
const OUTSIDE = ["strap", "eyelets", "plugs", "cable", "platter", "ring", "balls", "bush", "spindle", "knob", "band-knob", "tune-wheel", "volume-wheel", "lock-screw", "player-screw", "tray", "timer-jack"];
const THROUGH_THE_BOARD = ["leads", "radio-leads", "aerial-leads", "if-cores", "osc-coils", "transformers", "switch-tags", "volume", "ear-socket", "trimmers"].map((id) => [id, "main-board"]);
const SEATED = [...THROUGH_THE_BOARD, ["leads", "transistors"], ["leads", "electrolytics"], ["leads", "diodes"], ["eyelets", "strap"], ["band-switch", "switch-tags"], ["governor", "motor"], ["solder", "radio-leads"], ["solder", "aerial-leads"], ["solder", "back-leads"]];

if (process.argv.includes("--audit")) {
  const C = CARRIER, pad = 0.15;
  const ENVELOPE = [p.shell({ side: { outline: [[-C.x - pad, -(RADIO.z1 + pad)], [C.x + pad, -(RADIO.z1 + pad)], [C.x + pad, -(C.floor - pad)], [-C.x - pad, -(C.floor - pad)]], depth: C.back - C.front + 2 * pad, from: C.front - pad, fillet: 0.3, smooth: false } }, 1.0, "plastic")].map((q) => ({ ...q, part: "envelope", label: "envelope" }));
  A.auditOrExit(prims, {
    judged: { none: "no X-ray and no teardown of the set could be found; the outside was laid over photographs taken straight on and the inside follows Braun's layout plan and the patent, and neither fit was ever put in numbers" },
    view: views, kv: KV, sources: SOURCES, parts: M.parts, marks: M.marks, envelope: ENVELOPE, housings: [], ground: ["tray"], handed: HANDED, explode: EXPLODE,
    ledger: existsSync(join(HERE, "ledger.json")) ? read("ledger.json") : undefined,
    outside: OUTSIDE, size: [152, 43.6, 234.5],
    mechanics: { chains: [
      { name: "motor to record", parts: ["armature", "lining", "platter", "ring"] },
      { name: "turntable bearing", parts: ["platter", "bush", "spindle", "deck"] },
      { name: "turntable held down", parts: ["platter", "keeper", "keeper-screw", "deck"] },
      { name: "motor mounting", parts: ["deck", "mounts", "plate", "cradle", "motor"] },
      { name: "shutter lifts the motor", parts: ["knob", "slide", "feeler", "cradle"] },
      { name: "tone arm", parts: ["deck", "pivot", "upper-lever", "lower-lever", "head-pin", "head", "cartridge", "stylus"] },
      { name: "shutter lowers the head", parts: ["slide", "head"] },
      { name: "arm switches the motor off", parts: ["upper-lever", "switch-leaves", "switch-body"] },
      { name: "tuning", parts: ["tune-wheel", "cord", "drum", "scale"] },
      { name: "tuning capacitor", parts: ["drum", "gang"] },
      { name: "volume", parts: ["volume-wheel", "volume", "main-board"] },
      { name: "waveband", parts: ["band-knob", "band-switch", "main-board"] },
      { name: "loudspeaker", parts: ["voice-coil", "cone", "basket", "front"] },
    ] },
    wiring: { min: 18, to: ["cell-contacts", "lugs", "timer-jack", "player-contacts", "clock", "switch-leaves", "governor", "outlet", "cartridge", "switch-tags", "rod-coils", "basket", "pickup-jack"] },
    detail: { views, minMedian: 4, maxPlain: 0.3, reason: "a record player's base is mostly air: the works hang under the deck in one layer, and half of the plan is the turntable's cup" },
    allow: ALLOW, maxEmpty: 0.3, seated: SEATED,
    soft: { parts: ["cable", "back-leads", "radio-leads", "player-leads", "pickup-lead", "cord", "strap", "liner", "cloth", "aerial-leads"], reason: "wires, the cord, leather and cloth bend" },
    free: ["*"],
    mass: { groups: [
      { name: "T 4 with four cells, 0.5 kg in the trade catalogue", parts: ["rear", "cloth", "lugs", "timer-jack", "cell-contacts", "back-leads", "cell-cans", "cell-mix", "cell-rods", "main-board", "board-screws", "solder", "sub-board", "sub-screws", "pads", "gang", "gang-vanes", "scale", "drum", "tune-wheel", "rod", "rod-coils", "rod-holders", "if-cans", "if-cores", "osc-coils", "windings", "trimmers", "transformers", "transistors", "diodes", "resistors", "capacitors", "electrolytics", "leads", "volume", "volume-wheel", "band-switch", "switch-tags", "band-knob", "ear-socket", "aerial-leads", "cord", "front", "lens", "basket", "cone", "voice-coil", "yoke", "magnet", "pickup-jack", "radio-leads", "lock-screw"], grams: 500 },
      { name: "P 1 without cells, 454 g on the Metropolitan Museum's scale", parts: ["platter", "lining", "ring", "balls", "bush", "deck", "spindle", "keeper", "keeper-screw", "slide", "knob", "cam-springs", "upper-lever", "pivot", "lower-lever", "arm-spring", "head-pin", "head", "cartridge", "stylus", "switch-body", "switch-leaves", "mounts", "outlet", "clock", "pickup-lead", "motor", "magnets", "armature", "governor", "cradle", "feeler", "plate", "tub", "player-screw", "cell-box", "player-contacts", "player-leads"], grams: 454 },
      { name: "carrier with strap, 181 g on the same scale", parts: ["tray", "liner", "strap", "eyelets"], grams: 181 },
    ], within: 0.2 },
    tone: { views: ["side"], ...TUNE, middle: 0.3, black: 0.2, white: 0.03, emptiest: 0.06, reason: "both units are thin polystyrene boxes seen face on, and the top 25 mm of the radio stands clear of the carrier's sheet: between the earphone socket and the left cells nothing but the two shells, 4 mm of plastic, lies in the beam" },
    shows: [
      { what: "the turntable", part: "platter", of: ["platter", "lining", "ring", "balls", "bush"], view: "side" },
      { what: "the loudspeaker's magnet", part: "yoke", of: ["yoke", "magnet", "basket", "voice-coil", "cone"], view: "side" },
    ],
    ...(existsSync(join(HERE, "outline.json")) ? { silhouette: read("outline.json") } : {}),
  });
}

const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 14);
const initial = k.render(prims, { view: views[0], kv: KV, fit: fits[views[0]] });
const label = "An X-ray of the Braun TP 1 of 1959, seen from the front with its strap up. The upper third is the T 4 pocket radio: the round loudspeaker with its magnet on the left, the tuning capacitor on the right, three square cans along the bottom, a ferrite rod across the top and two pairs of cells at the ends. Below it is the P 1 record player: the turntable at the lower right with four sprung balls in its hub, the motor above it on four spring bolts with its shaft resting under the turntable's rim, the tone arm and its pickup left of it, and four large cells along the left and the bottom.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });

const live = `
const PRIMS = ${k.packPrims(prims)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;

const LABELS = { cathode: "manganese dioxide mix", pvc: "PVC", fr1: "paper-phenolic board", glass: "lead glass", nickel: "nickel-plated brass", polycarbonate: "clear acrylic" };
const body = k.plateHtml({
  riso: { paper: "cream", parts: ["platter"] },
  fig: "Fig 16",
  title: "Braun TP 1",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => LABELS[m] ?? k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: "Braun's TP 1 of 1959, designed by Dieter Rams: the T 4 pocket radio above the P 1 record player in their aluminium carrier, seen from the face with the strap up. No X-ray of one could be found, so it was built from documents and photographs. The outside is fitted to photographs taken straight on. The radio's board follows Braun's own layout plan and circuit diagram and the photographs of opened sets. The record player follows the patent Braun filed for it: the turntable no bigger than a record's label with four sprung balls in its hub, the motor whose shaft drives the rubber rim from below, and the arm that plays the record from underneath through a window. Some things are estimated. The inside of the motor, the loudspeaker's magnet and the tuning capacitor were seen only from outside or on sister models. The record player's four cells have the size a magazine of 1959 and the trade catalogue give, but nobody shows where they lie; they are drawn where the patent's mechanism leaves room for them. The radio comes out a fifth lighter than the museum's scale says, so something in it is heavier than drawn.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Braun TP 1: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the face and the edge" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="face view at ${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});

const file = theme === "print" ? "braun-tp1-print.html" : "braun-tp1.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Braun TP 1, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${p.pieces(prims)} pieces · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
