import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { BACK, BASE, BOARD, EC, FACE, FD, GRIP, HOLES, HUMP_TOP, ISO, M, MG, PILLARS, PLATE, PORT, RD, REL, RPLATE, SEAM, SENSOR, SHOULDER, SS, WALL } from "./model.mjs";
import { HUMP, MODE, SURROUND, bottomCover, frontCasting, facet, gripAt, gripShells, rearCover, sideWalls, socketFrame, topCover, topPlan } from "./casing.mjs";
import { PINS, CARD_AT, JACKS, MOTOR, chamber, charge, controls, gripBoard, jackBoard, mount, shutter } from "./front.mjs";
import { heatPlate, sensorStack, stabiliser } from "./stabiliser.mjs";
import { HDMI, USB, cardBoard, mainBoard, ports } from "./boards.mjs";
import { PACK, battery } from "./battery.mjs";
import { MIC, BUTTONS, CUP, EV, commandDials, dials, eyecup, releaseSet, shoeAndMics, viewfinder } from "./top.mjs";
import { KEYS, L, PAD, STICK, keys, screen, tripod } from "./rear.mjs";
import { STOP, aperture, barrel, cells, electronics, focusing, seals } from "./lens.mjs";
import { boardFlexes, frontFlexes, rearFlexes, topFlexes, wires } from "./wiring.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 470, KV = 80;

const SOURCES = [
  { label: "X-ray of an X-T5 with a zoom lens, on film, seen from above. It has no public address and who took it is not known. The place of its tube was solved from 40 places on the outline, five symmetric pairs and both battery cells, with a middle error of 0.08 mm; the depth of most parts inside comes from it" },
  { label: "Fujifilm press pictures of the X-T5: both sides and two three-quarter views. Every picture was solved as its own camera and 1,883 points were traced on the outline, those of the back included; the figure's outline lies about 0.15 mm from them on average, 0.6 mm at the worst place", url: "https://www.photoscala.de/2022/11/02/fujifilm-x-t5/" },
  { label: "Fujifilm press pictures of the X-T5 without a lens, straight from the front and straight from above, at 12 pixels to the millimetre", url: "https://www.cined.com/fujifilm-x-t5-announced/" },
  { label: "Tom's Guide, photograph of the back, camera solved from 23 edges to 0.1 mm: the eyecup, the screen in its pocket, every rear button and key", url: "https://www.tomsguide.com/reviews/fujifilm-xt5" },
  { label: "Fujifilm, X-T5 specifications: 129.5 × 91 × 63.8 mm, 37.9 mm at the thinnest part, 557 g with battery and card, 23.5 × 15.7 mm X-Trans CMOS 5 HR sensor, five-axis stabiliser, 0.5-inch OLED viewfinder, 3-inch screen, NP-W235 battery, two card slots", url: "https://www.fujifilm-x.com/en-us/products/cameras/x-t5/specifications/" },
  { label: "Fujifilm, X-T5 product page: the view from straight above, and the stabiliser drawn apart with its three coils and three sets of magnets", url: "https://www.fujifilm-x.com/global/products/cameras/x-t5/" },
  { label: "IRreCams, X-T5 taken apart, 25 photographs. Measured on them: both boards, the card slots, the jack board, the stabiliser from both sides, the open body from behind and the top cover from below, with every dial, flex, socket and screw that shows", url: "https://irrecams.de/en/blog/2025/insider-fujifilm-x-t5-disassembly-and-teardown/" },
  { label: "Link-222, X-T5 taken apart and repaired, film in 4K: the back of the main board part by part, the heat plate, the screen's hinge", url: "https://www.youtube.com/watch?v=24Yv9Jpdiw8" },
  { label: "X-T5 taken apart, film on Bilibili: the inside of the base cover with its seal, and the grip from below", url: "https://www.bilibili.com/video/BV1Nb421e7F8/" },
  { label: "IRreCams, X-H2 taken apart (same generation): the shutter in the front casting on its sprung pins, and the stabiliser's layers", url: "https://irrecams.de/en/blog/2023/insider-fujifilm-x-h2-teardown-and-disassembly/" },
  { label: "Kolari Vision, X-T3 taken apart: the shutter's drive tower from the side, with its two electromagnets, cams and springs", url: "https://kolarivision.com/fujifilm-x-t3-disassembly-teardown/" },
  { label: "Fujifilm, X-T5 owner's manual, parts of the camera: how the screen tilts, which way round the battery goes in, the speaker's two slots, the microphones on the sloping sides", url: "https://fujifilm-dsc.com/en/manual/x-t5/about_this_camera/parts/index.html" },
  { label: "NP-W235 battery, label and end photographed: code 2INR19/50, two round cells side by side in one pack, contacts on the flat side", url: "https://domvarney.com/2020/04/29/fuji-np-w235-battery/" },
  { label: "US 2017/0010441 A1, Example 1, which the Optical Bench identifies as the XF 35 mm f/2 R WR: every curve, thickness, glass and clear diameter, the stop, and the one element that moves to focus", url: "https://patents.google.com/patent/US20170010441A1/en" },
  { label: "Fujifilm, XF 35 mm f/2 R WR: 45.9 mm long, 60 mm across, 170 g, nine elements in six groups, nine blades, eight seals", url: "https://www.fujifilm-x.com/global/products/lenses/xf35mmf2-r-wr/" },
  { label: "XF 27 mm f/2.8 and XF 35 mm f/1.4 taken apart: how these small Fujifilm lenses are put together inside", url: "https://www.yukosteel.com/2016/05/disassembly-fujinon-xf-27mm-f28-lens.html" },
  { label: "Ohara, glass data and safety sheets: what each optical glass is made of, and how heavy it is", url: "https://oharacorp.com/optical-glass/" },
  { label: "Kent Krugh, Speciation: radiographs of a Nikon D300, a Canon AE-1 and a Leica IIIc, used to judge the tone, not the layout", url: "https://emulsive.org/featured/the-evolution-of-the-camera-as-seen-through-x-ray-imaging" },
];

