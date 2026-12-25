import * as p from "../../kit/parts.mjs";
import { DEG, polar, rect, r2 } from "./tools.mjs";
import { lipSheet } from "./air.mjs";

const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const POSTS = [[-20.8, 20.5], [20.3, 20.5]];
export const CLIP = { x: [-14.65, 21.87], y: [2.2, -21.15] };

const ARC = [42, 146];
export function pipePath() {
  const S = [], arc = (deg, z = 12.6, r = 46.45) => { const f = 27 * DEG, c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return { c: [r * c, r * s, z], l: [Math.cos(f) * c, Math.cos(f) * s, -Math.sin(f)] }; };
  const tip = [[29.6, 1.9, 1.9], [31.2, 2.6, 2.2], [33.2, 4.8, 2.8], [35.4, 7.2, 3.1], [37.6, 8.4, 3.2]];
  for (const [d, w, t] of tip) S.push({ ...arc(d, 12.6 - (37.6 - d) * 0.12, 46.45 + (37.6 - d) * 0.21), w, t });
  for (let d = ARC[0]; d <= ARC[1]; d += 6.5) S.push({ ...arc(d), w: 8.5, t: 3.2, arc: true });
  const rest = [[[-40.2, 22.6, 13.2], [-0.79, 0.44, -0.44]], [[-42.4, 17.9, 14.1], [-0.84, 0.22, -0.46]], [[-43.35, 13.1, 15.2], [-0.88, -0.2, -0.38]], [[-42.9, 9.5, 16.7], [-0.87, -0.42, -0.26]], [[-42.05, 6.4, 18.05], [-0.84, -0.5, -0.23]], [[-40.9, 3.8, 19.4], [-0.8, -0.57, -0.19]], [[-39.2, 1.4, 21.0], [-0.72, -0.67, -0.16]], [[-36.8, -1.6, 22.7], [-0.6, -0.79, -0.12]], [[-33.8, -4.5, 24.4], [-0.44, -0.89, -0.08]], [[-30.2, -6.7, 25.7], [-0.26, -0.96, -0.05]], [[-26.0, -7.9, 26.5], [-0.1, -0.99, 0]], [[-21.0, -8.3, 26.8], [0, -1, 0]], [[-12, -8.4, 26.9], [0, -1, 0]], [[0, -8.45, 26.95], [0, -1, 0]], [[10, -8.55, 27.1], [0, -1, 0]], [[15.5, -8.6, 27.2], [0, -1, 0]]];
  for (const [c, l] of rest) S.push({ c, l, w: c[2] < 20 ? 8.2 : c[2] < 26 ? 7.9 : 8.35, t: 3.05 });
  for (const [x, w, t, z] of [[18.0, 7.0, 3.0, 27.25], [20.2, 5.0, 2.8, 27.3], [22.0, 3.0, 2.4, 27.3], [23.6, 1.9, 1.9, 27.3]]) S.push({ c: [x, -8.7, z], l: [0, -1, 0], w, t });
  const out = [];
  for (let i = 0; i + 1 < S.length; i++) {
    const [a, b, c, d] = [S[Math.max(0, i - 1)], S[i], S[i + 1], S[Math.min(S.length - 1, i + 2)]], n = Math.max(1, Math.round(Math.hypot(...b.c.map((v, j) => c.c[j] - v)) / 1.3));
    for (let s = 0; s < n; s++) { const t = s / n, mix = (f) => b[f].map((v, j) => { const p0 = a[f][j], p2 = c[f][j], p3 = d[f][j]; return 0.5 * (2 * v + (p2 - p0) * t + (2 * p0 - 5 * v + 4 * p2 - p3) * t * t + (3 * v - p0 - 3 * p2 + p3) * t * t * t); }); out.push({ arc: b.arc && c.arc, c: mix("c"), l: mix("l"), w: b.w + (c.w - b.w) * t, t: b.t + (c.t - b.t) * t }); }
  }
  return [...out, S.at(-1)];
}

