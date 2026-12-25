import * as p from "../../kit/parts.mjs";
import { ABS, B, BACK, BASE, BOARD, FACE, FLOOR, GRIP, HOLES, HUMP_TOP, JACK, LAMP, MG, P, PILLARS, PLATE, POCKET, PORT, POSTS, RIM, SEAM, SHOULDER, SKIN, SKIRT, WALL, X, XT, Y, YT, Z, ZT, add, band, cut, disc, floor, many, plate, screw, slab, soft, wallY } from "./model.mjs";

const lerp = (a, b, t) => a + (b - a) * t;
const along = (table, h) => { let i = 0; while (i < table.length - 2 && h > table[i + 1][0]) i++; const [a, b] = [table[i], table[i + 1]], t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, k) => lerp(v, b[k + 1], t)); };
const even = (pts, n) => { const d = [0]; pts.slice(1).forEach((q, i) => d.push(d[i] + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]))); return Array.from({ length: n }, (_, k) => { const s = (k / (n - 1)) * d.at(-1); let i = 0; while (i < d.length - 2 && s > d[i + 1]) i++; const t = (s - d[i]) / (d[i + 1] - d[i] || 1); return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; }); };
const LOW = even([[-4.1, 47.3], [2.52, 51.2], [5, 52.15], [6.05, 53], [7.25, 53.9], [8.4, 55.1], [8.95, 55.9], [9.24, 56.9], [9.26, 58.3], [9.16, 59.94], [8.36, 62.2], [6.69, 65.2], [4.45, 69.7], [2.2, 72.1], [-0.23, 73.65], [-3.08, 74.8], [-6.65, 75.85], [-9.5, 76.4], [-14.3, GRIP]], 40);
const HIGH = even([[-4.1, 42.4], [-1.5, 43.4], [0.3, 44.4], [2, 46.1], [3.2, 48.3], [3.8, 50.8], [3.9, 53.3], [3.4, 55.8], [2.5, 57.8], [-1.2, 64.75], [-5, 71.7], [-6.3, 73.8], [-8.3, 75.3], [-10.4, 76.1], [-14.3, 76.75]], 40);
const NOSE = [[-34, 9.26], [5, 9.26], [8.8, 9.12], [12.5, 8.45], [16.2, 7.15], [19.9, 5.55], [23.6, 4.35], [SEAM, 3.9]];
const FOOT = [[-34, 48.05], [8, 48.05], [10, 47.9], [13, 47], [15, 46.25], [17.5, 45.3], [20, 44.6], [22.5, 43.7], [25, 43.1], [SEAM, 42.8]];
export const gripAt = (h) => { const t = (9.26 - along(NOSE, h)[0]) / 5.36, path = LOW.map((q, i) => [lerp(q[0], HIGH[i][0], t), lerp(q[1], HIGH[i][1], t)]), shift = along(FOOT, h)[0] - path[0][1]; return path.map(([x, y], i) => [x, y + shift * Math.max(0, 1 - i / 9)]); };
export const gripEdge = (h) => gripAt(h)[0][1];
const within = (poly, x, y) => { let on = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (poly[i][1] > y !== poly[j][1] > y && x < ((poly[j][0] - poly[i][0]) * (y - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0]) on = !on; return on; };
const inward = (pts, t) => pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - ((b[1] - a[1]) / l) * t, q[1] + ((b[0] - a[0]) / l) * t]; });
const MID = [-13, 58, -2];
const skinOf = (offset) => {
  const levels = Array.from({ length: 512 }, (_, i) => [[-60, 20], ...inward([[FACE, 20], ...gripAt(-34 + i / 8)], offset), [-60, GRIP - offset]]);
  return ([dx, dy, dz]) => { let lo = 0, hi = 70; for (let k = 0; k < 24; k++) { const r = (lo + hi) / 2, h = MID[2] + dz * r, at = levels[Math.max(0, Math.min(495, Math.round((h + 34) * 8)))]; if (within(at, MID[0] + dx * r, MID[1] - dy * r)) lo = r; else hi = r; } return Math.round(lo * 1000) / 1000; };
};
const bite = (poly, [cy, cz], r) => { const near = ([y, z]) => Math.hypot(y - cy, z - cz) < r, n = poly.length, from = poly.findIndex((q, i) => near(q) && !near(poly[(i + n - 1) % n])); if (from < 0) return poly; const ring = Array.from({ length: n }, (_, i) => poly[(from + i) % n]), end = ring.findIndex((q) => !near(q)), a = Math.atan2(ring[n - 1][1] - cz, ring[n - 1][0] - cy), b = Math.atan2(ring[end][1] - cz, ring[end][0] - cy), turn = (s) => { let w = b - a; while (s > 0 && w < 0) w += 2 * Math.PI; while (s < 0 && w > 0) w -= 2 * Math.PI; return Array.from({ length: 15 }, (_, i) => [cy + Math.cos(a + (w * i) / 14) * r, cz + Math.sin(a + (w * i) / 14) * r]); }, one = turn(1), two = turn(-1), mid = one[7]; return [...ring.slice(end), ...(within(ring, mid[0], mid[1]) ? one : two)]; };
export const gripShells = () => [[P.skin, 0, 0.8, "rubber", { density: 2 }, -31.3], [P.front, 1.05, 0.55, MG, {}, -31.3]].map(([part, offset, wall, m, e, low]) => {
  const edge = [27.7, 22, 16, 10, 0, low].map((h) => [-(gripEdge(h) - 1.2), -h]);
  return { ...p.shell({ radial: { ...p.radial([MID[0], -MID[1], MID[2]], skinOf(offset), 150), fillet: 0.2 }, front: { outline: [...edge, [-GRIP - 0.5, -low], [-GRIP - 0.5, -SEAM]], depth: 24.2, from: -14.2, trim: true, smooth: false } }, wall, m, e), part: part.id, label: part.label };
});

