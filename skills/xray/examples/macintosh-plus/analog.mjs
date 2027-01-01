import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beamArcOf } from "../../kit/beam.mjs";
import * as p from "../../kit/parts.mjs";
import { axialCan, axialChip, dip, dipSolder, dogbone, EPOXY, epoxyDiode, frame, glassDiode, header, joint, leaded, radialCan, resistor, ring, rounded, to220, uprightPlate, wall } from "./logic.mjs";

const DATA = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "analog.json"), "utf8"));
const T = DATA.size.thick, H = DATA.holes;
const X = (x) => x - 8.41, Y = (y) => y + 192.47, XY = (x, y) => [X(x), Y(y)];

export const PARTS = [
  { id: "analog-board", assembly: "analog", label: "Power and video board: Apple 630-0102 for 120 volts, 2 mm thick, copper on one side", material: "pcb" },
  { id: "analog-copper", assembly: "analog", label: "Tracks: copper on the back of the power board", material: "copper" },
  { id: "analog-flyback", assembly: "analog", label: "Flyback transformer: ferrite frame, two windings in resin, rectifier block with the 13,000 volt lead, 157-0042", material: "ferrite" },
  { id: "analog-transformer", assembly: "analog", label: "Power transformer: ferrite core, windings and copper band, 157-0025", material: "ferrite" },
  { id: "analog-driver", assembly: "analog", label: "Driver transformer: small core in a steel strap, 157-0039", material: "ferrite" },
  { id: "analog-filter", assembly: "analog", label: "Mains filters: a two part choke, and a ring wound with both mains wires, half in resin", material: "ferrite" },
  { id: "analog-coils", assembly: "analog", label: "Coils: width, straightness and three ring chokes, with three small ones", material: "copper" },
  { id: "analog-heatsinks", assembly: "analog", label: "Heat sinks: five folded plates, 50 mm high", material: "steel" },
  { id: "analog-power", assembly: "analog", label: "Power transistors and rectifiers: screwed or soldered to the heat sinks", material: "copper" },
  { id: "analog-transistors", assembly: "analog", label: "Small transistors: eight that sweep the picture and steer the supply", material: "copper" },
  { id: "analog-chips", assembly: "analog", label: "Chips: LM324 amplifier, 74LS38 gates and the light coupler that watches the 12 volts", material: "copper" },
  { id: "analog-electrolytics", assembly: "analog", label: "Electrolytic capacitors: 19 cans of wound foil, the two big ones for 200 volts", material: "aluminium" },
  { id: "analog-capacitors", assembly: "analog", label: "Film and ceramic capacitors: 24", material: "aluminium" },
  { id: "analog-resistors", assembly: "analog", label: "Resistors: 54 and a thermistor, from a quarter watt to five watts, with 12 wire links", material: "ceramic" },
  { id: "analog-diodes", assembly: "analog", label: "Diodes: 26 small ones and two neon lamps that catch sparks", material: "copper" },
  { id: "analog-pots", assembly: "analog", label: "Service controls: cut-off, focus, height and voltage", material: "plastic" },
  { id: "analog-brightness", assembly: "analog", label: "Brightness: potentiometer with its ribbed wheel under the screen", material: "plastic" },
  { id: "analog-speaker", assembly: "analog", label: "Speaker: 57 mm, 63 ohms, it faces the holes in the board", material: "steel" },
  { id: "analog-battery", assembly: "analog", label: "Battery: 4.5 volts in its holder, keeps the clock going", material: "steel" },
  { id: "analog-switch", assembly: "analog", label: "Power switch: rocker with one pair of contacts", material: "plastic" },
  { id: "analog-inlet", assembly: "analog", label: "Mains socket: three blades for the cord", material: "brass" },
  { id: "analog-fuse", assembly: "analog", label: "Fuse: 2.5 A in two clips", material: "glass" },
  { id: "analog-headers", assembly: "analog", label: "Sockets for the cables: deflection coil, picture tube and logic board", material: "brass" },
  { id: "analog-sheet", assembly: "analog", label: "Insulating sheet: white vinyl behind the board, with three foam pads", material: "polyester" },
  { id: "analog-ground", assembly: "analog", label: "Ground plates: where the board screws to the chassis", material: "steel" },
  { id: "analog-wires", assembly: "analog", label: "Wires on the board: twisted pair to the speaker", material: "copper" },
  { id: "analog-solder", assembly: "analog", label: "Solder: about 440 joints on the back", material: "solder" },
];

export const boardFrame = (place) => { const { back, across, up } = place.axes.analog; return frame(place.analog, back, up, across, uprightPlate).sub([0, 0, T], [1, 0, 0], [0, 1, 0]); };
const REAR = { at: [X(255.11), Y(-192.4)], up: [-0.10629, 0.99434] };
const rear = (f) => f.sub([REAR.at[0], REAR.at[1], 0], [REAR.up[1], -REAR.up[0], 0], [REAR.up[0], REAR.up[1], 0]);

const loopWire = (f, a0, b0, a1, b1, r, plane) => { const k = 0.3 * r, q = [[a0 + r, b0], [a1 - r, b0], [a1 - k, b0 + k], [a1, b0 + r], [a1, b1 - r], [a1 - k, b1 - k], [a1 - r, b1], [a0 + r, b1], [a0 + k, b1 - k], [a0, b1 - r], [a0, b0 + r], [a0 + k, b0 + k], [a0 + r, b0]]; return q.map(plane); };

const LIVE = [0, 1, 3, 6, 8, 10, 13, 14];

function flyback(f, add) {
  const part = "analog-flyback", at = [161.8, 51.65], c = XY(...at), g = f.sub([c[0], c[1], 0], [1, 0, 0], [0, 1, 0]), z = [0, 0, 1], turn0 = (beamArcOf(f.dir(z), f.dir([1, 0, 0])) * 180) / Math.PI, low = 14.4, high = 36.75, mid = (low + high) / 2, tall = high - low;
  add([g.tube([0, 0, mid], z, 20.0, 18.9, tall, "plastic", { density: 1.3 }), g.tube([0, 0, low + 0.5], z, 18.9, 7.6, 1.0, "plastic", { density: 1.3 }), g.tube([0, 0, mid + 0.5], z, 18.9, 7.6, tall - 1.0, EPOXY, { density: 0.9 }), g.tube([0, 0, mid + 1.0], z, 7.6, 6.7, tall + 2.0, "plastic")], part);
  add([g.tube([0, 0, mid], z, 9.4, 8.5, 18.0, "copper", { density: 0.62 }), g.tube([0, 0, mid], z, 10.8, 9.8, 18.0, "copper", { density: 0.5 })], part);
  add(g.row(8, [0, 0, 2.3], [g.tube([0, 0, 17.6], z, 17.4, 12.4, 1.6, "copper", { density: 0.34 }), g.tube([0, 0, 18.75], z, 17.9, 11.9, 0.6, "plastic")], "copper"), part);
  add([7.9, 48.3].flatMap((h) => [g.box([-16.65, 0, h], [33.3, 11.0, 9.4], "ferrite"), g.cone([0, 0, h], z, [5.5, 5.5], 9.4, "ferrite", { arc: [turn0 - 90, turn0 + 90] })]), part);
  add([g.box([-15.0, 0, 52.4], [30.0, 2.8, 1.24], "ferrite", { density: -1 }), g.box([-28.5, 0, 28.1], [9.6, 11.0, 31.0], "ferrite"), g.cyl([0, 0, 28.1], z, 5.5, 31.0, "ferrite"), g.tube([0, 0, 41.0], z, 7.4, 5.6, 5.0, "rubber", { density: 1.1 })], part);
  add(g.wire([[-27.5, 0.45, -T - 1.8], [-27.5, 0.45, 1.6], [-28.6, 0.2, 2.0], [-34.4, 0, 2.0], [-35.3, 0, 3.2], [-35.3, 0, 52.2], [-34.2, 0, 53.3], [-31.0, 0, 53.4], [3.6, 0, 53.4]], 1.0, "steel"), part);
  for (const q of H.T1slot.slice(1)) add(f.wire([[q[0], q[1], 2.2], [q[0], q[1], -T - 1.8]], 0.65, "steel"), part);
  add(LIVE.flatMap((k) => { const q = H.T1[k], v = [q[0] - c[0], q[1] - c[1]], n = Math.hypot(...v); return [f.cyl([q[0], q[1], 9.4], z, 2.1, 10.0, "nylon"), f.wire([[q[0], q[1], -T - 1.6], [q[0], q[1], 14.6], [c[0] + (v[0] / n) * 11.2, c[1] + (v[1] / n) * 11.2, 16.0]], 0.5, "copper")]; }), part);
  const block = (x0, y0, h0, x1, y1, h1) => f.span([X(x0), Y(y0), h0], [X(x1), Y(y1), h1], EPOXY, { density: 0.95 }), o = XY(161.5, 32.2);
  add([block(139.8, 26.9, 22.0, 174.0, 31.6, 48.0), block(139.8, 31.6, 22.0, 146.8, 37.7, 48.0), block(146.8, 31.6, 36.8, 174.0, 37.7, 48.0)], part);
  add([f.cyl([X(152.0), Y(29.2), 36.0], [1, 0, 0], 1.5, 12.0, "glass"), f.cyl([X(152.0), Y(29.2), 36.0], [1, 0, 0], 0.8, 8.0, "silicon"), f.wire([[X(158.0), Y(29.2), 36.0], [X(161.0), Y(29.8), 37.0], [o[0], o[1], 41.0], [o[0], o[1], 52.0], [o[0] - 1.2, o[1], 52.9], [X(154.4), o[1], 52.9]], 0.35, "copper"), f.wire([[X(146.0), Y(29.2), 36.0], [X(143.4), Y(30.4), 34.0], [X(146.0), Y(38.6), 32.0], [X(148.6), Y(42.0), 31.0]], 0.3, "copper")], part);
  add([f.tube([o[0], o[1], 49.0], z, 6.2, 0.6, 2.0, "silicone", { density: 1.1 }), f.tube([o[0], o[1], 51.2], z, 5.2, 0.6, 2.4, "silicone", { density: 1.1 }), f.cone([o[0], o[1], 54.0], z, [4.6, 2.6], 3.2, "silicone", { density: 1.1 }), f.tube([X(156.2), o[1], 52.9], [1, 0, 0], 2.9, 0.4, 3.4, "silicone", { density: 1.1 })], part);
}

function windingLayers(g, layers, at, step, plane) {
  return layers.map(({ a, h, n, r, w, d = 1, len, mat = "copper" }) => g.row(n, step.map((c) => (c * len) / Math.max(1, n - 1)), [g.wire(loopWire(g, -a, h[0], a, h[1], w, plane(-len / 2)), r, mat, { density: d })], mat));
}

