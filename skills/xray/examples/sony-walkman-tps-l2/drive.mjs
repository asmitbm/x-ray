import * as p from "../../kit/parts.mjs";
import { plateY, plateX, rect, rounded, disc, block, rodY, ringY, rodZ, toothed, pan, clip } from "./shapes.mjs";
import { CAPSTAN, REVERSE, POSTS, GEARPLATE } from "./chassis.mjs";
import { HUB } from "./case.mjs";

export const MOTOR = { x: -35.58, y: 5.8, r: 7.12, z0: 24.7, z1: 63.8, belt: 22.6 };
export const MIDDLE = [-27.5, 8.7], THIRD = [-35.88, 13.0], SECOND = [-33.0, 5.2], IDLER = [-21.9, 4.7], FAST_A = [-10.9, 0.3], FAST_B = [-2.2, -1.5], TYRE = [1.17, 7.07], SUPPLY_B = [-13.25, -14.17];
export const MODULE = 0.3;
export const TEETH = { take: 60, supplyA: 40, supplyB: 60, fastA: 26, fastB: 32, third: 44, second: 30, primary: 13, pinion: 11, tyre: 29, small: 18 };
const tip = (n) => (MODULE * (n + 2)) / 2;
const RAD = Math.PI / 180;

const turnY = ([x, z], loop, material, extra = {}) => p.turned("y", loop, material, { at: [x, 0, z], ...extra });
const around = ([x, z], y, r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [x + r * Math.cos(a), y, z + r * Math.sin(a)]; });

function outerTangent(a, ra, b, rb, side) {
  const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz), base = Math.atan2(dz, dx), t = base + side * Math.acos((ra - rb) / d);
  return [[a[0] + ra * Math.cos(t), a[1] + ra * Math.sin(t)], [b[0] + rb * Math.cos(t), b[1] + rb * Math.sin(t)], t];
}
function innerTangent(a, ra, b, rb, side) {
  const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz), base = Math.atan2(dz, dx), t = base + side * Math.acos((ra + rb) / d);
  return [[a[0] + ra * Math.cos(t), a[1] + ra * Math.sin(t)], [b[0] - rb * Math.cos(t), b[1] - rb * Math.sin(t)], t];
}

export function drive(made) {
  motor(made); fly(made); reels(made); train(made); levers(made);
}

