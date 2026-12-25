import { readFileSync } from "node:fs";
import { M, PARTS, flat, turn } from "./draw.mjs";
import * as p from "../../kit/parts.mjs";

const { cap } = PARTS, PLASTIC = { density: 1.12 }, MAT = "plastic";
const map = JSON.parse(readFileSync(new URL("./cap.json", import.meta.url), "utf8"));
const SKIRT = map.z;

M.add(p.shell({
  surface: { box: map.box, n: map.n, top: map.top.map((v) => v + SKIRT), bottom: map.bottom.map((v) => v + SKIRT), fillet: 0 },
  top: { outline: map.skirt, depth: 8.2, from: SKIRT, smooth: false, trim: true },
}, 0, MAT, { open: ["-z"], ...PLASTIC }), cap);

const CORE = 2.14, RING = 2.745, tube = (z0, z1) => turn([[z0, CORE], [z0, RING], [z1, RING], [z1, CORE]], cap, MAT, [0, 0, SKIRT], PLASTIC);
const quadrant = (grow) => {
  const a = 2.05 + grow, b = 0.595 + grow, c = 0.55 + grow, wide = Math.max(b, 0.66), pad = 1.87, points = [];
  const from = (v) => Math.asin(Math.min(1, v / CORE)), start = from(b), stop = Math.PI / 2 - from(c);
  points.push([c, wide], [pad, wide], [pad, b], [Math.min(a, CORE * Math.cos(start)), b]);
  for (let i = 0; i <= 12; i++) { const t = start + ((stop - start) * i) / 12; points.push([CORE * Math.cos(t), CORE * Math.sin(t)]); }
  return points;
};
const socket = (z0, z1, grow) => {
  tube(z0, z1);
  for (const [s, t] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) flat(quadrant(grow).map(([x, y]) => [s * x, t * y]), SKIRT + z0, SKIRT + z1, cap, MAT, PLASTIC);
};
socket(0.5, 0.64, 0.07);
socket(0.64, 0.78, 0.03);
socket(0.78, 4.5, 0);

const { n, top: over, bottom: under } = map, [x0, y0, wide] = map.box, at = (i, from) => from + ((i + 0.5) / n) * wide, near = (v, from) => Math.round(((v - from) / wide) * n - 0.5);
const section = (outer, inner, from) => {
  const rows = Array.from({ length: n }, (_, i) => i).filter((i) => i % 6 === 0), skin = rows.filter((i) => outer(i) > 0.05), room = rows.filter((i) => inner(i) > 0.05 && outer(i) > 0.05);
  return [[[at(skin[0], from), -SKIRT], ...skin.map((i) => [at(i, from), -(SKIRT + outer(i))]), [at(skin.at(-1), from), -SKIRT]], [[at(room[0], from), -SKIRT], ...room.map((i) => [at(i, from), -(SKIRT + inner(i))]), [at(room.at(-1), from), -SKIRT]]];
};
const column = near(0, x0), aside = near(3.6, x0), row = near(-1, y0), beside = near(-3.4, y0), plain = { smooth: false, skipBeam: true, density: 0.8 };
M.add(p.outline(section((j) => over[j * n + column], (j) => under[j * n + aside], y0), 14, MAT, { view: "front", only: ["right"], ...plain }), cap);
M.add(p.outline(section((i) => over[row * n + i], (i) => under[beside * n + i], x0), 14, MAT, { view: "side", only: ["side"], ...plain }), cap);
M.add(p.outline([map.skirt, map.skirt.map(([x, y]) => [x * 0.81, y * 0.81])], 5, MAT, { view: "top", only: ["above"], ...plain }), cap);

M.mark("cap.top.z", [SKIRT + 7.625]);
