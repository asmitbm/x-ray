import { M, PARTS, flat, alongY, alongX, block, turn, quarter, bend, both, bands } from "./draw.mjs";
import * as p from "../../kit/parts.mjs";

const { stem } = PARTS, POM = { density: 1.28 }, MAT = "plastic";
const TOP = 15.17, LIP = 14.82, COLLAR = 11.57, EDGE = 10.79, SKIRT = 8.3, ROOF = 10.64, WALL = 5.2;

block(-2, 2, -0.51, 0.51, COLLAR, LIP, stem, MAT, POM);
both((s) => {
  both((t) => {
    block(s * 1.55, s * 1.85, t * 0.51, t * 0.66, COLLAR, 14.72, stem, MAT, POM);
    alongY([[s * 0.545, 14.72], [s * 1.85, 14.72], [s * 1.85, 14.87], [s * 1.806, 14.976], [s * 1.7, 15.02], [s * 0.545, 15.02]], t * 0.51, t * 0.66, stem, MAT, POM);
  });
  block(-0.545, 0.545, s * 0.51, s * (s > 0 ? 2 : 1.8), COLLAR, LIP, stem, MAT, POM);
  bands([[s * 0.51, LIP], [s * 2, LIP], [s * 1.8, TOP], [s * 0.51, TOP]], [LIP, 14.937, 15.053, TOP], (piece, z) => alongX(piece, -0.545 + 0.578 * (z - LIP), 0.545 - 0.578 * (z - LIP), stem, MAT, POM));
});
alongY([[-2, LIP], [2, LIP], [1.8, TOP], [-1.8, TOP]], -0.51, 0.51, stem, MAT, { cut: true, ...POM });
block(-0.545, 0.545, -1.8, -2, COLLAR, 13.17, stem, MAT, POM);
block(-0.545, 0.545, -1.8, -2, 14.37, LIP, stem, MAT, POM);
M.add(p.cyl([0, -1.9, 13.82], "y", 0.35, 0.2, MAT, POM), stem);

alongX([[-2.8, EDGE], [2.8, EDGE], [2.42, COLLAR], [-2.42, COLLAR]], -3.23, 3.23, stem, MAT, { cut: true, ...POM });
both((s) => {
  alongY([[s * 3.23, EDGE], [s * 3.585, EDGE], [s * 3.23, COLLAR]], -2.42, 2.42, stem, MAT, POM);
  both((t) => quarter([t * 3.23, s * 2.42], EDGE, COLLAR, 0.36, 0.005, t > 0 ? (s > 0 ? [0, 90] : [270, 360]) : (s > 0 ? [90, 180] : [180, 270]), stem, MAT, POM));
});

const CORNER = 0.15, body = (hx, hy, r) => [[hx - r, -hy], [hx, -hy + r], [hx, hy - r], [hx - r, hy], [-hx + r, hy], [-hx, hy - r], [-hx, -hy + r], [-hx + r, -hy]];
flat(body(3.585, 2.8, CORNER), ROOF, EDGE, stem, MAT, { cut: true, ...POM });
const HOLLOW = 2.5;
both((s) => {
  block(-3.585, 3.585, s * HOLLOW, s * 2.8, SKIRT, ROOF, stem, MAT, POM);
  block(s * HOLLOW, s * 3.585, -HOLLOW, HOLLOW, SKIRT, ROOF, stem, MAT, POM);
});
both((s) => both((t) => flat([[HOLLOW, HOLLOW], ...bend(0, 0, HOLLOW, 88, 2, 20)].map(([x, y]) => [s * x, t * y]), SKIRT, ROOF, stem, MAT, POM)));
turn([[SKIRT, HOLLOW], [SKIRT, 2.43], [8.88, 2.22], [9.88, 2.22], [ROOF, 2.02], [ROOF, HOLLOW]], stem, MAT, [0, 0, 0], POM);
turn([[2.68, 0], [2.68, 0.64], [3.27, 0.985], [ROOF, 0.985], [ROOF, 0]], stem, MAT, [0, 0, 0], POM);

const LEG = [[2.8, SKIRT], [2.8, 8.38], [2.95, 8.13], [3.24, 7.69], [3.63, 7.06], [3.665, 6.93], [3.65, 6.73], [3.6, 6.57], [3.69, 5.75], [3.75, 5.08], [3.76, 4.93], [3.71, 4.74], [3.62, 4.65], [3.38, 4.65], [3.24, 4.94], [3.13, 5.26], [2.93, 6.42], [2.2, 6.42], [2.2, SKIRT]];
const SIDE = [[2.2, SKIRT], [2.2, 6.42], [2.07, 6.26], [1.96, 5.74], [1.87, 5.36], [1.8, WALL + 0.03], [1.74, WALL], [-2.33, WALL], [-2.45, 5.45], [-2.5, 5.93], [-2.77, 6.03], [-2.8, 6.1], [-2.8, SKIRT]];
const PLAIN = { leg: [...LEG.slice(0, -4), [3.1, 5.17], [2.2, 5.17], [2.2, SKIRT]], side: [[2.2, SKIRT], [2.2, 5.17], ...SIDE.slice(6)] };
const FACE = 3.45, RAIL = { wide: 1.13, slim: 0.75, step: 9.5, end: 10.3 };
both((s) => {
  alongX(s > 0 ? PLAIN.leg : LEG, s * 2.8, s * 3.5, stem, MAT, POM);
  alongX(s > 0 ? PLAIN.side : SIDE, s * 2.77, s * FACE, stem, MAT, { cut: true, ...POM });
  for (const [y0, y1] of [[-2.65, -RAIL.wide], [RAIL.wide, 1.75]]) alongY([[s * FACE, 5.3], [s * 3.585, SKIRT], [s * FACE, SKIRT]], y0, y1, stem, MAT, POM);
  alongY([[s * FACE, WALL], [s * 4.42, WALL], [s * 4.42, RAIL.step], [s * 3.585, RAIL.step], [s * 3.585, SKIRT], [s * FACE, SKIRT]], -RAIL.wide, RAIL.wide, stem, MAT, POM);
  block(s * 3.585, s * 4.42, -RAIL.slim, RAIL.slim, RAIL.step, RAIL.end, stem, MAT, POM);
});

M.mark("leg.crest.yz", [3.665, 6.93]);
