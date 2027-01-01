import * as p from "../../kit/parts.mjs";
import * as S from "./shape.mjs";
import { beamArcDir } from "../../kit/beam.mjs";
import { SLOT } from "./neck.mjs";

const { mix, clamp, smooth, unit, sub, plus, dot, cross, len, polar, outAt, sideAt, CENTRE, WALL } = S;
const SIDES = [1, -1];
export const sideView = (pts) => pts.map(([y, z]) => [y, -z]);
export const frontView = (pts) => pts.map(([x, z]) => [x, -z]);
const trim = (loops, view, depth, from) => ({ outline: Array.isArray(loops[0][0]) ? loops.map(view) : view(loops), depth, from, trim: true, smooth: false });
export const bySide = (loops, x0 = -260, x1 = 260) => trim(loops, sideView, x1 - x0, x0);
export const byFront = (loops, y0 = -260, y1 = 260) => trim(loops, frontView, y1 - y0, y0);
export const byPlan = (loops, z0 = -180, z1 = 380) => trim(loops, (q) => q, z1 - z0, z0);
export const sheet = (fn, wall, m, trims = {}, e = {}, n = 112, centre = CENTRE) => p.shell({ radial: { ...p.radial(centre, fn, n), fillet: 0.2 }, ...trims }, wall, m, e);
export const acrossAt = (fn, y, z, s, c = CENTRE) => { let lo = 0, hi = 230; const out = (x) => { const q = sub([s * x, y, z], c), l = len(q); return l > fn(q.map((v) => v / l)); }; if (out(0)) return [0, y, z]; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (out(m)) hi = m; else lo = m; } return [s * lo, y, z]; };
export const aboveAt = (fn, x, y, c = CENTRE) => { let lo = c[2], hi = 340; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, q = sub([x, y, m], c), l = len(q); if (l > fn(q.map((v) => v / l))) hi = m; else lo = m; } return [x, y, lo]; };
export const arcAbout = (axis, a, b) => { const east = beamArcDir(axis, 0), north = beamArcDir(axis, Math.PI / 2), at = (v) => (Math.atan2(dot(v, north), dot(v, east)) * 180) / Math.PI, mid = at(a.map((c, k) => c + b[k])), half = Math.abs(((at(a) - mid + 540) % 360) - 180); return [mid - half, mid + half]; };
export const arcOf = (a0, a1) => { const east = beamArcDir([0, 0, 1], 0), north = beamArcDir([0, 0, 1], Math.PI / 2), at = (a) => { const o = outAt(a); return (Math.atan2(dot(o, north), dot(o, east)) * 180) / Math.PI; }, turn = dot(cross(outAt(0), outAt(90)), cross(east, north)) > 0 ? 1 : -1, t0 = at(a0), t1 = t0 + turn * (a1 - a0); return [Math.min(t0, t1), Math.max(t0, t1)]; };
export const arcBand = (a0, a1, r, tall, z, thick, m, e = {}) => p.cone([0, 0, z], "z", [r + thick / 2, r + thick / 2], tall, m, { inner: r - thick / 2, arc: arcOf(a0, a1), ...e });
export const arcCone = (a0, a1, r0, z0, r1, z1, thick, m, e = {}) => p.cone([0, 0, (z0 + z1) / 2], "z", [r0 + thick / 2, r1 + thick / 2], z1 - z0, m, { inner: r0 - thick / 2, inner2: r1 - thick / 2, arc: arcOf(a0, a1), ...e });
export const pace = (pts, step) => { const out = [pts[0]]; let left = step; for (let i = 0; i + 1 < pts.length; i++) { const l = len(sub(pts[i + 1], pts[i])); let t = left; while (t <= l) { out.push(plus(pts[i], unit(sub(pts[i + 1], pts[i])), t)); t += step; } left = t - l; } return out; };

