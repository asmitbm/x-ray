import { readFileSync } from "node:fs";
import * as p from "../../kit/parts.mjs";
import { B, BOARD, CARD, HOLES, P, POSTS, X, XT, add, disc, many, plate, rect, round, row, screw, smd, soft } from "./model.mjs";
import { CARD_AT } from "./front.mjs";

const DATA = JSON.parse(readFileSync(new URL("./boards.json", import.meta.url), "utf8")), flip = ([a, z]) => [-a, z];
export const OUTLINE = [[-30.5, 13.6], [-30.5, 19.9], [-16.6, 20.1], [-16.1, 19.6], [-16.1, 17.6], [-15.3, 16.4], [-14.3, 16.2], [-13.2, 16.9], [-12.8, 17.8], [-12.7, 19.4], [-12.3, 19.8], [-9.2, 19.9], [-8.6, 18.9], [5.5, 18.7], [6.3, 18.2], [12.6, 18.3], [13.3, 17.2], [14.5, 16.5], [15.8, 16.8], [16.4, 18], [16.5, 23.9], [16.9, 24.2], [22.2, 24.2], [22.2, 22.2], [24.8, 22.2], [24.8, 26.1], [25.1, 26.4], [43.6, 26.4], [43.9, 26.1], [43.9, 21.5], [44.5, 20.9], [45.2, 20.6], [45.3, 16.6], [44.7, 16.1], [43.8, 16], [44.2, 6.5], [44.2, 2.8], [48.6, 2.5], [48.6, -24.6], [47, -24.8], [46.9, -28.9], [44.9, -29.1], [41, -28.6], [40.6, -29.9], [15.3, -29.9], [15.1, -29.5], [14.8, -28.9], [-24, -28.9], [-25.5, -28.7], [-27.4, -29.1], [-28, -28], [-31, -27.9], [-31.9, -26.4], [-30.9, -25], [-28.5, -24.7], [-26.6, -24.2], [-26.3, -23.5], [-26.3, -20.5], [-27, -19.6], [-27.8, -19.2], [-27.8, 6.7], [-28.2, 9], [-28.3, 11.5], [-29.4, 13.1]].map(flip);
const PLASTIC = { density: 1.8 };
const face = (side) => (side > 0 ? (a, b) => [BOARD.x1 + a, BOARD.x1 + b] : (a, b) => [BOARD.x0 - b, BOARD.x0 - a]);

