import * as p from "../../kit/parts.mjs";
import { FN2, MODE, RELEASE, SYNC } from "./casing.mjs";
import { B, BOARD, CARBON, CH, band, FACE, HOLES, JACK, MG, P, SKIN, X, XT, Y, YT, Z, add, cut, disc, floor, many, moved, plate, rect, round, row, screw, smd, soft, wallY } from "./model.mjs";

export const arc = (r, from, to, x, n = 13) => Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 + (from + ((to - from) * i) / (n - 1)) * (Math.PI / 180); return [x, Math.cos(t) * r, Math.sin(t) * r]; });
export const PINS = arc(17.95, -38.1, 38.1, -5.7, 10);
const claw = (a, half, n = 9) => Array.from({ length: n }, (_, i) => a - half + (i / (n - 1)) * 2 * half);

export function mount() {
  const m = P.mount, f = P.front;
  many(p.turned("x", [[-1.8, 21.75], [-1.8, 27.25], [-0.25, 27.25], [0, 27], [0, 21.75]], "steel"), m);
  for (const a of [90, 207.75, 332.2].map((d) => (d * Math.PI) / 180)) add(plate([...claw(a, 0.49).map((t) => [Math.cos(t) * 21.95, Math.sin(t) * 21.95]), ...claw(a, 0.49).reverse().map((t) => [Math.cos(t) * 20.26, Math.sin(t) * 20.26])], -2.22, -1.75, "steel"), m);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, q = [Math.cos(a) * 24.65, Math.sin(a) * 24.65]; cut(X(-0.75, 0, q, 1.85, "steel"), m); cut(X(-1.8, -0.75, q, 0.95, "steel"), m); cut(X(-2.9, -1.8, q, 0.95, MG), f); add(XT(-6.4, -2.9, q, 1.7, 0.7, MG), f); many(p.screwField([[-0.75, ...q]], [-1, 0, 0], { headR: 1.8, headH: 0.7, shankR: 0.65, length: 5.85 }), m); }
  const pin = [17.3, -17.6];
  cut(X(-1.8, 0, pin, 1.05, "steel"), m); add(X(-6.2, 1.1, pin, 1, "steel"), m); many(p.spring([-4.4, ...pin], "x", 1.5, 3, 5, 0.2), m); cut(X(-2.9, -1.8, pin, 1.8, MG), f);
  add(p.cone([-6.2, 0, 0], "x", [18.9, 18.9], 2.6, "plastic", { inner: 15.9, inner2: 15.9, arc: [132, 228], density: 1.2 }), m); for (const s of [-1, 1]) add(X(-7.5, -4.9, [s * 17.4 * Math.sin(0.838), -17.4 * Math.cos(0.838)], 1.48, "plastic", { density: 1.2 }), m); add(p.cone([-7, 0, 0], "x", [22.1, 22.1], 1.4, "plastic", { inner: 18.95, inner2: 18.95, arc: [146, 214], density: 1.2 }), m);
  for (const [, y, z] of PINS) { add(X(-6.7, -3.7, [y, z], 0.42, "brass"), m); many(p.spring([-6, y, z], "x", 0.62, 1.2, 4, 0.1), m); }
  add(p.cone([-7.65, 0, 0], "x", [19.6, 19.6], 0.25, "polyimide", { inner: 17.2, inner2: 17.2, arc: [142, 218], density: 3 }), m);
  for (const [x, r, out] of [[-7.55, 16.6, 17.9], [-7.05, 17.1, 18.4], [-6.55, 17.45, 18.8], [-6.05, 17.85, 22.35]]) add(p.cone([x, 0, 0], "x", [out, out], 0.5, "plastic", { inner: r, inner2: r, arc: [-125, 125], density: 1.25 }), m);
  add(plate([[[-19.5, -12], [-14, -18.5], [14, -18.5], [19.5, -12], [19.5, 12], [14, 18.5], [-14, 18.5], [-19.5, 12]], soft(-12.5, 12.5, -9.1, 9.1, 0.6)], -8.8, -8.35, "plastic", { density: 1.3 }), m);
}

