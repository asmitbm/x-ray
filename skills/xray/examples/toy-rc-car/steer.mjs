import * as p from "../../kit/parts.mjs";
import { C, DX, DZ, disc, frame, hullOf, rect, rounded, arc } from "./shapes.mjs";
import { PIN, TONGUE, TRIM } from "./tub.mjs";
import { motor130 } from "./motor.mjs";
import { wheel, WHEELS } from "./wheels.mjs";

const P = "plastic", N = "nylon", [KX, KY] = PIN, MY = 0.4, MZ = 11.9, GEAR = [8.87, 11.0], FZ = WHEELS.front.r - DZ;
export const STEER = { z: MZ, y: MY, terminals: { L: [110.6, MY - 5.4], R: [110.6, MY + 5.4] }, top: MZ + 7.55 };
const cross = (x, y, a, w) => [[x - a, y - w], [x - w, y - w], [x - w, y - a], [x + w, y - a], [x + w, y - w], [x + a, y - w], [x + a, y + w], [x + w, y + w], [x + w, y + a], [x - w, y + a], [x - w, y + w], [x - a, y + w]];

export function steering(add, many, part) {
  motor130(C, { axis: "x", at: [MY, MZ], face: 88.8, dir: 1, shaft: [-9.5, 26.4] }, add, many, { can: part.steerCan, magnets: part.steerMagnets, rotor: part.steerRotor, ends: part.steerEnds });

  const G = part.steerGears;
  many(C.gear("x", [81.8, MY, MZ], 10, 0.5, 4.8, { bore: 0.98, phase: 7 }), G);
  many(C.gear("x", [84.85, ...GEAR], 24, 0.5, 1.7, { bore: 0.8, web: 2.2, phase: 4 }), G);
  many(C.gear("x", [82.1, ...GEAR], 10, 0.5, 3.8, { bore: 0.8, phase: 18 }), G);
  add(C.rodX(...GEAR, 0.77, 77.9, 88.4, "steel"), part.steerPin);

  const B = part.tieBar, end = (s) => C.plateZ([p.roundPolygon([[83.4, s * 22.4], [92.2, s * 22.4], [92.2, s * 15.4], [87.9, s * 15.35], [87.9, s * (s > 0 ? 15.3 : 3.3)], [83.4, s * (s > 0 ? 15.3 : 3.3)]].filter((q, i) => s < 0 || i !== 4), 1.2, 4), disc(89.25, s * 18.9, 1.62)], 8.5, 11.0, N);
  add(end(1), B); add(end(-1), B);
  add(C.block(83.5, 87.8, -4.4, 16.4, 2.4, 4.2, N), B);
  for (const y of [-4.4, 15.3]) add(C.block(83.5, 87.8, y, y + 1.1, 4.2, 8.5, N), B);
  add(C.block(80.2, 83.55, 2.6, 15.1, 2.4, 7.9, N), B);
  for (let i = 0; i < 8; i++) add(C.plateX([[GEAR[0] - 5.5 + i * 1.571 - 0.55, 7.9], [GEAR[0] - 5.5 + i * 1.571 - 0.2, 8.95], [GEAR[0] - 5.5 + i * 1.571 + 0.2, 8.95], [GEAR[0] - 5.5 + i * 1.571 + 0.55, 7.9]], 80.2, 83.5, N), B);
  add(C.block(87.7, 90.0, MY - 0.65, MY + 0.65, 2.6, 4.1, N), B);

  const front = frame(DX, DZ);
  for (const s of [-1, 1]) {
    const K = part.knuckles, y = s * KY, x0 = KX - 3.4, x1 = KX + 3.4, yy = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    add(C.plateX([rounded(yy(15.6, 22.2)[0], 6.2, yy(15.6, 22.2)[1], 13.7, 1.0)], x0, x1, N), K);
    add(C.rodY(KX, FZ, 3.08, ...yy(15.5, 22.3), N, { density: -1 }), K);
    add(C.plateZ([hullOf([[89.25, s * 18.9, 3.0], [98.0, s * 18.9, 3.0]], 24)], 11.15, 13.7, N), K);
    add(C.rodZ(89.25, s * 18.9, 1.5, 8.6, 11.2, N), K);
    add(C.plateZ([cross(KX, y, 2.12, 0.75)], 13.7, 25.4, N), K);
    add(C.ringZ(KX, y, 3.0, 1.2, 13.7, 14.7, N), K);
    add(C.plateZ([cross(KX, y, 2.4, 0.9)], -3.6, 6.4, N), K);
    const J = part.stubs;
    add(C.ringY(KX, FZ, 3.0, 1.22, ...yy(14.8, WHEELS.front.y - WHEELS.front.w / 2 + 2.6), P, { density: 1.3 }), J);
    add(C.rodY(KX, FZ, 1.2, ...yy(14.2, WHEELS.front.tip), "steel"), J);
    add(C.rodY(KX, FZ, 2.2, ...yy(13.5, 14.75), "steel"), J);
    wheel(add, many, part.frontWheels, WHEELS.front, s, front, KX, FZ);
  }
  add(C.coil([KX, -KY, 14.95], [KX, -KY, 21.75], 3.15, 5, 0.26, "steel", { per: 24 }), part.kingSpring);
  for (const z of [14.95, 21.75]) add(C.ringZ(KX, -KY, 3.4, 2.9, z - 0.2, z + 0.2, "steel"), part.kingSpring);

  const L = part.trim, [tx] = TRIM;
  add(C.plateZ([hullOf([[tx, 0, 3.2]], 36)], -1.35, -0.1, N), L);
  add(C.plateZ([hullOf([[tx + 2.0, 0, 1.02], [104.3, 0, 1.02]], 16)], -1.35, -0.1, N), L);
  add(C.plateZ([hullOf([[tx - 2.0, 0, 1.3], [90.2, 0, 1.3]], 16)], -1.35, -0.1, N), L);
  add(C.rodZ(tx, 0, 1.55, -0.1, 3.5, N), L);
  add(C.block(tx - 4.9, tx, MY - 0.65, MY + 0.65, 3.0, 3.9, N), L);
  const hair = [[88.2, MY + 1.05, 1.98], ...arc(tx, 0, 2.05, 90, 630, 36).map(([x, y], i) => [x, y, 1.98 + i * 0.022]), [88.2, MY - 1.05, 2.75]];
  add(C.wire(hair, 0.24, "steel", { smooth: false }), part.hairpin);

  cover(add, many, part);
  noise(add, part);
}

