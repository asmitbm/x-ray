import * as p from "../../kit/parts.mjs";

export const MG = "magnesium", ABS = { density: 1.25 }, CARBON = { density: 1.5 };
export const FACE = -4.1, BACK = -41.8, BASE = -34.85, SHOULDER = 37.7, HUMP_TOP = 55.75, PORT = -52.45, GRIP = 76.85, SEAM = 27.7, WALL = 1.4, SKIRT = -31.35, SENSOR = -18.65, FLOOR = BASE + WALL, SKIN = -5.9, RIM = -33.5;
export const BOARD = { x0: -30.85, x1: -30.05 }, PLATE = { x0: -19, x1: -17.5 }, RPLATE = { x0: -26.1, x1: -25.1 }, JACK = { x0: -25.9, x1: -25.1 }, CARD = { x0: -33, x1: -32.2 }, POST = -35.05, POCKET = { x0: -36.25, x1: POST };

export const M = new p.Model();
const A = {
  lens: M.assembly("lens", "XF 35 mm f/2 R WR", [62, 0, 0]),
  base: M.assembly("base", "Bottom cover and battery door", [0, 0, -96]),
  battery: M.assembly("battery-pack", "Battery", [0, 0, -48]),
  cup: M.assembly("eyecup", "Eyecup, which slides off first", [-122, 0, 0]),
  rear: M.assembly("rear", "Rear cover with the LCD", [-92, 0, 0]),
  top: M.assembly("top", "Top cover with dials, viewfinder and shoe", [0, 0, 44]),
  boards: M.assembly("boards", "Main board, jack board and heat plate", [-58, 0, 0]),
  cards: M.assembly("cards", "Card board", [-44, 0, 0]),
  ibis: M.assembly("stabiliser", "Stabiliser with the sensor", [-26, 0, 0]),
  front: M.assembly("front", "Front casting with the shutter, mount and battery chamber", [0, 0, 0]),
};
const part = (id, asm, label, material) => M.part(id, label, material, A[asm]);

