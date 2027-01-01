import * as p from "../../kit/parts.mjs";
import { X, Y, Z, at, plan } from "./place.mjs";
import { plateY, plateX, rodX, rodY, ringY, block, disc, helix } from "./shapes.mjs";

export const BOLT = { u: 54.0, w: 135.5 };
export const UPPER = { d0: 10.3, d1: 10.9 };
export const LOWER = { d0: 13.6, d1: 14.4 };
export const HINGE = { w: 132.5, d: 12.6, r: 0.45 };
export const PIN = { u: 53.0, w: 61.5, d: 15.9, r: 0.6 };
export const WELL = { u: 51.5, w: 69.0, r: 2.2, foot: 31.8 };
export const HEAD = { wide: 13.0, long: 31.0, deep: 6.5, yaw: 5.7, pitch: 9.7, fin: 17.7 };
export const SHUTTER = { d0: 2.2, d1: 4.1 };

const rad = Math.PI / 180;
const sheet = (loops, d0, d1, material, extra) => plateY(plan(loops), Y(d0), Y(d1), material, extra);
const slab = (u0, u1, w0, w1, d0, d1, material, extra) => block(X(u0), X(u1), Y(d0), Y(d1), Z(w0), Z(w1), material, extra);
const hole = (u, w, r, n = 14) => disc(u, w, r, n);

export function headFrame() {
  const yaw = HEAD.yaw * rad, pitch = HEAD.pitch * rad;
  const along = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  const wide = [Math.cos(yaw), 0, Math.sin(yaw)];
  const down = [along[1] * wide[2] - along[2] * wide[1], along[2] * wide[0] - along[0] * wide[2], along[0] * wide[1] - along[1] * wide[0]].map((v) => -v);
  const sign = down[1] < 0 ? -1 : 1, under = down.map((v) => v * sign), root = at(PIN.u, PIN.w, PIN.d);
  const point = (l, s, n) => root.map((c, k) => c + along[k] * l + wide[k] * s + under[k] * n);
  return { along, wide, under, point };
}

