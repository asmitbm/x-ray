import * as p from "../../kit/parts.mjs";
import { plateY, rect, rounded, disc, block, rodY, ringY, rodX, pan } from "./shapes.mjs";
import { HUB } from "./case.mjs";
import { CELLS } from "./chassis.mjs";

export const CASSETTE = { mid: -7.72, body: 4.3, thick: 5.9, back: 56.9, edge: -6.9, long: 50.2, z: (HUB.up + HUB.down) / 2, hub: 27.9, pack: 19.4 };
const C = CASSETTE;
export const at = (u, v) => [HUB.x + C.hub - v, C.z + u];
const RAD = Math.PI / 180;

export function cassette({ M, part }) {
  const { shell, shellScrews, tape, reels, liners, rollers, pad, shield } = part;
  const add = (q, to) => (Array.isArray(q) ? M.many(q, to) : M.add(q, to));
  const map = (points) => points.map(([u, v]) => at(u, v));
  const R = 3, corner = (cu, cv, a0) => [0, 1, 2, 3, 4].map((i) => { const a = (a0 + i * 22.5) * RAD; return [cu + R * Math.cos(a), cv + R * Math.sin(a)]; });
  const L = C.long, foot = 34, head = 30.8, step = 8.1;
  const plate = map([...corner(L - R, C.back - R, 0), ...corner(-L + R, C.back - R, 90), ...corner(-L + R, C.edge + R, 180), [-foot, C.edge], [-head, step], [head, step], [foot, C.edge], ...corner(L - R, C.edge + R, 270)]);
  const hubs = [21.25, -21.25].map((u) => disc(...at(u, C.hub), 5.55, 36)), screws = [[46.4, 52.6], [-46.4, 52.6], [46.9, -2.5], [-46.9, -2.5], [0, 10.9]];
  const wide = map([[foot, C.edge], [head, step], [-head, step], [-foot, C.edge]]), riser = map([[foot, C.edge], [head, step], [-head, step], [-foot, C.edge], [-foot + 1.15, C.edge], [-head + 0.95, step - 1.1], [head - 0.95, step - 1.1], [foot - 1.15, C.edge]]);
  const edgeHoles = [...[24, -24].map((u) => disc(...at(u, -3.4), 2.25, 20)), ...[14, -14].map((u) => rounded(...at(u - 1.9, -0.05), ...at(u + 1.9, -3.55), 1.5, 5)), ...[4, -4].map((u) => { const [x, z] = at(u, 0.6); return rect(x - 2, z - 2, x + 2, z + 2); })];
  for (const s of [-1, 1]) {
    const Y = (d) => C.mid + s * d;
    add(plateY([plate, ...hubs, ...screws.slice(0, 4).map(([u, v]) => disc(...at(u, v), s < 0 ? 1.8 : 1.05, 16)), ...(s < 0 ? [disc(...at(0, 10.9), 1.85, 18)] : []), rounded(...at(-11.2, 35.6), ...at(11.2, 20.4), 1.2)], Y(C.body - 1.15), Y(C.body), "plastic"), shell);
    add(plateY(rounded(...at(-12.0, 36.4), ...at(12.0, 19.6), 1.2), Y(C.body - 1.95), Y(C.body - 1.17), "polycarbonate"), shell);
    add(plateY([wide, ...edgeHoles], Y(C.thick - 1.15), Y(C.thick), "plastic"), shell);
    add(plateY(riser, Y(C.body - 1.15), Y(C.thick - 1.15), "plastic"), shell);
    const deep = C.body - 1.15, half = (a, b, c, d) => { const [x0, z0] = at(a, b), [x1, z1] = at(c, d); add(block(Math.min(x0, x1), Math.max(x0, x1), Math.min(Y(0.04), Y(deep)), Math.max(Y(0.04), Y(deep)), Math.min(z0, z1), Math.max(z0, z1), "plastic"), shell); };
    half(-L + R, C.back - 1.2, L - R, C.back); half(L - 1.2, C.edge + R, L, C.back - R); half(-L, C.edge + R, -L + 1.2, C.back - R);
    half(foot, C.edge, L - R, C.edge + 1.2); half(-L + R, C.edge, -foot, C.edge + 1.2);
    for (const [a, b] of [[7, 12], [16, 20]]) for (const m of [-1, 1]) half(m * a, C.edge, m * b, C.edge + 1.2);
    for (const [cu, cv, a] of [[L - R, C.back - R, 45], [-L + R, C.back - R, 135], [-L + R, C.edge + R, 225], [L - R, C.edge + R, 315]]) {
      const [x, z] = at(cu, cv), loop = [];
      for (let i = 0; i <= 5; i++) { const q = (a - 45 + i * 18) * RAD; loop.push([x - R * Math.sin(q), z + R * Math.cos(q)]); }
      for (let i = 5; i >= 0; i--) { const q = (a - 45 + i * 18) * RAD; loop.push([x - (R - 1.2) * Math.sin(q), z + (R - 1.2) * Math.cos(q)]); }
      add(plateY(loop, Y(0.04), Y(deep), "plastic"), shell);
    }
    for (const [u, v] of screws) add(ringY(...at(u, v), 2.0, 1.02, Math.min(Y(0.04), Y(deep)), Math.max(Y(0.04), Y(deep)), "plastic"), shell);
    for (const [a, b, c, d] of [[-10.6, 2.4, 10.6, 3.2], [-31, 6.2, -13, 7.0], [13, 6.2, 31, 7.0], [9.0, -1.2, 9.8, 1.35], [-9.8, -1.2, -9.0, 1.35]]) half(a, b, c, d);
    add(plateY([map([[-43.9, 55.3], [43.9, 55.3], [43.9, 50.1], [48.6, 50.1], [48.6, 14.0], [31.0, 9.4], [2.7, 9.4], [2.7, 13.6], [-2.7, 13.6], [-2.7, 9.4], [-31.0, 9.4], [-48.6, 14.0], [-48.6, 50.1], [-43.9, 50.1]]), ...[21.25, -21.25].map((u) => disc(...at(u, C.hub), 6.6, 30))], Y(2.12), Y(2.22), "polyester"), liners);
  }
  screws.forEach(([u, v], i) => { const [x, z] = at(u, v), top = i < 4 ? C.mid - C.body : C.mid - C.body + 0.6; add(pan([x, top, z], [0, 1, 0], { d: 2.0, length: i < 4 ? 7.4 : 6.7, headR: 1.75, headH: 0.7, flat: true }), shellScrews); });

  for (const z of [HUB.up, HUB.down]) {
    add(ringY(HUB.x, z, 11.0, 9.7, C.mid - 1.95, C.mid + 1.95, "nylon"), reels);
    add(ringY(HUB.x, z, 9.7, 6.3, C.mid - 0.6, C.mid + 0.6, "nylon"), reels);
    add(ringY(HUB.x, z, 6.3, 5.0, C.mid - 3.1, C.mid + 3.1, "nylon"), reels);
    add(p.array("y", 6, [p.box([HUB.x + 4.45, C.mid, z], [1.16, 5.6, 1.5], "nylon", { snug: true })], "nylon", { at: [HUB.x, C.mid, z], phase: 10 }), reels);
    add(p.cone([HUB.x, C.mid, z], "y", [11.1, 11.1], 3.7, "nylon", { inner: 8.9, arc: [40, 66] }), reels);
    add(ringY(HUB.x, z, C.pack, 11.12, C.mid - 1.905, C.mid + 1.905, "ferrite", { density: 0.35 }), tape);
  }
  const roll = 41.0, rv = -1.6, rr = 3.5, line = rv - rr;
  for (const m of [-1, 1]) {
    const [x, z] = at(m * roll, rv);
    add(ringY(x, z, rr - 0.03, 1.05, C.mid - 2.6, C.mid + 2.6, "nylon"), rollers);
    add(rodY(x, z, 1.0, C.mid - C.body + 1.15, C.mid + C.body - 1.15, "steel"), rollers);
    add(rodY(...at(m * 18.7, line + 0.82), 0.78, C.mid - C.body + 1.15, C.mid + C.body - 1.15, "steel"), rollers);
  }
  const run = [], hubAt = [21.25, C.hub];
  { const du = roll - hubAt[0], dv = rv - hubAt[1], d = Math.hypot(du, dv), base = Math.atan2(dv, du), t = base + Math.acos((C.pack - rr) / d); run.push([hubAt[0] + (C.pack + 0.03) * Math.cos(t), hubAt[1] + (C.pack + 0.03) * Math.sin(t)]); for (let i = 0; i <= 6; i++) { const a = t + ((-Math.PI / 2 - t) * i) / 6; run.push([roll + rr * Math.cos(a), rv + rr * Math.sin(a)]); } run.push([10, line], [0, line]); }
  const path = [...run, ...run.slice(0, -1).reverse().map(([u, v]) => [-u, v])];
  add(p.strip(path.map(([u, v]) => { const [x, z] = at(u, v); return [x, C.mid, z]; }), "y", 3.81, 0.05, "ferrite", { density: 0.13 }), tape);
  const [px] = at(0, line + 0.05);
  add(p.box([px - 1.0, C.mid, C.z], [1.9, 3.6, 4.6], "polyester", { density: 0.4, snug: true }), pad);
  add(p.strip([[-9.4, line + 3.6], [-6.4, line + 2.4], [-2.6, line + 1.98], [2.6, line + 1.98], [6.4, line + 2.4], [9.4, line + 3.6]].map(([u, v]) => { const [x, z] = at(u, v); return [x, C.mid, z]; }), "y", 3.6, 0.14, "copper"), pad);
  add(plateY(rect(...at(-10.8, 1.95), ...at(10.8, 1.45)), C.mid - 3.05, C.mid + 3.05, "steel"), shield);
  for (const m of [-1, 1]) add(plateY(rect(...at(m * 10.8, 1.95), ...at(m * 10.3, -0.6)), C.mid - 3.05, C.mid + 3.05, "steel"), shield);
  M.mark("cassette", [HUB.x + C.hub, C.mid, C.z]);
  cells(add, part);
}

