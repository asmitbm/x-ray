import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));

const plus = (a, b) => a.map((c, i) => c + b[i]);
const times = (a, s) => a.map((c) => c * s);
const NAMES = ["x", "y", "z"];
const single = (v) => { const k = v.findIndex((c) => Math.abs(Math.abs(c) - 1) < 1e-9); return k; };
const tidy = (v) => v.map((c) => (Math.abs(c) < 1e-9 ? 0 : c));

export function frame(corner, A, B, H, plate) {
  const f = { corner, A, B, H, plate };
  const axes = [A, B, H], straight = axes.every((v) => single(v) >= 0);
  f.dir = ([a, b, h]) => tidy(A.map((c, i) => a * c + b * B[i] + h * H[i]));
  f.at = (a, b, h) => corner.map((c, i) => c + a * A[i] + b * B[i] + h * H[i]);
  f.pt = ([a, b, h]) => f.at(a, b, h);
  f.axis = (v) => { const d = f.dir(v), k = single(d); return k >= 0 ? NAMES[k] : d; };
  f.sub = ([a, b, h], e1, e2, e3 = [0, 0, 1]) => frame(f.at(a, b, h), f.dir(e1), f.dir(e2), f.dir(e3), plate);
  f.box = (at, size, material, extra = {}) => {
    const { u, v, ...rest } = extra;
    if (u) return p.box(f.pt(at), size, material, { u: f.dir(u), v: f.dir(v), ...rest });
    if (!straight) return p.box(f.pt(at), size, material, { u: tidy(A), v: tidy(B), ...rest });
    const out = [0, 0, 0];
    axes.forEach((w, i) => { out[single(w)] = size[i]; });
    return p.box(f.pt(at), out, material, rest);
  };
  f.span = (a, b, material, extra) => f.box(a.map((c, i) => (c + b[i]) / 2), a.map((c, i) => Math.abs(b[i] - c)), material, extra);
  f.cyl = (at, axis, r, length, material, extra) => p.cyl(f.pt(at), f.axis(axis), r, length, material, extra);
  f.tube = (at, axis, r, inner, length, material, extra) => p.tube(f.pt(at), f.axis(axis), r, inner, length, material, extra);
  f.cone = (at, axis, r, length, material, extra) => p.cone(f.pt(at), f.dir(axis), r, length, material, extra);
  f.turned = (at, axis, loop, material, extra) => p.turned(f.dir(axis), loop, material, { at: f.pt(at), ...extra });
  f.sphere = (at, r, material, extra) => p.sphere(f.pt(at), r, material, extra);
  f.wire = (points, r, material, extra) => p.wire(points.map(f.pt), r, material, extra);
  f.strip = (points, across, width, thick, material, extra) => p.strip(points.map(f.pt), f.dir(across), width, thick, material, extra);
  f.track = (points, width, material) => p.strip(points.map((q) => f.pt(q).map((c) => Math.round(c * 100) / 100)), H, width, 0.04, material, { normal: H });
  f.coil = (at, axis, r, length, turns, wire, material, extra) => p.coil(f.pt(at), f.axis(axis), r, length, turns, wire, material, extra);
  f.row = (count, step, of, material, extra) => p.lineup(count, f.dir(step), of, material, extra);
  f.turn = (at, axis, count, of, material, extra) => p.array(f.dir(axis), count, of, material, { at: f.pt(at), ...extra });
  f.group = (of, material, extra) => p.lineup(1, [0, 0, 0], of, material, extra);
  f.sheet = (loops, h0, h1, material, extra) => plate(f, Array.isArray(loops[0][0]) ? loops : [loops], h0, h1, material, extra);
  return f;
}

export const flatPlate = (f, loops, h0, h1, material, extra = {}) => p.outline(loops.map((loop) => loop.map(([a, b]) => f.at(a, b, 0).slice(0, 2))), h1 - h0, material, { view: "top", z: f.at(0, 0, (h0 + h1) / 2)[2], smooth: false, ...extra });
export const uprightPlate = (f, loops, h0, h1, material, extra = {}) => p.outline(loops.map((loop) => loop.map(([a, b]) => { const q = f.at(a, b, 0); return [q[0], -q[2]]; })), h1 - h0, material, { view: "side", z: f.at(0, 0, (h0 + h1) / 2)[1], smooth: false, ...extra });
export const rounded = (a0, b0, a1, b1, r, n = 5) => { const out = []; for (const [ca, cb, q] of [[a1 - r, b1 - r, 0], [a0 + r, b1 - r, 1], [a0 + r, b0 + r, 2], [a1 - r, b0 + r, 3]]) for (let i = 0; i <= n; i++) { const t = ((q + i / n) * Math.PI) / 2; out.push([ca + r * Math.cos(t), cb + r * Math.sin(t)]); } return out; };
export const ring = (a, b, r, n = 24) => Array.from({ length: n }, (_, i) => [a + r * Math.cos((i / n) * 2 * Math.PI), b + r * Math.sin((i / n) * 2 * Math.PI)]);

const EPOXY = "fibreglass";

export function fingers(pins, L, W, paddle) {
  const m = pins / 2, [pa, pb] = paddle, g = 0.45, big = pins >= 28;
  const walk = (A, B, low, t) => { const side = B - low, S = 2 * side + 2 * A, s = t * S; return s < side ? [-A, low + s] : s < side + 2 * A ? [-A + s - side, B] : [A, B - (s - side - 2 * A)]; };
  const far = big ? [Math.min(L / 2 - 4, pa / 2 + g + pins * 0.16), Math.min(W / 2 - 1.9, pb / 2 + g + 2.2)] : [Math.min(L / 2 - 1.6, pa / 2 + g + 1.5), W / 2 - 1.0], out = [];
  for (let i = 0; i < m; i++) {
    const x = (i - (m - 1) / 2) * 2.54, t = (i + 0.5) / m, knee = [x, W / 2 - (big ? 1.0 : 0.55)], mid = walk(far[0], far[1], 0.35, t), tip = walk(pa / 2 + g, pb / 2 + g, 0.25, t);
    out.push([[x, W / 2 - 0.05], knee, big ? 1.05 : 0.95], [knee, mid, big ? 0.6 : 0.5], [mid, tip, 0.3]);
  }
  return out;
}

export function dip(f, d, T, { tail = 1.3, stand = 0.45, fine = true } = {}) {
  const [L, W, H] = d.size, m = d.pins / 2, x0 = (-(m - 1) / 2) * 2.54, mid = stand + H * 0.5, half = d.row / 2, out = [];
  out.push(f.box([0, 0, stand + H / 2], [L, W, H], EPOXY, { density: 1.15 }));
  const notch = Math.min(1.9, W * 0.24);
  out.push(f.box([-L / 2 + notch / 2, 0, stand + H - H * 0.2], [notch, notch * 1.15, H * 0.4], EPOXY, { density: -1.15 }));
  if (d.pins >= 40) for (const s of [-1, 1]) out.push(f.cyl([s * L * 0.36, 0, stand + H - 0.2], [0, 0, 1], d.pins > 40 ? 2.1 : 1.5, 0.4, EPOXY, { density: -1.15 }));
  if (d.pad) {
    const [pa, pb] = d.pad, [da, db] = d.die;
    out.push(f.box([0, 0, mid], [pa, pb, 0.25], "copper"));
    for (const s of [-1, 1]) out.push(f.box([(s * (pa / 2 + L / 2)) / 2, 0, mid], [L / 2 - pa / 2, 0.5, 0.25], "copper"));
    out.push(f.box([0, 0, mid + 0.14], [da, db, 0.03], "solder", { density: 0.8 }), f.box([0, 0, mid + 0.355], [da, db, 0.4], "silicon"));
    const half1 = [];
    for (const [a, b, w] of fingers(d.pins, L, W, d.pad)) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len, 0]; half1.push(f.box([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, mid], [len + w * 0.35, w, 0.25], "copper", { u, v: [-u[1], u[0], 0] })); }
    if (fine && d.pins >= 28) fingers(d.pins, L, W, d.pad).filter((_, i) => i % 3 === 2).forEach(([, tip], i) => { const e = [Math.max(-da / 2 + 0.15, Math.min(da / 2 - 0.15, tip[0] * 0.86)), Math.max(0.1, Math.min(db / 2 - 0.15, tip[1] * 0.86))]; half1.push(f.wire([[tip[0], tip[1], mid + 0.13], [(tip[0] + e[0]) / 2, (tip[1] + e[1]) / 2, mid + 0.85], [e[0], e[1], mid + 0.57]], 0.018, "tungsten", { density: 1.1 })); });
    out.push(f.turn([0, 0, 0], [0, 0, 1], 2, half1, "copper"));
  }
  const legs = [];
  for (const s of [-1, 1]) legs.push(f.box([x0, s * ((W / 2 + half) / 2), mid], [1.45, half - W / 2 + 0.25, 0.25], "copper"), f.box([x0, s * half, (mid + 0.35) / 2 + 0.05], [1.45, 0.25, mid - 0.3], "copper"), f.box([x0, s * half, (0.5 - T - tail) / 2], [0.46, 0.25, 0.5 + T + tail], "copper"));
  out.push(f.row(m, [2.54, 0, 0], legs, "copper"));
  return out;
}

