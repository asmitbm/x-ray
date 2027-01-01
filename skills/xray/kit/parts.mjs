import { axisVector, radialAt } from "./xray-kit.mjs";
import { beamArcDir, beamArcOf } from "./beam.mjs";
import { SPRING } from "./explode.mjs";

const add = (a, b) => a.map((c, i) => c + b[i]);
const mul = (a, s) => a.map((c) => c * s);
const perp = (axis) => {
  const a = axisVector(axis);
  const seed = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const c = [a[1] * seed[2] - a[2] * seed[1], a[2] * seed[0] - a[0] * seed[2], a[0] * seed[1] - a[1] * seed[0]];
  const n = Math.hypot(...c);
  const p = c.map((v) => v / n);
  const q = [a[1] * p[2] - a[2] * p[1], a[2] * p[0] - a[0] * p[2], a[0] * p[1] - a[1] * p[0]];
  return [p, q];
};

const PLANE_AXES = { top: [0, 1, 2], bottom: [0, 1, 2], side: [0, 2, 1], front: [1, 2, 0] };

function mirrorSurface(face, k) {
  const { n, box: [bx, by, bw, bh] } = face, list = (a) => a == null || Array.isArray(a) || ArrayBuffer.isView(a);
  if (!["top", "bottom", "capTop", "capBottom"].every((key) => list(face[key]))) throw new Error("mirroring a surface shell needs its caps as arrays");
  if (k === 2) { const under = (a) => (a ? Array.from(a, (v) => -v) : a); return { ...face, top: under(face.bottom), bottom: under(face.top), ...(face.capTop || face.capBottom ? { capTop: under(face.capBottom), capBottom: under(face.capTop) } : {}) }; }
  const turn = (a) => (a ? Array.from({ length: n * n }, (_, q) => { const i = q % n, j = (q - i) / n; return k === 0 ? a[j * n + n - 1 - i] : a[(n - 1 - j) * n + i]; }) : a);
  return { ...face, box: k === 0 ? [-bx - bw, by, bw, bh] : [bx, -by - bh, bw, bh], top: turn(face.top), bottom: turn(face.bottom), ...(face.capTop || face.capBottom ? { capTop: turn(face.capTop), capBottom: turn(face.capBottom) } : {}) };
}

export function mirrorPrim(prim, axis) {
  const k = "xyz".indexOf(axis);
  const flip = (p) => p.map((c, i) => (i === k ? -c : c));
  const flat = (points, at) => (Array.isArray(points[0][0]) ? points.map((loop) => flat(loop, at)) : points.map((p) => p.map((c, i) => (i === at ? -c : c))));
  const out = { ...prim };
  for (const key of ["at", "u", "v"]) if (prim[key]) out[key] = flip(prim[key]);
  for (const key of ["axis", "normal"]) if (Array.isArray(prim[key])) out[key] = flip(prim[key]);
  if (prim.sides) out.sides = prim.sides.map((s) => (s ? flip(s) : s));
  if (prim.step) { out.of = prim.of.map((q) => mirrorPrim(q, axis)); out.step = flip(prim.step); return out; }
  if (prim.kind === "array" || prim.kind === "cone") {
    const was = axisVector(prim.axis), now = flip(was);
    if (Array.isArray(prim.axis) || "xyz".indexOf(prim.axis) === k) out.axis = now;
    if (prim.arc) { const mid = (beamArcOf(now, flip(beamArcDir(was, ((prim.arc[0] + prim.arc[1]) * Math.PI) / 360))) * 180) / Math.PI, half = Math.abs(prim.arc[1] - prim.arc[0]) / 2; out.arc = [mid - half, mid + half]; }
    if (prim.kind === "array") { out.of = prim.of.map((q) => mirrorPrim(q, axis)); out.phase = -(prim.phase ?? 0); out.sweep = -(prim.sweep ?? 360); }
  }
  if (prim.kind === "outline") {
    const plane = PLANE_AXES[prim.view ?? prim.only?.[0] ?? "top"], at = plane.indexOf(k);
    if (at === 2) out.z = -(prim.z ?? 0);
    else out.points = flat(prim.points, at);
  } else if (prim.points) out.points = prim.points.map(flip);
  if (prim.kind === "coil") {
    const m = flip(perp(axisVector(prim.axis))[0]);
    if (!Array.isArray(prim.axis) && "xyz".indexOf(prim.axis) === k) out.axis = flip(axisVector(prim.axis));
    const [p3, q3] = perp(axisVector(out.axis)), dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
    out.hand = -(prim.hand ?? 1);
    out.phase = Math.atan2(dot(m, q3), dot(m, p3)) - (prim.phase ?? 0);
  }
  if (prim.faces) {
    out.faces = {};
    for (const [name, face] of Object.entries(prim.faces)) {
      if (name === "lathe") { if (k === 0) throw new Error("mirroring a lathe along its own axis is not supported"); out.faces.lathe = face; continue; }
      if (name === "radial") throw new Error("mirroring a radial shell is not supported: build it the right way round");
      if (name === "surface") { out.faces.surface = mirrorSurface(face, k); continue; }
      const at = PLANE_AXES[name].indexOf(k), next = { ...face };
      const start = face.from ?? -face.depth / 2;
      if (at === 2) next.from = -(start + face.depth);
      else next.outline = flat(face.outline, at);
      if (face.ribs) next.ribs = face.ribs.map((rib) => (at === 2 ? { ...rib, from: -((rib.from ?? start) + rib.height) } : { ...rib, points: flat(rib.points, at) }));
      out.faces[name] = next;
    }
    if (prim.open) out.open = prim.open.map((spec) => (spec.endsWith(axis) ? (spec[0] === "-" ? "+" : "-") + axis : spec));
  }
  return out;
}

export class Model {
  constructor() {
    this.prims = [];
    this.parts = [];
    this.assemblies = [];
    this.current = null;
    this.marks = {};
  }
  mark(key, value) {
    this.marks[key] = value;
    return value;
  }
  assembly(id, label, move = [0, 0, 0], { via } = {}) {
    const a = { no: this.assemblies.length + 1, id, label, move, ...(via ? { via } : {}), parts: [] };
    this.assemblies.push(a);
    this.current = a;
    return a;
  }
  mirror(axis) {
    this.mirrored = this.mirrored ? null : axis;
    this.prims = this.prims.map((prim) => mirrorPrim(prim, axis));
    const flip = (v) => v.map((c, i) => (i === "xyz".indexOf(axis) ? -c : c));
    for (const a of this.assemblies) { a.move = flip(a.move); if (a.via) a.via = flip(a.via); }
    return this;
  }
  seen(p) {
    return this.mirrored ? p.map((c, i) => (i === "xyz".indexOf(this.mirrored) ? -c : c)) : p;
  }
  part(id, label, material, assembly = this.current) {
    const row = { no: this.parts.length + 1, part: id, label, material };
    if (assembly) { row.assembly = assembly.id; assembly.parts.push(id); }
    this.parts.push(row);
    return { id, label, material, assembly: assembly ? assembly.id : null };
  }
  explode(order, spring = {}, view = null) {
    const ids = this.assemblies.map((a) => a.id);
    const stagger = order ?? ids;
    for (const id of stagger) if (!ids.includes(id)) throw new Error(`explode order names an unknown assembly: ${id}`);
    for (const id of ids) if (!stagger.includes(id)) throw new Error(`explode order leaves out assembly ${id}`);
    return { assemblies: this.assemblies.map(({ id, label, move, via, parts, no }) => ({ no, id, label, move, ...(via ? { via } : {}), parts })), order: stagger, spring: { ...SPRING, ...spring }, view };
  }
  add(prim, part) {
    this.prims.push(part ? { ...prim, part: part.id, label: part.label } : prim);
    return this;
  }
  many(prims, part) {
    for (const prim of prims) this.add(prim, part);
    return this;
  }
  legend(materialLabel = (m) => m) {
    return this.parts.map((p) => ({ ...p, material: materialLabel(p.material) }));
  }
}

