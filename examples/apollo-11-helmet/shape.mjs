const RAD = Math.PI / 180;
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (t, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t));
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const len = (v) => Math.hypot(...v);
export const unit = (v) => { const n = len(v) || 1; return v.map((c) => c / n); };
export const sub = (a, b) => a.map((c, i) => c - b[i]);
export const plus = (a, b, s = 1) => a.map((c, i) => c + b[i] * s);
export const dot = (a, b) => a.reduce((t, c, i) => t + c * b[i], 0);
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const line = (list, x) => { let i = 0; while (i < list.length - 2 && list[i + 1][0] < x) i++; const [a, b] = [list[i], list[i + 1]]; return mix(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };

export function curve(xs, ys) {
  const n = xs.length, m = new Array(n).fill(0), u = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    const s = (xs[i] - xs[i - 1]) / (xs[i + 1] - xs[i - 1]), p = s * m[i - 1] + 2;
    m[i] = (s - 1) / p;
    u[i] = ((6 * ((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]) - (ys[i] - ys[i - 1]) / (xs[i] - xs[i - 1]))) / (xs[i + 1] - xs[i - 1]) - s * u[i - 1]) / p;
  }
  for (let i = n - 2; i >= 0; i--) m[i] = m[i] * m[i + 1] + u[i];
  return (x) => {
    if (x <= xs[0]) return ys[0] + (x - xs[0]) * ((ys[1] - ys[0]) / (xs[1] - xs[0]) - ((xs[1] - xs[0]) * m[1]) / 6);
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (xs[i + 1] < x) i++;
    const h = xs[i + 1] - xs[i], a = (xs[i + 1] - x) / h, b = 1 - a;
    return a * ys[i] + b * ys[i + 1] + ((a * a * a - a) * m[i] + (b * b * b - b) * m[i + 1]) * (h * h) / 6;
  };
}

export const CENTRE = [0, 20, 118], HOOD = [0, 29.27, 86.67], HINGE = { x: 167.5, y: 28, z: 91 }, ARC = [0, 32.98, 83.29], LEAN = 3.5 * RAD;
const LC = Math.cos(LEAN), LS = Math.sin(LEAN);
export const lean = ([x, y, z]) => [x, y * LC - z * LS, z * LC + y * LS];
export const unlean = ([x, y, z]) => [x, y * LC + z * LS, z * LC - y * LS];
export const azOf = (d) => Math.atan2(d[0], -d[1]) / RAD;
export const elOf = (d) => Math.asin(clamp(d[2], -1, 1)) / RAD;
export const dirOf = (az, el) => [Math.cos(el * RAD) * Math.sin(az * RAD), -Math.cos(el * RAD) * Math.cos(az * RAD), Math.sin(el * RAD)];
export const polar = (r, az, z) => [r * Math.sin(az * RAD), -r * Math.cos(az * RAD), z];
export const outAt = (az) => [Math.sin(az * RAD), -Math.cos(az * RAD), 0];
export const sideAt = (az) => [Math.cos(az * RAD), Math.sin(az * RAD), 0];
export const at = (fn, d, c = CENTRE) => plus(c, d, fn(d));
export const toward = (p, c = CENTRE) => unit(sub(p, c));

export const slopeOf = (fn, d) => {
  const e = 0.004, up = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], p = unit(cross(d, up)), q = cross(d, p), r = fn(d);
  const step = (v) => (fn(unit(plus(d, v, e))) - fn(unit(plus(d, v, -e)))) / (2 * e * r);
  return Math.hypot(1, step(p), step(q));
};
export const offset = (fn, by) => (d) => fn(d) + (typeof by === "function" ? by(d) : by) * slopeOf(fn, d);
export const normalAt = (fn, d, c = CENTRE) => {
  const e = 0.003, up = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], p = unit(cross(d, up)), q = cross(d, p), on = (v, s) => at(fn, unit(plus(d, v, e * s)), c);
  const n = unit(cross(sub(on(p, 1), on(p, -1)), sub(on(q, 1), on(q, -1))));
  return dot(n, d) < 0 ? n.map((x) => -x) : n;
};
export const depthIn = (fn, p, c = CENTRE) => { const q = sub(p, c), l = len(q), d = q.map((v) => v / l); return (l - fn(d)) / slopeOf(fn, d); };
export function solveRay(section, c = CENTRE) {
  return (d) => {
    let lo = 1, hi = 420;
    const out = (t) => { const x = c[0] + d[0] * t, y = c[1] + d[1] * t; return Math.hypot(x, y) > section(c[2] + d[2] * t, Math.atan2(x, -y) / RAD); };
    if (!out(hi)) return hi;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (out(m)) hi = m; else lo = m; }
    return (lo + hi) / 2;
  };
}
export const ringAt = (fn, z, az, c = CENTRE) => { let lo = 60, hi = 270; for (let q = 0; q < 34; q++) { const r = (lo + hi) / 2, p = sub(polar(r, az, z), c), l = len(p); if (l > fn(p.map((v) => v / l))) hi = r; else lo = r; } return polar(lo, az, z); };

