import * as p from "../../kit/parts.mjs";
import * as H from "./hardware.mjs";
import { EDGE, LINES, between, offset, on } from "./lines.mjs";
import { tuck } from "./dress-fan.mjs";
import { beamArcOf } from "../../kit/beam.mjs";

const X0 = 790, A = [1, 0, 0];
const { C, out, round, add, sub, mul, unit, size, cross, across } = H;
const ring = (x0, x1, r, q, material, extra) => H.ring(x0, x1, Array.isArray(r) ? r : [r, r], Array.isArray(q) ? q : [q, q], material, extra);
const mix = (a, b, t) => a + (b - a) * t;
const bar = (a, b, wide, thick, material, side = A, extra = {}) => { const d = sub(b, a), l = size(d), u = mul(d, 1 / l), v0 = sub(side, mul(u, H.dot(side, u))), v = unit(size(v0) > 1e-3 ? v0 : across(u)); return p.box(mul(add(a, b), 0.5), [l, wide, thick], material, { u, v, ...extra }); };
const rod = (a, b, r, material, bore = 0, extra = {}) => (bore ? p.tube(mul(add(a, b), 0.5), unit(sub(b, a)), r, bore, size(sub(b, a)), material, extra) : p.cyl(mul(add(a, b), 0.5), unit(sub(b, a)), r, size(sub(b, a)), material, extra));
const layer = (line, x0, x1, from, to, material, extra = {}) => { const run = between(line, x0, x1), made = []; for (let i = 0; i + 1 < run.length; i++) { const [a, u] = run[i], [b, v] = run[i + 1]; made.push(ring(a, b, [u - Math.min(from, to), v - Math.min(from, to)], [u - Math.max(from, to), v - Math.max(from, to)], material, extra)); } return made; };
const loft = (a, b, material, extra = {}) => { const made = []; for (let i = 0; i + 1 < a.length; i++) made.push(...p.turned("x", [a[i], a[i + 1], b[i + 1], b[i]], material, extra)); return made; };
const plate = (x, r, deg, [along, around, tall], material, extra = {}) => p.box(C(x, r, deg), [along, around, tall], material, { u: A, v: round(deg), ...extra });
const row = (x, r, count, d, L, deg, material = "steel") => p.array("x", count, [p.cyl([x, 0, r], "z", d / 2, L, material)], material, deg ? { phase: -deg[1], sweep: deg[1] - deg[0] } : {});
const hat = (x, line, tall, wide, deg, material = "carbon") => { const strip = (a, b, up, low) => ring(a, b, [line(a) - up, line(b) - up], [line(a) - low, line(b) - low], material, { deg }); return [strip(x - wide / 2, x - wide / 2 + 2.4, 0, tall), strip(x + wide / 2 - 2.4, x + wide / 2, 0, tall), strip(x - wide / 2, x + wide / 2, tall, tall + 2.4), strip(x - wide / 2 - 16, x - wide / 2, 0, 2.2), strip(x + wide / 2, x + wide / 2 + 16, 0, 2.2)]; };
const facing = (axis, dir) => { const mid = (beamArcOf(axis, dir) * 180) / Math.PI; return [mid - 90, mid + 90]; };
const loom = (pts, od, ends = ["plug", "plug"]) => H.harness(pts, { od, ends, fill: 0.4 });

