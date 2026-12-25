import { readFileSync } from "node:fs";
import * as p from "../../kit/parts.mjs";
import * as H from "./hardware.mjs";

export const X0 = 790;
const { C, out, round, add, sub, mul, unit, size, cross, across } = H;
const DATA = JSON.parse(readFileSync(new URL("./core.json", import.meta.url), "utf8"));
const at = ([x, deg, r]) => C(x - X0, r, deg);
const CASE = [[2077, 581], [2167, 549], [2300, 527], [2496, 521], [2630, 514], [2852, 492], [3012, 474], [3119, 463], [3253, 460], [3520, 456], [3609, 452], [3698, 460], [3832, 487], [3984, 526], [3986, 552], [4014, 552], [4030, 512], [4045, 544], [4092, 549], [4117, 566], [4144, 580], [4190, 607], [4233, 632], [4300, 676], [4322, 691], [4328, 696], [4329, 796], [4410, 822], [4565, 862], [4745, 926], [4785, 946], [4792, 923], [4850, 926], [4900, 928.5], [4903, 951], [4940, 951], [4943, 935], [5000, 943.5], [5016, 946], [5017, 968], [5051, 968], [5053, 919], [5084, 914], [5255, 911], [5300, 900.5], [5345, 895], [5363, 895], [5365, 926], [5391, 926]];
export const caseAt = (xe) => { if (xe <= CASE[0][0]) return CASE[0][1]; for (let i = 0; i + 1 < CASE.length; i++) if (xe <= CASE[i + 1][0]) { const [a, u] = CASE[i], [b, v] = CASE[i + 1]; return u + ((v - u) * (xe - a)) / (b - a); } return CASE.at(-1)[1]; };
const METAL = (text = "") => (/titan/i.test(text) ? "titanium" : /nickel|inconel/i.test(text) ? "nickel" : /alumin/i.test(text) ? "aluminium" : /silic/i.test(text) ? "silicone" : "steel");
const ring = (x0, x1, r, q, material, extra) => H.ring(x0 - X0, x1 - X0, Array.isArray(r) ? r : [r, r], Array.isArray(q) ? q : [q, q], material, extra);
const about = (xe, deg, r) => ({ c: C(xe - X0, r, deg), n: out(deg), t: round(deg), x: [1, 0, 0] });
const bar = (a, b, wide, thick, material, side = [1, 0, 0]) => { const d = sub(b, a), l = size(d), u = mul(d, 1 / l), v0 = sub(side, mul(u, H.dot(side, u))), v = unit(size(v0) > 1e-3 ? v0 : across(u)); return p.box(mul(add(a, b), 0.5), [l, wide, thick], material, { u, v }); };
const rod = (a, b, r, material, bore = 0) => (bore ? p.tube(mul(add(a, b), 0.5), unit(sub(b, a)), r, bore, size(sub(b, a)), material) : p.cyl(mul(add(a, b), 0.5), unit(sub(b, a)), r, size(sub(b, a)), material));

function bleedValve(foot, top, { R, stalk, neck, seat, body }) {
  const axis = unit(sub(top, foot)), L = size(sub(top, foot)), w = 3.2, of = (loop, material, extra) => p.turned(axis, loop, material, { at: foot, ...extra });
  const wedge = [[0, 0.965, 0.955], [0.6, 0.9408, 0.93], [0.62, 0.94, 0.9263], [0.91, 0.8856, 0.873]], blend = (f, k) => { for (let i = 0; i + 1 < wedge.length; i++) if (f <= wedge[i + 1][0]) { const t = (f - wedge[i][0]) / (wedge[i + 1][0] - wedge[i][0]); return wedge[i][k] + (wedge[i + 1][k] - wedge[i][k]) * t; } return wedge.at(-1)[k]; };
  const dish = (f) => (blend(f, 1) + blend(f, 2)) / 2, lean = (f) => ((dish(f - 0.02) - dish(f + 0.02)) * L) / (0.04 * seat);
  return [
    ...of([[0, stalk - 8], [0, stalk + 24], [12, stalk + 24], [12, stalk], [L * 0.24, stalk], [L * 0.42, neck], [L * 0.7, neck], [L * 0.8, R - 26], [L * 0.97, R - 14], [L * 0.97, R - 14 - w], [L * 0.8, R - 26 - w], [L * 0.7, neck - w], [L * 0.42, neck - w], [L * 0.24, stalk - w - 4], [12, stalk - w - 4]], body),
    p.array(axis, 8, [p.cyl(add(add(foot, mul(axis, 12)), mul(across(axis), stalk + 14)), axis, 4.6, 26, "steel")], "steel", { at: foot }),
    ...of([[L * 0.86, R - 20], [L * 0.86, R - 2], [L * 0.93, R], [L + 8, R - 4], [L + 8, R - 28], [L * 0.95, R - 22]], "silicone", { density: 1.3 }),
    ...of([[L * 0.44, 0], [L * 0.44, neck * 0.62], [L * 0.47, neck * 0.62], [L * 0.49, 15], [L * 0.7, 15], [L * 0.7, 0]], "nickel"),
    ...of([[L * 0.5, 22], [L * 0.5, 42], [L * 0.78, 42], [L * 0.78, 0], [L * 0.75, 0], [L * 0.75, 38], [L * 0.53, 38], [L * 0.53, 22]], body),
    p.coil(add(foot, mul(axis, L * 0.62)), axis, 29, L * 0.22, 6, 3.4, "steel"),
    ...of([[L * 0.4, neck * 0.66], [L * 0.4, neck - w], [L * 0.44, neck - w], [L * 0.44, neck * 0.66]], "nickel"),
    ...of([[L * 0.8, 0], [L * 0.8, seat], [L * 0.88, seat * 0.94], [L * 0.94, seat * 0.62], [L * 0.965, 0], [L * 0.955, 0], [L * 0.93, seat * 0.6], [L * 0.873, seat * 0.91], [L * 0.81, seat - 2.6], [L * 0.81, 0]], body),
    ...[0.34, 0.62, 0.86].flatMap((f, k) => p.array(axis, [12, 20, 28][k], [p.cyl(add(add(foot, mul(axis, L * dish(f))), mul(across(axis), seat * f)), unit(add(axis, mul(across(axis), lean(f)))), 3.4, 1.5, body, { density: -1 })], body, { at: foot })),
    p.array(axis, 6, [bar(add(foot, add(mul(axis, L * 0.83), mul(across(axis), seat * 0.95))), add(foot, add(mul(axis, L * 0.86), mul(across(axis), R - 27))), 16, 3, body, axis)], body, { at: foot }),
  ];
}

