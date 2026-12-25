import * as p from "../../kit/parts.mjs";
import { B, BACK, BASE, FLOOR, MG, P, POCKET, POSTS, WALL, X, XT, Y, Z, ZT, add, cut, disc, floor, many, plate, round, row, screw, soft } from "./model.mjs";

const arcPlate = ([y, z], r0, r1, from, to, n = 12) => { const at = (r, k) => { const a = from + ((to - from) * k) / n; return [y + Math.cos(a) * r, z + Math.sin(a) * r]; }; return [...Array.from({ length: n + 1 }, (_, k) => at(r1, k)), ...Array.from({ length: n + 1 }, (_, k) => at(r0, n - k))]; };
export const L = { x0: -43.1, x1: -38.7, y0: -48.15, y1: 35.1, z0: -34.12, z1: 21.05 };
const FOOT = [-24.3, 0];

export function screen() {
  const s = P.lcd, PA = { y0: -38, y1: 28.8, z0: -28, z1: 16.2 }, black = { density: 1.4 }, frame = (d, r) => soft(L.y0 + d, L.y1 - d, L.z0 + d, L.z1 - d, r);
  const BEVEL = 1.3, rim = (d, r) => soft(L.y0 + d * 3.08, L.y1 - d * 3.45, L.z0 + d * 2.1, L.z1 - d * 2.1, r); add(plate([frame(0, 1), frame(1.6, 0.4)], L.x0 + BEVEL, L.x1, "plastic", black), s);
  for (let i = 0; i < 6; i++) add(plate([rim((i + 0.4) / 6, 0.9), soft(PA.y0 - 0.5, PA.y1 + 0.5, PA.z0 - 0.5, PA.z1 + 0.5, 0.3)], L.x0 + BEVEL * (1 - (i + 1) / 6), L.x0 + BEVEL * (1 - i / 6), "plastic", black), s);
  add(plate(rim(1.02, 0.6), L.x0, L.x0 + 0.7, "glass"), s);
  add(B(L.x0 + 0.75, L.x0 + 1, PA.y0, PA.y1, PA.z0, PA.z1, "glass"), s); add(B(L.x0 + 1, L.x0 + 1.25, PA.y0 + 2.4, PA.y1, PA.z0, PA.z1, "glass"), s);
  add(B(L.x0 + 1.35, L.x0 + 1.95, PA.y0 + 0.6, PA.y1 - 0.4, PA.z0 + 0.4, PA.z1 - 0.4, "polycarbonate"), s); for (const d of [1.27, 1.31]) add(B(L.x0 + d, L.x0 + d + 0.03, PA.y0 + 0.6, PA.y1 - 0.4, PA.z0 + 0.4, PA.z1 - 0.4, "polyester"), s);
  add(B(L.x0 + 2, L.x0 + 2.15, PA.y0, PA.y1, PA.z0, PA.z1, "steel"), s);
  for (const q of [[PA.y0 - 0.2, PA.y1 + 0.2, PA.z0 - 0.2, PA.z0], [PA.y0 - 0.2, PA.y1 + 0.2, PA.z1, PA.z1 + 0.2], [PA.y0 - 0.2, PA.y0, PA.z0, PA.z1], [PA.y1, PA.y1 + 0.2, PA.z0, PA.z1]]) add(B(L.x0 + 1, L.x0 + 2.15, ...q, "steel"), s);
  add(row(10, [0, 0, 4.3], [B(L.x0 + 1.4, L.x0 + 1.95, PA.y0 + 0.1, PA.y0 + 0.55, PA.z0 + 2.2, PA.z0 + 4.8, "ceramic")]), s); add(B(L.x0 + 0.95, L.x0 + 1.2, PA.y0 + 0.4, PA.y0 + 1.9, -18, 5, "silicon"), s);
  add(plate(round([[-46, -12], [-46, 6], [-39.4, 6], [-36, 3], [-36, -9], [-39.4, -12]], 0.6, 3), L.x0 + 2.2, L.x0 + 2.7, "pcb"), s); add(plate(soft(-36, -16, -14, 8, 1), L.x0 + 2.2, L.x0 + 2.34, "polyimide", { density: 3 }), s);
  for (const [y, z, a, b, h] of [[-43, 1.6, 3.4, 3.4, 0.8], [-39.4, -4, 2.4, 2.4, 0.7], [-43.4, -5.4, 2.6, 3.6, 0.8]]) { add(B(L.x0 + 2.7, L.x0 + 2.7 + h, y - a / 2, y + a / 2, z - b / 2, z + b / 2, "plastic", { density: 1.8 }), s); add(B(L.x0 + 2.75, L.x0 + 3, y - a * 0.3, y + a * 0.3, z - b * 0.3, z + b * 0.3, "copper"), s); }
  for (const [y, z] of [[-40.4, 1.8], [-40.4, 3], [-40.4, 0.4], [-41.4, -2], [-42.6, -2], [-44.2, -2], [-38, -7], [-38, -8.4], [-40, -8.6], [-45, 4.6], [-43.6, 4.8], [-41.4, 4.8]]) many(p.smd([L.x0 + 2.9, y, z], [0.4, 0.5, 1], { material: "bariumtitanate" }), s);
  for (let i = 0; i < 9; i++) add(p.strip([[L.x0 + 2.4, -36, -9 + i * 1.3], [L.x0 + 2.4, -26, -11 + i * 1.6], [L.x0 + 2.4, -17, -11 + i * 1.6]], "x", 0.03, 0.4, "copper"), s);
  const back = frame(1.7, 0.6);
  add(plate([back, soft(-30, -8, -31.6, -27.6, 0.6), soft(24, 32, 14, 18.6, 0.6)], L.x1 - 0.8, L.x1, MG), s);
  for (const y of [-30, -6, 14, 30]) add(B(L.x0 + 2.2, L.x1 - 0.8, y, y + 0.9, L.z0 + 1.7, L.z1 - 1.7, "plastic", black), s); for (const z of [-24, 11]) add(B(L.x0 + 2.4, L.x1 - 0.8, L.y0 + 1.7, L.y1 - 1.7, z, z + 0.9, "plastic", black), s);
  for (const q of [[-45.6, 17.6], [31.6, 17.6], [-45.6, -30.6], [31.6, -30.6]]) { add(XT(L.x0 + 1.5, L.x1 - 0.8, q, 1.5, 0.55, "plastic", black), s); screw([L.x1, ...q], [-1, 0, 0], 2.4, s, { headR: 1.2, headH: 0.4, shankR: 0.5 }); }
  add(plate([[-50.2, -0.55], [-52.08, -0.55], [-52.27, -1.7], [-52.35, -3.3], [-52.29, -4.8], [-52.14, -6.1], [-50.2, -6.1]], -39.95, -38.8, "plastic", { density: 1.5 }), s); add(B(-40.3, -37.9, -51.3, -50.2, -6.1, -0.55, "plastic", { density: 1.5 }), s); add(B(-40.6, -36.95, -49.3, -48.5, -4.5, -2.4, "steel"), s); add(B(-37.6, -36.95, -50.2, -49.3, -4.5, -2.4, "steel"), s); add(B(-38.6, -36.95, -47.9, -47.3, -4.5, -2.9, "steel"), s); add(B(-37.6, -36.95, -48.5, -47.9, -4.5, -2.9, "steel"), s);
  const ARM = { x0: -40.2, x1: -36.3 }, arm = [[-51.32, 3.8], [-50.9, 4.7], [-48.1, 7.3], [-48.1, -20.6], [-50.9, -17.8], [-51.32, -16.9]];
  for (const [z0, z1] of [[-16.9, -6.3], [-0.5, 3.8]]) add(B(ARM.x0, ARM.x1, -51.32, -50.45, z0, z1, "plastic", black), s); add(B(-37.4, ARM.x1, -51.32, -50.45, -6.3, -0.5, "plastic", black), s);
  for (const wing of [[[-51.32, 3.8], [-50.9, 4.7], [-48.1, 7.3], [-48.1, 6.15], [-50.45, 4.1], [-50.45, 3.8]], [[-51.32, -16.9], [-50.9, -17.8], [-48.1, -20.6], [-48.1, -19.45], [-50.45, -17.2], [-50.45, -16.9]]]) add(plate(wing, ARM.x0, ARM.x1, "plastic", black), s);
  for (const [x0, x1, d] of [[ARM.x0 - 0.6, ARM.x0 - 0.3, 1], [ARM.x0 - 0.3, ARM.x0, 0.5]]) add(plate([arm.map(([y, z]) => [Math.max(y, -51.32 + d), z]), soft(-51.25 + d, -48.5, -6.4, -0.4, 0.2)], x0, x1, "plastic", black), s); add(plate([[-50.45, 4.05], [-48.1, 6.1], [-48.1, -19.4], [-50.45, -17.15]], ARM.x1 - 0.6, ARM.x1, "plastic", black), s);
  for (const tab of [[[L.y0, 12.8], [-49.2, 13.6], [-49.2, 18], [-48.8, 18.8], [L.y0, 19]], [[L.y0, -25], [-49.2, -26.2], [-49.2, -31.9], [-48.8, -32.4], [L.y0, -32.6]]]) add(plate(tab, -41.3, -40, "plastic", black), s);

  for (const [a, b, x] of [[33.05, 33.35, 1.9], [31.2, 31.5, 1.9], [-46.35, -46.05, 1.3]]) add(B(L.x0 + x, L.x1 - 0.8, a, b, L.z0 + 1.7, L.z1 - 2.2, "steel"), s);
  const H = [-37.4, -36.7], H2 = [-38.6, -38], zed = round([[-35, -25], [-35, -9], [-33, -8], [-14, -8], [-13, -13], [13, -13], [18, -9], [18, 8], [27, 8], [27, -12], [23.4, -16], [23.4, -23], [-14, -23], [-16, -27.6], [-30, -27.6], [-32, -25]], 0.9, 3);
  add(plate([zed, disc([-31, -11], 0.6, 10), disc([-31, -21], 0.6, 10)], ...H, "steel"), s); add(plate(soft(-33.6, 17.4, -7.4, 11, 0.8), H[0] - 0.55, H[0] + 0.1, "steel"), s); add(B(H2[0], H2[1], -33.9, 27.6, 4.2, 8.8, "steel"), s);
  add(plate(round([[-44, -29], [-44, 14], [-36, 16], [28, 16], [30.5, 12], [30.5, -29], [22, -29], [22, 4], [16, 9], [-30, 9], [-34, 4], [-34, -29]], 0.9, 3), ...H2, "steel"), s);
  for (const t of [-1, 1]) {
    const y = t < 0 ? -44.4 : 31, w = (a, b) => (t < 0 ? [y - a, y - b] : [y + a, y + b]).sort((m, n) => m - n), holes = [[y - t * 6.6, -26.8], [y - t * 6.6, -22.6]];
    add(plate([soft(...w(-9, 2.4), -29.6, -19.6, 0.8), ...holes.map((q) => disc(q, 0.85, 12)), disc([y - t * 3.6, -21.4], 0.6, 10)], POCKET.x0 - 0.8, POCKET.x0, "steel"), s);
    for (const q of holes) { cut(X(POCKET.x0, POCKET.x1, q, 0.85, MG), P.rearCover); screw([POCKET.x0 - 0.8, ...q], "x", 1.9, P.screwsRear, { headH: 0.4, headR: 1.6 }); }
    add(B(H2[0], POCKET.x0, ...w(1.4, 2.4), -29.6, -25.4, "steel"), s); add(Y(...w(-2.6, 3.2), [-37.5, -28.2], 0.8, "steel"), s); add({ kind: "tube", at: [-37.5, y + t * 0.4, -28.2], axis: "y", r: 1.6, inner: 0.8, length: 1.8, material: "steel" }, s); add({ kind: "tube", at: [-37.5, y - t * 1.8, -28.2], axis: "y", r: 1.5, inner: 0.8, length: 1, material: "brass" }, s);
  }
  add(Y(-40, 27, [-37.7, 12.4], 0.55, "steel"), s); for (const y of [-41, 27]) add(B(-38, -37.1, y - 1.2, y + 1.2, 11.4, 13.4, "steel"), s);
}