export function arm({ M, part }) {
  const { upperLever, lowerLever, pivot, armSpring, headPin, head, cartridge, stylus, deck } = part, U = UPPER, L = LOWER, B = BOLT;
  const upper = [[41.0, 129.5], [41.0, 135.5], [50.0, 140.5], [54.0, 141.8], [58.0, 140.5], [66.5, 135.5], [66.5, 129.5], [61.5, 128.5], [58.6, 87.0], [59.3, 87.0], [59.3, 82.5], [57.6, 82.5], [56.6, 63.4], [46.8, 63.4], [46.8, 128.5]];
  M.add(sheet([upper, hole(B.u, B.w, 2.8)], U.d0, U.d1, "steel"), upperLever);
  for (const [u0, u1] of [[41.0, 41.6], [65.9, 66.5]]) { M.add(slab(u0, u1, 129.5, 135.5, U.d1, 14.4, "steel"), upperLever); M.add(p.cyl([X((u0 + u1) / 2), Y(HINGE.d), Z(HINGE.w)], "x", HINGE.r + 0.05, 0.8, "steel", { density: -1 }), upperLever); }
  M.add(slab(58.7, 59.3, 82.5, 87.0, U.d1, L.d1 + 0.6, "steel"), upperLever);
  M.add(slab(54.5, 58.7, 82.5, 87.0, L.d1, L.d1 + 0.6, "steel"), upperLever);
  M.add(slab(45.6, 46.8, 63.4, 66.4, U.d0, 13.2, "steel"), upperLever);
  M.add(rodY(X(47.9), Z(77.5), 0.6, Y(5.0), Y(U.d0), "steel"), upperLever);
  M.add(slab(58.9, 67.4, 101.5, 104.5, U.d1, U.d1 + 0.8, "steel"), upperLever);
  M.add(ringY(X(B.u), Z(B.w), 2.8, 1.55, Y(8.3), Y(15.6), "brass"), upperLever);
  M.add(ringY(X(B.u), Z(B.w), 4.3, 2.8, Y(U.d1), Y(U.d1 + 0.8), "brass"), upperLever);

  M.add(ringY(X(B.u), Z(B.w), 4.2, 1.2, Y(2.2), Y(8.3), "plastic"), deck);
  M.add(rodY(X(B.u), Z(B.w), 1.5, Y(4.0), Y(15.6), "steel"), pivot);
  M.add(rodY(X(B.u), Z(B.w), 2.7, Y(15.6), Y(17.2), "steel"), pivot);
  M.add(p.box([X(B.u), Y(16.9), Z(B.w)], [4.2, 0.7, 0.6], "steel", { density: -0.85 }), pivot);

  const lower = [[46.3, 60.3], [46.3, 128.5], [41.6, 128.5], [41.6, 135.5], [65.9, 135.5], [65.9, 128.5], [62.0, 128.5], [58.3, 84.0], [57.0, 60.3]];
  M.add(sheet([lower, hole(WELL.u, WELL.w, 1.9), hole(B.u, B.w + 0.6, 3.5, 18)], L.d0, L.d1, "steel"), lowerLever);
  for (const [u0, u1] of [[41.6, 42.2], [65.3, 65.9]]) { M.add(slab(u0, u1, 129.5, 135.5, 11.2, L.d0, "steel"), lowerLever); M.add(p.cyl([X((u0 + u1) / 2), Y(HINGE.d), Z(HINGE.w)], "x", HINGE.r + 0.05, 0.8, "steel", { density: -1 }), lowerLever); }
  for (const [u0, u1] of [[40.4, 42.8], [64.7, 67.1]]) M.add(rodX(Y(HINGE.d), Z(HINGE.w), HINGE.r, X(u0), X(u1), "steel"), lowerLever);
  for (const [u0, u1] of [[46.3, 46.9], [56.4, 57.0]]) { M.add(slab(u0, u1, 60.3, 63.6, L.d1, 17.6, "steel"), lowerLever); M.add(p.cyl([X((u0 + u1) / 2), Y(PIN.d), Z(PIN.w)], "x", PIN.r + 0.06, 0.8, "steel", { density: -1 }), lowerLever); }
  M.add(ringY(X(WELL.u), Z(WELL.w), WELL.r, WELL.r - 0.4, Y(L.d1), Y(WELL.foot), "brass"), lowerLever);
  M.add(ringY(X(WELL.u), Z(WELL.w), 3.7, WELL.r, Y(L.d1), Y(L.d1 + 0.6), "brass"), lowerLever);
  M.add(rodY(X(WELL.u), Z(WELL.w), WELL.r - 0.4, Y(WELL.foot - 0.6), Y(WELL.foot), "brass"), lowerLever);

  M.add(helix(at(WELL.u, WELL.w, U.d1), at(WELL.u, WELL.w, WELL.foot - 0.6), 1.25, 24, 0.2), armSpring);
  M.add(rodX(Y(PIN.d), Z(PIN.w), PIN.r, X(43.6), X(61.4), "steel"), headPin);
  M.add(helix([X(47.2), Y(PIN.d), Z(PIN.w)], [X(49.3), Y(PIN.d), Z(PIN.w)], 1.7, 4, 0.3), headPin);

  const F = headFrame(), H = HEAD, solid = (l0, l1, s0, s1, n0, n1, material, extra = {}) => p.box(F.point((l0 + l1) / 2, (s0 + s1) / 2, (n0 + n1) / 2), [Math.abs(s1 - s0), Math.abs(l1 - l0), Math.abs(n1 - n0)], material, { u: F.wide, v: F.along, snug: true, ...extra });
  const half = H.wide / 2, top = 1.4, shell = 1.2, floor = top + H.deep - shell;
  M.add(solid(3.2, H.long, -half, half, floor, top + H.deep, "plastic"), head);
  for (const s of [-1, 1]) M.add(solid(3.2, H.long, s * (half - shell), s * half, top, floor, "plastic"), head);
  M.add(solid(H.long - shell, H.long, -half + shell, half - shell, top + 3.0, floor, "plastic"), head);
  M.add(solid(3.2, 4.4, -half + shell, half - shell, top, floor, "plastic"), head);
  for (const s of [-1, 1]) {
    M.add(solid(-2.4, 3.2, s * 2.2, s * 3.4, -1.7, floor, "plastic"), head);
    M.add(p.cyl(F.point(0, s * 2.8, 0), "x", PIN.r + 0.08, 1.7, "plastic", { density: -1 }), head);
  }
  const fin = F.point(H.fin, half - shell / 2, top), tip = F.point(H.fin, half - shell / 2, top - 9.6);
  M.add(plateX([[fin[1], fin[2] - 5.2], [fin[1], fin[2] + 5.2], [Y(SHUTTER.d1), tip[2] + 1.6], [Y(SHUTTER.d1), tip[2] - 1.6]], fin[0] - shell / 2, fin[0] + shell / 2, "plastic"), head);
  const side = F.point(H.long - 4.5, -half, top + 3.2);
  M.add(p.cone([side[0] - 3.4, side[1], side[2]], "x", [0.35, 2.6], 6.8, "plastic"), head);

  M.add(solid(4.6, H.long - shell - 0.2, -5.2, 5.2, top - 2.2, floor, "plastic", { density: 1.25 }), cartridge);
  M.add(solid(H.long - shell - 0.2, H.long + 3.4, -4.4, 4.4, top - 2.2, top + 2.6, "plastic", { density: 1.25 }), cartridge);
  for (const s of [-1, 1]) M.add(solid(7.0, 9.8, s * 3.6, s * 4.2, top - 3.6, top - 2.2, "brass"), cartridge);
  M.add(solid(15.0, 30.5, -1.4, 1.4, top - 2.6, top - 2.2, "steel"), stylus);
  M.add(p.cyl(F.point(21.0, 0, top - 2.95), F.under, 1.05, 0.7, "steel"), stylus);
  M.add(p.cone(F.point(30.0, 0, top - 3.3), F.under, [0.12, 0.45], 1.4, "sapphire"), stylus);
  M.mark("pickup pin", at(PIN.u, PIN.w, PIN.d));
  M.mark("arm bolt", at(B.u, B.w, 0));
}