function cover(add, many, part) {
  const K = part.steerCover, [tx, ty] = TONGUE, y0 = -12.9, y1 = 12.95;
  add(C.plateZ([rounded(88.8, y0, 97.2, y1, 1.6)], 19.75, 21.0, P), K);
  add(C.plateZ([rounded(95.75, y0, 113.7, y1, 0.6), rect(99.7, -7.6, 113.8, 8.0)], 19.55, 20.7, P), K);
  add(C.block(113.7, 114.9, y0, y1, 18.3, 19.55, P), K);
  for (const [a, b] of [[y0, -11.8], [11.85, y1]]) add(C.block(88.9, 114.9, a, b, 8.2, 19.75, P), K);
  add(C.plateX([[[y0, 12.3], ...arc(MY, MZ, 5.35, 178, 2, 14), [y1, 12.3], [y1, 18.4], [y0, 18.4]]], 113.95, 114.95, P), K);
  add(C.block(95.8, 99.7, -11.9, 11.9, 20.7, 22.3, P), K);
  for (const q of [-1, 1]) add(C.block(95.8, 104.4, Math.min(q * 11.8, q * 12.95), Math.max(q * 11.8, q * 12.95), 19.75, 24.2, P), K);
  for (const [a, b] of [[y0 + 1.1, -9.9], [10.7, 11.85]]) add(C.block(88.9, 90.0, a, b, 8.2, 19.75, P), K);
  const wing = (s) => { const near = s > 0 ? y1 - 0.4 : -y0 - 0.4, side = [[95.75, near], [95.65, KY], ...arc(KX, KY, 4.65, 180, 0, 14), [104.95, KY], [104.4, near]]; return side.map(([x, y]) => [x, s * y]); };
  for (const s of [-1, 1]) {
    add(C.plateZ([wing(s), disc(KX, s * KY, 2.4)], 22.25, 24.3, P), K);
    add(C.ringZ(KX, s * KY, 3.2, 2.4, 24.3, 24.7, P), K);
  }
  const plate = [[89.4, 12.1], [89.4, 0.1], ...arc(tx, ty, 3.9, -62, -270, 14)];
  add(C.plateZ([plate, disc(tx, ty, 1.05)], 18.85, 20.9, P), K);
  add(C.ringZ(tx, ty, 3.9, 3.05, 20.9, 24.9, P), K);
  for (const [x, y] of [[81.6, 5.0], [87.6, 5.6]]) add(C.block(x - 0.9, x + 0.9, y - 0.4, y + 0.4, 18.8, 20.95, P, { density: -1 }), K);
  add(C.strip([[78.0, 11.65, 17.7], [88.9, 12.4, 17.7]], "z", 2.3, 0.9, P, { smooth: false }), K);
  add(C.strip([[78.0, 4.3, 17.7], [88.9, -0.2, 17.7]], "z", 2.3, 0.9, P, { smooth: false }), K);
  add(C.plateX([rect(6.4, 9.6, 11.4, 18.86), disc(...GEAR, 0.8)], 78.05, 79.2, P), K);
  add(C.plateX([rect(6.4, 9.6, 11.85, 18.86), disc(...GEAR, 0.8)], 86.6, 88.3, P), K);
  for (const x of [93.8, 108.4]) for (const s of [-1, 1]) { const a = s > 0 ? [11.85, 12.95] : [-12.9, -11.8]; add(C.block(x - 1.9, x + 1.9, ...a, 0.25, 8.2, P), K); add(C.block(x - 1.9, x + 1.9, s > 0 ? 12.9 : -13.15, s > 0 ? 13.15 : -12.85, 0.25, 1.4, P), K); }
  many(C.screw([tx, ty, 20.92], [0, 0, -1], { headR: 2.2, headH: 1.4, r: 1.0, length: 8.6, pitch: 0.75 }), part.steerScrew);
}

