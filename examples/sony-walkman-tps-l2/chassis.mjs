import * as p from "../../kit/parts.mjs";
import { plateY, plateX, plateZ, rect, rounded, disc, slot, block, rodY, ringY, rodX, rodZ, pan, clip, arcOf } from "./shapes.mjs";

const SHEET = "steel";
export const LOW = [-2.75, -1.75], HIGH = [0.9, 1.9], GEARPLATE = [-1.75, -0.9], PANEL = [-3.42, -2.88];
export const POSTS = { ff: [21.76, 61.0], rew: [21.7, 50.0], fwd: [21.9, 33.6], guide: [17.8, 42.0], servoA: [-5.2, 57.2], servoB: [-5.6, 48.6], lever: [-16.1, 31.4], release: [-20.0, 26.2], front: [21.05, -34.0], hinge: [-39.3, -23.1], stud: [-39.9, -8.7], slideUp: [23.8, 29.4], slideDown: [23.8, -46.8] };
export const PANEL_SCREWS = [[-0.4, 12.8], [-0.3, -29.75], [-32.8, 33.8], [-32.3, -50.6]];
const HX = -13.23;
export const PINS = [[16.38, 5.67], [16.37, -22.37]];
export const CAPSTAN = [18.32, 15.67], REVERSE = [-0.25, 18.35];
export const CELLS = { z: [-42.8, -57.6], y: 5.2, r: 7.1, x0: -37.3, x1: 13.2 };

const arc = (x, z, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [x + r * Math.cos(t), z + r * Math.sin(t)]; });