export const joint = (f, x, y, T, r = 0.36, pad = 0.7, drop = 1.0, { pin = r * 0.56, plated = true } = {}) => [...(plated ? [f.tube([x, y, -T / 2], [0, 0, 1], r, pin, T, "solder", { density: 0.85 })] : []), f.cone([x, y, -T - drop / 2], [0, 0, 1], [pin + 0.06, pad], drop, "solder", { inner: pin, inner2: pin, density: 0.85 })];

export function dipSolder(f, d, T, { plated = true } = {}) {
  const m = d.pins / 2, x0 = (-(m - 1) / 2) * 2.54;
  return [f.row(m, [2.54, 0, 0], [-1, 1].flatMap((s) => joint(f, x0, (s * d.row) / 2, T, plated ? 0.36 : 0.45, plated ? 0.7 : 1.0, 1.0, { pin: 0.2, plated })), "solder")];
}

export function leaded(f, a, b, h, r, T, { tail = 1.2, bend = 1.0, material = "copper", body = 6 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], g = f.sub([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [e[0], e[1], 0], [-e[1], e[0], 0]);
  const wires = [-1, 1].map((s) => g.wire([[s * (body / 2 - 0.3), 0, h], [s * (L / 2 - bend), 0, h], [s * (L / 2 - bend * 0.3), 0, h - bend * 0.3], [(s * L) / 2, 0, h - bend], [(s * L) / 2, 0, -T - tail]], r, material));
  return { g, L, wires };
}

export const dogbone = (g, h, L, r, material, extra = {}) => [g.cyl([0, 0, h], [1, 0, 0], r * 0.84, L * 0.64, material, extra), ...[-1, 1].map((s) => g.cyl([s * L * 0.41, 0, h], [1, 0, 0], r, L * 0.18, material, extra))];

export function resistor(f, a, b, T, { L = 6.3, r = 1.15, lead = 0.28, lift = 0 } = {}) {
  const h = r + 0.1 + lift, { g, wires } = leaded(f, a, b, h, lead, T, { body: L, bend: 1.0 });
  return [...wires, ...dogbone(g, h, L, r, EPOXY, { density: 0.8 }), g.cyl([0, 0, h], [1, 0, 0], r * 0.62, L * 0.86, "ceramic", { density: 1 }), ...[-1, 1].map((s) => g.tube([s * L * 0.41, 0, h], [1, 0, 0], r * 0.9, r * 0.62, L * 0.17, "steel"))];
}

export function glassDiode(f, a, b, T, { L = 3.9, r = 0.95, lead = 0.25, slug = 0.6 } = {}) {
  const h = r + 0.1, { g, wires } = leaded(f, a, b, h, lead, T, { body: L, bend: 1.0 });
  return [...wires, g.cyl([0, 0, h], [1, 0, 0], r, L, "glass"), ...[-1, 1].map((s) => g.cyl([s * (L * 0.27 + 0.1), 0, h], [1, 0, 0], slug, L * 0.42, "copper", { density: 0.9 })), g.box([0, 0, h], [0.22, 0.7, 0.7], "silicon")];
}

export function epoxyDiode(f, a, b, T, { L = 5.2, r = 1.35, lead = 0.4, lift = 0 } = {}) {
  const h = r + 0.15 + lift, { g, wires } = leaded(f, a, b, h, lead, T, { body: L, bend: 1.3 });
  return [...wires, g.cyl([0, 0, h], [1, 0, 0], r, L, EPOXY, { density: 1.2 }), ...[-1, 1].map((s) => g.cyl([s * (L * 0.2), 0, h], [1, 0, 0], Math.min(r * 0.62, lead * 2.1), L * 0.24, "copper")), g.cyl([0, 0, h], [1, 0, 0], Math.min(r * 0.5, lead * 1.6), L * 0.1, "silicon"), g.cyl([0, 0, h], [1, 0, 0], Math.min(r * 0.55, lead * 1.8), 0.14, "solder")];
}

export function axialChip(f, a, b, T, { L = 3.7, r = 1.28, lead = 0.25 } = {}) {
  const h = r + 0.1, { g, wires } = leaded(f, a, b, h, lead, T, { body: L, bend: 1.0 });
  return [...wires, g.cyl([0, 0, h], [1, 0, 0], r, L * 0.66, EPOXY, { density: 0.7 }), ...[-1, 1].map((s) => g.cone([s * L * 0.415, 0, h], [s, 0, 0], [r, r * 0.62], L * 0.17, EPOXY, { density: 0.7 })), g.box([0, 0, h], [L * 0.5, 1.5, 1.1], "bariumtitanate", { density: 0.8 }), ...[-1, 1].map((s) => g.box([s * L * 0.29, 0, h], [L * 0.1, 1.55, 1.15], "solder", { density: 0.8 }))];
}

export function axialCan(f, a, b, T, { L = 12.5, r = 3.1, lead = 0.3 } = {}) {
  const h = r + 0.1, { g, wires } = leaded(f, a, b, h, lead, T, { body: L, bend: 1.4 });
  return [...wires, g.tube([0, 0, h], [1, 0, 0], r, r - 0.3, L, "aluminium"), g.cyl([L / 2 - 0.2, 0, h], [1, 0, 0], r - 0.3, 0.4, "aluminium"), g.cyl([-L / 2 + 1.0, 0, h], [1, 0, 0], r - 0.3, 2.0, "rubber", { density: 1.3 }), ...rolls(g, [0.7, 0, h], [1, 0, 0], r - 0.55, L - 3.6)];
}

export function rolls(g, at, axis, r, L, core = 0.6) {
  const n = Math.max(2, Math.min(7, Math.round((r - core) / 0.95))), out = [];
  for (let i = 0; i < n; i++) { const ro = r - ((r - core) * i) / n, ri = r - ((r - core) * (i + 1)) / n; out.push(g.tube(at, axis, ro, ro - (ro - ri) * 0.42, L, "aluminium", { density: 0.95 }), g.tube(at, axis, ro - (ro - ri) * 0.42, ri, L * 0.96, "aluminium", { density: 0.4 })); }
  return out;
}

export function radialCan(f, a, b, T, { r = 8, L = 25, lead = 0.4, lean = null, tail = 1.3 } = {}) {
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], up = lean ? [lean[0], lean[1], Math.sqrt(1 - lean[0] ** 2 - lean[1] ** 2)] : [0, 0, 1], g = lean ? f.sub([c[0], c[1], 0], cross3([0, 1, 0], up), [0, 1, 0], up) : f.sub([c[0], c[1], 0], [1, 0, 0], [0, 1, 0]);
  const out = [g.tube([0, 0, L / 2 + 0.2], [0, 0, 1], r, r - 0.35, L, "aluminium"), g.cyl([0, 0, L + 0.05], [0, 0, 1], r - 0.35, 0.3, "aluminium"), g.cyl([0, 0, 2.1], [0, 0, 1], r - 0.35, 3.2, "rubber", { density: 1.3 }), g.tube([0, 0, 2.2], [0, 0, 1], r - 0.35, r - 0.8, 0.9, "aluminium"), ...rolls(g, [0, 0, (L + 4.4) / 2], [0, 0, 1], r - 0.75, L - 5.4)];
  for (const q of [a, b]) out.push(f.wire([[q[0], q[1], 4.6], [q[0], q[1], -T - tail]], lead, "copper"), f.cyl([q[0], q[1], 4.0], [0, 0, 1], lead * 1.9, 1.6, "aluminium"));
  return out;
}

export const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export { plus, times, EPOXY };

const DATA = read("logic.json");
const T = DATA.size.thick;

