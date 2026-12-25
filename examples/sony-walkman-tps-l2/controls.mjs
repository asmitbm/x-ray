import * as p from "../../kit/parts.mjs";
import { plateY, plateX, plateZ, rect, rounded, disc, slot, block, rodY, ringY, rodX, rodZ, pan, helix } from "./shapes.mjs";
import { POSTS, HIGH, LOW } from "./chassis.mjs";

export const KEYS = { ff: { z: [57.8, 63.1], y: [3.5, 12.5] }, rew: { z: [46.8, 52.2], y: [3.5, 12.5] }, fwd: { z: [22.6, 39.0], y: [3.5, 12.5] } };
export const BAR = { x0: 33.6, x1: 43.9, y0: -7.9, y1: -2.95, z0: 26.8, z1: 50.8 };
export const HOTLINE = { x: -20.15, y: -6.5 }, MIC = { y: -8.05, z: 60.55 };
const PL = "plastic", ST = "steel";

export function controls({ M, part }) {
  const add = (q, to) => (Array.isArray(q) ? M.many(q, to) : M.add(q, to));
  keyLevers(add, part); stop(add, part); lock(add, part); edges(add, part); top(add, part);
}

function keyLevers(add, { keyLevers, keys, holder, springs }) {
  const Y = [2.6, 7.2];
  const lever = (outline, holes) => add(plateY([outline, ...holes], ...Y, PL), keyLevers);
  lever([[20.8, 59.0], [20.8, 62.9], [24.4, 62.9], [24.4, 63.6], [30.5, 63.6], [30.5, 59.0]], [slot(19.0, 59.5, 24.0, 62.5), slot(24.9, 60.1, 29.4, 62.7)]);
  lever([[19.0, 47.9], [19.0, 53.0], [30.5, 53.0], [30.5, 47.9]], [slot(20.0, 48.4, 24.0, 51.6), slot(24.9, 48.8, 29.4, 51.4)]);
  lever([[32.4, 29.9], [32.4, 38.4], [31.0, 39.2], [28.5, 39.3], [28.5, 38.1], [25.4, 38.1], [24.4, 44.4], [19.6, 44.9], [14.8, 44.2], [14.8, 40.3], [23.4, 39.7], [23.4, 31.3], [28.4, 31.2], [28.4, 29.9]], [slot(16.1, 40.75, 21.0, 43.25), slot(23.9, 33.0, 28.2, 36.2)]);
  for (const [x0, x1, y0, z0, z1] of [[30.5, 34.4, 3.6, 57.4, 63.9], [30.5, 34.4, 3.6, 46.6, 53.2], [32.4, 34.4, 3.6, 27.9, 40.2]]) add(plateX([rounded(y0, z0, 12.4, z1, 0.6), rounded(y0 + 0.95, z0 + 0.95, 11.45, z1 - 0.95, 0.3)], x0, x1, PL, { density: 0.95 }), keys);
  add(block(28.6, 32.35, 7.25, 12.3, 27.9, 40.2, PL), keys);
  const Q = [9.25, 11.9], [f, r] = [POSTS.ff, POSTS.rew];
  add(plateY([[[18.9, 48.4], [18.9, 55.6], [23.8, 55.6], [23.8, 53.8], [27.3, 53.8], [27.3, 54.6], [28.2, 54.6], [28.2, 53.0], [23.6, 53.0], [23.6, 48.4], [23.2, 48.4], [23.2, 38.6], [20.9, 38.6], [20.9, 48.4]], disc(...r, 1.5, 20)], ...Q, PL), holder);
  add(plateY([[[19.1, 56.8], [19.1, 59.0], [20.8, 59.0], [20.8, 62.3], [23.6, 62.3], [23.6, 56.8]], disc(...f, 1.5, 20)], ...Q, PL), holder);
  for (const { z: [z0, z1], y: [y0, y1] } of Object.values(KEYS)) {
    const w = 1.05, x0 = 34.4, x1 = 41.6, zm = (z0 + z1) / 2, ym = (y0 + y1) / 2;
    add(plateX([rounded(y0, z0, y1, z1, 0.7), rounded(y0 + w, z0 + w, y1 - w, z1 - w, 0.3)], x0, x1 - 1.2, PL), keys);
    add(plateX(rounded(y0, z0, y1, z1, 0.7), x1 - 1.2, x1, PL), keys);
    add(block(34.6, x1 - 1.2, ym - 0.4, ym + 0.4, z0 + w, z1 - w, PL), keys);
    const rows = 11, cols = Math.round((z1 - z0 - 2.6) / 0.78), py = (y1 - y0 - 1.5) / rows, pz = (z1 - z0 - 2.4) / cols;
    for (let r = 0; r < rows; r++) add(p.lineup(cols, [0, 0, pz], [p.box([x1 + 0.12, y0 + 0.75 + (r + 0.5) * py, z0 + 1.2 + pz / 2], [0.26, py * 0.6, pz * 0.6], PL)], PL), keys);
    add(block(30.4, 38.6, 5.0, 7.15, zm - 1.65, zm + 1.65, PL), keyLevers);
  }
  const pull = (from, to, r, turns, wire = 0.13) => {
    const d = to.map((c, i) => c - from[i]), L = Math.hypot(...d), u = d.map((c) => c / L), at = (s) => from.map((c, i) => c + u[i] * s), side = Math.abs(u[1]) > 0.8 ? [r, 0, 0] : [0, r, 0], e = r * 1.2;
    add(helix(at(e), at(L - e), r, turns, wire), springs);
    add(p.wire([at(0), at(e * 0.5).map((c, i) => c + side[i]), at(e)], wire, ST, { smooth: true }), springs);
    add(p.wire([at(L), at(L - e * 0.5).map((c, i) => c + side[i]), at(L - e)], wire, ST, { smooth: true }), springs);
  };
  pull([13.6, 8.1, 57.1], [20.3, 8.1, 57.1], 0.72, 13);
  pull([13.6, 8.1, 53.2], [20.3, 8.1, 53.2], 0.72, 13);
  pull([-10.55, 8.0, 29.35], [16.6, 9.0, 29.35], 0.88, 62, 0.15);
  pull([-1.35, 0.75, 45.9], [-4.45, 0.75, 39.0], 0.72, 12);
  pull([25.8, -1.6, 56.2], [25.8, -1.6, 48.8], 0.65, 12);
  pull([-22.45, 1.35, 44.3], [-23.6, 1.35, 33.3], 0.72, 18);
  pull([10.5, 3.4, 46.6], [10.5, 3.4, 52.6], 0.6, 11);
}