export function controls() {
  const c = P.controls, f = P.front, at = RELEASE;
  add(XT(-6.4, -1.6, at, 5.92, 3.6, MG), f); add(XT(-1.6, -1.1, at, 5.45, 3.6, MG), f); { const n = Math.hypot(...at), u = at.map((v) => -v / n), w = [-u[1], u[0]], on = (a, b) => [at[0] + u[0] * a + w[0] * b, at[1] + u[1] * a + w[1] * b]; for (const s of [-1, 1]) { const web = [on(0.2, s * 5.75), on(6.4, s * 7.6), on(5.2, s * 4.6), on(4, s * 4.15), on(2.4, s * 5.25)]; add(plate(web, -4.9, -1.9, MG), f); cut(plate(web, -4.9, FACE, "rubber", { density: 1.1 }), P.skin); } }
  add(X(-4.6, 0.3, at, 3.4, "aluminium"), c); add(X(0.3, 0.6, at, 2.9, "aluminium"), c);
  add(X(-15.8, -4.6, at, 0.75, "steel"), c); add(XT(-10.3, -4.6, at, 1.2, 0.77, "plastic", { density: 1.4 }), c);
  many(p.spring([-7.2, ...at], "x", 2.4, 5, 5, 0.14), c);
  add(XT(-5.4, -4.6, at, 3.5, 2.9, "rubber", { density: 1.4 }), c);
  add(plate([round([[27.9, -23.6], [27.6, -21.6], [18.6, -16.2], [16.6, -16.6], [16.2, -18.4], [25.6, -24.4]], 0.6), disc(at, 0.65, 14)], -7.9, -7.6, "steel"), c);
  add(X(-7.6, -6.2, [17.3, -17.4], 0.8, "steel"), c);

  add(X(FACE - 0.4, FACE + 0.1, MODE, 6.6, "plastic", { density: 1.3 }), c);
  add(X(FACE + 0.1, -3.27, MODE, 4.7, "aluminium"), c); add(p.cone([-2.85, ...MODE], "x", [4.7, 3.45], 0.84, "aluminium"), c);
  add(plate([[-2.35, -4.05], [2.35, -4.05], [2.2, -5.1], [1.9, -5.7], [-1.9, -5.7], [-2.2, -5.1]].map(([y, z]) => [MODE[0] + y, MODE[1] + z]), FACE + 0.1, -3.1, "aluminium"), c); add(plate([[-1.75, -3.4], [1.75, -3.4], [1.7, -5.5], [-1.7, -5.5]].map(([y, z]) => [MODE[0] + y, MODE[1] + z]), -3.1, -2.43, "aluminium"), c); for (const y of [-1.05, 0, 1.05]) add(B(-2.43, -1.98, MODE[0] + y - 0.3, MODE[0] + y + 0.3, MODE[1] - 5.4, MODE[1] - 3.45, "aluminium"), c);
  add(X(-9.7, FACE, MODE, 1.1, "steel"), c); add(B(-13.9, -9.75, -39.6, -31.8, -28.2, -14.2, "steel", { hollow: 0.35 }), c); add(B(-13.6, -10.1, -39.3, -32.1, -21.6, -20.9, "steel"), c);
  add(XT(-8.6, SKIN, MODE, 5, 1.2, "plastic", { density: 1.3 }), c);
  add(p.sphere([-8.1, MODE[0] + 3.4, MODE[1]], 0.35, "steel"), c); many(p.leafSpring([-8.8, MODE[0] + 3, MODE[1]], "z", { length: 5, width: 1.4, thick: 0.18, bow: 0.4, up: "x" }), c);
  add(X(-9.2, -8.6, MODE, 4.6, "pcb"), c);
  for (const a of [0.5, 1.5, 2.5]) add(X(-9.7, -9.2, [MODE[0] + Math.cos(a) * 3, MODE[1] + Math.sin(a) * 3], 0.5, "brass"), c);

  add(X(-5.6, -3.9, FN2, 2.85, "plastic", { density: 1.4 }), c);
  add(XT(SKIN, FACE, FN2, 4.1, 2.95, "plastic", { density: 1.3 }), c);
  add(X(-6.2, -5.6, FN2, 1.2, "steel"), c);
  add(B(-6.8, -6.4, FN2[0] - 3.4, FN2[0] + 3.4, FN2[1] - 3.4, FN2[1] + 3.4, "pcb"), c);
  add(X(-6.4, -6.2, FN2, 1.9, "steel", { density: 0.8 }), c);

  for (const [x0, x1, q] of [[FACE, FACE + 0.3, 4], [FACE + 0.3, -2.75, 4.35], [-2.75, -2.4, 4.15], [-2.4, -2.17, 3.75]]) add(X(x0, x1, SYNC, q, "plastic", { density: 1.4 }), c); add(XT(-4.85, FACE, SYNC, 4.35, 3, "steel"), c);
  add(XT(-11.5, FACE, SYNC, 3, 1.7, "brass"), c);
  add(X(-14.5, FACE - 1, SYNC, 0.6, "brass"), c);
  add(plate([disc(SYNC, 4.7, 6), disc(SYNC, 3, 20)], -8.3, SKIN - 0.3, "brass"), c);
  add(plate([disc(SYNC, 5.2, 24), disc(SYNC, 3, 20)], SKIN - 0.3, SKIN, "steel"), c);
  add(X(-12.3, -11.5, SYNC, 3, "plastic", { density: 1.3 }), c);
  for (const s of [-1, 1]) add(p.sphere([-12.4, SYNC[0] + s * 1.4, SYNC[1] - 1], 0.3, "solder"), c);
}

