import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { HERE, SCAN, SCREWS, M, W, H, T, HW, HH, BACK, FRONT, LIFT, at } from "./model.mjs";
import { LENS, SELFIE, GRILLE, outer, buildFrame, buildMidframe, buildLips, buildSpine, buildScreen, buildBack, buildCover, buildTray } from "./outside.mjs";
import { buildHinge, buildClamps, buildHingeTails } from "./hinge.mjs";
import { buildMain, buildSub, buildUsb, buildSmall, buildSpeakerBoards } from "./boards.mjs";
import { buildCameras, buildSpeakers, buildMotor, buildCells, buildCoil, buildCarriers, buildFlexes, buildWaves, buildKeys, buildMagnets, buildVapour, buildTails } from "./modules.mjs";

const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 640, KV = 80, TUNE = {};

const up = (n) => [0, 0, n * LIFT];
const asmSim = M.assembly("sim", "SIM card tray", [1.6 * LIFT, 0, 0]);
const asmBack = M.assembly("back-cover", "Back cover with the camera island", up(5.4));
const asmCover = M.assembly("cover-screen", "Cover screen and its connector cover", up(5.4));
const asmAntenna = M.assembly("antennas", "Wireless charging module and the top and bottom antennas", up(4.4));
const asmSpeakers = M.assembly("speakers", "Top and bottom speakers", up(4.4));
const asmWave = M.assembly("mmwave", "5G mmWave antennas and their two flex cables", up(3.8));
const asmPort = M.assembly("charging-port", "Charging port board and the two main flex cables", up(3.2));
const asmBoard = M.assembly("main-board", "Main board with the three rear cameras and the under-display camera", up(2.2));
const asmSub = M.assembly("sub-pba", "Sub PBA with the cover camera and its flex to the RF board", up(2.2));
const asmMotor = M.assembly("vibration", "Vibration motor", up(1.2));
const asmModule = M.assembly("screen-module", "Screen module: frames, inner screen, hinge, both batteries and the keys, bonded together", up(0));