function inlet(M, P) {
  const lip = between(LINES.outer, EDGE.lip, EDGE.joint), low = between(LINES.throat, EDGE.lip, EDGE.joint), t = 3.2;
  M.many(loft(lip, offset(lip, t), "aluminium", { skin: true }), P.inlet);
  M.many(loft(low, offset(low, -t), "aluminium", { skin: true }), P.inlet);
  M.many(layer(LINES.outer, EDGE.joint, EDGE.front - 2, 0, 2.6, "carbon", { skin: true }), P.inlet);
  M.many([...layer(LINES.throat, EDGE.joint, 20, 0, -1.3, "carbon", { skin: true }), ...layer(LINES.throat, EDGE.joint, 20, -38, -40.4, "carbon")], P.inlet);
  const web = (x, r0, r1, n, material) => [ring(x - 1.2, x + 1.2, r1, r0, material), ring(x, x + 26, r1, r1 - 2.4, material), ring(x, x + 26, r0 + 2.4, r0, material), p.array("x", n, [p.box([x + 10, 0, (r0 + r1) / 2], [18, 2.2, r1 - r0 - 10], material), p.box([x + 19, 9, (r0 + r1) / 2], [2.2, 18, r1 - r0 - 10], material)], material)];
  const j = EDGE.joint;
  M.many([...web(j + 2, on(LINES.throat, j) + 41, on(LINES.outer, j) - 4, 60, "titanium"), ...web(-34, on(LINES.throat, 0) + 41, on(LINES.outer, 0) - 5, 48, "titanium")], P.inlet);
  M.many([row(j - 14, on(LINES.outer, j - 14) - 6.8, 150, 5, 12), row(j + 14, on(LINES.outer, j + 14) - 6.8, 150, 5, 12), row(-14, on(LINES.outer, -14) - 6.8, 150, 5, 12), row(j - 14, on(LINES.throat, j - 14) + 6, 120, 5, 10)], P.inlet);
  for (const x of [-960, -650, -340]) M.many(hat(x, (v) => on(LINES.outer, v) - 2.7, 34, 46), P.inlet);
  M.many([ring(20, EDGE.flange, 1604, 1521, "aluminium"), ring(-4, 20, [1580, 1604], [1562, 1562], "aluminium"), p.array("x", 60, [p.box([6, 0, 1590], [28, 6, 34], "aluminium")], "aluminium", { phase: 3 })], P.inlet);
  for (const deg of [45, 135, 225, 315]) M.many([plate(-650, on(LINES.outer, -650) - 14, deg, [96, 96, 22], "aluminium"), p.tube(C(-650, on(LINES.outer, -650) - 10, deg), out(deg), 24, 13, 24, "steel")], P.inlet);
  { const x = -170, deg = 349, r = on(LINES.outer, x); M.many([...between(LINES.outer, x - 95, x + 95).slice(0, -1).map(([a, u], i, l) => { const [b, v] = i + 1 < l.length ? l[i + 1] : [x + 95, on(LINES.outer, x + 95)]; return ring(a, b, [u - 0.15, v - 0.15], [u - 2.45, v - 2.45], "carbon", { deg: [deg - 1.86, deg + 1.86], density: -0.8 }); }), ...[-1, 1].map((s) => bar(C(x - 100, r - 3, deg), add(C(x + 100, r - 52, deg), mul(round(deg), s * 60)), 5, 40, "carbon", round(deg))), bar(C(x - 100, r - 4, deg), C(x + 96, r - 66, deg), 116, 3, "carbon", round(deg)), p.tube(C(x + 150, r - 78, deg), "x", 46, 43.6, 130, "carbon")], P.inlet); }

  const RX = -1535, RR = 1676;
  M.add(p.wire(H.routed([[RX, 197, RR], [RX, 317, RR], [RX, 77, RR], [RX, 196.9, RR]], 1.5), 30, "titanium", { bore: 28.6, smooth: false }), P.antiIceInlet);
  M.add(p.array("x", 120, [p.cyl(add([RX, 0, RR], mul(unit([-1, 0, 1]), 29.3)), unit([-1, 0, 1]), 1.8, 0.7, "titanium", { density: -1 }), p.cyl(add([RX, 0, RR], mul(unit([-1, 0, -1]), 29.3)), unit([-1, 0, -1]), 1.8, 0.7, "titanium", { density: -1 })], "titanium"), P.antiIceInlet);
  M.add(p.array("x", 18, [p.tube([RX, 0, RR], "y", 35, 30.2, 22, "steel"), p.box([RX + 60, 0, RR + 26], [92, 22, 3], "titanium", { u: unit([1, 0, 0.62]), v: [0, 1, 0] }), p.box([RX + 60, 0, RR - 26], [92, 22, 3], "titanium", { u: unit([1, 0, -0.62]), v: [0, 1, 0] }), p.box([RX + 190, 0, RR + 26], [186, 26, 3], "titanium", { density: 0.8 })], "titanium", { phase: 10 }), P.antiIceInlet);
  const feed = [[-42, 197, tuck(1790)], [-120, 197, 1764], [-700, 197, 1752], [-1180, 197, 1744], [-1330, 197, 1730], [-1460, 197, 1700], [RX + 6, 197, RR + 6]];
  M.many(H.pipe(feed, { od: 63.5, wall: 0.9, material: "titanium", ends: ["flange", null] }), P.antiIceInlet);
  M.many([p.tube(C(-34, 1764, 197), "x", 58, 33, 10, "titanium"), p.tube(C(j + 4, 1741, 197), "x", 62, 33, 10, "titanium"), ...[-340, -650, -960].flatMap((x) => [p.tube(C(x, 1753, 197), "x", 36, 31.8, 24, "steel"), plate(x, (1786 + on(LINES.outer, x) - 36) / 2, 197, [30, 4, on(LINES.outer, x) - 36 - 1786], "titanium")])], P.antiIceInlet);
  M.many([...[-1, 1].map((s) => p.box(add(C(j - 60 + s * 34, on(LINES.outer, j - 60) - 14, 180), [0, 0, 0]), [3, 320, 14], "titanium")), ...Array.from({ length: 7 }, (_, k) => p.box(add(C(j - 60, on(LINES.outer, j - 60) - 14, 180), [0, (k - 3) * 44, 0]), [66, 3, 16], "titanium")), ...[-1, 1].map((s) => p.box(add(C(j - 60, on(LINES.outer, j - 60) - 32, 180), [0, s * 162, 0]), [70, 3, 46], "titanium"))], P.antiIceInlet);

  const px = -430, pd = 15, pr = on(LINES.throat, px), face = C(px, pr - 48, pd);
  M.many([p.box(face, [58, 15, 96], "titanium", { u: A, v: round(pd), r: 6, hollow: 3 }), p.cyl(C(px - 18, pr - 60, pd), "x", 5, 40, "steel"), p.cyl(C(px + 8, pr - 72, pd), out(pd), 3, 60, "ceramic"), plate(px, pr + 2, pd, [110, 74, 5], "titanium"), plate(px, pr + 58, pd, [84, 60, 34], "steel", { hollow: 3 }), ...H.plug(C(px + 44, pr + 62, pd), A, 14), ...H.plug(add(C(px + 44, pr + 62, pd), mul(round(pd), 24)), A, 14), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => p.cyl(add(C(px, pr + 4, pd), add([a * 46, 0, 0], mul(round(pd), b * 29))), out(pd), 3.6, 14, "steel")))], P.inlet);
  const bulk = (deg) => [-46, deg, tuck(1890)];
  M.many([...[11, 11.9, 12.8, 13.7].flatMap((d) => [p.tube(C(-20, tuck(1890), d), "x", 14, 7, 46, "aluminium"), ...H.plug(C(-46, tuck(1890), d), [-1, 0, 0], 12)]), ...loom([bulk(11), [-150, 11.5, 1820], [-330, 14, 1660], [px + 66, 15, pr + 62]], 9.5, [null, "plug"]), ...loom([bulk(12.8), [-160, 13, 1810], [-330, 16, 1650], [px + 66, 15.9, pr + 62]], 9.5, [null, "plug"]), ...loom([bulk(13.7), [-120, 20, 1868], [-90, 40, 1876], [-70, 60, 1890]], 9.5, [null, "plug"]), ...loom([bulk(13.7), [-130, 4, 1868], [-110, 340, 1876], [-90, 320, 1876], [-70, 300, 1890]], 9.5, [null, "plug"]), ...loom([bulk(11.9), [-180, 30, 1780], [-240, 90, 1764], [-260, 150, 1764], [-250, 190, 1800], [-222, 194.6, 1834], [-206, 196.28, 1836]], 12.7, [null, "plug"]), p.tube(C(-190, 1808, 197), out(197), 15, 8, 32, "steel"), p.box(C(-190, 1836, 197), [44, 38, 40], "steel", { u: A, v: round(197), hollow: 2 }), p.cyl(C(-190, 1832, 197), out(197), 11, 24, "copper", { density: 0.6 })], P.inletWiring);
  for (const deg of [60, 300]) M.many([plate(-46, 1896, deg, [44, 60, 40], "aluminium", { hollow: 3 }), p.cyl(C(-18, 1900, deg), "x", 14, 40, "steel"), p.cyl(C(-18, 1900, deg), "x", 9, 30, "copper", { density: 0.7 })], P.inletWiring);
}

