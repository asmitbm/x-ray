import * as p from "../../kit/parts.mjs";

const D = Math.PI / 180;
export const HX = -10.48, MX = -9.95, MY = 0;
const NECK = 15.2, BLADES = 13;

const polar = (r, deg) => [r * Math.cos(deg * D), r * Math.sin(deg * D)];
const onHead = (x, r, deg) => [x, ...polar(r, deg)];
const onHandle = (r, deg, z) => { const [u, v] = polar(r, deg); return [HX + u, v, z]; };
const plus = (a, b, s = 1) => a.map((c, i) => c + b[i] * s);
const less = (a, b) => a.map((c, i) => c - b[i]);
const long = (a) => Math.hypot(...a);
const unit = (a) => a.map((c) => c / (long(a) || 1));
const halfway = (a, b) => a.map((c, i) => (c + b[i]) / 2);

const clip = (loop, lo, hi) => {
  const cut = (pts, keep, x) => pts.flatMap((a, i) => {
    const b = pts[(i + 1) % pts.length], hit = () => [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])];
    return keep(a[0]) ? (keep(b[0]) ? [a] : [a, hit()]) : keep(b[0]) ? [hit()] : [];
  });
  return cut(cut(loop, (x) => x >= lo, lo), (x) => x <= hi, hi);
};
const aboutX = (loop, material, sector, extra = {}) => p.turned("x", loop, material, { ...(sector ? { arc: sector.map((a) => a - 90) } : {}), ...extra });
const aboutZ = (loop, material, sector, extra = {}) => p.turned("z", loop, material, { at: [HX, 0, 0], ...(sector ? { arc: sector } : {}), ...extra });
const rod = (a, b, r, material, extra = {}) => p.cyl(halfway(a, b), unit(less(b, a)), r, long(less(b, a)), material, extra);
const sleeveOn = (a, b, r, inner, material, extra = {}) => p.tube(halfway(a, b), unit(less(b, a)), r, inner, long(less(b, a)), material, extra);
const bar = (a, b, wide, thick, across, material, extra = {}) => p.box(halfway(a, b), [long(less(b, a)), wide, thick], material, { u: unit(less(b, a)), v: across, ...extra });
const block = (x, y, z, material, extra = {}) => p.box([(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2], [Math.abs(x[1] - x[0]), Math.abs(y[1] - y[0]), Math.abs(z[1] - z[0])], material, extra);
const lead = (points, r, sheath, insulation = "silicone") => p.wire(points, r, "copper", { sheath: { r: sheath, material: insulation }, smooth: true, limp: true });

const BODY = [[48.82, 26.6], [48.82, 29.1], [48.6, 29.5], [36.85, 37.65], [36.4, 37.9], [35.5, 38.07], [10.54, 38.27], [-46.3, 38.71], [-46.3, 37.6], [-40.6, 37.6], [-40.6, 36.7], [-40, 36.1], [-39.5, 36.1], [-39.5, 37.6], [-37.75, 37.6], [-37.75, 36.5], [-30, 36.5], [0, 36.27], [15, 36.12], [35.2, 35.88], [36.2, 35.6], [36.9, 35], [37, 32.3], [37.5, 31.3], [38.1, 31.3], [38.1, 33.9], [38.6, 33.95], [39.7, 33], [39.75, 30.55], [43.2, 30.55], [46.85, 28.1], [47, 26.6]];
const COVER = [[48.6, 18.35], [44.2, 18.25], [36, 17.85], [29, 17.5], [20, 17.1], [10, 16.7], [4, 16.6], [-6, 16.65], [-20, 16.8], [-37.5, 16.95], [-38.9, 17.25], [-40, 17.7], [-41, 18.3], [-42, 19.2], [-43, 20.4], [-43.6, 21.6], [-48.72, 35.9], [-48.82, 36.4], [-48.82, 38.45], [-48.5, 38.71], [-47, 38.71], [-47, 37.25], [-44.4, 37.25], [-44.4, 35.3], [-43.9, 34.95], [-42.5, 34.95], [-41.9, 35.4], [-41.7, 36.2], [-41, 36.2], [-41, 34.25], [-46.05, 34.25], [-46, 33.4], [-42, 22.2], [-41.5, 21.6], [-40, 20.7], [-38.5, 20.2], [-37, 20], [-30, 19.85], [-10.4, 19.55], [-10.4, 18.8], [-5.4, 18.8], [-5.4, 19.47], [0, 19.4], [35, 19.3], [45, 19.6], [48.6, 19.55]];
const NOZZLE = [[44.5, 22.1], [43.3, 23.2], [42.4, 24.2], [40, 26.7], [36.4, 30.9], [35.4, 31.8], [33, 32.6], [31.3, 33.1], [34.4, 33.1], [34.4, 34.15], [31.2, 34.15], [31.2, 34.95], [35.1, 34.95], [35.35, 34.4], [35.5, 33.3], [36.2, 32.3], [37.3, 31], [38.3, 31.1], [38.3, 33], [39.2, 33], [39.45, 31.5], [39.45, 29.7], [40.3, 29.7], [40.3, 27.9], [44.5, 27.9]];
const DEFLECTOR = [[48.5, 19.72], [45.5, 20.7], [42.2, 22.3], [39.2, 25.2], [38.2, 25.5], [37.8, 25.3], [37.8, 22], [38.2, 22], [38.3, 24.6], [38.9, 24.6], [41.2, 22.2], [43.2, 20.9], [46.2, 19.98], [48.5, 19.66]];

const JOINTS_REAR = [[13.9, 26.9, -38.8, -34.9], [14.2, 21.8, -38.8, -34.9], [3.4, 28.2, -38.2, -34.9], [-1.7, 28.2, -38.2, -34.9], [-13.3, 27.3, -37.9, -34.9], [-11.6, 22.8, -37.9, -34.9], [-21.4, 15.2, -37.8, -34.8], [-26.2, 15.1, -37.8, -34.8], [31.8, -3.4, -39, -35.1], [32, 4.6, -39, -35.1], [22.9, 24.5, -38.6, -35.1], [-23.4, 6.1, -37.6, -34.6], [-31.5, 6.2, -37.6, -34.6], [-2.9, -31.95, -37.9, -34.9, 0.7], [-0.55, -31.95, -37.9, -34.9, 0.75], [-26.5, 4.7, -37.4, -34.9, 0.45]];
const REAR_BACK = {
  small: [[-19.1, 28.1], [-20.6, 19.2], [-17.4, 14.3], [-24.3, 12], [5.7, -24.2], [27.7, 3.7]],
  pads: [[-18, 18.9, 0.7, 0.6], [-18, 16.9, 0.7, 0.6], [-16.3, 17.9, 0.8, 0.6], [-25.6, 10.3, 0.7, 0.7], [-22.5, 10.3, 0.8, 0.7], [-21.2, 11.6, 0.6, 1.1], [-26.7, 19.4, 0.85, 0.8], [-27.9, -15.7, 0.8, 0.6], [-24.8, -14.7, 0.7, 0.6], [-22.9, -14.8, 0.7, 0.6], [-23.3, -17.6, 0.9, 0.6], [-20.9, -11.9, 0.9, 0.6], [-18.7, -13.5, 0.8, 0.6], [-15.8, -15.6, 0.8, 0.6], [-15.9, -17.9, 0.5, 1.1], [-20.7, -19.8, 0.8, 0.7], [-14.8, -20.4, 0.9, 0.6], [-15.6, -23.3, 0.8, 0.5], [-15.2, -27.4, 0.8, 0.5], [-20.9, -23.6, 0.8, 0.6], [-5.9, -29.7, 0.6, 0.9], [-10.9, -18.5, 0.7, 0.5], [-11.3, -19.3, 0.5, 1], [16.2, -22.4, 0.6, 0.5], [5.8, -29.5, 0.6, 0.9], [8.9, -28.9, 0.5, 0.6], [19.3, -16.1, 0.8, 0.6], [23, -15, 0.6, 0.5], [24.7, -15, 0.6, 0.5], [25.7, -9.3, 0.5, 0.5], [27.4, -9.3, 0.5, 0.5], [19.8, 10.6, 0.7, 0.65], [28, 1.7, 0.8, 0.5], [29.9, -1.35, 0.8, 0.5], [-28.7, 1.9, 0.8, 0.7], [-29.2, 0.4, 0.8, 1.3], [-28.7, -1.3, 0.8, 0.6], [-23.3, 3.7, 1.1, 0.7], [-23.2, 0.6, 1.2, 0.7], [-22.8, -1.1, 0.9, 0.5]],
  resistors: [[30.55, -6.55, 0, 2.9]],
  capacitors: [[27.75, 6.9, 0, 1.5, 0.8], [-24.45, 19.35, 0, 2.3, 1], [-31.6, -2.85, 90, 3.7, 1.9, 1.25]],
};
const REAR_FRONT = {
  small: [[-3.9, -21.4], [21.7, 15.9], [20.8, -20.3], [20.8, -21.6], [29, -15.7], [9.45, -20.9], [10.55, -20.9], [-24.3, -21.2], [-14.6, -15.9], [-12.4, -17.7], [-27.5, -14.5, 90], [-24.4, -15.7, 90], [-20.2, -24.1, 90], [-11.8, -19.3, 90], [-9.4, -27.2, 90], [-8.3, -28.3, 90]],
  pads: [[-24.3, -18.7, 0.9, 1.1]],
  resistors: [[16.3, -16.35, 90, 3.1]],
  capacitors: [[22.35, 18.4, 0, 3.6, 1.5, 1.2], [24.7, -16.3, 0, 3.4, 1.6, 1.2], [3.6, -21.9, 0, 2.2, 1.25, 0.8], [18.45, 13.6, 90, 2.1, 1.15, 0.9], [22.1, 10.2, 90, 2.3, 1.2, 0.6], [28.2, -9.6, 90, 2.3, 1.1, 0.8], [32, -8.3, 90, 2.2, 1.2, 1.1]],
};
const JOINTS_MID = [[-23.45, 6.3, -30.7, -26.4], [-31.2, 6.4, -30.7, -26.2], [31.8, 8.3, -31.2, -27.9], [28.4, 8.3, -31.4, -28.1], [1.7, -31.5, -30.6, -26.6, 1.15], [-2.5, -31.4, -30.6, -26.8, 1], [-26.4, -12.7, -30.8, -26.6, 1.15], [-26.3, -17.8, -30.8, -26.6, 1.15], [-21.3, -16.3, -30.8, -26.6, 1.15], [-22.8, -20.8, -30.8, -26.6, 1.2], [-17.1, -21.2, -30.8, -26.6, 1.15], [-18.5, -25.8, -30.8, -26.6, 1.3], [-7.9, -30.5, -31, -26.4, 1.6]];
const MID_BACK = {
  small: [],
  pads: [],
  resistors: [[22.45, 1.55, 90, 2.95], [22.45, -3.55, 90, 2.8], [26.2, -16.4, 0, 2.95], [30, -12.8, 70, 2.97], [4.2, -22.4, 90, 3], [6.7, -22.4, 90, 3], [-13.5, -25.25, 90, 3.1], [-8.15, -25.2, 90, 2]],
  capacitors: [],
};
const MID_FRONT = { small: [], pads: [[4.8, -22.2, 0.5, 2.6], [4.8, -26.3, 0.5, 2.4], [-29.1, -9.1, 2, 1.3], [-27.6, 3.3, 2.4, 2.2]], resistors: [], capacitors: [[-9.9, -21.1, 0, 2.4, 1.3, 1]] };

export function dryer() {
  const M = new p.Model();
  const add = (prims, part) => M.many(Array.isArray(prims) ? prims : [prims], part);

  M.assembly("cover", "Rear cover and air duct", [-262, 0, 0]);
  const cover = M.part("cover", "Rear cover and air duct, one moulding: a dished disc 77 mm across that runs into the open tube through the head, 33 mm wide inside", "plastic");
  const coverSeal = M.part("cover-seal", "Cover seal: an O-ring between the rear cover and the body, 72 mm across", "rubber");
  const modes = M.part("mode-buttons", "Heat and airflow buttons: with their stems, and the light guides for the setting lamps", "polycarbonate");
  M.assembly("boards", "Control boards and carrier", [-133, 0, 0]);
  const rearPlate = M.part("rear-plate", "Rear ring: sits behind the boards and carries the posts for their three screws", "plastic");
  const main = M.part("main-board", "Control board: a ring 68 mm across round the duct, with the chips, the resistors and the two switches under the heat and airflow buttons", "pcb");
  const power = M.part("power-board", "Power board: a C-shaped ring in front of the control board, with the joints for the heater and mains leads", "pcb");
  const triacs = M.part("power-switches", "Power switches: two, in TO-220 cases, feeding the two heater wires", "copper");
  const caps = M.part("capacitors", "Capacitors: four electrolytic ones, 10 × 20 mm, over the top of the duct", "aluminium");
  const coil = M.part("inductor", "Power inductor: shielded, 10 mm square, on the control board", "ferrite");
  const drops = M.part("resistors", "Power resistors: three, 14 mm long, standing on the power board, each with one lead looped back", "ceramic");
  const bridge = M.part("board-link", "Board header: eight pins, 2 mm apart, joining the two boards", "brass");
  const carrier = M.part("carrier", "Board carrier: a moulding that holds both boards and covers the capacitors", "plastic");
  const boardScrews = M.part("board-screws", "Board screws: three, holding the control board to the rear ring", "steel");
  const snap = M.part("snap-ring", "Spring ring: open, in a groove of the duct between the boards and the heater", "steel");
  M.assembly("heater", "Heater", [-110, 0, 0]);
  const mica = M.part("heater-frame", "Heater frame of mica: three tubes and twenty fins", "mica");
  const wires = M.part("heater-wire", "Heating wires: two, wound in waves round the frame, eleven turns each", "nichrome");
  const fuse = M.part("thermal-fuse", "Thermal fuse: at the outlet, with the links that put it in series with the heater", "steel");
  const bead = M.part("thermistor", "Two small beads on fine leads: one in the air that leaves the heater, one behind it. Temperature sensors, or one of them the tip of the ioniser", "glass");
  const cutout = M.part("cut-out", "Bimetal cut-out behind the heater: a strip that bends and opens when it is too hot", "steel");
  const lugs = M.part("heater-terminals", "Heater terminals: five rings riveted to the heater frame, with the crimps for its leads", "brass");
  M.assembly("ring", "Outlet ring", [36, 0, 0]);
  const outlet = M.part("outlet-ring", "Outlet ring: metal, and the attachments snap onto it", "steel");
  M.assembly("body", "Body", [0, 0, 0]);
  const body = M.part("body", "Body of glass-filled nylon: the outer wall, 77 mm across, chamfered at the outlet, with the neck that enters the handle", "nylon");
  const nozzle = M.part("nozzle", "Outlet nozzle: two rings that squeeze the hot air into a narrow slot", "plastic");
  M.assembly("buttons", "Handle buttons", [-52, 0, 0]);
  const buttons = M.part("handle-buttons", "Power slide and cold-shot button: 8.4 mm across", "plastic");
  M.assembly("sleeve", "Handle sleeve", [0, 0, -128]);
  const sleeve = M.part("sleeve", "Handle sleeve: 38 mm across, slides off downward", "plastic");
  const rings = M.part("o-rings", "Sleeve rings: two, in rubber, that keep the sleeve from rattling on the frame", "rubber");
  M.assembly("filter", "Filter", [0, 0, -140]);
  const cage = M.part("filter-cage", "Filter cage: about 670 round holes, twists off downward", "plastic");
  const mesh = M.part("filter-mesh", "Fine filter: a sheet of punched stainless steel in a split frame", "steel");
  const baseScrews = M.part("base-screws", "Filter screws: two, holding the fine filter", "steel");
  M.assembly("switches", "Switches", [-31, 0, 0]);
  const plate = M.part("switch-plate", "Switch plate: holds the two switches, screwed to the tray behind it", "plastic");
  const slide = M.part("slide-switch", "Mains slide switch: with its stamped contacts and rivet", "copper");
  const cold = M.part("cold-shot", "Cold-shot switch: on its small board", "pcb");
  const seal = M.part("switch-seal", "Switch seal: rubber, under the two buttons", "rubber");
  const switchScrews = M.part("switch-screws", "Switch screws: four, holding the switch plate", "steel");
  M.assembly("front-frame", "Front half of the handle frame", [97, 0, 0]);
  const front = M.part("frame-front", "Handle frame, front half: a ribbed lattice above, a plain shell round the motor below", "plastic");
  const frameScrews = M.part("frame-screws", "Frame screws: three, holding the front half to the neck and the rear half", "steel");
  M.assembly("motor", "Motor", [46, 0, 0]);
  const frame = M.part("motor-frame", "Motor frame of zinc, 27 mm across: outer wall, bearing seat and the vanes that straighten the air", "zinc");
  const stator = M.part("stator", "Stator: two C-shaped stacks of steel sheet with a coil on each of their four arms", "steel");
  const rotor = M.part("rotor", "Rotor: a 3 mm shaft with its four-pole ring magnet", "magnet");
  const bearings = M.part("bearings", "Bearings: two ball bearings with a spring between them", "steel");
  const impeller = M.part("impeller", `Impeller: below the motor, ${BLADES} blades, up to 110,000 turns a minute`, "aluminium");
  const drive = M.part("motor-board", "Motor board: small and eight-sided, on top of the motor, with its two-way connector", "pcb");
  const mount = M.part("motor-mount", "Soft sleeve round the motor: a bellows on top, two rows of studs and a toothed edge below", "rubber");
  M.assembly("frame", "Rear half of the handle frame and wiring", [0, 0, 0]);
  const rear = M.part("frame-rear", "Handle frame, rear half: shell, honeycomb guard, wire channels, four legs and the block that holds the cord", "plastic");
  const tub = M.part("switch-tub", "Switch tray: white, shuts the switches off from the air", "nylon");
  const tie = M.part("frame-pins", "Cord-block screws: a long one across the cord block and one into the lower ring", "steel");
  const felt = M.part("felt", "Felt pads against noise, below the guard", "foam");
  const mains = M.part("mains-wiring", "Mains wiring: live and neutral, from the cord up the back of the handle, with a push-on splice in each", "copper");
  const harness = M.part("harness", "Inner leads: between the boards, heater, switches and motor, and the earth lead", "copper");
  M.assembly("cord", "Cord and plug", [0, 0, -152]);
  const relief = M.part("strain-relief", "Cord sleeve: ribbed rubber where the cord leaves the handle, 16 ribs", "rubber");
  const grip = M.part("cord-grip", "Cord grip: steel wire wound round the cord to take the pull", "steel");
  const cord = M.part("cord", "Mains cord: 7 mm across, two copper wires, drawn short", "copper");
  const plug = M.part("plug", "Safety plug: an oval block of 52 × 31 × 24 mm in two screwed halves, with a ribbed sleeve", "plastic");
  const blades = M.part("plug-blades", "Plug blades: flat, 12.7 mm apart, one wider than the other", "brass");
  const trip = M.part("plug-switch", "Leakage switch: trip coil and plunger, two pairs of contacts on spring arms, the Reset and Test buttons", "copper");
  const leak = M.part("plug-board", "Leakage board: in the plug, with the ring sensor that both wires pass through", "pcb");

  const edges = [-48.9, HX - NECK, -23.6, -21.2, -18, -14.4, HX, -6.56, -2.96, 0.24, 2.64, HX + NECK, 48.9];
  for (let i = 0; i + 1 < edges.length; i++) {
    const [a, b] = [edges[i], edges[i + 1]], dx = (a + b) / 2 - HX, open = Math.abs(dx) < NECK ? Math.asin(Math.sqrt(NECK ** 2 - dx ** 2) / 37.3) / D : 0;
    add(aboutX(clip(BODY, a, b), "nylon", open ? [-90 + open, 270 - open] : null), body);
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 15, y = 16.2 * Math.sin((a + 7.5) * D), side = Math.abs(Math.sin((a + 7.5) * D)) > 0.7, top = -Math.sqrt(37 ** 2 - y * y) + 0.2;
    add(p.cone([HX, 0, (top - 40.3) / 2], "z", [19.19, 19.19], top + 40.3, "nylon", { inner: side ? 13.1 : 14.7, arc: [a, a + 15] }), body);
    const low = Math.abs(a + 7.5 - 180) < 35 ? -42.4 : -44.5;
    add(p.cone([HX, 0, (low - 40.3) / 2], "z", [17.6, 17.6], -40.3 - low, "nylon", { inner: side ? 13.1 : 14.7, arc: [a, a + 15] }), body);
  }
  for (const [z0, z1, x0, x1] of [[-44.4, -47, 1.4, 5.1], [-47, -50, 0.1, 4.6], [-50, -52, -1, 3.4]]) add(block([x0, x1], [-1.6, 1.6], [z1, z0], "nylon"), body);
  add(p.tube([1.2, -0.2, -54], "x", 2.4, 0.95, 4.6, "nylon"), body);
  M.mark("body.outlet", [48.82, 0, 0]);

  const STRAPS = [38.5, 208.5];
  add(aboutX(clip(NOZZLE, 30, 37.4), "plastic", [STRAPS[0] + 6, STRAPS[1] - 6]), nozzle);
  add(aboutX(clip(NOZZLE, 30, 37.4), "plastic", [STRAPS[1] + 6, STRAPS[0] + 354]), nozzle);
  add(aboutX(clip(NOZZLE, 37.4, 45), "plastic"), nozzle);
  add(aboutX(DEFLECTOR, "plastic"), nozzle);
  add(p.array("x", 10, [p.box([41, 0, 24], [3, 0.9, 4.2], "plastic")], "plastic", { phase: 8 }), nozzle);
  add(p.tube([46.7, 0, 0], "x", 26.8, 23.75, 3.4, "steel"), outlet);

  add(aboutX(COVER, "plastic"), cover);
  const dish = (r) => -43.6 - (5.12 * (r - 21.6)) / 14.3, dishIn = (r) => -42 - (4 * (r - 22.2)) / 11.2;
  add(aboutX(Array.from({ length: 10 }, (_, i) => [-43.15 + 1.25 * Math.cos(i * 36 * D), 36.1 + 1.25 * Math.sin(i * 36 * D)]), "rubber"), coverSeal);
  for (const side of [-1, 1]) {
    const y = side * 11.92, z = -25.36, r = Math.hypot(y, z), xo = dish(r), xi = dishIn(r), n = unit([1, (0.357 * y) / r, (0.357 * z) / r]);
    add(p.cyl([(xo + xi) / 2, y, z], n, 3.35, 1.62, "plastic", { density: -1 }), cover);
    add([p.cyl([xo - 0.3, y, z], "x", 2.9, 1, "polycarbonate"), p.cyl([xi + 1.15, y, z], "x", 3.6, 0.7, "polycarbonate"), p.cyl([(xo + 0.4 - 39.45) / 2, y, z], "x", 1.35, -39.45 - xo - 0.4, "polycarbonate")], modes);
    for (const k of [0, 1, 2]) { const deg = 270 + side * (42.5 + k * 9), [ly, lz] = polar(28, deg); add([p.cyl([-41.7, ly, lz], "x", 1.6, 4.6, "polycarbonate")], modes); }
    M.mark(side < 0 ? "mode.flow" : "mode.heat", [xo, y, z]);
  }

  const BOARD_SCREWS = [[9.2, 32.8], [6.6, -33.1], [-11.9, -31]];
  for (const [y, z] of BOARD_SCREWS) { const deg = Math.atan2(z, y) / D; add(p.box([-41.8, ...polar(34.6, deg)], [1.6, 3, 0.62], "plastic", { u: [1, 0, 0], v: [0, -Math.sin(deg * D), Math.cos(deg * D)], density: -1 }), cover); }
  add(aboutX([[-42.5, 24.6], [-42.5, 34], [-41.1, 34], [-41.1, 22.7]], "plastic"), rearPlate);
  for (const side of [-1, 1]) { add(p.cyl([-41.8, side * 11.92, -25.36], "x", 1.75, 1.36, "plastic", { density: -1 }), rearPlate); for (const k of [0, 1, 2]) add(p.cyl([-41.8, ...polar(28, 270 + side * (42.5 + k * 9))], "x", 1.9, 1.36, "plastic", { density: -1 }), rearPlate); }
  for (const [y, z] of BOARD_SCREWS) {
    add(p.tube([-39.02, y, z], "x", 2.2, 0.95, 4.14, "plastic"), rearPlate);
    add(p.screw([-35.35, y, z], [-1, 0, 0], { headR: 2.25, headH: 1.1, shankR: 0.95, length: 7.1, pitch: 0.8 }), boardScrews);
  }

  const REAR = [-36.95, -35.35], MID = [-30, -28.4];
  const joint = ([y, z, x0, x1, r = 0.95], [lo, hi], part) => add([p.cyl([(x0 + x1) / 2, y, z], "x", Math.min(0.42, r * 0.6), x1 - x0, "copper"), p.cone([(x0 + 0.3 + lo) / 2, y, z], "x", [r * 0.55, r], lo - x0 - 0.3, "solder", { density: 0.45 }), ...(x1 - hi > 0.25 ? [p.cone([(x1 + hi) / 2, y, z], "x", [r, r * 0.55], x1 - hi, "solder", { density: 0.45 })] : [])], part);
  const joinAt = (y, z, r) => [p.cone([-27.95, y, z], "x", [r, r * 0.5], 0.9, "solder", { density: 0.5 }), p.cone([-30.3, y, z], "x", [r * 0.5, r], 0.6, "solder", { density: 0.5 })];
  const flat = ([lo, hi], out, [y, z], [wide, high, tall], material, { deg = 0, lift = 0, ...rest } = {}) => p.box([out < 0 ? lo - lift - tall / 2 : hi + lift + tall / 2, y, z], [tall, wide, high], material, { u: [1, 0, 0], v: [0, Math.cos(deg * D), Math.sin(deg * D)], ...rest });
  const twoEnded = (board, out, [y, z, deg, long, wide, tall], end, middle, dense, part) => {
    const [c, s] = [Math.cos(deg * D), Math.sin(deg * D)];
    add([flat(board, out, [y, z], [long - end, wide * 0.92, tall], middle, { deg, density: dense }), ...[-1, 1].map((k) => flat(board, out, [y + (c * k * (long - end)) / 2, z + (s * k * (long - end)) / 2], [end, wide, tall], "solder", { deg, density: 0.6 }))], part);
  };
  const populate = (board, out, { small, pads, resistors, capacitors }, part) => {
    for (const [y, z, deg = 0] of small) twoEnded(board, out, [y, z, deg, 1.1, 0.52, 0.5], 0.3, "bariumtitanate", 0.7, part);
    for (const [y, z, wide, high] of pads) add(flat(board, out, [y, z], [wide, high, 0.35], "solder", { density: 0.8 }), part);
    for (const [y, z, deg, apart] of resistors) twoEnded(board, out, [y, z, deg, apart + 0.6, 1.25, 0.55], 0.6, "ceramic", 1, part);
    for (const [y, z, deg, long, wide, tall = 0.7] of capacitors) twoEnded(board, out, [y, z, deg, long, wide, tall], long * 0.24, "bariumtitanate", 0.75, part);
  };
  const regulator = (board, out, y, z, part) => add([flat(board, out, [y, z], [3.5, 6.5, 1.5], "plastic", { lift: 0.05 }), flat(board, out, [y - 1, z], [2.4, 3.7, 0.3], "copper", { lift: 0.4 }), flat(board, out, [y - 2.65, z], [1, 3.2, 0.3], "copper"), flat(board, out, [y - 2.65, z], [1.1, 3.3, 0.18], "solder", { lift: 0.3 }), ...[-2.35, 0, 2.35].flatMap((d) => [flat(board, out, [y + 2.2, z + d], [1.7, 0.72, 0.28], "copper"), flat(board, out, [y + 2.75, z + d], [1.2, 0.85, 0.2], "solder", { lift: 0.28 })])], part);
  const diode = (board, out, y, z, deg, long, wide, part) => {
    const [c, s] = [Math.cos(deg * D), Math.sin(deg * D)], at = (k) => [y + c * k, z + s * k];
    add([flat(board, out, [y, z], [long * 0.84, wide * 1.15, 1.9], "plastic", { deg, lift: 0.15 }), ...[-1, 1].flatMap((k) => [flat(board, out, at(k * (long / 2 - 0.5)), [1, wide * 0.8, 0.25], "copper", { deg }), flat(board, out, at(k * (long / 2 - 0.1)), [0.2, wide * 0.8, 1.3], "copper", { deg }), flat(board, out, at(k * (long / 2 - 0.55)), [1.1, wide, 0.12], "solder", { deg, lift: 0.25 }), flat(board, out, at(k * long * 0.24), [long * 0.5, wide * 0.6, 0.22], "copper", { deg, lift: k < 0 ? 0.85 : 1.25 })]), flat(board, out, at(0.35), [1.5, 1.5, 0.18], "silicon", { deg, lift: 1.07 })], part);
  };
  const coupler = (board, out, y, z, part) => add([flat(board, out, [y, z], [3.7, 4.5, 2], "plastic", { lift: 0.1 }), ...[-1, 1].flatMap((k) => [-1.3, 1.3].flatMap((d) => [flat(board, out, [y + d, z + k * 2.7], [0.4, 1.1, 0.2], "copper", { lift: 0.3 }), flat(board, out, [y + d, z + k * 3.15], [0.65, 0.7, 0.3], "solder")]))], part);

  add(p.tube([-36.15, 0, 0], "x", 34.2, 20.3, 1.6, "pcb"), main);
  for (const q of JOINTS_REAR) joint(q, REAR, main);
  populate(REAR, -1, REAR_BACK, main);
  populate(REAR, 1, REAR_FRONT, main);
  regulator(REAR, -1, -19.45, 23.4, main);
  diode(REAR, -1, -6.1, 26.4, -79, 3.8, 1.7, main);
  diode(REAR, 1, -30, -9.2, 0, 4.4, 2.1, main);
  add(flat(REAR, -1, [-17.15, 17.9], [1.3, 2.9, 1], "plastic", { lift: 0.1 }), main);
  add(flat(REAR, -1, [-26, 1.2], [3.9, 4.9, 1.45], "plastic", { lift: 0.1 }), main);
  add([flat(REAR, 1, [-18.7, -18.8], [5, 5, 0.85], "plastic", { lift: 0.02 }), flat(REAR, 1, [-18.7, -18.8], [2.9, 3, 0.2], "copper", { lift: 0.02 }), flat(REAR, 1, [-18.7, -18.8], [2.8, 2.9, 0.1], "solder", { lift: 0.22 })], main);
  for (const [y, z] of [[26.6, 10.2], [23.6, -9.5]]) add([flat(REAR, 1, [y, z], [7.4, 9, 0.9], "plastic", { lift: 0.02 }), ...[-1, 1].flatMap((k) => [flat(REAR, 1, [y, z + k * 2.32], [5.45, 2.95, 0.22], "copper", { lift: 0.02 }), flat(REAR, 1, [y, z + k * 2.32], [5.4, 2.9, 0.12], "solder", { lift: 0.24 }), ...[[-1.9, 0.5], [-0.6, -0.7], [0.9, 0.3], [2, -0.6]].map(([a, b]) => flat(REAR, 1, [y + a, z + k * 2.32 + b], [0.7, 0.5, 0.1], "solder", { lift: 0.25, density: -1 }))])], main);
  for (const z of [1.55, -1.8]) for (const y of [22.45, 25.4]) add(flat(REAR, -1, [y, z], [0.55, 2.4, 0.35], "copper"), main);
  add(flat(REAR, -1, [23.9, -0.1], [2.3, 5, 1.7], "plastic"), main);
  for (const s of [-1, 1]) {
    const turn = s * 30, [c, k] = [Math.cos(turn * D), Math.sin(turn * D)], at = (a, b) => [s * 12 + c * a - k * b, -25.3 + k * a + c * b];
    add([flat(REAR, -1, at(0, 0), [5.2, 5.2, 1.6], "plastic", { deg: turn }), p.cyl([-39.05, s * 11.92, -25.36], "x", 1.75, 0.8, "plastic"), p.cyl([-37.5, ...at(0, 0)], "x", 1.1, 0.4, "steel")], main);
    for (const a of [-2.95, 2.95]) for (const b of [-1.87, 1.87]) add(flat(REAR, -1, at(a, b), [1.8, 1.05, 0.3], "solder", { deg: turn, density: 0.9 }), main);
  }
  add([block([-34.2, REAR[1]], [31, 33.4], [-2, 4.2], "nylon"), ...[0, 1, 2, 3, 4].map((k) => p.cyl([-35.2, 32.2, -1.4 + k * 1.25], "x", 0.25, 3.4, "brass"))], main);
  for (const side of [-1, 1]) for (const k of [0, 1, 2]) { const [y, z] = polar(28, 270 + side * (42.5 + k * 9)); add(p.box([-37.25, y, z], [0.6, 1.6, 0.8], "plastic"), main); }

  add(p.cone([-29.2, 0, 0], "x", [34.2, 34.2], 1.6, "pcb", { inner: 20.3, arc: [162 - 90, 405 - 90] }), power);
  for (const q of JOINTS_MID) joint(q, MID, power);
  populate(MID, -1, MID_BACK, power);
  populate(MID, 1, MID_FRONT, power);
  regulator(MID, 1, -3.35, -24.4, power);
  diode(MID, 1, -24.1, -1.25, 0, 5.2, 2.1, power);
  diode(MID, 1, -22.1, -7.45, 90, 5.3, 2, power);
  coupler(MID, -1, 15.3, -20.7, power);
  coupler(MID, -1, 21.1, -12.05, power);
  const PADS = { C: [31.4, 4.2], D: [31.5, -7.9], E: [24.9, -20.2], A: [-10.1, -30.5] };
  for (const [name, [y, z]] of Object.entries(PADS)) if (name !== "A") add([p.cone([-27.2, y, z], "x", [1.7, 0.85], 2.4, "solder", { density: 0.55 }), p.cone([-30.35, y, z], "x", [0.9, 1.5], 0.7, "solder", { density: 0.55 }), p.cyl([-29.2, y, z], "x", 0.6, 1.7, "copper")], power);
  add([p.cyl([-29.65, 25.5, 15.9], "x", 1.65, 2.1, "solder", { density: 0.7 }), p.tube([-25, 25.6, 17.2], "y", 2.2, 0.95, 4, "ferrite", { density: 0.7 }), p.wire([[-28.8, 25.4, 16], [-25, 22.6, 17.2], [-25, 28.6, 17.2], [-26.4, 27.6, 20.4], [-28.6, 24.7, 21]], 0.42, "copper"), p.cone([-28.9, 24.7, 21], "x", [0.95, 0.6], 2.4, "solder", { density: 0.6 }), rod([-30.1, 24.4, 20.6], [-30.1, 22.7, 17], 0.28, "solder"), rod([-28.3, 24.9, 20.4], [-28.3, 25.2, 19], 0.28, "solder")], power);
  add([p.cyl([-22.2, 25.6, 13], "x", 1.35, 5.4, "glass"), ...[-1, 1].map((s) => p.cyl([-22.2 + s * 2.3, 25.6, 13], "x", 1.42, 0.8, "copper", { density: 0.7 })), p.wire([[-28.6, 26.2, 12.8], [-25, 25.6, 13], [-16.6, 25.6, 13], [-16.2, 25.3, 14.4], [-17, 24.9, 15.6], [-28.6, 22.4, 14.6]], 0.36, "copper"), joinAt(26.2, 12.8, 0.9), joinAt(22, 14.3, 0.65)].flat(), power);
  add([rod([-19.4, 24.5, 21], [-16.4, 24.5, 21], 0.5, "steel"), rod([-24.6, 24.4, 21.7], [-21.8, 24.4, 21.7], 0.5, "steel"), p.wire([[-16.6, 24.5, 21], [-21.8, 24.4, 21.7], [-26, 24.4, 21.6], [-28.6, 24.4, 21.4]], 0.18, "copper")], power);

  for (const [zc, leads] of [[0.65, [3.55, 0.95, -1.65]], [-10.3, [-7.7, -10.3, -12.9]]]) {
    add([block([-24, -15], [24.27, 27.5], [zc - 5.1, zc + 5.1], "plastic"), block([-23.9, -15], [23, 24.27], [zc - 5.05, zc + 5.05], "copper"), p.box([-19.3, 24.6, zc], [4.2, 0.35, 4.4], "silicon"), p.box([-19.3, 24.38, zc], [4.6, 0.2, 4.8], "solder")], triacs);
    add([block([-15, -8.9], [23, 24.27], [zc - 5.05, zc + 5.05], "copper"), p.cyl([-12.5, 23.635, zc], "y", 1.88, 1.25, "copper", { density: -1 })], triacs);
    for (const [k, z] of leads.entries()) {
      add([block([-27, -23.9], [25.85, 26.35], [z - 0.65, z + 0.65], "copper"), block([-31, -27], [25.85, 26.35], [z - 0.4, z + 0.4], "copper"), p.cone([-30.35, 26.1, z], "x", [0.6, 1.15], 0.75, "solder", { density: 0.5 }), p.cone([-28, 26.1, z], "x", [1.1, 0.6], 0.8, "solder", { density: 0.5 }), ...(k === 1 ? [p.wire([[-23.9, 26.1, z], [-22.1, 25.2, z], [-20.1, 24.8, z + 0.6]], 0.15, "aluminium")] : [])], triacs);
    }
    M.mark(zc > 0 ? "triac.upper" : "triac.lower", [-12.5, 23.6, zc]);
  }

  const CAPS = [[-23.8, 15.15], [-12.45, 25.05], [0.85, 28.2], [14.05, 24.35]];
  for (const [i, [y, z]] of CAPS.entries()) {
    add(p.capacitor([-24.95, y, z], "x", 5, 20.5), caps);
    add([p.tube([-24.9, y, z], "x", 4.6, 0.9, 17.4, "paper", { density: 1.1 }), p.tube([-24.9, y, z], "x", 4.35, 4.05, 17.2, "aluminium"), p.tube([-24.9, y, z], "x", 2, 1.75, 17.2, "aluminium")], caps);
    add(p.array("x", 3, [p.box([-14.75, y, z], [0.12, 0.35, 7], "aluminium", { density: 1.5 })], "aluminium", { at: [-14.75, y, z] }), caps);
    M.mark(`cap.${i + 1}`, [-24.95, y, z]);
  }

  add([block([-35.1, -30.4], [-32.5, -22.9], [-5, 1.6], "ferrite"), block([-35.1, -30.4], [-30.9, -24.5], [-7.05, -5], "ferrite"), block([-35.1, -30.4], [-30.9, -24.5], [1.6, 3.35], "ferrite"), ...[[-30.9, -5, 180, 270], [-24.5, -5, 270, 360], [-24.5, 1.6, 0, 90], [-30.9, 1.6, 90, 180]].map(([y, z, from, to]) => p.cone([-32.75, y, z], "x", [1.6, 1.6], 4.7, "ferrite", { arc: [from - 90, to - 90] }))], coil);
  add([p.cyl([-32.7, -27.7, -1.7], "x", 4.55, 4, "ferrite", { density: -1 }), p.tube([-32.75, -27.7, -1.7], "x", 4.1, 2, 0.75, "ferrite"), p.cyl([-32.75, -27.7, -1.7], "x", 2, 3.9, "ferrite"), p.tube([-34.2, -27.7, -1.7], "x", 4.35, 2, 0.8, "ferrite"), p.tube([-31.2, -27.7, -1.7], "x", 4.35, 2, 0.8, "ferrite")], coil);
  add(p.lineup(4, [0.62, 0, 0], [2.4, 3.05, 3.7].map((r) => p.tube([-33.65, -27.7, -1.7], "x", r + 0.27, r - 0.27, 0.52, "copper")), "copper"), coil);
  for (const z of [2.95, -6.7]) add(block([REAR[1], -34.6], [-29.2, -26], [z - 0.75, z + 0.75], "copper"), coil);

  const RES = [{ x: -13.1, y: -24, z: -13.3, back: [-26.3, -17.8], pad: [-26.4, -12.7] }, { x: -12.5, y: -20.4, z: -17, back: [-22.8, -20.8], pad: [-21.3, -16.3] }, { x: -12.8, y: -16.4, z: -20.1, back: [-18.5, -25.8], pad: [-17.1, -21.2] }];
  for (const { x, y, z, back, pad } of RES) {
    const across = [0, back[0] - y, back[1] - z], round = long(across) / 2, mid = halfway([-11, y, z], [-11, ...back]);
    add([p.cyl([x - 7, y, z], "x", 2.05, 13.6, "ceramic", { density: 0.55 }), p.tube([x - 7, y, z], "x", 2.3, 2.05, 13.6, "plastic")], drops);
    for (const [at, end] of [[-1.9, 0], [-12.1, -14]]) add([p.tube([x + at, y, z], "x", 2.4, 2.16, 3.8, "steel"), p.cyl([x + end, y, z], "x", 2.4, 0.22, "steel")], drops);
    add(p.wire([[x, y, z], [-11, y, z], ...[36, 72, 108, 144].map((a) => plus([mid[0] + round * Math.sin(a * D), mid[1], mid[2]], across, -Math.cos(a * D) / 2)), [-11, ...back], [-28.8, ...back]], 0.4, "copper"), drops);
    add(p.wire([[x - 14, y, z], [-28.8, ...pad]], 0.4, "copper"), drops);
  }

  for (const [i, { x, y, z }] of RES.entries()) M.mark(`resistor.${i + 1}`, [x, y, z]);

  const H0 = [10.4, -31.6], H1 = [22.55, -24.25], hDir = unit([0, H1[0] - H0[0], H1[1] - H0[1]]), hMid = [(H0[0] + H1[0]) / 2, (H0[1] + H1[1]) / 2];
  add(p.box([-32.8, ...hMid], [4, 16.2, 2.4], "nylon", { u: [1, 0, 0], v: hDir }), bridge);
  for (let i = 0; i < 8; i++) { const y = H0[0] + ((H1[0] - H0[0]) * i) / 7, z = H0[1] + ((H1[1] - H0[1]) * i) / 7; add([p.box([-33.2, y, z], [12.4, 0.62, 0.62], "brass", { u: [1, 0, 0], v: hDir }), p.cone([-38.1, y, z], "x", [0.5, 0.85], 2, "solder", { density: 0.45 }), p.cone([-27.7, y, z], "x", [0.85, 0.5], 1.4, "solder", { density: 0.45 })], bridge); }
  M.mark("header.first", [-33, ...H0]); M.mark("header.last", [-33, ...H1]);

  add(aboutX([[-28.4, 20.05], [-28.4, 21.2], [-10.5, 21.2], [-10.5, 20.05]], "plastic"), carrier);
  add(aboutX([[-34, 34.35], [-34, 35.45], [-10.4, 35.45], [-10.4, 34.35]], "plastic", [24, 147]), carrier); add(aboutX([[-22, 34.35], [-22, 35.45], [-10.4, 35.45], [-10.4, 34.35]], "plastic", [147, 178]), carrier);
  add(aboutX([[-11.7, 21.2], [-11.7, 34.35], [-10.4, 34.35], [-10.4, 21.2]], "plastic", [24, 178]), carrier);
  add(aboutX([[-27, 34.35], [-27, 35.45], [-11, 35.45], [-11, 34.35]], "plastic", [180, 238]), carrier);
  add(aboutX([[-22.6, 34.35], [-22.6, 35.45], [-11, 35.45], [-11, 34.35]], "plastic", [306, 356]), carrier); add(aboutX([[-27, 34.35], [-27, 35.45], [-11, 35.45], [-11, 34.35]], "plastic", [356, 384]), carrier);
  add(block([-25.9, -11], [-34.4, -20.9], [-3.2, -1.9], "plastic"), carrier);
  for (const a of [52, 128, 322]) { const h = 5; add([aboutX([[-41.1, 34.6], [-41.1, 35.45], [-26.9, 35.45], [-26.9, 34.6]], "plastic", [a - h, a + h]), aboutX([[-41.1, 33.4], [-41.1, 35.45], [-40, 35.45], [-40, 33.4]], "plastic", [a - h, a + h])].flat(), carrier); }

  const tilt = unit([1, 0.043, -0.042]), ring0 = [-8.1, 0.1, 0.35];
  add(p.cone(ring0, tilt, [21.8, 21.8], 1.4, "steel", { inner: 19.2, arc: [330 - 90, 674 - 90] }), snap);
  add([p.cyl([-7.5, 13.6, -15.4], tilt, 1.5, 1.5, "steel"), p.cyl([-9.4, 17.7, -10.3], tilt, 1.9, 1.5, "steel")], snap);

  add(aboutX([[-0.9, 19.6], [-0.9, 20.6], [36.2, 20.6], [36.2, 19.6]], "mica"), mica);
  add(aboutX([[10.9, 26.5], [10.9, 27.3], [26.5, 27.3], [26.5, 26.5]], "mica"), mica);
  add(aboutX([[-3.7, 33.15], [-3.7, 33.95], [34.2, 33.95], [34.2, 33.15]], "mica", [212, 564.6]), mica);
  const fin = (x0, x1, r0, r1) => p.box([(x0 + x1) / 2, 0, (r0 + r1) / 2], [x1 - x0, 0.8, r1 - r0], "mica");
  add(p.array("x", 10, [fin(4.4, 33, 20.6, 26.5), fin(26.5, 33, 26.5, 27.3), fin(5.8, 33, 27.3, 33.15)], "mica", { phase: 2 }), mica);
  add(p.array("x", 10, [fin(33, 36.1, 20.6, 31)], "mica", { phase: 2, skip: [8] }), mica);
  add(p.array("x", 10, [fin(5, 34, 20.6, 26.4)], "mica", { phase: 20 }), mica);

  const waves = (count, turns, pitch, x0, r0, r1, shift) => {
    const out = [], n = 8, mid = (r0 + r1) / 2, half = (r1 - r0) / 2;
    for (let k = 0; k < count; k++) {
      const pts = [];
      for (let i = 0; i <= n; i++) { const turn = (k + i / n) / count, w = Math.sin((i / n) * 2 * Math.PI); pts.push(onHead(x0 + pitch * turn, mid + half * Math.sign(w) * Math.abs(w) ** 0.75, shift + 360 * turn)); }
      out.push(p.lineup(turns, [pitch, 0, 0], [p.wire(pts, 0.3, "nichrome")], "nichrome"));
    }
    return out;
  };
  const OUTER = -58, INNER = -92;
  add(waves(40, 11, 1.75, 12.2, 27.9, 32.6, OUTER), wires);
  add(waves(30, 11, 1.8, 11.2, 21.2, 25.9, INNER), wires);
  const sweep = (x, r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => onHead(x, r, from + ((to - from) * i) / n));
  add([p.wire([onHead(12.2, 30.2, OUTER), [11.6, 15.6, -26]], 0.3, "nichrome"), p.wire([onHead(11.2, 23.6, INNER), onHead(12.6, 27, INNER), [13.7, -0.9, -30.4]], 0.3, "nichrome")], wires);
  add([p.wire([onHead(31.45, 30.2, OUTER), ...sweep(32, 30.4, OUTER + 6, 37.4, 12), onHead(29, 30.6, 38), onHead(10, 30.8, 38), onHead(4.6, 31.4, 37.4)], 0.3, "nichrome"), p.wire([onHead(31, 23.6, INNER), ...sweep(31.8, 23.6, INNER + 6, 58, 16), onHead(29, 23.8, 58.7), onHead(16, 24.6, 58.7), [13.3, 13.1, 21.6]], 0.3, "nichrome")], wires);
  for (const [y, z] of [[-19.7, 28.35], [-29.6, 17.7]]) add(rod([21.8, y, z], [25, y, z], 0.55, "steel"), wires);

  const F0 = [35.4, 24.3, 12.2], F1 = [35.4, 27, 4.4], F2 = [35.4, 28.2, 1.1], fd = unit(less(F1, F0));
  add([sleeveOn(F0, F1, 2, 1.72, "steel"), rod(plus(F0, fd, 0.1), plus(F0, fd, 0.45), 1.8, "steel"), p.cone(halfway(F1, F2), fd, [1.9, 0.75], long(less(F2, F1)), "plastic", { density: 2.4 }), rod(plus(F0, fd, 1), plus(F0, fd, 4.2), 1.6, "copper", { density: 0.45 }), p.coil(plus(F0, fd, 5.6), fd, 1.2, 2.4, 4, 0.2, "steel")], fuse);
  add(p.wire([plus(F0, fd, 0.2), [35.4, 23.4, 14.8], [35.3, 22.6, 17.2]], 0.5, "copper"), fuse);
  add([rod([35.2, 19.6, 17.2], [35.2, 26.8, 22], 0.95, "steel"), bar([34.6, 24.6, 19.9], [34.6, 28.1, 22.6], 3.6, 0.6, [1, 0, 0], "steel"), rod([35.2, -20, -11.3], [35.2, -28.5, -15.7], 0.95, "steel"), bar([34.6, -25.4, -14], [34.6, -29.3, -16], 3.6, 0.6, [1, 0, 0], "steel")], fuse);
  const tang = (deg) => [0, -Math.sin(deg * D), Math.cos(deg * D)];
  add([bar([4.4, ...polar(34.75, 38)], [34.3, ...polar(34.75, 38)], 3, 0.5, tang(38), "steel"), bar([5.2, ...polar(32.95, 208.3)], [34.3, ...polar(32.95, 208.3)], 2.9, 0.4, tang(208.3), "steel")], fuse);
  add(p.wire([F2, [35.4, 29.2, 0.2], [35.4, 29.4, -5], [35.4, 28.8, -7], [35.4, 22, -12.3], [35.4, 16.2, -15.2], [35.4, 14, -17.2], [35.4, 5, -22.8], [35.4, -3.4, -28.4], [35.4, -5.4, -29], [35.4, -6.4, -28.2], [35.4, -11, -25], [35.4, -17.5, -19.5], [35.3, -22.3, -14.6]], 0.5, "copper"), fuse);
  for (const [a, b] of [[[35.4, 21.6, -12.5], [35.4, 16.8, -15.1]], [[35.4, 14.4, -16.9], [35.4, 9.8, -19.8]], [[35.4, -5.6, -28.8], [35.4, -8.8, -26.6]], [[35.4, -19.9, -17.4], [35.35, -22.6, -14.4]]]) add(sleeveOn(a, b, 0.95, 0.5, "steel"), fuse);
  M.mark("fuse", halfway(F0, F1));

  const NTC = [36.9, -17.4, 17], REAR_BEAD = [-0.8, -32.4, 6.5];
  add([p.cyl(NTC, "x", 0.75, 1.6, "steel"), ...[0.35, -0.35].map((s) => p.wire([plus(NTC, [-0.6, s * 0.7, s * 0.7]), [36.6, -21.4 + s, 19.6 + s], [35.6, -24.6 + s, 20.6 + s], [33, -26.7 + s, 21 + s]], 0.13, "nichrome")), p.box([33, -26.6, 21.1], [2.6, 0.9, 2.4], "mica", { u: [1, 0, 0], v: [0, 0.78, 0.62] })], bead);
  add([p.sphere(REAR_BEAD, 1.15, "glass", { density: 1.6 }), p.cyl([0.9, -32.4, 6.5], "x", 0.75, 2.2, "ceramic")], bead);
  M.mark("bead.front", NTC); M.mark("bead.rear", REAR_BEAD);

  const lug = (at, dir, { r = 2.6, hole = 0.9, thick = 0.8 } = {}) => [p.tube(at, dir, r, hole, thick, "brass"), p.tube(at, dir, 1.35, 0.55, 2.2, "brass")];
  const crimp = (a, b, c, d, r = 0.95, wide = 1.5) => [sleeveOn(a, b, r, 0.6, "brass"), sleeveOn(c, d, wide, 0.95, "brass"), rod(b, c, 0.6, "copper")];
  const T1 = [2.8, 19.1, -23.8], T2 = [4.1, 1.7, -29.3], T3 = [-1, -16.5, -14.6], T4 = [-0.85, -20.1, 12.1], T5 = [-0.3, 16.4, 19];
  const N3 = unit([0, -0.885, -0.46]), N4 = unit([0, ...T4.slice(1)]), N5 = unit([0, 0.56, 0.83]);
  add([...lug(T1, "y"), bar([0.6, 19.1, -23.9], [-1.8, 19, -24.1], 1.8, 0.6, [0, 1, 0], "brass"), ...crimp([-1.6, 19, -24.1], [-4.4, 18.9, -24.2], [-5.5, 18.9, -24.4], [-6.95, 18.8, -24.6], 0.9, 1.15)], lugs);
  add([...lug(T2, "y"), bar([1.8, 1.4, -29.3], [-1.1, 1, -29.3], 1.4, 0.6, [0, 1, 0], "brass"), ...crimp([-1.1, 0.8, -29.3], [-3.6, 0.6, -29.3], [-4.4, 0.6, -29.4], [-6, 0.5, -29.4], 0.95, 1.6)], lugs);
  add([...lug(T3, N3, { r: 2.9 }), bar([-2.4, -15.3, -16.6], [-3.8, -14, -17.9], 2.2, 0.6, [0.6, 0.35, -0.6], "brass"), ...crimp([-3.9, -13.9, -17.6], [-4.3, -13.4, -20.8], [-4.4, -13.3, -21.2], [-4.9, -13, -23.6], 0.9, 1.2)], lugs);
  add([p.strip([[1.3, -27.2, -12.8], [1.3, -24.6, -11], [1.3, -20.6, -9.9], [1.3, -18.7, -11.4], [1.1, -17.9, -13.2]], "x", 3.8, 0.5, "brass"), p.tube(plus(T3, N3, 1.05), N3, 2.6, 0.95, 0.6, "brass"), sleeveOn([4, -28.2, -14.4], [-1.2, -28.2, -14.4], 1.7, 0.85, "brass"), bar([3.4, -28.6, -15], [5.6, -29, -15.6], 2.8, 0.5, [0, 0.45, -0.89], "steel")], lugs);
  add([...lug(T4, N4, { r: 2.8 }), bar([-0.85, -21.4, 10], [-0.9, -23, 8.7], 1.8, 0.6, [1, 0, 0], "brass"), ...crimp([-0.9, -22.9, 8.9], [-0.95, -24, 6.7], [-0.95, -24.2, 6.4], [-1, -25.4, 4], 0.95, 1.5)], lugs);
  add([...lug(T5, N5, { r: 2.9, hole: 1.2 }), sleeveOn([4.3, 26.8, 19.9], [-0.6, 26.8, 19.9], 1.65, 0.8, "brass"), p.strip([[2.6, 25.6, 18.9], [2.6, 22.4, 17.8], [2.6, 19.4, 17.1], [2.2, 17.6, 18]], "x", 3, 0.5, "brass"), p.tube(plus(T5, N5, -0.72), N5, 2.6, 1.2, 0.6, "brass"), bar([4.2, 26.8, 20.6], [6.4, 27.4, 21.4], 3, 0.5, [0, 0.62, -0.78], "brass")], lugs);
  add([bar([12.2, 13, 22.6], [5.6, 13.6, 23.8], 2.6, 0.5, [0, 0.86, -0.5], "brass"), bar([5.8, 13.6, 23.9], [0.8, 14.6, 23.9], 2.6, 0.5, [0, 0.86, -0.5], "brass"), bar([0.9, 14.6, 23.9], [-0.6, 14.8, 21.4], 2.6, 0.5, [0, 1, 0.2], "brass"), p.box([12.3, 13.1, 21.6], [1.6, 2, 2.2], "brass", { density: 0.8 })], lugs);
  add([bar([5, 18.7, -23.4], [9.6, 17.6, -22.8], 0.7, 1.5, [0, 1, 0], "brass"), bar([9.4, 17.6, -22.8], [10.9, 16.3, -24.2], 0.7, 1.8, [0, 1, 0], "brass"), bar([10.7, 16.3, -24.2], [10.9, 15.6, -28.1], 2.2, 1.1, [0, 1, 0], "brass")], lugs);
  add([bar([6, 1.2, -27.9], [8.2, 0.8, -26.6], 0.7, 1.6, [0, 1, 0], "brass"), bar([6.8, 1, -26.3], [12.4, -1.6, -26], 2.4, 0.6, [0, 1, 0.1], "brass"), bar([12.1, -2.4, -26.2], [12.1, -2.8, -30.6], 2.2, 1.1, [0, 1, 0], "brass")], lugs);
  const seat = ([x, y, z], n, back) => { const at = plus([x, y, z], n, -back), deg = Math.atan2(at[2], at[1]) / D, across = [0, -n[2], n[1]]; add([p.box(at, [6.2, 6.2, 0.8], "mica", { u: [1, 0, 0], v: across }), bar([x, ...polar(20.5, deg)], at, 3, 1.4, [1, 0, 0], "mica")], mica); };
  seat(T1, [0, 1, 0], 1.35); seat(T3, N3, 0.85); seat(T4, N4, 0.85); seat(T5, N5, 1.45);
  add(block([T2[0] - 2.6, T2[0] + 2.4], [0.4, 1.25], [-32, -20.5], "mica"), mica);
  add(aboutX([[-0.9, 20.6], [-0.9, 21.5], [4.6, 21.5], [4.6, 20.6]], "mica"), mica);

  const blade = (pts, wide, thick, x) => p.strip(pts.map(([y, z]) => [x, y, z]), "x", wide, thick, "steel");
  add([blade([[9.3, 30.2], [4, 29.9], [-3, 27.9], [-10, 25.3], [-17, 22.6], [-21.5, 20.6]], 5.4, 0.3, 6.4), blade([[4, 28.4], [-3, 26.6], [-10, 24.1], [-17, 21.4]], 4.8, 0.25, 6.4), blade([[9.2, 30.1], [15.3, 24.6]], 2.4, 0.5, 6.4), blade([[-14.6, 22.6], [-20.4, 20.2]], 5.8, 0.9, 6.4), blade([[-20.2, 20.4], [-19.6, 17], [-21.4, 13.6]], 3, 0.6, 3.4), bar([4.4, -20.2, 20.3], [1, -20.2, 20.3], 3, 0.6, [0, 0.93, 0.36], "steel"), block([0.25, 1.15], [-22.4, -19], [19.7, 24.4], "brass", { density: 0.9 }), bar([0.7, -20.6, 20], [0.2, -21.4, 13.4], 1.6, 0.8, [0, 1, 0], "brass")], cutout);
  add([p.box([6.4, -17.15, 20.98], [4.6, 3.6, 0.9], "ceramic", { u: [1, 0, 0], v: [0, 0.93, 0.36] }), p.cyl([6.4, -17.1, 21.95], [0, -0.36, 0.93], 0.9, 2.5, "steel"), p.cyl([6.4, -10.9, 24.5], [0, -0.36, 0.93], 0.95, 2.2, "brass"), p.cyl([6.4, -3, 28.2], [0, -0.3, 0.95], 1.25, 4.6, "ceramic"), block([-0.5, 0.45], [1.7, 4.2], [30.2, 34.1], "brass", { density: 0.9 }), p.wire([[0, 3.2, 30.4], [0, 4.4, 27], [0.4, 6, 24], [0.6, 8.6, 23], [1.4, 12.2, 23.4]], 0.5, "copper"), p.box([8.2, ...polar(22, 118)], [3, 3, 2.4], "mica", { u: [1, 0, 0], v: tang(118) })], cutout);
  add([p.box([7.2, ...polar(22.2, 128.4)], [3.4, 0.9, 3.2], "mica", { u: [1, 0, 0], v: tang(128.4) }), p.box([6.4, ...polar(23.2, 96)], [3.4, 3.4, 4.2], "mica", { u: [1, 0, 0], v: tang(96) })], mica);

  return { M, add, parts: { buttons, sleeve, rings, cage, mesh, baseScrews, tub, plate, slide, cold, seal, switchScrews, front, frameScrews, frame, stator, rotor, bearings, impeller, drive, mount, rear, tie, felt, mains, harness, relief, grip, cord, plug, blades, trip, leak }, tools: { polar, onHead, onHandle, plus, less, unit, long, halfway, clip, aboutX, aboutZ, rod, sleeveOn, bar, block, lead, tang, D, BLADES, PADS } };
}