export const P = {
  front: part("front-casting", "front", "Front casting: the magnesium face with its mount collar, throat, grip shell, port wall, pillars, ribs, screw posts and base shelf", MG),
  skin: part("leatherette", "front", "Leatherette: textured rubber, 0.8 mm, glued over the front casting and the grip", "rubber"),
  gripBoard: part("grip-board", "front", "Grip board: a small circuit board standing in the grip on two screws; the X-ray shows its place, what it does is not known", "pcb"),
  sideWalls: part("side-walls", "front", "Side walls: the port frame with its two doors and their plugs, the steel plate of the card bay, the card door with its hinge and springs", "plastic"),
  mount: part("mount", "front", "X mount: 54.5 mm stainless ring with three claws and six screws, lock pin, ten sprung contacts, light-trap ridges", "steel"),
  controls: part("front-controls", "front", "Front controls: lens release with its long shaft, spring and lever, focus-mode switch in its steel frame, Fn2, sync terminal on its brass nut", "aluminium"),
  shutter: part("shutter", "front", "Focal-plane shutter: base and cover with the 25 × 18 mm gate, two curtains of four leaves between two steel plates, and the drive tower with two electromagnets, cam levers and springs", "copper"),
  charge: part("shutter-charge", "front", "Shutter charge motor: 11.4 mm across, with its copper wrap, end plate, gearbox, gear train and front gear block", "steel"),
  jacks: part("jack-board", "boards", "Jack board: 3.5 mm microphone and 2.5 mm remote sockets, two flex connectors, tapped brackets, its two screws, four leads, the black frame round the sockets, and the speaker behind its two slots", "pcb"),
  chamber: part("battery-chamber", "front", "Battery chamber: black plastic with two windows, a ribbed valley between the two cells, the ejector with its spring, contact block, steel sheet and foam", "plastic"),
  ibis: part("stabiliser", "ibis", "Five-axis stabiliser: C-shaped front plate on three pillars, dimpled rear plate, three posts, three flat coils facing pairs of magnets on the rear plate, set so that the gaps in the X-ray stay open, balls, guide pins, thermal bracket", "neodymium"),
  sensor: part("sensor", "ibis", "Sensor: X-Trans CMOS 5 HR, 23.5 × 15.7 mm, 18.6 mm behind the mount under its cover glass, infrared filter and dust-shaker glass, with clamps, sensor board and copper spreader", "silicon"),
  heat: part("heat-plate", "boards", "Heat plate: pressed aluminium with its raised step, thermal pad and the two tapped posts that pass through the board", "aluminium"),
  board: part("main-board", "boards", "Main board PWB_MAIN: processor under two memory chips, shield can, inductors, power stages, eleven connectors, and every small part seen on both faces", "pcb"),
  ports: part("ports", "boards", "USB-C and micro HDMI sockets: on the main board's port edge, in their black shroud, with a steel shield behind", "steel"),
  cards: part("card-board", "cards", "Card board: two stacked UHS-II sockets with their contacts, eject springs and sliders, copper clip, rolled flex, one SD card, and the steel bracket that a rear cover screw goes into", "steel"),
  cells: part("battery", "battery", "NP-W235 battery: two round 18500-class cells side by side in a B-shaped pack, protection board, nickel straps, four contacts", "cell"),
  bottom: part("bottom-cover", "base", "Bottom cover: a shallow tray of cast magnesium, marked AZ91D, with its raised pad and seal, and the battery door with its latch", MG),
  rearCover: part("rear-cover", "rear", "Rear cover: magnesium frame with the LCD pocket, inner aluminium sheet, steel key plate, screw posts, tripod shelf and thumb rest", MG),
  tripod: part("tripod", "rear", "Tripod socket: 1/4-20, in its steel plate, screwed to the rear cover's shelf", "steel"),
  rearKeys: part("rear-controls", "rear", "Rear controls: AEL, focus stick, selector pad with MENU/OK, DISP, their dome sheet and flex, the indicator lamp", "rubber"),
  lcd: part("lcd", "rear", "Touch LCD: 3.0 inches, 83.8 × 55.5 × 4.5 mm, with glass, panel, light guide, steel tray and driver flex, on two stamped hinge frames for the three-way tilt, with its finger tab and steel catch", "glass"),
  top: part("top-cover", "top", "Top cover: cast magnesium with the faceted viewfinder hump and its two-screw rear flange, dial wells, ribs, screw tabs, sloping rear band, strap lugs on steel plates, a steel bracket in the grip that only the X-ray shows, AF-assist lamp", MG),
  dialIso: part("dial-iso", "top", "Sensitivity dial over the drive-mode ring: shaft, detents, wiper rotor on its centre screw, copper-tracked encoder flex on a stamped frame", "aluminium"),
  dialSs: part("dial-shutter", "top", "Shutter-speed dial over the still and movie ring: shaft, detents, rotor on its centre screw, green encoder board", "aluminium"),
  dialEc: part("dial-exposure", "top", "Exposure-compensation dial: with its shaft, detent, rotor and the board that collects the top cover's flexes", "aluminium"),
  release: part("release", "top", "Shutter release: with its cable thread, brass on and off collar over a steel click plate, spring, two-stage contact, Fn1 button", "brass"),
  dialFront: part("dial-front", "top", "Front command dial: 17.9 mm moulded toothed wheel with a three-arm steel click plate on the green release board, on its black carrier", "nylon"),
  dialRear: part("dial-rear", "top", "Rear command dial: a 15 mm moulded toothed wheel, its three-arm steel click plate and bridge, and the four rear-band buttons on their switch carriers", "nylon"),
  shoe: part("shoe", "top", "Hot shoe sunk in the hump: rails, contacts, spring, four screws", "steel"),
  evf: part("viewfinder", "top", "Viewfinder: black optical block with the 0.5-inch OLED, four eyepiece elements (the number is estimated), eyepiece housing, eye sensor, stamped bracket, dioptre gear and knob, VIEW MODE", "glass"),
  mics: part("microphones", "top", "Two microphones: on the hump's sloping sides", "steel"),
  eyecup: part("eyecup", "cup", "Eyecup: moulded rubber, 48.4 × 28.9 mm, a hollow bowl with a raised ring round the window, on a plastic frame held by two steel spring clips", "rubber"),
  flexTop: part("flex-top", "top", "Top-cover flexes: the trunk between the dial boards, its branches to the release, rear dial and Q, and the viewfinder's own flexes", "copper"),
  flexBoard: part("flex-boards", "boards", "Board flexes: three sensor strips folding under the board, and the rolled card-board flex", "copper"),
  flexFront: part("flex-front", "front", "Front flexes: the shutter flex from the tower over the motor to the jack board, the gearbox sensor tail, the battery chamber's flex", "copper"),
  flexRear: part("flex-rear", "rear", "Rear flexes: the LCD flex through the pocket's slot and the key flex", "copper"),
  wiring: part("wiring", "front", "Motor wires: the red and grey pair from the shutter charge motor to its plug on the main board", "copper"),
  wiringBoard: part("wiring-battery", "boards", "Battery wires: the red and black pair from the main board along the stabiliser's top edge to the battery chamber", "copper"),
  screwsFront: part("screws-front", "front", "Front screws: of the shutter, the battery chamber, the grip board and the grip, and four under the front leather", "steel"),
  screwsTop: part("screws-top", "top", "Screws of the top cover", "steel"),
  screwsRear: part("screws-rear", "rear", "Screws of the rear cover and LCD", "steel"),
  screwsBoard: part("screws-boards", "boards", "Screws of the boards", "steel"),
  screwsBase: part("screws-base", "base", "Five base screws", "steel"),
  barrel: part("lens-barrel", "lens", "Lens barrel: brass bayonet, the fixed rear ring, neck and front ring stepping from 58.9 to 46.4 mm, glass-filled inner barrel with its screw posts, filter thread, hood bayonet", "aluminium"),
  glass: part("lens-elements", "lens", "Lens elements: nine in six groups from the patent, each in its own glass, seven of them lanthanum, niobium or barium glasses that stop X-rays like metal", "lanthanumcrown"),
  lensCells: part("lens-cells", "lens", "Lens cells: front cell, rear cell and the last element's cell behind the flange, with their ribs, retaining rings and screws", "plastic"),
  iris: part("iris", "lens", "Aperture: nine blades at 22.35 mm in front of the flange, plates, drive motor, and the clicked 60 mm aperture ring with its detent", "steel"),
  focus: part("focus", "lens", "Focus group: the single element in front of the aperture on its carrier, two guide rods, lead screw and stepping motor (azimuth estimated), focus ring with its encoder comb", "steel"),
  lensBoard: part("lens-board", "lens", "Lens main board: a C-shaped board behind the aperture with its controller, connectors, contact block and flexes", "pcb"),
  seals: part("seals", "lens", "Eight weather seals", "rubber"),
};

