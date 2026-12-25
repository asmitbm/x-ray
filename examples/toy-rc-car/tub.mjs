import { C, arc, disc, mirrored, rect, rounded } from "./shapes.mjs";
import { letters } from "./letters.mjs";

const P = "plastic";
export const CELL = { xs: [26.8, 41.87, 56.94], z: 12.22, r: 7.05, length: 50.5 };
export const BOX = { x0: 17.8, x1: 66.0, y: 29.6, top: 20.5, roof: 19.33, wall: 1.1 };
export const COVER = { x0: 15.0, x1: 67.9, y: 30.35, screw: [13.9, 2.4] };
export const EARS = [[-38.5, 24.6], [-38.5, -24.6]], LUGS = [[121.35, 12.4], [121.35, -12.4]];
export const PIN = [100.3, 18.4], CLAMP = [-26.7, 5.1], POST = [40.6, -11.65], TONGUE = [74.05, 8.0], TRIM = [94.6, 0];
export const HOODS = [[8.3, 12.3], [-20.4, -16.4]];
export const SWITCH = { x: 74.35, y: -10.1, screws: [[74.35, -2.6], [74.35, -17.6]] };

const FLOOR = mirrored([[-34.2, 15.2], [-34.2, 20.4], [-33.6, 21.2], [-30.2, 21.4], [-30.2, 26.6], [-29.6, 27.2], [5.3, 27.2], [5.3, 32.4], [6.6, 33.7], [81.4, 33.4], [81.4, 15.2], [96.2, 20.6], [96.9, 22.4], [98.4, 23.6], [100.3, 24.0], [102.2, 23.7], [104.2, 22.4], [105.6, 20.7], [108.4, 19.1], [115.4, 16.2], [116.2, 16.8], [123.4, 16.8], [125.6, 15.9], [126.9, 13.9], [127.2, 12]]);
const both = (make) => [1, -1].flatMap((s) => make(s));

