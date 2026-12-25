import * as p from "../../kit/parts.mjs";
import { polar, rect, circle, ribbon, frame, r2 } from "./tools.mjs";
import { PORTS, USB_PEGS } from "./housing.mjs";
import { tantalum, SSD_POST } from "./board.mjs";

const ST = "steel", PL = "plastic", NI = "nickel", D = 1.8;
export const CARD = { x0: -7.3, x1: 29.3, y0: -55.25, y1: -30.9, z0: 25.3, z1: 26.1 };
export const USB_SCREWS = [-41.83, -31.07, -27.23, -16.27];

export function ssd(k, L, SMALL, part, board, fingers) {
  const { add, plate, box, ring, screw, wire } = k, C = CARD, arc = (c, r, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => polar(r, a + ((b - a) * i) / n, c));
  const edge = [[C.x0, -54.2], [-2.4, -54.2], [-1.9, -54.6], [-1.9, C.y0], [27.4, C.y0], ...arc([28.5, -54.2], 1.17, 226, 47), [C.x1, -45.05], ...arc([26.84, -43.05], 2.0, 270, 90), [C.x1, -41.05], ...arc([28.5, -31.75], 1.17, -47, -226), [27.4, C.y1], [-1.9, C.y1], [-1.9, -31.7], [-2.4, -32.0], [C.x0, -32.0], [C.x0, -37.6], ...arc([-6.0, -38.4], 0.8, 90, -90), [C.x0, -39.2]];
  const X = -3.9; plate([[X, -54.2], [-2.4, -54.2], ...edge.slice(2, edge.findIndex((q) => q[0] === -2.4 && q[1] === -32.0)), [-2.4, -32.0], [X, -32.0]], C.z0, C.z1, "pcb", part, { density: 1.6 });
  plate([[C.x0, -54.2], [X, -54.2], [X, -32.0], [C.x0, -32.0], ...edge.slice(edge.findIndex((q) => q[0] === C.x0 && q[1] === -37.6))], C.z0, C.z1, "pcb", fingers, { density: 1.6 });
  for (const [y0, n] of [[-53.75, 29], [-37.25, 11]]) for (const [z, u] of [[C.z0 - 0.03, 1], [C.z1 + 0.03, 1]]) add(p.lineup(n, [0, 0.5, 0], [p.box([-5.9, y0, z], [2.2, 0.32, 0.06], "copper")], "copper"), fingers);
  for (const [a, b] of [[24.4, 25.22], [26.18, 27.05]]) {
    box(1.33, -45.95, a, 14.8, -36.85, b, PL, part, { density: 1.8 }); box(2.5, -45.2, (a + b) / 2 - 0.2, 13.7, -37.6, (a + b) / 2 + 0.2, "silicon", part);
    const face = a < 25 ? C.z0 : C.z1, up = a < 25 ? -1 : 1; add(p.lineup(22, [0.5, 0, 0], [p.lineup(15, [0, 0.535, 0], [p.sphere([2.85, -45.15, face + up * 0.1], 0.15, "solder")], "solder")], "solder"), part);
    box(6.0, -42.0, (a + b) / 2 - 0.05 + up * -0.1, 10.0, -40.6, (a + b) / 2 + 0.25 + up * -0.1, "silicon", part);
  }
  const coil = (x0, y0, x1, y1, face, up, h) => { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, zs = [face, face + up * h].sort((a, b) => a - b), w = x1 - x0, d = y1 - y0, long = w > d; box(x0, y0, zs[0], x1, y1, zs[1], "ferrite", part, { density: 0.8 }); add(p.tube([cx, cy, (zs[0] + zs[1]) / 2], "z", Math.min(w, d) * 0.4, Math.min(w, d) * 0.27, h - 0.45, "copper", { density: 0.55 }), part); for (const s of [-1, 1]) long ? box(cx + s * (w / 2 - 0.3) - 0.3, y0 + 0.1, zs[0], cx + s * (w / 2 - 0.3) + 0.3, y1 - 0.1, zs[1], "copper", part, { density: 0.2 }) : box(x0 + 0.1, cy + s * (d / 2 - 0.3) - 0.3, zs[0], x1 - 0.1, cy + s * (d / 2 - 0.3) + 0.3, zs[1], "copper", part, { density: 0.2 }); };
  const big = [[12.3, -34.6, 15.8, -32.0, C.z0, -1, 1.15], [18.1, -54.1, 21.5, -51.5, C.z0, -1, 1.15], [18.0, -51.2, 21.6, -48.6, C.z0, -1, 1.15], [16.7, -42.3, 19.4, -38.7, C.z0, -1, 1.15], [12.0, -34.6, 15.9, -32.0, C.z1, 1, 1.35]];
  for (const q of big) coil(...q);
  const tans = [[[3.6, -53.8, 6.0, -49.9, -1, 1.35], C.z0, -1, true], [[21.3, -36.4, 23.9, -33.3, -1, 1.35], C.z0, -1, true], [[13.3, -53.8, 17.1, -51.6, 1, 1.45], C.z1, 1, false], [[18.1, -54.0, 20.4, -50.2, 1, 1.45], C.z1, 1, true]];
  for (const [t, f, u, v] of tans) tantalum(k, part, t, f, u, v);
  const taken = (list, x, y) => list.some(([a, b, c, d]) => x > a - 0.35 && x < c + 0.35 && y > b - 0.35 && y < d + 0.35);
  for (const [list, face, up] of [[SMALL.ssdlow, C.z0, -1], [SMALL.ssdhigh, C.z1, 1]]) { const own = [...big.filter((q) => q[4] === face), ...tans.filter((t) => t[1] === face).map((t) => t[0])]; for (const [x, y, w, h, a, , top, near] of list) { if (taken(own, x, y)) continue; const turn = Math.abs(a - 90) < 45, [dx, dy] = turn ? [h, w] : [w, h], t = Math.min(1.3, Math.max(0.25, top)); box(x - dx / 2, y - dy / 2, up > 0 ? face : face - t, x + dx / 2, y + dy / 2, up > 0 ? face + t : face, "bariumtitanate", part, { density: r2(Math.min(0.55, near / 460), 100) }); } }
  screw(SSD_POST[0], SSD_POST[1], 25.25, part, { head: 2.75, headH: 0.85, shank: 1.35, length: 2.5, pitch: 0.5 });
  ring(...SSD_POST, 2.7, 1.42, 25.27, 25.3, ST, part);
  const Y0 = -54.6, Y1 = -30.2;
  box(-12.2, Y0, 24.2, -3.2, Y1, 24.42, ST, board, { density: 0.8 }); box(-12.3, Y0, 24.42, -12.1, Y1, 30.62, ST, board, { density: 0.8 }); box(-8.55, Y0, 27.3, -8.37, Y1, 30.62, ST, board, { density: 0.8 }); box(-8.55, Y0, 27.12, -3.3, Y1, 27.3, ST, board, { density: 0.8 });
  for (const [z0, z1] of [[24.42, 24.95], [26.65, 27.12]]) box(-3.4, Y0, z0, -3.2, Y1, z1, ST, board, { density: 0.8 }); box(-10.42, -54.1, 26.0, -10.3, -30.9, 30.62, ST, board, { density: 0.8 });
  for (const y of [Y0, Y1]) { box(-12.2, y - 0.1, 24.42, -8.4, y + 0.1, 30.62, ST, board, { density: 0.8 }); box(-8.4, y - 0.1, 24.42, -3.3, y + 0.1, 25.2, ST, board, { density: 0.8 }); }
  box(-12.0, Y0 + 0.2, 24.45, -7.6, Y1 - 0.2, 27.0, PL, board, { density: D }); box(-12.0, Y0 + 0.2, 27.0, -8.6, Y1 - 0.2, 30.4, PL, board, { density: D }); box(-7.6, Y0 + 0.2, 24.45, -3.5, Y1 - 0.2, 25.05, PL, board, { density: D }); box(-7.6, Y0 + 0.2, 26.4, -3.5, Y1 - 0.2, 27.1, PL, board, { density: D });
  for (const [y, n] of [[-53.3, 28], [-36.9, 10]]) { add(p.lineup(n, [0, 0.5, 0], [p.wire([[-10.95, y, 30.9], [-10.95, y, 25.15], [-6.4, y, 25.1], [-5.0, y, 25.24]], 0.1, "copper"), p.wire([[-9.65, y, 30.9], [-9.65, y, 26.25], [-6.4, y, 26.45], [-5.0, y, 26.2]], 0.1, "copper")], "copper"), board); }
  for (const [x, yy, w, h] of L.ssdpins) box(x - Math.max(0.2, w / 2), yy - Math.max(0.15, h / 2), 30.3, x + Math.max(0.2, w / 2), yy + Math.max(0.15, h / 2), 30.75, "solder", board, { density: 0.5 });
}