function stop(add, { stopLever, stopBar, ejectLever, power }) {
  const Y = [-3.45, -2.82], B = BAR, H = [-5.4, -4.75];
  add(plateY([[[41.0, 48.3], [41.0, 28.2], [36.6, 28.2], [36.6, 32.4], [24.5, 32.5], [24.5, 41.2], [25.6, 43.4], [28.4, 48.3]], slot(22.0, 35.25, 28.3, 38.15)], ...H, ST), stopLever);
  add(rodY(23.4, 36.7, 1.15, -5.42, HIGH[0], ST), stopLever);
  add(rodY(23.4, 36.7, 1.75, -6.1, -5.42, ST), stopLever);
  add(rodY(30.4, 45.6, 0.9, -5.42, -2.2, ST), stopLever);
  add(block(29.4, 31.4, -2.2, -1.55, 40.6, 46.6, ST), stopLever);
  add(block(26.0, 31.4, -1.55, -0.9, 40.6, 42.2, ST), stopLever);
  add(block(26.0, 27.2, -0.9, 0.9, 40.6, 42.2, ST), stopLever);
  add(plateY([[[24.4, 49.4], [26.1, 49.4], [26.1, 60.4], [21.4, 60.4], [21.4, 50.6]], disc(24.6, 57.6, 0.75, 12)], 0.18, 0.88, ST), stopLever);
  add(block(25.2, 26.1, -2.2, 0.18, 56.2, 56.8, ST), stopLever);
  add(block(25.3, 26.3, -4.75, -1.1, 47.7, 48.3, ST), stopLever);
  add(block(25.3, 28.8, -5.4, -4.75, 47.7, 48.3, ST), stopLever);
  add(pan([24.6, 0.18, 57.6], [0, 1, 0], { d: 1.4, length: 1.7, headR: 1.2, headH: 0.55 }), stopLever);
  const w = 1.0;
  add(plateX([rounded(B.y0, B.z0, B.y1, B.z1, 0.6), rounded(B.y0 + w, B.z0 + w, B.y1 - w, B.z1 - w, 0.2)], B.x0, B.x1 - 1.4, PL), stopBar);
  add(plateX(rounded(B.y0, B.z0, B.y1, B.z1, 0.6), B.x1 - 1.4, B.x1 - 0.35, PL), stopBar);
  for (let i = 0; i < 6; i++) add(block(B.x1 - 0.35, B.x1, B.y0 + 0.55 + i * 0.72, B.y0 + 0.85 + i * 0.72, B.z0 + 0.6, B.z1 - 0.6, PL), stopBar);
  add(block(B.x1 - 0.35, B.x1 + 0.1, -6.2, -4.6, 37.6, 39.4, PL), stopBar);
  add(block(B.x0 + 3.2, B.x1 - 1.4, -4.72, -3.95, 28.2, 49.4, PL), stopBar);
  add(plateY([rect(5.2, 34.3, 25.8, 42.5), rounded(7.1, 39.2, 15.2, 41.9, 0.3), rounded(20.3, 38.9, 24.9, 41.9, 0.3), ...[[13.5, 36.8], [7.2, 36.9]].map(([x, z]) => disc(x, z, 1.2, 16)), disc(23.4, 36.7, 1.3, 18)], ...Y, ST), ejectLever);
  add(plateY([rect(5.6, 35.7, 16.6, 38.2), disc(13.5, 36.8, 0.72, 12), disc(7.2, 36.9, 0.72, 12)], -2.8, -2.1, ST), ejectLever);
  for (const x of [9.0, 15.4]) add(block(x, x + 1.2, -2.1, HIGH[0], 35.7, 38.2, ST), ejectLever);
  for (const [x, z] of [[13.5, 36.8], [7.2, 36.9]]) add(pan([x, Y[0] + 0.05, z], [0, 1, 0], { d: 1.4, length: 1.9, headR: 1.15, headH: 0.55, flat: true }), ejectLever);
  add(plateZ([[6.8, -3.45], [6.8, -5.6], [11.6, -6.4], [15.8, -9.8], [18.2, -11.9], [21.6, -12.1], [23.2, -10.8], [22.6, -7.4], [20.4, -5.8], [19.4, -3.45]], 42.02, 42.5, ST), ejectLever);
  add(plateX([[-12.0, 42.02], [-12.0, 40.4], [-9.6, 38.6], [-7.6, 38.6], [-7.6, 42.02]], 22.2, 22.7, ST), ejectLever);
  add(block(7.8, 13.9, -3.42, -2.82, 40.2, 42.02, ST), ejectLever);
  add(block(15.4, 20.0, -1.75, 0.88, 52.4, 58.4, PL), power);
  for (const [y, bow] of [[-1.45, 0.15], [-0.7, -0.05], [0.1, 0.15]]) add(p.strip([[15.4, y, 55.4], [12.2, y + bow, 55.4], [8.8, y + bow * 1.6, 55.4]], "z", 2.2, 0.16, "copper", { smooth: true }), power);
  for (const y of [-1.45, -0.7, 0.1]) add(block(20.0, 21.2, y - 0.1, y + 0.1, 54.6, 56.2, "copper"), power);
  add(p.sphere([9.2, -0.95, 55.4], 0.26, "copper"), power);
  add(pan([17.8, -1.75, 53.6], [0, 1, 0], { d: 1.4, length: 3.4, headR: 1.2, headH: 0.55 }), power);
}

