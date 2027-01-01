import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beamArcOf } from "../../kit/beam.mjs";

const D = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "drive.json"), "utf8"));
const RAD = Math.PI / 180, round = (v, k = 1000) => Math.round(v * k) / k;

const part = (id, label, material) => ({ id: `drive-${id}`, assembly: "drive", label, material });
export const PARTS = [
  part("carrier", "Drive carrier: one folded steel sheet with a pressed cone, two spring fingers, four recessed pads with M3 screws and two flanges, lined with a black plastic sheet on five rivets", "steel"),
  part("chassis", "Drive chassis: aluminium die casting that holds the spindle, the posts and the guide rod", "aluminium"),
  part("sides", "Side plates: two bent steel plates with feet, guide slots and screw holes", "steel"),
  part("slide", "Slide plate: steel, runs 11 mm to and fro on four posts; its slanted edges lift the disk holder", "steel"),
  part("holder", "Disk holder: steel cradle on four rollers, lowered onto the disk", "steel"),
  part("levers", "Loading levers: six steel levers on brass-plated rivets that pull the disk in, open its shutter and hold it", "steel"),
  part("springs", "Springs: the long loading spring, two lever springs and two that pull the holder down", "steel"),
  part("lifter", "Head lifter: black plastic frame that raises the upper head when the disk leaves", "plastic"),
  part("carriage", "Head carriage: glass-filled plastic frame and upper arm on a copper alloy leaf hinge", "fibreglass"),
  part("heads", "Heads: two ferrite read and write heads, one on each side of the disk, with their coils and steel shields", "ferrite"),
  part("stepper", "Stepping motor: Sony LA20, moves the heads ten tracks a turn with its 3 mm lead screw", "steel"),
  part("bracket", "Stepper bracket: aluminium casting with the lead screw's front bearing, and the 3 mm steel guide rod", "aluminium"),
  part("spindle", "Spindle: steel hub plate with a magnet sheet, the sprung drive pin and the shaft in two bearings", "steel"),
  part("motor", "Disk motor: ring magnet above the board, six flat coils under it and two steel plates", "ferrite"),
  part("eject", "Eject motor: Omron R2DG-31, standing on its housing beside its small board", "steel"),
  part("gears", "Eject gears: a brass pinion and four plastic wheels, about 155 to 1, and the steel crank that pushes the slide plate", "nylon"),
  part("housing", "Eject housing: black plastic with a steel cover, screwed to the right side plate", "plastic"),
  part("board", "Drive board: Sony FC-20, one board under the whole drive", "pcb"),
  part("chips", "Drive chips: Sony CX23077, CX20185 and CX20174 below, the spindle driver HA13421 above", "plastic"),
  part("small", "Small parts: 74 resistors and jumpers, 27 ceramic capacitors and 11 transistors and diodes underneath, five electrolytic capacitors and five other parts on top", "ceramic"),
  part("plugs", "Drive sockets: the 20-pin header for the ribbon cable and five small sockets", "brass"),
  part("sensors", "Sensors: the track zero light barrier and two microswitches that feel the disk and its write protection", "plastic"),
  part("wires", "Drive wires: two head flexes, the motor and sensor leads", "copper"),
  part("screws", "Drive screws: 2.6 mm screws with their washers", "steel"),
  part("disk", "Disk case: 90 by 94 by 3.3 mm, two plastic halves with liners and the write protect slide", "plastic"),
  part("film", "Magnetic disk: 86 mm across and 0.08 mm thick", "polyester"),
  part("hub", "Disk hub: steel, with the square centre hole and the oblong drive hole", "steel"),
  part("shutter", "Disk shutter: thin folded steel, held open by the drive, with its wire spring", "steel"),
];

const spun = ([u, v], [cu, cv], deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), a = u - cu, b = v - cv; return [cu + a * c - b * s, cv + a * s + b * c]; };
const ring = (cx, cy, r, n = 36, from = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(from + (2 * Math.PI * i) / n), cy + r * Math.sin(from + (2 * Math.PI * i) / n)]);
const rect = (u0, v0, u1, v1, r = 0, n = 4) => {
  if (!r) return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const out = [];
  for (const [cu, cv, q] of [[u1 - r, v1 - r, 0], [u0 + r, v1 - r, 1], [u0 + r, v0 + r, 2], [u1 - r, v0 + r, 3]]) for (let i = 0; i <= n; i++) { const t = ((q + i / n) * Math.PI) / 2; out.push([cu + r * Math.cos(t), cv + r * Math.sin(t)]); }
  return out;
};
const stadium = (u0, u1, v, r) => [...Array.from({ length: 9 }, (_, i) => { const t = (-90 + i * 22.5) * RAD; return [u1 - r + r * Math.cos(t), v + r * Math.sin(t)]; }), ...Array.from({ length: 9 }, (_, i) => { const t = (90 + i * 22.5) * RAD; return [u0 + r + r * Math.cos(t), v + r * Math.sin(t)]; })];
const hull = (points) => {
  const list = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), side = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (all) => { const out = []; for (const q of all) { while (out.length > 1 && side(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop(); out.push(q); } out.pop(); return out; };
  return [...half(list), ...half(list.reverse())];
};
const loopsOf = (shape) => (Array.isArray(shape[0][0]) ? shape : [shape]);

const STATES = { loaded: D.state, up: D.state.up };

function frames(place, p, state) {
  const { back: U, across: V, up: W } = place.axes.drive, corner = place.drive, S = STATES[state];
  const world = ([u, v, w]) => corner.map((c, i) => c + u * U[i] + v * V[i] + w * W[i]);
  const heading = ([a, b, c]) => U.map((q, i) => a * q + b * V[i] + c * W[i]);
  const make = ({ shift = [0, 0, 0], pivot = [0, 0], turn = 0 } = {}) => {
    const move = ([u, v, w]) => { const [a, b] = turn ? spun([u, v], pivot, turn) : [u, v]; return [a + shift[0], b + shift[1], w + shift[2]]; };
    const face = ([a, b, c]) => { const [x, y] = turn ? spun([a, b], [0, 0], turn) : [a, b]; return [x, y, c]; };
    const f = { move, turn, shift };
    f.pt = (q) => world(move(q)).map((v) => round(v));
    f.dir = (q) => { const d = heading(face(q)), n = Math.hypot(...d); return d.map((v) => round(v / n, 1e6)); };
    const UP = f.dir([0, 0, 1]), BACK = f.dir([1, 0, 0]), ACROSS = f.dir([0, 1, 0]);
    f.box = (u0, u1, v0, v1, w0, w1, material, extra = {}) => p.box(f.pt([(u0 + u1) / 2, (v0 + v1) / 2, (w0 + w1) / 2]), [round(Math.abs(u1 - u0)), round(Math.abs(v1 - v0)), round(Math.abs(w1 - w0))], material, { u: BACK, v: ACROSS, ...extra });
    f.bar = (at, size, a, b, material, extra = {}) => p.box(f.pt(at), size.map((c) => round(c)), material, { u: f.dir(a), v: f.dir(b), ...extra });
    f.post = (u, v, w0, w1, r, material, extra) => p.cyl(f.pt([u, v, (w0 + w1) / 2]), UP, r, round(Math.abs(w1 - w0)), material, extra);
    f.pipe = (u, v, w0, w1, r, inner, material, extra) => p.tube(f.pt([u, v, (w0 + w1) / 2]), UP, r, inner, round(Math.abs(w1 - w0)), material, extra);
    f.taper = (u, v, w0, w1, r0, r1, material, extra) => p.cone(f.pt([u, v, (w0 + w1) / 2]), UP, [r0, r1], round(w1 - w0), material, extra);
    f.rod = (a, b, r, material, extra) => { const x = f.pt(a), y = f.pt(b), d = y.map((c, i) => c - x[i]), l = Math.hypot(...d); return p.cyl(x.map((c, i) => round((c + y[i]) / 2)), d.map((c) => round(c / l, 1e6)), r, round(l), material, extra); };
    f.hose = (a, b, r, inner, material, extra) => { const x = f.pt(a), y = f.pt(b), d = y.map((c, i) => c - x[i]), l = Math.hypot(...d); return p.tube(x.map((c, i) => round((c + y[i]) / 2)), d.map((c) => round(c / l, 1e6)), r, inner, round(l), material, extra); };
    f.wire = (points, r, material, extra) => p.wire(points.map(f.pt), r, material, extra);
    f.strip = (points, axis, width, thick, material, extra) => p.strip(points.map(f.pt), f.dir(axis), width, thick, material, extra);
    f.coil = (a, b, r, turns, wire, material, extra) => { const x = f.pt(a), y = f.pt(b), d = y.map((c, i) => c - x[i]), l = Math.hypot(...d); return p.coil(x.map((c, i) => round((c + y[i]) / 2)), d.map((c) => round(c / l, 1e6)), r, round(l), turns, wire, material, extra); };
    f.around = (at, axis, count, of, material, extra) => p.array(f.dir(axis), count, of, material, { at: f.pt(at), ...extra });
    f.wall = (shape, v0, v1, material, extra = {}) => p.outline(loopsOf(shape).map((loop) => loop.map(([u, w]) => { const [x, , z] = world(move([u, 0, w])); return [round(x), round(-z)]; })), round(Math.abs(v1 - v0)), material, { view: "side", z: round(world(move([0, (v0 + v1) / 2, 0]))[1]), smooth: false, ...extra });
    f.sheet = (shape, w0, w1, material, { lean = 0, ...extra } = {}) => {
      const loops = loopsOf(shape), mid = (w0 + w1) / 2, flat = loops.map((loop) => loop.map(([u, v]) => { const [x, y] = world(move([u, v, mid])); return [round(x), round(y)]; }));
      const xs = loops[0].map(([u, v]) => move([u, v, mid])), lo = Math.min(...xs.map((q) => q[0])) - 0.4, hi = Math.max(...xs.map((q) => q[0])) + 0.4, a = w0 + shift[2], b = w1 + shift[2];
      const slab = [[lo, a], [hi, a], [hi, b], [lo, b]].map(([u, w]) => { const [x, , z] = world([u, 0, w + lean * (u - 75)]); return [x, z]; }), zs = slab.map((q) => q[1]), ys = flat[0].map((q) => q[1]);
      const z0 = Math.min(...zs), z1 = Math.max(...zs), y0 = Math.min(...ys) - 0.4, y1 = Math.max(...ys) + 0.4;
      return p.shell({ top: { outline: flat, depth: round(z1 - z0), from: round(z0), smooth: false, fillet: 0 }, side: { outline: [slab.map(([x, z]) => [round(x), round(-z)])], depth: round(y1 - y0), from: round(y0), smooth: false, fillet: 0 } }, 0, material, extra);
    };
    f.front = (shape, u0, u1, material, extra = {}) => {
      const loops = loopsOf(shape), mid = (u0 + u1) / 2, flat = loops.map((loop) => loop.map(([v, w]) => { const [, y, z] = world(move([mid, v, w])); return [round(y), round(-z)]; }));
      const ws = loops[0].map((q) => q[1]), lo = Math.min(...ws) - 0.4, hi = Math.max(...ws) + 0.4, slab = [[u0, lo], [u1, lo], [u1, hi], [u0, hi]].map(([u, w]) => { const [x, , z] = world(move([u, 0, w])); return [x, z]; }), xs = slab.map((q) => q[0]), ys = flat[0].map((q) => q[0]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys) - 0.4, y1 = Math.max(...ys) + 0.4;
      return p.shell({ front: { outline: flat, depth: round(x1 - x0), from: round(x0), smooth: false, fillet: 0 }, side: { outline: [slab.map(([x, z]) => [round(x), round(-z)])], depth: round(y1 - y0), from: round(y0), smooth: false, fillet: 0 } }, 0, material, extra);
    };
    f.arc = (a, b, r, inner, toward, half, material, extra = {}) => { const x = f.pt(a), y = f.pt(b), d = y.map((c, i) => c - x[i]), l = Math.hypot(...d), axis = d.map((c) => round(c / l, 1e6)), mid = beamArcOf(axis, f.dir(toward)) / RAD; return p.cone(x.map((c, i) => round((c + y[i]) / 2)), axis, [r, r], round(l), material, { inner, inner2: inner, arc: [round(mid - half), round(mid + half)], ...extra }); };
    f.bend = (u0, u1, v, w, r, t, [dv, dw], material, extra) => f.arc([u0, v, w], [u1, v, w], r, Math.max(0, r - t), [0, dv, dw], 45, material, extra);
    return f;
  };
  const base = make(), drop = S.holder, piv = (k) => D.levers.pivots[k];
  return {
    base, slide: make({ shift: [S.slide, 0, 0] }), holder: make({ shift: [0, 0, drop] }), link: make({ shift: [S.link, 0, drop] }),
    arm: make({ shift: [0, 0, drop], pivot: piv("R4"), turn: S.arm }), push: make({ shift: [0, 0, drop], pivot: piv("R6"), turn: S.pushLever }), shutter: make({ shift: [0, 0, drop], pivot: piv("R6"), turn: S.shutterLever }), catch: make({ shift: [0, 0, drop], pivot: piv("R5"), turn: S.catchLever }),
    make, world, drop, S,
  };
}

export const PLUGS = (place) => {
  const { back: U, across: V, up: W } = place.axes.drive, at = (u, v, w) => place.drive.map((c, i) => round(c + u * U[i] + v * V[i] + w * W[i]));
  const { u, first, pitch, pins, w } = D.cn1, mid = first - (pitch * (pins - 1)) / 2;
  return { "drive.ribbon": { at: at(u[1], mid, (w[0] + w[1]) / 2), out: U.map((c) => round(c, 1e5)), across: V.map((c) => round(c, 1e5)), pin1: at(u[1], first, D.cn1.rows[0]), pitch } };
};

export function build(add, place, { p }, { state = "loaded" } = {}) {
  const F = frames(place, p, state), b = F.base, put = (prims, id) => add(prims, `drive-${id}`), marks = {};
  const mark = (name, q, f = b) => { marks[`drive.${name}`] = f.pt(q); };
  const context = { p, D, F, b, put, mark };
  chassis(context); sides(context); slide(context); holder(context); levers(context); springs(context);
  spindle(context); carriage(context); stepper(context); eject(context); board(context); disk(context); carrier(context); wires(context);
  return { marks };
}

const without = (u0, u1, gaps) => {
  const out = [];
  let a = u0;
  for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0])) { if (g0 > a) out.push([a, Math.min(g0, u1)]); a = Math.max(a, g1); }
  if (a < u1) out.push([a, u1]);
  return out.filter(([p, q]) => q - p > 0.05);
};

