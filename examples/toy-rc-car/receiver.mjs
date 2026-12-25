import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { C, disc, rounded } from "./shapes.mjs";
import { letters } from "./letters.mjs";

const D = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "board.json"), "utf8"));
export const BOARD = { x0: 25.6, x1: 57.2, y0: -23.45, y1: 16.35, z0: 24.9, z1: 26.2, screw: [40.6, -11.65] };
export const PADS = { R: [28.95, 12.9], L: [32.27, 12.89], GND: [35.66, 12.85], VCC: [43.52, 12.88], B: [47.89, 12.85], F: [50.9, 12.97] };
export const ANT = [31.72, -19.6, 34.6];
const LEADS = [[38.35, 12.82], [40.7, 12.83], [53.1, 12.9], [55.4, 12.9], [52.85, -20.85], [55.15, -20.75]], T1 = [[42.31, -21.84], [42.28, -17.58], [38.14, -21.91], [38.09, -17.56]], L1 = [[31.72, -17.32], [31.73, -21.36]];
const EMPTY = [[29.01, -20.69, 0.55, 1.25], [52.05, -15.86, 0.5, 0.9], [48.59, -15.92, 0.5, 0.9]];

export function receiver(add, many, part) {
  const { x0, x1, y0, y1, z0, z1 } = BOARD, bottom = z0, F = part.board, S = part.solder, cu = (loops) => add(C.plateZ(loops, bottom - 0.045, bottom - 0.01, "copper"), part.copper);
  const drill = [...Object.values(PADS), ...LEADS, ...T1, ...L1].map(([x, y]) => disc(x, y, 0.52, 14)), open = EMPTY.map(([x, y, r]) => disc(x, y, r, 14)), holes = D.holes.map(([x, y, r]) => disc(x, y, r, 24));
  add(C.plateZ([rounded(x0, y0, x1, y1, 0.5), ...holes, ...open, ...drill], z0, z1, "fr1"), F);
  D.copper.forEach(cu);
  for (const [x, y] of [...Object.values(PADS), ...LEADS, ...T1, ...L1]) joint(add, S, x, y, bottom);

  const chip = (cx, cy, along, wide, tall) => { add(C.block(cx - wide / 2, cx + wide / 2, cy - along / 2, cy + along / 2, bottom - 0.2 - tall, bottom - 0.2, "plastic", { density: 1.6, r: 0.12 }), part.chips); add(C.block(cx - wide * 0.27, cx + wide * 0.27, cy - along * 0.17, cy + along * 0.17, bottom - 1.02, bottom - 0.72, "silicon"), part.chips); add(C.block(cx - wide * 0.33, cx + wide * 0.33, cy - along * 0.24, cy + along * 0.24, bottom - 0.72, bottom - 0.57, "copper"), part.chips); };
  const pin = (x, y, dx, dy, from) => { const at = (d, z) => [x - dx * d, y - dy * d, z], w = 0.42, ax = dx ? "y" : "x"; add(C.strip([at(from, bottom - 0.95), at(from - 0.55, bottom - 0.95), at(from - 0.95, bottom - 0.16), at(-0.35, bottom - 0.16)], ax, w, 0.2, "copper", { smooth: false }), part.chips); add(C.block(x - (dx ? 0.75 : 0.28), x + (dx ? 0.75 : 0.28), y - (dy ? 0.75 : 0.28), y + (dy ? 0.75 : 0.28), bottom - 0.085, bottom - 0.047, "solder"), S); };
  const [[xa, ya], [xb, yb]] = D.u1.body, ux = (xa + xb) / 2, uy = (ya + yb) / 2;
  chip(ux, uy, 9.95, 3.9, 1.5);
  D.u1.top.forEach(([, ], i) => pin(ux + 2.9, uy + (i - 3.5) * 1.27, 1, 0, 1.6));
  D.u1.bottom.forEach(([, ], i) => pin(ux - 2.9, uy + (i - 3.5) * 1.27, -1, 0, 1.6));
  for (const u of ["u2", "u3"]) { const [cx, cy] = D[u].body; chip(cx, cy, 3.9, 4.9, 1.5); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) pin(cx + (i - 1.5) * 1.27, cy + s * 2.9, 0, s, 1.6); }
  const [qx, qy] = D.q2.body; add(C.block(qx - 1.45, qx + 1.45, qy - 0.65, qy + 0.65, bottom - 1.15, bottom - 0.12, "plastic", { density: 1.6 }), part.chips); add(C.block(qx - 0.3, qx + 0.3, qy - 0.25, qy + 0.25, bottom - 0.75, bottom - 0.6, "silicon"), part.chips);
  for (const [px, py] of D.q2.pins) { const s = Math.sign(py - qy); add(C.strip([[px, qy + s * 0.6, bottom - 0.65], [px, qy + s * 0.95, bottom - 0.6], [px, py - s * 0.1, bottom - 0.12], [px, py + s * 0.35, bottom - 0.12]], "x", 0.42, 0.13, "copper", { smooth: false }), part.chips); add(C.block(px - 0.35, px + 0.35, py - 0.45, py + 0.45, bottom - 0.085, bottom - 0.047, "solder"), S); }

  for (const [name, x, y, way, size] of D.small) {
    const [L, W, H] = { 3: [1.6, 0.8, 0.5], 4: [1.75, 1.25, 0.9], 5: [2.0, 1.25, 0.85] }[size], cap = name[0] === "C", h = cap ? H + 0.25 : H, box = (a, b, m, extra = {}) => (way === "h" ? C.block(x - W / 2, x + W / 2, y + a, y + b, bottom - 0.08 - h, bottom - 0.08, m, extra) : C.block(x + a, x + b, y - W / 2, y + W / 2, bottom - 0.08 - h, bottom - 0.08, m, extra));
    if (name[0] === "D") { add(box(-L / 2, L / 2, "plastic", { density: 1.6 }), part.passives); add(way === "h" ? C.block(x - 0.3, x + 0.3, y - 1.25, y + 1.25, bottom - 0.6, bottom - 0.45, "copper") : C.block(x - 1.25, x + 1.25, y - 0.3, y + 0.3, bottom - 0.6, bottom - 0.45, "copper"), part.passives); }
    else { add(box(-L / 2 + 0.24, L / 2 - 0.24, cap ? "bariumtitanate" : "ceramic", { density: cap ? 0.55 : 1.4 }), part.passives); for (const s of [-1, 1]) add(box(Math.min(s * L / 2, s * (L / 2 - 0.26)), Math.max(s * L / 2, s * (L / 2 - 0.26)), "solder", { density: 0.45 }), part.passives); }
    for (const s of [-1, 1]) { const o = L / 2 + 0.2; add(way === "h" ? C.block(x - W * 0.55, x + W * 0.55, y + s * o - 0.5, y + s * o + 0.5, bottom - 0.2, bottom - 0.047, "solder") : C.block(x + s * o - 0.5, x + s * o + 0.5, y - W * 0.55, y + W * 0.55, bottom - 0.2, bottom - 0.047, "solder"), S); }
  }

  coil(add, many, part);
  const wire = (points, r = 0.25) => add(C.wire(points, r, "copper", { smooth: false }), part.electrolytics);
  electrolytic(add, part, [37.55, 2.7, z1 + 2.68], [38.65, 11.0, z1 + 2.68], 2.65);
  wire([[38.35, 12.82, bottom - 0.5], [38.35, 12.82, z1 + 2.2], [38.3, 11.0, z1 + 2.5]]); wire([[40.7, 12.83, bottom - 0.5], [40.7, 12.83, z1 + 2.3], [39.35, 10.9, z1 + 2.8]]);
  electrolytic(add, part, [51.95, 4.0, z1 + 2.53], [53.35, 11.3, z1 + 2.53], 2.5);
  wire([[53.1, 12.9, bottom - 0.5], [53.1, 12.9, z1 + 2.1], [52.7, 11.4, z1 + 2.4]]); wire([[55.4, 12.9, bottom - 0.5], [55.4, 12.9, z1 + 2.1], [54.0, 11.1, z1 + 2.6]]);
  electrolytic(add, part, [53.85, -11.4, z1 + 2.03], [53.5, -19.3, z1 + 2.03], 2.0);
  wire([[52.85, -20.85, bottom - 0.5], [52.85, -20.85, z1 + 1.7], [52.95, -19.3, z1 + 1.9]]); wire([[55.15, -20.75, bottom - 0.5], [55.15, -20.75, z1 + 1.6], [54.05, -19.3, z1 + 2.0]]);
  many(C.screw([...BOARD.screw, z1 + 0.02], [0, 0, -1], { headR: 2.05, headH: 1.35, r: 0.95, length: 7.2, pitch: 0.7 }), part.boardScrew);
  many(letters("WD", { at: [32.6, -2.6], size: 1.9, up: "+y", z: z1, relief: 0.03, C }), F);
}

