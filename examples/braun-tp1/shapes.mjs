import * as p from "../../kit/parts.mjs";
import { beamArcOf } from "../../kit/beam.mjs";
import { axisVector } from "../../kit/xray-kit.mjs";

const nested = (points) => (Array.isArray(points[0][0]) ? points : [points]);
const flipped = (points) => nested(points).map((loop) => loop.map(([a, z]) => [a, -z]));

export const LEFT = [-1, 0, 0], RIGHT = [1, 0, 0], FRONT = [0, -1, 0], BACK = [0, 1, 0], UP = [0, 0, 1], DOWN = [0, 0, -1];

export const plateY = (points, y0, y1, material, extra = {}) => p.outline(flipped(points), Math.abs(y1 - y0), material, { view: "side", z: (y0 + y1) / 2, smooth: false, ...extra });
export const plateX = (points, x0, x1, material, extra = {}) => p.outline(flipped(points), Math.abs(x1 - x0), material, { view: "front", z: (x0 + x1) / 2, smooth: false, ...extra });
export const plateZ = (points, z0, z1, material, extra = {}) => p.outline(nested(points), Math.abs(z1 - z0), material, { view: "top", z: (z0 + z1) / 2, smooth: false, ...extra });

export const rect = (a0, b0, a1, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const rounded = (a0, b0, a1, b1, r, n = 4) => p.roundPolygon(rect(Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)), r, n);
export const disc = (a, b, r, n = 28, turn = 0) => Array.from({ length: n }, (_, i) => [a + r * Math.cos(turn + (i / n) * 2 * Math.PI), b + r * Math.sin(turn + (i / n) * 2 * Math.PI)]);
export const slot = (a0, b0, a1, b1) => { const w = Math.min(Math.abs(a1 - a0), Math.abs(b1 - b0)); return rounded(a0, b0, a1, b1, w / 2 - 0.01, 6); };
export const arcLoop = (a, b, r1, r0, from, to, n = 24) => [...Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n; return [a + r1 * Math.cos(t), b + r1 * Math.sin(t)]; }), ...Array.from({ length: n + 1 }, (_, i) => { const t = to + ((from - to) * i) / n; return [a + r0 * Math.cos(t), b + r0 * Math.sin(t)]; })];
export const moved = (loop, da, db) => loop.map(([a, b]) => [a + da, b + db]);
export const turnedBy = (loop, angle, a0 = 0, b0 = 0) => { const c = Math.cos(angle), s = Math.sin(angle); return loop.map(([a, b]) => [a0 + (a - a0) * c - (b - b0) * s, b0 + (a - a0) * s + (b - b0) * c]); };

export const block = (x0, x1, y0, y1, z0, z1, material, extra = {}) => p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], material, { snug: true, ...extra });
export const rodX = (y, z, r, x0, x1, material, extra = {}) => p.cyl([(x0 + x1) / 2, y, z], "x", r, Math.abs(x1 - x0), material, extra);
export const rodY = (x, z, r, y0, y1, material, extra = {}) => p.cyl([x, (y0 + y1) / 2, z], "y", r, Math.abs(y1 - y0), material, extra);
export const rodZ = (x, y, r, z0, z1, material, extra = {}) => p.cyl([x, y, (z0 + z1) / 2], "z", r, Math.abs(z1 - z0), material, extra);
export const ringX = (y, z, r, inner, x0, x1, material, extra = {}) => p.tube([(x0 + x1) / 2, y, z], "x", r, inner, Math.abs(x1 - x0), material, extra);
export const ringY = (x, z, r, inner, y0, y1, material, extra = {}) => p.tube([x, (y0 + y1) / 2, z], "y", r, inner, Math.abs(y1 - y0), material, extra);
export const ringZ = (x, y, r, inner, z0, z1, material, extra = {}) => p.tube([x, y, (z0 + z1) / 2], "z", r, inner, Math.abs(z1 - z0), material, extra);
export const coneY = (x, z, [r0, r1], y0, y1, material, extra = {}) => p.cone([x, (y0 + y1) / 2, z], "y", y1 > y0 ? [r0, r1] : [r1, r0], Math.abs(y1 - y0), material, extra);