const part = (id, label, material, assembly) => M.part(id, label, material, assembly);
const tray = part("sim-card-tray", "SIM card tray: a steel frame with two openings and an aluminium cap, in the right edge near the top, with one card in it", "steel", asmSim);
const back = part("back-cover", "Back cover: the glass over the camera half, with the pill-shaped camera island, three lens rings, the flash window and a microphone hole", "glass", asmBack);
const cover = part("cover-screen", "Cover screen: the 6.2-inch screen under glass, with the hole for its camera and the wide flex that folds down to the sub board", "glass", asmCover);
const cap = part("cover-screen-cable-connector-cover", "Cover screen connector cover: the steel cap over the plug of the cover screen", "steel", asmCover);
const coil = part("wireless-charging-module", "Wireless charging module: the round charging coil, the loops for contactless payment, the square loop for power sharing and the ferrite sheet", "copper", asmAntenna);
const topCarrier = part("antenna-top", "Antenna (top): the moulded frame over the main board, with antenna strips on it and its screws", "plastic", asmAntenna);
const bottomCarrier = part("antenna-bottom", "Antenna (bottom): the moulded frame over the charging port board, with three screws", "plastic", asmAntenna);
const top = part("speaker-top", "Speaker (top): five magnets round the voice coil in a steel basket, the plastic box with its duct to the top edge, and seven screws", "neodymium", asmSpeakers);
const bottom = part("speaker-bottom", "Speaker (bottom): the same driver in a plastic box that opens at the bottom edge, with two small chip boards and four screws", "neodymium", asmSpeakers);
const clampPart = part("connector-clamp", "Connector clamp: the L-shaped steel plate that presses two plugs of the hinge flex down", "steel", asmSpeakers);
const wave = part("5g-mmwave-antenna", "5G mmWave antenna: two modules, one standing in the left edge and one flat beside the hinge", "pcb", asmWave);
const lineH = part("5g-mmwave-antenna-flex-cable-h", "5G mmWave antenna flex cable (H): from the upper board down to the module beside the hinge", "copper", asmWave);
const lineV = part("5g-mmwave-antenna-flex-cable-v", "5G mmWave antenna flex cable (V): from the upper board to the module in the left edge", "copper", asmWave);
const holderW = part("mmwave-antenna-holder", "mmWave antenna holder: the steel bracket that holds the left module on edge", "steel", asmWave);
const usb = part("charging-port", "Charging port: the bottom board with the USB-C socket on its steel bracket, two screws, the microphone and the antenna springs", "pcb", asmPort);
const wideFlex = part("main-flex-cable1-usb-pba-to-pba", "Main flex cable 1 (USB PBA to PBA): the wide one over the smaller battery", "copper", asmPort);
const edgeFlex = part("main-flex-cable2-usb-pba-to-pba", "Main flex cable 2 (USB PBA to PBA): the narrow one along the left edge", "copper", asmPort);
const lower = part("main-board", "Main board: the lower of two stacked boards, with the processor, the memory, the power chips, the sockets and the antenna springs", "pcb", asmBoard);
const joint = part("board-joint", "Board joint: the frame between the two boards, with a row of solder balls on each side", "solder", asmBoard);
const upper = part("upper-board", "Upper board: the smaller board on top of the main board, with the radio chips", "pcb", asmBoard);
const shields = part("shield-cans", "Shield cans: the pressed steel covers on both sides of the board stack", "steel", asmBoard);
const ultra = part("rear-camera-ultra-wide", "Rear camera (ultra wide): 12 MP, fixed focus, the top one, held by two screws", "aluminium", asmBoard);
const wide = part("rear-camera-wide", "Rear camera (wide): 50 MP, the middle one, with three magnets and steel balls that move the lens for focus and against shake", "steel", asmBoard);
const tele = part("rear-camera-tele", "Rear camera (tele): 10 MP, 3× zoom, the bottom one, with its own magnets and steel balls and one screw", "steel", asmBoard);
const under = part("front-camera", "Front camera: 4 MP, looking out through the inner screen", "steel", asmBoard);
const sub = part("sub-pba", "Sub PBA: the board across the top of the right half, with the SIM socket, eight sockets for plugs, chips and shields", "pcb", asmSub);
const selfie = part("cover-camera", "Cover camera: 10 MP, looking out through the hole in the cover screen", "steel", asmSub);
const rfFlex = part("main-flex-cable-sub-pba-to-rf", "Main flex cable (Sub PBA to RF): the long narrow flex over the larger battery", "copper", asmSub);
const motor = part("vibration-motor", "Vibration motor: a tungsten weight on leaf springs, moved by a coil and a magnet, in a steel can", "tungsten", asmMotor);
const frame = part("screen-module", "Screen module frame: the aluminium rails of both halves with their plastic antenna breaks, the two floor plates, the lips beside the hinge and the screw posts", "aluminium", asmModule);
const inner = part("inner-screen", "Inner screen: the 7.6-inch folding panel, thin glass on a carbon-fibre plate, with the pen layer in two halves", "glass", asmModule);
const bracket = part("hinge-bracket", "Hinge centre brackets: three fixed blocks in the spine with curved tracks, three screws each", "steel", asmModule);
const rails = part("hinge-rails", "Hinge rails: two curved arms in each unit that swing in the tracks of the centre bracket", "steel", asmModule);
const arms = part("hinge-arms", "Hinge cam arms: two arms in each unit, one for each half of the phone, with cams on their hubs", "steel", asmModule);
const cams = part("hinge-cams", "Hinge cams and springs: four springs in each unit press two cam plates against the arms, and a sliding block keeps the halves together", "steel", asmModule);
const sides = part("hinge-sides", "Hinge side brackets: the flat plates of each unit, held to the two halves by eight screws", "steel", asmModule);
const wings = part("hinge-wing-plates", "Hinge wing plates: the two long plates under the fold, with four screws at each unit", "aluminium", asmModule);
const spine = part("hinge-spine", "Hinge spine: the curved aluminium cover you see when the phone is shut, with its end caps", "aluminium", asmModule);
const clamps = part("hinge-flex-clamps", "Hinge flex clamps: the two steel bars that seal and hold the flex on both sides, two screws each", "steel", asmModule);
const hingeFlex = part("hinge-flex", "Hinge flex: two layers of flex that cross the hinge in a wave, so that they can bend", "copper", asmModule);
const tails = part("inner-screen-flexes", "Inner screen flexes: three that come through slots in the floor plates, fold round the edges of the boards and plug in from the back", "copper", asmModule);
const digitizer = part("digitizer-flex", "Pen layer flex: the thin circuit under the sub board and the larger battery, with the pen chip", "copper", asmModule);
const small = part("battery-eb-bf946aby", "Battery EB-BF946ABY: 2,020 mAh, in the camera half, with its protection board", "cell", asmModule);
const large = part("battery-eb-bf947aby", "Battery EB-BF947ABY: 2,380 mAh, in the cover-screen half, with its protection board", "cell", asmModule);
const vapour = part("vapour-chamber", "Vapour chamber: two thin copper sheets with a dimpled gap, under the main board", "copper", asmModule);
const magnets = part("closing-magnets", "Closing magnets: four bars in the outer edges and two small ones in the top corners", "neodymium", asmModule);
const rf = part("rf-boards", "RF boards: two small boards under the bottom speaker, joined by a flat cable, with antenna springs", "pcb", asmModule);
const volume = part("volume-button", "Volume button: the long key in the left edge", "aluminium", asmModule);
const volHolder = part("volume-button-holder", "Volume button holder: the steel plate behind the key with its two switches", "steel", asmModule);
const volFlex = part("volume-button-flex-cable", "Volume button flex cable: from the switches to the main board", "copper", asmModule);
const side = part("side-button-fingerprint-recognition-sensor", "Side button (fingerprint recognition sensor): the power key with the sensor in its face, and its flex", "aluminium", asmModule);
const carrier = part("side-button-fingerprint-recognition-sensor-holder", "Side button holder: the plastic block behind the key", "plastic", asmModule);
const bar = part("side-button-fingerprint-recognition-sensor-metal-holder", "Side button metal holder: the steel strip over the block, with two screws", "steel", asmModule);