function chassis({ D, b, put, mark }) {
  const c = D.casting, m = "aluminium", q = (x) => put(x, "chassis"), [f0, f1] = c.floor;
  q(b.sheet([...c.plate, ring(...c.rotor, 56), ...c.bosses.map(([u, v]) => ring(u, v, 1.26, 14))], c.under, c.top, m));
  for (const [u, v] of c.bosses) q(b.pipe(u, v, 4.4, c.under, 2.6, 1.26, m));
  q(b.wall(c.lug.profile, ...c.lug.v, m));
  for (const [u, v, r] of c.lug.holes) q(b.post(u, v, 4.4, 6.7, r, m, { density: -1 }));
  for (const [[u0, v0], [u1, v1]] of c.skirt) q(b.box(u0, u1, v0, v1, 4.4, c.under, m));
  { const [[u0, v0], [u1, v1], w0, w1] = c.ledge; q(b.box(u0, u1, v0, v1, w0, w1, m)); }
  for (const [[u0, v0], [u1, v1], holes] of c.ears) q(b.sheet([rect(u0, v0, u1, v1, 0.5, 2), ...holes.map((h) => ring(...h, 16))], 4.4, 7.6, m));
  { const [[u0, v0], [u1, v1], hole, w0, w1] = c.step; q(b.sheet([rect(u0, v0, u1, v1, 0.5, 2), ring(...hole, 16)], w0, w1, m)); }
  for (const [u, v, r, bore, top] of c.pads) q(b.pipe(u, v, f1, top, r, bore, m));
  q(b.sheet([...c.tray, ...c.trayholes.map((h) => ring(...h, 24))], f0, f1, m));
  for (const [[u0, v0], [u1, v1], top] of c.rims) q(b.box(u0, u1, v0, v1, f1, top, m));
  q(b.pipe(...c.tube.slice(0, 2), 7.6, c.tube[4], c.tube[2], c.tube[3], m));
  q(b.pipe(...c.stud.slice(0, 2), 7.6, 8.1, 2.1, 1.3, m));
  for (const [u0, u1] of c.rodseats) { q(b.box(u0, u1, 36.5, 39.6, f1, 8.5, m)); q(b.pipe((u0 + u1) / 2, 34.45, f1, 9.2, 2.0, 1.1, m)); }
  const P = D.posts;
  for (const [u, v] of P.front) { q(b.post(u, v, 0.4, 14.9, 1.65, "steel")); q(b.taper(u, v, 14.9, 15.35, 1.65, 1.3, "steel")); }
  for (const [u, v] of P.rear) { q(b.post(u, v, 0.4, 4.4, 1.75, "steel")); q(b.post(u, v, 4.4, 15.35, 2.4, "steel")); q(b.post(u, v, 15.35, 16.3, 1.72, "steel")); q(b.taper(u, v, 16.3, 17.3, 1.72, 0.55, "steel")); }
  for (const [u, v, r] of P.slide) { q(b.post(u, v, 6.6, 13.4, 1.25, "steel")); q(b.pipe(u, v, c.top, 11.9, r - 0.1, 1.25, "steel")); q(b.pipe(u, v, 11.9, 12.4, 2.9, 1.25, "nylon")); }
  mark("post front left", [13.5, 10, 15.35]); mark("post front right", [13.5, 90, 15.35]); mark("post rear left", [75.5, 10, 17.3]); mark("post rear right", [75.5, 90, 17.3]);
}

function sides({ D, b, put, mark }) {
  const W = D.walls, m = "steel", q = (x) => put(x, "sides"), hole = (r, u, w) => ring(u, w, r, 20), t = 1;
  for (const [side, plate, sign] of [["left", D.left, 1], ["right", D.right, -1]]) {
    const L = side === "left", v = (d) => (L ? d : 100 - d);
    q(b.sheet([...plate.flange, ...plate.round.map((h) => ring(...h, 30)), ...plate.slots.map(([u0, u1, c, r]) => stadium(u0 - r, u1 + r, c, r)), ...plate.holes.map((h) => ring(...h, 22))], 7.6, 8.6, m));
    const ends = L ? [3.0, 132.5] : [3.2, 130.5];
    for (const [u0, u1] of without(...ends, [[16.4, 25.2], [28.1, 33.6], [44, 54.4], [75.1, 93.3], [98.2, 103.4], [106.6, 114.9]])) q(b.bend(u0, u1, v(1.2), 7.4, 1.2, t, [-sign, 1], m));
    const mounts = W.mountHoles.map((u) => hole(W.mountR, u, 5)), slots = L ? W.holesLeft.map(([u, w, r]) => hole(r, u, w)) : W.slotsRight.map(([u0, u1, w0, w1]) => rect(u0, w0, u1, w1, 1.4));
    const near = (loop, a, z) => loop[0][0] > a && loop[0][0] < z;
    q(b.wall([W.front, ...mounts.filter((l) => near(l, 0, 75)), ...slots.filter((l) => near(l, 0, 75))], v(0), v(t), m));
    q(b.wall([L ? W.rearLeft : W.rearRight, ...mounts.filter((l) => near(l, 93, 150)), ...slots.filter((l) => near(l, 93, 150))], v(0), v(t), m));
    q(b.wall(W.ear, v(1), v(2), m));
    for (const u of W.mountHoles) q(b.hose([u, v(1), 5], [u, v(2.3), 5], 2.2, W.mountR, m));
    for (const u of W.feet) {
      const n = 14, half = Array.from({ length: n + 1 }, (_, i) => [u + W.footR * Math.cos((i / n) * Math.PI), W.footV + W.footR * Math.sin((i / n) * Math.PI)]), foot = [[u - W.footR, 0.2], [u + W.footR, 0.2], ...half];
      q(b.sheet([foot, ring(u, 3, 1.3, 20)].map((loop) => loop.map(([a, c]) => [a, v(c)])), 0, 1, m));
      q(b.pipe(u, v(3), 1, 2.6, 2.1, 1.3, m));
    }
    q(b.box(-0.1, 0.9, v(1), v(6), 0.1, 5.8, m));
    if (L) q(b.box(148.8, 149.8, v(1), v(5.6), 0.3, 6.6, m));
    mark(`mount ${side} front`, [21, v(0), 5]); mark(`mount ${side} rear`, [111, v(0), 5]); mark(`foot ${side} front`, [31, v(3), 0]); mark(`foot ${side} rear`, [101, v(3), 0]);
  }
  const r = D.bracketRear;
  q(b.sheet([r.top, ring(...r.hole, 18)], ...r.w, m));
  q(b.box(148.8, 149.8, 93.4, 99, 5, 15.7, m));
  q(b.post(...D.right.dome.slice(0, 2), 8.6, 8.95, D.right.dome[2], m));
}

function slide({ D, F, b, put, mark }) {
  const S = D.slide, f = F.slide, m = "steel", q = (x) => put(x, "slide"), { t, mid, side } = S;
  q(f.sheet([S.middle, ...S.slots.map(([u0, u1, v, r]) => stadium(u0, u1, v, r))], mid, mid + t, m));
  { const [u, v0, v1, top] = S.front; q(f.box(u, u + t, v0, v1, mid + t, top, m)); }
  q(f.box(16.8, 64.3, 14.4, 15.0, side, mid + t, m)); q(f.box(16.6, 83.2, 85.2, 85.8, side, mid + t, m));
  q(f.sheet([S.left, ...S.leftHoles.map((h) => ring(...h, 16))], side, side + t, m));
  q(f.sheet([S.right, ...S.rightCuts, ...S.rightHoles.map((h) => ring(...h, 16))], side, side + t, m));
  for (const [u, v] of S.bumps) q(f.post(u, v, 8.6, side, 1.6, m));
  q(f.wall(S.flangeLeft, 2.2, 3.0, m)); q(f.wall(S.flangeLeft2, 2.2, 3.0, m)); q(f.wall(S.flangeRight, 97.0, 97.8, m)); q(f.wall(S.flangeRight2, 97.0, 97.8, m));
  for (const [u0, u1] of [...without(10.1, 37.7, [[30, 35.5]]), [58.9, 96.9]]) q(f.bend(u0, u1, 3.0, side + t, t, t, [-1, -1], m));
  for (const [u0, u1] of [...without(9.2, 37.9, [[29.5, 35.5]]), ...without(58.9, 109.8, [[66.8, 73]])]) q(f.bend(u0, u1, 97.0, side + t, t, t, [1, -1], m));
  { const [u0, u1, v0, v1, top] = S.innerLip; q(f.box(u0, u1, v0, v1, side, top, m)); }
  { const [u0, u1, v0, v1, w0, w1] = S.topTab; q(f.box(u0, u1, v0, v1, w0, w1, m)); }
  { const [u0, u1, v0, v1, w0, w1] = S.innerTab; q(f.box(u0, u1, v0, v1, w0, w1, m)); }
  q(f.sheet(S.tongue, 24.3, 25.1, m));
  const T = S.tab;
  q(f.box(T.at, T.at + t, ...T.v, ...T.w, m));
  q(f.strip([[8.6, 97.4, 14.6], [7.6, 97.7, 14.6], [6.5, 98.9, 14.6], [5.4, 99.1, 14.6]], [0, 0, 1], 7.2, t, m));
  mark("eject tab", [T.at, T.v[1], 14], f);
}

function holder({ D, F, put, mark }) {
  const H = D.holder, f = F.holder, m = "steel", q = (x) => put(x, "holder"), [w0, w1] = H.w, [l0, l1] = H.lip, t = H.t;
  q(f.sheet([...H.plate, ...H.holes.map((h) => ring(...h, h[2] > 3 ? 40 : 18))], w0, w1, m));
  for (const [L, list, lips] of [[true, H.wallLeft, H.lipLeft], [false, H.wallRight, H.lipRight]]) {
    const v = (d) => (L ? d : 100 - d);
    for (const [u0, u1] of list) q(f.box(u0, u1, v(4.0), v(4.8), l0, w1, m)); for (const [u] of H.rollers) q(f.box(u - 3.6, u + 3.6, v(4.0), v(4.8), l0, w0 - 0.05, m));
    for (const [u0, u1] of lips) q(f.box(u0, u1, v(4.8), v(4.8 + H.lipDepth), l0, l1, m));
    q(f.bar([1.5, v(8.45), (w0 + w1) / 2 + 0.42], [2.2, 7.2, t], [-Math.cos(24 * RAD), 0, Math.sin(24 * RAD)], [0, 1, 0], m));
    q(f.bar([1.5, v(6.0), (l0 + l1) / 2 - 0.42], [2.2, 3.4, t], [-Math.cos(24 * RAD), 0, -Math.sin(24 * RAD)], [0, 1, 0], m));
    for (const [u, w] of H.rollers) { q(f.rod([u, v(4.0), w], [u, v(3.55), w], 2.7, m)); q(f.rod([u, v(3.55), w], [u, v(1.15), w], H.rollerR, m)); }
    q(f.box(48.3, 50.5, v(4.0), v(4.8), w1, 26.4, m)); q(f.box(48.3, 50.5, v(0.4), v(4.8), 26.4, 27.2, m)); q(f.box(48.3, 50.5, v(0.4), v(1.1), 25.2, 26.4, m));
  }
  for (const [u, v] of H.dimples) q(f.post(u, v, w0 - 0.3, w0, 0.95, m));
  { const [u0, u1, v0, v1, top] = H.rearHook; q(f.wall([rect(u0, w1, u1, top, 0.8, 3), ring((u0 + u1) / 2, 25.4, 0.55, 12)], v0, v1, m)); }
  for (const [u0, u1, v0, v1] of H.rib) for (const v of [v0, v1]) q(f.box(u0, u1, v - 0.25, v + 0.25, w1, w1 + 0.35, m));
  mark("holder front left dimple", [...H.dimples[0], w1], f); mark("holder front right dimple", [...H.dimples[1], w1], f); mark("holder rear tongue", [106.1, 27.65, w1], f);
}

