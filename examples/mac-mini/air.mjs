import * as p from "../../kit/parts.mjs";
import { DEG, polar, circle, offset, curve, ribbon, notch, r2 } from "./tools.mjs";
import { FAN } from "./lower.mjs";

const sheet = (line, t) => { const n = line.map((q, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }); return [...line.map(([r, z], i) => [r + (n[i][0] * t) / 2, z + (n[i][1] * t) / 2]), ...line.map(([r, z], i) => [r - (n[i][0] * t) / 2, z - (n[i][1] * t) / 2]).reverse()].map(([r, z]) => [r2(z), r2(r)]); };
export const lipSheet = sheet;
export const FAN_SCREWS = [[-33.6, 7.05], [35.4, 6.6], [-35.0, -28.15], [43.55, -27.2], [-12.0, -53.4], [22.25, -53.55]];
export const FAN_FEET = [[-25.72, -49.65], [47.53, -47.7]];
export const LIP_SCREWS = [[-22.0, 31.3], [21.78, 31.2]];
const PIPE_BITE = [[-41, 4.3], [-35.3, 3.9], [-32.8, 0.3], [-32.6, -2.7], [-34.3, -5.7], [-36.4, -7.1], [-41, -7.1]];

export function fan(k, L, part) {
  const { M, add, plate, disc, ring, fence, spin, screw, box, slab } = k, PL = "plastic", ST = "steel", c = FAN.c, D = 1.7, { z0, z1, top0, top1 } = FAN;
  const clip = (loop, r) => loop.map(([x, y]) => { const a = Math.atan2(y, x) / DEG, q = Math.hypot(x, y); return a > 25 && a < 155 && q > r ? [(x / q) * r, (y / q) * r] : [x, y]; });
  const slot = [[22.9, -18.0], [24.4, -14.9], [42.7, -32.0], [40.6, -34.8]], gap = [[21.1, -12.4], [22.3, -12.6], [22.6, -17.8], [21.3, -18.2]];
  plate([clip(L.fanplate, 27.4), ...L.faninlets, circle(4.2, [9.4, -15.4], 32), slot, gap, ...FAN_SCREWS.map((q) => circle(0.95, q, 14))], z0, z1, ST, part);
  spin("z", sheet([[27.4, 11.45], [29.0, 11.6], [30.8, 10.92], [33.0, 9.92], [34.55, 9.0], [35.35, 7.85], [35.65, 6.4], [36.2, 5.1]], 0.3), ST, part, { arc: [25.0, 155.0] });
  for (const arc of [[25.0, 51.0], [59.1, 121.0], [129.1, 155.0]]) spin("z", sheet([[36.2, 5.1], [36.9, 4.55], [38.3, 3.95]], 0.3), ST, part, { arc });
  for (const [x, y] of LIP_SCREWS) { ring(x, y, 2.55, 2.0, 3.6, 4.6, ST, part, { density: 0.7 }); ring(x, y, 2.05, 1.05, 4.5, 4.8, ST, part); screw(x, y, 4.5, part, { head: 1.45, headH: 0.9, shank: 1.0, length: 1.3 }); }
  const wallRun = curve(L.walls.scroll), pipe0 = wallRun.findIndex(([, y]) => y < 6.4), pipe1 = wallRun.findIndex(([, y]) => y < -6.8), shrink = (run) => run.map(([x, y]) => [r2(4 + (x - 4) * 0.988), r2(-20 + (y + 20) * 0.988)]);
  for (const [run, top] of [[wallRun.slice(pipe1), 21.2], [wallRun.slice(pipe0, pipe1 + 1), 18.6], [wallRun.slice(0, pipe0 + 1), 21.2]]) { fence(run, 1.9, z1, top, PL, part, { density: D }); if (top > 20) fence(shrink(run), 1.5, top, top0, PL, part, { density: D }); }
  fence(curve(L.walls.tongue), 0.6, z1, top0, PL, part, { density: D });
  plate([notch(offset(clip(L.fanplate, 27.4), 0.2), PIPE_BITE, PIPE_BITE.slice(1, 6)), circle(20.6, c, 60)], top0, top1 - 0.1, PL, part, { density: D });
  spin("z", sheet([[27.2, 22.5], [30.0, 22.45], [32.0, 21.75], [34.2, 20.9]], 0.75), PL, part, { arc: [26.0, 154.0], density: D });
  for (const [x, y] of FAN_SCREWS) { screw(x, y, 11.2, part, { head: 1.35, headH: 0.5, shank: 0.75, length: 4.6 }); ring(x, y, 1.75, 0.8, z1, 17.2, PL, part, { density: D * 0.5 }); }
  for (const a of L.blades) {
    const line = curve(L.bladeShape.map(([r, d]) => polar(r, a + d, c)), 2), pieces = line.slice(1).map((q, i) => { const o = line[i], l = Math.hypot(q[0] - o[0], q[1] - o[1]), u = [(q[0] - o[0]) / l, (q[1] - o[1]) / l]; return p.box([r2((q[0] + o[0]) / 2, 100), r2((q[1] + o[1]) / 2, 100), 17.1], [r2(l, 100), 0.32, 8.5], PL, { u: [r2(u[0]), r2(u[1]), 0], v: [r2(-u[1]), r2(u[0]), 0], density: D }); });
    add(p.array("z", 1, pieces, PL, { blade: true }), part);
  }
  plate([circle(26.15, c, 72), circle(12.7, c, 48)], 15.85, 16.15, PL, part, { density: D });
  ring(...c, 12.75, 12.32, 13.2, 20.5, PL, part, { density: D }); ring(...c, 12.75, 3.0, 20.05, 20.5, PL, part, { density: D });
  ring(...c, 12.3, 11.6, 13.6, 19.7, ST, part); ring(...c, 11.58, 10.75, 13.9, 19.5, "neodymium", part, { density: 0.35 });
  ring(...c, 12.3, 1.5, 19.7, 20.05, ST, part);
  const tooth = [p.box([7.4, 0, 16.3], [5.0, 2.1, 4.2], ST, { density: 0.95 }), p.cone([0, 0, 16.3], "z", [10.35, 10.35], 4.2, ST, { inner: 9.5, arc: [-15.5, 15.5] })];
  for (const s of [-1, 1]) tooth.push(p.box([7.35, s * 1.62, 16.3], [3.7, 1.1, 4.4], "copper", { density: 0.47 }));
  for (const s of [-1, 1]) tooth.push(p.box([7.35, 0, 16.3 + s * 2.55], [3.7, 3.9, 0.85], "copper", { density: 0.47 }));
  add(p.array("z", 9, tooth, ST, { at: [...c, 0], phase: 23.9 }), part);
  M.prims.at(-1).of.forEach((q) => { q.at = [q.at[0] + c[0], q.at[1] + c[1], q.at[2]]; });
  ring(...c, 5.05, 4.05, 14.2, 18.4, ST, part);
  ring(...c, 3.65, 1.55, 12.2, 19.7, "brass", part, { density: 0.55 }); disc(...c, 1.5, 12.2, 20.9, ST, part); disc(...c, 3.3, 20.5, 20.95, PL, part, { density: D });
  plate([circle(11.4, c, 48), circle(3.7, c, 24)], z1, 12.2, ST, part, { density: 0.35 }); plate([circle(10.4, c, 48), circle(3.75, c, 24)], 12.6, 13.2, "pcb", part);
  for (let i = 0; i < 9; i++) { const [x, y] = polar(8.6, 3.9 + i * 40, c); box(x - 0.5, y - 0.4, 13.2, x + 0.5, y + 0.4, 13.7, "solder", part, { density: 0.5 }); }
  for (const a of [70, 190, 310]) { const [x, y] = polar(7.2, a, c); ring(x, y, 0.9, 0.4, 12.2, 12.6, "brass", part); }
  for (const [x, y] of FAN_FEET) { ring(x, y, 3.2, 1.45, 16.6, 18.5, PL, part, { density: D }); ring(x, y, 2.6, 1.45, 18.5, 19.55, "rubber", part, { density: 1.3 }); }
  slab(43.6, -44.4, 5.2, 3.6, -41.5, 16.6, 18.5, PL, part, { density: D }); slab(-24.4, -47.0, 3.0, 4.2, -40, 16.6, 18.5, PL, part, { density: D });
  for (const [x, y] of FAN_FEET) screw(x, y, 16.6, part, { head: 2.4, headH: 1.5, shank: 1.35, length: 3.9, pitch: 0.5 });
  ribbon(add, [[19.6, -14.9, 12.32, 0.68, 0.73, 0], [24.8, -18.0, 11.9, 0.68, 0.73, 0], [33.0, -25.7, 11.45, 0.68, 0.73, 0], [41.4, -33.4, 11.45, 0.68, 0.73, 0], [43.6, -35.5, 12.2, 0.64, 0.77, 0], [45.3, -36.9, 14.2, 0.45, 0.89, 0], [45.7, -37.8, 16.8, 0.2, 0.98, 0], [44.7, -38.6, 19.7, 0, 1, 0], [42.4, -39.1, 21.8, 0, 1, 0], [39.6, -39.4, 23.2, 0, 1, 0], [37.2, -39.5, 24.0, 0, 1, 0], [35.3, -39.5, 25.3, 0, 1, 0], [34.4, -39.5, 27.0, 0, 1, 0], [34.7, -39.5, 28.7, 0, 1, 0], [36.0, -39.6, 29.9, 0, 1, 0], [38.4, -39.8, 30.3, 0, 1, 0], [44.0, -40.1, 30.34, 0, 1, 0], [49.7, -40.2, 30.2, 0, 1, 0]], part, { width: 3.7, traces: 7, thick: 0.2 });
}

