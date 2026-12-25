import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";
import { C, DX, DZ, G, disc, hullOf, mirrored, rect, arc } from "./shapes.mjs";
import { EARS, LUGS } from "./tub.mjs";
import { letters } from "./letters.mjs";

const S = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "body.json"), "utf8")), P = "plastic";
export const LIFT = 2.3, WALL = 1.5, PLAN = mirrored(S.plan).slice(0, -1);
const [bx, by, bw, bh] = S.box, N = S.n;
const sample = (A, x, y) => { const u = Math.max(0, Math.min(N - 1.001, ((x - bx) / bw) * N - 0.5)), v = Math.max(0, Math.min(N - 1.001, ((y - by) / bh) * N - 0.5)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return A[j * N + i] * (1 - a) * (1 - b) + A[j * N + i + 1] * a * (1 - b) + A[(j + 1) * N + i] * (1 - a) * b + A[(j + 1) * N + i + 1] * a * b; };
const top0 = (x, y) => sample(S.top, x, y);
export const topAt = (x, y) => top0(x, y) + LIFT, sillAt = (x, y) => sample(S.sill, x, y) + LIFT;
const steep = (x, y) => { const h = 0.7, a = (top0(x + h, y) - top0(x - h, y)) / (2 * h), b = (top0(x, y + h) - top0(x, y - h)) / (2 * h); return Math.sqrt(1 + Math.min(9, a * a + b * b)); };
const under0 = (x, y, wall = WALL) => top0(x, y) - wall * steep(x, y);
export const under = (x, y, wall = WALL) => under0(x, y, wall) + LIFT;
const raise = (prim) => {
  const up = (q) => [q[0], q[1], q[2] + LIFT], out = { ...prim };
  if (prim.at) out.at = up(prim.at);
  if (prim.kind === "outline") { if ((prim.view ?? "top") === "top") out.z = (prim.z ?? 0) + LIFT; else out.points = prim.points.map((l) => (Array.isArray(l[0]) ? l.map(([a, b]) => [a, b - LIFT]) : [l[0], l[1] - LIFT])); }
  else if (prim.points) out.points = prim.points.map(up);
  if (prim.of) out.of = prim.of.map(raise);
  if (prim.faces?.surface) { const f = { ...prim.faces.surface }; for (const key of ["top", "bottom", "capTop", "capBottom"]) if (f[key]) f[key] = f[key].map((v) => Math.round((v + LIFT) * 100) / 100); out.faces = { ...prim.faces, surface: f }; }
  return out;
};
const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
const flip = (loop) => loop.map(([x, y]) => [x, -y]), fit = (loop) => loop.map(([x, y]) => [x * 0.969 + 2.6, y * 0.969]);
const shrink = (loop, d) => { const area = loop.reduce((s, [x, y], i) => { const [a, b] = loop[(i + 1) % loop.length]; return s + x * b - a * y; }, 0), o = Math.sign(area); return loop.map((q, i) => { const a = loop[(i + loop.length - 1) % loop.length], b = loop[(i + 1) % loop.length], n = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [(-(v[1] - u[1]) / l) * o, ((v[0] - u[0]) / l) * o]; }, m = n(a, q), k = n(q, b), t = Math.max(0.35, 1 + m[0] * k[0] + m[1] * k[1]); return [q[0] + (d * (m[0] + k[0])) / t, q[1] + (d * (m[1] + k[1])) / t]; }); };

const SCREEN = mirrored([[78.5, 0], [78.5, 8.0], [81.7, 11.7], [81.5, 13.8], [80.7, 16.5], [79.5, 19.1], [77.6, 22.1], [75.3, 25.1], [72.8, 27.3], [70.2, 28.8], [67.5, 28.9], [60.0, 27.0], [53.5, 25.3], [50.8, 24.1], [52.6, 21.8], [54.5, 19.0], [56.3, 15.8], [57.6, 11.8], [58.6, 7.0], [59.2, 0]]);
const REAR = [[13.0, 27.0], [11.3, 23.6], [9.1, 19.8], [6.4, 13.4], [1.6, 5.3], [-4.1, 4.5], [-13.6, 3.3], [-23.2, 2.4], [-22.5, 6.6], [-19.7, 13.9], [-9.8, 19.4], [-1.6, 24.2], [5.9, 26.3]];
const LAMP = [[115.8, 31.2], [114.5, 34.2], [127.4, 32.8], [128.2, 29.9]];
const VENT = [[131.1, 30.9], [132.7, 28.0], [134.3, 27.4], [134.1, 28.7], [132.6, 30.6]], GILL = [[-28.6, 33.7], [-31.0, 29.7], [-33.2, 29.1], [-31.7, 32.9]];
const pair = (loop) => [loop, flip(loop)];
const PANES = [SCREEN, ...pair(REAR)];