function levers({ D, F, b, put, mark }) {
  const L = D.levers, m = "steel", q = (x) => put(x, "levers"), H = F.holder, piv = L.pivots;
  const rivet = (k, f, foot, head, shank = 1.5) => { const [u, v] = piv[k]; q(f.post(u, v, head - 0.7, head, L.rivetR[k], m)); q(f.post(u, v, foot, head - 0.7, shank, m)); };
  const A = L.arm, f = F.arm, cut = A.step + 0.4, low = [], high = [];
  A.outline.forEach(([u, v], i, all) => { const [n, k] = all[(i + 1) % all.length], side = v <= cut; (side ? low : high).push([u, v]); if (side !== k <= cut) { const s = (cut - v) / (k - v), c = [u + (n - u) * s, cut]; low.push(c); high.push(c); } });
  q(f.sheet([low, ring(...piv.R4, 1.5, 16)], ...A.w, m)); q(f.sheet([high, ring(...A.hole, 16)], A.w[0] + A.rise, A.w[1] + A.rise, m));
  { const us = low.filter(([, v]) => v > cut - 0.01).map(([u]) => u); q(f.box(Math.min(...us), Math.max(...us), cut - 0.8, cut, A.w[1], A.w[1] + A.rise, m)); }
  { const [u, v, r, , w1] = A.pinA; q(f.post(u, v, A.w[1], w1, r, m)); } { const [u, v, r, , w1] = A.pinB; q(f.post(u, v, A.w[1] + A.rise, w1, r, m)); }
  { const [[u0, u1], v] = A.finger; q(f.box(u0, u1, v - 0.4, v + 0.4, A.w[0], 25.2, m)); q(f.box(u0, u1, v + 0.4, v + 2.4, ...A.w, m)); } { const [u0, u1, v0, v1] = A.hook; q(f.box(u0, u1, v0, v1, A.w[0], 26.4, m)); }
  const K = L.link, l = F.link;
  q(l.sheet([K.outline, ...K.slots.map(([u0, u1, v, r]) => stadium(u0 - r, u1 + r, v, r)), ...K.holes.map((h) => ring(...h, 14))], ...K.w, m));
  const Q = L.slider;
  q(l.sheet([Q.outline, ...Q.holes.map((h) => ring(...h, 14)), ring(...piv.R1, 0.9, 16)], ...Q.w, m)); { const [u0, u1, v0, v1] = Q.foot; q(l.box(u0, u1, v0, v1, 20.6, Q.w[1], m)); } q(l.pipe(...piv.R1, 20.6, 21.6, 2.4, 0.9, m));
  const B = L.shutter, s = F.shutter;
  q(s.sheet([B.outline, ...B.slits, ring(...piv.R6, 1.5, 16)], ...B.w, m)); { const [u, v, r, w0, w1] = B.pin; q(s.post(u, v, w0, B.w[0], r, m)); q(s.post(u, v, B.w[1], w1, r * 0.95, m)); } { const [u, v, w] = B.hook; q(s.bar([u, v, (w + 27.4) / 2], [3.6, 0.7, 27.4 - w], [0.91, 0.42, 0], [-0.42, 0.91, 0], m)); q(s.rod([u - 0.147, v + 0.318, 26.4], [u + 0.147, v - 0.318, 26.4], 0.8, m, { density: -1 })); }
  const A2 = L.push, a = F.push;
  q(a.sheet([A2.outline, ring(...piv.R6, 1.5, 16)], ...A2.w, m)); { const [u, v, r, w0, w1] = A2.pin; q(a.post(u, v, w0, w1, r, m)); } q(a.sheet(A2.lap, ...A2.w, m)); q(a.strip(A2.guide.map(([u, v]) => [u, v, (A2.w[1] + A2.guideTop) / 2]), [0, 0, 1], A2.guideTop - A2.w[1], 0.6, m)); q(a.box(66.4, 68.7, 83.9, 88.0, ...A2.w, m)); q(a.sheet(A2.hook, 27.2, 27.9, m)); q(a.box(66.6, 67.2, 88.1, 91.4, A2.guideTop - 0.2, 27.2, m));
  const C = L.catch, c = F.catch;
  q(c.sheet([C.outline, ring(...piv.R5, 1.5, 16)], ...C.w, m)); { const [u, v, r, w0, w1] = C.pin; q(c.post(u, v, w0, C.w[0], r, m)); q(c.post(u, v, C.w[1], w1, 1.5, m)); } { const [u, v] = C.hook; q(c.box(u - 0.6, u, v - 0.6, v + 1.6, C.w[1], 27.4, m)); q(c.rod([u - 0.6, v + 0.4, 26.4], [u, v + 0.4, 26.4], 0.6, m, { density: -1 })); }
  rivet("R1", l, 21.6, 26.4, 0.9); rivet("R2", H, 21.85, 25.5); rivet("R3", H, 21.85, 25.5); rivet("R4", H, 21.85, 24.4); rivet("R5", H, 21.85, 24.2); rivet("R6", H, 21.85, 25.1);
  mark("rivet R3", [...piv.R3, 25.5], H); mark("rivet R4", [...piv.R4, 24.4], H); mark("rivet R5", [...piv.R5, 24.2], H); mark("rivet R6", [...piv.R6, 25.1], H); mark("rivet R1", [...piv.R1, 26.4], l);
  mark("arm pin front", [A.pinA[0], A.pinA[1], A.pinA[4]], f); mark("arm pin right", [A.pinB[0], A.pinB[1], A.pinB[4]], f); mark("shutter pin", [B.pin[0], B.pin[1], B.pin[4]], s);
}

function springs({ D, F, b, put }) {
  const S = D.springs, m = "steel", q = (x) => put(x, "springs"), H = F.holder;
  const len = (p, r) => Math.hypot(...p.map((c, i) => c - r[i])), way = (p, r) => { const l = len(p, r); return p.map((c, i) => (r[i] - c) / l); }, go = (p, e, s) => p.map((c, i) => c + e[i] * s);
  const hook = (f, at, e, size, wire, r) => { const o = [0, 0, 1], n = go(go(at, e, size + 0.4), o, r); q(f.wire([n, go(at, e, size), ...Array.from({ length: 9 }, (_, i) => { const t = -Math.PI * 0.75 + (i / 8) * Math.PI * 1.55; return go(go(at, e, size * 0.45 - size * 0.5 * Math.cos(t)), o, size * 0.42 * Math.sin(t)); }).reverse()], wire, m)); };
  const stretch = (f, a, z, { r, turns, wire }, size) => { const e = way(a, z), l = len(a, z); q(f.coil(go(a, e, size), go(a, e, l - size), r, turns, wire, m)); hook(f, a, e, size, wire, r); hook(f, z, e.map((c) => -c), size, wire, r); };
  { const B = S.big, w = B.w, a = F.arm.move([23.1, 35.3, w]), z = H.move([73.2, B.rear[1], w]); q(b.coil(a, z, B.r, B.turns, B.wire, m)); q(F.arm.wire([[23.3, 37.0, w], [23.0, 34.8, w], [21.7, 33.5, w], [20.2, 33.1, w], [19.0, 33.8, w], [18.85, 35.4, w], [19.4, 36.9, w], [21.4, 37.4, w], [25.4, 38.3, w]], B.wire, m, { smooth: true })); q(H.wire([[73.1, 33.9, w], [74.4, 33.6, w], [75.6, 34.1, w], [76.2, 35.2, w], [76.2, 36.4, w], [75.8, 37.3, w], [75.0, 37.7, w]], B.wire, m, { smooth: true })); }
  stretch(F.link, [...S.small.from, S.small.w], [...S.small.to, S.small.w], S.small, 2.4);
  const h0 = D.levers.catch.hook, h2 = D.levers.shutter.hook, c0 = F.catch.move([h0[0], h0[1] + 0.4, S.catch.w]), c2 = F.shutter.move([h2[0], h2[1], S.catch.w]), c1 = F.push.move([...D.levers.push.bend, S.catch.w]), straight = len(c0, c2), bent = len(c0, c1) + len(c1, c2);
  if (bent - straight < 0.6) stretch(b, c0, c2, S.catch, 2.4);
  else {
    const e0 = way(c0, c1), e1 = way(c1, c2), n = S.catch.turns, l0 = len(c0, c1), l1 = len(c1, c2);
    q(b.coil(go(c0, e0, 2.4), go(c1, e0, 0.1), S.catch.r, Math.round((n * l0) / bent), S.catch.wire, m)); q(b.coil(go(c1, e1, -0.1), go(c2, e1, -2.4), S.catch.r, Math.round((n * l1) / bent), S.catch.wire, m));
    hook(b, c0, e0, 2.4, S.catch.wire, S.catch.r); hook(b, c2, e1.map((c) => -c), 2.4, S.catch.wire, S.catch.r);
  }
  for (const v of S.side.v) { const top = S.side.top + F.drop, low = S.side.low, u = S.side.u; q(b.coil([u, v, low], [u, v, top], S.side.r, S.side.turns, S.side.wire, m)); q(b.wire([[u + S.side.r, v, top - 0.1], [u + 0.6, v, top + 0.12], [u - 0.6, v, top + 0.14]], S.side.wire, m)); q(b.wire([[u + S.side.r, v, low + 0.2], [u + 0.95, v, low - 0.6], [u + 0.9, v, 7.5], [u + 0.3, v, 7.32], [u - 0.4, v, 7.32]], S.side.wire, m)); }
}

function spindle({ D, b, put, mark }) {
  const S = D.spindle, [u, v] = S.at, q = (x) => put(x, "spindle"), g = (x) => put(x, "motor"), [w0, w1] = S.w, [pu, pv, pr, top] = S.pin;
  q(b.sheet([ring(u, v, S.disc, 64), ring(u, v, 1.95, 16), [[50.3, 36.9], [52.6, 38.4], [58.5, 47.0], [56.6, 48.0], [51.2, 41.6], [49.7, 39.2]], rect(u + pu - 2.5, v + pv - 2.4, u + pu + 2.5, v + pv + 2.4, 0.6, 2), [[28.6, 47], [31.4, 46.9], [32.6, 47.9], [32.5, 49.3], [31.3, 50.2], [28.6, 50.2]]], w0, w1, "steel"));
  { const [shape, a, z] = S.sheet; q(b.sheet(shape, a, z, "ferrite", { density: 0.45 })); }
  q(b.pipe(u, v, w1, S.face, 4.9, 4.4, "steel")); q(b.pipe(u, v, w1, S.face, 4.4, 2.0, "plastic"));
  q(b.post(u, v, 0.9, 16.5, S.shaft, "steel")); q(b.taper(u, v, 16.5, 17.0, S.shaft, 1.6, "steel")); q(b.taper(u, v, 17.0, S.tip, 1.6, 0.7, "steel"));
  q(b.pipe(u + pu, v + pv, w1, top - 0.25, pr, 1.0, "steel")); q(b.post(u + pu, v + pv, w0 - 0.7, top, 0.95, "steel")); q(b.bar([u + pu + 3.6, v + pv - 0.6, w0 - 0.35], [11, 1.8, 0.5], [0.97, -0.24, 0], [0.24, 0.97, 0], "brass"));
  q(b.coil([51.6, 39.8, w1 - 0.2], [56.6, 46.4, w1 - 0.2], 0.7, 17, 0.12, "steel"));
  for (const [a, z] of [[5.0, 7.5], [9.8, 12.3]]) { q(b.pipe(u, v, a, z, 4.5, 3.7, "steel")); q(b.pipe(u, v, a, z, 2.8, 2.0, "steel")); q(b.around([u, v, (a + z) / 2], [0, 0, 1], 9, [ball(b, [u + 3.25, v, (a + z) / 2], 0.62)], "steel")); }
  q(b.pipe(u, v, 4.6, 12.7, 6.2, 4.5, "brass"));
  { const [r0, r, a, z] = S.magnet; for (let i = 0; i < 8; i++) { const t = (i * 45 + 22.5) * RAD; g(b.arc([u, v, a], [u, v, z], r, r0, [Math.cos(t), Math.sin(t), 0], 22.2, "ferrite")); } }
  g(b.pipe(u, v, S.back[2], S.back[3], S.back[1], 6.3, "steel"));
  g(b.pipe(u, v, S.yoke[2], S.yoke[3], S.yoke[1], S.yoke[0], "steel")); g(b.pipe(u, v, S.yoke[2] - 0.1, 3.6, S.brass, 2.0, "brass"));
  for (const [a, r] of [[48.5, 53.0], [51.9, 56.2]]) g(b.post(a, r, 0.85, 1.2, 1.15, "steel", { density: 0.4 }));
  { const [r, a, z] = S.coil; g(b.around([u, v, 0], [0, 0, 1], 6, [0, 1, 2, 3].map((k) => b.pipe(u + r, v, a, z, 5.9 - k * 0.95, 5.2 - k * 0.95, "copper")), "copper")); g(b.around([u, v, 0], [0, 0, 1], 3, [b.box(u + r - 0.85, u + r + 0.85, v - 0.75, v + 0.75, z - 0.7, z + 0.1, "silicon")], "silicon")); }
  const Y = D.yokePlate, open = ring(...S.at, Y.opening, 64), holes = [...Y.screws.map(([a, c]) => ring(a, c, 1.3, 14)), ...Y.posts.map(([a, c]) => ring(a, c, 1.68, 16))];
  g(b.sheet([Y.outline, open, ...holes], ...Y.w, "steel")); g(b.sheet([Y.outline, open, ...holes, rect(71.2, 77.6, 74.2, 82)], ...Y.spacer, "plastic"));
  mark("spindle tip", [u, v, S.tip]); mark("spindle foot", [u, v, 0.9]); mark("drive pin", [u + pu, v + pv, top]);
}
const ball = (b, q, r) => ({ kind: "sphere", at: b.pt(q), r, material: "steel" });