export const box = (at, size, material, extra = {}) => ({ kind: "box", at, size, material, ...extra });
export const cyl = (at, axis, r, length, material, extra = {}) => ({ kind: "cyl", at, axis, r, length, material, ...extra });
export const tube = (at, axis, r, inner, length, material, extra = {}) => ({ kind: "tube", at, axis, r, inner, length, material, ...extra });
export const cone = (at, axis, [r, r2], length, material, { inner = 0, inner2 = inner, arc, ...extra } = {}) => ({ kind: "cone", at, axis, r, r2, inner, inner2, length, material, ...(arc ? { arc } : {}), ...extra });
export const pipe = (points, r, wall, material, extra = {}) => ({ kind: "wire", points, r, bore: Math.max(0, r - wall), material, smooth: true, ...extra });
export const lineup = (count, step, of, material, extra = {}) => ({ kind: "array", count, step, of, material, ...extra });
export const array = (axis, count, of, material, { at = [0, 0, 0], ...extra } = {}) => ({ kind: "array", axis, at, count, of, material, ...extra });
export const sphere = (at, r, material, extra = {}) => ({ kind: "sphere", at, r, material, ...extra });
export const lens = (at, axis, r, thick, edge, material, extra = {}) => ({ kind: "lens", at, axis, r, thick, edge, material, ...extra });
export const wire = (points, r, material, extra = {}) => ({ kind: "wire", points, r, material, ...extra });
export const coil = (at, axis, r, length, turns, wireR, material, extra = {}) => ({ kind: "coil", at, axis, r, length, turns, wire: wireR, material, ...extra });
export const outline = (points, thickness, material, extra = {}) => ({ kind: "outline", points, thickness, material, ...extra });
export function band(points, width, thickness, material, { view = "top", z = 0, limit = 2.5, close = false, ...extra } = {}) {
  const n = points.length, half = width / 2, sides = [[], []], way = (i, j) => { const [a, b] = [points[(i + n) % n], points[(j + n) % n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(a[1] - b[1]) / l, (b[0] - a[0]) / l]; };
  points.forEach((p, i) => {
    const a = i || close ? way(i - 1, i) : way(i, i + 1), b = i < n - 1 || close ? way(i, i + 1) : a, k = Math.min(limit, 1 / Math.max(0.05, (1 + a[0] * b[0] + a[1] * b[1]) / 2)) / 2;
    for (const [s, side] of [[1, sides[0]], [-1, sides[1]]]) side.push([p[0] + (a[0] + b[0]) * k * half * s, p[1] + (a[1] + b[1]) * k * half * s]);
  });
  return outline(close ? sides : [...sides[0], ...sides[1].reverse()], thickness, material, { view, z, smooth: false, ...extra });
}
export const radial = (centre, reach, n = 96) => ({ centre, n, r: Array.from({ length: n * n }, (_, k) => reach(radialAt(n, k % n, Math.floor(k / n)))) });
export const shell = (faces, wall, material, extra = {}) => ({ kind: "shell", faces, wall, material, ...extra });

export function turned(axis, loop, material, { at = [0, 0, 0], arc, least = 0.02, ...extra } = {}) {
  const a = axisVector(axis), loops = Array.isArray(loop[0][0]) ? loop : [loop], xs = [...new Set(loops.flat().map(([x]) => x))].sort((p, q) => p - q), out = [];
  for (let i = 0; i + 1 < xs.length; i++) {
    const x0 = xs[i], x1 = xs[i + 1], mid = (x0 + x1) / 2, hits = [];
    if (x1 - x0 < least) continue;
    for (const ring of loops) for (let j = 0; j < ring.length; j++) {
      const p = ring[j], q = ring[(j + 1) % ring.length];
      if (p[0] === q[0] || mid < Math.min(p[0], q[0]) || mid > Math.max(p[0], q[0])) continue;
      const on = (x) => Math.max(0, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]));
      hits.push([on(mid), on(x0), on(x1)]);
    }
    hits.sort((p, q) => p[0] - q[0]);
    for (let j = 0; j + 1 < hits.length; j += 2) { const [, i0, i1] = hits[j], [, o0, o1] = hits[j + 1]; if (Math.max(o0 - i0, o1 - i1) > 1e-4) out.push(cone(add(at, mul(a, mid)), axis, [o0, o1], x1 - x0, material, { inner: i0, inner2: i1, arc, ...extra })); }
  }
  return out;
}

export function aerofoil(axis, count, sections, material, { at = [0, 0, 0], chords = 2, phase = 0, ...extra } = {}) {
  const a = axisVector(axis), D = Math.PI / 180, of = [];
  const spot = (s, u) => {
    const r = s.r + ((s.r2 ?? s.r) - s.r) * u, t = (u - 0.5) * s.chord, bow = 4 * (s.camber ?? 0) * s.chord * u * (1 - u), st = s.stagger * D, turn = (s.lean ?? 0) * D + (t * Math.sin(st) + bow * Math.cos(st)) / r;
    return add(add(at, mul(a, s.x + t * Math.cos(st) - bow * Math.sin(st))), mul(beamArcDir(a, turn), r));
  };
  const minus = (p, q) => p.map((v, k) => v - q[k]), size = (v) => Math.hypot(...v), shape = [[0.7], [0.74, 0.74], [0.62, 0.95, 0.6], [0.52, 0.94, 0.86, 0.46]][Math.min(4, chords) - 1];
  for (let i = 0; i + 1 < sections.length; i++) for (let j = 0; j < chords; j++) {
    const [lo, hi] = [sections[i], sections[i + 1]], p = [spot(lo, j / chords), spot(lo, (j + 1) / chords), spot(hi, (j + 1) / chords), spot(hi, j / chords)], mid = p[0].map((_, k) => (p[0][k] + p[1][k] + p[2][k] + p[3][k]) / 4);
    const wide = mul(add(minus(p[1], p[0]), minus(p[2], p[3])), 0.5), tall = mul(add(minus(p[3], p[0]), minus(p[2], p[1])), 0.5), w = size(wide), u = mul(wide, 1 / w), skew = tall.reduce((s, v, k) => s + v * u[k], 0), up = minus(tall, mul(u, skew)), h = size(up), thick = ((lo.thick + hi.thick) / 2) * shape[Math.min(shape.length - 1, j)];
    of.push({ kind: "box", at: mid, size: [w, h, thick], u, v: mul(up, 1 / h), material });
  }
  return array(axis, count, of, material, { at, phase, ...extra });
}