function joint(add, to, x, y, z) {
  add(C.rodZ(x, y, 1.15, z - 0.35, z - 0.047, "solder"), to);
  add(C.rodZ(x, y, 0.72, z - 0.85, z - 0.35, "solder"), to);
  add(C.rodZ(x, y, 0.5, z - 0.35, z + 0.9, "solder", { density: 0.45 }), to);
}

function electrolytic(add, part, a, b, r) {
  const E = part.electrolytics, d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), u = d.map((v) => v / L), loop = (points, m, extra = {}) => { for (const q of C.turned(u, points, m, { at: a, ...extra })) add(q, E); };
  loop([[0, 0], [0, r - 0.2], [0.35, r], [L - 1.9, r], [L - 1.6, r - 0.3], [L - 1.3, r], [L - 0.35, r], [L, r - 0.35], [L, r - 0.6], [L - 0.35, r - 0.55], [L - 0.35, r - 0.26], [L - 1.3, r - 0.26], [L - 1.6, r - 0.56], [L - 1.9, r - 0.26], [0.35, r - 0.26], [0.26, 0]], "aluminium");
  loop([[L - 1.85, 0], [L - 1.85, r - 0.3], [L - 1.6, r - 0.6], [L - 1.3, r - 0.3], [L - 0.36, r - 0.3], [L - 0.36, 0]], "rubber", { density: 1.3 });
  const turns = Math.round((r - 0.9) / 0.32);
  for (let i = 0; i < turns; i++) loop([[0.5, 0.45 + i * 0.32], [0.5, 0.63 + i * 0.32], [L - 2.2, 0.63 + i * 0.32], [L - 2.2, 0.45 + i * 0.32]], "aluminium", { density: 0.9 });
}