function fanCowl(M, P, side) {
  const part = side > 0 ? P.cowlRight : P.cowlLeft, d0 = side > 0 ? 1 : 181, d1 = side > 0 ? 179 : 359, deg = [d0, d1], top = side > 0 ? 1 : 359, low = side > 0 ? 179 : 181, mast = [1500, 1908];
  const skin = (x0, x1, arc) => M.many(layer(LINES.outer, x0, x1, 0, 3.4, "carbon", { deg: arc, skin: true }), part);
  skin(3, mast[0], deg); skin(mast[0], mast[1], side > 0 ? [d0, 177.7] : [182.3, d1]); skin(mast[1], EDGE.cowl - 3, deg);
  for (const x of [52, 330, 620, 910, 1200, 1470, 1760, 1950, 2128]) M.many(hat(x, (v) => on(LINES.outer, v) - 3.5, 12, 42, x > mast[0] - 60 && x < mast[1] + 60 ? (side > 0 ? [d0 + 1.4, 176.6] : [183.4, d1 - 1.4]) : [d0 + 1.4, d1 - 1.4]), part);
  for (const x of [8, EDGE.cowl - 10]) M.many([ring(x - 4, x + 4, on(LINES.outer, x) - 3.4, on(LINES.outer, x) - 16, "aluminium", { deg }), row(x, on(LINES.outer, x) - 6.8, 74, 4.8, 12, deg)], part);
  const rail = (d, x0, x1) => { const n = 4; for (let k = 0; k < n; k++) { const a = mix(x0, x1, k / n), b = mix(x0, x1, (k + 1) / n), r = on(LINES.outer, (a + b) / 2) - 14; M.many([plate((a + b) / 2, r, d, [b - a - 2, 34, 3], "aluminium"), plate((a + b) / 2, r + 5, d + (d < 90 || (d > 180 && d < 270) ? 1 : -1) * 0.5, [b - a - 2, 3, 20], "aluminium")], part); } };
  rail(top + side * 0.9, 12, EDGE.cowl - 12); rail(low - side * 0.9, 12, mast[0] - 8); rail(low - side * 0.9, mast[1] + 8, EDGE.cowl - 12);
  for (const x of [170, 690, 1210, 1900]) { const c = C(x, on(LINES.outer, x) - 22, top + side * 0.8), t = round(top); M.many([p.box(c, [70, 30, 44], "aluminium", { u: A, v: t }), p.tube(add(c, mul(t, -side * 14)), "x", 17, 8, 70, "titanium"), p.cyl(add(c, mul(t, -side * 14)), "x", 7.8, 96, "steel"), ...[-22, 22].map((e) => p.cyl(add(c, add([e, 0, 0], mul(out(top), 16))), out(top), 4, 22, "steel"))], part); }
  for (const x of [230, 760, 1290, 2040]) {
    const c = C(x, on(LINES.outer, x) - 16, low), t = round(low);
    M.many(side > 0 ? [p.box(add(c, mul(t, -30)), [58, 40, 26], "titanium", { u: A, v: t }), p.tube(add(c, mul(t, -10)), "x", 13, 7, 52, "steel")] : [p.box(add(c, mul(t, 34)), [64, 50, 28], "titanium", { u: A, v: t, hollow: 4 }), p.box(add(c, add(mul(t, 12), mul(out(low), 6))), [26, 92, 9], "steel", { u: A, v: t }), p.cyl(add(c, mul(t, 28)), "x", 6, 62, "steel"), p.box(add(c, add(mul(t, 40), mul(out(low), 14))), [44, 116, 4], "steel", { u: A, v: t }), p.coil(add(c, mul(t, 44)), t, 8, 40, 6, 2, "steel")], part);
  }
  const door = (x, d, along, around) => { const r = on(LINES.outer, x) - 11; M.many([...[-1, 1].flatMap((s) => [plate(x + (s * along) / 2, r, d, [14, around, 5], "aluminium"), p.box(add(C(x, r, d), mul(round(d), (s * around) / 2)), [along, 14, 5], "aluminium", { u: A, v: round(d) })]), ...[-0.3, 0.3].map((f) => p.cyl(add(C(x, r - 4, d), mul(round(d), -0.44 * around)), [1, 0, 0], 6, 60, "steel", {})).slice(0, 1), ...[-0.3, 0.3].map((f) => p.box(add(C(x + f * along, r, d), mul(round(d), 0.42 * around)), [30, 44, 8], "steel", { u: A, v: round(d) }))], part); };
  if (side > 0) door(1230, 97, 300, 260); else { door(110, 206, 180, 200); const x = 1700, d = 219, wide = 7.6, at = (v) => on(LINES.outer, v); for (let k = 0; k < 11; k++) { const a = x - 204 + k * 37.4, b = a + 36; M.add(ring(a, b, [at(a) + 3, at(b) + 13], [at(a) + 0.8, at(b) + 10.8], "titanium", { deg: [d - wide, d + wide] }), part); } M.many([ring(x - 222, x + 222, [at(x - 222) + 0.8, at(x + 222) + 0.8], [at(x - 222) + 0.1, at(x + 222) + 0.1], "carbon", { deg: [d - wide - 0.3, d + wide + 0.3] }), ...[-1, 1].map((s) => ring(x + s * 216 - 7, x + s * 216 + 7, at(x + s * 216) + 14, at(x + s * 216) + 0.2, "titanium", { deg: [d - wide - 0.4, d + wide + 0.4] })), ...[-1, 1].map((s) => p.box(C(x, at(x) + 7, d + s * (wide + 0.2)), [440, 12, 14], "titanium", { u: A, v: round(d + s * wide) }))], part); }
}

