import * as p from "../../kit/parts.mjs";
import * as S from "./shape.mjs";
import { sheet, bySide, byFront, acrossAt, pace, CORD_R, cordPath, headRear } from "./helmet.mjs";
import { carrier, cupSurface, twisted, WORN } from "./carrier.mjs";

const { mix, smooth, unit, sub, plus, dot, cross, len, CENTRE } = S;
const SIDES = [1, -1];
export const JACK = [-64, -58, -76];

export function cap({ add, many, P }) {
  const cut = (q, part) => add({ ...q, density: -(q.density ?? 1) }, part);
  const { frames, ends, cable, kit } = carrier({ add, many, P }, { pose: WORN });
  const skin = (by) => S.offset(S.head, by), onHead = (q, by = 0) => { const d = S.toward(q), n = S.normalAt(S.head, d); return plus(S.at(S.head, d), n, by); };
  const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
  const FACE = [[-47, 260], [-47, 222], [-43, 184], [-38, 165], [-30, 134], [-32, 99], [-30, 76], [-14, 57], [10, 49], [40, 51], [62, 62], [80, 72], [130, 73], [130, 260]];
  const WIDE = [[73, 50], [110, 55], [150, 55], [205, 50], [231, 46], [260, 46]], wideAt = (z) => S.line(WIDE, z);
  const middle = [...WIDE.map(([z, x]) => [x, z]), ...[...WIDE].reverse().map(([z, x]) => [-x, z])];
  add(sheet(skin(0.5), 0.45, "polyester", { front: bySide(FACE), side: byFront(middle) }, {}, 112), P.capCentre);
  const ears = Object.fromEntries(Object.values(frames).map((f) => { const { o, reach } = cupSurface(f), pts = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 2 * Math.PI, d = [0, Math.cos(a), Math.sin(a)], r = reach(d) * 0.9; return [o[1] + d[1] * r, o[2] + d[2] * r]; }); return [f.side, pts]; }));
  for (const s of SIDES) {
    const side = s > 0 ? "left" : "right", f = frames[side], { o, reach } = cupSurface(f, 0.6), outward = byFront([[s * (Math.abs(o[0]) - 11.5), -60], [s * 140, -60], [s * 140, 260], [s * (Math.abs(o[0]) - 11.5), 260]]);
    add(sheet(skin(0.45), 0.35, "nylon", { front: bySide([FACE, ears[side]]), side: byFront([...WIDE.map(([z, x]) => [s * x, z]), [s * 120, 260], [s * 120, 40]]) }, { density: 1.4 }, 112), P.capSides);
    const root = f.at(side === "left" ? [417, 294] : [246, 271], 0), front = s;
    add(sheet(reach, 0.35, "nylon", { side: outward, front: bySide(side === "right" ? [[root[1] + 13, 260], [root[1] + 13, root[2] - 10], ...[[262, 318], [320, 312], [352, 388], [352, 450]].map((q) => f.yz(q)), [30, -60], [160, -60], [160, 260]] : [[root[1] + 13, -60], [root[1] + 13, 260], [160, 260], [160, -60]]) }, { density: 1.4 }, 112, o), P.capSides);
  }
  const ribbon = (pts, wide, thick, m, part, by, e = {}) => { const q = pts.map((c) => onHead(c, by)), sides = q.slice(0, -1).map((a, i) => unit(cross(sub(q[i + 1], a), S.normalAt(S.head, S.toward(a))))); add({ ...p.strip(q, "z", wide, thick, m, e), sides }, part); return q; };
  const stitch = (pts, part, by, aside = 0, every = 3.6, long = 2.4) => { const q = pace(pts.map((c) => onHead(c, by)), every); for (let i = 0; i + 1 < q.length; i++) { const t = unit(sub(q[i + 1], q[i])), n = S.normalAt(S.head, S.toward(q[i])), a = plus(q[i], cross(t, n), aside); add(p.wire([a, plus(a, t, long)], 0.17, "polyester", { density: 1.3 }), part); } };
  const aloft = (x, y) => { let lo = 100, hi = 260; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, q = sub([x, y, m], CENTRE), l = len(q); if (l > S.head(q.map((v) => v / l))) hi = m; else lo = m; } return [x, y, lo]; };
  for (const [at, x1] of [[(x) => aloft(x, -8), 46], [(x) => { const q = aloft(x, 53); return q; }, 50]]) { const pts = span(-x1, x1, 52).map(at); ribbon(pts, 16, 0.9, "polyester", P.bands, 1.02); for (const o of [-6.6, 6.6]) stitch(pts, P.bands, 1.6, o); }
  { const pts = span(-54, 54, 52).map((x) => [x, headRear(x, 138), 138]); ribbon(pts, 16, 0.9, "polyester", P.bands, 1.02); for (const o of [-6.6, 6.6]) stitch(pts, P.bands, 1.6, o); }
  for (const s of SIDES) {
    const edge = []; for (let i = 0; i <= 26; i++) { const t = mix(-0.62, 1.32, i / 26), y = 15 + 98.5 * Math.sin(t) * 0.86, z = 117 + 114 * Math.cos(t) * 0.92; edge.push([s * wideAt(z), y, z]); }
    ribbon(edge, 6, 0.6, "nylon", P.capSeams, 0.85); for (const o of [-2, 2]) stitch(edge, P.capSeams, 1.2, o);
    const rim = pace(FACE.slice(2, 8).map(([y, z]) => acrossAt(S.head, y + 2, z, s)), 7); ribbon(rim, 5, 0.7, "nylon", P.capSeams, 0.9); stitch(rim, P.capSeams, 1.3);
    const side = s > 0 ? "left" : "right", f = frames[side], back = side === "right" ? [[556, 112], [567, 150], [577, 190], [585, 226], [587, 262], [577, 304], [560, 343], [530, 382]] : [[136, 100], [120, 138], [105, 176], [90, 212], [79, 250], [78, 290], [91, 330], [120, 370]], tape = back.map((q, i) => { const c = f.at(q, -10.4 - 0.2 * i), skull = Math.abs(acrossAt(S.head, c[1], c[2], s)[0]); return [s * Math.min(Math.abs(c[0]), skull + 1.3), c[1], c[2]]; });
    const run = tape.slice(0, -1).map((a, i) => unit(sub(tape[i + 1], a))); add({ ...p.strip(tape, "z", 13, 0.5, "nylon"), sides: run.map((t) => unit(cross(t, unit([s, 0.9, 0])))) }, P.zips);
    const teeth = pace(tape, 1.6), way = unit(cross(run[3], unit([s, 0.9, 0]))); add(p.wire(teeth.map((q, i) => plus(plus(q, unit([s, 0.9, 0]), 0.7), way, i % 2 ? 1.5 : -1.5)), 0.4, "nylon", { density: 1.6 }), P.zips);
    const slide = plus(tape.at(-2), unit([s, 0.9, 0]), 1.3); add(p.box(slide, [8, 7.4, 1.9], "brass", { u: run.at(-1), v: way, r: 0.5 }), P.zips); cut(p.box(slide, [5.4, 1.4, 1.8], "brass", { u: run.at(-1), v: way }), P.zips); add(p.box(plus(plus(slide, run.at(-1), 9), unit([s, 0.9, 0]), 0.9), [15, 4.6, 0.9], "brass", { u: run.at(-1), v: way, r: 0.3 }), P.zips);
  }

  const cordLine = cordPath(), right0 = frames.right.at([584, 236], 1.4), left0 = frames.left.at([94, 247], 3.2);
  const cord = [plus(right0, [0, 1, 0], 3), ...cordLine, plus(left0, [0, 1, 0], 3)];
  add(p.wire(cord, CORD_R, "nylon", { bore: CORD_R - 0.5, density: 1.3, smooth: true, tension: 0.5 }), P.harness);
  for (const e of [1, cord.length - 2]) { const t = unit(sub(cord[e + 1], cord[e - 1])); add(p.tube(cord[e], t, CORD_R + 1.3, CORD_R + 0.05, 14, "nylon", { density: 1.2 }), P.harness); }
  ends.branch.forEach((r, i) => { const o = [[1.7, 0], [-0.9, 1.5], [-0.9, -1.5]][i], mid = cordLine.map((q, k) => { const t = unit(sub(cordLine[Math.min(cordLine.length - 1, k + 1)], cordLine[Math.max(0, k - 1)])), n = unit(cross(t, [0, 0, 1])), a = k * 1.5, x = o[0] * Math.cos(a) - o[1] * Math.sin(a), y = o[0] * Math.sin(a) + o[1] * Math.cos(a); return plus(plus(q, n, x), cross(n, t), y); }); cable([...r, ...mid, ...ends.left[i]]); });

  const c = JACK, long = unit([0.42, -1, 0]), wide = unit(cross([0, 0, 1], long)), stad = (l, w, z0, z1, m, part, hole, e = {}) => { const ring = (L, W) => { const out = [], r = W / 2, h = L / 2 - r; for (const g of [1, -1]) for (let i = 0; i <= 10; i++) { const a = (-90 + i * 18) * Math.PI / 180, u = g * (h + r * Math.cos(a)), v = g * r * Math.sin(a); out.push([c[0] + long[0] * u + wide[0] * v, c[1] + long[1] * u + wide[1] * v]); } return out; }; add({ kind: "outline", view: "top", points: hole ? [ring(l, w), ring(...hole)] : ring(l, w), z: c[2] + (z0 + z1) / 2, thickness: Math.abs(z1 - z0), material: m, smooth: false, ...e }, part); };
  stad(41, 18, -9, 9, "aluminium", P.connector, [36, 13]); stad(41, 18, 9, 10.6, "aluminium", P.connector, [27, 11.6]); stad(38, 16, 10.6, 17, "aluminium", P.connector, [34.6, 12.6]);
  stad(43, 20, 5.2, 7.4, "aluminium", P.connector, [40.9, 17.9]); stad(43, 20, -6.4, -4.4, "aluminium", P.connector, [40.9, 17.9]);
  stad(33, 14, -18.5, -9, "aluminium", P.connector, [30.4, 11.4]); stad(36.2, 13.2, -10.6, -9.05, "aluminium", P.connector, [30.4, 11.4]);
  stad(30.3, 11.3, -16.5, -5.5, "plastic", P.connector, null, { density: 1.3 }); stad(27.56, 7.4, -5.5, -4.6, "aluminium", P.connector);
  for (const g of [-1, 1]) { const q = plus(c, long, g * 15.6); add(p.cyl(plus(q, [0, 0, 1], -7), "z", 1.1, 15, "steel"), P.connector); add(p.cyl(plus(q, [0, 0, 1], 1.4), "z", 1.9, 2, "steel"), P.connector); }
  const sockets = Array.from({ length: 21 }, (_, i) => { const top = i < 11, u = (top ? i - 5 : i - 11 - 4.5) * 1.27, v = top ? 0.55 : -0.55; return plus(plus(c, long, u), wide, v); });
  for (const q of sockets) { add(p.tube(plus(q, [0, 0, 1], -11), "z", 0.4, 0.2, 10, "copper"), P.connector); add(p.cyl(plus(q, [0, 0, 1], -4.4), "z", 0.36, 3.6, "copper"), P.connector); }
  const k = kit(frames.right), exit = [[207, 419.5], [190, 427.5], [172, 435], [150, 445], [128, 456]].map((q) => k.at(q, 1.2)), last = exit.at(-1), axis0 = [...exit, plus(last, [1.6, -4.5, -12]), [-82, -65, -2], [-74, -64, -26], [-67, -60, -42], plus(c, [0, 0, 1], 24), plus(c, [0, 0, 1], 12)], axis = [];
  for (let i = 0; i + 1 < axis0.length; i++) for (let j = 0; j < 4; j++) { const q = (n) => axis0[Math.max(0, Math.min(axis0.length - 1, n))], f = j / 4, [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; axis.push(b.map((_, m) => 0.5 * (2 * b[m] + (d[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * f * f + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * f ** 3))); }
  axis.push(axis0.at(-1));
  const lines = twisted(axis, ends.relief.across, 14, (f) => [mix(5.9, 4.6, smooth(f * 5)) * (f > 0.86 ? mix(1, 0.72, (f - 0.86) / 0.14) : 1), mix(2.4, 3.2, smooth(f * 5))], 4.2, 0, 1.05);
  const order = lines.map((l, i) => ({ i, u: dot(sub(l.at(-1), c), long) })).sort((a, b) => a.u - b.u).map((q) => q.i), slots = [0, 11, 1, 12, 3, 13, 15, 5, 16, 17, 7, 19, 9, 20].map((i) => ({ i, u: dot(sub(sockets[i], c), long) })).sort((a, b) => a.u - b.u).map((q) => q.i);
  lines.forEach((l, i) => { const pin = ends.pins[9 - Math.min(9, Math.floor((i * 10) / 14))], q = sockets[slots[order.indexOf(i)]]; add(p.wire([pin, ...l, plus(q, [0, 0, 1], 2.6), plus(q, [0, 0, 1], -3.4)], 0.22, "copper", { sheath: { r: 0.52, material: "ptfe" }, smooth: true, tension: 0.6 }), P.wiring); });
  const sleeve = axis.filter((q, i) => i > 13 && q[2] > c[2] + 27); add(p.wire(sleeve, 8, "nylon", { bore: 7.6, density: 1.3 }), P.pigtail);
  { add(p.wire(axis.slice(6, 14), 9.7, "rubber", { bore: 8.15, density: 0.6 }), P.boot); add(p.tube(plus(c, [0, 0, 1], 23.4), "z", 8.5, 8, 12.6, "nylon", { density: 1.6 }), P.pigtail); for (let i = 0; i < 6; i++) add(p.tube(plus(c, [0, 0, 1], 18.2 + i * 0.9), "z", 8.9, 8.5, 0.5, "ptfe"), P.pigtail); }

  const tabs = SIDES.map((s) => { const f = frames[s > 0 ? "left" : "right"], q = f.at(s > 0 ? [318, 410] : [372, 414], -5); return { s, at: q }; }), under = [[1, 60, -34, 30], [1, 46, -56, 10], [1, 27, -68, -2], [1, 0, -72, -6], [1, -27, -68, -2], [1, -46, -56, 10], [1, -60, -34, 30]].map(([, x, y, z]) => [x, y, z]), strap = [tabs[0].at, ...under, tabs[1].at];
  for (const o of [-3.4, 3.4]) add(p.wire(strap.map((q) => plus(q, unit([0, 0.8, -0.6]), o)), 1.5, "nylon", { smooth: true, tension: 0.6, density: 0.9 }), P.chin);
  add({ ...p.strip(pace([under[1], under[2], under[3], under[4], under[5]], 9), "z", 24, 4.4, "nylon", { density: 0.55 }), sides: undefined, axis: "y" }, P.chin);
  for (const { s, at } of tabs) { const t = unit(sub(strap[s > 0 ? 1 : 7], at)), n = unit([s, 0, 0.25]), v = unit(cross(t, n)); add(p.box(plus(at, t, 9), [22, 15, 1.6], "nylon", { u: t, v, density: 1.2 }), P.chin); add(p.tube(plus(plus(at, t, 10), n, 1.4), n, 5.2, 2.1, 1.4, "brass"), P.chin); add(p.cyl(plus(plus(at, t, 10), n, -1.3), n, 4, 1.2, "brass"), P.chin); }
  { const a = strap[7], t = unit(sub(strap[6], a)), v = unit([0, 0.8, -0.6]), side = unit(sub(v, t.map((q) => q * dot(v, t)))), n = cross(t, side), b = plus(plus(a, t, 6), n, dot(n, [1, 0, 0]) > 0 ? -1 : 1); for (const o of [-8.6, 8.6]) add(p.box(plus(b, side, o), [22, 1.2, 5.6], "steel", { u: t, v: side }), P.chin); for (const o of [-9.6, 0, 9.6]) add(p.cyl(plus(b, t, o), side, 1.1, 18, "steel"), P.chin); add(p.box(plus(b, n, 2.6), [15, 15.6, 0.9], "steel", { u: t, v: side }), P.chin); add({ ...p.strip([plus(b, n, 1), plus(plus(b, t, -8), n, 4), plus(plus(b, t, -13), [0, -0.2, -1], 15), plus(plus(b, t, -15), [0, -0.2, -1], 30)], "y", 13, 0.9, "nylon") }, P.chin); }
  return { frames, ends };
}
