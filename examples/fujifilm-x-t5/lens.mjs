import * as p from "../../kit/parts.mjs";
import { P, X, XT, add, around, cut, many, plate, screw } from "./model.mjs";
import { arc } from "./front.mjs";

const AL = "aluminium", GF = { density: 1.5 }, NY = { density: 1.4 }, on = (deg, r) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r], span = (a, b) => ({ arc: [a - 90, b - 90] });
const ringOf = (into, x0, x1, r, inner, m, e = {}) => add(p.tube([(x0 + x1) / 2, 0, 0], "x", r, inner, x1 - x0, m, e), into);
const sectorOf = (into, x0, x1, r, inner, from, to, m, e = {}) => add(p.cone([(x0 + x1) / 2, 0, 0], "x", [r, r], x1 - x0, m, { inner, inner2: inner, ...span(from, to), ...e }), into);
const sheet = (r0, r1, from, to, n = 36) => [...Array.from({ length: n + 1 }, (_, i) => on(from + ((to - from) * i) / n, r1)), ...Array.from({ length: n + 1 }, (_, i) => on(to - ((to - from) * i) / n, r0))];
const spoke = (into, deg, x0, x1, r0, r1, wide, m, e = {}) => { const a = (deg * Math.PI) / 180, r = (r0 + r1) / 2; add({ ...p.box([(x0 + x1) / 2, Math.cos(a) * r, Math.sin(a) * r], [r1 - r0, x1 - x0, wide], m, e), u: [0, Math.cos(a), Math.sin(a)], v: [1, 0, 0] }, into); };
const block = (into, deg, r, x, [t, along, high], m, e = {}) => { const a = (deg * Math.PI) / 180, [y, z] = on(deg, r); add({ ...p.box([x, y, z], [t, along, high], m, e), u: [1, 0, 0], v: [0, -Math.sin(a), Math.cos(a)] }, into); };
const pinned = (into, deg, r, x, length, dir, o = {}) => screw([x, ...on(deg, r)], dir > 0 ? "x" : [-1, 0, 0], length, into, { headR: 1, headH: 0.5, shankR: 0.5, ...o });

export const OPTICS = [
  { name: "L11", front: 41.74, back: 38.95, r: 13.95, rim: [39.7, 38.4], clear: [13.95, 13.84], material: "lanthanumflint" },
  { name: "L12", front: 38.85, back: 34.84, r: 12.2, rim: [35.9, 34.84], material: "lanthanumcrown" },
  { name: "L13", front: 34.84, back: 33.91, r: 12, rim: [34.84, 33.05], clear: [12, 11.3], material: "niobiumflint" },
  { name: "L21", front: 30.7, back: 29.85, r: 8.35, rim: [30.86, 28.4], clear: [8.2, 7.4], material: "lanthanumcrown" },
  { name: "L31", front: 18.36, back: 15.23, r: 8.6, rim: [18.06, 16.9], material: "phosphatecrown" },
  { name: "L32", front: 15.01, back: 10.62, r: 8.7, rim: [16.6, 15.35], clear: [7.85, 8.7], material: "lanthanumcrown", density: 1.05 },
  { name: "L33", front: 10.62, back: 9.76, r: 10.5, rim: [15.35, 7.05], clear: [8.7, 10.4], material: "titaniumflint" },
  { name: "L34", front: 9.76, back: 2.26, r: 11.15, rim: [6.8, 5.2], material: "lanthanumcrown", density: 1.05 },
  { name: "L35", front: -3.26, back: -4.26, r: 11.3, rim: [0.45, -3.6], clear: [10.5, 11.3], material: "crownglass" },
];
export const STOP = 22.35, LEAD = on(142, 19), DRIVE = on(236, 19.4);