export function screw(at, axis, { headR = 2.6, headH = 1.6, shankR = 1.3, length = 8, pitch = 0.7, drive = "phillips", material = "steel" } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [];
  out.push(cyl(add(at, mul(a, -headH / 2)), axis, headR, headH, material));
  out.push(cyl(add(at, mul(a, length / 2)), axis, shankR, length, material));
  const threads = Math.floor((length - 1) / pitch);
  for (let i = 0; i < threads; i++) {
    const s = 1 + i * pitch;
    const centre = add(at, mul(a, s));
    out.push(cyl(centre, axis, shankR + pitch * 0.42, pitch * 0.32, material, { density: 0.55 }));
  }
  const recess = drive === "hex" ? 0.9 : drive === "slot" ? 1 : 0.8;
  if (drive === "phillips" || drive === "slot") {
    const arms = drive === "slot" ? [p] : [p, q];
    for (const dir of arms) {
      out.push(wire([add(add(at, mul(dir, -headR * 0.62)), mul(a, -headH * 0.6)), add(add(at, mul(dir, headR * 0.62)), mul(a, -headH * 0.6))], headR * 0.14, material, { density: -recess }));
    }
  } else {
    out.push(cyl(add(at, mul(a, -headH * 0.6)), axis, headR * 0.45, headH * 0.8, material, { density: -recess }));
  }
  return out;
}

export function spring(at, axis, r, length, turns, wireR, material = "steel") {
  return [coil(at, axis, r, length, turns, wireR, material)];
}

export function pcb(at, size, { thickness = 1.2, traces = [], vias = [], holes = [], copper = 0.035, trace = 0.3, material = "pcb" } = {}) {
  const [cx, cy, cz] = at;
  const [w, d] = size;
  const out = [box(at, [w, d, thickness], material, { r: 1.5 })];
  const z = cz + thickness / 2;
  for (const run of traces) out.push(wire(run.map(([x, y]) => [cx + x, cy + y, z]), trace / 2, "copper", { density: copper / trace, smooth: run.smooth }));
  for (const [x, y] of vias) out.push(tube([cx + x, cy + y, cz], "z", 0.45, 0.2, thickness, "copper"));
  for (const [x, y, r] of holes) out.push(cyl([cx + x, cy + y, cz], "z", r, thickness, material, { density: -1 }));
  return out;
}

export function chip(at, size, { pins = 0, pitch = 0.5, die = 0.55, pinLength = 0.8, sides = 2 } = {}) {
  const [w, d, h] = size;
  const out = [box(at, [w, d, h], "plastic", { r: 0.3 })];
  out.push(box(at, [w * die, d * die, 0.3], "silicon"));
  out.push(box([at[0], at[1], at[2] - h / 2 + 0.12], [w * 0.8, d * 0.8, 0.2], "copper", { density: 0.6 }));
  const count = pins || Math.floor((w - 1) / pitch);
  for (let i = 0; i < count; i++) {
    const x = at[0] - ((count - 1) * pitch) / 2 + i * pitch;
    for (const side of sides === 4 ? [-1, 1] : [-1, 1]) {
      out.push(box([x, at[1] + side * (d / 2 + pinLength / 2), at[2] - h / 2 + 0.1], [pitch * 0.45, pinLength, 0.2], "copper"));
      out.push(wire([[x, at[1] + side * (d / 2 - 0.3), at[2] - h / 2 + 0.15], [x, at[1] + side * (d * 0.3), at[2] + 0.1]], 0.05, "copper", { density: 0.8 }));
    }
    if (sides === 4) {
      const y = at[1] - ((count - 1) * pitch) / 2 + i * pitch;
      for (const side of [-1, 1]) out.push(box([at[0] + side * (w / 2 + pinLength / 2), y, at[2] - h / 2 + 0.1], [pinLength, pitch * 0.45, 0.2], "copper"));
    }
  }
  return out;
}

export function smd(at, size, { material = "ceramic", ends = "solder" } = {}) {
  const [w, d, h] = size;
  return [
    box(at, [w, d, h], material),
    box([at[0] - w / 2 + w * 0.12, at[1], at[2]], [w * 0.24, d, h], ends, { density: 0.5 }),
    box([at[0] + w / 2 - w * 0.12, at[1], at[2]], [w * 0.24, d, h], ends, { density: 0.5 }),
  ];
}

export function capacitor(at, axis, r, length, { material = "aluminium" } = {}) {
  const a = axisVector(axis);
  const out = [tube(at, axis, r, r - 0.25, length, material)];
  for (let i = 0; i < 4; i++) out.push(tube(at, axis, r * (0.28 + i * 0.16), r * (0.28 + i * 0.16) - 0.12, length * 0.86, "aluminium", { density: 1.4 }));
  out.push(cyl(add(at, mul(a, -length / 2 + 0.3)), axis, r * 0.9, 0.6, "rubber"));
  return out;
}

export function crystal(at, size) {
  const [w, d, h] = size;
  return [box(at, [w, d, h], "steel", { r: d / 2, hollow: 0.15 }), box(at, [w * 0.7, d * 0.5, 0.15], "glass")];
}

export function inductor(at, axis, r, length, turns = 9, wireR = 0.18) {
  return [cyl(at, axis, r * 0.55, length, "ferrite"), coil(at, axis, r * 0.8, length * 0.82, turns, wireR, "copper")];
}

export function connector(at, size, { pins = 4, pitch = 1.25, axis = "y", pinR = 0.22, pinLength } = {}) {
  const [w, d, h] = size;
  const out = [box(at, [w, d, h], "plastic", { hollow: 0.5 })];
  const length = pinLength ?? d * 0.9;
  for (let i = 0; i < pins; i++) {
    const x = at[0] - ((pins - 1) * pitch) / 2 + i * pitch;
    out.push(cyl([x, at[1], at[2] - h * 0.1], axis, pinR, length, "brass"));
  }
  return out;
}

export function tactSwitch(at, { size = 6, height = 3.5 } = {}) {
  const [x, y, z] = at;
  return [
    box(at, [size, size, height * 0.6], "plastic"),
    box([x, y, z - height * 0.3 + 0.15], [size * 0.92, size * 0.92, 0.3], "steel", { density: 0.5 }),
    cyl([x, y, z + height * 0.1], "z", size * 0.3, 0.2, "steel", { density: 0.7 }),
    cyl([x, y, z + height * 0.35], "z", size * 0.2, height * 0.5, "plastic"),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy]) => wire([[x + dx * size * 0.42, y + dy * size * 0.42, z - height * 0.3], [x + dx * size * 0.42, y + dy * size * 0.42, z - height * 0.3 - 2.2]], 0.25, "steel")),
  ];
}