const faces = ({ add }) => ({ face: (loops, y, t, material, who, extra = {}) => add(p.outline(loops, t, material, { view: "side", z: y, smooth: false, ...extra }), who), leaf: (loops, x, t, material, who, extra = {}) => add(p.outline(loops, t, material, { view: "front", z: x, smooth: false, ...extra }), who) });
const capScrew = ({ add }, x, seat, z, tip, who) => {
  add(p.cone([x, seat + 0.62, z], "y", [1.42, 1.16], 1.24, ST), who); add(p.cyl([x, seat + 0.98, z], "y", 0.55, 0.56, ST, { density: -1 }), who); add(p.cyl([x, (seat + tip) / 2, z], "y", 0.48, seat - tip, ST), who);
  const n = Math.floor(((seat - tip) * 0.8) / 0.3); add(p.lineup(n, [0, 0.3, 0], [p.cyl([x, tip + 0.15, z], "y", 0.6, 0.14, ST)], ST), who);
};

export function frontUsb(k, L, part, board, front) {
  const { add, box, plate, ring, wire, screw } = k, { face, leaf } = faces(k), CU = "copper";
  for (const c of PORTS.usbFront) {
    box(c - 4.05, -55.25, 14.9, c + 4.05, -54.75, 28.3, "pcb", part, { density: 1.6 });
    for (const s of [-1, 1]) { const at = (y0, y1, a, b) => box(c + s * 3.0 - 0.1, y0, a, c + s * 3.0 + 0.1, y1, b, ST, part); at(-59.3, -58.6, 17.1, 27.3); at(-57.2, -55.5, 17.1, 27.3); for (const [a, b] of [[17.1, 20.0], [21.4, 22.7], [24.4, 27.3]]) at(-58.6, -57.2, a, b); }
    for (const [z, t] of [[27.95, 1], [16.45, -1]]) { box(c - 2.3, -59.3, z - 0.1, c + 2.3, -55.5, z + 0.1, ST, part); for (const s of [-1, 1]) add(p.box([c + s * 2.65, -57.4, z - t * 0.32], [0.95, 3.8, 0.2], ST, { u: [0.7071, 0, -s * t * 0.7071], v: [0, 1, 0] }), part); }
    frame(add, part, ST, { x: c, z: 22.2, y0: -59.68, y1: -59.32, w: 4.12, h: 6.9, r: 1.5, hole: [2.55, 5.33] });
    face([rect(c - 2.4, -27.0, c + 2.4, -17.4, 0.3), rect(c - 0.8, -25.6, c + 0.8, -18.8)], -56.4, 0.22, ST, part);
    box(c - 2.85, -56.9, 16.65, c + 2.85, -55.35, 27.75, PL, part, { density: D });
    leaf([[[-59.6, -19.0], [-57.0, -19.0], [-57.0, -17.0], [-55.5, -17.0], [-55.5, -27.4], [-57.0, -27.4], [-57.0, -25.4], [-59.6, -25.4]], rect(-59.3, -22.5, -56.7, -21.7)], c, 0.18, ST, part); box(c - 0.09, -61.25, 19.0, c + 0.09, -59.6, 25.4, ST, front);
    for (const s of [-1, 1]) { const zc = 22.15 + s * 4.55; wire([[c, -56.9, zc + s * 0.45], [c, -59.6, zc + s * 0.5]], 0.17, ST, part); wire([[c, -59.6, zc + s * 0.5], [c, -61.0, zc + s * 0.42], [c, -61.4, zc + s * 0.05], [c, -61.1, zc - s * 0.32], [c, -60.3, zc - s * 0.36]], 0.17, ST, front); }
    box(c - 0.34, -59.6, 18.7, c + 0.34, -56.9, 25.7, PL, part, { density: D }); box(c - 0.34, -61.35, 18.7, c + 0.34, -59.6, 25.7, PL, front, { density: D });
    for (const s of [-1, 1]) {
      box(c + s * 0.65 - 0.07, -58.7, 19.0, c + s * 0.65 + 0.07, -56.9, 25.3, ST, part);
      add(p.lineup(12, [0, 0, 0.5], [p.box([c + s * 0.42, -58.2, 19.4], [0.14, 2.8, 0.26], CU), p.box([c + s * 1.15, -56.0, 19.4], [1.5, 0.16, 0.26], CU)], CU), part); add(p.lineup(12, [0, 0, 0.5], [p.box([c + s * 0.42, -60.35, 19.4], [0.14, 1.5, 0.26], CU)], CU), front);
      for (const z of [18.2, 26.0]) box(c + s * 2.9 - 0.6, -55.55, z - 0.9, c + s * 2.9 + 0.6, -55.25, z + 0.9, "solder", part); for (const z of [20.4, 22.2, 23.9]) box(c + s * 2.8 - 0.5, -55.5, z - 0.65, c + s * 2.8 + 0.5, -55.25, z + 0.65, "solder", part, { density: 0.8 });
      box(c + s * 0.75 - 0.38, -55.5, 19.3, c + s * 0.75 + 0.38, -55.25, 24.9, "solder", part, { density: 0.8 }); for (const z of [15.4, 16.9, 27.4]) box(c + s * 1.45 - 0.55, -55.5, z - 0.35, c + s * 1.45 + 0.55, -55.25, z + 0.35, "solder", part, { density: 0.8 });
    }
    box(c - 6.6, c < -30 ? -59.5 : -60.1, 20.9, c - 4.15, -58.4, 23.6, PL, part, { density: D }); box(c + 4.15, -60.1, 20.9, c + 6.5, -58.4, 23.6, PL, part, { density: D });
  }
  for (const x of USB_SCREWS) { capScrew(k, x, -58.36, 22.15, -61.85, front); add(p.cyl([x, x < -40 ? -58.95 : -59.25, 22.15], "y", 0.66, x < -40 ? 1.1 : 1.7, PL, { density: -D }), part); }
  const fold = (x, ends) => [[x, -55.05, 27.3, 1, 0, 0], [x, -55.4, 28.35, 1, 0, 0], [x, -56.1, 28.88, 1, 0, 0], [x, -57.2, 29.03, 1, 0, 0], [x, -58.15, 29.2, 1, 0, 0], [x, -58.62, 29.65, 1, 0, 0], [x, -58.35, 30.1, 1, 0, 0], [x, -57.4, 30.3, 1, 0, 0], ...ends];
  ribbon(add, fold(-36.45, [[-36.7, -56.0, 30.2, 1, 0, 0], [-37.0, -54.2, 29.95, 1, 0, 0], [-37.2, -52.4, 29.65, 1, 0, 0], [-37.4, -50.2, 29.42, 1, 0, 0]]), part, { width: 7.6, traces: 14, thick: 0.18, trace: 0.24 });
  ribbon(add, fold(-21.8, [[-21.9, -56.2, 30.22, 1, 0, 0], [-22.3, -55.0, 30.05, 0.8, 0.6, 0], [-24.0, -54.1, 29.75, 0, 1, 0], [-28.6, -53.75, 29.3, 0, 1, 0], [-30.4, -53.0, 29.2, -0.7, 0.7, 0], [-31.0, -51.2, 29.2, -1, 0, 0], [-31.0, -50.0, 29.2, -1, 0, 0]]), part, { width: 2.4, traces: 5, thick: 0.18, trace: 0.2 });
  for (const [x, z] of USB_PEGS) add(p.cyl([x, -60.0, z], "y", 0.52, 2.6, PL, { density: D }), front);
  box(-44.4, -50.75, 29.12, -29.7, -47.05, 29.86, PL, part, { density: 1.6 }); for (const y of [-47.35, -50.45]) add(p.lineup(28, [0.5, 0, 0], [p.box([-43.75, y, 29.5], [0.24, 0.6, 0.5], "copper", { density: 0.8 })], "copper"), part);
  for (const [x0, x1, y0, y1, n] of [[-44.7, -29.4, -51.1, -46.75, 28], [-45.1, -33.25, -45.45, -41.4, 21]]) {
    box(x0, y0, 29.9, x1, y1, 30.62, PL, board, { density: D });
    for (const [a, b, c, d] of [[x0 - 0.1, y0 - 0.1, x1 + 0.1, y0 + 0.08], [x0 - 0.1, y1 - 0.08, x1 + 0.1, y1 + 0.1], [x0 - 0.1, y0, x0 + 0.08, y1], [x1 - 0.08, y0, x1 + 0.1, y1]]) box(a, b, 29.75, c, d, 30.5, NI, board, { density: 0.8 });
    for (const y of [y0 + 0.4, y1 - 0.4]) add(p.lineup(n, [0.5, 0, 0], [p.box([(x0 + x1) / 2 - ((n - 1) / 2) * 0.5, y, 30.25], [0.24, 0.85, 0.7], "copper", { density: 0.7 })], "copper"), board);
  }
  add(p.lineup(29, [0.5, 0, 0], [p.box([-44.4, -52.2, 30.35], [0.26, 0.9, 0.5], "solder", { density: 0.8 })], "solder"), board);
  const posts = [[-47.7, -42.2], [-29.95, -42.2], [-47.65, -53.1]];
  for (const [x, y] of posts) ring(x, y, 1.85, 0.85, 28.9, 30.62, ST, board);
  const cowl = [[-49.6, -41.0], [-46.4, -40.6], [-45.6, -41.3], [-33.0, -41.3], [-31.8, -40.7], [-28.4, -41.2], [-28.2, -46.2], [-29.0, -46.8], [-28.55, -47.0], [-28.55, -51.9], [-45.2, -51.8], [-46.2, -54.6], [-49.4, -54.8], [-49.7, -51.6], [-46.2, -50.4], [-46.2, -45.0], [-49.7, -44.0]];
  plate([cowl, ...posts.map((c) => circle(0.95, c, 14))], 28.63, 28.87, ST, part); box(-28.8, -51.9, 27.2, -28.55, -47.0, 28.63, ST, part);
  for (const [x, y] of posts) screw(x, y, 28.63, part, { head: 1.62, headH: 1.45, shank: 0.82, length: 2.0 });
}