export const PARTS = [
  { id: "logic-board", assembly: "logic", label: "Logic board: 225 by 222.5 mm, four layers of copper in fibreglass", material: "pcb" },
  { id: "logic-copper", assembly: "logic", label: "Copper: two planes with the gap round the ports, tracks and plated holes", material: "copper" },
  { id: "logic-cpu", assembly: "logic", label: "Processor: Motorola 68000 at 7.83 MHz in its 64 pin package", material: "copper" },
  { id: "logic-rom", assembly: "logic", label: "ROM: two chips in sockets, 128 KB with the Toolbox", material: "copper" },
  { id: "logic-io", assembly: "logic", label: "Port chips: NCR 5380 for SCSI, Zilog 8530 for serial, VTI 6522 for keyboard, mouse and timers", material: "copper" },
  { id: "logic-iwm", assembly: "logic", label: "Disk controller: Apple's Integrated Woz Machine", material: "copper" },
  { id: "logic-pal", assembly: "logic", label: "Programmed logic: TSM, TSG, LAG, ASG, CAS and two BMU chips that time memory and screen", material: "copper" },
  { id: "logic-ttl", assembly: "logic", label: "Small chips: 16 of the 74 series, line drivers and receivers, sound chip and clock chip", material: "copper" },
  { id: "logic-ram", assembly: "logic", label: "Memory: four modules of 256 KB, eight chips on each", material: "copper" },
  { id: "logic-simm", assembly: "logic", label: "Memory sockets: two double ones that hold the modules at a slant", material: "plastic" },
  { id: "logic-clock", assembly: "logic", label: "Clock: 15.6672 MHz oscillator in its can and the 32.768 kHz watch crystal", material: "steel" },
  { id: "logic-filters", assembly: "logic", label: "Filters: four networks that quiet the port lines", material: "ceramic" },
  { id: "logic-resistors", assembly: "logic", label: "Resistors: 42 single ones, three packs and two diodes", material: "ceramic" },
  { id: "logic-capacitors", assembly: "logic", label: "Capacitors: 41 small ones and six electrolytics", material: "bariumtitanate" },
  { id: "logic-coils", assembly: "logic", label: "Chokes: two rings that feed the ports, a small coil and a bead", material: "ferrite" },
  { id: "logic-regulator", assembly: "logic", label: "Regulator: 7905 that makes minus 5 volts", material: "copper" },
  { id: "logic-dports", assembly: "logic", label: "D sockets: SCSI with 25 contacts, disk drive with 19, mouse with 9", material: "steel" },
  { id: "logic-serial", assembly: "logic", label: "Serial ports: two round sockets with 8 contacts, for printer and modem", material: "steel" },
  { id: "logic-sound", assembly: "logic", label: "Sound jack: 3.5 mm, switches the speaker off", material: "steel" },
  { id: "logic-keyboard", assembly: "logic", label: "Keyboard socket: telephone type with four spring wires", material: "plastic" },
  { id: "logic-headers", assembly: "logic", label: "Headers: ten pins for power and picture, twenty for the disk drive", material: "brass" },
  { id: "logic-switches", assembly: "logic", label: "Reset and interrupt contacts: for the programmer's switch at the side", material: "brass" },
  { id: "logic-bracket", assembly: "logic", label: "Port shield: steel strip that screws to the chassis", material: "steel" },
  { id: "logic-solder", assembly: "logic", label: "Solder: about 1,300 joints and 448 filled through holes", material: "solder" },
];

const SHAPES = ["logic-board"];

export const boardFrame = (place) => { const { back, across, up } = place.axes.logic; return frame(place.logic, back, across, up, flatPlate).sub([0, 0, T], [1, 0, 0], [0, 1, 0]); };

const facing = (f, loops, a0, a1, material, extra = {}) => { const x = (f.at(a0, 0, 0)[0] + f.at(a1, 0, 0)[0]) / 2; return p.outline(loops.map((loop) => loop.map(([b, h]) => { const q = f.at(0, b, h); return [q[1], -q[2]]; })), Math.abs(a1 - a0), material, { view: "front", z: x, smooth: false, ...extra }); };
const flank = (f, loops, b0, b1, material, extra = {}) => { const y = (f.at(0, b0, 0)[1] + f.at(0, b1, 0)[1]) / 2; return p.outline(loops.map((loop) => loop.map(([a, h]) => { const q = f.at(a, 0, h); return [q[0], -q[2]]; })), Math.abs(b1 - b0), material, { view: "side", z: y, smooth: false, ...extra }); };

function dShape(b, h, wide, tall, r) {
  const slope = Math.tan((10 * Math.PI) / 180) * tall, top = wide / 2, low = wide / 2 - slope;
  return p.roundPolygon([[b - top, h + tall / 2], [b + top, h + tall / 2], [b + low, h - tall / 2], [b - low, h - tall / 2]], r, 5);
}

function dSocket(f, add, part, pads, { flange, shell }) {
  const posts = pads.filter((q) => q[2]), pins = pads.filter((q) => !q[2]), mid = (posts[0][1] + posts[1][1]) / 2, hc = 6.3, back = 226.3, front = Math.min(...pins.map((q) => q[0]));
  const outer = dShape(mid, hc, shell, 7.9, 2.4), inner = dShape(mid, hc, shell - 1.0, 6.9, 2.0);
  add(facing(f, [outer, inner], back, back + 6.0, "steel"), part);
  const half = shell / 2 - 0.6, cap = 9.4, face = 214.8;
  add(facing(f, [rounded(mid - flange / 2, 0.05, mid + flange / 2, 12.5, 0.8, 2), dShape(mid, hc, shell - 1.0, 6.9, 2.0), ...posts.map((q) => ring(q[1], hc, 1.6, 16))], back - 0.6, back, "steel"), part);
  add(facing(f, [dShape(mid, hc, shell - 1.2, 6.7, 1.9)], back - 2.7, back + 5.4, "plastic", { density: 1.1 }), part);
  add(facing(f, [rounded(mid - flange / 2 + 0.2, 0.15, mid + flange / 2 - 0.2, 12.4, 0.8, 2), ...posts.map((q) => ring(q[1], hc, 1.6, 16))], back - 2.7, back - 0.6, "plastic", { density: 0.9 }), part);
  add(f.span([face, mid - half, cap - 1.3], [back - 2.7, mid + half, cap], "plastic"), part);
  add(f.span([face, mid - half + 1.2, 6.9], [face + 1.4, mid + half - 1.2, cap - 1.3], "plastic"), part);
  for (const s of [-1, 1]) add(f.span([face, mid + s * half, 0.1], [back - 2.7, mid + s * (half - 1.2), cap - 1.3], "plastic"), part);
  for (const q of posts) {
    add(f.span([face - 0.4, q[1] - 3.6, 0.05], [back - 2.7, q[1] + 3.6, 2.7], "plastic"), part);
    add([f.tube([q[0], q[1], (3.3 - T - 0.6) / 2], [0, 0, 1], 1.55, 1.15, 3.3 + T + 0.6, "brass"), f.tube([q[0], q[1], 3.0], [0, 0, 1], 2.3, 1.15, 0.6, "brass"), f.tube([q[0], q[1], -T - 0.35], [0, 0, 1], 2.3, 1.15, 0.6, "brass")], part);
    add([f.tube([back + 2.9, q[1], hc], [1, 0, 0], 2.1, 1.25, 5.8, "steel"), f.cyl([back - 2.2, q[1], hc], [1, 0, 0], 1.45, 4.6, "steel"), f.tube([back - 3.5, q[1], hc], [1, 0, 0], 2.0, 1.45, 1.6, "steel")], part);
    add(f.strip([[back + 0.25, q[1], 10.0], [back + 0.25, q[1], 12.75], [back - 2.95, q[1], 12.75], [back - 2.95, q[1], 10.6]], [0, 1, 0], 2.2, 0.35, "steel"), part);
  }
  const rows = [...new Set(pins.map((q) => Math.round(q[0] * 10) / 10))].sort((a, b) => a - b);
  for (const [k, row] of rows.entries()) {
    const line = pins.filter((q) => Math.abs(q[0] - row) < 0.3).sort((a, b) => a[1] - b[1]), n = line.length, step = (line[n - 1][1] - line[0][1]) / (n - 1), a0 = line[0][0], b0 = line[0][1], h = hc + (k === 0 ? 1.42 : -1.42);
    add(f.row(n, [0, step, 0], [f.tube([back + 2.0, b0, h], [1, 0, 0], 0.92, 0.55, 6.2, "brass"), f.box([(back - 1.1 + a0) / 2, b0, h], [back - 1.1 - a0 + 0.5, 0.6, 0.35], "brass"), f.box([a0, b0, (h - T - 1.3) / 2], [0.35, 0.6, h + T + 1.3], "brass")], "brass"), part);
    add(f.row(n, [0, step, 0], joint(f, a0, b0, T, 0.54, 0.78, 1.0), "solder"), "logic-solder");
  }
}

function serialSocket(f, add, pads, b) {
  const part = "logic-serial", a0 = 213.5, a1 = 225.4, w = 13.7, h = 12.9, hc = 7.0;
  add(f.span([a0, b - w / 2, 0.1], [a1 + 0.3, b + w / 2, h - 0.35], "plastic", { density: 0.8 }), part);
  add(f.cyl([(a0 + a1) / 2 + 2.4, b, hc], [1, 0, 0], 4.9, a1 - a0 - 5.2, "plastic", { density: -0.8 }), part);
  add([f.span([a0 + 0.3, b - 6.5, h - 0.35], [a1 - 2.1, b + 6.5, h], "steel"), ...[-1, 1].map((s) => f.span([a0 + 2.4, b + s * (w / 2), 0.4], [a1 - 3.2, b + s * (w / 2 - 0.35), h - 0.35], "steel"))], part);
  add([f.tube([(a0 + a1) / 2 + 2.6, b, hc], [1, 0, 0], 4.85, 4.45, a1 - a0 - 5.6, "steel"), f.cyl([a1 - 5.2, b, hc], [1, 0, 0], 4.3, 5.0, "plastic", { density: 1.1 })], part);
  add([...[-1, 1].map((s) => f.span([219.2, b + s * 6.75 - 0.2, -T - 1.3], [221.6, b + s * 6.75 + 0.2, 1.0], "steel")), f.span([221.25, b - 1.1, -T - 1.3], [221.65, b + 1.1, 2.4], "steel")], part);
  const spots = [[-2.65, 2.6], [0, 2.6], [2.65, 2.6], [-3.35, 0], [-0.75, 0], [3.35, 0], [-1.3, -2.55], [1.3, -2.55]];
  const order = pads.slice().sort((p0, q0) => p0[0] - q0[0] || p0[1] - q0[1]), front = order.slice(0, 4).sort((x, y) => x[1] - y[1]), rear = order.slice(4).sort((x, y) => x[1] - y[1]);
  const pairs = [...front.map((q, i) => [q, spots[[0, 3, 1, 2][i]]]), ...rear.map((q, i) => [q, spots[[6, 4, 7, 5][i]]])];
  add(f.group(pairs.flatMap(([q, s]) => [f.tube([a1 - 3.6, b + s[0], hc + s[1]], [1, 0, 0], 0.62, 0.36, 7.4, "brass"), f.wire([[a1 - 7.2, b + s[0], hc + s[1]], [q[0] + 0.9, b + s[0], hc + s[1]], [q[0], q[1], hc + s[1] - 1.2], [q[0], q[1], -T - 1.2]], 0.3, "brass")]), "brass"), part);
  add(f.group(pairs.flatMap(([q]) => joint(f, q[0], q[1], T, 0.5, 0.72, 0.9)), "solder"), "logic-solder");
  add([...[-1, 1].map((s) => f.span([219.0, b + s * 6.75 - 0.35, -T - 0.01], [221.8, b + s * 6.75 + 0.35, 0.01], "pcb", { density: -1 })), f.span([221.1, b - 1.3, -T - 0.01], [221.8, b + 1.3, 0.01], "pcb", { density: -1 })], "logic-board");
  add(f.group([[220.4, b - 6.75], [220.4, b + 6.75], [221.45, b]].flatMap(([a, v]) => [f.cone([a, v, -T - 0.4], [0, 0, 1], [0.7, 1.35], 0.8, "solder", { density: 0.7 })]), "solder"), "logic-solder");
}

