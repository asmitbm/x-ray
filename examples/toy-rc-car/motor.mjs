import * as p from "../../kit/parts.mjs";
import { arcOf } from "./shapes.mjs";

export const CAN = [15.1, 20.1];

export function slab(r, h, n = 10) {
  const a0 = Math.asin(Math.min(1, h / r)), side = (mid) => Array.from({ length: n + 1 }, (_, i) => { const a = mid - a0 + (2 * a0 * i) / n; return [r * Math.cos(a), r * Math.sin(a)]; });
  return [...side(0), ...side(Math.PI)];
}

export function motor130(F, { axis, at: [ca, cb], tilt = 0, face, dir, shaft: [s0, s1], term = 6.9 }, add, many, part) {
  const c = Math.cos((tilt * Math.PI) / 180), s = Math.sin((tilt * Math.PI) / 180), on = ([u, v]) => [ca + u * c - v * s, cb + u * s + v * c], st = (q) => face + dir * q;
  const flat = (loops, a, b, m, to, extra) => add((axis === "y" ? F.plateY : F.plateX)((Array.isArray(loops[0][0]) ? loops : [loops]).map((l) => l.map(on)), Math.min(st(a), st(b)), Math.max(st(a), st(b)), m, extra), to);
  const ring = (r1, r0, a, b, m, to, extra) => add((axis === "y" ? F.ringY : F.ringX)(ca, cb, r1, r0, st(a), st(b), m, extra), to), rod = (r, a, b, m, to, extra) => add((axis === "y" ? F.rodY : F.rodX)(ca, cb, r, st(a), st(b), m, extra), to);
  const vec = (deg) => { const [a, b] = [Math.cos(((deg + tilt) * Math.PI) / 180), Math.sin(((deg + tilt) * Math.PI) / 180)]; return axis === "y" ? [a, 0, b] : [0, a, b]; };
  const spot = (u, v, q) => { const [a, b] = on([u, v]); return axis === "y" ? [a, st(q), b] : [st(q), a, b]; };
  const { can, magnets, rotor, ends } = part;
  const round = (r, n = 26) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * 2 * Math.PI), r * Math.sin((i / n) * 2 * Math.PI)]);
  flat([slab(CAN[1] / 2, CAN[0] / 2), slab(9.5, 7.0)], 0.55, 20.3, "steel", can);
  flat([slab(9.95, 7.45), round(2.95)], 0, 0.56, "steel", can);
  ring(3.05, 2.45, -1.7, 0.56, "steel", can);
  ring(3.05, 1.35, -1.72, -1.5, "steel", can);
  ring(2.44, 1.03, -1.45, 1.1, "brass", ends);
  for (const mid of [0, 180]) add(p.cone(F.at(axis === "y" ? [ca, st(9.8), cb] : [st(9.8), ca, cb]), axis, [9.46, 9.46], 13.4, "ferrite", { inner: 6.85, arc: arcOf(axis, vec(mid - 45), vec(mid + 45)) }), magnets);
  rod(1.0, s0, s1, "steel", rotor);
  const A0 = 4.9, A1 = 13.9, dirn = (deg, r, w = 0) => { const a = (deg * Math.PI) / 180; return [r * Math.cos(a) - w * Math.sin(a), r * Math.sin(a) + w * Math.cos(a)]; };
  ring(2.4, 1.02, A0, A1, "steel", rotor);
  for (const k of [90, 210, 330]) {
    const shoe = (r, a, b, n = 7) => Array.from({ length: n + 1 }, (_, i) => dirn(k + a + ((b - a) * i) / n, r));
    flat([dirn(k, 2.2, -1.15), dirn(k, 4.75, -1.15), ...shoe(5.2, -44, -14, 3), ...shoe(5.2, 14, 44, 3).slice(0, 0), ...shoe(6.4, -50, 50), ...shoe(5.2, 44, 14, 3), dirn(k, 4.75, 1.15), dirn(k, 2.2, 1.15)].reduce((l, q) => (l.push(q), l), []), A0, A1, "steel", rotor);
    for (const w of [-1, 1]) flat([dirn(k, 2.55, w * 1.2), dirn(k, 4.7, w * 1.2), dirn(k, 4.95, w * 2.7), dirn(k, 3.6, w * 2.75), dirn(k, 2.75, w * 1.9)], A0 - 0.6, A1 + 0.6, "copper", rotor, { density: 0.6 });
    for (const [a, b] of [[A0 - 1.9, A0 - 0.6], [A1 + 0.6, A1 + 1.9]]) flat([dirn(k, 2.45, -1.6), dirn(k, 4.6, -2.3), dirn(k, 4.9, 0), dirn(k, 4.6, 2.3), dirn(k, 2.45, 1.6)], a, b, "copper", rotor, { density: 0.6 });
  }
  ring(2.7, 1.02, 15.9, 16.7, "nylon", rotor);
  for (const k of [30, 150, 270]) add(p.cone(F.at(axis === "y" ? [ca, st(18.6), cb] : [st(18.6), ca, cb]), axis, [2.1, 2.1], 3.6, "copper", { inner: 1.55, arc: arcOf(axis, vec(k - 55), vec(k + 55)) }), rotor);
  ring(1.54, 1.02, 16.7, 20.4, "nylon", rotor);

  flat([slab(9.4, 6.95), slab(8.3, 5.9)], 18.9, 20.3, "nylon", ends);
  flat([slab(10.0, 7.5), slab(8.6, 6.1)], 20.3, 23.4, "nylon", ends);
  flat([slab(9.3, 7.2), round(4.9)], 23.4, 25.0, "nylon", ends);
  ring(4.95, 2.5, 24.2, 26.9, "nylon", ends);
  ring(2.48, 1.03, 24.3, 26.6, "brass", ends);
  for (const w of [-1, 1]) {
    add(p.strip([spot(w * 5.4, 6.3, 21.6), spot(w * 5.4, 1.5, 21.4), spot(w * 4.6, -0.5, 20.4), spot(w * 2.3, -0.4, 18.5), spot(w * 2.35, -0.2, 17.2)].map(F.at), vec(90), 1.6, 0.22, "copper", { smooth: false }), ends);
    add(p.box(F.at(spot(w * 5.4, term, 22.2)), [2.6, 0.4, 3.0], "brass", { u: axis === "y" ? [0, 1, 0] : [1, 0, 0], v: vec(0) }), ends);
  }
  return { on, st, spot, vec };
}