function powerTransformer(f, add) {
  const part = "analog-transformer", c = XY(113.65, -137.2), g = f.sub([c[0], c[1], 0], [1, 0, 0], [0, 1, 0]), h0 = 14.5, h1 = 27.1, mid = (h0 + h1) / 2, hh = h1 - h0;
  add([...[-1, 1].map((s) => g.box([0, s * 18.6, mid], [42.6, 6.6, hh], "ferrite")), ...[-1, 1].map((s) => g.box([s * 18.4, 0, mid], [5.8, 30.6, hh], "ferrite")), g.box([0, 0, mid], [12.0, 30.6, hh], "ferrite")], part);
  add([g.box([0, 0, mid], [13.8, 28.4, hh + 1.8], "nylon", { density: 1 }), g.box([0, 0, mid], [12.2, 28.5, hh + 0.2], "nylon", { density: -1 }), ...[-1, 1].flatMap((s) => [g.span([-14.9, s * 13.9, 5.8], [14.9, s * 15.1, h0 - 0.2], "nylon"), g.span([-14.9, s * 13.9, h1 + 0.2], [14.9, s * 15.1, 35.6], "nylon"), g.span([-13.5, s * 15.3, 1.0], [13.5, s * 20.3, 6.0], "nylon")])], part);
  const pl = (b) => ([a, h]) => [a, b, h];
  add(windingLayers(g, [{ a: 7.6, h: [h0 - 1.6, h1 + 1.6], n: 24, r: 0.42, w: 2.4, len: 25.5 }, { a: 8.8, h: [h0 - 2.9, h1 + 2.9], n: 14, r: 0.62, w: 3.2, len: 25.0 }, { a: 10.4, h: [h0 - 4.4, h1 + 4.4], n: 10, r: 0.72, w: 4.2, len: 24.0 }, { a: 12.0, h: [h0 - 6.0, h1 + 6.0], n: 10, r: 0.62, w: 5.2, len: 24.0 }, { a: 13.4, h: [h0 - 7.3, h1 + 7.3], n: 24, r: 0.42, w: 6.2, len: 25.5 }], null, [0, 1, 0], pl), part);
  add([g.box([0, 0, 35.6], [20.0, 26.0, 0.12], "copper"), g.box([0, 0, 6.2], [20.0, 26.0, 0.12], "copper"), ...[-1, 1].map((s) => g.box([s * 21.45, 0, mid], [0.12, 26.0, 12.6], "copper")), ...[-1, 1].flatMap((s) => [[h1, 35.6], [h0, 6.2]].map(([u, v]) => { const L = Math.hypot(11.45, v - u); return g.box([s * 15.7, 0, (u + v) / 2], [L, 26.0, 0.12], "copper", { u: [(s * 11.45) / L, 0, (u - v) / L], v: [0, 1, 0] }); }))], part);
  const pins = [...H.T3a, ...H.T3b];
  add(f.group(pins.map((q) => f.cyl([q[0], q[1], 2.4], [0, 0, 1], 0.5, 13.4, "copper")), "copper"), part);
  add(f.group(pins.map((q, i) => { const s = i < 5 ? 1 : -1, d = q[0] - c[0]; return f.wire([[q[0], q[1], 7.2], [q[0], q[1] - s * 1.2, 8.2], [c[0] + d * 0.95, c[1] + s * 12.9, 7.6]], 0.45, "copper"); }), "copper"), part);
}

function driverTransformer(f, add) {
  const part = "analog-driver", c = XY(103.7, 4.6), g = f.sub([c[0], c[1], 0], [1, 0, 0], [0, 1, 0]), z = [0, 0, 1], [p0, p1] = H.T2post;
  add([g.box([0, 0, 20.0], [23.4, 7.2, 3.4], "ferrite"), g.box([0, 0, 4.0], [23.4, 7.2, 3.4], "ferrite"), ...[-1, 1].map((s) => g.box([s * 10.2, 0, 12.0], [3.0, 7.2, 12.6], "ferrite")), g.box([0, 0, 12.0], [6.0, 7.2, 12.6], "ferrite")], part);
  add([f.span([p0[0], c[1] - 3.9, 21.8], [p1[0], c[1] + 3.9, 22.5], "steel"), ...[p0, p1].flatMap((q) => [f.span([q[0] - 0.35, c[1] - 3.9, 2.0], [q[0] + 0.35, c[1] + 3.9, 22.5], "steel"), f.span([q[0] - 0.35, q[1] - 1.0, -T - 1.6], [q[0] + 0.35, q[1] + 1.0, 2.0], "steel")])], part);
  add([6.1, 17.9].flatMap((h) => [g.box([0, -6.5, h], [18.0, 5.6, 0.8], "nylon"), g.box([0, 6.5, h], [18.0, 5.6, 0.8], "nylon")]), part);
  add([g.tube([0, 0, 12.0], z, 5.95, 5.0, 10.6, "copper", { density: 0.6 }), g.tube([0, 0, 12.0], z, 7.2, 6.2, 10.6, "copper", { density: 0.55 }), g.tube([0, 0, 12.0], z, 8.4, 7.45, 10.6, "copper", { density: 0.5 })], part);
  add(g.box([0, 0, 1.55], [17.0, 20.5, 1.5], "nylon"), part);
  add(H.T2.flatMap((q) => [f.cyl([q[0], q[1], 1.6], [0, 0, 1], 0.45, 10.4, "copper"), f.wire([[q[0], q[1], 6.6], [q[0] * 0.55 + c[0] * 0.45, q[1] * 0.55 + c[1] * 0.45, 7.4]], 0.2, "copper")]), part);
}

function mainsFilters(f, add) {
  const part = "analog-filter", c = XY(203.5, -98.0), g = f.sub([c[0], c[1], 0], [1, 0, 0], [0, 1, 0]), low = 6.2, high = 23.8, leg = 3.3;
  add([g.box([0, 0, high - leg / 2], [6.45, 23.9, leg], "ferrite"), g.box([0, 0, low + leg / 2], [6.45, 23.9, leg], "ferrite"), ...[-1, 1].map((s) => g.box([0, s * (11.95 - leg / 2), (low + high) / 2], [6.45, leg, high - low - 2 * leg], "ferrite")), g.box([0, 0, (low + high) / 2], [6.45, 6.2, high - low - 2 * leg], "ferrite")], part);
  const plates = [[9.9, 10.6], [14.6, 15.2], [19.4, 20.1]];
  for (const [h0, h1] of plates) add([-1, 1].flatMap((s) => [g.span([s * 4.2, -8.0, h0], [s * 9.1, 8.0, h1], "nylon", { density: 1.1 }), g.span([-4.2, s * 4.1, h0], [4.2, s * 8.0, h1], "nylon", { density: 1.1 })]), part);
  add([-1, 1].flatMap((s) => [g.span([s * 3.5, -4.0, 10.6], [s * 4.1, 4.0, 19.4], "nylon", { density: 1 }), g.span([s * 4.2, -8.0, 7.2], [s * 9.1, 8.0, 9.9], "nylon", { density: 0.8 })]), part);
  const coil = (h) => ([a, b]) => [a, b, h];
  for (const h of [10.95, 15.55]) add(windingLayers(g, [{ a: 4.55, h: [-4.45, 4.45], n: 9, r: 0.21, w: 1.0, len: 3.3 }, { a: 5.35, h: [-5.2, 5.2], n: 9, r: 0.21, w: 1.6, len: 3.3 }, { a: 6.15, h: [-5.95, 5.95], n: 9, r: 0.21, w: 2.2, len: 3.3 }, { a: 6.95, h: [-6.7, 6.7], n: 9, r: 0.21, w: 2.8, len: 3.3 }], null, [0, 0, 1], () => coil(h)), part);
  add(H.LF1.flatMap((q, i) => { const s = q[0] < c[0] ? -1 : 1, t = i < 2 ? 1 : -1; return [f.cyl([q[0], q[1], 2.4], [0, 0, 1], 0.5, 12.4, "copper"), f.wire([[q[0], q[1], 7.8], [c[0] + s * 8.4, c[1] + t * 7.6, i % 2 ? 11.4 : 16.0], [c[0] + s * 6.8, c[1] + t * 6.2, i % 2 ? 12.4 : 17.2]], 0.24, "copper"), f.tube([q[0], q[1], 7.2], [0, 0, 1], 1.0, 0.5, 1.6, "solder", { density: 0.7 })]; }), part);
  const [a0, b0, a1, b1] = [X(188.9), Y(-151.2), X(226.5), Y(-133.1)], rim = 20.0;
  add([f.span([a0, b0, 0.2], [a1, b1, 1.4], "plastic", { density: 1.2 }), f.span([a0, b0, 1.4], [a0 + 1.3, b1, rim], "plastic", { density: 1.2 }), f.span([a1 - 1.3, b0, 1.4], [a1, b1, rim], "plastic", { density: 1.2 }), f.span([a0 + 1.3, b0, 1.4], [a1 - 1.3, b0 + 1.3, rim], "plastic", { density: 1.2 }), f.span([a0 + 1.3, b1 - 1.3, 1.4], [a1 - 1.3, b1, rim], "plastic", { density: 1.2 }), f.span([a0 + 1.3, b0 + 1.3, 1.4], [a1 - 1.3, b1 - 1.3, 19.4], EPOXY, { density: 0.8 })], part);
  const turn = (6 * Math.PI) / 180, r = f.sub([X(207.6), Y(-142.0), 18.5], [Math.cos(turn), -Math.sin(turn), 0], [Math.sin(turn), Math.cos(turn), 0]), Ro = 14.75, Ri = 8.3, W = 8.3, polar = (rad, deg, y) => [rad * Math.sin((deg * Math.PI) / 180), y, rad * Math.cos((deg * Math.PI) / 180)];
  add([r.tube([0, 0, 0], [0, 1, 0], Ro, Ri, W - 1.6, "ferrite"), ...[-1, 1].map((s) => r.tube([0, s * (W / 2 - 0.4), 0], [0, 1, 0], Ro - 0.8, Ri + 0.8, 0.8, "ferrite"))], part);
  const crown = [-97, -61.5, -18.5, 20.5, 61, 94], out = Ro + 1.15, face = W / 2 + 1.1;
  const pin = (k) => H.LF2[k], put = (q) => r.at(...q), pad = (q, h) => f.at(q[0], q[1], h);
  for (const [k, lane] of [-0.52, 0.52].entries()) {
    const rin = 7.15, path = [];
    crown.forEach((mid, i) => {
      const o = mid + lane * 9.4, n = -97 + i * 38.2 + lane * 18.4;
      path.push(polar(out - 2.0, o, -face), polar(out - 0.55, o, -face + 0.55), polar(out, o, -face + 2.0), polar(out, o, face - 2.0), polar(out - 0.55, o, face - 0.55), polar(out - 2.0, o, face));
      if (i < crown.length - 1) path.push(polar(rin + 1.6, n, face), polar(rin, n, face - 1.4), polar(rin, n + 38.2, -face + 1.4), polar(rin + 1.6, n + 38.2, -face));
    });
    const pts = path.map(put);
    if (k === 0) { pts.unshift(pad(pin(2), 3.4), pad(pin(2), 6.0)); pts.push(pad(pin(1), 7.0), pad(pin(1), 3.4)); }
    if (k === 1) { pts.unshift(pad(pin(0), 3.4), f.at(pin(0)[0] - 1.2, Y(-140.0), 3.2), f.at(pin(0)[0] - 1.6, Y(-146.0), 4.4)); pts.push(f.at(pin(3)[0] + 3.0, Y(-138.4), 8.0), f.at(pin(3)[0] + 1.6, Y(-142.0), 3.6), pad(pin(3), 3.4)); }
    add(p.wire(pts, 0.5, "copper", { sheath: { r: 1.05, material: "pvc" }, limp: false }), part);
  }
  add(H.LF2.map((q) => f.wire([[q[0], q[1], -T - 1.8], [q[0], q[1], 3.6]], 0.5, "copper")), part);
}