function motor({ M, part }) {
  const { motor, magnets, armature, motorMount } = part, { x, y, r, z0, z1 } = MOTOR, c = (z) => [x, y, z], add = (q, to) => (Array.isArray(q) ? M.many(q, to) : M.add(q, to));
  const ring = (R, inner, a, b, material, to, extra) => add(p.tube(c((a + b) / 2), "z", R, inner, Math.abs(b - a), material, extra), to);
  const solid = (R, a, b, material, to, extra) => add(rodZ(x, y, R, a, b, material, extra), to);
  ring(r, r - 0.55, z0 + 3.9, z1 - 0.6, "steel", motor);
  ring(r - 0.55, r - 1.0, z0 + 4.6, z1 - 3.4, "steel", motor);
  ring(r, r - 0.7, z0, z0 + 3.9, "steel", motor);
  ring(r - 0.7, 5.4, z0 + 0.3, z0 + 0.9, "steel", motor);
  ring(5.4, 2.6, z0 + 0.6, z0 + 1.6, "plastic", motor);
  ring(2.6, 0.8, z0 + 0.4, z0 + 2.9, "brass", motor);
  ring(r - 0.28, 6.2, z1 - 0.6, z1, "brass", motor);
  ring(6.2, 1.7, z1 - 1.6, z1 - 0.5, "plastic", motor);
  ring(2.7, 0.8, z1 - 3.6, z1 - 1.6, "brass", motor);
  ring(2.7, 1.6, z1 - 0.5, z1 - 0.25, "nylon", motor);
  solid(1.6, z1 - 1.6, z1 - 0.2, "plastic", motor);
  solid(0.75, 20.55, z1 - 1.8, "steel", armature);
  add(p.turned("z", [[20.6, 0.76], [20.6, 2.05], [21.9, 2.05], [22.0, 1.35], [23.2, 1.35], [23.3, 2.05], [24.4, 2.05], [24.4, 0.76]], "brass", { at: [x, y, 0] }), armature);
  for (const [a, b] of [[25, 155], [205, 335]]) add(p.cone(c(43.6), "z", [6.05, 6.05], 19.5, "ferrite", { inner: 4.85, arc: [a, b] }), magnets);
  ring(5.7, 3.6, 57.3, 58.7, "ferrite", magnets);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * Math.PI; if (i % 2) add({ ...p.cone(c(59.15), "z", [5.7, 5.7], 0.3, "copper", { inner: 4.4, arc: [(i / 24) * 360, ((i + 1) / 24) * 360] }), density: 0.6 }, armature); }
  ring(3.58, 0.75, 57.5, 58.5, "nylon", armature);
  ring(6.1, 1.4, 59.32, 59.62, "fr1", armature);
  ring(1.9, 0.75, 35.0, 52.0, "steel", armature);
  for (const a of [90, 210, 330]) {
    const u = [Math.cos(a * RAD), Math.sin(a * RAD), 0], v = [-u[1], u[0], 0], at = (d, s, z) => [x + u[0] * d + v[0] * s, y + u[1] * d + v[1] * s, z];
    add(p.box(at(2.7, 0, 43.5), [2.4, 1.3, 17], "steel", { u, v }), armature);
    add(p.cone(c(43.5), "z", [4.6, 4.6], 17, "steel", { inner: 3.75, arc: arcAbout(u, 50) }), armature);
    for (const s of [-1, 1]) add(p.box(at(2.75, s * 1.15, 43.5), [1.7, 0.95, 17.6], "copper", { u, v, density: 0.72 }), armature);
    for (const z of [34.0, 53.0]) add(p.box(at(2.75, 0, z), [1.7, 3.2, 1.7], "copper", { u, v, density: 0.72 }), armature);
  }
  for (const a of [30, 150, 270]) add(p.cone(c(30.6), "z", [1.75, 1.75], 4.2, "copper", { inner: 1.25, arc: [a + 4, a + 116] }), armature);
  ring(1.25, 0.75, 28.6, 33.0, "nylon", armature);
  for (const s of [-1, 1]) add(p.strip([[x + s * 5.4, y + 3.2, 30.4], [x + s * 3.0, y + 1.6, 30.4], [x + s * 1.9, y, 30.4], [x + s * 2.4, y - 2.0, 30.4]], "z", 1.5, 0.12, "copper", { smooth: true }), motor);
  ring(5.9, 2.0, 27.4, 28.2, "fr1", motor);
  for (const s of [-1, 1]) add(rodZ(x + s * 5.3, y + 3.2, 0.5, 27.4, 31.2, "brass"), motor);
  const plate = [[-1.9, 63.8], [9.6, 63.8], [9.6, 26.0], [2.5, 26.0], [2.5, 21.3], [-1.9, 21.3], [-1.9, 31.2], [1.0, 31.2], [1.0, 33.9], [2.9, 35.0], [2.9, 57.7], [-1.9, 57.7]];
  add(plateX([plate, ...[61.6, 23.9].map((z) => rounded(-0.95, z - 0.85, 0.65, z + 0.85, 0.75))], -43.12, -42.72, "steel"), motorMount);
  for (const z of [61.6, 23.9]) M.many(pan([-43.12, -0.15, z], [1, 0, 0], { d: 1.4, length: 1.9, headR: 1.2, headH: 0.3 }), motorMount);
}
const arcAbout = (u, half) => { const mid = (Math.atan2(u[0], u[1]) * 180) / Math.PI, m = p.box ? mid : 0; return [m - half, m + half]; };