const LEAN = (22.5 * Math.PI) / 180, ALONG = [Math.cos(LEAN), 0, Math.sin(LEAN)], NORMAL = [-Math.sin(LEAN), 0, Math.cos(LEAN)];

function memorySocket(f, add, front, first) {
  const part = "logic-simm", mid = first + 36.83, d = { density: 1.15 }, put = (a0, b0, h0, a1, b1, h1) => f.span([a0, b0, h0], [a1, b1, h1], "plastic", d), side = (s, a0, b0, h0, a1, b1, h1) => put(a0, mid + s * b0, h0, a1, mid + s * b1, h1), rows = [front, front + 12.7];
  for (const a of rows) {
    add(flank(f, [[[a - 4.4, 0.3], [a - 4.4, 5.2], [a - 1.3, 5.2], [a - 1.3, 1.2], [a + 0.9, 1.2], [a + 0.9, 4.2], [a + 3.85, 5.4], [a + 3.85, 0.3]]], mid - 38.5, mid + 38.5, "plastic", d), part);
    add(f.row(30, [0, 2.54, 0], [f.span([a - 2.3, first - 0.45, 1.3], [a - 1.35, first + 0.45, 5.15], "plastic", { density: -1.15 }), f.span([a + 0.95, first - 0.45, 1.3], [a + 1.95, first + 0.45, 4.15], "plastic", { density: -1.15 })], "plastic"), part);
    add(f.row(30, [0, 2.54, 0], [f.strip([[a, first, -T - 1.2], [a, first, 1.6], [a - 1.7, first, 2.3], [a - 1.8, first, 4.6], [a - 1.1, first, 5.5], [a - 0.4, first, 5.6]], [0, 1, 0], 0.7, 0.25, "brass"), f.strip([[a, first, 1.6], [a + 1.4, first, 2.2], [a + 1.6, first, 3.7], [a + 0.7, first, 4.32]], [0, 1, 0], 0.7, 0.25, "brass")], "brass"), part);
    add(f.row(30, [0, 2.54, 0], joint(f, a, first, T, 0.5, 0.82, 0.9), "solder"), "logic-solder");
    module(f.sub([a - 0.97, mid, 4.47], ALONG, [0, 1, 0], NORMAL), add);
    const g = f.sub([a - 0.97, mid, 4.47], ALONG, [0, 1, 0], NORMAL);
    for (const s of [-1, 1]) {
      add([side(s, a - 1.65, 38.5, 0.3, a - 1.3, 45.0, 6.1), side(s, a - 1.3, 38.5, 5.65, a - 0.35, 45.0, 6.1), side(s, a - 2.7, 38.5, 0.3, a - 1.65, 46.0, 1.4), side(s, a - 1.3, 38.5, 0.3, a + 1.2, 46.0, 1.4)], part);
      add([g.box([7.2, s * 40.5, -1.45], [7.6, 3.1, 1.6], "plastic", d), side(s, a + 1.9, 38.95, 0.3, a + 5.2, 42.05, 3.9), side(s, a + 5.2, 38.95, 0.3, a + 6.4, 42.05, 5.1), g.cyl([10.16, s * 41.07, 0.0], [0, 0, 1], 1.35, 1.5, "plastic", d)], part);
      add([side(s, a + 0.4, 44.5, 0.3, a + 1.4, 46.0, 3.0), side(s, a + 1.2, 44.65, 1.2, a + 7.2, 45.4, 4.4), side(s, a + 7.0, 44.65, 1.2, a + 9.9, 45.6, 9.6), g.box([10.2, s * 44.6, 1.25], [2.6, 1.9, 1.1], "plastic", d)], part);
      const peg = DATA.holes.find((q) => Math.hypot(q[0] - a, q[1] - (mid + s * 46.3)) < 1);
      add(f.cyl([peg[0], peg[1], -T / 2], [0, 0, 1], s < 0 ? 0.92 : 1.3, T + 1.4, "plastic", d), part);
    }
    add(side(-1, a - 0.6, 42.5, 1.4, a + 1.4, 44.3, 4.4), part);
  }
  for (const s of [-1, 1]) add([side(s, front - 1.95, 46.0, 0.3, front + 2.2, 48.1, 5.4), side(s, front + 2.2, 46.0, 0.3, front + 9.8, 48.1, 3.8), side(s, front + 9.8, 46.0, 0.3, front + 10.75, 48.1, 1.4), side(s, front + 10.75, 46.0, 0.3, front + 14.9, 48.1, 5.4)], part);
  add(f.row(7, [0, 12.6, 0], [f.span([front + 3.85, mid - 38.0, 0.3], [front + 8.3, mid - 37.4, 1.8], "plastic", d)], "plastic"), part);
}

function module(g, add) {
  const ram = "logic-ram";
  add([g.box([11.43, 0, 0], [10.14, 88.9, 1.27], "pcb"), g.box([3.18, 1.1, 0], [6.36, 86.7, 1.27], "pcb"), ...[-1, 1].map((s) => g.cyl([10.16, s * 41.07, 0], [0, 0, 1], 1.59, 1.29, "pcb", { density: -1 })), g.box([9.2, 0.5, 0.05], [13.6, 86.0, 0.07], "copper", { density: 0.55 })], ram);
  add([-1, 1].flatMap((s) => [-1, 1].map((k) => g.tube([10.16, s * 41.07, k * 0.655], [0, 0, 1], 2.3, 1.6, 0.04, "copper"))), ram);
  add(g.row(30, [0, 2.54, 0], [-1, 1].map((s) => g.box([1.4, -36.83, s * 0.66], [2.5, 1.78, 0.06], "copper")), "copper"), ram);
  const c0 = -34.7, body = [g.box([9.1, c0, 0.64 + 1.95], [12.4, 7.4, 2.9], EPOXY, { density: 1.15 }), g.box([9.1, c0, 0.64 + 1.7], [9.0, 3.9, 0.2], "copper"), g.box([9.1, c0, 0.64 + 1.82], [8.4, 3.4, 0.04], "solder", { density: 0.8 }), g.box([9.1, c0, 0.64 + 2.02], [8.4, 3.4, 0.35], "silicon"), g.box([9.1, c0, 0.64 + 0.35], [2.0, 3.2, 0.5], "bariumtitanate", { density: 0.7 }), ...[-1, 1].map((s) => g.box([9.1, c0 + s * 1.75, 0.64 + 0.35], [2.0, 0.35, 0.55], "solder", { density: 0.8 }))];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) { const x = 9.1 + (i - 2) * 1.27; body.push(g.box([x, c0 + s * 3.75, 0.64 + 1.1], [0.7, 0.2, 1.7], "copper"), g.box([x, c0 + s * 3.45, 0.64 + 0.2], [0.45, 0.8, 0.2], "copper"), g.box([9.1 + (i - 2) * 1.35, c0 + s * 2.95, 0.64 + 1.7], [0.4, 1.5, 0.2], "copper")); }
    for (let i = 0; i < 4; i++) { const y = c0 + (i - 1.5) * 1.27; body.push(g.box([9.1 + s * 6.25, y, 0.64 + 1.1], [0.2, 0.7, 1.7], "copper"), g.box([9.1 + s * 5.95, y, 0.64 + 0.2], [0.8, 0.45, 0.2], "copper"), g.box([9.1 + s * 5.4, y, 0.64 + 1.7], [1.5, 0.4, 0.2], "copper")); }
  }
  add(g.row(8, [0, 10.0, 0], body, EPOXY), ram);
}