function spline(knots) {
  const t = [knots[0], knots[0], knots[0], ...knots, knots.at(-1), knots.at(-1), knots.at(-1)], n = t.length - 1;
  return (x) => {
    x = clamp(x, knots[0], knots.at(-1) - 1e-9);
    let b = Array.from({ length: n }, (_, i) => (x >= t[i] && x < t[i + 1] ? 1 : 0));
    for (let d = 1; d <= 3; d++) b = Array.from({ length: n - d }, (_, i) => (t[i + d] > t[i] ? ((x - t[i]) / (t[i + d] - t[i])) * b[i] : 0) + (t[i + d + 1] > t[i + 1] ? ((t[i + d + 1] - x) / (t[i + d + 1] - t[i + 1])) * b[i + 1] : 0));
    return b;
  };
}
function harmonic(knots, coef, cosines, sines = 0) {
  const basis = spline(knots), n = knots.length + 2;
  return (d) => {
    const b = basis(elOf(d)), az = Math.atan2(d[0], -d[1]), c = Math.hypot(d[0], d[1]);
    let r = 0;
    for (let m = 0; m < cosines + sines; m++) {
      const k = m < cosines ? m : m - cosines + 1, w = (m < cosines ? Math.cos(k * az) : Math.sin(k * az)) * (k ? c ** (d[2] > 0 ? k : Math.min(k, 2)) : 1);
      for (let i = 0; i < n; i++) r += coef[m * n + i] * b[i] * w;
    }
    return r;
  };
}

const BUBBLE = [180.33, 176.08, 169.76, 153.85, 148.21, 146.83, 146.61, 149.02, 150.79, 151.02, 151.02, 30.01, 27.43, 27.3, 18.98, 14.3, 9.8, 8.76, 7.09, 6.46, 7.26, 7.47, -10.48, -3.83, -0.17, 13.88, 16.61, 17.61, 14.27, 12.89, 12.08, 9.4, 6.57, -15.31, -11.21, -4.09, -0.09, 1.32, 1.43, 1.89, 0.66, -1, -4.08, -2.73, 8.54, 6.08, -1.32, -1.41, -0.97, -2.04, -2.15, -2.05, -5.44, -21.75, -71.9, -0.06, -0.28, 0.6, -1.03, -0.52, -0.95, 0.07, 0.2, -2.9, -9.57, 225.63];
const dome = harmonic([-58, -44, -30, -15, 0, 18, 38, 60, 90], BUBBLE, 6);
export const FOOT = { r: 128.3, top: 4.5 };
const upright = (d, r) => { const a = d[0] ** 2 + d[1] ** 2, b = CENTRE[1] * d[1], c = CENTRE[1] ** 2 - r ** 2; return a < 0.02 ? 187 : Math.min(187, (-b + Math.sqrt(b * b - a * c)) / a); };
export const layer = (by) => (d) => { const g = typeof by === "function" ? by(d) : by, r = dome(d) + (g ? g * slopeOf(dome, d) : 0), z = CENTRE[2] + r * d[2]; return z > 13 ? r : mix(upright(d, FOOT.r + g), r, smooth((z - 4) / 9)); };
export const bubble = layer(0);
export const WALL = 2;

const PSI = [0, 12, 24, 36, 48, 58, 70, 80.5, 90];
const arched = (reach) => { const r = curve(PSI, reach); return (d) => r(Math.atan2(Math.abs(d[0]), Math.hypot(d[1], d[2])) / RAD); };
export const sunVisor = arched([205.1, 202.8, 199.4, 192.3, 182.1, 168.4, 157.4, 148.6, 145.1]);
export const visor = arched([196.8, 195, 191.6, 182.6, 171.2, 160, 152.3, 146.2, 143.4]);
export const shade = arched([205.5, 204, 201.4, 196.3, 188.6, 177, 164.5, 156, 152.6]);