function lock(add, { lock }) {
  const x = 14.5, y = 5.3;
  add(plateY([[[9.4, 46.0], [15.4, 46.0], [15.4, 60.8], [8.2, 60.8], [8.2, 52.0], [9.4, 51.0]], disc(12.4, 49.0, 0.75, 12), rounded(9.8, 54.2, 13.4, 58.4, 0.6)], HIGH[1], HIGH[1] + 0.65, ST), lock);
  for (const z of [46.0, 60.2]) add(plateZ([[[9.6, 2.55], [15.4, 2.55], [15.7, 5.2], [15.1, 6.2], [13.9, 6.2], [13.2, 5.4], [12.6, 3.4], [9.6, 3.2]], disc(x, y, 0.76, 14)], z, z + 0.6, ST), lock);
  add(block(10.0, 11.0, 2.55, 4.4, 52.6, 53.1, ST), lock);
  add(rodZ(x, y, 0.75, 45.5, 61.5, ST), lock);
  add(rodZ(x, y, 1.2, 61.3, 61.7, ST), lock);
  add(p.tube([x, y, 53.4], "z", 1.2, 0.77, 13.2, ST), lock);
  add(plateY([[[15.6, 47.0], [18.5, 47.0], [18.5, 50.4], [17.4, 51.0], [18.5, 51.6], [18.5, 56.6], [17.4, 57.2], [18.5, 57.8], [18.5, 59.6], [15.6, 59.6]]], y - 0.35, y + 0.35, ST), lock);
  add(pan([12.4, HIGH[1] + 0.65, 49.0], [0, -1, 0], { d: 1.4, length: 1.6, headR: 1.2, headH: 0.55 }), lock);
}