function chip(into, on, sign, [y0, y1, z0, z1, kind, h]) {
  const w = y1 - y0, t = z1 - z0, y = (y0 + y1) / 2, z = (z0 + z1) / 2, tall = t > w, put = (...a) => add(B(...a), into);
  const mid = (a, b, fy, fz, m, e = {}) => put(...on(a, b), y - (w * fy) / 2, y + (w * fy) / 2, z - (t * fz) / 2, z + (t * fz) / 2, m, e);
  const legs = (n, along, deep, wide, high) => { if (n < 1) return; const long = along === "z" ? t : w, step = n > 1 ? (long * 0.76) / (n - 1) : 0, from = n > 1 ? -long * 0.38 : 0; for (const s of [-1, 1]) { const first = along === "z" ? B(...on(0, high), s > 0 ? y1 - deep : y0, s > 0 ? y1 : y0 + deep, z + from - wide / 2, z + from + wide / 2, "copper", { density: 0.9 }) : B(...on(0, high), y + from - wide / 2, y + from + wide / 2, s > 0 ? z1 - deep : z0, s > 0 ? z1 : z0 + deep, "copper", { density: 0.9 }); add(n > 1 ? row(n, along === "z" ? [0, 0, step] : [0, step, 0], [first]) : first, into); } };
  if (kind === "qfn" || kind === "dfn") { mid(0.02, h, 0.98, 0.98, "plastic", PLASTIC); mid(0.02, 0.2, 0.62, 0.62, "copper"); mid(0.22, 0.45, 0.5, 0.5, "silicon"); legs(Math.max(2, Math.round((t - 0.6) / 0.45)), "z", 0.3, 0.2, 0.2); if (kind === "qfn") legs(Math.max(2, Math.round((w - 0.6) / 0.45)), "y", 0.3, 0.2, 0.2); }
  else if (kind === "sot" || kind === "sot6" || kind === "sot8" || kind === "so8") { const n = kind === "sot" ? 2 : kind === "sot6" ? 3 : 4, body = [0.62, 0.98]; mid(0.05, h, ...(tall ? body : body.slice().reverse()), "plastic", PLASTIC); if (kind === "so8") mid(0.02, 0.22, 0.6, 0.66, "copper"); mid(0.24, 0.44, 0.36, 0.42, "silicon"); legs(n, tall ? "z" : "y", (tall ? w : t) * 0.24, Math.min(0.42, (tall ? t : w) / (n * 2)), 0.16); }
  else if (kind === "wl") { mid(0.18, h, 1, 1, "silicon"); const ny = Math.max(2, Math.floor(w / 0.42)), nz = Math.max(2, Math.floor(t / 0.42)); for (let i = 0; i < ny; i++) add(row(nz, [0, 0, (t * 0.84) / (nz - 1)], [p.sphere([on(0, 0.2)[0] * 0.5 + on(0, 0.2)[1] * 0.5, y - w * 0.42 + (i * w * 0.84) / (ny - 1), z - t * 0.42], 0.11, "solder")]), into); }
  else if (kind === "bga") { mid(0.28, h, 1, 1, "plastic", PLASTIC); mid(0.4, 0.62, 0.7, 0.7, "silicon"); mid(0.28, 0.36, 0.94, 0.94, "copper", { density: 0.35 }); const nz = 9; for (let i = 0; i < 7; i++) add(row(nz, [0, 0, (t - 1) / (nz - 1)], [p.sphere([(on(0.02, 0.28)[0] + on(0.02, 0.28)[1]) / 2, y - w / 2 + 0.5 + (i * (w - 1)) / 6, z0 + 0.5], 0.17, "solder")]), into); }
  else if (kind === "ind") { mid(0.06, h, 1, 1, "ferrite", { density: 0.8 }); for (const f of [0.78, 0.56]) add(plate([soft(y - (w * f) / 2, y + (w * f) / 2, z - (t * f) / 2, z + (t * f) / 2, 0.4, 3), soft(y - (w * f) / 2 + 0.2, y + (w * f) / 2 - 0.2, z - (t * f) / 2 + 0.2, z + (t * f) / 2 - 0.2, 0.25, 3)], ...on(0.25, h - 0.2), "copper"), into); for (const s of [-1, 1]) put(...on(0, 0.1), s > 0 ? y1 - 0.7 : y0, s > 0 ? y1 : y0 + 0.7, z0 + 0.1, z1 - 0.1, "solder", { density: 0.5 }); }
  else if (kind === "ind6") {
    const body = soft(y0, y1, z0, z1, 1.6, 2);
    add(plate([body, disc([y, z], 2.5, 24)], ...on(0.15, h), "ferrite", { density: 0.8 }), into); add(X(...on(0.15, 0.7), [y, z], 2.5, "ferrite", { density: 0.8 }), into); add(X(...on(h - 0.55, h), [y, z], 2.5, "ferrite", { density: 0.8 }), into); add(X(...on(0.7, h - 0.55), [y, z], 1.15, "ferrite", { density: 0.8 }), into);
    for (const r of [2.42, 2.02, 1.62]) add(XT(...on(0.75, h - 0.6), [y, z], r, r - 0.34, "copper", { density: 0.85 }), into);
    for (const s of [-1, 1]) { const side = tall ? [y - 1.3, y + 1.3, s > 0 ? z1 - 1.3 : z0, s > 0 ? z1 : z0 + 1.3] : [s > 0 ? y1 - 1.3 : y0, s > 0 ? y1 : y0 + 1.3, z - 1.3, z + 1.3]; put(...on(h, h + 0.12), ...side, "steel"); put(...on(0, 0.15), ...side, "copper"); }
  }
  else if (kind === "xtal") { mid(0.02, h, 1, 1, "steel", { hollow: 0.12 }); mid(0.25, 0.34, 0.72, 0.72, "glass"); }
  else if (kind === "dio") { const e = [0.72, 0.9]; mid(0.06, h, ...(tall ? e.slice().reverse() : e), "plastic", PLASTIC); mid(0.15, 0.32, 0.3, 0.4, "silicon"); legs(1, tall ? "y" : "z", (tall ? t : w) * 0.24, (tall ? w : t) * 0.7, 0.14); }
  else if (kind === "arr") { mid(0.02, h, 0.98, 0.8, "ceramic", { density: 1.2 }); legs(4, tall ? "z" : "y", (tall ? w : t) * 0.26, 0.2, h * 0.9); }
  else if (kind === "shunt") { mid(0.05, h, 0.98, 0.98, "ceramic", { density: 1.2 }); mid(0.1, 0.18, 0.7, 0.8, "nichrome"); for (const s of [-1, 1]) put(...on(0, h), ...(tall ? [y0, y1, s > 0 ? z1 - 0.6 : z0, s > 0 ? z1 : z0 + 0.6] : [s > 0 ? y1 - 0.6 : y0, s > 0 ? y1 : y0 + 0.6, z0, z1]), "solder", { density: 0.35 }); }
  else many(smd(sign > 0 ? BOARD.x1 : BOARD.x0, sign, [y, z, w, t, h, kind === "res" ? "res" : "cap"]), into);
}