export function microswitch(at, size = [6.5, 6, 6]) {
  const [w, d, h] = size;
  const [x, y, z] = at;
  return [
    box(at, [w, d, h], "plastic", { hollow: 0.6 }),
    wire([[x - w * 0.4, y, z + h * 0.1], [x + w * 0.35, y, z - h * 0.2]], 0.18, "steel"),
    wire([[x - w * 0.42, y, z + h * 0.1], [x - w * 0.1, y, z + h * 0.3]], 0.15, "copper"),
    cyl([x + w * 0.2, y, z + h * 0.45], "z", 0.9, h * 0.4, "plastic"),
    ...[-0.32, 0, 0.32].map((f) => wire([[x + f * w, y, z - h / 2], [x + f * w, y, z - h / 2 - 2.4]], 0.3, "brass")),
  ];
}

export function led(at, { r = 1.5, axis = "z" } = {}) {
  const a = axisVector(axis);
  return [
    cyl(at, axis, r, r * 1.6, "plastic", { density: 1.3 }),
    cyl(add(at, mul(a, -r * 0.3)), axis, r * 0.35, r * 0.6, "copper", { density: 0.8 }),
    wire([add(at, mul(a, -r * 0.6)), add(at, mul(a, -r * 2.4))], 0.25, "steel"),
    wire([add(add(at, mul(a, -r * 0.6)), mul(perp(axis)[0], r * 0.5)), add(add(at, mul(a, -r * 2.4)), mul(perp(axis)[0], r * 0.5))], 0.25, "steel"),
  ];
}

export function battery(at, size, { tabs = 2, layers = 14 } = {}) {
  const [w, d, h] = size;
  const [x, y, z] = at;
  const out = [box(at, [w, d, h], "cell", { r: 1.2 }), box(at, [w, d, h], "aluminium", { hollow: 0.12, r: 1.2, density: 0.8 })];
  for (let i = 0; i < layers; i++) {
    const yy = y - d / 2 + 1.5 + ((d - 3) * (i + 0.5)) / layers;
    out.push(box([x, yy, z], [w - 3, 0.12, h - 0.6], i % 2 ? "copper" : "aluminium", { density: 0.9 }));
  }
  for (let t = 0; t < tabs; t++) {
    const xx = x - w / 2 + w * 0.28 + t * w * 0.16;
    out.push(box([xx, y + d / 2 + 2, z], [3.5, 5, 0.15], t ? "aluminium" : "copper"));
  }
  return out;
}

export function motor(at, axis, { r = 6, length = 15, shaftR = 1, shaftOut = 6, magnets = true, windings = true, brushes = true } = {}) {
  const a = axisVector(axis);
  const out = [tube(at, axis, r, r - 0.4, length, "steel")];
  out.push(cyl(add(at, mul(a, -length / 2)), axis, r, 0.5, "steel"));
  out.push(cyl(add(at, mul(a, length / 2)), axis, r, 0.6, "steel", { density: 0.8 }));
  if (magnets) out.push(tube(at, axis, r - 0.5, r - 2.2, length * 0.72, "ferrite", { density: 0.5 }));
  out.push(cyl(at, axis, r * 0.62, length * 0.62, "steel", { density: 0.75 }));
  if (windings) {
    out.push(coil(add(at, mul(a, -length * 0.3)), axis, r * 0.5, length * 0.12, 5, 0.22, "copper"));
    out.push(coil(add(at, mul(a, length * 0.3)), axis, r * 0.5, length * 0.12, 5, 0.22, "copper"));
  }
  out.push(cyl(add(at, mul(a, shaftOut / 2)), axis, shaftR, length + shaftOut, "steel"));
  out.push(cyl(add(at, mul(a, -length / 2 - 0.8)), axis, shaftR, 1.6, "steel"));
  if (brushes) {
    const [p] = perp(axis);
    for (const sign of [-1, 1]) {
      out.push(box(add(add(at, mul(a, -length / 2 + 1.6)), mul(p, sign * (r - 1.6))), [1.2, 1.2, 1.2], "carbon", { density: 2 }));
      out.push(wire([add(add(at, mul(a, -length / 2 - 0.5)), mul(p, sign * (r - 1.4))), add(add(at, mul(a, -length / 2 - 3.5)), mul(p, sign * (r + 1.2)))], 0.25, "copper"));
    }
  }
  return out;
}

export function speaker(at, axis, { r = 7, depth = 3 } = {}) {
  const a = axisVector(axis);
  return [
    tube(at, axis, r, r - 0.6, depth, "steel"),
    cyl(add(at, mul(a, -depth / 2 + 0.8)), axis, r * 0.55, 1.6, "magnet"),
    cyl(add(at, mul(a, -depth / 2 + 2.1)), axis, r * 0.55, 0.8, "steel"),
    coil(add(at, mul(a, 0.2)), axis, r * 0.3, 1.2, 6, 0.08, "copper"),
    cyl(add(at, mul(a, depth / 2 - 0.2)), axis, r * 0.9, 0.1, "paper"),
  ];
}

export function lensElement(at, axis, { front, back, r, rim, clear = [r, r], material, density = 1 }) {
  const a = axisVector(axis), on = (s) => add(at, mul(a, s)), [near, far] = rim, dome = (s, radius, edge, rise, weight) => ({ kind: "lens", at: on(s), axis, r: radius, thick: edge, edge, rise, material, density: weight });
  const out = [dome((near + far) / 2, r, near - far, [Math.max(0, far - back), Math.max(0, front - near)], density)];
  if (near - front > 0.002) out.push(dome(near, clear[0], 0, [near - front, 0], -density));
  if (back - far > 0.002) out.push(dome(far, clear[1], 0, [0, back - far], -density));
  return out;
}

export function lensGroup(at, axis, elements) {
  const a = axisVector(axis);
  const out = [];
  for (const element of elements) {
    const centre = add(at, mul(a, element.s));
    out.push(lens(centre, axis, element.r, element.thick, element.edge ?? 0.4, element.material ?? "glass"));
    if (element.ring) out.push(tube(centre, axis, element.r + element.ring, element.r, element.thick + 0.6, "aluminium"));
  }
  return out;
}

export function cable(points, { cores = 2, coreR = 0.35, sheathR = 1.6, spread = 0.9, smooth = true, material = "copper", sheath = "rubber", tension = 0.5 } = {}) {
  const out = [wire(points, 0.01, "air", { sheath: { r: sheathR, material: sheath }, smooth, tension, limp: true })];
  for (let c = 0; c < cores; c++) {
    const angle = (c / cores) * Math.PI * 2;
    const offset = [Math.cos(angle) * spread * (sheathR - coreR - 0.2), Math.sin(angle) * spread * (sheathR - coreR - 0.2), 0];
    out.push(wire(points.map((p) => add(p, offset)), coreR, material, { smooth, tension, limp: true }));
  }
  return out;
}

export function hookup(points, { r = 0.26, sheath = 0.55, insulation = "plastic", smooth = true, tension = 0.5 } = {}) {
  return [wire(points, r, "copper", { sheath: { r: sheath, material: insulation }, smooth, tension, limp: true })];
}

export function coax(points, { r = 0.6, core = 0.1, smooth = true, tension = 0.5 } = {}) {
  return [
    wire(points, Math.max(core + 0.05, r - 0.12), "copper", { density: 0.3, sheath: { r, material: "plastic" }, smooth, tension, limp: true }),
    wire(points, core, "copper", { smooth, tension, limp: true, inside: true }),
  ];
}