export function barrel() {
  const b = P.barrel, i = P.iris, f = P.focus;
  for (const e of OPTICS) many(p.lensElement([0, 0, 0], "x", e), P.glass);
  many(p.turned("x", [[0.05, 27.7], [0.05, 28.05], [0.9, 28.05], [1.2, 28.9], [2.3, 29.4], [9.5, 29.45], [9.5, 27.9], [2, 27.9], [1.8, 27.7]], AL), b);
  many(p.turned("x", [[9.8, 28.1], [9.8, 29.5], [10.3, 29.9], [16, 29.9], [16.4, 29.5], [17, 29.5], [20.6, 27.55], [20.9, 27.1], [20.9, 25.5], [16.8, 28.1]], AL), i);
  many(p.turned("x", [[21.1, 25.8], [21.1, 27.5], [25.2, 27.5], [27.5, 26.3], [28.2, 26.3], [28.2, 24.9], [25.2, 25.8]], AL), b);
  many(p.turned("x", [[28.5, 25.1], [28.5, 26.7], [35.8, 26.7], [38, 25.05], [38, 23.6], [35.4, 25.1]], AL), f);
  many(p.turned("x", [[38.7, 22.6], [38.7, 24.4], [39, 25.05], [40.2, 25.05], [40.8, 23.9], [41, 23.2], [45.4, 23.15], [45.9, 21.9], [45.9, 21.5], [41, 21.7]], AL), b);
  add(around("x", 118, [p.box([0, 0, 29.72], [5.7, 0.8, 0.44], AL)], AL, [13.15, 0, 0]), i); add(around("x", 174, [p.box([0, 0, 26.72], [7.2, 0.5, 0.4], AL)], AL, [32.1, 0, 0]), f);
  for (let k = 0; k < 6; k++) ringOf(b, 41.42 + k * 0.75, 41.77 + k * 0.75, 21.75, 21.25, AL);
  for (const a of [46, 166, 286]) sectorOf(b, 42.4, 43.5, 24.5, 23.1, a, a + 43, AL);

  ringOf(b, 0.05, 2.15, 27.7, 19.4, "brass"); cut(X(0.05, 1.2, [17.3, -17.4], 1.25, "brass"), b); ringOf(b, 2.17, 2.33, 27.4, 21, "steel"); ringOf(b, -3.75, 0.05, 20.15, 19.4, "brass");
  for (const a of [90, 210, 330]) sectorOf(b, -3.7, -2.5, 21.12, 20.15, a - 24, a + 24, "brass");
  for (const d of [26, 122, 209, 307]) { const q = on(d, 24.5); cut(X(0.05, 0.75, q, 1.45, "brass"), b); screw([0.75, ...q], "x", 4.8, b, { headR: 1.4, headH: 0.65, shankR: 0.7 }); add(XT(2.33, 7.4, q, 1.7, 0.7, "plastic", GF), b); }

  for (const [x0, x1] of [[2.4, 6.6], [16.4, 18], [19.2, 21], [33.4, 36.1]]) ringOf(b, x0, x1, 24.8, 23.4, "plastic", GF);
  for (const [from, to] of [[52, 122], [160, 218], [292, 388]]) sectorOf(b, 6.6, 16.4, 24.8, 23.4, from, to, "plastic", GF); for (const [from, to] of [[-20, 40], [84, 124], [160, 300]]) sectorOf(b, 21, 33.4, 24.8, 23.4, from, to, "plastic", GF); ringOf(b, 18, 19.2, 24.8, 23.4, "plastic", GF);
  for (const [x, r, k] of [[2.8, 26.85, 24.7], [8.8, 27.9, 24.7], [22, 25.8, 24.7], [27.4, 25, 24.7], [39.4, 22.7, 21.8]]) ringOf(b, x - 0.45, x + 0.45, r, k, "plastic", GF);
  for (const d of [62, 104, 178, 200, 296, 330, 352]) { const q = on(d, 22.3); add(XT(6.2, 33.8, q, 1.25, 0.5, "plastic", GF), b); pinned(b, d, 22.3, 33.8, 4, -1, { headR: 1.05 }); }
  for (const d of [20, 95, 170, 245, 320]) { const q = on(d, 22.5); add(XT(37.6, 38.95, q, 1.1, 0.5, "plastic", GF), b); cut(X(36.3, 37.6, q, 0.78, "plastic", { density: 1.35 }), P.lensCells); pinned(b, d, 22.5, 39, 3, -1); }
  for (const d of [44, 88, 170, 212, 288, 344]) { sectorOf(b, 7.4, 16.2, 27.8, 24.8, d - 1, d + 1, "plastic", GF); sectorOf(b, 28.6, 33.2, 24.95, 24.8, d - 2, d + 2, "plastic", GF); }
  ringOf(b, 40.65, 41.35, 21.8, 14.3, "plastic", { density: 1.3 }); for (let k = 0; k < 4; k++) ringOf(b, 41.35, 41.7, 20.4 - k * 1.5, 20 - k * 1.5, "plastic", { density: 1.3 });
}

