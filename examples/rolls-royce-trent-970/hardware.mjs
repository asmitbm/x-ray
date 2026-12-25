import * as p from "../../kit/parts.mjs";
import { beamSmoothPoints } from "../../kit/beam.mjs";

const D = Math.PI / 180;
export const C = (x, r, deg) => [x, r * Math.sin(deg * D), r * Math.cos(deg * D)];
export const out = (deg) => [0, Math.sin(deg * D), Math.cos(deg * D)];
export const round = (deg) => [0, Math.cos(deg * D), -Math.sin(deg * D)];
export const span = (d0, d1) => [-Math.max(d0, d1), -Math.min(d0, d1)];
export const add = (a, b) => a.map((v, k) => v + b[k]), sub = (a, b) => a.map((v, k) => v - b[k]), mul = (a, s) => a.map((v) => v * s), size = (a) => Math.hypot(...a), dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
export const unit = (a) => mul(a, 1 / (size(a) || 1));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const across = (a) => { const s = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]; return unit(cross(a, s)); };
export const polar = ([x, y, z]) => [x, (Math.atan2(y, z) / D + 360) % 360, Math.hypot(y, z)];

export const ring = (x0, x1, [r0, r1], [q0, q1], material, { deg, ...extra } = {}) => p.cone([(x0 + x1) / 2, 0, 0], "x", [r0, r1], x1 - x0, material, { inner: q0, inner2: q1, ...(deg ? { arc: span(...deg) } : {}), ...extra });
export const slab = (at, deg, [along, around, tall], material, extra = {}) => p.box(at, [along, around, tall], material, { u: [1, 0, 0], v: round(deg), ...extra });
export const can = (at, axis, r, length, material, extra = {}) => p.cyl(at, axis, r, length, material, extra);

export function boltCircle(x, r, count, { size: d = 8, grip = 24, phase = 0, material = "steel", nut = true, deg = null } = {}) {
  const sweep = deg ? { phase: -Math.max(...deg), sweep: Math.abs(deg[1] - deg[0]) } : { phase: -phase };
  const at = (dx) => [x + dx, 0, r], hex = d * 0.86;
  return p.array("x", count, [
    p.cyl(at(-grip / 2 - d * 0.35), "x", hex, d * 0.7, material),
    p.cyl(at(0), "x", d / 2, grip + d * 1.6, material),
    ...(nut ? [p.cyl(at(grip / 2 + d * 0.42), "x", hex, d * 0.84, material)] : []),
  ], material, sweep);
}

export function flange(x, r, { tall = 26, wide = 12, wide2 = wide, bolts = 0, size: d = 8, material = "titanium", material2 = material, phase = 0, deg, scallop = false } = {}) {
  const made = [ring(x - wide, x, [r + tall, r + tall], [r, r], material, { deg }), ring(x, x + wide2, [r + tall, r + tall], [r, r], material2, { deg })];
  if (bolts) made.push(boltCircle(x + (wide2 - wide) / 2, r + tall * 0.55, bolts, { size: d, grip: wide + wide2, phase, deg }));
  void scallop;
  return made;
}

export const turned = (loop, material, extra = {}) => p.turned("x", loop, material, extra);

const lengthsOf = (line) => { const at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + size(sub(line[i], line[i - 1]))); return at; };
export function along(line) {
  const at = lengthsOf(line), whole = at.at(-1);
  return { whole, spot: (s) => { const t = Math.max(0, Math.min(whole, s)); let i = 1; while (i < line.length - 1 && at[i] < t) i++; const a = line[i - 1], b = line[i], l = at[i] - at[i - 1] || 1; return { at: add(a, mul(sub(b, a), (t - at[i - 1]) / l)), way: unit(sub(b, a)) }; } };
}
export function routed(pts, step = 9) {
  const line = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    if (!i) { line.push(C(a[0], a[2], a[1])); continue; }
    const b = pts[i - 1];
    let turn = a[1] - b[1];
    turn -= Math.round(turn / 360) * 360;
    const n = Math.max(1, Math.ceil(Math.abs(turn) / step));
    for (let j = 1; j <= n; j++) { const t = j / n; line.push(C(b[0] + (a[0] - b[0]) * t, b[2] + (a[2] - b[2]) * t, b[1] + turn * t)); }
  }
  return line;
}
export const soft = (line, tension = 0.5) => beamSmoothPoints(line, false, tension, 5);

