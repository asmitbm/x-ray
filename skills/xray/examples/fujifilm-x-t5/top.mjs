import * as p from "../../kit/parts.mjs";
import { B, EC, FD, HUMP_TOP, ISO, MG, P, RD, REL, SHOULDER, SS, X, XT, Y, YT, Z, ZT, add, around, band, cut, disc, floor, fromBelow, knurl, many, plate, row, screw, soft } from "./model.mjs";
import { INNER, SHOE, SX, boss, onFacet, slopeCut, through } from "./casing.mjs";

const AL = "aluminium", ENC = [33.5, 34.1];
const under = fromBelow(ENC[0]), low = fromBelow(28.1), rotorAt = fromBelow(ENC[0] - 1), strapAt = fromBelow(29.2);
const patch = (at, [y0, y1, v0, v1], z0, z1, m, e = {}) => { const [a, b] = [at([y0, v0]), at([y1, v1])]; return B(b[0], a[0], a[1], b[1], z0, z1, m, e); };
const vane = (into, [x, y], z0, z1, turn, r = 5.3) => {
  const pts = []; for (const k of [0, 1, 2]) { const mid = turn + (k * 2 * Math.PI) / 3; for (let i = 0; i <= 6; i++) { const a = mid - 0.49 + (i / 6) * 0.98; pts.push([x - Math.sin(a) * r, y + Math.cos(a) * r]); } const v = mid + Math.PI / 3; pts.push([x - Math.sin(v - 0.3) * 2.4, y + Math.cos(v - 0.3) * 2.4], [x - Math.sin(v + 0.3) * 2.4, y + Math.cos(v + 0.3) * 2.4]); }
  add(floor([pts, ...[0.6, 2.7, 4.8].map((a) => disc([x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6], 0.4, 8))], z0, z1, "steel"), into);
};

function dialOn(into, { x, y, r, tip, top, ringR, lock, teeth, rows, board: [b0, b1], lever, detent, rotor, over = false }) {
  const base = ringR ? 41.9 : SHOULDER + 0.3;
  if (ringR) {
    add(ZT(SHOULDER + 0.45, 41.7, [x, y], ringR + 0.1, ringR - 1.9, AL), into); add(ZT(40.5, 41.7, [x, y], ringR - 1.9, 2.2, AL), into);
    const d = [Math.cos(lever), Math.sin(lever), 0], w = [-d[1], d[0], 0], tab = (r0, r1, wide, z0, z1, off = 0) => ({ ...p.box([x + d[0] * (r0 + r1) / 2 + w[0] * off, y + d[1] * (r0 + r1) / 2 + w[1] * off, (z0 + z1) / 2], [r1 - r0, wide, z1 - z0], AL), u: d, v: w });
    add(tab(ringR + 0.05, 14.85, 5.6, 38.4, 41.05, 0), into); add(tab(13, 14.2, 5.6, 41.05, 41.55, 0), into); add(tab(13, 13.55, 5.6, 41.55, 42.15, 0), into); for (let i = -2; i <= 2; i++) add(tab(14.85, 15.15, 0.65, 38.6, 40.9, i * 1.17), into);
    add(ZT(SHOULDER - 1.8, SHOULDER - 1.2, [x, y], ringR - 1.4, 5.2, "nylon"), into); for (const a of [0.5, 2.6, 4.7]) { const q = [x + Math.cos(a) * (ringR - 3), y + Math.sin(a) * (ringR - 3)]; add(Z(SHOULDER - 1.8, 40.6, q, 0.8, "nylon"), into); through(...q, 0.95); }
    const q = [x + Math.cos(lever + 2) * 8.6, y + Math.sin(lever + 2) * 8.6]; add(p.sphere([...q, SHOULDER - 2.2], 0.6, "steel"), into); many(p.leafSpring([...q, SHOULDER - 2.9], "x", { length: 6, width: 1.4, thick: 0.18, bow: 0.2 }), into);
  }
  add(ZT(base, top - 0.5, [x, y], tip - 0.22, r - 2.3, AL), into); add(p.cone([x, y, top - 0.25], "z", [tip - 0.25, tip - 0.86], 0.5, AL, { inner: r - 2.3 }), into); add(Z(top - 1.3, top, [x, y], r - 2.3, AL), into); add(ZT(base, top - 1.3, [x, y], 4.4, 1.6, AL), into);
  knurl([x, y, (base + top - 0.4) / 2], tip, teeth, top - base - 0.5, into, { deep: 0.24, rows });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; add(p.strip([[x + Math.cos(a) * 4.3, y + Math.sin(a) * 4.3, top - 2], [x + Math.cos(a) * (r - 2.2), y + Math.sin(a) * (r - 2.2), top - 2]], "z", 1.5, 0.8, AL), into); }
  add(ZT(base + 0.1, base + 0.9, [x, y], r - 2.3, r - 3.4, "nylon"), into); add(around("z", 24, [p.box([r - 3.5, 0, 0], [0.5, 0.7, 0.8], "nylon")], "nylon", [x, y, base + 0.5]), into);
  const dx = x + Math.cos(detent) * (r - 3.9), dy = y + Math.sin(detent) * (r - 3.9);
  if (!ringR) { add(p.sphere([dx, dy, SHOULDER - 0.2], 0.5, "steel"), into); through(dx, dy, 0.85); many(p.spring([dx, dy, SHOULDER - 2.4], "z", 0.55, 3.4, 6, 0.13), into); add(ZT(SHOULDER - 4.2, INNER, [dx, dy], 1.35, 0.75, MG), P.top); add(Z(SHOULDER - 4.6, SHOULDER - 4.1, [dx, dy], 1.3, MG), P.top); }
  else { add(p.sphere([dx, dy, base + 0.35], 0.6, "steel"), into); many(p.leafSpring([dx, dy, 41.85], "x", { length: 5, width: 1.2, thick: 0.18, bow: 0.1 }), into); }
  add(Z(over ? b1 + 0.1 : b0 - 1, over ? top - 1 : b0 + 2.4, [x, y], 0.8, "steel"), into); if (!over) add(Z(b0 + 2.4, top - 1, [x, y], 0.8, "nylon"), into); add(ZT(over ? b1 + 0.1 : b0 - 1, top - 1, [x, y], 1.6, 0.8, "nylon"), into); through(x, y, 1.75); add(ZT(b1 + (over ? 1.15 : 0.4), INNER, [x, y], 3.2, 1.72, MG), P.top); add(ZT(SHOULDER, SHOULDER + 0.3, [x, y], 5.6, 1.7, "nylon"), into);
  if (!over) { add(Z(b0 - 2.1, b0 - 1, [x, y], 2.1, AL), into); add(ZT(b0 - 1.25, b0 - 1, [x, y], 3.5, 2.1, AL), into); }
  const r0 = over ? b1 + 0.1 : b0 - 1, face = over ? b1 + 0.08 : b0 - 0.1;
  add(floor([rotor, disc([x, y], 1.6, 16)], r0, r0 + 0.9, "plastic", { density: 1.5 }), into);
  for (let i = 0; i < 4; i++) { const a = 0.4 + i * 0.5; add(p.strip([[x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, face], [x + Math.cos(a) * (over ? 4.4 : 6), y + Math.sin(a) * (over ? 4.4 : 6), face + (over ? -0.04 : 0.04)]], "z", 0.14, 0.7, "brass"), into); }
  if (lock) { cut(ZT(top - 0.9, top, [x, y], 3.45, lock, AL), into); add(Z(top - 0.4, 47.7, [x, y], lock, AL), into); many(p.spring([x, y, top - 2.4], "z", 2.2, 2.2, 3, 0.2), into); }
  for (let i = 0; i < 4; i++) add(ZT(over ? b1 : b0 - 0.03, over ? b1 + 0.03 : b0, [x, y], 3.4 + i * 0.95, 2.8 + i * 0.95, "copper"), into);
}
const board = (into, loops, m, from = ENC[0], to = ENC[1], e = {}) => { add(floor(loops, from, to, m, e), into); if (m === "pcb") for (const z of [from + 0.03, to - 0.03]) add(floor(loops.map((l, i) => (i ? l : l.map(([a, b], _, all) => { const c = all.reduce((s, q) => [s[0] + q[0] / all.length, s[1] + q[1] / all.length], [0, 0]); return [c[0] + (a - c[0]) * 0.96, c[1] + (b - c[1]) * 0.96]; }))), z - 0.015, z + 0.015, "copper", { density: 0.6 }), into); };
const fix = (q, z) => screw([...under(q), z], "z", 2.2, P.screwsTop, { headH: 0.5, headR: 1.7 });

