import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const SHAPE = JSON.parse(readFileSync(join(HERE, "shape.json"), "utf8"));
export const ORIGIN = [150.65, 0.3, 20.05];
const AL = "aluminium", CU = "copper", ST = "steel";
const F0 = 27.63, R0 = 29.4;
const CX = 150.65, CY = 0.365, FAN = [59.61, 241.69];
const Z = { front: 0, skin: 2.4, arm: 11, chamber0: 16.45, chamber1: 25.45, recess: 24.5, die: 24.6, frame: 24.4, sub: 25.55, sub1: 27.05, pcb0: 27.63, pcb1: 29.4, clamp0: 30, clamp1: 31, plate0: 33.4, plate1: 35, trim: 35.1, back: 40.1 };

export const shift = (prim, d) => {
  const [dx, dy, dz] = d, out = { ...prim }, by = { top: [dx, dy, dz], bottom: [dx, dy, dz], side: [dx, -dz, dy], front: [dy, -dz, dx] }, flat = (pts, m) => (Array.isArray(pts[0][0]) ? pts.map((q) => flat(q, m)) : pts.map(([u, v]) => [u + m[0], v + m[1]]));
  if (prim.at) out.at = prim.at.map((c, i) => c + d[i]);
  if (prim.kind === "array") out.of = prim.of.map((q) => shift(q, d));
  if (prim.kind === "outline") { const m = by[prim.view ?? "top"]; out.points = flat(prim.points, m); out.z = (prim.z ?? 0) + m[2]; } else if (prim.points) out.points = prim.points.map((q) => q.map((c, i) => c + d[i]));
  if (prim.faces) out.faces = Object.fromEntries(Object.entries(prim.faces).map(([name, f]) => { if (name === "surface") return [name, { ...f, box: [f.box[0] + dx, f.box[1] + dy, f.box[2], f.box[3]], top: f.top.map((v) => +(v + dz).toFixed(3)), bottom: f.bottom.map((v) => +(v + dz).toFixed(3)) }]; const m = by[name]; return [name, { ...f, outline: flat(f.outline, m), from: (f.from ?? -f.depth / 2) + m[2] }]; }));
  return out;
};
export const HOME = ORIGIN.map((c) => -c);

export const M = new p.Model();
const A = {
  tail: M.assembly("tail-screws", "Two tail screws", [40, 0, 0]),
  bracket: M.assembly("bracket", "Slot bracket with its screws", [-46, 0, 0]),
  trim: M.assembly("trim", "Back trim: one ring with the X", [0, 0, 268]),
  trimScrews: M.assembly("trim-screws", "Four screws under the back trim", [0, 0, 248]),
  top: M.assembly("top-cover", "Top cover, on the power connector's edge", [86, 86, 0]),
  slot: M.assembly("slot-cover", "Slot cover, on the PCIe edge", [86, -86, 0]),
  pcie: M.assembly("pcie", "PCIe board", [0, 0, 226]),
  plate: M.assembly("rear-plate", "Rear plate with its fins", [0, 0, 196]),
  flex: M.assembly("display-flex", "Flexes unplugged from the board", [0, 0, 168]),
  clamp: M.assembly("retention", "Retention frame and its four screws", [0, 0, 146]),
  board: M.assembly("main-board", "Main board", [0, 0, 122]),
  sink: M.assembly("heatsink", "Heatsink: vapour chamber, ten pipes, four fin fields", [0, 0, 50]),
  fans: M.assembly("fans", "Two fans", [0, 0, -62]),
  display: M.assembly("display", "Display board with its four sockets", [36, 0, 0]),
  chassis: M.assembly("chassis", "Chassis with the front X", [0, 0, 0]),
};
const P = {
  chassis: M.part("chassis", "Chassis: one aluminium casting, two fan frames joined by the front X, walls 3.6 mm thick", AL, A.chassis),
  panels: M.part("front-panels", "Front panels: two inner triangles and the corners round the fans", AL, A.chassis),
  brackets: M.part("front-brackets", "Front brackets: two stamped steel plates behind the triangles, bent up along the X, with four tabs", ST, A.chassis),
  frontScrews: M.part("front-screws", "Front screws: eight in the brackets, two through the centre board", ST, A.chassis),
  centre: M.part("centre-board", "Centre board: a small one behind the front X, with a ribbon socket of eight contacts and two steel clips (its edge does not show in the scan)", "pcb", A.chassis),
  bars: M.part("edge-bars", "Edge bars: four bars let into the long walls, three about 21 mm long and one of 7 mm, as dense as ferrite (use not known)", ST, A.chassis),
  logo: M.part("logo-light", "Logo light: the board behind GEFORCE RTX on the top edge", "pcb", A.chassis),
  logoLead: M.part("logo-lead", "Logo light's lead: two wires, down past the fins and through the notch in the board to a plug on its back", CU, A.chassis),
  lightsTop: M.part("lights-top", "Lights in the top cover: two strips in pockets on the front, a contact plate, and a steel socket on the back (their feed is not traced)", "pcb", A.top),
  lightsSlot: M.part("lights-slot", "Lights in the slot cover: the same set, turned over", "pcb", A.slot),
  topCover: M.part("top-cover", "Top cover: front and back triangle and the slotted edge with the connector pocket, in one piece", AL, A.top),
  slotCover: M.part("slot-cover", "Slot cover: the same shape, with a saddle for the slot's latch", AL, A.slot),
  trimScrews: M.part("trim-screws", "Trim screws: four, round the X", ST, A.trimScrews),
  trim: M.part("back-trim", "Back trim: ring and X, 5 mm deep, with a small steel clip under its middle", AL, A.trim),
  bracket: M.part("bracket", "Slot bracket: 0.95 mm steel, two slots, with its flange", ST, A.bracket),
  bracketScrews: M.part("bracket-screws", "Bracket screws: four, plus two beside each display socket", ST, A.bracket),
  tail: M.part("tail-screws", "Tail screws: two, into the plate behind the tail wall", ST, A.tail),
  chamber: M.part("vapour-chamber", "Vapour chamber: a copper box 95 × 100 × 9 mm with a brazed rim, a step for the GPU, seven cooling tabs and the pinched stem it was filled through", CU, A.sink),
  posts: M.part("chamber-posts", "Chamber posts: 81 copper pillars between the walls, 24 of them in a sintered sleeve", CU, A.sink),
  wick: M.part("wick", "Wick: a sintered copper layer on both walls and in the pipes", CU, A.sink),
  pipes: M.part("heat-pipes", "Heat pipes: ten, 8 mm, pressed to 10 × 6.6 mm where they enter the chamber, closed by a crimped tip", CU, A.sink),
  finsA: M.part("fins-bracket", "Fin stack, bracket side: 56 fins at 1.50 mm, dished behind, each with an S-bend", AL, A.sink),
  finsB: M.part("fins-tail", "Fin stack, tail side: 59 fins, the mirror image", AL, A.sink),
  block: M.part("fins-middle", "Middle fins: 46 above and 62 below the X, standing on the chamber", AL, A.sink),
  rods: M.part("tie-rods", "Tie rods: four through the fin stacks, threaded at both ends", ST, A.sink),
  fanPlates: M.part("fan-plates", "Fan plates: two steel plates let into the fins, soldered along two strips, with four ears each", ST, A.sink),
  sinkBrackets: M.part("heatsink-clips", "Heatsink clips: four steel springs that hook into the long walls, one of them on a foot with two screws", ST, A.sink),
  tailPlate: M.part("tail-plate", "Tail plate: a dense bar, 37 × 6.6 × 3.3 mm, inside the tail wall between the two tail screws (its metal and its use are not known)", CU, A.chassis),
  standoffs: M.part("standoffs", "Standoffs: four threaded sleeves in the chamber's bosses", ST, A.sink),
  metal: M.part("liquid-metal", "Liquid metal on the die: a gallium alloy, with the bead squeezed out round its edge", "liquidmetal", A.sink),
  barrier: M.part("barrier", "Barrier: the gasket that holds the liquid metal in", "rubber", A.sink),
  pads: M.part("thermal-pads", "Thermal pads: on the memory, the power stages and the inductors", "ceramic", A.sink),
  board: M.part("main-board", "Main board PG144: 117 × 120 mm, 1.7 mm thick, with four of its copper layers", "pcb", A.board),
  gpu: M.part("gpu", "GB202: 750 mm² die on a 63 × 56 mm package, a nickel frame and 5,803 solder balls", "silicon", A.board),
  memory: M.part("memory", "GDDR7 memory: sixteen Samsung chips, 266 solder balls each", "silicon", A.board),
  inductors: M.part("inductors", "Power inductors: 34 tall ones marked 85N and five flat ones", "ferrite", A.board),
  tantalum: M.part("tantalum-capacitors", "Tantalum capacitors: nineteen with a sintered slug", "tantalum", A.board),
  polymer: M.part("polymer-capacitors", "Polymer capacitors: 40, as long as those but 1.9 mm tall, of stacked foil", AL, A.board),
  stages: M.part("power-stages", "Power stages: 34, one for each tall inductor, 30 in front and four under the die", CU, A.board),
  chips: M.part("controllers", "Controllers: the regulator controller, six smaller chips, a crystal, and two round studs under the die", CU, A.board),
  passives: M.part("passives", `Small parts: ${(SHAPE.front.length + SHAPE.back.length).toLocaleString("en")} capacitors and resistors and the current shunt, each placed off the scan`, "bariumtitanate", A.board),
  sockets: M.part("board-sockets", "Board sockets: the four-row plug to the PCIe board, the display socket, two fan sockets, a plug for the logo light, two spring pins and two posts", CU, A.board),
  power: M.part("power-connector", "12V-2x6 connector: set at 45°, twelve pins on two copper plates, four sense pins", CU, A.board),
  frame: M.part("retention-frame", "Retention frame: a 1 mm steel plate with four legs and a window", ST, A.clamp),
  gpuScrews: M.part("gpu-screws", "GPU screws: four, through the frame and the board into the chamber", ST, A.clamp),
  plate: M.part("rear-plate", "Rear plate: aluminium, with a window behind the GPU", AL, A.plate),
  plateFins: M.part("rear-fins", "Rear fins: two triangles of 33 fins on the rear plate", AL, A.plate),
  plateScrews: M.part("plate-screws", "Corner screws: four, through the board into the chassis", ST, A.plate),
  pcie: M.part("pcie-board", "PCIe board: x16 finger with 82 contacts a side, seventeen pairs of tracks on each face", "pcb", A.pcie),
  pcieBars: M.part("pcie-stiffeners", "PCIe stiffeners: two steel strips on the board, screwed to the rear plate", ST, A.pcie),
  pcieScrews: M.part("pcie-screws", "PCIe screws: six, and two pins", ST, A.pcie),
  fanTails: M.part("fan-flex-ends", "Fan flex ends: the last two centimetres of the two fan flexes, in their sockets on the board", CU, A.flex),
  flexD: M.part("display-flex", "Display flex: over the board's edge, then on edge along the slot side to the display board", CU, A.flex),
  rotor: M.part("fan-rotors", "Fan rotors: 116 mm ring, seven blades, seven ribs in the hub, and two balancing weights in the left one", "plastic", A.fans),
  magnets: M.part("fan-magnets", "Magnet ring: ferrite in a steel cup, 23 mm across", "magnet", A.fans),
  stators: M.part("fan-stators", "Stators: twelve wound teeth", CU, A.fans),
  bearings: M.part("fan-bearings", "Bearings: shaft and sleeve, 9 mm across", "brass", A.fans),
  bases: M.part("fan-bases", "Fan bases: motor board and base plate", "pcb", A.fans),
  fanFlex: M.part("fan-flexes", "Fan flexes: two, along the inner end of each fin stack to the board's edge", CU, A.fans),
  fanScrews: M.part("fan-screws", "Fan screws: eight, with eight pins", ST, A.fans),
  display: M.part("display-board", "Display board: upright behind the bracket, with the eight small parts the scan shows", "pcb", A.display),
  dp: M.part("displayport", "DisplayPort: three sockets, twenty contacts each", ST, A.display),
  hdmi: M.part("hdmi", "HDMI: one socket, nineteen contacts, nearest the slot", ST, A.display),
};