const zif = (into, on, [y0, y1, z0, z1], n, upright = false, high = 1) => {
  const long = upright ? z1 - z0 : y1 - y0, step = (long - 1.5) / (n - 1), at = (u, v) => (upright ? [v, z0 + 0.75 + u] : [y0 + 0.75 + u, v]), [v0, v1] = upright ? [y0, y1] : [z0, z1];
  add(B(...on(0.05, high), y0, y1, z0, z1, "plastic", { density: 1.6, hollow: 0.3 }), into);
  const [q0, q1, q2] = [at(0, v0 - 0.35), at(0, v0 + 0.35), at(0, v1 - 0.7)], xs = [on(0.05, 0.15)[0] / 2 + on(0.05, 0.15)[1] / 2, (on(high * 0.4, high * 0.6)[0] + on(high * 0.4, high * 0.6)[1]) / 2];
  add(row(n, upright ? [0, 0, step] : [0, step, 0], [p.wire([[xs[0], ...q0], [xs[0], ...q1], [xs[1], ...q1], [xs[1], ...q2]], 0.075, "brass")]), into);
  for (const s of [-1, 1]) add(upright ? B(...on(0, high * 0.8), y0 + 0.2, y1 - 0.2, s > 0 ? z1 - 0.32 : z0 + 0.06, s > 0 ? z1 - 0.06 : z0 + 0.32, "steel") : B(...on(0, high * 0.8), s > 0 ? y1 - 0.32 : y0 + 0.06, s > 0 ? y1 - 0.06 : y0 + 0.32, z0 + 0.2, z1 - 0.2, "steel"), into);
  add(upright ? B(...on(high, high + 0.18), y0 + 0.2, y0 + 1.1, z0 + 0.4, z1 - 0.4, "plastic", { density: 1.6 }) : B(...on(high, high + 0.18), y0 + 0.4, y1 - 0.4, z0 + 0.2, z0 + 1.1, "plastic", { density: 1.6 }), into);
};
export const SOCKET = { jack: [-44, -34.2, 20.8, 24.5], dials: [-31.5, -26, 20, 25], evf: [-4.8, 6.4, 13.7, 17.1], lcd: [-21.9, -10.7, -7, -3.5], shiftA: [-7.9, 0.9, -18, -14.9], shiftB: [2.4, 11.9, -18, -14.9], keys: [12.4, 20.2, -18.3, -14.9], sensor: [11.4, 20.2, -27, -23.7], grip: [21.3, 24.2, -2.2, 8.9], cards: [23.1, 25.6, -17.2, -4.2], upper: [19, 29.4, 15.9, 18.7] };

