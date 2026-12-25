import * as p from "../../kit/parts.mjs";
import { beamArcOf } from "../../kit/beam.mjs";
import { axisVector } from "../../kit/xray-kit.mjs";

export const nested = (points) => (Array.isArray(points[0][0]) ? points : [points]);
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const rounded = (x0, y0, x1, y1, r, n = 4) => p.roundPolygon(rect(x0, y0, x1, y1), r, n);
export const disc = (x, y, r, n = 26) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);
export const arc = (x, y, r, from, to, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
export const mirrored = (half) => [...half, ...half.slice().reverse().map(([x, y]) => [x, -y])];
export const turn = (points, deg, [cx, cy] = [0, 0]) => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180); return points.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]); };

export function hullOf(circles, n = 40) {
  const pts = circles.flatMap(([x, y, r]) => disc(x, y, r, n)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => { const out = []; for (const q of list) { while (out.length > 1) { const [a, b] = out.slice(-2); if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) <= 1e-9) out.pop(); else break; } out.push(q); } return out.slice(0, -1); };
  return [...half(pts), ...half(pts.slice().reverse())];
}

export function arcOf(axis, from, to) {
  const a = axisVector(axis), A = (beamArcOf(a, from) * 180) / Math.PI;
  let d = (beamArcOf(a, to) * 180) / Math.PI - A;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d < 0 ? [A + d, A] : [A, A + d];
}

export function frame(dx = 0, dz = 0) {
  const at = ([x, y, z]) => [x + dx, y, z + dz];
  const span = (a, b) => [(a + b) / 2, Math.abs(b - a)];
  const F = {
    at,
    plateZ: (points, z0, z1, material, extra = {}) => p.outline(nested(points).map((l) => l.map(([x, y]) => [x + dx, y])), Math.abs(z1 - z0), material, { view: "top", z: (z0 + z1) / 2 + dz, smooth: false, ...extra }),
    plateY: (points, y0, y1, material, extra = {}) => p.outline(nested(points).map((l) => l.map(([x, z]) => [x + dx, -(z + dz)])), Math.abs(y1 - y0), material, { view: "side", z: (y0 + y1) / 2, smooth: false, ...extra }),
    plateX: (points, x0, x1, material, extra = {}) => p.outline(nested(points).map((l) => l.map(([y, z]) => [y, -(z + dz)])), Math.abs(x1 - x0), material, { view: "front", z: (x0 + x1) / 2 + dx, smooth: false, ...extra }),
    block: (x0, x1, y0, y1, z0, z1, material, extra = {}) => p.box(at([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]), [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], material, { snug: true, ...extra }),
    box: (c, size, material, extra = {}) => p.box(at(c), size, material, extra),
    rodX: (y, z, r, x0, x1, material, extra = {}) => { const [c, l] = span(x0, x1); return p.cyl(at([c, y, z]), "x", r, l, material, extra); },
    rodY: (x, z, r, y0, y1, material, extra = {}) => { const [c, l] = span(y0, y1); return p.cyl(at([x, c, z]), "y", r, l, material, extra); },
    rodZ: (x, y, r, z0, z1, material, extra = {}) => { const [c, l] = span(z0, z1); return p.cyl(at([x, y, c]), "z", r, l, material, extra); },
    ringX: (y, z, r, inner, x0, x1, material, extra = {}) => { const [c, l] = span(x0, x1); return p.tube(at([c, y, z]), "x", r, inner, l, material, extra); },
    ringY: (x, z, r, inner, y0, y1, material, extra = {}) => { const [c, l] = span(y0, y1); return p.tube(at([x, c, z]), "y", r, inner, l, material, extra); },
    ringZ: (x, y, r, inner, z0, z1, material, extra = {}) => { const [c, l] = span(z0, z1); return p.tube(at([x, y, c]), "z", r, inner, l, material, extra); },
    wire: (points, r, material, extra = {}) => p.wire(points.map(at), r, material, extra),
    strip: (points, axis, width, thick, material, extra = {}) => p.strip(points.map(at), axis, width, thick, material, extra),
    ball: (c, r, material, extra = {}) => p.sphere(at(c), r, material, extra),
    turned: (axis, loop, material, { at: c = [0, 0, 0], ...extra } = {}) => p.turned(axis, loop, material, { at: at(c), ...extra }),
    coil: (from, to, r, turns, wireR, material = "steel", extra = {}) => { const d = to.map((c, i) => c - from[i]), l = Math.hypot(...d); return p.coil(at(from.map((c, i) => (c + to[i]) / 2)), d.map((c) => c / l), r, l, turns, wireR, material, extra); },
    bend: (axis, c, r, wall, length, from, to, material, extra = {}) => p.cone(at(c), axis, [r, r], length, material, { inner: Math.max(0, r - wall), arc: arcOf(axis, from, to), ...extra }),
    screw: (c, dir, { headR = 1.9, headH = 1.1, r = 1.0, length = 7, pitch = 0.75 } = {}) => p.screw(at(c), dir, { headR, headH, shankR: r, length, pitch, drive: "phillips" }),
    lead: (points, { r = 0.24, sheath = 0.55, tension = 0.5 } = {}) => p.hookup(points.map(at), { r, sheath, insulation: "pvc", tension }),
    gear(axis, c, teeth, module, width, { bore = 0, material = "nylon", phase = 0, density = 1, web = 0 } = {}) {
      const tip = (module * (teeth + 2)) / 2, root = tip - 2.15 * module, w = module * 1.5, i = "xyz".indexOf(axis), [x, y, z] = at(c), size = [0, 0, 0], off = i === 0 ? [0, 0, 1] : i === 1 ? [0, 0, 1] : [1, 0, 0];
      const depth = tip - root + 0.05, mid = root + (tip - root) / 2 - 0.02;
      size[i] = width; for (const k of [0, 1, 2]) if (k !== i) size[k] = off[k] ? depth : w;
      const body = web ? [p.tube([x, y, z], axis, root, root - web, width, material, { density }), p.tube([x, y, z], axis, root - web + 0.02, bore, width * 0.45, material, { density })] : [p.tube([x, y, z], axis, root, bore, width, material, { density })];
      return [...body, p.array(axis, teeth, [p.box([x + off[0] * mid, y + off[1] * mid, z + off[2] * mid], size, material, { density })], material, { at: [x, y, z], phase })];
    },
  };
  return F;
}

export const DX = 10.9, DZ = 5.4;
export const C = frame(DX, DZ);
export const G = frame(0, 0);