function carriage({ D, F, b, put, mark, p }) {
  const H = D.head, q = (x) => put(x, "carriage"), h = (x) => put(x, "heads"), m = "fibreglass", A = H.arm, [u0, u1] = A.u, [v0, v1] = A.v, [w0, w1] = A.w;
  q(b.box(76.6, 128.2, 43.0, 44.8, 6.6, 13.6, m)); q(b.box(76.6, 128.2, 57.2, 59.0, 6.6, 13.6, m)); q(b.box(92.6, 126.4, 44.8, 57.2, 6.6, 8.0, m)); q(b.box(76.6, 78.2, 44.8, 57.2, 6.6, 10.4, m)); q(b.box(92.6, 94.4, 44.8, 57.2, 8.0, 13.6, m));
  q(b.sheet([rect(118.9, 43.0, 128.2, 59.0), ...H.clampScrews.map(([a, c]) => ring(a, c, 1.02, 14))], 13.6, 20.55, m)); q(b.box(126.4, 128.2, 44.8, 57.2, 6.6, 13.6, m));
  for (const [a, z] of [[92.7, 96.1], [123.7, 127.9]]) { q(b.box(a, z, 40.0, 43.0, 7.0, 12.8, m)); q(b.hose([a, 37.65, 10], [z, 37.65, 10], 2.7, 1.52, m)); }
  q(b.box(96.1, 123.7, 41.2, 43.0, 9.0, 12.6, m)); q(b.box(124.4, 126.6, 34.9, 35.6, 9.2, 13, m)); q(b.box(124.4, 127.8, 24.4, 34.9, 10.7, 11.7, m));
  q(b.sheet([rect(u0, v0, u1, v1, 0.6, 2), ...A.windows.map(([a, z, c, d]) => rect(a, c, z, d)), ...A.holes.map((x) => ring(...x, 20))], w0, w0 + 1.3, m));
  q(b.box(u0, u1, v0, v0 + A.rail, w0 + 1.3, w1, m)); q(b.box(u0, u1, v1 - A.rail, v1, w0 + 1.3, w1, m)); q(b.box(u0, u0 + 1.8, v0 + A.rail, v1 - A.rail, w0 + 1.3, w1, m)); q(b.box(110.4, 112.2, v0 + A.rail, v1 - A.rail, w0 + 1.3, w1, m));
  q(b.bar([105.0, v0 - 1.5, 21.0], [4.2, 4.2, 1.3], [1, 0, 0], [0, -0.8, 0.6], m)); q(b.bar([104.3, v0 - 4.3, 22.75], [1.7, 3.6, 0.9], [1, 0, 0], [0, 1, 0], m));
  q(b.sheet([H.leaf, ring(122.4, 41.4, 0.8, 12), ...H.clampScrews.map(([a, c]) => ring(a, c, 1.02, 12))], ...H.leafW, "copper"));
  { const [a, z, c, d, e, f] = H.clamp; q(b.sheet([[[a, c + 0.5], [a + 0.5, c], [122.6, c], [123.4, c + 1.1], [124.2, c], [z - 0.5, c], [z, c + 0.5], [z, d - 0.5], [z - 0.5, d], [124.2, d], [123.4, d - 1.1], [122.6, d], [a + 0.5, d], [a, d - 0.5]], ring(123.9, 49.6, 1.15, 16), ...H.clampScrews.map(([x, y]) => ring(x, y, 1.02, 12))], e, f, "steel")); }
  q(b.rod([114.9, 59.3, 16.45], [116.0, 64.6, 16.45], 0.4, "steel")); q(b.box(113.6, 116.8, 59.0, 59.5, 12.4, 17.0, "steel")); q(b.strip([[115.2, 59.6, 13.0], [115.4, 61.6, 13.3], [115.6, 64.4, 14.0]], [1, 0, 0], 2.4, 0.2, "steel"));
  const g = H.gap[0], c = H.gap[1], plane = H.gap[2], off = H.offset;
  { const [a, z, d, e, f, k] = H.shield; h(b.box(a, z, d, e, f, k, "steel")); h(b.box(a + 0.3, z - 0.3, d + 0.4, e - 0.4, f - 0.9, f - 0.65, "pcb")); }
  { const [a, z, d, e] = [78.4, 92.0, 45.0, 57.0]; h(b.box(a, z, d, e, 10.6, 10.9, "steel")); for (const [x0, x1, y0, y1] of [[a, a + 0.3, d, e], [z - 0.3, z, d, e], [a + 0.3, z - 0.3, d, d + 0.3], [a + 0.3, z - 0.3, e - 0.3, e]]) h(b.box(x0, x1, y0, y1, 10.9, 14.0, "steel")); h(b.box(a + 0.3, z - 0.3, d + 0.3, e - 0.3, 12.9, 13.2, "pcb")); }
  for (const [side, at] of [[1, g - off], [-1, g]]) {
    const w = (x) => plane + side * x, B = (a, z, d, e, x, y, k, extra) => h(b.box(a, z, d, e, w(x), w(y), k, extra));
    B(at - 2.4, at - 0.55, c - 3, c + 3, 0.04, 1.5, "ceramic"); B(at + 0.55, at + 2.4, c - 3, c + 3, 0.04, 1.5, "ceramic"); B(at - 0.55, at + 0.55, c - 3, c - 0.9, 0.04, 1.5, "ceramic"); B(at - 0.55, at + 0.55, c + 0.9, c + 3, 0.04, 1.5, "ceramic");
    B(at - 0.55, at + 0.55, c - 0.9, c + 0.9, 0.04, 1.5, "ferrite"); B(at - 0.35, at + 0.35, c - 1.0, c - 0.4, 1.5, 2.9, "ferrite"); B(at - 0.35, at + 0.35, c + 0.4, c + 1.0, 1.5, 2.9, "ferrite"); B(at - 0.35, at + 0.35, c - 1.0, c + 1.0, 2.9, 3.4, "ferrite");
    for (const s of [-0.7, 0.7]) h(b.pipe(at, c + s, w(side > 0 ? 1.62 : 2.75), w(side > 0 ? 2.75 : 1.62), 0.66, 0.5, "copper"));
    h(b.sheet([rect(at - 5.2, c - 5.2, at + 5.2, c + 5.2, 0.6, 2), rect(at - 4.4, c - 4.4, at + 4.4, c - 3.4), rect(at - 4.4, c + 3.4, at + 4.4, c + 4.4), rect(at - 1.2, c - 1.6, at + 1.2, c + 1.6)], w(side > 0 ? 1.5 : 1.62), w(side > 0 ? 1.62 : 1.5), "steel"));
  }
  mark("head shield front left", [H.shield[0], H.shield[2], H.shield[5]]); mark("head shield rear right", [H.shield[1], H.shield[3], H.shield[5]]); mark("lower head gap", [g, c, plane]);

  const l = F.holder, z = (x) => put(x, "lifter"), k = "plastic", hole = [[93.2, 22.2], [97.3, 22.2], [97.3, 24.2], [100.4, 24.2], [100.4, 22.2], [105.6, 22.2], [105.6, 24.2], [106.7, 24.2], [106.7, 29.4], [105.6, 29.4], [105.6, 32.0], [100.4, 32.0], [100.4, 30.0], [97.3, 30.0], [97.3, 32.0], [93.2, 32.0]];
  z(l.sheet([rect(84.0, 20.1, 107.6, 36.3, 0.8, 3), hole], 22.75, 24.8, k)); z(l.box(93.1, 105.2, 26.0, 27.9, 22.75, 24.4, k)); z(l.box(84.0, 85.4, 21.0, 35.5, 24.8, 25.4, k)); z(l.box(85.4, 107.0, 34.6, 36.2, 24.8, 25.4, k)); z(l.box(95.2, 107.6, 34.5, 36.3, 19.6, 22.75, k)); z(l.post(88.65, 27.05, 24.8, 27.1, 1.45, k));
  for (const u of [97.9, 104.1]) for (const [y0, y1] of [[23.2, 24.1], [31.2, 32.1]]) z(l.box(u, u + 1.9, y0, y1, 21.2, 22.75, k));
  mark("lifter pin", [88.65, 27.05, 27.1], l);
}

function stepper({ D, b, put, mark }) {
  const S = D.stepper, [v, w] = S.axis, q = (x) => put(x, "stepper"), m = "steel", [u0, u1] = S.u, on = (a, z, r, inner, k, extra) => (inner ? b.hose([a, v, w], [z, v, w], r, inner, k, extra) : b.rod([a, v, w], [z, v, w], r, k, extra)), B = D.bracket, k = "aluminium", a = (x) => put(x, "bracket");
  q(on(u0, u1, S.r, S.r - 0.6, m)); q(on(u0, u0 + 0.8, S.r - 0.6, 3.2, m)); q(on(u1 - 0.8, u1, S.r - 0.6, 2.2, m)); q(on(138.7, 139.5, S.r - 0.6, 5.4, m));
  for (const [x, z] of [[132.7, 138.4], [139.8, 145.5]]) { q(on(x, z, 9.3, 6.4, "copper")); q(on(x, z, 5.9, 5.3, m)); }
  q(on(133.4, 144.8, 4.9, 1.5, "ferrite")); for (const [x, z] of [[130.2, 133.0], [145.2, 147.4]]) q(on(x, z, 3.1, 1.5, "brass"));
  q(on(122.6, 147.6, S.rScrew, 0, m)); q(on(121.2, 122.6, 1.0, 0, m)); q(on(98.6, 121.2, 1.02, 0, m)); q(on(97.0, 98.6, 0.95, 0, m));
  const tilt = Math.atan(S.pitch / (2 * Math.PI * S.rScrew)), n = 12; for (let i = 0; i < n; i++) q(b.rod([99.4 + i * S.pitch - 0.56 * Math.cos(tilt), v - 0.56 * Math.sin(tilt), w], [99.4 + i * S.pitch + 0.56 * Math.cos(tilt), v + 0.56 * Math.sin(tilt), w], S.rScrew - 0.03, m));
  q(b.front([hull([...ring(v, w, 9.6, 32), ...B.sockets.flatMap(([c, d]) => ring(c, d, 2.4, 16))]), ring(v, w, 3.2, 24), ...B.sockets.map(([c, d]) => ring(c, d, 1.05, 12))], 130.0, 131.0, m)); q(on(131.0, u0, 6, 3.2, m));
  q(b.box(u1, u1 + 1.0, v - 8.5, v + 8.5, w - 2.6, w + 2.6, m)); for (const s of [-1, 1]) q(b.box(141.5, u1 + 1.0, v + s * (S.r + 0.1), v + s * (S.r + 0.8), w - 2.6, w + 2.6, m)); q(b.box(141.5, u1 + 1, v - 3, v + 3, w + S.r + 0.1, w + S.r + 0.8, m)); q(b.box(u1, u1 + 1, v - 3, v + 3, w + 2.6, w + S.r + 0.1, m));
  a(b.front([B.flange.outline, ring(v, w, 4.2, 28), ...B.sockets.map(([c, d]) => ring(c, d, 1.05, 12))], ...B.flange.u, k)); a(b.wall(B.wall, ...B.wallV, k));
  { const [x0, x1, y0, y1, z0, z1] = B.leg; a(b.box(x0, x1, y0, y1, z0, w - 1.7, k)); a(b.box(x0, x1, y0, y1, w + 1.7, z1 + 0.9, k)); a(b.box(x0, x1, y0, v - 1.7, w - 1.7, w + 1.7, k)); a(b.box(x0, x1, v + 1.7, y1, w - 1.7, w + 1.7, k)); a(b.hose([x0, v, w], [x1, v, w], 1.72, 1.0, "brass")); }
  { const [x0, x1, y0, y1, z0, z1] = B.floor; a(b.box(x0, x1, y0, y1, z0, z1, k)); }
  a(b.sheet([B.tongue, ring(84.4, 62.0, 1.5, 18), ring(90.2, 62.0, 1.26, 14)], ...B.tongueW, k)); a(b.sheet([B.lug, ring(122.2, 71.6, 1.26, 14)], ...B.lugW, k));
  a(b.rod([75.4, 37.65, 10], [133.2, 37.65, 10], 1.5, "steel")); a(b.hose([75.0, 37.65, 10], [77.4, 37.65, 10], 2.1, 1.5, "plastic"));
  mark("stepper axis front", [97, v, w]); mark("stepper axis rear", [147.6, v, w]); mark("bracket top corner", [129.9, 47.4, 24.8]); mark("rod front", [75.4, 37.65, 11.5]);
}