export function mainBoard() {
  const b = P.board, back = face(-1), front = face(1), holes = [HOLES.a, HOLES.b, HOLES.c, HOLES.d, HOLES.e].map((q) => disc(q, 0.95, 16)), bores = [disc(POSTS.f, 1.55, 20), disc(POSTS.g, 1.7, 20), disc([30.41, -26.4], 0.62, 12)];
  add(plate([OUTLINE, ...holes, ...bores], BOARD.x0, BOARD.x1, "pcb"), b);
  const inset = OUTLINE.map(([y, z]) => [y * 0.985 + 0.03, z * 0.98 - 0.02]);
  for (const x of [BOARD.x0 + 0.06, -30.6, -30.3, BOARD.x1 - 0.06]) add(plate([inset, ...holes.slice(0, 5).map((_, i) => disc([HOLES.a, HOLES.b, HOLES.c, HOLES.d, HOLES.e][i], 1.3, 14)), disc(POSTS.f, 1.9, 16), disc(POSTS.g, 2, 16)], x - 0.012, x + 0.012, "copper", { density: 0.8 }), b);
  for (const q of [HOLES.a, HOLES.b, HOLES.c, HOLES.d, HOLES.e]) { add(XT(BOARD.x0 - 0.05, BOARD.x0, q, 2.1, 0.95, "copper"), b); screw([BOARD.x0 - 0.05, ...q], "x", 3.2, P.screwsBoard, { headR: 1.6, headH: 0.6 }); }
  for (const [y0, y1, z0, z1] of [[22.2, 28, 6.8, 13.4], [-45.2, -40.2, 16.2, 21.4], [-46.8, -41, -29, -24.8], [24.2, 30.6, -28.8, -24.2]]) add(B(BOARD.x1, BOARD.x1 + 0.03, y0, y1, z0, z1, "copper", { density: 0.7 }), b);
  many(DATA.rear.flatMap((q) => smd(BOARD.x0, -1, q)), b); many(DATA.front.flatMap((q) => smd(BOARD.x1, 1, q)), b);
  for (const q of DATA.rearBig) chip(b, back, -1, q);
  for (const q of DATA.frontBig) chip(b, front, 1, q);

  const cpu = [-2.8, 10.8, -7.2, 6.4], deck = [-3.9, 11.9, -12.8, 11.9];
  add(B(...back(0.32, 1), ...cpu, "plastic", PLASTIC), b); add(B(...back(0.5, 0.8), -0.6, 8.6, -5, 4.2, "silicon"), b); add(B(...back(0.32, 0.42), -2.5, 10.5, -6.9, 6.1, "copper", { density: 0.4 }), b);
  for (let i = 0; i < 17; i++) add(row(17, [0, 0, 0.8], [p.sphere([back(0, 0.32)[0] + 0.16, -2.4 + i * 0.8, -6.8], 0.2, "solder")]), b);
  for (const z of [-10.6, -9.6, -8.6, 8, 9, 10]) add(row(18, [0, 0.8, 0], [p.sphere([back(0, 1.28)[0] + 0.62, -2.8, z], 0.24, "solder")]), b);
  add(B(...back(0.35, 0.9), -3.6, 11.6, -12.4, -7.6, "pcb"), b); add(B(...back(0.35, 0.9), -3.6, 11.6, 7, 11.5, "pcb"), b);
  add(B(...back(1.15, 1.95), ...deck, "pcb"), b); for (const d of [1.2, 1.55, 1.9]) add(B(...back(d - 0.012, d + 0.012), deck[0] + 0.2, deck[1] - 0.2, deck[2] + 0.2, deck[3] - 0.2, "copper", { density: 0.8 }), b);
  for (const [z0, z1] of [[1.2, 11], [-11.5, -1.2]]) {
    add(B(...back(2.2, 3), -3.1, 11.2, z0, z1, "plastic", PLASTIC), b); add(B(...back(2.45, 2.85), -1.4, 9.5, z0 + 1.2, z1 - 1.2, "silicon", { density: 1.2 }), b);
    for (const dz of [0.9, 1.55, 2.2]) for (const s of [0, 1]) add(row(17, [0, 0.8, 0], [p.sphere([back(1.95, 2.2)[0] + 0.125, -2.35, s ? z1 - dz : z0 + dz], 0.19, "solder")]), b);
    for (const s of [0, 1]) add(row(17, [0, 0.72, 0], [p.wire([[back(2.4, 2.4)[0], -1.7, s ? z1 - 1.6 : z0 + 1.6], [back(2.9, 2.9)[0], -1.7, s ? z1 - 1.2 : z0 + 1.2], [back(2.25, 2.25)[0], -1.7, s ? z1 - 0.6 : z0 + 0.6]], 0.025, "brass")]), b);
  }
  for (const [z, ys] of [[11.45, [-0.6, 0.9, 2.4, 3.3, 4.8, 6.3, 7.7, 9.2, 10]], [0.35, [-0.5, 0.9, 2.4, 3.3, 4.9, 5.8, 6.7, 7.7, 9.1, 9.9]], [-0.65, [-0.5, 0.9, 2.4, 3.3, 4.9, 5.8, 6.7, 7.7, 9.1, 9.9]], [-12.1, [-1.6, -0.6, 0.9, 2.4, 3.3, 4.8, 6.3, 7.7, 9]]]) for (const y of ys) many(smd(back(0, 1.95)[0], -1, [y, z, 0.8, 0.42, 0.42, "cap"]), b);
  for (const y of [-4.6, 12.7]) { add(B(...back(0.05, 1.5), y - 0.75, y + 0.75, -3.4, 1.9, "silicone"), b); }

  const can = [-41.7, -24.9, -0.6, 9.2], hatch = soft(-40, -34.6, 0.4, 8.4, 0.3);
  add(plate([soft(...can, 0.4), hatch], ...back(1.5, 1.65), "nickel", { density: 0.9 }), b);
  for (const [y0, y1, z0, z1] of [[can[0], can[1], can[2], can[2] + 0.18], [can[0], can[1], can[3] - 0.18, can[3]], [can[0], can[0] + 0.18, can[2], can[3]], [can[1] - 0.18, can[1], can[2], can[3]]]) add(B(...back(0, 1.5), y0, y1, z0, z1, "nickel", { density: 0.9 }), b);
  chip(b, back, -1, [-39.2, -33.9, 0.7, 5.6, "qfn", 0.85]); chip(b, back, -1, [-31.6, -27.6, 1.4, 5.6, "qfn", 0.85]);
  for (const q of [[-37.9, 7.3, 1.25, 2, 1, "cap"], [-36.1, 7.3, 1.25, 2, 1, "cap"], [-39.1, 6.8, 0.5, 1, 0.45, "cap"], [-33.2, 7.6, 2, 1.25, 1, "cap"], [-30.4, 7.6, 2, 1.25, 1, "cap"], [-27.6, 7.6, 2, 1.25, 1, "cap"], [-26.2, 4.4, 0.5, 1, 0.45, "cap"], [-26.2, 2.6, 0.5, 1, 0.45, "res"], [-32.8, 1.2, 0.5, 1, 0.45, "cap"], [-32.8, 3, 0.5, 1, 0.45, "cap"]]) many(smd(BOARD.x0, -1, q), b);
  add(X(...back(1.65, 1.95), [-34.3, 4.6], 2.6, "silicone"), b); add(plate(soft(-34.2, -24.4, 0, 9.9, 0.7), ...back(1.95, 2.35), "foam", { density: 6 }), b);
  add(B(...back(0.02, 0.12), -34, -27.7, -29.8, -17.6, "paper", { density: 2 }), b);

  zif(b, back, SOCKET.jack, 25); zif(b, back, SOCKET.dials, 11); zif(b, back, SOCKET.evf, 41); zif(b, back, SOCKET.lcd, 21); zif(b, back, SOCKET.shiftA, 17); zif(b, back, SOCKET.shiftB, 19); zif(b, back, SOCKET.keys, 15); zif(b, back, SOCKET.sensor, 17); zif(b, back, SOCKET.grip, 25, true); zif(b, back, SOCKET.cards, 41, true, 0.9); zif(b, back, SOCKET.upper, 24);
  add(B(...back(0.05, 2.7), -13.8, -9.3, -28.9, -23.2, "plastic", { density: 1.5, hollow: 0.7 }), b); for (const y of [-12.2, -10.9]) add(B(...back(0.3, 1.8), y - 0.25, y + 0.25, -28.2, -24, "brass"), b);
  for (const q of [[-23.1, 14.4], [-24.7, 18.3]]) add(p.sphere([BOARD.x0 - 0.1, ...q], 0.9, "solder", { density: 0.8 }), b);
  for (const z of [-24.9, -27.5]) add(row(z > -26 ? 25 : 27, [0, 0.4, 0], [B(BOARD.x1, BOARD.x1 + 0.04, z > -26 ? -5 : -5.4, z > -26 ? -4.8 : -5.2, z - 0.35, z + 0.35, "brass")]), b);
  add(plate(soft(-40.6, -16, -29.6, 0.9, 0.4), BOARD.x1 + 1.35, BOARD.x1 + 1.45, "polyimide", { density: 3 }), b); for (const [y0, y1, z0, z1] of [[-40.6, -40.4, -29.6, 0.9], [-16.2, -16, -29.6, 0.9]]) add(B(BOARD.x1, BOARD.x1 + 1.4, y0, y1, z0, z1, "polyimide", { density: 3 }), b);
}

