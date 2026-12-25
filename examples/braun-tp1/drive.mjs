import * as p from "../../kit/parts.mjs";
import { X, Y, Z, plan } from "./place.mjs";
import { AXIS, MOTOR_BEARING, LINING } from "./turntable.mjs";
import { plateY, rodY, ringY, disc, pan, helix, FRONT, BACK } from "./shapes.mjs";

const A = (MOTOR_BEARING * Math.PI) / 180;
export const ER = [Math.cos(A), Math.sin(A)], ET = [Math.sin(A), -Math.cos(A)];
export const out = [ER[0], 0, ER[1]], across = [ET[0], 0, ET[1]];
export const spot = (t, r) => [AXIS.u + r * ER[0] + t * ET[0], AXIS.w + r * ER[1] + t * ET[1]];
export const place = (t, r, d) => { const [u, w] = spot(t, r); return [X(u), Y(d), Z(w)]; };

export const MOTOR = { t: 39.0, r0: 44.5, r1: 75.1, d0: 4.8, d1: 33.5, wall: 0.5, shaft: 1.0, tip: 33.0, lift: 0.4, boss: [40.5], cap: [83.6] };
export const SHAFT_D = LINING.d1 + MOTOR.shaft + MOTOR.lift;
export const PIVOT = { r: 46.6, t: 22.6, d: 24.5 };
export const PLATE = { d0: 8.0, d1: 9.5, lobes: [[-29.7, 38.4], [30.2, 37.2], [21.6, 83.4], [-22.3, 84.0]].map(([t, r]) => [AXIS.u + r * Math.cos((MOTOR_BEARING * Math.PI) / 180) + t * Math.sin((MOTOR_BEARING * Math.PI) / 180), AXIS.w + r * Math.sin((MOTOR_BEARING * Math.PI) / 180) - t * Math.cos((MOTOR_BEARING * Math.PI) / 180)]), lobe: 5.5, bolt: 1.25, head: [16.5, 18.5] };
export const FEELER = { u: 60.7, w: 76.7, d: 8.6 };

const slab = (t0, t1, r0, r1, d0, d1, material, extra = {}) => p.box(place((t0 + t1) / 2, (r0 + r1) / 2, (d0 + d1) / 2), [Math.abs(t1 - t0), Math.abs(r1 - r0), Math.abs(d1 - d0)], material, { u: across, v: out, snug: true, ...extra });
const quad = (t0, t1, r0, r1) => [spot(t0, r0), spot(t1, r0), spot(t1, r1), spot(t0, r1)];