const PORT_CORNER = [[-9.6, -52.34], [-8.5, -51.75], [-7.3, -51.15], [-6.1, -50.15], [-4.95, -48.55], [-4.45, -47.5], [-4.15, -46.2], [FACE, -45.2]];
export const FRONT_SCREWS = [[-19.1, -27, 3.7], [-30.7, -27, 3.1], [22, -27, 4.4], [-36.5, 25.9, 3.2]];
export const RELEASE = [26.5, -22.9], MODE = [-38.6, -21.2], FN2 = [34.1, 20.3], SYNC = [-40.9, 18.8];
const THROAT = 22.4, COLLAR = -1.25, f = P.front;
export const SURROUND = [[-4.1, 31.02], [-2.41, 30.6], [COLLAR, 29.62]];
export function frontCasting() {
  const edge = [27.7, 22, 16, 10, 0, SKIRT].map((h) => [gripEdge(h) - 1.2, h]);
  add(plate([[[-45.6, SKIRT], [-45.6, SEAM], ...edge], disc([0, 0], 30.4, 72), disc(MODE, 1.3, 16), disc(SYNC, 3.1, 20), disc(FN2, 4.1, 20), disc(RELEASE, 3.6, 20)], SKIN, -4.9, MG), f);
  add(floor(band(inward(PORT_CORNER, 0.8), 1.5), SKIRT, SEAM, MG), f); add(floor(band(inward(PORT_CORNER, 2.3), 0.9), FLOOR + 0.1, SKIRT, MG), f); add(B(-7.4, SKIN, -45.6, 31.9, FLOOR + 0.1, SKIRT + 0.1, MG), f); add(B(-6.5, SKIN, 31.8, 47.6, FLOOR + 0.1, SKIRT + 0.1, MG), f); add(B(-11.3, -9.7, PORT + 1.35, PORT + 2.6, SKIRT, SEAM, MG), f);
  add(floor(band(inward(gripAt(-32), 1.4), 1.1), FLOOR + 0.1, SKIRT + 0.1, MG), f);
  add(B(-14.2, -12.8, GRIP - 3.2, GRIP - 2, FLOOR, SEAM, MG), f);
  add(B(-9.6, SKIN, -45.6, 23, FLOOR, FLOOR + 1.3, MG), f); add(B(-6.5, SKIN, 23, 47, FLOOR, FLOOR + 1.3, MG), f);
  many(p.turned("x", [[-6.4, 30.1], [-6.4, 31.05], ...SURROUND, [COLLAR, 27.35], [-2.2, 27.35], [-2.2, 28.9], [-3, 29.5], [-4.2, 30.1]], MG), f);
  add(XT(-2.9, -1.8, [0, 0], 27.4, THROAT, MG), f); add(XT(-6.4, -2.9, [0, 0], THROAT + 0.7, THROAT, MG), f);
  add(XT(-8.3, -6.4, [0, 0], THROAT + 0.7, THROAT, MG), f);
  for (const d of [14, 32, 58, 78, 102, 148, 166, 194, 212, 236, 262, 318, 344]) { const a = (d * Math.PI) / 180, on = (r) => [-7.35, Math.cos(a) * r, Math.sin(a) * r]; add(p.strip([on(THROAT + 0.5), on(Math.abs(Math.sin(a)) > 0.8 ? 26.4 : 30.6)], "x", 1.9, 0.9, MG), f); }
  for (const [y0, z0, y1, z1, deep] of [[-45, 10, -31, 10, 3.1], [-45, -10.5, -31, -10.5, 3.1], [-35.6, 26.6, -35.6, 10, 3.1], [-45, -30.6, -30, -30.6, 3.1], [33.6, 16.4, 33.6, -31, 0.5], [44, 11, 44, -31, 0.5], [33.6, 1, 44, 1, 0.5], [33.6, -16, 44, -16, 0.5], [-47, -4, -44.6, -4, 3.1]]) { const x = SKIN - deep / 2; add(p.strip([[x, y0, z0], [x, y1, z1]], "x", deep, 1.1, MG), f); }
  for (const z of [-22, -6, 10]) add(floor(band(inward(gripAt(z), 2.1).slice(8, 34), 3.2), z, z + 1.1, MG), f);
  add(ZT(FLOOR, -26.6, [1.5, 57.2], 2.3, 0.75, MG), f);
  add(B(3.5, 6.9, 56.6, 57.8, FLOOR, -28, MG), f);
  add(B(-6.7, -3.4, 55, 70.6, -32.3, -31.2, MG), f); add(B(-9.6, -6.7, 70.8, 73.4, -32.3, -31.2, MG), f); add(floor(band(inward(gripAt(-31), 2.3).slice(22), 2.6), -32.3, -31.2, MG), f);
  const LEDGE = { x0: -5.8, x1: -5.6 };
  add(B(-9.6, -6.6, -48, -45.5, 22.6, 25.4, MG), f);
  add(plate([[-45.8, 26.4], [-45.8, 35.4], [LAMP[0] - 3.2, 35.4], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i / 12) * Math.PI; return [LAMP[0] + Math.cos(a) * 3.2, LAMP[1] + Math.sin(a) * 3.2]; }), [LAMP[0] + 3.2, 35.4], [41, 35.4], [41, 33], [42, 33], [42, 26.4]], LEDGE.x0 - 0.5, LEDGE.x1, MG), f);
  add(floor(band(inward(gripAt(26), 1.7).slice(8, 36), 1.3), 21.6, 27.9, MG), f); add(B(-7.2, -5.8, 67, 70, 26.4, 33.4, MG), f); add(B(-7.2, -5.8, 58.6, 67.1, 26.4, 27.95, MG), f);
  for (const y of [-45, -38, -30, 28.4, 37]) add(B(-9.6, LEDGE.x0, y - 0.6, y + 0.6, 26.5, 34.6, MG), f);
  for (const [i, [y, z]] of PILLARS.entries()) {
    add(XT(PLATE.x1 + 1, z > 27 ? LEDGE.x0 : z < 0 ? -9.4 : SKIN, [y, z], 2.8, 0.7, MG), f);
    add(XT(PLATE.x1, PLATE.x1 + 4, [y, z], 1.6, 0.7, "steel"), f);
    if (z < 0) add(B(-9.6, SKIN, y - 1.4, y + 1.4, FLOOR + 1.2, z + 1, MG), f);
    if (i === 1) add(B(-9.6, SKIN, y - 0.6, y + 0.6, 22, 24, MG), f);
  }
  for (const [y, z] of [[24.8, 31], [-24.5, 25.8], [0.8, -30.4]]) add(X(PLATE.x1, PLATE.x1 + 2.4, [y, z], 0.55, MG), f);
  add(plate([disc([22.28, 30.96], 4.2, 36).map(([y, z]) => [y, Math.min(z, 33.8)]), disc([22.28, 30.96], 2.8, 24)], -11.4, -7.6, MG), f);
  add(B(-18, SKIN, 12, 21, -32.5, -31.2, MG), f);
  add(ZT(-31.3, FLOOR + 5, [-11.2, 15.6], 2.2, 0.7, MG), f);
  cut(Z(-32.48, -31.25, [-11.2, 15.6], 0.8, MG), f);
  add(B(-9.6, SKIN, 12.6, 20.4, -31.3, FLOOR + 6, MG), f);
  for (const [y, z, long] of FRONT_SCREWS) { add(XT(-5.87 - long + 0.2, SKIN - 0.45, [y, z], 1.6, 0.68, MG), f); add(XT(SKIN - 0.45, SKIN, [y, z], 1.8, 1.38, MG), f); cut(X(SKIN, -4.9, [y, z], 1.38, MG), f); screw([-5.87, y, z], [-1, 0, 0], long, P.screwsFront, { headR: 1.3, headH: 0.48, shankR: 0.66 }); }
  for (const [y, z] of [[-33.8, 14.8], [-42.6, 2.5]]) add(XT(JACK.x1, SKIN, [y, z], 1.9, 0.7, MG), f);
  add(XT(BOARD.x1, -26.3, HOLES.c, 1.9, 0.7, MG), f);
  add(B(BOARD.x1, -29.2, -46.4, -42.2, -29, -25.4, "steel"), f);
  cut(X(BOARD.x1, -29.2, HOLES.c, 0.9, "steel"), f);
  add(B(-33.4, -26, -49.6, -45.2, FLOOR + 0.05, FLOOR + 1.6, MG), f);
  add(B(-29.2, -26.3, -45.4, -42.4, FLOOR + 1.5, -28.4, MG), f);
  add(B(-26, -9.4, -49.6, -47.6, FLOOR + 0.05, FLOOR + 1.6, MG), f);
  cut(Z(FLOOR, FLOOR + 1.6, [-27.8, -46.8], 0.75, MG), f);
  for (const [y, z] of [[32.2, -18], [32.2, 14.4]]) add(XT(-7.7, SKIN, [y, z], 1.4, 0.65, MG), f);
  for (const x of [-10.6, -13]) add(B(x - 0.5, x + 0.5, -50.1, -48.5, -20, -18.9, MG), f);
  add(wallY([[-24.8, -20.4], [-24.8, 0], [-13.4, 0], [-13.4, -20.4]], -45.65, -44.9, MG), f); for (const [z0, z1] of [[-8.4, 13], [-31.2, -20.8]]) add(floor([[-9.1, -48.4], [-8.5, -48], [-7.8, -46.9], [-7.6, -45.4], [-8.45, -45.4], [-8.45, -47]], z0, z1, MG), f); add(wallY([[[-31.1, 2.3], [-19, 2.3], [-19, -5], [-11.4, -5], [-11.4, 27.5], [-31.1, 27.5]], disc([-22.9, 20.55], 3.1, 20), disc([-27.7, 9.15], 2.5, 20), disc([-28.9, 25.2], 1.6, 14)], -51.1, -49.4, MG), f);
  for (const [z0, z1] of [[-8.4, 27], [-31.2, -20.8]]) add(floor([[-13.3, -49.35], [-10.4, -49.35], [-9.1, -48.4], [-8.45, -47], [-8.45, -44.2], [-13.3, -44.2]], z0, z1, MG), f);

  for (const [h, z0, z1, deep] of [[2, -31.1, 10, 2.5], [15, 10, 17, 2], [24, 17, 24, 1.5]]) add(floor(band(inward(gripAt(h), 1.75).filter(([x]) => x < -5.4 && x > -9.4), deep), z0, z1, MG), f); add(floor(band(inward(gripAt(2), 1.75).filter(([x]) => x < -9), 1.2), -30.4, 24, MG), f); add(B(-6.2, -2.5, 69.6, 70.9, -15, 8, MG), f);
  for (const [z0, z1] of [[-31.2, -21], [-15, 9]]) add(floor([[-15, 27.4], [-9.4, 28.2], [-7.9, 30.6], [-7.9, 32.4], [-10.4, 32.4], [-12.85, 29.8], [-15, 27.5]], z0, z1, MG), f);
  const k = P.skin, hide = { density: 1.1 }, side = (s, far) => [[s * 2.6, -31.3], ...far.map((q) => [s * q[0], q[1]]), [s * 15.4, 27.6], ...Array.from({ length: 73 }, (_, i) => { const a = 1.06 - (i / 72) * 2.55; return [s * Math.cos(a) * 31.4, Math.sin(a) * 31.4]; })];
  add(plate([side(-1, [[46, -31.3], [46, 27.6]]), disc(MODE, 6.6, 28), disc(SYNC, 4.4, 24)], -4.9, FACE, "rubber", hide), k);
  add(plate([bite(side(1, [0, 10, 16, 22, 27.6].map((h) => [gripEdge(h) - 0.6, h]).reduce((a, q) => [...a, q], [[gripEdge(-31) - 0.6, -31.3]])), RELEASE, 5.9), disc(FN2, 4.1, 24)], -4.9, FACE, "rubber", hide), k);
  add(floor(band(PORT_CORNER, 0.8), -31.3, 27.6, "rubber", hide), k);
}