function fly({ M, part }) {
  const { flywheel, capstan, sleeve, thrust, reverse, belts } = part, add = (q, to) => (Array.isArray(q) ? M.many(q, to) : M.add(q, to)), [cx, cz] = CAPSTAN;
  add(turnY(CAPSTAN, [[4.6, 1.0], [11.9, 1.0], [11.9, 4.9], [11.35, 4.9], [11.15, 3.6], [9.95, 3.6], [9.75, 4.9], [9.4, 12.6], [9.0, 12.6], [8.85, 11.3], [7.35, 11.3], [7.2, 12.4], [2.4, 12.4], [2.4, 8.3], [6.0, 8.3], [6.0, 3.3], [4.6, 3.3]], "brass"), flywheel);
  add(rodY(cx, cz, 1.0, -11.35, 12.0, "steel"), capstan);
  add(p.cone([cx, -11.45, cz], "y", [0.75, 1.0], 0.2, "steel"), capstan);
  add(ringY(cx, cz, 2.0, 1.02, 4.35, 4.58, "nylon"), capstan);
  add(turnY(CAPSTAN, [[-4.9, 1.03], [-4.9, 1.8], [-3.2, 1.8], [-3.2, 2.0], [0.9, 2.0], [0.9, 2.9], [1.9, 2.9], [1.9, 6.2], [2.75, 6.2], [2.75, 3.0], [4.3, 3.0], [4.3, 1.03]], "brass"), sleeve);
  for (const a of [95, 215, 335]) M.many(pan([cx + 4.55 * Math.cos(a * RAD), 2.75, cz + 4.55 * Math.sin(a * RAD)], [0, -1, 0], { d: 1.4, length: 2.6, headR: 1.2, headH: 0.6 }), sleeve);

  const T = [12.2, 13.0], P = [10.12, 10.78];
  const blade = [[-0.4, 11.7], [-0.4, 13.2], [0.4, 14.2], [-0.4, 15.4], [-0.4, 16.6], [11, 19.6], [16.7, 19.6], [16.7, 21.2], [21.4, 21.2], [21.4, 19.6], [22.5, 18.2], [22.5, 13], [21.3, 10.2], [16.6, 10.2], [16.6, 11.6]];
  add(plateY([blade, disc(4, 14.1, 0.65, 14), disc(18.2, 15.5, 1.4, 18)], ...T, "steel"), thrust);
  const ramp = (x0, x1, z0, z1, y0, y1) => { const dz = z1 - z0, dy = y1 - y0, l = Math.hypot(dz, dy); return p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, l + 0.5, 0.8], "steel", { u: [1, 0, 0], v: [0, dy / l, dz / l], snug: true }); };
  add(ramp(16.7, 21.4, 21.2, 23.2, 12.6, 10.45), thrust);
  add(ramp(16.6, 21.3, 10.3, 8.5, 12.6, 10.45), thrust);
  add(plateY([[16.5, 31.5], [16.5, 30.2], [17.3, 29.8], [17.3, 28.9], [16.5, 28.3], [16.7, 23.0], [23.6, 23.0], [23.6, 9.8], [21.3, 9.8], [21.3, 9.0], [16.6, 9.0], [16.2, 2.75], [20.0, 2.75], [20.4, 6.9], [29.8, 6.75], [29.9, 18.8], [27.4, 18.9], [27.3, 23.3], [24.6, 23.3], [24.6, 31.5]], ...P, "steel"), thrust);
  add(block(16.72, 17.4, 8.7, 10.2, 28.7, 30.0, "steel"), thrust);
  add(plateY([rect(20.0, 31.2, 24.6, 36.4), disc(...POSTS.fwd, 0.75, 14)], 9.02, 9.7, "steel"), thrust);
  add(block(20.4, 24.6, 9.02, 10.78, 30.9, 31.5, "steel"), thrust);
  add(block(24.2, 24.9, 9.7, 12.6, 25.4, 36.4, "steel"), thrust);
  add(block(16.2, 20.0, 1.92, 10.78, 1.95, 2.75, "steel"), thrust);
  add(plateY([[[16.2, 2.7], [16.2, -1.2], [16.9, -2.5], [18.1, -3.0], [19.3, -2.5], [20.0, -1.2], [20.0, 2.7]], disc(18.0, -1.0, 0.72, 12)], 1.92, 2.7, "steel"), thrust);
  M.many(pan([18.0, 2.7, -1.0], [0, -1, 0], { d: 1.4, length: 1.8, headR: 1.2, headH: 0.6 }), thrust);
  M.many(pan([POSTS.fwd[0], 9.7, POSTS.fwd[1]], [0, -1, 0], { d: 1.4, length: 2.2, headR: 1.2, headH: 0.6 }), thrust);
  add(rodY(18.2, 15.6, 1.4, 12.02, 13.25, "brass"), thrust);
  add({ ...p.box([18.2, 13.12, 15.6], [2.4, 0.3, 0.4], "brass", { u: [0.2, 0, 0.98], v: [0, 1, 0] }), density: -1 }, thrust);
  add(p.strip([[24.4, 10.8, 12.4], [24.4, 13.1, 12.2], [28.3, 13.1, 11.2], [28.3, 10.8, 10.8]], "z", 1.6, 0.35, "steel"), thrust);

  add(turnY(REVERSE, [[2.9, 1.1], [9.4, 1.1], [9.4, 4.75], [8.85, 4.75], [8.75, 4.0], [7.5, 4.0], [7.4, 4.85], [3.3, 4.85], [2.9, 4.4]], "brass"), reverse);
  add(rodY(...REVERSE, 1.05, -0.8, 9.6, "steel"), reverse);
  add(ringY(...REVERSE, 2.3, 1.1, 9.42, 9.9, "nylon"), reverse);
  add(ringY(...REVERSE, 2.55, 1.08, -2.6, 2.85, "nylon"), reverse);
  add(plateY(rounded(-2.2, 11.7, 2.6, 16.7, 1.2), 9.55, 12.2, "nylon"), reverse);

  const F = 11.9, Y = 8.1, R = 4.6, bx = MOTOR.x, by = MOTOR.y, bz = MOTOR.belt, br = 1.95;
  const top = outerTangent([bx, bz], 0.001, CAPSTAN, F, 1), cross = innerTangent(CAPSTAN, F, REVERSE, R, 1), back = outerTangent(REVERSE, R, [bx, bz], 0.001, -1);
  const wrap = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const from = Math.atan2(top[1][1] - cz, top[1][0] - cx), to = Math.atan2(cross[0][1] - cz, cross[0][0] - cx), sweep = -wrap(from - to);
  const a0 = Math.atan2(cross[1][1] - REVERSE[1], cross[1][0] - REVERSE[0]), a1 = Math.atan2(back[0][1] - REVERSE[1], back[0][0] - REVERSE[0]);
  const loop = [
    ...Array.from({ length: 9 }, (_, i) => { const a = -Math.PI / 2 - (i / 8) * Math.PI; return [bx + br * Math.cos(a), by + br * Math.sin(a), bz]; }),
    [(bx + top[1][0]) / 2, (by + br + Y) / 2, (bz + top[1][1]) / 2],
    ...around(CAPSTAN, Y, F, from, from + sweep, 30),
    ...around(REVERSE, Y, R, a0, a0 + wrap(a1 - a0), 8),
    [(bx + back[0][0]) / 2, (by - br + Y) / 2, (bz + back[0][1]) / 2],
    [bx, by - br, bz],
  ];
  add(p.wire(loop, 0.58, "rubber"), belts);
  const h = 4.2, m = 7.65, YB = 10.55, up = outerTangent(CAPSTAN, h, MIDDLE, m, -1), low = outerTangent(CAPSTAN, h, MIDDLE, m, 1);
  const g0 = up[2], g1 = low[2], turnF = around(CAPSTAN, YB, h, g1, g1 + wrap(g0 - g1), 16), turnM = around(MIDDLE, YB, m, g0, g0 + wrap(g1 - g0), 24);
  add(p.wire([...turnF, ...turnM, turnF[0]], 0.55, "rubber"), belts);
}