const DOME = { x0: -37.35, x1: -36.8 };
export const KEYS = [[43.4, 19.15, 2.85, 3.65], [43.3, -26, 2.45, 3.05]], STICK = [44.75, 7.7], PAD = [49.85, -10.5];
export function keys() {
  const k = P.rearKeys, r = P.rearCover, rubber = { density: 1.5 }, dome = (y, z, q) => { add(X(DOME.x0 - 0.35, DOME.x0, [y, z], q, "steel", { density: 0.7 }), k); add(XT(DOME.x0 - 0.02, DOME.x0, [y, z], q + 0.4, q - 0.2, "brass"), k); };
  const film = round([[40, -20.4], [43.2, -20.6], [43.4, -24.2], [40, -24.8], [40, -29.2], [43.6, -31.2], [46.4, -31.2], [46.8, -28.6], [53, -28], [54, -22.4], [57.2, -22.6], [57.6, -19.6], [61.2, -19.4], [61.4, -3.4], [58.2, -3.2], [57.8, -0.6], [55.4, 0.4], [51.4, 6.4], [49.4, 16.4], [49.2, 24.4], [42.8, 24.2], [40.6, 22], [40.6, 16.6], [42.9, 16.2], [42.9, -0.8], [40, -1.2]], 0.5, 3);
  add(plate(film, DOME.x0, DOME.x1, "pcb"), k); for (const x of [DOME.x0 + 0.03, DOME.x1 - 0.03]) add(plate(film.map(([y, z]) => [49 + (y - 49) * 0.96, -3 + (z + 3) * 0.97]), x - 0.012, x + 0.012, "copper", { density: 0.6 }), k);
  for (const [y, z, q, hole] of KEYS) { cut(X(BACK, BACK + 1.45, [y, z], hole, MG), r); add(p.cone([BACK - 0.45, y, z], "x", [q - 0.4, q], 0.9, "rubber", rubber), k); add(X(BACK, DOME.x0 - 1.1, [y, z], q, "rubber", rubber), k); add(XT(BACK + WALL, BACK + WALL + 0.6, [y, z], q + 0.8, q - 0.3, "rubber", rubber), k); add(X(DOME.x0 - 1.1, DOME.x0 - 0.35, [y, z], 0.8, "rubber", rubber), k); dome(y, z, 1.6); }
  { const half = (s) => [[PAD[0] - s * 0.06, PAD[1] + 10.4], ...Array.from({ length: 25 }, (_, i) => { const a = Math.PI / 2 - (i / 24) * Math.PI; return [PAD[0] + s * Math.cos(a) * 10.4, PAD[1] + Math.sin(a) * 10.4]; }), [PAD[0] - s * 0.06, PAD[1] - 10.4]]; cut(plate(half(-1), BACK - 0.04, BACK + 1.44, MG), r); cut(plate(half(1), BACK + 0.76, BACK + 2.04, MG), r); } add(plate([disc(PAD, 10.3, 44), disc(PAD, 4, 24), ...[0, 1, 2, 3].map((i) => arcPlate(PAD, 4.6, 9.45, i * (Math.PI / 2) - 0.72, i * (Math.PI / 2) + 0.72))], BACK, BACK + 1.4, "plastic", { density: 1.3 }), k);
  for (let i = 0; i < 4; i++) add(plate(arcPlate(PAD, 4.75, 9.3, i * (Math.PI / 2) - 0.69, i * (Math.PI / 2) + 0.69), BACK - 0.6, BACK + 1.42, "rubber", rubber), k); add(XT(BACK + 1.42, BACK + 1.95, PAD, 9.6, 4.2, "plastic", { density: 1.3 }), k);
  add(X(BACK - 0.9, BACK + 1.7, PAD, 3.8, "rubber", rubber), k); add(X(BACK + 1.7, DOME.x0 - 0.35, PAD, 0.9, "plastic", { density: 1.3 }), k); dome(...PAD, 1.7);
  for (const [dy, dz] of [[6.9, 0], [-6.9, 0], [0, 6.9], [0, -6.9]]) { add(X(BACK + 1.7, DOME.x0 - 0.35, [PAD[0] + dy, PAD[1] + dz], 0.8, "plastic", { density: 1.3 }), k); dome(PAD[0] + dy, PAD[1] + dz, 1.6); }
  cut(X(BACK, BACK + 1.45, STICK, 3.95, MG), r); cut(XT(BACK, BACK + 0.35, STICK, 4.7, 3.95, MG), r); add(XT(BACK, BACK + WALL, STICK, 3.9, 2.65, "rubber", rubber), k);
  add(X(-44.3, -42.9, STICK, 1.95, "rubber", { density: 1.6 }), k); add(X(-42.9, -38.6, STICK, 0.9, "plastic", { density: 1.4 }), k); add(B(DOME.x0 - 0.9, DOME.x0, STICK[0] - 3.4, STICK[0] + 3.4, STICK[1] - 3.4, STICK[1] + 3.4, "steel", { hollow: 0.2 }), k); add(X(-38.6, DOME.x0 - 0.25, STICK, 2, "plastic", { density: 1.4 }), k); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; add(p.strip([[DOME.x0 - 0.5, STICK[0] + Math.cos(a) * 1.4, STICK[1] + Math.sin(a) * 1.4], [DOME.x0 - 0.6, STICK[0] + Math.cos(a) * 2.8, STICK[1] + Math.sin(a) * 2.8]], "x", 0.15, 0.7, "brass"), k); }
  for (const [y, z] of [[47.6, 14], [47.6, 12.6], [43.8, 13.8], [43.8, 12.4], [48.6, 3.6], [41, -4], [41, -5.4], [41, -16.6], [41, -18], [47, -24.4], [48.4, -24.4], [46.4, 21], [47.8, 21], [57.6, -19.4], [58.9, -19.4], [57.4, -2.6], [58.8, -2.6]]) many(p.smd([DOME.x0 - 0.2, y, z], [0.4, 0.5, 1], { material: "ceramic" }), k);
  add(X(-46.35, -44.6, [72.6, 21], 0.6, "crownglass"), k); add(X(-44.6, -43.45, [72.6, 21], 0.9, "plastic", { density: 1.2 }), k); add(B(-42, -41.6, 71.6, 73.6, 20, 22, "pcb"), k); add(B(-42.4, -42, 72.2, 73, 20.6, 21.4, "ceramic"), k);
}