buildFrame(frame);
buildMidframe(frame);
buildLips(frame);
buildSpine(spine);
buildScreen(inner);
buildBack(back);
buildCover(cover, cap);
buildTray(tray);
buildHinge({ bracket, rails, arms, cams, sides, wings, spine });
buildClamps(clamps, hingeFlex);
buildHingeTails(hingeFlex);
buildMain({ lower, upper, joint, shields });
buildSub({ sub, clampPart });
buildUsb(usb);
buildSmall({ rf, digitizer });
buildCameras({ ultra, wide, tele, under, selfie });
buildSpeakers({ top, bottom });
buildSpeakerBoards(bottom);
buildMotor(motor);
buildCells({ small, large });
buildCoil(coil);
buildCarriers({ topCarrier, bottomCarrier });
buildFlexes({ wideFlex, edgeFlex, rfFlex, lineH, lineV });
buildWaves({ wave, holder: holderW });
buildKeys({ volume, holder: volHolder, volumeFlex: volFlex, side, carrier, bar });
buildMagnets(magnets);
buildVapour(vapour);
buildTails(tails);

const EXPLODE = M.explode(["sim", "back-cover", "cover-screen", "antennas", "speakers", "mmwave", "charging-port", "main-board", "sub-pba", "vibration", "screen-module"], {}, { yaw: 0.3, pitch: -1.25 });
const INVENTORY = {
  of: "Samsung's parts list for the Galaxy Z Fold5 (repair guide pp. 50 and 51), with the United States' mmWave antennas and with the screws modelled in the parts they hold",
  parts: ["Back Cover", "Cover Screen Cable Connector Cover", "SIM Card Tray", "Volume Button", "Side Button(Fingerprint Recognition Sensor) Holder", "Antenna(Top)", "Side Button(Fingerprint Recognition Sensor)", "Speaker(Bottom)", "Charging Port", "Front Camera", "Rear Camera(Ultra Wide)", "Rear Camera(Wide)", "Rear Camera(Tele)", "Cover Camera", "Screen Module", "Cover screen", "Speaker(Top)", "Main Flex Cable1 (USB PBA to PBA)", "Side Button(Fingerprint Recognition Sensor) Metal Holder", "Volume Button Holder", "Main Flex Cable2 (USB PBA to PBA)", "Main Flex Cable (Sub PBA to RF)", "Volume Button Flex Cable", "Antenna(Bottom)", "Wireless Charging Module", "Vibration Motor", "5G mmWave Antenna", "5G mmWave Antenna Flex Cable(H)", "5G mmWave Antenna Flex Cable(V)", "mmWave Antenna Holder"],
  extras: ["main-board", "board-joint", "upper-board", "shield-cans", "sub-pba", "connector-clamp", "inner-screen", "hinge-bracket", "hinge-rails", "hinge-arms", "hinge-cams", "hinge-sides", "hinge-wing-plates", "hinge-spine", "hinge-flex-clamps", "hinge-flex", "inner-screen-flexes", "digitizer-flex", "battery-eb-bf946aby", "battery-eb-bf947aby", "vapour-chamber", "closing-magnets", "rf-boards"],
};