export const USB = { x: -28.42, z: -5.05, h: 8.94, t: 3.26 }, HDMI = { x: -28.6, z: -19.25, h: 6.5, t: 2.9 };
export function ports() {
  const o = P.ports;
  for (const [q, usb] of [[USB, true], [HDMI, false]]) {
    const r = usb ? 1.55 : 0.5, loop = (d) => (usb ? soft(q.x - q.t / 2 + d, q.x + q.t / 2 - d, q.z - q.h / 2 + d, q.z + q.h / 2 - d, r - d, 6) : [[q.x - q.t / 2 + d, q.z - q.h / 2 + d], [q.x + 0.35, q.z - q.h / 2 + d], [q.x + q.t / 2 - d, q.z - q.h / 2 + 1 + d], [q.x + q.t / 2 - d, q.z + q.h / 2 - 1 - d], [q.x + 0.35, q.z + q.h / 2 - d], [q.x - q.t / 2 + d, q.z + q.h / 2 - d]]);
    const ring = [loop(0), loop(0.28)].map((l) => l.map(([x, z]) => [x, -z]));
    add({ kind: "outline", view: "side", points: ring, z: -47.4, thickness: 7.4, material: "steel", smooth: false }, o); add(B(q.x - q.t / 2 + 0.28, q.x + q.t / 2 - 0.28, -44, -43.7, q.z - q.h / 2 + 0.5, q.z + q.h / 2 - 0.5, "plastic", { density: 1.6 }), o);
    add(B(q.x - 0.35, q.x + 0.35, -50, -44, q.z - q.h / 2 + 1.1, q.z + q.h / 2 - 1.1, "plastic", { density: 1.6 }), o); if (usb) add(B(q.x - 0.06, q.x + 0.06, -50, -44, q.z - q.h / 2 + 1.1, q.z + q.h / 2 - 1.1, "steel"), o);
    const n = usb ? 12 : 10, step = usb ? 0.5 : 0.4;
    for (const s of [-1, 1]) add(row(n, [0, 0, step], [p.wire([[q.x + s * 0.4, -49.6, q.z - ((n - 1) / 2) * step], [q.x + s * 0.4, -43.6, q.z - ((n - 1) / 2) * step], [BOARD.x1 + 0.1, -42.8 + s * 0.5, q.z - ((n - 1) / 2) * step]], 0.09, "brass")]), o);
    for (const s of [-1, 1]) for (const y of [-48.6, -44.6]) add(B(BOARD.x0 - 0.2, q.x - q.t / 2 + 0.3, y - 0.5, y + 0.5, q.z + s * (q.h / 2 - 0.15) - 0.15, q.z + s * (q.h / 2 - 0.15) + 0.15, "steel"), o);
  }
  const X0 = BOARD.x1, X1 = -26.65, black = { density: 1.4 };
  for (const [z0, z1] of [[-0.55, 0.6], [-15.9, -9.8], [-25, -22.8]]) add(B(X0, X1, -48.8, -41.5, z0, z1, "plastic", { ...black, hollow: 0.9 }), o);
  add(B(X1 - 0.6, X1, -48.8, -41.5, -25, 0.6, "plastic", black), o); add(B(X0, X1, -42.6, -41.5, -25, 0.6, "plastic", black), o);
  add(B(X0, -27.4, -44, -38, 0.7, 2.7, "plastic", { ...black, hollow: 0.7 }), o);
}