export function tripod() {
  const t = P.tripod, x0 = -30, x1 = -20.4, z0 = FLOOR + 0.36, z1 = -32.1, spare = [[-28, -6.2], [-28.9, 6], [-21.5, -5.4], [-21.5, 5.4]], held = [[-24.3, -6.5], [-24.3, 8.7]], pins = [[-27.4, 9.2], [-21.6, 8.5]];
  add(floor([soft(x0, x1, -8.1, 10.9, 0.7), disc(FOOT, 3.9, 30), ...spare.map((q) => disc(q, 0.8, 12)), ...held.map((q) => disc(q, 0.85, 12))], z0, z1, "steel"), t);
  add(ZT(BASE + 0.1, -28.8, FOOT, 3.9, 3.25, "steel"), t); add(Z(-28.8, -28.2, FOOT, 3.9, "steel"), t); add(p.coil([...FOOT, -32], "z", 3.1, 5.6, 4.6, 0.32, "steel"), t);
  add(ZT(z1, z1 + 0.02, FOOT, 3.98, 3.9, "steel"), t);
  for (const q of held) { cut(Z(-32.1, -30.8, q, 0.75, MG), P.rearCover); screw([...q, z0 + 0.35], "z", 1.9, P.screwsRear, { headH: 0.4, headR: 1.35 }); }
  for (const q of pins) add(Z(z0 - 0.3, z1, q, 0.7, "steel"), t);
  for (const [y, z] of [[-14.77, 18.3], [14.61, 18.14], POSTS.f, POSTS.g, [-35.72, 18.38]]) screw([POCKET.x0, y, z], "x", y === -35.72 ? 3.4 : 4.4, P.screwsRear, { headH: 0.5, headR: 1.5 });
}
