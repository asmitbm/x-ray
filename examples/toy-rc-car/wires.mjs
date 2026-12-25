import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";
import { C, DX, DZ, G, disc, mirrored } from "./shapes.mjs";
import { ANT, BOARD, PADS } from "./receiver.mjs";
import { TAGS, tabHole } from "./power.mjs";
import { STEER } from "./steer.mjs";
import { DRIVE } from "./pod.mjs";
import { EARS, LUGS } from "./tub.mjs";
import { WALL, lid, under } from "./body.mjs";

const R = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "wires.json"), "utf8"));
const duck = ([x, y, z]) => { const X = x + DX, lid = X > -28 && X < 82 && Math.abs(y) < 29 ? under(X, y, WALL + 1.36) : under(X, y); return [x, y, Math.min(z, lid - 0.75 - DZ)]; };
const pad = (key) => [[...PADS[key], BOARD.z0 - 0.4], [...PADS[key], BOARD.z1 + 0.3], [...PADS[key], BOARD.z1 + 1.6]];

export function wiring(add, many, part) {
  const W = part.wires, lead = (points, to = W) => many(C.lead(points.map(duck)), to), near = ([x, y, z], up = 1.4) => [[x, y, z + up], [x, y, z]];
  const tab = (key) => { const [x, y, z] = tabHole(key), s = Math.sign(y); return [[x, y - s * 2.6, z + 2.2], [x, y - s * 0.6, z + 1.1], [x, y, z + 0.35]]; };
  lead([...tab("TR2").reverse(), [56.4, -26.0, 22.75], [55.6, -18.0, 22.75], [56.0, -9.0, 22.75], [58.2, -3.2, 22.3], [62.6, -2.4, 22.2], [67.0, -3.2, 21.4], [69.6, -5.4, 17.6], [72.2, -8.4, 13.4], [TAGS[1][0], TAGS[1][1], 11.2]]);
  lead([...pad("VCC"), [45.8, 14.0, 29.0], ...R.red2.slice(0, 7), [76.9, -9.2, 16.5], [75.2, -12.6, 13.2], [TAGS[2][0], TAGS[2][1], 11.2]]);
  lead([...pad("GND"), [37.6, 14.2, 29.4], [42.5, 15.6, 29.3], [47.5, 16.8, 28.8], ...R.black.slice(2), ...tab("TL1")]);
  const [L, Q] = [STEER.terminals.L, STEER.terminals.R], up = STEER.top;
  lead([...pad("L"), [34.8, 14.6, 30.2], [38.4, 16.4, 30.4], ...R.white, [109.0, -3.4, up + 2.6], [L[0] - 0.2, L[1] + 0.5, up + 1.5]]);
  lead([...pad("R"), [31.0, 14.2, 31.6], [34.8, 13.4, 32.6], [40.2, 11.4, 32.8], [47.0, 9.6, 32.8], [54.0, 8.2, 32.6], [60.0, 7.4, 30.6], ...R.teal.slice(3), [109.2, 6.6, up + 2.5], [Q[0] - 0.2, Q[1] - 0.2, up + 1.5]]);
  chokes(add, many, part, lead);
  antenna(add, many, part);
  bumpers(add, many, part);
}