function reverser(M, P, side) {
  const part = side > 0 ? P.reverserRight : P.reverserLeft, wiring = side > 0 ? P.reverserWiringRight : P.reverserWiringLeft, arc = (a, b) => (side > 0 ? [a, b] : [360 - b, 360 - a]), full = arc(2, 178), duct = arc(12, 171), at = (d) => (side > 0 ? d : 360 - d);
  M.many(layer(LINES.outer, EDGE.cowl + 3, 4440, 0, 2, "carbon", { deg: full, skin: true }), part);
  M.many(layer(LINES.outer, EDGE.cowl + 20, 4300, 20, 22, "carbon", { deg: arc(3, 177) }), part);
  M.many(layer(LINES.outer, 4440, EDGE.exit, 0, 3, "titanium", { deg: full, skin: true }), part);
  M.many([...layer(LINES.duct, 2884, EDGE.exit - 6, 0, -1.4, "carbon", { deg: duct, skin: true }), ...layer(LINES.duct, 2884, 4470, -30, -32, "carbon", { deg: duct })], part);
  for (const x of [2900, 3300, 3700, 4100]) { const r1 = on(LINES.outer, x) - 24, r0 = on(LINES.duct, x) + 34; if (r1 - r0 > 24) M.many([ring(x - 1.2, x + 1.2, r1, r0, "carbon", { deg: arc(4, 176) }), ring(x - 14, x + 14, r1, r1 - 2.4, "carbon", { deg: arc(4, 176) }), ring(x - 14, x + 14, r0 + 2.4, r0, "carbon", { deg: arc(4, 176) })], part); }

  M.many([...p.turned("x", [[2004, 1592], [2011.6, 1534], [2014.4, 1534], [2022, 1592]], "aluminium", { arc: H.span(...arc(4, 176)) }), ring(2004, 2066, 1600, 1590, "aluminium", { deg: arc(4, 176) }), ring(2060, 2064, 1746, 1514, "aluminium", { deg: arc(4, 176) }), ring(2262, 2266, 1746, 1506, "aluminium", { deg: arc(4, 176) }), ring(2060, 2266, 1750, 1746, "aluminium", { deg: arc(4, 176) }), ...layer(LINES.duct, 2036, 2400, 0, -3, "carbon", { deg: duct, skin: true }), ring(2264, 2300, 1752, 1744, "aluminium", { deg: arc(4, 176) }), ring(2264, 2300, 1636, 1628, "aluminium", { deg: arc(4, 176) })], part);
  M.add(p.array("x", 23, [p.box([2163, 0, 1628], [196, 3, 226], "aluminium", { density: 0.7 }), p.box([2163, 0, 1628], [150, 2.8, 150], "aluminium", { density: -0.7 })], "aluminium", { phase: -(side > 0 ? 174.5 : 354.5), sweep: 169 }), part);
  M.add(p.array("x", 60, [p.cyl([2282, 0, 1748], "z", 4.6, 26, "steel"), p.cyl([2282, 0, 1632], "z", 4.6, 26, "steel")], "steel", { phase: -(side > 0 ? 175 : 355), sweep: 172 }), part);

  const c0 = 2300, c1 = 2860, baskets = 8, first = 13, last = 171, wide = (last - first) / baskets;
  M.many([ring(c0, c0 + 12, 1744, 1640, "carbon", { deg: arc(first, last) }), ring(c1 - 12, c1, 1744, 1640, "carbon", { deg: arc(first, last) }), ring(c1, c1 + 26, 1748, 1740, "aluminium", { deg: arc(first, last) }), ring(c1, c1 + 26, 1646, 1638, "aluminium", { deg: arc(first, last) })], part);
  for (let k = 0; k < 13; k++) { const x = c0 + 34 + k * 40.6; M.many([ring(x - 9, x + 6, [1690, 1744], [1686.6, 1740.6], "carbon", { deg: arc(first, last) }), ring(x - 9, x - 5.6, 1689, 1640, "carbon", { deg: arc(first, last) })], part); }
  M.add(p.array("x", baskets * 5, [p.box([(c0 + c1) / 2, 0, 1692], [c1 - c0 - 20, 3.4, 102], "carbon")], "carbon", { phase: -(side > 0 ? last - 1.6 : 360 - first - 1.6), sweep: last - first - 0.4 }), part);
  for (let k = 0; k <= baskets; k++) { const d = at(first + k * wide); M.many([p.box(C((c0 + c1) / 2, 1692, d), [c1 - c0 + 40, 7, 108], "carbon", { u: A, v: round(d) }), p.cyl(C(c0 + 6, 1692, d), "x", 5, 40, "steel"), p.cyl(C(c1 - 6, 1692, d), "x", 5, 40, "steel")], part); }

  const doors = 7, dw = (171 - 12) / doors;
  for (let k = 0; k < doors; k++) {
    const mid = 12 + (k + 0.5) * dw, a = arc(mid - dw / 2 + 0.5, mid + dw / 2 - 0.5), d = at(mid), r = (x) => on(LINES.duct, x);
    M.many([...layer(LINES.duct, 2410, 2874, 0, -1.6, "carbon", { deg: a }), ...layer(LINES.duct, 2410, 2874, -20, -21.6, "carbon", { deg: a })], part);
    for (const e of [-1, 1]) { const h = C(2874, r(2874) + 32, d + e * dw * 0.32); M.many([p.box(h, [54, 26, 30], "titanium", { u: A, v: round(d) }), p.cyl(h, round(d), 7, 60, "steel")], part); }
    const top = C(2660, r(2660) + 6, d), foot = C(3010, on(LINES.core, 3010) - 6, d), way = unit(sub(foot, top)); M.many([rod(top, foot, 11, "titanium", 7.4), p.sphere(top, 17, "steel"), p.sphere(foot, 17, "steel"), p.box(add(top, mul(out(d), 14)), [70, 46, 14], "titanium", { u: A, v: round(d) }), p.box(add(foot, mul(out(d), -10)), [80, 54, 16], "titanium", { u: A, v: round(d) }), p.box(mul(add(top, foot), 0.5), [size(sub(foot, top)) - 60, 34, 5], "carbon", { u: way, v: unit(cross(way, round(d))), density: 0.7 })], part);
  }

  const RA = 1792, acts = [[24, "upper"], [92, "centre"], [158, "lower"]], shaftAt = 2120;
  for (const [deg, name] of acts) {
    const d = at(deg), c = (x) => C(x, RA, d), n = out(d), t = round(d);
    M.many([p.box(c(2226), [150, 92, 84], "aluminium", { u: A, v: t, hollow: 7, r: 8 }), p.cone(c(2226), t, [30, 18], 26, "steel", { inner: 10 }), p.cone(add(c(2226), add([20, 0, 0], mul(t, 0))), "x", [18, 30], 26, "steel", { inner: 13 }), ...[-1, 1].map((s) => p.tube(add(c(2226), [s * 52, 0, 0]), "x", 32, 19, 18, "steel")), p.tube(c(2560), "x", 27, 22.5, 520, "steel"), p.cyl(c(2580), "x", 14.5, 640, "steel"), p.coil(c(2580), "x", 16.4, 600, 30, 2.3, "steel"), p.tube(c(2390), "x", 26, 15, 86, "steel"), p.array("x", 14, [p.sphere(add(c(2390), [0, 0, 19]), 3.6, "steel")], "steel", { at: c(2390) }), p.tube(c(2334), "x", 41, 28, 30, "titanium"), p.cyl(c(2334), t, 11, 116, "steel"), p.sphere(c(2905), 22, "steel"), p.box(c(2905), [60, 74, 50], "titanium", { u: A, v: t, hollow: 10 }), bar(c(2905), C(2905, on(LINES.outer, 2905) - 22, d), 60, 12, "titanium", A), p.box(add(c(2226), mul(n, -46)), [130, 120, 10], "aluminium", { u: A, v: t }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => p.cyl(add(c(2226), add([a * 54, 0, 0], add(mul(t, b * 50), mul(n, -42)))), n, 5, 34, "steel")))], part);
    if (name === "upper") M.many([p.tube(add(c(2140), mul(t, 0)), "x", 34, 12, 50, "steel", { density: 0.8 }), p.tube(c(2140), "x", 31, 18, 34, "copper", { density: 0.7 }), ...H.plug(add(c(2126), mul(n, 34)), n, 14)], part);
    if (name === "centre") M.many([p.box(add(c(2150), mul(t, 66)), [60, 44, 50], "aluminium", { u: A, v: t, hollow: 5 }), p.cyl(add(c(2150), mul(t, 94)), t, 11, 34, "steel")], part);
    if (name === "lower") M.many([p.box(add(c(2140), mul(t, side * 70)), [90, 70, 56], "aluminium", { u: A, v: t, hollow: 4 }), p.tube(add(c(2140), mul(t, side * 70)), "x", 22, 9, 60, "copper", { density: 0.7 }), p.cyl(add(c(2196), mul(t, side * 70)), "x", 9, 70, "steel"), ...H.plug(add(c(2094), mul(t, side * 70)), [-1, 0, 0], 14)], part);
  }
  const flex = (a, b) => H.routed([[shaftAt + 40, at(a), RA], [shaftAt, at(a + (b - a) * 0.15), RA + 4], [shaftAt, at(a + (b - a) * 0.85), RA + 4], [shaftAt + 40, at(b), RA]], 6);
  for (const [a, b] of [[27, 89], [95, 155]]) { M.many([p.wire(flex(a, b), 11, "steel", { bore: 8, smooth: true, density: 0.7 }), p.wire(flex(a, b), 5.4, "steel", { smooth: true, limp: true, inside: true })], part); for (let k = 1; k < 6; k++) { const d = at(mix(a, b, k / 6)); M.many([p.tube(C(shaftAt, RA + 4, d), round(d), 15, 11.2, 14, "steel"), plate(shaftAt, 1770, d, [16, 5, 30], "steel")], part); } }
  if (side < 0) {
    const d = 346, c = C(2180, RA + 6, d), n = out(d), t = round(d);
    M.many([p.box(c, [210, 150, 108], "aluminium", { u: A, v: t, hollow: 8, r: 12 }), p.tube(add(c, [10, 0, 0]), "x", 48, 30, 110, "steel", { density: 0.8 }), p.array("x", 18, [p.box(add(add(c, [10, 0, 0]), [0, 0, 36]), [120, 6, 13], "copper", { density: 0.8 })], "copper", { at: c }), p.tube(add(c, [10, 0, 0]), "x", 27, 12, 100, "magnet"), p.cyl(c, "x", 11, 190, "steel"), p.tube(add(c, [-70, 0, 0]), "x", 44, 14, 26, "steel"), p.tube(add(c, [-70, 0, 0]), "x", 40, 22, 20, "copper", { density: 0.7 }), ...H.plug(add(c, add([-104, 0, 0], mul(t, 34))), [-1, 0, 0], 24), ...H.plug(add(c, add([-104, 0, 0], mul(t, -34))), [-1, 0, 0], 18), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => p.cyl(add(c, add([a * 88, 0, 0], add(mul(t, b * 62), mul(n, -56)))), n, 6, 40, "steel")))], part);
    for (const path of [[[2190, 343, RA], [2150, 341, RA + 4], [2150, 338.5, RA]], [[2190, 349, RA], [2140, 352, RA + 20], [2130, 359.2, RA + 30]]]) M.many([p.wire(H.routed(path, 5), 11, "steel", { bore: 8, smooth: true, density: 0.7 }), p.wire(H.routed(path, 5), 5.4, "steel", { smooth: true, limp: true, inside: true })], part);
  }

  else { const path = H.routed([[2130, 0.8, RA + 30], [2140, 12, RA + 20], [2160, 21, RA]], 5); M.many([p.wire(path, 11, "steel", { bore: 8, smooth: true, density: 0.7 }), p.wire(path, 5.4, "steel", { smooth: true, limp: true, inside: true })], part); }
  M.many([p.tube(C(2130, RA + 30, side > 0 ? 0.5 : 359.5), [0, 1, 0], 17, 10, 26, "steel"), plate(2130, on(LINES.outer, 2183) - 70, side > 0 ? 0.7 : 359.3, [40, 6, 60], "aluminium")], part);
  for (const [x0, x1, top] of [[2056, 4230, 13], [4230, 4690, 22]]) M.many([...layer(LINES.core, x0, x1, 0, 1.6, "carbon", { deg: arc(top, 168), skin: true }), ...layer(LINES.core, x0, x1, 30, 32, "titanium", { deg: arc(top, 168) }), ...layer(LINES.core, Math.max(x0, 2420), Math.min(x1, 4600), 46, 46.4, "steel", { deg: arc(top + 1, 167) })], part);
  M.many([ring(2046, 2058, 906, 868, "titanium", { deg: arc(14, 166) }), ring(4684, 4694, 1080, 1044, "titanium", { deg: arc(22, 168) })], part);
  for (const x of [2500, 2900, 3300, 3700, 4100, 4480]) M.many([ring(x - 1.3, x + 1.3, on(LINES.core, x) - 32, on(LINES.core, x) - 62, "titanium", { deg: arc(x > 4230 ? 22 : 13, 168) }), ring(x - 12, x + 12, on(LINES.core, x) - 60, on(LINES.core, x) - 62.4, "titanium", { deg: arc(x > 4230 ? 22 : 13, 168) })], part);
  for (const [x, d] of [[3250, 60], [3250, 120]]) { const q = at(d), r = on(LINES.core, x) - 2; M.many([...[-1, 1].flatMap((s) => [plate(x + s * 150, r, q, [12, 240, 6], "titanium"), p.box(add(C(x, r, q), mul(round(q), s * 120)), [300, 12, 6], "titanium", { u: A, v: round(q) })]), ...[-1, 1].map((s) => p.box(add(C(x + s * 80, r - 10, q), mul(round(q), 112)), [40, 40, 22], "steel", { u: A, v: round(q) }))], part); }

  const wall = (y0, x0, x1, sign) => { const n = 7; for (let k = 0; k < n; k++) { const a = mix(x0, x1, k / n), b = mix(x0, x1, (k + 1) / n), x = (a + b) / 2, zi = Math.sqrt(on(LINES.core, x) ** 2 - y0 * y0) - 2, zo = Math.sqrt((on(LINES.duct, x) + 2) ** 2 - y0 * y0); M.many([p.box([x, side * y0, (sign * (zi + zo)) / 2], [b - a, 2.4, zo - zi], "carbon"), p.box([x, side * (y0 - 14), (sign * (zi + zo)) / 2], [b - a, 25, zo - zi], "aluminium", { density: 0.05 }), p.box([x, side * (y0 - 28), (sign * (zi + zo)) / 2], [b - a, 2.4, zo - zi], "titanium")], part); } };
  wall(300, 2070, 4300, 1); wall(232, 2070, 4300, -1);
  const beam = (y0, x0, x1, sign, n) => { for (let k = 0; k < n; k++) { const a = mix(x0, x1, k / n), b = mix(x0, x1, (k + 1) / n), ra = on(LINES.outer, a) - 62, rb = on(LINES.outer, b) - 62, s = [a, side * y0, sign * Math.sqrt(ra * ra - y0 * y0)], e = [b, side * y0, sign * Math.sqrt(rb * rb - y0 * y0)]; M.many([bar(s, e, 78, 76, "aluminium", [0, 1, 0], { hollow: 6 }), bar(add(s, [0, 0, -sign * 80]), add(e, [0, 0, -sign * 80]), 6, 90, "aluminium", [0, 1, 0]), bar(add(s, [0, side * 46, 0]), add(e, [0, side * 46, 0]), 16, 26, "steel", [0, 1, 0], { density: 0.6 })], part); } };
  beam(120, 2190, 3900, 1, 6); beam(192, 2190, 3900, -1, 6);
  for (const x of [2280, 2760, 3240, 3720]) { const r = on(LINES.outer, x) - 70, c = [x, side * 62, Math.sqrt(r * r - 62 * 62)]; M.many([p.box(c, [90, 60, 56], "titanium"), p.tube(add(c, [0, -side * 30, 14]), "x", 26, 13, 90, "titanium"), p.cyl(add(c, [0, -side * 30, 14]), "x", 12.8, 128, "steel")], part); }
  for (const x of [2620, 2870, 3120, 3370, 3620, 3850]) { const r = on(LINES.outer, x) - 62, c = [x, side * 124, -Math.sqrt(r * r - 124 * 124)]; M.many(side > 0 ? [p.box(add(c, [0, 12, 0]), [70, 36, 46], "titanium", { hollow: 8 }), ...[-26, 26].map((e) => p.box(add(c, [e, -34, 0]), [9, 60, 34], "titanium")), p.cyl(add(c, [0, -50, 0]), "x", 8, 74, "steel")] : [p.box(add(c, [0, -12, 0]), [76, 36, 48], "titanium", { hollow: 6 }), ...[-24, 24].map((e) => p.box(add(c, [e, 30, 0]), [9, 56, 34], "titanium")), p.cyl(add(c, [0, 44, 0]), "x", 9, 76, "steel"), p.box(add(c, [0, 110, 0]), [30, 152, 15], "steel"), p.box(add(c, [0, 183, 15]), [30, 14, 24], "steel"), p.box(add(c, [0, 70, -24]), [52, 130, 5], "steel"), p.coil(add(c, [0, 76, 14]), "y", 9, 52, 6, 3, "steel")], part); }

  const conn = [2230, side * 172, Math.sqrt((on(LINES.outer, 2230) - 110) ** 2 - 172 * 172)], to = (pts) => pts.map(([x, d, r]) => C(x, r, at(d))), W = (pts, od) => { const line = [conn, ...to(pts)], polar = line.map((q) => { const [x, d, r] = H.polar(q); return [x, d, r]; }); return H.harness(polar, { od, ends: ["plug", "plug"], fill: 0.4 }); };
  M.many([p.box(conn, [120, 90, 60], "aluminium", { hollow: 4 }), ...[-36, 0, 36].flatMap((x) => H.plug(add(conn, [x, 0, 30]), [0, 0, 1], 18))], wiring);
  M.many([...W([[2110, 10, 1822], [2100, 17, 1838], [2112, 24, 1842]], 9.5), ...W([[2096, 14, 1816], [2090, 60, 1812], [2090, 110, 1812], [2084, 150, 1812], [2060, 158.6, 1800], [2045, 160.2, 1792]], 9.5), ...W([[2300, 9, 1800], [2700, 9, 1782], [2960, 12, 1766], [2990, 40, 1758], [2990, 86, 1746], [2990, 88.86, 1744]], 9.5)], wiring);
  M.many([plate(2990, 1744, at(90), [96, 60, 34], "aluminium", { hollow: 3 }), p.cyl(C(3056, 1744, at(90)), "x", 9, 90, "steel"), plate(2932, 1736, at(90), [130, 50, 4], "aluminium")], wiring);
  if (side < 0) M.many(H.harness([H.polar(conn), [2120, 350.5, 1838], [2050, 348, 1836], [2060, 346.6, 1806]].map((q) => q), { od: 19, ends: ["plug", "plug"], fill: 0.5 }), wiring);
}