function wheel(b, { at: [u, v], teeth, r, root, w: [w0, w1] }, bore, material, turn = 0) {
  const out = [b.pipe(u, v, w0, w1, root, bore, material)], deep = r - root + 0.12, wide = ((Math.PI * (r + root)) / teeth) * 0.46, t = turn * RAD, mid = (r + root) / 2 - 0.06, e = [Math.cos(t), Math.sin(t), 0];
  out.push(b.around([u, v, 0], [0, 0, 1], teeth, [b.bar([u + mid * e[0], v + mid * e[1], (w0 + w1) / 2], [deep, wide, w1 - w0], e, [-e[1], e[0], 0], material)], material));
  return out;
}

function eject({ D, b, put, mark }) {
  const E = D.eject, q = (x) => put(x, "eject"), g = (x) => put(x, "gears"), h = (x) => put(x, "housing"), [u, v, r, w0, w1] = E.motor, G = E.gears;
  q(b.pipe(u, v, w0, w1 - 0.9, r, r - 0.7, "steel")); q(b.pipe(u, v, w0, w0 + 0.7, r - 0.7, 1.6, "steel")); q(b.post(u, v, w1 - 0.9, w1, r - 0.2, "plastic")); for (const s of [0, 180]) q(b.arc([u, v, w0 + 1], [u, v, w1 - 1.6], r - 0.8, r - 2.7, [Math.cos(s * RAD), Math.sin(s * RAD), 0], 62, "ferrite"));
  q(b.around([u, v, 0], [0, 0, 1], 3, [b.bar([u + 3.3, v, 22.7], [4.0, 1.7, 3.6], [1, 0, 0], [0, 1, 0], "steel"), b.arc([u, v, 20.9], [u, v, 24.5], 7.1, 5.5, [1, 0, 0], 50, "steel"), ...[0, 1].map((k) => b.bar([u + 3.5, v, 22.7], [2.6, 3.0 + k * 1.6, 4.9 + k * 0.9], [1, 0, 0], [0, 1, 0], "copper", { hollow: 0.4 }))], "steel"));
  q(b.post(u, v, 14.9, w1 - 1.2, 0.9, "steel")); q(b.post(u, v, 25.4, 26.4, 2.7, "copper", { density: 0.8 })); q(b.pipe(u, v, 18.7, w0 + 0.9, 2.1, 0.9, "brass"));
  for (const [cu, cv] of E.clips) q(b.bar([cu, cv, 24.4], [3.8, 0.5, 5], [1, 0, 0], [0, 1, 0], "steel", { density: 0.5 }));
  q(b.box(117.0, 118.6, 80.4, 83.6, 21.2, 25.2, "plastic"));
  const turn = (a, c) => (Math.atan2(c.at[1] - a.at[1], c.at[0] - a.at[0]) * 180) / Math.PI, pairs = [["pinion", "firstBig"], ["firstSmall", "midBig"], ["midSmall", "idlerBig"], ["idlerSmall", "output"]];
  for (const [s, t] of pairs) { const way = turn(G[s], G[t]); g(wheel(b, G[s], s === "pinion" ? 0.9 : 0.8, s === "pinion" ? "brass" : "nylon", way)); g(wheel(b, G[t], t === "output" ? 1.9 : 0.8, "nylon", way + 180 + 180 / G[t].teeth)); }
  const [ou, ov] = G.output.at, C = E.crank, [pr, pw, p0, p1] = C.pin;
  g(b.pipe(ou, ov, ...C.w, C.r, 1.0, "steel")); g(b.post(ou - pr, ov, p0, C.w[0], pw, "steel")); g(b.post(ou, ov, C.w[1], E.cap.w[0], 1.85, "nylon")); g(b.sheet(E.cap.outline, ...E.cap.w, "nylon"));
  for (const [k, foot] of [["idlerBig", 11.4], ["midBig", 12.2], ["firstBig", 12.2]]) g(b.post(...G[k].at, foot, E.floorW[1], 0.78, "steel"));
  { const cut = 112.4, i = E.arm[0].findIndex(([a]) => a > cut), low = [...E.arm[0].slice(0, i), [cut, 73.0], [cut, 68.4], ...E.arm[0].filter(([a], n) => n > i && a <= cut)], high = [[cut, 68.4], [116.8, 68.5], [118.6, 69.2], [119.4, 70.8], [118.9, 71.4], [114, 71.6], [cut, 73.0]]; h(b.sheet([low, ...E.armHoles.map((x) => ring(...x.slice(0, 2), x[0] > 88 ? 1.26 : x[2], 18))], ...E.armW, "plastic")); h(b.sheet(high, 10.7, 14.0, "plastic")); }
  h(b.sheet([E.floor, ring(u, v, 2.3, 18), ring(ou, ov, 2.0, 18), ring(...E.lugHole.slice(0, 2), 1.26, 16), ...["idlerBig", "midBig", "firstBig"].map((k) => ring(...G[k].at, 0.78, 12)), ...E.screws.map(([a, c]) => ring(a, c, 0.98, 12))], ...E.floorW, "plastic"));
  { const [a, z] = E.wallW; for (const run of E.wall) for (let i = 0; i + 1 < run.length; i++) { const [x0, y0] = run[i], [x1, y1] = run[i + 1], l = Math.hypot(x1 - x0, y1 - y0), e = [(x1 - x0) / l, (y1 - y0) / l, 0]; h(b.bar([(x0 + x1) / 2, (y0 + y1) / 2, (a + 0.4 + z) / 2], [l + 0.9, 1.0, z - a - 0.4], e, [-e[1], e[0], 0], "plastic")); } h(b.box(96.7, 97.6, 73.2, 86, 14.7, z, "plastic")); h(b.box(97.0, 111.9, 72.0, 73.2, E.armW[1], z, "plastic")); h(b.box(111.9, 118.2, 72.0, 73.2, 13.4, z, "plastic")); }
  for (const [a, c] of E.screws) { const near = Math.hypot(a - ou, c - ov) < 13; h(b.pipe(a, c, near ? 14.6 : E.coverW[1], E.floorW[0], 1.9, 0.98, "plastic")); if (near) h(b.pipe(a, c, E.coverW[1], 14.6, 1.45, 0.98, "plastic")); }
  { const [iu, iv] = G.idlerSmall.at, wide = 6.6, clear = 11, far = Math.hypot(iu - ou, iv - ov), face = Math.atan2(ov - iv, ou - iu), half = Math.acos((wide ** 2 + far ** 2 - clear ** 2) / (2 * wide * far));
    h(b.sheet([E.cover, ring(iu, iv, wide, 40), ...["midBig", "firstBig"].map((k) => ring(...G[k].at, 0.8, 14)), ...E.screws.map(([a, c]) => ring(a, c, 0.98, 12))], ...E.coverW, "steel"));
    const less = wide - 0.4, h2 = Math.acos((less ** 2 + far ** 2 - clear ** 2) / (2 * less * far)), b2 = Math.acos((clear ** 2 + far ** 2 - less ** 2) / (2 * clear * far)), arc = (cu, cv, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cu + r * Math.cos(a), cv + r * Math.sin(a)]; });
    h(b.sheet([[...arc(iu, iv, less, face + h2, face + 2 * Math.PI - h2, 28), ...arc(ou, ov, clear, face + Math.PI + b2, face + Math.PI - b2, 10).slice(1, -1)], ring(iu, iv, 0.8, 14)], E.coverW[0] - 1.1, E.coverW[0] - 0.5, "steel"));
    h(b.arc([iu, iv, E.coverW[0] - 1.1], [iu, iv, E.coverW[1]], wide + 0.1, wide - 0.5, [-Math.cos(face), -Math.sin(face), 0], 180 - (half * 180) / Math.PI, "steel")); }
  h(b.box(101.2, 112.2, 97.5, 98.8, E.floorW[1], 24.6, "plastic")); h(b.box(112.0, 113.2, 77.4, 97.5, E.floorW[1], 23.6, "plastic")); h(b.box(102.6, 111.6, 76.3, 79.0, E.floorW[1], 22.3, "plastic")); for (const x of [104.2, 107.2, 110.2]) h(b.box(x - 0.25, x + 0.25, 75.0, 76.9, 19.6, 20.2, "brass")); h(b.strip([[104.4, 77.6, 20.6], [107.2, 77.7, 21.0], [110, 77.6, 20.8]], [0, 1, 0], 1.4, 0.15, "copper")); h(b.bar([105.8, 79.3, 22.85], [5.2, 1.9, 1.0], [0.985, -0.17, 0], [0.17, 0.985, 0], "nylon"));
  h(b.sheet([E.lug, ring(...E.lugHole.slice(0, 2), 1.26, 16)], 18.6, 19.4, "plastic")); h(b.sheet(E.hook, 16.75, 19.4, "plastic")); { const [x0, x1, y0, y1, z0, z1] = E.catch; h(b.box(x0, x1, y0, y1, z0, z1, "plastic")); h(b.box(141.6, x1, 81.4, y1, z1, E.floorW[0], "plastic")); }
  h(b.box(125.6, 131.6, 96.4, 98.4, 18.6, 28.4, "plastic")); h(b.box(125.4, 127.8, 74.4, 75.3, 18.6, 25.5, "plastic")); h(b.box(130.4, 131.4, 74.4, 75.3, 18.6, 25.5, "plastic"));
  const P = E.board; h(b.wall(P.outline, ...P.v, "fr1")); for (const [i, [y, x]] of P.resistors.entries()) { h(b.rod([y, 74.6, x], [y + 0.1, 79.8, x], 0.92, "ceramic")); h(b.wire([[y, P.v[1], x], [y + 0.1, 80.2, x], [y + 0.8, 81.4, x + 0.2], [y + 1.8, 81.4, x + 0.2], [y + 2.5 + i * 0.5, 80.2, x], [y + 2.6 + i * 0.5, P.v[1], x - 0.4]], 0.28, "copper", { smooth: true })); }
  for (const a of [98.4, 101.8, 104.6, 107.4, 110.0, 112.6, 115.2]) { h(b.rod([a, P.v[0] - 0.9, 24.0], [a, P.v[0], 24.0], 0.62, "solder")); h(b.rod([a, P.v[0] - 1.6, 24.0], [a, P.v[0] - 0.9, 24.0], 0.25, "copper")); }
  mark("eject motor top", [u, v, w1]); mark("eject crank pin", [ou - pr, ov, p0]); mark("eject lug", [E.lugHole[0], E.lugHole[1], E.lugW[1]]);
}