function ringCoil(f, add, pads, slip) {
  const part = "logic-coils", c = [(pads[0][0] + pads[1][0]) / 2 + slip, 209.0], R = 4.96, r = 1.39, H = 4.9, turns = 24, pts = [];
  const at = [c[0], c[1], 4.2];
  add([f.tube(at, [0, 0, 1], R + r, R - r, H, "ferrite", { density: 0.85 }), ...f.turned([c[0], c[1], 0], [0, 0, 1], [[0.2, 6.7], [0.2, 7.2], [1.2, 7.75], [3.0, 7.9], [6.0, 7.85], [7.6, 7.6], [8.7, 6.6], [9.3, 5.3], [9.5, 4.1], [9.0, 4.1], [8.8, 4.9], [8.3, 6.0], [7.6, 7.15], [6.0, 7.4], [3.0, 7.45], [1.4, 7.3]], "rubber", { density: 1.2 })], part);
  for (let i = 0; i <= turns * 8; i++) { const t = i / 8, k = ((t - Math.floor(t)) * 8) | 0, ang = (t / turns) * Math.PI * 1.86 + 0.4, side = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]][k], rad = R + side[0] * (r + 0.42), h = at[2] + side[1] * (H / 2 + 0.42); pts.push([c[0] + rad * Math.cos(ang), c[1] + rad * Math.sin(ang), h]); }
  add(f.wire(pts, 0.36, "copper"), part);
  const start = pts[0], end = pts[pts.length - 1], [q0, q1] = Math.hypot(start[0] - pads[0][0], start[1] - pads[0][1]) < Math.hypot(start[0] - pads[1][0], start[1] - pads[1][1]) ? pads : [pads[1], pads[0]];
  add([f.wire([start, [(start[0] + q0[0]) / 2, (start[1] + q0[1]) / 2, 0.9], [q0[0], q0[1], 0.7], [q0[0], q0[1], -T - 1.3]], 0.36, "copper"), f.wire([end, [(end[0] + q1[0]) / 2, (end[1] + q1[1]) / 2, 0.9], [q1[0], q1[1], 0.7], [q1[0], q1[1], -T - 1.3]], 0.36, "copper")], part);
  add(f.group(pads.flatMap((q) => joint(f, q[0], q[1], T, 0.7, 1.0, 1.1)), "solder"), "logic-solder");
}

export const wall = (f, a, b, h0, h1, t, material, extra) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, 0]; return f.box([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (h0 + h1) / 2], [L + t, t, h1 - h0], material, { u, v: [-u[1], u[0], 0], ...extra }); };

function shield(f, add) {
  const part = "logic-bracket", t = 0.7, W = 207.2, M = 188.4, bend = (line) => { const out = [line[0]]; for (let i = 1; i + 1 < line.length; i++) { const q = line[i], to = (o) => { const L = Math.hypot(o[0] - q[0], o[1] - q[1]), k = Math.min(1.8, L * 0.4) / L; return [q[0] + (o[0] - q[0]) * k, q[1] + (o[1] - q[1]) * k]; }, u = to(line[i - 1]), v = to(line[i + 1]); out.push(u, [(u[0] + 2 * q[0] + v[0]) / 4, (u[1] + 2 * q[1] + v[1]) / 4], v); } out.push(line[line.length - 1]); return out; };
  const sheet = (line, h0, h1) => f.strip(line.map(([a, b]) => [a, b, (h0 + h1) / 2]), [0, 0, 1], h1 - h0, t, "steel");
  add([sheet(bend([[W, 32.9], [W, 37.0], [M, 40.6], [M, 192.0], [W, 195.4], [W, 201.8]]), 0.6, 13.3), sheet([[W, 24.4], [W, 33.2]], 0.6, 11.7), sheet([[W, 9.4], [W, 24.8]], 0.6, 10.4), sheet([[W, 201.4], [W, 212.9]], 0.6, 10.4)], part);
  for (const s of [{ b0: 11.2, b1: 24.4, up0: 7.4, up1: 24.4, hole: 12.1, side: [9.3, 7.4], foot: 5.675, out: -1 }, { b0: 201.7, b1: 212.5, up0: 201.7, up1: 217.8, hole: 206.4, side: [213.0, 217.3], foot: 217.485, out: 1 }]) {
    const mid = (s.b0 + s.b1) / 2, wide = s.b1 - s.b0, edge = s.out < 0 ? s.up0 : s.up1;
    add(f.strip([[W, mid, 10.2], [W + 0.2, mid, 11.4], [W + 0.9, mid, 12.6], [W + 2.1, mid, 13.2], [W + 3.6, mid, 13.35], [218.6, mid, 13.35], [220.6, mid, 13.9], [221.9, mid, 15.3], [222.3, mid, 17.2]], [0, 1, 0], wide, t, "steel"), part);
    add([f.span([222.3 - t / 2, s.up0, 15.8], [222.3 + t / 2, s.up1, 32.9], "steel"), f.span([217.8, edge - s.out * t, 30.0], [222.3, edge, 32.9], "steel")], part);
    add(f.cyl([222.3, s.hole, 27.2], [1, 0, 0], 2.5, t + 0.02, "steel", { density: -1 }), part);
    add(sheet([[W, s.side[0] + s.out * 0.2], [W + 1.4, s.side[0] + s.out * 0.5], [222.6, s.foot]], 0.6, 12.4), part);
  }
  for (const q of DATA.posts) add(f.box([q[0], q[1], -0.7], [0.7, 2.1, 3.4], "steel"), part);
  add(f.group(DATA.posts.flatMap((q) => [f.tube([q[0], q[1], -T / 2], [0, 0, 1], 1.22, 0.9, T, "solder", { density: 0.7 }), f.cone([q[0], q[1], -T - 0.5], [0, 0, 1], [1.0, 1.85], 1.0, "solder", { density: 0.7 })]), "solder"), "logic-solder");
}

function keyboardSocket(f, add, pads) {
  const part = "logic-keyboard", b0 = 193.45, b1 = 206.05, a0 = -0.2, a1 = 12.3, h = 18.5, mid = (b0 + b1) / 2;
  add([f.span([a0, b0, 0.1], [a1, b0 + 1.6, h], "plastic"), f.span([a0, b1 - 1.6, 0.1], [a1, b1, h], "plastic"), f.span([a0, b0 + 1.6, h - 1.7], [a1, b1 - 1.6, h], "plastic"), f.span([a0, b0 + 1.6, 0.1], [a1, b1 - 1.6, 7.6], "plastic", { density: 0.75 }), f.span([a1 - 1.5, b0 + 1.6, 7.6], [a1, b1 - 1.6, h - 1.7], "plastic"), f.span([a0 + 1.6, mid - 0.9, h], [a1 - 0.8, mid + 0.9, h + 1.0], "plastic")], part);
  for (const [b, s] of [[192.135, 1], [208.01, -1]]) add([f.cyl([6.62, b, -T / 2 - 0.2], [0, 0, 1], 1.18, T + 1.6, "plastic"), f.sheet([[[4.4, s > 0 ? b0 : b1], [8.8, s > 0 ? b0 : b1], [6.9, b - s * 1.5], [6.3, b - s * 1.5]]], 0.1, 2.6, "plastic")], part);
  for (const b of [194.8, 204.4]) add(f.span([a1, b - 1.1, 0.1], [a1 + 1.8, b + 1.1, 4.0], "plastic"), part);
  const slots = [-1.9, -0.63, 0.63, 1.9], order = pads.slice().sort((x, y) => x[1] - y[1]);
  add(f.group(order.map((q, i) => f.wire([[q[0], q[1], -T - 1.3], [q[0], q[1], 4.6], [a1 - 1.2, mid + slots[i], 6.4], [a1 - 1.2, mid + slots[i], 15.4], [a1 - 2.2, mid + slots[i], 16.2], [1.2, mid + slots[i], 10.4]], 0.23, "brass", { smooth: true, tension: 0.35 })), "brass"), part);
  add(f.group(order.flatMap((q) => joint(f, q[0], q[1], T, 0.5, 0.75, 0.9)), "solder"), "logic-solder");
}

export function header(f, add, part, solder, { a, b, spots, step, along, lock, thick, up = 14.3, tail = 2.0, gap = 1.9, plated = true }) {
  const e = along, g = f.sub([a, b, 0], e, [-e[1] * lock, e[0] * lock, 0]), n = spots[spots.length - 1], mid = ((n + spots[0]) * step) / 2, L = (n - spots[0]) * step + gap * 2;
  add([g.span([mid - L / 2, -4.2, 0.1], [mid + L / 2, 4.7, 3.3], "nylon", { density: 1.1 }), g.span([mid - L / 2, 3.55, 3.3], [mid + L / 2, 4.7, 9.8], "nylon", { density: 1.1 }), g.span([mid - L / 2, 3.1, 8.2], [mid + L / 2, 3.55, 9.4], "nylon", { density: 1.1 })], part);
  add(g.group(spots.map((k) => g.box([k * step, 0, (up - thick - tail) / 2], [1.14, 1.14, up + thick + tail], "brass")), "brass"), part);
  add(g.group(spots.flatMap((k) => [...(plated ? [g.tube([k * step, 0, -thick / 2], [0, 0, 1], 0.88, 0.62, thick, "solder", { density: 0.8 })] : []), g.cone([k * step, 0, -thick - 0.7], [0, 0, 1], [0.76, 1.5], 1.4, "solder", { inner: 0.62, inner2: 0.62, density: 0.75 })]), "solder"), solder);
}