function splitters(M, P) {
  const nose = (z0, z1, x0, x1, R, sign) => {
    const lo = [x0, 0, sign * z0], hi = [x1, 0, sign * z1], way = unit(sub(hi, lo)), n = Math.abs(x1 - x0) > 4 ? 30 : 1, h = (z1 - z0) / n;
    M.add(p.tube(mul(add(lo, hi), 0.5), way, R, R - 2.6, size(sub(hi, lo)), "titanium", { arc: facing(way, [-1, 0, 0]) }), P.splitters);
    for (let k = 0; k < n; k++) { const x = mix(x0, x1, (k + 0.5) / n), z = sign * mix(z0, z1, (k + 0.5) / n); for (const s of [-1, 1]) M.add(p.box([(x + 2052) / 2, s * (R - 1.3), z], [2052 - x, 2.6, h], "titanium"), P.splitters); }
    for (const f of [0.12, 0.5, 0.88]) { const x = mix(x0, x1, f), z = sign * mix(z0, z1, f); M.many([p.box([(x + 2052) / 2, 0, z], [2052 - x, R * 2 - 8, 3], "titanium", { density: 0.8, comb: true })], P.splitters); }
  };
  nose(920, 1474, 1905, 1905, 148, 1); nose(905, 1462, 1880, 1704, 132, -1);
}