function coil(add, many, part) {
  const K = part.coil, z = BOARD.z1, [cx, cy] = [40.2, -19.7], P = "nylon";
  add(C.plateZ([rounded(cx - 3.55, cy - 3.55, cx + 3.55, cy + 3.55, 0.6), disc(cx, cy, 1.9)], z, z + 2.3, P), K);
  many(C.turned("z", [[2.3, 1.9], [2.3, 2.85], [6.6, 2.85], [7.1, 3.1], [9.0, 3.1], [9.7, 2.5], [9.7, 1.9]], P, { at: [cx, cy, z] }), K);
  add(C.rodZ(cx, cy, 1.62, z + 4.1, z + 9.3, "ferrite"), K);
  add(C.block(cx - 1.2, cx + 1.2, cy - 0.22, cy + 0.22, z + 8.4, z + 9.35, "ferrite", { density: -1 }), K);
  add(C.coil([cx, cy, z + 3.0], [cx, cy, z + 5.6], 3.02, 4.5, 0.17, "copper", { per: 20 }), K);
  for (const [x, y] of T1) add(C.wire([[x, y, BOARD.z0 - 0.55], [x, y, z + 0.8], [cx + Math.sign(x - cx) * 2.1, cy + Math.sign(y - cy) * 2.1, z + 2.4], [cx + Math.sign(x - cx) * 2.12, cy + Math.sign(y - cy) * 2.12, z + 3.0]], 0.2, "copper", { smooth: false }), K);
  const [lx, ly] = L1[0], [ax, ay] = L1[1], top = z + 8.0, U = part.choke;
  many(C.turned("z", [[0.7, 0], [0.7, 0.8], [1.3, 1.3], [2.4, 1.32], [3.0, 1.1], [5.2, 1.1], [5.8, 1.32], [6.8, 1.3], [7.4, 0.8], [7.4, 0]], "plastic", { at: [lx, ly, z], density: 1.3 }), U);
  add(C.rodZ(lx, ly, 0.62, z + 1.5, z + 6.6, "ferrite"), U);
  add(C.coil([lx, ly, z + 1.7], [lx, ly, z + 6.4], 0.78, 24, 0.055, "copper"), U);
  add(C.wire([[lx, ly, BOARD.z0 - 0.55], [lx, ly, z + 1.5]], 0.27, "copper"), U);
  add(C.wire([[lx, ly, z + 6.5], [lx, ly, top + 0.1], [lx, ly - 0.6, top + 0.4], [ax, ay + 0.9, top + 0.3], [ax, ay, top - 0.6], [ax, ay, BOARD.z0 - 0.55]], 0.27, "copper", { smooth: true, tension: 0.3 }), U);
  add(C.ball(ANT, 0.72, "solder"), U);
}