export function tub(add, many, part) {
  const T = part.tub, B = part.box, cut = (prim, to) => add({ ...prim, density: -1 }, to);
  const [cx, cy] = COVER.screw;
  add(C.plateZ([FLOOR, rounded(COVER.x0 - 0.25, -COVER.y - 0.25, COVER.x1 + 0.25, COVER.y + 0.25, 0.6), disc(...COVER.screw, 4.65, 30), rect(-25.4, -26.0, 1.5, 3.0), [[-35.0, 0.4], ...arc(-26.7, 4.5, 4.1, -90, 90, 10), [-35.0, 8.6]], ...HOODS.map(([a, b]) => rect(8.3, a - 0.3, 14.9, b + 0.3)), ...LUGS.map((q) => disc(...q, 2.4)), rect(73.1, -16.3, 77.3, -6.4), rect(91.5, 11.3, 96.1, 13.2), rect(91.5, -13.2, 96.1, -11.3), rect(106.1, 11.3, 110.7, 13.2), rect(106.1, -13.2, 110.7, -11.3), disc(PIN[0], PIN[1], 2.7), disc(PIN[0], -PIN[1], 2.7), disc(...TRIM, 1.65), disc(-28.8, 17, 1.31), disc(8.95, -11.65, 1.05), disc(123.2, 6.9, 1.0), disc(123.2, -6.9, 1.0), disc(77.0, 3.35, 0.95)], 0, 1.7, P), T);
  for (const [a, b, c, d] of [[71.2, 73.05, -17.8, -3.9], [77.35, 79.6, -17.8, -3.9], [73.05, 77.35, -17.8, -16.35], [73.05, 77.35, -6.35, -3.9]]) cut(C.block(a, b, c, d, -0.05, 0.75, P), T);
  both((s) => C.block(7.8, 11.6, s * 19.6, s * 30.6, -0.1, 1.1, P)).forEach((q) => cut(q, T));

  add(C.plateZ([rect(-42.4, -21.4, -30.1, 21.4), disc(-39.6, 18.6, 0.8), disc(-39.6, -18.6, 0.8), rect(-35.7, 0.3, -29.9, 8.7)], 5.2, 6.5, P), T);
  add(C.block(-42.4, -41.2, -21.4, 21.4, 6.5, 8.0, P), T);
  add(C.block(-31.3, -30.1, -21.4, 21.4, 1.7, 8.0, P), T);
  both((s) => [[-30.2, -29.0, 21.4, 27.2, 10.4], [-29.0, -21.6, 26.0, 27.2, 10.4], [-21.6, -1.6, 26.0, 27.2, 4.4], [-1.6, 5.3, 26.0, 27.2, 7.7], [-30.1, -2.0, 20.7, 21.9, 5.4], [-2.0, 12.0, 20.7, 21.9, 8.0], [80.1, 81.4, 15.2, 33.4, 8.6]].map(([x0, x1, y0, y1, z]) => C.block(x0, x1, s * y0, s * y1, 1.7, z, P))).forEach((q) => add(q, T));
  for (const [x, y] of EARS) {
    add(C.ringZ(x, y, 3.65, 2.2, 5.2, 7.0, P), T);
    add(C.ringZ(x, y, 3.65, 1.3, 7.0, 8.4, P), T);
    add(C.ringZ(x, y, 3.65, 2.35, 8.4, 10.9, P), T);
    add(C.block(-42.4, -30.1, Math.sign(y) * 20.2, Math.sign(y) * 21.4, 6.5, 8.0, P), T);
    add(C.ringZ(-39.6, Math.sign(y) * 18.6, 1.9, 0.8, 6.5, 8.0, P), T);
  }
  add(C.ringZ(-28.8, 17, 2.35, 1.31, -1.8, 0, P), T);
  add(C.ringZ(-28.8, 17, 2.35, 1.31, 1.7, 6.0, P), T);
  add(C.ringZ(-35.1, -5.6, 2.2, 0.9, 6.5, 8.0, P), T);
  const TOWER = [[-35.6, -1], [-27.2, -1], ...arc(-26.7, 4.5, 5.45, -88, 88, 12), [-27.2, 10], [-35.6, 10]], CORE = [[-35.8, 0.3], [-27.2, 0.3], ...arc(-26.7, 4.5, 4.15, -88, 88, 12), [-27.2, 8.7], [-35.8, 8.7]];
  add(C.plateZ([TOWER, CORE], 1.7, 8.6, P), T);
  add(C.plateZ([TOWER, disc(...CLAMP, 1.45)], 8.6, 10.0, P), T);

  const TROUGH = [[-26.0, 1.0], [-24.8, -0.5], [-22.9, -1.4], [-20.6, -1.75], [-3.9, -1.75], [-1.7, -1.4], [0.3, -0.5], [1.7, 1.0]];
  add(C.strip(TROUGH.map(([x, z]) => [x, -12.0, z]), "y", 30.4, 1.3, P, { smooth: false }), T);
  for (const y of [-27.2, 2.25]) add(C.plateY([[-26.0, 1.7], ...TROUGH.map(([x, z]) => [x, z - 0.5]), [1.7, 1.7]], y, y + 1.1, P), T);

  const lean = (s, xa, xb, ya, yb, top = 7.8, foot = 33.2) => { const m = (ya + yb) / 2, d = [0, s * (m - foot), top - 0.9], l = Math.hypot(...d), slew = (yb - ya) / (xb - xa); return C.box([(xa + xb) / 2, (s * (m + foot)) / 2, (top + 0.9) / 2], [xb - xa, l, 1.25], P, { u: [Math.cos(Math.atan(slew * 0.5)), s * Math.sin(Math.atan(slew * 0.5)), 0], v: d.map((v) => v / l) }); };
  both((s) => [lean(s, 5.9, 24.6, 36.6, 36.8), lean(s, 24.6, 29.4, 36.6, 35.7), lean(s, 29.4, 57, 35.8, 35.6), lean(s, 57, 69.4, 35.6, 34.0), lean(s, 74.8, 81.3, 35.2, 35.2, 8.6), C.plateZ([[5.4, 33.0], [5.4, 35.8], [6.2, 36.8], [8.6, 37.35], [24.2, 37.3], [29.6, 36.45], [56, 36.2], [62.6, 35.0], [69.4, 34.8], [69.4, 33.0]].map(([x, y]) => [x, s * y]), 6.7, 7.9, P), C.block(6.6, 69.4, s * 32.6, s * 33.6, 1.7, 6.8, P), C.block(68.2, 69.6, s * 31.0, s * 35.2, 6.8, 9.0, P), C.plateX([[s * 27.2, 1.7], [s * 33.4, 1.7], [s * 36.2, 7.7], [s * 27.2, 7.7]], 5.3, 6.7, P)]).forEach((q) => add(q, T));

  for (const [a, b] of [[-COVER.y - 1.4, -20.75], [-16.05, cy - 4.75], [cy + 4.75, 7.95], [12.65, COVER.y + 1.4]]) add(C.block(COVER.x0 - 1.5, COVER.x0 - 0.25, a, b, 1.7, 6.4, P), T);
  add(C.block(COVER.x1 + 0.25, COVER.x1 + 1.4, -COVER.y - 1.4, COVER.y + 1.4, 1.7, 6.4, P), T);
  cut(C.plateZ([arc(65.6, 1.4, 6.2, -64, 64, 18)], -0.1, 0.9, P), T);
  both((s) => [C.block(COVER.x0 - 0.25, COVER.x1 + 0.25, s * (COVER.y + 0.25), s * (COVER.y + 1.4), 1.7, 6.4, P)]).forEach((q) => add(q, T));
  const LEDGE = [rect(COVER.x0 - 0.25, -COVER.y - 0.25, COVER.x1 + 0.25, COVER.y + 0.25), rect(BOX.x0 + 0.05, -BOX.y + 0.05, BOX.x1 - 0.05, BOX.y - 0.05), disc(cx, cy, 4.7), ...HOODS.map(([a, b]) => rect(COVER.x0 - 1, a - 0.3, 17.4, b + 0.3))];
  add(C.plateZ(LEDGE, 5.3, 6.4, P), T);

  const { x0, x1, y, top, roof, wall } = BOX;
  add(C.plateZ([rounded(x0, -y, x1, y, 1.0), disc(...POST, 1.0)], roof, top, P), B);
  add(C.block(x0, x0 + wall, -y, y, 5.3, roof, P), B);
  add(C.block(x1 - wall, x1, -y, y, 5.3, roof, P), B);
  both((s) => [C.block(x0 + wall, x1 - wall, s * (y - 0.9), s * y, 5.3, roof, P)]).forEach((q) => add(q, B));
  for (const x of [34.33, 49.4]) { add(C.block(x - 0.55, x + 0.55, -y + 0.9, y - 0.9, 15.4, roof, P), B); both((s) => [C.block(x - 0.55, x + 0.55, s * 20.5, s * (y - 0.9), 8.2, 15.4, P)]).forEach((q) => add(q, B)); }
  cut(C.block(x1 - wall - 0.1, x1 + 0.1, 2.9, 6.9, 16.4, 19.0, P), B);
  for (const [tx, s] of [[27.5, 1], [50.1, 1], [33.5, -1], [57.3, -1]]) cut(C.block(tx - 2.5, tx + 2.5, s * (y - 1.0), s * (y + 0.05), 17.2, 20.6, P), B);
  add(C.ringZ(POST[0], POST[1], 2.55, 0.95, top, 24.9, P), B);
  add(C.ringZ(31.0, -3.4, 2.4, 1.0, top, 21.3, P), B);
  for (const [px, py, r] of [[21.4, 24.6, 1.9], [40.6, 14.45, 1.9], [36.9, -20.5, 1.95], [62, 24.6, 1.85], [61.9, -24.2, 1.95], [54.9, -18.7, 0.9]]) add(C.ringZ(px, py, r + 0.12, r, top, top + 0.12, P), B);

  for (const [a, b] of HOODS) {
    for (const [p0, p1] of [[a - 0.9, a - 0.02], [b + 0.02, b + 0.9]]) add(C.block(9.5, x0, p0, p1, 1.7, top, P), T);
    add(C.block(9.5, x0, a - 0.9, b + 0.9, 19.35, top, P), T);
    add(C.block(9.5, 10.5, a - 0.02, b + 0.02, 1.7, 4.2, P), T);
  }
  add(C.ringZ(cx, cy, 5.5, 4.7, 6.4, 9.2, P), T);
  add(C.ringZ(cx, cy, 4.72, 2.25, 8.0, 9.2, P), T);
  add(C.ringZ(cx, cy, 3.0, 2.25, 9.2, 12.8, P), T);
  add(C.ringZ(cx, cy, 2.25, 1.32, 7.9, 12.6, "brass"), part.nut);
  for (let i = 0; i < 5; i++) add(C.ringZ(cx, cy, 2.36, 2.24, 8.4 + i * 0.9, 8.8 + i * 0.9, "brass"), part.nut);
  add(C.ringZ(8.95, -11.65, 2.55, 1.24, -0.6, 0, P), T);

  add(C.block(69.6, 70.7, -26, 14, 1.7, 6.0, P), T);
  add(C.ringZ(71.7, 26.4, 2.42, 1.2, 1.7, 8.9, P), T);
  add(C.ringZ(77.2, -24.4, 2.3, 1.06, 1.7, 13.2, P), T);
  add(C.rodZ(75.5, 17.5, 2.1, 1.7, 2.7, P), T);
  add(C.block(69.7, 80.2, 17.05, 17.95, 1.7, 3.6, P), T);
  add(C.block(75.05, 75.95, 13.0, 30.0, 1.7, 3.6, P), T);
  add(C.ringZ(TONGUE[0], TONGUE[1], 2.9, 1.0, 1.7, 18.8, P), T);
  add(C.block(70.7, 71.7, 7.5, 8.5, 1.7, 17, P), T);
  add(C.ringZ(77.0, 3.35, 2.2, 0.95, 1.7, 3.6, P), T);
  for (const [px0, px1, py0, py1] of [[69.4, 70.5, -20.6, 0.3], [78.2, 79.3, -20.6, 0.3], [70.5, 78.2, -20.6, -19.6], [70.5, 78.2, -0.7, 0.3]]) add(C.block(px0, px1, py0, py1, 1.7, 5.4, P), T);
  for (const [px, py] of SWITCH.screws) add(C.ringZ(px, py, 1.7, 0.85, 1.7, 6.2, P), T);

  for (const [x, yy] of LUGS) {
    add(C.ringZ(x, yy, 3.4, 2.4, 0, 9.4, P), T);
    add(C.ringZ(x, yy, 3.4, 1.14, 9.4, 11.2, P), T);
    add(C.ringZ(x, yy, 3.4, 2.25, 11.2, 15.2, P), T);
  }
  both((s) => [C.ringZ(123.2, s * 6.9, 1.75, 1.0, 1.7, 9.4, P), C.ringZ(113.2, s * 13.95, 1.5, 0.95, 1.7, 3.0, P), C.ringZ(PIN[0], s * PIN[1], 3.9, 2.7, 1.7, 3.2, P),
    C.strip(arc(PIN[0], PIN[1], 5.0, 200, 430, 16).filter(([x, yy]) => yy < 21.2).map(([x, yy]) => [x, s * yy, 2.7]), "z", 2.0, 0.9, P, { smooth: false }),
    C.strip([[105.4, 20.0], [108.3, 18.45], [115.2, 15.6], [116.3, 16.15], [123.2, 16.15], [125.2, 15.3], [126.4, 13.6], [126.55, 11.5]].map(([x, yy]) => [x, s * yy, 3.3]), "z", 3.2, 1.1, P, { smooth: false })]).forEach((q) => add(q, T));
  add(C.block(126.0, 127.1, -11.5, 11.5, 1.7, 4.9, P), T);
  add(C.strip(arc(114.3, 0, 9.3, -63, 63, 20).map(([x, yy]) => [x, yy, 2.8]), "z", 2.2, 1.0, P, { smooth: false }), T);

  add(C.block(88.8, 117.7, -10.75, -9.75, 1.7, 12.0, P), T);
  add(C.block(88.8, 117.7, 10.75, 11.75, 1.7, 12.0, P), T);
  add(C.plateX([[[-10.75, 1.7], [11.75, 1.7], [11.75, 12.0], [5.9, 12.0], ...arc(0.4, 11.9, 5.3, 0, -180, 14).map(([a, b]) => [a, b]), [-4.9, 12.0], [-10.75, 12.0]]], 116.4, 117.7, P), T);
  for (const [a, b] of [[-9.75, -4.2], [4.9, 10.75]]) add(C.block(88.8, 89.9, a, b, 1.7, 4.2, P), T);
  for (const x of [97.4, 108.2]) add(C.block(x, x + 1.4, -9.75, 10.75, 1.7, 4.3, P), T);

  many(letters("49MHZ", { at: [-30.6, -11.4], size: 3.5, pitch: 0.78, up: "+x", side: "below", z: 0, C }), T);
  many(letters("MADE IN CHINA", { at: [-12.0, 6.4], size: 1.6, up: "-y", side: "below", z: 0, C }), T);
  const oval = Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 2 * Math.PI; return [-13.4 + 7.2 * Math.cos(a), -14.8 + 3.5 * Math.sin(a), -2.52]; });
  add(C.strip(oval, "z", 0.4, 0.6, P, { smooth: false }), T);
  many(letters("JADA", { at: [-13.0, -14.8], size: 3.4, pitch: 0.82, up: "-y", side: "below", z: -2.38, relief: 0.35, C }), T);
  many(letters("UC13", { at: [88.2, 9.6], size: 2.6, up: "+x", side: "below", z: 0, C }), T);
  many(letters("35143", { at: [85.6, -5.4], size: 2.6, up: "+x", side: "below", z: 0, C }), T);
}
