import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";

export const HERE = dirname(fileURLToPath(import.meta.url));
export const SCAN = JSON.parse(readFileSync(join(HERE, "scan.json"), "utf8"));
export const M = new p.Model();
export const W = 129.9, H = 154.9, T = 6.1, HW = W / 2, HH = H / 2, MID = 0.38;
export const FRONT = -3.43, BACK = 2.67, RIM = -3.07, FOOT = 2.27;
export const LIFT = 34;
export const UNIT = 68.73;

export const add = (prim, part) => M.add(prim, part);
export const many = (prims, part) => M.many(prims, part);
export const at = (x, y, z) => [x, y, z + MID];
const sort = (a, b) => (a < b ? [a, b] : [b, a]);
export const box = (x0, y0, z0, x1, y1, z1, material, part, extra = {}) => {
  [x0, x1] = sort(x0, x1); [y0, y1] = sort(y0, y1); [z0, z1] = sort(z0, z1);
  return add(p.box(at((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), [x1 - x0, y1 - y0, z1 - z0], material, extra), part);
};
export const turnedBox = (x, y, z0, z1, w, d, angle, material, part, extra = {}) => {
  const a = (angle * Math.PI) / 180;
  return add(p.box(at(x, y, (z0 + z1) / 2), [w, d, Math.abs(z1 - z0)], material, angle ? { u: [Math.cos(a), Math.sin(a), 0], v: [-Math.sin(a), Math.cos(a), 0], ...extra } : extra), part);
};
export const plate = (loops, z0, z1, material, part, extra = {}) => add(p.outline(loops, Math.abs(z1 - z0), material, { view: "top", z: (z0 + z1) / 2 + MID, smooth: false, ...extra }), part);
export const slice = (loops, y0, y1, material, part, extra = {}) => {
  const lift = (loop) => loop.map(([x, z]) => [x, -(z + MID)]);
  return add(p.outline(Array.isArray(loops[0][0]) ? loops.map(lift) : lift(loops), Math.abs(y1 - y0), material, { view: "side", z: (y0 + y1) / 2, smooth: false, ...extra }), part);
};
export const cyl = (x, y, z0, z1, r, material, part, extra = {}) => add(p.cyl(at(x, y, (z0 + z1) / 2), "z", r, Math.abs(z1 - z0), material, extra), part);
export const tube = (x, y, z0, z1, r, inner, material, part, extra = {}) => add(p.tube(at(x, y, (z0 + z1) / 2), "z", r, inner, Math.abs(z1 - z0), material, extra), part);
export const cone = (x, y, z0, z1, radii, material, part, extra = {}) => add(p.cone(at(x, y, (z0 + z1) / 2), "z", radii, Math.abs(z1 - z0), material, extra), part);
export const band = (points, width, z0, z1, material, part, extra = {}) => add(p.band(points, width, Math.abs(z1 - z0), material, { z: (z0 + z1) / 2 + MID, ...extra }), part);
export const fold = (points, width, thick, material, part, extra = {}) => add(p.strip(points.map(([x, y, z]) => at(x, y, z)), extra.across ?? "y", width, thick, material, extra), part);
export const rect = (x0, y0, x1, y1, r = 0) => { [x0, x1] = sort(x0, x1); [y0, y1] = sort(y0, y1); const q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; return r > 0 ? p.roundPolygon(q, r) : q; };
export const circle = (x, y, r, n = 36) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 2 * Math.PI) * r, y + Math.sin((i / n) * 2 * Math.PI) * r]);
export const grow = (loop, d) => {
  const n = loop.length, area = loop.reduce((s, [x, y], i) => { const [u, v] = loop[(i + 1) % n]; return s + x * v - u * y; }, 0), sign = area > 0 ? 1 : -1;
  return loop.map((q, i) => {
    const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n], n1 = [q[1] - a[1], a[0] - q[0]], n2 = [b[1] - q[1], q[0] - b[0]], l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
    const m = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2], k = Math.max(0.45, (m[0] ** 2 + m[1] ** 2) / 2) || 1;
    return [q[0] + (sign * d * m[0]) / k, q[1] + (sign * d * m[1]) / k];
  });
};
export const wall = (loop, thick, z0, z1, material, part, extra = {}) => plate([loop, grow(loop, -thick)], z0, z1, material, part, extra);