function cells(add, { cans, cathodes, anodes }) {
  const { y, z: zs, x0, x1 } = CELLS, r = CELLS.r - 0.05;
  for (const z of zs) {
    const loop = (points, material, to, extra) => add(p.turned("x", points, material, { at: [0, y, z], ...extra }), to), end = x1 - 0.05;
    loop([[x0 + 0.75, r - 0.02], [end - 1.75, r - 0.02], [end - 1.45, r - 0.4], [end - 1.3, 2.75], [end, 2.6], [end, 0.02], [end - 0.28, 0.02], [end - 0.28, 2.3], [end - 1.55, 2.45], [end - 1.72, r - 0.6], [end - 1.95, r - 0.28], [x0 + 1.0, r - 0.28], [x0 + 0.7, r - 0.9], [x0 + 0.45, r - 0.9], [x0 + 0.5, r - 0.3]], "steel", cans);
    add(rodX(y, z, 5.7, x0, x0 + 0.32, "steel"), cans);
    add(p.tube([(x0 + end) / 2 - 0.3, y, z], "x", r + 0.05, r, end - x0 - 3.0, "pvc"), cans);
    add(p.tube([(x0 + end) / 2 + 0.7, y, z], "x", r - 0.32, 4.55, 43.5, "cathode"), cathodes);
    add(p.tube([(x0 + end) / 2 + 0.7, y, z], "x", 4.55, 4.3, 44.2, "paper"), anodes);
    add(p.tube([(x0 + end) / 2 + 0.6, y, z], "x", 4.28, 0.76, 42.0, "anode"), anodes);
    add(rodX(y, z, 0.75, x0 + 0.32, x0 + 34, "brass"), anodes);
    loop([[x0 + 0.75, 0.8], [x0 + 0.75, r - 0.95], [x0 + 1.3, r - 0.35], [x0 + 2.0, r - 0.35], [x0 + 1.7, 2.6], [x0 + 3.2, 2.0], [x0 + 3.2, 0.8]], "nylon", anodes);
  }
}