export function shielded(points, { r = 0.8, cores = 2, coreR = 0.12, smooth = true, tension = 0.5, normal = [0, 0, 1] } = {}) {
  const out = [wire(points, r - 0.12, "copper", { density: 0.22, sheath: { r, material: "plastic" }, smooth, tension, limp: true })];
  out.push(...bundle(points, cores, { spacing: (r - 0.3) * 2 / Math.max(1, cores), normal, make: (pts) => [wire(pts, coreR, "copper", { smooth, tension, limp: true, inside: true })] }));
  return out;
}

export function bundle(points, count, { spacing = 1.0, normal = [0, 0, 1], make = (pts) => hookup(pts) } = {}) {
  const n = normal;
  const side = points.map((pt, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const c = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
    const l = Math.hypot(...c) || 1;
    return [c[0] / l, c[1] / l, c[2] / l];
  });
  const out = [];
  for (let k = 0; k < count; k++) {
    const o = (k - (count - 1) / 2) * spacing;
    out.push(...make(points.map((pt, i) => [pt[0] + side[i][0] * o, pt[1] + side[i][1] * o, pt[2] + side[i][2] * o]), k));
  }
  return out;
}

export function grille(at, size, { pitch = 2, wireR = 0.25, axis = "z", material = "steel", round = false } = {}) {
  const [w, d] = size;
  const [x, y, z] = at;
  const out = [];
  const planes = axis === "z" ? [[1, 0, 0], [0, 1, 0]] : axis === "y" ? [[1, 0, 0], [0, 0, 1]] : [[0, 1, 0], [0, 0, 1]];
  const [u, v] = planes;
  const cols = Math.floor(w / pitch), rows = Math.floor(d / pitch);
  for (let i = 0; i <= cols; i++) {
    const s = -w / 2 + i * pitch;
    const half = round ? Math.sqrt(Math.max(0, (w / 2) ** 2 - s * s)) : d / 2;
    if (half < 0.3) continue;
    out.push(wire([add([x, y, z], add(mul(u, s), mul(v, -half))), add([x, y, z], add(mul(u, s), mul(v, half)))], wireR, material));
  }
  for (let j = 0; j <= rows; j++) {
    const s = -d / 2 + j * pitch;
    const half = round ? Math.sqrt(Math.max(0, (d / 2) ** 2 - s * s)) : w / 2;
    if (half < 0.3) continue;
    out.push(wire([add([x, y, z], add(mul(v, s), mul(u, -half))), add([x, y, z], add(mul(v, s), mul(u, half)))], wireR, material));
  }
  return out;
}

export function heater(at, axis, { length = 60, width = 30, runs = 4, turns = 60, coilR = 1.3, wireR = 0.18, board = true, across } = {}) {
  const a = axisVector(axis);
  const p = across ? axisVector(across) : perp(axis)[0];
  const out = [];
  if (board) out.push(box(at, axis === "x" ? [length, 0.5, width] : axis === "y" ? [0.5, length, width] : [width, length, 0.5], "mica", { density: 1.2 }));
  for (let i = 0; i < runs; i++) {
    const offset = (-(runs - 1) / 2 + i) * (width / runs);
    const centre = add(at, mul(p, offset));
    out.push(coil(centre, axis, coilR, length * 0.92, turns, wireR, "nichrome", { phase: i * 1.3 }));
  }
  return out;
}

export function fan(at, axis, { r = 18, hubR = 5, blades = 7, thickness = 0.7, sweep = 0.9, pitch = 2.2 } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [cyl(at, axis, hubR, hubR * 0.9, "plastic", { density: 1.4 }), tube(at, axis, hubR + 0.6, hubR, hubR * 0.9, "plastic")];
  for (let b = 0; b < blades; b++) {
    const base = (b / blades) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 6; s++) {
      const f = s / 6;
      const radius = hubR + (r - hubR) * f;
      const angle = base + sweep * f;
      pts.push(add(add(at, mul(p, Math.cos(angle) * radius)), mul(q, Math.sin(angle) * radius)));
    }
    out.push(wire(pts, thickness, "plastic", { smooth: true, density: pitch }));
    const edge = pts.map((pt, i) => add(pt, mul(a, (i / 6) * 2 - 1)));
    out.push(wire(edge, thickness * 0.6, "plastic", { smooth: true, density: pitch * 0.6 }));
  }
  return out;
}

export function magnetRing(at, axis, r, inner, depth, material = "magnet") {
  return [tube(at, axis, r, inner, depth, material)];
}

export function bearing(at, axis, { r = 4, inner = 1.5, width = 2, balls = 7 } = {}) {
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r, r - 0.7, width, "steel"), tube(at, axis, inner + 0.7, inner, width, "steel")];
  const ballR = (r - inner - 1.4) / 2 + 0.1;
  const ring = (r + inner) / 2;
  for (let b = 0; b < balls; b++) {
    const angle = (b / balls) * Math.PI * 2;
    out.push(sphere(add(add(at, mul(p, Math.cos(angle) * ring)), mul(q, Math.sin(angle) * ring)), ballR, "steel"));
  }
  return out;
}

export function gear(at, axis, { r = 6, teeth = 18, width = 2, material = "nylon", bore = 1 } = {}) {
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r - 0.8, bore, width, material)];
  for (let t = 0; t < teeth; t++) {
    const angle = (t / teeth) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(wire([add(at, mul(dir, r - 0.9)), add(at, mul(dir, r))], 0.4, material, { density: width / 0.63 }));
  }
  return out;
}

export function encoder(at, axis, { r = 5, slots = 24, width = 0.8 } = {}) {
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r, r * 0.4, width, "plastic", { density: 1.2 })];
  for (let s = 0; s < slots; s++) {
    const angle = (s / slots) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(wire([add(at, mul(dir, r * 0.62)), add(at, mul(dir, r * 0.95))], 0.22, "plastic", { density: -1.6 }));
  }
  return out;
}

export function scrollWheel(at, axis, { r = 9, width = 5 } = {}) {
  return [tube(at, axis, r, r - 1.8, width, "rubber"), tube(at, axis, r - 1.8, r - 3.4, width, "plastic", { density: 1.4 }), tube(at, axis, 1.4, 0.9, width + 6, "steel"), ...encoder(add(at, mul(axisVector(axis), width / 2 + 1.4)), axis, { r: r - 3 })];
}

export function usbPlug(at, axis, { w = 12, h = 4.5, length = 14 } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const size = axis === "x" ? [length, w, h] : axis === "y" ? [w, length, h] : [w, h, length];
  const out = [box(at, size, "steel", { hollow: 0.3, density: 0.9 }), box(add(at, mul(a, -length * 0.1)), axis === "x" ? [length * 0.7, w * 0.75, 1.6] : axis === "y" ? [w * 0.75, length * 0.7, 1.6] : [w * 0.75, 1.6, length * 0.7], "plastic", { density: 1.3 })];
  for (let i = 0; i < 4; i++) {
    const offset = (-1.5 + i) * (w * 0.19);
    out.push(wire([add(add(at, mul(p, offset)), mul(a, -length * 0.45)), add(add(at, mul(p, offset)), mul(a, length * 0.35))], 0.28, "brass"));
  }
  return out;
}