export function cardBoard() {
  const c = P.cards, x0 = CARD.x0, base = [[36.6, 22.9], [36.8, 26], [37.4, 26.8], [40, 26.8], [40.2, 26.2], [58.6, 26.4], [60, 26.9], [68.2, 26.6], [68.2, 23.6], [66.3, 23.4], [66.3, 0], [68.4, -0.2], [68.4, -4.6], [66.2, -4.8], [66.2, -27], [68.8, -27.4], [68.8, -31.2], [37.6, -31.4], [36.5, -30], [34.5, -27.2], [32, -26.2], [28.6, -24.6], [26.4, -23], [26.6, -20.6], [29.4, -19.4], [28.9, -2], [28.9, 8.6], [29, 12.6], [32.4, 13.4], [32.4, 22.7]];
  add(plate([base, disc(CARD_AT[0], 1.1, 16), disc(CARD_AT[1], 1.1, 16), disc([33.9, 20.4], 0.8, 12), disc([31.4, -22], 0.65, 12)], CARD.x0, CARD.x1, "pcb"), c);
  for (const x of [x0 + 0.06, CARD.x1 - 0.06]) add(plate([base.map(([y, z]) => [47.6 + (y - 47.6) * 0.98, -2 + (z + 2) * 0.985]), disc(CARD_AT[0], 1.4, 14), disc(CARD_AT[1], 1.4, 14), disc([33.9, 20.4], 1.05, 12), disc([31.4, -22], 0.9, 12)], x - 0.012, x + 0.012, "copper", { density: 0.8 }), c);
  for (const q of CARD_AT) { add(XT(x0 - 0.1, x0, q, 1.85, 1.1, "brass"), c); screw([x0 - 0.1, ...q], "x", 3.4, c, { headR: 1.5, headH: 0.5 }); }
  const SHELL = { x0: -35.6, x1: -35.44 };
  for (const [k, S] of [{ z0: -1.4, z1: 26, tuck: [5, 18] }, { z0: -30, z1: -2, tuck: [-23.5, -10] }].entries()) {
    const { z0, z1, tuck } = S, y0 = k ? 37.6 : 38, y1 = 67.1, top = z1 - 1.1, vee = (z, sign) => [[[55.7, z], [55.7, z + sign * 1], [58.2, z + sign * 1], [63.2, z - sign * 0.5], [63.1, z - sign * 0.8], [58.3, z + sign * 0.4]], [[56.2, z - sign * 0.1], [58.2, z - sign * 0.1], [63.2, z - sign * 2.9], [63.1, z - sign * 2.6], [58, z + sign * 0.25], [56.2, z + sign * 0.25]]];
    const sheet = [[y0, z0], [y0, z1], [y1, z1], [y1, tuck[1] + 2.4], [65.6, tuck[1]], [65.6, tuck[0]], [y1, tuck[0] - 2.4], [y1, z0]];
    const slots = [rect(42.1, 54.4, top - 2, top), soft(39.6, 40.5, z1 - 1.8, z1 - 0.9, 0.12, 2), soft(39.4, 40.4, z0 + 1.1, z0 + 2.1, 0.12, 2), rect(56.7, 63.3, z1 - 2.6, z1 - 0.6), rect(48.1, 50.2, z0 - 0.1, z0 + 1.5), rect(56.8, 60.2, z0 - 0.1, z0 + 1.45), ...vee(z1 - 4.4, 1), ...vee(z0 + 3, -1)];
    add(plate([sheet, ...slots], SHELL.x0, SHELL.x1, "steel"), c);
    for (const [a, b, u, v] of [[y0, y1, z1 - 0.16, z1], [y0, y1, z0, z0 + 0.16], [y0, y0 + 0.16, z0, z1]]) add(B(SHELL.x1, x0, a, b, u, v, "steel"), c);
    add(plate([[57.2, z1 - 2.4], [63, z1 - 2.1], [63, z1 - 1.2], [57.2, z1 - 1]], SHELL.x1, SHELL.x1 + 0.14, "steel"), c);
    add(B(-33.4, x0, y0 + 0.2, y1 - 0.5, z0 + 0.2, z1 - 0.2, "plastic", { density: 1.5 }), c); add(B(-35.4, -33.4, y0 + 0.2, 40.2, z0 + 0.3, z1 - 0.3, "plastic", { density: 1.5 }), c);
    const n = 14, pitch = 1.18, first = k ? -11.5 : 22.2;
    add(row(n, [0, 0, -pitch], [p.wire([[x0 - 0.12, 36.9, first], [x0 - 0.12, 38.4, first], [-33.25, 39.6, first], [-33.2, 42, first], [-33.25, 45.4, first], [-33.1, 46.6, first]], 0.17, "brass")]), c); add(row(8, [0, 0, -pitch * 1.4], [p.wire([[-33.1, 44, first - 2], [-33.25, 47.8, first - 2], [-33.1, 49, first - 2]], 0.15, "brass")]), c);
    add(row(n, [0, 0, -pitch], [B(x0 - 0.2, x0, 36.8, 38, first - 0.35, first + 0.35, "solder", { density: 0.6 })]), c);
    many(p.spring([-34.6, 45.1, top - 1], "y", 0.75, 5.8, 11, 0.13), c); add(B(-35.4, -33.8, 48.4, 54.2, top - 1.9, top - 0.1, "plastic", { density: 1.5 }), c); add(p.wire([[-35.36, 44.4, top - 0.1], [-35.36, 47, top + 0.3], [-35.36, 49.4, top + 0.2], [-35.36, 50.4, top - 0.4], [-35.36, 52.6, top - 0.5], [-35.36, 52.8, top - 1.4]], 0.16, "steel"), c);
    for (const [a, b] of [[48.2, 50.1], [57, 60]]) { add(B(-35.2, -33.4, a, b, z0 - 0.55, z0 - 0.4, "brass"), c); add(B(-35.2, -35.05, a, b, z0 - 0.5, z0 + 1.1, "brass"), c); }
    for (const [a, b] of [[37, 39.4]]) add(B(x0 - 0.3, x0, a, b, z1 - 0.6, z1 + 0.4, "solder", { density: 0.5 }), c);
  }
  add(plate([[34.5, 6.3], [37.4, 6.3], [37.4, -11.2], [34.5, -11.3]], x0 - 0.45, x0 - 0.25, "copper"), c); add(B(x0 - 0.25, x0, 34.8, 36.4, -10.6, 5.8, "foam", { density: 3 }), c);
  for (const [a, b] of [[3.1, 6.3], [-11.1, -8]]) { add(B(SHELL.x0 - 0.2, x0 - 0.25, 37.2, 37.4, a, b, "copper"), c); add(B(SHELL.x0 - 0.2, SHELL.x0, 37.4, 43.6, a, b, "copper"), c); }
  for (const q of [[35.6, 21.2, 0.5, 0.9], [35.6, 19.9, 0.5, 0.9], [35.6, 18.9, 0.5, 0.9], [35.8, 17.9, 1.1, 0.6], [35, 16.8, 0.5, 1], [35.2, 14.2, 0.5, 1], [36.2, 13.9, 0.6, 1.1], [35.2, 12.7, 0.5, 1], [36.4, 12, 0.5, 0.8], [35.4, 9.5, 0.8, 1.4], [36.2, 10.2, 0.5, 0.9], [36.2, 8.6, 0.5, 1], [35.4, 7.6, 0.5, 1], [34.3, -10.2, 0.5, 1], [34.1, -13.2, 1, 0.5], [35.8, -13.1, 1.4, 0.6], [35.6, -15, 1.4, 1], [35.6, -17, 1.4, 1], [34.8, -18.5, 1, 0.5], [35.8, -19.3, 1.2, 0.6], [34.7, -22.9, 0.5, 1], [35.6, -22.9, 0.5, 1], [34.8, -24.6, 0.5, 1], [35.6, -24.6, 0.5, 1], [31.8, -23.6, 1, 0.5], [33.4, -23.6, 1, 0.5]]) many(smd(x0, -1, [...q, Math.max(q[2], q[3]) > 1.2 ? 0.8 : 0.45, "cap"]), c);
  add(B(CARD.x1, -31, 28.9, 31.6, -1.4, 8.6, "plastic", { density: 1.6, hollow: 0.35 }), c); add(row(22, [0, 0, 0.4], [B(-31.8, -31.4, 29.2, 31.4, -0.7, -0.52, "brass")]), c);

  const sd = [[40.6, -28.9], [40.6, -6.9], [42.6, -4.9], [72.6, -4.9], [72.6, -28.9]], inn = [[41.6, -27.9], [41.6, -7.3], [43, -5.9], [71.6, -5.9], [71.6, -27.9]];
  add(plate([sd, inn], -35.4, -33.3, "plastic", { density: 1.3 }), c); for (const [a, b] of [[-35.4, -34.8], [-33.7, -33.3]]) add(plate(sd, a, b, "plastic", { density: 1.3 }), c);
  add(plate(inn, -34.3, -33.9, "pcb"), c); for (const d of [0, 1]) add(B(-34.6 - d * 0.12, -34.5 - d * 0.12, 52 + d, 68 + d, -25.4, -10.4, "silicon"), c); add(B(-34.6, -34.3, 47, 50.6, -19.4, -14.4, "silicon"), c);
  add(row(9, [0, 0, 2.5], [B(-33.45, -33.3, 41.6, 46, -27.4, -25.6, "brass", { density: 0.4 })]), c); add(row(8, [0, 0, 2.4], [B(-33.45, -33.3, 47, 49.6, -26.2, -25, "brass", { density: 0.4 })]), c);
  for (const q of [[46.4, -23.6], [46.4, -11.6], [51, -24.6], [51, -8.6]]) many(smd(-34.3, -1, [...q, 1, 0.5, 0.3, "cap"]), c);


  const HOLD = [[65.2, 1.6], [65.4, -4.85], [65.4, -7.4]], bar = round([[62.6, 4.4], [68.2, 4.4], [68.2, -4.5], [67.2, -6], [67.1, -9.3], [62.6, -9.3]], 0.7, 3);
  add(plate([bar, disc(HOLD[0], 0.85, 14), disc(HOLD[1], 0.75, 14), disc(HOLD[2], 0.65, 14)], -37.75, -37.15, "steel"), c); screw([-37.75, ...HOLD[1]], "x", 2, c, { headR: 1.3, headH: 0.5 }); add(B(-37.15, -36.1, 63.7, 66.9, -6.5, -2.9, "plastic", { density: 1.4 }), c);
}