const add = (prim, part) => M.add(shift(prim, HOME), part), many = (prims, part) => prims.forEach((q) => add(q, part));
const B = (x0, x1, y0, y1, z0, z1, m, part, e = {}) => add(p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], m, e), part);
const box = (x0, x1, y0, y1, z0, z1, m, e = {}) => p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], m, e);
const slab = (points, z0, z1, m, part, e = {}) => add(p.outline(points, z1 - z0, m, { view: "top", z: (z0 + z1) / 2, smooth: false, ...e }), part);
const across = (yz, x0, x1, m, part, e = {}) => add(p.outline(Array.isArray(yz[0][0]) ? yz.map((l) => l.map(([y, z]) => [y, -z])) : yz.map(([y, z]) => [y, -z]), x1 - x0, m, { view: "front", z: (x0 + x1) / 2, smooth: false, ...e }), part);
const C = ([x, y], z0, z1, r, m, part, e = {}) => add(p.cyl([x, y, (z0 + z1) / 2], "z", r, Math.abs(z1 - z0), m, e), part);
const T = ([x, y], z0, z1, r, inner, m, part, e = {}) => add(p.tube([x, y, (z0 + z1) / 2], "z", r, inner, Math.abs(z1 - z0), m, e), part);
const T2 = (c, axis, r, inner, l, m, part, e = {}) => add(p.tube(c, axis, r, inner, l, m, e), part);
const screw = (at, axis, o, part) => many(p.screw(at, axis, { headR: 1.7, headH: 1, shankR: 0.75, length: 5, pitch: 0.8, drive: "hex", ...o }), part);
const tap = (at, axis, length, r, m, part) => add(p.cyl(at.map((c, i) => c + (axis[i] * length) / 2), axis, r, length, m, { density: -1 }), part);
const row = (count, step, of, m, part, e = {}) => add(p.lineup(count, step, of, m, e), part);
const circle = ([x, y], r, n = 48) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * r, y + Math.sin((i / n) * Math.PI * 2) * r]);
const loop = (q) => (Array.isArray(q[0][0]) ? q : [q]);
const turn = (s, x) => (s < 0 ? x : 2 * CX - x);
const S2 = Math.SQRT1_2;

for (const [z0, z1, L] of SHAPE.chassis) slab(L, z0, z1, AL, P.chassis);
const cut = (x0, x1, y0, y1, z0, z1, m, part, d = 1, e = {}) => B(x0, x1, y0, y1, z0, z1, m, part, { density: -d, ...e });
slab(SHAPE.cornerPlates, 0.9, 2.4, AL, P.panels);
for (const L of SHAPE.frontTri) slab(L, 0.9, 3.9, AL, P.panels);
for (const L of SHAPE.frontBracket) slab(L, 3.95, 4.45, ST, P.brackets);
for (const L of SHAPE.frontTabs) slab(L, 10.65, 11.1, ST, P.brackets);
for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
  const at = (x, y) => [turn(sx, x), sy > 0 ? y : 2 * CY - y], a = at(118.4, 22.9), b = at(128.7, 12.6), c = at(128.2, 21.5), e = at(124.6, 10.05);
  add(p.strip([[...a, 7.55], [...b, 7.55]], "z", 6.2, 0.5, ST), P.brackets);
  screw([...c, 11.1], [0, 0, -1], { headR: 1.5, headH: 0.7, shankR: 0.62, length: 3.2, pitch: 0.6 }, P.frontScrews); tap([...c, 11.05], [0, 0, -1], 3.3, 0.95, AL, P.chassis);
  screw([...e, 4.45], [0, 0, -1], { headR: 1.35, headH: 0.6, shankR: 0.55, length: 2.6, pitch: 0.6 }, P.frontScrews); tap([...e, 3.95], [0, 0, -1], 2.2, 0.88, AL, P.panels);
}
for (const y of [6.2, -6.3]) { screw([150.8, y, 13.75], [0, 0, -1], { headR: 1.15, headH: 1.3, shankR: 0.55, length: 2.95, pitch: 0.6 }, P.frontScrews); slab([Array.from({ length: 28 }, (_, i) => [150.9 + 4.3 * Math.cos((i / 14) * Math.PI), y + 1.55 * Math.sin((i / 14) * Math.PI)]), circle([150.8, y], 0.66, 14)], 11, 12.9, AL, P.chassis); }
for (const [x, y, long, wide] of [[164.75, 12.73, 8.25, 2.4], [185.65, 33.2, 10.5, 2.75]]) add(p.box([x, y, 12.45], [long, wide, 3.1], AL, { u: [S2, S2, 0], v: [-S2, S2, 0] }), P.chassis);
{
  const C0 = [153.0, 0.9], u = [S2, -S2, 0], v = [S2, S2, 0], of = (a0, a1, b0, b1, z0, z1, m, e = {}) => { const a = (a0 + a1) / 2, b = (b0 + b1) / 2; return p.box([C0[0] + S2 * (a + b), C0[1] + S2 * (b - a), (z0 + z1) / 2], [a1 - a0, b1 - b0, z1 - z0], m, { u, v, ...e }); };
  const put = (...q) => add(of(...q), P.centre), run = (...q) => M.add(p.lineup(8, [S2 * 0.5, -S2 * 0.5, 0], [shift(of(...q), HOME)], q[6]), P.centre), holes = [6.2, -6.3].map((y) => circle([150.8, y], 0.75, 14));
  slab([p.roundPolygon([[144.85, -8.3], [156.05, -8.3], [156.05, 8.3], [144.85, 8.3]], 1.2), ...holes], 12.9, 13.7, "pcb", P.centre); slab([p.roundPolygon([[145.3, -7.9], [155.6, -7.9], [155.6, 7.9], [145.3, 7.9]], 1), ...holes], 13.26, 13.33, CU, P.centre, { density: 0.6 });
  put(-2.9, 2.9, -1.0, 1.9, 13.72, 14.08, "plastic", { density: 1.6 }); put(-2.9, 2.9, -0.1, 1.9, 14.5, 14.95, "plastic", { density: 1.6 }); for (const s of [-1, 1]) { put(s * 2.55 - 0.14, s * 2.55 + 0.14, -0.6, 1.7, 13.75, 14.95, ST); put(s * 2.82 - 0.1, s * 2.82 + 0.1, -0.1, 1.9, 14.08, 14.5, "plastic", { density: 1.6 }); }
  run(-1.83, -1.67, -1.0, 0.95, 14.1, 14.28, CU); run(-1.84, -1.66, -1.55, -0.95, 13.7, 13.88, "solder");
  B(147.6, 148.95, -1.5, 1.35, 13.75, 14.75, "plastic", P.centre, { density: 1.8 }); for (const [x, y] of [[147.4, 0.92], [147.4, -1.07], [149.1, -0.1]]) B(x - 0.28, x + 0.28, y - 0.24, y + 0.24, 13.7, 14.2, "solder", P.centre);
  for (const [x, y] of [[148.0, 2.2], [149.1, -2.95]]) B(x - 0.5, x + 0.5, y - 0.25, y + 0.25, 13.7, 14.2, "bariumtitanate", P.centre, { density: 0.4 });
  for (const x of [143.9, 157.0]) { for (const s of [-1, 1]) B(x + s * 0.68 - 0.23, x + s * 0.68 + 0.23, -1.55, 2.1, 11.6, 14.6, ST, P.centre); for (const [y0, y1] of [[-1.55, 0.62], [0.92, 2.1]]) B(x - 0.91, x + 0.91, y0, y1, 14.6, 15.0, ST, P.centre); }
}
for (const [x0, x1, s, z, tall] of [[52.5, 73.1, 1, 30.9, 9.6], [2 * CX - 73.2, 2 * CX - 51.6, 1, 30.9, 9.6], [38.9, 45.5, -1, 32.1, 5.4], [229.3, 252, -1, 30.9, 9.6]]) {
  const c = [(x0 + x1) / 2, s > 0 ? 59.15 : -58.8, z], v = [0, -0.19 * s, 0.982];
  add(p.box(c, [x1 - x0 + 0.1, tall + 0.1, 3.3], AL, { u: [1, 0, 0], v, r: 1.6, density: -1 }), P.chassis);
  add(p.box(c, [x1 - x0, tall, 3.2], "ferrite", { u: [1, 0, 0], v, r: 1.55, density: 1.1 }), P.bars);
}

{
  const OUT = [[52, 0], [55.3, 0.1], [57.8, 0.7], [59.6, 1.8], [60.8, 3.2], [61.55, 5], [61.95, 7.2], [62.1, 10.5], [62.1, 26.5], [61.85, 30], [61.2, 33.2], [60.2, 36], [58.6, 38], [56.5, 39.4], [54, 40], [52, 40.1]];
  const at = (s, [y, z]) => [s > 0 ? y : 2 * 0.17 - y, z], loopOf = (s, pts) => pts.map((v) => at(s, v)), on = (z0, z1) => OUT.filter(([, z]) => z > z0 && z < z1);
  const roof = [[52, 37.6], [56.6, 37.4], [57.55, 36.45], [57.75, 34.7], [60.2, 34.6], [60.4, 33.5], [60.4, 19.8]];
  const FULL = [...OUT, ...roof, [57.4, 17.4], [57.4, 6], [57, 3.4], [55.4, 2.4], [52, 2.4]];
  const FRONT = [...on(-1, 9), [62.05, 9.1], [57.4, 6.4], [57, 3.4], [55.4, 2.4], [52, 2.4]], SLAT = [[62.08, 12.2], [62.1, 15.4], [57.4, 12.0], [57.4, 9.4]], BACK = [[62.1, 18.8], ...on(18.9, 41), ...roof, [57.4, 17.6], [57.4, 15.2]];
  const run = (s, x0, x1, kind, part) => { for (const L of kind === "slot" ? [FRONT, SLAT, BACK] : [FULL]) across(loopOf(s, L), x0, x1, AL, part); };
  for (const [s, L, part] of [[1, SHAPE.topFace, P.topCover], [-1, SHAPE.slotFace, P.slotCover]]) { slab(L, 0, 2.4, AL, part); slab(L, 37.6, 40.1, AL, part); }
  for (const [z0, z1, L] of SHAPE.coverPlan.top) slab(L, z0, z1, AL, P.topCover);
  for (const [z0, z1, L] of SHAPE.coverPlan.slot) slab(L, z0, z1, AL, P.slotCover);
  const above = (L, y0) => { const out = []; L.forEach((q, i) => { const n = L[(i + 1) % L.length], a = q[0] >= y0, b = n[0] >= y0; if (a) out.push(q); if (a !== b) { const t = (y0 - q[0]) / (n[0] - q[0]); out.push([y0, q[1] + (n[1] - q[1]) * t]); } }); return out; };
  const ends = (s, x0, x1, part) => { for (const L of [FRONT, SLAT, BACK]) across(loopOf(s, above(L, 57.35)), x0, x1, AL, part); };
  for (const [z0, z1, L] of SHAPE.coverSkin.top) if (L.length) slab(L, z0, z1, AL, P.topCover);
  for (const [z0, z1, L] of SHAPE.coverSkin.slot) if (L.length) slab(L, z0, z1, AL, P.slotCover);
  run(1, 100.4, 180.5, "slot", P.topCover); ends(1, 95.5, 100.4, P.topCover);
  const lip = [[52, 0], [55, 0.15], [57.4, 0.8], [59.2, 1.9], [59.6, 2.4], [52, 2.4]], brow = [[52, 37.6], ...on(37.7, 41).slice(0, -1), [52, 40.1]];
  for (const [s, x0, x1, part] of [[1, 180.5, 200.9, P.topCover]]) { across(loopOf(s, lip), x0, x1, AL, part); across(loopOf(s, brow), x0, x1, AL, part); }
  for (const [x0, x1, L] of [[139.9, 156.5, [[58.1, 2.4], [58.15, 5], [58.1, 9.05], [57.6, 9.05], [53.5, 6.65], [53.5, 2.4]]], [139.9, 156.5, [[58.2, 13.0], [58.2, 15.3], [52.5, 12.1], [53.6, 10.6]]], [138.6, 139.9, [[59.0, 2.4], [59.0, 9], [56.6, 7.9], [54.6, 6.8], [54.6, 2.4]]], [156.5, 157.6, [[58.9, 2.4], [58.9, 9], [57, 8.1], [57, 2.4]]]]) across(loopOf(-1, L), x0, x1, AL, P.slotCover);
  run(-1, 159.4, 200.9, "slot", P.slotCover); ends(-1, 200.9, 205.8, P.slotCover);
  for (const L of [FRONT, SLAT, [[62.1, 18.8], ...on(18.9, 34.2), [60.8, 34.35], [60.4, 34.35], [60.4, 19.8], [57.4, 17.6], [57.4, 15.2]], [[60.0, 36.45], ...on(36.5, 41), ...roof.slice(0, 3)]]) { across(loopOf(-1, L), 100.4, 137.6, AL, P.slotCover); across(loopOf(-1, above(L, 57.35)), 95.5, 100.4, AL, P.slotCover); }
  across(loopOf(-1, [...on(17.4, 34.9), [60.1, 34.8], [60.4, 27], [60.4, 17.6]]), 91.8, 95.5, AL, P.slotCover);
}