export function union(at, way, od, material = "steel") {
  const nut = od * 0.5 + Math.max(2.2, od * 0.16), tall = Math.max(9, od * 0.72);
  return [p.tube(at, way, nut, od * 0.5, tall, material), p.tube(add(at, mul(way, tall * 0.78)), way, od * 0.5 + Math.max(1.2, od * 0.07), od * 0.5, tall * 0.56, material)];
}
export function flanged(at, way, od, material = "steel", bolts = 4) {
  const thick = Math.max(6, od * 0.12), R = od * 0.5 + Math.max(12, Math.min(20, od * 0.22));
  return [p.tube(at, way, R, od * 0.48, thick * 2, material), p.array(way, bolts, [p.cyl(add(at, mul(across(way), R - Math.max(6, od * 0.1))), way, Math.max(3, od * 0.045), thick * 3.4, "steel")], "steel", { at })];
}
export function clamp(at, way, od, base, { material = "steel", cushion = true, hand = 1 } = {}) {
  const [, deg, r] = polar(at), n = out(deg), gap = r - base, flat = size(cross(way, n)) > 0.2 ? unit(sub(way, mul(n, dot(way, n)))) : [1, 0, 0], side = mul(unit(cross(flat, n)), hand || 1), R = od / 2, foot = R + 9, wide = Math.min(16, Math.max(9, od * 0.5));
  const made = [p.tube(at, way, R + (cushion ? 2.6 : 1.2), R + (cushion ? 1.6 : 0.1), wide, material)];
  if (cushion) made.push(p.tube(at, way, R + 1.6, R, wide, "silicone"));
  if (hand && gap > R + 2 && gap < 260) {
    const near = add(at, mul(side, foot)), low = add(near, mul(n, -gap)), tall = gap;
    made.push(p.box(add(at, mul(side, (R + foot + 8) / 2)), [wide, foot + 8 - R, 2.4], material, { u: flat, v: side }));
    made.push(p.box(add(near, mul(n, -tall / 2)), [Math.min(14, wide), 2.2, tall], material, { u: flat, v: side }));
    made.push(p.cyl(near, n, 3.2, 13, "steel"), p.cyl(add(near, mul(n, 5)), n, 5.4, 4.4, "steel"));
    made.push(p.box(add(low, mul(n, 1.4)), [wide + 4, 22, 2.8], material, { u: flat, v: side }), p.cyl(add(low, add(mul(side, 6), mul(n, 3))), n, 4.6, 8, "steel"));
  }
  return made;
}

export function pipe(pts, { od, wall = Math.max(0.7, od * 0.036), material = "steel", every = 0, base = null, ends = ["union", "union"], line = null, tension = 0.5, first = 0.5, clips = null } = {}) {
  const raw = line ?? routed(pts), smooth = raw.length > 2 ? soft(raw, tension) : raw, made = [p.wire(raw, od / 2, material, { bore: od / 2 - wall, smooth: raw.length > 2, tension })], run = along(smooth);
  const fit = (kind, s, flip) => { if (!kind) return; const { at, way } = run.spot(kind === "flange" ? (flip > 0 ? 0 : run.whole) : s), w = mul(way, flip); made.push(...(kind === "flange" ? flanged(add(at, mul(w, Math.max(6, od * 0.12) - od / 2)), w, od, material === "aluminium" ? "titanium" : material) : union(at, w, od, material))); };
  fit(ends[0], Math.min(run.whole * 0.2, od * 0.4), 1); fit(ends[1], run.whole - Math.min(run.whole * 0.2, od * 0.4), -1);
  made.push(...clipped(run, od, { every, base, first, clips }));
  return made;
}
export const stations = (whole, every, first = 0.5) => { const n = every ? Math.floor(whole / every) : 0; return Array.from({ length: n }, (_, i) => (i + first) * every + (whole - n * every) / 2); };
export const tie = (at, way, od) => [p.tube(at, way, od / 2 + 1.7, od / 2 - 0.2, 6, "plastic", { limp: true }), p.box(add(at, mul(across(way), od / 2 + 2.6)), [7, 6, 4], "plastic", { u: way, v: cross(way, across(way)), limp: true })];
function clipped(run, od, { every, base, first = 0.5, clips, loose = false }) {
  if (base === null || (!every && !clips)) return [];
  return (clips ?? stations(run.whole, every, first).map((s) => [s, 1])).flatMap(([s, hand]) => { const { at, way } = run.spot(s); return loose && !hand ? tie(at, way, od) : clamp(at, way, od, typeof base === "function" ? base(at[0], polar(at)[1]) : base, { hand }); });
}

