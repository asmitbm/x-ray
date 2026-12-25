import * as p from "../../kit/parts.mjs";
import { X, Y, Z, at, plan } from "./place.mjs";
import { plateY, rodY, ringY, disc, rounded, helix, pan, arcThrough, FRONT } from "./shapes.mjs";

export const AXIS = { u: 103.0, w: 45.2 };
export const HUB = { r: 18.8, top: -10.5, seat: -2.3 };
export const PLATTER = { r: 37.3, skirt: 34.9, skirtIn: 24.8, foot: 18.6, ceiling: 5.9, pocket: -3.6, pocketR: 14.7, boss: 7.5, bossEnd: 18.0, bore: 2.6 };
export const LINING = { r0: 34.9, r1: 37.3, d0: 12.3, d1: 19.0, flange: 32.9, lip: 14.3 };
export const RING = { r0: 30.6, r1: 35.6, seat: 0.9, edge: -4.6 };
export const CUP = { rIn: 38.3, rOut: 40.3, floor: 21.9, under: 24.0 };
export const BALLS = { count: 4, r: 1.7, at: 18.25, d: -7.2, phase: 73 };
export const KEEPER = { screw: 17.0, d: 14.45, t: 0.9 };
export const MOTOR_BEARING = 80.9;

const AT = at(AXIS.u, AXIS.w, 0), ax = X(AXIS.u), az = Z(AXIS.w);
const round = (loop, material, extra) => p.turned("y", loop, material, { at: AT, ...extra });

export function turntable({ M, part }) {
  const { platter, lining, ring, balls, spindle, bush, keeper } = part, H = HUB, T = PLATTER, L = LINING, R = RING;
  const body = [
    [H.top, 0], [H.top, H.r - 0.8], [H.top + 0.8, H.r], [H.seat, H.r], [H.seat, R.r0], [R.seat, R.r0], [R.seat, R.r1], [H.seat, R.r1], [H.seat, T.r - 0.8], [H.seat + 0.8, T.r],
    [L.d0, T.r], [L.d0, L.flange], [L.lip, L.flange], [L.lip, T.skirt], [T.foot, T.skirt], [T.foot, T.skirtIn + 0.7], [T.ceiling, T.skirtIn], [T.ceiling, T.pocketR], [T.pocket, T.pocketR], [T.pocket, T.boss],
    [13.4, T.boss], [13.4, 5.5], [15.4, 5.5], [15.4, T.boss], [T.bossEnd, T.boss], [T.bossEnd, T.bore], [-4.6, T.bore], [-4.6, 0],
  ];
  M.many(round(body, "aluminium"), platter);
  const spoke = (k) => { const a = ((BALLS.phase + (k * 360) / BALLS.count) * Math.PI) / 180; return [Math.cos(a), 0, Math.sin(a)]; };
  const out = (k, r, d) => { const s = spoke(k); return [ax + s[0] * r, Y(d), az + s[2] * r]; };
  for (let k = 0; k < BALLS.count; k++) {
    M.add(p.cyl(out(k, 14.25, BALLS.d), spoke(k), BALLS.r + 0.05, 9.2, "aluminium", { density: -1 }), platter);
    M.add(p.sphere(out(k, BALLS.at, BALLS.d), BALLS.r, "steel"), balls);
    M.add(helix(out(k, 11.0, BALLS.d), out(k, BALLS.at - BALLS.r + 0.2, BALLS.d), 1.2, 6, 0.2), balls);
  }
  M.many(round([[L.d0, L.flange], [L.d0, L.r1], [L.d1, L.r1], [L.d1, L.r0], [L.lip, L.r0], [L.lip, L.flange]], "rubber"), lining);
  M.many(round([[R.seat, R.r0], [R.seat, R.r1], [-2.6, R.r1], [R.edge, 33.3], [R.edge, 32.9], [-2.6, R.r0]], "rubber"), ring);

  M.add(ringY(ax, az, T.bore, 1.55, Y(-4.6), Y(17.6), "brass"), bush);
  M.add(p.sphere([ax, Y(-3.45), az], 1.15, "steel"), spindle);
  M.add(rodY(ax, az, 1.5, Y(-2.3), Y(32.0), "steel"), spindle);
  const hex = (r) => disc(ax, az, r, 6, Math.PI / 6);
  M.add(plateY([hex(2.75), disc(ax, az, 1.5, 12)], Y(19.4), Y(CUP.floor), "steel"), spindle);
  M.add(ringY(ax, az, 3.4, 1.5, Y(26.3), Y(26.9), "steel"), spindle);
  M.add(plateY([hex(2.75), disc(ax, az, 1.5, 12)], Y(26.9), Y(29.7), "steel"), spindle);

  const K = KEEPER, sx = ax, sz = az - K.screw, half = 2.1, riser = sz + 2.8, tip = az - 5.6;
  M.add(plateY([rounded(sx - half, sz - 3.2, sx + half, riser, 0.6), disc(sx, sz, 1.0, 12)], Y(CUP.floor - K.t), Y(CUP.floor), "steel"), keeper);
  M.add(p.box([sx, Y((K.d + CUP.floor - K.t) / 2), riser + K.t / 2], [2 * half, CUP.floor - K.t - K.d, K.t], "steel", { snug: true }), keeper);
  M.add(p.box([sx, Y(K.d + K.t / 2), (riser + K.t + tip) / 2], [2 * half, K.t, tip - riser - K.t], "steel", { snug: true }), keeper);
  M.many(pan([sx, Y(CUP.under), sz], FRONT, { d: 2.0, length: 4.4, headR: 1.9, headH: 1.5, drive: "slot" }), part.keeperScrew);
  M.mark("turntable axis", [ax, Y(0), az]);
  M.mark("hub top", [ax, Y(H.top), az]);
}

export function cup({ M, part }) {
  const { deck } = part, C = CUP, ray = (deg, r = 1) => [ax + r * Math.cos((deg * Math.PI) / 180), az + r * Math.sin((deg * Math.PI) / 180)], dir = (deg) => [Math.cos((deg * Math.PI) / 180), 0, Math.sin((deg * Math.PI) / 180)];
  const gap = [MOTOR_BEARING - 19, MOTOR_BEARING + 19];
  M.add(p.cone([ax, Y((2.2 + C.floor) / 2), az], "y", [C.rOut, C.rOut], C.floor - 2.2, "plastic", { inner: C.rIn, arc: arcThrough("y", dir(gap[1]), dir(MOTOR_BEARING + 180), dir(gap[0])) }), deck);
  const sx = ax, sz = az - KEEPER.screw, far = C.rOut + 0.2;
  const wedge = [ray(gap[0], 30.5), ray(gap[0], far), ray(MOTOR_BEARING, far), ray(gap[1], far), ray(gap[1], 30.5)];
  M.add(plateY([disc(ax, az, C.rOut, 72), disc(ax, az, 1.6, 14), rounded(sx - 1.2, sz - 4.6, sx + 1.2, sz + 4.4, 1.15), wedge], Y(C.floor), Y(C.under), "plastic"), deck);
  M.add(p.cone([ax, Y((C.under + 26.3) / 2), az], "y", [4.8, 3.2], 26.3 - C.under, "plastic", { inner: 1.6 }), deck);
}