for (const [z0, z1, L] of SHAPE.trim) slab(L, z0, z1, AL, P.trim);
for (const x of [150.13, 151.68]) B(x - 0.25, x + 0.25, -1.8, 2.1, 33.6, 36.4, ST, P.trim); B(149.88, 151.93, 0.2, 2.1, 36.4, 37.3, ST, P.trim, { density: 0.6 });
for (const x of [129.3, 171.9]) for (const y of [20.3, -19.9]) { screw([x, y, 36], [0, 0, -1], { headR: 1.45, headH: 0.9, shankR: 0.6, length: 3.4, pitch: 0.6 }, P.trimScrews); T([x, y], 34.95, 36, 1.9, 0.9, AL, P.plate); }
for (const [x, y, part, own] of [[160.1, 16.4, P.topCover, P.lightsTop], [141.4, -15.9, P.slotCover, P.lightsSlot]]) {
  const u = [S2, -S2, 0], v = [S2, S2, 0], c = [x, y, 37.5];
  add(p.box([x, y, 38.3], [7.2, 4.6, 1.5], AL, { u, v, density: -1 }), part);
  add(p.box(c, [7.0, 4.4, 2.8], ST, { u, v, hollow: 0.3, r: 0.3 }), own);
  for (let i = 0; i < 5; i++) add(p.box([x + u[0] * (i - 2) * 1.0, y + u[1] * (i - 2) * 1.0, 37.5], [0.3, 2.6, 2.1], CU, { u, v }), own);
}
for (const [sy, cover, own] of [[1, P.topCover, P.lightsTop], [-1, P.slotCover, P.lightsSlot]]) {
  for (const sx of [-1, 1]) {
    const mid = [CX + sx * 16.8, CY + sy * 23.8], u = [sx * S2, sy * S2, 0], v = [-sx * S2, sy * S2, 0], bar = (off, len, w, z0, z1, m, part, e = {}) => add(p.box([mid[0] + u[0] * off, mid[1] + u[1] * off, (z0 + z1) / 2], [len, w, z1 - z0], m, { u, v, ...e }), part);
    bar(0, 24.8, 5.5, 0.9, 2.45, AL, cover, { density: -1 }); bar(0, 24.6, 5.3, 0.95, 2.35, "polycarbonate", own); bar(0, 24.6, 4.6, 2.4, 3.0, "pcb", own); bar(0, 24, 4, 2.62, 2.7, CU, own, { density: 0.5 });
    for (let i = 0; i < 5; i++) bar((i - 2) * 4.8, 1.4, 1.4, 2.95, 3.55, "ceramic", own);
  }
  const at = [138.3, CY + sy * 20.1], q = { u: [S2, sy * S2, 0], v: [-S2, sy * S2, 0] };
  add(p.box([...at, 3.95], [7.4, 9.8, 1.8], "nylon", { ...q, density: 1.8 }), own); add(p.box([...at, 3.3], [6.4, 8.8, 0.12], CU, q), own);
}

const SIDES = [
  { s: -1, y: [[36.5, 36.5], [18.5, 18.5], [0.55, 0.55], [-17.45, -17.45], [-35.3, -33.3]], tip: [4.5, 14.5, 14.5, 14.5, 16.3], bend: [82, 97.5], shift: [86, 98], fins: P.finsA, first: -21, span: 20.8, squeeze: [98, 100.6] },
  { s: 1, y: [[36.5, 34.0], [18.3, 18.3], [0.3, 0.3], [-17.8, -17.8], [-35.7, -35.9]], tip: [2.45, 2.45, 2.45, 2.45, 2.45], bend: [84.3, 99.8], shift: [82.3, 96.3], fins: P.finsB, first: -24, span: 24, squeeze: [102.8, 105.4] },
];
const PIPE = { r: 4.0, wall: 0.32, wick: 1.15, z: 23.3, zFlat: 20.95, a: 5.3, b: 3.3 }, FIN_T = 0.38, PITCH = 1.4955;
const ease = (t) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
const section = (side, i, u) => { const t = ease((u - side.bend[0]) / (side.bend[1] - side.bend[0])), q = ease((u - side.shift[0]) / (side.shift[1] - side.shift[0])), [y0, y1] = side.y[i]; return { y: y0 + (y1 - y0) * q, z: PIPE.z + (PIPE.zFlat - PIPE.z) * t, a: PIPE.r + (PIPE.a - PIPE.r) * t - 0.62 * ease((u - side.squeeze[0]) / (side.squeeze[1] - side.squeeze[0])), b: PIPE.r + (PIPE.b - PIPE.r) * t }; };

{
  const inStep = ([x, y], r) => x + r > 105.1 && x - r < 178.3 && y + r > -29.1 && y - r < 29.8;
  slab(SHAPE.vcOuter, 16.45, 17.35, CU, P.chamber);
  slab(SHAPE.vcRim, 17.35, 17.65, CU, P.chamber); slab(SHAPE.vcRimMouth, 17.65, 24.25, CU, P.chamber); slab(SHAPE.vcRim, 24.25, 24.6, CU, P.chamber);
  slab(SHAPE.vcBack, 24.6, 25.45, CU, P.chamber); slab(SHAPE.vcRecess, 23.65, 24.5, CU, P.chamber); slab(SHAPE.vcStep, 23.65, 24.6, CU, P.chamber);
  for (const [y, w] of [[27.4, 3.6], [9.4, 3.6], [-8.6, 3.6], [-25.5, 1.8]]) B(92, 100.3, y - w / 2, y + w / 2, 16.6, 25.2, CU, P.chamber);
  for (const y of [9.6, -8.6, -26.6]) B(195.5, 205.6, y - 1.8, y + 1.8, 16.4, 21.2, CU, P.chamber);
  for (const [x0, x1, y0, y1, z0, z1] of [[119.8, 120.7, -44.1, -40.2, 18, 20.8], [123.3, 124.2, -44.1, -40.2, 18, 20.8], [120.7, 123.3, -44.1, -40.2, 17.75, 18], [120.7, 123.3, -44.1, -40.2, 20.6, 20.85], [114.9, 128.5, -47.35, -43.95, 16.75, 17], [116.6, 120.7, -43.95, -41.2, 16.75, 17], [114.9, 128.5, -47.35, -43.95, 20.1, 20.35], [114.9, 119.8, -44.2, -43.95, 17, 20.1], [124.2, 128.5, -44.2, -43.95, 17, 20.1], [114.9, 128.5, -47.35, -47.05, 17, 20.1], [114.9, 115.2, -47.05, -44.2, 17, 20.1], [128.2, 128.5, -47.05, -44.2, 17, 20.1]]) B(x0, x1, y0, y1, z0, z1, CU, P.chamber);
  slab(SHAPE.wickFront, 17.35, 17.95, CU, P.wick, { density: 0.5 }); slab(SHAPE.wickIn, 23.05, 23.65, CU, P.wick, { density: 0.5 }); slab(SHAPE.wickOut, 24.0, 24.6, CU, P.wick, { density: 0.5 });
  const top = (q, r = 1.6) => (inStep(q, r) ? 23.65 : 24.6);
  for (const q of SHAPE.posts.plain) C(q, 17.35, top(q), 1.575, CU, P.posts);
  for (const q of SHAPE.posts.small) C(q, 17.35, top(q, 1.07), 1.07, CU, P.posts);
  for (const q of SHAPE.posts.sleeved) { C(q, 17.35, top(q, 3.05), 1.47, CU, P.posts); T(q, 17.35, top(q, 3.05), 3.05, 1.9, CU, P.posts, { density: 0.42 }); }
  for (const q of SHAPE.posts.smallSleeved) { C(q, 17.35, top(q), 0.94, CU, P.posts); T(q, 17.35, top(q), 2.35, 1.36, CU, P.posts, { density: 0.42 }); }
  for (const q of [[112.2, 38.65], [175.1, 38.65], [112.2, -37.5], [175.1, -37.5]]) T(q, 17.4, 27.6, 2.0, 0.92, ST, P.standoffs);
}

for (const side of SIDES) {
  const X = (u) => turn(side.s, u), mid = (a, b) => (X(a) + X(b)) / 2, N = 96, SPAN = side.span, from = side.bend[0], x0 = side.s < 0 ? from : X(from + SPAN), grid = {};
  side.y.forEach((_, i) => {
    const y = side.y[i][0], tip = side.tip[i], cy = Math.round(((side.y[i][0] + side.y[i][1]) / 2) * 100) / 100, L = from - tip - 6.5;
    add(p.tube([mid(tip + 6.5, from), y, PIPE.z], "x", PIPE.r, PIPE.r - PIPE.wall, L, CU), P.pipes);
    add(p.tube([mid(tip + 6.5, from - 0.1), y, PIPE.z], "x", PIPE.r - PIPE.wall, PIPE.r - PIPE.wall - PIPE.wick, L - 0.1, CU, { density: 0.6 }), P.wick);
    const small = [2.1, 1.4], big = [PIPE.r, PIPE.r - PIPE.wall], flipped = side.s > 0;
    add(p.cone([mid(tip + 1.3, tip + 6.5), y, PIPE.z], "x", flipped ? [big[0], small[0]] : [small[0], big[0]], 5.2, CU, { inner: flipped ? big[1] : small[1], inner2: flipped ? small[1] : big[1] }), P.pipes);
    add(p.cone([mid(tip, tip + 1.3), y, PIPE.z], "x", flipped ? [2.1, 0.9] : [0.9, 2.1], 1.3, CU), P.pipes);
    const top = [], bottom = [], y0 = cy - SPAN / 2, cell = SPAN / N, key = side.y[i].map((v) => v - cy).join();
    if (!grid[key]) {
      for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
        const x = x0 + (k + 0.5) * cell, u = side.s < 0 ? x : 2 * CX - x, q = section(side, i, u), dy = Math.abs(y0 + (j + 0.5) * cell - q.y) - (q.a - q.b), h = dy <= 0 ? q.b : dy < q.b ? Math.sqrt(q.b * q.b - dy * dy) : -Math.min(4, (dy - q.b) * 1.6);
        top.push(+(q.z + h).toFixed(3)); bottom.push(+(q.z - h).toFixed(3));
      }
      grid[key] = { top, bottom };
    }
    add(p.shell({ surface: { box: [x0, y0, SPAN, SPAN], n: N, ...grid[key], fillet: 0.1 }, top: { outline: [[x0, y0 + 1], [x0 + SPAN, y0 + 1], [x0 + SPAN, y0 + SPAN - 1], [x0, y0 + SPAN - 1]], depth: 13, from: 16, trim: true, smooth: false } }, 1.05, CU), P.pipes);
    M.add(p.lineup(6, [-side.s * PITCH, 0, 0], [shift(box(X(81.94) - 0.35, X(81.94) + 0.35, y - 4.4, y + 4.4, 28.2, 28.75, "solder", { density: 0.45 }), HOME)], "solder"), side.fins);
  });
  for (const [x, y0, y1, A, loops] of SHAPE.fins[side.s < 0 ? "L" : "R"]) {
    across(loops, x - FIN_T / 2, x + FIN_T / 2, AL, side.fins);
    if (!A) continue;
    const u = turn(side.s, x), back = (y) => 38.7 - 3.96 * (1 - Math.min(1, Math.hypot((u - 59.6) / 41.3, (y - 0.35) / 46.8)) ** 1.26), a = side.s < 0 && u < 14 ? 29.7 : y0, K = Math.max(3, Math.round((y1 - a) / 9.3)), w = (y1 - a) / K;
    for (let k = 0; k < K; k++) {
      const y = a + (k + 0.5) * w, zt = back(y), zc = zt - 5, bump = (z) => (Math.abs(z - zc) < 2.7 ? (A * (1 + Math.cos((Math.PI * (z - zc)) / 2.7))) / 2 : 0), low = Math.max(27.75, zt - 7.7), zs = [low, ...[-1.35, 0, 1.35, 2.7].map((d) => zc + d).filter((z) => z > low + 0.2), zt];
      add(p.strip(zs.map((z) => [x + bump(z), y, z]), "y", w, FIN_T, AL), side.fins);
    }
  }
  side.y.forEach(([y], i) => {
    const list = SHAPE.fins[side.s < 0 ? "L" : "R"].map(([x]) => x).filter((x) => { const u = turn(side.s, x); return u > side.tip[i] + 6.8 && u < 81; }), a = Math.min(...list), n = list.length;
    M.add(p.lineup(n, [PITCH, 0, 0], [shift(p.tube([a, y, PIPE.z], "x", PIPE.r + 0.27, PIPE.r + 0.04, 0.7, "solder", { density: 0.5 }), HOME)], "solder"), side.fins);
    add(p.tube([mid(side.tip[i] + 6.8, 81), y, PIPE.z], "x", PIPE.r + 0.27, PIPE.r + 0.04, 81 - side.tip[i] - 6.8, AL, { density: 0.7 }), side.fins);
  });
}
for (const [s, u0, y] of [[-1, 4.5, 45.6], [-1, 14.5, -44.3], [1, 3.3, 45.6], [1, 3.3, -44.3]]) {
  const X = (u) => turn(s, u), m = (a, b) => (X(a) + X(b)) / 2;
  add(p.cyl([m(u0 + 8, 83), y, 23.2], "x", 1.35, 83 - u0 - 8, ST), P.rods);
  add(p.tube([m(83, 91.2), y, 23.2], "x", 1.35, 0.8, 8.2, ST), P.rods); add(p.tube([m(u0, u0 + 8), y, 23.2], "x", 1.35, 0.8, 8, ST), P.rods);
}
for (const [s, fins] of [[-1, P.finsA], [1, P.finsB]]) for (const y of [CY + 53.55, CY - 53.55]) {
  const low = s < 0 && y < 0 ? 14 : 22.2;
  if (y > 0 || s > 0) B(turn(s, 9), turn(s, low), y - 0.15, y + 0.15, 24.7, 29.3, AL, fins);
  B(turn(s, 35.8), turn(s, 84), y - 0.15, y + 0.15, 24.7, 29.3, AL, fins);
}
const bent = (yz, thick, x0, x1, m, part) => add(p.band(yz.map(([y, z]) => [y, -z]), thick, Math.abs(x1 - x0), m, { view: "front", z: (x0 + x1) / 2 }), part);
const CLIP = [[56.2, 11.2], [56.55, 13.2], [57.5, 13.75], [58.4, 13.1], [56.5, 6.2], [55.7, 5.2], [54.75, 5.4], [54.25, 6.6], [54.15, 9], [54.15, 32.6], [54.45, 33.7], [55.4, 34.1], [58.2, 30.8], [58.3, 29.8], [57.6, 29.1], [56.4, 29.0]];
for (const s of [-1, 1]) for (const t of [1, -1]) {
  const x = turn(s, 28.6), Y = (y) => (t > 0 ? y : 0.6 - y), foot = s < 0 && t < 0, put = (L) => L.map(([y, z]) => [Y(y), z]);
  if (!foot) { bent(put(CLIP), 0.45, x - 4.8, x + 4.8, ST, P.sinkBrackets); continue; }
  bent(put([[58.55, 10.5], [54.5, 10.5], ...CLIP.slice(9)]), 0.6, x - 4.8, x + 4.8, ST, P.sinkBrackets);
  B(x - 11.6, x + 11.9, Y(58.4), Y(58.9), 7.6, 13.4, ST, P.sinkBrackets);
  for (const dx of [-9.4, 9.2]) screw([x + dx, Y(58.35), 10.5], [0, t, 0], { headR: 1.4, headH: 1.6, shankR: 0.7, length: 1.9, pitch: 0.7 }, P.sinkBrackets);
}
cut(299.0, 302.1, -18.4, 19.2, 27.85, 34.65, AL, P.chassis);
add(p.box([300.55, 0.4, 31.25], [3.0, 37.4, 6.6], CU, { r: 0.35 }), P.tailPlate);
for (const y of [22, -22]) { T2([298.6, y, 30], "x", 2.2, 0.4, 1.4, AL, P.chassis); screw([302.9, y, 30], [-1, 0, 0], { headR: 2.1, headH: 0.9, shankR: 0.72, length: 5, pitch: 0.6 }, P.tail); tap([302.85, y, 30], [-1, 0, 0], 5.1, 1.03, AL, P.chassis); }

