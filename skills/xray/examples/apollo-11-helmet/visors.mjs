import * as p from "../../kit/parts.mjs";
import * as S from "./shape.mjs";
import { sheet, bySide, byFront, byPlan, acrossAt, aboveAt, pace, arcBand, arcCone, arcOf, arcAbout } from "./helmet.mjs";

const { mix, clamp, smooth, unit, sub, plus, dot, cross, len, polar, outAt, sideAt, HOOD, HINGE, ARC, LOW } = S;
const SIDES = [1, -1], RAD = Math.PI / 180;
export const CLOTH = 0.35, FILL = 1.2;
export const NECKLINE = [[-200, 36], [-110, 36], [-70, 34], [-55, 31], [-40, 27.5], [-24, 26.2], [-9, 26.5], [21, 29], [42, 30.3], [55, 32.5], [67, 35], [75, 38], [84, 42], [91, 46.5], [97, 47], [110, 45.2], [122, 41], [135, 36.5], [150, 28], [165, 22.5], [180, 17.5], [195, 12.5], [203, 9.5], [260, 9.5]];
export const SHELL = { wall: 2.8, rim: 134.2, inner: 131.4, top: 19 };
const HEMLINE = [[-205, -61], [-60, -66], [60, -82], [160, -106], [300, -110]], FLOOR = [[2, 0], [19, 0], [21, 1.6], [24, 6], [27, 13], [30, 23], [33, 34], [36, 46], [40, 62], [46, 90], [60, 150]];
const TABY = [[-105, -160], [-103, -162.7], [-60, -164], [0, -164.6], [50, -165], [81, -164.9], [83, -161]], TABZ = [[-103, 38.1], [0, 30.4], [81, 31.9]];
export const tabAt = (x) => [x, S.line(TABY, x), S.line(TABZ, x)];
export const hemAt = (y) => S.line(HEMLINE, y);
const HOODLOW = NECKLINE.map(([y, z]) => [y, Math.min(z, 33)]);

const circle = (y, z, r, n = 40) => Array.from({ length: n }, (_, i) => [y + Math.cos((i / n) * 2 * Math.PI) * r, z + Math.sin((i / n) * 2 * Math.PI) * r]);
const GRID = { dz: 4, da: 10 }, bubbleAt = Array.from({ length: 24 }, (_, i) => Array.from({ length: 37 }, (_, j) => { const q = S.ringAt(S.bubble, Math.max(5, i * GRID.dz), -180 + j * GRID.da); return Math.hypot(q[0], q[1]); }));
const beside = (z, az) => { const a = clamp(z / GRID.dz, 0, 22.99), b = clamp((az + 180) / GRID.da, 0, 35.99), i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, row = (n) => mix(bubbleAt[n][j], bubbleAt[n][j + 1], g); return mix(row(i), row(i + 1), f); };
const rimLine = S.solveRay((z, az) => Math.max(SHELL.rim, beside(z, az) + SHELL.wall + 3.2 + 2 * smooth((z - 10) / 16)) + S.line(FLOOR, z), HOOD);
export const shell = (d) => { const out = S.cover(d) - (CLOTH + FILL + 0.3) * S.slopeOf(S.cover, d), low = Math.min(rimLine(d), d[2] < 0 ? 205 : 300), h = clamp(0.5 + (low - out) / 10); return mix(low, out, h) - 5 * h * (1 - h); };