export function cells() {
  const c = P.lensCells, collar = (x0, x1, r, inner, d = 1.35) => ringOf(c, x0, x1, r, inner, "plastic", { density: d });
  collar(38.3, 40.7, 16, 14); collar(32.4, 38.3, 16, 12.25); collar(32.4, 33, 12.25, 11.4); collar(37.9, 38.35, 14, 12.6); ringOf(c, 39.9, 40.7, 15.4, 14.02, AL); collar(36.3, 37.6, 23.2, 16);
  for (let i = 0; i < 6; i++) spoke(c, i * 60 + 12, 32.4, 36.3, 16, 23.2, 1.2, "plastic", NY); for (const d of [42, 162, 282]) { pinned(c, d, 20, 37.6, 2.6, -1); add(XT(34, 36.3, on(d, 20), 1.4, 0.5, "plastic", NY), c); }
  collar(15.4, 20.4, 12.2, 8.75); collar(18.1, 18.8, 8.75, 7.2); collar(6.9, 15.4, 13, 10.55); collar(4.4, 6.9, 13, 11.2); collar(4.4, 4.95, 11.2, 10.4);
  for (const [from, to] of [[-20, 30], [47, 128], [160, 224], [292, 340]]) sectorOf(c, 9.6, 11, 23.4, 13, from, to, "plastic", { density: 1.35 });
  for (const d of [62, 104, 178, 200, 296, 330, 352]) cut(X(9.62, 10.98, on(d, 22.25), 1.3, "plastic", { density: 1.35 }), c);
  for (const [a, b] of [[16.2, 1], [19.6, 1]]) ringOf(c, 11, 11.8, a + b, a, "plastic", { density: 1.35 });
  for (const q of [4, 24, 64, 94, 124, 184, 214, 304, 334]) spoke(c, q, 11, 15, 12.9, 23.4, 1.1, "plastic", NY); for (const d of [74, 194, 314]) { pinned(c, d, 19, 9.6, 2.4, 1); add(XT(11, 14, on(d, 19), 1.4, 0.5, "plastic", NY), c); }
  collar(-4.6, 0.7, 13.1, 11.35); collar(-4.6, -4, 11.35, 10.6); collar(-5.1, 2.1, 16.4, 15.4, 1.3); collar(-0.2, 0.9, 15.4, 13.1, 1.3); collar(0.9, 2.1, 17.25, 15.4, 1.3); sectorOf(c, 0.9, 2.1, 19.4, 17.25, -43, 223, "plastic", { density: 1.3 }); collar(2.1, 4.6, 14.6, 13.6);
  for (const d of [90, 210, 330]) pinned(c, d, 14.3, -0.2, 2.4, 1, { headR: 0.8, headH: 0.4, shankR: 0.45 }); for (let i = 0; i < 12; i++) spoke(c, i * 30 + 15, 0.9, 1.9, 13.1, 15.4, 0.8, "plastic", { density: 1.3 });
}