function solenoids(c, deg, [along, around, tall], count) {
  const { n, t } = about(0, deg, 0), made = [p.box(add(c, mul(n, -tall * 0.22)), [along, around, tall * 0.44], "aluminium", { u: [1, 0, 0], v: t, r: 6 })];
  for (let i = 0; i < count; i++) {
    const s = add(c, mul(t, ((i + 0.5) / count - 0.5) * (around - 16))), up = add(s, mul(n, tall * 0.16));
    made.push(p.tube(up, n, 17, 15.4, tall * 0.62, "steel"), p.tube(up, n, 14.6, 7, tall * 0.44, "copper", { density: 0.6 }), p.cyl(up, n, 5.4, tall * 0.56, "steel"), ...H.plug(add(up, mul(n, tall * 0.31)), n, 15), p.cyl(add(s, [along * 0.4, 0, 0]), "x", 8, 22, "steel"), p.cyl(add(s, [-along * 0.4, 0, 0]), "x", 8, 22, "steel"));
  }
  for (const e of [-1, 1]) for (const a of [-1, 1]) made.push(p.cyl(add(c, add(mul(t, e * (around / 2 - 12)), add([a * (along / 2 - 10), 0, 0], mul(n, -tall * 0.36)))), n, 5, tall * 0.7, "steel"));
  return made;
}

const seatOn = (xe, deg, r, foot = 24) => { const g = r - caseAt(xe); return g > 8 && g < 180 ? [bar(C(xe - X0, caseAt(xe) - 1, deg), C(xe - X0, r, deg), foot, 5, "steel"), p.box(C(xe - X0, caseAt(xe) + 2, deg), [foot + 18, foot + 14, 5], "steel", { u: [1, 0, 0], v: round(deg) })] : []; };

function small(u) {
  const [xe, deg, r] = u.at, { c, n, t } = about(xe, deg, r), s = u.size, box = Array.isArray(s) ? s : null, material = METAL(u.material);
  switch (u.what) {
    case "borescope plug": case "igniter plug": break;
    case "port": case "boss": case "boss with fitting": { const R = s.radius ?? 20, L = s.length ?? 40, low = Math.min(r - L / 2, caseAt(xe) + 2); return [p.tube(C(xe - X0, (low + r) / 2, deg), n, R * 0.72, R * 0.4, Math.max(6, r - low), material), p.tube(C(xe - X0, low + 6, deg), n, R, R * 0.4, 12, material), p.array(n, R > 24 ? 4 : 3, [p.cyl(add(C(xe - X0, low + 12, deg), mul(across(n), R * 0.84)), n, Math.max(2.6, R * 0.1), 12, "steel")], "steel", { at: C(xe - X0, low + 12, deg) }), p.tube(c, n, R * 0.62, R * 0.36, 16, "steel")]; }
    case "blanked port": return [p.box(add(c, mul(n, -8)), [104, 104, 12], material, { u: [1, 0, 0], v: t, r: 8 }), p.cyl(add(c, mul(n, 4)), n, 35, 24, material), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => p.cyl(add(c, add([a * 41, 0, 0], mul(t, b * 41))), n, 5, 26, "steel")))];
    case "accelerometer": case "temperature sensor": { const R = s.radius, L = s.length, low = caseAt(xe); return [...seatOn(xe, deg, r - L / 2), p.tube(c, n, R, R - 2.4, L, "steel"), p.cyl(c, n, R * 0.62, L * 0.5, "steel", { density: 0.8 }), p.cyl(add(c, mul(n, -L / 2 - 4)), n, R * 1.25, 8, material), ...H.plug(add(c, mul(n, L * 0.4)), n, 12)].filter(() => low); }
    case "thermocouple": { const L = s.length, R = s.radius; return [p.box(C(xe - X0, caseAt(xe) + 3, deg), [44, 26, 6], material, { u: [1, 0, 0], v: t, r: 2 }), ...[-15, 15].map((a) => p.cyl(add(C(xe - X0, caseAt(xe) + 6, deg), [a, 0, 0]), n, 3.6, 12, "steel")), p.cyl(C(xe - X0, (caseAt(xe) - 165 + r) / 2, deg), n, 5.4, r - caseAt(xe) + 165, material), p.tube(c, n, R, 3, L * 0.6, "steel"), ...[-1, 1].map((a) => p.cyl(add(add(c, mul(n, L * 0.34)), [a * 6, 0, 0]), n, 2.4, 16, "copper"))]; }
    case "speed probe": if (u.count === 1) return [p.cyl(add(c, mul(n, -50)), n, s.radius, 170, "steel"), p.box(c, [46, 34, 8], "steel", { u: [1, 0, 0], v: t }), ...H.plug(add(c, mul(n, 20)), n, 14)]; return [bar(add(c, [30, 0, -0]), C(1530 - X0, 262, deg), 30, 6, "steel", t), bar(add(c, [24, 0, 0]), C(1560 - X0, 350, deg), 24, 5, "steel", t)].concat(Array.from({ length: u.count }, (_, k) => [p.cyl(add(c, [k * 16 - 24, 0, 0]), n, 6, 54, "steel"), p.cyl(add(add(c, [k * 16 - 24, 0, 0]), mul(n, -20)), n, 9, 12, "magnet", { density: 0.7 })]).flat().concat([p.box(add(c, mul(n, 16)), [82, 60, 10], "steel", { u: [1, 0, 0], v: t })]));
    case "probe": return [p.cyl(add(c, mul(n, -40)), n, 7, 150, "steel"), p.box(c, [52, 40, 10], "titanium", { u: [1, 0, 0], v: t }), ...H.plug(add(c, mul(n, 16)), n, 14)];
    case "port cluster": return Array.from({ length: u.count }, (_, k) => { const q = about(xe, [75, 83, 90, 112][k], r); return [p.tube(q.c, q.n, 11, 5, 54, material), p.tube(add(q.c, mul(q.n, 22)), q.n, 15, 9, 18, "steel"), p.box(add(q.c, mul(q.n, -28)), [44, 38, 10], material, { u: [1, 0, 0], v: q.t })]; }).flat();
    case "fire detector": return [...seatOn(xe, deg, r - 14), p.tube(c, "x", 18, 16.4, 70, "steel"), p.cyl(c, "x", 9, 54, "ceramic"), ...H.plug(add(c, [36, 0, 0]), [1, 0, 0], 12), ...H.plug(add(c, [-36, 0, 0]), [-1, 0, 0], 12)];
    case "connector group": return [p.box(c, [s[0], s[1], 6], "steel", { u: [1, 0, 0], v: t }), ...[-0.36, -0.12, 0.12, 0.36].flatMap((f, k) => H.plug(add(add(c, [f * s[0], 0, 0]), mul(t, k % 2 ? 24 : -24)), n, 20)), ...seatOn(xe, deg, r)];
    case "junction": case "junction box": case "union": case "tee": case "tee block": { const b = box; return [p.box(c, b, material, { u: [1, 0, 0], v: t, hollow: u.what.startsWith("tee") || u.what === "union" ? undefined : 3, density: u.what === "junction box" ? 1 : 0.8, r: 3 }), ...[-1, 1].flatMap((a) => [-1, 1].map((e) => p.cyl(add(c, add([a * (b[0] / 2 - 9), 0, 0], mul(t, e * (b[1] / 2 - 9)))), n, 3.6, b[2] + 10, "steel"))), ...(u.what === "junction" ? [-0.25, 0.25].map((f) => p.cyl(add(c, [f * b[0], 0, 0]), t, 7, b[1] * 0.8, "copper", { density: 0.35 })) : []), ...seatOn(xe, deg, r - b[2] / 2)]; }
    case "clip block": return [p.box(c, [30, 26, 16], "steel", { u: [1, 0, 0], v: t, density: 0.7 }), p.cyl(c, n, 4, 30, "steel"), ...seatOn(xe, deg, r - 8, 16)];
    case "drain": { const L = s.length ?? 40; return Array.from({ length: Math.max(1, u.count) }, (_, k) => { const q = add(c, mul(t, (k - (u.count - 1) / 2) * 30)); return [p.tube(q, n, s.radius ?? 16, (s.radius ?? 16) * 0.5, L, material), p.tube(add(q, mul(n, L * 0.3)), n, (s.radius ?? 16) + 5, s.radius ?? 16, 14, "steel")]; }).flat().concat(seatOn(xe, deg, r - L / 2, 18)); }
    case "gearbox": return null;
    default: return null;
  }
  const oval = !!box, L = oval ? 24 : s.length, R = oval ? 13 : s.radius, base = caseAt(xe);
  if (u.what === "igniter plug") return [p.tube(C(xe - X0, base + 20, deg), n, R + 8, R - 2, 48, "nickel"), p.cyl(C(xe - X0, base - 40, deg), n, 8, 190, "nickel"), p.cyl(C(xe - X0, base - 40, deg), n, 3.4, 200, "tungsten", { density: 0.5 }), p.tube(C(xe - X0, base + 62, deg), n, R, 9, 40, "steel"), p.array(n, 6, [p.cyl(add(C(xe - X0, base + 6, deg), mul(across(n), R + 4)), n, 3.4, 14, "steel")], "steel", { at: C(xe - X0, base + 6, deg) })];
  return oval ? [p.box(C(xe - X0, base + 5, deg), [box[0], box[1], 10], material, { u: [1, 0, 0], v: t, r: 4 }), p.cyl(C(xe - X0, base - 12, deg), n, 8, 60, material), ...[-1, 1].map((a) => p.cyl(add(C(xe - X0, base + 10, deg), mul(t, a * (box[1] / 2 - 7))), n, 3.6, 16, "steel"))] : [p.tube(C(xe - X0, base + L * 0.3, deg), n, R, R * 0.55, L * 0.6 + 8, material), p.cyl(C(xe - X0, base + L * 0.45, deg), n, R * 0.62, L + 22, material), p.cyl(C(xe - X0, base + L + 6, deg), n, R * 0.5, 14, "steel")];
}