function ringChoke(f, add, pads, up, long, [holeL, holeW, slip]) {
  const c = [(pads[0][0] + pads[1][0]) / 2, (pads[0][1] + pads[1][1]) / 2], n = Math.hypot(...long), e = [long[0] / n, long[1] / n, 0], g = f.sub([c[0], c[1], 0], e, [-e[1], e[0], 0]), part = "analog-coils", m = up - 7.7, R = 4.9, rs = 1.75, w = 2.6, pts = [], turns = 13;
  add([g.tube([0, 0, m], [0, 1, 0], R + rs, R - rs, 2 * w, "ferrite", { density: 1.1 })], part);
  const loop = (L, W, r, da = 0) => rounded(-L / 2, -W / 2, L / 2, W / 2, r, 4).map(([x, y]) => { const q = [c[0] + e[0] * (x + da) - e[1] * y, c[1] + e[1] * (x + da) + e[0] * y]; return q; }), lid = up - 1.3;
  add([f.sheet([loop(16.2, 10.2, 4.6), loop(15.1, 9.1, 4.1)], 0.3, lid - 1.4, "rubber", { density: 1.3 }), f.sheet([loop(15.0, 9.2, 4.2), loop(11.6, 7.6, 3.4, slip * 0.4)], lid - 1.4, lid - 0.6, "rubber", { density: 1.3 }), f.sheet([loop(12.6, 8.2, 3.7), loop(holeL, holeW, holeW * 0.48, slip)], lid - 0.6, lid, "rubber", { density: 1.3 })], part);
  for (let i = 0; i <= turns * 8; i++) { const t = i / 8, k = Math.floor((t - Math.floor(t)) * 8 + 1e-6), s = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]][k], ang = -Math.PI / 2 + 0.35 + (t / turns) * (2 * Math.PI - 0.7), rad = R + s[0] * (rs + 0.42); pts.push([Math.cos(ang) * rad, s[1] * (w + 0.42), m + Math.sin(ang) * rad]); }
  add(g.wire(pts, 0.38, "copper"), part);
  const ends = [pts[0], pts[pts.length - 1]].map((q) => g.pt(q)), local = pads.map((q) => [(q[0] - c[0]) * e[0] + (q[1] - c[1]) * e[1], -(q[0] - c[0]) * e[1] + (q[1] - c[1]) * e[0]]), near = Math.hypot(pts[0][0] - local[0][0], pts[0][1] - local[0][1]) + Math.hypot(pts[pts.length - 1][0] - local[1][0], pts[pts.length - 1][1] - local[1][1]) <= Math.hypot(pts[0][0] - local[1][0], pts[0][1] - local[1][1]) + Math.hypot(pts[pts.length - 1][0] - local[0][0], pts[pts.length - 1][1] - local[0][1]) ? [0, 1] : [1, 0];
  add([0, 1].map((k) => { const s = k ? pts[pts.length - 1] : pts[0], q = local[near[k]]; return g.wire([s, [q[0], q[1], Math.max(0.42, Math.min(1.4, s[2] - 0.4))], [q[0], q[1], -T - 1.6]], 0.38, "copper"); }), part);
  return ends;
}

function coils(f, add) {
  const part = "analog-coils", z = [0, 0, 1];
  ringChoke(f, add, H.L1, 15.0, [0.28, 1], [8.6, 6.2, 0.3]); ringChoke(f, add, H.L6, 14.6, [1, -0.14], [7.5, 5.8, 1.6]); ringChoke(f, add, H.L8, 15.6, [1, -0.16], [7.0, 6.0, -1.3]);
  const w = XY(80.3, 69.2);
  add([f.tube([...w, 26.6], z, 4.15, 3.05, 53.0, "nylon"), f.tube([...w, 1.0], z, 7.2, 4.15, 1.6, "nylon"), f.tube([...w, 13.6], z, 6.9, 4.15, 0.8, "nylon"), f.tube([...w, 7.4], z, 6.7, 4.25, 10.8, "copper", { density: 0.62 }), f.cyl([...w, 9.6], z, 2.95, 12.5, "ferrite"), f.cyl([...w, 14.4], z, 1.1, 2.8, "ferrite", { density: -1 })], part);
  add(f.row(12, [0, 0, 0.88], [f.tube([...w, 2.55], z, 7.05, 6.3, 0.62, "copper", { density: 0.5 })], "copper"), part);
  add(H.L2.map((q) => f.wire([[q[0], q[1], -T - 1.6], [q[0], q[1], 1.2], [w[0] + (q[0] - w[0]) * 0.86, w[1] + (q[1] - w[1]) * 0.86, 2.4]], 0.4, "copper")), part);
  const l = XY(119.6, 69.7);
  add([f.cyl([...l, 2.6], z, 9.2, 3.0, "ferrite"), f.cyl([...l, 10.3], z, 2.6, 12.4, "ferrite"), f.tube([...l, 10.2], z, 4.2, 2.8, 11.8, "copper", { density: 0.62 }), f.box([X(118.6), Y(70.3), 20.2], [7.6, 7.6, 7.4], "ferrite", { u: [Math.SQRT1_2, Math.SQRT1_2, 0], v: [-Math.SQRT1_2, Math.SQRT1_2, 0], density: 1.1 })], part);
  add(f.row(14, [0, 0, 0.84], [f.tube([...l, 4.7], z, 4.7, 3.9, 0.7, "copper", { density: 0.5 })], "copper"), part);
  add(H.L3.map((q, i) => f.wire([[q[0], q[1], -T - 1.6], [q[0], q[1], 1.0], [l[0] + (i % 2 ? 1.5 : -1.5), l[1] + Math.sign(q[1] - l[1]) * 4.6, i === 2 ? 15.4 : 5.2]].map((c, k) => (k === 1 ? [c[0], c[1], 4.6] : c)), 0.45, "copper")), part);
  for (const n of ["L4", "L5", "L7"]) { const h = 1.95, [a, b] = H[n], { g, wires } = leaded(f, a, b, h, 0.32, T, { body: 8.2 }); add([...wires, ...dogbone(g, h, 8.2, 1.8, EPOXY, { density: 0.8 }), g.cyl([0, 0, h], [1, 0, 0], 0.95, 6.0, "ferrite"), g.tube([0, 0, h], [1, 0, 0], 1.3, 1.0, 5.2, "copper", { density: 0.5 })], part); }
}

function heatSinks(f, add) {
  const sink = "analog-heatsinks", part = "analog-power", t = 1.0, top = 50.2;
  const plate = (along, pos, from, to, turn, tabs) => {
    const put = (u0, v0, h0, u1, v1, h1) => (along === "b" ? f.span([u0, v0, h0], [u1, v1, h1], "steel") : f.span([v0, u0, h0], [v1, u1, h1], "steel"));
    add([put(pos - t / 2, from, 1.2, pos + t / 2, to, top), put(turn > 0 ? pos + t / 2 : pos - 4.0, from, 1.2, turn > 0 ? pos + 4.0 : pos - t / 2, from + t, top), put(turn > 0 ? pos + t / 2 : pos - 4.0, to - t, 1.2, turn > 0 ? pos + 4.0 : pos - t / 2, to, top)], sink);
    const c40 = Math.cos((40 * Math.PI) / 180), s40 = Math.sin((40 * Math.PI) / 180);
    for (const q of tabs) { const mid = along === "b" ? [pos, q[1]] : [q[0], pos]; add([put(pos - t / 2, (along === "b" ? q[1] : q[0]) - 1.0, -T, pos + t / 2, (along === "b" ? q[1] : q[0]) + 1.0, 1.2), f.box([mid[0], mid[1], -T - 0.8], [2.0, t, 1.6], "steel", { u: [c40, s40, 0], v: [-s40, c40, 0] })], sink); }
  };
  const s3 = (H.HS3[0][0] + H.HS3[1][0]) / 2, s5 = (H.HS5[0][0] + H.HS5[1][0]) / 2, s20 = (H.HS20[0][1] + H.HS20[1][1]) / 2, s21 = (H.HS21[0][1] + H.HS21[1][1]) / 2, s11 = (H.HS11[0][0] + H.HS11[1][0]) / 2;
  plate("b", s3, Y(31.0) - 2.6, Y(56.4) - 2.0, 1, H.HS3); plate("b", s5, Y(31.0) - 2.6, Y(56.4) - 2.0, 1, H.HS5);
  plate("a", s20, X(84.9), X(109.3), -1, H.HS20); plate("a", s21, X(120.6), X(145.0), -1, H.HS21); plate("b", s11, Y(-171.8), Y(-147.4), -1, H.HS11);
  const mounted = (o, e1, e2, e3, pins, lift, screw = true) => {
    const g = f.sub([...o, lift], e1, e2, e3);
    add(to220(g, { mount: true }), part);
    if (screw) add([g.cyl([8.3, 0, 2.5], [0, 0, 1], 2.7, 2.3, "steel"), g.cyl([8.3, 0, 0.0], [0, 0, 1], 1.45, 6.6, "steel"), g.cyl([8.3, 0, -2.4], [0, 0, 1], 2.9, 2.2, "steel")], part);
    if (screw) add(g.cyl([8.3, 0, -0.62], [0, 0, 1], 1.7, 1.02, "steel", { density: -1 }), sink);
    pins.forEach(([slot, q], i) => { const s = g.sub([-4.6, slot * 2.54, 2.7], [1, 0, 0], [0, 1, 0]).at(0, 0, 0); add(p.strip([s, plus3(s, times3(f.dir([0, 0, 1]), -3.0)), f.at(q[0], q[1], 3.2), f.at(q[0], q[1], -T - 1.8)], f.dir([0, 1, 0]), 0.95, 0.5, "copper"), part); });
  };
  const up = [0, 0, 1];
  mounted([s3 + 0.62, H.Q3[1][1]], up, [0, 1, 0], [1, 0, 0], [[1, H.Q3[0]], [0, H.Q3[1]], [-1, H.Q3[2]]], 11.2);
  mounted([s11 - 0.62, H.Q11[1][1]], up, [0, 1, 0], [-1, 0, 0], [[1, H.Q11[0]], [0, H.Q11[1]], [-1, H.Q11[2]]], 11.2);
    const stood = (q, sheet, out) => {
    const [a, b] = q, high = 28.3, turnAt = [a + (sheet[0] - a) * 0.12, b + (sheet[1] - b) * 0.12];
    add([f.cyl([a, b, 12.5], up, 2.6, 9.4, EPOXY, { density: 1.2 }), f.cyl([a, b, 14.4], up, 1.7, 2.2, "copper"), f.cyl([a, b, 10.6], up, 1.7, 2.2, "copper"), f.cyl([a, b, 12.5], up, 1.35, 0.9, "silicon"), f.wire([[a, b, 8.0], [a, b, -T - 1.7]], 0.62, "copper"), f.wire([[a, b, 17.0], [a, b, high - 1.6], [turnAt[0], turnAt[1], high - 0.4], [a + (sheet[0] - a) * 0.4, b + (sheet[1] - b) * 0.4, high], [sheet[0] + out[0], sheet[1] + out[1], high]], 0.62, "copper"), f.cone([sheet[0] + out[0] * 0.95, sheet[1] + out[1] * 0.95, high], out.map((c) => c / Math.hypot(...out)).concat(0), [1.5, 0.8], 0.8, "solder", { inner: 0.64, inner2: 0.64, density: 0.8 })], part);
    const wide = out[0] ? [1.02, 2.4, 2.0] : [2.4, 1.02, 2.0];
    add([f.cyl([sheet[0], sheet[1], high], out[0] ? [1, 0, 0] : [0, 1, 0], 0.8, 1.02, "steel", { density: -1 }), f.box([sheet[0] + (out[0] ? 0 : 0.4), sheet[1], 18.4], wide, "steel", { density: -1 })], sink);
  };
  mounted([H.CR20[0][0] + 2.54, s20 - 0.62], up, [1, 0, 0], [0, -1, 0], [[-1, H.CR20[0]]], 13.2); stood(H.CR21[0], [H.CR21[0][0], s21], [0, 1.1]); stood(H.CR5[0], [s5, H.CR5[0][1]], [-1.1, 0]);
  const q8 = H.Q8, g8 = f.sub([q8[1][0] - 2.6, q8[1][1], 8.6], [0, 0, 1], [0, 1, 0], [1, 0, 0]);
  add(to220(g8), part);
  q8.forEach((q, i) => add(f.strip([[q8[1][0] + 0.1, q8[1][1] + (1 - i) * 2.54, 4.4], [q[0], q[1], 1.4], [q[0], q[1], -T - 1.7]], [0, 1, 0], 0.95, 0.5, "copper"), part));
  add(epoxyDiode(f, ...H.CR1, T, { L: 9.4, r: 2.6, lead: 0.62 }), part);
}
const plus3 = (a, b) => a.map((c, i) => c + b[i]), times3 = (a, s) => a.map((c) => c * s);

