import { fair } from "./shape.mjs";

export const EDGE = { lip: -1630, joint: -1250, front: 0, flange: 34, cowl: 2180, exit: 4570 };
const OUTER = fair([[EDGE.lip, 1640], [-1604, 1696], [-1560, 1742], [-1440, 1815], [EDGE.joint, 1870], [-700, 1918], [EDGE.front, 1934], [1100, 1940], [EDGE.cowl, 1925], [3000, 1858], [3800, 1640], [EDGE.exit, 1215]], 6);
const THROAT = fair([[EDGE.lip, 1640], [-1604, 1604], [-1560, 1580], [-1440, 1550], [EDGE.joint, 1535], [-700, 1516], [EDGE.flange, 1521]], 6);
const DUCT = fair([[2034, 1500], [2300, 1496], [3000, 1475], [3800, 1375], [EDGE.exit, 1201]], 6);
const CORE = fair([[2052, 900], [2160, 968], [2360, 1056], [2640, 1094], [3000, 1100], [4000, 1098], [4690, 1078]], 5);
const NOZZLE_IN = fair([[4589, 864], [4760, 877], [5000, 872], [5300, 827]], 5);
const NOZZLE_OUT = fair([[4660, 1008], [5000, 951], [5300, 829]], 6);
const PLUG = fair([[4689, 617], [5000, 604], [5300, 556], [6000, 332], [6500, 146], [6740, 40], [6760, 2]], 6);
export const LINES = { outer: OUTER, throat: THROAT, duct: DUCT, core: CORE, nozzleIn: NOZZLE_IN, nozzleOut: NOZZLE_OUT, plug: PLUG };

export const on = (line, x) => { for (let i = 0; i + 1 < line.length; i++) if (x <= line[i + 1][0] || i + 2 === line.length) { const [a, u] = line[i], [b, v] = line[i + 1]; return u + ((v - u) * (x - a)) / (b - a || 1); } return line.at(-1)[1]; };
export const between = (line, x0, x1) => [[x0, on(line, x0)], ...line.filter(([x]) => x > x0 + 1 && x < x1 - 1), [x1, on(line, x1)]];
export const offset = (line, d) => line.map(([x, r], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x + ((b[1] - a[1]) / l) * d, r - ((b[0] - a[0]) / l) * d]; });