const LAID = [[-29, 4.1], [-15, 3.3], [0, 3.0], [12, 2.4], [32, 2.0], [50, 1.8], [65, 1.6], [75, 0.9], [85, 0.7], [100, 0]];
export const laid = (x) => { let i = 0; while (i < LAID.length - 2 && x > LAID[i + 1][0]) i++; const [a, u] = LAID[i], [b, v] = LAID[i + 1], t = Math.max(0, Math.min(1, (x - a) / (b - a))); return x + u + (v - u) * t; };
const lay = (loop) => loop.map(([x, ...rest]) => [laid(x), ...rest]);
const MOULD = lay(mirrored([[-28.7, 0], [-28.7, 4.9], [-26.4, 5.0], [-25.6, 5.5], [-24.6, 10.9], [-27.1, 11.4], [-25.9, 13.8], [-22.3, 16.8], [-17.6, 19.4], [-15.2, 20.5], [-11.3, 20.4], [-7.1, 21.3], [-5.7, 24.5], [0.6, 27.0], [10.0, 28.8], [11.9, 28.8], [12.4, 27.2], [10.2, 23.7], [7.2, 18.9], [21.5, 18.8], [39.6, 18.6], [50.3, 18.6], [48.5, 22.4], [46.6, 25.2], [53.7, 26.8], [60.4, 28.8], [64.0, 29.4], [66.7, 30.4], [69.5, 29.8], [72.6, 28.3], [75.2, 25.6], [77.0, 21.6], [79.4, 19.6], [81.4, 15.3], [82.1, 11.6], [81.0, 9.8], [79.1, 8.4], [79.1, 0]]).filter((q, i, l) => i === 0 || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 0.05));
const PORT1 = lay(mirrored([[-0.05, 0], [0.45, 5.6], [1.8, 8.7], [15.6, 8.7], [15.6, 0]])), PORT2 = lay(mirrored([[16.9, 0], [16.9, 8.7], [23.2, 8.8], [23.4, 11.3], [24.1, 12.6], [26.5, 13.5], [29.4, 12.9], [31.8, 11.6], [31.8, 9.0], [54.0, 8.8], [54.0, 0]]));
const clean = (loop) => loop.filter((q, i, l) => { const b = l[(i + l.length - 1) % l.length]; return Math.hypot(q[0] - b[0], q[1] - b[1]) > 0.05; });
export const lid = (x, y) => Math.min(...[[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]].map(([dx, dy]) => { const a = x + dx, b = y + dy, m = inside(MOULD, a, b) && !inside(PORT1, a, b) && !inside(PORT2, a, b); return under(a, b, m ? WALL + 1.46 : WALL) - (Math.abs(Math.abs(b) - 12.7) < 0.9 && a > 9.4 && a < 54.4 ? 2.4 : 0); }));
export const ROOFSCREW = [49.7, 0], FRONTSCREWS = [[80.7, 26.1], [80.7, -26.1]];

export const ENVELOPE = () => { const swell = 0.12; return p.shell({ surface: { box: S.box, n: N, top: S.top.map((v, i) => (v > S.bottom[i] - 40 ? v + LIFT + swell : v)), bottom: S.top.map(() => 1.0), fillet: 0.05 }, top: { outline: PLAN.map(([x, y]) => [x + Math.sign(x - 50) * swell, y + Math.sign(y) * swell]), depth: 80, from: -10, smooth: false } }, 0.3, P, { part: "envelope", label: "envelope" }); };