function board({ D, b, put, mark, p }) {
  const B = D.board, q = (x) => put(x, "board"), c = (x) => put(x, "chips"), s = (x) => put(x, "small"), g = (x) => put(x, "plugs"), e = (x) => put(x, "sensors"), [w0, w1] = B.w;
  q(b.sheet([B.outline, ring(...B.hole, 48), ...B.holes.map((h) => ring(...h, 18))], w0, w1, "pcb"));
  const drill = (u, v, r = 0.42) => q(b.post(u, v, w0, w1, r, "pcb", { density: -1 }));
  const joint = (u, v, r = 0.75) => { drill(u, v); q(b.taper(u, v, w0 - 0.9, w0, 0.3, r, "solder")); };
  for (const [name, I] of Object.entries(D.ics)) {
    const [u, v] = I.at, [l, m, h] = I.body, low = w0 - h - 0.2, n = I.leads, first = -((n - 1) * I.pitch) / 2, foot = I.span / 2, row = (at, step, of) => c(p.lineup(n, b.dir(step).map((x) => round(x * I.pitch, 1e5)), of(at), "copper"));
    c(b.box(u - l / 2, u + l / 2, v - m / 2, v + m / 2, low, low + h, "plastic")); c(b.box(u - 2.6, u + 2.6, v - 2.2, v + 2.2, low + h * 0.42, low + h * 0.42 + 0.4, "silicon")); c(b.box(u - 3.2, u + 3.2, v - 2.7, v + 2.7, low + h * 0.42 + 0.4, low + h * 0.42 + 0.6, "copper"));
    const wide = I.pitch * 0.42, y0 = m / 2, x0 = l / 2, my = low + h * 0.5;
    for (const d of [-1, 1]) {
      row(0, [1, 0, 0], () => [b.box(u + first - wide / 2, u + first + wide / 2, v + d * (y0 - 1.4), v + d * (y0 + 0.7), my - 0.08, my + 0.08, "copper"), b.box(u + first - wide / 2, u + first + wide / 2, v + d * (y0 + 0.6), v + d * (y0 + 0.76), my, w0 - 0.02, "copper"), b.box(u + first - wide / 2, u + first + wide / 2, v + d * (y0 + 0.7), v + d * foot, w0 - 0.2, w0 - 0.04, "copper"), b.box(u + first - wide * 0.7, u + first + wide * 0.7, v + d * (y0 + 0.9), v + d * (foot + 0.7), w0 - 0.09, w0, "solder")]);
      if (I.sides === 4) row(0, [0, 1, 0], () => [b.box(u + d * (x0 - 1.4), u + d * (x0 + 0.7), v + first - wide / 2, v + first + wide / 2, my - 0.08, my + 0.08, "copper"), b.box(u + d * (x0 + 0.6), u + d * (x0 + 0.76), v + first - wide / 2, v + first + wide / 2, my, w0 - 0.02, "copper"), b.box(u + d * (x0 + 0.7), u + d * foot, v + first - wide / 2, v + first + wide / 2, w0 - 0.2, w0 - 0.04, "copper"), b.box(u + d * (x0 + 0.9), u + d * (foot + 0.7), v + first - wide * 0.7, v + first + wide * 0.7, w0 - 0.09, w0, "solder")]);
    }
    mark(`chip ${name}`, [u, v, low]);
  }
  { const T = D.topchip, [u, v] = T.at, [l, m, h] = T.size, low = w1 + 0.5; c(b.box(u - l / 2, u + l / 2, v - m / 2, v + m / 2, low, low + h, "plastic")); c(b.box(u - 2, u + 2, v - 2.4, v + 2.4, low + 1.6, low + 2, "silicon")); c(b.box(u - 2.6, u + 2.6, v - 7.4, v + 7.4, low + 1.2, low + 1.6, "copper", { density: 0.7 })); const first = v - (T.pitch * (T.pins - 1)) / 2; for (const d of [-1, 1]) for (let i = 0; i < T.pins; i++) drill(u + (d * T.row) / 2, first + i * T.pitch, 0.45); for (const d of [-1, 1]) c(p.lineup(T.pins, b.dir([0, 1, 0]).map((x) => round(x * T.pitch, 1e5)), [b.box(u + d * (l / 2 - 1.2), u + d * (T.row / 2 + 0.12), first - 0.65, first + 0.65, low + 1.6, low + 1.85, "copper"), b.box(u + d * (T.row / 2 - 0.13), u + d * (T.row / 2 + 0.12), first - 0.25, first + 0.25, w0 - 0.7, low + 1.6, "copper"), b.taper(u + d * (T.row / 2), first, w0 - 0.9, w0, 0.35, 0.85, "solder")], "copper")); }
  const S = D.smd;
  for (const [u, v, up] of S.melf) { const at = (t) => (up ? [u, v + t, w0 - 0.72] : [u + t, v, w0 - 0.72]); s(b.rod(at(-1.15), at(1.15), 0.68, "ceramic")); for (const d of [-1, 1]) s(b.rod(at(d * 1.15), at(d * 1.75), 0.74, "solder", { density: 0.55 })); }
  const flat = (u, v, up, l, m, h, k, extra) => { const x = up ? m : l, y = up ? l : m; s(b.box(u - x / 2, u + x / 2, v - y / 2, v + y / 2, w0 - h - 0.05, w0 - 0.05, k, extra)); for (const d of [-1, 1]) { const o = d * (l / 2 + 0.05); s(b.box(u + (up ? 0 : o) - (up ? m / 2 : 0.35), u + (up ? 0 : o) + (up ? m / 2 : 0.35), v + (up ? o : 0) - (up ? 0.35 : m / 2), v + (up ? o : 0) + (up ? 0.35 : m / 2), w0 - h * 0.6, w0, "solder", { density: 0.7 })); } };
  for (const [u, v, up] of S.caps) flat(u, v, up, 3.2, 1.6, 1.1, "bariumtitanate", { density: 0.55 });
  for (const [u, v, up] of S.chips) flat(u, v, up, 3.2, 1.6, 0.6, "ceramic");
  for (const [u, v] of S.sot) { s(b.box(u - 1.45, u + 1.45, v - 0.75, v + 0.75, w0 - 1.2, w0 - 0.1, "plastic")); s(b.box(u - 0.4, u + 0.4, v - 0.35, v + 0.35, w0 - 0.7, w0 - 0.4, "silicon")); for (const [x, y] of [[-0.95, 1], [0.95, 1], [0, -1]]) { s(b.box(u + x - 0.2, u + x + 0.2, v + y * 0.6, v + y * 1.3, w0 - 0.25, w0 - 0.1, "copper")); s(b.box(u + x - 0.35, u + x + 0.35, v + y * 0.95, v + y * 1.6, w0 - 0.12, w0, "solder")); } }
  for (const [u, v, r, h] of D.cans) { s(b.pipe(u, v, w1 + 0.1, w1 + h, r, r - 0.18, "aluminium")); s(b.post(u, v, w1 + 0.1, w1 + 1.1, r - 0.2, "rubber")); s(b.post(u, v, w1 + h - 0.2, w1 + h, r - 0.2, "aluminium")); for (const k of [0.35, 0.55, 0.75]) s(b.pipe(u, v, w1 + 1.3, w1 + h - 0.5, r * k + 0.12, r * k - 0.12, "aluminium", { density: 1.3 })); for (const d of [-1.25, 1.25]) { s(b.post(u, v + d, w0 - 0.7, w1 + 1.3, 0.25, "copper")); joint(u, v + d); } }
  { const [u, v] = D.resonator; for (const [x, r] of [[-1.5, 1.7], [1.5, 1.7]]) s(b.post(u + x, v, w1 + 0.6, w1 + 4.6, r, "ceramic", { density: 0.8 })); s(b.box(u - 1.5, u + 1.5, v - 1.7, v + 1.7, w1 + 0.6, w1 + 4.6, "ceramic", { density: 0.8 })); for (const x of [-2.5, 0, 2.5]) { s(b.post(u + x, v, w0 - 0.7, w1 + 0.6, 0.25, "copper")); joint(u + x, v); } }
  for (const [i, [u, v, r, turned]] of D.beads.entries()) { const h = i < 2 ? 5.4 : 4.2; s(b.taper(u, v, w1 + 0.6, w1 + 0.6 + h * 0.5, r * 0.8, r, i < 2 ? "ferrite" : "ceramic", { density: i < 2 ? 0.8 : 1 })); s(b.taper(u, v, w1 + 0.6 + h * 0.5, w1 + 0.6 + h, r, r * 0.6, i < 2 ? "ferrite" : "ceramic", { density: i < 2 ? 0.8 : 1 })); for (const d of [-1.25, 1.25]) { const [x, y] = turned ? [u + d, v] : [u, v + d]; s(b.post(x, y, w0 - 0.7, w1 + 0.8, 0.25, "copper")); joint(x, y); } }
  const C = D.cn1, [cu0, cu1] = C.u, [cv0, cv1] = C.v, [cw0, cw1] = C.w, k = "plastic";
  g(b.box(cu0, 139.4, cv0, cv1, cw0, cw0 + 1.9, k)); g(b.box(cu0, 135.6, cv0, cv1, cw0 + 1.9, cw1 - 1.3, k)); g(b.box(135.6, cu1, cv0, cv0 + 1.3, cw0 + 1.9, cw1 - 1.3, k)); g(b.box(135.6, cu1, cv1 - 1.3, cv1, cw0 + 1.9, cw1 - 1.3, k)); g(b.box(139.4, cu1, cv0, cv1, cw0, cw0 + 1.3, k));
  g(b.box(cu0, 141.6, cv0, cv1, cw1 - 1.3, cw1, k)); for (const [y0, y1] of [[cv0, 10.4], [11.7, 16.4], [20.9, 26.5], [28.5, cv1]]) g(b.box(141.6, cu1, y0, y1, cw1 - 1.3, cw1, k));
  const step = b.dir([0, -1, 0]).map((x) => round(x * C.pitch, 1e5));
  for (const u of C.cols) for (let i = 0; i < C.pins; i++) drill(u, C.first - i * C.pitch, 0.52);
  C.cols.forEach((u, i) => { const w = C.rows[1 - i]; g(p.lineup(C.pins, step, [b.box(u - 0.32, u + 0.32, C.first - 0.32, C.first + 0.32, w0 - 0.8, w + 0.32, "brass"), b.box(u + 0.32, cu1 - 1.0, C.first - 0.32, C.first + 0.32, w - 0.32, w + 0.32, "brass"), b.taper(u, C.first, w0 - 0.9, w0, 0.4, 0.85, "solder")], "brass")); });
  for (const [name, [u, v, n, pitch, body]] of Object.entries(D.plugs)) {
    const flex = name === "CN5" || name === "CN6", first = v - (pitch * (n - 1)) / 2, long = body || pitch * n + 1.6, h = flex ? 7 : 6, x = flex ? 2.2 : 2.0, c = flex ? u : u + 0.8;
    g(b.box(c - x, c - x + 0.8, v - long / 2, v + long / 2, w1, w1 + h, "nylon")); g(b.box(c + x - 0.8, c + x, v - long / 2, v + long / 2, w1, w1 + h, "nylon")); g(b.box(c - x + 0.8, c + x - 0.8, v - long / 2, v - long / 2 + 0.7, w1, w1 + h, "nylon")); g(b.box(c - x + 0.8, c + x - 0.8, v + long / 2 - 0.7, v + long / 2, w1, w1 + h, "nylon")); g(b.box(c - x + 0.8, c + x - 0.8, v - long / 2 + 0.7, v + long / 2 - 0.7, w1, w1 + 1.0, "nylon"));
    for (let i = 0; i < n; i++) { const y = first + i * pitch, o = flex ? (i % 2 ? 1.25 : -1.25) : 0; g(b.box(u - 0.28, u + 0.28, y - 0.28, y + 0.28, w1 + 1.0, w1 + h - 1.4, "brass")); g(b.box(u + o - 0.28, u + o + 0.28, y - 0.28, y + 0.28, w0 - 0.7, w1 + 1.0, "brass")); joint(u + o, y); }
    if (!flex) { g(b.box(c - 1.15, c + 1.15, v - long / 2 + 0.8, v + long / 2 - 0.8, w1 + 1.1, w1 + h + 2.6, "nylon", { density: 0.75 })); for (let i = 0; i < n; i++) g(b.box(u - 0.7, u + 0.7, first + i * pitch - 0.6, first + i * pitch + 0.6, w1 + 2.0, w1 + h + 1.4, "brass", { hollow: 0.2 })); }
  }
  for (const { at: [u, v], tip: [tu, tv] } of D.switches) {
    const d = Math.sign(tv - v), top = w1 + 6.4;
    e(b.box(u - 2.9, u + 2.9, v - 6.4, v + 6.4, w1, w1 + 1.0, "plastic")); e(b.box(u - 2.9, u + 2.9, v - 6.4, v + 6.4, top - 1.0, top, "plastic")); e(b.box(u - 2.9, u + 2.9, v - 6.4, v - 5.4, w1 + 1, top - 1, "plastic")); e(b.box(u - 2.9, u + 2.9, v + 5.4, v + 6.4, w1 + 1, top - 1, "plastic")); e(b.box(u - 2.9, u - 2.2, v - 5.4, v + 5.4, w1 + 1, top - 1, "plastic")); e(b.box(u + 2.2, u + 2.9, v - 5.4, v + 5.4, w1 + 1, top - 1, "plastic"));
    for (const y of [-5.08, 0, 5.08]) { e(b.box(u - 1.0, u + 1.0, v + y - 0.25, v + y + 0.25, w0 - 0.8, w1 + (y ? 3.0 : 4.2), "brass")); joint(u, v + y); }
    e(b.strip([[u, v - d * 4.9, w1 + 3.0], [u, v - d * 1.0, w1 + 3.7], [u, v + d * 4.4, w1 + 3.4]], [1, 0, 0], 2.2, 0.15, "copper")); e(b.post(u, v + d * 1.4, top - 1.8, top + 0.5, 0.75, "plastic"));
    e(b.strip([[u, v - d * 5.2, top + 0.2], [u, v + d * 1.2, top + 0.75], [u, tv - d * 1.6, top + 1.5], [u, tv - d * 0.7, 14.6], [u, tv + d * 0.3, 15.1], [u, tv + d * 1.2, 14.7]], [1, 0, 0], 3.4, 0.3, "steel"));
  }
  const N = D.sensor, [x0, x1, y0, y1, z0, z1] = N.box, [bu0, bu1, bv0, bv1, bw0, bw1] = N.board;
  e(b.box(x0, x1, y0, y1, z0, 10.2, "plastic")); e(b.box(x0, x1, y0, y1, 12.2, z1, "plastic")); e(b.box(x1 - 1.6, x1, y0, y1, 10.2, 12.2, "plastic")); e(b.box(x0 + 1.2, x0 + 2.4, 26, 27.2, z0 + 0.9, z0 + 1.3, "silicon")); e(b.box(x0 + 1.2, x0 + 2.4, 26, 27.2, z1 - 1.3, z1 - 0.9, "silicon"));
  for (const [u, w] of [[127.4, 9.2], [130.4, 9.2], [127.4, 13.2], [130.4, 13.2]]) { e(b.box(u - 0.2, u + 0.2, bv0 - 0.8, y0 + 2.2, w - 0.2, w + 0.2, "copper")); e(b.rod([u, bv0 - 0.7, w], [u, bv0, w], 0.75, "solder")); }
  e(b.wall([[bu0, bw0], [132.8, bw0], [132.8, 13.6], [bu1, 13.6], [bu1, bw1], [137.6, bw1], [137.6, 16.2], [135.6, 16.2], [135.6, bw1], [bu0, bw1]], bv0, bv1, "fr1")); for (const w of [14.4, 15.7, 17.0]) e(b.rod([141.2, bv0 - 0.6, w], [141.2, bv0, w], 0.6, "solder"));
  e(b.sheet([[[96.8, 22.4], [113.2, 22.4], [113.2, 24.6], [124.2, 24.6], [124.2, 33.0], [113.2, 33.0], [113.2, 30.6], [104, 30.6], [104, 31.6], [96.8, 31.6]], ring(118.7, 28.9, 1.3, 18)], 6.0, 8.2, "plastic")); e(b.box(104.0, 112.0, 23.4, 24.8, 8.2, 12.2, "plastic")); e(b.box(104.0, 112.0, 28.6, 30.0, 8.2, 12.2, "plastic")); e(b.box(124.2, x1, y0, y1, 6.05, z0, "plastic"));
  mark("header front top", [cu0, cv1, cw1]); mark("switch left tip", [7.6, 9.4, 15.1]); mark("switch right tip", [7.6, 91.0, 15.1]);
}