function edges(add, { knobs, mic }) {
  for (const [y0, y1] of [[1.75, 5.85], [6.65, 10.7]]) {
    const ym = (y0 + y1) / 2;
    add(block(40.6, 42.1, y0, y1, -8.2, 10.4, PL), knobs);
    add(p.lineup(17, [0, 0, 1.05], [p.box([42.3, ym, -7.3], [0.44, y1 - y0 - 0.5, 0.45], PL, { snug: true })], PL), knobs);
    add(block(37.35, 40.6, ym - 1.2, ym + 1.2, -4.2, 6.2, PL), knobs);
  }
  add(plateX([rect(1.0, -26.2, 11.4, 17.6), rect(2.0, -24.6, 5.6, 16.4), rect(6.9, -24.6, 10.4, 16.4)], 39.95, 40.35, "aluminium"), knobs);
  const { y, z } = MIC;
  add(p.tube([36.85, y, z], "x", 3.95, 3.3, 5.0, "rubber"), mic);
  add(p.tube([34.1, y, z], "x", 3.95, 1.2, 0.5, "rubber"), mic);
  add(p.tube([36.95, y, z], "x", 3.28, 3.0, 4.0, "aluminium"), mic);
  add(p.tube([38.85, y, z], "x", 3.0, 0.9, 0.25, "aluminium"), mic);
  add(rodX(y, z, 2.95, 38.15, 38.27, "nickel"), mic);
  add(p.tube([37.65, y, z], "x", 2.95, 1.6, 0.9, PL), mic);
  add(rodX(y, z, 2.95, 35.15, 35.95, "fr1"), mic);
  add(block(35.95, 36.95, y - 0.8, y + 0.8, z - 1.2, z + 1.2, "silicon", { density: 0.8 }), mic);
  for (const s of [-1, 1]) add(p.sphere([35.0, y + s * 1.4, z], 0.55, "solder"), mic);
}