const HOODED = [183, 183.4, 183.7, 185.6, 187.6, 193.7, 201.5, 207.4, 211.2, 213.1, -2.1, -2.3, -2.6, -4.2, -5.3, -7.7, -9.9, -8, -8.5, -8.3, 5.1, 5.1, 5.4, 6.7, 7.9, 6.5, 1.9, -6.9, -20.6, -52.9, -1.9, -1.8, -1.7, -1.2, 0.7, 2.1, 3.1, 6.7, 32.9, 113.2, -0.9, -0.9, -1, -1.6, -2.6, -3, 2.4, 11.6, 70.9, 296.2, 0.3, 0.4, 0.5, 0.7, 0.1, 0.4, -0.3, -1.5, -0.9, 0, 0, 0, 0, -0.2, 0.6, -0.9, -1.1, -0.8, -0.2, 0, 0, 0.1, 0.2, 1.2, 0.3, 0.7, 0.7, -0.1, -0.1, 0];
const puffed = harmonic([-30, -15, 0, 15, 32, 50, 70, 90], HOODED, 6, 2);
export const cover = (d) => puffed(unlean(d));
export const stood = (az, el) => lean(dirOf(az, el));
export const COVER = { cloth: 0.4, fill: 3.6, liner: 0.2 };

const HANG = [162.9, -9.8, 0.4, 0.5, -3.7, -2.8, -0.9, -8.6, 3.8, 13.6, 3, 1.4, 7.9, -0.2, 10.7, 27, -3, -4.5, 1, 6, -4.2];
const hang = (z, az) => { const h = clamp(z, -88, 40) / 100, a = az * RAD, f = [1, Math.cos(a), Math.cos(2 * a), Math.cos(3 * a), Math.sin(a), Math.sin(2 * a), Math.sin(3 * a)]; let r = 0; for (let g = 0; g < 3; g++) for (let i = 0; i < 7; i++) r += HANG[g * 7 + i] * f[i] * h ** g; const front = Math.exp(-((az / 42) ** 2)), base = Math.max(r, 153 + 6.5 * Math.exp(-(((Math.abs(az) - 95) / 35) ** 2))); const wide = mix(base + 16.5 * front, mix(base, 149.6, front), smooth((z - 5) / 8)), most = 171 + 16 * Math.exp(-((az / 62) ** 2)), g = clamp(0.5 + (most - wide) / 16); return mix(most, wide, g) - 8 * g * (1 - g); };
export const LOW = [0, 0, -9];
const drape = solveRay(hang, LOW);
export const collar = (d) => Math.min(drape(d), 212);

export const EDGE = [[-60, 73], [30, 71.5], [36, 72], [43, 72.9], [50, 72.6], [60, 68.8], [70, 65.7], [80, 59.2], [90, 53.4], [106, 43.9], [114, 39], [123, 32.9], [142, 19.3], [158, 5.5], [172, -4.6], [186, -9.9], [199, -11.3], [214, -11.3], [229, -10.4], [244, -8.8], [264, -6.2], [284, -3.9], [299, -2.7], [340, -2]];
export const STITCH = [[29, 47], [50, 47.5], [67, 43], [77, 40], [102, 20], [132, -1], [161, -22.6], [174, -33], [182, -36], [219, -35.4], [262, -31], [300, -27]];
export const SUNLOW = [[-190, 40], [-168, 41.5], [-158, 43.5], [-149, 46.5], [-134, 52], [-115.5, 58], [-100, 64], [-86, 67.7], [-70, 73.5], [-60, 75.5], [-47, 79], [-20, 81]];
export const openAt = (z, back = 0) => line(EDGE, z) - back;
export const PAD_EDGE = [[0, 86.5], [8, 89.6], [15, 93.3], [30, 100.8], [45, 106.9], [60, 112.1], [75, 116], [90, 118.2], [105, 119], [120, 118.1], [135, 115.5], [150, 111.2], [165, 106.2], [180, 100], [195, 95.4], [208, 92.1], [220, 88.9], [236, 86.1], [251, 84.2], [300, 80]];
export const padEdge = (z) => line(PAD_EDGE, z);
export const PORT = { az: 83.5, z: 51.5, face: [142.7, -16.3, 51.5] };
export const HEAD = { centre: [0, 15, 117], a: 98.5, b: 77.5, c: 114 };
export const head = (d) => { const o = sub(CENTRE, HEAD.centre), s = [HEAD.b, HEAD.a, HEAD.c]; let A = 0, B = 0, C = -1; for (let k = 0; k < 3; k++) { A += (d[k] / s[k]) ** 2; B += (d[k] * o[k]) / s[k] ** 2; C += (o[k] / s[k]) ** 2; } return (-B + Math.sqrt(B * B - A * C)) / A; };