const REAR = -35;
export function socketFrame() {
  const j = P.jacks, stiff = { density: 1.8 };
  add(plate([[[-51.15, 25.7], [-49.2, 25.7], [-49.2, 27.3], [-46.1, 27.3], [-46.1, 8.7], [-44.9, 8.2], [-44.9, 1.3], [-46.5, 0.9], [-46.7, -23.4], [-48.3, -23.4], [-48.5, SKIRT], [-51.15, SKIRT]], soft(-47.7, -46.2, 2.4, 7.3, 0.2)], REAR + 0.4, -31.15, "plastic", stiff), j);
  add(plate([[-49.9, 27.2], [-48.5, 27.2], [-48.7, SKIRT + 0.1], [-50.1, SKIRT + 0.1]], REAR - 0.2, REAR + 0.4, "foam", { density: 4 }), P.rearCover);
  add(wallY([[[-31.2, FLOOR + 1.2], [-24.4, FLOOR + 1.2], [-24.4, 3], [-17.1, 3], [-17.1, SEAM - 0.4], [-31.2, SEAM - 0.4]], soft(-25.1, -20.7, 18.35, 22.75, 0.1, 2), soft(-29.65, -25.75, 7.2, 11.1, 0.1, 2), soft(-31, -25.8, -10.4, 0.1, 0.8), soft(-31, -26, -23.2, -15.5, 0.8)], -49.35, -48.5, "plastic", ABS), j);
  for (const [x0, x1, y1] of [[-22.7, -21.6, -45.1], [-17.9, -17.2, -47]]) add(B(x0, x1, -48.5, y1, x0 < -20 ? 3.1 : 3.1, 17.4, "plastic", stiff), j);
}

export function sideWalls() {
  const s = P.sideWalls, hide = { density: 1.2 }, BEND = -32.85, bent = [[BEND, -52.42], [-33.7, -52.13], [-34.84, -51.81], [REAR, -51.74]], all = [[BEND, SKIRT], [-9.7, SKIRT], [-9.7, SEAM], [BEND, SEAM]], frame = [[BEND, SKIRT], [-19.3, SKIRT], [-19.3, 2.3], [-11.5, 2.3], [-11.5, SEAM - 0.3], [BEND, SEAM - 0.3]];
  add(floor(band(bent, -0.8), SKIRT, SEAM, "rubber", hide), s); add(floor(band(inward(bent, -0.8), -0.45), SKIRT, SEAM - 0.3, "plastic", ABS), s);
  const upper = soft(-32.6, -11.6, 3.2, 27, 1.4), lower = soft(-32.6, -19.5, -30.5, 2, 1.4), slots = [-12.9, -15.8].map((x) => soft(x - 0.62, x + 0.62, -14.62, -10.92, 0.6));
  add(wallY([all, upper, lower, ...slots], PORT, PORT + 0.8, "rubber", hide), s); add(wallY([frame, upper, lower], PORT + 0.8, PORT + 1.25, "plastic", ABS), s);
  add(wallY([[[-19.2, SKIRT + 0.05], [-9.7, SKIRT + 0.05], [-9.7, 27.6], [-11.4, 27.6], [-11.4, 2.2], [-19.2, 2.2]], ...slots], PORT + 0.85, PORT + 1.3, MG), P.front); add(wallY([[[-18.9, SKIRT + 0.05], [-11.4, SKIRT + 0.05], [-11.4, -5.1], [-18.9, -5.1]], disc([-14.35, -12.8], 2.7, 24)], -51.1, -49.8, MG), P.front);
  add(wallY(soft(-32.5, -11.7, 3.3, 26.9, 1.3), PORT, PORT + 0.9, "rubber", { density: 1.2 }), s);
  add(wallY(soft(-32.5, -19.6, -30.4, 1.9, 1.3), PORT, PORT + 0.9, "rubber", { density: 1.2 }), s);
  add(wallY(soft(-31.4, -13, 4.4, 25.8, 1), PORT + 0.9, PORT + 1.3, "plastic", ABS), s);
  add(wallY(soft(-31.4, -20.6, -29.2, 0.8, 1), PORT + 0.9, PORT + 1.3, "plastic", ABS), s);
  for (const [at, r] of [[[-22.9, 20.55], 2.7], [[-27.7, 9.15], 2]]) add(YT(PORT + 1.3, PORT + 3, at, r, r - 0.6, "rubber", { density: 1.3 }), s);
  screw([-28.9, PORT + 1.9, 25.2], [0, 1, 0], 2.4, s, { headR: 1.4, headH: 0.5 });

  add(B(-29.4, -14.2, GRIP - 1.2, GRIP, -31.1, 26.9, "plastic", ABS), s);
  add(B(-29.4, -14.2, GRIP - 1.2, GRIP - 0.05, 26.95, SEAM, MG), s);
  const curve = [[-29.4, GRIP], [-31.6, 76.56], [RIM, 76.32], [-35.6, 76.04], [-37.2, 75.6], [-38.5, 74.95]];
  add(floor(band(curve, 1.2), -31.1, 26.9, "plastic", ABS), s);
  add(B(-29.4, -14.9, GRIP - 2, GRIP - 1.2, -30.4, 26.2, "plastic", ABS), s);
  add(Z(-30, 26, [-15.4, GRIP - 2.6], 0.6, "steel"), s);
  for (const z of [-28, 22]) many(p.spring([-15.4, GRIP - 2.6, z], "z", 1, 5, 7, 0.16), s);
  add(B(-27.6, -21, 73.6, GRIP - 2, -11.4, -2.8, "plastic", ABS), s);
  for (const z of [22.2, -27.4]) screw([-23.6, GRIP - 2, z], [0, 1, 0], 1.8, s, { headR: 1.4, headH: 0.5 });
  const bay = [[-34.4, -31.6], [-9.6, -31.6], [-9.6, 26.4], [-34.4, 26.4]];
  add(wallY([bay, soft(-35.7, -32.6, -0.6, 24.3, 0.5).map(([x, z]) => [Math.max(x, -34.3), z]), soft(-35.7, -32.6, -29.4, -4.4, 0.5).map(([x, z]) => [Math.max(x, -34.3), z])], 72.45, 73.2, "plastic", ABS), s);
  add(wallY([[[-32.7, -30.4], [-21.2, -30.4], [-21.2, -13.6], [-14.8, -12], [-14.8, 25.2], [-32.7, 25.2]], soft(-31, -26, 14.8, 18, 0.6), soft(-31, -26.4, -23.2, -20, 0.6)], 72.1, 72.45, "steel"), s);
  for (const z of [-31.6, 25.4]) add(B(-34, -14.6, 73.2, GRIP - 2, z, z + 1, "plastic", ABS), s);
  add(B(-10.6, -9.6, 72.1, 73.7, -31.6, 26.4, "plastic", ABS), s);
  add(floor(soft(-29.4, -23, 71.3, 74.6, 0.8), 26.4, 29.5, "plastic", { density: 1.35 }), s); add(floor(soft(-23.4, -14.2, 71.3, 73.7, 0.8), 26.4, 28.5, "plastic", { density: 1.35 }), s); add(B(-31.6, -29.2, 72.1, 73.6, 24.4, 28.6, "plastic", ABS), s); add(B(-31.2, -30.4, 70, 71.6, 24, 29.5, "steel"), s); add(B(-31.2, -30.4, 71.6, 72.1, 24.2, 26.2, "steel"), s);
}