const prims = M.prims, views = ["above"], count = (test) => prims.filter(test).length;
M.mark("screws", [SCREWS.length]); M.mark("hinge screws", [SCREWS.filter(({ part: id }) => id.startsWith("hinge-") && id !== "hinge-flex").length]);
M.mark("hinge springs", [count((q) => q.kind === "coil" && q.part === "hinge-cams")]); M.mark("grille slots", [GRILLE.length]);
M.mark("joint balls", [SCAN.balls.ring.length]); M.mark("closing magnets", [count((q) => q.part === "closing-magnets")]); M.mark("coil turns", [count((q) => q.part === "wireless-charging-module" && q.kind === "tube")]);
const read = (name) => (existsSync(join(HERE, name)) ? JSON.parse(readFileSync(join(HERE, name), "utf8")) : null);
const LEDGER = read("ledger.json"), OUTLINES = read("outline.json");
const SOURCES = LEDGER.sources ?? [];
const glassNear = { what: "the glass over the cameras", at: at(...LENS.wide, BACK), than: at(...LENS.wide, FRONT), behind: "the inner screen" };
const HANDED = [
  { view: "above", what: "the rear cameras", a: at(...LENS.wide, 0), b: at(...SELFIE, 0), side: "left", near: glassNear, source: "Samsung's repair guide pp. 101 and 121, and the CT scan: from the back, the rear cameras are on the left and the cover camera on the right" },
  { view: "above", what: "the volume button", a: at(-HW, 27.1, 0), b: at(HW, 49, 0), side: "left", near: glassNear, source: "Samsung's repair guide p. 121: from the back, both keys are in the left edge and the SIM tray is in the right edge" },
  { view: "above", what: "the volume button", a: at(-HW, 27.1, 0), b: at(-HW, 4.6, 0), side: "above", near: glassNear, source: "Samsung's repair guide p. 121 and the CT scan: the long key is above the side key" },
  { view: "above", what: "the cameras", a: at(...LENS.wide, 0), b: at(-33.05, -HH, 0), side: "above", near: glassNear, source: "Samsung's repair guide p. 121: the cameras are at the top, the charging port at the bottom" },
];
const ENVELOPE = [{ ...p.shell({ top: { outline: outer(0), depth: T, from: -T / 2, fillet: 0.6, smooth: false } }, 0.5, "aluminium", { open: ["+z", "-z"] }), part: "envelope", label: "envelope" }];
if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the hinge", part: "hinge-spine", of: ["hinge-spine", "hinge-rails", "hinge-arms", "hinge-cams", "hinge-sides", "hinge-bracket"], view: "above" }],
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  view: views, kv: KV, sources: SOURCES, parts: M.parts, marks: M.marks, envelope: ENVELOPE, handed: HANDED, explode: EXPLODE, inventory: INVENTORY, ledger: LEDGER, size: [W, H, T], maxEmpty: 0.3,
  outside: ["screen-module", "back-cover", "cover-screen", "inner-screen", "volume-button", "side-button-fingerprint-recognition-sensor", "sim-card-tray", "rear-camera-ultra-wide", "rear-camera-wide", "rear-camera-tele"], ground: ["screen-module"], housings: [], free: ["5g-mmwave-antenna"],
  mechanics: { chains: [
    { name: "hinge from one half to the other", parts: ["screen-module", "hinge-sides", "hinge-rails", "hinge-bracket", "hinge-spine"] },
    { name: "hinge springs", parts: ["hinge-cams", "hinge-arms", "hinge-sides"] },
    { name: "motor in its seat", parts: ["vibration-motor", "screen-module"] },
  ] },
  wiring: { none: "no round wires: Samsung's parts list has no coaxial cable, and the scan and the repair guide's photographs show only flat flexes, which are drawn from plug to plug" },
  ...(OUTLINES ? { silhouette: OUTLINES } : {}),
  tone: { views, even: TUNE.even ?? 0, emptiest: 0.12, reason: "in the right half, beside the hinge, the frame has a pocket with nothing in it but two thin ribs; the real scan shows the same spot as the darkest inside the phone" },
  mass: { groups: [{ name: "the whole phone", grams: 253 }], within: 0.2 },
});