function reels({ M, part }) {
  const { spindles, takeup } = part, add = (q, to) => (Array.isArray(q) ? M.many(q, to) : M.add(q, to));
  for (const z of [HUB.up, HUB.down]) {
    const at = [HUB.x, z], rear = z === HUB.up ? 12.6 : 3.9;
    add(rodY(HUB.x, z, 0.85, -12.2, rear, "steel"), spindles);
    add(turnY(at, [[-5.6, 0.86], [-5.6, 2.2], [-5.0, 2.4], [-5.0, 4.1], [-4.4, 5.1], [-3.0, 5.1], [-2.85, 2.6], [-1.95, 2.25], [-1.95, 0.86]], "brass"), spindles);
    add(ringY(HUB.x, z, 2.26, 0.88, -1.93, -0.62, "brass"), spindles);
    add(turnY(at, [[-12.7, 0.86], [-12.7, 1.75], [-12.45, 1.95], [-9.7, 3.6], [-5.65, 3.6], [-5.65, 2.5], [-9.0, 2.5], [-10.6, 1.6], [-10.6, 0.86]], "plastic", { density: 1.05 }), spindles);
    for (const a of [80, 200, 320]) { const u = [Math.cos(a * RAD), 0, Math.sin(a * RAD)]; add(p.box([HUB.x + u[0] * 3.85, -7.9, z + u[2] * 3.85], [0.9, 4.2, 0.85], "plastic", { u, v: [0, 1, 0], snug: true }), spindles); add(p.box([HUB.x + u[0] * 1.6, -11.0, z + u[2] * 1.6], [1.4, 2.8, 0.7], "nylon", { u, v: [0, 1, 0], snug: true }), spindles); }
  }
  M.mark("spindle.up", [HUB.x, 0, HUB.up]); M.mark("spindle.down", [HUB.x, 0, HUB.down]);
  const at = [HUB.x, HUB.up];
  M.many(toothed(...at, tip(TEETH.take), TEETH.take, 1.75, 2.85, "nylon", { bore: 0.95 }), takeup);
  add(turnY(at, [[2.85, 0.95], [2.85, 8.2], [6.6, 8.2], [6.6, 7.2], [3.6, 7.2], [3.6, 0.95]], "nylon"), takeup);
  add(ringY(...at, 6.9, 2.6, 3.65, 4.1, "polyester", { density: 0.6 }), takeup);
  add(ringY(...at, 6.9, 0.95, 4.1, 5.0, "nylon"), takeup);
  add(p.coil([at[0], 6.0, at[1]], "y", 1.7, 1.9, 4, 0.16, "steel"), takeup);
  add(turnY(at, [[7.0, 0.95], [7.0, 3.05], [12.3, 3.05], [12.3, 0.95]], "nylon"), takeup);
}

