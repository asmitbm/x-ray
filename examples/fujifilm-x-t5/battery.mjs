import * as p from "../../kit/parts.mjs";
import { B, P, Z, ZT, add, floor, many, row, soft } from "./model.mjs";

export const PACK = { y: 48.97, z0: -32.85, z1: 19.45, front: -7.8, cell: -20.9, half: 9.35, r: 9.15 };
const END = [[0.3, -14.9], [0.3, 14.6], [1, 15.2], [4, 15.2], [6.4, 17.3], [6.5, 19.1], [6.8, 19.3], [13.6, 19.3], [15, 19.15], [16.7, 18.7], [18.2, 17.95], [20.1, 16.4], [21.6, 14.4], [22.7, 11.6], [23.1, 9.4], [22.7, 6.5], [21.5, 3.7], [20.1, 1.8], [20.1, -1.8], [21.5, -3.7], [22.7, -6.5], [23.1, -9.4], [22.7, -11.9], [21.8, -14.2], [20.6, -15.9], [18.9, -17.5], [16.4, -18.8], [14, -19.3], [6.8, -19.3], [6.4, -17.3], [4, -15.2], [1, -15.2]];

export function battery() {
  const c = P.cells, k = PACK, at = ([d, y]) => [k.front - (d - 0.3) * 0.9955, k.y + y], wrap = END.map(at), mid = [k.cell + 1.2, k.y], inner = wrap.map(([x, y]) => [mid[0] + (x - mid[0]) * 0.945, mid[1] + (y - mid[1]) * 0.962]), shell = { density: 1.35 };
  add(floor([wrap, inner], k.z0 + 0.6, k.z1 - 0.6, "polycarbonate", shell), c);
  for (const [a, b] of [[k.z0, k.z0 + 0.6], [k.z1 - 0.6, k.z1]]) add(floor(wrap, a, b, "polycarbonate", shell), c);
  for (const s of [-1, 1]) {
    const o = [k.cell, k.y + s * k.half], lo = k.z0 + 0.95, hi = lo + 49.6, r = k.r;
    add(ZT(lo, hi, o, r, r - 0.22, "steel"), c); add(Z(lo, lo + 0.25, o, r - 0.22, "steel"), c);
    add(ZT(lo + 1.2, hi - 5.2, o, r - 0.27, 1.2, "cell", { density: 1.05 }), c);
    for (let i = 0; i < 10; i++) add(ZT(lo + 1.2, hi - 5.2, o, 1.6 + i * 0.75, 1.57 + i * 0.75, "copper", { density: 0.5 }), c);
    add(ZT(hi - 4.3, hi - 3.6, o, r - 0.2, r - 1.5, "steel"), c); add(Z(hi - 2.8, hi - 2.3, o, r - 0.4, "steel"), c);
    add(Z(hi - 1.3, hi - 0.9, o, 4.6, "steel"), c); add(ZT(hi - 2.3, hi - 1.3, o, 4.8, 4.35, "steel"), c); add(ZT(hi - 2.3, hi - 0.5, o, r - 0.25, r - 1.2, "nylon"), c);
    add(Z(hi + 0.02, hi + 0.32, o, r - 0.6, "paper"), c);
    add(p.strip([[o[0], o[1], hi - 0.8], [o[0] + 4, o[1], hi - 0.45], [k.front - 2.8, o[1] - s * 2.6, hi - 0.45], [k.front - 2.8, o[1] - s * 2.6, hi - 3.4]], "y", 4, 0.15, "nickel"), c);
  }
  add(B(k.cell - 2, k.cell + 2, k.y - 13, k.y + 13, k.z0 + 0.62, k.z0 + 0.82, "nickel", { density: 0.8 }), c);
  add(p.strip([[k.cell + 8.8, k.y, k.z0 + 0.8], [k.cell + 8.85, k.y, -20], [k.cell + 8.85, k.y, 8], [k.front - 3.9, k.y, 11.4]], "y", 3, 0.12, "nickel"), c);
  add(B(-11.5, -10.6, k.y - 14, k.y + 14, k.z1 - 9.6, k.z1 - 1.2, "pcb", { density: 1.4 }), c);
  for (const [y, z, a, b] of [[40.4, 12.6, 4.4, 3], [56.6, 12.4, 3, 3], [53, 12.2, 2.4, 2.4]]) { add(B(-12.4, -11.5, y - a / 2, y + a / 2, z - b / 2, z + b / 2, "plastic", { density: 1.8 }), c); add(B(-12, -11.7, y - a * 0.3, y + a * 0.3, z - b * 0.3, z + b * 0.3, "silicon"), c); }
  for (const [y, z] of [[37.4, 16.4], [37.4, 14.4], [43.6, 11], [45.6, 11], [59.4, 14], [59.4, 16], [61, 12]]) many(p.smd([-11.75, y, z], [0.5, 1, 0.5]), c);
  add(row(5, [0, 1.5, 0], [B(-10.6, k.front - 0.5, k.y - 2.8, k.y - 2.2, k.z1 - 4.5, k.z1 - 1, "brass")]), c);
  add(floor(soft(-10.2, k.front - 0.2, k.y - 4.6, k.y + 5.6, 0.3), k.z1 - 5.2, k.z1 - 4.8, "polycarbonate", shell), c);
  add(floor(soft(-11.9, -8.6, 43.6, 52.4, 1), k.z0 + 1.2, k.z1 - 10, "polycarbonate", { density: 1.7 }), c); add(p.strip([[-11.65, 39.62, 0], [-9.6, 40.6, 0], [-9.6, 33.6, 0]], "z", 4, 0.2, "nickel"), c);
  add(B(k.front - 1, k.front - 0.96, k.y - 13, k.y + 13, k.z0 + 6, k.z1 - 9, "paper", { density: 2 }), c);
}
