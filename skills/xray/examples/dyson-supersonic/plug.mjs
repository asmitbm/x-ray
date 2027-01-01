import * as p from "../../kit/parts.mjs";

const D = Math.PI / 180;
export const BLOCK = { wide: 31.47, high: 52.41, deep: 24.19, sleeve: 22.2 };
const R = BLOCK.wide / 2, HALF = (BLOCK.high - BLOCK.wide) / 2, DEEP = BLOCK.deep / 2, WALL = 1.9, INNER = R - WALL, FACE = DEEP - WALL;
const RESET = 10.47, TEST = -0.38, BLADES = 10.6, APART = 6.35, BOARD = 7.5, NECK = 4.65;
const SCREWS = [[0, 20.6], [-9, -17.6], [9, -17.6]];

export function safetyPlug({ add, parts, centre: [X, Y, Z] }) {
  const { plug, blades, trip, leak } = parts, sides = [-1, 1];
  const q = (w, d, h) => [X + w, Y + d, Z + h], face = ([w, h]) => [X + w, -(Z + h)], edge = ([d, h]) => [Y + d, -(Z + h)];
  const rim = (r, a) => [r * Math.cos(a * D), (Math.sin(a * D) < 0 ? -HALF : HALF) + r * Math.sin(a * D)];
  const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const oval = (r) => [...span(0, 180, 30), ...span(180.01, 359.99, 30)].map((a) => rim(r, a));
  const circle = (w, h, r, n = 28) => span(0, 360 - 360 / n, n - 1).map((a) => [w + r * Math.cos(a * D), h + r * Math.sin(a * D)]);
  const rect = (w, h, wide, high) => [[w - wide / 2, h - high / 2], [w + wide / 2, h - high / 2], [w + wide / 2, h + high / 2], [w - wide / 2, h + high / 2]];
  const plate = (loops, d0, d1, material, part, extra = {}) => add(p.outline(loops.map((loop) => loop.map(face)), d1 - d0, material, { view: "side", z: Y + (d0 + d1) / 2, smooth: false, ...extra }), part);
  const across = (loop, material, w, h, part) => add(p.turned("y", loop.map(([d, r]) => [Y + d, r]), material, { at: [X + w, 0, Z + h] }), part);
  const round = (w, h, d0, d1, r, material, part, extra = {}) => add(p.cyl(q(w, (d0 + d1) / 2, h), "y", r, d1 - d0, material, extra), part);
  const hollow = (w, h, d0, d1, r, inner, material, part, extra = {}) => add(p.tube(q(w, (d0 + d1) / 2, h), "y", r, inner, d1 - d0, material, extra), part);

  const gap = (r) => Math.asin(NECK / r) / D;
  const ring = [...span(270.01 + gap(R), 359.99, 16), ...span(0, 180, 30), ...span(180.01, 270 - gap(R), 16)].map((a) => rim(R, a)).concat([...span(270 - gap(INNER), 180.01, 16), ...span(180, 0, 30), ...span(359.99, 270.01 + gap(INNER), 16)].map((a) => rim(INNER, a)));
  const foot = [...span(270 - gap(R), 270 + gap(R), 10).map((a) => rim(R, a)), ...span(270 + gap(INNER), 270 - gap(INNER), 10).map((a) => rim(INNER, a))];
  for (const s of sides) {
    const [a, b] = s < 0 ? [-DEEP, -0.04] : [0.04, DEEP];
    plate([ring], a, b, "plastic", plug);
    plate([foot], s < 0 ? a : NECK, s < 0 ? -NECK : b, "plastic", plug);
  }
  plate([oval(INNER), circle(0, RESET, 5.385), circle(0, TEST, 4.05)], -DEEP, -DEEP + 1, "plastic", plug);
  plate([oval(INNER), circle(0, RESET, 3.85), circle(0, TEST, 2.6)], -DEEP + 1, -FACE, "plastic", plug);
  plate([oval(INNER), rect(-APART, BLADES, 1.7, 8.1), rect(APART, BLADES, 1.7, 6.55), ...SCREWS.map(([w, h]) => circle(w, h, 2.1, 20))], FACE, DEEP, "plastic", plug);
  for (const [w, h] of SCREWS) {
    hollow(w, h, -FACE, -0.04, 2.3, 1, "plastic", plug);
    hollow(w, h, 0.04, FACE, 2.3, 1.4, "plastic", plug);
    add(p.screw(q(w, FACE, h), [0, -1, 0], { headR: 1.9, headH: 1.1, shankR: 0.95, length: 17, pitch: 1.1 }), plug);
  }
  add([[-3.9, 5.7], [3.9, 5.7], [-3.9, 15.3], [3.9, 15.3]].map(([w, h]) => p.box(q(w, (-FACE - 7.8) / 2, h), [1.4, FACE - 7.8, 1.4], "plastic")), plug);
  add([[-11.2, -9.6], [11.2, -9.6], [-11.2, 2.6], [11.2, 2.6]].map(([w, h]) => p.box(q(w, (BOARD + 1.6 + FACE) / 2, h), [2, FACE - BOARD - 1.6, 2.2], "plastic")), plug);

  const RIBS = 12, pitch = BLOCK.sleeve / RIBS, low = -BLOCK.high / 2;
  add([p.cone(q(0, 0, low + 1.85), "z", [NECK - 0.1, NECK - 0.1], 3.7, "rubber", { inner: 3.5 }), p.cone(q(0, 0, low + 4.7), "z", [6.4, 6.4], 2, "rubber", { inner: 3.5 })], plug);
  for (let i = 0; i < RIBS; i++) {
    const r = 6.45 - (2.35 * (i + 0.5)) / RIBS, h = low - pitch * i;
    add([p.cone(q(0, 0, h - 0.6), "z", [r - 0.08, r + 0.08], 1.2, "rubber", { inner: 3.5 }), p.cone(q(0, 0, h - (1.2 + pitch) / 2), "z", [r - 0.55, r - 0.55], pitch - 1.2, "rubber", { inner: 3.5 })], plug);
  }

  for (const s of sides) {
    const tall = s < 0 ? 7.92 : 6.35, tip = DEEP + 15.6, back = 7.6, cut = 1.3;
    const blade = [[back, BLADES - tall / 2], [tip - cut, BLADES - tall / 2], [tip, BLADES - tall / 2 + cut], [tip, BLADES + tall / 2 - cut], [tip - cut, BLADES + tall / 2], [back, BLADES + tall / 2]];
    add(p.outline([blade, circle(DEEP + 11.9, BLADES, 1.6, 20)].map((loop) => loop.map(edge)), 1.5, "brass", { view: "front", z: X + s * APART, smooth: false }), blades);
    add([p.box(q(s * (APART + 0.8), 7.2, BLADES), [6.4, 0.8, 7.6], "brass"), p.cyl(q(s * APART, 6.275, BLADES), "y", 2, 1.05, "copper")], blades);
    const arm = [[7.3, -8.6], [7.3, -4.4], [5, -1.4], [4.55, 5], [4.55, 12.9]].map(([d, h]) => q(s * APART, d, h));
    add([p.strip(arm, "x", 4.2, 0.4, "copper"), p.strip([q(s * APART, 7.1, -8.75), q(s * APART, 4, -8.75)], "x", 2.6, 0.4, "copper"), p.cyl(q(s * APART, 5.25, BLADES), "y", 1.9, 1, "copper"), p.tube(q(s * APART, 8.15, -6.4), "y", 1.4, 0.8, 2.4, "brass"), p.sphere(q(s * APART, 3.9, -8.2), 1, "solder", { density: 0.5 })], trip);
  }

  const c = RESET;
  for (const [a, b] of [[-7.8, -6.9], [1.6, 2.5]]) plate([rect(0, c, 9, 11.6), circle(0, c, 1.95, 20)], a, b, "steel", trip);
  add(p.box(q(0, -2.65, c + 6.25), [9, 10.3, 0.9], "steel"), trip);
  hollow(0, c, -6.9, 1.6, 2.6, 1.85, "nylon", trip);
  for (const d of [-6.5, 1.2]) hollow(0, c, d - 0.4, d + 0.4, 5.9, 2.6, "nylon", trip);
  for (let i = 0; i < 5; i++) hollow(0, c, -6.05, 0.75, 3.25 + 0.58 * i, 2.72 + 0.58 * i, "copper", trip, { density: 0.7 });
  round(0, c, -8.4, 3.35, 1.7, "steel", trip);
  add(p.box(q(0, 3.8, c), [17.4, 1.1, 2.2], "nylon"), trip);

  across([[-17.64, 0], [-17.64, 3.65], [-10.1, 3.65], [-10.1, 4.5], [-9.4, 4.5], [-9.4, 2.75], [-16.64, 2.75], [-16.64, 0]], "plastic", 0, c, trip);
  round(0, c, -16.64, -8.4, 1.5, "nylon", trip);
  add(p.coil(q(0, -12.2, c), "y", 2.2, 8.4, 8, 0.2, "steel"), trip);
  across([[-15.86, 0], [-15.86, 2.355], [-10.1, 2.355], [-10.1, 3.2], [-9.4, 3.2], [-9.4, 1.6], [-15.06, 1.6], [-15.06, 0]], "plastic", 0, TEST, trip);
  round(0, TEST, -15.06, -4.65, 0.75, "nylon", trip);
  add(p.coil(q(0, -9.85, TEST), "y", 1.2, 10, 11, 0.13, "steel"), trip);
  add([p.strip([[7.375, 3.5], [7.375, 2], [2, 2.7], [-4.4, 1.7], [-4.5, -1.9]].map(([d, h]) => q(0, d, h)), "x", 2.6, 0.25, "copper"), p.cyl(q(0, 2.85, TEST), "y", 0.45, 12.9, "brass")], trip);

  const inset = 13.2, bed = [...span(-20.06, 0, 6).map((a) => [inset * Math.cos(a * D), -HALF + inset * Math.sin(a * D)]), [inset, 4.2], [-inset, 4.2], ...span(180, 200.06, 6).map((a) => [inset * Math.cos(a * D), -HALF + inset * Math.sin(a * D)])];
  plate([bed, ...sides.map((s) => circle(s * APART, -6.4, 1.42, 16))], BOARD, BOARD + 1.6, "pcb", leak);
  const track = (points, d) => add(p.wire(points.map(([w, h]) => q(w, d, h)), 0.3, "copper", { density: 0.12 }), leak), BACK = BOARD + 1.62, FRONT = BOARD - 0.02;
  for (const s of sides) { track([[s * 6.35, -4.6], [s * 6.35, -1.5], [s * 9.8, 1.4], [s * 12.2, 1.4]], BACK); track([[s * 1.5, -11], [s * 1.5, -8.2], [s * 2.4, -7.2]], FRONT); track([[s * 2.4, -2.4], [s * 3.4, -0.6], [s * 3.4, 3.2]], BACK); track([[s * 11, -9.3], [s * 8.2, -11.6], [s * 3.2, -12.8]], BACK); track([[s * 10.2, -13.2], [s * 4.6, -13.9], [s * 1.5, -13.2]], FRONT); }

  add([p.tube(q(0, 0, -13.4), "z", 5.7, 3.7, 4.8, "ferrite"), p.tube(q(0, 0, -13.4), "z", 6.5, 6.1, 6.4, "nylon"), p.tube(q(0, 0, -13.4), "z", 3.3, 2.9, 6.4, "nylon"), ...sides.map((s) => p.tube(q(0, 0, -13.4 + s * 2.98), "z", 6.1, 3.3, 0.44, "nylon"))], leak);
  add(p.array("z", 44, [p.wire([[5.82, 0, -2.52], [5.82, 0, 2.52], [3.58, 0, 2.52], [3.58, 0, -2.52], [5.82, 0, -2.52]].map(([w, d, h]) => q(w, d, h - 13.4)), 0.11, "copper")], "copper", { at: q(0, 0, -13.4) }), leak);
  for (const [w, h] of [[-1.5, -11], [1.5, -11], [0, -15.4]]) add(p.cyl(q(w, 7.8, h), "y", 0.32, 3, "copper"), leak);

  const legs = (list, r = 0.28) => add(list.map((points) => p.wire(points.map((v) => q(...v)), r, "copper")), leak);
  add(p.capacitor(q(-11, 4.95, -3.1), "z", 2.4, 10.4), leak);
  legs(sides.map((s) => [[-11 + s, 4.95, -8.3], [-11 + s, 4.95, -9.2], [-11 + s, 9.4, -9.2]]));
  add(p.cyl(q(11, 3.85, -2.2), "x", 3.4, 3.2, "zinc", { density: 0.75 }), leak);
  legs(sides.map((s) => [[11 + s * 0.9, 6.6, -2.2 + s * 2.4], [11 + s * 0.9, 9.4, -2.2 + s * 2.4]]));
  add([p.box(q(10.6, 5, -10.2), [3, 4.9, 5.6], "plastic"), p.box(q(10.6, 5.1, -10.2), [2, 3.9, 4.6], "polyester", { density: 1.3 }), ...sides.map((s) => p.box(q(10.6, 5.1, -10.2 + s * 2.35), [2, 3.9, 0.12], "zinc"))], leak);
  legs(sides.map((s) => [[10.6, 7.2, -10.2 + s * 2], [10.6, 9.4, -10.2 + s * 2]]));
  add([p.cyl(q(-10.2, 5.1, -12.3), "z", 2.25, 4.5, "plastic"), p.box(q(-10.2, 5.4, -12.3), [1.6, 0.4, 1.6], "copper"), p.box(q(-10.2, 5.1, -12.3), [1.2, 0.2, 1.2], "silicon")], leak);
  legs([-1.27, 0, 1.27].map((w) => [[-10.2 + w, 5.4, -14.3], [-10.2 + w, 5.4, -14.8], [-10.2 + w, 9.3, -14.8]]), 0.22);
  add([p.box(q(0, BOARD - 0.9, -4.9), [4.9, 1.4, 3.9], "plastic"), p.box(q(0, BOARD - 0.9, -4.9), [2.2, 0.3, 1.8], "silicon"), p.box(q(0, BOARD - 0.65, -4.9), [3, 0.15, 2.4], "copper"), ...sides.flatMap((s) => [-1.905, -0.635, 0.635, 1.905].map((w) => p.box(q(w, BOARD - 0.1, -4.9 + s * 2.5), [0.42, 0.2, 1.1], "copper")))], leak);
  for (const [w, h] of [[-9.4, -1.2], [-6.4, 2.6], [-2.6, -9.6], [2.6, -9.6], [5.2, 2.6], [9, -4.2], [-4.4, -12], [4.4, -12], [0, 1.6], [-9.2, 3], [9.4, 3], [0, -14]]) add(p.smd(q(w, BOARD + 1.6 + 0.25, h), [2, 0.5, 1.25]), leak);

  const lead = (points, r, sheath, insulation, part) => add(p.wire(points.map((v) => q(...v)), r, "copper", { sheath: { r: sheath, material: insulation }, smooth: true, limp: true }), part);
  for (const s of sides) {
    lead([[s * 9.7, 6.7, 8.2], [s * 10.3, 5.5, 6.9], [s * 10.7, 5.2, 5.2], [s * 10.6, 6.2, 3.7], [s * 10.4, 7.5, 3.3]], 0.25, 0.55, "pvc", leak);
    lead([[s * 2.3, 0.4, c - 5], [s * 2.5, 0.7, 4.1], [s * 2.8, 3, 3.7], [s * 3.3, 5.6, 3.5], [s * 3.4, 7.5, 3.1]], 0.12, 0.24, "ptfe", trip);
  }

  return { q, core: (k) => [[-k * 0.92, k * 0.92, -21], [-k * 0.92, k * 0.92, -17], [-k * 0.92, k * 0.92, -10], [-k * 2.4, 0.7, -8.3], [-k * 4.6, 2.4, -7.7], [-k * 6.35, 3.8, -8.1]].map((v) => q(...v)), top: Z + low + 6.7 };
}