const INNER = S.layer(-WALL);
export const PADDEEP = [[0, 18], [30, 16], [45, 17], [60, 19.5], [75, 22], [105, 22.5], [165, 22.5], [195, 23.5], [207, 23], [225, 17], [245, 11]];
export const CORD = [[-84, 121], [-74, 115], [-60, 104], [-45, 95.5], [-25, 88.5], [0, 86], [25, 88.5], [45, 95.5], [60, 104], [74, 115], [84, 121]];
export const CORD_R = 4.9;
export const cordPath = () => CORD.slice(1, -1).map(([x, z]) => { if (Math.abs(x) > 70) return [Math.sign(x) * 84, 63, 113]; const d = S.toward([x, headRear(x, z), z]), n = S.normalAt(S.head, d); return plus(S.at(S.head, d), n, 1.15 + CORD_R); });
export const headRear = (x, z) => { const { centre: c, a, b, c: h } = S.HEAD, t = 1 - ((x - c[0]) / b) ** 2 - ((z - c[2]) / h) ** 2; return t > 0 ? c[1] + a * Math.sqrt(t) : -99; };

export function helmet({ add, many, P }) {
  const cut = (q, part) => add({ ...q, density: -(q.density ?? 1) }, part);

  add(sheet(S.bubble, WALL, "polycarbonate", { front: bySide([[-230, 4.4], [230, 4.4], [230, 330], [-230, 330]]) }, {}, 144), P.bubble);

  const face = S.PORT.face, square = S.normalAt(S.bubble, S.toward(plus(face, [-1, 0.1, 0], 15.5))), n = unit(square), t = unit(cross([0, 0, 1], n)), up = cross(n, t);
  let wallAt = 0; while (S.depthIn(S.bubble, plus(face, n, -wallAt)) > 0) wallAt += 0.02;
  const seat = plus(face, n, -wallAt), on = (s, a = 0, r = 0) => plus(plus(plus(seat, n, s), t, Math.cos(a) * r), up, Math.sin(a) * r), spin = (loop, m, part, e = {}) => many(p.turned(n, loop, m, { at: seat, ...e }), part);
  const radial = (a) => unit(plus(t.map((v) => v * Math.cos(a)), up, Math.sin(a))), along = (a) => unit(plus(t.map((v) => -v * Math.sin(a)), up, Math.cos(a))), DEG = Math.PI / 180;
  const CAP = { face: wallAt, back: wallAt - 11.8, rim: 23.2 };
  cut(p.cyl(on(-1), n, 9.4, 2.14, "polycarbonate"), P.bubble);
  spin([[0.05, 8.6], [0.05, 18.2], [0.9, 18.8], [2.6, 18.8], [3.5, 18.2], [3.5, 8.6]], "silicone", P.portSeals);
  spin([[-2.05, 8.6], [-2.05, 15.3], [-3, 15.8], [-4.4, 15.8], [-5, 15.2], [-5, 8.6]], "silicone", P.portSeals);
  spin([[3.55, 8.4], [3.55, 18.6], [11.2, 18.6], [11.2, 15.9], [9.7, 15.9], [9.7, 7.4], [6.4, 5], [3.55, 5]], "aluminium", P.portOuter);
  spin([[9.75, 7.6], [9.75, 15.8], [10.6, 15.8], [10.6, 7.6]], "steel", P.portPlate);
  spin([[-5, 5], [-5, 8.4], [3.5, 8.4], [3.5, 5]], "aluminium", P.portOuter);
  for (const a of [132, -8, -128]) { cut(p.cyl(on(CAP.back + 5.1, a * DEG, 17.3), radial(a * DEG), 1.6, 2.5, "aluminium"), P.portOuter); cut(p.box(on(CAP.back + 5.1, (a + 8) * DEG, 17), [3.2, 2.2, 4.2], "aluminium", { u: n, v: radial((a + 8) * DEG) }), P.portOuter); cut(p.box(on(CAP.back + 5.5, (a + 21) * DEG, 17.2), [3.9, 2.4, 4.8], "aluminium", { u: n, v: radial((a + 21) * DEG) }), P.portOuter); }
  spin([[-5.05, 15.2], [-9.2, 15.1], [-12.2, 13.6], [-13.7, 10.8], [-13.7, 5.2], [-12.5, 5.2], [-12.5, 10], [-11.2, 12.4], [-8.8, 13.8], [-6.3, 13.9], [-6.3, 5.2], [-5.05, 5.2]], "aluminium", P.portInner);
  add(p.box(on(-13.1), [1.1, 8.2, 8.4], "aluminium", { u: n, v: t }), P.portValve);
  add(p.cyl(on(-13.1, 0, 0.6), n, 4.6, 1.1, "aluminium"), P.portValve);
  add(p.cyl(on(-12.2, Math.PI, 5.4), up, 0.65, 11.6, "steel"), P.portValve);
  many([p.coil(on(-11.2, Math.PI, 4.6), up, 1.3, 5, 6, 0.28, "steel")], P.portValve);
  add(p.wire([on(-11.2, Math.PI, 3.4), on(-11.9, Math.PI, 1), on(-12.3, 0, 2)], 0.3, "steel"), P.portValve);
  add(p.wire(Array.from({ length: 25 }, (_, i) => on(5, (i / 24) * 2 * Math.PI, 4.45)), 0.75, "silicone"), P.portSeals);
  for (let i = 0; i < 3; i++) {
    const a = (10 + i * 120) * DEG, b = a - 36 * DEG, c = a + 60 * DEG;
    cut(p.cyl(on(6.78, a, 10.7), n, 1.6, 6.1, "aluminium"), P.portOuter); cut(p.cyl(on(10.18, a, 10.7), n, 2.85, 0.92, "steel"), P.portPlate);
    many(p.screw(on(11, a, 10.7), n.map((v) => -v), { headR: 2.6, headH: 1.2, shankR: 1.35, length: 7, pitch: 0.4, drive: "slot" }), P.portScrews);
    cut(p.cyl(on(8.45, b, 10.7), n, 1.8, 2.7, "aluminium"), P.portOuter); cut(p.cyl(on(10.18, b, 10.7), n, 1.8, 0.9, "steel"), P.portPlate);
    add(p.cyl(on(9.3, b, 10.7), n, 1.55, 4.2, "steel"), P.portScrews); add(p.cone(on(11.65, b, 10.7), n, [1.55, 0.9], 0.5, "steel"), P.portScrews);
    cut(p.cyl(on(-13.1, c, 7.4), n, 2.05, 1.15, "aluminium"), P.portInner); cut(p.cyl(on(-5.7, c, 6.9), n, 1.4, 1.2, "aluminium"), P.portInner); cut(p.cyl(on(-0.75, c, 6.9), n, 1.4, 8.7, "aluminium"), P.portOuter);
    many(p.screw(on(-13.4, c, 7), n, { headR: 1.8, headH: 1.4, shankR: 1.1, length: 17, pitch: 0.45, drive: "slot" }), P.portScrews);
  }
  {
    const HUB = 6.4, { face: f, back: b } = CAP, side = b + (f - 1.1 - b) / 2, tall = f - 1.1 - b;
    spin([[b, 19], [b, 21], [f - 1.1, 21], [f - 1.1, 19]], "aluminium", P.capBody);
    const east = arcZero(n, t);
    for (const q of [112.5, 241, 353.5]) for (const [r, half, from] of [[21.5, 44, 21], [22, 40.5, 21.5], [22.5, 37.5, 22], [22.9, 35, 22.5], [CAP.rim, 33, 22.9]]) add(p.cone(on(side), n, [r, r], tall, "aluminium", { inner: from, arc: [east + q - half, east + q + half], snug: true }), P.capBody);
    spin([[f - 3, 0], [f - 3, 19.05], [f - 1.1, 19.05], [f - 1.1, 21.4], [f, 20], [f, 0]], "aluminium", P.capBody);
    spin([[f - 3 - HUB, 0], [f - 3 - HUB, 3.9], [f - 3, 5.1], [f - 3, 3.4], [f - 3 - HUB + 1.4, 2.6], [f - 3 - HUB + 1.4, 0]], "aluminium", P.capBody);
    for (const q of [48, 177, 303]) for (let i = 0; i < 7; i++) cut(p.box(on(b + 1.5 + i * 1.5, q * DEG, 20.6), [0.7, 0.6, 9], "aluminium", { u: n, v: radial(q * DEG) }), P.capBody);
    for (const q of [132, -8, -128]) { cut(p.cyl(on(b + 5.1, q * DEG, 20.5), radial(q * DEG), 1.5, 3.2, "aluminium"), P.capBody); add(p.cyl(on(b + 5.1, q * DEG, 19), radial(q * DEG), 1.3, 5.8, "steel"), P.capPins); }
    add(p.cyl(on(f + 0.35), n, 19.6, 0.6, "polyester"), P.capDisc);
    add(p.cyl(on(f + 1.7), n, 19.2, 2.1, "polyester", { density: 0.3 }), P.capDisc);
  }

  {
    const az = 38.8, o = outAt(az), s = sideAt(az), at = (r, a, z) => plus(polar(r, az, z), s, a);
    const rail = (r, z, tall, thick, half, part, m = "aluminium") => add(arcBand(az - half, az + half, r, tall, z, thick, m), part);
    rail(121.4, -5.6, 11.6, 5.6, 9.2, P.valsalva); rail(118.2, -5.6, 14.2, 0.9, 9.2, P.valsalva);
    rail(114.4, -5, 18.2, 2.2, 9.8, P.valsalva); for (const [z, h] of [[3, 2.2], [-13, 2.2]]) rail(116.5, z, h, 2.1, 9.8, P.valsalva); for (const [z, h] of [[2.6, 1.6], [-12.6, 1.6]]) rail(118.4, z < 0 ? z - 0.55 : z + 0.55, h, 1.8, 9.8, P.valsalva);
    for (const a of [-8.8, 8.8]) for (const z of [-0.6, -6.4]) { cut(p.cyl(at(114.4 - (1 - Math.cos(a / 114)) * 114, a, z), o, 2.35, 2.1, "aluminium"), P.valsalva); many(p.screw(at(115.5, a, z), o.map((v) => -v), { headR: 2.2, headH: 1.1, shankR: 1.2, length: 7, pitch: 0.45, drive: "slot" }), P.valsalvaScrews); }
    add(p.box(at(111.6, 0, -12.4), [9.2, 9.8, 3.2], "aluminium", { u: o, v: s, r: 0.5 }), P.release);
    for (let i = 0; i < 5; i++) add(p.cyl(at(108.4 + i * 1.7, 0, -14.1), s, 0.5, 9.4, "aluminium"), P.release);
    const c = at(107.5, 0, -2), lobe = (d) => {
      const inside = (q) => { const v = sub(q, c), r = dot(v, o), a = dot(v, s), z = v[2]; if (r > 5.6) return false; const f = clamp((5.6 - r) / 24), low = mix(-10.4, 2.4, f ** 1.3), high = mix(5.2, 9.8, Math.sin(Math.min(1, f * 1.35) * Math.PI / 2)), mz = (low + high) / 2, hz = (high - low) / 2, gap = mix(0, 9.2, smooth((f - 0.18) / 0.4)), half = mix(16.4, 7.4, smooth((f - 0.15) / 0.5)) * (f > 0.72 ? Math.sqrt(Math.max(0, 1 - ((f - 0.72) / 0.28) ** 2)) : 1); const side = Math.min(Math.abs(a - gap), Math.abs(a + gap)); return half > 0.1 && (Math.max(0, gap < 0.1 ? Math.abs(a) : side) / half) ** 2.6 + (Math.abs(z - mz) / hz) ** 2.6 < 1; };
      for (let r = 34; r > 0.5; r -= 0.25) if (inside(plus(c, d, r))) return r + 0.12; return 0.5;
    };
    add(sheet(lobe, 0, "silicone", {}, {}, 64, c), P.lobes);
  }

  const RIM = 6.3, edgeSurface = S.layer(-(RIM + 2.7)), E = [];
  for (let z = 2; z <= 236; z += 6) E.push(acrossAt(edgeSurface, S.padEdge(z), z, 1));
  const lastX = E.at(-1)[0], over = []; for (let i = 1; i < 14; i++) { const x = mix(lastX, -lastX, i / 14); over.push(aboveAt(edgeSurface, x, S.padEdge(236) - 1 + (x / lastX) ** 2)); }
  const EDGE = [...E, ...over, ...E.map(([x, y, z]) => [-x, y, z]).reverse()], EDGEX = E.map(([x, , z]) => [z, x]);
  const LEFT = [[1, 200], [10, 199], [20, 196], [28, 191], [35, 185], [39, 178], [42, 168], [42, 159], [42, 150], [41, 141], [38, 128], [36, 116], [33, 100], [30, 83], [27, 66], [23, 45], [20, 21], [17, 3]];
  const RIGHT = [[-7, 41], [-11, 53], [-17, 71], [-21, 91], [-25, 107], [-29, 123], [-32, 135], [-35, 146], [-37, 155], [-37, 164], [-36, 173], [-33, 182], [-26, 189], [-18, 195], [-9, 199]];
  const WINDOW = [...LEFT, [-7, 3], ...RIGHT], SOLE = [[-78, 41], [-60, 39], [-44, 38], [-22, 38], [-7, 41]];
  const FEET = [[-130, 3], [-130, 42], ...SOLE, [-7, 3]], STRIP = [[130, 3], [77, 3], [76.5, 20], [76, 39], [84, 42], [130, 43]];
  const CREST = [[40, 17], [75, 18.5], [97, 20], [138, 20], [176, 21], [193, 24], [230, 26]];
  const windowAt = (x, z) => { let d = 60; for (let i = 0; i < WINDOW.length; i++) { const a = WINDOW[i], b = WINDOW[(i + 1) % WINDOW.length], e = [b[0] - a[0], b[1] - a[1]], w = [x - a[0], z - a[1]], k = clamp((w[0] * e[0] + w[1] * e[1]) / (e[0] ** 2 + e[1] ** 2)); d = Math.min(d, Math.hypot(w[0] - e[0] * k, w[1] - e[1] * k)); } return d; };
  const inset = (d) => { const q = S.at(INNER, d), w = q[1] - S.padEdge(q[2]), crest = line(CREST, q[2]), hole = windowAt(q[0], q[2]), step = mix(RIM - WALL + 0.3, 1.7, smooth((w - crest + 6) / 6)); return WALL + mix(1.2, mix(3.6, step, smooth(w / 3)) + 1.8 * smooth((w - crest - 4) / 14) * smooth((hole - 5) / 10), smooth((hole - 0.5) / 5)); };
  const behind = (by, z0, z1) => [...Array.from({ length: 40 }, (_, i) => { const z = mix(z0, z1, i / 39); return [S.padEdge(z) + (typeof by === "function" ? by(z) : by), z]; }), [230, z1], [230, z0]];
  const duct = S.layer((d) => -inset(d));
  add(sheet(duct, 0.5, "aluminium", { front: bySide(behind(2, 3, 250)), side: byFront([[[-150, 3], [150, 3], [150, 300], [-150, 300]], WINDOW, FEET, STRIP], 60, 260) }, {}, 176), P.duct);
  {
    const glue = (pts) => add(p.wire(pts.map(([x, z]) => rearAt(S.layer(-(WALL + 1)), x, z)), 1, "silicone", { density: 0.8, smooth: true }), P.glue);
    glue(LEFT.slice(0, 17)); glue([...RIGHT, LEFT[0]]); glue(SOLE);
  }
  const TABS = [[0, 97, 243.5], [34.4, 95.5, 237.6], [66.3, 100.9, 216.2], [87.7, 107.6, 186.8], [95.4, 117.7, 153.4], [92.6, 125.9, 116.6], [83.6, 123.8, 78.9]], tabs = [...TABS, ...TABS.slice(1).map(([x, y, z]) => [-x, y, z])];
  for (const q of tabs) {
    const d = S.toward(q), nn = S.normalAt(INNER, d), base = S.at(INNER, d), back = unit(sub([0, 1, 0], nn.map((v) => v * nn[1]))), side = cross(nn, back), deep = inset(d) - WALL;
    add(p.box(plus(base, nn, -0.35), [11.4, 4, 0.6], "aluminium", { u: back, v: side }), P.tabs);
    add(p.box(plus(base, nn, -(deep - 0.4)), [9.4, 4, 0.6], "aluminium", { u: back, v: side }), P.tabs);
    for (const o of [-3, 3]) add(p.cyl(plus(plus(base, back, o), nn, -deep / 2 + 0.1), nn, 1.15, Math.max(1, deep - 0.6), "aluminium"), P.tabs);
  }

  const faceDeep = (d) => { const q = S.at(S.bubble, d); return mix(RIM + 2.4, line(PADDEEP, q[2]), smooth((q[1] - S.padEdge(q[2])) / 24)); }, nest = S.layer((d) => -faceDeep(d)), faceAt = (x, z) => rearAt(nest, x, z)[1];
  add(sheet(nest, 0.3, "betacloth", { front: bySide(behind(-2.4, 3, 250)) }, {}, 192), P.padCloth);
  add(p.wire(EDGE.slice(2, -2).filter((_, i) => i % 2 === 0), 2.3, "betacloth", { density: 0.45, smooth: true }), P.padCloth);
  const THIN = 8, FULL = 6;
  add(sheet(S.layer((d) => -(faceDeep(d) - THIN)), THIN - 0.05, "foam", { front: bySide(behind((z) => line([[0, 19], [50, 17], [70, 12], [195, 12], [216, 20]], z), 6, 214)) }, { density: 0.55 }, 112), P.foam);
  add(sheet(S.layer((d) => -(faceDeep(d) - THIN - FULL)), FULL, "foam", { front: bySide(behind(26, 74, 176)) }, { density: 0.55 }, 112), P.foam);
  const onFace = (x, z, by = 0.15) => { const q = rearAt(nest, x, z); return plus(q, S.normalAt(nest, S.toward(q)), -by); }, thread = (pts, part, m = "polyester", r = 0.22, every = 4, long = 2.7) => { const q = pace(pts, every); for (let i = 0; i + 1 < q.length; i++) add(p.wire([q[i], plus(q[i], unit(sub(q[i + 1], q[i])), long)], r, m), part); };
  const PANEL = [[26, 10], [27.5, 30], [28.7, 45], [30.3, 60], [33, 75], [36.5, 90], [40, 105], [45, 120], [47.5, 135], [49, 150], [49, 165], [45, 180], [36, 195], [23, 205], [8, 210]];
  thread([...PANEL, ...PANEL.map(([x, z]) => [-x, z]).reverse()].map(([x, z]) => onFace(x, z)), P.padThread);
  for (const s of SIDES) thread(E.slice(2, 37).map(([x, , z]) => onFace(s * (x - 13), z)), P.padThread);
  add(p.strip(Array.from({ length: 21 }, (_, i) => onFace(mix(-58, 58, i / 20), 6.6, 0.75)), "z", 7, 0.5, "betacloth"), P.padCloth);

  {
    const arcs = (r, z, tall, a0, a1, part, m = "aluminium") => add(arcBand(a0, a1, r, tall, z, 0.6, m), part), a0 = SLOT.az - SLOT.half - 2.4, a1 = SLOT.az + SLOT.half + 2.4;
    arcs(123.3, -5.6, 18, a0, a1, P.inlet); arcs(110.8, -4.8, 19.6, a0, a1, P.inlet);
    for (const a of [a0, a1]) add(p.box(polar(117, a, -5), [12.6, 0.6, 19], "aluminium", { u: outAt(a), v: sideAt(a) }), P.inlet);
    for (const [r, wide] of [[112, 2.4], [122, 2.4]]) add(arcBand(a0, a1, r, 0.7, -14.5, wide, "foam", { density: 4 }), P.inlet);
    for (const q of [[a0, a0 + 3], [a1 - 3, a1]]) add(arcBand(q[0], q[1], 117, 0.7, -14.5, 7.6, "foam", { density: 4 }), P.inlet);
  }
  return { portOn: on, portAxis: n, EDGE, faceAt, seat, tab: (i) => S.at(INNER, S.toward(TABS[i])), crest: aboveAt(duct, 0, 114), capRim: [0, Math.PI].map((a) => on(CAP.back + 4, a, CAP.rim)) };

  function rearAt(fn, x, z) { let lo = 0, hi = 230; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, q = sub([x, m, z], CENTRE), l = len(q); if (l > fn(q.map((v) => v / l))) hi = m; else lo = m; } return [x, lo, z]; }
}
function line(list, x) { return S.line(list, x); }
function arcZero(n, t) { const a = beamArcDir(n, 0), b = beamArcDir(n, Math.PI / 2), c = Math.atan2(dot(t, b), dot(t, a)) * 180 / Math.PI, turn = dot(cross(t, [0, 0, 1]), n) * dot(cross(a, b), n) > 0 ? 1 : -1; if (turn < 0) throw new Error("the cap's angles run the other way"); return c; }