function train({ M, part }) {
  const { middle, stopGears, idler, fastGears, fastPulley, shafts } = part, add = (q, to) => (Array.isArray(q) ? M.many(q, to) : M.add(q, to)), many = (q, to) => M.many(q, to), base = GEARPLATE[1];
  const washer = ([x, z], y, r = 1.6, t = 0.25, inner = 0.65) => add(ringY(x, z, r, inner, y, y + t, "nylon"), shafts);
  const pin = ([x, z], r, top, foot = base) => add(rodY(x, z, r, foot, top, "steel"), shafts);
  add(turnY(MIDDLE, [[3.0, 0.85], [3.0, 2.35], [4.25, 2.35], [4.25, 3.4], [9.3, 3.4], [9.3, 8.08], [9.7, 8.08], [9.95, 7.1], [11.0, 7.1], [11.05, 8.08], [11.35, 8.08], [11.35, 6.9], [10.3, 6.4], [10.3, 0.85]], "nylon"), middle);
  many(toothed(...MIDDLE, tip(TEETH.primary), TEETH.primary, 0.2, 3.0, "nylon", { bore: 0.85, depth: 0.6 }), middle);
  pin(MIDDLE, 0.8, 12.67); washer(MIDDLE, -0.15, 1.8, 0.3, 0.85); washer(MIDDLE, 10.35, 2.0, 0.25, 0.85); add(clip(...MIDDLE, 1.7, 0.6, 11.4, 11.85, 2.2), shafts);
  many(toothed(...SECOND, tip(TEETH.second), TEETH.second, 0.25, 1.15, "nylon", { bore: 0.65, phase: 4 }), stopGears);
  many(toothed(...SECOND, tip(TEETH.pinion), TEETH.pinion, 1.15, 4.0, "nylon", { bore: 0.65, depth: 0.55 }), stopGears);
  pin(SECOND, 0.6, 5.29); washer(SECOND, 4.05, 1.75); washer(SECOND, -0.2, 1.7, 0.4);
  many(toothed(...THIRD, tip(TEETH.third), TEETH.third, 2.75, 3.95, "nylon", { bore: 0.65, phase: 2 }), stopGears);
  add(ringY(...THIRD, 1.8, 0.65, 1.5, 2.75, "nylon"), stopGears);
  add(plateY([Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 2 * Math.PI; return [THIRD[0] - 3.2 + 2.3 * Math.cos(a), THIRD[1] - 0.2 + 3.3 * Math.sin(a)]; }), Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * Math.PI; return [THIRD[0] - 3.2 + 1.3 * Math.cos(a), THIRD[1] - 0.2 + 2.2 * Math.sin(a)]; })], 3.95, 5.2, "nylon"), stopGears);
  pin(THIRD, 0.6, 8.26); washer(THIRD, 5.25, 1.8, 0.3); add(ringY(...THIRD, 1.6, 0.65, -0.9, 1.45, "nylon"), shafts);
  add(plateY([[[-35.1, 19.5], [-35.1, 18.4], [-29.8, 18.0], [-29.3, 17.0], [-25.4, 17.0], [-24.4, 18.0], [-24.4, 19.3], [-26.2, 20.1], [-25.8, 22.4], [-26.5, 23.9], [-27.8, 23.9], [-28.1, 22.2], [-29.4, 20.1]], disc(-26.6, 18.5, 0.6, 12)], 5.6, 6.9, "nylon"), stopGears);
  add(p.strip([[-24.2, 7.1, 16.6], [-19.4, 7.1, 12.6]], "z", 0.9, 0.45, "steel"), stopGears);
  add(rodY(-26.6, 18.5, 0.58, base, 8.3, "steel"), shafts); add(ringY(-26.6, 18.5, 1.3, 0.6, -0.7, 5.6, "nylon"), stopGears);
  add(plateY([[[-20.4, 11.0], [-20.0, 12.4], [-16.4, 15.6], [-13.2, 16.7], [-10.6, 15.8], [-9.0, 13.8], [-7.2, 10.9], [-7.7, 9.7], [-9.0, 9.6], [-13.0, 9.3], [-17.0, 10.0]], disc(HUB.x, HUB.up, 3.1, 28)], 8.3, 9.4, "nylon"), stopGears);
  add(rodY(-8.3, 10.8, 0.95, 9.4, 10.6, "nylon"), stopGears);
  add(plateY([[-19.6, 4.6], [-19.3, 7.6], [-18.0, 10.0], [-15.9, 10.2], [-15.2, 8.6], [-16.6, 8.2], [-17.6, 7.2], [-17.2, 6.3], [-18.0, 4.7]], 6.9, 8.25, "nylon"), stopGears);
  add(p.wire([[-10.4, 9.9, 15.9], [-10.1, 9.9, 13.4], [-9.4, 9.9, 10.6], [-8.4, 9.9, 9.7], [-7.4, 9.9, 9.9], [-5.9, 9.9, 11.2]], 0.13, "steel", { smooth: true }), stopGears);

  add(ringY(...IDLER, 3.5, 1.5, 3.7, 6.3, "rubber"), idler);
  add(ringY(...IDLER, 1.5, 0.65, 3.5, 6.5, "nylon"), idler);
  pin(IDLER, 0.6, 7.3, 0.05); washer(IDLER, 6.55, 1.5);
  add(plateY([[[-23.6, 4.9], [-22.9, 6.2], [-21.2, 6.4], [-20.2, 5.2], [-20.7, 1.6], [-20.9, -1.4], [-21.9, -3.0], [-23.6, -2.8], [-24.3, -1.4], [-24.0, 1.6]], disc(-22.6, -1.3, 0.7, 14)], -0.65, 0.05, "steel"), idler);
  add(ringY(-22.6, -1.3, 1.45, 0.65, 0.05, 6.4, "nylon"), idler);
  pin([-22.6, -1.3], 0.6, 7.1); add(clip(-22.6, -1.3, 1.5, 0.55, 6.5, 6.8, 1.0), shafts);
  add(plateY([[[-27.9, 0.0], [-27.2, 3.0], [-25.4, 3.4], [-24.6, 2.2], [-24.8, -1.0], [-26.4, -1.7]], disc(-26.0, 1.4, 0.65, 14)], 2.6, 3.2, "steel"), idler);
  add(block(-28.0, -27.4, -0.6, 3.2, -0.4, 2.6, "steel"), idler);
  add(ringY(-26.0, 1.4, 0.9, 0.62, 0.1, 2.55, "nylon"), idler);
  pin([-26.0, 1.4], 0.6, 4.4); add(clip(-26.0, 1.4, 1.5, 0.55, 3.8, 4.1, 0.4), shafts);
  add(p.coil([-26.0, 1.35, 1.4], "y", 1.35, 2.0, 5, 0.17, "steel"), idler);
  add(p.wire([[-27.3, 1.0, 1.7], [-29.0, 1.0, -0.6], [-30.2, 1.0, -1.0]], 0.16, "steel"), idler);

  many(toothed(...SUPPLY_B, tip(TEETH.supplyB), TEETH.supplyB, -0.5, 0.6, "nylon", { bore: 0.8 }), fastGears);
  pin(SUPPLY_B, 0.75, 5.05); add(p.coil([SUPPLY_B[0], 2.5, SUPPLY_B[1]], "y", 1.75, 3.7, 7, 0.17, "steel"), fastGears); washer(SUPPLY_B, 4.55, 1.95, 0.42, 0.78); washer(SUPPLY_B, -0.88, 2.2, 0.36, 0.78);
  many(toothed(HUB.x, HUB.down, tip(TEETH.supplyA), TEETH.supplyA, -0.5, 0.6, "nylon", { bore: 0.88 }), fastGears);
  add(ringY(HUB.x, HUB.down, 2.0, 0.88, 0.6, 1.1, "nylon"), fastGears);
  many(toothed(...FAST_A, tip(TEETH.fastA), TEETH.fastA, 1.4, 2.6, "nylon", { bore: 0.65 }), fastGears);
  many(toothed(...FAST_A, tip(TEETH.small), TEETH.small, 0.0, 1.4, "nylon", { bore: 0.65 }), fastGears);
  pin(FAST_A, 0.6, 3.6, -0.1); washer(FAST_A, 2.65, 1.9, 0.35);
  many(toothed(...FAST_B, tip(TEETH.fastB), TEETH.fastB, 1.5, 2.5, "nylon", { bore: 0.65 }), fastGears);
  add(ringY(...FAST_B, 1.9, 0.65, 2.5, 4.75, "nylon"), fastGears); add(ringY(...FAST_B, 1.5, 0.65, 0.7, 1.5, "nylon"), fastGears);
  pin(FAST_B, 0.6, 5.83, -0.1); washer(FAST_B, 4.77, 1.6, 0.2); add(clip(...FAST_B, 1.6, 0.6, 5.05, 5.35, 1.4), shafts);
  add(turnY(TYRE, [[2.9, 0.65], [2.9, 4.25], [5.9, 4.25], [6.6, 3.9], [6.6, 3.2], [4.4, 3.0], [4.4, 1.5], [6.6, 1.5], [6.6, 0.65]], "nylon"), fastPulley);
  add(turnY(TYRE, [[2.95, 4.27], [2.95, 5.8], [3.2, 6.05], [5.35, 6.05], [5.6, 5.8], [5.6, 4.27]], "rubber"), fastPulley);
  many(toothed(...TYRE, tip(TEETH.tyre), TEETH.tyre, 1.5, 2.6, "nylon", { bore: 0.65, phase: 6 }), fastPulley);
  add(ringY(...TYRE, 1.6, 0.65, 2.6, 2.9, "nylon"), fastPulley);
  pin(TYRE, 0.6, 7.5, 0.0); washer(TYRE, 6.65, 1.7, 0.25); add(clip(...TYRE, 1.6, 0.5, 6.95, 7.25, 0.2), shafts);
}

