import * as p from "../../kit/parts.mjs";

export const M = new p.Model();
const asm = {
  cap: M.assembly("keycap", "Keycap", [0, 0, 50]),
  top: M.assembly("top-housing", "Top housing", [0, 0, 41]),
  stem: M.assembly("stem", "Stem", [0, 0, 29]),
  spring: M.assembly("spring", "Spring", [0, 0, 19]),
  contacts: M.assembly("contacts", "Contacts", [0, 0, 9]),
  base: M.assembly("bottom-housing", "Bottom housing", [0, 0, 0]),
};
export const PARTS = {
  cap: M.part("keycap", "Keycap: Cherry profile, home row, one unit, two-shot plastic with a dished top, three ribs and a round socket", "plastic", asm.cap),
  top: M.part("top-housing", "Top housing: black nylon, the stem opening, the leaf chamber, two posts that hold the leaf down, the lamp recess with its lens slot, and four latch arms", "nylon", asm.top),
  stem: M.part("stem", "Stem: brown acetal, the cross, the collar, two side rails, the hollow for the spring, the guide pin and the two legs with the bump", "plastic", asm.stem),
  spring: M.part("spring", "Spring: stainless steel, 3.85 mm across, 0.25 mm wire, 13 open turns and about three closed ones at each end", "steel", asm.spring),
  leaf: M.part("moving-leaf", "Moving leaf: 0.12 mm bronze sheet folded over at the top, with two side tabs, a gold bar and its flat pin", "copper", asm.contacts),
  fixed: M.part("stationary-contact", "Stationary contact: 0.5 mm copper alloy, a plate with an upright gold bar and its pin", "copper", asm.contacts),
  base: M.part("bottom-housing", "Bottom housing: black nylon, the centre post and spring tube, the stem guides, the contact slots, the plate clips and the holes for a lamp and a diode", "nylon", asm.base),
};

