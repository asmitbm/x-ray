import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";
import { RAD, TUBE, mix, plus, sub, unit, dot, cross, round, clamp, FACE, OUTWARD, INWARD, UPWARD, ACROSS, onFace, offFace, arcOf, rectOf, ringOf, hull, leanPlate, plateX, plateY, plateZ, block, bar, leanBar, profile, band, arcTube, skin, screw } from "./shape.mjs";
import { LUGS, bulbR } from "./crt.mjs";
import { FLANGE } from "./chassis.mjs";

export const T = 2.6;
export const LOGO = { ...JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "logo.json"), "utf8")), deep: 1.6, thick: 0.5, pin: [-95.1, 43.2] };
export const PARTS = [
  { id: "bezel-face", assembly: "bezel", label: "Front bezel: ABS plastic, 2.6 mm thick, with openings for the screen, the disk and the keyboard plug, a recess for the logo, and two moulded symbols", material: "plastic" },
  { id: "bezel-ribs", assembly: "bezel", label: "Bezel, inner side: four ringed posts for the tube, five for the chassis, two for the housing, ribs and tabs", material: "plastic" },
  { id: "bezel-logo", assembly: "bezel", label: "Apple logo: an inlay 1.6 mm deep in its own recess, 11 by 13 mm with the leaf, and a pin hole behind it to push it out; the name beside it is only printed", material: "polycarbonate" },
  { id: "rear-shell", assembly: "rear", label: "Rear housing: ABS plastic, 2.6 mm thick, one piece, open at the front", material: "plastic" },
  { id: "rear-slots", assembly: "rear", label: "Air slots: 86 in the top, 14 in the slope, 10 in the sides", material: "plastic" },
  { id: "rear-handle", assembly: "rear", label: "Handle: a hollow bar with a sunken top and a grooved grip, and the recess behind it", material: "plastic" },
  { id: "rear-ribs", assembly: "rear", label: "Housing, inner side: two long screw tubes, guides for the power board, posts and ribs", material: "plastic" },
  { id: "rear-door", assembly: "rear", label: "Battery door: a loose plate with a latch", material: "plastic" },
  { id: "rear-lock", assembly: "rear", label: "Security slot: black insert that holds a cable lock", material: "nylon" },
  { id: "rear-screws", assembly: "rear", label: "Housing screws: five with Torx heads, two of them deep under the handle, one behind the battery door", material: "steel" },
  { id: "rear-feet", assembly: "rear", label: "Feet: four of rubber, in collars under the housing", material: "rubber" },
];

export const SEAM = { top: [-49.2, 341.85], step: [-23.5, 74.25], jog: [-57.06, 70.26], foot: [-59.14, 5.4] }, GAP = 1.4;
export const REAR = { x: -277.1, half: 122.9, floor: 5.4, top: 274.35, edge: 7.5, corner: 6.2, low: 4, slope: 1.87, bend: 273.5, soft: 2 };
const TOPZ = (x) => { const [ax, az] = SEAM.top; return az + 0.1 * (x - ax); }, CHZ = (x) => REAR.bend + REAR.slope * (x - REAR.x);
export const RIDGE = (() => { const x = (SEAM.top[1] - 0.1 * SEAM.top[0] - REAR.bend + REAR.slope * REAR.x) / (REAR.slope - 0.1); return [x, CHZ(x)]; })();
export const SCREEN = { y: -0.25, s: 165.66, w: 94.71, h: 71.93, rh: 1400, rv: 1665, r: 9.61, d: -7.02, ky: 1372, ks: 1160 };
export const RECESS = { y: 100.5, s0: 88.77, s1: 242.6 };

const edge = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const fillet = (a, q, b, r, n = 7) => {
  const u = unit(sub(a, q)), v = unit(sub(b, q)), half = Math.acos(clamp(dot(u, v), -1, 1)) / 2, l = r / Math.tan(half), m = unit(plus(u, v)), c = plus(q, m, r / Math.sin(half)), from = plus(q, u, l), to = plus(q, v, l);
  const a0 = Math.atan2(from[1] - c[1], from[0] - c[0]); let a1 = Math.atan2(to[1] - c[1], to[0] - c[0]); while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, i) => { const w = mix(a0, a1, i / n); return [c[0] + r * Math.cos(w), c[1] + r * Math.sin(w)]; });
};
const seamLine = (off = 0) => {
  const shift = (a, b) => { const u = unit(sub(b, a)); return [-u[1] * off * -1, u[0] * off * -1]; };
  const pts = [SEAM.top, SEAM.step, SEAM.jog, SEAM.foot], lines = pts.slice(1).map((b, i) => { const a = pts[i], s = shift(a, b); return [plus(a, s), plus(b, s)]; });
  const meet = ([a, b], [c, d]) => { const r = sub(b, a), s = sub(d, c), k = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]); return plus(a, r, k); };
  const q1 = meet(lines[0], lines[1]), q2 = meet(lines[1], lines[2]);
  return [lines[0][0], ...fillet(lines[0][0], q1, q2, Math.max(0.6, 2.5 - off)), ...fillet(q1, q2, lines[2][1], Math.max(2, 9 + off)), lines[2][1]];
};
export const seam = seamLine(0), housingEdge = seamLine(GAP);
const seamAt = (line, z) => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return mix(a[0], b[0], (z - a[1]) / (b[1] - a[1])); } return line[line.length - 1][0]; };

