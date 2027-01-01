import * as p from "../../kit/parts.mjs";
import { beamArcOf } from "../../kit/beam.mjs";
import { axisVector } from "../../kit/xray-kit.mjs";

const nested = (points) => (Array.isArray(points[0][0]) ? points : [points]);
const flipped = (points) => nested(points).map((loop) => loop.map(([a, z]) => [a, -z]));

export const plateY = (points, y0, y1, material, extra = {}) => p.outline(flipped(points), Math.abs(y1 - y0), material, { view: "side", z: (y0 + y1) / 2, smooth: false, ...extra });
export const plateX = (points, x0, x1, material, extra = {}) => p.outline(flipped(points), Math.abs(x1 - x0), material, { view: "front", z: (x0 + x1) / 2, smooth: false, ...extra });
export const plateZ = (points, z0, z1, material, extra = {}) => p.outline(nested(points), Math.abs(z1 - z0), material, { view: "top", z: (z0 + z1) / 2, smooth: false, ...extra });

export const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const rounded = (x0, z0, x1, z1, r, n = 4) => p.roundPolygon(rect(x0, z0, x1, z1), r, n);
export const disc = (x, z, r, n = 28) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), z + r * Math.sin((i / n) * 2 * Math.PI)]);
export const slot = (x0, z0, x1, z1) => { const w = Math.min(Math.abs(x1 - x0), Math.abs(z1 - z0)); return rounded(Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1), w / 2 - 0.01, 6); };
export const span = (a, b) => [(a + b) / 2, Math.abs(b - a)];
export const block = (x0, x1, y0, y1, z0, z1, material, extra = {}) => p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], material, { snug: true, ...extra });
export const rodY = (x, z, r, y0, y1, material, extra = {}) => p.cyl([x, (y0 + y1) / 2, z], "y", r, Math.abs(y1 - y0), material, extra);
export const ringY = (x, z, r, inner, y0, y1, material, extra = {}) => p.tube([x, (y0 + y1) / 2, z], "y", r, inner, Math.abs(y1 - y0), material, extra);
export const rodX = (y, z, r, x0, x1, material, extra = {}) => p.cyl([(x0 + x1) / 2, y, z], "x", r, Math.abs(x1 - x0), material, extra);
export const rodZ = (x, y, r, z0, z1, material, extra = {}) => p.cyl([x, y, (z0 + z1) / 2], "z", r, Math.abs(z1 - z0), material, extra);

export function arcOf(axis, from, to) {
  const a = axisVector(axis), A = (beamArcOf(a, from) * 180) / Math.PI;
  let d = (beamArcOf(a, to) * 180) / Math.PI - A;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d < 0 ? [A + d, A] : [A, A + d];
}
export const bend = (axis, at, R, wall, length, from, to, material, extra = {}) => p.cone(at, axis, [R, R], length, material, { inner: Math.max(0, R - wall), arc: arcOf(axis, from, to), ...extra });
export function knuckle(at, R, r, wall, up, from, to, material, extra = {}) {
  const loop = [], n = 5, c = R - r;
  for (let i = 0; i <= n; i++) { const t = (i / n) * (Math.PI / 2); loop.push([up * r * Math.sin(t), c + r * Math.cos(t)]); }
  for (let i = n; i >= 0; i--) { const t = (i / n) * (Math.PI / 2); loop.push([up * (r - wall) * Math.sin(t), c + (r - wall) * Math.cos(t)]); }
  return p.turned("z", loop, material, { at, arc: arcOf("z", from, to), ...extra });
}
export const gearLoop = (x, z, r, teeth, depth = 0.65, phase = 0) => {
  const out = [], step = (2 * Math.PI) / teeth, root = r - depth;
  for (let i = 0; i < teeth; i++) for (const [t, q] of [[-0.3, root], [-0.12, r], [0.12, r], [0.3, root]]) { const a = phase + (i + t) * step; out.push([x + q * Math.cos(a), z + q * Math.sin(a)]); }
  return out;
};
export function toothed(x, z, r, teeth, y0, y1, material, { depth = 0.65, bore = 0, phase = 0, density = 1 } = {}) {
  const root = r - depth, w = ((2 * Math.PI * root) / teeth) * 0.5;
  return [
    ringY(x, z, root, bore, y0, y1, material, { density }),
    p.array("y", teeth, [p.box([x + root + depth / 2 - 0.02, (y0 + y1) / 2, z], [depth + 0.04, Math.abs(y1 - y0), w], material, { density })], material, { at: [x, 0, z], phase }),
  ];
}
export function clip(x, z, r, inner, y0, y1, open = 0, material = "steel") {
  const loop = [], n = 22, gap = 0.55;
  for (let i = 0; i <= n; i++) { const a = open + gap + (i / n) * (2 * Math.PI - 2 * gap); loop.push([x + r * Math.cos(a), z + r * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) { const a = open + gap + (i / n) * (2 * Math.PI - 2 * gap); loop.push([x + inner * Math.cos(a), z + inner * Math.sin(a)]); }
  return plateY(loop, y0, y1, material);
}
export function pan(at, axis, { d = 1.4, length = 2.5, headR = d * 0.95, headH = d * 0.42, flat = false } = {}) {
  const a = axisVector(axis), out = [], r = d / 2, up = (s) => at.map((c, i) => c + a[i] * s);
  if (flat) out.push(p.cone(up(headH / 2), axis, [headR, r], headH, "steel"));
  else out.push(p.cyl(up(-headH / 2), axis, headR, headH, "steel"));
  const from = flat ? headH : 0;
  out.push(p.cyl(up((from + length) / 2), axis, r * 0.86, length - from, "steel"));
  const turns = Math.floor((length - from - 0.3) / 0.3);
  for (let i = 0; i < turns; i++) out.push(p.cyl(up(from + 0.3 + i * 0.3), axis, r, 0.12, "steel", { density: 0.7 }));
  const w = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], v = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
  for (const dir of [w, v]) { const c = up(flat ? headH * 0.45 : -headH * 0.55); out.push(p.box(c, [headR * 1.15, headR * 0.26, headH * 0.72], "steel", { u: dir, v: a.map((_, i) => a[(i + 1) % 3] * dir[(i + 2) % 3] - a[(i + 2) % 3] * dir[(i + 1) % 3]), density: -0.85 })); }
  return out;
}
export const lead = (points, extra = {}) => p.wire(points, 0.24, "copper", { smooth: true, tension: 0.6, sheath: { r: 0.52, material: "pvc" }, limp: true, ...extra });
export const screened = (points) => [p.wire(points, 0.18, "copper", { smooth: true, tension: 0.6, sheath: { r: 1.12, material: "pvc" }, limp: true }), p.wire(points, 0.78, "copper", { bore: 0.68, smooth: true, tension: 0.6, density: 0.5, inside: true, limp: true })];
export const helix = (from, to, r, turns, wireR, extra = {}) => { const d = to.map((c, i) => c - from[i]), L = Math.hypot(...d); return p.coil(from.map((c, i) => (c + to[i]) / 2), d.map((c) => c / L), r, L, turns, wireR, "steel", extra); };