export const SCREWS = [];
export const screw = (x, y, seat, tip, part, { head = 1.12, height = 0.45, shank = 0.42, sunk = false } = {}) => {
  const up = Math.sign(tip - seat), length = Math.abs(tip - seat);
  SCREWS.push({ x, y, seat, tip, part: part.id });
  if (sunk) { cone(x, y, seat - height, seat, [head, shank], "steel", part, { inner: head * 0.62, inner2: 0.02 }); cyl(x, y, seat, tip, shank, "steel", part); for (let z = seat + 0.2; z < tip; z += 0.3) tube(x, y, z - 0.05, z + 0.05, shank + 0.13, shank, "steel", part, { density: 0.55 }); }
  else many(p.screw(at(x, y, seat), [0, 0, up], { headR: head, headH: height, shankR: shank, length, pitch: 0.3 }), part);
};
export const boss = (x, y, z0, z1, part, { r = 1.25, bore = 0.5, material = "aluminium" } = {}) => tube(x, y, z0, z1, r, bore, material, part);
export const hole = (x, y, z0, z1, r, material, part, extra = {}) => cyl(x, y, z0, z1, r, material, part, { density: -1, ...extra });

export const flex = (points, width, part, { traces = 6, copper = 0.45 } = {}) => many(p.flexBoard(points.map(([x, y, z]) => at(x, y, z)), { width, traces, thick: 0.02, normal: "z", smooth: false }).map((q) => (q.material === "copper" ? { ...q, thick: 0.08, density: copper } : q)), part);
export const wrap = (points, width, part, { across = "y", copper = 0.02 } = {}) => { fold(points, width, 0.1, "polyimide", part, { across, limp: true }); fold(points, width * 0.9, copper, "copper", part, { across, limp: true }); };
export const sheet = (loop, z, part, { copper = 0.05, thick = 0.1, inset = 0.3 } = {}) => { const loops = Array.isArray(loop[0][0]) ? loop : [loop]; plate(loops, z, z + thick, "polyimide", part); if (copper) plate([grow(loops[0], -inset), ...loops.slice(1).map((l) => grow(l, inset))], z + thick * 0.3, z + thick * 0.7, "copper", part, { density: copper / (thick * 0.4) }); };
export const socket = ({ x, y, length, width = 2.4, along = "x", z0, z1, pitch = 0.35, rows = 0.62, ends = 0.9, body = "plastic" }, part) => {
  M.mark(`plug ${part.id} ${Math.round(x)},${Math.round(y)}`, [x, y, (z0 + z1) / 2 + MID]);
  const across = along === "x", put = (u, v) => (across ? [x + u, y + v] : [x + v, y + u]), size = (l, w) => (across ? [l, w] : [w, l]), mid = (z0 + z1) / 2, tall = Math.abs(z1 - z0);
  const slab = (u0, v0, u1, v1, za, zb, material, extra) => { const [ax, ay] = put(u0, v0), [bx, by] = put(u1, v1); box(ax, ay, za, bx, by, zb, material, part, extra); };
  slab(-length / 2, -width / 2, length / 2, width / 2, z0, z0 + tall * 0.3, body, { density: 1.6 });
  for (const s of [-1, 1]) slab(-length / 2, s * width * 0.5, length / 2, s * width * 0.38, z0 + tall * 0.3, z1, body, { density: 1.6 });
  slab(-length / 2 + ends, -width * 0.11, length / 2 - ends, width * 0.11, z0 + tall * 0.3, z1 - tall * 0.12, body, { density: 1.6 });
  const count = Math.max(2, Math.round((length - 2 * ends) / pitch)), first = -((count - 1) * pitch) / 2, step = across ? [pitch, 0, 0] : [0, pitch, 0];
  for (const s of [-1, 1]) { const [cx, cy] = put(first, s * rows), [w, d] = size(0.16, width * 0.36); add(p.lineup(count, step, [p.box(at(cx, cy, mid), [w, d, tall * 0.62], "copper")], "copper"), part); }
  for (const s of [-1, 1]) { slab(s * (length / 2 - ends * 0.75), -width * 0.42, s * (length / 2 - 0.08), -width * 0.24, z0, z1, "copper", { density: 0.7 }); slab(s * (length / 2 - ends * 0.75), width * 0.24, s * (length / 2 - 0.08), width * 0.42, z0, z1, "copper", { density: 0.7 }); slab(s * (length / 2 - 0.26), -width * 0.42, s * (length / 2 - 0.08), width * 0.42, z0, z0 + tall * 0.5, "copper", { density: 0.7 }); }
};
const MARKED = [[-47.34, 70.55], [-39.09, 56.9], [-14.55, 62.45], [-14.67, 65.6], [-56.16, 23.01], [-45.08, 21.86], [-55.26, 12.29], [-14.52, 11.81], [-13.22, 38.29], [-57.1, 64.99], [-56.66, 58.63], [-54.09, -67.55], [-36.62, -59.92], [-15.43, -67.23], [-39.86, -69.42], [-26.3, -69.42], [51.65, 72.75], [26.87, 71.86], [37.0, 63.57], [60.43, 58.52], [29.18, 49.15], [13.72, 48.29], [60.26, 37.04], [13.73, -63.71], [22.5, -71.51], [43.41, -71.22], [57.08, -64.93]];
const taken = (x, y) => MARKED.some(([a, b]) => Math.hypot(a - x, b - y) < 1.5) || (Math.abs(x) > 55.6 && y > 70.7);
export const chipParts = (list, from, way, part, { most = 0.72 } = {}) => {
  for (const [x, y, w, d, angle, bright] of list) {
    if (taken(x, y)) continue;
    const h = Math.min(most, Math.max(0.22, Math.min(w, d) * 0.95)), dense = Math.min(1, Math.max(0.12, bright / 1.7));
    turnedBox(x, y, from, from + way * h, w, d, angle, "bariumtitanate", part, { density: dense });
    if (Math.max(w, d) > 0.75 && bright > 0.8) { const long = w >= d, a = (angle * Math.PI) / 180, l = Math.max(w, d) / 2 - 0.09; for (const s of [-1, 1]) turnedBox(x + (long ? Math.cos(a) : -Math.sin(a)) * l * s, y + (long ? Math.sin(a) : Math.cos(a)) * l * s, from, from + way * (h + 0.03), long ? 0.2 : w + 0.03, long ? d + 0.03 : 0.2, angle, "solder", part, { density: 0.35 }); }
  }
};
export const balls = (list, z, part, r = 0.11) => { for (const [x, y] of list) add(p.sphere(at(x, y, z), r, "solder"), part); };
export const chip = (x0, y0, x1, y1, from, way, tall, part, { die = 0.62, density = 1.5 } = {}) => {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = Math.abs(x1 - x0), d = Math.abs(y1 - y0), a = from + way * 0.18, b = from + way * tall;
  box(x0, y0, a, x1, y1, a + way * 0.12, "pcb", part, { density: 1.2 });
  box(x0, y0, a + way * 0.12, x1, y1, b, "plastic", part, { density });
  if (die) box(cx - (w * die) / 2, cy - (d * die) / 2, a + way * 0.14, cx + (w * die) / 2, cy + (d * die) / 2, a + way * Math.min(0.32, tall * 0.5), "silicon", part);
};
export const inductor = (x, y, w, d, from, way, tall, part) => {
  box(x - w / 2, y - d / 2, from, x + w / 2, y + d / 2, from + way * tall, "ferrite", part, { density: 0.55 });
  const r = Math.min(w, d) * 0.44;
  for (const k of [0.3, 0.55, 0.8]) tube(x, y, from + way * tall * (k - 0.09), from + way * tall * (k + 0.09), r, r * 0.52, "copper", part, { density: 0.42 });
};
export const can = (loop, base, top, part, { sheet = 0.12, holes = [] } = {}) => {
  plate(holes.length ? [loop, ...holes] : loop, top, top - Math.sign(top - base) * sheet, "steel", part, { density: 0.62 });
  wall(loop, 0.16, base, top - Math.sign(top - base) * sheet, "steel", part, { density: 0.75 });
};