const roundBox = (y, s, half, s0, s1, r) => { const mid = (s0 + s1) / 2, hs = (s1 - s0) / 2, qx = Math.abs(y) - half + r, qy = Math.abs(s - mid) - hs + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
const FRONT = { half: 122.35, top: 273.66, low: -16.15, deep: -6.45 }, sideY = (x, z) => 122.02 + 0.0026 * (z - 54) + 0.01 * Math.max(0, FRONT.deep - offFace([x, 0, z])[2]);
const bezelInside = (P) => {
  const [y, s, d] = offFace(P), grow = Math.max(0, FRONT.deep - d) * 0.035, a = roundBox(y, s, FACE.half, FACE.low, FACE.top, 4), wide = 122.02 + 0.0026 * (s + 17), b = roundBox(y, s, wide + grow, FRONT.low - grow, FRONT.top + grow, 8), b0 = roundBox(y, s, wide, FRONT.low, FRONT.top, 8);
  if (b > 0) return false;
  return d <= (a <= 0 ? 0 : FRONT.deep * clamp(a / Math.max(1e-6, a - Math.min(b0, 0))));
};
const TOPN = unit([-0.1, 0, 1]), TOPQ = dot(TOPN, [SEAM.top[0], 0, SEAM.top[1]]), CHN = unit([-REAR.slope, 0, 1]), CHQ = dot(CHN, [REAR.x, 0, REAR.bend]);
const CHIN_CORNER = 5, soft = (a, b, r) => (a > -r && b > -r ? Math.hypot(a + r, b + r) - r : Math.max(a, b));
const rearInside = (P) => {
  const [x, y, z] = P, side = Math.abs(y) - REAR.half, top = dot(TOPN, P) - TOPQ, slope = dot(CHN, P) - CHQ, back = REAR.x - x, low = REAR.floor - z;
  return Math.max(soft(side, top, REAR.edge), soft(side, slope, REAR.soft), soft(side, back, REAR.corner), soft(side, low, REAR.low), soft(back, low, REAR.low)) <= 0;
};

export const openingLoop = (() => {
  const { w, h, rh, rv, r } = SCREEN, corner = [];
  const right = (s) => w - (s * s) / (2 * rv), top = (y) => h - (y * y) / (2 * rh);
  let a = w - r - 2, b = h - r - 2;
  for (let i = 0; i < 80; i++) { const nr = unit([1, b / rv]), nt = unit([a / rh, 1]); a += right(b + r * nr[1]) - (a + r * nr[0]); b += top(a + r * nt[0]) - (b + r * nt[1]); }
  const nr = unit([1, b / rv]), nt = unit([a / rh, 1]), a0 = Math.atan2(nr[1], nr[0]), a1 = Math.atan2(nt[1], nt[0]);
  for (let i = 0; i <= 8; i++) { const t = mix(a0, a1, i / 8); corner.push([a + r * Math.cos(t), b + r * Math.sin(t)]); }
  const y0 = corner[0][1], x1 = corner[8][0], quarter = [...Array.from({ length: 7 }, (_, i) => { const s = (y0 * i) / 7; return [right(s), s]; }), ...corner, ...Array.from({ length: 7 }, (_, i) => { const y = x1 * (1 - (i + 1) / 7); return [y, top(y)]; })];
  const up = [...quarter, ...quarter.slice(0, -1).reverse().map(([y, s]) => [-y, s])];
  return [...up, ...up.slice(1, -1).reverse().map(([y, s]) => [y, -s])].map(([y, s]) => [SCREEN.y + y, SCREEN.s + s]);
})();
export const openingDepth = (y, s) => SCREEN.d - (y - SCREEN.y) ** 2 / SCREEN.ky - (s - SCREEN.s) ** 2 / SCREEN.ks;
const mouthGap = (y, s) => { const Y = Math.abs(y - SCREEN.y), A = Math.abs(s - SCREEN.s), u = Y + (A * A) / (2 * SCREEN.rv) - SCREEN.w + SCREEN.r, v = A + (Y * Y) / (2 * SCREEN.rh) - SCREEN.h + SCREEN.r; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - SCREEN.r; };
const glassAt = (y, s) => { const r = Math.hypot(y, s - TUBE.s), R = bulbR((Math.atan2(s - TUBE.s, y) * 180) / Math.PI, 20), q = r - R + 7; return TUBE.d - (r * r) / 1380 - (q > 7 ? 60 : q > 0 ? 7 - Math.sqrt(49 - q * q) : 0); };
const funnelInside = (thick) => (P) => {
  const [y, s, d] = offFace(P), a = -roundBox(y, s, RECESS.y, RECESS.s0, RECESS.s1, 3.5), b = Math.max(0, mouthGap(y, s));
  if (a <= 0) return d > -thick;
  const D = openingDepth(y, s), face = (D * a) / (a + b);
  return thick === 0 ? d > face : d > Math.min(face, Math.max(face - thick * Math.hypot(1, D / (a + b)), glassAt(y, s) + 0.3));
};

const VENT = { x0: -234.9, pitch: 4.17, count: 43, wide: 1.7, y0: 65, y1: 110.3 };
export const TOP = { grip: -154.8, wall: -103.2, under: 260.4, end: 266.7, sink: 1.5, step: -113.8, nose: 3.5 };
const floorZ = (x) => 274.2 + 0.159 * (x - REAR.x), recessY = (x, z) => 47.8 - 0.0525 * (x - REAR.x) + 0.1461 * (z - 274);
export const WELLS = [40.3, -37.6], WELL = { s: 257.7, d: -31 };
export const FEET = [[-76.6, 101.1], [-76.6, -101.1], [-250, 101.1], [-250, -101.1]];
export const PORT_SCREWS = [[-274, 97.2, 45.5], [-274, -96.9, 45.7]];

export const PLUGS = () => ({});

function bezel(add) {
  const F = "bezel-face", R = "bezel-ribs", c = 108.5, hi = 250, lo = FACE.low;
  const slot = [[-7.8, 37.95], [57.9, 37.95], [57.9, 31.95], [100.4, 31.95], [100.4, 55.25], [57.9, 55.25], [57.9, 49.15], [-7.8, 49.15]];
  const sheet = (d0, d1, ...more) => leanPlate([[[-FACE.half, lo], [FACE.half, lo], [FACE.half, hi], [c, hi], [c, FACE.top], [-c, FACE.top], [-c, hi], [-FACE.half, hi]], rectOf(-RECESS.y, RECESS.s0, RECESS.y, RECESS.s1, 3.5, 4), slot, ...more], d0, d1, "plastic"), floor = LOGO.deep + LOGO.thick;
  add([sheet(-T, -floor, ringOf(...LOGO.pin, 0.6, 12)), sheet(-floor, 0, LOGO.rim)], F);
  add(leanPlate([LOGO.inlay], -floor, -LOGO.deep, "polycarbonate"), "bezel-logo");
  const zOf = (loop, depth) => loop.map(([y, s]) => [y, onFace(0, s, depth ? depth(y, s) : 0)[2]]);
  const mouth = { front: [[zOf(rectOf(-RECESS.y, RECESS.s0, RECESS.y, RECESS.s1, 3.5, 4)), zOf(openingLoop, openingDepth)], -60, 10], side: [profile([[60, 0], [270, 0], [270, -21], [60, -21]]), -110, 110] };
  add(skin(onFace(SCREEN.y, SCREEN.s, 70), funnelInside(2.4), mouth, 0, "plastic", { n: 144, hollow: funnelInside(0) }), F);

  add(hull({ side: [band(profile([[FACE.top, 0], [FRONT.top, FRONT.deep], [274.34, -21.6]]), T), -c, c] }, "plastic"), F);
  const w = unit(sub([FRONT.half, FRONT.deep], [FACE.half, 0])), long = Math.hypot(FRONT.half - FACE.half, FRONT.deep);
  for (const m of [1, -1]) {
    const u = plus(ACROSS.map((q) => q * m * w[0]), OUTWARD, w[1]), into = plus(ACROSS.map((q) => q * m * w[1]), OUTWARD, -w[0]), mid = plus(onFace((m * (FACE.half + FRONT.half)) / 2, (lo + hi) / 2, FRONT.deep / 2), into, T / 2);
    add(bar(mid, [long, hi - lo, T], u, UPWARD, "plastic"), F);
    const outer = [c, 123.7].map((v) => v * m).sort((a, b) => a - b), rect = [[outer[0], -20], [outer[1], -20], [outer[1], 380], [outer[0], 380]];
    add(skin(onFace(m * 105, 247, -14), bezelInside, { front: [rect, -80, 10], side: [profile([[hi, 1], [276, 1], [276, -21.6], [hi, -21.6]]), -130, 130] }, T, "plastic", { n: 128 }), F);
const slices = 4, zs = (k) => mix(FACE.low, FRONT.low, k / slices);
    for (let k = 0; k < slices; k++) {
      const [sa, sb] = [zs(k), zs(k + 1)], mid2 = (sa + sb) / 2, ym = (q) => mix(FACE.half, FRONT.half, (FACE.low - q) / (FACE.low - FRONT.low)), pt = (y, d) => [onFace(0, mid2, d)[0], m * y], q0 = pt(FACE.half, 0), q1 = pt(FRONT.half, FRONT.deep), back2 = (q, l) => [q[0] - l, q[1]];
      add(hull({ top: [[q0, q1, back2(q1, T / w[0]), back2(q0, T / w[0])], 30, 90], front: [[[m * ym(sa), onFace(0, sa, FRONT.deep * (k / slices))[2]], [m * FRONT.half, onFace(0, sa, FRONT.deep)[2]], [m * FRONT.half, onFace(0, sb, FRONT.deep)[2]], [m * ym(sb), onFace(0, sb, FRONT.deep * ((k + 1) / slices))[2]]], -30, 5] }, "plastic"), F);
    }
  }

  const L1 = onFace(0, FRONT.low, FRONT.deep), lip = [L1[0], L1[2]], under = (x) => lip[1] + 0.125 * (x - lip[0]), chin = (z) => -36.05 + 0.0068 * (z - 28);
  const bend = fillet([-12, under(-12)], [chin(under(-36)), under(-36)], [chin(20), 20], 9.5), back = onFace(0, FRONT.low - 0.2, -12), cut = [back[0], under(back[0])];
  const start = profile([[FACE.low, 0]])[0], lower = [...fillet([chin(30), 30], [chin(5.4), 5.4], [-55, 5.4], REAR.low, 6), [SEAM.foot[0], 5.4]];
  const upper = [cut, ...bend], shape = (line, t = -T) => band(line, t);
  const WIN = [[-8.7, 73.9, 21], [80.1, 90, 3], [96.1, 110.3, 4]], WHEEL = [-103.5, -83.2], KEY = { y0: 82.6, y1: 98.6, z0: 18.4, z1: 37.45 };
  const plan = [[-60, -119.9], [0, -119.9], [0, 119.9], [-60, 119.9]], holes = [...WIN.map(([a, b]) => [[-34.6, a], [-11.3, a], [-11.3, b], [-34.6, b]]), [[-35.4, WHEEL[0]], [-20.9, WHEEL[0]], [-20.9, WHEEL[1]], [-35.4, WHEEL[1]]]];
  add(hull({ side: [shape([start, lip]), -123, 123], front: [[[-FACE.half, start[1]], [FACE.half, start[1]], [FRONT.half, lip[1] - 0.01], [-FRONT.half, lip[1] - 0.01]], -30, 5] }, "plastic"), F);
  add(hull({ side: [shape([lip, ...upper]), -119.9, 119.9], top: [[plan, ...holes], -10, 80] }, "plastic"), F);
  for (const [y, m] of [[WHEEL[0], -1], [WHEEL[1], 1]]) add(hull({ side: [shape([lip, ...upper]), -119.9, 119.9], front: [[[y, 52], [y + m * 2.3, 55.54], [y, 55.54]], -36, -20], top: [rectOf(-35.4, Math.min(y, y + m * 2.4), -20.9, Math.max(y, y + m * 2.4)), 48, 58] }, "plastic", { density: -1 }), F);
  add(hull({ side: [shape([lip, ...upper]), -119.9, 119.9], front: [rectOf(WHEEL[0] - 1, 47.9, WHEEL[1] + 1, 58), -40, -30], top: [rectOf(-37.5, WHEEL[0] - 1, -35.4, WHEEL[1] + 1), 40, 60] }, "plastic", { density: -1 }), F);
  add(hull({ side: [shape([bend[bend.length - 1], ...lower]), -116.05, 116.05], front: [[[[-117, 0], [117, 0], [117, 60], [-117, 60]], [[KEY.y0, KEY.z0], [KEY.y1, KEY.z0], [KEY.y1, KEY.z1], [KEY.y0, KEY.z1]]], -70, 0], top: [[[-30, -117], [-30, 117], [-60, 117], [-60, 112.3], [-46.6, 112.3], [-46.6, -112.3], [-60, -112.3], [-60, -117]], 0, 60] }, "plastic"), F);
  for (const [a, b, n] of WIN) {
    const pitch = (b - a - 1.9) / (n - 1), y = a + 1.9 + (pitch - 1.9) / 2, wide = pitch - 1.9, slats = [[-11.3, under(-11.3)], [bend[0][0], bend[0][1]], bend[3], bend[5]];
    add(p.lineup(n - 1, [0, pitch, 0], slats.slice(1).map((q, i) => { const o = slats[i], l = Math.hypot(q[0] - o[0], q[1] - o[1]), u = unit([q[0] - o[0], 0, q[1] - o[1]]), up = [u[2] > 0 ? -u[2] : u[2], 0, 0], v = unit([-u[2] * -1, 0, u[0] * -1]); return p.box([round((o[0] + q[0]) / 2 + (v[0] * T) / 2), round(y), round((o[1] + q[1]) / 2 + (v[2] * T) / 2)], [round(l), round(wide), T], "plastic", { u, v: [0, 1, 0] }); }), "plastic"), F);
  }
  add(bar([-27, 94, under(-27) - 0.9], [16, 3, 1.8], unit([-1, 0, -0.125]), ACROSS, "plastic"), F);
  const face = -36.05, plug = { x: face - 5.4, y0: 85.65, y1: 95.75, z0: 20.8, z1: 34.5 }, thick = 1.6;
  const slope2 = (from, to) => { const u = unit([plug.x - face, to - from]), n = [u[1], -u[0]], w = to > from ? n.map((c) => -c) : n, side = w[1] * (to - from) > 0 ? w.map((c) => -c) : w, back = (q) => [q[0] + side[0] * thick, q[1] + side[1] * thick], a = back([face, from]), b = back([plug.x, to]), k = (face - T - a[0]) / (b[0] - a[0]); return [[face, from], [plug.x, to], b, [face - T, mix(a[1], b[1], k)], [face - T, from]]; };
  const miter = (a, b, c, d) => { const far = (q, r) => [q[0] - (r[0] - q[0]) * 0.6, q[1] - (r[1] - q[1]) * 0.6]; return [far(a, b), b, c, far(d, c)]; }, O = (y, z) => [KEY[y], KEY[z]], I = (y, z) => [plug[y], plug[z]], near = [-46, face + 0.01];
  add(hull({ top: [slope2(KEY.y0, plug.y0), KEY.z0 - 3, KEY.z1 + 3], front: [miter(O("y0", "z0"), I("y0", "z0"), I("y0", "z1"), O("y0", "z1")), ...near] }, "plastic"), F);
  add(hull({ top: [slope2(KEY.y1, plug.y1), KEY.z0 - 3, KEY.z1 + 3], front: [miter(O("y1", "z0"), I("y1", "z0"), I("y1", "z1"), O("y1", "z1")), ...near] }, "plastic"), F);
  add(hull({ side: [slope2(KEY.z0, plug.z0), KEY.y0 - 3, KEY.y1 + 3], front: [miter(O("y0", "z0"), I("y0", "z0"), I("y1", "z0"), O("y1", "z0")), ...near] }, "plastic"), F);
  add(hull({ side: [slope2(KEY.z1, plug.z1), KEY.y0 - 3, KEY.y1 + 3], front: [miter(O("y0", "z1"), I("y0", "z1"), I("y1", "z1"), O("y1", "z1")), ...near] }, "plastic"), F);
  const groove = (loops) => plateX(loops, face - 0.3, face - 0.02, "plastic", { density: -1 }), at = face - 0.16, cut2 = { density: -1 };
  add(p.tube([at, -91.6, 28.4], "x", 2.5, 2.2, 0.28, "plastic", cut2), F);
  for (let k = 0; k < 8; k++) { const a = k * 45 * RAD, u = [0, round(Math.cos(a), 1e4), round(Math.sin(a), 1e4)]; add(p.box([at, round(-91.6 + 3.5 * u[1]), round(28.4 + 3.5 * u[2])], [0.9, 0.32, 0.28], "plastic", { u, v: [0, -u[2], u[1]], ...cut2 }), F); }
  add(groove([rectOf(62.8, 26.1, 75.8, 31.7, 0.6, 3), rectOf(63.1, 26.4, 75.5, 31.4, 0.4, 3)]), F);
  add(groove([rectOf(64.6, 27.05, 71.5, 27.4)]), F);
  for (const z of [28.4, 29.4, 30.4]) add(p.lineup(11, [0, 0.8, 0], [p.box([at, 64, z], [0.28, 0.3, 0.55], "plastic", cut2)], "plastic"), F);
  for (const z of [27.35, 28.4, 29.4, 30.4]) add(p.lineup(3, [0, 0.8, 0], [p.box([at, 73, z], [0.28, 0.3, 0.55], "plastic", cut2)], "plastic"), F);

  const sideTop = onFace(0, hi, FRONT.deep), run = seam.filter(([, z]) => z < onFace(0, hi, -22)[2] && z > 11.4), head = [seamAt(seam, onFace(0, hi, -22.1)[2]), onFace(0, hi, -22.1)[2]];
  const wall = [[sideTop[0], sideTop[2]], head, ...run, [seamAt(seam, 11.4), 11.4], [-42.1, 11.4], [-42.1, bend[bend.length - 1][1]], ...bend.slice().reverse(), lip];
  for (const m of [1, -1]) {
    add(skin([-30, m * 30, 190], ([x, y, z]) => m * y <= sideY(x, z), { side: [wall, Math.min(m * 116, m * 126), Math.max(m * 116, m * 126)] }, T, "plastic", { n: 96 }), F);
    const z1 = bend[bend.length - 1][1], y0 = m * 116.05, y1 = m * 126, solid = ([x, y, z]) => soft(soft(x + 36.05 - 0.0068 * (z - 28), m * y - sideY(x, z), CHIN_CORNER), REAR.floor - z, REAR.low) <= 0;
    const outline = [[-42.1, z1], [-30, z1], [-30, 0], [SEAM.foot[0], 0], [SEAM.foot[0], 11.4], [-42.1, 11.4]];
    add(skin([-46, m * 108, 16], solid, { side: [outline, Math.min(y0, y1), Math.max(y0, y1)] }, T, "plastic", { n: 128, step: 1 }), F);
  }

  const line = (pts, y0, y1, t = -2) => hull({ side: [band(profile(pts), t), y0, y1] }, "plastic");
  add([line([[49.15, 0], [46.75, -2.6], [46.75, -6.4]], -0.2, 65.2, 2), line([[37.95, 0], [41.1, -2.6], [41.1, -6.4]], -0.2, 65.2, -2)], F);
  add([line([[55.25, 0], [52.7, -2.3], [46.75, -6], [46.75, -8]], 65.2, 92, 2), line([[31.95, 0], [34.4, -2.3], [39.2, -6], [39.2, -8]], 65.2, 92, -2)], F);
  const slope = (y0, d0, y1, d1, s0, s1) => { const v = [y1 - y0, d1 - d0], l = Math.hypot(...v), u = plus(ACROSS.map((q) => (q * v[0]) / l), OUTWARD, v[1] / l), n = plus(ACROSS.map((q) => (q * v[1]) / l), OUTWARD, -v[0] / l), flipN = dot(n, OUTWARD) > 0 ? n.map((q) => -q) : n; return bar(plus(onFace((y0 + y1) / 2, (s0 + s1) / 2, (d0 + d1) / 2), flipN, 1), [l, s1 - s0, 2], u, UPWARD, "plastic"); };
  add([slope(-7.8, 0, 0, -5.2, 38.2, 48.9), slope(57.9, 0, 65.2, -2.3, 31.95, 38.6), slope(57.9, 0, 65.2, -2.3, 48.6, 55.25), slope(100.4, 0, 92, -5.6, 32.2, 55)], F);
  { const l = Math.hypot(8.4, 5.6), n = plus(ACROSS.map((q) => (q * -5.6) / l), OUTWARD, 8.4 / l); add(p.cyl(plus(onFace(97, 38.4, -2.27), n, -1), n, 0.95, 2, "plastic", { density: -1 }), F); }

  const post = (P, r, bore, d0, d1) => add([p.tube(onFace(P[0], P[1], (d0 + d1) / 2), OUTWARD, r, bore, Math.abs(d1 - d0), "plastic")], R);
  LUGS.forEach((q) => {
    const [y, s, d] = offFace(q), front = -T, end = d + 0.5;
    post([y, s], 3.5, 1.75, front, end); post([y, s], 7.6, 6.2, front, -21.8);
    const m = Math.sign(y), k = s > 165 ? 1 : -1;
    for (const a of [0, 120, 240]) { const g = (a + (m > 0 ? 45 : 135) * k) * RAD, dir = plus(ACROSS.map((c2) => c2 * Math.cos(g)), UPWARD, Math.sin(g)); add(bar(plus(onFace(y, s, (front + end) / 2), dir, 4.85), [2.8, 1.5, front - end], dir, cross(OUTWARD, dir), "plastic"), R); }
  });
  for (const [y, s] of FLANGE.screws) { post([y, s], 4.8, 1.75, -T, FLANGE.d + 1); for (const a of [45, 135]) for (const e of [-6.2, 6.2]) { const u = plus(ACROSS.map((q) => q * Math.cos(a * RAD)), UPWARD, Math.sin(a * RAD)); add(bar(plus(onFace(y, s, (FLANGE.d + 3 - T) / 2), u, e), [3.2, 1.4, -FLANGE.d - 5 - T], u, plus(ACROSS.map((q) => -q * Math.sin(a * RAD)), UPWARD, Math.cos(a * RAD)), "plastic"), R); } }
  for (const y of WELLS) { post([y, 257.7], 4.8, 1.75, -4.4, WELL.d + 0.1); add(leanBar(y - 0.8, y + 0.8, 262.3, 271.4, -8.6, -27, "plastic"), R); }
  const tab = (at, wide, u, v, n) => add(bar(at, [wide, 9.5, 1.5], u, v, "plastic"), R);
  for (const y of [-84, -30, 24, 78]) { tab(onFace(y, 269.9, -24.5), 16, ACROSS, INWARD); add(leanBar(y - 8, y + 8, 269.15, 271.74, -21, -19.6, "plastic"), R); }
  for (const m of [1, -1]) for (const s of [48, 100, 152, 204]) { tab(onFace(m * 118.4, s, -25.4), 16, UPWARD, INWARD); add(leanBar(m * 117.65, m * 120.05, s - 8, s + 8, -21.6, -20.2, "plastic"), R); }
  for (const y of [-78, -26, 26, 78]) tab([-60.5, y, 8.75], 18, ACROSS, [-1, 0, 0]), add(block(-56.2, -43.6, y - 9, y + 9, 8, 9.5, "plastic"), R);
  add([leanBar(-115, 115, 246.2, 247.7, -11, -T, "plastic"), leanBar(-115, 115, 83.6, 85.1, -9, -T, "plastic"), leanBar(-105.6, -104.1, 85.1, 246.2, -11, -T, "plastic"), leanBar(104.1, 105.6, 85.1, 246.2, -11, -T, "plastic")], R);
}

function rear(add) {
  const S = "rear-shell", H = REAR.half, X = REAR.x, V = "rear-slots", B = "rear-ribs", G = "rear-handle";
  const z0 = REAR.floor, chx = (z) => X + (z - REAR.bend) / REAR.slope, topEdge = (x) => TOPZ(x) - REAR.edge * Math.hypot(1, 0.1);
  const front = housingEdge.filter(([, z]) => z < 330 && z > 14), up = [seamAt(housingEdge, 333.8), 333.8], side = [
    [up[0], topEdge(up[0])], [-244, topEdge(-244)], [-244, 262], [X + REAR.corner, 262], [X + REAR.corner, 16], [-268, 16], [-268, z0 + REAR.low], [seamAt(housingEdge, z0 + REAR.low), z0 + REAR.low], ...front.slice().reverse(),
  ];
  const rows = [0, 1, 2, 3, 4].map((k) => 37.4 - k * 4.55), SX = [-264.7, -72.5], box = [[SX[0] - 1, 16.5], [SX[1] + 1, 16.5], [SX[1] + 1, 40.2], [SX[0] - 1, 40.2]];
  for (const m of [1, -1]) {
    const y1 = m * H, y0 = m * (H - T);
    add(plateY([side, box], y0, y1, "plastic"), S);
    for (let k = 0; k <= 5; k++) { const a = k === 0 ? 40.2 : rows[k - 1] - 1.15, b = k === 5 ? 16.5 : rows[k] + 1.15; add(block(SX[0], SX[1], y0, y1, b, a, "plastic"), V); }
    for (const x of [SX[0] - 0.5, SX[1] + 0.5]) add(block(x - 0.5, x + 0.5, y0, y1, 16.5, 40.2, "plastic"), V);
    for (const x of [-234.9, -202.2, -182.5, -154.4, -126.2, -97.8]) add(block(x - 3.2, x + 3.2, m * (H - T - 0.7), y0, 16.5, 40.2, "plastic"), V);
    const e = [plus(onFace(m * (H - REAR.edge), REAR.top - REAR.edge, 0), INWARD, 23.4), null], ex = -244; e[1] = plus(e[0], INWARD, (e[0][0] - ex) / -INWARD[0]);
    add(arcTube(e[0], e[1], REAR.edge, T, UPWARD, [0, m, 0], "plastic"), S);
    add(arcTube([X + REAR.corner, m * (H - REAR.corner), 16], [X + REAR.corner, m * (H - REAR.corner), 262], REAR.corner, T, [-1, 0, 0], [0, m, 0], "plastic"), S);
    add(arcTube([-268, m * (H - REAR.low), z0 + REAR.low], [seamAt(housingEdge, 12), m * (H - REAR.low), z0 + REAR.low], REAR.low, T, [0, 0, -1], [0, m, 0], "plastic"), S);
    const ys = [114.9, 123.6].map((v) => v * m).sort((a, b) => a - b), rect = [[ys[0], -10], [ys[1], -10], [ys[1], 380], [ys[0], 380]], zone = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
    add(skin([-250, m * 104, 303], rearInside, { front: [rect, -300, -200], side: [zone(-280, -244, 262, 345), -130, 130] }, T, "plastic", { n: 160 }), S);
    add(skin([-262, m * 107, 21], rearInside, { front: [rect, -300, -200], side: [zone(-280, -268, 3, 16), -130, 130] }, T, "plastic", { n: 72 }), S);
  }

  const VW = [VENT.x0 - VENT.wide / 2, VENT.x0 + VENT.pitch * (VENT.count - 1) + VENT.wide / 2], xf = seamAt(housingEdge, 340), topBand = [onFace(0, REAR.top, 0), onFace(0, REAR.top - T, 0)];
  const strip = (x0, x1) => { const at = (x, s) => { const q = onFace(0, s, 0), l = (q[0] - x) / -INWARD[0], w = plus(q, INWARD, l); return [w[0], w[2]]; }; return [at(x0, REAR.top), at(x1, REAR.top), at(x1, REAR.top - T), at(x0, REAR.top - T)]; };
  const gx = onFace(0, REAR.top, TOP.step)[0], yr = (x) => recessY(x, TOPZ(x)) + T * 1.012, planTop = [[[xf, -H + REAR.edge], [-244, -H + REAR.edge], [-244, -114.9], [RIDGE[0], -114.9], [RIDGE[0], -yr(RIDGE[0])], [gx, -yr(gx)], [gx, yr(gx)], [RIDGE[0], yr(RIDGE[0])], [RIDGE[0], 114.9], [-244, 114.9], [-244, H - REAR.edge], [xf, H - REAR.edge]], ...[1, -1].map((m) => [[VW[0], m * VENT.y0], [VW[1], m * VENT.y0], [VW[1], m * VENT.y1], [VW[0], m * VENT.y1]])];
  add(hull({ side: [strip(RIDGE[0] + 1, xf), -H, H], top: [planTop, 300, 360] }, "plastic"), S);
  const step = INWARD.map((c) => (c * VENT.pitch) / -INWARD[0]), lead = onFace(0, REAR.top - T / 2, 0), first = plus(lead, INWARD, (lead[0] - (VENT.x0 + VENT.pitch / 2)) / -INWARD[0]);
  for (const m of [1, -1]) add(p.lineup(VENT.count - 1, step.map((c) => -c), [bar([first[0], (m * (VENT.y0 + VENT.y1)) / 2, first[2]], [VENT.pitch - VENT.wide, VENT.y1 - VENT.y0, T], INWARD, ACROSS, "plastic")], "plastic"), V);

  const cz = (k) => 310.4 - k * 4.133, slopeBand = [[X, REAR.bend], [RIDGE[0], RIDGE[1]], [RIDGE[0] + T * 0.55, RIDGE[1] - T * 0.95], [X + T, REAR.bend - T * 0.35]];
  for (const m of [1, -1]) {
    const out = [[recessY(X, 274) + T * 1.012, REAR.bend], [114.9, REAR.bend], [114.9, RIDGE[1]], [recessY(RIDGE[0], RIDGE[1]) + T * 1.012, RIDGE[1]]].map(([y, z]) => [m * y, z]);
    const cuts = Array.from({ length: 7 }, (_, k) => { const inn = 64.35 - k * 0.45; return rectOf(Math.min(m * inn, m * 109.45), cz(k) - 0.8, Math.max(m * inn, m * 109.45), cz(k) + 0.8, 0.75, 3); });
    add(hull({ side: [slopeBand, -H, H], front: [[out], X - 1, RIDGE[0] + 2] }, "plastic"), S);
    for (const loop of cuts) { const ys = loop.map((q) => q[0]), a = Math.min(...ys), b = Math.max(...ys), z = loop.reduce((t, q) => t + q[1], 0) / loop.length, at = plus([chx(z), (a + b) / 2, z], CHN, -T / 2); add(bar(at, [b - a, 1.75, T], ACROSS, unit([1, 0, REAR.slope]), "plastic", { density: -1 }), S); }
    add(bar(plus([chx(298), m * 86, 298], CHN, -T - 1.6), [3, 32, 3.2], ACROSS, unit([1, 0, REAR.slope]), "plastic"), V);
  }

  const col = { y0: -109.7, y1: -79.5, z0: 77.7, z1: 261 }, port = { y0: -109.5, y1: 110, z0: 14.5, z1: 58 }, lock = { y0: 103.9, y1: 109.9, z0: 77.4, z1: 112.9 }, tag = { y0: -47.6, y1: 48.9, z0: 77.3, z1: 181 };
  const wallOut = [[-116.7, 16], [-114.9, 16], [-114.9, 12], [114.9, 12], [114.9, 16], [116.7, 16], [116.7, 262], [114.9, 262], [114.9, REAR.bend], [-114.9, REAR.bend], [-114.9, 262], [-116.7, 262]];
  const box4 = (q, g = 0, r = 3.5) => rectOf(q.y0 - g, q.z0 - g, q.y1 + g, q.z1 + g, r, 4);
  add(plateX([wallOut, box4(col), box4(port), box4(lock, 0, 0.6), box4(tag, 0, 3)], X, X + T, "plastic"), S);
  const FL = -274, W1 = X + T, W2 = FL + T;
  add(plateX([box4(col, T, 6), box4(col)], W1, W2, "plastic"), S); add(plateX([box4(port, T, 6), box4(port)], W1, W2, "plastic"), S);
  add(plateX([box4(tag, 1.4, 4)], X + 1.2, X + 1.2 + T, "plastic"), S);
  add(plateX([box4(col), rectOf(-106, 182, -82.9, 246.5, 0.5, 1), rectOf(-94.6, 251.2, -85.8, 258.1, 0.3, 1), ringOf(-102.2, 253.9, 4.3, 18), rectOf(-101.8, 136.2, -86.6, 167.9, 2.4, 3), rectOf(-106.2, 85.6, -82.6, 116.6, 5.5, 4)], FL, W2, "plastic"), S);
  const db = (y0, y1, l0, l1, zc = 22.7) => [...arcOf(l1 - 3.9, zc, 3.9, -90, 90, 5), [y1 + 1, zc + 3.9], [y1 - 0.6, zc + 6], [y0 + 0.6, zc + 6], [y0 - 1, zc + 3.9], ...arcOf(l0 + 3.9, zc, 3.9, 90, 270, 5), [y0 - 1, zc - 3.9], [y0 + 0.6, zc - 6], [y1 - 0.6, zc - 6], [y1 + 1, zc - 3.9]];
  const din = [ringOf(-77.05, 23.15, 6.75, 24), ringOf(-92.8, 23.2, 6.7, 24)], dinBox = rectOf(-101, 15, -69.1, 31.3, 3.5, 4);
  add(plateX([box4(port), ringOf(100.9, 23.2, 5.35, 24), db(65.9, 84.4, 59, 91.9), db(14.2, 46.7, 7.2, 54.1), db(-52.8, -11.6, -59.6, -4.2), dinBox, ...PORT_SCREWS.map(([, y, z]) => ringOf(y, z, 4.7, 20))], FL, W2, "plastic"), S);
  add(plateX([rectOf(-102.4, 13.6, -67.7, 32.7, 4.5, 4), ...din], FL + 1.7, FL + 1.7 + 2.2, "plastic"), S);
  for (const [, y, z] of PORT_SCREWS) { add(p.tube([FL + 4.3, y, z], "x", 5.9, 4.7, 3.4, "plastic"), B); add(p.tube([FL + 5, y, z], "x", 4.7, 2.3, 2, "plastic"), B); }
  const mz = z0 + REAR.low, xs = seamAt(housingEdge, 12);
  const bottom = [[xs, -H + REAR.low], [xs, -111.6], [xs + 12.2, -111.6], [xs + 12.2, 111.6], [xs, 111.6], [xs, H - REAR.low], [-268, H - REAR.low], [-268, 114.9], [X + REAR.low, 114.9], [X + REAR.low, -114.9], [-268, -114.9], [-268, -H + REAR.low]];
  add(plateZ([bottom, ...FEET.map(([x, y]) => ringOf(x, y, 2.3, 16))], z0, z0 + T, "plastic"), S);
  add(arcTube([X + REAR.low, -114.9, mz], [X + REAR.low, 114.9, mz], REAR.low, T, [-1, 0, 0], [0, 0, -1], "plastic"), S);
  const tongue = housingEdge.filter(([, z]) => z < 330 && z > 14), lipSide = [...tongue.map(([x, z]) => [x, z]), ...tongue.slice().reverse().map(([x, z]) => [x, z])];
  for (const m of [1, -1]) for (let i = 0; i + 1 < tongue.length; i++) { const [a, b] = [tongue[i], tongue[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 30) continue; const u = unit([b[0] - a[0], 0, b[1] - a[1]]), n = [-u[2], 0, u[0]]; const f = n[0] < 0 ? n.map((q) => -q) : n; add(bar(plus([(a[0] + b[0]) / 2, m * (H - T - 0.65), (a[1] + b[1]) / 2], f, -0.4), [l, 4, 1.1], u, f, "plastic"), S); }

  const inner = (a, b, c, d, y0, y1) => hull({ side: [profile([[a, c], [b, c], [b, d], [a, d]]), y0, y1] }, "plastic");
  const field = REAR.top - TOP.sink, side0 = recessY(-160, 329), nose = onFace(0, field - TOP.nose, TOP.grip + TOP.nose), across = (P, half) => [[P[0], -half, P[2]], [P[0], half, P[2]]];
  add(hull({ side: [strip(onFace(0, field, TOP.grip + TOP.nose)[0], gx).map(([x, z]) => [x, z - TOP.sink * 1.005]), -60, 60], top: [[[-200, -recessY(-200, 326)], [gx, -recessY(gx, 332)], [gx, recessY(gx, 332)], [-200, recessY(-200, 326)]], 300, 360] }, "plastic"), G);
  add(arcTube(...across(nose, side0), TOP.nose, T, UPWARD, INWARD, "plastic"), G);
  add(inner(TOP.under + T, field - TOP.nose, TOP.grip, TOP.grip + T, -33, 33), G);
  add(arcTube(...across(onFace(0, TOP.under + T, TOP.grip + T), 33), T, T - 0.05, INWARD, UPWARD.map((c) => -c), "plastic"), G);
  add(inner(TOP.under, TOP.under + T, TOP.grip + T, TOP.wall, -33, 33), G);
  for (const m of [1, -1]) {
    const [y0, y1] = [m * 33, m * side0].sort((q, w) => q - w), at = onFace(0, TOP.end + T, TOP.grip + T);
    add(inner(TOP.end + T, field - TOP.nose, TOP.grip, TOP.grip + T, y0, y1), G);
    add(arcTube([at[0], y0, at[2]], [at[0], y1, at[2]], T, T - 0.05, INWARD, UPWARD.map((c) => -c), "plastic"), G);
    add(inner(TOP.end, TOP.end + T, TOP.grip + T, TOP.wall, m > 0 ? 33 : -48, m > 0 ? 48 : -33), G); add(inner(TOP.under + T, TOP.end, TOP.grip + T, TOP.wall, m > 0 ? 33 : -35.4, m > 0 ? 35.4 : -33), G);
  }
  for (const deg of [30, 52, 74]) { const q = deg * RAD; add(p.cyl(plus(plus(nose, UPWARD, TOP.nose * Math.cos(q)), INWARD, TOP.nose * Math.sin(q)), "y", 0.45, side0 * 2 - 0.4, "plastic"), G); }
  for (let k = 0; k < 8; k++) { const s = field - TOP.nose - 0.4 - k * 1.15; add(p.cyl(onFace(0, s, TOP.grip), "y", 0.45, (s > TOP.end + 2 ? side0 - 0.2 : 32.6) * 2, "plastic"), G); }
  const wf = onFace(0, 240, TOP.wall)[0], slits = [1, -1].flatMap((m) => Array.from({ length: 7 }, (_, k) => { const y = m * (4.6 + 4.55 * k); return [[y - 1.08, 238.9], [y + 1.08, 238.9], [y + 1.08, 259.7], [y - 1.08, 259.7]]; }));
  const fs = offFace([wf, 0, floorZ(wf)])[1] - T, wellLoop = WELLS.map((y) => ringOf(y, WELL.s, 4.9, 20)), yw = (s) => recessY(...((q) => [q[0], q[2]])(onFace(0, s, TOP.wall))) + 1.2;
  add(leanPlate([[[-yw(fs), fs], [yw(fs), fs], [yw(TOP.end + T), TOP.end + T], [-yw(TOP.end + T), TOP.end + T]], ...slits, ...wellLoop], TOP.wall, TOP.wall + T, "plastic", { ends: 2 }), G);
  const xw = wf - 0.4, fl = [[X, floorZ(X)], [xw, floorZ(xw)], [xw, floorZ(xw) - T], [X + 2.6, floorZ(X + 2.6) - T]];
  add(hull({ side: [fl, -60, 60], top: [[[X, -recessY(X, 274)], [xw, -recessY(xw, floorZ(xw))], [xw, recessY(xw, floorZ(xw))], [X, recessY(X, 274)]], 200, 320] }, "plastic"), G);
  for (const m of [1, -1]) {
    const poly = [[X + 0.3, floorZ(X)], [RIDGE[0], TOPZ(RIDGE[0])], [gx + 0.2, TOPZ(gx)], [gx + 0.2, TOPZ(gx) - T], [xw, TOPZ(xw) - T], [xw, floorZ(xw) - T], [X + 4, floorZ(X + 4) - T]];
    add(skin([-200, m * -90, 303], ([x, y, z]) => m * y < recessY(x, z) + T * 1.012, { side: [poly, Math.min(m * 36, m * 62), Math.max(m * 36, m * 62)] }, 0, "plastic", { n: 80, hollow: ([x, y, z]) => m * y < recessY(x, z) }), G);
  }

  for (const y of WELLS) {
    add(p.tube(onFace(y, WELL.s, (WELL.d - 5 + TOP.wall + T) / 2), OUTWARD, 7.05, 4.9, WELL.d - 5 - TOP.wall - T, "plastic"), B);
    add(p.tube(onFace(y, WELL.s, WELL.d - 2.5), OUTWARD, 7.05, 2.45, 5, "plastic"), B);
    add(leanBar(y - 0.8, y + 0.8, WELL.s + 6.9, REAR.top - T, TOP.wall + T, WELL.d, "plastic"), B);
  }
  for (const [y0, y1] of [[-115.9, -114.3], [-111.6, -110]]) add(hull({ side: [[[chx(276) + 2.9, 276], [chx(276) + 15, 276], [chx(276) + 27, 316], [chx(316) + 2.9, 316]], y0, y1] }, "plastic"), B);
  add([block(-273.2, -256, -116.7, -114.8, 273.6, 275.2, "plastic"), block(-273.2, -256, -111.2, -77, 273.6, 275.2, "plastic")], B);
  for (const y of [-74, 80]) { add(block(X + T, -262, y - 0.9, y + 0.9, 61, 69.5, "plastic"), B); add(block(X + T, -262, y - 10.5, y + 10.5, 59.2, 61, "plastic"), B); }
  add(plateX([[[-106.8, 181.9], [-81.3, 181.9], [-81.3, 257.5], [-85.4, 257.5], [-85.4, 251.6], [-95, 251.6], [-95, 257.5], [-106.8, 257.5]], ringOf(-102.2, 253.9, 1.2, 12)], X + 0.7, FL - 0.05, "plastic"), "rear-door");
  add([bar([X + 0.4, -90.2, 255], [8.4, 9.4, 1.5], ACROSS, unit([0.32, 0, 1]), "plastic"), block(FL, W2 + 1.8, -94.2, -86.2, 256.2, 257.6, "plastic")], "rear-door");
  add([block(X + 0.3, W1 + 9, 103.95, 105.2, 77.6, 112.8, "nylon"), block(X + 0.3, W1 + 9, 108.6, 109.85, 77.6, 112.8, "nylon"), block(W1 + 7.6, W1 + 9, 105.2, 108.6, 77.6, 112.8, "nylon"), ...[88.6, 100.4].map((z) => block(X + 0.3, W1 + 7.6, 105.2, 108.6, z - 1, z + 1, "nylon")), block(W1, W1 + 1.6, 98.6, 103.95, 76, 114.4, "nylon"), block(W1, W1 + 1.6, 109.85, 113.6, 76, 114.4, "nylon")], "rear-lock");

  for (const y of WELLS) add(screw(onFace(y, WELL.s, WELL.d - 5), OUTWARD, { head: 4.1, tall: 2.6, washer: 0, shank: 2.11, length: 16 }), "rear-screws");
  for (const [, y, z] of PORT_SCREWS) add(screw([FL + 4, y, z], [1, 0, 0], { head: 4, tall: 3, shank: 2.08, length: 15.9, pitch: 0.794 }), "rear-screws");
  add([p.tube([W2 + 1.7, -102.2, 253.9], "x", 5, 4.3, 3.4, "plastic"), p.tube([W2 + 2.6, -102.2, 253.9], "x", 4.3, 2.2, 1.6, "plastic")], B); add(screw([W2 + 1.8, -102.2, 253.9], [1, 0, 0], { head: 4, tall: 2.4, shank: 2.11, length: 16 }), "rear-screws");
  for (const [x, y] of FEET) add([p.tube([x, y, z0 - 0.7], "z", 11, 7.9, 1.4, "rubber"), p.cyl([x, y, z0 / 2 - 0.35], "z", 7.75, z0 - 0.7, "rubber"), p.cyl([x, y, z0 + T + 0.9], "z", 3.4, 1.8, "rubber"), p.cyl([x, y, z0 + T / 2], "z", 2.2, T, "rubber")], "rear-feet");
}

export const envelope = () => {
  const out = [[-1, 60], ...profile([[FACE.top, 0], [FRONT.top, FRONT.deep]]), RIDGE, [REAR.x, REAR.bend], [REAR.x, REAR.floor], [-36, REAR.floor], [-36, 50], [-5, 54.4]], flipZ = (loop) => loop.map(([u, z]) => [round(u), round(-z)]);
  return [p.shell({
    side: { outline: flipZ(out), depth: REAR.half * 2, from: -REAR.half, fillet: 2, smooth: false },
    front: { outline: flipZ(rectOf(-REAR.half, REAR.floor, REAR.half, 342.7, 7, 5)), depth: 278, from: -277.5, fillet: 2, smooth: false },
    top: { outline: [[-277.1, -122.9], [0.5, -122.9], [0.5, 122.9], [-277.1, 122.9]], depth: 338, from: 5, fillet: 2, smooth: false },
  }, T, "plastic")];
};

export function build(add) {
  bezel(add); rear(add);
  return { marks: {
    "front plane": onFace(0, 0, 0), "face top left": onFace(-FACE.half, FACE.top, 0), "rear plane": [REAR.x, 0, 150], "ridge": [RIDGE[0], 0, RIDGE[1]], "left side": [-150, -REAR.half, 150], "right side": [-150, REAR.half, 150],
    "eject hole": onFace(97, 38.4, 0), "slot left": onFace(0, 43.9, -4), "slot right": onFace(92, 43.9, -4), "screen centre": onFace(0, SCREEN.s, 0), "top front edge": onFace(0, FRONT.top, FRONT.deep), "desk": [0, 0, 0],
    "housing screw post right": onFace(WELLS[0], WELL.s, WELL.d), "housing screw post left": onFace(WELLS[1], WELL.s, WELL.d), "port screw right": PORT_SCREWS[0], "port screw left": PORT_SCREWS[1],
    "foot front right": [FEET[0][0], FEET[0][1], 0], "foot front left": [FEET[1][0], FEET[1][1], 0], "seam top": [SEAM.top[0], 0, SEAM.top[1]], "seam foot": [SEAM.foot[0], 0, SEAM.foot[1]], "step of the sunken handle top": onFace(0, REAR.top - TOP.sink, TOP.step), "rear face of the grip": onFace(0, REAR.top - TOP.sink - TOP.nose, TOP.grip), "lower edge of the grip": onFace(0, TOP.under, TOP.grip),
  } };
}