export function dials() {
  const iso = P.dialIso, ss = P.dialSs, ec = P.dialEc, i = [ISO.x, ISO.y], s = [SS.x, SS.y], e = [EC.x, EC.y];
  const cutRound = ([x, y], r, from, to, n = 30) => Array.from({ length: n }, (_, k) => { const a = from + ((to - from) * k) / (n - 1); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  dialOn(iso, { ...ISO, r: 12.1, tip: 12.33, top: 46.9, ringR: 12.15, lock: 2.95, teeth: 71, rows: 5, board: ENC, lever: 0, detent: 2, rotor: [...cutRound(i, 7.85, -0.41, 3.95), ...[[-40.4, 20.2], [-42.8, 20], [-42.5, 17.6], [-39.9, 17.7]].map(rotorAt)] });
  const film = [[-44.4, 30.8], [-24, 30.6], [-23.8, 29], [-21.6, 28.6], [-20.6, 26.6], [-21.3, 24.6], [-21.3, 21.6], [-24.4, 18.8], [-25.6, 16.4], [-25.9, 12.2], [-46, 12.2], [-46, 21.8], [-44.6, 22.6]].map(under), holes = [[-46.4, 24.8], [-46, 11.2], [-22.5, 26.5], [-28, 9.8]];
  add(floor([film, disc(i, 1.7, 18), disc(under(holes[2]), 0.85, 12)], ...ENC, "polyimide", { density: 3 }), iso);
  const L = [[-47.8, 9.4], [-47.8, 12.8], [-44.6, 12.2], [-39, 12], [-37.4, 11.4], [-33.4, 11.2], [-30.6, 11.8], [-27, 11.8], [-26, 10.6], [-26.4, 7.8], [-32.6, 7.6], [-33.1, 8.1], [-44.2, 8]].map(under);
  add(floor([L, disc(under(holes[1]), 0.85, 12), disc(under(holes[3]), 0.85, 12), disc(under([-42.5, 10]), 0.5, 10), disc(under([-31.2, 10.1]), 0.6, 10)], ENC[1], ENC[1] + 0.6, AL), iso);
  add(floor([under([-48, 23]), under([-48, 26.8]), under([-44.4, 26.8]), under([-44.4, 23])], ENC[1], ENC[1] + 0.6, AL), iso); cut(Z(ENC[1], ENC[1] + 0.6, under(holes[0]), 0.85, AL), iso);
  for (const q of holes) { boss(...under(q), ENC[1] + (q === holes[2] ? 0 : 0.6), 1.7); fix(q, ENC[0]); if (q !== holes[2]) add(ZT(ENC[0], ENC[1], under(q), 1.8, 0.85, "polyimide", { density: 3 }), iso); }
  for (let k = 0; k < 28; k++) { const a = 0.9 + (k / 28) * Math.PI * 2, on = (q) => [i[0] + Math.cos(a) * q, i[1] + Math.sin(a) * q, ENC[0] - 0.02]; if (Math.cos(a) * 9.4 > 8.2) continue; add(p.strip([on(7.2), on(9.3 - (k % 3) * 0.4)], "z", 0.035, 0.6, "copper"), iso); }
  for (const [y, v, a, b] of [[-42.4, 30.4, 0.5, 1], [-41, 30.4, 0.5, 1], [-39.8, 30.4, 0.5, 1], [-38.3, 30.4, 0.5, 1], [-36.6, 30.5, 1, 0.5], [-34.9, 30.4, 0.5, 1], [-43.8, 29, 0.5, 1], [-41.2, 28.8, 0.5, 1], [-39.6, 28.8, 0.5, 1], [-27.2, 27, 0.5, 1], [-25.8, 25.8, 1, 0.5], [-26.4, 24.8, 1, 0.5], [-25.4, 24.4, 0.5, 1], [-25.6, 23.4, 1, 0.5], [-43.8, 16.6, 1, 0.5], [-43.8, 14.8, 1, 0.5], [-42.8, 14, 1, 0.5], [-41.6, 13.4, 1, 0.5], [-29, 13.3, 1, 0.5], [-27.2, 14.4, 1, 0.5], [-27.2, 13.2, 1, 0.5]]) many(p.smd([...under([y, v]), ENC[0] - 0.2], [b, a, 0.4], { material: "bariumtitanate" }), iso);
  for (const q of [[[-41.6, 25], [-40.9, 23.2], [-40.5, 21.2], [-40.8, 20.3], [-43, 20], [-42.8, 22.5]], [[-42.3, 17.3], [-40, 17.7], [-39.5, 16], [-38.6, 13.2], [-39.2, 13.4], [-41.5, 15.3]]]) add(floor(q.map(under), ENC[0] - 0.05, ENC[0], "brass", { density: 0.8 }), iso);

  dialOn(ss, { ...SS, r: 12.1, tip: 12.33, top: 46.9, ringR: 12.15, lock: 2.95, teeth: 71, rows: 5, board: ENC, lever: -0.36, detent: 1.2, rotor: [...cutRound(s, 7.85, -0.35, 3.39), [-22.4, 31.3], [-22.4, 25.7], [-19.4, 25.7], [-19.4, 31]] });
  board(ss, [[...cutRound([-20.4, 33.4], 11.6, -1.3, 2.05), [-27.6, 38.4], [-32, 38.2], [-32, 31.2], [-27.4, 30.8], [-27.2, 25.4], [-24, 23.6], [-23.6, 20.2], [-20.1, 20.2], [-19.3, 21.4]], disc(s, 1.7, 18), disc(under([22.6, 21.5]), 0.85, 12)], "pcb"); boss(...under([22.6, 21.5]), ENC[1], 1.6); fix([22.6, 21.5], ENC[0]);
  const arm = [[20.4, 11.8], [20.8, 12.8], [28, 12.6], [30.6, 11.4], [34.6, 11.2], [36, 11.8], [39.6, 11.6], [40, 9], [39, 8.2], [24.6, 8], [24, 9], [21, 9.2]].map(under);
  add(floor([arm, disc(under([26.3, 10.9]), 0.85, 12), disc(under([38, 10.9]), 0.85, 12), disc(under([22, 11]), 0.5, 10)], ENC[1], ENC[1] + 0.5, AL), ss); for (const q of [[26.3, 10.9], [38, 10.9]]) { boss(...under(q), ENC[1] + 0.5, 1.5); screw([...under(q), ENC[1]], "z", 1.5, P.screwsTop, { headH: 0.55, headR: 1.45 }); }
  add(floor([[-19.2, 25.5], [-18.8, 28.2], [-14.3, 28], [-17, 26]], ENC[0] - 0.05, ENC[0], "brass", { density: 0.8 }), ss);
  
  dialOn(ec, { ...EC, r: 10.75, tip: 10.98, top: 42.5, teeth: 64, rows: 5, board: ENC, detent: 2.6, rotor: disc(e, 4.6, 26), over: true });
  const plate2 = [[59.9, 31.9], [69, 32], [69.2, 21.5], [68.6, 20], [69, 11.3], [60.9, 11.2], [60.7, 17], [59.9, 18.6]].map(under);
  board(ec, [plate2], "pcb");
  for (const [y0, y1, v0, v1, n] of [[61.8, 65.6, 24.4, 31, 14], [60.8, 68.4, 11.5, 15.1, 14]]) { const [a, b] = [under([y0, v0]), under([y1, v1])]; add(B(b[0], a[0], a[1], b[1], ENC[0] - 1.2, ENC[0], "plastic", { density: 1.6, hollow: 0.35 }), ec); const upright = v1 - v0 > 5, long = upright ? v1 - v0 : y1 - y0, st = (long - 1.6) / (n - 1); add(row(n, upright ? [-st, 0, 0] : [0, st, 0], [upright ? B(a[0] - 0.9, a[0] - 0.72, a[1] - 0.5, b[1] - 0.6, ENC[0] - 0.5, ENC[0] - 0.3, "brass") : B(b[0] + 0.6, a[0] + 0.4, a[1] + 0.75, a[1] + 0.93, ENC[0] - 0.5, ENC[0] - 0.3, "brass")]), ec); }
  add(floor([under([68.8, 13.6]), under([68.8, 22.4]), under([73.4, 22.4]), under([73.4, 13.6])], ENC[1], ENC[1] + 0.5, "steel"), ec); add(B(-14.05, -13.7, 63.8, 68.2, ENC[0] - 2.1, ENC[0], "steel"), ec); add(B(-11.95, -11.05, 63.6, 68.2, ENC[0] - 0.7, ENC[0], "brass"), ec); for (const q of [[70.6, 20.6]]) { cut(Z(ENC[1], ENC[1] + 0.5, under(q), 0.85, "steel"), ec); boss(...under(q), ENC[1] + 0.5, 1.5); screw([...under(q), ENC[1]], "z", 1.5, P.screwsTop, { headH: 0.55, headR: 1.6 }); } add(Z(ENC[1] - 0.4, INNER, under([70.6, 17.9]), 0.7, MG), P.top);
  for (const [y, v] of [[69.6, 24.6], [69.6, 23.8], [66.6, 19.4], [66.6, 18.4]]) many(p.smd([-v, Math.min(y, 68.6), ENC[0] - 0.2], [0.5, 1, 0.4], { material: "bariumtitanate" }), ec);
}

export function releaseSet() {
  const r = P.release, FN1 = [-7.3, 64.8], G = [33.7, 34.4];
  add(ZT(SHOULDER + 0.25, 40, REL, 6.6, 3.8, "brass"), r); add(ZT(40, 41.4, REL, 6.6, 3.75, AL), r); add(ZT(41.4, 41.95, REL, 6.1, 3.75, AL), r); for (const [z0, z1, grow, open] of [[SHOULDER + 0.3, 40.7, 0, 1], [40.7, 41.12, 0.22, 0.93]]) add(floor([...Array.from({ length: 9 }, (_, i) => [6.62, (i / 4 - 1) * 24]), [7.05, 26], [7.45, 23], [7.75, 18], ...Array.from({ length: 11 }, (_, i) => [i % 2 ? 7.68 : 7.88, 15 - i * 3]), [7.75, -18], [7.45, -23], [7.05, -26]].map(([q, d]) => { const a = (d * open * Math.PI) / 180, l = q > 6.7 ? q - grow : q; return [REL[0] + Math.cos(a) * l, REL[1] + Math.sin(a) * l]; }), z0, z1, AL), r);
  add(ZT(SHOULDER + 0.3, 39.35, REL, 7, 6.6, AL), r);
  add(ZT(41.2, 42.9, REL, 3.6, 1, AL), r); add(ZT(36, 41.3, REL, 1.6, 1, "steel"), r); for (let i = 0; i < 6; i++) add(ZT(41 + i * 0.3, 41.14 + i * 0.3, REL, 1.02, 0.84, "steel"), r); through(...REL, 1.8);
  many(p.spring([...REL, 39.4], "z", 2.5, 3.2, 4, 0.22), r); add(ZT(INNER - 1.6, INNER, REL, 3, 1.8, MG), P.top); add(floor([disc(REL, 7.6, 40), disc(REL, 3.05, 24), ...[48.6, 56.4].map((y) => disc([-8.4, y], 1.1, 12))], INNER - 1, INNER, "steel"), r);
  const green = [[42, 8.9], [42.2, 9.4], [46.3, 9.8], [47.6, 10.8], [48.2, 12.7], [54.2, 12.6], [55, 10.6], [56.6, 9.7], [66.4, 9.4], [66.5, 5.8], [60, 2.6], [53.5, -0.3], [49, -0.4], [45, 3], [43.9, 6], [42.3, 6.9]].map(low), dome = [51, 7.8];
  board(r, [green, ...[[43.7, 8.1], [58.7, 8.1]].map((q) => disc(low(q), 0.75, 12)), disc([FD[0], FD[1]], 1.3, 14)], "pcb", ...BOARD2);
  for (const q of [[43.7, 8.1], [58.7, 8.1]]) { add(ZT(BOARD2[0] - 0.7, BOARD2[1] + 0.2, low(q), 1.4, 0.72, "silicone"), r); add(Z(BOARD2[0] - 0.9, BOARD2[1] + 0.25, low(q), 0.72, "plastic", { density: 1.4 }), r); }
  add(Z(BOARD2[0] - 1, BOARD2[0], low(dome), 1.75, "rubber", { density: 1.4 }), r); add(floor([[-9.4, 47.6], [-9.4, 57.4], [-1.8, 57.4], [-1, 55], [-1, 49.6], [-1.8, 47.6]], 33.8, 34.4, "pcb"), r); add(B(REL[0] - 2.2, REL[0] + 2.2, REL[1] - 2.2, REL[1] + 2.2, 34.4, 35.7, "steel", { hollow: 0.25 }), r); add(Z(34.7, 36.1, REL, 1, "brass"), r); for (const y of [48.6, 56.4]) { add(ZT(34.4, INNER, [-8.4, y], 0.95, 0.5, MG), P.top); screw([-8.4, y, 33.8], "z", 1.8, P.screwsTop, { headH: 0.3, headR: 1, shankR: 0.45 }); }
  add(patch(low, [49.1, 52.6, 10.3, 13.1], BOARD2[0] - 1.7, BOARD2[0], "steel", { hollow: 0.25 }), r); add(patch(low, [50.1, 51.6, 10.9, 12.6], BOARD2[0] - 1.5, BOARD2[0] - 0.4, "plastic", { density: 1.4 }), r);
  for (const [y, v, a, b] of [[55.7, 8.7, 0.9, 1], [61.1, 8.7, 0.5, 1], [61.9, 7.4, 1, 0.5], [58, 5.8, 0.6, 1], [58.9, 5.8, 0.6, 1], [61.2, 6.2, 0.6, 0.9], [62.1, 6.2, 0.6, 0.9], [62.9, 5.9, 0.5, 1], [61.7, 5, 1.2, 0.6], [60.1, 5.1, 0.6, 0.9], [60.1, 4.4, 0.6, 0.9], [58.3, 4.2, 0.5, 1], [58.3, 3.5, 0.5, 1]]) many(p.smd([...low([y, v]), BOARD2[0] - 0.2], [b, a, 0.4], { material: "bariumtitanate" }), r);
  for (const q of [[46, 8.2], [55.7, 3]]) add(Z(BOARD2[0] - 0.03, BOARD2[0], low(q), 0.75, "brass"), r);
  for (const [y, v] of [[44.8, 13.2], [57.1, 13.2]]) { const q = low([y, v]); boss(...q, BOARD2[1] + 0.2, 1.9); add(ZT(BOARD2[0] + 0.05, BOARD2[1] + 0.2, q, 2.3, 0.85, "plastic", { density: 1.4 }), r); screw([...q, BOARD2[0]], "z", 4, P.screwsTop, { headH: 0.6, headR: 2.1 }); }
  add(floor([low([42.6, 9.8]), low([42.6, 15.6]), low([60, 15.6]), low([60, 9.8]), low([55.4, 9.8]), low([54.6, 14]), low([47.4, 14]), low([46.8, 9.8])], BOARD2[0] + 0.05, BOARD2[1] + 0.2, "plastic", { density: 1.4 }), r); for (const q of [[44.8, 13.2], [57.1, 13.2]]) cut(Z(BOARD2[0] + 0.05, BOARD2[1] + 0.2, low(q), 0.8, "plastic", { density: 1.4 }), r);
  add(Z(36.9, SHOULDER + 0.6, FN1, 2.55, AL), r); through(...FN1, 2.7); add(Z(35.9, 36.9, FN1, 1, "plastic", { density: 1.4 }), r); add(B(FN1[0] - 2, FN1[0] + 2, FN1[1] - 2, FN1[1] + 2, 34.4, 35.9, "plastic", { density: 1.4, hollow: 0.5 }), r); add(floor(soft(-10.6, -4, 61.6, 68, 0.6), ...G, "pcb"), r); add(ZT(G[1], INNER, [-9.6, 67], 1, 0.5, MG), P.top);
}
const BOARD2 = [28.1, 28.8];

export const BUTTONS = [["delete", -41.1], ["play", -30.7], ["af-on", 34.4], ["q", 62.9]];
export function commandDials() {
  const f = P.dialFront, b = P.dialRear, wheel = (into, at, r, z0, z1, teeth, inn) => { add(ZT(z0, z1, at, r - 0.7, inn, "nylon"), into); knurl([...at, (z0 + z1) / 2], r, teeth, z1 - z0 - 0.2, into, { deep: 0.9, m: "nylon" }); add(ZT((z0 + z1) / 2 - 0.35, (z0 + z1) / 2 + 0.35, at, inn, 1.3, "nylon"), into); };
  wheel(f, FD, 8.95, 29.4, 32.3, 56, 6.6); add(Z(27.4, 33.4, FD, 1.25, "steel"), f); add(Z(27, 27.5, FD, 2, "steel"), f); vane(f, FD, 27.5, 27.75, Math.PI / 6);
  add(floor([disc(FD, 5.6, 26), disc(FD, 1.3, 14)], 33, 33.5, "plastic", { density: 1.4 }), f); add(floor([[FD[0] - 9.6, FD[1] - 1.2], [FD[0] - 5, FD[1] - 1.2], [FD[0] - 5, FD[1] + 1.2], [FD[0] - 9.6, FD[1] + 1.2]], 33, 33.5, "plastic", { density: 1.4 }), f); add(Z(29, 33.1, [FD[0] - 9.4, FD[1]], 0.6, "plastic", { density: 1.4 }), f); for (const r of [4.8, 6.2]) add(ZT(28.8, 28.84, FD, r, r - 0.7, "copper"), f);
  add(p.sphere([FD[0] - 5.4, FD[1] + 1.4, 29.2], 0.5, "steel"), f); many(p.clickRing([...FD, 29.4], "z", { r: 5.9, width: 0.8, notches: 24, depth: 0.5 }), f);
  add(floor(band([[-4.18, 41.2], [-4.2, 42.4], [-1.5, 43.4], [0.3, 44.4], [2, 46.1], [3.2, 48.3], [3.8, 50.8], [3.9, 53.3], [3.4, 55.8], [2.5, 57.8], [1.8, 59.1], [0.55, 61.4]], 1.38), 28.4, 33.2, MG, { density: -1 }), P.top);
  wheel(b, RD, 7.5, 30.8, 33.8, 46, 5.4); add(Z(28.7, 34.6, RD, 1, "steel"), b); vane(b, RD, 29.2, 29.45, 0.06); add(ZT(34.4, INNER, RD, 2, 1.05, MG), P.top);
  const strap = [[39.3, 30.6], [41.3, 31.3], [46.5, 31.3], [47.4, 30.7], [49, 30.8], [50, 31.3], [55.5, 31.4], [57, 30.4], [57.1, 28.2], [56.2, 27.3], [53, 27.1], [52.2, 26.7], [43.6, 26.6], [43, 27.4], [40, 27.4], [38.9, 28.4]].map(strapAt), at = [[40.2, 29], [55.4, 29.2]];
  const WALLB = 8.05, away = (q) => disc(q, 1.55, 24).map(([x, y]) => { const d = Math.hypot(x - RD[0], y - RD[1]); return d < WALLB ? [RD[0] + ((x - RD[0]) / d) * WALLB, RD[1] + ((y - RD[1]) / d) * WALLB] : [x, y]; });
  add(floor([strap, ...at.map((q) => disc(strapAt(q), 0.85, 12)), disc(strapAt([42.8, 28.9]), 0.75, 12), disc(strapAt([52.8, 29.1]), 0.75, 12)], 28.6, 29.1, "steel"), b);
  add(floor([[[38.5, 25.2], [38.5, 34.6], [40.6, 37.4], [44, 37.6], [44, 33.8], [52.4, 33.8], [52.4, 37.6], [55.4, 37.4], [57.2, 34.6], [57.2, 25.2]].map(strapAt), ...at.map((q) => disc(strapAt(q), 0.72, 12)), disc(RD, 1.05, 14)], 29.7, 30.4, "plastic", { density: 1.4 }), b);
  for (const q of at) { add(floor([away(strapAt(q)), disc(strapAt(q), 0.66, 12)], 30.4, INNER, MG), P.top); screw([...strapAt(q), 28.6], "z", 4.4, P.screwsTop, { headH: 0.5, headR: 1.6 }); } for (const q of [[42.8, 28.9], [52.8, 29.1]]) add(Z(28.4, 29.7, strapAt(q), 0.72, "plastic", { density: 1.4 }), b);
  add(p.sphere([RD[0] + 4.6, RD[1] - 1.4, 30.62], 0.4, "steel"), b);
  slopeCut(RD[1], 32.2, 16.6, 4.9);
  for (const [, y] of BUTTONS) {
    const r = 2.8, s = slopeCut(y, 32.6, 7.1, 0, true), q = (d) => [s.x + s.out[0] * d, y, 32.6 + s.out[2] * d], lay = { u: s.out, v: [0, 1, 0] };
    add({ kind: "cyl", at: q(-0.25), axis: s.out, r, length: 2.1, material: AL }, b); add({ kind: "tube", at: q(-1.15), axis: s.out, r: r - 0.05, inner: r - 0.7, length: 0.5, material: "rubber", density: 1.4 }, b); add({ kind: "cyl", at: q(-1.45), axis: s.out, r: 1.2, length: 0.3, material: "steel" }, b);
    add({ ...p.box(q(-1.8), [0.4, 10.6, 4.6], "pcb"), ...lay }, b); add({ ...p.box(q(-2.15), [0.3, 10.2, 4.8], "steel"), ...lay }, b);
    for (const t of [-1, 1]) add({ kind: "tube", at: [q(-1.8)[0], y + t * 4.6, q(-1.8)[2]], axis: s.out, r: 0.9, inner: 0.45, length: 0.42, material: "copper" }, b);
  }
}

export const MIC = { x: -9.45, z: 45.1 };
export function shoeAndMics() {
  const s = P.shoe, m = P.mics;
  const four = [[-37.6, -7.4], [-37.6, 7.4], [-24.6, -7.4], [-24.6, 7.4]], pad = [[-27.2, -3.75], [-26.75, -3.2], [-26.7, -1.4], [-27.7, -0.2], [-27.7, 1.3], [-28.5, 2.3], [-29.6, 3.2], [-31, 3.7], [-33, 3.9], [-39.8, 3.9], [-40.4, 3.4], [-40.4, -3.2], [-39.8, -3.75]], lug = [[-27.75, -1.15], [-25.3, -1.15], [-24.6, -0.9], [-24.2, 0], [-24.6, 0.9], [-25.3, 1.15], [-27.75, 1.15]];
  add(floor([[[-40.25, -9.2], [-40.25, 9.2], [-39.4, 9.2], [-39.4, 10.4], [-22.9, 10.4], [-22.9, 3.7], [-23.5, 3.7], [-23.5, -3.7], [-22.9, -3.7], [-22.9, -10.4], [-39.4, -10.4], [-39.4, -9.2]], ...four.map((q) => disc(q, 0.85, 12)), [[-27.35, -3.9], [-26.6, -3.35], [-26.55, -1.4], [-26.9, -1.15], [-25.3, -1.15], [-24.6, -0.9], [-24.2, 0], [-24.6, 0.9], [-25.3, 1.15], [-27.6, 1.15], [-28.4, 2.4], [-29.5, 3.35], [-31, 3.85], [-33, 4.05], [-40, 4.05], [-40, -3.9]]], SHOE - 0.4, SHOE + 0.7, "steel"), s); cut(floor(soft(-40.3, -22.85, -10.45, 10.45, 0.2), SHOE - 0.4, SHOE, MG), P.top);
  for (const t of [-1, 1]) { add(plate([[10.4, SHOE + 0.7], [10.4, HUMP_TOP - 0.7], [10.15, HUMP_TOP], [9.6, HUMP_TOP + 0.4], [8.9, HUMP_TOP + 0.5], [6.45, HUMP_TOP + 0.5], [6.45, HUMP_TOP - 0.2], [9.5, HUMP_TOP - 0.2], [9.5, SHOE + 0.7]].map(([y, z]) => [t * y, z]), -39.4, -22.9, "steel"), s); many(p.leafSpring([-31.4, t * 7.8, HUMP_TOP - 0.45], "x", { length: 13, width: 1.7, thick: 0.25, bow: -0.6 }), s); }
  add(floor(pad, SHOE - 1.1, SHOE + 0.2, "plastic", { density: 1.5 }), s); cut(floor(pad, SHOE - 1.1, SHOE, MG), P.top); add(floor([lug, disc([-25.3, 0], 0.9, 16)], SHOE - 0.4, SHOE + 0.5, MG), P.top); cut(Z(SHOE - 1.3, SHOE, [-25.3, 0], 0.9, MG), P.top);
  for (const [x, y, r] of [[-31.4, 0, 1.95], [-34.9, -2.25, 0.8], [-34.9, 2.25, 0.8], [-38.4, -2.25, 0.8], [-38.4, 2.25, 0.8], [-28.2, -2.2, 0.7]]) { cut(Z(SHOE - 0.4, SHOE + 0.2, [x, y], r + 0.05, "plastic", { density: 1.5 }), s); add(Z(SHOE - 0.4, SHOE + 0.35, [x, y], r, "brass"), s); add(Z(SHOE - 2.2, SHOE - 0.4, [x, y], 0.35, "brass"), s); many(p.spring([x, y, SHOE - 0.75], "z", 0.55, 0.65, 3, 0.1), s); }
  add(B(-40.4, -26.4, -4.4, 4.4, SHOE - 2.3, SHOE - 1.7, "pcb"), s);
  for (const [x, y] of four) { cut(Z(SHOE - 1.3, SHOE, [x, y], 0.75, MG), P.top); many(p.screwField([[x, y, SHOE + 0.7]], [0, 0, -1], { headR: 1.4, headH: 0.45, shankR: 0.6, length: 2.8 }), P.screwsTop); }
  for (const t of [-1, 1]) {
    const f = onFacet(t, MIC.x, MIC.z), cyl = (d, r, l, mat, e = {}) => add({ kind: "cyl", at: f.at(d), axis: f.n, r, length: l, material: mat, ...e }, m);
    cut({ kind: "cyl", at: f.at(-0.7), axis: f.n, r: 0.66, length: 1.3, material: MG }, P.top); add({ kind: "tube", at: f.at(-2.3), axis: f.n, r: 2.6, inner: 2.1, length: 1.8, material: "rubber", density: 1.4 }, m); add({ kind: "tube", at: f.at(-2.4), axis: f.n, r: 2.1, inner: 1.85, length: 1.3, material: AL }, m); cyl(-1.85, 1.85, 0.2, AL); cyl(-2.6, 1.8, 0.3, "brass", { density: 0.3 }); cyl(-3, 2, 0.25, "pcb");
    for (const o of [-0.8, 0.8]) add(p.sphere([f.at(-3.2)[0] + o, f.at(-3.2)[1], f.at(-3.2)[2]], 0.35, "solder"), m);
  }
}

export const EV = { x0: -32.1, x1: -18.4, axis: 37.1, z0: 28.4, z1: 45.8 };
export function viewfinder() {
  const v = P.evf, black = { density: 1.6 }, oct = (w, a, b, c) => [[-w, a + c], [-w + c, a], [w - c, a], [w, a + c], [w, b - c], [w - c, b], [-w + c, b], [-w, b - c]], stadium = (r, h) => { const t = Math.asin(h / r), pts = []; for (const s of [0, Math.PI]) for (let i = 0; i <= 8; i++) { const a = s - t + (i / 8) * 2 * t; pts.push([Math.cos(a) * r, EV.axis + Math.sin(a) * r]); } return pts; };
  add(plate([soft(-14, 14, EV.z0, EV.z1, 0.8), soft(-12.6, 12.6, EV.z0 + 1.4, EV.z1 - 1.4, 0.4)], EV.x0 + 1.4, EV.x1, "plastic", black), v);
  add(plate([oct(14, EV.z0, EV.z1, 3.4), oct(11.4, EV.z0 + 2.4, EV.z1 - 2.4, 2.4)], EV.x0 - 3.2, EV.x0 + 1.4, "plastic", black), v);
  add(plate([soft(-14, 14, EV.z0 + 0.4, EV.z1 - 0.4, 0.6), soft(-7.4, 7.4, EV.axis - 5.6, EV.axis + 5.6, 0.6)], EV.x1, EV.x1 + 1, "plastic", black), v);
  for (const s of [-1, 1]) { add(ZT(EV.z1, 50.4, [-21.6, s * 9.4], 1.5, 0.75, "plastic", black), v); for (const x of [-23.6, -28.2]) add(B(x - 0.5, x + 0.5, s * 11.4, s * 12.7, EV.z0 + 1.4, EV.z1 - 1.4, "plastic", black), v); }
  add(B(EV.x1 + 0.1, EV.x1 + 1.3, -7.2, 7.2, EV.axis - 5.4, EV.axis + 5.4, "glass"), v); add(B(EV.x1 + 0.6, EV.x1 + 0.9, -5.1, 5.1, EV.axis - 3.8, EV.axis + 3.8, "silicon", { density: 2 }), v); add(B(EV.x1 + 1.3, EV.x1 + 1.6, -8, 8, EV.axis - 6.2, EV.axis + 6.2, "pcb"), v); add(B(EV.x1 + 1.6, EV.x1 + 2.4, -8.6, 8.6, EV.axis - 6.6, EV.axis + 6.6, AL), v);
  add(p.strip([[EV.x1 - 6, 0, EV.z1 + 0.05], [EV.x1 + 1.2, 0, EV.z1 + 0.05], [EV.x1 + 2.5, 0, EV.z1 - 1.4], [EV.x1 + 2.5, 0, EV.z0 + 1.4], [EV.x1 + 1.6, 0, EV.z0 + 0.2]], "y", 17.4, 0.07, "copper", { density: 0.35 }), v);
  const eye = (f, b, r, rim, m) => many(p.lensElement([0, 0, EV.axis], "x", { front: f, back: b, r, rim, material: m }), v);
  eye(-21.4, -24.8, 7.4, [-22.4, -23.6], "opticalglass"); eye(-25.6, -27.4, 7.6, [-24.8, -28], "titaniumflint"); eye(-28.4, -31.6, 7.4, [-29.6, -30.8], "opticalglass"); eye(-33.2, -37.8, 9, [-34.6, -36.6], "opticalglass");
  for (const [x0, x1, r] of [[-23.6, -22.4, 7.4], [-28, -24.8, 7.6], [-30.8, -29.6, 7.4]]) add(plate([soft(-12.6, 12.6, EV.z0 + 1.4, EV.z1 - 1.4, 0.4), disc([0, EV.axis], Math.min(r, 7.2), 30)], x0, x1, "plastic", { density: 1.3 }), v);
  add(XT(-37, -34, [0, EV.axis], 10.2, 9, "plastic", black), v); add(plate([oct(11.4, EV.z0 + 2.4, EV.z1 - 2.4, 2.4), disc([0, EV.axis], 8.2, 30)], EV.x0 - 3.2, EV.x0 - 2.4, "plastic", black), v);

  const HOOD = { x0: -46.5, x1: -33.2 }, ring = [[-15, 27], [-13.6, 25.6], [13.6, 25.6], [15, 27], [15, 46.6], [13, 48.6], [-13, 48.6], [-15, 46.6]], inside = [[-13.6, 27.4], [-12.8, 26.8], [12.8, 26.8], [13.6, 27.4], [13.6, 46], [12.4, 47.2], [-12.4, 47.2], [-13.6, 46]];
  add(plate([ring, inside], HOOD.x0 + 1.4, HOOD.x1, "plastic", black), v); add(plate([ring, stadium(9.6, 6.3)], HOOD.x0, HOOD.x0 + 1.4, "plastic", black), v); add(plate([stadium(11, 7.3), stadium(9.6, 6.3)], HOOD.x0 - 1.1, HOOD.x0, "plastic", black), v);
  add(plate(stadium(9.7, 6.4), HOOD.x0 - 0.2, HOOD.x0 + 0.7, "crownglass"), v); for (const s of [-1, 1]) add(B(HOOD.x0 + 1.4, -38, s * 11.4, s * 13.6, EV.axis - 0.6, EV.axis + 0.6, "plastic", black), v); add(B(HOOD.x0 + 1.4, -38, -0.6, 0.6, 47.2, 46.2, "plastic", black), v);
  add(plate([[-3.4, 29.7], [3.3, 29.7], [3.3, 26.4], [2.7, 25.7], [1.8, 25.45], [-1.9, 25.45], [-2.8, 25.7], [-3.4, 26.4]], -47.5, -47, "glass", { density: 2.4 }), v); add(B(-45.85, -45.45, -7.1, 10.1, 26.9, 30, "pcb"), v); for (const [a, b] of [[-7.1, -4], [3.9, 10.1]]) add(B(-46.03, -45.85, a, b, 27.2, 29.8, "steel", { density: 0.45 }), v); add(B(-46.9, -45.9, -2.4, 2.4, 27, 28.9, "plastic", { density: 1.3 }), v); for (const y of [2, 1.2, 0.35, -0.9, -1.9]) add(B(-47, -45.9, y - 0.18, y + 0.18, 27.2, 29, "copper", { density: 0.4 }), v);
  for (const s of [-1, 1]) { const q = [s * 18.25, 42]; add(plate([[[15.35, 26], [19.6, 26], [20.7, 27.2], [20.7, INNER - 0.1], [15.35, INNER - 0.1]].map(([y, z]) => [s * y, z])], -43.2, -41.8, MG), P.top); for (let i = 0; i < 5; i++) { const z0 = 26.05 + i * 2.01, z1 = z0 + 2.01; add(floor(band([[-34.9 - (SHOULDER - (z0 + z1) / 2) * 0.405, s * 23.3], [-40.9, s * 23.3], [-43.15, s * 20.75]], s * 1.3), z0, z1, MG), P.top); } add(plate([[[15.35, 26.8], [20.1, 26.8], [20.7, 27.5], [20.7, 43.6], [18.7, 46.4], [17.3, 48.5], [15.35, 48.5]].map(([y, z]) => [s * y, z]), disc(q, 1.55, 24)], -43.7, -43.2, "plastic", { density: 1.2 }), v); add(floor([[-40.2, s * 15.35], [-40.2, s * 22], [-40.4, s * 22], [-41.8, s * 20.3], [-41.8, s * 15.35]], 26.05, 26.9, MG), P.top); add(XT(-41.8, -39, q, 1.6, 0.9, MG), P.top); cut(X(-43.2, -41.8, q, 0.9, MG), P.top); screw([-43.1, ...q], "x", 4, P.screwsTop, { headR: 1.45, headH: 0.6, shankR: 0.68 }); }
  const back = [[-20.4, 24.6], [-20.4, 20.4], [-16.8, 17], [-12.4, 17], [-12.4, 21.8], [9.6, 21.8], [9.6, 17], [17.2, 17], [17.2, 25], [16.4, 30.6], [15.2, 32], [15.2, 48.6], [14.4, 49.4], [-14.4, 49.4], [-15.2, 48.6], [-15.2, 32], [-21.4, 31], [-21.4, 26.4]];
  add(plate([back, oct(14.1, EV.z0 - 0.1, EV.z1 + 0.1, 3.4), ...EYE_SCREWS.map((q) => disc(q, 0.85, 12)), ...EYE_TAPS.map((q) => disc(q, 0.75, 12)), ...[[-13.4, 47.6], [13.4, 47.6]].map((q) => disc(q, 0.8, 12))], -33.2, -32.6, "steel"), v);
  for (const q of EYE_TAPS) add(XT(-33.8, -33.2, q, 1.7, 0.75, "steel"), v);
  for (const [y, z] of [[-13.4, 47.6], [13.4, 47.6]]) { add(XT(-40, -33.2, [y, z], 1.4, 0.75, "plastic", black), v); screw([-32.6, y, z], [-1, 0, 0], 4, v, { headR: 1.4, headH: 0.5 }); }
  for (const q of EYE_SCREWS) { add(plate([soft(q[0] - 2.4, q[0] + 2.4, q[1] - 2, q[1] + 2.2, 0.6), disc(q, 0.75, 12)], -32.6, -31.6, "plastic", black), v); screw([-33.2, ...q], "x", 2, v, { headR: 1.5, headH: 0.5 }); }
  for (const s of [-1, 1]) {
    const q = [-22.66, s * 15.58], wing = s < 0 ? [[-16.5, -14], [-23.6, -14], [-23.6, -16.8], [-25.7, -16.8], [-25.7, -19.3], [-16.5, -19.3]] : [[-16.6, 14], [-25.7, 14], [-25.7, 18.5], [-16.6, 18.5]];
    add(floor([wing, disc(q, 0.85, 14)], 37.8, 38.3, "steel"), v); add(ZT(37.5, 37.8, q, 2.1, 0.85, "rubber"), v); add(ZT(38.3, 41.6, q, 1.6, 0.7, MG), P.top); add(B(-23.4, -21.9, s < 0 ? -21.8 : 16.6, s < 0 ? -16.6 : 21.8, 40.2, 41.6, MG), P.top); screw([...q, 37.5], "z", 3.8, P.screwsTop, { headH: 0.6, headR: 1.5 });
  }
  add(floor([[-32.6, -20], [-28.2, -20], [-28.2, -14.7], [-32.6, -14.7]], 30.8, 31.2, "steel"), v);

  const G = { x: -28.9, z: 39.6, y: -15.6 };
  add({ kind: "tube", at: [G.x, G.y, G.z], axis: "y", r: 5.1, inner: 3.2, length: 1.6, material: "plastic", density: 1.5 }, v); add(around("y", 40, [p.box([0, 0, 5.45], [0.45, 1.6, 0.8], "plastic", { density: 1.5 })], "plastic", [G.x, G.y, G.z]), v); add(Y(G.y - 0.6, -13.8, [G.x, G.z], 2.6, "plastic", black), v); add(YT(G.y - 0.5, G.y + 0.4, [G.x, G.z], 3.5, 2.5, "plastic", black), v); screw([G.x, G.y - 0.6, G.z], [0, 1, 0], 2.6, v, { headR: 1.4, headH: 0.4 });
  add(p.strip([[-25.8, -16.8, 45.8], [-29, -16.9, 45.8], [-33.4, -16.6, 43.6]], "y", 0.25, 1.2, "steel"), v); add(B(-31, -26, -17.4, -14, 45.8, 46.1, "steel"), v); 
  const dio = onFacet(-1, -33.3, 47.14), view = onFacet(1, -35.8, 48.8), knob = (f, r, d, m, e = {}) => ({ kind: "cyl", at: f.at((d[0] + d[1]) / 2), axis: f.n, r, length: d[1] - d[0], material: m, ...e });
  add(knob(dio, 3.5, [0.1, 0.95], AL), v); add(knob(dio, 3.9, [0.95, 2.2], AL), v); add({ kind: "cone", at: dio.at(2.6), axis: dio.n, r: 3.95, r2: 3.1, inner: 0, inner2: 0, length: 0.8, material: AL }, v); add(knob(dio, 1, [-5.6, 0.1], "steel"), v); cut(knob(dio, 1.15, [-1.46, 0.06], MG), P.top); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, t = [0, dio.n[2], -dio.n[1]], q = (r, d) => [dio.at(d)[0] + Math.cos(a) * r, dio.at(d)[1] + t[1] * Math.sin(a) * r, dio.at(d)[2] + t[2] * Math.sin(a) * r]; add(p.wire([q(3.88, 1.15), q(3.88, 2.1), q(3.2, 2.75)], 0.2, AL), v); }
  many(p.gear(dio.at(-5), dio.n, { r: 1.9, teeth: 11, width: 1.4, material: "nylon", bore: 1 }), v);
  add(knob(view, 2.35, [-1.5, 0.6], AL), v); cut(knob(view, 2.5, [-1.46, 0.06], MG), P.top); add(knob(view, 0.8, [-3.6, -1.5], "plastic", { density: 1.4 }), v); add({ ...p.box(view.at(-4.2), [1.2, 4, 4], "steel", { hollow: 0.3 }), u: view.n, v: [1, 0, 0] }, v); add(p.strip([[-35.8, view.at(-4.8)[1], view.at(-4.8)[2]], [-35.8, 14.4, 46.6]], "x", 3, 0.9, "plastic", { density: 1.4 }), v);

  const S = { x0: -7, x1: -6.4 }; add(plate([soft(-10.6, 15.8, 29.6, 39.4, 0.8), disc([-8.4, 37.4], 0.8, 12), disc([12.8, 37.4], 0.8, 12)], S.x0, S.x1, "pcb"), v); for (const x of [S.x0 + 0.03, S.x1 - 0.03]) add(plate(soft(-10.2, 15.4, 30, 39, 0.8), x - 0.015, x + 0.015, "copper", { density: 0.6 }), v);
  for (const y of [-8.4, 12.8]) { add(XT(S.x1, -4.2, [y, 37.4], 1.5, 0.85, MG), P.top); screw([S.x0, y, 37.4], "x", 1.9, v, { headR: 1.3, headH: 0.4 }); }
  for (const [y, z, a, b, h, m] of [[8.35, 31.4, 1.7, 2.2, 1.2, "ferrite"], [10.2, 31.4, 1.6, 2, 1.2, "bariumtitanate"], [12, 31, 0.6, 1.2, 0.6, "bariumtitanate"], [12.9, 31, 0.6, 1.2, 0.6, "bariumtitanate"], [13.75, 31, 0.6, 1.2, 0.6, "bariumtitanate"], [14.6, 31, 0.6, 1.2, 0.6, "bariumtitanate"], [8.4, 34.6, 2.6, 2.6, 1.2, "ferrite"], [-7.6, 31.6, 1.6, 0.9, 0.8, "bariumtitanate"], [-7.6, 33.2, 1.6, 0.9, 0.8, "bariumtitanate"], [11.8, 34.4, 1.6, 0.9, 0.8, "bariumtitanate"]]) many(p.smd([S.x0 - h / 2, y, z], [h, a, b], { material: m }), v);
  add(B(S.x0 - 1, S.x0, -5.6, 5.8, 30.2, 32.6, "plastic", { density: 1.6, hollow: 0.3 }), v); add(B(S.x0 - 0.9, S.x0, -1.8, 1.8, 34.4, 38, "plastic", { density: 1.4 }), v);
}
export const EYE_SCREWS = [[-18.64, 22.18], [11.25, 18.2]], EYE_TAPS = [[-14.77, 18.3], [14.6, 18.14]];

export const CUP = { x0: -54.7, x1: -44.4, y: 24.3, z0: 22.8, z1: 51.6 };
const CUP_HALF = [[11.2, 51.6], [13.2, 51.54], [14.7, 51.3], [15.7, 50.96], [16.8, 50.45], [18, 49.95], [19.1, 49.35], [19.7, 48.8], [20.3, 48.15], [21, 47.2], [21.5, 46.4], [22.15, 45.2], [22.8, 43.9], [23.45, 42.4], [23.9, 40.8], [24.15, 39.2], [24.2, 37.6], [24.1, 35.8], [23.92, 33.6], [23.55, 31.9], [23, 30.3], [22.1, 28.6], [21, 27.2], [20.2, 26.45], [19.25, 25.5], [17.7, 24.45], [16.05, 23.6], [13.4, 22.78]];
export function eyecup() {
  const c = P.eyecup, silk = { density: 2 }, eye = [-0.1, 37.6], lift = (pts) => pts.map(([y, z]) => [y, -z]), whole = (half) => [...half.slice().reverse(), ...half.map(([y, z]) => [-y, z])];
  const inset = (d) => CUP_HALF.map(([y, z], i, all) => { const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [y + ((b[1] - a[1]) / l) * d, z - ((b[0] - a[0]) / l) * d]; }).filter(([y, z]) => z > 24.4 || y > 13.4);
  const hood = [[-15.1, 25.3], [-15.1, 48.7], [15.1, 48.7], [15.1, 25.3]], FRONT = -44.2, LIP = [[-45.15, 24.1], [-44.7, 23.05], [-44.45, 21.9], [-44.3, 20.9], [FRONT, 19]];
  add(p.shell({
    front: { outline: lift([...whole(CUP_HALF), ...[[-13.4, 24.2]], ...whole(inset(1.3)).reverse(), ...[[13.4, 24.2]]]), depth: FRONT - CUP.x0, from: CUP.x0, fillet: 0.3, smooth: false },
    top: { outline: [...LIP.slice().reverse().map(([x, y]) => [x, -y]), [-46.3, -24.15], [-50.6, -23.8], [-53.9, -24], [-54.4, -23.2], [-54.55, -19.4], [-53.8, -13.5], [-53.25, -8.3], [-53, 0], [-53.25, 8.3], [-53.8, 13.5], [-54.55, 19.4], [-54.35, 23.2], [-53.9, 24], [-50.6, 23.8], [-46.3, 24.15], ...LIP], depth: CUP.z1 - CUP.z0, from: CUP.z0, fillet: 0.3, smooth: false },
    side: { outline: lift([[-44.55, 22.7], [-44.3, 23.6], [FRONT, 25], [FRONT, 43], [-44.5, 46], [-45, 49.5], [-45.15, 51.7], [-53.45, 51.7], [-53.6, 51.1], [-53.82, 50.6], [-54.07, 50.05], [-54.22, 49.5], [-54.4, 49], [-54.75, 48.2], [-54.75, 22.7], [-48.1, 22.7], [-47.7, 23.5], [-45.6, 23.5], [-45.2, 22.7]]), depth: 48.8, from: -24.4, fillet: 0.3, smooth: false },
  }, 0, "rubber", silk), c);
  const lipIn = [...whole(inset(0.6)), [13.4, 24.4], [-13.4, 24.4]], reach = (a) => { let far = 0; for (let i = 0; i < lipIn.length; i++) { const [y0, z0] = lipIn[i], [y1, z1] = lipIn[(i + 1) % lipIn.length], c = Math.cos(a), n = Math.sin(a), ey = y1 - y0, ez = z1 - z0, det = c * ez - n * ey; if (Math.abs(det) < 1e-9) continue; const g = ((y0 - eye[0]) * ez - (z0 - eye[1]) * ey) / det, h = ((y0 - eye[0]) * n - (z0 - eye[1]) * c) / det; if (g > 0 && h >= -1e-6 && h <= 1 + 1e-6) far = Math.max(far, g); } return far; };
  const BOWL = [[0, -54.55], [0.03, -54.4], [0.2, -53.2], [0.36, -52.1], [0.52, -51.55], [0.76, -50.95], [1, -50.35]], level = (t) => { let i = 0; while (i < BOWL.length - 2 && t > BOWL[i + 1][0]) i++; const [a, b] = [BOWL[i], BOWL[i + 1]]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); }, STEPS = [...Array.from({ length: 13 }, (_, i) => i * 0.03), 0.42, 0.49, 0.57, 0.66, 0.76, 0.88, 1];
  const loop = (t) => Array.from({ length: 56 }, (_, i) => { const a = (i / 56) * Math.PI * 2 - Math.PI / 2, r = reach(a) + (11.6 - reach(a)) * t, y = eye[0] + Math.cos(a) * r, z = eye[1] + Math.sin(a) * r; return [y, Math.abs(y) < 13.2 ? Math.max(z, 26.4) : z]; });
  for (let i = 0; i + 1 < STEPS.length; i++) { const mid = level((STEPS[i] + STEPS[i + 1]) / 2), [far, near] = [loop(STEPS[i]), loop(Math.min(0.999, STEPS[i + 1] + 0.006))], deep = mid > -52.9 ? 0.55 : 0.1, at = [mid - deep, mid - deep + 1.1, "rubber", { density: 2.4 }]; if (mid > -52.9) add(plate([far, near], ...at), c); else { const x = mid - deep, edge = Math.max(14.5, x < -54.45 ? 18.8 : 13.5 + ((-53.8 - x) / 0.75) * 5.9); for (const s of [-1, 1]) add(plate([...far.filter(([y]) => s * y > edge), ...near.filter(([y]) => s * y > edge).reverse()], ...at), c); } }
  add(plate([disc(eye, 11.7, 44).map(([y, z]) => [y, Math.max(z, 26.4)]), disc(eye, 9.25, 36), soft(-3.5, 3.3, 26.5, 30, 0.4)], -50.9, -49.8, "rubber", silk), c);
  add(plate([disc(eye, 11.4, 44).map(([y, z]) => [y, Math.max(z, 26.4)]), disc(eye, 9.25, 36), soft(-3.5, 3.3, 26.5, 30, 0.4)], -52.6, -50.9, "rubber", silk), c); add(plate([disc(eye, 10.6, 40), disc(eye, 9.4, 36), soft(-3.5, 3.3, 25.4, 30, 0.4)], -49.8, -48, "rubber", silk), c);
  add(plate([[-12.92, 22.7], [-12.92, 23.94], [-12.25, 25.05], [-11.4, 25.95], [-10.5, 26.35], [-3.6, 26.35], [-3.2, 25.7], [-2.2, 25.35], [2.1, 25.35], [3.1, 25.7], [3.5, 26.35], [10.5, 26.35], [11.4, 25.95], [12.25, 25.05], [12.92, 23.94], [12.92, 22.7]], -53, -51.2, "plastic", { density: 1.2 }), c);
  for (const [x0, x1, z0] of [[-51.2, -49.6, 22.7], [-49.6, -48.4, 22.95], [-48.4, -47.9, 23.55]]) add(B(x0, x1, -12.6, 12.6, z0, 24.2, "plastic", { density: 1.2 }), c); for (const s of [-1, 1]) add(B(-49.1, -46.3, ...[s * 23.7, s * 24.27].sort((a, b) => a - b), 37.3, 41, "rubber", silk), c); for (const y of [-12, -7.6, 7.6, 12]) add(B(-51.2, -48.4, y - 0.6, y + 0.6, 24.2, 25.9, "plastic", { density: 1.2 }), c);
  add(plate([[[-16.4, 24.2], [-16.4, 49.4], [-15, 50.4], [15, 50.4], [16.4, 49.4], [16.4, 24.2]], hood], -48, -43.7, "plastic", { density: 1.2 }), c);
  for (const s of [-1, 1]) {
    add(B(-47.85, -47.45, ...[s * 14.8, s * 20.7].sort((a, b) => a - b), 34.4, 42.6, "steel"), c); add(B(-49.2, -47.85, ...[s * 17.75, s * 18.65].sort((a, b) => a - b), 37.1, 40.1, "steel"), c); add(B(-47.45, -46.2, ...[s * 17.75, s * 18.65].sort((a, b) => a - b), 37.1, 40.1, "steel", { density: 0.5 }), c); add(B(-46.1, -45.85, ...[s * 16.7, s * 20.7].sort((a, b) => a - b), 35.4, 41.6, "steel"), c);
    add(p.strip([[-47.4, s * 17.4, 38.6], [-46, s * 17, 38.6], [-44, s * 16.6, 38.6]], "z", 5.4, 0.3, "steel"), c);
    add(plate(soft(...[s * 16.3, s * 22.6].sort((a, b) => a - b), 33.6, 43.4, 0.8), -47.4, -46.2, "plastic", { density: 1.2 }), c);
  }
}