export function mainsPlug(at, axis, { r = 13, length = 34, pinR = 2.4, pinLength = 19, spread = 19, across } = {}) {
  const a = axisVector(axis);
  const p = across ? axisVector(across) : perp(axis)[0];
  const out = [cyl(at, axis, r, length, "rubber", { round: true, density: 1.1 }), cyl(add(at, mul(a, -length / 2 + 4)), axis, r * 0.6, 8, "rubber", { density: 1.2 })];
  for (const sign of [-1, 1]) {
    const base = add(add(at, mul(a, length / 2)), mul(p, sign * spread / 2));
    out.push(cyl(add(base, mul(a, pinLength / 2 - 2)), axis, pinR, pinLength + 4, "brass"));
    out.push(cyl(add(base, mul(a, -6)), axis, pinR * 1.4, 4, "brass", { density: 0.7 }));
  }
  for (const sign of [-1, 1]) out.push(wire([add(add(at, mul(a, length / 2 - 8)), mul(p, sign * spread / 2)), add(add(at, mul(a, -length / 2 + 8)), mul(p, sign * 1.2))], 0.5, "copper"));
  return out;
}

export function standoff(at, axis, { r = 2.2, length = 6, bore = 1.2, material = "plastic" } = {}) {
  return [tube(at, axis, r, bore, length, material)];
}

export function rib(points, height, wall = 1.2, material = "plastic") {
  return [wire(points, wall / 2, material, { density: (height / (Math.PI * (wall / 2))) * 2 })];
}

export const strip = (points, axis, width, thick, material, extra = {}) => ({ kind: "strip", points, axis, width, thick, material, ...extra });

export function gearWheel(at, axis, { r = 6, teeth = 60, width = 0.3, bore = 0.5, rim = 0.8, spokes = 4, spokeWidth = 0.5, hub = 1.2, toothDepth, material = "brass" } = {}) {
  const [p, q] = perp(axis);
  const depth = toothDepth ?? Math.min(0.6, (2 * Math.PI * r) / teeth);
  const out = [tube(at, axis, r - depth, r - depth - rim, width, material), tube(at, axis, hub, bore, width * 2.2, material)];
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(strip([add(at, mul(dir, hub * 0.8)), add(at, mul(dir, r - depth - rim * 0.8))], axis, width, spokeWidth, material));
  }
  for (let t = 0; t < teeth; t++) {
    const angle = (t / teeth) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(strip([add(at, mul(dir, r - depth - 0.05)), add(at, mul(dir, r))], axis, width, Math.max(0.12, (2 * Math.PI * r) / teeth * 0.45), material));
  }
  return out;
}

export function pinion(at, axis, { r = 1.2, leaves = 8, length = 2.5, bore = 0, material = "steel" } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [cyl(at, axis, r * 0.6, length, material)];
  for (let i = 0; i < leaves; i++) {
    const angle = (i / leaves) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(cyl(add(at, mul(dir, r * 0.72)), axis, r * 0.3, length, material));
  }
  return out;
}

export function arbor(at, axis, { r = 0.6, length = 4, material = "steel" } = {}) {
  return [cyl(at, axis, r, length, material), cyl(add(at, mul(axisVector(axis), length / 2)), axis, r * 0.55, 0.8, material), cyl(add(at, mul(axisVector(axis), -length / 2)), axis, r * 0.55, 0.8, material)];
}

export function spiralStrip(at, axis, { r0 = 1, r1 = 6, turns = 6, width = 1.2, thick = 0.12, material = "steel", phase = 0, per = 24 } = {}) {
  const [p, q] = perp(axis);
  const pts = [];
  const total = Math.max(2, Math.round(turns * per));
  for (let i = 0; i <= total; i++) {
    const t = i / total;
    const angle = phase + t * turns * Math.PI * 2;
    const radius = r0 + (r1 - r0) * t;
    pts.push(add(add(at, mul(p, Math.cos(angle) * radius)), mul(q, Math.sin(angle) * radius)));
  }
  return [strip(pts, axis, width, thick, material)];
}

export function mainspringBarrel(at, axis, { r = 7, height = 2.4, wall = 0.4, teeth = 80, arborR = 1.2, turns = 7, springWidth, springThick = 0.12 } = {}) {
  const a = axisVector(axis);
  const out = [];
  out.push(tube(at, axis, r - 0.6, r - 0.6 - wall, height, "brass"));
  out.push(cyl(add(at, mul(a, -height / 2 + 0.2)), axis, r - 0.6, 0.4, "brass"));
  out.push(cyl(add(at, mul(a, height / 2 - 0.2)), axis, r - 0.6, 0.4, "brass"));
  out.push(...gearWheel(at, axis, { r, teeth, width: 0.5, bore: r - 0.7, rim: 0.05, spokes: 0, hub: 0, toothDepth: 0.55 }).slice(2));
  out.push(...spiralStrip(at, axis, { r0: arborR + 0.4, r1: r - 1.2, turns, width: springWidth ?? height - 0.9, thick: springThick }));
  out.push(cyl(at, axis, arborR, height + 2.4, "steel"));
  out.push(cyl(at, axis, arborR * 0.55, height + 4.4, "steel"));
  return out;
}

export function balanceWheel(at, axis, { r = 6.5, rimWidth = 0.7, rimThick = 0.5, spokes = 2, staffR = 0.35, staffLength = 4.2, hairspring = true, coils = 12 } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r, r - rimWidth, rimThick, "brass")];
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(strip([add(at, mul(dir, -(r - rimWidth))), add(at, mul(dir, r - rimWidth))], axis, rimThick, 0.6, "brass"));
  }
  out.push(cyl(at, axis, staffR, staffLength, "steel"));
  out.push(cyl(add(at, mul(a, 1.2)), axis, 1.4, 0.5, "brass"));
  out.push(cyl(add(at, mul(a, -0.9)), axis, 1.1, 0.4, "steel"));
  if (hairspring) out.push(...spiralStrip(add(at, mul(a, 1.6)), axis, { r0: 1.0, r1: r * 0.72, turns: coils, width: 0.16, thick: 0.03, material: "steel", per: 20 }));
  return out;
}

export function escapement(at, axis, { wheelR = 3.4, forkLength = 5, toward = [1, 0, 0], material = "steel" } = {}) {
  const out = gearWheel(at, axis, { r: wheelR, teeth: 15, width: 0.25, bore: 0.3, rim: 0.4, spokes: 4, spokeWidth: 0.3, toothDepth: 0.9, material });
  const dir = axisVector(toward);
  const [p] = perp(axis);
  const pivot = add(at, mul(dir, wheelR + 2.2));
  const side = axisVector([dir[1] * axisVector(axis)[2] - dir[2] * axisVector(axis)[1], dir[2] * axisVector(axis)[0] - dir[0] * axisVector(axis)[2], dir[0] * axisVector(axis)[1] - dir[1] * axisVector(axis)[0]]);
  out.push(strip([add(pivot, mul(dir, -1.6)), pivot, add(pivot, mul(dir, forkLength))], axis, 0.3, 0.5, material));
  out.push(strip([add(add(pivot, mul(dir, -1.6)), mul(side, -1.6)), add(add(pivot, mul(dir, -1.6)), mul(side, 1.6))], axis, 0.3, 0.5, material));
  out.push(cyl(pivot, axis, 0.3, 2.2, material));
  for (const sgn of [-1, 1]) out.push(box(add(add(pivot, mul(dir, -1.6)), mul(side, sgn * 1.6)), [0.5, 0.5, 0.9], "ruby"));
  return out;
}