export function to220(f, { mount = true } = {}) {
  const out = [f.box([0, 0, 2.6], [9.2, 10.1, 3.9], EPOXY, { density: 1.15 }), f.box([3.25, 0, 0.65], [15.7, 10.1, 1.3], "copper"), f.box([-0.4, 0, 1.5], [3.4, 3.4, 0.35], "silicon"), f.box([-0.4, 0, 1.32], [3.6, 3.6, 0.08], "solder")];
  if (mount) out.push(f.cyl([8.3, 0, 0.65], [0, 0, 1], 1.9, 1.34, "copper", { density: -1 }));
  return out;
}

export function build(add, place) {
  const f = boardFrame(place), S = DATA.size, marks = {}, P = DATA.pads;
  const post = (list) => list.filter((q) => Math.abs(q[0] - 217.35) < 0.12), pin = (list) => list.filter((q) => Math.abs(q[0] - 217.35) >= 0.12), bore = (list, r) => list.map((q) => [q[0], q[1], r]);
  const drills = [...DATA.holes.map(([a, b, r]) => [a, b, r]), ...bore([...P.L1, ...P.L2], 0.72), ...bore(P.J7, 1.25), ...bore(P.J8, 0.9), ...bore(DATA.posts, 1.25), ...[P.J3, P.J4, P.J6].flatMap((list) => [...bore(post(list), 1.6), ...bore(pin(list), 0.56)]), ...bore([...P.J1, ...P.J2, ...P.J5, ...P.J9, ...P.J10, ...P.J11], 0.52), ...bore([...P.RP2, ...P.RP3], 0.38), ...bore([...P.SW1, ...P.SW2], 0.64), ...bore(P.Q1, 0.47), ...bore(P.Y1, 0.32), ...bore(DATA.axials.flatMap((q) => [q.a, q.b]), 0.5), ...bore(DATA.vias, 0.42)];
  add(f.sheet([rounded(S.front, S.left, S.rear, S.right, S.corner, 3)], -T, 0, "pcb"), "logic-board");
  add(f.group(drills.map(([a, b, r]) => f.cyl([a, b, -T / 2], [0, 0, 1], r, T + 0.02, "pcb", { density: -1 })), "pcb"), "logic-board");
  copper(f, add, drills);
  for (const d of DATA.dips) {
    const e = d.along === "u" ? [1, 0, 0] : [0, 1, 0], x = e.map((c) => -c * d.head), g = f.sub([d.at[0], d.at[1], 0], x, [-x[1], x[0], 0]);
    if (d.kind === "osc") { oscillator(g, f, add, d); add(g.group([[-7.62, -3.81], [7.62, -3.81], [7.62, 3.81], [-7.62, 3.81]].map(([x, y]) => g.cyl([x, y, -T / 2], [0, 0, 1], 0.38, T + 0.02, "pcb", { density: -1 })), "pcb"), "logic-board"); continue; }
    if (d.kind === "filter" || d.kind === "rp") { network(g, add, d); pierce(g, add, d); continue; }
    const part = { cpu: "logic-cpu", rom: "logic-rom", scsi: "logic-io", scc: "logic-io", via: "logic-io", iwm: "logic-iwm", pal: "logic-pal", ttl: "logic-ttl", driver: "logic-ttl", sound: "logic-ttl", clock: "logic-ttl" }[d.kind];
    if (d.kind === "rom") {
      const s = g.sub([0, 0, 4.3], [1, 0, 0], [0, 1, 0]);
      add(dip(s, d, 0, { tail: 2.6, stand: 0.6 }), part);
      add([-1, 1].flatMap((k) => [g.span([-18.3, k * 7.62 - 1.35, 0.35], [18.3, k * 7.62 + 1.35, 4.3], "plastic", { density: 1.2 })]), part);
      add([-11, 0, 11].map((q) => g.span([q - 1.2, -6.27, 0.35], [q + 1.2, 6.27, 2.4], "plastic", { density: 1.2 })), part);
      add(g.row(14, [2.54, 0, 0], [-1, 1].flatMap((k) => [g.box([-16.51, k * 7.62 + 0.45, 2.3], [1.1, 0.2, 3.4], "brass"), g.box([-16.51, k * 7.62 - 0.45, 2.3], [1.1, 0.2, 3.4], "brass"), g.box([-16.51, k * 7.62, -T / 2 - 0.35], [0.45, 0.25, T + 1.9], "brass")]), "brass"), part);
    } else add(dip(g, d, T), part);
    add(dipSolder(g, d, T), "logic-solder");
    pierce(g, add, d);
    marks[`logic.${d.id}`] = f.at(d.at[0], d.at[1], 0);
  }
  small(f, add);
  memory(f, add);
  dSocket(f, add, "logic-dports", tagged(P.J3), { flange: 53.0, shell: 38.3 });
  dSocket(f, add, "logic-dports", tagged(P.J4), { flange: 44.7, shell: 30.0 });
  dSocket(f, add, "logic-dports", tagged(P.J6), { flange: 31.0, shell: 16.3 });
  serialSocket(f, add, P.J1, 15.9);
  serialSocket(f, add, P.J2, 31.78);
  soundJack(f, add, P.J7);
  keyboardSocket(f, add, P.J9);
  header(f, add, "logic-headers", "logic-solder", { a: P.J8[9][0], b: P.J8[9][1], spots: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10], step: 3.977, along: [0, 1, 0], lock: 1, thick: T });
  driveHeader(f, add, P.J5);
  switches(f, add);
  shield(f, add);
  regulator(f, add, P.Q1);
  for (const [name, list] of [["mouse", P.J6], ["disk", P.J4], ["scsi", P.J3]]) { const posts = tagged(list).filter((q) => q[2]); marks[`logic.${name}`] = f.at(226.3, (posts[0][1] + posts[1][1]) / 2, 6.3); }
  marks["logic.sound"] = f.at(226, 209.85, 6.6);
  marks["logic.printer"] = f.at(225.7, 31.78, 7.0);
  marks["logic.modem"] = f.at(225.7, 15.9, 7.0);
  marks["logic.keyboard"] = f.at(-0.2, 199.75, 12.0);
  marks["logic.corner"] = f.at(S.front, S.left, -T);
  marks["logic.size"] = { min: f.at(S.rear, S.left, -T), max: f.at(S.front, S.right, 0) };
  for (const [k, [a, b]] of [[217.5, 5.75], [8.25, 6], [217.5, 217.5], [8.25, 217.5]].entries()) marks[`logic.hole${k + 1}`] = f.at(a, b, 0);
  return { marks };
}

const pierce = (g, add, d) => add(g.row(d.pins / 2, [2.54, 0, 0], [-1, 1].map((s) => g.cyl([(-(d.pins / 2 - 1) / 2) * 2.54, (s * d.row) / 2, -T / 2], [0, 0, 1], 0.38, T + 0.02, "pcb", { density: -1 })), "pcb"), "logic-board");

const tagged = (list) => list.map((q) => (Math.abs(q[0] - 217.35) < 0.12 ? [...q, true] : q));