function top(add, { base, hotline }) {
  add(plateY([[[-42.6, 43.2], [22.3, 43.2], [22.3, 47.7], [-42.6, 47.7]], disc(14.4, 45.6, 1.38, 18)], -13.25, -12.2, PL), base);
  add(ringY(14.4, 45.6, 2.0, 0.75, -12.2, -11.4, PL), base);
  add(plateZ([[-42.6, -12.2], [22.3, -12.2], [22.3, -4.6], [-42.6, -4.6]], 46.7, 47.7, PL), base);
  { const dy = 7.6, dz = -1.5, l = Math.hypot(dy, dz); add(p.box([-18.2, -12.0 + dy / 2, 43.95 + dz / 2], [48.8, l, 0.95], PL, { u: [1, 0, 0], v: [0, dy / l, dz / l], snug: true }), base); }
  add(plateY([rect(11.6, 47.7, 22.3, 51.6), disc(14.4, 49.6, 0.1, 6)].slice(0, 1), -11.2, -10.2, PL), base);
  add(plateX([[-11.2, 47.7], [-0.4, 47.7], [-0.4, 52.4], [-4.4, 52.4], [-4.4, 58.8], [-0.4, 58.8], [-0.4, 60.6], [-11.2, 60.6]], 21.3, 22.4, PL), base);
  add(plateX(rect(-11.2, 47.7, -2.0, 51.4), 11.6, 12.6, PL), base);
  add(plateY([[[-42.6, 47.7], [-36.4, 47.7], [-36.4, 60.4], [-42.6, 60.4]], disc(-40.1, 55.8, 0.72, 12)], -6.4, -5.2, PL), base);
  add(plateX(rect(-11.2, 47.7, -5.2, 60.0), -42.6, -41.5, PL), base);
  add(plateX(rect(-11.2, 47.7, -5.2, 51.4), -36.4, -35.3, PL), base);
  add(ringY(-29.6, 62.9, 1.95, 1.0, -11.2, LOW[0], PL), base);
  add(plateZ([[[-10.0, -7.4], [-3.2, -7.4], [-3.2, -1.2], [10.8, -1.2], [10.8, 8.9], [-7.4, 8.9], [-7.4, 0.6], [-10.0, 0.6]], disc(3.3, 0.6, 0.75, 12)], 61.95, 62.95, PL), base);
  add(block(-10.0, -9.0, -7.4, -3.0, 53.0, 61.95, PL), base);
  const B = HOTLINE;
  add(block(B.x - 7.2, B.x + 7.2, B.y - 5.4, -2.95, 63.5, 64.8, PL), hotline);
  add(plateZ([rounded(B.x - 5.75, B.y - 3.95, B.x + 5.75, B.y + 3.95, 0.9), rounded(B.x - 4.75, B.y - 2.95, B.x + 4.75, B.y + 2.95, 0.4)], 64.8, 66.7, PL), hotline);
  add(plateZ(rounded(B.x - 5.75, B.y - 3.95, B.x + 5.75, B.y + 3.95, 0.9), 66.7, 67.6, PL), hotline);
  for (let i = 0; i < 9; i++) add(p.lineup(17, [0.62, 0, 0], [p.box([B.x - 4.96, B.y - 3.0 + i * 0.75, 67.68], [0.34, 0.42, 0.2], PL)], PL), hotline);
  add(rodZ(B.x, B.y, 2.1, 57.0, 63.5, PL), hotline);
  add(p.coil([B.x, B.y, 61.2], "z", 2.55, 4.2, 4, 0.2, ST), hotline);
  add(p.box([B.x, B.y - 0.4, 53.9], [5.0, 8.2, 7.8], PL, { hollow: 0.7, snug: true }), hotline);
  add(rodZ(B.x, B.y, 1.0, 51.4, 57.0, PL), hotline);
  for (const s of [-1, 1]) { add(p.strip([[B.x + s * 1.65, B.y - 3.0, 51.2], [B.x + s * 1.25, B.y, 53.6], [B.x + s * 1.65, B.y + 2.6, 56.0]], "x", 1.4, 0.2, "copper", { smooth: true }), hotline); for (const z of [51.3, 53.8, 56.0]) add(block(B.x + s * 1.65 - 0.3, B.x + s * 1.65 + 0.3, -12.9, -9.9, z - 0.15, z + 0.15, "copper"), hotline); }
}
