import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { car } from "./model.mjs";
import { ENVELOPE } from "./body.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 520, KV = 45, TUNE = { even: 0.8, bright: 1.35 };
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));

const SOURCES = [
  { label: "iFixit, Bigtime Muscle Corvette Stingray Concept RC Car Teardown (Jada Toys model 83022, item 96970): nine photographs. Six were solved as cameras in one frame, and the chassis, the motors, the board and the wheels were measured on them. Two show the loose shell from inside, one the whole car", url: "https://www.ifixit.com/Teardown/Bigtime+Muscle+Corvette+Stingray+Concept+RC+Car+Teardown/74848" },
  { label: "Video of the same toy on a carpet: ten frames from all round, used with the product photograph for the shape of the body, the windows, the lamps, the mirrors and the wheels", url: "https://www.youtube.com/watch?v=3L_QmCQpOCE" },
  { label: "FCC ID PWYJT49RX99015: receiver of a 7.5 inch radio-controlled car, 49 MHz, March 2014", url: "https://fccid.io/PWYJT49RX99015" },
  { label: "Mabuchi, FA-130RA: size and inside of a 130 motor, the class both motors belong to", url: "https://product.mabuchi-motor.com/detail.html?id=9" },
  { label: "Energizer, E91 datasheet: size and inside of an alkaline AA cell", url: "https://data.energizer.com/pdfs/e91.pdf" },
];

const { M } = car();
const prims = M.prims, views = ["above", "side"];
const EXPLODE = M.explode(["underside", "shell", "receiver", "pod", "steering", "cover", "cells", "chassis"], { damping: 26 }, { yaw: 0.6, pitch: -0.75 });
const HANDED = [
  { view: "above", what: "the terminals and chokes of the drive motor", a: [3, 15.5, 39], b: [5.7, -15, 30], side: "above", near: { what: "the roof", at: [40, 0, 50], than: [40, 0, 6], behind: "the battery cover" }, source: "photographs 979109 and 979124: from above with the nose to the right, the chokes are on the car's left, the gear case on its right" },
  { view: "above", what: "the steering motor", a: [111, 0, 17], b: [0, 0, 15], side: "right", near: { what: "the roof", at: [40, 0, 50], than: [40, 0, 6], behind: "the battery cover" }, source: "the same photographs: the steering module is at the nose" },
  { view: "side", what: "the nose", a: [140, 0, 15], b: [-38, 0, 25], side: "right", near: { what: "the gear case on the car's right", at: [5, -18, 20], than: [3, 15.5, 39], behind: "the chokes on its left" }, source: "photographs 979101 and 979109: seen from the car's right the nose is on the right" },
];
const SOLID_FERRITE_ZINC_AND_STEEL_SEEN_ALONG_THEIR_LENGTH = { "drive-magnets": true, "steer-magnets": true, cathodes: ["side"], "gear-pin": ["side"] };
const SOLDERED = [["solder", "wires"], ["solder", "drive-leads"], ["copper", "wires"], ["copper", "drive-leads"], ["drive-parts", "drive-leads"], ["drive-ends", "drive-parts"], ["drive-can", "drive-parts"], ["steer-parts", "wires"], ["steer-ends", "steer-parts"], ["steer-can", "steer-parts"], ["switch", "wires"], ["contacts", "wires"], ["choke", "antenna"]];
const ONE_MOULDING = [["tub", "box"], ["pod-case", "pod-arms"], ["shell", "sides"], ["cover", "cover-tabs"]];