export function drive({ M, part }) {
  const { motor, magnets, armature, governor, cradle, plate, mounts, feeler } = part, O = MOTOR, half = O.t / 2, w = O.wall, bore = 1.35;
  for (const [t0, t1, r0, r1, d0, d1] of [
    [-half, half, O.r0, O.r1, O.d0, O.d0 + w], [-half, half, O.r0, O.r1, O.d1 - w, O.d1],
    [-half, -half + w, O.r0, O.r1, O.d0 + w, O.d1 - w], [half - w, half, O.r0, O.r1, O.d0 + w, O.d1 - w],
  ]) M.add(slab(t0, t1, r0, r1, d0, d1, "steel"), motor);
  for (const [r0, r1] of [[O.r0, O.r0 + w], [O.r1 - w, O.r1]]) {
    M.add(slab(-half + w, -bore, r0, r1, O.d0 + w, O.d1 - w, "steel"), motor);
    M.add(slab(bore, half - w, r0, r1, O.d0 + w, O.d1 - w, "steel"), motor);
    M.add(slab(-bore, bore, r0, r1, O.d0 + w, SHAFT_D - bore, "steel"), motor);
    M.add(slab(-bore, bore, r0, r1, SHAFT_D + bore, O.d1 - w, "steel"), motor);
  }
  const [bossR] = O.boss, [capR] = O.cap;
  const axle = (r0, r1, radius, material, extra) => p.cyl(place(0, (r0 + r1) / 2, SHAFT_D), out, radius, Math.abs(r1 - r0), material, extra);
  const ring = (r0, r1, radius, inner, material, extra) => p.tube(place(0, (r0 + r1) / 2, SHAFT_D), out, radius, inner, Math.abs(r1 - r0), material, extra);
  M.add(ring(bossR, O.r0, 4.9, 2.6, "plastic", { density: 1.4 }), motor);
  M.add(ring(bossR + 0.6, O.r0 - 0.4, 2.6, O.shaft, "brass"), motor);
  M.add(ring(O.r1, capR, 5.5, 5.0, "plastic", { density: 1.4 }), motor);
  M.add(ring(capR - 0.6, capR, 5.0, 2.2, "plastic", { density: 1.4 }), motor);
  M.add(ring(capR - 2.6, capR, 2.2, O.shaft, "brass"), motor);
  M.add(axle(O.tip, capR - 0.2, O.shaft, "steel"), armature);
  M.add(ring(49.5, 62.5, 4.0, O.shaft, "steel", { density: 0.8 }), armature);
  for (let k = 0; k < 3; k++) {
    const a = ((k * 120 + 30) * Math.PI) / 180, radial = [Math.cos(a) * across[0], Math.sin(a), Math.cos(a) * across[2]], tangent = [-Math.sin(a) * across[0], Math.cos(a), -Math.sin(a) * across[2]], centre = place(0, 56, SHAFT_D), at = (s) => centre.map((c, i) => c + radial[i] * s);
    M.add(p.box(at(5.85), [7.0, 13.0, 3.4], "copper", { u: tangent, v: out, density: 0.5 }), armature);
    M.add(p.box(at(7.95), [9.4, 12.0, 0.7], "steel", { u: tangent, v: out, density: 0.8 }), armature);
  }
  M.add(ring(64.0, 68.6, 2.5, O.shaft, "copper"), armature);
  M.add(ring(68.6, 69.4, 3.2, O.shaft, "fr1"), armature);
  for (const s of [-1, 1]) {
    M.add(slab(s * 10.2, s * (half - w), 49.0, 63.5, SHAFT_D - 9.0, SHAFT_D + 9.0, "ferrite"), magnets);
    M.add(slab(s * 2.8, s * 6.4, 65.2, 67.4, SHAFT_D - 1.1, SHAFT_D + 1.1, "carbon", { density: 2 }), governor);
    M.add(p.strip([place(s * 6.4, 66.3, SHAFT_D), place(s * 11.5, 67.4, SHAFT_D), place(s * 14.5, 72.0, SHAFT_D), place(s * 14.5, O.r1 + 2.0, SHAFT_D)], [0, 1, 0], 2.4, 0.25, "brass", { smooth: false }), governor);
  }
  M.add(ring(O.r1 + 2.0, O.r1 + 3.4, 4.6, O.shaft, "brass"), governor);
  M.add(p.box(place(2.9, O.r1 + 4.1, SHAFT_D), [2.6, 1.4, 1.4], "brass", { u: across, v: out }), governor);
  M.add(p.strip([place(-3.9, O.r1 + 3.6, SHAFT_D + 2.3), place(0.3, O.r1 + 4.2, SHAFT_D + 2.3), place(3.9, O.r1 + 3.6, SHAFT_D + 2.3)], [0, 1, 0], 1.6, 0.2, "brass", { smooth: true }), governor);

  const side = half + 0.1, leg = 1.0;
  for (const s of [-1, 1]) {
    M.add(slab(s * side, s * (side + leg), 41.2, 52.4, 14.6, 28.4, "steel"), cradle);
    M.add(slab(s * 9.5, s * side, O.r0 - leg, O.r0 - 0.02, 14.6, 28.4, "steel"), cradle);
    M.add(p.cyl(place(s * (side + leg + 2.7), PIVOT.r, PIVOT.d), across, 0.75, 5.4, "steel"), cradle);
    M.add(slab(s * (PIVOT.t - 0.1), s * (PIVOT.t + 1.4), PIVOT.r - 3.4, PIVOT.r + 3.4, PLATE.d1, PIVOT.d + 3.2, "steel"), plate);
    M.add(p.cyl(place(s * (PIVOT.t + 0.65), PIVOT.r, PIVOT.d), across, 0.8, 1.7, "steel", { density: -1 }), plate);
  }

  const P = PLATE, hull = [[-20.8, 34.0], [-31.0, 33.0], [-35.4, 38.4], [-33.5, 44.0], [-28.0, 80.0], [-27.6, 86.0], [-22.3, 89.6], [-17.0, 86.5], [-15.0, 81.6], [15.5, 81.0], [17.0, 86.0], [21.6, 89.0], [26.6, 86.0], [28.0, 80.0], [35.6, 42.0], [35.8, 37.2], [30.2, 31.6], [20.8, 34.0], [20.8, 76.4], [-20.8, 76.4]].map(([t, r]) => spot(t, r));
  const frame = p.roundPolygon(hull, 1.2, 3);
  M.add(plateY([plan(frame), ...P.lobes.map(([u, w]) => disc(X(u), Z(w), P.bolt + 0.15, 14))], Y(P.d0), Y(P.d1), "steel"), plate);
  for (const [u, w] of P.lobes) {
    const x = X(u), z = Z(w);
    M.add(ringY(x, z, 2.7, 1.0, Y(2.2), Y(5.6), "plastic"), part.deck);
    M.add(rodY(x, z, P.bolt, Y(3.4), Y(P.head[0]), "steel"), mounts);
    M.add(rodY(x, z, 2.5, Y(P.head[0]), Y(P.head[1]), "steel"), mounts);
    M.add(p.box([x, Y(P.head[1] - 0.35), z], [3.9, 0.7, 0.6], "steel", { density: -0.85 }), mounts);
    M.add(p.coil([x, Y((5.6 + P.d0) / 2), z], "y", 3.6, P.d0 - 5.6, 3, 0.3, "steel"), mounts);
    M.add(p.coil([x, Y((P.d1 + P.head[0]) / 2), z], "y", 3.6, P.head[0] - P.d1, 5, 0.3, "steel"), mounts);
  }

  const F = FEELER, start = spot(-side - leg / 2, 41.6), bar = (points) => p.strip(points.map(([u, w, d]) => [X(u), Y(d), Z(w)]), [0, 1, 0], 3.0, 0.8, "steel", { smooth: false });
  M.add(bar([[start[0], start[1], 16.1], [85.2, 84.9, 14.0], [80.5, 80.9, 11.4], [72.0, 80.4, F.d + 1.5], [68.4, 79.0, F.d + 1.5]]), cradle);
  M.add(plateY(plan([[57.6, 73.2], [68.6, 73.2], [68.6, 80.6], [57.6, 80.6]]), Y(F.d), Y(F.d + 0.8), "steel"), cradle);
  M.many(pan([X(F.u), Y(F.d + 2.4), Z(F.w)], FRONT, { d: 2.0, length: 3.9, headR: 1.7, headH: 1.2 }), feeler);
  M.add(plateY([disc(X(F.u), Z(F.w), 2.0, 6), disc(X(F.u), Z(F.w), 1.0, 10)], Y(F.d + 0.8), Y(F.d + 2.0), "steel"), feeler);
  M.mark("motor shaft tip", place(0, O.tip, SHAFT_D));
  M.mark("motor centre", place(0, (O.r0 + O.r1) / 2, (O.d0 + O.d1) / 2));
}