function smallTransistors(f, add) {
  const part = "analog-transistors", up = [0, 0, 1];
  for (const n of ["Q1", "Q2"]) {
    const [q0, q1, q2] = H[n], a = q1[0] + 0.6, b = q1[1];
    add([f.box([a + 0.5, b, 8.4], [3.6, 9.3, 7.2], EPOXY, { density: 1.15 }), f.box([a - 1.5, b, 10.4], [0.6, 9.3, 14.6], "copper"), f.box([a - 0.9, b, 8.6], [0.4, 2.2, 2.2], "silicon"), f.cyl([a - 1.5, b, 15.2], [1, 0, 0], 1.75, 0.62, "copper", { density: -1 })], part);
    add([q0, q1, q2].map((q, i) => f.strip([[a - 0.6, b + (1 - i) * 2.54, 5.6], [a - 0.6, b + (1 - i) * 2.54, 3.0], [q[0], q[1], 1.0], [q[0], q[1], -T - 1.6]], [0, 1, 0], 0.8, 0.45, "copper")), part);
  }
  const small = (pins, lie) => {
    const m = pins[1], d = [pins[2][0] - pins[0][0], pins[2][1] - pins[0][1]], L = Math.hypot(...d), e = [d[0] / L, d[1] / L, 0], n = [-e[1], e[0], 0], h = 6.2;
    if (lie) {
      const o = [m[0] + lie[0], m[1] + lie[1]], g = f.sub([...o, 2.2], e, n);
      add([g.box([0, 0, 0], [4.4, 4.6, 2.4], EPOXY, { density: 1.15 }), g.box([0, 0.4, 0], [1.6, 1.6, 0.2], "copper"), g.box([0, 0.4, 0.25], [0.6, 0.6, 0.3], "silicon")], part);
      add(pins.map((q, i) => { const s = g.pt([(i - 1) * 1.27, lie[1] < 0 !== n[1] < 0 ? -1.6 : 1.6, 0]); return p.wire([s, f.at(q[0] * 0.45 + o[0] * 0.55, q[1] * 0.45 + o[1] * 0.55, 2.4), f.at(q[0], q[1], 1.2), f.at(q[0], q[1], -T - 1.5)], 0.23, "copper"); }), part);
      return;
    }
    const g = f.sub([m[0], m[1], 0], e, n);
    add([g.cyl([0, 0, h], up, 2.3, 4.6, EPOXY, { density: 1.1 }), g.box([0, -1.65, h], [4.4, 1.3, 4.56], EPOXY, { density: -1.1 * 0.0 }), g.box([0, 0.3, h - 0.2], [1.5, 0.25, 1.7], "copper"), g.box([0, 0.55, h], [0.6, 0.3, 0.6], "silicon")], part);
    add(pins.map((q, i) => f.wire([g.sub([(i - 1) * 1.27, 0.2, h - 0.6], [1, 0, 0], [0, 1, 0]).corner, g.at((i - 1) * 1.27, 0.2, 3.6), f.at(q[0], q[1], 1.4), f.at(q[0], q[1], -T - 1.5)].map((c) => c), 0.23, "copper")).map((w, i) => ({ ...w, points: [g.at((i - 1) * 1.27, 0.2, h - 0.6), g.at((i - 1) * 1.27, 0.2, 3.6), f.at(pins[i][0], pins[i][1], 1.4), f.at(pins[i][0], pins[i][1], -T - 1.5)] })), part);
  };
  for (const n of ["Q4", "Q5", "Q6", "Q7", "Q10"]) small(H[n]);
  small(H.Q9, [0.4, -7.6]);
}

function capacitors(f, add) {
  const can = "analog-electrolytics", part = "analog-capacitors", up = [0, 0, 1];
  const cans = { C1: [8, 34], C2: [9, 37], C3: [5, 15.6], C9: [5, 16.4], C24: [8, 34.4], C25: [8, 25.2, [0.055, 0]], C26: [8, 24.9], C29: [8, 34.7], C30: [5, 16], C31: [8, 25.1], C35: [8.7, 37, [-0.04, -0.02]], C36: [8.7, 37], C39: [5, 15.8], C43: [5, 16.4] };
  for (const [n, [r, L, lean]] of Object.entries(cans)) add(radialCan(f, ...H[n], T, { r, L, lean, lead: r > 7 ? 0.42 : 0.3 }), can);
  for (const [n, L, r] of [["C5", 13.4, 3.15], ["C6", 15.9, 3.2], ["C11", 11.7, 3.1], ["C13", 13.5, 3.05], ["C14", 16.0, 3.2]]) add(axialCan(f, ...H[n], T, { L, r }), can);
  const film = (n, L, W, tall, { lift = 0.7, foil = 0.42, lay = null, rise = 0 } = {}) => {
    const [q0, q1] = H[n], D = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), e = [(q1[0] - q0[0]) / D, (q1[1] - q0[1]) / D, 0], s = [-e[1], e[0], 0], m = [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2, rise];
    const g = lay ? f.sub(m, e, [s[0] * lay[0], s[1] * lay[0], lay[1]], [-s[0] * lay[1], -s[1] * lay[1], lay[0]]) : f.sub(m, e, [0, 0, 1], s.map((c) => c)), h = lift + tall / 2;
    add([g.box([0, h, 0], [L, tall, W], "polyester", { density: 1.3, r: W * 0.42 }), g.box([0, h, 0], [L * 0.84, tall * 0.8, W * 0.68], "aluminium", { density: foil }), ...[-1, 1].map((k) => g.box([k * L * 0.43, h, 0], [0.5, tall * 0.78, W * 0.62], "solder", { density: 0.45 }))], part);
    for (const [k, q] of [[-1, q0], [1, q1]]) add(p.wire([g.at(k * L * 0.42, h, 0), g.at((k * D) / 2, lift + 0.6, 0), f.at(q[0], q[1], 0.8), f.at(q[0], q[1], -T - 1.6)], 0.32, "copper"), part);
  };
  film("C4", 17.8, 6.2, 22, { lift: 1.4 }); film("C10", 11.2, 3.5, 6.6, { rise: 2.4, lay: [1, 0.001], lift: 0.4 }); film("C12", 11.6, 3.2, 7.0); film("C19", 11.8, 3.7, 6.4); film("C20", 12.0, 3.7, 6.9); film("C21", 10.8, 3.8, 6.0, { lay: [-0.44, 0.898], lift: 0.5 }); film("C27", 11.6, 3.6, 7.0); film("C40", 16.6, 5.8, 12.0); film("C41", 11.8, 3.6, 7.0); film("C42", 11.2, 3.6, 7.0, { lay: [-0.15, 0.989] }); film("C32", 26.6, 8.0, 12.6); film("C38", 25.4, 7.8, 12.0);
  const boxed = (n, L, W, tall) => { const [q0, q1] = H[n], D = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), e = [(q1[0] - q0[0]) / D, (q1[1] - q0[1]) / D, 0], g = f.sub([(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2, 0], e, [-e[1], e[0], 0]); add([g.box([0, 0, 0.3 + tall / 2], [L, W, tall], EPOXY, { density: 0.95 }), g.box([0, 0, 0.4 + tall / 2], [L * 0.76, W * 0.62, tall * 0.7], "aluminium", { density: 0.62 }), ...[-1, 1].map((k) => g.box([k * L * 0.4, 0, 0.4 + tall / 2], [0.6, W * 0.6, tall * 0.68], "solder", { density: 0.5 })), ...[q0, q1].map((q) => f.cyl([q[0], q[1], (3.4 - T - 1.6) / 2], up, 0.4, 3.4 + T + 1.6, "copper"))], part); };
  boxed("C33", 13.4, 5.2, 10.6); boxed("C37", 13.4, 5.2, 10.6);
  const disc = (n, r, thick, up2 = 1.6, gap = false, lean = null) => {
    const [q0, q1] = H[n], D = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), e = [(q1[0] - q0[0]) / D, (q1[1] - q0[1]) / D, 0], s = lean ? [lean[1], 0, -lean[0]] : [-e[1], e[0], 0], d = up2 + r, m = [(q0[0] + q1[0]) / 2 + (gap ? 2.0 : 0) + (lean ? lean[0] * d : 0), (q0[1] + q1[1]) / 2, lean ? lean[1] * d : d], g = f.sub(m, e, s, lean ? [lean[0], 0, lean[1]] : undefined);
    add([...[-1, 1].map((k) => g.cone([0, k * thick * 0.25, 0], [0, k, 0], [r, r * 0.5], thick * 0.5, EPOXY, { density: 0.8 })), g.cyl([0, 0, 0], [0, 1, 0], r - 0.9, thick * 0.3, "bariumtitanate", { density: 0.5 }), ...[-1, 1].map((k) => g.cyl([0, k * thick * 0.18, 0], [0, 1, 0], r - 1.5, 0.05, "solder"))], part);
    if (gap) add(g.box([0, 0, r - 1.25], [0.7, 0.9, 0.9], EPOXY, { density: -0.8 }), part);
    for (const [k, q] of [[-1, q0], [1, q1]]) add(f.wire([[m[0] + k * e[0] * r * 0.2, m[1] + k * e[1] * r * 0.2, m[2]].map((c, i) => c + k * s[i] * thick * 0.3), [q[0] - k * e[0] * 0.4 + (lean ? lean[0] * 1.6 : 0), q[1] - k * e[1] * 0.4, lean ? 1.2 : up2 + 1.0], [q[0], q[1], 0.4], [q[0], q[1], -T - 1.6]], 0.32, "copper"), part);
  };
  disc("C7", 7.8, 3.6, 0.6, false, [-0.8, 0.6]); disc("C8", 7.8, 3.6, 2.0, false, [-0.87, 0.493]); for (const n of ["C15", "C16", "C17"]) disc(n, 6.7, 4.8, 4.4, true); disc("C34", 3.8, 2.8);
  for (const n of ["C18", "C22", "C23", "C28"]) add(axialChip(f, ...H[n], T, { L: 6.2, r: 1.15 }), part);
}