export const LEAN = 0.405;
const rearSlope = (h) => -35.2 - (SHOULDER - h) * LEAN;
const RIM_TOP = { port: [[-35.2, -44.2], [-35, -46], [-34.4, -48], [-33.2, -50], [-31.6, -51.4], [-30, -52.1], [-28, -52.38], [-25.5, -52.42]], grip: [[-25.5, 76.6], [-28, 76.52], [-30, 76.15], [-31.6, 75.3], [-33.2, 73.8], [-34.4, 72], [-35.05, 70], [-35.2, 68.2]] };
const RIM_LOW = { port: [[-39.25, -43.8], [-39.15, -45.8], [-38.65, -47.9], [-37.5, -50.05], [-35.65, -51.52], [-33.2, -52.26], [-30.5, -52.4], [-25.5, -52.45]], grip: [[-25.5, 76.65], [-30.5, 76.6], [-33, 76.28], [-35.2, 75.5], [-36.9, 74.1], [-38.2, 72.3], [-39, 70.2], [-39.25, 68]] };
const FORE = [[-10.9, -52.42], [-9.7, -52.32], [-8.5, -51.85], [-7.3, -51.17], [-6.15, -50.15], [-4.95, -48.55], [-4.5, -47.55], [-4.2, -46.25], [-4.17, -43.7], [-4.2, 42.4], [-1.5, 43.4], [0.3, 44.4], [2, 46.1], [3.2, 48.3], [3.8, 50.8], [3.9, 53.3], [3.4, 55.8], [2.5, 57.8], [-1.2, 64.75], [-5, 71.8], [-6.2, 73.9], [-7.35, 74.95], [-8.54, 75.62], [-9.7, 76.12], [-10.9, 76.42], [-12.1, 76.6]];
const corner = (side, h) => RIM_TOP[side].map((q, i) => q.map((v, k) => lerp(v, RIM_LOW[side][i][k], (SHOULDER - h) / (SHOULDER - SEAM))));
export const topPlan = [...corner("port", SEAM), ...FORE, ...corner("grip", SEAM)];
export const INNER = SHOULDER - WALL, SX = [-42.2, -22.1], SHOE = 53.3;
export const HUMP = [[23.3, INNER - 0.1], [23.3, 41.6], [22.6, 42.2], [19.7, 46.3], [12.95, HUMP_TOP]];
export const facet = (sy, h) => { const y = 22.6 - ((h - 42.2) * 2.9) / 4.1, hi = 19.7 - ((h - 46.3) * 6.75) / 9.35; return sy * (h > 46.3 ? hi : y); };
const tilt = (sy) => { const n = Math.hypot(9.35, 6.75); return [0, (sy * 9.35) / n, 6.75 / n]; };
export const onFacet = (sy, x, h) => { const y = facet(sy, h), n = tilt(sy); return { at: (d) => [x, y + n[1] * d, h + n[2] * d], n }; };
export const slopeCut = (y, h, wide, tall, ring) => { const n = Math.hypot(LEAN, 1), out = [-1 / n, 0, LEAN / n], x = rearSlope(h), at = [x - out[0] * 0.73, y, h - out[2] * 0.73]; cut(ring ? { kind: "cyl", at, axis: out, r: wide / 2, length: 1.44, material: MG } : { ...p.box(at, [1.44, wide, tall], MG), u: out, v: [0, 1, 0] }, P.top); return { x, out }; };
export const boss = (x, y, z0, r = 1.6) => add(ZT(z0, INNER, [x, y], r, 0.7, MG), P.top);
export const through = (x, y, r) => cut(Z(INNER, SHOULDER, [x, y], r, MG), P.top);
const wallCut = ([x0, h0], [x1, h1], y0, y1) => { const l = Math.hypot(x1 - x0, h1 - h0), u = [(x1 - x0) / l, 0, (h1 - h0) / l]; let n = [-u[2], 0, u[0]]; if (n[0] * (x0 + 20) + n[2] * (h0 - 20) < 0) n = n.map((v) => -v); const at = [(x0 + x1) / 2 - n[0] * 0.7, (y0 + y1) / 2, (h0 + h1) / 2 - n[2] * 0.7]; cut({ ...p.box(at, [1.5, y1 - y0, l], MG), u: n, v: [0, 1, 0] }, P.top); };