function disk({ D, b, put, mark }) {
  const [u, v] = D.disk.hub, w0 = D.disk.media - D.disk.case / 2, w1 = w0 + D.disk.case, q = (x) => put(x, "disk"), k = "plastic", film = D.disk.media;
  const corner = (cu, cv, from) => Array.from({ length: 5 }, (_, i) => { const t = (from + i * 22.5) * RAD; return [cu + 2 * Math.cos(t), cv + 2 * Math.sin(t)]; });
  const edge = [...corner(1.0, 7.0, 180), ...corner(91.0, 7.0, 270), [93, 63.6], [89.4, 63.6], [89.4, 67.2], [91.0, 68.6], [91.0, 74.5], [92.5, 78], [92.5, 90], [87.5, 95], ...corner(1.0, 93.0, 90)];
  const window = rect(64.0, 45.5, 87.8, 54.5, 0.5, 2), recess = rect(63.8, 15.4, 94, 73.6), centre = ring(u, v, 13.35, 48), wp = rect(5.75, 8.25, 9.75, 11.75), locate = [ring(75.5, 10, 1.8, 20), rect(73.7, 87.8, 77.3, 92.2, 1.75, 4)];
  q(b.sheet([edge, recess, centre, wp, ...locate], w0, w0 + 0.22, k)); q(b.sheet([edge, window, centre, wp, ...locate], w0 + 0.22, w0 + 0.9, k)); q(b.sheet([edge, window, wp], w1 - 0.9, w1 - 0.22, k)); q(b.sheet([edge, recess, wp], w1 - 0.22, w1, k));
  const inner = [[0.5, 6.5], [91.2, 6.5], [91.2, 62.2], [87.9, 62.2], [87.9, 68], [89.5, 69.3], [89.5, 75], [91.0, 78.3], [91.0, 89.3], [86.8, 93.5], [0.5, 93.5]];
  q(b.sheet([edge, inner], w0 + 0.9, w1 - 0.9, k));
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q(b.arc([u, v, w0 + 0.9], [u, v, w1 - 0.9], 44.1, 43.3, [x, y, 0], x < 0 ? 33 : 38, k));
  for (const [x, y] of [[3.2, 9.2], [3.2, 90.8], [89.0, 85.6], [88.4, 14.4], [10.4, 7.6], [10.4, 92.4]]) q(b.post(x, y, w0 + 0.9, w1 - 0.9, 1.1, k)); q(b.pipe(75.5, 10, w0 + 0.9, w0 + 2.5, 2.8, 1.8, k)); q(b.pipe(75.5, 90, w0 + 0.9, w0 + 2.5, 2.9, 2.0, k));
  q(b.pipe(u, v, film - 0.85, w1 - 0.9, 11.3, 10.85, k)); q(b.post(u, v, w1 - 1.3, w1 - 0.9, 3.5, k)); q(b.box(4.9, 10.6, 7.6, 12.4, w0 + 0.95, w1 - 0.95, k));
  for (const [a, z] of [[w0 + 0.9, w0 + 1.12], [w1 - 1.12, w1 - 0.9]]) q(b.sheet([ring(u, v, 43.0, 72), ring(u, v, 14.2, 40), window], a, z, "paper"));
  put(b.pipe(u, v, film - 0.04, film + 0.04, 42.9, 12.4, "polyester", { density: 2.2 }), "film");
  const S = D.spindle.pin, way = Math.atan2(S[1], S[0]) - 0.06, e = [Math.cos(way), Math.sin(way)], n = [-e[1], e[0]], h = (x) => put(x, "hub"), at = (r, t) => [u + e[0] * r + n[0] * t, v + e[1] * r + n[1] * t];
  h(b.sheet([ring(u, v, 12.5, 48), [[-2.0, -2.0], [2.0, -2.0], [2.0, 2.0], [-2.0, 2.0]].map(([x, y]) => at(x, y)), [[5.5, -2.0], [10.0, -2.0], [10.0, 4.4], [8.6, 6.0], [5.5, 6.0]].map(([x, y]) => at(x, y))], D.spindle.face, D.spindle.face + 0.35, "steel"));
  h(b.pipe(u, v, D.spindle.face + 0.35, film + 0.04, 12.5, 12.15, "steel")); h(b.pipe(u, v, film + 0.04, film + 0.36, 15.5, 12.15, "steel"));
  const T = (x) => put(x, "shutter"), plate = [rect(64.4, 17.8, 92.8, 63.7, 0.6, 2), rect(67.4, 44.0, 89.6, 56.0, 0.8, 2)];
  T(b.sheet(plate, w0, w0 + 0.2, "steel")); T(b.sheet(plate, w1 - 0.2, w1, "steel")); T(b.box(92.8, 93.0, 17.8, 63.7, w0, w1, "steel"));
  T(b.coil([84.0, 12.4, film - 0.5], [84.0, 12.4, film + 0.5], 1.9, 2.5, 0.2, "steel")); T(b.wire([[84.0, 14.3, film], [88.2, 16.2, film], [90.4, 18.6, film]], 0.2, "steel")); T(b.wire([[82.1, 12.4, film], [81.6, 9.6, film], [83.2, 7.2, film]], 0.2, "steel"));
  mark("disk front left", [-1, 5, film]); mark("disk front right", [-1, 95, film]); mark("disk rear left", [93, 7, film]); mark("disk hub", [u, v, D.spindle.face]);
}

function carrier({ D, b, put, mark }) {
  const C = D.carrier, m = "steel", q = (x) => put(x, "carrier"), t = C.t, lean = C.slope, T = (u, low = 0) => C.top + lean * (u - 75) - low, [u0, u1] = C.u, [v0, v1] = C.v, [f0, f1] = C.flange, [fa, fb] = C.finger, [ga, gb] = C.flat, S = C.bendSlots, [du, dv, dr, dd] = C.dimple, R = 1.4;
  q(b.sheet([rect(u0, v0 + R, u1, v1 - R), ...C.holes.map((h) => ring(...h, 20)), ring(du, dv, dr, 48), ...S.map(([a, z]) => rect(a, v0 - 1, z, 0.35)), rect(fa, v0 - 1, fb, 0.2), rect(fa, 99.8, fb, v1 + 1), rect(fa, 4.8, fb, 7.1, 1.05, 4), rect(fa, 92.7, fb, 94.9, 1.05, 4), rect(fa + 1.1, 0.1, fb - 1.1, 5.4), rect(fa + 1.1, 94.7, fb - 1.1, 100)], C.top - t, C.top, m, { lean }));
  for (const [y, wide] of [[2.5, 4.6], [97.35, 4.9]]) q(b.strip([[fa + 1.6, y, T(fa, 0.5)], [fa + 2.4, y, T(fa, 0.65)], [ga, y, C.press + 0.5], [gb, y, C.press + 0.5], [fb - 2.4, y, T(fb, 0.65)], [fb - 1.6, y, T(fb, 0.5)]], [0, 1, 0], wide, t, m));
  q(b.taper(du, dv, T(du, dd), T(du, 0.4), 2.3, dr, m, { inner: 0.6, inner2: dr - 1.7 })); q(b.post(du, dv, T(du, dd + 0.9), T(du, dd), 1.9, m));
  const bend = (a, z, v, side) => q(b.arc([a, v, T(a, R)], [z, v, T(z, R)], R, R - t, [0, side, 1], 45, m));
  for (const [a, z] of without(u0, u1, [...S, [fa, fb]])) bend(a, z, v0 + R, -1);
  for (const [a, z] of without(17.7, u1, [...S, [fa, fb]])) bend(a, z, v1 - R, 1);
  const W = C.wall, [x0, x1, y0, y1] = W.window, pads = [21, 111], floor = f0 + 2.2, gone = C.ribs.map((u) => [[u - 3.2, floor], [u + 3.2, floor], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i * 20 * RAD; return [u + (i < 5 ? 0.8 : -0.8) + 2.4 * Math.cos(a), -10.6 + 2.4 * Math.sin(a)]; })]);
  const lanced = (u) => [[u - 10, 5 - 8.5], ...Array.from({ length: 21 }, (_, i) => { const a = (-90 + i * 9) * RAD; return [u + 8.4 * Math.cos(a), 5 + 8.5 * Math.sin(a)]; }), [u - 10, 5 + 8.5], [u - 10, 7.7], [u - 7.4, 7.7], [u - 7.4, 2.3], [u - 10, 2.3]];
  const snug = (list) => list.map(([u, w]) => [u, w < -20 ? floor : w > 20 ? T(u, R) : w]), cuts = [...S.map(([a, z]) => [[a, T(a, W.slotDeep)], [z, T(z, W.slotDeep)], [z, T(z, R)], [a, T(a, R)]]), [[fa, W.fingerLow], [fb, W.fingerLow], [fb, T(fb, R)], [fa, T(fa, R)]], rect(x0, y0, x1, y1, 0.6, 2), ...W.holes.map((h) => ring(...h, 16))];
  q(b.wall([snug(W.left), ...cuts, ring(...W.extra, 20), ...pads.map(lanced), ...gone], v0, v0 + t, m));
  const lobe = Array.from({ length: 15 }, (_, i) => { const a = (116 + i * 9.15) * RAD; return [21 + 7.6 * Math.cos(a), 5 + 7.6 * Math.sin(a)]; }), [r0, r1, r2, r3] = snug(W.right);
  q(b.wall([[r0, r1, r2, r3, ...lobe], ...cuts, ...pads.map((u) => ring(u, 5, 6.6, 32))], v1 - t, v1, m));
  for (const u of pads) {
    q(b.hose([u, -1.0, 5], [u, 0, 5], 6.3, 1.7, m)); q(b.bar([u - 7.5, -1.0, 5], [3.6, 5.4, 1.0], [0.97, 0.24, 0], [0, 0, 1], m));
    q(b.hose([u, 100, 5], [u, 101, 5], 5.0, 1.7, m)); q(b.hose([u, 100.1, 5], [u, 101.0, 5], 5.7, 4.9, m)); q(b.hose([u, 100.45, 5], [u, v1, 5], 6.65, 5.6, m));
    for (const s of [-1, 1]) { const y = (d) => (s < 0 ? -d : 100 + d), k = (x) => put(x, "screws"); k(b.hose([u, y(1.0), 5], [u, y(1.6), 5], 3.4, 1.65, "steel")); k(b.hose([u, y(1.6), 5], [u, y(2.3), 5], 2.7, 1.65, "steel")); k(b.rod([u, y(2.3), 5], [u, y(4.5), 5], 2.8, "steel")); for (const e of [[1, 0, 0], [0, 0, 1]]) k(b.bar([u, y(4.1), 5], [3.0, 0.7, 0.8], e, [-e[2], 0, e[0]], "steel", { density: -0.5 })); k(b.rod([u, y(2.3), 5], [u, y(-2.3), 5], 1.42, "steel")); }
  }
  for (const [a, z] of without(19.4, 150.1, C.ribs.map((u) => [u - 3.2, u + 3.2]))) q(b.bend(a, z, v0 - 1.2, floor, 2.2, t, [1, -1], m));
  q(b.bend(17.3, 150.1, v1 + 1.2, floor, 2.2, t, [-1, -1], m));
  const wide = C.wide.map((loop) => loop.map(([u, v]) => [u, Math.min(v, v0 - 1.2)])), narrow = C.narrow.map((loop) => loop.map(([u, v]) => [u, Math.max(v, v1 + 1.2)]));
  q(b.sheet([...wide, ...C.big.map(([u, v]) => ring(u, v, C.bigR, 48)), ...C.wideTaps.map(([u, v]) => ring(u, v, 1.55, 14)), ...C.ribs.map((u) => rect(u - 3.2, -18.2, u + 3.2, 0, 2.4, 4))], f0, f1, m));
  q(b.sheet([...narrow, ...C.narrowTaps.map(([u, v]) => ring(u, v, 1.55, 14))], f0, f1, m));
  for (const [u, v] of [...C.wideTaps, ...C.narrowTaps]) q(b.pipe(u, v, f1, f1 + 1.0, 2.2, 1.55, m));
  for (const u of C.ribs) { const run = [[-19.6, f1 - 1.9], [-7.4, f1 - 1.9], [v0 + 1.9, -27.0], [v0 + 1.9, -6.4]], up = [[0, 0, 1], [0, -0.75, 0.66], [0, -1, 0]]; for (let i = 0; i < 3; i++) q(b.arc([u, ...run[i]], [u, ...run[i + 1]], 4.1, 3.1, up[i], 60, m)); }
  { const [a, z, c, d, e, f] = C.lugTab; q(b.box(a, z, c, d, e, f, m)); }
  q(b.sheet([C.sheet, ring(du, dv, C.sheetHole, 48)], C.top - t - 0.25, C.top - t, "plastic", { lean }));
  for (const [u, v] of C.rivets) { q(b.post(u, v, T(u, t + 1.35), T(u, t + 0.25), 2.95, "aluminium")); q(b.post(u, v, T(u, t + 0.25), T(u), 1.25, "aluminium")); q(b.post(u, v, T(u), T(u) + 0.4, 1.96, "aluminium")); }
  const mid = (f0 + f1) / 2, [w0, w1, w2] = C.wideTaps, [n0, n1, n2] = C.narrowTaps;
  for (const [name, at] of Object.entries({ "wide tap front": [...w0, mid], "wide tap middle": [...w1, mid], "wide tap rear": [...w2, mid], "narrow tap front": [...n0, mid], "narrow tap middle": [...n1, mid], "narrow tap rear": [...n2, mid], "top front left": [u0, v0, T(u0)], "top rear right": [u1, v1, T(u1)], "big hole front": [...C.big[0], mid], "big hole rear": [...C.big[3], mid], cone: [du, dv, T(du, dd)], "window front low": [x0, v1, y0], "window rear high": [x1, v1, y1], "rivet front right": [...C.rivets[1], T(C.rivets[1][0]) + 0.4], "rivet middle": [...C.rivets[2], T(C.rivets[2][0]) + 0.4], "rivet rear right": [...C.rivets[4], T(C.rivets[4][0]) + 0.4] })) mark(`carrier ${name}`, at);
}