function resistors(f, add) {
  const part = "analog-resistors";
  for (const n of ["R1", "R2", "R3", "R4", "R5", "R6", "R8", "R10", "R11", "R12", "R19", "R20", "R21", "R22", "R23", "R24", "R25", "R26", "R27", "R28", "R29", "R30", "R31", "R32", "R33", "R34", "R35", "R36", "R37", "R38", "R42", "R44", "R45", "R47", "R48", "R49", "R50", "R51", "R58", "R59", "R60"]) add(resistor(f, ...H[n], T, { L: 6.3, r: 1.15 }), part);
  for (const n of ["R9", "R13", "R15", "R16", "R17", "R18", "R40", "R41", "R52", "R61"]) add(resistor(f, ...H[n], T, { L: 9.1, r: 1.7, lead: 0.34 }), part);
  add([...resistor(f, ...H.R14, T, { L: 14.9, r: 2.5, lead: 0.4, lift: 0.6 }), ...resistor(f, ...H.R46, T, { L: 11.3, r: 2.05, lead: 0.38, lift: 0.5 })], part);
  const [a, b] = H.R7, m = [(a[0] + b[0]) / 2 - 0.4, (a[1] + b[1]) / 2], h = 5.0, { wires } = leaded(f, a, b, h, 0.4, T, { body: 22, bend: 2.0 });
  add([...wires, f.box([m[0], m[1], h], [9.8, 22.2, 8.8], "ceramic", { density: 0.9 }), f.cyl([m[0], m[1], h], [0, 1, 0], 2.3, 17.0, "ceramic"), f.coil([m[0], m[1], h], [0, 1, 0], 2.5, 15.6, 26, 0.12, "nichrome", { per: 8 }), ...[-1, 1].map((s) => f.tube([m[0], m[1] + s * 8.6, h], [0, 1, 0], 2.75, 2.35, 2.6, "steel"))], part);
  const [t0, t1] = H.R39, c = [(t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2];
  const k = [Math.cos(0.21), Math.sin(0.21), 0], d = [c[0] - 0.3, c[1] + 0.3, 6.0];
  add([...[-1, 1].map((s) => f.cone([d[0] + s * k[0] * 1.05, d[1] + s * k[1] * 1.05, d[2]], k.map((v) => v * s), [4.6, 2.4], 2.1, EPOXY, { density: 0.8 })), f.cyl(d, k, 3.9, 1.8, "steel", { density: 0.42 }), ...[t0, t1].map((q, i) => f.wire([[d[0] + (i ? 1.0 : -1.0), d[1] + (i ? -1.0 : 1.0), 5.4], [q[0], q[1], 2.2], [q[0], q[1], -T - 1.6]], 0.42, "copper"))], part);
  for (let i = 1; i <= 12; i++) { const [q0, q1] = H[`W${i}`]; add(f.wire([[...q0, -T - 1.4], [...q0, 0.55], [...q1, 0.55], [...q1, -T - 1.4]], 0.3, "copper"), part); }
}

function diodes(f, add) {
  const part = "analog-diodes";
  for (const n of ["CR2", "CR3", "CR4", "CR6", "CR7", "CR12", "CR13", "CR14", "CR15", "CR19"]) add(glassDiode(f, ...H[n], T), part);
  for (const n of ["CR8", "CR9", "CR10", "CR11", "CR16", "CR17", "CR18", "CR22", "CR23", "CR24", "CR25", "CR26", "CR27", "CR28", "CR29", "CR30"]) add(epoxyDiode(f, ...H[n], T, { L: 5.2, r: 1.35, lead: 0.4 }), part);
  for (const n of ["NE1", "NE2"]) {
    const [q0, q1] = H[n], foot = [q0[0] + 2.2, q0[1], 3.0], tip = [q0[0] + 9.6, q0[1] + 3.2, 12.4], v = tip.map((c, i) => c - foot[i]), L = Math.hypot(...v), u = v.map((c) => c / L), on = (d, w = [0, 0, 0]) => foot.map((c, i) => c + u[i] * d + w[i]), side = [-u[1], u[0], 0].map((c) => c * 1.1);
    add([f.tube(on(L / 2 - 1.0), u, 2.8, 2.3, L - 2.4, "glass"), f.sphere(on(L - 1.9), 2.5, "glass", { density: 0.35 }), ...[q0, q1].map((q, i) => { const w = side.map((c) => (i ? -c : c)); return f.wire([on(L - 5.0, w), on(0.4, w), [q[0], q[1], 1.6], [q[0], q[1], -T - 1.5]], 0.28, "nickel"); })], part);
  }
}

function chips(f, add) {
  const part = "analog-chips";
  for (const [n, d] of Object.entries(DATA.dips)) {
    const e = [0, -1, 0], g = f.sub([...d.at, 0], e, [1, 0, 0]), spec = { ...d, row: 7.62, size: n === "U3" ? [8.8, 6.4, 3.3] : [19.2, 6.4, 3.4], pad: n === "U3" ? [2.4, 2.2] : [3.2, 2.4], die: n === "U3" ? [1.0, 1.0] : [1.9, 1.6] };
    add(dip(g, spec, T, { tail: 1.5 }), part);
    add(dipSolder(g, spec, T, { plated: false }), "analog-solder");
  }
}

function controls(f, add) {
  const part = "analog-pots", up = [0, 0, 1];
  const big = (pins, dir) => {
    const m = [(pins[0][0] + pins[1][0] + 2 * pins[2][0]) / 4, (pins[0][1] + pins[1][1] + 2 * pins[2][1]) / 4], e = [...dir, 0], g = f.sub([...m, 0], e, [-e[1], e[0], 0]), o = [-1.0, 0.4];
    add([g.box([0.4, 0.5, 8.0], [17.4, 15.4, 3.4], "nylon", { density: 1.1 }), g.cyl([o[0], o[1], 10.9], up, 7.2, 1.6, "plastic"), g.cyl([o[0], o[1], 16.6], up, 3.25, 9.8, "plastic"), g.box([o[0], o[1], 20.8], [6.0, 1.0, 1.4], "plastic", { density: -1 }), g.tube([o[0], o[1], 9.95], up, 5.6, 4.2, 0.5, "ceramic", { density: 1.2 }), g.box([o[0] - 2.6, o[1], 9.95], [5.2, 1.5, 0.3], "brass"), g.cyl([o[0], o[1], 9.0], up, 1.4, 2.0, "brass")], part);
    add(pins.map((q) => f.strip([[q[0], q[1], 0.9], [q[0], q[1], 6.0], [q[0] * 0.82 + m[0] * 0.18, q[1] * 0.82 + m[1] * 0.18, 9.9]], [-e[1], e[0], 0], 2.4, 0.4, "brass")), part);
    add(pins.map((q) => f.strip([[q[0], q[1], -T - 1.6], [q[0], q[1], 1.2]], [-e[1], e[0], 0], 1.5, 0.4, "brass")), part);
  };
  big(H.R53, [0, 1]); big(H.R54, [1, 0]);
  for (const n of ["R55", "R56"]) {
    const [q0, q1, q2] = H[n], c = [q0[0], (q0[1] + q1[1]) / 2 - 0.2];
    add([f.box([c[0] + 0.2, c[1] - 0.8, 1.8], [9.6, 11.0, 2.6], "nylon", { density: 1.1 }), f.cyl([c[0], c[1] + 0.6, 6.0], up, 4.6, 4.0, "nylon"), ...[0, 1].map((k) => f.box([c[0], c[1] + 0.6, 7.7], k ? [3.4, 0.7, 0.6] : [0.7, 3.4, 0.6], "nylon", { density: -1 })), f.tube([c[0], c[1] + 0.6, 3.3], up, 3.7, 2.6, 0.4, "ceramic", { density: 1.2 }), f.box([c[0] + 1.5, c[1] + 0.6, 3.7], [3.0, 1.0, 0.25], "brass")], part);
    add([q0, q1, q2].map((q) => f.strip([[q[0], q[1], -T - 1.5], [q[0], q[1], 3.2], [q[0] * 0.75 + c[0] * 0.25, q[1] * 0.75 + c[1] * 0.25, 3.4]], [1, 0, 0], 1.3, 0.3, "brass")), part);
  }
}

function brightness(f, add) {
  const part = "analog-brightness", c = [Y(-180.2), 18.4], x = [1, 0, 0], g = f.sub([0, c[0], c[1]], [1, 0, 0], [0, 1, 0]), at = (a) => [a, 0, 0];
  add([g.tube(at(X(14.1)), x, 14.9, 12.8, 12.8, "plastic", { density: 1.1 }), g.cyl(at(X(8.6)), x, 12.8, 1.8, "plastic", { density: 1.1 }), g.cyl(at(X(4.6)), x, 6.4, 5.4, "plastic", { density: 1.1 }), g.cyl(at(X(-0.9)), x, 3.55, 5.6, "plastic", { density: 1.1 }), g.tube(at(X(12.9)), x, 4.6, 3.05, 6.8, "plastic", { density: 1.1 })], part);
  add(g.turn([0, 0, 0], x, 72, [g.box([X(13.8), 0, 15.24], [12.0, 0.7, 0.7], "plastic", { density: 1.1 })], "plastic"), part);
  add([g.cyl(at(X(13.6)), x, 3.0, 12.0, "brass"), g.tube(at(X(18.2)), x, 4.4, 3.02, 2.6, "brass"), g.tube(at(X(21.8)), x, 7.7, 7.3, 4.6, "steel"), g.cyl(at(X(19.75)), x, 7.3, 0.5, "steel"), g.cyl(at(X(24.6)), x, 7.8, 1.0, EPOXY), g.tube(at(X(22.6)), x, 6.6, 4.6, 0.25, "ceramic", { density: 1.2 }), g.box([X(22.0), 0, 3.0], [0.4, 1.6, 6.0], "brass")], part);
  const foot = [[X(27.6), Y(-177.0)], [X(27.6), Y(-188.6)], [X(22.6), Y(-175.4)], [X(22.6), Y(-181.4)], [X(22.6), Y(-187.4)]];
  add([f.box([X(26.6), Y(-182.8), 13.4], [2.6, 11.8, 0.8], "steel"), f.box([X(27.7), Y(-182.8), 6.9], [0.8, 11.8, 12.2], "steel"), f.box([X(25.5), Y(-182.8), 17.4], [0.8, 11.8, 8.0], "steel"), ...foot.slice(0, 2).map((q) => f.box([q[0], q[1], -1.4], [0.8, 2.0, 4.2], "steel"))], part);
  add(foot.slice(2).map((q) => f.strip([[q[0], q[1], -T - 1.6], [q[0], q[1], 6.0], [X(24.4), c[0] + (q[1] - Y(-181.4)) * 0.9, 12.0]], [0, 1, 0], 1.3, 0.35, "brass")), part);
  return foot;
}

function speaker(f, add) {
  const part = "analog-speaker", c = XY(54.0, -120.0), z = [0, 0, 1], g = f.sub([...c, 0], [1, 0, 0], [0, 1, 0]);
  add([f.sheet([rounded(c[0] - 28.9, c[1] - 28.75, c[0] + 28.9, c[1] + 28.75, 7, 4), ring(c[0], c[1], 25.6, 40), ...[[30.6, -97.2], [77.1, -96.6], [30.9, -143.0], [77.1, -143.3]].map(([x, y]) => ring(X(x), Y(y), 2.2, 12))], 0.5, 1.4, "steel")], part);
  add([g.cone([0, 0, 2.9], z, [26.4, 25.4], 3.0, "steel", { inner: 25.6, inner2: 24.6 }), ...[0, 90, 180, 270].map((d) => { const t = (d * Math.PI) / 180, w = [Math.cos(t), Math.sin(t)], L = Math.hypot(10.6, 6.2); return g.box([w[0] * 19.6, w[1] * 19.6, 7.3], [L, 8.8, 0.8], "steel", { u: [(w[0] * 10.6) / L, (w[1] * 10.6) / L, -6.2 / L], v: [-w[1], w[0], 0] }); }), g.cone([0, 0, 10.8], z, [13.4, 13.4], 0.9, "steel", { inner: 4.6, inner2: 4.6 }), g.cone([0, 0, 9.6], z, [15.2, 13.4], 1.8, "steel", { inner: 14.4, inner2: 12.6 })], part);
  add([g.tube([0, 0, 15.0], z, 11.0, 9.8, 7.6, "steel"), g.cyl([0, 0, 18.6], z, 9.9, 0.9, "steel"), g.cyl([0, 0, 14.9], z, 6.6, 6.2, "ferrite", { density: 1.2 }), g.cyl([0, 0, 11.6], z, 5.0, 1.6, "steel"), g.coil([0, 0, 10.6], z, 5.5, 3.2, 16, 0.09, "copper", { per: 14 }), g.tube([0, 0, 9.4], z, 5.45, 5.35, 6.4, "polyimide")], part);
  add([g.cone([0, 0, 5.2], z, [24.8, 5.6], 5.8, "paper", { inner: 24.4, inner2: 5.2, density: 1.6 }), g.tube([0, 0, 2.0], z, 25.6, 24.4, 0.6, "paper", { density: 1.6 })], part);
  const tags = [[44.6, -101.6], [62.6, -101.4]].map(([x, y]) => XY(x, y));
  add([f.span([X(45.6), Y(-103.4), 9.6], [X(61.6), Y(-97.6), 10.8], "fr1", { density: 1.2 }), f.span([X(52.6), Y(-101.8), 5.0], [X(54.6), Y(-99.0), 9.6], "steel"), ...tags.map((q, i) => f.span([q[0] + (i ? -2.4 : -0.8), q[1] - 1.1, 10.8], [q[0] + (i ? 0.8 : 2.4), q[1] + 1.1, 11.2], "brass")), ...tags.map((q, i) => f.wire([[q[0] + (i ? -1.4 : 1.4), q[1], 10.9], [c[0] + (i ? 5 : -5), c[1] + 11.5, 9.4], [c[0] + (i ? 3 : -3), c[1] + 5.0, 8.4]], 0.12, "copper"))], part);
  for (const [x, y] of [[30.6, -97.2], [77.1, -143.3]]) add([f.cyl([X(x), Y(y), 2.2], z, 2.5, 1.5, "nylon"), f.tube([X(x), Y(y), -1.0], z, 1.85, 0.9, 5.2, "nylon"), f.cyl([X(x), Y(y), -3.4], z, 2.5, 1.6, "nylon")], part);
  return tags;
}

function battery(f, add) {
  const part = "analog-battery", r = rear(f), y = [0, 1, 0], put = (t0, s0, h0, t1, s1, h1, d = 1.1) => r.span([t0, s0, h0], [t1, s1, h1], "plastic", { density: d });
  add([put(-22.4, 154.6, 0.4, -20.8, 217.6, 23.6), put(-20.8, 154.6, 0.4, 0.4, 217.6, 2.0), put(-20.8, 154.6, 23.6, -10.4, 217.6, 25.2), put(-10.4, 154.6, 25.2, 0.4, 217.6, 26.8), put(-20.8, 154.6, 2.0, 0.4, 157.6, 25.2), put(-20.8, 215.9, 2.0, 0.4, 217.6, 25.2), put(-6.0, 152.6, 0.4, 0.4, 154.6, 30.5, 0.8)], part);
  add([put(-5.4, 217.6, 0.4, -2.7, 232.4, 30.2), put(-18.4, 217.6, 0.4, -5.4, 219.0, 14.0)], part);
  add(r.cyl([-4.05, 225.4, 10.0], [1, 0, 0], 4.9, 2.66, "plastic", { density: -1.1 }), part);
  add([r.tube([-7.4, 225.4, 10.0], [1, 0, 0], 6.0, 4.9, 4.0, "plastic", { density: 1.1 }), r.tube([-9.85, 225.4, 10.0], [1, 0, 0], 6.0, 2.1, 0.9, "plastic", { density: 1.1 }), r.tube([-14.4, 225.4, 10.0], [1, 0, 0], 3.3, 2.1, 8.2, "plastic", { density: 1.1 }), r.span([-5.35, 220.0, 17.2], [-2.75, 225.8, 23.6], "plastic", { density: -1.1 })], part);
  const c = [-10.6, 0, 13.4], cell = (s) => [r.tube([c[0], s, c[2]], y, 7.95, 7.65, 15.2, "steel"), r.cyl([c[0], s - 7.4, c[2]], y, 7.65, 0.4, "steel"), r.cyl([c[0], s + 7.4, c[2]], y, 6.4, 0.4, "steel"), r.tube([c[0], s - 0.4, c[2]], y, 7.6, 5.3, 12.8, "cathode"), r.cyl([c[0], s, c[2]], y, 5.1, 12.4, "anode"), r.cyl([c[0], s + 1.6, c[2]], y, 0.7, 11.0, "brass"), r.tube([c[0], s + 6.7, c[2]], y, 7.6, 0.8, 0.9, "nylon")];
  add([170.0, 185.7, 201.4].flatMap(cell), part);
  add([r.tube([c[0], 185.7, c[2]], y, 8.45, 8.05, 49.6, "steel"), r.cyl([c[0], 161.1, c[2]], y, 8.0, 0.35, "steel"), r.cyl([c[0], 210.2, c[2]], y, 5.4, 0.6, "steel")], part);
  const ends = [[H.B1[0], 214.9, -1], [H.B1[1], 158.4, 1]];
  for (const [q, s, d] of ends) {
    const o = r.at(-20.8, s, 12.6), low = f.at(q[0], q[1], -T - 1.6);
    add([p.strip([low, f.at(q[0], q[1], 1.2)], r.dir([0, 1, 0]), 2.6, 0.4, "brass"), p.strip([f.at(q[0], q[1], 0.6), f.at(q[0], q[1], 14.2)], r.dir([0, 1, 0]), 3.2, 0.4, "brass")], part);
    add(p.strip([f.at(q[0], q[1], 12.6), r.at(-22.6, s, 12.6), r.at(-14.0, s, 12.6), r.at(-10.6, s + d * 2.9, 13.4), r.at(-6.0, s, 13.4), r.at(-2.4, s, 13.4)], f.dir([0, 0, 1]), 3.2, 0.4, "brass"), part);
    add(r.cyl([-21.6, s, 12.6], [1, 0, 0], 2.0, 1.62, "plastic", { density: -1.1 }), part);
  }
}

function powerSwitch(f, add) {
  const part = "analog-switch", r = rear(f), put = (t0, s0, h0, t1, s1, h1, d = 1.1) => r.span([t0, s0, h0], [t1, s1, h1], "nylon", { density: d }), holes = [[234.8, -51.0], [238.6, -88.9]].map(([x, y]) => { const v = [X(x) - REAR.at[0], Y(y) - REAR.at[1]]; return [v[0] * REAR.up[1] - v[1] * REAR.up[0], v[0] * REAR.up[0] + v[1] * REAR.up[1]]; });
  add([put(-18.8, 109.4, 6.4, 2.2, 138.2, 7.8), put(-18.8, 109.4, 19.2, 2.2, 138.2, 20.6), put(-18.8, 109.4, 7.8, 2.2, 110.8, 19.2), put(-18.8, 136.8, 7.8, 2.2, 138.2, 19.2), put(-18.8, 110.8, 7.8, -17.4, 136.8, 19.2), put(2.2, 108.9, 10.9, 3.8, 139.2, 12.2), put(2.2, 108.9, 21.1, 3.8, 139.2, 23.4), put(2.2, 108.9, 12.2, 3.8, 111.6, 21.1), put(2.2, 137.4, 12.2, 3.8, 139.2, 21.1), put(-1.0, 109.4, 20.6, 2.2, 138.2, 22.0)], part);
  for (const s of [117.6, 131.0]) add(r.cyl([-12.6, s, 19.9], [0, 0, 1], 2.2, 1.5, "nylon", { density: -1.1 }), part);
  for (const [k, [t, s]] of holes.entries()) {
    const up1 = k ? 1 : -1, near = k ? 109.4 : 138.2, far = k ? 98.9 : 148.5, at = (c0, c1) => [Math.min(c0, c1), Math.max(c0, c1)], [e0, e1] = at(near, far), [f0, f1] = at(far, far + up1 * 1.0);
    add([put(-2.6, e0, 8.6, -1.4, e1, 20.4), put(-13.0, e0, 0.3, -11.8, e1, 13.0), put(-11.8, f0, 0.3, -2.6, f1, 10.0), r.tube([t, s, 4.2], [0, 0, 1], 3.3, 2.15, 8.0, "nylon", { density: 1.1 }), put(-11.8, e0, 0.3, t - 3.4, e1, 1.8)], part);
    add([r.tube([t, s, (8.4 - T - 1.6) / 2], [0, 0, 1], 2.05, 1.3, 8.4 + T + 1.6, "brass"), r.cyl([t, s, 8.7], [0, 0, 1], 2.4, 0.7, "brass"), r.tube([t, s, -T - 1.6], [0, 0, 1], 3.4, 1.3, 0.9, "brass")], part);
  }
  const tilt = (-15.4 * Math.PI) / 180, u = [Math.cos(tilt), Math.sin(tilt), 0], v = [-Math.sin(tilt), Math.cos(tilt), 0];
  const e = [0.612, 0.791, 0], w = [-0.791, 0.612, 0];
  add([r.box([4.3, 120.6, 16.4], [4.0, 18.0, 7.9], "nylon", { u, v, density: 1.1 }), r.box([5.45, 132.9, 16.8], [3.2, 6.6, 7.4], "nylon", { u: e, v: w, density: 1.1 }), r.box([1.2, 122.4, 16.0], [2.2, 19.0, 7.6], "nylon", { u, v }), r.cyl([-0.4, 124.0, 13.6], [0, 0, 1], 1.5, 12.0, "nylon"), r.box([-3.9, 124.4, 13.6], [5.0, 3.4, 4.6], "nylon")], part);
  add([r.coil([-3.4, 123.6, 13.6], [1, 0, 0], 1.3, 6.4, 8, 0.2, "steel"), r.strip([[-7.6, 114.6, 13.6], [-7.0, 123.6, 13.6], [-9.4, 132.6, 13.6]], [0, 0, 1], 5.4, 0.8, "copper"), r.cyl([-9.0, 131.4, 13.6], [1, 0, 0], 1.7, 1.2, "nickel")], part);
  for (const [k, q] of H.SW1.entries()) {
    const o = r.at(-10.4, k ? 119.8 : 131.0, 13.6), into = f.at(X(225.6), q[1], 12.6);
    add([f.span([q[0] - 1.1, q[1] - 0.4, -T - 1.8], [q[0] + 1.1, q[1] + 0.4, 10.4], "brass"), f.span([q[0] - 1.1, q[1] - 0.4, 10.4], [X(225.6), q[1] + 0.4, 14.8], "brass"), p.strip([into, o], f.dir([0, 0, 1]), 4.4, 0.8, "brass")], part);
    const w = [X(225.0) - REAR.at[0], q[1] - REAR.at[1]], s = w[0] * REAR.up[0] + w[1] * REAR.up[1];
    add(r.span([-18.75, s - 0.9, 10.2], [-17.45, s + 0.9, 15.0], "nylon", { density: -1.1 }), part);
  }
}

function inlet(f, add) {
  const part = "analog-inlet", r = rear(f), D = { density: 1.15 }, put = (t0, s0, h0, t1, s1, h1) => r.span([t0, s0, h0], [t1, s1, h1], "plastic", D), c = [73.7, 17.4], x = [1, 0, 0];
  const shroud = (t0, t1, wide, tall, cut, low, wall) => {
    const mid = (t0 + t1) / 2, len = t1 - t0, n = Math.SQRT1_2, slant = (s, e, k) => r.box([mid, c[0] + s * (wide - k / 2 - (wall * n) / 2), c[1] + e * (tall - k / 2 - (wall * n) / 2)], [len, k * Math.SQRT2, wall], "plastic", { u: [1, 0, 0], v: [0, s * n, -e * n], ...D });
    return [put(t0, c[0] - wide + low, c[1] - tall, t1, c[0] + wide - low, c[1] - tall + wall), put(t0, c[0] - wide + cut, c[1] + tall - wall, t1, c[0] + wide - cut, c[1] + tall), ...[-1, 1].flatMap((s) => [put(t0, Math.min(c[0] + s * wide, c[0] + s * (wide - wall)), c[1] - tall + Math.max(low, wall), t1, Math.max(c[0] + s * wide, c[0] + s * (wide - wall)), c[1] + tall - cut), slant(s, 1, cut), ...(low ? [slant(s, -1, low)] : [])])];
  };
  add([...shroud(-21.6, 0.0, 14.2, 11.0, 5.2, 0, 1.8), ...shroud(2.4, 6.0, 15.3, 11.6, 5.0, 3.2, 3.2), put(-21.6, c[0] - 12.4, c[1] - 9.2, -15.6, c[0] + 12.4, c[1] + 5.0), put(-21.6, c[0] - 8.4, c[1] + 5.0, -15.6, c[0] + 8.4, c[1] + 9.2)], part);
  add([put(0.0, c[0] - 12.4, 2.4, 2.4, c[0] + 12.4, c[1] - 9.2), put(0.0, c[0] - 12.4, c[1] + 9.2, 2.4, c[0] + 12.4, 31.4), ...[-1, 1].flatMap((s) => Array.from({ length: 14 }, (_, k) => { const e = [c[0] + s * (12.4 + k * 0.9), c[0] + s * (13.3 + k * 0.9)]; return put(0.0, Math.min(...e), 2.4, 2.4, Math.max(...e), 31.4 - (k + 0.5) * 0.737); }))], part);
  for (const s of [-1, 1]) add(r.cyl([1.2, c[0] + s * 20.0, c[1] + 1.4], x, 1.7, 2.42, "plastic", { density: -1.15 }), part);
  for (const [s, h, root, t] of [[c[0] + 6.95, c[1] - 2.6, 79.9, -15.14], [c[0] - 6.95, c[1] - 2.6, 65.62, -14.92]]) add([r.box([-9.8, s, h], [18.4, 2.0, 4.0], "brass"), r.span([t - 1.05, root - 0.4, -T - 1.8], [t + 1.05, root + 0.4, h - 2.0], "brass")], part);
  add([r.box([-9.1, c[0] + 0.3, c[1] + 2.0], [22.0, 2.0, 4.0], "brass"), r.strip([[-19.7, c[0] + 0.3, c[1] + 2.0], [-24.4, c[0] + 0.3, c[1] + 2.0]], [0, 0, 1], 3.6, 0.8, "brass")], part);
  for (const [x0, y0, a0, b0, a1, b1] of [[236.7, -100.9, 227.2, -104.6, 239.8, -96.0], [241.0, -140.5, 231.4, -145.2, 244.4, -136.6]]) { const a = X(x0), b = Y(y0); add([f.span([X(a0), Y(b0), 0.2], [X(a1), Y(b1), 3.0], "plastic", D), f.cyl([a, b, 1.6], [0, 0, 1], 1.75, 2.86, "plastic", { density: -1.15 }), f.tube([a, b, 0.2], [0, 0, 1], 1.7, 1.0, T + 6.6, "brass"), f.tube([a, b, 3.5], [0, 0, 1], 2.9, 1.0, 0.9, "brass"), f.tube([a, b, -T - 1.4], [0, 0, 1], 2.8, 1.0, 0.8, "brass")], part); }
}

function fuse(f, add) {
  const part = "analog-fuse", a = H.F1[0][0], y = [0, 1, 0], m = (H.F1[0][1] + H.F1[3][1]) / 2, h = 6.6;
  add([f.tube([a, m, h], y, 2.55, 2.0, 18.6, "glass"), ...[-1, 1].map((s) => f.tube([a, m + s * 7.6, h], y, 2.7, 2.5, 5.0, "nickel")), ...[-1, 1].map((s) => f.cyl([a, m + s * 9.95, h], y, 2.5, 0.35, "nickel")), f.wire([[a, m - 9.6, h - 0.3], [a + 0.25, m - 4, h - 0.1], [a - 0.2, m, h + 0.2], [a + 0.25, m + 4, h], [a, m + 9.6, h + 0.3]], 0.1, "copper")], part);
  for (const pair of [[H.F1[0], H.F1[1]], [H.F1[2], H.F1[3]]]) {
    const b = (pair[0][1] + pair[1][1]) / 2;
    add([f.span([a - 2.6, b - 2.4, 1.6], [a + 2.6, b + 2.4, 2.1], "brass"), ...[-1, 1].flatMap((s) => [f.strip([[a + s * 2.6, b, 1.9], [a + s * 3.4, b, 6.6], [a + s * 2.5, b, 9.0], [a + s * 3.3, b, 10.2]], y, 4.8, 0.45, "brass")]), ...pair.map((q) => f.span([q[0] - 0.9, q[1] - 0.35, -T - 1.7], [q[0] + 0.9, q[1] + 0.35, 1.7], "brass"))], part);
  }
}

function sockets(f, add) {
  const part = "analog-headers", solder = "analog-solder", up = [0, 0, 1], [j0] = H.J4, top = H.J2[0];
  header(f, add, part, solder, { a: j0[0], b: j0[1], spots: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10], step: 3.96, along: [1, 0, 0], lock: -1, thick: T, plated: false });
  header(f, add, part, solder, { a: top[0], b: top[1], spots: [0, 1, 2, 4, 5, 6, 7, 8], step: 3.96, along: [0, -1, 0], lock: -1, thick: T, plated: false });
  const a = X(73.75), pins = [0, 1, 2, 3].map((k) => Y(37.6 + 6.72 * k)), b0 = pins[0] - 4.2, b1 = pins[3] + 4.2;
  add([f.span([a - 4.4, b0, 0.2], [a + 4.4, b1, 5.0], "nylon", { density: 1 }), f.span([a - 4.4, b0, 5.0], [a - 3.5, b1, 18.4], "nylon"), f.span([a + 3.5, b0, 5.0], [a + 4.4, b1, 18.4], "nylon"), ...[b0, ...pins.slice(0, 3).map((q) => q + 2.9), b1 - 0.95].map((b) => f.span([a - 3.5, b, 5.0], [a + 3.5, b + 0.95, 18.4], "nylon")), f.span([a - 1.6, b0 - 3.4, 0.2], [a + 2.6, b0, 3.0], "nylon")], part);
  add(f.group(pins.map((b) => f.cyl([a, b, (13.0 - T - 1.8) / 2], up, 1.17, 13.0 + T + 1.8, "brass")), "brass"), part);
  add(f.group(pins.flatMap((b) => [f.cone([a, b, -T - 0.8], up, [1.32, 2.2], 1.6, "solder", { inner: 1.17, inner2: 1.17, density: 0.7 })]), "solder"), solder);
  return { a, pins };
}