const FINE = 1e-3, SLANTS = 40, SNAP = 0.05;
const slanted = (a, b) => Math.abs(a[0] - b[0]) > FINE && Math.abs(a[1] - b[1]) > FINE;
function carve(shape) {
  const loops = Array.isArray(shape[0][0]) ? shape : [shape], sides = loops.flatMap((loop) => loop.map((q, i) => [q, loop[(i + 1) % loop.length]]));
  if (sides.filter(([a, b]) => slanted(a, b)).length > SLANTS) return null;
  const stops = [...new Set(loops.flat().map(([, v]) => Math.round(v / 1e-4) * 1e-4))].sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > FINE), boxes = [], rest = [];
  for (let i = 0; i + 1 < stops.length; i++) {
    const v0 = stops[i], v1 = stops[i + 1], mid = (v0 + v1) / 2, hits = [];
    for (const [a, b] of sides) {
      if (mid < Math.min(a[1], b[1]) || mid > Math.max(a[1], b[1]) || a[1] === b[1]) continue;
      const at = (v) => a[0] + ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]);
      hits.push([at(mid), at(v0), at(v1)]);
    }
    hits.sort((p, q) => p[0] - q[0]);
    for (let k = 0; k + 1 < hits.length; k += 2) {
      const even = ([m, p, q]) => (Math.abs(p - q) < SNAP ? [m, m] : [p, q]), [l0, l1] = even(hits[k]), [r0, r1] = even(hits[k + 1]), left = Math.max(l0, l1), right = Math.min(r0, r1);
      if (right - left < 0.02) { rest.push([[l0, v0], [r0, v0], [r1, v1], [l1, v1]].filter((q, n, all) => { const o = all[(n + 3) % 4]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > FINE; })); continue; }
      const same = boxes.find((q) => Math.abs(q[3] - v0) < FINE && Math.abs(q[0] - left) < FINE && Math.abs(q[1] - right) < FINE);
      if (same) same[3] = v1; else boxes.push([left, right, v0, v1]);
      if (Math.abs(l0 - l1) > FINE) rest.push(l0 < l1 ? [[l0, v0], [l1, v0], [l1, v1]] : [[l1, v1], [l0, v0], [l0, v1]]);
      if (Math.abs(r0 - r1) > FINE) rest.push(r0 > r1 ? [[r1, v0], [r0, v0], [r1, v1]] : [[r0, v0], [r1, v1], [r0, v1]]);
    }
  }
  return { boxes, rest: rest.filter((loop) => loop.length > 2) };
}
const square = (shape) => !Array.isArray(shape[0][0]) && shape.length === 4 && !shape.some((q, i) => slanted(q, shape[(i + 1) % 4]));
const slab = (shape, cut, solid, face) => {
  const pieces = cut || square(shape) ? carve(shape) : null;
  if (!pieces) return face(shape);
  for (const q of pieces.boxes) solid(q);
  if (pieces.rest.length) face(pieces.rest);
};
const turnLoops = (shape) => { const one = ([u, v]) => [u, -v]; return Array.isArray(shape[0][0]) ? shape.map((loop) => loop.map(one)) : shape.map(one); };
const plate = (view, shape, a, b, part, material, extra) => {
  const lo = Math.min(a, b), depth = Math.abs(b - a), outline = view === "top" ? shape : turnLoops(shape);
  M.add(p.shell({ [view]: { outline, depth, from: lo, smooth: false, fillet: 0 } }, 0, material, extra), part);
  M.add(p.outline(outline, depth, material, { view, z: lo + depth / 2, smooth: false, skipBeam: true, ...extra }), part);
};
export const flat = (loops, z0, z1, part, material, { cut = false, ...extra } = {}) => slab(loops, cut, ([x0, x1, y0, y1]) => block(x0, x1, y0, y1, z0, z1, part, material, extra), (shape) => plate("top", shape, z0, z1, part, material, extra));
export const alongY = (points, y0, y1, part, material, { cut = false, ...extra } = {}) => slab(points, cut, ([x0, x1, z0, z1]) => block(x0, x1, y0, y1, z0, z1, part, material, extra), (shape) => plate("side", shape, y0, y1, part, material, extra));
export const alongX = (points, x0, x1, part, material, { cut = false, ...extra } = {}) => slab(points, cut, ([y0, y1, z0, z1]) => block(x0, x1, y0, y1, z0, z1, part, material, extra), (shape) => plate("front", shape, x0, x1, part, material, extra));
export const block = (x0, x1, y0, y1, z0, z1, part, material, extra = {}) => M.add(p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], material, extra), part);
export const turn = (loop, part, material, at = [0, 0, 0], extra = {}) => M.many(p.turned("z", loop, material, { at, ...extra }), part);
export const quarter = (at, z0, z1, r, r2, arc, part, material, extra = {}) => M.add(p.cone([at[0], at[1], (z0 + z1) / 2], "z", [r, r2], z1 - z0, material, { arc, ...extra }), part);
export const rod = (x, y, z0, z1, r, part, material, extra = {}) => M.add(p.cyl([x, y, (z0 + z1) / 2], "z", r, z1 - z0, material, extra), part);
export const hull = (faces, part, material, extra = {}) => M.add(p.shell(Object.fromEntries(Object.entries(faces).map(([name, { shape, lo, hi }]) => [name, { outline: name === "top" ? shape : turnLoops(shape), depth: hi - lo, from: lo, smooth: false, fillet: 0 }])), 0, material, extra), part);
export const dome = (x, y, z, r, rise, part, material, extra = {}) => M.add(p.lens([x, y, z - 0.02], "z", r, 0.04 + rise, 0.04, material, { rise: [rise, 0], ...extra }), part);
export const ribbon = (points, width, thick, part, material, extra = {}) => M.add(p.strip(points, [1, 0, 0], width, thick, material, { smooth: false, ...extra }), part);

export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const ring = (x, y, r, n = 40, turn = 0) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(turn + (2 * Math.PI * i) / n), y + r * Math.sin(turn + (2 * Math.PI * i) / n)]);
export const bend = (cx, cy, r, from, to, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
export const both = (fn) => { fn(1); fn(-1); };
export const trim = (points, side) => points.flatMap((q, i) => {
  const r = points[(i + 1) % points.length], a = side(q), b = side(r), out = a >= 0 ? [q] : [];
  if ((a > 0 && b < 0) || (a < 0 && b > 0)) out.push(q.map((v, k) => v + ((r[k] - v) * a) / (a - b)));
  return out;
});
export const bands = (points, stops, emit) => {
  for (let i = 0; i + 1 < stops.length; i++) {
    const piece = trim(trim(points, ([, z]) => z - stops[i]), ([, z]) => stops[i + 1] - z);
    if (piece.length > 2) emit(piece, (stops[i] + stops[i + 1]) / 2);
  }
};

export const lerp = (table, t) => {
  if (t <= table[0][0]) return table[0][1];
  for (let i = 0; i + 1 < table.length; i++) if (t <= table[i + 1][0]) return table[i][1] + ((table[i + 1][1] - table[i][1]) * (t - table[i][0])) / (table[i + 1][0] - table[i][0]);
  return table.at(-1)[1];
};