const stepper = (into, [y, z], r, x0, x1) => {
  add(XT(x0, x1, [y, z], r, r - 0.3, "steel"), into); add(X(x0 + 0.7, x1 - 0.7, [y, z], r * 0.42, "neodymium"), into);
  for (const s of [0.27, 0.73]) many([0.8, 0.66, 0.54].map((k) => p.coil([x0 + (x1 - x0) * s, y, z], "x", r * k, (x1 - x0) * 0.3, 9, 0.11, "copper")), into);
  for (const s of [0, 0.5, 1]) add(p.tube([x0 + 0.2 + (x1 - x0 - 0.4) * s, y, z], "x", r - 0.3, r * 0.5, 0.4, "steel"), into);
  add(around("x", 5, [p.box([0, 0, r * 0.5], [(x1 - x0) * 0.4, 0.5, 0.2], "steel")], "steel", [x0 + (x1 - x0) * 0.27, y, z]), into); add(around("x", 5, [p.box([0, 0, r * 0.5], [(x1 - x0) * 0.4, 0.5, 0.2], "steel")], "steel", [x0 + (x1 - x0) * 0.73, y, z]), into);
};

export function aperture() {
  const i = P.iris, resin = { density: 1.5 };
  ringOf(i, 20.85, 21.75, 16.6, 6.7, "plastic", resin); ringOf(i, 22.95, 23.85, 16.6, 6.7, "plastic", resin); ringOf(i, 21.75, 22.95, 16.6, 15.4, "plastic", resin); ringOf(i, 20.35, 20.85, 14, 12.1, "plastic", NY);
  for (let b = 0; b < 9; b++) { const a = (b / 9) * 360, x = STOP - 0.2 + b * 0.05, blade = [...Array.from({ length: 9 }, (_, k) => on(a + (k / 8) * 84, 11.9 - (k / 8) * 0.4)), ...Array.from({ length: 9 }, (_, k) => on(a + 92 - (k / 8) * 84, 7.2 + (k / 8) * 1.8))]; add(plate(blade, x - 0.03, x + 0.03, "steel"), i); add(X(21.75, 22.95, on(a, 13), 0.45, "steel"), i); add(X(21.9, 22.9, on(a + 84, 10.6), 0.3, "steel"), i); }
  ringOf(i, 21.8, 22.05, 15.2, 12.4, "steel"); add(around("x", 48, [p.box([0, 0, 15.7], [0.8, 0.5, 0.8], "nylon")], "nylon", [22.5, 0, 0], { sweep: 180, phase: 150 }), i);
  for (const d of [30, 150, 270]) { spoke(i, d, 21.9, 23.3, 16.4, 23.4, 3, "plastic", NY); pinned(i, d, 20, 23.3, 2.4, -1); }
  stepper(i, DRIVE, 2.4, 14.8, 20.2); add(X(20.2, 24.4, DRIVE, 0.45, "steel"), i); many(p.gear([22.5, ...DRIVE], "x", { r: 1.9, teeth: 10, width: 1, material: "brass", bore: 0.4 }), i); many(p.gear([22.5, ...on(236, 16.95)], "x", { r: 0.9, teeth: 8, width: 1, material: "brass", bore: 0.3 }), i); add(X(20.85, 23.85, on(236, 16.95), 0.3, "steel"), i);
  spoke(i, 236, 20.2, 20.8, 14, 22, 5.4, "steel"); for (const d of [228.6, 243.4]) pinned(i, d, 18.6, 20.8, 2, -1, { headR: 0.9 });
  many(p.clickRing([18.6, 0, 0], "x", { r: 26.4, width: 1, notches: 46, depth: 0.5 }), i); ringOf(i, 18.1, 19.1, 27, 26.3, "brass");
  const d = on(312, 1); cut(p.cyl([18.6, d[0] * 24, d[1] * 24], [0, ...d], 0.82, 1.3, "plastic", GF), P.barrel); add(p.sphere([18.6, ...on(312, 25)], 0.75, "steel"), i); many(p.spring([18.6, ...on(312, 22.6)], [0, ...d], 0.6, 3, 6, 0.13), i); block(i, 312, 20.8, 18.6, [2, 2, 0.6], "steel");
  sectorOf(i, 11.4, 14.8, 24.98, 24.86, 47, 118, "polyimide", { density: 3 }); for (const x of [12, 12.9, 13.8]) sectorOf(i, x, x + 0.5, 25.03, 24.98, 62, 116, "copper"); add(p.strip([[13, ...on(96, 27.9)], [13, ...on(92, 25.7)], [13, ...on(88, 25.1)]], "x", 2.2, 0.15, "brass"), i);
}