function noise(add, part) {
  const E = part.steerParts, t = STEER.top, L = [110.6, MY - 5.4], R = [110.6, MY + 5.4], s = "solder";
  add(C.ball([103.0, -2.6, t + 0.55], 1.25, s), E); add(C.ball([101.9, -3.0, t + 0.5], 1.1, s), E);
  for (const [x, y] of [L, R]) { add(C.ball([x, y, t + 0.75], 1.15, s), E); add(C.ball([x + 0.3, y - 0.9, t + 0.6], 0.8, s), E); }
  add(C.rodZ(105.4, 5.4, 2.4, t + 0.55, t + 2.35, "bariumtitanate", { density: 0.35 }), E);
  add(C.rodZ(105.4, 5.4, 2.05, t + 1.15, t + 1.75, "solder", { density: 0.3 }), E);
  add(C.wire([[L[0], L[1], t + 0.9], [108.6, -5.5, t + 1.2], [106.6, -4.7, t + 1.3], [104.6, -2.0, t + 1.3], [104.7, 1.0, t + 1.3], [105.2, 3.2, t + 1.3]], 0.25, "copper", { smooth: true }), E);
  add(C.wire([[105.9, 7.5, t + 1.4], [107.6, 8.0, t + 1.5], [109.6, 7.2, t + 1.4], [R[0], R[1], t + 0.9]], 0.25, "copper", { smooth: true }), E);
}