export function visors({ add, many, P }) {
  const cut = (q, part) => add({ ...q, density: -(q.density ?? 1) }, part);
  const outer = S.offset(S.collar, (d) => 6 * smooth((Math.abs(S.azOf(d)) - 36) / 10));
  const onto = (fn, q, c, by = 0) => { const d = S.toward(q, c), n = S.normalAt(fn, d, c); return plus(S.at(fn, d, c), n, by); };
  const drape = (pts, fn, c, by = 0) => pts.map((q) => onto(fn, q, c, by));
  const ribbon = (pts, fn, c, wide, thick, m, part, by = 0, e = {}) => { const q = drape(pts, fn, c, by), sides = q.slice(0, -1).map((a, i) => unit(cross(sub(q[i + 1], a), S.normalAt(fn, S.toward(a.map((k, j) => (k + q[i + 1][j]) / 2), c), c)))); add({ ...p.strip(q, "z", wide, thick, m, e), sides }, part); return q; };
  const stitch = (pts, fn, c, part, by = 0.3, aside = 0, every = 4, long = 2.7) => { const q = pace(drape(pts, fn, c, by), every); for (let i = 0; i + 1 < q.length; i++) { const t = unit(sub(q[i + 1], q[i])), n = S.normalAt(fn, S.toward(q[i], c), c), a = plus(q[i], cross(t, n), aside); add(p.wire([a, plus(a, t, long)], 0.2, "ptfe"), part); } };
  const seam = (pts, fn, c, part, thread, wide = 9, rows = [-3, 3]) => { ribbon(pts, fn, c, wide, 0.5, "betacloth", part, 0.27); for (const o of rows) stitch(pts, fn, c, thread, 0.38, o); };

  const EAR = 22.5, span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
  const round = (from, to, r = EAR + 0.9) => span(from, to, 18).map((t) => [HINGE.y + Math.cos(t * RAD) * r, HINGE.z + Math.sin(t * RAD) * r]);
  const PROLOW = [[-190, 27], [-164, 30], [-150, 33], [-140, 35.5], [-127, 40], [-111, 45], [-95.5, 52], [-80, 57], [-70, 60], [-56, 65], [-46, 72], [-36, 78], [-19, 80.5], [-2, 79]], TOPCUT = [[31, 116], [42, 150], [38, 190], [33, 230], [29, 262], [26, 290], [26, 312], [-280, 312]];
  const socket = round(-184, -270, EAR + 0.9), face = (low) => [...low, ...socket, [29, 114.8], ...TOPCUT, [-280, low[0][1]]];
  add(sheet(S.sunVisor, 1.6, "polysulfone", { front: bySide(face(S.SUNLOW.map(([a, b]) => [a, b + 1.2]))) }, {}, 160, ARC), P.sun);
  add(sheet(S.visor, 1.7, "polycarbonate", { front: bySide(face(PROLOW)) }, {}, 160, ARC), P.protective);
  const PANEL = [[10, 150], [8.4, 188], [0.3, 222.4], [-1, 250], [1, 300], [126, 300], [31, 116], ...[...socket].reverse(), [4.4, 93.4], [6, 112]];
  SIDES.forEach((s) => add(sheet(S.shade, 1.2, "fibreglass", { front: bySide(PANEL), side: byFront([[s * 100, 0], [s * 230, 0], [s * 230, 340], [s * 100, 340]]) }, {}, 128, ARC), P.shades));
  for (const s of SIDES) {
    const plate = (a, b, c, d, back, thick, r) => { const m = [0, 1, 2].map((k) => (a[k] + b[k] + c[k] + d[k]) / 4), u = unit(sub(b, a)), v0 = sub([0, 1, 2].map((k) => (c[k] + d[k]) / 2), [0, 1, 2].map((k) => (a[k] + b[k]) / 2)), v = unit(sub(v0, u.map((k) => k * dot(v0, u)))), deep = dot(v0, v); add(p.box(plus(m, v, -back / 2), [len(sub(b, a)), deep + back, thick], "fibreglass", { u, v, r }), P.shadeTabs); };
    const [tab, lobe] = s > 0 ? [[[131.7, 3.9, 221.6], [144.7, 8.2, 187.2], [162.6, 13.6, 190.1], [149.7, 2.7, 225.4]], [[117, 15, 254], [136, 15, 225], [135, 7, 228], [120, 4.4, 250]]] : [[[-135.9, -3.2, 223.1], [-145.5, 8.7, 188.8], [-161.6, 10.5, 195.1], [-151.7, -1.3, 227.7]], [[-109, 12, 260], [-133, 12, 226], [-131, -1, 228], [-111, -4.3, 252]]];
    const seat = (q, y) => onto(S.shade, [q[0], y, q[2]], ARC, -0.6); plate(seat(tab[0], 6), seat(tab[1], 10.6), tab[2], tab[3], 0, 1.8, 0.8); plate(seat(lobe[0], lobe[0][1]), seat(lobe[1], lobe[1][1]), lobe[2], lobe[3], 0, 1.4, 0.6);
  }

  const lowCurve = (fn, low, xs, drop = 0) => xs.map((x) => { let lo = -190, hi = -50; for (let i = 0; i < 40; i++) { const y = (lo + hi) / 2, z = S.line(low, y) - drop; if (S.depthIn(fn, [x, y, z], ARC) > 0) lo = y; else hi = y; } return [x, lo, S.line(low, lo) - drop]; });
  const edgeOf = (fn, low, half) => { const pts = lowCurve(fn, low, span(0, half, 46)).map(([x, , z]) => [x, z]); return (x) => S.line(pts, Math.abs(x)); };
  const TURN = [[0, -0.45], [80, -0.46], [100, -0.58], [112, -0.68], [126, -0.6], [143, -0.1]], DEEP = 13;
  const chin = (fn, low, half, grow, wall, up, drop, m, part) => {
    const edge = edgeOf(fn, low, half), skirt = (d) => { const r = fn(d), q = plus(ARC, d, r), under = Math.min(drop + 2, Math.max(0, edge(q[0]) - q[2])); return r + (grow + under * S.line(TURN, Math.abs(q[0]))) * S.slopeOf(fn, d); }, xs = span(-half, half, 60);
    add(sheet(skirt, wall, m, { side: byFront([...xs.map((x) => [x, edge(x) + up]), ...xs.slice().reverse().map((x) => [x, edge(x) - drop])], -240, 0) }, {}, 176, ARC), part);
  };
  chin(S.sunVisor, S.SUNLOW, 143, 1.5, 1.4, 1.4, DEEP, "fibreglass", P.sunShelf);
  const under = (x, down) => { const q = lowCurve(S.sunVisor, S.SUNLOW, [x], down)[0]; return plus(q, S.normalAt(S.sunVisor, S.toward(q, ARC), ARC), 0.8 + down * S.line(TURN, Math.abs(x))); };
  {
    const xs = span(-103.5, 81.5, 74), root = xs.map((x) => under(x, DEEP - 0.9)), front = xs.map((x) => tabAt(x)), slope = xs.map((x, i) => { const v = sub(root[i], front[i]), room = v[1]; return room > 4 ? v[2] / room : 0; }), even = slope.map((_, i) => { const near = slope.slice(Math.max(0, i - 8), i + 9); return near.reduce((a, b) => a + b, 0) / near.length; }), WIDE = 3.2;
    for (let k = 0; k < 14; k++) { let run = []; for (let i = 0; i <= xs.length; i++) { const far = (k + 0.5) * WIDE, fits = i < xs.length && far - WIDE / 2 < root[i][1] - 3.4 - front[i][1]; if (fits) run.push(i); if (!fits || i === xs.length) { const pick = run.filter((_, n) => n % 6 === 0 || n === run.length - 1), pts = pick.map((n) => [xs[n], front[n][1] + far, front[n][2] + far * even[n]]); if (pts.length > 1) add({ ...p.strip(pts, "y", WIDE, 1.7, "fibreglass"), sides: pick.slice(0, -1).map((n, m) => unit([0, 1, (even[n] + even[pick[m + 1]]) / 2])) }, P.sunShelf); run = []; } } }
  }
  {
    const tilt = Math.atan(0.41), axis = [0, -Math.sin(tilt), Math.cos(tilt)], R = 164, hub = [0, -157 + R * Math.cos(tilt), 22.6 + R * Math.sin(tilt)], on = (x) => { const w = Math.sqrt(R * R - x * x); return [x, -w * Math.cos(tilt), -w * Math.sin(tilt)]; }, ring = (x0, x1, r0, r1, thick, by = 0) => add(p.cone(plus(hub, axis, by), axis, [r1, r1], thick, "fibreglass", { inner: r0, arc: arcAbout(axis, on(x0), on(x1)) }), P.stiffener);
    ring(137.5, -137.5, R - 7.2, R, 1.7); ring(137.5, -137.5, R - 0.7, R + 0.6, 2.7, -0.5); ring(-101, -126, R - 0.2, R + 12.5, 1.6); ring(118, 82, R - 0.2, R + 11.5, 1.6);
  }
  ribbon(lowCurve(S.visor, PROLOW, span(-132, 132, 40), -7.5), S.visor, ARC, 14, 0.2, "plastic", P.border, -1.82, { density: 1.6 });
  for (const [x0, x1] of [[-129, -108], [99, 129]]) add(p.strip(span(x0, x1, 9).map((x) => plus(under(x, DEEP - 0.6), [0, 0, 1], -2.1)), "z", 1.8, 1.4, "silicone"), P.seal);

  for (const s of SIDES) {
    const { y, z } = HINGE, X = (a, b, r, m, part, e = {}) => add(p.cyl([(s * (a + b)) / 2, y, z], "x", r, Math.abs(b - a), m, e), part), T = (a, b, r, i, m, part, e = {}) => add(p.tube([(s * (a + b)) / 2, y, z], "x", r, i, Math.abs(b - a), m, { snug: true, ...e }), part);
    const slab = (pts, a, b, m, part, e = {}) => add({ kind: "outline", view: "front", points: Array.isArray(pts[0][0]) ? pts.map((l) => l.map(([u, v]) => [u, -v])) : pts.map(([u, v]) => [u, -v]), z: (s * (a + b)) / 2, thickness: Math.abs(b - a), material: m, smooth: false, ...e }, part);
    const O = HINGE.x, IN = 14.05, cork = (a, b) => T(a, b, EAR - 0.2, IN, "cork", P.friction), slip = (a, b) => T(a, b, EAR + 0.5, IN, "ptfe", P.slip);
    slab([Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * 360, k = Math.abs(((a + 30) % 60) - 30) < 5.2 ? 20.4 : EAR; return [y + Math.cos(a * RAD) * k, z + Math.sin(a * RAD) * k]; }), circle(y, z, 2.65, 16)], 164.4, O, "aluminium", P.flange);
    cork(161.8, 164.4); T(161.25, 161.75, EAR, IN, "steel", P.friction, { density: 0.5 }); cork(157.9, 161.2); slip(156.7, 157.9); cork(153.8, 156.7); slip(152.6, 153.8); T(151, 152.6, EAR + 0.75, IN, "fibreglass", P.ears); slip(149.8, 151); cork(145.8, 149.8); slip(145.1, 145.8);
    T(143.45, 145.1, EAR + 0.75, IN, "polysulfone", P.ears); T(141.6, 143.4, EAR + 0.75, IN, "polycarbonate", P.ears); slip(140.2, 141.6); cork(139.4, 140.2);
    many(p.turned([s, 0, 0], [[138.4, 10], [138.4, 13.95], [164.3, 13.95], [164.3, 11], [145.5, 11], [144.6, 9.6], [144.6, 2.7], [141, 2.7], [141, 8.2], [139.6, 9.6]], "aluminium", { at: [0, y, z] }), P.sleeve);
    X(136, 141, 4.3, "steel", P.bolt); for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * Math.PI; add(p.cyl([s * 138.5, y + Math.cos(a) * 4.35, z + Math.sin(a) * 4.35], "x", 0.36, 4.4, "steel"), P.bolt); }
    cut(p.cyl([s * 137.4, y, z], "x", 1.9, 2.8, "steel"), P.bolt); X(141, O - 0.2, 2.45, "steel", P.bolt);
    { const a0 = [s * 139.2, y + 1.5, z - 8.2], a1 = [s * 139.9, y - 5.5, z - 6], twist = (f) => span(0, 1, 26).map((t) => { const c = a0.map((v, j) => mix(v, a1[j], t)), w = t * 20 + f; return plus(c, [Math.cos(w), 0, Math.sin(w)], 0.5 * Math.sin(Math.PI * clamp(t * 1.1 + 0.05))); }); for (const f of [0, Math.PI]) add(p.wire(twist(f), 0.36, "steel"), P.lockwire); add(p.wire([[s * 137, y + 0.6, z - 4.4], [s * 138, y + 1.2, z - 6.4], a0, [s * 137.9, y + 3.4, z - 11], [s * 137.7, y + 4, z - 14.4]], 0.3, "steel"), P.lockwire); }
    const pear = [[-22.9, 1.9], [-22.2, 7.1], [-20.3, 11.6], [-17.1, 15.7], [-12.4, 19.5], [-6.1, 22.9], [-3.1, 23.8], [3.9, 24.4], [13.5, 19.6], [20.9, 12.4], [26.5, 4.1], [33, -6], [40.5, -18.5], [47.8, -31], [50.2, -36.1], [49.2, -39.3], [46.4, -44], [42.9, -46.2], [37.8, -50.6], [34, -54.9], [26.1, -59], [21.5, -60.8], [12.5, -62.2], [2, -62.4], [-5.3, -62.5], [-8.1, -61.5], [-10.7, -59], [-11.4, -55.5], [-11.5, -45], [-11.2, -36.8], [-11.2, -30.5], [-12.7, -22.9], [-14.5, -18.8], [-17.1, -15.2], [-21.2, -7.1], [-22.6, -3.6]].map(([a, b]) => [y + a, z + b]), bolts = [[24.8, -29], [40.1, -39.1], [-0.3, -36.5], [-1.4, -54.9]].map(([a, b]) => [y + a, z + b]);
    slab([pear, circle(y, z, 14.05)], 138.4, 139.4, "aluminium", P.bracket); slab([pear, circle(y, z, 17.5), ...bolts.map(([a, b]) => circle(a, b, 4.9, 18))], 134.4, 138.35, "foam", P.bracketPad, { density: 3 });
    for (const [a, b] of bolts) { cut(p.cyl([s * 138.9, a, b], "x", 2.4, 0.98, "aluminium"), P.bracket); many(p.screw([s * 138.32, a, b], [s, 0, 0], { headR: 3.6, headH: 1.9, shankR: 2, length: 6.6, pitch: 0.5, drive: "phillips" }), P.bracketScrews); add(p.tube([s * 142.1, a, b], "x", 3.5, 2.05, 2, "steel"), P.bracketScrews); }
    {
      const inside = S.offset(shell, -SHELL.wall - 0.35), wall = (yy, zz) => Math.abs(acrossAt(inside, yy, zz, s, HOOD)[0]), lead = s > 0 ? 0 : 36.5, y0 = y - 10.5 - lead * 0.9, y1 = y + 46, zt = z - 23.5, foot = z - 36.5, lie = -SHELL.wall - 1.15;
      const web = [[-11 - lead, -60.6], [-10 - lead * 0.97, -27], [-9.4 - lead * 0.94, -24.8], [-7.5 - lead * 0.9, -23.5], [46, -23.5], [46, -54], [20, -57.6], [0, -60.2]].map(([a, b]) => [y + a, z + b]); slab([web, ...bolts.map(([a, b]) => circle(a, b, 2.45, 16))], 139.45, 141.05, "aluminium", P.angle);
      add({ kind: "outline", view: "top", points: [[s * 139.5, y0], ...span(y0, y1, 8).map((yy) => [s * wall(yy, zt - 0.8), yy]), [s * 139.5, y1]], z: zt - 0.8, thickness: 1.6, material: "aluminium", smooth: false }, P.angle);
      let onLeg;
      {
        const line = (zz) => [y0 + 1, (y0 + y1) / 2, y1 - 1].map((yy) => [s * (wall(yy, zz) - 0.95), yy]), [A, B, C] = line(foot), D = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])), sq = (q) => q[0] ** 2 + q[1] ** 2, hub = [(sq(A) * (B[1] - C[1]) + sq(B) * (C[1] - A[1]) + sq(C) * (A[1] - B[1])) / D, (sq(A) * (C[0] - B[0]) + sq(B) * (A[0] - C[0]) + sq(C) * (B[0] - A[0])) / D], far = (zz) => { const q = line(zz)[1]; return Math.hypot(q[0] - hub[0], q[1] - hub[1]); }, low = far(foot - 9), high = far(foot + 9), slope = (high - low) / 18, az = (q) => S.azOf([q[0] - hub[0], q[1] - hub[1], 0]), tall = 22.6;
        add(p.cone([...hub, foot], "z", [low - slope * 2.3 + 0.8, high + slope * 2.3 + 0.8], tall, "aluminium", { inner: low - slope * 2.3 - 0.8, inner2: high + slope * 2.3 - 0.8, arc: arcOf(az(A), az(C)) }), P.angle);
        onLeg = (yy, zz) => { const R = (low + high) / 2 + slope * (zz - foot), rise = yy - hub[1], dx = Math.sign(B[0] - hub[0]) * Math.sqrt(R * R - rise * rise); return [[hub[0] + dx, yy, zz], unit([dx / R, rise / R, -slope])]; };
      }
      ribbon(span(y0 - lead * 0.06, y + 14, 3).map((yy) => [s * 143.2, yy, z - 60.4]), shell, HOOD, 12.4, 1.6, "aluminium", P.angle, lie);
      for (const yy of [s > 0 ? y + 4 : y - 33.2, y + 34]) { const [r, n] = onLeg(yy, z - 41.3); cut(p.cyl(plus(r, n, 2.7), n, 2.15, 2.65, "polycarbonate"), P.shell); cut(p.cyl(r, n, 2.15, 1.55, "aluminium"), P.angle); add(p.tube(plus(r, n, 1.55), n, 1.9, 1.3, 6, "brass"), P.bracketScrews); add(p.tube(plus(r, n, -1.02), n, 4.4, 1.95, 0.6, "steel"), P.bracketScrews); add(p.tube(plus(r, n, 4.25), n, 3.4, 1.95, 0.5, "brass"), P.bracketScrews); }
    }
    { const reach = Math.abs(onto(shell, [s * 180, y, z], HOOD, -SHELL.wall)[0]); if (reach > O + 0.3) add(p.cyl([s * (O + reach + 0.3) / 2, y, z], "x", 12, reach + 0.3 - O, "polycarbonate"), P.shell); }
  }

  const ahead = (z) => S.openAt(z);
  const zone = (back, neck = 0) => [...span(34, 340, 62).map((z) => [-ahead(z) + back, z]), [300, 340], ...[...HOODLOW].reverse().filter(([y]) => y > back - 70).map(([y, z]) => [y === 260 ? 300 : y, z + neck]), [-ahead(34) + back, 34 + neck]];
  add(sheet(S.cover, CLOTH, "betacloth", { front: bySide(zone(3)) }, {}, 176, HOOD), P.cover);
  add(sheet(S.offset(S.cover, -CLOTH), FILL, "polyester", { front: bySide(zone(5, 0.8)) }, { density: 0.09 }, 112, HOOD), P.insulation);
  add(sheet(S.offset(S.cover, -(CLOTH + FILL)), 0.2, "betacloth", { front: bySide(zone(5, 0.8)) }, {}, 112, HOOD), P.liner);
  const shellZone = [[8, 340], [8, 299], [9.5, 284], [14.5, 244], [17, 214], [17, 199], [15.5, 186], [10, 172], [0, 158], [-13, 142], [-27, 123], [-33, 114], [-38, 106], [-47, 90], [-53, 80], [-60, 68], [-65, 55], [-66, 43], [-64, 30], [-62, 19], [-62, 2], [300, 2], [300, 340]];
  add(sheet(shell, SHELL.wall, "polycarbonate", { front: bySide(shellZone) }, {}, 176, HOOD), P.shell);
  for (const az of [124, 179, 236]) add(arcBand(az - 7.4, az + 7.4, 130.05, 6.4, 5.4, 2.6, "rubber"), P.pads);

  const band = (from, to, r, tall, z, thick, m, part) => add(arcBand(from, to, r, tall, z, thick, m), part);
  band(-4.4, -60.6, 132.6, 14.6, 9.3, 3.2, "polycarbonate", P.arms); band(-5.6, 60.6, 132.6, 14.6, 9.3, 3.2, "polycarbonate", P.arms);
  for (const s of SIDES) {
    const from = s > 0 ? 55.5 : -58, to = s > 0 ? 70 : -84; band(from, to, 135.05, 11, 7.8, 1.4, "rubber", P.boots); add(arcCone(from, to, 135.6, 13, 140, 17.6, 1.4, "rubber"), P.boots); add(arcCone(from, to, 140, 17.4, 149, 22, 1.4, "rubber"), P.boots);
    for (const [a, part] of [[s > 0 ? 57.6 : 59, P.arms], [67, P.shell], ...(s < 0 ? [[80, P.shell]] : [])]) { const n = outAt(s * a); cut(p.cyl(polar(part === P.arms ? 132.6 : 132.8, s * a, 7.8), n, 2.05, part === P.arms ? 3.1 : 2.8, "polycarbonate"), part); add(p.cyl(polar(133.6, s * a, 7.8), n, 1.85, 5.6, "aluminium"), P.boots); add(p.cyl(polar(136.3, s * a, 7.8), n, 3, 1.1, "aluminium"), P.boots); }
  }
  {
    const Z = 9.4, base = 135.05, onRim = (az, r, z = Z) => polar(r, az, z), rivet = (az, z, out = 1.4) => { const n = outAt(az); cut(p.cyl(onRim(az, 132.6, z), n, 1.75, 3.1, "polycarbonate"), P.arms); add(p.cyl(onRim(az, 133.2, z), n, 1.5, 4.8, "steel"), P.latch); add(p.lens(onRim(az, base + out, z), n, 2.6, 1.4, 0.4, "steel"), P.latch); add(p.cyl(onRim(az, 130.7, z), n, 2.5, 0.7, "steel"), P.latch); };
    band(-23, 11, base - 0.35, 12, Z, 0.8, "steel", P.strap); for (const az of [6.4, 9.4]) { cut(p.cyl(onRim(az, base - 0.35), outAt(az), 1.8, 0.8, "steel"), P.strap); rivet(az, Z); }
    band(-57, -40, base, 13, Z, 1.4, "steel", P.latch); for (const az of [-55.6, -51, -42]) rivet(az, Z, 1.7);
    const t = (az) => sideAt(az).map((v) => -v), at = (az, r, z = Z) => polar(r, az, z);
    for (const z of [4.8, 14]) { const pts = [[-56.6, 139.8], [-55.4, 142.6], [-51, 143.8], [-46, 143], [-41.5, 140], [-37, 138.2], [-37, 136], [-44, 136.3], [-52, 136.3], [-56, 137.4]].map(([a, r]) => polar(r, a, 0).slice(0, 2)); add({ kind: "outline", view: "top", points: pts, z, thickness: 1.1, material: "steel", smooth: false }, P.latch); }
    for (const [az, r, rr] of [[-53.8, 139.6, 1.7], [-46.2, 139.8, 1.4]]) { add(p.cyl(at(az, r), "z", rr, 11.6, "steel"), P.latch); for (const q of [-1, 1]) add(p.cyl(at(az, r, Z + q * 5.7), "z", rr + 1, 1, "steel"), P.latch); }
    add(p.box(at(-50, 142.4), [22, 7.6, 1.4], "steel", { u: t(-50), v: [0, 0, 1] }), P.latch); add(p.box(at(-57.9, 140.4), [6.4, 9.6, 1.4], "steel", { u: t(-58.6), v: [0, 0, 1] }), P.latch); cut(p.cyl(at(-58.2, 140.4), outAt(-58), 1.6, 1.3, "steel"), P.latch);
    for (const z of [6.8, 12]) add(p.wire([at(-46.2, 139.8, z), at(-40, 139.6, z), at(-31, 138.4, z), at(-25.4, 137.8, z)], 0.95, "steel"), P.latch); add(p.cyl(at(-25.4, 137.8), "z", 1, 7, "steel"), P.latch);
    add(p.wire([at(-19.4, 135.9), at(-23.6, 136.2), at(-26.9, 137.2), at(-26.6, 139.4), at(-24.2, 139.8)], 0.8, "steel"), P.strap); add(p.wire([at(-19.4, 135.9, 12), at(-23.6, 136.2, 12), at(-26.9, 137.2, 12), at(-26.6, 139.4, 12), at(-24.2, 139.8, 12)], 0.8, "steel"), P.strap);
    const under = S.offset(S.collar, -(CLOTH + 3 + 2.2)), sewn = S.ringAt(S.offset(outer, -(CLOTH + 3 + 1.8)), -14, -31, LOW), loop = [at(-59.4, 141.6), at(-62, 144.6, 7), at(-64, 149, 1), at(-61, 154, -7), S.ringAt(under, -13, -53, LOW), S.ringAt(under, -15.5, -41, LOW), sewn];
    add(p.wire(loop, 1.95, "nylon", { smooth: true, limp: true }), P.lanyard); { const b = pace(loop, 2.6); for (const q of b) add(p.sphere(q, 2.05, "nylon", { density: 0.25 }), P.lanyard); } add(p.wire([at(-59.4, 141.6), at(-59.4, 139.4)], 1.5, "nylon"), P.lanyard);
  }
  for (const s of SIDES) add(p.wire(span(3, 51, 9).map((a) => polar(140.6, s * a, 21.4)), 5.6, "betacloth", { density: 0.12 }), P.roll);

  const around = (a0, a1, far = 270) => [[0, 0], ...span(a0, a1, 28).map((a) => polar(far, a, 0).slice(0, 2))], topOf = (y) => Math.min(S.line(NECKLINE, y), 28);
  const collarSide = [[-300, hemAt(-300)], ...HEMLINE, [300, 9.5], ...[...NECKLINE].reverse().filter(([y]) => y < 250 && y > -200).map(([y, z]) => [y, y < -72 ? z : Math.min(z, 28)]), [-300, 36]];
  for (const [by, wall, m, dens, part] of [[0, CLOTH, "betacloth", 1, P.collar], [-CLOTH, 3, "polyester", 0.05, P.collar]]) add(sheet(S.offset(S.collar, by), wall, m, { front: bySide(collarSide), top: byPlan(around(46, 314)) }, { density: dens }, 160, LOW), part);
  const FLAPZONE = [[-139, -68], [-119, 14], [-46, 22], [62, 22], [96, 13], [170, 13], [170, -67], [0, -62], [-100, -65]];
  for (const [by, wall, m, dens] of [[0, CLOTH, "betacloth", 1], [-CLOTH, 3, "polyester", 0.05]]) add(sheet(S.offset(outer, by), wall, m, { side: byFront(FLAPZONE, -260, -20), top: byPlan(around(-57, 62)) }, { density: dens }, 160, LOW), P.flap);
  const ring = (fn, zAt, a0, a1, n) => span(a0, a1, n).map((a) => { let q = polar(160, a, 0); for (let i = 0; i < 3; i++) q = S.ringAt(fn, typeof zAt === "function" ? zAt(q[1]) : zAt, a, LOW); return q; });
  seam(ring(S.collar, (y) => hemAt(y) + 5, 47, 313, 116), S.collar, LOW, P.seams, P.stitching, 10);
  const hemOf = (list, a, up) => { let q = S.ringAt(S.cover, 30, a, HOOD); for (let i = 0; i < 5; i++) q = S.ringAt(S.cover, S.line(list, q[1]) + up, a, HOOD); return q; };
  seam(span(66, 294, 84).map((a) => hemOf(NECKLINE, a, 4.6)), S.cover, HOOD, P.seams, P.stitching, 9);
  for (const az of [58, 122, 180, 238, 302]) seam(span(hemAt(-157 * Math.cos(az * RAD)) + 10, topOf(-157 * Math.cos(az * RAD)) - 6, 14).map((z) => S.ringAt(S.collar, z, az, LOW)), S.collar, LOW, P.seams, P.stitching, 8);
  seam(ring(outer, (y) => hemAt(y) + 3.5, -48, 60, 30), outer, LOW, P.flap, P.flap, 10); seam(ring(outer, 9, -42, 60, 28), outer, LOW, P.flap, P.flap, 9);
  { const edge = span(0, 1, 12).map((t) => { const x = mix(-131.6, -113.6, t), z = mix(-52, 18, t); let lo = 60, hi = 240; for (let i = 0; i < 34; i++) { const y = (lo + hi) / 2, q = [x, -y, z], l = len(q); if (l > outer(q.map((v) => v / l))) hi = y; else lo = y; } return [x, -lo, z]; }); seam(edge, outer, LOW, P.flap, P.flap, 9); }
  ribbon(ring(S.collar, -14, 305.5, 312.5, 4), S.collar, LOW, 56, 1.6, "polyester", P.velcro, 1.15, { density: 0.7 }); ribbon(ring(outer, -14, -47.6, -42.4, 4), S.offset(outer, -(CLOTH + 3)), LOW, 50, 1.6, "polyester", P.flap, -0.8, { density: 0.7 });
  ribbon(ring(S.collar, 6, 198, 219, 8), S.offset(S.collar, -(CLOTH + 3)), LOW, 34, 0.25, "betacloth", P.label, -0.13);
  { const at = ring(S.collar, (y) => topOf(y) + 0.4, 46, 314, 210), up = at.map((q) => { const a = S.azOf(q); return Math.abs(a) < 64 ? onto(S.cover, [q[0], q[1], S.line(NECKLINE, q[1]) + 1], HOOD, -0.2) : hemOf(HOODLOW, a, 1); }); const sides = at.slice(0, -1).map((q, i) => unit(sub(up[i], q))); for (let i = 0; i + 1 < at.length; i++) { const wide = (len(sub(up[i], at[i])) + len(sub(up[i + 1], at[i + 1]))) / 2 + 0.6, a = at[i].map((v, k) => (v + up[i][k]) / 2), b = at[i + 1].map((v, k) => (v + up[i + 1][k]) / 2), run = unit(sub(b, a)), v = unit(sub(sides[i], run.map((c) => c * dot(sides[i], run)))); add(p.box(a.map((c, k) => (c + b[k]) / 2), [len(sub(b, a)), wide, 0.4], "betacloth", { u: run, v, snug: true }), P.seams); } }

  const inner = S.offset(S.cover, -4.5), sideEdge = (fn, back, z0, z1, n, s) => span(z0, z1, n).map((z) => acrossAt(fn, -ahead(z) + back, z, s, HOOD)).filter((q) => Math.abs(q[0]) > 26), overTop = (fn, y, x0, n) => span(x0, -x0, n).map((x) => aboveAt(fn, x, y, HOOD));
  { const L = sideEdge(inner, 1, 37, 290, 42, 1), R = sideEdge(inner, 1, 37, 290, 42, -1), x0 = L.at(-1)[0] - 8, top = overTop(inner, 3.8, x0, 12), loop = pace([...L, ...top, ...R.reverse()], 13); add(p.wire(loop, 4.3, "betacloth", { density: 0.24 }), P.binding); }
  const stitchY = (z) => -S.line(S.STITCH, z), stitchSide = (s) => span(32, 292, 46).map((z) => acrossAt(S.cover, stitchY(z), z, s, HOOD)).filter((q) => Math.abs(q[0]) > 30);
  { const L = stitchSide(1), R = stitchSide(-1); seam([...L, ...overTop(S.cover, 27, L.at(-1)[0] - 8, 14), ...R.reverse()], S.cover, HOOD, P.seams, P.stitching, 8, [0]); }
  const path = (list, n = 5) => { const out = []; for (let i = 0; i + 1 < list.length; i++) for (let j = 0; j < n; j++) out.push([mix(list[i][0], list[i + 1][0], j / n), mix(list[i][1], list[i + 1][1], j / n)]); out.push(list.at(-1)); return out.map(([az, el]) => S.at(S.cover, S.stood(az, el), HOOD)); };
  const SIDE = [[144, 42.5], [130, 37], [122, 31], [118, 25.3], [114, 10], [112.7, 4], [110, -10.5], [108.5, -13.2]], CROWN = [[144, 42.5], [155, 46], [165, 48.7], [180, 49.8]], REAR = [[112.7, 3], [124, 1.4], [136, 1.5], [148, 1.8], [160, 0.9], [180, 0.8]], both = (l) => [...l.slice(0, -1), ...[...l].reverse().map(([a, e]) => [360 - a, e])];
  for (const s of SIDES) seam(path(SIDE.map(([a, e]) => [s * a, e])), S.cover, HOOD, P.seams, P.stitching, 9);
  seam(path(both(CROWN), 6), S.cover, HOOD, P.seams, P.stitching, 9); seam(path(both(REAR), 6), S.cover, HOOD, P.seams, P.stitching, 9);
  return { collarTop: topOf, outer };
}