export function arcOf(axis, from, to) {
  const a = axisVector(axis), A = (beamArcOf(a, from) * 180) / Math.PI;
  let d = (beamArcOf(a, to) * 180) / Math.PI - A;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d < 0 ? [A + d, A] : [A, A + d];
}
export function arcThrough(axis, from, via, to) {
  const a = axisVector(axis), deg = (v) => (beamArcOf(a, v) * 180) / Math.PI, wrap = (v, base) => base + ((((v - base) % 360) + 360) % 360);
  const A = deg(from), B = wrap(deg(to), A), V = wrap(deg(via), A), out = V <= B ? [A, B] : [B, A + 360];
  return out[1] > 360 ? [out[0] - 360, out[1] - 360] : out;
}
export const bend = (axis, at, R, wall, length, from, to, material, extra = {}) => p.cone(at, axis, [R, R], length, material, { inner: Math.max(0, R - wall), arc: arcOf(axis, from, to), ...extra });
export function knuckle(at, R, r, wall, up, from, to, material, extra = {}) {
  const loop = [], n = 5, c = R - r;
  for (let i = 0; i <= n; i++) { const t = (i / n) * (Math.PI / 2); loop.push([up * r * Math.sin(t), c + r * Math.cos(t)]); }
  for (let i = n; i >= 0; i--) { const t = (i / n) * (Math.PI / 2); loop.push([up * (r - wall) * Math.sin(t), c + (r - wall) * Math.cos(t)]); }
  return p.turned("z", loop, material, { at, arc: arcOf("z", from, to), ...extra });
}

export function tray({ x0, x1, y0, y1, z0, z1, wall, r, material, open = "front", floor = wall, holes = [], extra = {} }) {
  const out = [], inner = Math.max(0.05, r - wall), deep = open === "front" ? [y0, y1 - floor] : [y0 + floor, y1], yf = open === "front" ? [y1 - floor, y1] : [y0, y0 + floor];
  out.push(plateY([rounded(x0, z0, x1, z1, r, 6), ...holes], yf[0], yf[1], material, extra));
  out.push(plateY([rounded(x0, z0, x1, z1, r, 6), rounded(x0 + wall, z0 + wall, x1 - wall, z1 - wall, inner, 6)], deep[0], deep[1], material, extra));
  return out;
}

export function pan(at, axis, { d = 2, length = 5, headR = d * 0.95, headH = d * 0.42, flat = false, drive = "slot", pitch = 0.4, material = "steel" } = {}) {
  const a = axisVector(axis), out = [], r = d / 2, up = (s) => at.map((c, i) => c + a[i] * s);
  if (flat) out.push(p.cone(up(headH / 2), axis, [headR, r], headH, material));
  else out.push(p.cyl(up(-headH / 2), axis, headR, headH, material));
  const from = flat ? headH : 0;
  out.push(p.cyl(up((from + length) / 2), axis, r * 0.86, length - from, material));
  const turns = Math.floor((length - from - pitch) / pitch);
  for (let i = 0; i < turns; i++) out.push(p.cyl(up(from + pitch + i * pitch), axis, r, pitch * 0.4, material, { density: 0.7 }));
  const w = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], v = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]], cross = (dir) => a.map((_, i) => a[(i + 1) % 3] * dir[(i + 2) % 3] - a[(i + 2) % 3] * dir[(i + 1) % 3]);
  for (const dir of drive === "slot" ? [v] : [w, v]) { const c = up(flat ? headH * 0.45 : -headH * 0.55); out.push(p.box(c, [headR * (drive === "slot" ? 2.02 : 1.15), headR * 0.26, headH * 0.72], material, { u: dir, v: cross(dir), density: -0.85 })); }
  return out;
}

export const helix = (from, to, r, turns, wireR, material = "steel", extra = {}) => { const d = to.map((c, i) => c - from[i]), L = Math.hypot(...d); return p.coil(from.map((c, i) => (c + to[i]) / 2), d.map((c) => c / L), r, L, turns, wireR, material, extra); };
export const lead = (points, extra = {}) => p.wire(points, 0.2, "copper", { smooth: true, tension: 0.6, sheath: { r: 0.5, material: "pvc" }, limp: true, ...extra });
export const bare = (points, r = 0.25, material = "copper", extra = {}) => p.wire(points, r, material, { smooth: false, ...extra });
export const blob = (at, r = 0.9, squash = 0.6) => p.lens(at, "y", r, r * squash * 2, r * 0.3, "solder");
export const along = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