export function chassis({ M, part }) {
  const { catchSpring, plate, posts, pins, gearPlate, gearScrews, panel, ornament, panelScrews, slideClips } = part;
  const add = (prim, to) => M.add(prim, to), many = (prims, to) => M.many(prims, to);
  const steel = "steel";

  M.mark("pin.up", [PINS[0][0], 0, PINS[0][1]]); M.mark("pin.down", [PINS[1][0], 0, PINS[1][1]]);
  const low = [
    [-41.8, 63.0], [-19, 63.0], [-18, 62.0], [-18, 57.5], [-20.3, 57.5], [-20.3, 38.4], [-19.3, 37.4], [-7.2, 37.4], [-6.2, 38.4], [-6.2, 60.8], [-5.2, 61.8], [4.3, 61.8],
    [4.3, 35], [-1.5, 35], [-1.5, 25.8], [3.5, 25.8], [3.5, 8.9], [0.6, 9.8], [0.2, 5.4], [-3.4, 5.0], [-5.4, 7.4],
    ...arc(-13.23, 13.0, 7.6, 338, 202, 12), [-20.9, 12.1], [-23.7, 11.9], [-25.6, 14.5], [-28.0, 10.5], [-23.5, 9.0], [-23.5, 5.9], [-25.5, 6.1], [-28.6, 3.2], [-27.7, 0.9], [-25.1, 0.9], [-25.1, -6.0], [1.4, -6.0], [3.1, -10.0], [3.1, -21.05], [3.5, -21.05],
    [3.5, -36.4], [-0.2, -36.4], [-0.7, -38.3], [-33.0, -38.3], [-33.0, -39.0], [-40.4, -39.0], [-40.4, -47.95], [12.2, -47.95], [12.2, -51.7], [-38.6, -51.7], [-38.6, -59.4], [-33.4, -59.4], [-31.8, -61.0], [-31.8, -64.4], [-41.8, -64.4],
  ];
  const lowHoles = [
    disc(-13.25, -14.17, 3.9), rounded(-17.6, -35.0, -8.9, -24.0, 3.2, 5), disc(...REVERSE, 2.75), disc(-8.2, 25.4, 2.7), disc(-30.6, 8.6, 1.9), disc(-32.0, 16.2, 2.1), disc(-23.0, 18.4, 2.3), disc(-22, -15.5, 0.8),
    [[-33.1, 0.6], [-35.9, 0.6], [-35.9, -5.7], [-36.9, -5.7], [-36.9, -10.7], [-35.9, -10.7], [-35.9, -16.1], [-33.1, -16.1]], rounded(-36.1, -27.1, -33.4, -19.55, 1.2),
    rounded(-39.6, 31, -36.4, 53.6, 0.8), rounded(-31.2, 21.2, -26.4, 25.0, 0.5), rounded(-36.8, 16.4, -32.8, 19.2, 0.5), [[-41.4, -26.2], [-38.6, -28.0], [-38.0, -36.0], [-41.4, -36.0]],
    disc(HX, 13.0, 5.2, 36), ...PANEL_SCREWS.map(([x, z]) => disc(x, z, 0.72, 12)), disc(-31.5, -1.2, 0.72, 12), disc(-18.6, -23.9, 0.72, 12), disc(-0.04, -8.42, 0.72, 12), disc(-28.0, 53.0, 0.7, 14), disc(-22.6, 61.0, 0.7, 14), disc(-36.6, -49.4, 0.6, 12),
  ];
  add(plateY([low, ...lowHoles], ...LOW, steel), plate);
  const high = [
    [6.9, 61.8], [28.2, 61.8], [28.9, 61.1], [28.9, 57.6], [26.3, 57.3], [26.3, 55.0], [28.9, 54.7], [28.9, 40.0], [29.4, 39.2], [29.4, 7.2], [22.4, 5.8], [22.4, -18.2], [26.6, -19.2], [27.5, -20.1], [27.5, -23.2], [26.9, -23.8], [22.2, -23.8], [22.2, -31.4], [23.6, -32.1], [23.6, -35.9], [22.2, -36.6], [22.2, -38.6], [17.0, -38.6], [17.0, -43.0], [25.4, -43.0], [25.9, -55.1], [14.7, -55.1], [14.7, -52.0], [13.6, -52.0], [13.6, -47.7], [12.2, -46.6], [12.2, -36.3], [6.0, -36.3], [6.0, -21.05], [6.4, -21.05], [6.4, -6.6], [9.4, -6.4], [9.4, 8.6], [6.0, 8.9], [6.0, 25.8], [16.0, 25.8], [16.0, 35.0], [6.9, 35.0],
  ];
  add(plateY([high, disc(...CAPSTAN, 3.0), ...[95, 215, 335].map((a) => disc(CAPSTAN[0] + 4.55 * Math.cos((a * Math.PI) / 180), CAPSTAN[1] + 4.55 * Math.sin((a * Math.PI) / 180), 0.72, 12)), ...PINS.map(([x, z]) => disc(x, z, 1.5, 20)), disc(24.6, 57.6, 0.72, 12), disc(18.0, -1.0, 0.72, 12), disc(17.8, 53.6, 0.72, 12), disc(23.0, -21.5, 0.9, 14), disc(12.4, 49.0, 0.72, 12)], ...HIGH, steel), plate);
  const jog = (x0, y0, x1, y1, z0, z1) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); return p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [l + 0.2, 1.0, Math.abs(z1 - z0)], steel, { u: [dx / l, dy / l, 0], v: [-dy / l, dx / l, 0], snug: true }); };
  for (const [z0, z1, s] of [[35, 61.8, 0.8], [8.9, 25.8, 0], [-36.4, -21.05, 0]]) add(jog(3.5 + s, -2.25, 6.0 + s, 1.4, z0, z1), plate);
  add(jog(12.4, -2.25, 13.9, 1.4, -51.7, -47.95), plate);
  { const dy = LOW[0] - HIGH[0], dz = -3.2, l = Math.hypot(dy, dz); add(p.box([20.3, (LOW[0] + HIGH[1]) / 2, -56.8], [11.2, l + 0.2, 1.0], steel, { u: [1, 0, 0], v: [0, dy / l, dz / l], snug: true }), plate); }
  add(plateY([[[14.4, -58.4], [26.4, -58.4], [27.3, -59.2], [27.3, -63.5], [14.4, -63.5]], disc(17.2, -62.4, 0.7, 12), ...[25.2, 22.9, 20.4].map((x) => disc(x, -61.7, 0.72, 12))], ...LOW, steel), plate);
  add(plateZ([[[1.4, -2.75], [4.4, -2.75], [4.8, 1.75], [1.4, 1.75]], disc(3.3, 0.6, 0.72, 12)], 61.0, 61.85, steel), plate);
  for (const [x, z, top] of [[-4.6, 38.5, 1.3], [-22.4, 44.8, 2.2]]) add(rodY(x, z, 0.55, LOW[1], top, steel), plate);
  const flange = [[-2.75, -64.4], [4.6, -64.4], [4.6, 9.0], [2.4, 9.8], [2.4, 57.5], [1.2, 57.9], [1.2, 63.6], [-2.75, 63.6]];
  add(plateX([flange, ...[55.1, 38.0, -42.2].map((z) => disc(0.1, z, 0.85, 14)), ...[61.6, 23.9].map((z) => disc(-0.15, z, 0.72, 12)), rounded(-1.45, -36.2, 1.35, -26.3, 0.4), disc(0.4, 7.2, 0.7, 12)], -42.7, -41.8, steel), plate);

  const post = ([x, z], y0, steps, bore = 0) => { let y = y0; for (const [to, r] of steps) { add(bore ? ringY(x, z, r, bore, y, to, steel) : rodY(x, z, r, y, to, steel), posts); y = to; } };
  post(POSTS.ff, HIGH[1], [[2.35, 1.9], [9.2, 1.45], [10.0, 1.05], [12.8, 1.45]], 0.55);
  post(POSTS.rew, HIGH[1], [[2.35, 1.9], [9.2, 1.45], [10.0, 1.05], [12.8, 1.45]], 0.72);
  post(POSTS.fwd, HIGH[1], [[2.7, 1.8], [9.0, 1.3]], 0.6);
  post(POSTS.guide, HIGH[1], [[2.35, 1.7], [8.6, 1.2]]);
  post(POSTS.servoA, LOW[1], [[-0.6, 1.9], [3.9, 1.2]], 0.55);
  post(POSTS.servoB, LOW[1], [[-0.6, 1.9], [3.9, 1.2]], 0.55);
  post(POSTS.lever, LOW[1], [[-0.7, 1.7], [7.35, 1.3]], 0.6);
  many(pan([POSTS.lever[0], 7.35, POSTS.lever[1]], [0, -1, 0], { d: 1.4, length: 2.4, headR: 1.3, headH: 0.55 }), posts);
  post(POSTS.release, LOW[1], [[-0.4, 2.0], [10.6, 1.25], [11.0, 0.85], [11.85, 1.25]]);
  post(POSTS.front, HIGH[1], [[3.0, 2.0], [9.5, 1.62], [13.16, 1.3]], 0.72);
  post(POSTS.hinge, LOW[1], [[-1.0, 2.3], [9.5, 1.35]], 0.6);
  post([-11.25, 29.4], LOW[1], [[-1.0, 1.0], [8.7, 0.6]]);
  post(POSTS.stud, LOW[1], [[-0.9, 1.1], [1.6, 0.7]]);
  for (const [x, z] of PINS) {
    add(rodY(x, z, 1.7, HIGH[1], HIGH[1] + 0.35, steel), pins);
    add(rodY(x, z, 2.65, -0.62, HIGH[0], steel), pins);
    add(rodY(x, z, 1.48, -9.2, HIGH[1], steel), pins);
    add(p.cone([x, -10.9, z], "y", [0.18, 1.48], 3.4, steel), pins);
  }

  const gp = [[-37.5, 24.6], [-36.9, 0.2], [-35.5, -3.0], [-25.5, -3.0], [-20.3, -6.3], [-20.3, -34.8], [-6.3, -34.8], [-6.3, -8.4], [-2.3, -8.4], [-1.9, -9.5], [-0.3, -10.3], [1.2, -9.6], [1.8, -8.4], [1.8, 3.2], [-4.4, 5.4], [-4.4, 21.6], [-21.0, 24.6]];
  add(plateY([gp, disc(-34.7, -1.3, 0.95, 16), disc(-13.23, 13.0, 2.3), disc(-13.23, -29.5, 2.3), rounded(-12.4, -5.2, -8.6, -1.0, 0.8), ...[[-0.04, -8.42], [-31.5, -1.2], [-18.6, -23.9]].map(([x, z]) => disc(x, z, 0.75, 14))], ...GEARPLATE, steel), gearPlate);
  for (const [x, z] of [[-0.04, -8.42], [-31.5, -1.2], [-18.6, -23.9]]) many(pan([x, GEARPLATE[1], z], [0, -1, 0], { d: 1.4, length: 1.7, headR: 1.25, headH: 0.55 }), gearScrews);

  const face = [[-42.9, 41.9], [5.0, 41.9], [5.0, 34.1], [25.5, 34.1], [25.5, 32.5], [22.0, 30.5], [22.0, 26.5], [6.0, 23.3], [6.0, -40.0], [21.0, -43.8], [21.0, -49.9], [24.4, -49.9], [24.4, -58.7], [17.6, -59.2], [17.4, -63.5], [2.5, -63.5], [2.5, -58.9], [-25.4, -58.9], [-25.4, -63.5], [-42.9, -63.5]];
  const hub = (z) => disc(-13.23, z, 5.6, 40);
  add(plateY([face, hub(13.0), hub(-29.5), ...PANEL_SCREWS.map(([x, z]) => disc(x, z, 1.25, 16))], ...PANEL, SHEET), panel);
  for (const [z0, z1] of [[-3.3, 16.9], [-31.6, -12.2]]) { add(plateX(rect(-12.4, z0, PANEL[1], z1), -42.95, -42.35, SHEET), panel); add(rodZ(-42.66, -12.45, 0.38, z0, z1, SHEET), panel); add(block(-42.95, -42.2, ...PANEL, z0, z1, SHEET), panel); }
  add(block(5.4, 6.0, PANEL[1], -1.9, -39.4, 23.0, SHEET), panel);
  add(block(-42.85, -42.55, -9.5, PANEL[1], -11.9, -3.7, "brass"), catchSpring);
  add(p.strip([[-42.7, -9.5, -7.8], [-42.45, -10.0, -7.8], [-42.7, -10.6, -7.8]], "z", 5.4, 0.25, "brass"), catchSpring);
  add(plateY(rounded(-21.7, -20.5, -4.7, 4.0, 2.0), PANEL[0] - 0.04, PANEL[0] + 0.06, "aluminium"), ornament);
  for (const [x, z] of PANEL_SCREWS) { many(pan([x, PANEL[1] - 0.02, z], [0, 1, 0], { d: 1.4, length: 1.3, headR: 1.2, headH: 0.55 }), panelScrews); add(ringY(x, z, 1.7, 0.75, PANEL[1] - 0.02, LOW[0], "steel"), panelScrews); }
  for (const [x, z] of [POSTS.slideUp, POSTS.slideDown]) {
    add(rodY(x, z, 1.55, -0.7, HIGH[0], steel), posts);
    add(rodY(x, z, 1.05, -2.55, -0.7, steel), posts);
    add(ringY(x, z, 1.9, 1.1, -1.98, -1.8, "nylon"), slideClips);
    add(clip(x, z, 1.75, 1.06, -2.3, -2.0, 0.6), slideClips);
  }
  battery({ add, many, part });
  power({ add, many, part });
}