export function body(put, putAll, part) {
  const add = (prim, to) => put(raise(prim), to), many = (prims, to) => prims.forEach((q) => add(q, to));
  const B = part.shell, far = rect(-60, -60, 170, 60), holes = [SCREEN, ...pair(REAR), ...pair(LAMP), ...pair(VENT), ...pair(GILL)].map(clean);
  const cut = (prim, to = B) => add({ ...prim, density: -1 }, to);
  add(p.shell({ surface: { box: S.box, n: N, top: S.top, capBottom: S.capUpper, fillet: 0.2 }, top: { outline: [far, ...holes], depth: 80, from: -10, trim: true, smooth: false } }, WALL, P), B);
  add(p.shell({ surface: { box: S.box, n: N, capTop: S.capLower, bottom: S.bottom, capBottom: S.sill, fillet: 0.2 } }, WALL, P), part.sides);

  const roof = (x, y) => under0(x, y) + 0.35, post = (x, y, z0, r, bore) => add(G.ringZ(x, y, r, bore, z0, roof(x, y), P), B);
  const ear = EARS.map(([x, y]) => [x + DX, y, 8.45 + DZ - LIFT]), lug = LUGS.map(([x, y]) => [x + DX, y, 11.25 + DZ - LIFT]);
  for (const [x, y, z] of ear) { post(x, y, z, 2.2, 0.95); for (const [dx, dy] of [[1, 0], [-1, 0], [0, Math.sign(-y)]]) add(G.block(x + dx * 2.0 - (dx ? 0 : 0.5), x + dx * 3.6 + (dx ? 0 : 0.5), y + dy * 2.0 - (dy ? 0 : 0.5), y + dy * 3.6 + (dy ? 0 : 0.5), 27, Math.min(roof(x + dx * 3.6, y + dy * 3.6), roof(x, y)) - 0.1, P), B); }
  for (const [x, y, z] of lug) post(x, y, z, 2.1, 0.95);
  post(30.2, -9.9, 38.7, 2.7, 1.0);
  add(G.block(26.4, 32.6, 7.9, 9.2, 41.4, roof(29.5, 9.2) - 0.2, P), B);
  post(ROOFSCREW[0], ROOFSCREW[1], 39.95, 2.4, 0.9);
  for (const [x, y] of FRONTSCREWS) post(x, y, 26.6, 2.6, 0.9);
  post(-34.0, 0, 19.2, 2.3, 0.9);
  add(G.turned("z", [[21.2, 2.28], [21.2, 2.9], [31.4, 4.6], [31.4, 2.28]], P, { at: [-34.0, 0, 0], density: 0.5 })[0], B);
  for (const s of [-1, 1]) {
    const hook = (x, y, along, over, z0) => { const top = Math.min(...[-1, 1].map((k) => under0(x + (over ? 0 : k * along), y + (over ? k * along : 0)))) + 0.2; add(over ? G.block(x - 1.1, x + 1.1, y - along, y + along, z0, top, P) : G.block(x - along, x + along, y - 1.1, y + 1.1, z0, top, P), B); };
    const shelf = (x, y) => under0(x, y, WALL + 1.36) - 0.12, z1 = Math.min(shelf(-23.0, 5.4), shelf(-23.0, 10.8)), z2 = Math.min(shelf(-8.7, 22.4), shelf(-4.1, 22.4));
    hook(-24.1, s * 8.1, 2.7, true, z1 - 1.1);
    add(G.block(-23.1, -21.3, s * 8.1 - 2.7, s * 8.1 + 2.7, z1 - 1.1, z1, P), B);
    hook(-6.4, s * 23.5, 2.3, false, z2 - 1.0);
    add(G.block(-8.7, -4.1, Math.min(s * 22.4, s * 21.0), Math.max(s * 22.4, s * 21.0), z2 - 1.0, z2, P), B);
  }
  const chin = shrink(PLAN.filter((q, i, l) => i % 4 === 0 || Math.abs(q[1]) < 0.5), 4.4).filter(([x, y]) => x > 131.5 && Math.abs(y) < 33); add(G.strip(chin.sort((a, b) => a[1] - b[1]).map(([x, y]) => [x, y, sample(S.sill, x, y) + 0.75]), "z", 1.3, 2.4, P, { smooth: false }), part.sides);
  many(letters("92359-IN1", { at: [107.5, -2.4], size: 2.5, up: "-y", side: "below", z: 0, C: { strip: (pts, ax, w, t, m, e) => G.strip(pts.map(([x, y]) => [x, y, under0(x, y) - 0.02]), ax, 0.3, t, m, e) } }), B);

  const X = part.trimmings, D = { density: 1.1 }, [cx, cz] = [-30.7, top0(-30.7, 0)], tilt = (top0(-27.4, 0) - top0(-34.0, 0)) / 6.6, nl = Math.hypot(1, tilt);
  add(p.cyl([cx, 0, cz + 0.12], [-tilt / nl, 0, 1 / nl], 3.5, 0.5, P), X);
  add(p.cyl([cx, 0, cz + 0.42], [-tilt / nl, 0, 1 / nl], 2.5, 0.2, P), X);
  add(G.strip([-34.0, -36.2, -38.4].map((x) => [x, 0, top0(x, 0) + 0.12]), "y", 0.95, 0.5, P), X);
  for (const s of [-1, 1]) add(G.strip([[143.9, 0.2], [142.5, 1.5], [141.2, 2.9]].map(([x, y]) => [x, s * y, top0(x, y) + 0.06]), "z", 0.3, 0.85, P), X);
  for (const s of [-1, 1]) {
    const m = 60, box = [113.4, s > 0 ? 28.6 : -35.4, 16.2, 6.8], skin = [], back = [], glass = shrink(clean(LAMP.map(([x, y]) => [x, s * y])), 0.14);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const x = box[0] + ((i + 0.5) / m) * box[2], y = box[1] + ((j + 0.5) / m) * box[3], t = top0(x, y); skin.push(Math.round((t - 0.05) * 100) / 100); back.push(Math.round((t - 0.05 - 1.5 * steep(x, y)) * 100) / 100); }
    add(p.shell({ surface: { box, n: m, top: skin, bottom: back, fillet: 0.04 }, top: { outline: [glass], depth: 60, from: 0, trim: true, smooth: false } }, 4, "polycarbonate"), part.lamps);
    const a = [117.4, s * 32.35], b = [125.6, s * 31.45], za = top0(...a) - 2.35, zb = top0(...b) - 2.35, len = Math.hypot(b[0] - a[0], b[1] - a[1], zb - za), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len, (zb - za) / len], flat = Math.hypot(u[0], u[1]), v = [-u[1] / flat, u[0] / flat, 0];
    for (const [t, l] of [[0.24, 0.44], [0.75, 0.46]]) add(p.box([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, za + (zb - za) * t], [len * l, 2.2, 0.8], P, { u, v, density: 1.2 }), part.lamps);
    for (const [x, y] of [[116.4, 32.9], [126.9, 31.5]]) { const t = top0(x, y) - 1.35; add(G.rodZ(x, s * y, 0.7, t - 1.9, t, "polycarbonate"), part.lamps); add(G.ball([x, s * y, t - 1.9], 0.95, "polycarbonate"), part.lamps); }
    const at = ([x, y, z]) => [x, s * y, z - LIFT], bar = (from, to, side, size, extra = {}) => { const [f, g] = [at(from), at(to)], d = g.map((q, i) => q - f[i]), l = Math.hypot(...d), e = d.map((q) => q / l), w = [side[0], s * side[1], side[2]], k = w[0] * e[0] + w[1] * e[1] + w[2] * e[2], o = w.map((q, i) => q - k * e[i]), r = Math.hypot(...o); return p.box(f.map((q, i) => (q + g[i]) / 2), [l, ...size], P, { u: e, v: o.map((q) => q / r), density: 1.1, ...extra }); };
    add(bar([62.4, 34.4, 34.3], [54.4, 36.2, 39.0], [0.1, 1, -0.15], [2.9, 1.5], { r: 0.5 }), part.mirrors);
    add(bar([54.6, 34.9, 38.9], [50.9, 43.0, 39.9], [1, 0.4, 0], [3.6, 1.5], { r: 0.5 }), part.mirrors);
    add(bar([53.2, 35.6, 39.6], [49.9, 42.7, 40.4], [0, 0, 1], [3.2, 1.0], { r: 0.35 }), part.mirrors);
    { const foot = [[57.0, 33.2], [60.2, 33.2], [57.0, 35.0], [60.2, 35.0]].map((q) => top0(...q)); add(G.block(57.0, 60.2, Math.min(s * 33.2, s * 35.0), Math.max(s * 33.2, s * 35.0), Math.max(...foot) - 0.45, Math.max(...foot) + 0.9, P, D), part.mirrors); }
  }

  moulding(add, many, part);
  ends(add, many, part, cut);
}

