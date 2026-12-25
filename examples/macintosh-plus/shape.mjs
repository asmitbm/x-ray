import * as p from "../../kit/parts.mjs";
import { beamArcOf } from "../../kit/beam.mjs";

export const RAD = Math.PI / 180;
export const round = (v, k = 1000) => Math.round(v * k) / k;
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (t, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t));
export const plus = (a, b, s = 1) => a.map((c, i) => c + b[i] * s);
export const sub = (a, b) => a.map((c, i) => c - b[i]);
export const dot = (a, b) => a.reduce((t, c, i) => t + c * b[i], 0);
export const len = (v) => Math.hypot(...v);
export const unit = (v) => { const n = len(v) || 1; return v.map((c) => c / n); };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const LEAN = 5.7146 * RAD, FOOT = 6;
export const FACE = { x: 0, z: 71.06, top: 258.1, low: -1.6, half: 116.5 };
export const OUTWARD = [Math.cos(LEAN), 0, Math.sin(LEAN)], UPWARD = [-Math.sin(LEAN), 0, Math.cos(LEAN)], ACROSS = [0, 1, 0], INWARD = OUTWARD.map((c) => -c || 0);
export const onFace = (y, s, d = 0) => [FACE.x + s * UPWARD[0] + d * OUTWARD[0], y, FACE.z + s * UPWARD[2] + d * OUTWARD[2]];
export const offFace = ([x, y, z]) => { const v = [x - FACE.x, 0, z - FACE.z]; return [y, dot(v, UPWARD), dot(v, OUTWARD)]; };

export const TUBE = { s: 165.7, d: -8.1 };
export const tubeAt = (a, y = 0, h = 0) => onFace(y, TUBE.s + h, TUBE.d - a);
export const polarAt = (a, r, deg) => tubeAt(a, r * Math.cos(deg * RAD), r * Math.sin(deg * RAD));
export const outAt = (deg) => plus(ACROSS.map((c) => c * Math.cos(deg * RAD)), UPWARD, Math.sin(deg * RAD));
export const roundAt = (deg) => plus(ACROSS.map((c) => -c * Math.sin(deg * RAD)), UPWARD, Math.cos(deg * RAD));

