import { M, PARTS } from "./draw.mjs";
import * as p from "../../kit/parts.mjs";

const R = 1.8, WIRE = 0.125, SEAT = 1.14, ROOF = 10.64, CLOSED = 3.25, OPEN = 13, PER = 48, TIGHT = 0.253;
const total = 2 * CLOSED + OPEN, height = ROOF - SEAT - 2 * WIRE;
const ease = 0.5, wide = (height - TIGHT * (2 * CLOSED + ease)) / (OPEN - ease);
const pitch = (n) => { const t = Math.min(n - CLOSED, total - CLOSED - n); return TIGHT + (wide - TIGHT) * Math.min(1, Math.max(0, t / ease)); };
const points = [];
let z = SEAT + WIRE;
for (let i = 0; i <= total * PER; i++) {
  const n = i / PER, a = 2 * Math.PI * n + 2.2;
  if (i) z += pitch(n - 0.5 / PER) / PER;
  points.push([R * Math.cos(a), R * Math.sin(a), z]);
}
const stretch = height / (points.at(-1)[2] - points[0][2]), foot = SEAT + WIRE;
M.add(p.wire(points.map(([x, y, h]) => [x, y, foot + (h - foot) * stretch]), WIRE, "steel", { smooth: false }), PARTS.spring);