export function topCover() {
  const t = P.top;
  const bay = (x, lip) => [[x, 15.6], [-33.6 + lip, 15.6], [-33.6 + lip, 21.8], [-5.6, 21.8], [-5.6, -21.8], [-33.6 + lip, -21.8], [-33.6 + lip, -17.8], [x, -17.8]], lid = (h, d) => { const run = inward([...corner("port", h), ...FORE, ...corner("grip", h)], d); return [...run, ...bay(run.at(-1)[0], 0)]; };
  add(floor(lid(SHOULDER, 0.22), SHOULDER - 0.2, SHOULDER, MG), t); add(floor(lid(SHOULDER - 0.35, 0.08), SHOULDER - 0.5, SHOULDER - 0.2, MG), t); add(floor(lid(SHOULDER - 0.9, 0), INNER, SHOULDER - 0.5, MG), t);
  add(floor(band([[-25.5, -52.43], ...FORE, [-25.5, 76.62]], WALL), SEAM, INNER, MG), t);
  for (let i = 0; i < 16; i++) { const h = SEAM + ((i + 0.5) * (INNER - SEAM)) / 16, z0 = SEAM + (i * (INNER - SEAM)) / 16; for (const path of [[...corner("grip", h), [rearSlope(h), 15.6]], [[rearSlope(h), -15.6], ...corner("port", h)]]) add(floor(band(path, WALL * 1.12), z0, z0 + (INNER - SEAM) / 16, MG), t); }
  add(p.shell({
    front: { outline: [...HUMP.map(([y, h]) => [y, -h]), ...HUMP.slice().reverse().map(([y, h]) => [-y, -h])], depth: 40.58, from: -43.2, fillet: 0.6, smooth: false },
    side: { outline: [[-2.62, -HUMP[0][1]], [-2.8, -46.2], [-20.1, -HUMP_TOP], [-39.5, -HUMP_TOP], [-42.6, -52.9], [-43.2, -45], [-43.2, -HUMP[0][1]]], depth: 46.6, from: -23.3, fillet: 0.6, smooth: false },
    top: { outline: [[-43.2, -20.95], [-43.2, 20.85], [-41.05, 23.3], [-2.62, 23.3], [-2.62, -23.3], [-41.1, -23.3]], depth: HUMP_TOP - HUMP[0][1], from: HUMP[0][1], fillet: 0.6, smooth: false },
  }, WALL, MG, { open: ["-z"] }), t);
  add(slab("side", [[-4.17, -31.2], [-2.62, -34.2], [-2.62, -INNER], [-4.17, -INNER]], -23.3, 23.3, MG), t);
  for (const y of [-14, 0, 14]) add(p.strip([[-5, y, 44.6], [-19.6, y, 52.6]], "y", 1.2, 1.6, MG), t);
  for (const sy of [-1, 1]) add(p.strip([[-8, sy * 20.8, 41.4], [-36, sy * 20.8, 41.4]], "z", 3, 1.2, MG), t);
  cut(B(SX[0] + 2.7, SX[1], -10.8, 10.8, HUMP_TOP - WALL, HUMP_TOP + 0.08, MG), t);
  add(B(SX[0] + 1, SX[1] + 0.6, -11.6, 11.6, SHOE - 1.3, SHOE, MG), t);
  for (const sy of [-1, 1]) add(B(SX[0] + 1.6, SX[1], sy * 10.8, sy * 11.8, SHOE - 0.1, HUMP_TOP - WALL + 0.1, MG), t);
  add(B(SX[1], SX[1] + 0.8, -11.8, 11.8, SHOE - 0.1, HUMP_TOP - WALL + 0.1, MG), t);
  wallCut([-43.2, 45], [-42.92, 48.7], -15.1, 15.1); wallCut([-43.2, 35.9], [-43.2, 45], -15.1, 15.1); wallCut([-42.55, 52.95], [-39.5, 55.75], -10.8, 10.8);
  add(plate(Array.from({ length: 17 }, (_, i) => { const a = Math.acos(SEAM / 31.2) * (1 - i / 8); return [Math.sin(a) * 31.2, Math.cos(a) * 31.2]; }), -4.17 - WALL, -4.17, MG, { density: -1 }), t);
  cut(X(-4.17 - WALL, -4.17, LAMP, 2.98, MG), t);
  add(X(-5.2, -4.1, LAMP, 1.35, "crownglass"), t);
  add(XT(-7.4, FACE, LAMP, 2.95, 1.4, "plastic", { density: 1.3 }), t);
  add(X(-7.4, -5.2, LAMP, 1.4, "plastic", { density: 1.2 }), t);
  for (const [y, sy] of [[33.4, 1], [-35.4, -1]]) for (let h = SHOULDER; h < 46.3; h += 0.7) { const mid = h + 0.35, face = mid < 41.6 ? 23.3 : mid < 42.2 ? 23 : 22.6 - ((mid - 42.2) * 2.9) / 4.1, rr = 13.1, half = (q) => Math.sqrt(Math.max(0, rr * rr - (Math.abs(y) - q) ** 2)), ys = [0, 1, 2, 3, 4, 5].map((q) => face - 1.75 + q * 0.375); if (half(ys[5]) < 0.6) continue; add(floor([...ys.map((q) => [-20.4 - half(q), sy * q]), ...ys.slice().reverse().map((q) => [-20.4 + half(q), sy * q])], h - 0.06, h + 0.76, MG, { density: -1 }), t); }
  for (const sy of [-1, 1]) {
    const y = sy < 0 ? PORT : GRIP, inn = sy < 0 ? PORT + WALL : GRIP - WALL, lug = sy < 0 ? -16.3 : -16.14, hole = [sy > 0 ? 79.2 : -54.96, 32.47];
    { const eye = [[76.2, 28.81], [77.74, 28.81], [78.95, 28.95], [80.15, 29.37], [81.04, 30.18], [81.72, 31.38], [81.94, 32.47], [81.72, 33.6], [80.98, 34.9], [80.2, 35.5], [79.1, 35.98], [77.74, 36.13], [76.2, 36.13]].map(([q, z]) => [sy > 0 ? q : 24.24 - q, z]); add(plate([eye, disc(hole, 1.35, 18)], lug - 1.42, lug + 1.42, "steel"), t); for (const s of [-1, 1]) add(XT(...[lug + s * 1.42, lug + s * 1.62].sort((a, b) => a - b), hole, 1.8, 1.35, "steel"), t); for (const [a, b, wide, z0, z1] of [[0.02, 0.6, 1.95, 28.9, 36.05], [0.6, 1.1, 1.68, 29, 35.9]]) for (const s of [-1, 1]) add(B(...[lug + s * 1.42, lug + s * wide].sort((a, b) => a - b), ...[y + sy * a, y + sy * b].sort((a, b) => a - b), z0, z1, "steel"), t); }
    const face = sy < 0 ? -49.7 : 74.05, back = face + sy * 0.5, wall = sy < 0 ? inn : 74.8, xs = sy < 0 ? [-27.2, -9.3] : [-22.6, -9.6];
    add(B(...xs, face, back, 28.8, 35.7, "steel"), t); add(B(-18.2, -14.2, back, wall + sy * 0.2, 29.6, 35.2, "steel"), t);
    for (const x of [xs[0] + 1.8, xs[1] - 1.8]) { cut(Y(face, back, [x, 32], 0.75, "steel"), t); add(YT(back, wall + sy * 0.2, [x, 32], 1.6, 0.7, MG), t); screw([x, face, 32], [0, sy, 0], 1, P.screwsTop, { headH: 0.6, headR: 1.3 }); }
    add(Y(inn - sy * 0.6, y + sy * 0.02, [lug, 32.5], 2, "steel"), t);
  }
  for (const [y, r] of [[ISO_Y, 11.4], [SS_Y, 11.4], [63.7, 9.6]]) for (const [rr, w] of [[r, 0.8], [r - 5, 0.7]]) add(ZT(INNER - 0.7, INNER + 0.02, [y === 63.7 ? -23.4 : -20.45, y], rr, rr - w, MG), t);
  add(plate([[[-45.6, 28.6], [-45.6, 24.5], [-41, 24.5], [-39.4, 23.2], [-37.7, 22.4], [-37.7, 17.6], [-36.7, 16.6], [-34.7, 16.6], [-33.7, 17.6], [-33.7, 23.4], [-32.4, 24.6], [-32.4, 28.6]], disc([-35.7, 18.4], 0.95, 14)], -34.1, -33.5, "steel"), t); add(B(-37.6, -33.5, -38.3, -33.4, 28.1, 28.9, "steel"), t);
  for (const [x, y, z] of [[-36.8, 57.05, 23.9]]) { const top = SEAM + 1.2; add(B(x - 0.5, x + 0.5, y - 2.2, y + 2.2, z - 2.2, top, "steel"), t); cut(X(x - 0.5, x + 0.5, [y, z], 0.95, "steel"), t); add(B(x - 0.5, x < -35 ? rearSlope(top) + 1.6 : -34.6, y - 2.5, y + 2.5, top - 0.1, top + 0.9, "steel"), t); if (x > -35) add(B(-37.4, -34.4, y - 2.5, y + 2.5, top - 0.1, top + 0.9, "steel"), t); }
  add(floor([[-38.1, 54.9], [-38.1, 62.1], [-38.4, 64], [-37, 66], [-36.35, 64.5], [-36, 63], [-36.1, 54.8]], 28, 29.4, "steel"), t);
  add(B(-9, -8.55, 62.7, 69.6, 29.6, 32.4, "steel"), t); add(B(-8.2, -7.85, 65.5, 69.6, 29.6, 32.4, "steel"), t); add(B(-10.4, -10.1, 59.8, 69.6, 31.1, 32.4, "steel"), t); add(floor([[-10.4, 66], [-7.85, 66], [-7.85, 69.6], [-9.7, 69.6], [-9.7, 74.1], [-10.4, 74.1]], 32.4, 32.9, "steel"), t);
  add(B(-38.4, -37.6, 33.6, 38.2, 22.4, SEAM + 0.6, MG), t); cut(X(-38.4, -37.6, [35.95, 24.7], 0.9, MG), t);
  screw([-38.4, 35.95, 24.7], "x", 2.6, P.screwsTop, { headR: 1.6, headH: 0.6 });
  { const seam = [[rearSlope(SEAM), -15.8], ...topPlan, [rearSlope(SEAM), 15.8]]; add(floor([...inward(seam, 0.25), ...inward(seam, 1.15).reverse()], SEAM, SEAM + 0.4, "foam", { density: 6 }), t); }
}
const ISO_Y = -35.4, SS_Y = 33.4;