function behind(f, add) {
  const part = "analog-sheet", low = -T - 5.0, sheet = [[187.6, 89.7], [20.5, 89.5], [18.7, 87.9], [19.4, 76.1], [9.4, 75.2], [8.8, 3.1], [17.0, 3.1], [16.7, -31.0], [8.8, -33.1], [8.8, -107.1], [16.9, -107.7], [17.2, -156.1], [8.8, -158.3], [8.8, -174.0], [24.6, -190.8], [74.5, -191.4], [74.4, -185.7], [96.9, -185.4], [98.6, -191.4], [153.5, -191.8], [154.0, -186.8], [176.7, -186.7], [178.0, -192.0], [226.9, -192.2], [230.9, -191.0], [230.6, -159.3], [249.9, -156.7], [242.2, -83.8], [222.4, -85.0], [216.8, -33.4], [235.8, -31.0], [237.2, -27.2], [231.1, 24.4], [219.4, 45.7], [207.8, 45.0], [207.0, 59.4]].map(([x, y]) => XY(x, y));
  const holes = [[191.7, 35.1, 4.4], [186.95, 13.7, 4.4], [80.35, 69.4, 4.4], [59.8, -41.5, 4.4], [71.2, -72.4, 4.4], [53.0, -121.9, 24.6], [31.0, 79.0, 1.7], [143.7, 73.3, 1.7], [46.9, -166.3, 1.7], [209.2, -173.7, 1.7]];
  add(f.sheet([sheet, ...holes.map(([x, y, r]) => ring(X(x), Y(y), r, r > 9 ? 40 : 18))], low - 0.35, low, "polyester", { density: 1.2 }), part);
  for (const [x0, y0, x1, y1] of [[68.9, 38.8, 94.2, 64.2], [195.6, -5.2, 221.8, 20.4], [205.8, -178.2, 231.4, -152.0]]) add(f.span([X(x0), Y(y0), low], [X(x1), Y(y1), -T - 2.1], "foam", { density: 2 }), part);
  for (const [x, y] of [[31.0, 79.0], [143.7, 73.3], [46.9, -166.3], [209.2, -173.7]]) add([f.cyl([X(x), Y(y), low - 0.75], [0, 0, 1], 3.6, 0.8, "nylon"), f.cyl([X(x), Y(y), (low - 0.35 + 3.0) / 2], [0, 0, 1], 1.45, 3.0 - low + 0.35, "nylon"), f.cone([X(x), Y(y), 1.4], [0, 0, 1], [2.1, 0.8], 2.8, "nylon")], part);
}

