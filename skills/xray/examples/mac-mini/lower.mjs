import * as p from "../../kit/parts.mjs";
import { DEG, polar, rect, circle, offset, curve, ribbon, r2 } from "./tools.mjs";

const PITCH = 10 / 3;
export const PLATE = { z0: 8.2, z1: 8.45, rim0: 9.36, rim1: 9.61, rows: [44.95, 48.2, 51.3, 54.35], rings: [46.65, 49.7, 52.8], r0: 43.55, r1: 55.7 };
export const PINS = [[-55.25, 31.3], [55.1, 31.25], [-55.25, -31.17], [55.13, -31.23]];
export const PLATE_SCREWS = [[-52.67, 52.52], [52.34, 52.45], [-52.54, -52.37], [52.24, -52.36], [-34.5, 48.97], [34.3, 48.98], [-49.22, 34.3], [48.98, 34.3]];
export const FAN = { c: [9.44, -15.7], z0: 11.3, z1: 11.6, top0: 22.15, top1: 22.95 };
export const BUTTON = [-47.0, 47.4], BUTTON_SCREWS = [[-53.95, 44.1], [-44.1, 53.9], [-39.8, 45.8], [-45.85, 39.9]];

const sheet = (line, t) => { const n = line.map((q, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); return [...line.map(([r, z], i) => [r + (n[i][0] * t) / 2, z + (n[i][1] * t) / 2]), ...line.map(([r, z], i) => [r - (n[i][0] * t) / 2, z - (n[i][1] * t) / 2]).reverse()].map(([r, z]) => [r2(z), r2(r)]); };

export function cover(k, L, part) {
  const { add, plate, disc, ring } = k, PL = "plastic", D = 1.8;
  add(p.cone([0, 0, 0.3], "z", [47.5, 48.5], 0.6, PL, { density: D }), part);
  plate([circle(48.65, [0, 0], 144)], 0.6, 1.3, PL, part, { density: D });
  plate([circle(47.95, [0, 0], 144), circle(46.6, [0, 0], 144)], 1.3, 2.1, PL, part, { density: D });
  const slat = (loop) => p.turned("z", loop, PL, { arc: [-0.45, 0.45], density: D });
  add(p.array("z", 68, slat([[1.3, 44.1], [1.3, 49.3], [6.6, 55.4], [6.6, 44.1]]), PL, { phase: 158.333, sweep: 223.333 }), part);
  add(p.array("z", 40, slat([[1.3, 48.2], [1.3, 49.3], [6.6, 55.4], [6.6, 53.7]]), PL, { phase: 25.0, sweep: 130.0 }), part);
  plate([offset(L.in_low, 0.3), circle(55.35, [0, 0], 96), circle(5.45, BUTTON, 36)], 6.6, 8.0, PL, part, { density: D });
  for (const [x, y] of PINS) { ring(x, y, 2.4, 0.9, 7.4, 8.0, "steel", part, { density: 0.3 }); disc(x, y, 0.9, 7.4, 8.0, "steel", part); disc(x, y, 1.45, 8.0, 11.7, "steel", part); add(p.cone([x, y, 12.05], "z", [1.95, 1.75], 0.7, "steel"), part); add(p.cone([x, y, 12.85], "z", [1.75, 0.7], 0.9, "steel"), part); }
  for (const [x, y] of PINS) disc(x, y, 2.35, 7.45, 7.95, PL, part, { density: -D });
  for (const [x, y] of BUTTON_SCREWS) { disc(x, y, 1.12, 7.15, 7.97, PL, part, { density: -D }); ring(x, y, 1.1, 0.62, 7.17, 9.0, "brass", part); }
}

const SLOT = [...Array.from({ length: 9 }, (_, i) => polar(0.95, 63 + i * 22.5, [-51.0, 43.4])), ...Array.from({ length: 9 }, (_, i) => polar(0.95, 243 + i * 22.5, [-48.2, 42.0]))];

export function button(k, L, part) {
  const { plate, disc, ring, slab, screw } = k, PL = "plastic", D = 1.8, S = [-47.55, 47.05], C = [-46.75, 46.1], q = Math.SQRT1_2;
  disc(...BUTTON, 5.2, 6.1, 7.0, PL, part, { density: D }); ring(...BUTTON, 5.4, 4.7, 7.0, 7.4, PL, part, { density: D }); disc(...BUTTON, 1.6, 7.0, 7.55, PL, part, { density: D });
  plate([offset(L.pocket, 1.0), ...BUTTON_SCREWS.map((c) => circle(1.15, c, 18))], 8.2, 9.0, "pcb", part, { density: 1.5 });
  for (const [x, y] of BUTTON_SCREWS) screw(x, y, 9.02, part, { head: 1.5, headH: 0.58, shank: 0.6, length: 1.8, down: -1, pitch: 0.3 });
  disc(...S, 1.5, 7.55, 7.75, "steel", part); slab(...S, 4.2, 3.4, 45, 7.75, 8.2, PL, part, { density: D }); ring(...S, 1.9, 1.5, 7.75, 7.95, "steel", part);
  for (const [a, b] of [[-46.2, 49.7], [-44.9, 48.4], [-50.2, 45.7], [-48.9, 44.4]]) slab(a, b, 0.9, 0.7, 45, 7.85, 8.35, "brass", part);
  slab(...C, 3.7, 3.3, -45, 9.0, 9.55, PL, part, { density: D }); for (const [a, b] of [[-46.2, 48.2], [-48.7, 45.9]]) slab(a, b, 0.6, 0.8, -45, 9.0, 9.8, "nickel", part);
  for (const s of [-0.55, 0.55]) slab(-44.95 + s * q, 44.45 + s * q, 1.3, 0.34, -45, 9.0, 9.5, "brass", part);
}

export function buttonCable(k, part) {
  const { add, slab, box } = k, PL = "plastic", q = Math.SQRT1_2;
  slab(-46.95, 46.3, 3.1, 2.7, -45, 9.58, 10.75, PL, part, { density: 1.8 }); for (const s of [-0.55, 0.55]) slab(-46.95 + s * q, 46.3 + s * q, 2.4, 0.42, -45, 9.9, 10.4, "brass", part);
  const run = [[-47.95, 47.3, 10.3], [-48.4, 48.7, 10.25], [-47.9, 50.7, 10.3], [-46.0, 52.1, 10.4], [-43.6, 51.9, 10.4], [-41.5, 50.2, 10.4], [-40.6, 47.4, 10.35], [-41.3, 44.7, 10.3], [-43.4, 42.5, 10.3], [-46.2, 41.6, 10.6], [-48.4, 42.2, 11.1], [-50.4, 43.2, 11.7], [-52.8, 43.9, 12.1], [-55.6, 43.4, 12.1], [-57.5, 41.2, 11.9], [-58.7, 37.6, 11.0], [-59.5, 33.0, 10.5], [-59.5, 24.0, 10.35], [-58.4, 20.6, 10.2], [-55.0, 18.9, 10.0], [-40.0, 13.6, 9.4], [-22.0, 7.3, 8.9], [-17.4, 5.9, 8.0], [-14.3, 5.5, 7.1]];
  const side = run.map((_, i) => { const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  for (const o of [-0.34, 0.34]) add(p.wire(run.map(([x, y, z], i) => { const w = i ? o : -o * 1.6; return i ? [x + side[i][0] * w, y + side[i][1] * w, z] : [x + q * w, y + q * w, z]; }), 0.14, "copper", { smooth: true, sheath: { r: 0.32, material: "pvc" }, limp: true }), part);
  box(-14.5, 3.7, 6.55, -10.2, 7.3, 7.7, PL, part, { density: 1.6 }); for (const o of [-0.55, 0.55]) { box(-13.6, 5.5 + o - 0.16, 6.85, -10.0, 5.5 + o + 0.16, 7.15, "brass", part); } for (const y of [3.95, 7.05]) box(-14.4, y - 0.25, 6.6, -13.8, y + 0.25, 7.3, "nickel", part);
}

export function antennaPlate(k, L, part) {
  const { add, plate, ring, wall, spin, screw, box } = k, ST = "steel", { z0, z1, rim0, rim1 } = PLATE, t = z1 - z0;
  const pinHoles = PINS.map((c) => circle(2.05, c, 24)), screwHoles = PLATE_SCREWS.map((c) => circle(0.95, c, 14));
  plate([offset(L.lip, -0.13), circle(57.7, [0, 0], 120), offset(L.pocket, -0.3), ...pinHoles, ...screwHoles], rim0, rim1, ST, part);
  for (const [a, za, zb] of [[-0.3, rim1, 9.95], [-0.08, 9.95, 10.35], [0.12, 10.35, 10.75], [0.42, 10.75, 11.1], [0.85, 11.1, 11.38]]) plate([offset(L.pocket, a), offset(L.pocket, a + 0.3)], za, zb, ST, part);
  plate([offset(L.pocket, 0.95), SLOT], 11.38, 11.62, ST, part);
  spin("z", sheet([[55.7, z0 + t / 2], [56.5, z0 + t / 2 + 0.05], [57.15, 8.95], [57.75, rim0 + t / 2]], t), ST, part);
  const turn = ([x, y]) => ((Math.atan2(y, x) / DEG + 360) % 360), corner = (a) => Math.abs((a % 90) - 45) < 2.6, cut = L.lip.findIndex((q, i) => corner(turn(q)) && !corner(turn(L.lip[(i + 1) % L.lip.length]))), ring4 = [...L.lip.slice(cut + 1), ...L.lip.slice(0, cut + 1)];
  let run = []; for (const q of ring4) { if (corner(turn(q))) { if (run.length > 1) wall(run, t, 8.1, rim0, ST, part); run = []; } else run.push(q); } if (run.length > 1) wall(run, t, 8.1, rim0, ST, part);
  const sector = (a0, a1) => p.array("z", Math.round((a1 - a0) / PITCH) + 1, PLATE.rows.map((r, i) => { const lo = [PLATE.r0, 46.9, 49.95, 53.05][i], hi = [46.4, 49.45, 52.55, PLATE.r1][i]; return p.box([(lo + hi) / 2, 0, z0 + t / 2], [hi - lo, 0.82, t], ST); }), ST, { phase: a0, sweep: a1 - a0 });
  add(sector(158.333, 381.667), part);
  for (const r of PLATE.rings) add(p.cone([0, 0, z0 + t / 2], "z", [r + 0.25, r + 0.25], t, ST, { inner: r - 0.25, arc: [157.9, 382.1] }), part);
  add(p.cone([0, 0, z0 + t / 2], "z", [PLATE.r0, PLATE.r0], t, ST, { inner: 27.45, arc: [157.0, 383.0] }), part);
  for (const a of [155.6, 24.4]) add(p.cone([0, 0, z0 + t / 2], "z", [PLATE.r1, PLATE.r1], t, ST, { inner: 37.6, arc: a > 90 ? [152.1, 157.9] : [22.1, 27.9] }), part);
  spin("z", sheet([[27.45, z0 + t / 2], [30.5, z0 + t / 2], [32.0, 7.85], [33.3, 6.95], [34.2, 6.25]], t), ST, part, { arc: [23.0, 157.0] });
  const tilt = Math.atan2(3.35, 6.9), c = Math.cos(tilt), s = Math.sin(tilt), rise = (r) => 4.85 + (r - 20.4) * Math.tan(tilt), F = [20.45, 22.75, 25.05, 27.3];
  for (const [i, r] of F.entries()) spin("z", sheet([[r - 0.3, rise(r - 0.3)], [r + 0.3, rise(r + 0.3)]], 0.32), ST, part);
  add(p.array("z", 54, [0, 1, 2].map((i) => { const m = (F[i] + F[i + 1]) / 2, w = F[i + 1] - F[i] - 0.6; return p.box([m, 0, rise(m)], [w / c, 0.85, 0.32], ST, { u: [r2(c), 0, r2(s)], v: [0, 1, 0] }); }), ST, { phase: PITCH }), part);
  const bowl = [...Array.from({ length: 25 }, (_, i) => polar(9.75, 21 + (i / 24) * 138)), [-12.0, 3.4], ...Array.from({ length: 9 }, (_, i) => polar(3.35, 100 + (i / 8) * 160, [-11.2, 0.3])), [-10.0, -3.1], ...Array.from({ length: 25 }, (_, i) => polar(9.75, 199 + (i / 24) * 142)), [10.6, -3.1], ...Array.from({ length: 9 }, (_, i) => polar(3.35, -80 + (i / 8) * 160, [11.0, 0.3])), [11.6, 3.4]];
  plate([circle(18.4, [0, 0], 72), bowl], 3.3, 3.65, ST, part);
  spin("z", sheet([[18.4, 3.48], [19.3, 3.85], [20.15, 4.7]], 0.33), ST, part);
  for (const [x, y] of [[-37.6, 1.0], [35.6, 1.0]]) box(x + (x < 0 ? 3 : -5.4), y - 0.95, z0, x + (x < 0 ? 5.4 : -3), y + 0.95, z1, ST, part, { density: -1 });
  box(-0.1, -32.6, z0, 1.7, -30.0, z1, ST, part, { density: -1 });
  for (const [i, [x, y]] of PLATE_SCREWS.entries()) screw(x, y, rim0 - 0.02, part, { head: 1.65, headH: 0.7, shank: 0.85, length: i < 4 ? 3.6 : 2.6 });
  for (const [x, y] of PLATE_SCREWS.slice(4)) ring(x, y, 1.75, 0.86, rim1, 12.2, ST, part);
}

export function clips(k, part) {
  const { wire, box } = k, ST = "steel", { rim1 } = PLATE;
  for (const [x, y] of PINS) {
    const u = x < 0 ? x + 0.1 : x - 0.18, y0 = y - 1.9, arcs = Array.from({ length: 9 }, (_, i) => polar(1.4, (i / 8) * 180, [u, y + 6.95]));
    wire([[u + 1.55, y0, 11.0], [u + 1.7, y + 0.1, 11.0], [u + 1.35, y + 1.5, 11.0], [u + 1.4, y + 3.4, 11.0], ...arcs.map(([a, b]) => [a, b, 11.0]), [u - 1.4, y + 3.4, 11.0], [u - 1.35, y + 1.5, 11.0], [u - 1.7, y + 0.1, 11.0], [u - 1.55, y0, 11.0]], 0.52, ST, part);
    for (const e of [-1.45, 1.45]) box(u + e - 0.5, y + 4.6, rim1, u + e + 0.5, y + 6.2, 10.55, ST, part, { density: 0.5 });
  }
}

export const COAX = {
  left: [[-38.4, -15.2, 8.0], [-37.67, -14.86, 7.85], [-37.04, -14.19, 7.64], [-36.24, -12.93, 7.6], [-35.87, -11.49, 7.51], [-35.95, -9.76, 7.52], [-37.14, -4.4, 7.51], [-37.09, -2.43, 7.5], [-36.09, -0.74, 7.5], [-35.2, -0.1, 7.55], [-34.0, 0.3, 7.9], [-32.6, 0.1, 8.7], [-31.0, -0.5, 9.4], [-29.6, -1.4, 9.6], [-28.2, -3.2, 9.6], [-27.7, -5.5, 9.6], [-27.9, -7.8, 9.5], [-27.4, -9.6, 9.4], [-26.0, -10.9, 9.2], [-24.5, -11.2, 9.0], [-22.6, -10.3, 8.4], [-19.6, -8.2, 7.75], [-17.0, -6.65, 7.6], [-14.0, -5.5, 7.5], [-12.4, -5.15, 7.35], [-10.5, -4.6, 7.3]],
  right: [[38.2, -15.5, 8.0], [37.34, -15.04, 7.95], [36.85, -14.59, 7.77], [35.93, -13.1, 7.7], [35.55, -11.65, 7.65], [35.64, -10.16, 7.6], [36.8, -4.8, 7.6], [36.65, -2.33, 7.6], [35.48, -0.74, 7.6], [34.0, 0.1, 7.8], [32.5, 0.3, 8.6], [31.0, 0.2, 9.3], [29.0, -0.3, 9.6], [27.0, -0.5, 9.6], [25.2, -0.2, 9.3], [23.8, 0.6, 8.7], [22.4, 1.3, 8.1], [21.2, 1.6, 7.7], [20.0, 1.4, 7.55], [18.95, 0.0, 7.5], [18.6, -2.0, 7.5], [18.9, -4.8, 7.5], [18.5, -6.9, 7.5], [17.2, -7.9, 7.5], [15.5, -7.9, 7.4], [13.5, -7.1, 7.4], [11.6, -5.8, 7.35], [10.0, -4.7, 7.3]],
  front: [[-6.5, -40.7, 7.8], [-6.22, -39.54, 7.7], [-5.38, -38.31, 7.65], [-4.36, -37.6, 7.65], [-1.79, -36.64, 7.65], [-1.03, -36.0, 7.65], [-0.51, -35.15, 7.65], [0.14, -33.53, 7.75], [0.3, -32.4, 8.1], [0.25, -31.2, 8.9], [0.2, -29.6, 9.5], [0.6, -27.9, 9.6], [1.5, -26.5, 9.6], [3.2, -25.5, 9.55], [5.0, -24.8, 9.4], [6.5, -23.9, 9.1], [7.2, -22.2, 8.6], [7.0, -20.2, 8.2], [5.8, -18.9, 7.8], [3.8, -17.9, 7.6], [2.2, -16.5, 7.5], [1.2, -14.5, 7.4], [0.6, -12.7, 7.35], [0.0, -11.6, 7.3]],
};

export function antennas(k, L, part) {
  const { M, plate, wall, disc, ring, screw, add, box } = k, ST = "steel", T = L.trays, W = L.walls, Z = { a: 1.95, b: 2.12, top: 7.85, flange: 8.0 };
  const sets = [{ floor: T[0], wall: W.trayL, strip: W.stripL, s: -1 }, { floor: T[1], wall: W.trayF, strip: W.stripF, s: 0 }, { floor: T[2], wall: W.trayR, strip: W.stripR, s: 1 }];
  for (const { floor, wall: w, strip } of sets) {
    plate(floor, Z.a, Z.b, ST, part);
    wall(curve(w, 3), 0.16, Z.b, Z.top, ST, part);
    const inward = w.map((q, i) => { const a = w[Math.max(0, i - 1)], b = w[Math.min(w.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; const mid = w[Math.floor(w.length / 2)], out = [mid[0], mid[1]]; if (n[0] * out[0] + n[1] * out[1] > 0) n = [-n[0], -n[1]]; return n; });
    const lip = w.map((q, i) => [q[0] + inward[i][0] * 0.95, q[1] + inward[i][1] * 0.95]);
    k.fence(curve(lip, 3), 1.8, Z.top - 0.02, Z.top + 0.14, ST, part);
    wall(curve(strip, 3), 0.14, 3.2, 7.4, "copper", part);
  }
  const radome = (from, to) => add(p.cone([0, 0, 5.1], "z", [43.45, 43.45], 6.0, "plastic", { inner: 42.35, arc: [from, to], density: 1.6 }), part);
  radome(164.5, 222.5); radome(-42.5, 15.5); radome(240, 300);
  const deck = (from, to) => add(p.cone([0, 0, 7.75], "z", [42.35, 42.35], 0.7, "pcb", { inner: 34.0, arc: [from, to] }), part);
  deck(167, 214); deck(-34, 13); deck(247, 293);
  for (const [x, y] of [[-37.52, 9.55], [-29.43, -25.38], [37.48, 9.62], [29.13, -25.26], [-18.07, -34.32], [17.82, -34.4]]) { screw(x, y, 9.25, part, { head: 1.55, headH: 0.65, shank: 0.8, length: 3.0, down: -1 }); ring(x, y, 1.4, 0.8, 6.3, 7.4, ST, part); }
  for (const [x, y, dx, dy] of [[-39.4, -10.75, 0.9, 0.3], [38.75, -10.8, -0.95, 0.25], [-1.75, -41.0, 0, 1.0]]) { disc(x, y, 0.98, 6.2, 7.6, "brass", part); disc(x + dx, y + dy, 0.9, 6.3, 7.5, "brass", part, { density: 0.5 }); }
  for (const [x, y] of [[-39.1, -15.55], [38.7, -15.9]]) disc(x, y, 0.98, 5.0, 7.0, "solder", part, { density: 0.7 }); box(-7.8, -41.8, 5.0, -5.6, -40.9, 7.0, "solder", part, { density: 0.7 });
  for (const run of Object.values(COAX)) M.many(p.coax(run, { r: 0.62, core: 0.09 }).map((q) => (q.density ? { ...q, density: 0.1 } : q)), part);
  for (const [name, [x, y]] of Object.entries({ left: [-10.4, -4.5], right: [9.9, -4.65], front: [-0.1, -11.3] })) { ring(x, y, 1.15, 0.7, 6.55, 7.9, "brass", part); disc(x, y, 0.3, 6.55, 7.6, "brass", part); }
}

export function wifi(k, L, part, small) {
  const { plate, ring, box, screw, add } = k, posts = [[-9.2, 10.45], [9.05, 10.4], [-10.8, -9.4], [10.5, -9.45]];
  plate([circle(16.2, [0, 0], 72), ...posts.map((c) => circle(1.95, c, 20))], 5.75, 6.55, "pcb", part);
  box(-6.9, -6.0, 6.85, 6.5, 4.75, 7.35, "pcb", part); box(-6.7, -5.8, 7.35, 6.3, 4.55, 7.85, "plastic", part, { density: 2 });
  add(p.lineup(26, [0.5, 0, 0], [p.lineup(20, [0, 0.52, 0], [p.sphere([-6.55, -5.6, 6.7], 0.16, "solder")], "solder")], "solder"), part);
  for (const [x, y, w, h] of [[-5.7, 3.0, 2.0, 2.6], [-4.2, 3.6, 0.7, 1.2], [-3.4, 2.6, 0.5, 0.8], [-5.6, 0.4, 2.0, 1.8], [3.4, 3.4, 0.5, 1.4], [-3.4, -0.4, 0.5, 1.4]]) box(x - w / 2, y - h / 2, 7.36, x + w / 2, y + h / 2, 7.8, "silicon", part, { density: 2.4 });
  for (const [x, y] of posts) { ring(x, y, 1.5, 0.7, 3.66, 5.75, "steel", part); ring(x, y, 1.9, 0.7, 5.75, 8.2, "steel", part); screw(x, y, 8.45, part, { head: 1.62, headH: 1.0, shank: 0.72, length: 1.6, down: -1, pitch: 0.4 }); screw(x, y, 3.28, part, { head: 1.6, headH: 0.8, shank: 0.72, length: 2.2, pitch: 0.4 }); }
  plate([circle(17.4, [0, 0], 72), ...posts.map((c) => circle(0.95, c, 14))], 8.2, 8.45, "steel", part);
  box(-5.9, 10.4, 6.55, 5.8, 13.7, 7.5, "plastic", part, { density: 1.6, hollow: 0.4 });
  for (const [x0, y0, x1, y1] of [[-5.95, 13.5, 5.85, 13.8], [-5.95, 10.3, 5.85, 10.55], [-6.0, 10.3, -5.75, 13.8], [5.6, 10.3, 5.85, 13.8]]) box(x0, y0, 6.6, x1, y1, 7.3, "nickel", part, { density: 0.8 });
  add(p.lineup(19, [0.5, 0, 0], [p.box([-4.6, 12.0, 6.95], [0.2, 2.6, 0.3], "copper")], "copper"), part);
  for (const [x, y, w, h, , , top, near] of small) { if (Math.hypot(x, y) > 15.6 || posts.some(([a, b]) => Math.hypot(x - a, y - b) < 2.6) || (y > 9.8 && Math.abs(x) < 6.6) || y < -12.4 || (x < -12.4 && Math.abs(y - 5.6) < 1.4)) continue; box(x - w / 2, y - h / 2, 6.55, x + w / 2, y + h / 2, 6.55 + Math.min(1.1, Math.max(0.3, top)), "bariumtitanate", part, { density: r2(Math.min(0.6, near * 0.6)) }); }
}

export function battery(k, part) {
  const { disc, ring, spin, screw, plate, box, slab } = k, ST = "steel", ears = [[-11.1, 0.1], [10.5, 0.1]], slot = (deg) => { const at = ([x, y]) => { const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return [x * c - y * s, x * s + y * c]; }, arc = (r, a, b) => Array.from({ length: 9 }, (_, i) => polar(r, a + ((b - a) * i) / 8, [3.6, -2.0])); return [[1.75, 2.6], ...arc(1.85, 180, 360), [5.45, 2.6], [5.0, 2.6], ...arc(1.4, 360, 180), [2.2, 2.6]].map(at); };
  plate([circle(8.45, [0, 0], 72), slot(0), slot(120), slot(240)], 1.95, 2.25, ST, part);
  for (const s of [-1, 1]) { const w = s < 0 ? -8.42 : 8.15, e = ears[s < 0 ? 0 : 1]; box(w - 0.12, -2.35, 2.25, w + 0.12, 2.35, 3.95, ST, part); plate([rect(Math.min(w, e[0] + s * 1.2), -2.35, Math.max(w, e[0] + s * 1.2), 2.35, 0.5), circle(0.85, e, 16)], 3.71, 3.95, ST, part); ring(...e, 1.9, 0.62, 3.96, 5.75, ST, part); screw(...e, 3.71, part, { head: 1.25, headH: 0.55, shank: 0.62, length: 1.8, pitch: 0.35 }); }
  for (const a of [47, 65, 115, 133, 227, 245, 295, 313]) { const c = polar(8.05, a); slab(...c, 0.2, 1.4, a, 2.25, 3.6, ST, part); }
  spin("z", [[2.3, 0], [2.3, 7.75], [2.5, 8.0], [4.9, 8.0], [5.05, 7.7], [4.85, 7.7], [4.7, 7.75], [2.55, 7.75], [2.55, 0]], ST, part);
  spin("z", [[5.55, 0], [5.55, 6.0], [5.3, 6.3], [3.2, 7.1], [3.2, 6.9], [5.2, 6.1], [5.32, 5.9], [5.32, 0]], ST, part);
  ring(0, 0, 7.7, 7.12, 2.6, 4.7, "plastic", part, { density: 1.4 });
  disc(0, 0, 6.8, 2.56, 3.6, "cathode", part); disc(0, 0, 6.0, 3.62, 5.3, "carbon", part, { density: 1.5 });
  box(-2.2, -6.6, 5.55, 2.2, -5.2, 5.75, "nickel", part); box(-7.0, -1.4, 5.05, -6.2, 1.4, 5.75, "nickel", part);
}

export const FLEX = [[0, 13.4, 7.6, 1, 0, 0], [0, 17.0, 7.35, 1, 0, 0], [0, 20.2, 7.35, 1, 0, 0], [-0.5, 21.8, 8.2, 0.99, 0.12, 0], [-1.2, 21.6, 9.6, 0.99, 0.12, 0], [-3.4, 19.7, 10.25, 0.91, -0.4, 0], [-7.6, 15.2, 10.35, 0.7, -0.71, 0], [-13.9, 8.7, 10.35, 0.7, -0.71, 0], [-22.0, 0.7, 10.35, 0.7, -0.71, 0], [-29.4, -6.6, 10.35, 0.66, -0.75, 0], [-33.8, -10.4, 10.3, 0.4, -0.92, 0], [-36.4, -12.0, 10.3, 0, -1, 0], [-37.9, -12.6, 10.75, -0.1, -0.99, 0], [-39.2, -12.9, 12.3, -0.1, -0.99, 0], [-40.0, -13.4, 15.5, -0.04, -1, 0], [-40.25, -14.0, 19.5, 0.05, -1, 0], [-39.95, -14.8, 23.4, 0.16, -0.99, 0], [-39.0, -15.4, 25.7, 0.18, -0.98, 0], [-37.5, -15.9, 26.7, 0.16, -0.99, 0], [-35.2, -16.5, 26.95, -0.08, -1, 0], [-33.1, -18.2, 26.95, -0.7, -0.71, 0], [-32.1, -21.0, 26.95, -1, 0, 0], [-32.2, -25.2, 26.95, -0.98, 0.18, 0], [-33.8, -28.8, 27.05, -0.86, 0.51, 0], [-36.8, -32.2, 27.2, -0.82, 0.57, 0], [-38.6, -35.4, 27.4, -0.96, 0.28, 0], [-38.9, -38.7, 27.7, -1, 0, 0], [-38.95, -40.0, 28.2, -1, 0, 0], [-39.0, -40.9, 28.9, -1, 0, 0], [-39.1, -43.4, 29.02, -1, 0, 0]];
export function flex(k, part) {
  const { add, box } = k;
  ribbon(add, FLEX, part, { width: 10.8, traces: 16, thick: 0.2, trace: 0.26, per: 3, density: 5, copper: 0.12 });
  box(-44.8, -45.2, 29.12, -33.5, -41.6, 29.86, "plastic", part, { density: 1.6 });
  for (const y of [-44.75, -42.05]) add(p.lineup(21, [0.5, 0, 0], [p.box([-44.1, y, 29.5], [0.24, 0.6, 0.5], "copper", { density: 0.8 })], "copper"), part);
}