function exhaust(M, P) {
  const inn = LINES.nozzleIn, ext = LINES.nozzleOut;
  M.many(loft(inn, offset(inn, -2.2), "nickel", { skin: true }), P.exhaust);
  M.many(loft(ext, offset(ext, 1.6), "nickel", { skin: true }), P.exhaust);
  M.many([ring(4588.6, 4596, 922, 866, "nickel"), ring(4596, 4640, [880, 874], [872, 870], "nickel"), p.array("x", 45, [p.box([4622, 0, 894], [50, 3, 36], "nickel")], "nickel")], P.exhaust);
  for (const x of [4760, 4900, 5030, 5150]) { const r0 = on(inn, x) + 2, r1 = on(ext, x) - 1.6; M.many([ring(x - 1, x + 1, r1, r0, "nickel"), ring(x - 12, x + 12, r1, r1 - 1.6, "nickel"), ring(x - 12, x + 12, r0 + 1.6, r0, "nickel"), p.array("x", 24, [p.cyl([x, 0, (r0 + r1) / 2], "x", Math.max(4, (r1 - r0) * 0.26), 1.8, "nickel", { density: -0.9 })], "nickel")], P.exhaust); }
  M.add(ring(5284, 5301, [833, 829.6], [831, 826], "nickel"), P.exhaust);
  const plug = LINES.plug, joint = 5520, front = between(plug, 4689, joint), rear = between(plug, joint, 6760);
  M.many([...loft(front, offset(front, 1.8), "titanium", { skin: true }), ...loft(rear, offset(rear, 1.6), "titanium", { skin: true })], P.exhaust);
  M.many([ring(4689, 4697, 617, 580, "titanium"), ring(4694, 4700, 617, 596, "titanium")], P.exhaust);
  for (const [x, t] of [[4860, 34], [5060, 34], [5260, 34], [5700, 30], [5900, 28], [6100, 24], [6300, 20]]) { const r = on(plug, x) - 1.8; M.many([ring(x - 1, x + 1, r, r - t, "titanium"), ring(x - 10, x + 10, r - t + 1.6, r - t, "titanium")], P.exhaust); }
  M.many([...layer(plug, 4800, 5420, 20, 21.4, "titanium"), ...layer(plug, 4800, 5420, 1.8, 20, "titanium", { density: 0.03 })], P.exhaust);
  { const r = on(plug, joint); M.many([ring(joint - 5, joint, r - 2, r - 36, "titanium"), ring(joint, joint + 5, r - 2, r - 36, "titanium"), H.boltCircle(joint, r - 22, 40, { size: 8, grip: 10 })], P.exhaust); }
  M.many([p.array("x", 8, [p.box([5000, 0, on(plug, 5000) - 26], [560, 3, 40], "titanium", { u: unit([1, 0, -0.05]), v: [0, 1, 0] })], "titanium", { phase: 22 }), p.tube([6735, 0, 0], "x", 14, 10, 46, "titanium"), p.array("x", 4, [p.cyl(add([6250, 0, on(plug, 6250)], mul(unit([0.35, 0, 0.937]), -0.8)), unit([0.35, 0, 0.937]), 4, 1, "titanium", { density: -1 })], "titanium", { phase: 45 })], P.exhaust);
}

export function nacelle(M, P) {
  inlet(M, P);
  for (const side of [1, -1]) { fanCowl(M, P, side); reverser(M, P, side); }
  splitters(M, P);
  exhaust(M, P);
  return { length: 6760 + 1630 };
}