function groundPlates(f, add) {
  const part = "analog-ground", z = [0, 0, 1];
  add([f.box([X(243.8), Y(-174.2), -T - 0.55], [20.6, 25.0, 0.8], "steel", { u: [0.9998, -0.02, 0], v: [0.02, 0.9998, 0] }), f.box([X(231.2), Y(-54.4), -T - 0.55], [16.0, 17.6, 0.8], "steel")], part);
  add(f.cyl([X(234.8), Y(-51.0), -T - 0.55], z, 2.3, 0.82, "steel", { density: -1 }), part);
  for (const [x, y] of [[241.6, -168.5], [242.6, -179.0]]) { add(f.cyl([X(x), Y(y), -T - 0.55], z, 1.7, 0.82, "steel", { density: -1 }), part); add(p.screw(f.at(X(x), Y(y), -T - 0.95), f.dir(z), { headR: 3.1, headH: 2.2, shankR: 1.38, length: 9.5, pitch: 0.794 }), part); }
}

function boardWires(f, add, tags) {
  const part = "analog-wires", [j0, j1] = H.J3, path = [[113.4, -34.8, 5.0], [108.2, -34.0, 10.4], [103.0, -31.2, 15.4], [95.0, -31.3, 17.2], [86.0, -33.6, 16.8], [79.6, -36.8, 14.4], [73.5, -42.0, 10.4], [67.9, -47.0, 9.2], [61.0, -52.7, 8.4], [55.6, -59.5, 6.8], [53.3, -70.0, 6.0], [52.3, -79.0, 6.6], [52.4, -87.0, 7.6], [53.2, -93.4, 10.6]].map(([x, y, h]) => [X(x), Y(y), h]);
  const lay = (phase) => { const out = []; path.forEach((q, i) => { const n = path[Math.min(i + 1, path.length - 1)], b = path[Math.max(i - 1, 0)], d = [n[0] - b[0], n[1] - b[1]], L = Math.hypot(...d), s = [-d[1] / L, d[0] / L]; const w = i * 1.9 + phase; out.push([q[0] + s[0] * Math.cos(w) * 0.95, q[1] + s[1] * Math.cos(w) * 0.95, q[2] + Math.sin(w) * 0.95]); }); return out; };
  [0, Math.PI].forEach((ph, i) => { const j = i ? j1 : j0, t = tags[i ? 1 : 0], line = lay(ph); add(f.wire([[...j, -T - 1.3], [...j, 2.6]], 0.24, "copper"), part); add(f.wire([[...j, 1.8], ...line, [t[0] + (i ? -0.6 : 0.6), t[1] + 2.4, 12.0], [t[0], t[1] + 0.2, 11.4]], 0.24, "copper", { smooth: true, tension: 0.6, sheath: { r: 0.85, material: "pvc" }, limp: true }), part); });
  add(f.sphere([...tags[0], 11.4], 0.9, "solder", { density: 0.7 }), part); add(f.sphere([...tags[1], 11.4], 0.9, "solder", { density: 0.7 }), part);
}