export function jewel(at, axis, { r = 0.6, thick = 0.4, setting = 0.5, material = "ruby" } = {}) {
  return [cyl(at, axis, r, thick, material), tube(at, axis, r + setting, r, thick + 0.2, "brass")];
}

export function bridge(at, size, { thickness = 1.0, material = "brass", r = 1.5, screws: screwAt = [], jewels: jewelAt = [], axis = "z" } = {}) {
  const [w, d] = size;
  const out = [box(at, [w, d, thickness], material, { r })];
  const a = axisVector(axis);
  for (const [x, y] of screwAt) out.push(...screw(add([at[0] + x, at[1] + y, at[2]], mul(a, thickness / 2)), axis, { headR: 0.9, headH: 0.5, shankR: 0.45, length: 2.4, pitch: 0.3, drive: "slot" }));
  for (const [x, y] of jewelAt) out.push(...jewel([at[0] + x, at[1] + y, at[2]], axis, { r: 0.55, thick: thickness * 0.9 }));
  return out;
}

export function crown(at, axis, { r = 2.6, length = 2.4, ridges = 24, stemR = 0.5, stemLength = 8, material = "steel" } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [cyl(at, axis, r - 0.3, length, material)];
  for (let i = 0; i < ridges; i++) {
    const angle = (i / ridges) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(cyl(add(at, mul(dir, r - 0.3)), axis, 0.3, length, material));
  }
  out.push(cyl(add(at, mul(a, -(length / 2 + stemLength / 2))), axis, stemR, stemLength, material));
  out.push(tube(add(at, mul(a, -(length / 2 + 1.6))), axis, stemR + 0.6, stemR + 0.1, 2.8, material));
  return out;
}

export function watchHand(at, axis, { length = 12, width = 1.0, tail = 2.5, thick = 0.25, angle = 0, material = "steel" } = {}) {
  const [p, q] = perp(axis);
  const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
  return [strip([add(at, mul(dir, -tail)), at, add(at, mul(dir, length * 0.7)), add(at, mul(dir, length))], axis, thick, width, material), tube(at, axis, width * 1.2, width * 0.35, thick * 2, material)];
}

export function bladeRow(at, axis, { r0 = 6, r1 = 14, count = 24, chord = 3, thick = 0.4, stagger = 0.9, material = "steel", width } = {}) {
  const [p, q] = perp(axis);
  const a = axisVector(axis);
  const out = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    const tangent = add(mul(p, -Math.sin(angle)), mul(q, Math.cos(angle)));
    const steps = 5, pts = [];
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const radius = r0 + (r1 - r0) * f;
      pts.push(add(add(at, mul(dir, radius)), mul(tangent, (f - 0.5) * stagger * 2)));
    }
    out.push(strip(pts, [a[0] * Math.cos(0.9) + tangent[0] * Math.sin(0.9), a[1] * Math.cos(0.9) + tangent[1] * Math.sin(0.9), a[2] * Math.cos(0.9) + tangent[2] * Math.sin(0.9)], width ?? chord, thick, material));
  }
  return out;
}

export function turbineDisc(at, axis, { r = 6.5, thick = 2, bore = 1.2, material = "steel" } = {}) {
  return [tube(at, axis, r, bore, thick, material), tube(at, axis, r * 0.55, bore, thick * 1.6, material)];
}

export function frame(at, axis, { w = 40, h = 30, thick = 1.5, cutout = null, ribs = [], bosses = [], material = "magnesium", ribHeight = 4, ribWall = 1.2, bossR = 2.2, bossBore = 0.7, bossHeight = 5, u, v } = {}) {
  const a = axisVector(axis);
  const [p0, q0] = perp(axis);
  const p = u ? axisVector(u) : p0;
  const q = v ? axisVector(v) : u ? axisVector([a[1] * p[2] - a[2] * p[1], a[2] * p[0] - a[0] * p[2], a[0] * p[1] - a[1] * p[0]]) : q0;
  const place = (u, v, s = 0) => add(add(add(at, mul(p, u)), mul(q, v)), mul(a, s));
  const out = [];
  const sizeOf = (du, dv, ds) => {
    const size = [0, 0, 0];
    const abs = (vec) => vec.map(Math.abs);
    const pa = abs(p), qa = abs(q), aa = abs(a);
    for (let k = 0; k < 3; k++) size[k] = pa[k] * du + qa[k] * dv + aa[k] * ds;
    return size;
  };
  if (cutout) {
    const [cw, ch] = cutout;
    const sideW = (w - cw) / 2, topH = (h - ch) / 2;
    out.push(box(place(-(w - sideW) / 2, 0), sizeOf(sideW, h, thick), material));
    out.push(box(place((w - sideW) / 2, 0), sizeOf(sideW, h, thick), material));
    out.push(box(place(0, -(h - topH) / 2), sizeOf(cw, topH, thick), material));
    out.push(box(place(0, (h - topH) / 2), sizeOf(cw, topH, thick), material));
  } else {
    out.push(box(at, sizeOf(w, h, thick), material));
  }
  for (const rib of ribs) {
    const [u0, v0, u1, v1] = rib;
    out.push(strip([place(u0, v0, thick / 2 + ribHeight / 2), place(u1, v1, thick / 2 + ribHeight / 2)], axis, ribHeight, ribWall, material));
  }
  for (const [u, v] of bosses) {
    out.push(tube(place(u, v, thick / 2 + bossHeight / 2), axis, bossR, bossBore, bossHeight, material));
  }
  return out;
}

export function bracket(at, axis, { w = 10, h = 8, thick = 0.8, material = "steel", holes = [] } = {}) {
  const [p, q] = perp(axis);
  const a = axisVector(axis);
  const sizeOf = (du, dv, ds) => { const pa = p.map(Math.abs), qa = q.map(Math.abs), aa = a.map(Math.abs); return [0, 1, 2].map((k) => pa[k] * du + qa[k] * dv + aa[k] * ds); };
  const out = [box(at, sizeOf(w, thick, h), material), box(add(at, add(mul(q, h / 2), mul(a, -h / 2 + thick / 2))), sizeOf(w, h, thick), material)];
  for (const [u, v] of holes) out.push(cyl(add(add(at, mul(p, u)), mul(a, v)), q, 0.8, thick + 0.2, material, { density: -1 }));
  return out;
}