for (const fx of FAN) {
  const dir = fx < CX ? 1 : -1, put = (L) => L.map(([x, y]) => [fx + x * dir, CY + y * dir]), slot = put(p.roundPolygon([[13, -4.85], [16.8, -4.85], [16.8, 4.65], [13, 4.65]], 1.1)), ears = [-1, 1].flatMap((a) => [-1, 1].map((b) => [fx + a * 21.4, CY + b * 10])), pins = [-1, 1].flatMap((a) => [-1, 1].map((b) => [fx + a * 21.5, CY + b * 4.3]));
  slab([put(SHAPE.fanPlate), slot, circle([fx, CY], 6.4, 36), ...ears.map((q) => circle(q, 1.05, 16)), ...pins.map((q) => circle(q, 1.15, 16))], 16.95, 18.3, ST, P.fanPlates);
  slab([put(SHAPE.fanBase), slot, circle([fx, CY], 6.35, 36), ...ears.map((q) => circle(q, 2.0, 18))], 15.75, 16.4, ST, P.bases);
  slab([put(SHAPE.fanBase), slot, circle([fx, CY], 6.35, 36), ...ears.map((q) => circle(q, 1.05, 16))], 16.4, 16.9, ST, P.bases);
  for (const q of ears) screw([...q, 16.4], [0, 0, 1], { headR: 1.9, headH: 0.95, shankR: 0.76, length: 2.1, pitch: 0.55 }, P.fanScrews);
  for (const q of pins) C(q, 14.9, 18.35, 1.05, ST, P.fanScrews);
  const [f0, sx] = fx < CX ? [40.07, 1] : [2 * CX - 40.07, -1];
  for (const [n0, count, y0, y1] of [[3, 19, 5.0, 10.9], [1, 24, -11.2, -5.2]]) M.add(p.lineup(count, [PITCH * sx, 0, 0], [shift(box(f0 + sx * PITCH * n0 - 0.3, f0 + sx * PITCH * n0 + 0.3, CY + dir * y0, CY + dir * y1, 18.3, 18.75, "solder", { density: 0.35 }), HOME)], "solder"), P.fanPlates);
}
{
  B(131.4, 155.8, -14.8, 16.0, 24.5, 24.62, "liquidmetal", P.metal);
  for (const [x, w] of [[131.05, 0.5], [156.1, 0.45]]) B(x - w / 2, x + w / 2, -13.6, 14.8, 24.5, 24.95, "liquidmetal", P.metal, { density: 0.8, r: 0.15 });
  const rim = (dx, dy, r) => p.roundPolygon([[-dx, -dy], [dx, -dy], [dx, dy], [-dx, dy]].map(([x, y]) => [143.6 + x, 0.6 + y]), r);
  slab([rim(17.2, 20.6, 1.5), rim(12.9, 16.1, 1.2)], 24.5, 25.5, "rubber", P.barrier, { density: 1.6 });
  for (const [x0, x1, y0, y1] of [[101.8, 174, 45.9, 51.7], [140.8, 193.6, -48.2, -43.2]]) B(x0, x1, y0, y1, 25.45, 26.68, "ceramic", P.pads, { density: 0.85 });
}
for (const [part, list] of [[P.finsA, [[82.3, -14.6, 19.8, 1.8, 1.6, 2.2], [83.25, -20.6, 18.9, 0.8, 2.6, 3], [83.2, -22.1, 21, 1.3, 1.6, 2.2], [82.3, -32.4, 20.5, 2.2, 1.1, 1.6], [82.9, -38.6, 20.5, 1.1, 0.7, 1], [86, 36.5, 27.2, 1.5, 6, 1.4], [84, 0.6, 27.3, 1.3, 5.5, 1.3], [83.7, -17.4, 27.5, 2.1, 6.2, 1.2], [84.2, 18.6, 27.3, 1.3, 5.5, 1.2]]], [P.finsB, [[222.4, 36.3, 27.5, 2.2, 5, 1.1], [227.9, -17.8, 27.5, 1.5, 4.5, 1.1], [215.4, 36.3, 27.6, 1.4, 4.5, 1]]]]) for (const [x, y, z, w, h, t] of list) add(p.box([x, y, z], [w, h, t], "solder", { r: 0.45, density: 0.7 }), part);
{
  const at = (x, y0, inner, outer, lo, hi, s) => { const Y = (y) => (s > 0 ? y : 2 * CY - y); across([[Y(y0), 16.4], [Y(y0), inner], ...(lo > y0 && inner !== outer ? [[Y(lo), inner], [Y(lo), outer]] : [[Y(y0), outer]]), ...hi.map(([y, z]) => [Y(y), z])], x - FIN_T / 2, x + FIN_T / 2, AL, P.block); };
  for (let k = 0; k < 46; k++) {
    const x = 106.64 + PITCH * k, dx = Math.abs(x - CX), y0 = CY + Math.max(10.3, dx + 4.7), low = x < 141.2, step = x > 128 ? CY + 28.3 + (x - 128) : y0;
    at(x, y0, low ? 6 : 6, low ? 3.95 : 6, step, [[56.3, low ? 3.95 : 6], [56.3, 21.4], [52.2, 21.4], [52.2, 16.4]], 1);
    B(x - 0.16, x + 1.15, y0, 51.8, 16.12, 16.42, AL, P.block);
  }
  for (let k = 0; k < 62; k++) {
    const x = 104.82 + PITCH * k, dx = Math.abs(x - CX), y0 = CY + Math.max(10.3, dx + 4.7), low = x < 141.2, step = x > 128 ? CY + 28.3 + (x - 128) : y0, end = x > 126 && x < 160 ? 2 * CY + 51.6 : 2 * CY + 54;
    if (end - y0 < 1.2) continue;
    at(x, y0, 6, low ? 3.95 : 6, step, [[end, low ? 3.95 : 6], [end, 16.4]], -1);
    if (x > 100.4 && x < 194.6) B(x - 0.16, x + 1.15, Math.max(2 * CY - end, x > 113.5 && x < 128.6 ? -47.4 : x < 134 ? -41 : x > 190 ? -53.2 : -48), 2 * CY - y0, 16.12, 16.42, AL, P.block);
    if (x > 113.5 && x < 128.6) B(x - 0.3, x + 0.3, -47.3, -41.4, 16.42, 16.75, "solder", P.block, { density: 0.5 });
  }
  for (const s of [-1, 1]) for (let k = 0; k < 33; k++) {
    const x = s < 0 ? 140.8 - 1.504 * k : 160.95 + 1.504 * k, h = Math.min(49.8, s < 0 ? 142.65 - x : x - 159.2);
    B(x - 0.16, x + 0.16, CY - h, CY + h, 34.95, 38.95, AL, P.plateFins);
  }
}