function moulding(add, many, part) {
  const K = part.moulding, seat = (n, box, top, bottom, outline) => {
    const A = [], B = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = box[0] + ((i + 0.5) / n) * box[2], y = box[1] + ((j + 0.5) / n) * box[3], k = steep(x, y), t = top0(x, y); A.push(Math.round(top(t, k) * 100) / 100); B.push(Math.round(bottom(t, k) * 100) / 100); }
    add(p.shell({ surface: { box, n, top: A, bottom: B, fillet: 0.05 }, top: { outline, depth: 60, from: 0, trim: true, smooth: false } }, 4.2, P, { density: 1.1 }), K);
  };
  seat(200, [-27, -32.5, 112, 65], (t, k) => t - (WALL + 0.3) * k, (t, k) => t - (WALL + 1.44) * k, [clean(MOULD), clean(PORT1), clean(PORT2)]);
  for (const [n, loop] of PANES.entries()) { const l = shrink(clean(loop), 0.3), xs = l.map((q) => q[0]), ys = l.map((q) => q[1]), x0 = Math.min(...xs) - 0.8, y0 = Math.min(...ys) - 0.8; seat(110, [x0, y0, Math.max(...xs) + 0.8 - x0, Math.max(...ys) + 0.8 - y0], (t, k) => t - (n ? 0.55 : 0.25) * k, (t, k) => t - (WALL + 0.5) * k, [l]); }
  const low = (x, y) => under0(x, y, WALL + 1.32), D = { density: 1.1, smooth: false };
  for (const s of [-1, 1]) {
    const line = [10.2, 16.4, 23.8].map((x) => [x, s * 12.7, low(x, 12.7) - 1.15]), more = [35.3, 42, 48, 53.6].map((x) => [x, s * 12.7, low(x, 12.7) - 1.15]);
    add(G.strip(line, "z", 2.4, 1.0, P, D), K);
    add(G.strip([line[2], ...arc(29.7, 9.8, 5.1, 150, 30, 8).map(([x, y]) => [x, s * y, low(x, y) - 1.15]), more[0]], "z", 2.4, 1.0, P, D), K);
    add(G.strip(more, "z", 2.4, 1.0, P, D), K);
    const [sx, sy] = FRONTSCREWS[0], z0 = 25.15, z1 = 26.55;
    add(G.plateZ([[...hullOf([[sx, s * sy, 3.6], [76.0, s * 25.4, 2.0]], 24)], disc(sx, s * sy, 1.25)], z0, z1, P, D), K);
    add(G.ringZ(sx, s * sy, 3.6, 2.75, z1, z1 + 2.6, P, D), K);
    add(G.block(73.8, 76.6, s * 24.6 - 1.4, s * 24.6 + 1.4, z0, low(75.2, 24.6) + 0.5, P, D), K);
  }
  add(G.wire([[18.5, -8.9, low(18.5, 8.8) + 0.4], [18.5, 0, low(18.5, 0) + 0.4], [18.5, 8.9, low(18.5, 8.8) + 0.4]], 0.75, P, { density: 1.1 }), K);
  const [rx] = ROOFSCREW;
  add(G.plateZ([[[43.3, -5.9], [47.6, -5.9], [47.6, -8.6], [55.3, -8.6], [55.3, 8.6], [47.6, 8.6], [47.6, 5.9], [43.3, 5.9]], disc(rx, 0, 1.25)], 38.5, 39.9, P, D), K);
  for (const y of [-8.6, 7.5]) add(G.block(47.6, 55.3, y, y + 1.1, 39.9, low(51.7, 8.6) + 0.4, P, D), K);
  for (const y of [-8.6, -3.6, 2.6, 7.5]) add(G.block(55.3, 58.3, y, y + 1.0, 38.5, low(57.7, 8) + 0.4, P, D), K);
  add(G.block(55.3, 56.4, -8.6, 8.6, 38.5, low(55.9, 8) + 0.4, P, D), K);
  many(G.screw([rx, 0, 38.48], "z", { headR: 2.9, headH: 1.2, r: 1.0, length: 6.2, pitch: 0.75 }), part.mouldScrews);
  for (const [x, y] of FRONTSCREWS) many(G.screw([x, y, 25.13], "z", { headR: 2.6, headH: 1.2, r: 1.0, length: 6.2, pitch: 0.75 }), part.mouldScrews);
}