export const ringOf = (cx, cy, r, n = 28, from = 0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(from + (2 * Math.PI * i) / n), cy + r * Math.sin(from + (2 * Math.PI * i) / n)]);
export const arcOf = (cx, cy, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n) * RAD; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
export const rectOf = (x0, y0, x1, y1, r = 0, n = 6) => (r > 0 ? [...arcOf(x1 - r, y1 - r, r, 0, 90, n), ...arcOf(x0 + r, y1 - r, r, 90, 180, n), ...arcOf(x0 + r, y0 + r, r, 180, 270, n), ...arcOf(x1 - r, y0 + r, r, 270, 360, n)] : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const many = (shape) => (Array.isArray(shape[0][0]) ? shape : [shape]);
const flip = (shape) => many(shape).map((loop) => loop.map(([u, v]) => [round(u), round(-v)]));
const keep = (shape) => many(shape).map((loop) => loop.map(([u, v]) => [round(u), round(v)]));

const clipped = (loop, box) => {
  let out = loop;
  for (const [k, at, sign] of [[0, box[0], 1], [0, box[1], -1], [1, box[2], 1], [1, box[3], -1]]) {
    const from = out, inside = (q) => (q[k] - at) * sign >= -1e-9; out = [];
    from.forEach((q, i) => { const p0 = from[(i + from.length - 1) % from.length], a = inside(p0), b = inside(q), cut = () => { const t = (at - p0[k]) / (q[k] - p0[k]); return p0.map((c, j) => (j === k ? at : c + (q[j] - c) * t)); }; if (a !== b) out.push(cut()); if (b) out.push(q); });
    if (out.length < 3) return [];
  }
  return out.filter((q, i) => { const n = out[(i + 1) % out.length]; return Math.hypot(q[0] - n[0], q[1] - n[1]) > 1e-4; });
};
export const hull = ({ side, front, top }, material, extra = {}) => {
  const AX = { side: [0, 2, 1], front: [1, 2, 0], top: [0, 1, 2] }, given = Object.entries({ side, front, top }).filter(([, v]) => v).map(([name, [shape, lo, hi]]) => ({ name, loops: many(shape), lo, hi, ax: AX[name] }));
  let box = [[-1e6, 1e6], [-1e6, 1e6], [-1e6, 1e6]];
  for (let turn = 0; turn < 4; turn++) {
    const next = [[-1e6, 1e6], [-1e6, 1e6], [-1e6, 1e6]], narrow = (k, lo, hi) => { next[k] = [Math.max(next[k][0], lo), Math.min(next[k][1], hi)]; };
    for (const f of given) { const [u, v, w] = f.ax, us = f.loops[0].map((q) => q[0]), vs = f.loops[0].map((q) => q[1]); narrow(u, Math.min(...us), Math.max(...us)); narrow(v, Math.min(...vs), Math.max(...vs)); narrow(w, f.lo, f.hi); }
    for (const f of given) { const [u, v, w] = f.ax, [solid, ...holes] = f.loops, main = clipped(solid, [...next[u], ...next[v]]), wide = [next[u][0] - 1, next[u][1] + 1, next[v][0] - 1, next[v][1] + 1]; if (!main.length) throw new Error("a hull with nothing inside"); f.loops = [main, ...holes.map((h) => clipped(h, wide)).filter((h) => h.length)]; [f.lo, f.hi] = next[w]; }
    if (JSON.stringify(next) === JSON.stringify(box)) break; box = next;
  }
  const faces = {};
  for (const f of given) faces[f.name] = { outline: (f.name === "top" ? keep : flip)(f.loops.length > 1 ? f.loops : f.loops[0]), depth: round(f.hi - f.lo), from: round(f.lo), smooth: false, fillet: 0 };
  return p.shell(faces, 0, material, extra);
};
export const plateY = (shape, y0, y1, material, extra = {}) => p.outline(flip(shape), round(Math.abs(y1 - y0)), material, { view: "side", z: round((y0 + y1) / 2), smooth: false, ...extra });
export const plateX = (shape, x0, x1, material, extra = {}) => p.outline(flip(shape), round(Math.abs(x1 - x0)), material, { view: "front", z: round((x0 + x1) / 2), smooth: false, ...extra });
export const plateZ = (shape, z0, z1, material, extra = {}) => p.outline(keep(shape), round(Math.abs(z1 - z0)), material, { view: "top", z: round((z0 + z1) / 2), smooth: false, ...extra });
export const block = (x0, x1, y0, y1, z0, z1, material, extra = {}) => p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2].map((v) => round(v)), [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)].map((v) => round(v)), material, extra);
export const bar = (at, size, u, v, material, extra = {}) => p.box(at.map((c) => round(c)), size.map((c) => round(c)), material, { u: u.map((c) => round(c, 1e5)), v: v.map((c) => round(c, 1e5)), ...extra });
export const leanBar = (y0, y1, s0, s1, d0, d1, material, extra = {}) => bar(onFace((y0 + y1) / 2, (s0 + s1) / 2, (d0 + d1) / 2), [Math.abs(y1 - y0), Math.abs(s1 - s0), Math.abs(d1 - d0)], ACROSS, UPWARD, material, extra);
export const leanPlate = (loops, d0, d1, material, { ends = 3, ...extra } = {}) => {
  const dm = (d0 + d1) / 2, all = many(loops).flat(), ss = all.map((q) => q[1]), ys = all.map((q) => q[0]), s0 = Math.min(...ss) - ends, s1 = Math.max(...ss) + ends, xs = [onFace(0, s0, d0)[0], onFace(0, s1, d0)[0], onFace(0, s0, d1)[0], onFace(0, s1, d1)[0]];
  return hull({ side: [profile([[s0, d0], [s1, d0], [s1, d1], [s0, d1]]), Math.min(...ys) - 1, Math.max(...ys) + 1], front: [many(loops).map((loop) => loop.map(([y, s]) => [y, onFace(0, s, dm)[2]])), Math.min(...xs) - 1, Math.max(...xs) + 1] }, material, extra);
};
export const profile = (list) => list.map(([s, d]) => { const [x, , z] = onFace(0, s, d); return [x, z]; });
export const band = (list, t) => {
  const n = list.length, way = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const off = list.map((q, i) => { const a = i ? way(list[i - 1], q) : way(q, list[1]), b = i < n - 1 ? way(q, list[i + 1]) : a, k = t / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]); return [q[0] + (a[0] + b[0]) * k, q[1] + (a[1] + b[1]) * k]; });
  return [...list, ...off.reverse()];
};
export const arcTube = (a, b, r, wall, from, to, material, extra = {}) => {
  const axis = unit(sub(b, a)), u = unit(from), v = unit(to), mid = unit(plus(u, v)), half = Math.acos(clamp(dot(u, v), -1, 1)) / 2 / RAD, m = beamArcOf(axis, mid) / RAD;
  return p.cone(a.map((c, i) => round((c + b[i]) / 2)), axis.map((c) => round(c, 1e6)), [r, r], round(len(sub(b, a))), material, { inner: r - wall, inner2: r - wall, arc: [round(m - half), round(m + half)], ...extra });
};
export const skin = (centre, inside, faces, wall, material, { n = 96, far = 400, step = 1.5, hollow, ...extra } = {}) => {
  const reachOf = (inside) => (d) => { let lo = 0, hi = step; while (hi < far && inside(centre.map((c, i) => c + d[i] * hi))) { lo = hi; hi += step; } if (hi >= far) return far; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (inside(centre.map((c, k) => c + d[k] * m))) lo = m; else hi = m; } return round(lo, 1000); };
  const cut = {};
  for (const [name, [shape, lo, hi]] of Object.entries(faces)) cut[name] = { outline: name === "top" ? keep(shape) : flip(shape), depth: round(hi - lo), from: round(lo), smooth: false, trim: true, fillet: 0 };
  return p.shell({ radial: { ...p.radial(centre, reachOf(inside), n), fillet: 0 }, ...(hollow ? { hollow: p.radial(centre, reachOf(hollow), n) } : {}), ...cut }, wall, material, extra);
};
export const spline = (xs, ys) => {
  const n = xs.length, h = xs.slice(1).map((x, i) => x - xs[i]), s = h.map((w, i) => (ys[i + 1] - ys[i]) / w), m = ys.map((_, i) => { if (i === 0) return s[0]; if (i === n - 1) return s[n - 2]; if (s[i - 1] * s[i] <= 0) return 0; const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; return (a + b) / (a / s[i - 1] + b / s[i]); });
  return (x) => { if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; let i = 0; while (xs[i + 1] < x) i++; const t = (x - xs[i]) / h[i], u = 1 - t; return ys[i] * (1 + 2 * t) * u * u + m[i] * h[i] * t * u * u + ys[i + 1] * t * t * (3 - 2 * t) + m[i + 1] * h[i] * t * t * (t - 1); };
};
export function screw(tip, way, { head = 4.2, tall = 2.6, washer = 0, thick = 1, shank = 2.1, length = 13, pitch = 1.41, drive = "torx", material = "steel" } = {}) {
  const w = unit(way), out = [], at = (t) => plus(tip, w, t), put = (q) => out.push(q);
  let base = 0;
  if (washer) { put(p.cyl(at(-thick / 2), w, washer, thick, material)); base = -thick; }
  put(p.cyl(at(base - tall / 2), w, head, tall, material));
  const deep = Math.min(1.8, tall * 0.7);
  if (drive === "torx") put(p.cyl(at(base - tall + deep / 2), w, head * 0.34, deep, material, { density: -1 }));
  else { const a = unit(cross(w, Math.abs(w[1]) < 0.9 ? ACROSS : [1, 0, 0])), b = cross(w, a); for (const [u, v] of [[a, b], [b, a]]) put(p.box(at(base - tall + deep / 2), [head * 1.1, head * 0.26, deep], material, { u, v, density: -0.5 })); }
  put(p.cyl(at(length / 2), w, shank * 0.8, length, material));
  const n = Math.max(2, Math.floor((length - 1.5) / pitch));
  put(p.lineup(n, w.map((c) => c * pitch), [p.tube(at(1.2), w, shank, shank * 0.78, pitch * 0.42, material)], material));
  return out;
}