for (const [x, y, z, w, h, t, a] of [[69.15, 15.05, 4.8, 2.3, 0.75, 4.6, 66.8], [70.75, 14.8, 4.9, 1.5, 0.95, 4.8, -35], [58.6, -9.45, 3.1, 6.4, 1.3, 2.2, 0]]) { const c = Math.cos((a * Math.PI) / 180), d = Math.sin((a * Math.PI) / 180); add(p.box([x, y, z], [w, h, t], ST, { u: [c, d, 0], v: [-d, c, 0], r: 0.2, density: a ? 1 : 0.6 }), P.rotor); }
for (const [n, fx] of FAN.entries()) {
  const c = [fx, CY], turnBy = n ? 36.8 : 0, D = Math.PI / 180, spot = (r, a, z) => [fx + r * Math.cos(a * D), CY + r * Math.sin(a * D), z];
  const LEAD = [[20.2, 25.6, 7.0], [23, 29.5, 6.4], [28, 35.2, 5.6], [33, 40.3, 5.35], [38, 44.9, 4.8], [43, 49.1, 3.9], [48, 52.7, 3.5], [53, 55.9, 3.0], [57, 58.7, 2.65]], TRAIL = [[20.2, -13.7, 12.2], [23, -11.05, 12.3], [40, 5.3, 12.75], [57, 17.1, 13.2]], RISE = [[20.2, 1.74], [23, 1.74], [33, 1.69], [44, 1.93], [57, 2.65]];
  const read = (list, r, k) => { let i = 0; while (i < list.length - 2 && r > list[i + 1][0]) i++; const t = Math.max(0, Math.min(1, (r - list[i][0]) / (list[i + 1][0] - list[i][0]))); return list[i][k] + (list[i + 1][k] - list[i][k]) * t; };
  const N = 224, HALF = 57.2, top = [], bottom = [], STEP = 360 / 7;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -HALF + ((i + 0.5) / N) * 2 * HALF, y = -HALF + ((j + 0.5) / N) * 2 * HALF, r = Math.hypot(x, y), q = Math.max(20.2, Math.min(56.9, r)), a0 = read(LEAD, q, 1), a1 = read(TRAIL, q, 1), z0 = read(LEAD, q, 2), z1 = read(TRAIL, q, 2), e = read(RISE, q, 1), wide = a0 - a1, gap = STEP - wide;
    const turned = ((((a0 + turnBy - (Math.atan2(y, x) * 180) / Math.PI + gap / 2) % STEP) + STEP) % STEP) - gap / 2, share = turned / wide, arc = (wide * D * q), side = Math.min(Math.min(share, 1 - share) * arc, r - 19.8, 57 - r), c = Math.max(0.02, Math.min(1, share)), mid = z0 + (z1 - z0) * c ** e, slope = Math.hypot(1, ((z1 - z0) * e * c ** (e - 1)) / arc);
    const h = side < 0 ? Math.max(-3, side * 1.5) : Math.min(1, 0.55 + side * 0.22) * 0.64 * slope;
    top.push(+(mid + h).toFixed(3)); bottom.push(+(mid - h).toFixed(3));
  }
  add(p.shell({ surface: { box: [fx - HALF, CY - HALF, 2 * HALF, 2 * HALF], n: N, top, bottom, fillet: 0.1 } }, 0, "plastic", { density: 1.5 }), P.rotor);
  const home = [fx - ORIGIN[0], CY - ORIGIN[1], 0];
  const ring = (z0, z1, r, inner, m, part, e) => T(c, z0, z1, r, inner, m, part, e), PL = { density: 1.5 };
  ring(0.9, 14.3, 58, 56.65, "plastic", P.rotor, PL); ring(3, 12, 12.8, 11.75, "plastic", P.rotor, PL); ring(1.5, 12, 20.2, 19, "plastic", P.rotor, PL); ring(12, 15.5, 20.7, 20.3, "plastic", P.rotor, PL);
  C(c, 2.0, 3.0, 19.0, "plastic", P.rotor, PL); C(c, 0.95, 1.95, 18.3, AL, P.rotor);
  M.add(p.array("z", 7, [shift(p.box(spot(15.9, 9.57 + turnBy, 7.5), [6.4, 1.0, 9], "plastic", { u: [Math.cos((9.57 + turnBy) * D), Math.sin((9.57 + turnBy) * D), 0], v: [-Math.sin((9.57 + turnBy) * D), Math.cos((9.57 + turnBy) * D), 0] }), HOME)], "plastic", { at: home, density: 1.5 }), P.rotor);
  if (!n) B(69.2, 70.9, 14.4, 16.2, 1.2, 6.8, ST, P.rotor);
  ring(5.0, 14.4, 11.7, 11.35, ST, P.magnets); C(c, 4.6, 5.0, 11.7, ST, P.magnets); ring(6.0, 14.2, 11.35, 9.8, "ferrite", P.magnets, { density: 1.3 });
  ring(8.3, 12.7, 7.3, 6.35, ST, P.stators);
  const tooth = [shift(p.box([fx + 8.0, CY, 10.5], [1.5, 1.0, 4.4], ST), HOME), shift(p.cone([fx, CY, 10.5], "z", [9.4, 9.4], 4.4, ST, { inner: 8.75, inner2: 8.75, arc: [-11, 11] }), HOME), ...[-1, 1].map((s) => shift(p.box([fx + 8.0, CY + s * 0.82, 10.5], [1.35, 0.6, 7.6], CU, { density: 0.7 }), HOME)), ...[-1, 1].map((s) => shift(p.box([fx + 8.0, CY, 10.5 + s * 3.05], [1.35, 1.0, 1.5], CU, { density: 0.7 }), HOME))];
  M.add(p.array("z", 12, tooth, CU, { at: home }), P.stators);
  C(c, 5.25, 17.6, 1.5, ST, P.bearings); ring(5.9, 18.0, 4.45, 1.55, "brass", P.bearings, { density: 0.85 }); ring(7, 17.6, 6.3, 5.75, AL, P.bearings, { density: 1.6 }); ring(15.4, 17.6, 5.75, 4.45, AL, P.bearings);
  slab([circle(c, 16.6, 60), circle(c, 6.4, 36)], 15.35, 15.75, "pcb", P.bases); slab([circle(c, 16.1, 60), circle(c, 7.0, 36)], 15.48, 15.62, CU, P.bases, { density: 0.5 });
  const f = n ? -1 : 1;
  for (const [x, y, t] of [[-12, 7.9, 1], [-10.5, 9.3, 1], [-9, 10.7, 1], [-7.6, 12, 1], [-1.6, 13.9, 0], [1.9, 13.9, 0], [9.1, 8, 0], [9.1, 5.7, 0], [9.7, -8, 1], [-2.3, -12, 0], [4.3, -11.5, 0]]) add(p.box([fx + f * x, CY + f * y, 14.97], [1.25, 0.75, 0.75], "bariumtitanate", t ? { u: [S2, S2, 0], v: [-S2, S2, 0] } : {}), P.bases);
}
{
  for (const s of [-1, 1]) {
    const X = (u) => turn(s, u), Y = (y) => (s < 0 ? y : 2 * CY - y), way = (pts, part) => many(p.flexBoard(pts.map(([u, y, z]) => [X(u), Y(y), z]), { width: 4.7, traces: 5, thick: 0.02, trace: 0.12, copper: 0.078, normal: "z", smooth: false }), part);
    const t = s < 0 ? 44.17 : 44.52;
    way([[72, CY, 15.25], [76, CY, 15.25], [83.5, CY, 15.6], [95.4, CY, 15.65], [95.4, t, 15.9], [91.95, t, 16.1], [91.95, t, 24.5], [93.42, t, 27.9]], P.fanFlex);
    way([[93.42, t, 28], [93.42, t, 30.38], [99.9, t, 30.4], [101.2, t, 30.02], [104.6, t, 30.02]], P.fanTails);
  }
}
{
  const GPUH = [[112.2, 38.65], [175.1, 38.65], [112.2, -37.5], [175.1, -37.5]], CORNER = [[98.73, 50.46], [202.94, 50.24], [98.64, -50.07], [202.73, -50.15]], EARS = [[99.4, 58.35], [201.8, -57.0]], POST = [[198.5, 49.35, 0], [194.2, 45, 0], [198.6, 47.4, 1], [196.2, 44.9, 1]];
  const holes = (g) => [...CORNER.map((q) => circle(q, 1.25 + g, 18)), ...GPUH.map((q) => circle(q, 1.15 + g, 18)), ...EARS.map((q) => circle(q, 1.25 + g, 16)), ...POST.map(([x, y]) => circle([x, y], 0.95 + g, 12))];
  slab([...SHAPE.boardCut, ...holes(0)], F0, R0, "pcb", P.board);
  for (const z of [27.88, 28.3, 28.73, 29.15]) slab([...SHAPE.boardIn, ...holes(0.45)], z - 0.1, z + 0.1, CU, P.board, { density: 0.92 });

  B(112.45, 175.25, -27.5, 28.4, 25.55, 27.05, "pcb", P.gpu, { density: 1.2 }); B(113.5, 174.2, -26.5, 27.4, 26.2, 26.36, CU, P.gpu);
  slab([[[112.45, 24.6], [116.2, 28.4], [175.25, 28.4], [175.25, -27.5], [112.45, -27.5]], [[125.7, -20.6], [161.6, -20.6], [161.6, 21.8], [125.7, 21.8]]], 24.52, 25.55, "nickel", P.gpu, { density: 0.85 });
  B(131.4, 155.8, -14.8, 16.0, 24.62, 25.4, "silicon", P.gpu); B(131.6, 155.6, -14.6, 15.8, 25.4, 25.55, "solder", P.gpu, { density: 0.28 });
  const ball = (x, y, r, z0, z1) => shift(p.cyl([x, y, (z0 + z1) / 2], "z", r, z1 - z0, "solder"), HOME);
  for (const [x, y, dx, dy, c] of SHAPE.gpuRuns) M.add(p.lineup(c, [dx, dy, 0], [ball(x, y, 0.265, 27.05, F0)], "solder"), P.gpu);
  for (const [x, y] of SHAPE.gpuSingles) M.add(ball(x, y, 0.265, 27.05, F0), P.gpu);

  for (const [x, y, long] of SHAPE.memory) {
    const v = long === "y", w = v ? 12 : 14, h = v ? 14 : 12, at = (a, b) => (v ? [x + b, y + a] : [x + a, y + b]);
    B(x - w / 2, x + w / 2, y - h / 2, y + h / 2, 26.23, 27.23, "plastic", P.memory, { density: 2 }); B(x - (v ? 4.6 : 5.6), x + (v ? 4.6 : 5.6), y - (v ? 5.6 : 4.6), y + (v ? 5.6 : 4.6), 26.53, 26.88, "silicon", P.memory); B(x - w / 2 + 0.4, x + w / 2 - 0.4, y - h / 2 + 0.4, y + h / 2 - 0.4, 27.08, 27.13, CU, P.memory);
    const of = []; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const [a, b] = at(-13.14 / 2, s * (1.06 + 0.73 * i)); of.push(ball(a, b, 0.22, 27.23, F0)); }
    M.add(p.lineup(19, v ? [0, 0.73, 0] : [0.73, 0, 0], of, "solder"), P.memory);
    B(x - w / 2 + 0.3, x + w / 2 - 0.3, y - h / 2 + 0.3, y + h / 2 - 0.3, 25.45, 26.23, "ceramic", P.pads, { density: 0.85 });
  }

  const front = (h) => [F0 - h, F0], back = (h) => [R0, R0 + h];
  const spin = (t) => [[1, 0], [0, 1], [-1, 0], [0, -1]][((t % 4) + 4) % 4];
  const local = (x, y, t, side, part, f = 1) => {
    const [c, s] = spin(t), up = side === front, Z = (c0, c1) => (up ? [F0 - c1 * f, F0 - c0 * f] : [R0 + c0 * f, R0 + c1 * f]), at = (u, w) => [x + c * u - s * w, y + s * u + c * w];
    const of = (u0, u1, w0, w1, c0, c1, m, e = {}) => { const a = at(u0, w0), b = at(u1, w1); return box(Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), ...Z(c0, c1), m, e); };
    return { at, Z, put: (...q) => add(of(...q), part), run: (n, [du, dw], ...q) => M.add(p.lineup(n, [c * du - s * dw, s * du + c * dw, 0], [shift(of(...q), HOME)], q[6]), part), slant: (u, w, c0, c1, l, b, m) => { const [z0, z1] = Z(c0, c1), k = (a, d) => [c * a - s * d, s * a + c * d, 0]; add(p.box([...at(u, w), (z0 + z1) / 2], [l, b, z1 - z0], m, { u: k(S2, -S2), v: k(S2, S2) }), part); } };
  };
  const PART = {
    ind: (x, y, w, h, side) => {
      const { put } = local(x, y, h > w ? 1 : 0, side, P.inductors);
      put(-2.42, 2.42, -1.84, 1.84, 0.35, 6.2, "ferrite", { density: 1.38, r: 0.25 }); put(-1.6, 1.6, -0.65, 0.65, 5.35, 6.0, CU, { density: 0.6 });
      for (const s of [-1, 1]) { put(s * 1.27 - 0.33, s * 1.27 + 0.33, -0.65, 0.65, 0.35, 5.35, CU, { density: 0.45 }); put(s * 1.67 - 0.77, s * 1.67 + 0.77, -1.65, 1.65, 0, 0.35, "solder", { density: 0.85 }); }
    },
    stage: (x, y, w, h, side, t) => {
      const g = local(x, y, t, side, P.stages), f = Math.max(w, h) / 5.6, { put, run } = g;
      put(-2.47, 2.47, -2.86 * f, 2.86 * f, 0.1, 0.95, "plastic", { density: 2 }); put(-1.7, 1.65, -1.75, 1.55, 0, 0.1, "solder", { density: 0.6 });
      for (const q of [[-1.7, -0.25, 0.55, 1.55], [0.75, 1.65, 0.45, 1.55], [-1.2, -0.7, -0.85, 0], [0, 0.75, -0.75, 0], [1.4, 1.95, -0.65, -0.2], [-1.35, -0.6, -1.75, -1], [-0.05, 0.75, -1.75, -1.05], [1.05, 1.65, -1.7, -1], [1.64, 2.45, -2.75 * f, -2.3 * f], [2.12, 2.47, -2.3 * f, -0.85]]) put(...q, 0.1, 0.34, CU);
      put(-1.6, 0.25, -1.5, 1.2, 0.38, 0.5, "silicon"); put(0.5, 1.4, -0.3, 1.3, 0.38, 0.5, "silicon"); put(-1.7, 1.2, -1.8, 1.3, 0.54, 0.7, CU);
      run(7, [0.5, 0], -1.86, -1.64, -2.8 * f, -2.3 * f, 0, 0.3, CU); run(8, [0.5, 0], -1.86, -1.64, 1.92, 2.4, 0, 0.3, CU); run(5, [0, -0.52], 2.1, 2.47, 1.48, 1.72, 0, 0.3, CU); run(6, [0, -0.505], -2.45, -2, 0.46, 0.7, 0, 0.3, CU);
      g.slant(1.85, 0.15, 0.4, 0.75, 0.75, 0.26, CU);
    },
    drum: (x, y, w, h, side, tall, part = P.inductors) => {
      const side_ = w === 4.9, flat = tall / 2.9, { put, Z } = local(x, y, side_ ? 0 : 1, side, part, flat), L = (side_ ? w : h) / 2, W = (side_ ? h : w) / 2;
      put(-L + 0.4, L - 0.4, -W, W, 0.3, 2.9, "ferrite", { density: 0.8, r: 0.4 }); T([x, y], ...Z(0.7, 2.4), 1.95, 1.2, CU, part, { density: 0.75 }); C([x, y], ...Z(0.5, 2.6), 1.15, "ferrite", part, { density: 0.35 });
      for (const s of [-1, 1]) { put(s * (L - 0.5) - 0.5, s * (L - 0.5) + 0.5, -1.05, 1.05, 0, 0.4, "solder"); put(s * (L - 0.1) - 0.1, s * (L - 0.1) + 0.1, -1.0, 1.0, 0.4, 1.8, CU, { density: 0.7 }); }
    },
    qfn: (x, y, w, h, side, pitch) => {
      const { put, run } = local(x, y, 0, side, P.chips), a = w / 2, d = a - (w > 5 ? 0.8 : 0.6), n = w > 5 ? 14 : 8, q = ((n - 1) * pitch) / 2;
      put(-a, a, -a, a, 0.08, 0.85, "plastic", { density: 2 }); put(-d, d, -d, d, 0.08, 0.28, CU); put(-a * 0.42, a * 0.42, -a * 0.42, a * 0.42, 0.3, 0.55, "silicon"); put(-d * 0.92, d * 0.92, -d * 0.92, d * 0.92, 0, 0.08, "solder", { density: 0.7 });
      for (const s of [-1, 1]) { run(n, [pitch, 0], -q - 0.11, -q + 0.11, s * (a - 0.02) - 0.28, s * (a - 0.02) + 0.28, 0, 0.28, "solder"); run(n, [0, pitch], s * (a - 0.02) - 0.28, s * (a - 0.02) + 0.28, -q - 0.11, -q + 0.11, 0, 0.28, "solder"); }
    },
    dfn: (x, y, w, h, side) => { const { put, run } = local(x, y, 0, side, P.chips); put(-w / 2, w / 2, -h / 2, h / 2, 0.06, 0.85, "plastic", { density: 2 }); for (const s of [-1, 1]) { run(4, [0.8, 0], -1.39, -1.01, s * 1.25 - 0.3, s * 1.25 + 0.3, 0, 0.25, "solder"); put(s * 0.8 - 0.47, s * 0.8 + 0.47, -0.33, 0.22, 0, 0.25, CU); } put(-1.1, 1.1, -0.7, 0.7, 0.3, 0.5, "silicon"); },
    so8: (x, y, w, h, side) => { const { put, run } = local(x, y, 0, side, P.chips); put(-0.8, 0.85, -1.5, 1.4, 0.1, 0.95, "plastic", { density: 2 }); for (const u of [-1.0, 1.05]) run(4, [0, -0.66], u - 0.24, u + 0.24, 0.7, 1.0, 0, 0.35, "solder"); put(-0.5, 0.55, -0.9, 0.8, 0.35, 0.55, "silicon"); },
    xtal: (x, y, w, h, side) => { const { put } = local(x, y, 0, side, P.chips); put(-w / 2, w / 2, -h / 2, h / 2, 0.1, 0.4, "ceramic"); put(-w / 2 + 0.15, w / 2 - 0.15, -h / 2 + 0.15, h / 2 - 0.15, 0.4, 0.75, "silicon", { density: 0.4 }); put(-w / 2 + 0.1, w / 2 - 0.1, -h / 2 + 0.1, h / 2 - 0.1, 0.75, 0.82, ST); for (const a of [-1, 1]) for (const b of [-1, 1]) put(a * 1.15 - 0.45, a * 1.15 + 0.45, b * 0.8 - 0.42, b * 0.8 + 0.42, 0, 0.1, "solder"); },
    dfn6: (x, y, w, h, side) => { const { put, run } = local(x, y, 0, side, P.chips); put(-0.8, 0.8, -0.9, 0.9, 0.06, 0.6, "plastic", { density: 2 }); for (const s of [-1, 1]) run(3, [0, 0.63], s * 0.8 - 0.28, s * 0.8 + 0.28, -0.82, -0.44, 0, 0.3, "solder"); put(-0.35, 0.35, -0.6, 0.6, 0.2, 0.4, "silicon"); },
    mini: (x, y, w, h, side) => { const { put, run } = local(x, y, 0, side, P.chips); put(-w / 2, w / 2, -1.45, 1.05, 0.1, 0.7, "plastic", { density: 2.4 }); put(-0.55, 0.55, -1.1, 0.8, 0.35, 0.55, "silicon"); for (const u of [-0.3, 0.3]) run(4, [0, -0.55], u - 0.17, u + 0.17, 0.35, 0.65, 0, 0.12, "solder"); run(3, [0.4, 0], -0.52, -0.28, -1.75, -1.35, 0, 0.25, "solder"); },
    dot: (x, y, w, h, side) => { add(p.cone([x, y, R0 + 1.05], "z", [0.98, 0.8], 2.1, "nickel", { inner: 0.62, inner2: 0.5, density: 0.6 }), P.chips); C([x, y], R0, R0 + 1.6, 0.5, "solder", P.chips, { density: 0.25 }); },
    poly: (x, y, w, h, side, lean) => {
      const tall = h > w, { put } = local(x, y, tall ? 1 : 0, side, P.polymer), e = -lean;
      put(-3.5, 3.5, -1.95, 1.95, 0.1, 1.9, "plastic", { density: 1.8, r: 0.2 }); for (let i = 0; i < 5; i++) put(-2.7, 2.6, -1.45, 1.45, 0.34 + i * 0.28, 0.54 + i * 0.28, AL, { density: 1.2 });
      put(e * 3.1 - 0.8, e * 3.1 + 0.8, -1.33, 1.33, 0, 0.12, CU, { density: 0.8 }); put(-e * 3.05 - 0.85, -e * 3.05 + 0.85, -1.33, 1.33, 0, 0.12, CU, { density: 0.8 });
      put(e * 3.75 - 0.2, e * 3.75 + 0.2, -1.25, 1.25, 0, 0.5, "solder", { density: 0.45 }); put(-e * 3.75 - 0.18, -e * 3.75 + 0.18, -1.25, 1.25, 0, 0.4, "solder", { density: 0.28 });
      put(e * 3.6 - 0.06, e * 3.6 + 0.06, -1.2, 1.2, 0.5, 1.1, CU); put(-e * 3.6 - 0.05, -e * 3.6 + 0.05, -1.2, 1.2, 0.4, 0.9, CU, { density: 0.8 });
      for (const s of [-1, 1]) { put(e * 3.3 - 0.17, e * 3.3 + 0.17, s * 1.7 - 0.16, s * 1.7 + 0.16, 0.5, 1.6, CU, { density: 0.8 }); put(lean * 1.52 - 0.6, lean * 1.52 + 0.6, s * 1.66 - 0.12, s * 1.66 + 0.12, 0.38, 1.6, CU, { density: 0.8 }); }
    },
    tant: (x, y, w, h, side) => {
      const { put } = local(x, y, h > w ? 1 : 0, side, P.tantalum);
      put(-3.65, 3.65, -2.1, 2.1, 0.1, 2.55, "plastic", { density: 1.8, r: 0.2 }); put(-2.75, 1.5, -1.6, 1.6, 0.3, 2.17, "tantalum", { density: 0.43, r: 0.15 }); put(1.5, 2.95, -0.17, 0.17, 1.07, 1.41, "tantalum", { density: 0.4 }); put(2.72, 2.92, -0.45, 0.45, 0.12, 1.07, CU, { density: 0.8 });
      for (const s of [-1, 1]) { put(s * 3.05 - 0.65, s * 3.05 + 0.65, -1.2, 1.2, 0, 0.12, CU, { density: 0.8 }); put(s * 3.75 - 0.17, s * 3.75 + 0.17, -1.25, 1.25, 0, 0.6, "solder", { density: 0.4 }); put(s * 3.68 - 0.05, s * 3.68 + 0.05, -1.2, 1.2, 0.6, 1.3, CU); }
    },
  };
  for (const x of [191.62, 196.72]) B(x - 0.68, x + 0.68, 38.85, 42.0, F0 - 0.65, F0, CU, P.passives, { density: 0.9 }); B(192.3, 196.04, 39.0, 41.6, F0 - 0.55, F0 - 0.2, CU, P.passives, { density: 0.35 });
  for (const [kind, ...q] of SHAPE.big.front) if (PART[kind]) PART[kind](q[0], q[1], q[2], q[3], front, q[4]);
  for (const [kind, ...q] of SHAPE.big.back) if (PART[kind]) PART[kind](q[0], q[1], q[2], q[3], back, q[4]);
  for (const [list, side] of [[SHAPE.front, front], [SHAPE.back, back]]) for (const [x, y, w, h, glow, tall] of list) B(x - w / 2, x + w / 2, y - h / 2, y + h / 2, ...side(tall), "bariumtitanate", P.passives, { density: glow < 40 ? 0.16 : glow < 62 ? 0.32 : 0.5 });

  for (const [x, y, pogo] of POST) {
    if (!pogo) { T([x, y], 22.3, 29.5, 0.72, 0.45, "brass", P.sockets); continue; }
    T([x, y], 17.6, 29.5, 0.9, 0.58, "brass", P.sockets); add(p.coil([x, y, 24.6], "z", 0.4, 8.4, 11, 0.08, ST), P.sockets); C([x, y], 14.4, 17.6, 0.6, "brass", P.sockets);
  }
  for (const [, x, y] of SHAPE.big.back.filter(([k]) => k === "zif")) {
    const { put, run } = local(x, y, x < CX ? 0 : 2, back, P.sockets), PL = { density: 1.8 };
    put(-2.0, 1.6, -2.62, 2.62, 0.05, 0.42, "plastic", PL); put(-0.4, 1.6, -2.62, 2.62, 0.8, 1.2, "plastic", PL); for (const s of [-1, 1]) { put(-2.0, 1.6, s * 2.53 - 0.1, s * 2.53 + 0.1, 0.42, 1.2, "plastic", PL); put(-1.4, -0.5, s * 2.78 - 0.13, s * 2.78 + 0.13, 0, 1.0, ST); }
    run(8, [0, 0.5], 1.6, 2.3, -1.84, -1.66, 0, 0.16, "solder"); run(8, [0, 0.5], -1.1, 1.6, -1.81, -1.69, 0.42, 0.5, CU);
  }
  {
    const [, x, y] = SHAPE.big.back.find(([k]) => k === "j805"); B(x - 10.3, x + 10.3, y - 1.75, y + 1.75, R0 + 0.05, 30.9, "plastic", P.sockets, { density: 1.6 });
    for (const s of [-1, 1]) { M.add(p.lineup(50, [0.4, 0, 0], [shift(box(x - 9.92, x - 9.72, y + s * 1.55 - 0.35, y + s * 1.55 + 0.35, R0, R0 + 0.09, "solder"), HOME), shift(box(x - 9.88, x - 9.76, y + s * 0.85 - 0.09, y + s * 0.85 + 0.09, 29.6, 31.1, CU), HOME)], CU), P.sockets); for (const t of [-1, 1]) B(x + s * 10.8 - 0.33, x + s * 10.8 + 0.33, y + t * 1.7 - 0.38, y + t * 1.7 + 0.38, R0, 30.6, ST, P.sockets); B(x + s * 10.65 - 0.12, x + s * 10.65 + 0.12, y - 1.4, y + 1.4, 29.6, 30.5, ST, P.sockets); }
  }
  {
    const x0 = 111.25, rows = [-46.25, -47.2, -48.75, -49.7];
    B(109.6, 131.6, -50.6, -45.4, R0 + 0.05, 32.6, "plastic", P.sockets, { density: 1.5 });
    M.add(p.lineup(38, [0.5, 0, 0], rows.flatMap((y, i) => [shift(box(x0 - 0.1, x0 + 0.1, y - 0.12, y + 0.12, 29.75, 32.6, CU), HOME), shift(box(x0 - 0.12, x0 + 0.12, y - 0.24, y + 0.24, R0, 29.75, "solder"), HOME)]), CU), P.sockets);
  }
  {
    const y = 40.07, PL = { density: 1.5 };
    B(197.9, 201.9, y - 1.95, y + 1.95, R0 + 0.05, 29.9, "plastic", P.sockets, PL); B(197.9, 201.3, y - 1.95, y + 1.95, 31.65, 32.1, "plastic", P.sockets, PL); B(197.9, 198.35, y - 1.95, y + 1.95, 29.9, 31.65, "plastic", P.sockets, PL);
    for (const s of [-1, 1]) {
      B(198.35, 201.3, y + s * 1.75 - 0.2, y + s * 1.75 + 0.2, 29.9, 31.65, "plastic", P.sockets, PL); B(201.05, 201.9, y + s * 1.75 - 0.22, y + s * 1.75 + 0.22, R0, 30.9, ST, P.sockets); B(198.9, 200.9, y + s * 2.42 - 0.12, y + s * 2.42 + 0.12, 30.0, 31.4, ST, P.sockets, { density: 0.6 }); B(198.9, 200.9, y + s * 2.12 - 0.19, y + s * 2.12 + 0.19, 30.3, 31.1, "plastic", P.sockets, PL);
      const c = y + s * 0.62; B(197.4, 198.15, c - 0.2, c + 0.2, R0, 29.7, "solder", P.sockets); B(197.7, 197.9, c - 0.16, c + 0.16, 29.7, 30.8, "brass", P.sockets); B(197.7, 200.0, c - 0.16, c + 0.16, 30.55, 30.85, "brass", P.sockets);
    }
    B(196.75, 196.95, y - 1.05, y + 1.05, 30.4, 31.3, ST, P.sockets, { density: 0.5 }); B(196.95, 197.9, y - 1.3, y + 1.3, 31.35, 31.65, "plastic", P.sockets, PL);
  }

  const U = (u, v) => [(u - v) * S2, (u + v) * S2], uu = [S2, S2, 0], vv = [-S2, S2, 0], bar = (u0, u1, v0, v1, z0, z1, m, e = {}) => { const [x, y] = U((u0 + u1) / 2, (v0 + v1) / 2); add(p.box([x, y, (z0 + z1) / 2], [Math.abs(u1 - u0), Math.abs(v1 - v0), Math.abs(z1 - z0)], m, { u: uu, v: vv, ...e }), P.power); };
  const PIN = [12.55, 15.55, 18.55, 21.55, 24.55, 27.5], SENSE = [[17.15, 157.0, 163.6, 19.9], [19.05, 158.5, 163.4, 21.3], [21, 160.0, 163, 22.7], [22.95, 161.5, 163, 24.1]];
  for (const v of [-93.57, -96.58]) {
    for (const z of PIN) { bar(168, 172.8, v - 0.36, v + 0.36, z - 0.4, z + 0.4, CU); bar(172.8, 173.4, v - 0.27, v + 0.27, z - 0.27, z + 0.27, CU); }
    bar(163.9, 168, v - 0.33, v + 0.33, 12.1, 27.95, CU); bar(162.6, 163.9, v - 0.33, v + 0.33, 12.1, 27.1, CU);
    for (let k = 0; k < 5; k++) bar(157.6 + k, 158.6 + k, v - 0.33, v + 0.33, 18.55 - 0.92 * k, 27.3, CU);
    bar(157.5, 161.95, v - 0.33, v + 0.33, 27.3, 30.0, CU); bar(157.15, 162.3, v - 0.62, v + 0.62, 27.6, 29.4, "solder", { density: 0.55, r: 0.4 }); bar(157.3, 162.15, v - 0.45, v + 0.45, 29.4, 29.8, "solder", { density: 0.45, r: 0.3 });
  }
  const wireOf = (pts, r, m) => add(p.wire(pts.map(([u, v, z]) => [...U(u, v), z]), r, m), P.power);
  for (const [z, u, k, bend] of SENSE) { wireOf([[173.4, -98.97, z], [k, -98.97, z], [u, -98.97, bend], [u, -98.97, 29.9]], 0.27, "brass"); const q = U(u, -98.97); T(q, 27.6, 29.5, 0.52, 0.27, "solder", P.power, { density: 0.6 }); }
  bar(169.1, 169.5, -99.17, -98.77, 16.9, 23.5, "brass", { density: 0.7 });
  for (const v of [-89.92, -102.88]) { bar(163.75, 167.4, v - 0.31, v + 0.31, 22.8, 27.4, ST); bar(164.9, 167.85, v - 0.31, v + 0.31, 27.4, 30.0, ST); bar(164.7, 168.05, v - 0.58, v + 0.58, 27.6, 29.6, "solder", { density: 0.45, r: 0.35 }); }
  const NY = { density: 1.35 };
  for (const [v0, v1] of [[-101.3, -100.3], [-98.45, -97.5], [-95.4, -94.6], [-92.3, -91.0]]) bar(163.4, 175.0, v0, v1, 9.8, v0 > -99 && v0 < -93 ? 26.9 : 29.6, "nylon", NY);
  for (const z of [10.3, ...PIN.slice(0, 5).map((q) => q + 1.5), 29.2]) bar(168.1, 175.0, -97.5, -92.3, z - 0.32, z + 0.32, "nylon", NY);
  for (const z of [10.3, 29.2]) bar(168.1, 175.0, -100.3, -98.45, z - 0.32, z + 0.32, "nylon", NY);
  for (const [v0, v1] of [[-102.3, -101.3], [-91.0, -90.45]]) bar(164.4, 167.4, v0, v1, 23.4, 26.9, "nylon", NY);
}
{
  const GPUH = [[112.2, 38.65], [175.1, 38.65], [112.2, -37.5], [175.1, -37.5]], CORNER = [[98.73, 50.46], [202.94, 50.24], [98.64, -50.07], [202.73, -50.15]], EARS = [[99.4, 58.35], [201.8, -57.0]];
  slab([SHAPE.retention, SHAPE.window, ...GPUH.map((q) => circle(q, 1.25, 16))], 29.95, 30.95, ST, P.frame);
  for (const q of GPUH) { T(q, 29.42, 29.95, 3.1, 1.25, "polyimide", P.frame, { density: 1.5 }); screw([...q, 30.95], [0, 0, -1], { headR: 2.3, headH: 1.0, shankR: 0.9, length: 8.2, pitch: 0.7 }, P.gpuScrews); T(q, 30.95, 31.2, 3.1, 2.35, ST, P.frame); }

  const WINDOW = [[141.2, -9], [144.7, -9], [144.7, -14.9], [155.6, -14.9], [155.6, -9], [160.4, -9], [160.4, 9.4], [155.6, 9.4], [155.6, 15.4], [144.7, 15.4], [144.7, 9.4], [141.2, 9.4]], MEZZ = [[109.2, -51], [132, -51], [132, -45], [109.2, -45]];
  const headHoles = CORNER.map((q) => circle(q, 2.3, 20)), pcieHoles = [[103.24, -53.52, 1.28], [134.89, -53.64, 1.28], [134.79, -42.21, 1.28], [115.3, -42.14, 1.28], [134.91, -47.78, 1.05], [119.4, -37.7, 1.1]].map(([x, y, r]) => circle([x, y], r, 16));
  slab([SHAPE.plate, WINDOW, MEZZ, ...pcieHoles, ...headHoles, ...EARS.map((q) => circle(q, 1.0, 12))], 33.4, 34.5, AL, P.plate);
  slab([...loop(SHAPE.plateTop), WINDOW, ...headHoles.filter((_, i) => i !== 2), ...EARS.map((q) => circle(q, 1.0, 12))], 34.5, 34.95, AL, P.plate);
  for (const L of SHAPE.rails) slab(L, 34.95, 37.15, AL, P.plate);
  B(138.7, 139.4, -54.9, -43.3, 33.4, 37.2, AL, P.plate); B(155.3, 156, -54.9, -43.3, 33.4, 37.2, AL, P.plate); B(139.4, 155.3, -44, -43.3, 33.4, 37.2, AL, P.plate); B(139.4, 155.3, -54.9, -44, 36.4, 37.2, AL, P.plate);
  B(92.4, 93.7, -45, 45, 31.4, 33.4, AL, P.plate); B(207.6, 208.9, -40, 33.6, 31.4, 33.4, AL, P.plate);
  for (const q of CORNER) { T(q, 29.42, 32.35, 3.5, 1.05, AL, P.plate); T(q, 32.35, 33.4, 3.5, 2.3, AL, P.plate); screw([...q, 32.4], [0, 0, -1], { headR: 2.0, headH: 1.3, shankR: 0.72, length: 7.6, pitch: 0.6 }, P.plateScrews); tap([...q, 27.65], [0, 0, -1], 5.55, 1.03, AL, P.chassis); }
  for (const q of EARS) T(q, 29.42, 33.4, 2.15, 1.0, AL, P.plate);
  B(102, 177.6, 58.75, 59.95, 29.9, 33.4, AL, P.plate); B(104, 175.5, 57.75, 58.75, 31.9, 33.4, AL, P.plate); B(160, 199, -59.2, -58.1, 29.9, 33.4, AL, P.plate);
  B(140.6, 161, -9.4, 9.8, 33.28, 33.4, "polyimide", P.plate, { density: 2.5 });
  B(132.6, 156.6, -33, -27.2, 32.25, 33.4, "foam", P.plate, { density: 5 });
  for (const [x0, x1, y0, y1, z] of [[113, 173, 44.6, 50, 32.02], [195.4, 206.7, -31, 21.8, 32.02], [139.1, 144.3, 10.9, 15.5, 30.4], [156.6, 161.8, 11.0, 15.6, 30.4], [139.0, 144.2, -14.8, -10.2, 30.4], [156.6, 161.8, -14.8, -10.2, 30.4], [160.5, 175.5, -46.6, -42.6, 32.02], [177.6, 193.2, -46.6, -42.6, 32.02]]) B(x0, x1, y0, y1, z, 33.4, "ceramic", P.plate, { density: 0.55, r: 0.3 });
}
{
  const SC = [[103.24, -53.52, 1], [134.89, -53.64, 1], [134.79, -42.21, 0], [115.3, -42.14, 0]], EDGE = [[46.44, -59.09], [81.24, -59.08]], PINS = [[134.91, -47.78, 0.95], [119.4, -37.7, 1.0]], holes = (g) => [...[...SC, ...EDGE].map(([x, y]) => circle([x, y], 1.15 + g, 16)), ...PINS.map(([x, y, r]) => circle([x, y], r + 0.12 + g, 14))];
  slab([SHAPE.pcie, ...holes(0)], 34.55, 36.0, "pcb", P.pcie);
  const plane = SHAPE.pciePlane;
  for (const z of [35.02, 35.5]) slab([...loop(plane), ...holes(0.6)], z - 0.035, z + 0.035, CU, P.pcie);
  const of = (x) => [34.53, 36.02].map((z) => shift(box(x - 0.33, x + 0.33, -74.6, -68.75, z - 0.04, z + 0.04, CU), HOME));
  M.add(p.lineup(11, [1, 0, 0], of(44.64), CU), P.pcie); M.add(p.lineup(71, [1, 0, 0], of(57.64), CU), P.pcie);
  for (const y of [-68.6, -72.3]) { M.add(p.lineup(11, [1, 0, 0], [shift(p.cyl([44.64, y, 35.27], "z", 0.2, 1.5, CU), HOME)], CU), P.pcie); M.add(p.lineup(36, [2, 0, 0], [shift(p.cyl([57.64, y, 35.27], "z", 0.2, 1.5, CU), HOME)], CU), P.pcie); }
  [59.2, 62.15, 67.1, 71.2, 75.2, 81.2, 85.3, 89.2, 93.5, 98.2, 102.3, 106.2, 110.3, 114.3, 118.3, 122.5, 126.7].forEach((x0, i) => {
    const t = 112.0 + i * 1.12, path = (dx, z) => { const A0 = [x0 + dx, -68.6], a = [x0 + dx + 0.7, -66.8], c = [x0 + dx + 0.35 * (t - x0) + 1, -62.6 + 0.04 * i], d = [t + dx * 0.4 - 0.02 * (t - x0), -60.2], e = [t + dx * 0.4, -50.4], pts = [[...A0, z]]; for (let k = 0; k <= 9; k++) { const s = k / 9, m = (j) => (1 - s) ** 3 * a[j] + 3 * (1 - s) ** 2 * s * c[j] + 3 * (1 - s) * s * s * d[j] + s ** 3 * e[j]; pts.push([m(0), m(1), z]); } return pts; };
    for (const z of [34.6, 35.95]) for (const dx of [0, 0.62]) add(p.wire(path(dx, z), 0.11, CU, { density: 0.55 }), P.pcie);
  });
  M.add(p.lineup(38, [0.5, 0, 0], [-46.25, -47.2, -48.75, -49.7].map((y) => shift(box(111.15, 111.35, y - 0.1, y + 0.1, 32.75, 35.6, CU), HOME)), CU), P.pcie);
  B(109.4, 131.8, -50.8, -45.2, 32.7, 34.5, "plastic", P.pcie, { density: 1.5 });
  for (const [y, n0, x0, s] of [[-44.8, 5, 119.2, 1.95], [-47.35, 5, 113.9, 3.0], [-48.35, 4, 114.6, 3.9]]) for (let k = 0; k < n0; k++) for (const d of [0, 0.75]) B(x0 + s * k + d - 0.2, x0 + s * k + d + 0.2, y - 0.4, y + 0.4, 36.0, 36.5, "bariumtitanate", P.pcie);
  for (const [x, y, l] of [[111.1, -48.6, 3.6], [108.1, -51.4, 1.8]]) add(p.box([x, y, 36.95], [l, 1.25, 1.8], "bariumtitanate", { u: l > 2 ? [S2, S2, 0] : [S2, -S2, 0], v: l > 2 ? [-S2, S2, 0] : [S2, S2, 0], density: 0.8 }), P.pcie);
  slab([SHAPE.pcieBar, ...SC.slice(1, 3).map(([x, y]) => circle([x, y], 1.05, 14)), circle([134.91, -47.78], 1.05, 14)], 36.02, 36.62, ST, P.pcieBars); slab([SHAPE.pcieStrap, ...[SC[0], SC[3]].map(([x, y]) => circle([x, y], 1.05, 14))], 36.02, 36.62, ST, P.pcieBars);
  for (const [x, y, big] of SC) screw([x, y, 36.62], [0, 0, -1], { headR: 2.5, headH: big ? 0.8 : 0.6, shankR: 0.85, length: big ? 4.6 : 3.2, pitch: 0.7 }, P.pcieScrews);
  for (const [x, y] of EDGE) screw([x, y, 36.02], [0, 0, -1], { headR: 1.7, headH: 0.95, shankR: 0.8, length: 3.9, pitch: 0.7 }, P.pcieScrews), tap([x, y, 34.35], [0, 0, -1], 2.3, 1.18, AL, P.chassis);
  for (const [x, y, r] of PINS) C([x, y], 33.0, 37.0, r, AL, P.pcieScrews);
}
{
  const film = (pts, w, n, axis, part = P.flexD) => many(p.flexBoard(pts, { width: w, traces: n, thick: 0.02, trace: 0.09, copper: 0.07, across: axis, smooth: false }), part);
  B(132.9, 154.6, -31.7, -28.6, 30.75, 32.05, "plastic", P.flexD, { density: 1.6 }); M.add(p.lineup(50, [0.4, 0, 0], [shift(box(133.86, 134.02, -31.2, -29.1, 31.1, 31.9, CU), HOME)], CU), P.flexD);
  const sheet = (y0, y1, z0, z1) => { B(140.5, 154.2, y0, y1, z0, z1, "polyimide", P.flexD); const up = z1 - z0 > 0.5, m = up ? (y0 + y1) / 2 : (z0 + z1) / 2; M.add(p.lineup(16, [0.86, 0, 0], [shift(up ? box(140.68, 141.12, m - 0.035, m + 0.035, z0, z1, CU) : box(140.68, 141.12, y0, y1, m - 0.035, m + 0.035, CU), HOME)], CU), P.flexD); };
  sheet(-44.55, -29.4, 32.08, 32.18); sheet(-44.65, -44.55, 32.08, 35.3); sheet(-55.9, -44.65, 35.2, 35.3); sheet(-56.0, -55.9, 19.4, 35.3);
  film([[154.1, -55.95, 25.9], [138, -55.95, 25.9], [133, -57.3, 25.9], [128, -58.75, 25.9], [109, -58.75, 25.9], [100, -57.5, 25.7], [94.5, -56.6, 25.4], [91, -56.65, 25.3], [85, -57.35, 24.7], [79, -57.72, 24.1], [37.4, -57.72, 24.1]], 12.8, 20, "z");
  film([[37.4, -57.72, 24.1], [18.4, -57.65, 24.1], [15.2, -56.2, 24.1], [14.4, -54.4, 24.1], [14.4, -44.5, 24.1]], 12.8, 20, "z");
  B(13.35, 14.25, -52.6, -44.4, 17.5, 30.5, "plastic", P.flexD, { density: 1.6 }); M.add(p.lineup(25, [0, 0.3, 0], [shift(box(13.4, 14.1, -52.1, -51.98, 18.2, 29.8, CU), HOME)], CU, { density: 0.6 }), P.flexD);
}
{
  B(11.9, 13.1, -56.6, 23.8, 14.3, 33, "pcb", P.display); for (const x of [12.1, 12.3, 12.5, 12.7, 12.9]) B(x - 0.035, x + 0.035, -56.1, 23.3, 14.8, 32.5, CU, P.display);
  B(13.12, 13.35, -52.6, -44.4, 17.5, 30.5, "plastic", P.display, { density: 1.6 });
  const socket = (y, w, pins, part) => {
    const z = 25.4, h = 6.0; for (const a of [-1, 1]) { B(-2.7, 10.9, y + a * (w / 2 - 0.16) - 0.16, y + a * (w / 2 - 0.16) + 0.16, z - h / 2, z + h / 2, ST, part); B(-2.7, 10.9, y - w / 2 + 0.32, y + w / 2 - 0.32, z + a * (h / 2 - 0.16) - 0.16, z + a * (h / 2 - 0.16) + 0.16, ST, part); }
    B(0.6, 10.4, y - w / 2 + 1.3, y + w / 2 - 1.3, z - 0.55, z + 0.55, "nylon", part, { density: 1.5 }); B(8.0, 10.88, y - w / 2 + 0.35, y + w / 2 - 0.35, z - h / 2 + 0.35, z + h / 2 - 0.35, "nylon", part, { density: 1.5 });
    const rows = [Math.ceil(pins / 2), Math.floor(pins / 2)], pitch = pins === 20 ? 1.0 : 1.0; rows.forEach((n, r) => { const s = r ? 1 : -1; M.add(p.lineup(n, [0, pitch, 0], [shift(box(1.0, 11.9, y - ((n - 1) * pitch) / 2 - 0.12, y - ((n - 1) * pitch) / 2 + 0.12, z + s * 0.62 - 0.08, z + s * 0.62 + 0.08, CU), HOME), shift(box(11.5, 12.1, y - ((n - 1) * pitch) / 2 - 0.14, y - ((n - 1) * pitch) / 2 + 0.14, z + s * 0.62, z + s * 1.5, CU), HOME)], CU), part); });
    for (const a of [-1, 1]) for (const b of [-1, 1]) B(10.9, 13.3, y + a * (w / 2 - 0.35) - 0.4, y + a * (w / 2 - 0.35) + 0.4, z + b * 1.9 - 0.35, z + b * 1.9 + 0.35, ST, part);
    for (const b of [-1, 1]) B(-2.3, 6.5, y - 3.4, y + 3.4, z + b * (h / 2 + 0.02) - 0.02, z + b * (h / 2 + 0.02) + (b > 0 ? 0.25 : 0.02), ST, part, { density: 0.9 });
  };
  for (const y of [15.45, -5.55, -27.0]) socket(y, 16.9, 20, P.dp);
  socket(-49.0, 15.0, 19, P.hdmi);
  for (const y of [15.45, -5.55, -27.0, -49.0]) for (const [z, r] of [[30.6, 1], [20.4, -1]]) { T2([0.1, y, z], "x", 1.55, 0.75, 5.3, ST, y < -40 ? P.hdmi : P.dp); screw([-3.7, y, z], [1, 0, 0], { headR: 1.6, headH: 0.55, shankR: 0.7, length: 5.0, pitch: 0.6 }, P.bracketScrews); B(1.8, 2.7, y - 1.5, y + 1.5, Math.min(z, 25.4 + r * 2.9), Math.max(z, 25.4 + r * 2.9), ST, y < -40 ? P.hdmi : P.dp); }
  for (const y of [12.3, 6.8, 5.1, 2.9, -6.9, -8.9, -14.6, -16.6]) B(13.1, 13.7, y - 0.45, y + 0.45, 18.1, 19.7, "bariumtitanate", P.display, { density: 0.7 });
}
{
  const port = (y, w, h) => p.roundPolygon([[y - w / 2, 25.4 - h / 2], [y + w / 2, 25.4 - h / 2], [y + w / 2, 25.4 + h / 2], [y - w / 2, 25.4 + h / 2]], 0.8), BS = [[24, 33.6], [23.6, 7], [-56.5, 33.3], [-56.5, 7.2]], SS = [15.45, -5.55, -27, -49].flatMap((y) => [[y, 30.6], [y, 20.4]]);
  across([SHAPE.bracket, ...[15.45, -5.55, -27].map((y) => port(y, 17.4, 6.5)), port(-49, 15.5, 6.5), ...BS.map((q) => circle(q, 1.2, 16)), ...SS.map((q) => circle(q, 0.95, 14))], -3.675, -2.725, ST, P.bracket);
  add(p.outline([[-14.2, -3.6], [-14.2, -7.6], [-10.6, -7.9], [-10.6, -11.9], [-14.2, -12.2], [-14.2, -27.6], [-10.6, -27.9], [-10.6, -31.9], [-14.2, -32.2], [-14.2, -36.4], [-3.0, -36.4], [-3.0, -3.6]], 0.95, ST, { view: "side", z: 31.3, smooth: false }), P.bracket);
  for (const [y, z] of BS) { screw([-3.68, y, z], [1, 0, 0], { headR: 2.2, headH: 0.85, shankR: 0.95, length: 6, pitch: 0.7 }, P.bracketScrews); if (y > 0) tap([-1.6, y, z], [1, 0, 0], 4, 1.3, AL, P.chassis); }
}
{
  B(219.2, 286.5, 58.15, 58.95, 15.6, 25.4, "pcb", P.logo); B(219.8, 286, 58.5, 58.58, 16, 25, CU, P.logo, { density: 0.8 }); B(225.4, 286.4, 58.95, 60.0, 17.2, 23.8, "plastic", P.logo, { density: 1.2 });
  for (let i = 0; i < 12; i++) B(228 + i * 5.1, 229.4 + i * 5.1, 57.55, 58.15, 19.8, 21.2, "ceramic", P.logo);
  for (const z of [22.4, 23.6]) B(217, 219.4, 57.5, 58.15, z - 0.4, z + 0.4, "solder", P.logo, { density: 0.6, r: 0.3 }); B(217.6, 219.4, 58.15, 58.9, 21.8, 24.2, "pcb", P.logo);
  const lead = (d, pts, part) => add(p.wire(pts.map(([x, y, z, a = 0.4, b = 0]) => [x + d * a, y + d * b, z + d * 0.1]), 0.16, CU, { smooth: true, sheath: { r: 0.33, material: "pvc" } }), part);
  const PATH = [[217.3, 57.75, 23.4, 0.5], [214.6, 57.35, 23.3, 0.1, 0.38], [212.3, 55.8, 23.1, 0.27, 0.27], [210.6, 53.2, 22.9, 0.36, 0.14], [209.2, 50.1, 22.4], [208.45, 47.6, 21.8], [208.2, 45.4, 21.6], [208.3, 43.2, 22.0], [208.6, 41.3, 22.8], [209.0, 39.8, 23.8], [209.15, 38.55, 24.9, 0.3, -0.15], [209.3, 38.0, 26.4, -0.08, -0.38], [209.6, 37.65, 27.7, 0.15, -0.36], [208.95, 37.2, 29.6, 0.32, -0.12], [208.0, 36.9, 30.6, 0.14, -0.32], [206.4, 36.1, 31.2, 0.12, -0.33], [204.8, 35.6, 31.2, 0, -0.35], [203.5, 36.15, 31.1, -0.25, -0.25], [202.75, 37.6, 30.95, -0.35, -0.02], [202.45, 39.0, 30.8, -0.25, -0.33], [201.6, 40.07, 30.7, 0, -0.62], [200.2, 40.07, 30.7, 0, -0.62]];
  for (const d of [-1, 1]) lead(d, PATH, P.logoLead);
}