export function focusing() {
  const f = P.focus;
  ringOf(f, 28.5, 30.9, 11.4, 8.4, "plastic", NY); ringOf(f, 28.15, 28.55, 9.4, 7.6, "plastic", NY); ringOf(f, 30.5, 30.9, 13, 11.4, "plastic", NY);
  for (const d of [52, 232]) { const q = on(d, 14.4); spoke(f, d, 28.5, 30.9, 11.2, 13.2, 2.6, "plastic", NY); add(XT(27.9, 31.5, q, 1.8, 0.78, "plastic", GF), f); add(X(23.9, 33.4, q, 0.75, "steel"), f); cut(X(32.4, 33.45, q, 0.8, "plastic", { density: 1.35 }), P.lensCells); }
  stepper(f, LEAD, 3, 12.4, 21); add(X(21, 35.6, LEAD, 0.7, "steel"), f); for (let i = 0; i < 26; i++) add(XT(23 + i * 0.45, 23.2 + i * 0.45, LEAD, 0.92, 0.7, "steel"), f);
  spoke(f, 142, 28.9, 30.5, 11.2, 17.4, 3, "plastic", NY); add(XT(28.5, 30.9, LEAD, 2, 0.95, "brass"), f); many(p.spring([31.8, ...LEAD], "x", 1.25, 1.6, 4, 0.16), f);
  spoke(f, 142, 21, 21.5, 15.6, 23.4, 6, "steel"); spoke(f, 142, 35.2, 35.7, 17.4, 21, 3, "steel"); for (const d of [135, 149]) { add(X(21.5, 35.2, on(d, 21.6), 0.55, "steel"), f); pinned(f, d, 21.4, 21.5, 2.2, -1, { headR: 0.9 }); }
  block(f, 80, 21.6, 28.8, [3.6, 4.4, 2.6], "plastic", { density: 1.6 }); for (const t of [77.4, 82.6]) block(f, t, 21.6, 28.8, [0.8, 0.8, 1], "silicon"); spoke(f, 80, 28.6, 29, 11.4, 21.4, 1.6, "plastic", NY);
  add(around("x", 90, [p.box([0, 0, 25.12], [1.4, 0.7, 0.35], "steel")], "steel", [29.2, 0, 0]), f);
}