export function leafSpring(at, dir, { length = 8, width = 2, thick = 0.25, bow = 1.2, material = "steel", up = "z" } = {}) {
  const d = axisVector(dir), u = axisVector(up);
  const pts = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(add(add(at, mul(d, (t - 0.5) * length)), mul(u, Math.sin(t * Math.PI) * bow))); }
  return [strip(pts, u, width, thick, material, { smooth: true })];
}

export function clickRing(at, axis, { r = 10, width = 1.2, notches = 36, depth = 0.6, material = "brass" } = {}) {
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r, r - 1.6, width, material)];
  for (let i = 0; i < notches; i++) {
    const a = (i / notches) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(a)), mul(q, Math.sin(a)));
    out.push(strip([add(at, mul(dir, r - depth + 0.175)), add(at, mul(dir, r - 0.175))], axis, width, 0.35, material, { density: -1 }));
  }
  return out;
}

export function eClip(at, axis, { r = 1.6, material = "steel" } = {}) {
  return [tube(at, axis, r, r - 0.55, 0.4, material)];
}

export function gearTrain(at, axis, gears, { material = "brass", pitch = 0.9, dir } = {}) {
  const p = dir ? axisVector(dir) : perp(axis)[0];
  const out = [];
  let u = 0;
  gears.forEach((g, i) => {
    const r = g.r;
    if (i) u += gears[i - 1].r + r - pitch * 0.5;
    const centre = add(at, mul(p, u));
    out.push(...gearWheel(centre, axis, { r, teeth: g.teeth ?? Math.round(r * 5), width: g.width ?? 1.0, bore: g.bore ?? 0.6, rim: g.rim ?? Math.min(1.6, r * 0.35), spokes: g.spokes ?? 0, hub: g.hub ?? Math.min(1.6, r * 0.4), material: g.material ?? material }));
    if (g.pinion) out.push(...pinion(add(centre, mul(axisVector(axis), g.pinionOffset ?? 1.6)), axis, { r: g.pinion, leaves: g.leaves ?? 8, length: g.pinionLength ?? 2.2 }));
    out.push(cyl(centre, axis, g.shaft ?? 0.6, g.shaftLength ?? 6, "steel"));
  });
  return out;
}

export function flexBoard(points, { width = 8, traces = 10, thick = 0.02, trace = 0.1, copper = 0.035, material = "copper", base = "polyimide", across = "z", normal = null, smooth = true } = {}) {
  if (normal) {
    const nrm = axisVector(normal);
    const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return l > 1e-6 ? [v[0] / l, v[1] / l, v[2] / l] : null; };
    const crossN = (d) => { const dl = Math.hypot(d[0], d[1], d[2]) || 1; const c = [(nrm[1] * d[2] - nrm[2] * d[1]) / dl, (nrm[2] * d[0] - nrm[0] * d[2]) / dl, (nrm[0] * d[1] - nrm[1] * d[0]) / dl]; return Math.hypot(...c) > 0.5 ? unit(c) : null; };
    const segs = points.slice(1).map((q, i) => crossN([q[0] - points[i][0], q[1] - points[i][1], q[2] - points[i][2]]));
    for (let i = 0; i < segs.length; i++) if (!segs[i]) segs[i] = segs[i - 1] ?? segs.find(Boolean) ?? [1, 0, 0];
    const side = points.map((_, i) => {
      const a = segs[Math.max(0, i - 1)], b = segs[Math.min(segs.length - 1, i)];
      const m = unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]) ?? b;
      const cos = Math.max(0.35, m[0] * b[0] + m[1] * b[1] + m[2] * b[2]);
      return mul(m, 1 / cos);
    });
    const extra = smooth ? { smooth, normal } : { smooth, sides: segs, normal };
    const out = [strip(points, across, width, thick + 0.1, base, { ...extra, limp: true })];
    for (let t = 0; t < traces; t++) {
      const off = (-(traces - 1) / 2 + t) * (width / (traces + 1));
      out.push(strip(points.map((pt, i) => add(pt, mul(side[i], off))), across, trace * 2, copper, material, { ...extra, limp: true }));
    }
    return out;
  }
  const out = [strip(points, across, width, thick + 0.1, base, { smooth, limp: true })];
  const a = axisVector(across);
  for (let t = 0; t < traces; t++) {
    const off = (-(traces - 1) / 2 + t) * (width / (traces + 1));
    out.push(strip(points.map((pt) => add(pt, mul(a, off))), across, trace * 2, copper, material, { smooth, limp: true }));
  }
  return out;
}

export function screwField(points, axis, options = {}) {
  const out = [];
  for (const pt of points) out.push(...screw(pt, axis, { headR: 1.3, headH: 0.7, shankR: 0.65, length: 3.5, pitch: 0.35, drive: "phillips", ...options }));
  return out;
}

export function shaftWithClips(at, axis, { r = 0.8, length = 10, clips = [-0.4, 0.4] } = {}) {
  const a = axisVector(axis);
  const out = [cyl(at, axis, r, length, "steel")];
  for (const f of clips) out.push(...eClip(add(at, mul(a, f * length)), axis, { r: r + 0.9 }));
  return out;
}

export function dcMotor(at, axis, { r = 4, length = 12, shaftOut = 4 } = {}) {
  return motor(at, axis, { r, length, shaftR: 0.75, shaftOut, magnets: true, windings: true, brushes: false });
}

export function roundPolygon(points, r, n = 5) {
  const out = [];
  const m = points.length;
  for (let i = 0; i < m; i++) {
    const a = points[(i + m - 1) % m], b = points[i], c = points[(i + 1) % m];
    const ux = a[0] - b[0], uy = a[1] - b[1], vx = c[0] - b[0], vy = c[1] - b[1];
    const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
    const rr = Math.min(r, lu / 2, lv / 2);
    if (rr < 1e-3) { out.push(b); continue; }
    const p0 = [b[0] + (ux / lu) * rr, b[1] + (uy / lu) * rr], p1 = [b[0] + (vx / lv) * rr, b[1] + (vy / lv) * rr];
    for (let k = 0; k <= n; k++) { const t = k / n; const q0 = [p0[0] + (b[0] - p0[0]) * t, p0[1] + (b[1] - p0[1]) * t], q1 = [b[0] + (p1[0] - b[0]) * t, b[1] + (p1[1] - b[1]) * t]; out.push([q0[0] + (q1[0] - q0[0]) * t, q0[1] + (q1[1] - q0[1]) * t]); }
  }
  return out;
}

export function squircle(w, h, r, cx = 0, cy = 0, { n = 5, steps = 12 } = {}) {
  const pts = [];
  const corner = (sx, sy) => {
    const ox = cx + sx * (w / 2 - r), oy = cy + sy * (h / 2 - r);
    const list = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * (Math.PI / 2);
      const c = Math.cos(t), s = Math.sin(t);
      list.push([ox + sx * r * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), oy + sy * r * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]);
    }
    return list;
  };
  pts.push(...corner(1, 1), ...corner(-1, 1).reverse(), ...corner(-1, -1), ...corner(1, -1).reverse());
  return pts;
}

export const pieces = (prims) => prims.reduce((n, q) => n + (q.kind === "array" ? q.count * pieces(q.of) : 1), 0);