function ends(add, many, part, cut) {
  const K = part.grille, D = { density: 1.1, smooth: false }, path = (inset) => [[134.4, 27.8], [138.6, 22.6], [141.4, 16.4], [144.1, 8.6], [146.2, 1.4]].map(([x, y]) => [x - inset, y]);
  const mouth = [[139.3, -20.3], [141.0, -16.4], [143.7, -8.6], [146.2, -1.4], [146.2, 1.4], [143.7, 8.6], [141.0, 16.4], [139.3, 20.3]];
  const strip = path(0), both = [...strip.map(([x, y]) => [x, -y]), ...strip.slice().reverse()];
  for (const z of [9.35, 12.5, 15.65]) add(G.strip(mouth.map(([x, y], i) => (i % 7 ? [x, y, z] : [139.95, Math.sign(y) * 18.8, z])), "z", 0.8, 2.0, P, D), K);
  add(G.strip(mouth.map(([x, y]) => [x - 0.75, y, 12.5]), "z", 7.1, 0.7, P, D), K);
  for (const s of [-1, 1]) add(G.strip([[138.9, 20.3], [137.3, 22.2], [133.0, 26.6]].map(([x, y]) => [x, s * y, 11.9]), "z", 2.2, 0.9, P, D), K);
  for (const s of [-1, 1]) {
    for (const y of [3.3, 9.9, 16.4]) { const i = mouth.findIndex((q, n) => n > 3 && q[1] <= y && mouth[n + 1]?.[1] >= y), [x0, y0] = mouth[i], [x1, y1] = mouth[i + 1], x = x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); add(G.block(x - 0.7, x + 0.9, s * y - 0.4, s * y + 0.4, 9.0, 16.0, P, D), K); }
    const [ex, ey] = [129.9, 20.6];
    add(G.plateZ([[...hullOf([[ex, s * ey, 3.1], [134.2, s * 26.2, 1.2], [139.4, s * 17.0, 0.9]], 26)], disc(ex, s * ey, 1.3)], 13.9, 15.2, P, D), K);
    add(G.block(138.2, 142.3, Math.min(s * 5.6, s * 12.0), Math.max(s * 5.6, s * 12.0), 15.8, 16.6, P, D), K);
    add(G.strip([[132.4, s * 28.4, 14.4], [128.4, s * 31.0, 15.6], [127.6, s * 34.0, 16.4]], "z", 3.4, 0.9, P, D), K);
    const back = [[129.0, 32.6], [133.9, 31.9], [136.6, 29.6], [137.8, 26.4], [136.0, 26.0], [137.2, 18.0], [134.8, 18.2], [131.2, 26.8]].map(([x, y]) => [x, s * y]);
    add(G.plateZ([back], 12.9, 13.9, P, D), K);
  }

  const R = part.rearTrim, tail = [[-28.4, 29.8], [-31.4, 26.4], [-34.2, 20.8], [-36.7, 12.0], [-37.1, 0]].map(([x, y]) => [x, y]), loop = [...tail.map(([x, y]) => [x, -y]), ...tail.slice(0, -1).reverse()];
  add(G.strip(loop.map(([x, y]) => [x, y, 20.0]), "z", 9.4, 1.0, P, D), R);
  add(G.strip(loop.slice(1, -1).map(([x, y]) => [x + 0.9, y, 15.6]), "z", 1.1, 2.4, P, D), R);
  add(G.block(-40.2, -36.9, -6.6, 6.6, 15.3, 20.5, P, D), R);
  for (const s of [-1, 1]) add(G.strip([[-40.35, 0, 16.4], [-40.35, s * 1.9, 17.5], [-40.25, s * 5.0, 19.3]], "z", 0.7, 0.35, P, D), R);
  for (const s of [-1, 0, 1]) cut(p.box([s ? -39.55 : -39.66, s * 4.5, 17.9], [1.42, 4.54, 5.4], P, { u: [0.9968, s * -0.04, 0.08], v: [s * 0.04, 0.9992, 0] }), part.sides);
  for (const [x, y] of EARS) { add(G.plateZ([hullOf([[x + DX, y, 3.7], [-31.0, y * 0.95, 2.6]], 26), disc(x + DX, y, 2.35)], 23.0, 24.4, P, D), R); }
  add(G.plateZ([hullOf([[-34.0, 0, 3.4], [-37.2, 0, 3.2]], 26), disc(-34.0, 0, 1.2)], 17.8, 19.1, P, D), R);
  many(G.screw([-34.0, 0, 17.78], "z", { headR: 2.5, headH: 1.2, r: 0.95, length: 5.6, pitch: 0.75 }), part.mouldScrews);
}