export function heatsink(k, L, part) {
  const { add, plate, box, ring, screw, spin } = k, AL = "aluminium", CU = "copper", ST = "steel", PITCH = 10 / 3, half = 0.19;
  const tail = [[15.75, 42.05], [13.2, 42.25], [11.3, 44.0], [10.2, 46.6], [9.6, 49.2], [9.6, 54.0], [9.0, 54.0], [2.5, 46.9], [2.4, 44.0]];
  const joints = [p.box([52.2, -0.36, 9.52], [4.0, 0.85, 0.3], CU, { density: 0.8 }), p.box([43.0, 0, 12.0], [0.5, 0.5, 2.2], "solder", { density: 0.12 }), p.box([45.3, 0, 10.75], [2.6, 0.5, 0.4], "solder", { density: 0.12 }), p.box([47.9, 0, 9.95], [2.6, 0.5, 0.4], "solder", { density: 0.12 })];
  const fin = (loop) => [...p.turned("z", loop, AL, { arc: [-half, half] }), ...joints], whole = [[18.35, 36.45], ...tail, [5.9, 36.6]], cut = [[18.35, 36.45], ...tail, [3.7, 41.2], [7.4, 41.0], [7.4, 36.55]];
  for (const [from, n] of [[0, 7], [8, 20], [29, 7]]) add(p.array("z", n, fin(whole), AL, { phase: 31.79 + from * PITCH, sweep: (n - 1) * PITCH }), part);
  add(p.array("z", 2, fin(cut), AL, { phase: 31.79 + 7 * PITCH, sweep: 21 * PITCH }), part);
  const span = [30.0, 150.2];
  spin("z", lipSheet([[36.4, 18.5], [39.2, 17.35], [42.1, 15.95]], 0.32), AL, part, { arc: span, density: 2.2 });
  for (const arc of [[span[0], 50.4], [59.6, 120.4], [129.6, span[1]]]) spin("z", lipSheet([[36.75, 6.6], [37.6, 5.85], [39.1, 5.15], [40.2, 4.45]], 0.32), AL, part, { arc, density: 2.2 }); spin("z", lipSheet([[40.9, 4.32], [42.2, 3.4], [43.5, 2.45]], 0.32), AL, part, { arc: span, density: 2.2 });
  for (const [r, z] of [[37.6, 18.05], [38.9, 17.55], [40.3, 16.85], [41.6, 16.2], [42.6, 2.8]]) add(p.array("z", 36, [p.box([r, 0.75, z], [0.6, 1.15, 0.3], AL)], AL, { phase: 31.79, sweep: 35 * PITCH }), part);
  for (const [r, z] of [[38.6, 4.75], [40.4, 3.85]]) for (const [from, n] of [[0, 7], [8, 20], [29, 7]]) add(p.array("z", n, [p.box([r, 0.75, z], [0.6, 1.15, 0.3], AL)], AL, { phase: 31.79 + from * PITCH, sweep: (n - 1) * PITCH }), part);
  add(p.cone([0, 0, 9.35], "z", [54.2, 54.2], 0.7, AL, { inner: 53.85, arc: [31.6, 148.6] }), part);
  for (const [a, s] of [[27.5, 1], [152.2, -1]]) {
    const u = polar(1, a), v = [-u[1], u[0]], at = (r, o) => [u[0] * r + v[0] * o * s, u[1] * r + v[1] * o * s];
    for (const [r0, r1, z0, z1] of [[36.4, 42.0, 5.2, 16.2], [42.0, 49.0, 5.2, 9.6]]) { const c = at((r0 + r1) / 2, 0); add(p.box([...c, (z0 + z1) / 2], [r1 - r0, 0.5, z1 - z0], AL, { u: [u[0], u[1], 0], v: [v[0], v[1], 0] }), part); }
    const e = at(36.7, -0.9); add(p.box([...e, 10.6], [0.45, 1.7, 10.6], AL, { u: [u[0], u[1], 0], v: [v[0], v[1], 0] }), part);
    const o = at(52.6, s > 0 ? 3.1 : 2.0); add(p.box([...o, 9.95], [4.4, 2.6, 0.5], CU, { u: [u[0], u[1], 0], v: [v[0], v[1], 0], density: 0.6 }), part);
  }
  spin("z", lipSheet([[34.0, 22.3], [35.7, 22.2], [36.45, 21.5], [36.6, 18.7]], 0.4), AL, part, { arc: [31.0, 149.0] });
  for (const [a, [px_, py_]] of [[41.0, POSTS[1]], [139.2, POSTS[0]]]) {
    const u = polar(1, a), v = [-u[1], u[0]], at = (r) => [u[0] * r, u[1] * r];
    add(p.box([...at(36.6), 24.7], [0.45, 4.8, 5.4], AL, { u: [u[0], u[1], 0], v: [v[0], v[1], 0] }), part);
    const q = at(36.6), m = [q[0] * 0.5 + px_ * 0.5, q[1] * 0.5 + py_ * 0.5], d = Math.hypot(q[0] - px_, q[1] - py_), w = unit([px_ - q[0], py_ - q[1], 0]);
    add(p.box([...m, 27.45], [d + 0.6, 4.8, 0.4], AL, { u: w, v: [-w[1], w[0], 0] }), part);
  }
  for (const [x, y] of POSTS) { screw(x, y, 27.2, part, { head: 2.45, headH: 1.35, shank: 1.25, length: 4.0, pitch: 0.5 }); ring(x, y, 2.55, 1.3, 27.65, 30.6, ST, part); }

  const S = pipePath(), frames = S.map(({ c, l }, i) => { const a = S[Math.max(0, i - 1)].c, b = S[Math.min(S.length - 1, i + 1)].c, t = unit(b.map((v, j) => v - a[j])); const along = dot(l, t), L1 = unit(l.map((v, j) => v - t[j] * along)); return { t, l: L1, n: cross(t, L1) }; });
  const section = ({ w, t }) => { const r = t / 2, flat = Math.max(0, w / 2 - r), pts = []; for (let i = 0; i <= 4; i++) pts.push([flat + r * Math.sin((i / 4) * Math.PI), r * Math.cos((i / 4) * Math.PI)]); for (let i = 0; i <= 4; i++) pts.push([-flat - r * Math.sin((i / 4) * Math.PI), -r * Math.cos((i / 4) * Math.PI)]); return pts; };
  const put = (i, [a, b], inset = 0) => S[i].c.map((v, j) => v + frames[i].l[j] * a + frames[i].n[j] * b);
  const T = 0.28;
  const f = 27 * DEG, stadium = (inset) => section({ w: 8.5 - inset, t: 3.2 - inset }).map(([a, b]) => [r2(12.6 - a * Math.sin(f) + b * Math.cos(f)), r2(46.45 + a * Math.cos(f) + b * Math.sin(f))]);
  spin("z", [stadium(0), stadium(2 * T)], CU, part, { arc: ARC }); spin("z", stadium(2.2 * T), CU, part, { arc: ARC, density: 0.26 });
  for (let i = 0; i + 1 < S.length; i++) {
    if (S[i].arc && S[i + 1].arc) continue;
    const A = section({ w: S[i].w - T, t: S[i].t - T }), B = section({ w: S[i + 1].w - T, t: S[i + 1].t - T });
    for (let j = 0; j < A.length; j++) {
      const n = (j + 1) % A.length, q = [put(i, A[j]), put(i, A[n]), put(i + 1, B[n]), put(i + 1, B[j])], mid = q[0].map((_, m) => (q[0][m] + q[1][m] + q[2][m] + q[3][m]) / 4);
      const run = q[2].map((v, m) => (v + q[3][m] - q[0][m] - q[1][m]) / 2), wide = q[1].map((v, m) => (v + q[2][m] - q[0][m] - q[3][m]) / 2), len = Math.hypot(...run), u = unit(run), al = dot(wide, u), vv = wide.map((v, m) => v - u[m] * al), wd = Math.hypot(...vv);
      if (wd < 0.05) continue;
      add(p.box(mid.map((v) => r2(v)), [r2(len + 0.03), r2(wd + 0.1), T], CU, { u: u.map((v) => r2(v, 1e4)), v: unit(vv).map((v) => r2(v, 1e4)) }), part);
    }
    const c = S[i].c.map((v, m) => (v + S[i + 1].c[m]) / 2), run = S[i + 1].c.map((v, m) => v - S[i].c[m]), l = unit(frames[i].l.map((v, m) => v + frames[i + 1].l[m]));
    add(p.box(c.map((v) => r2(v)), [r2(Math.hypot(...run)), r2(Math.min(S[i].w, S[i + 1].w) - 1.6), r2(Math.min(S[i].t, S[i + 1].t) - 0.7)], CU, { u: unit(run).map((v) => r2(v, 1e4)), v: l.map((v) => r2(v, 1e4)), density: 0.26 }), part);
  }
  for (const i of [0, S.length - 1]) add(p.sphere(S[i].c, 0.95, CU), part);
  plate([rect(-19.1, -29.3, 25.7, 6.7, 1.2), rect(-19.2 + 0.4, -12.95, 24.4, -4.5, 0.6)], 27.45, 29.2, AL, part);
  box(-18.7, -12.9, 28.45, 24.2, -4.6, 28.75, CU, part, { density: 0.45 });
  box(-8.6, -15.1, 28.78, 15.4, -0.4, 29.3, CU, part, { density: 0.55 });
  for (const y of CLIP.y) {
    const bar = [[-17.2, 32.95], [-12.2, 32.95], [-8.6, 32.75], [-4.3, 32.62], [0.2, 33.05], [3.6, 33.2], [7.0, 33.05], [11.8, 32.62], [16.0, 32.75], [19.2, 32.95], [24.2, 32.95]];
    add(p.strip(bar.map(([x, z]) => [x, y, z]), "y", 5.5, 0.5, ST, { density: 0.22 }), part);
    for (const x of CLIP.x) { screw(x, y, 33.25, part, { head: 2.05, headH: 0.9, shank: 1.0, length: 4.6, down: -1, socket: 0.42 }); ring(x, y, 1.95, 1.2, 31.6, 32.7, ST, part, { density: 0.45 }); }
  }
}