function copper(f, add, drills) {
  const S = DATA.size, part = "logic-copper", foil = 0.035, levels = [-0.45, -T + 0.45];
  for (const h of levels) {
    add(f.span([S.front + 0.6, S.left + 0.6, h - foil / 2], [S.rear - 0.6, S.right - 0.6, h + foil / 2], "copper"), part);
    const gaps = DATA.gap.map(([a0, b0, a1, b1]) => [Math.max(S.front + 0.6, a0), Math.max(S.left + 0.6, b0), Math.min(S.rear - 0.6, a1), Math.min(S.right - 0.6, b1)]).filter(([a0, b0, a1, b1]) => a1 - a0 > 0.2 && b1 - b0 > 0.2);
    add(f.group(gaps.map(([a0, b0, a1, b1]) => f.span([a0, b0, h - foil / 2 - 0.001], [a1, b1, h + foil / 2 + 0.001], "copper", { density: -1 })), "copper"), part);
  }
  const clear = (make) => { for (const h of levels) make(h); };
  for (const d of DATA.dips) {
    const m = d.pins / 2, e = d.along === "u" ? [1, 0, 0] : [0, 1, 0], x = [-e[1], e[0], 0], g = f.sub([d.at[0], d.at[1], 0], e, x), s0 = (-(m - 1) / 2) * 2.54;
    add(g.row(m, [2.54, 0, 0], [-1, 1].flatMap((s) => [...levels.map((h) => g.cyl([s0, (s * d.row) / 2, h], [0, 0, 1], 1.1, foil + 0.002, "copper", { density: -1 })), g.tube([s0, (s * d.row) / 2, 0.02], [0, 0, 1], 0.7, 0.36, 0.04, "copper"), g.tube([s0, (s * d.row) / 2, -T - 0.02], [0, 0, 1], 0.7, 0.36, 0.04, "copper")]), "copper"), part);
  }
  const loose = [...DATA.vias.map((q) => [q[0], q[1], 0.6, 0.4]), ...DATA.axials.flatMap((q) => [[...q.a, 0.75, 0.5], [...q.b, 0.75, 0.5]])];
  add(f.group(loose.flatMap(([a, b, r]) => levels.map((h) => f.cyl([a, b, h], [0, 0, 1], r + 0.38, foil + 0.002, "copper", { density: -1 }))), "copper"), part);
  add(f.group(loose.map(([a, b, r, q]) => f.tube([a, b, -T / 2], [0, 0, 1], r, q, T + 0.08, "copper", { density: 0.1 })), "copper"), part);
  add(f.group(DATA.vias.map((q) => f.cyl([q[0], q[1], -T / 2], [0, 0, 1], 0.4, T + 0.3, "solder", { density: 0.7 })), "solder"), "logic-solder");
  const P = DATA.pads, more = [...P.J3, ...P.J4, ...P.J6].filter((q) => Math.abs(q[0] - 217.35) > 0.12).map((q) => [...q, 1.15]).concat(P.J5.map((q) => [...q, 1.1]), P.J1.map((q) => [...q, 1.05]), P.J2.map((q) => [...q, 1.05]), P.J8.map((q) => [...q, 2.0]), P.J10.map((q) => [...q, 1.3]), P.J11.map((q) => [...q, 1.3]), P.RP2.map((q) => [...q, 1.15]), P.RP3.map((q) => [...q, 1.15]), P.J9.map((q) => [...q, 1.15]), P.J7.map((q) => [...q, 2.4]), DATA.posts.map((q) => [...q, 2.4]), P.L1.map((q) => [...q, 1.4]), P.L2.map((q) => [...q, 1.4]), DATA.holes.map(([a, b, r]) => [a, b, r + 0.6]), P.SW1.map((q) => [...q, 1.3]), P.SW2.map((q) => [...q, 1.3]), P.Q1.map((q) => [...q, 1.1]), P.Y1.map((q) => [...q, 0.9]));
  add(f.group(more.flatMap(([a, b, r]) => levels.map((h) => f.cyl([a, b, h], [0, 0, 1], r, foil + 0.002, "copper", { density: -1 }))), "copper"), part);
  const flat = (side) => (side === "top" ? 0.02 : -T - 0.02);
  const near = ([a, b], line) => line.some((q, i) => { if (!i) return false; const o = line[i - 1], d = [q[0] - o[0], q[1] - o[1]], t = Math.max(0, Math.min(1, ((a - o[0]) * d[0] + (b - o[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(o[0] + d[0] * t - a, o[1] + d[1] * t - b) < 0.3; });
  add(f.group(DATA.wide.flatMap((w) => P.J8.filter((q) => near(q, w.pts)).map((q) => f.cyl([q[0], q[1], flat(w.side)], [0, 0, 1], 0.88, 0.05, "copper", { density: -1 }))), "copper"), part);
  add(DATA.wide.map((q) => f.track(q.pts.map(([a, b]) => [a, b, flat(q.side)]), q.w, "copper")), part);
  for (const side of ["top", "bottom"]) add(f.group(DATA.thin[side].map((line) => f.track(line.map(([a, b]) => [a, b, flat(side)]), 0.25, "copper")), "copper"), part);
}

function network(g, add, d) {
  const part = d.kind === "rp" ? "logic-resistors" : "logic-filters", [L, W, H] = d.size, m = d.pins / 2, x0 = (-(m - 1) / 2) * 2.54, mid = 0.5 + H * 0.45, half = d.row / 2;
  add([g.box([0, 0, 0.5 + H / 2], [L, W, H], EPOXY, { density: 1.0 }), g.box([0, 0, mid], [L - 1.6, W - 1.6, 0.65], "ceramic"), g.box([0, 0, mid + 0.35], [L - 2.4, W - 3.2, 0.05], "solder", { density: 0.25 })], part);
  const legs = [];
  for (const s of [-1, 1]) legs.push(g.box([x0, s * (W / 2 - 1.0), mid + 0.42], [1.2, 1.5, 0.12], "solder", { density: 0.7 }), g.box([x0, s * ((W / 2 + half) / 2 - 0.5), mid], [1.3, half - W / 2 + 1.5, 0.25], "copper"), g.box([x0, s * half, (mid + 0.4) / 2], [1.3, 0.25, mid - 0.4], "copper"), g.box([x0, s * half, (0.5 - T - 1.3) / 2], [0.46, 0.25, 0.5 + T + 1.3], "copper"));
  add(g.row(m, [2.54, 0, 0], legs, "copper"), part);
  if (d.kind === "filter") add(g.row(m, [2.54, 0, 0], [g.box([x0, 0, mid + 0.75], [1.3, 2.2, 0.7], "bariumtitanate", { density: 0.55 })], "bariumtitanate"), part);
  add(dipSolder(g, d, T), "logic-solder");
}

function oscillator(g, f, add, d) {
  const part = "logic-clock", [L, W, H] = d.size, w = 0.28;
  add([g.box([0, 0, 0.35 + H / 2], [L, W, H], "steel", { hollow: w, r: 1.2 }), g.box([0, 0, 0.5], [L + 0.6, W + 0.6, 0.5], "steel"), g.box([-1.5, 0, 2.2], [14.5, 9.6, 0.65], "ceramic"), g.cyl([4.2, 0, 3.5], [0, 0, 1], 3.9, 0.16, "glass"), g.cyl([4.2, 0, 3.6], [0, 0, 1], 2.4, 0.03, "solder", { density: 0.5 }), g.box([-4.8, 0.6, 2.75], [2.4, 2.0, 0.4], "silicon"), g.box([-5.2, -2.8, 2.8], [2.0, 1.25, 0.7], "bariumtitanate"), g.box([-1.6, 3.0, 2.8], [2.0, 1.25, 0.7], "bariumtitanate")], part);
  const ends = [[-7.62, -3.81], [7.62, -3.81], [7.62, 3.81], [-7.62, 3.81]];
  add(ends.flatMap(([x, y]) => [g.cyl([x, y, (2.9 - T - 1.6) / 2], [0, 0, 1], 0.23, 2.9 + T + 1.6, "steel"), g.tube([x, y, 0.5], [0, 0, 1], 0.95, 0.24, 0.6, "glass")]), part);
  add([g.strip([[1.2, 3.2, 2.5], [1.2, 3.2, 3.5], [2.6, 2.4, 3.5]], [0, 0, 1], 0.7, 0.15, "copper"), g.strip([[1.2, -3.2, 2.5], [1.2, -3.2, 3.5], [2.6, -2.4, 3.5]], [0, 0, 1], 0.7, 0.15, "copper")], part);
  add(g.group(ends.flatMap(([x, y]) => joint(g, x, y, T)), "solder"), "logic-solder");
}

function small(f, add) {
  for (const q of DATA.axials) {
    if (q.kind === "resistor") add(resistor(f, q.a, q.b, T), "logic-resistors");
    else if (q.kind === "ceramic") add(axialChip(f, q.a, q.b, T), "logic-capacitors");
    else if (q.kind === "glass") add(axialChip(f, q.a, q.b, T, { L: 4.2, r: 0.95 }), "logic-capacitors");
    else if (q.kind === "electrolytic") add(axialCan(f, q.a, q.b, T, q.id === "C14" ? { L: 11.5, r: 2.5 } : { L: 12.5, r: 3.05 }), "logic-capacitors");
    else if (q.kind === "diode") add(glassDiode(f, q.a, q.b, T), "logic-resistors");
    else if (q.kind === "coil") { const h = 2.1, { g, wires } = leaded(f, q.a, q.b, h, 0.3, T, { body: 8.2 }); add([...wires, ...dogbone(g, h, 8.2, 1.95, EPOXY, { density: 0.8 }), g.cyl([0, 0, h], [1, 0, 0], 1.0, 6.0, "ferrite"), g.coil([0, 0, h], [1, 0, 0], 1.2, 5.0, 26, 0.08, "copper", { per: 8 })], "logic-coils"); }
    else if (q.kind === "bead") { const h = 1.95, { g, wires } = leaded(f, q.a, q.b, h, 0.32, T, { body: 7.6 }); add([...wires, g.tube([0, 0, h], [1, 0, 0], 1.85, 0.4, 7.6, "ferrite"), g.cyl([0, 0, h], [1, 0, 0], 0.32, 7.8, "copper")], "logic-coils"); }
  }
  add(f.group(DATA.axials.flatMap((q) => [q.a, q.b].flatMap((e) => joint(f, e[0], e[1], T, 0.48, 0.75, 0.95))), "solder"), "logic-solder");
  for (const list of [DATA.pads.RP2, DATA.pads.RP3]) {
    const a0 = list[0][0], a9 = list[9][0], b = list[0][1], mid = (a0 + a9) / 2;
    add([f.box([mid, b, 3.0], [25.2, 2.5, 5.0], EPOXY, { density: 0.9 }), f.box([mid, b, 3.1], [24.0, 0.65, 4.2], "ceramic"), f.row(10, [(a9 - a0) / 9, 0, 0], [f.box([a0, b, (1.4 - T - 1.4) / 2], [0.5, 0.28, 1.4 + T + 1.4], "copper"), f.box([a0, b + 0.4, 1.7], [1.2, 0.15, 1.8], "solder", { density: 0.8 })], "copper")], "logic-resistors");
    add(f.row(10, [(a9 - a0) / 9, 0, 0], joint(f, a0, b, T), "solder"), "logic-solder");
  }
  for (const [list, slip] of [[DATA.pads.L1, -0.6], [DATA.pads.L2, 0.9]]) ringCoil(f, add, list, slip);
  const [y0, y1] = DATA.pads.Y1, am = (y0[0] + y1[0]) / 2;
  add([f.tube([am, 140.0, 1.65], [0, 1, 0], 1.55, 1.35, 7.6, "steel"), f.cyl([am, 136.3, 1.65], [0, 1, 0], 1.35, 0.2, "steel"), f.cyl([am, 143.4, 1.65], [0, 1, 0], 1.35, 0.8, "glass"), f.box([am, 139.6, 1.65], [1.3, 5.6, 0.25], "glass"), ...[y0, y1].map((q, i) => f.wire([[am + (i ? 0.45 : -0.45), 142.6, 1.65], [am + (i ? 0.45 : -0.45), 144.4, 1.65], [q[0], 146.0, 1.5], [q[0], q[1], 0.6], [q[0], q[1], -T - 1.2]], 0.15, "copper"))], "logic-clock");
  add(f.group([y0, y1].flatMap((q) => joint(f, q[0], q[1], T, 0.3, 0.8, 0.9)), "solder"), "logic-solder");
}

function memory(f, add) {
  for (const pads of [DATA.pads.J11, DATA.pads.J10]) memorySocket(f, add, Math.min(...pads.map((q) => q[0])), Math.min(...pads.map((q) => q[1])));
}

function soundJack(f, add, pads) {
  const part = "logic-sound", b = pads[0][1], hc = 6.6;
  add([f.span([211.0, b - 4.9, 0.1], [225.6, b + 4.0, 11.4], "plastic", { density: 0.8 }), f.cyl([219.4, b, hc], [1, 0, 0], 1.95, 12.8, "plastic", { density: -0.8 }), f.tube([226.8, b, hc], [1, 0, 0], 3.9, 1.85, 3.4, "brass"), f.tube([225.2, b, hc], [1, 0, 0], 4.7, 1.85, 0.8, "brass")], part);
  const tip = [[pads[0], 3.4], [pads[1], -3.4], [pads[2], 3.4]];
  add(tip.map(([q, o]) => f.strip([[q[0], q[1], -T - 1.6], [q[0], q[1], 0.6], [q[0], b + o, 1.2], [q[0], b + o, hc], [q[0] - 3.2, b + o * 0.55, hc]].map((z) => z), [1, 0, 0], 1.6, 0.3, "brass")), part);
  add(f.group(pads.flatMap((q) => [f.cyl([q[0], q[1], -T / 2], [0, 0, 1], 1.24, T, "solder", { density: 0.35 }), f.cone([q[0], q[1], -T - 0.55], [0, 0, 1], [0.7, 1.9], 1.1, "solder", { density: 0.7 })]), "solder"), "logic-solder");
}

function driveHeader(f, add, pads) {
  const part = "logic-headers", b0 = 119.1, b1 = 152.1, a0 = 205.4, a1 = 213.35;
  add([f.span([a0, b0, 0.1], [a1, b1, 2.4], "plastic", { density: 1.1 }), f.span([a1 - 1.1, b0, 2.4], [a1, b1, 9.4], "plastic", { density: 1.1 }), ...[[b0, 125.65], [127.6, 133.2], [137.8, 143.0], [145.0, b1]].map(([l, r]) => f.span([a0, l, 2.4], [a0 + 1.1, r, 9.4], "plastic", { density: 1.1 })), ...[[125.65, 127.6], [143.0, 145.0]].map(([l, r]) => f.span([a0 + 0.5, l, 2.4], [a0 + 1.1, r, 8.9], "plastic", { density: 1.1 })), ...[[b0, b0 + 1.1], [b1 - 1.1, b1]].map(([l, r]) => f.span([a0 + 1.1, l, 2.4], [a1 - 1.1, r, 9.4], "plastic", { density: 1.1 }))], part);
  const a = Math.min(...pads.map((q) => q[0])), b = Math.min(...pads.map((q) => q[1]));
  add(f.row(10, [0, 2.54, 0], [0, 2.54].map((d) => f.box([a + d, b, (9.05 - T - 1.6) / 2], [0.64, 0.64, 9.05 + T + 1.6], "brass")), "brass"), part);
  add(f.row(10, [0, 2.54, 0], [0, 2.54].flatMap((d) => joint(f, a + d, b, T, 0.5, 0.78, 1.0)), "solder"), "logic-solder");
}

function switches(f, add) {
  const part = "logic-switches";
  for (const [k, list] of [DATA.pads.SW1, DATA.pads.SW2].entries()) {
    const mid = (list[0][0] + list[1][0]) / 2, low = mid - (k ? 6.0 : 6.1), high = low + 10.7, lean = Math.atan2(11.6, 7.6);
    add([f.span([low, 7.6, 0.1], [high, 8.8, 12.4], "plastic"), f.span([low, 8.8, 0.1], [low + 1.0, 12.6, 12.4], "plastic"), f.span([high - 1.0, 8.8, 0.1], [high, 12.6, 12.4], "plastic"), f.span([low + 1.0, 8.8, 11.4], [high - 1.0, 11.2, 12.4], "plastic"), f.span([low + 1.0, 11.9, 0.1], [high - 1.0, 12.6, 12.2], "plastic"), f.span([low + 1.0, 8.8, 0.1], [high - 1.0, 11.9, 2.2], "plastic")], part);
    for (const a of [mid - 0.6]) add(f.box([a, 15.7, 5.9], [4.2, 13.6, 1.8], "plastic", { u: [1, 0, 0], v: [0, Math.cos(lean), -Math.sin(lean)] }), part);
    for (const a of [mid + 5.08, mid - 5.08]) add([f.cyl([a, 12.95, -T / 2 + 0.2], [0, 0, 1], 1.2, T + 1.4, "plastic"), f.span([a - 1.3, 11.6, 0.1], [a + 1.3, 14.2, 1.4], "plastic")], part);
    add(list.flatMap((q) => [f.strip([[q[0], q[1], -T - 1.6], [q[0], q[1], 11.9], [q[0], q[1] + 0.6, 12.65], [q[0], q[1] + 5.0, 13.4]], [1, 0, 0], 0.95, 0.4, "brass")]), part);
    add(f.group(list.flatMap((q) => joint(f, q[0], q[1], T, 0.62, 1.1, 1.0)), "solder"), "logic-solder");
  }
}

function regulator(f, add, pads) {
  const part = "logic-regulator", mid = pads[1][0], g = f.sub([mid, 110.3, 0.15], [0, 1, 0], [1, 0, 0]);
  add(to220(g), part);
  add(pads.map((q, i) => { const o = (1 - i) * 2.54; return f.strip([[mid + o, 106.6, 2.75], [mid + o, q[1] + 1.4, 2.75], [q[0], q[1], 1.4], [q[0], q[1], 0.6]], [1, 0, 0], 0.9, 0.45, "copper"); }), part);
  add(pads.map((q) => f.strip([[q[0], q[1], 1.0], [q[0], q[1], -T - 1.3]], [1, 0, 0], 0.7, 0.45, "copper")), part);
  add(f.group(pads.flatMap((q) => joint(f, q[0], q[1], T, 0.45, 0.9, 1.0)), "solder"), "logic-solder");
}

export const PLUGS = (place) => {
  const f = boardFrame(place), P = DATA.pads, back = f.dir([1, 0, 0]), front = f.dir([-1, 0, 0]), up = f.dir([0, 0, 1]), mid = (list) => list.reduce((s, q) => [s[0] + q[0] / list.length, s[1] + q[1] / list.length], [0, 0]);
  const drive = mid(P.J5), power = [P.J8[5][0], P.J8[9][1] + 5 * 3.977], key = [0, 199.75];
  return {
    "logic.power": { at: f.at(power[0], power[1], 14.3), out: up, wires: 10, pitch: 3.977, along: f.dir([0, 1, 0]) },
    "logic.drive": { at: f.at(drive[0], drive[1], 9.4), out: up, wires: 20, pitch: 1.27, along: f.dir([0, 1, 0]) },
    "logic.keyboard": { at: f.at(key[0] - 0.2, key[1], 12.0), out: front, wires: 4 },
    "logic.mouse": { at: f.at(232.3, 184.22, 6.3), out: back, wires: 9 },
    "logic.disk": { at: f.at(232.3, 139.58, 6.3), out: back, wires: 19 },
    "logic.scsi": { at: f.at(232.3, 76.85, 6.3), out: back, wires: 25 },
    "logic.printer": { at: f.at(225.7, 31.78, 7.0), out: back, wires: 8 },
    "logic.modem": { at: f.at(225.7, 15.9, 7.0), out: back, wires: 8 },
    "logic.sound": { at: f.at(228.5, 209.85, 6.6), out: back, wires: 3 },
  };
};
