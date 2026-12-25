import * as p from "../../kit/parts.mjs";
import { rect, circle, offset, r2 } from "./tools.mjs";

export const PCB = { z0: 30.62, z1: 31.6 };
export const CORNERS = [[-52.45, 44.3], [52.15, 44.3], [-47.85, -47.5], [47.5, -47.65]];
export const OUTPUT = [[-50.62, -31.1], [-50.66, -38.2]];
export const FAN_POST = [-25.7, -49.63], SSD_POST = [26.72, -42.95];
const CANS = {
  a: [[-47.6, 42.05], [-1.0, 42.05], [-1.0, 38.0], [3.3, 38.0], [3.3, 8.3], [-20.4, 8.3], [-20.4, -2.75], [-53.9, -2.75], [-53.9, 34.2], [-47.6, 34.2]],
  b: rect(-45.7, -38.1, -20.45, -14.05), c: rect(27.7, -35.85, 53.2, 9.55),
  d: [[-47.7, 42.15], [0.0, 42.15], [4.4, 37.5], [4.4, 9.7], [-22.2, 9.7], [-22.2, -25.25], [-53.9, -25.25], [-53.9, 28.0], [-47.7, 28.0]],
  e: [[-20.5, 8.05], [53.2, 8.05], [53.2, -41.1], [38.15, -41.1], [38.15, -56.85], [-38.2, -56.85], [-38.2, -41.6], [-46.05, -41.6], [-46.05, -26.95], [-20.5, -26.95]],
};
export const TANTALUM = {
  top: [[-51.1, -15.5, -43.1, -12.9, 1, 2.6], [21.4, -34.6, 29.2, -32.1, 1, 2.5], [15.9, -39.6, 23.7, -37.1, 1, 2.4], [43.0, -36.6, 50.7, -33.9, -1, 2.9], [46.4, -26.7, 49.9, -24.1, -1, 2.5], [46.4, -30.1, 49.9, -27.8, -1, 2.6], [30.3, -16.9, 33.6, -13.7, -1, 1.9], [40.5, -16.9, 44.6, -13.7, -1, 1.8]],
  topv: [[-52.1, -2.2, -49.3, 1.4, 1, 2.0], [-48.5, -2.2, -45.7, 1.4, 1, 2.0], [-52.1, -6.8, -49.3, -3.2, 1, 2.0], [-48.5, -6.8, -45.7, -3.2, 1, 2.0], [-41.9, -17.7, -39.0, -12.9, 1, 1.8], [31.6, -39.4, 33.9, -31.6, 1, 2.8], [36.7, -39.4, 39.0, -31.6, 1, 2.8], [35.6, -19.8, 38.2, -14.9, 1, 1.7]],
  bot: [[-43.6, -19.1, -35.6, -16.2, -1, 2.3], [-43.6, -24.1, -35.6, -21.2, -1, 2.3], [-43.6, -29.1, -35.6, -26.2, -1, 2.3], [-10.9, 35.1, -7.2, 37.7, -1, 2.0], [-10.9, 31.8, -7.2, 34.4, -1, 2.0], [29.9, -16.9, 32.7, -14.1, 1, 1.6], [35.4, -16.6, 37.8, -13.9, 1, 1.6], [41.2, -16.9, 44.5, -14.1, 1, 1.6]],
};

export function tantalum(k, part, [x0, y0, x1, y1, dir, h], face, up, vertical = false) {
  const { box } = k, a0 = vertical ? y0 : x0, a1 = vertical ? y1 : x1, b0 = vertical ? x0 : y0, b1 = vertical ? x1 : y1, L = a1 - a0, z = (d) => face + up * d;
  const put = (u0, u1, v0, v1, d0, d1, m, e) => { const zs = [z(d0), z(d1)].sort((p_, q) => p_ - q); return vertical ? box(v0, u0, zs[0], v1, u1, zs[1], m, part, e) : box(u0, v0, zs[0], u1, v1, zs[1], m, part, e); };
  const slug = L > 6 ? 0.46 : 0.66, s0 = dir > 0 ? a0 + L * 0.13 : a1 - L * (0.13 + slug), s1 = s0 + L * slug, wireFrom = dir > 0 ? s1 : a0 + 0.5, wireTo = dir > 0 ? a1 - 0.5 : s0;
  put(a0 + 0.12, a1 - 0.12, b0, b1, 0.12, h, "plastic", { density: 1.8 });
  put(s0, s1, b0 + 0.2, b1 - 0.2, 0.35, h - 0.2, "tantalum", { density: 0.42 });
  const mid = (b0 + b1) / 2, weld = dir > 0 ? wireTo : wireFrom; put(wireFrom, wireTo, mid - 0.1, mid + 0.1, h * 0.5 - 0.1, h * 0.5 + 0.1, "tantalum", { density: 0.6 }); put(weld - 0.25, weld + 0.25, mid - 0.3, mid + 0.3, 0.14, h * 0.5 + 0.15, "nickel", { density: 0.4 });
  for (const [e, s] of [[a0, 1], [a1, -1]]) { put(...[e, e + s * 0.14].sort((q, w) => q - w), b0 + 0.15, b1 - 0.15, 0, h * 0.62, "nickel"); put(...[e, e + s * 1.1].sort((q, w) => q - w), b0 + 0.15, b1 - 0.15, 0, 0.14, "nickel"); }
}

