import { C, rounded, disc } from "./shapes.mjs";
import { BOX, CELL, COVER, SWITCH } from "./tub.mjs";

const wall = BOX.y - 0.9, plate = 0.3, face = wall - plate - 0.02;
export const minusEnd = [1, -1, 1];
export const TABS = { TL1: [27.5, 1], TL2: [50.1, 1], TR1: [33.5, -1], TR2: [57.3, -1] };
export const tabHole = (key) => { const [x, s] = TABS[key]; return [x, s * 31.9, 19.75]; };
export const TAGS = [[74.35, -7.0], [74.35, -10.15], [74.35, -13.3]];

export function power(add, many, part) {
  const S = "nickel", N = part.contacts, gap = 6.35;
  const flat = (x0, x1, s) => add(C.block(x0, x1, s * face, s * (face + plate), CELL.z - 4.6, CELL.z + 4.9, S, { density: 0.8 }), N);
  flat(21.7, 32.0, 1);
  flat(36.7, 62.0, 1);
  flat(21.7, 47.0, -1);
  flat(51.8, 62.0, -1);
  for (const [x, s] of Object.values(TABS)) {
    const y = s * (face + plate / 2), at = (yy, z) => [x, s * yy, z];
    add(C.strip([[x, y, CELL.z + 4.7], [x, y, 20.95], at(face + 1.5, 21.35), at(31.0, 20.7), at(31.25, 20.45)], "x", 4.4, plate, S, { smooth: false, density: 0.8 }), N);
    add(C.ringZ(x, s * 31.95, 2.2, 0.75, 19.85, 20.15, S, { density: 0.8 }), N);
    add(C.block(x - 2.2, x + 2.2, s * 30.9, s * 32.0, 19.86, 20.14, S, { density: 0.8 }), N);
  }
  CELL.xs.forEach((x, i) => {
    const s = minusEnd[i], y0 = s * (face - 0.02), y1 = s * (face - gap);
    many([C.coil([x, y0 - s * 0.25, CELL.z], [x, y1, CELL.z], 3.55, 4.6, 0.3, "steel", { phase: 0.6 * i, per: 22 })], N);
    add(C.ringY(x, CELL.z, 3.85, 3.25, y0 - s * 0.6, y0, "steel"), N);
    add(C.ringY(x, CELL.z, 3.85, 3.25, y1, y1 + s * 0.6, "steel"), N);
    cell(add, part, x, y1 - s * 0.02, s);
  });
  cover(add, many, part);
  toggle(add, many, part);
}

function cell(add, part, x, y0, s) {
  const z = CELL.z, r = CELL.r, L = CELL.length, at = (d) => y0 - s * d, ring = (r1, r0, a, b, m, to, extra) => add(C.ringY(x, z, r1, r0, at(a), at(b), m, extra), to), rod = (r1, a, b, m, to) => add(C.rodY(x, z, r1, at(a), at(b), m), to);
  const { cans, cathodes, anodes } = part;
  ring(r, r - 0.09, 0.4, 48.9, "pvc", cans);
  ring(r - 0.1, r - 0.35, 0.75, 48.9, "steel", cans);
  ring(r - 0.1, 2.75, 48.65, 48.9, "steel", cans);
  ring(2.75, 2.5, 48.9, L, "steel", cans);
  rod(2.75, L - 0.25, L, "steel", cans);
  rod(4.3, 0, 0.25, "steel", cans);
  ring(6.45, 4.3, 0.25, 0.55, "steel", cans);
  ring(6.75, 6.45, 0.3, 1.5, "steel", cans);
  for (let k = 0; k < 4; k++) ring(r - 0.37, 4.6, 3.6 + k * 10.95, 3.6 + k * 10.95 + 10.75, "cathode", cathodes);
  ring(4.58, 4.33, 3.2, 47.6, "paper", anodes);
  ring(4.31, 0.78, 3.9, 47.2, "anode", anodes);
  rod(0.75, 0.25, 32, "brass", anodes);
  ring(r - 0.38, 0.77, 1.7, 2.3, "nylon", anodes);
  ring(r - 0.38, 5.9, 2.3, 3.5, "nylon", anodes);
  ring(2.1, 0.77, 2.3, 3.7, "nylon", anodes);
}