const G = gripAt(-32), GIN = inward(G, 1), DEEP = [[0, 0.8], [8, 1], [13, 1.6], [18, 1.9], [24, 2.2], [39, 2.4]], PCF = inward(PORT_CORNER, 1.2);
const BASE_EDGE = [
  [-36.3, -51.1, -34.6, -50.5], [-37, -50.4, -35.1, -50], [-37, -49.3, -35.1, -49.3], [-34.7, -49.1, -34.4, -48.9], [-34.6, 36.7, -34.2, 37.2], [-41, 37.1, -36.4, 37.6], [-41.8, 37.9, -37.3, 38.4], [-41.8, 53.2, -37.4, 53], [-41.3, 54.4, -37, 54.2], [-40.1, 56.2, -36.3, 56], [-40.1, 69.5, -36.2, 69], [-39.6, 71.6, -35.9, 70.7], [-38.6, 73.4, -35, 72.3], [-37, 74.9, -33.4, 73.4], [-34.8, 75.9, -31.5, 74.05], [-32, 76.4, -29, 74.35], [-28, 76.7, -26, 74.4],
  ...G.map(([x, y], i) => { const d = along(DEEP, i)[0]; return [x, Math.min(y, 76.8), x + (GIN[i][0] - x) * d, y + (GIN[i][1] - y) * d]; }).filter((_, i) => i % 2 === 1).reverse(), [FACE, 48.05, -4.5, 48.8],
  [FACE, 46.8, -5.4, 47.5], ...PORT_CORNER.slice().reverse().map(([x, y], i) => [x, y, ...PCF[PORT_CORNER.length - 1 - i]]), [-12, -52.52, -12, -51.2], [-31.5, -52.5, -31.3, -51.2], [-34.6, -51.8, -33.4, -50.9],
];
const ROUND = 1.25, baseAt = (z) => { const s = Math.min(1, Math.max(0, (z - BASE) / ROUND)), t = 1 - Math.sqrt(1 - (1 - s) ** 2); const w = 1 - Math.sqrt(1 - (1 - Math.min(1, Math.max(0, (z - BASE) / (SKIRT - BASE)))) ** 2); return BASE_EDGE.map(([x, y, u, v]) => { const f = x < -31.8 ? w : t * Math.min(1, ROUND / (Math.hypot(u - x, v - y) || 1)); return [lerp(x, u, f), lerp(y, v, f)]; }); };
export const DOOR = { x0: -31.6, x1: -7.6, y0: 23.4, y1: 70.2 };
export function bottomCover() {
  const b = P.bottom;
  const door = [[DOOR.x0 + 3.2, DOOR.y0], [DOOR.x0 + 3.2, DOOR.y0 + 8], [DOOR.x0, DOOR.y0 + 11], [DOOR.x0, DOOR.y1], [DOOR.x1, DOOR.y1], [DOOR.x1, DOOR.y0 + 8], [DOOR.x1 - 0.8, DOOR.y0 + 7.4], [DOOR.x1 - 0.8, DOOR.y0]], grow = door.map(([x, y]) => [x + (x < -20 ? -0.12 : 0.12), y + (y < 45 ? -0.12 : 0.12)]);
  const LEVELS = [BASE, BASE + 0.15, BASE + 0.4, BASE + 0.8, FLOOR], foot = disc([-24.3, 0], 4.4, 28);
  for (let i = 0; i < 4; i++) add(floor([baseAt((LEVELS[i] + LEVELS[i + 1]) / 2), grow, foot], LEVELS[i], LEVELS[i + 1], MG), b);
  add(floor([[[-29.8, -11], [-29.8, 10.4], [-18, 10.4], [-18, -9.6], [-25, -9.6], [-25, -11]], disc([-24.3, 0], 4.6, 28)], FLOOR, FLOOR + 0.35, MG), b);
  const closed = (pts, d) => inward([pts.at(-1), ...pts, pts[0]], d).slice(1, -1);
  for (const [z0, z1] of [[FLOOR, -32.4], [-32.4, SKIRT]]) { const at = baseAt((z0 + z1) / 2); add(floor([at, closed(at.slice(3), -1.15)], z0, z1, MG), b); }
  { const at = baseAt(FLOOR).slice(3); add(floor([closed(at, -1.6), closed(at, -2.8)], FLOOR, FLOOR + 0.25, "foam", { density: 6 }), b); }
  add(floor(door, BASE, BASE + 1.4, "plastic", { density: 1.5 }), b);
  for (const y of [30, 38, 46, 60]) add(B(DOOR.x0 + 3.4, DOOR.x1 - 1.4, y, y + 1, BASE + 1.4, BASE + 1.95, "plastic", { density: 1.5 }), b);
  add(B(-23.6, -15, 49, 56, BASE + 1.4, BASE + 1.95, "steel"), b);
  add(B(-22.6, -16, 50.4, 51.6, BASE + 0.3, BASE + 1.4, "plastic", { density: -1.5 }), b);
  add(Y(25.4, 33.6, [-29.9, BASE + 0.8], 0.55, "steel"), b);
  many(p.spring([-10, 36, BASE + 0.9], "y", 0.55, 9, 14, 0.12), b);
  for (const [x, y, long] of [[-27.8, -46.8, 5], [-28, -6.2, 3.7], [-28, 15.3, 3.7], [-11.2, 15.6, 5.4], [1.5, 57.2, 5]]) { cut(Z(BASE, FLOOR, [x, y], 0.8, MG), b); cut(Z(BASE, BASE + 0.75, [x, y], 1.6, MG), b); many(p.screwField([[x, y, BASE + 0.75]], "z", { headR: 1.5, headH: 0.7, shankR: 0.6, length: long }), P.screwsBase); }
  for (const [x, y] of [[-8.6, -47.98], [-33.2, -48.2], [5.4, 58.08], [-33.4, 70]]) add(Z(BASE - 0.44, BASE + 0.05, [x, y], 0.96, "rubber"), b);
}