for (const build of [frontCasting, sideWalls, socketFrame, topCover, bottomCover, rearCover, mount, controls, shutter, charge, jackBoard, chamber, gripBoard, stabiliser, sensorStack, heatPlate, mainBoard, ports, cardBoard, battery, dials, releaseSet, commandDials, shoeAndMics, viewfinder, eyecup, screen, keys, tripod, barrel, cells, aperture, focusing, electronics, seals, boardFlexes, frontFlexes, topFlexes, rearFlexes, wires]) build();

const EXPLODE = M.explode(["base", "battery-pack", "lens", "eyecup", "rear", "top", "boards", "cards", "stabiliser", "front"], { stagger: 0.11 }, { yaw: -0.5, pitch: 0.34 });
for (const [name, at] of Object.entries({
  "mount.face": [0, 0, 0], "sensor.face": [SENSOR, 0, 0], "body.front": [FACE, 0, 0], "body.back": [BACK, 0, 0], "body.base": [0, 0, BASE], shoulder: [0, 0, SHOULDER], "hump.top": [0, 0, HUMP_TOP],
  "grip.front": [9.2, 0, 0], "eyecup.back": [CUP.x0, 0, 0], "lcd.back": [L.x0, 0, 0], "dial.iso": [ISO.x, ISO.y, 0], "dial.shutter": [SS.x, SS.y, 0], "dial.exposure": [EC.x, EC.y, 0], release: [REL[0], REL[1], 0], "dial.front": [FD[0], FD[1], 0], "dial.rear": [RD[0], RD[1], 0], "viewfinder.screw": [-22.66, 15.58, 37.5], "surround.base": [SURROUND[0][0], SURROUND[0][1], 0], "surround.knee": [SURROUND[1][0], SURROUND[1][1], 0], "surround.top": [SURROUND[2][0], SURROUND[2][1], 0], "focus.selector": [0, ...MODE], "lcd.edge": [0, L.y0, 0], "flange.screw": [-43.1, 18.25, 42], "battery.cells": [PACK.cell, PACK.y, 0], "battery.cell.pitch.a": [0, PACK.y + PACK.half, 0], "battery.cell.pitch.b": [0, PACK.y - PACK.half, 0], "motor.axis": [MOTOR.x, 0, MOTOR.z], "shutter.front": [-9.2, 0, 0], "card-bay.plate": [0, 72.45, 0], "key.plate": [-36.8, 0, 0], "rear.screw.1": [-39.75, 57.05, 23.9], "rear.screw.2": [-40.35, 65.2, 1.6], "grip.screw": [7.5, 57, -10], "grip-board.face": [-2.3, 0, 0], "port.wall": [0, -51.1, 0], "grip.foot": [0, gripAt(-10)[0][1], -10], "contact.first": PINS[0], "contact.last": PINS.at(-1), "microphone.hole": [MIC.x, facet(1, MIC.z), 0], tripod: [-24.3, 0, 0], "jack.microphone": JACKS.microphone, "jack.remote": JACKS.remote, "key.ael": [0, KEYS[0][0], KEYS[0][1]], "key.disp": [0, KEYS[1][0], KEYS[1][1]], "focus.stick": [0, ...STICK], "selector.pad": [0, ...PAD],
  ...Object.fromEntries(BUTTONS.map(([id, y]) => [`button.${id}`, [0, y, 32.6]])),
  "usb-c": [USB.x, 0, USB.z], hdmi: [HDMI.x, 0, HDMI.z], stop: [STOP, 0, 0], "eyepiece.axis": [0, 0, EV.axis], "stabiliser.front": [PLATE.x1, 0, 0], "stabiliser.rear": [RPLATE.x0, 0, 0], "shutter.dial.top": [0, 0, 46.9], "board.rear": [BOARD.x0, 0, 0],
  ...Object.fromEntries(Object.entries(HOLES).map(([id, [y, z]]) => [`board.hole.${id}`, [0, y, z]])), ...Object.fromEntries(PILLARS.map(([y, z], i) => [`pillar.${i + 1}`, [0, y, z]])), ...Object.fromEntries(CARD_AT.map(([y, z], i) => [`cards.screw.${i + 1}`, [0, y, z]])),
})) M.mark(name, at);
M.mirror("y");
M.prims.push(...gripShells());
const prims = M.prims, views = ["above", "rear"];
const gripPlan = [[-4.9, 47.5], [2.52, 51.49], [5.37, 52.3], [7.3, 53.5], [8.53, 55.36], [9.14, 57.6], [9.03, 59.94], [8.32, 62.2], [6.69, 65.2], [4.35, 69.6], [2.2, 71.85], [-0.23, 73.3], [-3.08, 74.4], [-6.65, 75.8], [-9.5, GRIP]], portCorner = [[-9.5, PORT], [-8.15, -51.3], [-6.56, -50], [-5.6, -48.2], [-5.1, -46.2], [-4.9, -43.7]], gripSide = [[9.2, 5], [8.9, 8.8], [8.12, 12.5], [6.77, 16.2], [5.32, 19.9], [4.24, 23.6], [3.9, SEAM]];
const rect = (y0, y1, z0, z1) => [[y0, z0], [y1, z0], [y1, z1], [y0, z1]];
const ENVELOPE = [
  p.shell({
    top: { outline: [[-31, PORT], [-35.4, -51.4], [-38.4, -49.6], [-40.6, -46.8], [BACK, -43.6], [BACK, 65], [-41, 69], [-39.5, 72.2], [-37.4, 74.4], [-35, 75.6], [-31, GRIP], [-10, GRIP], ...gripPlan.slice(0, -1).reverse(), [FACE, 46], ...portCorner.slice().reverse().map(([x, y]) => [x + 0.8, y])], depth: SHOULDER - BASE, from: BASE, fillet: 0.5, smooth: false },
    front: { outline: rect(PORT, GRIP, -SHOULDER, -BASE), depth: 51, from: BACK, fillet: 0.5, smooth: false },
    side: { outline: [[BACK, -BASE], [8.4, -BASE], [9.2, -BASE - 1.4], ...gripSide.map(([x, h]) => [x, -h]), [3.9, -SHOULDER], [-34.2, -SHOULDER], [BACK, -26]], depth: GRIP - PORT, from: PORT, fillet: 0.5, smooth: false },
  }, WALL, MG),
  p.shell({
    front: { outline: [...HUMP.map(([y, h]) => [y, -h]), ...HUMP.slice().reverse().map(([y, h]) => [-y, -h])].map(([y, v]) => [y, v > -37 ? -30 : v]), depth: 40.2, from: -43, fillet: 0.5, smooth: false },
    side: { outline: [[-2.8, -30], [-2.8, -46.2], [-20.1, -HUMP_TOP], [-39.5, -HUMP_TOP], [-42.6, -52.9], [-43, -45], [-41.3, -41.8], [-41.3, -30]], depth: 46.6, from: -23.3, fillet: 0.5, smooth: false },
  }, WALL, MG),
  p.shell({
    top: { outline: [[-31, PORT], [-38.4, -49.6], [BACK, -43.6], [BACK, 65], [-39.5, 72.2], [-35, 75.6], [-31, GRIP], ...gripAt(12).slice().reverse(), [FACE, 40], ...portCorner.slice().reverse().map(([x, y]) => [x + 0.8, y])], depth: 32, from: 4, fillet: 0.5, smooth: false },
    front: { outline: rect(PORT, GRIP, -36, -4), depth: 51, from: BACK, fillet: 0.5, smooth: false },
  }, WALL, MG),
  p.shell({
    top: { outline: topPlan, depth: SHOULDER - 24, from: 24, fillet: 0.5, smooth: false },
    front: { outline: rect(PORT, GRIP, -SHOULDER, -24), depth: 51, from: BACK, fillet: 0.5, smooth: false },
  }, WALL, MG),
].map((q) => p.mirrorPrim({ ...q, part: "envelope", label: "envelope" }, "y"));
const seen = (at) => M.seen(at);
const LEDGER = JSON.parse(readFileSync(join(HERE, "ledger.json"), "utf8"));
const turnEntry = (e) => { let c = e.check; const away = (v) => (v == null ? v : -v); if (c?.within) { const [x0, y0, z0, x1, y1, z1] = c.within; c = { ...c, within: [x0, -y1, z0, x1, -y0, z1] }; e = { ...e, check: c }; } if (Array.isArray(e.value) && e.value.length === 3) return { ...e, value: [e.value[0], away(e.value[1]), e.value[2]] }; if (c?.axis !== "y" || c.what === "size") return e; return { ...e, value: away(e.value), check: { ...c, what: c.what === "min" ? "max" : c.what === "max" ? "min" : c.what } }; };
const HANDED = [
  { view: "above", what: "the grip", a: seen([0, 60, 0]), b: seen([0, 0, 0]), side: "below", near: { what: "the sensitivity dial on the top plate", at: seen([ISO.x, ISO.y, 45]), than: seen([ISO.x, ISO.y, BASE]), behind: "the base" }, source: "Fujifilm's top render, turned so the lens points right: the grip is on the camera's right, at the bottom" },
  { view: "rear", what: "the grip", a: seen([-20, 60, 0]), b: seen([-20, 0, 0]), side: "right", near: { what: "the LCD", at: seen([L.x0, 0, 0]), than: seen([30, 0, 0]), behind: "the lens" }, source: "Fujifilm's rear view and Tom's Guide's rear photograph: the grip on the right" },
];
const MECHANICS = { chains: [
  { name: "focus drive", parts: ["focus", "lens-barrel"] }, { name: "aperture", parts: ["iris", "lens-barrel"] }, { name: "elements to mount", parts: ["lens-elements", "lens-cells", "lens-barrel", "mount", "front-casting"] },
  { name: "shutter charge", parts: ["shutter-charge", "shutter", "front-casting"] }, { name: "stabiliser", parts: ["sensor", "stabiliser", "front-casting"] },
  { name: "heat path", parts: ["stabiliser", "heat-plate", "main-board"] }, { name: "main board", parts: ["main-board", "stabiliser"] }, { name: "jack board", parts: ["jack-board", "front-casting"] },
  { name: "card board", parts: ["card-board", "battery-chamber", "front-casting"] }, { name: "battery", parts: ["battery", "bottom-cover"] }, { name: "rear cover to heat posts", parts: ["heat-plate", "rear-cover"] },
  { name: "tripod", parts: ["tripod", "rear-cover"] }, { name: "LCD hinge", parts: ["lcd", "rear-cover"] },
  { name: "sensitivity dial", parts: ["dial-iso", "top-cover"] }, { name: "shutter-speed dial", parts: ["dial-shutter", "top-cover"] }, { name: "exposure dial", parts: ["dial-exposure", "top-cover"] },
  { name: "front dial", parts: ["dial-front", "top-cover"] }, { name: "rear dial", parts: ["dial-rear", "top-cover"] }, { name: "release", parts: ["release", "top-cover"] }, { name: "viewfinder", parts: ["viewfinder", "top-cover"] },
] };
const PRESCRIPTION = { part: "lens-elements", axis: "x", within: 0.3, source: "US 2017/0010441 A1, Example 1", surfaces: [["S1", 41.74], ["S2", 38.95], ["S3", 38.85], ["S5", 33.91], ["S6", 30.7], ["S7", 29.85], ["S9", 18.36], ["S10", 15.23], ["S11", 15.01], ["S14", 2.26], ["S15", -3.26], ["S16", -4.26]] };
const OUTSIDE = ["lens-*", "iris", "focus", "seals", "mount", "front-controls", "viewfinder", "eyecup", "lcd", "rear-controls", "dial-*", "release", "shoe", "tripod", "bottom-cover", "screws-*", "side-walls", "front-casting", "top-cover", "rear-cover", "microphones", "ports", "leatherette", "flex-rear"];
if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the glass in the lens", part: "lens-elements", of: ["lens-elements"], view: "above" }],
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  mechanics: MECHANICS, wiring: { min: 8, to: ["shutter-charge", "main-board", "jack-board", "battery-chamber", "front-controls"] }, view: views, views, kv: KV, envelope: ENVELOPE, ground: ["front-casting"],
  detail: { views: ["rear"] }, handed: HANDED, maxEmpty: 0.08, allow: { seals: ["rear"] }, outside: OUTSIDE, explode: EXPLODE, housings: [], free: ["flex-*"],
  size: [GRIP - PORT, HUMP_TOP - BASE, 9.2 - BACK], sources: SOURCES, parts: M.parts, ledger: { ...LEDGER, entries: LEDGER.entries.map(turnEntry) }, marks: Object.fromEntries(Object.entries(M.marks).map(([id, at]) => [id, seen(at)])),
  tone: { views, even: 0.8, cell: 0.5, emptiest: 0.15, reason: "sampled every 0.5 mm, because on the usual grid of 1.5 mm the same patch reads 0.099 or 0.101 depending on where the grid starts; the grip in front of the battery and the shoulders beside the dials are really open in the teardown; a Nikon D300, whose grip is filled, reads 0.49", rear: { emptiest: 0.1, reason: "with the top cover off, IRreCams' photograph of the body from behind shows the plain background between the lid of the battery chamber and the line of the top cover, so the beam meets only the two walls and a flex there" } }, mass: { groups: [{ name: "lens", parts: ["lens-*", "iris", "focus", "seals"], grams: 170 }, { name: "body with battery and card", not: ["lens-*", "iris", "focus", "seals"], grams: 557 }], within: 0.2 }, prescription: PRESCRIPTION,
  silhouette: { ...JSON.parse(readFileSync(join(HERE, "outline.json"), "utf8")), without: ["lens-*", "iris", "focus", "seals"], source: "Fujifilm's press pictures and Tom's Guide's photograph of the back" },
});
const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 16);
const initial = k.render(prims, { view: "above", kv: KV, fit: fits.above });
const label = "An X-ray of a Fujifilm X-T5 with an XF 35 mm f/2 lens, seen from the top: nine lens elements in their barrel, the mount, the shutter with its drive tower, the sensor on its stabiliser, the main board, two card slots, two round battery cells in the grip, the dials with their encoders, the viewfinder and the screen in its pocket.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${k.packPrims(prims)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: { sharpen: 0.2, even: 0.8 } });
`;
const body = k.plateHtml({
  fig: "Fig 5",
  title: "Fujifilm X-T5",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: "A Fujifilm X-T5 with the XF 35 mm f/2 lens, seen from the top: the lens points right and the grip is at the bottom. The outside follows six of Fujifilm's press pictures and one photograph of the back, to about 0.15 mm on average and 0.6 mm at the worst place. The inside follows two things: photographs of an X-T5 taken apart, for the shape, width and height of each part, and a real X-ray of an X-T5 with another lens, seen from above, for how deep each part sits. The battery cells, the steel plates, the screws and the gaps between them lie where that X-ray shows them, most to within half a millimetre. The main board carries 1,093 parts placed one by one. The lens is the design in Fujifilm's patent, each element in its own glass. Some things no picture shows clearly, so they are estimated: the stabiliser's coils and magnets, the shutter's blades and tower, the inside of the lens barrel, the glass in the viewfinder, what lies under the black film on the main board, the folds of the flexes, what the small board in the grip does, and the height of a few parts that only the X-ray shows. The kV scale counts the beam's average energy, so 80 here is a harder beam than a tube set to 80 kV. Tap to take the camera apart in the order a repairer would.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Fujifilm X-T5 camera with a 35 mm lens: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the top and rear views" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="above view at ${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
  riso: { paper: "cream", parts: ["lens-elements", "sensor"] },
});
const file = theme === "print" ? "fujifilm-x-t5-print.html" : "fujifilm-x-t5.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Fujifilm X-T5, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