export const MOTOR = { x: -20.4, z: -25.9, r: 5.7, y0: -31.2, y1: -11.6 }, BOX = { x0: -24.9, x1: -14.5, y0: -42.7, y1: -32, z0: -31.4, z1: -12.4 };
const TOWER = { x0: -22.5, y0: -32, y1: -20, z0: -18.5, z1: 19.2 };
export const TW = TOWER, TWS = [[-23.6, 17.6], [-27.1, -0.7], [-21, -16.5]], PC = CARBON;
export function shutter() {
  const s = P.shutter, f = P.front, body = [[-20.8, -21.8], [16.6, -21.8], [18.4, -20], [18.4, -17.6], [17, -17.2], [17, 14.6], [18.4, 15], [18.4, 19.4], [16.4, 21.3], [-20.8, 21.3]], gate = soft(-12.5, 12.5, -9.05, 9.05, 0.5), wide = soft(-17.6, 16.4, -18.4, 18.4, 1);
  const free = [[-10.4, -19.4], [10.4, -19.4], [10.4, -9.3], [12.7, -9.3], [12.7, 9.3], [10.4, 9.3], [10.4, 18.9], [-10.4, 18.9], [-10.4, 9.3], [-12.7, 9.3], [-12.7, -9.3], [-10.4, -9.3]];
  moved([1.9, 0, 0], () => {
  add(plate([body, free], -11.1, -10.85, "steel"), s); add(plate([body, gate], -10.85, -10.55, "plastic", PC), s);
  add(plate([body, gate], -12.05, -11.85, "plastic", PC), s);
  add(plate([body, free], -13.1, -12.6, "steel"), s); add(plate([body, gate], -13.4, -13.1, "plastic", PC), s);
  add(plate([body, wide], -12.6, -11.1, "plastic", PC), s);
  add(plate([soft(-17, 17, -17.4, 17.2, 1.2), soft(-13.4, 13.4, -10, 10, 0.8)], -13.9, -13.4, "plastic", PC), s);
  for (const [y, z] of [[-13.6, 18.4], [-2, 18.4], [11.6, 18], [15.6, -14.6], [-13.4, -17.8], [6.4, -20.2]]) add(XT(-14.1, -13.35, [y, z], 1.5, 1.2, "plastic", PC), s);
  for (const [base, sign] of [[-11.15, -1], [-12.1, 1]]) for (let b = 0; b < 4; b++) { const lo = 9.4 + b * 1.75, hi = lo + (b ? 4.6 : 5.9), at = base - 0.11 * b; add(plate(round([[-15.4, sign * lo], [14.6, sign * lo], [14.6, sign * hi], [-14, sign * hi], [-15.4, sign * (hi - 1.4)]], 0.4, 2), at - 0.07, at, b ? "carbon" : "aluminium", b ? { density: 1.6 } : {}), s); for (const y of [-14.6, -13]) add(X(at - 0.09, at + 0.02, [y, sign * (lo + 1.2)], 0.35, "steel"), s); }
  for (const [x, sign] of [[-11.72, -1], [-12.53, 1]]) for (const o of [0, 3.4]) add(plate(round([[-18.2, sign * (3.2 + o)], [-16.8, sign * (3.2 + o)], [-12.4, sign * (12.4 + o)], [-13.6, sign * (13 + o)]], 0.4, 2), x - 0.06, x + 0.06, "steel"), s);
  for (const z of [-6.6, -3.2, 3.2, 6.6]) add(X(-13.2, -11, [-17.6, z], 0.55, "steel"), s);

  const flank = [[TOWER.y0, TOWER.z0], [-20.8, TOWER.z0], [-20.8, TOWER.z1], [TOWER.y0 + 1.2, TOWER.z1], [TOWER.y0, TOWER.z1 - 1.6]];
  const TW = { ...TOWER, x0: TOWER.x0 - 1.9 };
  add(plate(flank, -13.6, -13.15, "plastic", PC), s); add(plate(flank, -13.1, -12.6, "steel"), s); add(plate(flank, -11.1, -10.85, "steel"), s); for (const [y, z] of [[-31, -16.8], [-31, 15.6], [-22.4, 17.4], [-22.4, -16.8]]) add(X(-12.6, -11.1, [y, z], 0.9, "plastic", PC), s);
  add(plate([flank, [[-31, 3.2], [-28.4, 3.2], [-28.4, 5.2], [-31, 5.2]], ...TWS.map((q) => disc(q, 0.75, 12))], TW.x0, TW.x0 + 0.8, "plastic", PC), s);
  add(plate([[[-31.4, -17.6], [-20.6, -17.6], [-20.6, 18.2], [-31.4, 18.2]], ...TWS.map((q) => disc(q, 1.55, 12)), soft(-24.6, -21, -3, 5, 0.6)], -18.6, -18, "steel"), s);
  for (const q of TWS) add(XT(TW.x0 + 0.8, -13.6, q, 1.5, 0.7, "plastic", PC), s);
  add(B(TW.x0 + 0.8, -13.6, TW.y0, TW.y0 + 0.7, -16, 3, "plastic", PC), s); add(B(TW.x0 + 0.8, -13.6, TW.y0 + 1.2, -20.8, TW.z1 - 0.8, TW.z1, "plastic", PC), s);
  for (const z of [11.6, -8.6]) {
    many([[2.35, 5.4], [1.95, 5.4], [1.6, 5.2]].map(([r, l]) => p.coil([-21.2, -27.2, z], "y", r, l, 14, 0.17, "copper")), s);
    for (const y of [-30.2, -24.4]) add(YT(y - 0.25, y + 0.25, [-21.2, z], 2.75, 1.3, "nylon"), s);
    add(Y(-30.6, -23.6, [-21.2, z], 1.25, "steel"), s);
    add(plate(round([[-31.2, z - 3], [-30.4, z - 3], [-30.4, z + 3], [-31.2, z + 3]], 0.2, 2), -22.8, -18.6, "steel"), s);
    add(plate(round([[-30.6, z + 2.7], [-22.6, z + 2.7], [-22.6, z + 3.4], [-30.6, z + 3.4]], 0.2, 2), -22.4, -20, "steel"), s);
    add(plate(round([[-23.5, z - 2.2], [-22.7, z - 2.2], [-22.7, z + 2.8], [-23.5, z + 2.8]], 0.2, 2), -22.4, -19.8, "steel"), s);
    add(plate(round([[-23, z - 2.4], [-22, z - 2.6], [-21, z - 6.6], [-23.4, z - 8.6], [-25.4, z - 7.6], [-23.2, z - 5.4]], 0.5, 3), -20.6, -19.6, "steel"), s);
    add(X(-23.6, -13.6, [-22.4, z - 6.6], 0.75, "steel"), s);
    many(p.spring([-16, -27, z - 2.6], "x", 1.55, 4.2, 7, 0.3), s); add(X(-18, -13.6, [-27, z - 2.6], 0.75, "steel"), s);
    many(p.gear([-15.6, -23.2, z + 1], "x", { r: 2.4, teeth: 14, width: 1, material: "nylon", bore: 0.8 }), s); add(X(-18, -13.6, [-23.2, z + 1], 0.8, "steel"), s);
    add(plate([...disc([-23.2, z + 1], 3, 14, 0.6).slice(0, 8), [-24.8, z - 1]], -17, -16.4, "steel"), s);
  }
  many(p.spring([-22.6, -29.7, 4.2], "z", 1.1, 6, 9, 0.24), s); add(Z(0.4, 8.4, [-22.6, -29.7], 0.6, "steel"), s);
  for (const z of [0.8, 7.8]) add(B(-23.6, -18.6, -30.8, -28.6, z - 0.4, z + 0.4, "steel"), s);
  });

  const pad = (y, z, axis, sign) => {
    const w = (d) => (axis === "z" ? [-11.9, y, z + sign * d] : [-11.9, y + sign * d, z]);
    if (axis === "z") { add(p.cyl(w(-0.3), axis, 1.45, 2.8, "rubber", { density: 1.3 }), s); add(p.cyl(w(2.55), axis, 1.9, 2.9, "rubber", { density: 1.3 }), s); } else { add(p.cyl(w(-1.2), axis, 1.45, 1, "rubber", { density: 1.3 }), s); add(p.cyl(w(-0.45), axis, 2.1, 0.5, "steel"), s); many(p.spring(w(1.05), axis, 1.75, 2.3, 4, 0.24), s); add(p.cyl(w(1.05), axis, 0.9, 2.5, "steel"), s); }
    const at = w(axis === "z" ? 4.5 : 2.8); add(axis === "z" ? B(-14.6, -8.4, y - 3, y + 3, at[2] - 0.5, at[2] + 0.5, MG) : B(-14.6, -8.4, at[1] - 0.5, at[1] + 0.5, z - 3, z + 3, MG), f);
  };
  pad(-4, -23.4, "z", -1); pad(-20.6, 22.9, "z", 1); pad(0.6, 22.9, "z", 1); pad(20.1, -14.8, "y", 1); pad(20.1, 9.4, "y", 1);
}