function levers({ M, part }) {
  const { fastLevers, releaseLever } = part, add = (q, to) => (Array.isArray(q) ? M.many(q, to) : M.add(q, to));
  add(plateY([[[-4.1, -1.8], [-3.4, -3.3], [-1.6, -3.5], [2.0, -3.3], [3.4, -4.0], [8.4, -4.0], [9.2, -3.2], [9.2, -0.9], [8.2, -0.2], [4.6, 0.4], [3.4, 2.6], [2.9, 8.4], [1.2, 9.0], [-0.5, 8.2], [-1.6, 4.0], [-3.4, 0.0]], rounded(5.2, -2.5, 7.4, -0.9, 0.7), disc(...FAST_B, 0.62, 12), disc(...TYRE, 0.62, 12)], -0.1, 0.55, "steel"), fastLevers);
  add(rodY(4.0, -1.8, 0.95, 0.55, 1.2, "steel"), fastLevers);
  add(rodY(-1.2, 46.4, 0.5, -0.12, 1.2, "steel"), fastLevers);
  add(plateY([[[-13.4, 0.8], [-12.6, 2.4], [-10.6, 2.6], [-5.4, 3.0], [-5.0, 1.4], [-8.9, -1.2], [-11.6, -1.6], [-13.2, -0.6]], disc(...FAST_A, 0.62, 12)], -0.72, -0.12, "steel"), fastLevers);
  add(p.coil([-6.3, 0.35, 3.6], [0.35, 0, 0.94], 0.85, 4.6, 9, 0.15, "steel"), fastLevers);
  add(plateY([[[-2.9, 57.2], [-1.6, 58.6], [0.0, 57.6], [0.4, 53.0], [-0.4, 47.0], [0.6, 41.0], [0.2, 36.0], [1.4, 28.5], [2.6, 24.0], [2.95, 20.0], [2.95, 9.6], [4.6, 8.0], [6.3, 6.4], [6.3, -3.6], [5.8, -20.2], [3.7, -20.2], [3.7, -13.0], [3.2, -5.8], [2.4, -2.0], [2.2, 3.4], [0.6, 8.6], [-2.0, 11.6], [-3.3, 15.4], [-3.3, 20.6], [-1.6, 24.6], [-1.4, 28.5], [-2.4, 36.0], [-2.0, 41.0], [-2.8, 47.0], [-2.6, 52.4]], disc(...REVERSE, 2.62, 24), disc(-1.3, 56.6, 0.7, 12)], -0.7, -0.12, "steel"), fastLevers);
  add(plateY([[-25.35, 18.0], [-24.0, 16.0], [-21.9, 16.0], [-20.1, 20.0], [-19.8, 21.3], [-20.9, 22.4], [-22.4, 21.7], [-22.9, 20.1], [-25.35, 19.2]], 3.0, 3.6, "steel"), fastLevers);
  const [x, z] = POSTS.release;
  add(ringY(x, z, 1.62, 1.27, -0.35, 10.55, "nylon"), releaseLever);
  add(plateY([[[x - 1.6, z - 1.2], [x + 1.2, z - 1.8], [x + 9.6, z + 0.2], [x + 10.4, z + 1.4], [x + 9.4, z + 2.2], [x + 1.4, z + 1.8], [x - 1.6, z + 4.6], [x - 3.2, z + 7.2], [x - 4.8, z + 6.6], [x - 4.6, z + 4.4], [x - 2.4, z + 0.8]], disc(x, z, 1.3, 20)], 2.2, 3.4, "nylon"), releaseLever);
  add(rodY(x - 3.6, z + 5.4, 0.7, 3.4, 7.05, "steel"), releaseLever);
  add(rodY(x - 3.7, z + 6.6, 0.5, 0.8, 2.2, "steel"), releaseLever);
  add(clip(x, z, 2.05, 0.85, 10.62, 11.0, 4.4), releaseLever);
}