function wires({ D, F, b, put, p }) {
  const q = (x) => put(x, "wires"), s = (x) => put(x, "screws"), lead = (points) => q(b.wire(points, 0.27, "copper", { sheath: { r: 0.58, material: "pvc" }, smooth: true, limp: true }));
  const flex = (points, w = 4.2) => { q(b.strip(points, [0, 0, 1], w, 0.12, "polyimide", { smooth: true })); q(b.strip(points, [0, 0, 1], w * 0.6, 0.036, "copper", { smooth: true })); };
  const { CN2, CN3, CN4, CN5, CN6 } = D.plugs, top = D.board.w[1];
  for (const [n, end] of [[CN5, [[104.2, 19.6, 13.9], [104.8, 22.4, 14.2], [106.8, 26.4, 14.3], [108.0, 31.2, 14.5], [107.2, 36.2, 14.3], [106.2, 40.8, 15.4], [106.0, 44.6, 16.0]]], [CN6, [[111.2, 19.6, 13.9], [112.2, 22.6, 14.2], [113.6, 25.0, 14.3], [113.8, 29.4, 14.6], [112.2, 34.0, 14.4], [110.6, 38.0, 14.6], [110.4, 41.4, 15.7], [110.4, 44.6, 16.0]]]]) { q(b.box(n[0] - 0.1, n[0] + 0.1, n[1] - 4.8, n[1] + 4.8, 5.6, 15.4, "polyimide", { density: 1.6 })); q(b.box(n[0] + 0.12, n[0] + 0.7, n[1] - 4.8, n[1] + 4.8, 9.4, 15.8, "plastic")); flex([[n[0] + 0.05, n[1] + 3.6, 13.4], ...end], 3.6); }
  const pins = ([u, v, n, pitch]) => Array.from({ length: n }, (_, i) => [u, v - (pitch * (n - 1)) / 2 + i * pitch, top + 8.7]);
  pins(CN2).forEach(([u, v, w], i) => lead([[133.4 + i * 1.2, 72.6, 12.4], [134.2 + i * 1.1, 74.8, 11.2], [135.8 + i * 1.0, 78.2 + i * 0.6, 9.9], [139.0 + i * 0.3, 82.0 + i * 1.7, 9.5], [141.2, i > 2 ? 91.9 : 83.2 + i * 2.0, 9.9], [142.5, i > 2 ? 91.7 : v, 10.9], [143.5, v + (i > 2 ? 0.8 : 0), 12.2], [143.95, v + (i > 2 ? 0.5 : 0), 13.9], [u - 0.1, v, w + 1.5], [u, v, w + 0.45]]));
  pins(CN3).forEach(([u, v, w], i) => { const t = i * 2.1, twist = (a, y, z, k) => [a, y + 0.7 * Math.cos(k * 1.9 + t), z + 0.7 * Math.sin(k * 1.9 + t)]; lead([[113.4 + i * 1.3, 71.1, 20.6], [117.2 + i * 0.5, 70.3 + i * 0.2, 19.8], [119.9, 70.4 + i * 0.5, 17.6], [120.4, 72.6 + i * 0.5, 15.4], ...[[122.6, 74.6, 14.4], [125.4, 76.4, 14.3], [128.2, 77.4, 14.3], [131.0, 77.8, 14.3], [134.0, 77.8, 14.3], [137.0, 77.6, 14.2], [139.8, 77.4, 14.0]].map(([a, y, z], k) => twist(a, y, z, k)), [143.2, v, w + 1.4], [u - 0.2, v, w + 1.6], [u, v, w + 0.45]]); });
  pins(CN4).forEach(([u, v, w], i) => lead([[141.2, 23.0, 14.4 + i * 1.3], [141.4, 27.4, 15.2 + i * 1.0], [139.8, 32.6, 15.6 + i * 0.8], [136.6 + i * 0.3, 36.6, 15.0 + i * 0.9], [135.6 + i * 0.4, 38.8 + i * 0.5, 14.2 + i * 0.9], [137.6, 40.2 + i * 1.2, 14.0 + i * 0.6], [142.2, v, w + 1.4], [u - 0.2, v, w + 1.6], [u, v, w + 0.45]]));
  { const P = D.eject.board, ends = [[104.6, 81.0], [107.4, 82.0], [110.0, 83.0]]; ends.forEach(([a, e], i) => lead([[a, P.v[1] + 0.6, 25.8 - i * 0.2], [a + 2.6, 75.4 + i * 0.6, 26.0 - i * 0.3], [112.6, 76.2 + i * 0.7, 25.9 - i * 0.1], [115.2, 78.0 + i * 0.7, 25.8 - i * 0.5], [116.2, e - 0.6, 25.0 - i * 1.2], [116.6, e, 24.4 - i * 1.2]])); }
  const turns = (u, v, from, count, dir, shank) => s(p.lineup(count, b.dir([0, 0, 1]).map((c) => round(dir * c * 0.45, 1e5)), [b.pipe(u, v, Math.min(from, from + dir * 0.2), Math.max(from, from + dir * 0.2), shank, shank * 0.84, "steel")], "steel"));
  const screw = (u, v, low, { head = 2.35, tall = 1.6, long = 5, washer = 0, shank = 1.25 } = {}) => { if (washer) s(b.pipe(u, v, low, low + 0.5, washer, shank + 0.05, "steel")); const a = low + (washer ? 0.5 : 0); s(b.post(u, v, a, a + tall, head, "steel")); for (const e of [[1, 0, 0], [0, 1, 0]]) s(b.bar([u, v, a + tall - 0.45], [2.6, 0.6, 0.9], e, [-e[1], e[0], 0], "steel", { density: -0.5 })); s(b.post(u, v, a - long, a, shank * 0.86, "steel")); turns(u, v, a - 0.42, Math.floor((long - 0.6) / 0.45), -1, shank); };
  for (const [u, v] of [[20.35, 9.9], [20.9, 90.1], [128.3, 7.2], [122.2, 76.8]]) screw(u, v, 8.6, { long: 4 });
  screw(90.2, 62.0, 10.4, { long: 5.8 }); screw(122.2, 71.6, 10.4, { long: 5.8 }); screw(...D.eject.armHoles[1].slice(0, 2), D.eject.armW[1], { long: 6 }); screw(...D.eject.lugHole.slice(0, 2), 19.4, { long: 5 }); screw(118.7, 28.9, 8.2, { washer: 3.55, long: 3.7 });
  for (const [u, v] of D.head.clampScrews) screw(u, v, D.head.clamp[5], { head: 1.8, tall: 1.4, long: 5, shank: 1.0 });
  for (const [a, z] of D.casting.rodseats) { const u = (a + z) / 2, v = 34.2; s(b.taper(u, v, 9.6, 10.9, 1.1, 2.05, "steel")); s(b.post(u, v, 10.9, 11.6, 2.05, "steel")); for (const e of [[1, 0, 0], [0, 1, 0]]) s(b.bar([u, v, 11.2], [2.6, 0.65, 0.8], e, [-e[1], e[0], 0], "steel", { density: -0.5 })); s(b.post(u, v, 6.4, 9.6, 1.05, "steel")); }
  const under = (u, v, face, { head = 2.35, tall = 1.5, long = 5, shank = 1.25, toothed = false } = {}) => { if (toothed) { s(b.pipe(u, v, face - 0.45, face, 2.9, shank + 0.05, "steel")); s(b.around([u, v, 0], [0, 0, 1], 12, [b.box(u + 2.8, u + 3.4, v - 0.35, v + 0.35, face - 0.5, face, "steel")], "steel")); } const a = face - (toothed ? 0.45 : 0); s(b.post(u, v, a - tall, a, head, "steel")); for (const e of [[1, 0, 0], [0, 1, 0]]) s(b.bar([u, v, a - tall + 0.45], [2.6, 0.6, 0.9], e, [-e[1], e[0], 0], "steel", { density: -0.5 })); s(b.post(u, v, a, a + long, shank * 0.86, "steel")); turns(u, v, a + 0.42, Math.floor((long - 0.6) / 0.45), 1, shank); };
  for (const [u, v] of D.yokePlate.screws) under(u, v, D.yokePlate.w[0], { long: 6 });
  under(128.5, 13.7, D.board.w[0], { toothed: true, long: 6 }); under(144.9, 94.7, D.board.w[0], { long: 4.6 });
  s(b.pipe(144.9, 94.7, top, 7.4, 2.6, 1.26, "brass")); s(b.pipe(144.9, 94.7, 7.4, 8.2, 3.0, 0, "steel"));
  for (const [u, v] of D.eject.screws) under(u, v, D.eject.coverW[0], { head: 1.75, tall: 1.3, long: 5.4, shank: 0.95 });
  for (const [v, w] of D.bracket.sockets) { s(b.rod([131.0, v, w], [133.0, v, w], 2.0, "steel")); s(b.rod([128.35, v, w], [131.0, v, w], 1.0, "steel")); }
}