function chokes(add, many, part, lead) {
  const E = part.driveParts, back = ([x, y, z]) => [x - DX, y, z - DZ], s = "solder", at = (u, v, y) => back(DRIVE.spot(u, v, y));
  const T1 = at(-5.4, 8.6, 13.9), T2 = at(5.4, 8.6, 13.9), J1 = [3.3, 9.9, 32.9], J2 = [11.7, 11.7, 30.4];
  const choke = (a, b, from, to) => {
    const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), u = d.map((v) => v / l), on = (q) => a.map((v, i) => v + u[i] * q);
    many(C.turned(u, [[0, 0], [0, 0.6], [0.5, 1.4], [1.3, 1.7], [2.2, 1.65], [2.8, 1.35], [l - 2.8, 1.35], [l - 2.2, 1.65], [l - 1.3, 1.7], [l - 0.5, 1.4], [l, 0.6], [l, 0]], "plastic", { at: a, density: 1.3 }), E);
    add(p.cyl(C.at(on(l / 2)), u, 0.72, l - 1.9, "ferrite"), E);
    add(C.coil(on(1.5), on(l - 1.5), 0.92, 20, 0.07, "copper"), E);
    add(C.wire([...from, on(-0.35), on(0.9)], 0.27, "copper", { smooth: true, tension: 0.4 }), E);
    add(C.wire([on(l - 0.9), on(l + 0.4), ...to], 0.27, "copper", { smooth: true, tension: 0.4 }), E);
  };
  for (const q of [T1, T2]) { add(C.ball(q, 1.15, s), E); add(C.ball([q[0] + 0.5, q[1] - 0.6, q[2] - 0.35], 0.85, s), E); }
  choke([-8.1, 15.3, 33.6], [-1.9, 13.1, 33.9], [T1, [-9.6, 15.2, 33.9]], [[1.0, 11.0, 33.6], J1]);
  choke([3.0, 15.6, 32.4], [8.6, 13.3, 31.3], [T2, [1.2, 15.4, 32.6]], [[10.6, 12.2, 30.6], J2]);
  add(C.ball(J1, 1.0, s), E); add(C.ball([J1[0] + 0.7, J1[1] - 0.35, J1[2] - 0.2], 0.85, s), E); add(C.ball(J2, 1.15, s), E); add(C.ball([J2[0] + 0.8, J2[1] - 0.6, J2[2] - 0.1], 0.9, s), E);
  const blob = at(3.2, 8.0, 7.0), cap = at(-3.6, 8.45, 7.9), n = DRIVE.spot(0, 1, 0).map((v, i) => v - DRIVE.spot(0, 0, 0)[i]);
  add(C.ball(blob, 1.0, s), E); add(C.ball([blob[0] - 0.9, blob[1], blob[2] + 0.12], 0.85, s), E);
  add(p.cyl(C.at(cap), n, 2.4, 1.7, "bariumtitanate", { density: 0.35 }), E); add(p.cyl(C.at(cap), n, 2.05, 0.6, "solder", { density: 0.3 }), E);
  add(C.wire([[cap[0], cap[1] + 2.1, cap[2]], [cap[0] - 0.6, cap[1] + 4.0, cap[2] + 0.2], T1], 0.25, "copper", { smooth: true }), E);
  add(C.wire([[cap[0] + 1.2, cap[1] + 1.4, cap[2]], [cap[0] + 3.0, cap[1] + 0.6, cap[2] + 0.2], blob], 0.25, "copper", { smooth: true }), E);
  add(C.wire([blob, [blob[0] + 1.4, 9.0, blob[2] + 0.5], [J1[0] - 1.4, J1[1] - 0.6, J1[2]], J1], 0.22, "copper", { smooth: true }), E);
  lead([[J1[0] + 0.5, J1[1] - 0.3, J1[2]], [J1[0] + 1.9, J1[1] - 0.9, J1[2]], ...R.blue.slice(1, 9).map(([x, y, z], i) => [x, y, z + (i < 2 ? 0 : 0.2)]), [47.0, 21.2, 28.6], [50.8, 19.4, 27.6], [52.4, 16.4, 27.3], ...pad("F").reverse().slice(1)], part.driveLeads);
  lead([[J2[0] + 0.7, J2[1] - 0.6, J2[2]], [J2[0] + 2.0, J2[1] - 1.8, J2[2] - 0.2], ...R.yellow.slice(1, 5).map(([x, y, z]) => [x, y, Math.max(z, 30.4)]), [49.4, 7.2, 32.2], [50.0, 10.2, 31.0], [48.6, 12.4, 29.2], ...pad("B").reverse().slice(1)], part.driveLeads);
}

export const AERIAL = [];
function antenna(add, many, part) {
  const K = part.antenna, [x0, y0, z0] = C.at(ANT), hung = (x, y) => lid(x, y) - 0.62 - (x > 84 && Math.abs(y) < 13 ? 0.45 : 0.1);
  const start = [[x0 + 0.5, y0, z0 + 0.2], [x0 + 2.6, y0 - 1.4, z0 + 0.6], [49.0, -25.0, 37.0], [53.6, -29.4, 34.0], [55.9, -32.4, 31.2], [55.4, -34.6, 29.2], [52.6, -35.8, 27.9], [46.6, -36.2, 27.4], [40.0, -36.4, 28.0], [34.8, -35.6, 29.2]].map(([x, y, z], i) => [x, y, i < 2 ? z : Math.min(z, hung(x, y))]);
  const run = [start.at(-1), [27.0, -30.4], [19.8, -24.0], [16.6, -20.4], [14.0, -16.4], [11.8, -10.8], [10.5, -5.6], [10.8, -2.1], [12.0, -0.9], [16.4, 0.2], [20.8, 1.3], [29.2, 4.3], [35.7, 7.0], [39.4, 9.4], [43.4, 10.4], [47.4, 10.9], [52.2, 11.2], [56.4, 11.6], [60.2, 13.2], [64.2, 13.7], [71.2, 12.0], [76.5, 9.8], [81.5, 7.8], [86.3, 7.2], [92.7, 4.8], [97.1, 1.8], [98.9, -2.4], [98.9, -8.6], [96.9, -14.0], [90.9, -21.6], [86.0, -26.2]];
  const path = [...start];
  for (let i = 1; i < run.length; i++) { const [a, b] = [run[i - 1], run[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.4)); for (let k = 1; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, y = a[1] + ((b[1] - a[1]) * k) / n; path.push([x, y, hung(x, y)]); } }
  for (let pass = 0; pass < 60; pass++) for (let i = start.length; i < path.length - 1; i++) path[i][2] = Math.min(path[i][2], (path[i - 1][2] + path[i + 1][2]) / 2 + 0.1);
  AERIAL.push(...path);
  many(p.hookup(path, { r: 0.22, sheath: 0.5, insulation: "pvc", tension: 0.4 }), K);
  add(G.ball([27.0, -30.4, under(27.0, -30.4) - 0.85], 1.38, "polyester"), K);
  for (const [x, y, r] of [[29.2, 4.3, 1.9], [64.2, 13.7, 1.7], [98.9, -2.4, 1.0], [98.9, -8.6, 1.0], [86.0, -26.2, 1.0]]) add(G.ball([x, y, lid(x, y) - r + 0.25], r, "polyester"), K);
  add(G.strip([[46.6, -35.9, start[7][2] + 0.1], [46.6, -37.6, start[7][2] + 0.1]], "x", 2.6, 1.5, "polyester"), K);
  add(G.ball([12.0, -0.9, lid(12.0, -0.9) - 1.5], 1.75, "polyester"), K);
  const [ex, ey, ez] = path.at(-1), tip = [84.0, -28.4]; add(G.wire([[ex, ey, ez], [85.0, -27.3, ez - 0.1], [...tip, under(...tip) - 0.12]], 0.2, "copper", { limp: true }), K);
}