export const partOf = (r, P) => { const c = r.carries; return /^M0|^N\d/.test(r.id) || c.startsWith("fuel") ? P.fuel : c.startsWith("oil") ? P.oil : /IP8 sealing/.test(c) ? P.buffer : /case cooling/.test(c) ? P.cooling : /HP3 dump/.test(c) ? P.bleed : /cabin/.test(c) ? P.cabin : /anti-ice|^air \(HP3/.test(c) ? P.antiIce : c === "drain" ? P.drains : c === "fire wire" ? P.fire : /ignition/.test(c) ? P.leads : c === "electrical" ? P.harness : P.air; };
const flat = (q) => (q > 1690 ? 1690 + (q - 1690) * 0.78 : q);
export const RUNS = DATA.runs.filter((r) => !/^V0/.test(r.id)).map((r) => { const pts = r.pts.map(([x, d, q]) => [x - X0, d, flat(q)]), line = H.routed(pts, 8), whole = H.along(line).whole; return { id: r.id, run: r, ends: [r.from, r.to], r: /^M0/.test(r.id) ? 13 : (r.what === "harness" || r.what === "cable" ? Math.max(6, r.od) : r.od) / 2, line, base: (x) => caseAt(x + X0), every: r.clip && whole > r.clip * 1.4 ? Math.max(90, r.clip) : 0, how: r.basis === "photo" || r.basis === "drawing" ? "traced" : "joined" }; });

export function dressCore(M, P, routes = {}) {
  const U = new Map(DATA.units.map((u) => [u.id, u])), spot = (id) => about(...U.get(id).at);
  for (const [id, foot] of [["BV-HP3-R1", 61], ["BV-HP3-R2", 126], ["BV-HP3-L", 241]]) { const [xe, deg] = U.get(id).at; M.many(bleedValve(C(3446 - X0, 463, foot), C(xe + 24 - X0, 866, deg), { R: 177, stalk: 52, neck: 104, seat: 92, body: "nickel" }), P.bleed); }
  for (const id of ["BV-IP8-R", "BV-IP8-L1", "BV-IP8-L2"]) { const [xe, deg, r] = U.get(id).at; M.many(bleedValve(C(xe - X0, caseAt(xe) + 2, deg), C(xe - X0, r + 70, deg), { R: 122, stalk: 43, neck: 76, seat: 68, body: "titanium" }), P.bleed); }
  for (const [id, n] of [["SOL-BANK-L", 5], ["SOL-BANK-R", 6]]) { const u = U.get(id), [xe, deg, r] = u.at; M.many([...solenoids(C(xe - X0, r, deg), deg, u.size, n), ...[-1, 1].flatMap((e) => seatOn(xe, deg + (e * u.size[1] * 0.4) / r * 57.3, r - u.size[2] / 2, 30))], P.bleed); }

  for (const [ringId, levId] of [["UR-VIGV", "LEV-VIGV"], ["UR-VSV1", "LEV-VSV1"], ["UR-VSV2", "LEV-VSV2"]]) {
    const [xr, , rr] = U.get(ringId).at, { count: n, spindle } = U.get(levId), rl = rr - 14, low = caseAt(spindle) - 30, head = 0.72 * Math.min(1, (2 * Math.PI * rl) / n / 16);
    M.many(H.turned([[xr - 14 - X0, rr - 11], [xr - 14 - X0, rr + 11], [xr + 14 - X0, rr + 11], [xr + 14 - X0, rr - 11], [xr + 10 - X0, rr - 11], [xr + 10 - X0, rr + 7], [xr - 10 - X0, rr + 7], [xr - 10 - X0, rr - 11]], "titanium"), P.vanes);
    M.add(p.array("x", n, [p.box([(spindle + xr) / 2 - X0, 0, rl], [Math.abs(xr - spindle) + 18, 14 * head, 3], "titanium"), p.cyl([spindle - X0, 0, (low + rl) / 2 + 6], "z", 6, rl - low + 14, "steel"), p.tube([spindle - X0, 0, caseAt(spindle) + 12], "z", 15 * head, 6, 28, "titanium"), p.cyl([spindle - X0, 0, rl + 6], "z", 12 * head, 8, "steel"), p.cyl([xr - X0, 0, rr - 8], "z", 4, 20, "steel")], "titanium"), P.vanes);
    M.add(p.array("x", 12, [p.box([xr - X0, 0, (caseAt(xr) + rr) / 2 - 6], [18, 20, rr - caseAt(xr) - 10], "titanium", { density: 0.5 }), p.box([xr - X0, 0, rr - 13], [26, 26, 6], "carbon")], "titanium", { phase: 15 }), P.vanes);
    for (const deg of [90, 270]) { const { c, n: up, t } = about(xr, deg, rr); M.many([p.box(c, [34, 70, 28], "titanium", { u: [1, 0, 0], v: t, hollow: 4 }), ...[-20, 20].map((a) => p.cyl(add(c, mul(t, a)), up, 4.5, 40, "steel"))], P.vanes); }
  }
  for (const [act, bell, deg] of [["VSV-ACT-L", "BELL-L", 270], ["VSV-ACT-R", "BELL-R", 90]]) {
    const { c, n, t } = spot(act), b = spot(bell).c, x = (d) => add(c, [d, 0, 0]);
    M.many([p.tube(c, "x", 33, 25, 250, "steel"), p.cyl(x(-20), "x", 24.6, 34, "steel"), p.cyl(x(-120), "x", 11, 230, "steel"), p.tube(x(122), "x", 38, 12, 16, "steel"), p.tube(x(-122), "x", 38, 12, 16, "steel"), p.cyl(x(70), "x", 7, 150, "copper", { density: 0.4 }), ...[-90, 90].flatMap((d) => [p.box(add(x(d), mul(n, -46)), [34, 60, 44], "titanium", { u: [1, 0, 0], v: t, hollow: 6 }), p.tube(add(x(d), mul(n, 44)), n, 9, 5, 30, "steel")]), ...H.plug(add(x(140), mul(n, 0)), [1, 0, 0], 18), p.array("x", 6, [p.cyl(add(x(122), mul(n, 31)), "x", 3.4, 26, "steel")], "steel", { at: x(122) })], P.vanes);
    const pivot = add(b, mul(n, -20));
    M.many([p.box(pivot, [70, 40, 26], "steel", { u: [1, 0, 0], v: t, r: 5 }), p.cyl(add(pivot, mul(n, -24)), n, 12, 110, "steel"), p.box(add(pivot, mul(n, -58)), [80, 70, 12], "titanium", { u: [1, 0, 0], v: t }), rod(add(b, [20, 0, 0]), x(-236), 9, "steel"), ...[2036, 2212, 2262].flatMap((xr, k) => { const e = C(xr - X0, [632, 583, 577][k] + 14, deg + (deg > 180 ? -7 : 7)), s = add(pivot, add([(k - 1) * 22, 0, 0], mul(n, 16))); return [rod(s, e, 5, "steel"), p.sphere(s, 9, "steel"), p.sphere(e, 9, "steel")]; })], P.vanes);
  }

  { const u = U.get("IP8-OFFTAKE"), foot = C(3140 - X0, 466, 226), top = C(3155 - X0, 640, 232), a = unit(sub(top, foot)), L = size(sub(top, foot)); M.many([...p.turned(a, [[0, 78], [0, 116], [12, 116], [14, 84], [L - 16, 84], [L - 10, 96], [L, 96], [L, 80], [14, 80]], "titanium", { at: foot }), p.array(a, 10, [p.cyl(add(foot, add(mul(a, 10), mul(across(a), 104))), a, 5, 26, "steel")], "steel", { at: foot }), ...p.turned(a, [[L - 14, 96], [L - 14, 104], [L + 8, 104], [L + 8, 96]], "steel", { at: foot })], P.cabin); void u; }
  { const { c: c0, n: nb } = spot("BLEED-VALVE-L"), c = add(c0, mul(nb, 24)), z = [0, 0, 1]; M.many([...p.turned(z, [[-95, 76], [-95, 96], [-84, 96], [-84, 80], [84, 80], [84, 96], [95, 96], [95, 76]], "titanium", { at: c }), p.cyl(c, [0, 1, 0], 9, 176, "steel"), p.cyl(c, unit([0.8, 0, 0.6]), 75, 7, "nickel"), p.tube(add(c, [0, -118, 0]), [0, 1, 0], 38, 34, 72, "titanium"), p.coil(add(c, [0, -118, 0]), [0, 1, 0], 26, 58, 7, 3, "steel"), p.box(add(c, [0, -166, 14]), [70, 28, 64], "aluminium", { hollow: 4 })], P.cabin); }
  for (const id of ["HP6-OFFTAKE", "HP3-OFFTAKE"]) { const u = U.get(id), [xe, deg] = u.at, R = u.size.radius, base = caseAt(xe), c = C(xe - X0, base + 10, deg), n = out(deg); M.many([p.tube(c, n, R, R * 0.72, 22, "nickel"), p.array(n, 8, [p.cyl(add(c, mul(across(n), R * 0.87)), n, 5, 30, "steel")], "steel", { at: c })], id === "HP3-OFFTAKE" ? P.antiIce : P.cabin); }

  { const { c, n, t } = spot("TCC-VALVE"), x = (d) => add(c, [d, 0, 0]), mouth = C(3780 - X0, 752, 267.7), face = unit(add(n, [-0.35, 0, 0]));
    M.many([...p.turned(face, [[-60, 78], [-60, 86], [-12, 100], [-12, 116], [0, 116], [0, 92], [-14, 92]], "nickel", { at: mouth }), ...p.turned("x", [[-150, 80], [-150, 87.5], [120, 87.5], [150, 60], [150, 52], [116, 80]], "nickel", { at: x(10) }), p.cyl(x(-60), n, 76, 6, "nickel"), p.cyl(x(-60), t, 8, 190, "steel"), p.tube(add(x(-60), mul(n, -128)), t, 34, 30, 120, "aluminium"), p.tube(add(x(-60), mul(n, -128)), t, 27, 14, 84, "copper", { density: 0.7 }), p.box(add(x(-60), mul(n, -92)), [60, 60, 16], "aluminium", { u: [1, 0, 0], v: t }), ...H.plug(add(add(x(-60), mul(n, -128)), mul(t, 66)), t, 20), ...seatOn(3830, 267.7, 612, 60)], P.cooling); }
  { const stop = [[4329, 796], [4410, 822], [4500, 846], [4500, 858], [4524, 864], [4524, 852], [4565, 862], [4659, 895], [4659, 907], [4714, 926], [4714, 914], [4745, 926], [4785, 946]], skin = (dr) => stop.map(([x, r]) => [x - X0, r + dr]), inner = [[4329, 776], [4565, 842], [4785, 926]].map(([x, r]) => [x - X0, r]);
    M.many(H.turned([...skin(0), ...skin(-1.8).reverse()], "nickel"), P.cooling);
    M.many(H.turned([...inner, ...inner.map(([x, r]) => [x, r - 1.6]).reverse()], "nickel"), P.cooling);
    M.many([ring(4329, 4331, 796, 774, "nickel"), ring(4783, 4785, 946, 924, "nickel")], P.cooling);
    M.add(p.array("x", 60, [[4372, 810, 789], [4440, 829, 808], [4545, 857, 836], [4600, 874, 854], [4690, 908, 887]].map(([x, a, b]) => p.tube([x - X0, 0, (a + b) / 2], "z", 6, 4.6, a - b, "nickel")), "nickel"), P.cooling);
    for (const id of ["TCC-SPACER-A", "TCC-SPACER-B"]) { const u = U.get(id), [x, , r] = u.at; M.add(p.array("x", u.count, [p.cyl([x - X0, 0, r - 4], "z", 14, 16, "nickel"), p.cyl([x - X0, 0, r + 7], "z", 6, 8, "steel")], "nickel", { phase: 4 }), P.cooling); }
    for (const deg of [134, 226]) for (const [xa, xb] of [[4336, 4500], [4530, 4655], [4716, 4782]]) { const a = C(xa - X0, 800 + (xa - 4329) * 0.33 + 14, deg), b = C(xb - X0, 800 + (xb - 4329) * 0.33 + 14, deg), v = round(deg); M.add(bar(a, b, 60, 5, "nickel", v), P.cooling); for (const f of [0.25, 0.75]) M.many([p.box(add(add(a, mul(sub(b, a), f)), mul(out(deg), 12)), [24, 74, 6], "steel", { u: unit(sub(b, a)), v }), p.cyl(add(add(a, mul(sub(b, a), f)), mul(out(deg), 18)), v, 5, 44, "steel")], P.cooling); } }
  { const e = spot("T03-ELBOW"); M.many([p.box(e.c, [190, 170, 5], "nickel", { u: unit([1, 0, 0]), v: e.t }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => p.cyl(add(e.c, add([a * 78, 0, 0], mul(e.t, b * 68))), e.n, 5, 16, "steel")))], P.cooling); }
  M.many([...H.turned([[3872 - X0, 528], [3872 - X0, 553], [3970 - X0, 553], [3970 - X0, 528], [3968.4 - X0, 528], [3968.4 - X0, 551.4], [3873.6 - X0, 551.4], [3873.6 - X0, 528]], "nickel"), ring(3872, 3970, 529.6, 528, "nickel"), ring(3876, 3882, 557, 552, "nickel"), ring(3960, 3966, 557, 552, "nickel"), p.array("x", 72, [p.cyl([3900 - X0, 0, 528.8], "z", 2, 1.4, "nickel", { density: -1 }), p.cyl([3940 - X0, 0, 528.8], "z", 2, 1.4, "nickel", { density: -1 })], "nickel"), ...[88, 268].flatMap((deg) => { const q = about(3921, deg, 560); return [p.box(q.c, [104, 46, 8], "nickel", { u: [1, 0, 0], v: q.t }), ...[-30, 30].map((a) => p.cyl(add(q.c, [a, 0, 0]), q.t, 5, 60, "steel"))]; })], P.cooling);
  for (const id of ["TCC-BRKT-R1", "TCC-BRKT-R2", "TCC-BRKT-L", "TCC-BRKT-L2"]) { const u = U.get(id), q = about(...u.at), slope = unit([1, 0, 0]); M.many([p.box(q.c, [185, 75, 4], "nickel", { u: slope, v: q.t }), p.box(add(q.c, add(mul(q.t, 36), mul(q.n, -12))), [185, 4, 28], "nickel", { u: slope, v: q.t }), ...[-70, 0, 70].map((a) => p.cyl(add(q.c, [a, 0, 0]), q.n, 5.5, 26, "steel")), ...[-80, 80].map((a) => bar(add(q.c, [a, 0, 0]), C(u.at[0] + a - X0, caseAt(u.at[0] + a), u.at[1]), 26, 5, "nickel"))], P.cooling); }
  for (const [ids, x, r] of [[1, 4158, 613], [2, 4205, 632]]) { for (const deg of [0, 180]) { const m = C(x - X0, r, deg), t = round(deg); M.add(p.tube(m, t, 22, 20.6, 175, "nickel"), P.cooling); for (let k = 0; k < 9; k++) M.add(p.tube(add(m, mul(t, (k - 4) * 9)), t, 27, 21, 3, "nickel"), P.cooling); } M.add(p.array("x", 24, [p.box([x - X0, 0, r + 2], [48, 12, 46], "nickel", { hollow: 1.4, density: 0.7 })], "nickel", { phase: 7 }), P.cooling); void ids; }

  const nozzles = [...U.values()].filter((u) => u.id.startsWith("FSN-"));
  for (const u of nozzles) { const [xe, deg] = u.at, base = caseAt(xe), n = out(deg), c = C(xe - X0, base + 8, deg); M.many([p.cyl(c, n, 44, 16, "nickel"), p.array(n, 4, [p.cyl(add(c, mul(across(n), 36)), n, 4.6, 30, "steel")], "steel", { at: c }), p.tube(C(xe - X0, base + 42, deg), n, 17, 7, 56, "nickel"), p.tube(C(xe - X0, base + 66, deg), n, 21, 12, 16, "steel")], P.fuel); }
  M.many([ring(3536, 3552, 604, 602, "steel"), ring(3587, 3603, 604, 602, "steel")].map((q) => ({ ...q, density: 0.6 })), P.fuel);
  M.add(p.array("x", 20, [p.box([3544 - X0, 0, (456 + 578) / 2 + 6], [22, 5, 578 - 456], "steel"), p.box([3595 - X0, 0, (453 + 578) / 2 + 6], [22, 5, 578 - 453], "steel"), p.box([3562 - X0, 0, 574], [90, 24, 4], "steel")], "steel", { phase: -11 }), P.fuel);

  const joints = [[3280, 460, 26, 15, 90, 9.5, "titanium", "nickel", 0], [3458, 457, 26, 13, 88, 8, "nickel", "nickel", 0], [3903, 505, 22, 14, 96, 8, "nickel", "nickel", 0], [4000, 530, 22, 16, 92, 9, "nickel", "nickel", 0], [4310, 735, 34, 15, 102, 9.5, "nickel", "nickel", 0], [5034, 936, 32, 17, 168, 9.5, "nickel", "nickel", 0], [5378, 900, 26, 13, 66, 9.5, "nickel", "nickel", 0], [5467.5, 584, 26, 10, 60, 8, "nickel", "nickel", 0]];
  for (const [x, r, tall, wide, bolts, d, m1, m2, phase] of joints) M.many(H.flange(x - X0, r, { tall, wide, bolts, size: d, material: m1, material2: m2, phase }), P.casings);
  for (const x of [4840, 4900]) M.add(ring(x - 7, x + 7, 961, 948, "nickel"), P.casings);
  for (const deg of [50, 76, 100, 284, 310]) M.add(H.slab(C(5210 - X0, 911, deg), deg, [120, 40, 12], "nickel"), P.casings);

  for (const s of [1, -1]) {
    const lug = s * 23.4;
    for (const xe of [5167, 5247]) { const q = about(xe, lug, 985), foot = C(xe - X0, 906, lug); M.many([p.box(mul(add(foot, C(xe - X0, 1027, lug)), 0.5), [35, 116, 121], "nickel", { u: [1, 0, 0], v: q.t, r: 6 }), p.cyl(q.c, "x", 20, 37, "nickel", { density: -1 }), p.tube(q.c, "x", 30, 20, 44, "steel")], P.mounts); }
    const eye = C(5207 - X0, 985, lug); M.many([p.cyl(eye, "x", 19.5, 132, "steel"), p.cyl(add(eye, [70, 0, 0]), "x", 28, 12, "steel"), p.cyl(add(eye, [-70, 0, 0]), "x", 28, 12, "steel"), rod(eye, [5207 - X0, s * 250, 1052], 24, "titanium"), p.sphere(eye, 34, "steel")], P.mounts);
    const front = about(s > 0 ? 3039 : 3006, s > 0 ? 62 : 293, 566), back = [5100 - X0, s * 170, 1116], way = unit(sub(back, front.c)), a = add(front.c, mul(way, 70)), b = add(back, mul(way, -70));
    M.many([p.box(C(3022 - X0, 512, s > 0 ? 62 : 293), [150, 110, 96], "titanium", { u: [1, 0, 0], v: front.t, r: 12 }), p.cyl(front.c, front.t, 22.5, 112, "steel"), p.tube(front.c, front.t, 46, 23, 60, "titanium"), rod(a, b, 35, "titanium", 31), rod(add(front.c, mul(way, 26)), a, 24, "titanium"), rod(b, add(back, mul(way, -26)), 24, "titanium"), p.tube(back, front.t, 40, 20, 56, "titanium"), p.cyl(back, front.t, 20, 120, "steel")], P.mounts);
  }
  M.many([p.box([5207 - X0, 0, 1074], [150, 560, 64], "titanium", { hollow: 12, r: 10 }), ...[-190, 0, 190].map((y) => p.box([5207 - X0, y, 1074], [140, 12, 44], "titanium")), ...[-215, 215].flatMap((y) => [-48, 48].flatMap((x) => [p.cyl([5207 + x - X0, y, 1080], "z", 15, 104, "steel"), p.cyl([5207 + x - X0, y, 1112], "z", 25, 22, "steel"), p.tube([5207 + x - X0, y, 1074], "z", 24, 15, 40, "steel")])), p.box([5100 - X0, 0, 1116], [84, 280, 50], "titanium", { hollow: 10 }), p.box([5140 - X0, 0, 1092], [60, 200, 40], "titanium")], P.mounts);
  M.many([p.box([2700 - X0, 0, 866], [200, 320, 60], "titanium", { hollow: 14, r: 12 }), p.box([2700 - X0, 0, 905], [180, 280, 26], "titanium", { r: 8 }), p.cyl([2700 - X0, 0, 930], "z", 48, 60, "steel"), ...[-1, 1].flatMap((b) => [-1, 0, 1].flatMap((a) => [p.cyl([2700 + a * 66 - X0, b * 112, 900], "z", 15, 100, "steel"), p.cyl([2700 + a * 66 - X0, b * 112, 926], "z", 25, 20, "steel")])), p.box([2640 - X0, 0, 760], [40, 260, 170], "titanium"), p.box([2760 - X0, 0, 760], [40, 260, 170], "titanium"), ...[-1, 1].map((s) => p.box([2700 - X0, s * 172, 806], [150, 90, 60], "titanium", { hollow: 10 }))], P.mounts);

  const gaps = [[14, 166], [194, 346]];
  for (const deg of gaps) {
    M.many(p.turned("x", [[2505, 786], [2505, 862], [2817, 862], [2817, 786], [2812, 786], [2812, 857], [2510, 857], [2510, 786]].map(([x, r]) => [x - X0, r]), "titanium", { arc: H.span(...deg) }), P.intercase);
    M.many([ring(2505, 2817, 786, 781, "titanium", { deg }), ring(2600, 2605, 858, 786, "titanium", { deg }), ring(2710, 2715, 858, 786, "titanium", { deg }), ...p.turned("x", [[2817, 850], [2817, 880], [2830, 880], [2839, 862], [2848, 880], [2861, 880], [2861, 850]].map(([x, r]) => [x - X0, r]), "titanium", { arc: H.span(...deg) })], P.intercase);
    M.many([ring(2831, 2859, 896, 886, "silicone", { deg }), ring(2833, 2857, 887, 880, "silicone", { deg, density: 0.6 })], P.intercase);
    M.add(p.array("x", 20, [p.cyl([2512 - X0, 0, 824], "x", 5, 26, "steel"), p.cyl([2810 - X0, 0, 824], "x", 5, 26, "steel"), p.box([2660 - X0, 0, 822], [300, 4, 70], "titanium")], "titanium", { phase: -deg[1] + 4, sweep: deg[1] - deg[0] - 8 }), P.intercase);
  }
  for (const [d0, d1] of [[265, 300], [265, 249], [95, 60], [95, 111]]) { const a = C(2700 - X0, 1436, d0), b = C(2625 - X0, 740, d1), u = unit(sub(b, a)), v = unit(cross(u, [1, 0, 0])); M.many([p.box(mul(add(a, b), 0.5), [size(sub(b, a)) - 90, 80, 45], "titanium", { u, v: [1, 0, 0].map((q, k) => q - u[k] * u[0]), hollow: 4, r: 18 }), ...[[a, 1], [b, -1]].flatMap(([e, s]) => [p.box(add(e, mul(u, s * 30)), [90, 60, 24], "titanium", { u, v: [1, 0, 0].map((q, k) => q - u[k] * u[0]) }), p.tube(e, "x", 38, 16, 40, "titanium"), ...(s < 0 ? [p.cyl(e, "x", 15.6, 96, "steel"), p.cyl(add(e, [48, 0, 0]), "x", 24, 10, "steel")] : [])])], P.frame); void d1; }
  for (const d of [265, 95]) M.many([H.slab(C(2700 - X0, 1485, d), d, [160, 230, 24], "titanium", { r: 6 }),  ...[-1, 1].flatMap((a) => [-1, 1].map((b) => p.cyl(add(C(2700 - X0, 1514, d), add([a * 58, 0, 0], mul(round(d), b * 92))), out(d), 9, 68, "steel")))], P.fanCase);
  for (const d of [265, 95]) M.many([H.slab(C(2700 - X0, 1466, d), d, [120, 190, 12], "titanium", { r: 5 }), ...[-1, 1].map((a) => p.box(C(2700 + a * 31 - X0, 1441, d), [14, 96, 46], "titanium", { u: [1, 0, 0], v: round(d) })), p.cyl(C(2700 - X0, 1436, d), "x", 15.6, 96, "steel"), ...[-1, 1].map((a) => p.cyl(C(2700 + a * 44 - X0, 1436, d), "x", 25, 10, "steel"))], P.frame);
  for (const d of [300, 249, 60, 111]) M.many([H.slab(C(2625 - X0, 712, d), d, [130, 120, 70], "titanium", { hollow: 10 }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => p.cyl(add(C(2625 - X0, 690, d), add([a * 48, 0, 0], mul(round(d), b * 44))), out(d), 8, 60, "steel")))], P.frame);

  const was = M.prims.length;
  const combs = { "RACK-P1": [[3468, 176.3, 1009], [3087, 167.7, 916]], "RACK-P2": [[3403, 176.1, 1240], [3018, 171.5, 1122]], "RACK-P3": [[3342, 176.3, 1448], [2938, 174, 1339]], "RACK-P4": [[3283, 176.9, 1645], [2927, 173.7, 1559]] };
  for (const [a, b] of Object.values(combs)) { const s = at(a), e = at(b), u = unit(sub(e, s)), v = unit(cross(u, [0, 0.2, 1])); M.many([...[-1, 1].map((k) => p.box(add(mul(add(s, e), 0.5), mul(v, k * 15)), [size(sub(e, s)), 28, 4], "steel", { u, v })), p.cyl(add(s, mul(u, 8)), v, 6, 84, "steel"), p.cyl(add(e, mul(u, -8)), v, 6, 84, "steel"), bar(add(mul(add(s, e), 0.5), mul(v, -30)), add(mul(add(s, e), 0.5), mul(v, 30)), 24, 6, "steel", u)], P.frame); }
  for (const dx of [-55, 0, 55]) { const c = C(3130 + dx * 0.5 - X0, 1530 + dx, 175.5); M.add(p.box(c, [330, 40, 5], "steel", { u: unit([1, 0, 0.18]), v: [0, 1, 0] }), P.frame); }
  for (const q of M.prims.slice(was)) q.comb = true;
  { const a = C(3956 - X0, 580, 172), b = C(3720 - X0, 1078, 175), j = C(3878 - X0, 835, 173), f = C(3758 - X0, 540, 170); M.many([bar(add(a, [0, 14, 0]), add(b, [0, 14, 0]), 34, 4, "steel", [1, 0, 0]), bar(add(a, [0, -14, 0]), add(b, [0, -14, 0]), 34, 4, "steel", [1, 0, 0]), rod(f, j, 9, "steel"), ...[a, b, j, f].map((q) => p.cyl(q, "y", 8, 50, "steel"))], P.frame); const h = C(4270 - X0, 712, 177), k = C(4320 - X0, 1043, 177); M.add(bar(h, k, 25, 6, "steel"), P.frame); M.add(bar(C(4733 - X0, 917, 181), C(4733 - X0, 1000, 181), 60, 6, "steel", [0, 1, 0]), P.frame); }

  { const { c } = spot("IGB-CORE"); const b0 = add(c, [0, -30, 0]); M.many([p.box(b0, [260, 170, 170], "titanium", { hollow: 9, r: 26 }), p.box(add(b0, [0, 0, -92]), [220, 140, 14], "titanium", { r: 8 }), ...[-1, 1].flatMap((a) => [-0.6, 0, 0.6].map((b) => p.cyl(add(b0, [b * 100, a * 62, -96]), "z", 6, 30, "steel"))), ...[-1, 1].map((a) => p.box(add(b0, [0, a * 48, 40]), [240, 6, 80], "titanium"))], P.stepAside); }
  for (const u of U.values()) { if (/^FSN|^FL-|^BV-|^SOL|^UR|^LEV|^VSV-ACT|^BELL|^MNT|^LUG|^LINK|^RIB|^AFRAME|^RACK|^TCC|^IC-RING|^SEAL|^T03|^HPT-TCC|^LPT-TCC|OFFTAKE|^BLEED|^NAI|^VBRKT|^STRUT|^BRKT-BDC|^IGB-CORE|^RAIL|^ESS|^BRKT|^CLIPROW|^FL-TBH-CLIP/.test(u.id)) continue; const made = small(u); if (!made) continue; const part = /^PORT|OIL-TEE|IGB|FBH/.test(u.id) ? P.oil : /IP8/.test(u.id) ? P.buffer : /^TGT|^TCA|SPEED|ACC|^P30|^P25|NTS|PROBE/.test(u.id) ? P.sensors : /^FD/.test(u.id) ? P.fire : /^IGN/.test(u.id) ? P.igniters : /^BSP|IC-PORT/.test(u.id) ? P.borescope : /DRAIN/.test(u.id) ? P.drains : /FUEL|VSV-TEE/.test(u.id) ? P.fuel : /^J-/.test(u.id) ? P.harness : P.air; M.many(made, part); }

  M.many([p.box([2890 - X0, 8, -859], [56, 190, 4], "steel"), ...[-1, 1].map((q) => p.box([2885 - X0, -26 + q * 46, -816], [40, 4, 88], "steel"))], P.frame);
  { const j = C(3120 - X0, 1000, 177.5), e = C(3087 - X0, 916, 167.7), e2 = C(3150 - X0, 931, 169.2), v = round(177.5); M.many([p.box(j, [60, 120, 4], "steel", { u: [1, 0, 0], v }), ...[e, e2].map((q, k) => bar(q, add(j, add([k ? 20 : -20, 0, 0], mul(v, -54))), 16, 6, "steel"))], P.frame); }
  M.add(p.wire(H.routed([[5015 - X0, 0, 982], [5015 - X0, 180, 982], [5015 - X0, 360, 982]], 6), 5, "steel", { bore: 4, smooth: false }), P.fire);
  M.add(p.array("x", 56, [p.box([5015 - X0, 0, 986], [16, 12, 16], "steel", { density: 0.6 })], "steel"), P.fire);
  M.add(p.array("x", 42, [p.box([5024 - X0, 0, 974], [26, 14, 3], "steel"), p.box([5036 - X0, 0, 968], [3, 14, 16], "steel")], "steel", { phase: 1 }), P.fire);
  M.add(p.array("x", 34, [p.box([5058 - X0, 0, 969], [30, 20, 3], "nickel"), p.box([5072 - X0, 0, 983], [3, 20, 28], "nickel")], "nickel", { phase: 3 }), P.casings);
  M.add(p.array("x", 15, [p.box([3300 - X0, 0, 486.5], [34, 20, 3], "steel"), p.box([3316 - X0, 0, 500], [3, 20, 28], "steel")], "steel", { phase: 2 }), P.casings);
  M.add(p.array("x", 12, [p.box([2700 - X0, 0, 660], [40, 30, 290], "titanium", { hollow: 4 }), p.box([2700 - X0, 0, 806], [60, 44, 10], "titanium"), p.cyl([2700 - X0, 0, 808], "z", 7, 26, "steel")], "titanium", { phase: 15 }), P.frame);
  { const q = about(3511, 94, 512); M.add(p.array("x", 8, [p.box([3511 - X0, 0, 486], [30, 28, 4], "steel"), p.box([3497 - X0, 0, 471], [3, 28, 32], "steel")], "steel", { phase: -106, sweep: 24 }), P.fuel); void q; }
  { M.add(p.array("x", 6, [p.box([3730 - X0, 0, 494], [25, 24, 5], "nickel"), p.cyl([3730 - X0, 0, 490], "z", 4.4, 26, "steel"), p.box([3730 - X0, 0, 478], [20, 4, 30], "nickel")], "nickel", { phase: -97, sweep: 18 }), P.harness); }
  { const { c, n, t } = spot("ESS-AIV-R"); M.many([p.tube(c, "x", 27, 19.6, 110, "titanium"), p.cyl(c, n, 5, 80, "steel"), p.cyl(c, unit([0.7, 0, 0.7]), 18.6, 3, "titanium"), p.tube(add(c, mul(n, 58)), n, 24, 21, 60, "aluminium"), p.tube(add(c, mul(n, 58)), n, 18, 9, 44, "copper", { density: 0.7 }), ...seatOn(2520, 40, 534, 34)], P.antiIce); void t; }
  for (const id of ["NAI"]) for (const q of [[3525, 173, 860], [3300, 176, 1766]]) { const c = at(q), way = id && q[0] > 3400 ? unit([-0.1, 0, -1]) : unit([-0.9, 0, -0.3]); M.many([p.tube(c, way, 38, 28, 12, "steel"), p.tube(c, way, 43, 38, 22, "steel"), p.box(add(c, mul(across(way), 48)), [26, 20, 20], "steel")], P.antiIce); }

  let metres = 0;
  if (routes) for (const r of DATA.runs) {
    if (/^V0/.test(r.id)) continue;
    const pts = r.pts.map(([x, d, q]) => [x - X0, d, flat(q)]), part = partOf(r, P), near = (x) => caseAt(x + X0), set = routes[r.id], line = set?.line ?? H.routed(pts, 8), clips = set?.clips ?? null, whole = H.along(line).whole, every = r.clip && whole > r.clip * 1.4 ? Math.max(90, r.clip) : 0;
    metres += whole / 1000;
    if (r.what === "harness" || r.what === "cable") { const fire = r.carries === "fire wire", ht = /ignition/.test(r.carries); M.many(H.harness(pts, { od: Math.max(6, r.od), every, base: near, line, clips, armour: fire || ht, fill: ht ? 0.24 : fire ? 0.2 : 0.4, ends: [r.od > 11 && whole > 400 ? "plug" : null, r.od > 11 && whole > 400 ? "plug" : null] }), part); continue; }
    if (r.what === "conduit") { M.many(H.pipe(pts, { od: r.od, wall: 1, material: "steel", every, base: near, line, clips }), part); M.add(p.wire(line, r.od * 0.3, "copper", { density: 0.4, smooth: true, limp: true, lean: true, inside: true }), part); continue; }
    if (/^M0/.test(r.id)) { M.add(p.wire(line, 13, "silicone", { bore: 8.6, smooth: true }), part); M.add(p.wire(line, 8.4, "steel", { bore: 6.6, smooth: true }), part); continue; }
    if (r.what === "duct") {
      const metal = METAL(r.material) === "steel" ? "titanium" : METAL(r.material), big = r.od > 60;
      M.many(H.pipe(pts, { od: r.od, wall: r.wall || 1.1, material: r.carries.includes("cooling") ? "nickel" : metal, line, ends: r.od > 45 && !/^T0[12]/.test(r.id) ? ["flange", "flange"] : [null, null], every: 0 }), part);
      if (r.id === "T03") { const run = H.along(H.soft(line)); for (const [s, n] of [[0.24, 9], [0.62, 8]]) for (let k = 0; k < n; k++) { const q = run.spot(run.whole * s + k * 12); M.add(p.tube(q.at, q.way, r.od / 2 + 9, r.od / 2, 5, "nickel"), part); } }
      if (big || /^D0|^Z18/.test(r.id)) { const run = H.along(H.soft(line)), n = Math.floor(run.whole / 420); for (let k = 1; k <= n; k++) { const q = run.spot((k * run.whole) / (n + 1)); M.many([p.tube(q.at, q.way, r.od / 2 + 8, r.od / 2, 22, "steel"), p.box(add(q.at, mul(across(q.way), r.od / 2 + 12)), [18, 14, 16], "steel")], part); } }
      continue;
    }
    M.many(H.pipe(pts, { od: r.od, wall: r.wall || 0.8, material: METAL(r.material), every, base: near, line, clips, ends: [/^N/.test(r.id) ? null : "union", "union"] }), part);
  }
  return { metres, runs: DATA.runs.length, units: DATA.units.length };
}