export function logicBoard(k, L, SMALL, part) {
  const { add, box, plate, disc, ring, wall, loop, slab } = k, { z0, z1 } = PCB, NI = "nickel", PL = "plastic", ST = "steel", D = 1.8;
  const holes = [...OUTPUT.map((c) => circle(1.6, c, 16)), ...CORNERS.slice(2).map((c) => circle(1.75, c, 20)), circle(1.5, FAN_POST, 16), circle(1.5, SSD_POST, 16), ...[[-20.8, 20.5], [20.3, 20.5]].map((c) => circle(1.35, c, 16)), ...[[-14.7, 2.3], [21.7, 2.3], [-14.7, -21.2], [21.6, -21.2]].map((c) => circle(1.8, c, 18)), circle(1.65, [-47.2, 50.4], 18), circle(1.35, [40.6, 39.2], 16)];
  plate([L.pcb, ...holes], z0, z1, "pcb", part, { density: 1.3 }); for (const z of [z0 + 0.2, z1 - 0.3]) plate([offset(L.pcb, 0.35), ...holes], z, z + 0.1, "copper", part, { density: 0.9 });
  for (const s of [-1, 1]) {
    const x = s < 0 ? -52.5 : 52.1, tab = s < 0 ? [[-57.0, 46.0], [-55.6, 48.6], [-49.4, 48.6], [-48.6, 46.0], [-48.6, 29.4], [-55.8, 29.4], [-55.8, 26.4], [-57.0, 26.4]] : [[48.0, 46.0], [49.0, 48.6], [55.2, 48.6], [56.4, 46.0], [56.4, 30.4], [54.6, 29.4], [47.8, 29.4], [47.8, 42.6]];
    plate([tab, circle(1.75, [x, 44.4], 20)], z1 + 0.12, z1 + 0.42, ST, part, { density: 0.6 });
    add(p.lineup(3, [2.05, 0, 0], [p.lineup(4, [0, 2.25, 0], [p.box([(s < 0 ? -54.4 : 49.2), 30.7, z1 + 0.06], [1.75, 1.95, 0.12], "solder", { density: 0.8 })], "solder")], "solder"), part);
  }
  const lidA = [CANS.a, circle(3.3, [-20.8, 20.5], 28)]; plate(lidA, 27.6, 27.76, NI, part, { density: 0.8 });
  for (const q of [CANS.b, CANS.c]) { const cut = 1.75, inn = offset(q, cut), [a, b, c, d] = inn; plate([q, [[a[0] + 2.6, a[1]], b, [c[0], c[1] - 3.4], [c[0] - 3.4, c[1]], d, [a[0], a[1] + 2.6]]], 27.6, 27.76, NI, part, { density: 0.9 }); }
  for (const q of [CANS.a, CANS.b, CANS.c]) wall(loop(q), 0.18, 27.76, 30.3, NI, part);
  for (const q of [CANS.d, CANS.e]) { const inn = offset(q, 1.75); plate([q, inn], 34.0, 34.16, NI, part, { density: 0.9 }); wall(loop(q), 0.18, 31.95, 34.0, NI, part); }
  for (const [face, za, zb] of [["bot", 30.3, z0], ["top", z1, 31.95]]) for (const g of L.feet[face]) for (const [x, y, l, a] of g) { slab(x, y, l, 0.2, a, za, zb, NI, part); slab(x, y, l + 0.1, 0.55, a, face === "bot" ? zb - 0.18 : za, face === "bot" ? zb : za + 0.18, "solder", part, { density: 0.7 }); }
  const cover = offset(L.pcb.filter(([, y]) => y < 41.5), 0.3);
  plate([cover, ...CORNERS.slice(2).map((c) => circle(3.7, c, 24)), rect(-53.4, -43.2, -46.6, -26.6, 1.0), rect(-44.0, -53.4, -39.9, -47.6, 0.6)], 34.4, 34.6, PL, part, { density: 1.6 });

  const balls = (x0, y0, nx, ny, pitch, face, up, r = 0.16, dx = pitch) => add(p.lineup(nx, [dx, 0, 0], [p.lineup(ny, [0, pitch, 0], [p.sphere([x0, y0, face + up * 0.13], r, "solder")], "solder")], "solder"), part);
  const chip = (x0, y0, x1, y1, face, up, h, die = 0.62) => { const s = (d) => face + up * d, a = Math.min(s(0.25), s(h)), b = Math.max(s(0.25), s(h)); box(x0, y0, a, x1, y1, b, PL, part, { density: 1.7 }); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) * die / 2, d = (y1 - y0) * die / 2; box(cx - w, cy - d, Math.min(s(0.4), s(0.65)), cx + w, cy + d, Math.max(s(0.4), s(0.65)), "silicon", part); };
  box(-10.1, -24.1, 29.9, 17.4, 1.4, 30.35, "pcb", part, { density: 1.3 });
  balls(-9.75, -23.75, 54, 50, 0.5, z0, -1, 0.15);
  box(-7.7, -14.6, 29.32, 14.7, 0.0, 29.9, "silicon", part);
  for (const [a, b, c, d] of [[-10.1, -15.9, -8.5, 1.4], [15.6, -15.9, 17.4, 1.4], [-8.5, 0.0, 15.6, 1.4]]) box(a, b, 29.1, c, d, 29.9, NI, part, { density: 0.42 });
  for (const [a, b] of [[-10.0, 3.2], [4.0, 17.3]]) { box(a, -24.0, 29.05, b, -16.3, 29.9, PL, part, { density: 1.8 }); for (let i = 0; i < 3; i++) box(a + 0.9 + i * 0.4, -23.2, 29.2 + i * 0.2, b - 0.9 - i * 0.4, -17.1, 29.3 + i * 0.2, "silicon", part); add(p.lineup(30, [0.42, 0, 0], [p.box([a + 0.5, -20.1, 29.82], [0.16, 6.9, 0.1], "copper", { density: 0.5 })], "copper"), part); }
  for (const x of [-6.9, -5.9, 11.9, 12.9]) add(p.lineup(7, [0, 0.62, 0], [p.box([x, -4.6, 29.6], [0.42, 0.36, 0.42], "bariumtitanate", { density: 0.4 })], "bariumtitanate"), part);
  chip(35.3, -6.6, 43.5, 1.6, z0, -1, 0.95); balls(35.7, -6.2, 19, 19, 0.41, z0, -1, 0.13);
  chip(-32.5, -26.9, -27.0, -20.4, z0, -1, 0.95); balls(-32.1, -26.5, 12, 15, 0.41, z0, -1, 0.13);
  for (const x0 of [-44.4, -34.7, -25.0]) { chip(x0, 26.4, x0 + 4.6, 32.5, z0, -1, 0.8); balls(x0 + 0.3, 26.75, 9, 12, 0.5, z0, -1, 0.17); }
  for (const [x0, y0] of [[-49.9, 19.0], [-50.1, 5.6], [-40.4, 5.6]]) { box(x0, y0, z1 + 0.05, x0 + 5.7, y0 + 7.15, z1 + 0.85, PL, part, { density: 2.0 }); add(p.lineup(12, [0.46, 0, 0], [p.lineup(15, [0, 0.46, 0], [p.sphere([x0 + 0.3, y0 + 0.35, z1 + 0.16], 0.2, "solder")], "solder")], "solder"), part); for (let i = 0; i < 4; i++) box(x0 + 0.7, y0 + 2.9 + i * 0.95, z1 + 0.25, x0 + 5.0, y0 + 3.35 + i * 0.95, z1 + 0.5, "copper", part, { density: 0.6 }); }
  chip(-37.7, -40.1, -29.9, -32.1, z1, 1, 0.95); balls(-37.3, -39.8, 12, 12, 0.65, z1, 1, 0.19);
  chip(29.9, 21.9, 43.2, 33.5, z1, 1, 1.0); balls(30.4, 22.4, 16, 14, 0.8, z1, 1, 0.22);
  chip(-6.6, 27.6, -0.3, 32.9, z1, 1, 0.9); for (let i = 0; i < 12; i++) box(-6.3 + i * 0.5, 27.9, z1, -6.05 + i * 0.5, 32.6, z1 + 0.16, "solder", part, { density: 0.5 });
  chip(13.0, 24.7, 16.3, 29.4, z1, 1, 0.8); for (const x of [13.35, 14.2, 15.05, 15.9]) box(x - 0.2, 25.0, z1, x + 0.2, 29.1, z1 + 0.16, "solder", part, { density: 0.4 });
  chip(28.4, -5.4, 32.1, -1.5, z1, 1, 0.8); balls(28.7, -5.1, 8, 8, 0.44, z1, 1, 0.15);
  for (const [a, b, c, d, h, n] of [[33.4, 13.2, 38.9, 18.7, 0.9, 12], [29.7, -26.6, 33.2, -22.3, 0.8, 8], [31.2, -51.2, 34.2, -46.6, 0.8, 8]]) { chip(a, b, c, d, z1, 1, h, 0.5); box(a + 0.75, b + 0.75, z1, c - 0.75, d - 0.75, z1 + 0.2, "solder", part, { density: 0.28 }); for (const [e, f, vert] of [[a + 0.2, b, 1], [c - 0.2, b, 1], [b + 0.2, a, 0], [d - 0.2, a, 0]]) { const len = (vert ? d - b : c - a) - 1.4; add(p.lineup(n, vert ? [0, len / (n - 1), 0] : [len / (n - 1), 0, 0], [vert ? p.box([e, b + 0.7, z1 + 0.1], [0.55, 0.22, 0.2], "solder", { density: 0.6 }) : p.box([a + 0.7, e, z1 + 0.1], [0.22, 0.55, 0.2], "solder", { density: 0.6 })], "solder"), part); } }
  for (const x of [-6.1, 10.0]) for (const y of [-0.4, -23.9]) box(x, y, z1, x + 3.55, y + 5.2, z1 + 0.72, "nickel", part, { density: 0.42 });
  {
    const [a, b, c, d] = [-44.9, -10.2, -35.2, 0.2]; box(a, b, z1 + 0.35, c, d, z1 + 3.05, "ferrite", part, { density: 0.8 });
    for (let i = 0; i < 4; i++) ring((a + c) / 2, (b + d) / 2, 3.9 - i * 0.55, 3.45 - i * 0.55, z1 + 0.9, z1 + 2.6, "copper", part, { density: 0.16 });
    for (const [y0, y1] of [[-2.3, 0.45], [-10.6, -7.9]]) box(-41.7, y0, z1, -38.4, y1, z1 + 0.4, "copper", part);
  }
  for (const t of TANTALUM.top) tantalum(k, part, t, z1, 1);
  for (const t of TANTALUM.topv) tantalum(k, part, t, z1, 1, true);
  for (const t of TANTALUM.bot) tantalum(k, part, t, z0, -1);
  for (const [a, b, c, d, h] of [[29.2, -26.4, 35.6, -18.8, 2.85], [36.8, -26.4, 43.2, -18.8, 2.85], [44.2, -26.2, 49.6, -19.6, 2.4], [-6.1, 34.0, -3.6, 38.0, 1.5]]) {
    const cx = (a + c) / 2, cy = (b + d) / 2, w = c - a, small = w < 3; box(a, b + (small ? 0.3 : 0.9), z0 - h, c, d - (small ? 0.3 : 0.9), z0 - 0.2, "ferrite", part, { density: 0.78 });
    for (let i = 0; i < 3; i++) add(p.tube([cx, cy, z0 - h / 2 - 0.1], "z", w * (0.36 - i * 0.07), w * (0.31 - i * 0.07), h - 0.9, "copper", { density: 0.2 }), part);
    for (const [y0, y1] of [[b, b + (small ? 0.7 : 1.9)], [d - (small ? 0.7 : 1.9), d]]) box(cx - w * 0.24, y0, z0 - (small ? 1.2 : 1.0), cx + w * 0.24, y1, z0, "copper", part, { density: 0.8 });
  }
  for (const [a, b, c, d] of [[-48.6, 21.8, -46.3, 25.0], [-38.6, 20.0, -36.3, 23.3], [-28.9, 19.1, -26.7, 22.4]]) { box(a, b, z0 - 0.75, c, d, z0 - 0.1, "ferrite", part, { density: 1.0 }); box(a + 0.2, b + 0.2, z0 - 0.14, c - 0.2, d - 0.2, z0, "solder", part, { density: 0.25 }); }
  box(-41.2, -23.4, z1, -37.0, -20.2, z1 + 1.0, PL, part, { density: 2 }); add(p.lineup(8, [0.5, 0, 0], [p.box([-40.9, -20.3, z1 + 0.1], [0.24, 0.9, 0.2], "solder")], "solder"), part); box(-40.6, -23.2, z1 + 0.05, -37.6, -21.2, z1 + 0.4, "copper", part, { density: 0.55 });

  const lay = (list, face, up, cap) => { for (const [x, y, w, h, , mean, top, near] of list) { const t = r2(Math.min(up < 0 && x > -20 && x < 26.5 && y > -30 && y < 7.5 ? 1.34 : cap, Math.max(0.28, top * 0.92))), big = w * h > 2.2 && near < 0.45; box(x - w / 2, y - h / 2, up > 0 ? face : face - t, x + w / 2, y + h / 2, up > 0 ? face + t : face, big ? "ferrite" : "bariumtitanate", part, { density: r2(big ? near * 1.3 : Math.min(0.62, Math.max(0.1, near * 0.62)), 100) }); } };
  const free = (list) => list.filter(([x, y]) => !(x > -46 && x < -29 && y > -53 && y < -46.4) && !(x > -45.6 && x < -33 && y > -45.8 && y < -41.2) && !(x > -53.4 && x < -48.4 && y > -24.8 && y < -18.6) && !(x > 48.8 && x < 53.8 && y > -43 && y < -37.6) && !(Math.hypot(x - 45.2, y + 53.2) < 2.4) && !(Math.hypot(x - 35.3, y + 45.4) < 2));
  lay(SMALL.top, z1, 1, 2.4); lay(free(SMALL.bot), z0, -1, 2.6);
  for (const [x, y, w, h, t] of [[35.05, -46.15, 1.0, 0.9, 0.6], [-51.0, 22.2, 1.1, 0.9, 0.6]]) box(x - w / 2, y - h / 2, z1, x + w / 2, y + h / 2, z1 + t, "bariumtitanate", part, { density: 0.4 });
  box(-49.2, -25.4, z0 - 0.5, -47.9, -24.7, z0, "bariumtitanate", part, { density: 0.3 });
  box(-52.7, -24.0, 29.0, -48.8, -19.2, z0 - 0.02, PL, part, { density: D });
  for (const x of [-51.3, -50.2]) { box(x - 0.24, -23.7, 29.25, x + 0.24, -19.0, 29.6, "brass", part); box(x - 0.2, -23.9, 29.5, x + 0.2, -22.3, z0, "brass", part); }
  for (const x of [-52.35, -49.15]) box(x - 0.3, -20.5, 29.2, x + 0.3, -19.5, z0, NI, part);
  box(49.6, -42.5, 29.3, 53.3, -37.9, z0 - 0.02, PL, part, { density: D }); box(52.3, -42.0, 29.9, 53.25, -38.3, z0, NI, part, { density: 0.8 });
  add(p.lineup(8, [0, 0.5, 0], [p.box([51.2, -41.95, 29.95], [2.4, 0.22, 0.5], "copper", { density: 0.8 })], "copper"), part);
  for (const y of [-42.24, -38.57]) box(49.0, y - 0.22, 30.0, 49.8, y + 0.22, z0, NI, part);

  for (const [x, y] of OUTPUT) { disc(x, y, 2.75, z1, z1 + 0.35, "copper", part, { density: 0.6 }); }
  const [fx, fy] = FAN_POST; ring(fx, fy, 2.75, 1.4, 19.6, z0, ST, part); ring(fx, fy, 1.45, 1.38, z0, z1 + 0.3, ST, part); disc(fx, fy, 1.4, 24.5, z1 + 0.3, ST, part);
  const [sx, sy] = SSD_POST; ring(sx, sy, 2.75, 1.4, 26.15, z0, ST, part); disc(sx, sy, 1.4, 27.8, z1 + 0.3, ST, part);
}