export function shutter({ M, part }) {
  const { slide, camSprings, deck, knob } = part, S = SHUTTER, R = 117, arc = [];
  for (let u = 4.6; u <= 62.001; u += 4.1) arc.push([u, BOLT.w - Math.sqrt(R * R - (u - BOLT.u) ** 2)]);
  const outline = [...arc, [62.0, 84.0], [23.0, 84.0], [14.8, 94.5], [10.7, 94.5], [4.6, 87.0]];
  M.add(sheet(outline, S.d0, S.d1, "plastic"), slide);
  M.add(slab(12.25, 13.75, 87.4, 92.6, 0, S.d0, "plastic"), slide);
  M.add(plateX([[Y(0), Z(86.3)], [Y(0), Z(93.1)], [Y(-7.0), Z(90.7)], [Y(-7.0), Z(88.7)]], X(8.8), X(17.2), "plastic"), knob);
  M.add(plateX([[Y(S.d1), Z(50.0)], [Y(S.d1), Z(66.0)], [Y(S.d1 + 3.0), Z(66.0)]], X(57.0), X(62.0), "plastic"), slide);
  M.add(slab(57.0, 62.0, 66.0, 84.0, S.d1, S.d1 + 3.0, "plastic"), slide);
  M.add(slab(62.0, 67.2, 77.5, 83.6, S.d0, S.d1 + 2.4, "plastic"), slide);
  const rib = [[30.5, 57.5], [45.0, 71.5]], dir = [(rib[1][0] - rib[0][0]) / 20.16, (rib[1][1] - rib[0][1]) / 20.16], nrm = [-dir[1], dir[0]];
  M.add(p.strip(rib.map(([u, w]) => at(u, w, S.d1 + 1.6)), [0, 1, 0], 3.2, 0.9, "plastic", { smooth: false }), slide);
  for (const s of [-1, 1]) {
    const pts = [[rib[0][0] - dir[0] * 3.0, rib[0][1] - dir[1] * 3.0], rib[0], rib[1], [rib[1][0] + dir[0] * 3.0, rib[1][1] + dir[1] * 3.0]].map(([u, w], k) => at(u + nrm[0] * s * (k === 0 || k === 3 ? 1.6 : 0.58), w + nrm[1] * s * (k === 0 || k === 3 ? 1.6 : 0.58), S.d1 + 1.75));
    M.add(p.strip(pts, [0, 1, 0], 3.5, 0.2, "steel", { smooth: false }), camSprings);
  }
  M.add(p.strip([at(37.2 - nrm[0] * 0.58, 64.0 - nrm[1] * 0.58, S.d1 + 3.3), at(37.2 + nrm[0] * 0.58, 64.0 + nrm[1] * 0.58, S.d1 + 3.3)], [dir[0], 0, dir[1]], 3.0, 0.2, "steel", { smooth: false }), camSprings);
  M.add(slab(2.4, 4.4, 29.0, 114.0, 2.2, 5.0, "plastic"), deck);
  M.add(slab(62.2, 64.2, 20.0, 76.0, 2.2, 5.0, "plastic"), deck);
}

export function contact({ M, part }) {
  const { switchBody, switchLeaves } = part;
  M.add(slab(70.0, 82.7, 122.5, 135.5, 5.2, 8.6, "fr1"), switchBody);
  M.add(slab(70.0, 82.7, 122.5, 135.5, 9.0, 13.2, "fr1"), switchBody);
  for (const [u, w] of [[73.2, 125.5], [79.6, 132.5]]) {
    M.add(ringY(X(u), Z(w), 2.4, 0.9, Y(2.2), Y(5.2), "plastic"), part.deck);
    M.add(rodY(X(u), Z(w), 1.0, Y(3.0), Y(5.2), "brass"), switchBody);
  }
  M.add(p.strip([at(67.6, 122.5, 11.4), at(67.6, 97.0, 11.4), at(67.1, 93.0, 11.4)], [0, 1, 0], 3.6, 0.25, "brass", { smooth: false }), switchLeaves);
  M.add(slab(67.475, 70.0, 122.5, 124.5, 9.6, 13.2, "brass"), switchLeaves);
  M.add(p.band(plan([[72.3, 122.5], [72.3, 98.0], [70.2, 93.6], [66.6, 91.4]]).map(([x, z]) => [x, -z]), 2.2, 0.25, "brass", { view: "side", z: Y(9.0) }), switchLeaves);
  M.add(slab(64.2, 67.4, 87.0, 92.0, 8.875, 9.125, "brass"), switchLeaves);
  M.add(slab(64.2, 64.6, 87.0, 92.0, 9.125, 11.6, "brass"), switchLeaves);
  for (const u of [72.3, 78.0]) M.add(slab(u - 0.6, u + 0.6, 135.5, 140.5, 8.6, 9.0, "brass"), switchLeaves);
  M.add(slab(71.2, 73.4, 122.5, 135.5, 8.6, 9.0, "brass"), switchLeaves);
  M.add(slab(69.9, 79.0, 124.5, 126.5, 8.6, 9.0, "brass"), switchLeaves);
}