export function electronics() {
  const e = P.lensBoard, X0 = 4.7, X1 = 5.6, at = (deg, r, back, [t, w, h], m, o = {}) => block(e, deg, r, back ? X0 - t / 2 : X1 + t / 2, [t, w, h], m, o);
  add(plate(sheet(15.6, 23, 135, 405), X0, X1, "pcb"), e); for (const x of [X0 + 0.05, X1 - 0.05]) add(plate(sheet(16, 22.6, 137, 403), x - 0.015, x + 0.015, "copper", { density: 0.7 }), e);
  at(222, 19.3, false, [0.9, 6, 6], "plastic", { density: 1.8 }); at(222, 19.3, false, [0.3, 3.6, 3.6], "silicon", { density: 2 }); at(262, 19.3, false, [0.8, 4, 4], "plastic", { density: 1.8 }); at(262, 19.3, false, [0.3, 2.4, 2.4], "copper"); at(188, 19.6, false, [0.8, 3, 3], "plastic", { density: 1.8 }); at(244, 18, true, [0.7, 2, 3], "plastic", { density: 1.8 }); at(286, 17.6, false, [0.8, 2.5, 2], "steel", { hollow: 0.12 });
  for (const d of [170, 304, 344, 384]) { at(d, 20, false, [1.2, 7, 2.4], "plastic", { density: 1.8, hollow: 0.3 }); for (let k = 0; k < 9; k++) { const a = d + (k - 4) * 1.9; block(e, a, 19.4, X1 + 0.35, [0.25, 0.25, 1.4], "brass"); } }
  const small = []; for (const [d0, d1, r, n] of [[204, 214, 16.8, 5], [206, 238, 22.2, 12], [250, 274, 16.7, 8], [250, 274, 22.1, 9], [232, 238, 17, 3], [276, 292, 20.4, 5], [318, 330, 17.2, 5], [318, 330, 21.6, 5], [356, 370, 17.2, 6], [358, 370, 21.8, 5], [178, 184, 17, 3], [196, 202, 21.8, 3]]) for (let k = 0; k < n; k++) small.push([d0 + ((d1 - d0) * k) / (n - 1), r]);
  for (const [k, [d, r]] of small.entries()) at(d, r, false, k % 4 ? [0.4, 0.5, 1] : [0.75, 0.8, 1.5], k % 3 ? "bariumtitanate" : "ceramic", { density: k % 3 ? 0.7 : 1.2 });
  for (const d of [150, 270, 390]) { add(XT(X1, 9.6, on(d, 21.6), 1.3, 0.5, "plastic", NY), e); pinned(e, d, 21.6, X0, 2.4, 1); }
  add(p.strip(arc(18.3, -40, 40, -1.6), "x", 5, 1.9, "plastic", { smooth: true, density: 1.5 }), e); for (const q of arc(18.4, -37, 37, 0, 10)) add(X(-4.85, 3.2, [q[1], q[2]], 0.42, "brass"), e);
  for (const d of [222, 318]) { add(XT(0.9, 2.1, on(d, 18.4), 1.2, 0.5, "plastic", GF), e); pinned(e, d, 18.4, 0.9, 3.4, 1, { headR: 0.85 }); }
  const ribbon = (pts, w, n, across = "y") => many(p.flexBoard(pts, { width: w, traces: n, across, smooth: false, thick: 0.02 }).map((q) => (q.material === "copper" ? { ...q, thick: 0.035 } : q)), e);
  add(p.strip(arc(18.4, -38, 38, 3.4), "x", 0.4, 2.2, "pcb", { smooth: true }), e); ribbon([[3.7, 0, -18.4], [4.1, 0, -19.4], [4.5, 0, -20.4]], 5, 8);
  ribbon([[6.8, ...on(170, 20)], [8.6, ...on(160, 21)], [9, ...on(150, 21)], [12.3, ...on(144.5, 21)]], 2.4, 4, "z"); ribbon([[6.8, ...on(304, 20.6)], [8.4, ...on(290, 21)], [12.4, ...on(280, 21)], [14, ...on(260, 21.2)], [14.95, ...on(239, 20.4)]], 2.2, 4, "y"); ribbon([[6.8, ...on(24, 20.6)], [8.6, ...on(37, 21)], [12, ...on(39, 21)], [20, ...on(47, 21)], [24, ...on(68, 21.6)], [27, ...on(78, 21.8)]], 2.2, 4, "z"); ribbon([[6.8, ...on(27, 20.4)], [8.4, ...on(42, 21.6)], [12, ...on(43, 22.2)], [13.1, ...on(49.6, 24.86)]], 1.4, 3, "z");
}

export function seals() {
  for (const [x, r, w, inner = r - 1] of [[0.48, 28.6, 0.8, 28.06], [9.65, 28.6, 0.5], [21, 26.6, 0.5], [28.35, 25.7, 0.5], [38.35, 24.2, 0.5], [40.9, 21.6, 0.6], [39.3, 16.9, 0.6], [2.6, 27.9, 0.5]]) add(p.tube([x, 0, 0], "x", r, inner, w, "rubber", { density: 1.6 }), P.seals);
}