const RIMSAFE = 33.5;
export function rearCover() {
  const r = P.rearCover, low = [[-39.6, -48.6], [-40.8, -47.5]], K = { y0: -48.4, y1: 37.2, z0: SKIRT + 0.05, z1: 21.9 };
  const back = [[BACK, 37.2], [BACK, 67], [-41.5, 71], [-40.7, 72.9], [-39.5, 74.35], [-38.65, 74.95]], brim = [...back.slice(0, -1), [-38, 75.3], [-35.6, 76.04], [RIM, 76.32]], turn = [[BACK, 49.85], [BACK, 67], [-41.5, 71], [-40.7, 72.9], [-39.5, 74.35], [-38.65, 74.95]];
  const under = inward(turn, -0.8), LEAF = 0.92; add(floor(band([[BACK, 37.2], [BACK, 49.85]], -1.4), SKIRT, 21.9, MG), r); add(floor(band(under, -1.2), SKIRT, 21.9, MG), r);
  for (const [z0, z1, path, deep = -0.9] of [[SKIRT, -19, [[REAR - 0.02, -51.74], [-35.9, -51.35], [-36.9, -50.7], [-37.7, -49.9], [-38.3, -49.2]]], [-19, 6.3, [[REAR - 0.02, -51.74], [-35.9, -51.35], [-36.45, -51], [-36.5, -50]], -0.3], [6.3, 21.9, [[-35.1, -51.6], [-36, -50.6], [-37.4, -49.2], [-38.3, -48.4]]]]) add(floor(band(path, deep), z0, z1, MG), r);
  add(B(-38.65, -38.15, 73, 74.6, SKIRT, 26.9, MG), r); add(B(-36.1, -35.15, -51.2, -49.85, -5, -2.2, "steel"), r);
  for (const [z0, z1, d] of [[21.9, 25.25, 0], [25.25, 25.9, 0.5], [25.9, 26.95, 1.2], [26.95, 27.55, 2.1]]) { const gap = d > 1 ? 24.2 : d ? 21.6 : 15.5, fall = (pts) => pts.map(([x, y]) => [Math.min(y < -45 ? -35.2 : -RIMSAFE, x + d), y]), whole = d > 2 ? brim.slice(0, 1).concat([[BACK, 49.85]], brim.slice(1)) : d > 1 ? turn.slice(0, -2) : d ? turn.slice(0, -1) : turn, skin = fall(whole.filter(([, y]) => y > 49)), lap = skin.map(([x, y], i) => [x - (i > 3 ? 0.08 : 0.12), y + (i > 2 ? 0.08 : 0)]);
    if (d) add(floor(band(lap, -LEAF), z0, Math.min(z1, 27.45), "rubber", { density: 1.3 }), r);
    add(floor(band(fall([[-35.2, -51.5], [-36.2, -50.8], [-38.4, -49.4], [-40.4, -47.6], [-41.5, -45.8], [BACK, -43.8], [BACK, -gap]]), -1.4), z0, z1, MG), r); add(floor(band(fall([[BACK, gap], [BACK, 49.85]]), -1.4), z0, z1, MG), r); add(floor(band(inward(skin, -0.8), -1.2), z0, z1, MG), r); }
  add(B(BACK, BACK + 1.4, -15.6, 15.6, 21.9, 23.1, MG), r);
  add(floor([[-35.1, -51.62], [-36.2, -51.05], [-38.2, -49.3], [-38.4, 37.2], [BACK + 0.3, 38.3], [BACK + 0.3, 66.6], [-39.6, 72.5], [-38.7, 73.5], [RIM, 73.7], [RIM, -45.8], [-34.6, -45.8], [-34.6, 72.5], [-37.4, 72.3], [-39.8, 66.6], [-39.7, 40.2], [-36.6, 37.2], [-36.4, 34], [-36.4, -50.2], [-35.1, -50.6]], SKIRT, SKIRT + 1.2, MG), r);
  const holes = [[-35.72, 18.38], [-14.77, 18.3], [14.61, 18.14], POSTS.f, POSTS.g];
  add(plate([[[K.y0, K.z0], [K.y0, K.z1], [K.y1, K.z1], [K.y1, K.z0]], soft(-23.4, -12.4, -30.6, -28.6, 0.8), soft(33.6, 35.6, -21, -11, 0.6), soft(-4.2, 12.6, -2.9, 12.2, 0.8), ...holes.map((q) => disc(q, 0.85, 14))], POCKET.x0, POCKET.x1, MG), r);
  add(plate(soft(-5, 13.4, -3.7, 13, 0.9), POCKET.x0 - 0.5, POCKET.x0 + 0.02, MG), r);
  add(B(BACK + 1.4, POCKET.x0, K.y1 - 0.1, K.y1 + 1, SKIRT + 0.05, -21.2, MG), r); add(B(BACK + 1.4, POCKET.x0, K.y1 - 0.1, K.y1 + 1, -10.8, K.z1, MG), r);
  add(B(BACK + 1.4, POCKET.x0, -45, K.y1 + 1, K.z1 - 0.4, K.z1 + 0.8, MG), r);
  for (const [y, z] of holes) add(XT(POCKET.x0 - 0.4, POCKET.x0 + 0.02, [y, z], 2.1, 1.3, MG), r);
  for (const [y, z] of [[-35.72, 18.38]]) add(XT(POCKET.x1, -34.1, [y, z], 2, 0.9, MG), r);
  const sheet = [[[-40.8, 10.2], [-40.8, 15.2], [-34.2, 15.6], [-33.3, 16.8], [-33.3, 21.3], [26, 21.3], [26, 10], [33, 10], [33, -7], [30.4, -7], [30.4, -10.5], [22.4, -10.5], [22.4, -32], [-8.8, -32], [-8.8, 8.6], [-12.4, 10.2]], soft(-5, 13.4, -3.8, 13, 0.8), disc(POSTS.g, 2.6, 20), disc([-14.77, 18.3], 1.4, 16), disc([14.61, 18.14], 1.4, 16)];
  add(plate(sheet, POCKET.x1, POCKET.x1 + 0.5, "aluminium"), r);
  for (const [y0, y1, z0, z1] of [[-34.4, 17, 13.2, 14.2], [-33, 25.6, 15.4, 15.9], [16.6, 17.4, -31, -11], [-7.6, -6.8, -31, 8]]) add(B(POCKET.x1 + 0.5, POCKET.x1 + 1, y0, y1, z0, z1, "aluminium"), r);
  for (const [y0, y1, z0, z1] of [[-41, -22.6, 9.2, 10], [-41, -21.6, -3.4, -2.6], [-32.6, -31.8, -2.6, 9.4], [-22.6, -21.8, -2.6, 8.4], [-39.2, -38.4, -20, -4.4], [28.4, 33, -31.6, -30.8]]) add(B(POCKET.x1, POCKET.x1 + 0.9, y0, y1, z0, z1, MG), r);
  for (const [y, z, q] of [[-36.8, 0.6, 2.8], [-44.6, 20, 1.9], [-45.2, -5, 1.9]]) add(XT(POCKET.x1, POCKET.x1 + 0.3, [y, z], q, q - 0.4, MG), r);

  const key = [[39.7, 22], [41, 24.4], [43, 25.1], [49.7, 25.1], [49.9, 17], [52, 16], [52.6, 14.5], [52.7, 10], [55, 9.7], [55.8, 8.5], [55.9, 0.7], [60.5, 0.6], [61.7, -0.5], [61.5, -2.5], [60.7, -4], [62, -7], [62.3, -11], [61.2, -15.5], [61, -23], [54, -24], [53.4, -28], [52.5, -29.5], [50.5, -31], [49, -32.2], [42.5, -31.8], [40.2, -30], [39.6, -26]], KEY = { x0: -36.8, x1: -36.2 };
  add(plate([key, ...KEYSCREWS.map((q) => disc(q, 0.75, 12))], KEY.x0, KEY.x1, "steel"), r);
  for (const [y, z] of KEYSCREWS) { add(XT(BACK + 1.38, KEY.x0, [y, z], 1.5, 0.62, MG), r); many(p.screwField([[KEY.x1, y, z]], [-1, 0, 0], { headR: 1.35, headH: 0.5, shankR: 0.6, length: 2.6 }), P.screwsRear); }
  for (const [y, z, x1] of [[57.05, 23.9, -37.3], [65.2, 1.6, -38.4], [64.8, -7.84, -39], [62.6, -29.6, -37.4]]) { add(XT(BACK + 1.98, x1, [y, z], 1.9, 0.8, MG), r); cut(X(BACK + 0.8, BACK + 2.05, [y, z], 1.34, MG), r); if (z !== -7.84) screw([z === 23.9 ? BACK + 2.05 : BACK + 1.45, y, z], "x", z === 1.6 ? 3.8 : z === 23.9 ? 4.4 : 5, P.screwsRear, { headH: 0.6, headR: 1.3 }); }
  for (const [y0, z0, y1, z1] of [[63, 21, 67, 21], [66.4, 3.6, 66.4, -30], [53.6, -25.4, 66, -25.4], [57.4, -30.8, 57.4, -25.4]]) add(p.strip([[-39.6, y0, z0], [-39.6, y1, z1]], "x", 1.7, 1, MG), r);
  add(floor(band([[-37.7, 71.4], [-36.9, 72.3], [-35.2, 73.8]], -0.8), -30, 24, "foam", { density: 6 }), r);

  const SHELF = { x0: -35.4, x1: -20.4, y0: -8.6, y1: 20, z0: -32.1, z1: -30.8 };
  add(B(SHELF.x0, -33.2, SHELF.y0, SHELF.y1, SKIRT + 0.05, SHELF.z1, MG), r); add(floor([[[-33.2, SHELF.y0], [-33.2, SHELF.y1], [-22.6, SHELF.y1], [-21.4, 17], [-21.4, 11.4], [SHELF.x1, 11.4], [SHELF.x1, SHELF.y0]], disc([-24.3, 0], 4, 28)], SHELF.z0, SHELF.z1, MG), r);
  for (const y of [-8, 6, 19.4]) add(B(POCKET.x1, POCKET.x1 + 3, y - 0.6, y + 0.6, SHELF.z1 - 0.1, SHELF.z1 + 1.8, MG), r);
  for (const [x, y] of [[-28, -6.2], [-28, 15.3]]) { if (y > 0) add(ZT(FLOOR + 0.36, SHELF.z0, [x, y], 2.1, 0.85, MG), r); cut(Z(SHELF.z0, SHELF.z1, [x, y], 0.88, MG), r); }

  const thumb = "rubber";
  add(p.shell({
    top: { outline: [[-41.75, 61.5], [-42.08, 65.2], [-42.5, 66.4], [-43, 67.3], [-43.52, 67.96], [-44.1, 68.5], [-44.72, 68.95], [-45.35, 69.18], [-45.8, 69.4], [-46.3, 69.98], [-46.5, 70.7], [-46.45, 71.6], [-46.3, 72.6], [-46.15, 73.5], [-45.98, 74.4], [-45.54, 74.87], [-44.3, 75.28], [-41.95, 75.68], [-39.6, 75.92], [-38.3, 76.02], [-37.2, 76.08], [-37.2, 75.3], [-39.3, 74.3], [-40.55, 72.9], [-41.35, 71], [-41.65, 67]], depth: 21, from: 5, fillet: 0.6, smooth: false },
    side: { outline: [[-37.2, 5.8], [-41.75, 5.8], [-42.45, 7.3], [-43.25, 8.4], [-43.9, 9.1], [-44.87, 10.2], [-45.5, 11.3], [-45.85, 12.4], [-46.12, 13.6], [-46.2, 16.5], [-46.35, 18.5], [-46.5, 21.4], [-46.25, 22.6], [-45.4, 23.5], [-44.2, 24.1], [-41.75, 25.6], [-37.2, 25.6]].map(([x, h]) => [x, -h]), depth: 14.7, from: 61.5, fillet: 0.6, smooth: false },
    front: { outline: [[61.4, 5.7], [70, 5.9], [72.5, 6.35], [73.3, 6.65], [74.2, 7.2], [74.6, 7.75], [74.95, 8.75], [75.2, 9.4], [75.6, 10.7], [75.95, 12], [76.2, 13.4], [76.2, 21.9], [75.9, 23.6], [75.4, 24.6], [74.7, 25.3], [73.8, 25.7], [61.4, 25.7]].map(([y, h]) => [y, -h]), depth: 9.6, from: -46.8, fillet: 0.6, smooth: false },
  }, 2, thumb, { density: 1.6 }), r); screw([-40.45, 70.4, 15.6], [-1, 0, 0], 2.55, P.screwsRear, { headR: 1.35, headH: 0.45, shankR: 0.65 });
  const hide = [[52.5, -31.1], [66.4, -31.1], [66.4, 5.2], [61.6, 5.2], [61.6, 25.25], [49.85, 25.25], [49.85, 11.9], [50.4, 11], [50.85, 10.2], [51.1, 9.2], [51.2, 8], [51.1, 1.5], [51.4, 0.9], ...Array.from({ length: 19 }, (_, i) => { const a = 1.39 - (i / 18) * 2.66; return [49.9 + Math.cos(a) * 11.15, -10.5 + Math.sin(a) * 11.15]; }), [52.6, -22]];
  add(plate(hide, BACK - 0.12, BACK + 0.8, thumb, { density: 1.3 }), r);
  { const wrap = [[BACK, 66.4], ...turn.slice(1)], out = wrap.map(([x, y], i) => [x - (i > 3 ? 0.08 : 0.12), y + (i > 2 ? 0.08 : 0)]); add(floor(band(out, -LEAF), SKIRT + 0.25, 5.2, thumb, { density: 1.3 }), r); }
  cut(X(-46.3, -45, [72.6, 21], 0.62, thumb, { density: 1.6 }), r); cut(X(-45, -44.2, [72.6, 21], 0.95, thumb, { density: 1.6 }), r); cut(B(-42.55, -41.5, 71.45, 73.75, 19.85, 22.15, thumb, { density: 1.6 }), r); cut(X(-43.2, -41.7, [70.4, 15.6], 0.8, thumb, { density: 1.6 }), r); cut(X(-40.7, -40.45, [70.4, 15.6], 0.85, MG), r); cut(X(-40.45, -39.6, [70.4, 15.6], 1.45, MG), r);
}
export const KEYSCREWS = [[40.9, 14.4], [40.9, 1.4], [41.3, -22.6], [48.6, -30.4], [53.2, 8], [47.5, 23.6], [60.2, -1.2], [59.4, -21.6]];