const fits = k.fitViews(prims.filter((q) => ["screen-module", "inner-screen"].includes(q.part)), views, WIDTH, HEIGHT, 14);
const bare = prims.map(({ label, ...q }) => q);
const tiny = (q) => (q.kind === "box" && Math.max(...q.size) < 1.6) || q.kind === "sphere" || q.kind === "array" || (["cyl", "tube", "cone"].includes(q.kind) && Math.max(q.r, q.length) < 0.8);
const initial = k.render(prims.filter((q) => !tiny(q)), { view: views[0], kv: KV, fit: fits[views[0]] });
const label = "An X-ray of a Samsung Galaxy Z Fold5, unfolded and seen from the back. The camera half is on the left and the cover-screen half on the right. Down the middle runs the hinge, with three identical steel units of arms, cams and springs. At the top left are three rear cameras in a column with bright magnets, and beside them the main board, two stacked circuit boards with a bright row of solder balls round their edge. Below it is the smaller battery with the round charging coil on it, and at the bottom the vibration motor and the charging port. On the right are the sub board with the cover camera and the top speaker, the larger battery, and the bottom speaker between two small boards. Bright magnets sit in both outer edges. Tap to take it apart.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${k.packPrims(bare)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  riso: { paper: "rose", parts: ["hinge-bracket", "hinge-rails", "hinge-arms", "hinge-cams", "hinge-sides", "hinge-wing-plates", "hinge-spine"] },
  fig: "Fig 9",
  title: "Galaxy Z Fold5",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: LEDGER.caption ?? "",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Samsung Galaxy Z Fold5 unfolded and seen from the back: tap or press Space to take it apart, drag to turn it, arrow keys change the tube voltage" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});
const file = theme === "print" ? "galaxy-z-fold5-print.html" : "galaxy-z-fold5.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Galaxy Z Fold5, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