export function charge() {
  const c = P.charge, f = P.front, { x, z, r, y0, y1 } = MOTOR, at = [x, z], b = BOX;
  many(p.motor([x, (y0 + y1) / 2, z], "y", { r, length: y1 - y0 - 0.8, shaftR: 0.6, shaftOut: -3, brushes: false }), c);
  add(YT(-20.6, -13, at, r + 0.1, r, "copper", { density: 0.8 }), c);
  add(Y(y1 - 0.6, y1, at, 4.6, "plastic", { density: 1.4 }), c);
  for (const s of [-1, 1]) add(B(x - 0.4, x + 0.4, y1 - 0.1, y1 + 0.9, z + s * 2.6 - 0.7, z + s * 2.6 + 0.7, "brass"), c);
  add(wallY([round([[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [-21.9, b.z1], [-21.9, -18], [b.x0, -19.4]], 0.8, 3), disc(at, 1.2, 14)], -32, -31.2, "steel"), c);
  const shape = round([[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [-22.5, b.z1], [b.x0, b.z1 - 2]], 1, 3), hollow = shape.map(([u, w]) => [x + 0.7 + (u - x - 0.7) * 0.82, -21.9 + (w + 21.9) * 0.9]);
  add(wallY([shape, hollow], -39, -32.8, "plastic", { density: 1.4 }), c);
  add(wallY([shape, disc(at, 1.3, 12)], -32.9, -32.05, "plastic", { density: 1.4 }), c); add(wallY(shape, -39.8, -39, "plastic", { density: 1.4 }), c);
  add(YT(-46.4, -39.8, [x, -25], 3.6, 2.7, "plastic", { density: 1.4 }), c); add(Y(-46.9, -46.4, [x, -25], 3.6, "plastic", { density: 1.4 }), c);
  for (const [y, w, rr, teeth, shaft] of [[-33.9, z, 1.4, 9, 0], [-34.1, -21, 3.6, 24, 1], [-36.6, -21, 1.3, 9, 0], [-36.8, -25.4, 3.4, 23, 1], [-38.2, -16.4, 3.2, 21, 1]]) { many(p.gearWheel([x, y, w], "y", { r: rr, teeth, width: 1.1, bore: 0.5, rim: 0.8, spokes: rr > 2 ? 3 : 0, hub: 1, material: "nylon" }), c); if (shaft) add(Y(-39.4, -32.4, [x, w], 0.5, "nylon"), c); }
  add(Y(-45.6, -36, [x, -25.2], 0.6, "nylon"), c); many(p.gear([x, -43.6, -25.2], "y", { r: 2.2, teeth: 14, width: 3.4, material: "nylon", bore: 0.6 }), c);
  add(Y(-34.6, y0, at, 0.6, "steel"), c);
  add(plate(round([[-34.6, -14.6], [-32.8, -15.6], [-28.2, -9.4], [-29.4, -7.8]], 0.7, 3), -15.7, -14.9, "steel"), c);
  add(X(-15.8, -13.6, [-29, -9], 0.9, "steel"), c); add(X(-17.4, -14.9, [-33.8, -15], 0.9, "steel"), c);
  const block = [[-27.7, -30.2], [-8.8, -30.2], [-7.6, -28.8], [-7.6, -26.6], [-8.8, -25.2], [-27.7, -25.2]];
  add(plate(block, -10.2, -9.7, "plastic", { density: 1.4 }), c); add(plate(block, -15.4, -14.7, "plastic", { density: 1.4 }), c); add(plate([block, [[-26.9, -29.5], [-9, -29.5], [-8.3, -28.4], [-8.3, -26.9], [-9, -25.9], [-26.9, -25.9]]], -14.7, -10.2, "plastic", { density: 1.4 }), c);
  for (const [y, rr] of [[-25, 1.8], [-21.6, 1.5], [-18.4, 1.6], [-14.9, 1.8], [-11.2, 1.8]]) { many(p.gear([-12.4, y, -27.7], "x", { r: rr, teeth: Math.round(rr * 6), width: 2.2, material: "brass", bore: 0.4 }), c); add(X(-15, -9.9, [y, -27.7], 0.45, "steel"), c); }
  add(B(-15.2, -12.4, -20.4, -8.4, -25.2, -21.9, "plastic", { density: 1.4 }), c);
  add(B(b.x1, -9.4, -40, -37, -30.6, -28.6, MG), f);
  add(XT(-17, -14.7, [-34.7, -14.2], 1.85, 0.75, "steel"), c); screw([-17, -34.7, -14.2], "x", 2.6, c, { headR: 1.3, headH: 0.4 }); screw([-19.2, -38.6, -29.6], "x", 4.4, c, { headR: 1.3, headH: 0.5 });
}

export const SPEAKER = { x0: -25.5, x1: -11, y0: -48.2, y1: -45.7, z0: -20.2, z1: -8.9 }, PADS = [[-34.7, 10.7], [-33.2, 6.5], [-31.2, 2.8], [-31.3, 0]];
export function jackBoard() {
  const j = P.jacks, shape = [[-46.1, 24.9], [-26.6, 25], [-25.9, 22.4], [-26.6, 21.4], [-28.8, 21], [-31.6, 19.4], [-32.8, 17.3], [-32.8, 15.5], [-31.3, 13.9], [-31.3, 6.6], [-29.4, 4.6], [-29.2, 1], [-29.8, -1.9], [-31.2, -2.6], [-31.9, -10.2], [-41.2, -10.4], [-41.2, -3.2], [-42, -2.8], [-44.5, -2.8], [-44.5, -0.9], [-39.6, -0.8], [-38.6, 0], [-38.8, 1.1], [-45.8, 1.3], [-46.4, 3], [-46.4, 7], [-37.2, 7], [-37.2, 11.3], [-46.4, 11.3], [-46.4, 20.5]];
  add(plate([shape, disc([-33.8, 14.8], 0.85, 12), disc([-42.6, 2.5], 0.85, 12)], JACK.x0, JACK.x1, "pcb"), j);
  for (const x of [JACK.x0 + 0.1, JACK.x1 - 0.1]) add(plate(shape.map(([y, z]) => [-38 + (y + 38) * 0.95, 7 + (z - 7) * 0.97]), x - 0.012, x + 0.012, "copper"), j);
  for (const q of [[-33.8, 14.8], [-42.6, 2.5]]) screw([JACK.x0, ...q], "x", 4, j);
  add(XT(BOARD.x1, JACK.x0, HOLES.b, 1.8, 0.7, "steel"), j);
  add(plate([soft(-45.8, -41.5, 17, 20.7, 0.8), disc(HOLES.b, 1.5, 14)], JACK.x0 - 0.5, JACK.x0, "steel"), j);
  add(plate([soft(-45.4, -40.4, 16.4, 20.8, 0.8), disc(HOLES.b, 0.9, 14)], BOARD.x1, BOARD.x1 + 0.55, "steel"), j);
  const socket = (x0, x1, z, bore, y1) => {
    const mid = (x0 + x1) / 2, half = (x1 - x0) / 2, hole = disc([mid, z], bore + 0.25, 18);
    add(wallY([rect(x0, x1, z - half, z + half), hole], -49.1, y1, "plastic", { density: 1.35 }), j); add(B(x0, x1, y1, y1 + 0.8, z - half, z + half, "plastic", { density: 1.35 }), j);
    add(YT(-49.3, -45, [mid, z], bore + 0.2, bore, "brass", { density: 0.6 }), j);
    for (const s of [-1, 1]) add(p.strip([[mid, y1 + 0.2, z + s * (half - 0.6)], [mid, -41.6, z + s * (bore - 0.2)], [mid, -44, z + s * (bore + 0.3)]], "x", 1.3, 0.25, "brass"), j);
    for (const y of [-44.8, -40.4]) if (x0 < JACK.x0) for (const s of [-1, 1]) add(B(JACK.x0 - 0.35, JACK.x0, y - 0.45, y + 0.45, ...[z + s * half, z + s * (half + 0.95)].sort((m, n) => m - n), "solder"), j); else add(B(JACK.x1 - 0.6, JACK.x1 + 0.1, y - 0.4, y + 0.4, z - 0.5, z + 0.5, "solder"), j);
  };
  socket(JACK.x1, -20.7, 20.55, 1.85, -38.6); socket(-29.65, -25.75, 9.15, 1.3, -38.2);
  add(B(-30.2, JACK.x0, -46.4, -36.6, 12.2, 14.1, "foam", { density: 2 }), j); add(B(-30.2, -29.65, -46.4, -37.4, 3.4, 12.2, "foam", { density: 2 }), j);
  const fpc = (y0, y1, z0, z1, n, vertical) => { add(B(JACK.x0 - 1, JACK.x0, y0, y1, z0, z1, "plastic", { density: 1.4, hollow: 0.3 }), j); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; add(vertical ? B(JACK.x0 - 0.75, JACK.x0, y0 + 0.6, y1 - 0.4, z0 + 0.5 + t * (z1 - z0 - 1) - 0.1, z0 + 0.5 + t * (z1 - z0 - 1) + 0.1, "copper", { density: 0.15 })   : B(JACK.x0 - 0.75, JACK.x0, y0 + 0.6 + t * (y1 - y0 - 1.2) - 0.1, y0 + 0.6 + t * (y1 - y0 - 1.2) + 0.1, z0 + 0.3, z1 - 0.4, "copper", { density: 0.15 }), j); } };
  fpc(-41.8, -30.8, 21.2, 25, 25, false); fpc(-39.5, -36, -9.8, -2.2, 12, true);
  add(B(JACK.x0 - 1.1, JACK.x0, -38.1, -35.7, 14, 17.6, "plastic", { density: 1.8 }), j); add(B(JACK.x0 - 0.2, JACK.x0, -37.7, -36.1, 14.6, 17, "copper", { density: 0.5 }), j);
  for (const [y, z] of [[-38.6, 16.8], [-38.6, 15.4], [-38.6, 14.2], [-35.2, 15.8]]) add(B(JACK.x0 - 0.2, JACK.x0, y - 0.4, y + 0.4, z - 0.25, z + 0.25, "solder", { density: 0.4 }), j);
  for (const q of PADS) add(p.sphere([JACK.x0 - 0.15, ...q], 0.62, "solder"), j);
  const vias = [[-43.4, 24.7], [-44.1, 24], [-44.1, 23], [-42.9, 23.4], [-42.1, 22.4], [-42.1, 23.1], [-41.2, 20.4], [-40.5, 20.2], [-39.2, 19.5], [-38.7, 20.4], [-37.8, 20.4], [-36.8, 20.4], [-35.8, 20.4], [-34.9, 20.5], [-32.7, 20.5], [-33.3, 19.7], [-38.3, 19.8], [-37.6, 19.8], [-36.9, 19.8], [-36, 19.8], [-29.8, 24.7], [-27.1, 24.6], [-27.8, 23.6], [-27.6, 22.8], [-27.4, 22], [-29.6, 21.9], [-30.1, 22.2], [-30.7, 21.5], [-32.2, 13.4], [-32.2, 12.3], [-32.2, 9.3], [-32.2, 7.8], [-39.7, 17.8], [-41.1, 16.4], [-37.8, 18.1], [-30.9, 5.2], [-40, 2], [-35.4, 1], [-34.1, 1.1], [-43.6, -1.8], [-42.2, -1.8], [-40.4, -2.2], [-39.5, -2.3], [-32.6, -2.2], [-31.5, -1.3], [-40.4, -9], [-40, -9.7]];
  for (const q of vias) add(XT(JACK.x0 - 0.02, JACK.x1 + 0.02, q, 0.34, 0.18, "copper"), j);
  for (const q of [[-29.2, 23.8, 0.6, 0.3], [-28.5, 23.2, 0.6, 0.3], [-29.2, 22.6, 0.6, 0.3], [-28.7, 24.4, 1, 0.5], [-44.2, 16, 0.8, 0.42], [-43, 15.8, 0.8, 0.42], [-40.2, 5.6, 0.42, 1], [-34, 3.6, 0.42, 1]]) many(smd(JACK.x0, -1, [...q, 0.4, "cap"]), j);
  for (const [y, z] of [[-43, 14.6], [-40.8, 14.6], [-36.4, 11.4], [-34.8, 13.4], [-36, 4], [-34.2, 18.2], [-36.4, 18.4], [-30.6, 1.4], [-33, -4.6], [-34.6, -6.8], [-33.2, -8.6], [-36.8, 0.2]]) many(smd(JACK.x1, 1, [y, z, 1, 0.5, 0.4, "res"]), j);

  const k = SPEAKER;
  add(wallY([rect(k.x0, k.x1, k.z0, k.z1), soft(k.x0 + 0.8, k.x1 - 0.8, k.z0 + 0.8, k.z1 - 0.8, 1)], k.y0, k.y1, "plastic", { density: 1.3 }), j);
  add(YT(PORT_IN, k.y0, [-14.35, -12.8], 3.4, 2.6, "rubber", { density: 1.3 }), j);
  add(B(-20.6, -14.6, -47, -46.15, -17.6, -11.6, "neodymium", { density: 0.8 }), j); add(B(k.x0 + 0.4, k.x1 - 0.4, k.y1 - 0.45, k.y1, k.z0 + 0.4, k.z1 - 0.4, "steel"), j); add(plate2(k), j);
  many([2.9, 2.7].map((r) => p.coil([-17.6, -47.65, -14.6], "y", r, 0.6, 5, 0.09, "copper")), j); add(B(k.x0 + 0.6, k.x1 - 0.6, k.y0, k.y0 + 0.12, k.z0 + 0.6, k.z1 - 0.6, "polyimide", { density: 2 }), j);
}
const PORT_IN = -49.7, plate2 = (k) => wallY([rect(k.x0 + 0.4, k.x1 - 0.4, k.z0 + 0.4, k.z1 - 0.4), soft(k.x0 + 1.6, k.x1 - 1.6, k.z0 + 1.6, k.z1 - 1.6, 1)], k.y0 + 0.2, k.y0 + 0.9, "steel", { density: 0.6 });

export function chamber() {
  const c = P.chamber, cage = { density: 1.35 }, { x0, x1, y0, y1, z0, z1, t } = CH, end = 62.8, back = -31.75;
  const wall = [[34, z0], [end, z0], [end, z1], [35, z1], [35, 12.6], [34, 12.2]], win = [soft(38.3, 44, 0.2, 23.2, 0.8), soft(53.2, 58.6, 0.2, 23.2, 0.8)];
  add(plate([wall, ...win, disc([41.5, -22], 2.5, 20), soft(37.4, 40.2, -30.8, -29.3, 0.6), soft(62.1, 64.4, -30.8, -29.2, 0.6), rect(44.95, 52.95, -30, 22.9)], back, x0 + t, "plastic", cage), c);
  add(floor(band([[-31.75, 44.3], [-30.3, 45.2], [-29, 47.1], [-29, 50.9], [-30.3, 52.8], [-31.75, 53.7]], -0.9), -30.4, 23.1, "plastic", cage), c);
  const outer = [[back, 34], [-30.5, 33.6], [-28.5, 31.2], [-28.2, y0], [-15.4, y0], [-13, 30.1], [-10.6, 32.7], [x1, 32.7], [x1, 65.28], [-11.3, 65.28], [-12.8, 67.1], [-13.2, y1 - 0.2], [-21.4, y1 - 0.2], [-24.3, 69.5], [-27.2, 68.1], [-29, 66.3], [-30.2, 64.8], [back, 62.8]], inner = [[-30.6, 35.4], [-29.6, 34.6], [-27.7, 32], [-27.5, y0 + 0.6], [-15.9, y0 + 0.6], [-13.8, 31.2], [-11.4, 33.7], [x1 - t, 33.7], [x1 - t, 64.3], [-11.8, 64.3], [-13.9, 66.6], [-14.4, y1 - 0.2 - t], [-21.4, y1 - 0.2 - t], [-23.9, 68.15], [-26.6, 66.8], [-28.3, 65.2], [-29.55, 63.7], [-30.6, 61.4]];
  add(floor([...outer, ...inner.slice().reverse()], z0, z1 - t, "plastic", cage), c); add(floor(outer, z1 - t, z1, "plastic", cage), c); add(floor([[[-28.6, 23.2], [-28.6, 31.4], [-31.7, 34.4], [-31.7, 70.6], [-7.4, 70.6], [-7.4, 31.2], [-8.2, 30.6], [-8.2, 23.2]], outer], z0, z0 + 0.9, "plastic", cage), c);
  add(plate([[66.2, -9.4], [70.2, -9.4], [70.2, 6.6], [67.4, 6.6], [67.4, 9.4], [70.2, 9.4], [70.2, 12.6], [67.4, 12.6], [67.4, 15.4], [70.2, 15.4], [70.2, 28.3], [68.6, 28.3], [68.6, 26.3], [66.2, 26.3]], -31.5, -30.8, "plastic", cage), c); for (const z of [-8, 3, 18]) add(B(-30.8, -29, 66.4, 67.6, z, z + 1.1, "plastic", cage), c);
  for (const y of [44.4, 52.6]) add(B(x0, back, y - 0.5, y + 0.5, -26, 24, "plastic", cage), c);
  for (const z of [21.2, 17.7, 13.4, 9, 4.6, 0.3, -5.6, -13.3, -19.1, -25.1]) add(floor([[x0, 44.9], [x0, 52.1], [-31.3, 53], [-30.35, 52.7], [-29.05, 50.85], [-29.05, 47.15], [-30.35, 45.3], [-31.3, 45]], z - 0.45, z + 0.45, "plastic", cage), c);
  add(XT(x0, -29.05, [48.6, -5.6], 2, 1.2, "plastic", cage), c); add(Z(18.4, z1 - t, [x0 + 2.1, 48.8], 1, "steel"), c); many(p.spring([x0 + 2.1, 48.8, 20.4], "z", 1.1, 3.4, 5, 0.2), c);
  for (const [i, q] of CARD_AT.entries()) add(plate([disc(q, 1.75, 28).map(([y, z]) => [i ? Math.max(y, 27.6) : y, z]), disc(q, 0.72, 14)], x0, i ? -26.4 : -27, "plastic", cage), c); add(B(-29.6, -26.4, 28.4, 31.4, -22.6, -21, "plastic", cage), c); for (const y of [36.4, 60.6]) add(B(x0, back, y - 0.5, y + 0.5, -30, -2, "plastic", cage), c);
  for (const z of [5.8, -16]) add(Y(28.4, 33.2, [-29.6, z], 1.2, "plastic", cage), c);
  for (const z of [-28, -21, -14, -7, 0, 7]) add(B(x1, x1 + 1, 51, 65, z - 0.45, z + 0.45, "plastic", cage), c);
  for (const y of [51, 57.4, 64]) add(B(x1, x1 + 1, y, y + 0.9, -31, 11.5, "plastic", cage), c);
  add(plate([soft(47.4, 59.4, -26, 11, 1.2), soft(49.4, 56.6, 3, 7, 1.9)], x1 + 1, x1 + 1.4, "steel"), c); screw([x1 + 1.4, 57.4, -4], [-1, 0, 0], 2.4, c, { headR: 1.6 });
  for (const q of [[32.2, -18], [32.2, 14.4]]) { add(plate([soft(29.6, 33.6, q[1] - 2.4, q[1] + 2.4, 0.8), disc(q, 0.85, 14)], x1 - t - 1.2, x1 - t, "plastic", cage), c); screw([x1 - t - 1.2, ...q], "x", 3, P.screwsFront, { headH: 0.6, headR: 1.3 }); }
  add(B(-13.4, -11.8, y0 - 1.9, y0, 9.4, 15.8, "plastic", { density: 1.4 }), c);
  add(B(-29.9, -27.9, 28.4, 31.4, 15.6, 21.4, "plastic", { density: 1.4, hollow: 0.5 }), c); add(p.strip([[-29.6, 29.9, 16.4], [-28.9, 29.9, 18.6], [-29.6, 29.9, 20.6]], "y", 1.8, 0.25, "brass"), c);
  cut(B(x1 - t, x1, 45.8, 53.2, 14, 18.8, "plastic", cage), c);
  add(plate([soft(45.6, 54.6, 12.4, 20.4, 0.6), soft(46, 53, 15, 18, 0.3)], x1, x1 + 1, "plastic", { density: 1.5 }), c); add(B(x1 + 1, x1 + 1.3, 46.9, 54.2, 12.8, 20, "pcb"), c);
  add(row(5, [0, 1.5, 0], [p.strip([[x1 + 0.8, 46.5, 17.8], [x1 + 0.5, 46.5, 17.6], [x1 - 1.6, 46.5, 16.8], [x1 + 0.5, 46.5, 15.4], [x1 + 0.8, 46.5, 15.2]], "y", 0.8, 0.3, "brass")]), c);
  add(B(-28.4, -25.2, 33.4, 37, z1, z1 + 0.5, "pcb"), c); for (const q of [[-27.4, 34.2], [-26.2, 35.7]]) add(p.sphere([...q, z1 + 0.6], 0.75, "solder", { density: 0.8 }), c);
  add(B(-24.4, -20, y0 - 1.1, y0, z0 + 1.2, z0 + 2.3, "plastic", cage), c);
  add(B(-9.6, -8.7, 71.2, 73.9, -31.2, 26.4, MG), P.front); add(B(-7.8, -6.7, 65.4, 71.4, -26, 12, MG), P.front); add(B(-5.6, -5.35, 60, 68.4, -12, -5, "steel"), c); add(B(-9.6, SKIN, 71.2, 72, 22, 26.4, MG), P.front); add(B(-31.8, -9.6, 71.2, 74.8, -32.4, -31.2, MG), P.front);
  for (const z of [-24, -4, 14]) add(B(-24, -20, y1, 71.2, z, z + 1.2, "plastic", cage), c);
}
export function gripBoard() {
  const g = P.gripBoard, f = P.front, x0 = -2.3, x1 = -1.3, z0 = -14, z1 = -2, two = [[66.4, -8], [62.9, -8]];
  add(plate([soft(57, 71.2, z0, z1, 0.8), ...two.map((q) => disc(q, 0.7, 14))], x0, x1, "pcb"), g); for (const x of [x0 + 0.05, -1.95, -1.65, x1 - 0.05]) add(plate([soft(57.3, 70.9, z0 + 0.3, z1 - 0.3, 0.6), ...two.map((q) => disc(q, 1.3, 14))], x - 0.03, x + 0.03, "copper"), g);
  for (const y of [69.3, 68.2, 67, 65.8]) add(B(x0 - 1.7, x0, y - 0.4, y + 0.4, -6.6, -3.4, "ferrite", { density: 0.8 }), g); add(B(x0 - 1.3, x0, 58.4, 62.4, -11.6, -7.6, "plastic", { density: 1.8 }), g); add(B(x0 - 0.7, x0 - 0.35, 59, 61.8, -11, -8.2, "silicon"), g);
  for (const [y, z] of two) { add(XT(x1, 2.75, [y, z], 1.5, 0.7, MG), f); add(XT(2.75, 4.6, [y, z], 2, 1.5, MG), f); screw([2.75, y, z], [-1, 0, 0], 3.7, P.screwsFront, { headR: 1.4, headH: 0.55, shankR: 0.65 }); }
  add(XT(3.6, 7.5, [57, -10], 1.6, 0.7, MG), f); add(plate(disc([57, -10], 2.4, 20).reverse(), 7.4, 7.5, MG), f); screw([7.5, 57, -10], [-1, 0, 0], 3.2, P.screwsFront, { headR: 1.4, headH: 0.55, shankR: 0.65 });
}
export const JACKS = { microphone: [-22.9, -52.45, 20.55], remote: [-27.7, -52.45, 9.15] };
export const CARD_AT = [[31.04, 11.05], [28.4, -21.8]];