export function audio(k, L, part, board, front) {
  const { add, box, plate, wall, ring, wire, screw } = k, { face } = faces(k), [lx, lz] = PORTS.led, jx = 35.5, jz = 22.35;
  box(38.15, -59.9, 16.6, 38.7, -47.9, 29.0, "pcb", part, { density: 1.6 });
  wall([[33.35, -60.2], [33.35, -50.4], [34.5, -49.25], [37.1, -49.25], [37.45, -49.8], [37.45, -60.2]], 0.24, 17.4, 27.55, ST, part);
  for (const z of [17.15, 27.55]) plate([[33.23, -60.2], [33.23, -50.4], [34.45, -49.13], [37.15, -49.13], [37.57, -49.8], [37.57, -60.2]], z, z + 0.25, ST, part);
  face([rect(33.2, -28.1, 38.5, -16.75, 0.5), circle(2.1, [jx, -jz], 28)], -60.72, 0.35, ST, front); box(33.25, -60.55, 27.55, 37.5, -60.2, 27.8, ST, front); box(33.25, -60.55, 17.15, 37.5, -60.2, 17.4, ST, front);
  face([rect(29.0, -23.9, 33.2, -19.3), circle(0.85, [31.15, -21.5], 18)], -59.45, 0.24, ST, part); box(29.0, -60.9, 19.3, 29.24, -59.57, 23.9, ST, front); for (const z of [19.3, 23.68]) box(29.24, -60.9, z, 33.2, -59.57, z + 0.22, ST, front);
  face([rect(37.6, -24.05, 43.65, -19.45), circle(0.85, [41.45, -21.5], 18)], -58.4, 0.24, ST, part); box(43.42, -59.6, 19.45, 43.65, -58.52, 24.05, ST, part); for (const z of [19.45, 23.83]) box(38.9, -59.6, z, 43.42, -58.52, z + 0.22, ST, part);
  capScrew(k, 31.15, -59.33, 21.5, -62.4, front); capScrew(k, 41.45, -58.28, 21.5, -61.4, front);
  add(p.tube([jx, -55.1, jz], "y", 2.4, 1.8, 10.0, PL, { density: D }), part); add(p.tube([jx, -61.5, jz], "y", 2.05, 1.8, 2.0, PL, { density: D }), front);
  for (const [a, b] of [[17.4, 19.95], [24.75, 27.55]]) box(33.5, -60.1, a, 37.3, -49.4, b, PL, part, { density: D * 0.8 }); for (const [a, b] of [[33.5, 33.8], [37.2, 37.3]]) box(a, -60.1, 19.95, b, -49.4, 24.75, PL, part, { density: D * 0.8 });
  const bend = (run, x0, x1, who = part) => run.slice(1).forEach((q, i) => { const o = run[i], l = Math.hypot(q[0] - o[0], q[1] - o[1]); add(p.box([(x0 + x1) / 2, r2((o[0] + q[0]) / 2), r2((o[1] + q[1]) / 2)], [r2(x1 - x0), r2(l + 0.08), 0.26], "brass", { u: [1, 0, 0], v: [0, r2((q[0] - o[0]) / l, 1e4), r2((q[1] - o[1]) / l, 1e4)] }), who); });
  bend([[-51.3, 26.55], [-54.2, 26.65], [-54.95, 26.3], [-55.1, 25.7], [-54.6, 25.1], [-52.9, 24.0], [-51.8, 23.75], [-51.3, 24.2]], 33.9, 36.5); bend([[-51.3, 18.3], [-54.3, 18.3], [-55.0, 18.7], [-55.2, 19.3], [-54.4, 19.8], [-52.9, 20.9], [-52.1, 21.3], [-51.3, 20.7]], 33.9, 36.5);
  bend([[-58.5, 26.7], [-56.5, 26.7], [-55.85, 26.1], [-55.85, 25.4], [-56.5, 24.85], [-57.6, 24.6], [-59.5, 24.05]], 33.9, 35.1); bend([[-56.6, 25.6], [-58.9, 25.4], [-60.2, 24.8]], 34.2, 35.1); bend([[-60.2, 24.8], [-61.0, 24.35], [-61.8, 24.0]], 34.2, 35.1, front);
  bend([[-59.8, 19.1], [-58.2, 19.1], [-57.9, 18.5], [-55.5, 18.45]], 33.9, 36.3); bend([[-59.6, 20.4], [-58.2, 20.45]], 33.9, 34.9); bend([[-57.3, 20.35], [-55.9, 20.35]], 33.9, 35.3);
  for (const [y, z] of [[-58.33, 26.6], [-56.67, 25.6], [-55.93, 27.75], [-53.57, 26.7], [-51.1, 27.75], [-49.14, 25.0], [-49.14, 19.9], [-57.68, 19.9], [-58.0, 18.4], [-55.9, 17.1], [-53.53, 18.3], [-51.1, 17.1]]) add(p.cyl([38.05, y, z], "x", 0.72, 1.35, "solder", { density: 0.8 }), part);
  for (const [y, z, a, b] of [[-54.6, 22.4, 2.4, 2.4], [-51.8, 23.9, 1.0, 0.5], [-51.8, 20.8, 1.0, 0.5], [-56.8, 22.0, 0.5, 1.0], [-53.4, 24.8, 0.5, 1.0]]) box(38.7, y - a / 2, z - b / 2, 39.25, y + a / 2, z + b / 2, a > 2 ? PL : "bariumtitanate", part, { density: a > 2 ? 2 : 0.4 });
  ribbon(add, [[38.42, -51.2, 28.95, 0, 1, 0], [36.4, -51.2, 29.3, 0, 1, 0], [33.4, -51.2, 29.3, 0, 1, 0], [32.35, -51.2, 29.8, 0, 1, 0], [33.0, -51.2, 30.36, 0, 1, 0], [36.4, -51.2, 30.42, 0, 1, 0], [39.5, -51.2, 30.4, 0, 1, 0]], part, { width: 5.4, traces: 10, thick: 0.2, trace: 0.24 });
  box(39.6, -53.6, 29.4, 42.9, -49.75, 30.58, PL, part, { density: D }); for (const x of [40.4, 41.0, 41.6, 42.2]) box(x - 0.15, -52.6, 29.8, x + 0.15, -49.8, 30.2, "copper", part, { density: 0.8 });
  box(39.9, -49.7, 29.5, 42.7, -46.1, 30.62, PL, board, { density: D }); for (const x of [40.4, 41.0, 41.6, 42.2]) { box(x - 0.13, -49.6, 29.9, x + 0.13, -46.4, 30.2, "copper", board); box(x - 0.13, -46.8, 29.9, x + 0.13, -45.8, 30.62, "copper", board); } for (const x of [39.8, 42.8]) box(x - 0.12, -49.2, 29.5, x + 0.12, -46.6, 30.62, NI, board, { density: 0.8 });
  plate([[38.9, -44.2], [42.3, -44.2], [42.6, -51.2], [46.9, -51.4], [47.2, -54.9], [43.4, -55.1], [41.4, -53.6], [38.9, -53.4]], 28.95, 29.15, ST, part, { density: 0.6 });
  for (const [x, y, r] of [[45.2, -53.2, 1.75], [35.3, -45.4, 1.6]]) { ring(x, y, r, 0.8, x > 40 ? 29.2 : 28.6, 30.62, ST, board); }
  screw(45.2, -53.2, 28.95, part, { head: 1.75, headH: 0.7, shank: 0.78, length: 2.4 });
  add(p.cyl([lx, -62.5, lz], "y", 1.65, 1.7, "polycarbonate", { density: 1.4 }), front); add(p.cyl([lx, -60.92, lz], "y", 3.55, 1.45, "polycarbonate", { density: 1.4 }), front);
  add(p.cyl([lx, -59.98, lz], "y", 3.5, 0.28, "pcb", { density: 1.6 }), part); for (const s of [-2.55, 2.55]) add(p.cyl([lx + s, -59.98, lz + 0.05], "y", 0.88, 0.26, "pcb", { density: -1.6 }), part); box(lx - 0.7, -59.84, lz - 0.5, lx + 0.7, -59.6, lz + 0.5, "silicon", part, { density: 2 });
  ribbon(add, [[23.6, -59.98, 25.0, 1, 0, 0], [23.6, -59.98, 26.6, 0.86, 0, 0.5], [24.4, -59.98, 27.9, 0.5, 0, 0.86], [26.4, -59.98, 28.25, 0, 0, 1], [31.0, -59.95, 28.4, 0, 0, 1], [31.9, -59.5, 28.45, 0, 0, 1], [32.2, -58.6, 28.5, 0, 0, 1], [32.2, -57.4, 28.7, 0, 0.5, 0.86], [32.2, -56.4, 29.5, 0, 0.94, 0.33], [32.3, -56.2, 30.2, 0, 1, 0], [33.2, -56.0, 30.46, 0, 1, 0], [36.0, -55.2, 30.48, 0.3, 0.95, 0], [38.4, -53.8, 30.46, 0.3, 0.95, 0], [39.6, -53.0, 30.4, 0, 1, 0]], part, { width: 2.4, traces: 4, thick: 0.16, trace: 0.24 });
}