if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the battery cells", part: "cans", of: ["cans", "cathodes", "anodes"], view: "above" }, { what: "the rear motor", part: "drive-can", of: ["drive-can", "drive-magnets", "drive-rotor"], view: "above" }],
  tone: { views, even: TUNE.even, bright: TUNE.bright, emptiest: 0.025, reason: "a toy car is a thin shell over an open plastic floor, and no radiograph of one exists to set the limits by, so they hold the finished figure where it is", above: { middle: 0.13, black: 0.2 }, side: { middle: 0.2, black: 0.34, white: 0.05 } },
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  view: views, kv: KV, sources: SOURCES, parts: M.parts, marks: M.marks, handed: HANDED, explode: EXPLODE, ledger: read("ledger.json"), silhouette: read("outline.json"),
  envelope: [ENVELOPE()], housings: [], ground: ["tub", "shell", "sides"], size: [190.5, 83.6, 50.6],
  outside: ["rear-tyres", "front-tyres", "rear-rims", "front-rims", "mirrors", "trimmings", "rear-axle", "stubs", "trim", "plate-screws", "bumpers"],
  mechanics: { chains: [
    { name: "rear drive", parts: ["drive-rotor", "drive-gears", "rear-axle", "rear-rims", "rear-tyres"] },
    { name: "steering", parts: ["steer-rotor", "steer-gears", "tie-bar", "knuckles", "stubs", "front-rims", "front-tyres"] },
    { name: "centring and trim", parts: ["trim", "hairpin", "tie-bar"] },
    { name: "power", parts: ["cans", "contacts", "box"] },
    { name: "pod to chassis", parts: ["pod-case", "clamp-plate", "clamp-screw", "tub"] },
    { name: "steering module to chassis", parts: ["steer-cover", "steer-screw", "tub"] },
    { name: "board to battery box", parts: ["board", "board-screw", "box"] },
    { name: "battery cover", parts: ["cover", "cover-screw", "nut", "tub"] },
    { name: "body to chassis", parts: ["shell", "body-screws", "tub"] },
    { name: "window moulding to shell", parts: ["moulding", "mould-screws", "shell"] },
  ] },
  wiring: { min: 8, to: ["solder", "drive-parts", "steer-parts", "contacts", "switch", "choke"] },
  detail: { minMedian: 2, maxPlain: 0.6, reason: "a toy car is a thin shell over an open plastic floor: outside the battery box most rays cross only the shell, the floor and a wheel or a wire" },
  maxEmpty: { above: 0.3, side: 0.42 },
  allow: SOLID_FERRITE_ZINC_AND_STEEL_SEEN_ALONG_THEIR_LENGTH,
  seated: [...SOLDERED, ...ONE_MOULDING],
  soft: { parts: ["wires", "drive-leads", "antenna", "sides", "pod-arms", "cover-tabs"], reason: "insulated wires bend, the thin sides of the shell spring over the rails of the chassis, the pod slides back to free its two arms and the battery cover swings out on its tabs" },
  free: ["cans", "cathodes", "anodes", "bumpers", "plate-screws", "body-screws", "mould-screws", "electrolytics"],
});

const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 26);
const initial = k.render(prims, { view: views[0], kv: KV, fit: fits[views[0]] });
const label = "An X-ray of a toy remote-control car, a Corvette Stingray Concept by Jada Toys, seen from above with the nose to the right. The thin plastic body shows as a faint outline round everything. Three AA cells lie across the middle with their springs and contact plates. On top of them lies the receiver board with its solder joints, chips and three capacitors, and the wires that leave it. At the back a small motor lies across the car and drives the rear axle through gears. At the front a second motor points backwards and moves the white tie bar between the front wheels. Bright dots all round are screws, and a thin wire runs under the roof as the antenna.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });

const live = `
const PRIMS = ${k.packPrims(prims)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;

const body = k.plateHtml({
  riso: { paper: "sky", parts: ["drive-can", "drive-rotor", "drive-gears", "steer-can", "steer-rotor", "steer-gears", "rear-axle"] },
  fig: "Fig 11",
  title: "Toy RC car",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: "A toy remote-control car, the 1:24 Corvette Stingray Concept by Jada Toys (model 83022, 49 MHz, board dated 2013). No X-ray of one could be found, so it was measured on photographs. The inside comes from iFixit's teardown: six pictures were solved together, and the screws, posts and corners that could be checked lie within 0.5 mm of their place in them. The body was fitted to the teardown's picture of the whole car and to ten frames of a video of the same toy. Its edges lie 0.3 to 0.8 mm from those pictures on average and up to 4 mm at single spots. Windows, lamps and mirrors are good to 1 or 2 mm. Some things are estimated: the gears between the rear motor and the axle with their number of teeth, the height of the rear motor to about 1.5 mm, the insides of both motors and of the three cells, the copper that lies under the chips, the thickness of the shell, and the path of the wires, which hang loose in the photographs.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a toy remote-control car: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the top and side views" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="top view at ${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});

const file = theme === "print" ? "toy-rc-car-print.html" : "toy-rc-car.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Toy RC car, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${p.pieces(prims)} solids · ${prims.length} primitives · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