function bumpers(add, many, part) {
  const K = part.bumpers, P = "plastic", D = { smooth: false };
  const back = mirrored([[-25.0, 0], [-25.0, 21.6], [-20.4, 21.8], [-20.4, 34.8], [-24.2, 34.4], [-27.6, 31.4], [-31.6, 27.4], [-34.4, 21.6], [-36.0, 12.0], [-36.5, 0]]).filter((q, i, l) => i === 0 || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 0.05);
  const holes = [18.6, -18.6].map((y) => disc(-39.6 + DX, y, 1.15));
  add(G.plateZ([back.slice(0, -1), ...holes], 8.3, 9.7, P), K);
  const rim = [[-24.0, 33.2], [-27.4, 31.3], [-31.4, 27.3], [-33.7, 21.6], [-34.8, 12.0], [-35.2, 0]], ring = [...rim, ...rim.slice(0, -1).reverse().map(([x, y]) => [x, -y])];
  add(G.strip(ring.map(([x, y]) => [x, y, 10.6]), "z", 2.0, 1.1, P, D), K);
  for (const s of [-1, 1]) { add(G.ringZ(-39.6 + DX, s * 18.6, 3.4, 2.3, 7.2, 8.3, P), K); add(G.ringZ(-39.6 + DX, s * 18.6, 2.2, 1.15, 9.7, 10.58, P), K); many(G.screw([-39.6 + DX, s * 18.6, 8.28], "z", { headR: 2.0, headH: 1.0, r: 0.85, length: 5.0, pitch: 0.7 }), part.plateScrews); }
  for (const s of [-1, 1]) { const claw = [-35.0, s * 16.9]; add(G.plateX([[[claw[1] - 1.75, 9.6], [claw[1] + 1.75, 9.6], [claw[1] + 1.75, 17.4], [claw[1] - 1.75, 17.4]], disc(claw[1], 14.6, 0.9)], claw[0] - 0.6, claw[0] + 0.6, P), K); add(G.block(claw[0] - 1.9, claw[0] - 0.5, claw[1] - 1.7, claw[1] + 1.7, 16.4, 17.4, P), K); }
  const front = mirrored([[128.4, 0], [128.4, 21.6], [130.6, 23.6], [134.2, 22.6], [138.6, 17.8], [141.8, 12.0], [144.2, 5.4], [145.6, 0]]).slice(0, -1);
  add(G.plateZ([front, ...[6.9, -6.9].map((y) => disc(123.2 + DX, y, 1.15))], 3.75, 5.2, P), K);
  const nose = [[130.4, 21.9], [133.6, 21.0], [138.0, 16.9], [140.4, 11.2], [142.1, 5.0], [142.9, 0]], lip = [...nose, ...nose.slice(0, -1).reverse().map(([x, y]) => [x, -y])];
  add(G.strip(lip.map(([x, y]) => [x, y, 6.6]), "z", 2.8, 1.1, P, D), K);
  for (const s of [-1, 1]) many(G.screw([123.2 + DX, s * 6.9, 3.72], "z", { headR: 2.0, headH: 1.0, r: 0.9, length: 7.2, pitch: 0.7 }), part.plateScrews);

  const U = part.bodyScrews;
  for (const [x, y] of EARS) many(C.screw([x, y, 6.98], "z", { headR: 2.0, headH: 1.3, r: 0.95, length: 8.4, pitch: 0.8 }), U);
  for (const [x, y] of LUGS) many(C.screw([x, y, 9.35], "z", { headR: 2.0, headH: 1.3, r: 0.95, length: 6.4, pitch: 0.8 }), U);
  many(C.screw([-26.7, 5.1, 8.55], "z", { headR: 2.0, headH: 1.2, r: 0.95, length: 4.2, pitch: 0.75 }), part.clampScrew);
}