export function plug(at, way, od, { material = "aluminium" } = {}) {
  const r = Math.max(od * 0.62, 11);
  return [p.tube(add(at, mul(way, 9)), way, r, r - 2.2, 18, material), p.tube(add(at, mul(way, 22)), way, r + 2.4, r - 1, 14, "steel"), p.cone(add(at, mul(way, 40)), way, [r, od * 0.54], 22, material, { inner: r - 2, inner2: od * 0.5 }), p.cyl(add(at, mul(way, 5)), way, r - 3, 8, "plastic"), p.array(way, 9, [p.cyl(add(add(at, mul(way, 8)), mul(across(way), (r - 3) * 0.6)), way, 0.9, 22, "copper")], "copper", { at })];
}
export function harness(pts, { od, every = 0, base = null, line = null, ends = [null, null], armour = false, tension = 0.5, fill = 0.42, clips = null } = {}) {
  const raw = line ?? routed(pts), smooth = raw.length > 2 ? soft(raw, tension) : raw, run = along(smooth), core = od * fill;
  const made = [p.wire(raw, core, "copper", { sheath: { r: od / 2, material: armour ? "steel" : "plastic", density: armour ? 0.3 : 0.5 }, density: 0.45, smooth: raw.length > 2, tension, limp: true, lean: true })];
  ends.forEach((kind, i) => { if (!kind) return; const { at, way } = run.spot(i ? run.whole : 0), into = mul(way, i ? -1 : 1); made.push(...plug(add(at, mul(into, 2 - od / 2)), into, od)); });
  made.push(...clipped(run, od, { every, base, clips, loose: true }));
  return made;
}
export function boss(x, deg, r, { R = 26, tall = 18, bolts = 4, material = "titanium", bore = 0 } = {}) {
  const n = out(deg), at = C(x, r + tall / 2, deg);
  return [p.tube(at, n, R, bore, tall, material), p.array(n, bolts, [p.cyl(add(at, add(mul(across(n), R * 0.74), mul(n, tall * 0.5))), n, Math.max(3, R * 0.13), 12, "steel")], "steel", { at })];
}
export function crate(at, deg, [along_, around, tall], { material = "aluminium", wall = 4, ribs = 0, lid = 0, feet = 0, foot = 30, inside = null } = {}) {
  const u = [1, 0, 0], v = round(deg), n = out(deg), made = [p.box(at, [along_, around, tall], material, { u, v, hollow: wall })];
  if (lid) { made.push(p.box(add(at, mul(n, tall / 2 + 3)), [along_ + 8, around + 8, 6], material, { u, v })); const nx = Math.max(2, Math.round(along_ / lid)), ny = Math.max(2, Math.round(around / lid)); for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) made.push(p.cyl(add(at, add(add(mul(u, (i / nx - 0.5) * (along_ - 6)), mul(v, s * (around / 2 - 3))), mul(n, tall / 2 + 6))), n, 3.4, 9, "steel")); for (let i = 1; i < ny; i++) for (const s of [-1, 1]) made.push(p.cyl(add(at, add(add(mul(u, s * (along_ / 2 - 3)), mul(v, (i / ny - 0.5) * (around - 6))), mul(n, tall / 2 + 6))), n, 3.4, 9, "steel")); }
  for (let i = 0; i < ribs; i++) made.push(p.box(add(at, add(mul(u, ((i + 0.5) / ribs - 0.5) * along_), mul(n, tall / 2 + 10))), [3, around * 0.96, 16], material, { u, v }));
  if (feet) for (const a of [-1, 1]) for (const b of [-1, 1]) { const c = add(at, add(add(mul(u, a * (along_ / 2 - 24)), mul(v, b * (around / 2 - 24))), mul(n, -tall / 2 - foot / 2))); made.push(p.cyl(c, n, feet, foot, "rubber"), p.cyl(c, n, feet * 0.36, foot + 14, "steel"), p.cyl(add(c, mul(n, -foot / 2 + 3)), n, feet * 1.5, 5, material)); }
  if (inside) made.push(...inside(at, u, v, n));
  return made;
}