const SPK = { c: [-43.5, -43.15], lid: [24.4, 25.2], floor: [[-55.45, 25.0], [-55.25, 22.4], [-54.95, 21.0], [-54.35, 19.9], [-53.4, 19.05], [-51.9, 18.3], [-49.2, 17.3], [-46.4, 16.45], [-43.5, 15.7], [-41.3, 14.9]] };

export function speaker(k, L, part) {
  const { add, plate, disc, ring, fence, screw, wire, box } = k, PL = "plastic", ST = "steel", { c, lid, floor } = SPK, W = L.walls, D = 1.7, side = W.spkFan, out = W.spkOut.mid;
  const foot = [[-46.6, -55.6], [-45.75, -55.4], [-45.3, -54.1], [-44.5, -53.5], [-38.0, -53.4], [-32.0, -53.4], [-30.8, -53.1], [-30.45, -52.2], [-30.4, -45.6]], loopSide = side.filter(([x]) => x > -54).slice().reverse();
  const meets = (x) => { for (let i = 0; i + 1 < side.length; i++) { const [a, b] = side[i], [q, r] = side[i + 1]; if (b < 6 && x >= a && x < q) return b + ((r - b) * (x - a)) / (q - a); } return 22.2; };
  plate([...out, ...foot, ...loopSide], ...lid, PL, part, { density: D });
  for (let i = 0; i + 1 < floor.length; i++) {
    const [a, b] = floor[i], [q, r] = floor[i + 1], l = Math.hypot(q - a, r - b), m = (a + q) / 2, y0 = m < -54 ? -33.2 : -30.2, y1 = m < -51.2 ? 22.0 + (-51.2 - m) * 0.29 : meets(m) - 0.3;
    const n = Math.ceil((y1 - y0) / 9), step = (y1 - y0) / n; for (let j = 0; j < n; j++) add(p.box([r2(m), r2(y0 + step * (j + 0.5)), r2((b + r) / 2)], [r2(l + 0.04), r2(step), 0.85], PL, { u: [r2((q - a) / l, 1e4), 0, r2((r - b) / l, 1e4)], v: [0, 1, 0], density: D }), part);
  }
  for (let j = 0; j < 4; j++) box(-55.95, -33.2 + j * 7.5, lid[1], -55.15, -25.7 + j * 7.5, 28.7, PL, part, { density: D }); for (let j = 0; j < 3; j++) box(-55.95, -3.2 + j * 8.65, lid[1], -55.15, 5.45 + j * 8.65, 26.7, PL, part, { density: D });
  fence(curve(side, 3), 0.85, 12.4, lid[0], PL, part, { density: D });
  fence(curve(out.filter(([, y]) => y < -33), 3), 0.8, 18.6, lid[0], PL, part, { density: D }); fence(curve(W.spkOut.high.filter(([, y]) => y < -33), 3), 0.8, lid[1], 28.7, PL, part, { density: D });
  const mouth = curve(W.pocket, 3), split = mouth.findIndex(([, y]) => y < -47.2); fence(mouth.slice(0, split + 1), 0.8, 11.5, 18.6, PL, part, { density: D }); fence([...mouth.slice(split), [-51.6, -52.6], [-49.4, -54.1], [-46.6, -55.2]], 0.8, 13.4, 18.6, PL, part, { density: D });
  fence(foot, 0.8, 13.4, lid[0], PL, part, { density: D });
  const [ribA, ribB, ribC, ribD, tie] = W.ribs, turn = ribD.findIndex(([, y]) => y < -28.4), step = ribD.findIndex(([x]) => x < -49);
  for (const [run, z] of [[ribA, 18.3], [ribB, 17.2], [ribC, 16.4], [ribD.slice(0, turn + 1), 15.8], [ribD.slice(turn, step + 1), 17.0], [ribD.slice(step), 18.4], [tie, 16.1]]) fence(run, 0.55, z, lid[0], PL, part, { density: D });
  ring(...c, 11.85, 7.5, 12.9, 13.5, PL, part, { density: D });
  ring(...c, 7.95, 7.35, 13.9, 18.5, ST, part); disc(...c, 7.95, 18.5, 19.2, ST, part);
  disc(...c, 6.2, 14.4, 18.5, "neodymium", part, { density: 0.7 }); disc(...c, 6.2, 13.5, 14.4, ST, part);
  ring(...c, 6.78, 6.5, 13.5, 16.2, "copper", part, { density: 0.6 }); ring(...c, 6.1, 5.9, 12.5, 13.5, "copper", part, { density: 0.35 });
  add(p.cone([...c, 12.45], "z", [6.1, 6.1], 0.25, "aluminium"), part);
  add(p.cone([...c, 12.45], "z", [11.8, 11.8], 0.3, "rubber", { inner: 6.1, density: 1.6 }), part);
  for (const q of [[[-49.6, -39.9, 12.6], [-48.5, -37.9, 12.7], [-46.2, -36.1, 12.8], [-43.4, -35.2, 12.9], [-41.2, -34.7, 13.2], [-40.7, -34.5, 14.8], [-40.7, -34.4, 19.0]], [[-38.3, -46.5, 12.6], [-40.0, -49.0, 12.7], [-43.0, -50.5, 12.8], [-46.4, -51.5, 13.0], [-47.5, -51.7, 14.8], [-47.6, -51.8, 19.0]]]) wire(q, 0.14, "copper", part);
  for (const [x, y] of [[-37.2, -47.0], [-36.0, -42.9]]) box(x - 0.6, y - 0.6, 19.2, x + 0.6, y + 0.6, 19.4, "brass", part);
  for (const [x, y] of [[-59.35, 28.2], [-59.35, -27.8]]) { screw(x, y, 23.9, part, { head: 1.75, headH: 0.8, shank: 0.95, length: 3.2 }); ring(x, y, 2.3, 1.0, 23.9, 25.4, PL, part, { density: D }); box(x + 1.6, y - 1.4, 24.2, -55.6, y + 1.4, 25.4, PL, part, { density: D }); }
  box(-60.4, 24.4, 23.9, -57.4, 26.9, 25.2, PL, part, { density: D });
  k.slab(-32.4, -52.2, 13.5, 3.2, -52, 11.4, 12.6, PL, part, { density: D }); ring(-28.15, -57.75, 2.4, 1.0, 11.3, 12.6, PL, part, { density: D }); screw(-28.15, -57.75, 11.3, part, { head: 1.95, headH: 0.9, shank: 0.98, length: 2.7 });
  const A = [[-31.95, -51.1, 17.6], [-32.2, -50.9, 20.2], [-33.2, -50.6, 22.4], [-33.5, -50.4, 24.5], [-34.9, -50.2, 26.5], [-37.8, -50.1, 27.5], [-41.5, -49.5, 27.75], [-45.0, -48.7, 27.8], [-48.2, -47.3, 27.85], [-50.8, -45.0, 27.8], [-53.0, -42.0, 27.3], [-54.4, -38.0, 26.8], [-54.0, -32.8, 26.5], [-53.1, -27.0, 26.4], [-52.1, -22.4, 26.8], [-51.5, -20.1, 28.0], [-51.0, -18.7, 28.9], [-50.75, -18.85, 29.42]];
  const heads = [[[-37.2, -47.0, 19.5], [-35.9, -47.5, 19.2], [-35.2, -47.6, 18.2], [-34.2, -47.75, 16.0], [-33.2, -48.4, 14.8], [-32.3, -49.6, 14.5], [-31.9, -50.7, 15.2]], [[-36.0, -42.9, 19.5], [-35.0, -43.9, 19.2], [-34.3, -44.6, 18.2], [-33.5, -45.5, 16.2], [-32.9, -46.6, 14.9], [-32.3, -48.7, 14.5], [-31.8, -50.6, 15.0]]];
  const twist = (s) => A.flatMap(([x, y, z], i) => { if (i === 0) return [...heads[s > 0 ? 1 : 0], [x + s * 0.2, y + s * 0.2, z]]; if (i === A.length - 1) return [[x + s * 0.55, y, z]]; const n = A[i + 1], m = Math.max(1, Math.round(Math.hypot(n[0] - x, n[1] - y, n[2] - z) / 0.8)); return Array.from({ length: m }, (_, j) => { const t = j / m, q = (i * 3.1 + t * m * 0.8) * Math.PI * 0.5 + (s > 0 ? 0 : Math.PI); return [x + (n[0] - x) * t + 0.27 * Math.cos(q), y + (n[1] - y) * t + 0.27 * Math.sin(q), z + (n[2] - z) * t]; }); });
  for (const s of [-1, 1]) add(p.wire(twist(s).map((q) => q.map((v) => r2(v, 100))), 0.16, "copper", { sheath: { r: 0.27, material: "pvc" }, limp: true }), part);
}