function copperSide(f, add) {
  const part = "analog-copper", h = -T - 0.02;
  add(f.group(DATA.tracks.map(([w, q]) => f.track(q.map(([a, b]) => [a, b, h]), w, "copper")), "copper"), part);
  add(DATA.pours.map(([a0, b0, a1, b1]) => f.span([a0, b0, h - 0.02], [a1, b1, h + 0.02], "copper")), part);
  add(f.sheet([DATA.ground, ...DATA.bores.filter(([a, b]) => inside(DATA.ground, a, b)).map(([a, b, r]) => ring(a, b, r + 0.6, 20))], h - 0.05, h + 0.05, "copper", { density: 0.4 }), part);
}

const inside = (loop, a, b) => loop.reduce((s, q, i) => { const v = loop[(i + 1) % loop.length]; return (q[1] > b) !== (v[1] > b) && a < ((v[0] - q[0]) * (b - q[1])) / (v[1] - q[1]) + q[0] ? !s : s; }, false);

const spread = (table) => Object.fromEntries(Object.entries(table).flatMap(([r, names]) => names.map((n) => [n, +r])));
const DRILL = spread({ 1.5: ["B1"], 1.25: ["SW1"], 1.2: ["J5", "HS3", "HS5", "HS20", "HS21", "HS11"], 1.1: ["T2post"], 1.0: ["F1", "T1slot", "T3a"], 0.9: ["CR1", "T1", "J2", "R53", "R54", "CR20", "CR21", "CR5", "T2", "Q3", "Q11", "LF2"], 0.8: ["L2", "L3", "J4", "R55", "R56", "T3b", "R7", "LF1"], 0.7: ["C1", "C2"] });
const PIN = spread({ 0.75: ["HS3", "HS5", "HS20", "HS21", "HS11", "SW1", "J5"], 0.6: ["B1", "F1", "T2post", "T1slot", "CR1", "CR20", "CR21", "CR5", "R53", "R54"], 0.5: ["T1", "T3a", "T3b", "LF1", "LF2", "T2", "Q3", "Q11", "Q8", "R55", "R56"], 0.42: ["C1", "C2", "C24", "C25", "C26", "C29", "C31", "C35", "C36", "L1", "L2", "L3", "L6", "L8", "R7", "R14", "R39"] });
const SIZES = { 1.9: ["T1slot", "HS3", "HS5", "HS20", "HS21", "HS11", "CR20", "CR21", "CR5", "R7", "T2post", "T3a", "T3b", "LF1", "LF2", "SW1", "J5", "F1", "B1", "CR1", "T2"], 1.5: ["C1", "C2", "L1", "L2", "L3", "L6", "L8", "R53", "R54", "R55", "R56", "Q3", "Q11", "C35", "C36", "C24", "C25", "C26", "C29", "C31"] };

const blankPin = (n, k) => n === "T1" && !LIVE.includes(k);
const chipPins = () => Object.values(DATA.dips).flatMap((d) => Array.from({ length: d.pins }, (_, i) => [d.at[0] + (i < d.pins / 2 ? -3.81 : 3.81), d.at[1] + ((i % (d.pins / 2)) - (d.pins / 2 - 1) / 2) * 2.54]));

function drill(f, add, foot) {
  const spots = [...DATA.bores.filter((q) => q[2] <= 3), ...foot.map((q, i) => [...q, i < 2 ? 1.1 : 0.8]), ...chipPins().map((q) => [...q, 0.6]), ...[0, 1, 2, 3].map((k) => [X(73.75), Y(37.6 + 6.72 * k), 1.3])];
  for (const [n, list] of Object.entries(H)) if (!["U1", "U2", "U3", "J1top"].includes(n)) for (const q of list) spots.push([...q, DRILL[n] ?? 0.6]);
  add(f.group(spots.map(([a, b, r]) => f.cyl([a, b, -T / 2], [0, 0, 1], r, T + 0.02, "pcb", { density: -1 })), "pcb"), "analog-board");
}

function joints(f, add, foot) {
  const size = spread(SIZES), skip = new Set(["U1", "U2", "U3", "J4", "J2", "J1top"]), out = [], up = [0, 0, 1];
  const blob = (q, r, pin) => out.push(f.cone([q[0], q[1], -T - 0.6], up, [pin + 0.14, Math.max(r, pin + 0.5)], 1.2, "solder", { inner: pin, inner2: pin, density: 0.72 }));
  for (const [n, list] of Object.entries(H)) if (!skip.has(n)) for (const [k, q] of list.entries()) {
    if (blankPin(n, k)) out.push(f.cone([q[0], q[1], -T - 0.5], up, [1.0, 1.7], 1.0, "solder", { inner: 0.92, inner2: 0.92, density: 0.7 }));
    else blob(q, size[n] ?? 1.15, PIN[n] ?? 0.32);
  }
  for (const [i, q] of foot.entries()) blob(q, i < 2 ? 1.7 : 1.3, i < 2 ? 0.7 : 0.5);
  add(f.group(out, "solder"), "analog-solder");
}

export function build(add, place) {
  const f = boardFrame(place), marks = {};
  add(f.sheet([DATA.outline, ...DATA.bores.filter((q) => q[2] > 3).map(([a, b, r]) => ring(a, b, r, 28))], -T, 0, "pcb"), "analog-board");
  copperSide(f, add);
  flyback(f, add); powerTransformer(f, add); driverTransformer(f, add); mainsFilters(f, add); coils(f, add); heatSinks(f, add);
  smallTransistors(f, add); capacitors(f, add); resistors(f, add); diodes(f, add); chips(f, add); controls(f, add);
  const foot = brightness(f, add), tags = speaker(f, add);
  battery(f, add); powerSwitch(f, add); inlet(f, add); fuse(f, add); sockets(f, add); behind(f, add); groundPlates(f, add); boardWires(f, add, tags); drill(f, add, foot); joints(f, add, foot);
  for (const [n, list] of Object.entries(H)) list.forEach((q, i) => { marks[`analog.${n}.${i + 1}`] = f.at(q[0], q[1], 0); });
  marks["analog.corner"] = f.at(0, 0, -T);
  marks["analog.brightness"] = f.at(X(-3.7), Y(-180.2), 18.4);
  marks["analog.speaker"] = f.at(...XY(54.0, -120.0), 0);
  const r = rear(f);
  marks["analog.switch"] = r.at(3.8, 124.0, 17.2); marks["analog.inlet"] = r.at(2.4, 73.7, 17.4); marks["analog.battery"] = r.at(0.4, 187.0, 13.4); marks["analog.flyback"] = f.at(...XY(161.8, 51.65), 53.0);
  return { marks };
}

export const PLUGS = (place) => {
  const f = boardFrame(place), r = rear(f), out = f.dir([0, 0, 1]), [j0] = H.J4, top = H.J2[0];
  return {
    "analog.logic": { at: f.at(j0[0] + 5 * 3.96, j0[1], 14.0), out, wires: 10, pitch: 3.96, along: f.dir([1, 0, 0]) },
    "analog.tube": { at: f.at(top[0], top[1] - 4 * 3.96, 14.0), out, wires: 8, pitch: 3.96, along: f.dir([0, -1, 0]) },
    "analog.yoke": { at: f.at(X(73.75), Y(37.6 + 1.5 * 6.72), 18.4), out, wires: 4, pitch: 6.72, along: f.dir([0, 1, 0]) },
    "analog.anode": { at: f.at(...XY(154.4, 32.2), 52.9), out: f.dir([-1, 0, 0]), wires: 1, radius: 2.1 },
    "analog.earth": { at: r.at(-24.6, 73.7, 19.4), out: r.dir([-1, 0, 0]), wires: 1, radius: 1.25 },
    "analog.inlet": { at: r.at(2.4, 73.7, 17.4), out: r.dir([1, 0, 0]), wires: 3 },
  };
};