function battery({ add, many, part }) {
  const { bay, baySprings, bayMetal, ribbon, arm } = part, B = CELLS, PL = "plastic", [z1, z2] = B.z, floor = -65.0;
  add(plateX([[[-1.7, floor], [8.1, floor], [8.1, -34.5], [-1.7, -34.5]], disc(7.3, z1, 0.45, 12), disc(6.2, z2, 0.45, 12), disc(0.1, -42.2, 0.85, 12)], -41.75, -40.65, PL), bay);
  add(plateZ([[-41.75, 8.1], [-40.65, 8.1], [-41.5, 8.9], [-41.5, 12.3], [-42.1, 12.3], [-42.9, 11.15], [-42.9, 8.1]], -63.6, -36.4, PL), bay);
  add(plateZ([[-41.75, 8.1], [-40.65, 8.1], [-41.5, 8.9], [-41.5, 10.6], [-42.0, 10.6], [-42.4, 9.9], [-42.4, 8.1]], floor, -63.6, PL), bay);
  add(block(-42.9, -41.75, 8.1, 10.9, -36.4, -34.5, PL), bay);
  add(plateZ([[-40.65, -1.7], [-20.6, -1.7], [-20.6, 0.95], [-6.0, 0.95], [-6.0, -1.7], [2.6, -1.7], [5.9, 2.05], [12.5, 2.05], [12.5, 10.6], [-20.8, 10.6], [-20.8, 11.6], [-40.65, 11.6]], -35.45, -34.55, PL), bay);
  add(plateX(rect(2.1, -44.4, 9.4, -34.55), 13.55, 15.2, PL), bay);
  add(block(12.5, 13.55, 2.1, 11.4, -38.4, -34.55, PL), bay);
  add(block(12.5, 13.7, 11.4, 13.2, -40.0, -34.55, PL), bay);
  add(block(13.2, 13.75, 11.45, 13.2, -44.4, -40.0, PL), bay);
  add(plateX([[2.1, -58.7], [2.1, -44.4], [13.2, -44.4], [13.2, -64.3], [12.6, floor], [-1.7, floor], [-1.7, -58.7]], 13.55, 15.2, PL), bay);
  for (const [za, zb] of [[-53.3, -52.3], [-48.6, -47.2], [floor, -61.9]]) add(block(12.6, 13.55, 2.1, za < -64 ? 12.3 : 13.2, za, zb, PL), bay);
  add(plateZ([[15.2, -5.2], [24.1, -5.2], [24.1, 11.9], [15.2, 11.9]], floor, -64.0, PL), bay);
  add(plateZ([[[-24.3, -6.3], [11.6, -6.3], [11.6, -0.8], [-24.3, -0.8]], disc(-8.35, -4.2, 0.62, 12)], floor, -64.1, PL), bay);
  add(plateZ([[-41.75, -1.7], [-24.3, -1.7], [-24.3, 1.0], [-41.75, 1.0]], floor, -64.1, PL), bay);
  add(plateZ([[11.6, -1.7], [13.55, -1.7], [13.55, 1.0], [11.6, 1.0]], floor, -64.1, PL), bay);
  const cradle = (x0, x1) => add(p.cone([(x0 + x1) / 2, B.y, z2], "x", [7.7, 7.7], x1 - x0, PL, { inner: 7.28, arc: arcBetween("x", [0, -0.9, -0.44], [0, -0.52, -0.855]) }), bay);
  cradle(2.4, 12.5); cradle(-41.6, -24.4);
  add(plateX([[[-1.7, -46.2], [-0.1, -47.9], [0.6, -48.3], [1.1, -48.9], [1.1, -50.9], [0.6, -51.8], [-0.1, -52.2], [-1.7, -53.4]]], -34.9, -22.9, PL), bay);
  add(plateX([[-1.7, -46.2], [-0.1, -47.9], [0.6, -48.3], [1.1, -48.9], [1.1, -50.9], [0.6, -51.8], [-0.1, -52.2], [-1.7, -53.4]], -39.6, -38.3, PL), bay);
  add(plateY([rect(-38.3, -52.8, -34.9, -47.0), disc(-36.6, -49.4, 0.75, 14)], -1.7, -0.1, PL), bay);
  add({ ...rodY(-31.9, -49.6, 1.2, 0.2, 1.1, PL), density: -1 }, bay);
  many(pan([-36.6, -0.1, -49.4], [0, -1, 0], { d: 1.4, length: 2.9, headR: 1.15, headH: 0.55 }), bayMetal);
  const L = { x0: -24.5, x1: 2.2, y0: -12.5 }, side = [[L.y0 + 0.8, floor], [L.y0, floor + 0.8]], slope = [[L.y0, -60.7], [L.y0 + 0.8, -59.7], [-3.5, -59.0]];
  add(plateX([[-6.3, floor], ...side, ...slope, [-3.5, -60.0], [L.y0 + 1.2, -60.7], [L.y0 + 1.0, -61.0], [L.y0 + 1.0, -64.0], [-6.3, -64.0]], L.x0 + 3.0, L.x1 - 1.0, PL), bay);
  add(plateX([[-6.3, floor], ...side, [L.y0, -64.0], [-6.3, -64.0]], L.x0, L.x0 + 3.0, PL), bay);
  add(plateX([...slope, [-3.5, -60.0], [L.y0 + 1.2, -60.7]], L.x0, L.x0 + 3.0, PL), bay);
  add(plateX([[-6.3, floor], ...side, ...slope, [-3.5, -64.1], [-6.3, -64.1]], L.x1 - 1.0, L.x1, PL), bay);
  add(block(-24.0, -3.2, -3.5, -2.0, -60.0, -59.0, PL), bay);
  add(plateY([rect(-3.2, -64.1, 2.2, -59.0), disc(-1.1, -61.3, 1.0, 14)], -4.0, -2.86, PL), bay);
  add(plateY([rounded(-41.0, -63.9, -17.0, -61.5, 0.5), slot(-33.0, -63.3, -29.4, -62.1)], -11.2, -8.9, PL), arm);
  add(rodX(-10.05, -62.7, 0.8, -17.1, -8.0, PL), arm);
  add(p.coil([-7.9, -10.05, -62.7], "x", 1.2, 18.0, 17, 0.2, "steel", { per: 9 }), arm);
  add(p.strip([[1.6, -2.68, -62.0], [-23.4, -2.68, -62.0], [-24.8, -3.3, -62.0], [-25.1, -5.6, -62.0]], "z", 3.0, 0.34, "steel"), bayMetal);
  many(pan([-1.1, -2.5, -61.3], [0, -1, 0], { d: 2.0, length: 4.6, headR: 1.65, headH: 0.7 }), bayMetal);
  for (const [z, tail] of [[z1, 7.3], [z2, 6.2]]) {
    const turns = 5.75, n = 80, pts = [[-42.3, tail, z], [-41.2, tail, z], [-40.45, tail + 0.7, z + 0.3]];
    for (let i = 0; i <= n; i++) { const t = i / n, a = 0.35 + t * turns * 2 * Math.PI, r = 3.65 - 2.5 * t; pts.push([-40.4 + 2.85 * t, B.y + r * Math.cos(a), z + r * Math.sin(a)]); }
    add(p.wire(pts, 0.2, "steel"), baySprings);
    add(p.sphere([-42.35, tail, z], 0.55, "solder"), bayMetal);
    add(block(13.22, 13.52, 2.0, 11.1, z - 4.2, z + 4.2, "steel"), bayMetal);
    add(block(13.22, 15.5, 11.1, 11.4, z - 4.1, z - 2.0, "steel"), bayMetal);
    add(block(15.2, 15.5, 9.6, 11.1, z - 4.1, z - 2.0, "steel"), bayMetal);
    add(p.sphere([16.05, 10.7, z - 3.0], 0.75, "solder"), bayMetal);
  }
  add(p.strip([[13.4, 2.4, -50.4], [12.85, 5.2, -50.4], [13.4, 8.0, -50.4], [13.4, 13.34, -50.4], [15.32, 13.34, -50.4], [15.34, 10.4, -50.4]], "z", 2.7, 0.25, "brass"), bayMetal);
  add(block(15.22, 15.47, 10.0, 12.0, -55.6, -51.7, "brass"), bayMetal);
  add(p.sphere([16.05, 10.9, -54.6], 0.75, "solder"), bayMetal);
  add(block(-43.4, -42.92, 8.2, 9.8, -59.0, -40.8, "polyester", { density: 0.25 }), bay);
  const wrap = Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * Math.PI; return [6.0, B.y - 7.23 * Math.cos(t), z2 - 7.23 * Math.sin(t)]; });
  add(p.strip([[6.0, 9.2, -34.42], [6.0, 10.72, -34.45], [6.0, 10.76, -35.0], [6.0, 10.6, -35.58], [6.0, 4.0, -35.6], [6.0, 0.4, -36.6], [6.0, -1.4, -39.4], [6.0, -1.55, -43.0], [6.0, -1.55, -50.0], ...wrap, [6.0, 12.42, -52.0], [6.0, 12.42, -43.0]], "x", 11.7, 0.2, "polyester", { limp: true }), ribbon);
}