function cover(add, many, part) {
  const K = part.cover, P = "plastic", { x0, x1, y } = COVER, [cx, cy] = COVER.screw;
  add(C.plateZ([rounded(x0, -y, x1, y, 0.6), disc(cx, cy, 4.3)], 0, 1.45, P), K);
  for (const [a, b, c, d] of [[x0, x0 + 1.0, -y, cy - 4.35], [x0, x0 + 1.0, cy + 4.35, y], [x1 - 1.3, x1, -y, y], [x0 + 1.0, x1 - 1.3, -y, -y + 1.0], [x0 + 1.0, x1 - 1.3, y - 1.0, y]]) add(C.block(a, b, c, d, 1.45, 5.05, P), K);
  for (const x of [x0 + 4.4, x0 + 19.8, x0 + 37.6]) add(C.block(x - 0.45, x + 0.45, -y + 1.0, y - 1.0, 1.45, 5.05, P), K);
  for (const yy of [-12.1, 11.6]) add(C.block(x0 + 4.85, x1 - 1.3, yy - 0.45, yy + 0.45, 1.45, 5.0, P), K);
  for (const [px, py] of [[4.4 + 4.6, -25.9], [4.4 + 24.6, -16.6], [4.4 + 42.0, -26.0], [4.4 + 4.6, 24.5], [4.4 + 24.6, 5.6], [4.4 + 42.0, 5.5], [4.4 + 42.0, 24.4]]) add(C.ringZ(x0 + px, py, 2.0, 1.88, 1.45, 1.57, P), K);
  for (const [yy, w] of [[-23.4, 7.1], [19.9, 6.7]]) { add(C.block(x1 - 1.4, x1 + 5.0, yy - w / 2, yy + w / 2, 3.6, 5.05, P), part.coverTabs); add(C.block(x1 + 3.9, x1 + 5.0, yy - w / 2, yy + w / 2, 2.6, 3.6, P), part.coverTabs); }
  add(C.ringZ(cx, cy, 4.35, 2.45, 0, 1.45, P), K);
  add(C.ringZ(cx, cy, 4.35, 3.35, 1.45, 5.05, P), K);
  add(C.ringZ(cx, cy, 3.37, 1.25, 1.9, 3.3, P), K);
  many(C.screw([cx, cy, 1.88], "z", { headR: 2.3, headH: 1.35, r: 1.1, length: 9.2, pitch: 0.5 }), part.coverScrew);
  add(C.ringZ(cx, cy, 1.75, 1.2, 3.35, 3.75, "steel"), part.coverScrew);
}

function toggle(add, many, part) {
  const W = part.switch, { x, y } = SWITCH, P = "plastic";
  for (const [a, b, c, d] of [[x - 2.85, x - 2.1, y - 5.25, y + 5.25], [x + 2.1, x + 2.85, y - 5.25, y + 5.25], [x - 2.1, x + 2.1, y - 5.25, y - 4.5], [x - 2.1, x + 2.1, y + 4.5, y + 5.25]]) add(C.block(a, b, c, d, 1.75, 7.0, P), W);
  add(C.plateZ([rounded(x - 2.4, y - 9.3, x + 2.4, y + 9.3, 1.6), ...SWITCH.screws.map((q) => disc(...q, 1.15)), rounded(x - 2.87, y - 5.27, x + 2.87, y + 5.27, 0.3)].slice(0, 3), 6.22, 6.95, P), W);
  add(C.plateZ([rounded(x - 2.85, y - 5.25, x + 2.85, y + 5.25, 0.3), ...TAGS.map(([tx, ty]) => [[tx - 0.35, ty - 0.75], [tx + 0.35, ty - 0.75], [tx + 0.35, ty + 0.75], [tx - 0.35, ty + 0.75]])], 7.02, 8.9, "fr1"), W);
  for (const [tx, ty] of TAGS) add(C.block(tx - 0.25, tx + 0.25, ty - 0.65, ty + 0.65, 5.9, 10.4, "brass"), W);
  for (const [tx, ty] of TAGS) add(C.block(tx - 1.1, tx + 1.1, ty - 1.15, ty + 1.15, 5.5, 5.88, "brass"), W);
  for (const dx of [-1, 1]) for (const dy of [-1.75, 1.75]) add(C.block(x + dx * 2.1, x + dx * 3.05, y + dy - 0.5, y + dy + 0.5, 8.9, 9.3, P), W);
  const kx = 75.1, ky = -9.35;
  add(C.block(x - 2.0, x + 2.0, -13.0, -6.2, 3.2, 4.7, P), W);
  add(C.strip([[x, -12.2, 5.1], [x, -11.2, 5.45], [x, -9.9, 4.9], [x, -8.5, 5.45], [x, -7.3, 5.1]], "x", 1.6, 0.2, "brass", { smooth: true }), W);
  add(C.block(x - 0.5, x + 0.5, -10.4, -8.8, 4.7, 4.85, "brass"), W);
  add(C.block(kx - 1.7, kx + 1.7, ky - 1.55, ky + 1.55, -0.9, 3.2, P), W);
  add(C.block(kx - 1.4, kx + 1.4, ky - 4.0, ky - 1.55, 0.9, 3.2, P), W);
  for (const [px, py] of SWITCH.screws) many(C.screw([px, py, 6.97], [0, 0, -1], { headR: 1.95, headH: 1.1, r: 0.85, length: 4.6, pitch: 0.7 }), part.switchScrews);
  for (const k of [1, 2]) { const [tx, ty] = TAGS[k]; many(C.turned("z", [[-0.9, 0.62], [0.1, 0.95], [1.1, 0.6], [1.5, 0.35], [1.5, 0], [-0.9, 0]], "solder", { at: [tx, ty, 9.9] }), W); }
}