const slide = (q, d) => {
  const by = (v) => v.map((c, i) => c + d[i]), out = { ...q };
  if (q.kind === "outline") { const [a, b, c, s] = { top: [0, 1, 2, 1], front: [1, 2, 0, -1], side: [0, 2, 1, -1] }[q.view ?? "top"], flat = (pts) => (Array.isArray(pts[0][0]) ? pts.map(flat) : pts.map(([u, v]) => [u + d[a], v + s * d[b]])); return { ...out, points: flat(q.points), z: (q.z ?? 0) + d[c] }; }
  if (q.kind === "array" && q.step) return { ...out, of: q.of.map((r) => slide(r, d)) };
  if (q.at) out.at = by(q.at); if (q.points) out.points = q.points.map(by);
  return out;
};
export const moved = (d, make) => { const from = M.prims.length; make(); for (let i = from; i < M.prims.length; i++) M.prims[i] = slide(M.prims[i], d); };
export const add = (prim, into) => M.add(prim, into), many = (prims, into) => M.many(prims, into);
const span = (a, b) => [(a + b) / 2, Math.abs(b - a)];
export const B = (x0, x1, y0, y1, z0, z1, m, e = {}) => { const [x, w] = span(x0, x1), [y, d] = span(y0, y1), [z, h] = span(z0, z1); return p.box([x, y, z], [w, d, h], m, e); };
export const X = (x0, x1, [y, z], r, m, e = {}) => { const [x, l] = span(x0, x1); return p.cyl([x, y, z], "x", r, l, m, e); };
export const XT = (x0, x1, [y, z], r, inner, m, e = {}) => { const [x, l] = span(x0, x1); return p.tube([x, y, z], "x", r, inner, l, m, e); };
export const Y = (y0, y1, [x, z], r, m, e = {}) => { const [y, l] = span(y0, y1); return p.cyl([x, y, z], "y", r, l, m, e); };
export const YT = (y0, y1, [x, z], r, inner, m, e = {}) => { const [y, l] = span(y0, y1); return p.tube([x, y, z], "y", r, inner, l, m, e); };
export const Z = (z0, z1, [x, y], r, m, e = {}) => { const [z, l] = span(z0, z1); return p.cyl([x, y, z], "z", r, l, m, e); };
export const ZT = (z0, z1, [x, y], r, inner, m, e = {}) => { const [z, l] = span(z0, z1); return p.tube([x, y, z], "z", r, inner, l, m, e); };
export const slab = (view, points, from, to, m, e = {}) => ({ kind: "outline", view, points, z: (from + to) / 2, thickness: Math.abs(to - from), material: m, smooth: false, ...e });
const flat = (pts) => pts.map(([y, z]) => [y, -z]);
export const plate = (loops, x0, x1, m, e = {}) => slab("front", Array.isArray(loops[0][0]) ? loops.map(flat) : flat(loops), x0, x1, m, e);
export const floor = (loops, z0, z1, m, e = {}) => slab("top", loops, z0, z1, m, e);
export const wallY = (loops, y0, y1, m, e = {}) => slab("side", Array.isArray(loops[0][0]) ? loops.map(flat) : flat(loops), y0, y1, m, e);
export const rect = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const soft = (a0, a1, b0, b1, r, n = 4) => p.roundPolygon(rect(a0, a1, b0, b1), r, n);
export const disc = ([a, b], r, n = 24, turn = 0) => Array.from({ length: n }, (_, i) => { const t = turn + (i / n) * Math.PI * 2; return [a + Math.cos(t) * r, b + Math.sin(t) * r]; });
export const round = p.roundPolygon;
export const cut = (prim, into) => add({ ...prim, density: -(prim.density ?? 1) }, into);
export const screw = (at, axis, length, into, o = {}) => many(p.screwField([at], axis, { headR: 1.45, headH: 0.7, shankR: 0.6, length, ...o }), into);
export const flex = (pts, o, into) => many(p.flexBoard(pts, { smooth: false, thick: 0.02, ...o }).map((q) => (q.material === "copper" ? { ...q, thick: 0.035 } : q)), into);
export const row = (count, step, of) => p.lineup(count, step, of, of[0].material);
export const around = (axis, count, of, m, at, extra = {}) => p.array(axis, count, of.map((q) => ({ ...q, at: q.at.map((v, i) => v + at[i]) })), m, { at, ...extra });
export const knurl = (at, r, teeth, high, into, { deep = 0.5, rows = 0, m = "aluminium" } = {}) => {
  const step = high / (rows || 1);
  for (let k = 0; k < (rows || 1); k++) add(around("z", teeth, [p.box([r - deep / 2, 0, (k + 0.5) * step - high / 2], [deep, (Math.PI * 2 * r) / teeth * 0.56, rows ? step * 0.62 : high], m)], m, at), into);
};
export const band = (pts, t) => { const inner = pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] + ((a[1] - b[1]) / l) * t, q[1] + ((b[0] - a[0]) / l) * t]; }); return [...pts, ...inner.reverse()]; };
export const smd = (x, sign, [y, z, a, b, h, kind]) => {
  const at = (from, to) => (sign > 0 ? [x + from, x + to] : [x - to, x - from]);
  if (kind === "pad") return [B(...at(0, 0.05), y - a / 2, y - a / 4, z - b / 2, z + b / 2, "solder"), B(...at(0, 0.05), y + a / 4, y + a / 2, z - b / 2, z + b / 2, "solder")];
  const long = a > b, e = (long ? a : b) * 0.24, body = kind === "cap" ? ["bariumtitanate", { density: 0.7 }] : ["ceramic", { density: 1.2 }], cap = (s) => (long ? B(...at(0, h), y + s * (a / 2 - e), y + s * (a / 2), z - b / 2, z + b / 2, "solder", { density: 0.35 }) : B(...at(0, h), y - a / 2, y + a / 2, z + s * (b / 2 - e), z + s * (b / 2), "solder", { density: 0.35 }));
  return [long ? B(...at(0.02, h - 0.03), y - a / 2 + e, y + a / 2 - e, z - b / 2 + 0.03, z + b / 2 - 0.03, ...body) : B(...at(0.02, h - 0.03), y - a / 2 + 0.03, y + a / 2 - 0.03, z - b / 2 + e, z + b / 2 - e, ...body), cap(-1), cap(1)];
};
export const HOLES = { a: [26.35, 11.33], b: [-42.64, 18.45], c: [-43.46, -27.02], d: [27.27, -26.42], e: [-10.23, 15.97] }, POSTS = { f: [-10.28, 10.28], g: [16.12, -2] };
export const PILLARS = [[22.28, 30.96], [-27.43, 25.59], [-2.15, -30.38]];
export const ISO = { x: -20.6, y: -35.4 }, SS = { x: -20.5, y: 33.4 }, EC = { x: -23.47, y: 63.7 }, REL = [-5.4, 52.4], FD = [-3.65, 51.9], RD = [-32.6, 48.8];
const LOW_EYE = [61.55, 6.11, -356.92], LOW_LENS = [[0.00255718, 1.13167e-5, -0.156373], [7.9511e-6, 0.00255291, -0.0150608], [0.000198606, -0.000247569, 1]];
export const fromBelow = (z) => ([y, v]) => { const q = LOW_LENS.map((r) => r[0] * y + r[1] * v + r[2]), t = (z - LOW_EYE[2]) / q[2]; return [-(LOW_EYE[1] + q[1] * t), LOW_EYE[0] + q[0] * t]; };
export const LAMP = [32.7, 32.4], CH = { x0: -32.2, x1: -6.6, y0: 28.4, y1: 70.1, z0: -33.3, z1: 24.4, t: 1.3 };