function power({ add, many, part }) {
  const { dcJack, dcRetainer, bulk } = part, PL = "plastic";
  const J = { y: 7.25, z: -52.73, r: 4.17 };
  const body = [[J.y + J.r, -58.9], [J.y + J.r - 0.55, -59.45], [J.y - J.r + 0.55, -59.45], [J.y - J.r, -58.9], ...Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return [J.y - J.r * Math.cos(a), J.z + J.r * Math.sin(a)]; })];
  add(plateX([body, disc(J.y, J.z, 3.2, 32)], 33.0, 39.2, PL), dcJack);
  add(plateX([rounded(2.05, -64.3, 11.3, -43.75, 4.55, 8), ...[-61.9, -46.2].map((z) => disc(7.22, z, 1.05, 14))], 31.5, 33.0, PL), dcJack);
  add(block(31.5, 33.0, 0.75, 2.1, -56.0, -49.6, PL), dcJack);
  add(rodX(J.y, J.z, 4.6, 30.6, 31.5, PL), dcJack);
  add(rodX(J.y, J.z, 0.9, 29.4, 37.95, "brass"), dcJack);
  add(p.cone([38.2, J.y, J.z], "x", [0.9, 0.45], 0.5, "brass"), dcJack);
  add(p.cone([34.6, J.y, J.z], "x", [3.15, 3.15], 3.2, "brass", { inner: 2.85, arc: [20, 250] }), dcJack);
  add(block(27.6, 31.5, 5.0, 5.35, -51.2, -48.2, "brass"), dcJack);
  add(block(26.4, 31.5, 9.4, 9.75, -57.6, -54.8, "brass"), dcJack);
  add(block(27.6, 31.5, 2.6, 2.95, -57.4, -55.2, "brass"), dcJack);
  for (const [x, y, z] of [[27.4, 5.4, -49.6], [26.4, 9.8, -56.1], [27.5, 3.0, -56.3]]) add(p.sphere([x, y, z], 0.85, "solder"), dcJack);
  for (const z of [-61.9, -46.2]) many(pan([33.0, 7.22, z], [-1, 0, 0], { d: 2.0, length: 3.6, headR: 1.75, headH: 0.8 }), dcRetainer);
  const leg = (z0, z1, y0) => { add(plateX([rect(y0, z0, 10.4, z1), disc(7.22, z0 < -60 ? -61.9 : -46.2, 0.85, 14)], 30.55, 31.45, "steel"), dcRetainer); };
  leg(-63.7, -59.6, -1.72); leg(-48.5, -44.9, 1.92);
  add(plateY([[[19.0, -63.4], [30.6, -63.4], [30.6, -59.6], [19.0, -59.6]], ...[25.2, 22.9, 20.4].map((x) => disc(x, -61.7, 0.72, 12))], -1.72, -0.85, "steel"), dcRetainer);
  { const dy = 2.7, dz = 2.0, l = Math.hypot(dy, dz); add(p.box([26.9, 0.06, -58.5], [1.5, l + 0.3, 0.87], "steel", { u: [1, 0, 0], v: [0, dy / l, dz / l], snug: true }), dcRetainer); }
  add(block(26.15, 27.65, 0.98, 1.85, -57.4, -55.4, "steel"), dcRetainer);
  add(block(24.3, 30.6, 1.92, 2.79, -48.5, -44.9, "steel"), dcRetainer);
  for (const x of [25.2, 22.9]) many(pan([x, -0.85, -61.7], [0, -1, 0], { d: 1.4, length: 2.1, headR: 1.2, headH: 0.55 }), dcRetainer);
  const C = { x: 19.9, y: 6.3, z0: -58.0, z1: -44.9, r: 4.0 };
  add(p.tube([C.x, C.y, (C.z0 + C.z1) / 2], "z", C.r - 0.12, C.r - 0.42, C.z1 - C.z0, "aluminium"), bulk);
  add(p.tube([C.x, C.y, (C.z0 + C.z1) / 2], "z", C.r, C.r - 0.12, C.z1 - C.z0 + 0.3, "pvc"), bulk);
  add(rodZ(C.x, C.y, C.r - 0.42, C.z1 - 0.35, C.z1, "aluminium"), bulk);
  add(p.tube([C.x, C.y, (C.z0 + C.z1) / 2 + 0.3], "z", C.r - 0.5, 0.7, C.z1 - C.z0 - 3.4, "aluminium", { density: 0.72 }), bulk);
  add(rodZ(C.x, C.y, C.r - 0.45, C.z0 + 0.1, C.z0 + 1.6, "rubber"), bulk);
  add(p.tube([C.x, C.y, C.z0 + 1.9], "z", C.r, C.r - 0.6, 0.5, "aluminium"), bulk);
  for (const [s, end] of [[-1, [25.7, 5.6, -50.2]], [1, [25.4, 9.5, -57.2]]]) add(p.wire([[C.x + s * 1.75, C.y, C.z0 + 3.0], [C.x + s * 1.75, C.y, C.z0 - 0.9], [C.x + s * 1.75 + 1.4, C.y + s * 0.8, C.z0 - 2.2], [24.6, end[1] + 0.2, C.z0 - 1.2], end], 0.3, "copper", { smooth: true }), bulk);
}

const arcBetween = (axis, a, b) => arcOf(axis, norm(a), norm(b));
const norm = (a) => { const l = Math.hypot(...a); return a.map((c) => c / l); };
