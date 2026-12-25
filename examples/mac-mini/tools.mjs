import * as p from "../../kit/parts.mjs";

export const DEG = Math.PI / 180;
export const r2 = (v, k = 1000) => Math.round(v * k) / k;
export const polar = (r, deg, c = [0, 0]) => [c[0] + r * Math.cos(deg * DEG), c[1] + r * Math.sin(deg * DEG)];
export const rect = (x0, y0, x1, y1, r = 0, n = 4) => (r > 0 ? p.roundPolygon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r, n) : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const circle = (r, c = [0, 0], n = 64) => Array.from({ length: n }, (_, i) => polar(r, (i / n) * 360, c));
export const inLoop = (loop, x, y) => { let hit = false; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) { const [a, b] = loop[i], [c, d] = loop[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit; } return hit; };
export const area = (loop) => loop.reduce((s, [x, y], i) => { const [a, b] = loop[(i + 1) % loop.length]; return s + x * b - a * y; }, 0) / 2;
export function offset(loop, d) {
  const n = loop.length, sign = area(loop) > 0 ? 1 : -1;
  return loop.map((q, i) => {
    const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    const n1 = [(-u[1] / lu) * sign, (u[0] / lu) * sign], n2 = [(-v[1] / lv) * sign, (v[0] / lv) * sign], m = [n1[0] + n2[0], n1[1] + n2[1]], l = Math.hypot(...m) || 1, k = d / Math.max(0.45, (m[0] * n1[0] + m[1] * n1[1]) / l);
    return [q[0] + (m[0] / l) * k, q[1] + (m[1] / l) * k];
  });
}

export function curve(pts, per = 4) {
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))], out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.min(per, Math.round(Math.hypot(...b.map((v, k) => c[k] - v)) / 0.9)));
    for (let s = 0; s < n; s++) { const t = s / n, t2 = t * t, t3 = t2 * t; out.push(b.map((v, k) => r2(0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t2 + (3 * v - a[k] - 3 * c[k] + d[k]) * t3)))); }
  }
  return [...out, pts.at(-1)];
}

export function band(pts, t) {
  const n = pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], unit = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; };
    const n1 = i ? unit(a, q) : unit(q, b), n2 = i < pts.length - 1 ? unit(q, b) : n1, m = [n1[0] + n2[0], n1[1] + n2[1]], l = Math.hypot(...m) || 1, k = 1 / Math.max(0.5, (m[0] * n1[0] + m[1] * n1[1]) / l);
    return [(m[0] / l) * k, (m[1] / l) * k];
  });
  return [...pts.map(([x, y], i) => [r2(x + (n[i][0] * t) / 2), r2(y + (n[i][1] * t) / 2)]), ...pts.map(([x, y], i) => [r2(x - (n[i][0] * t) / 2), r2(y - (n[i][1] * t) / 2)]).reverse()];
}

export function ribbon(add, stations, part, { width, traces = 0, thick = 0.2, trace = 0.22, copper = 0.09, density = 1.4, per = 4 }) {
  const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, S = curve(stations, per), pts = S.map((s) => s.slice(0, 3)), side = S.map((s) => unit(s.slice(3, 6)));
  const sides = side.slice(1).map((v, i) => unit(v.map((c, j) => c + side[i][j])).map((c) => r2(c, 1e4)));
  add(p.strip(pts, "z", width, thick, "polyimide", { limp: true, smooth: false, sides, density }), part);
  for (let t = 0; t < traces; t++) { const off = ((t + 0.5) / traces - 0.5) * (width - 0.5); add(p.strip(pts.map((q, i) => q.map((c, j) => r2(c + side[i][j] * off))), "z", trace, copper, "copper", { limp: true, smooth: false, sides, density: 0.2 }), part); }
}

export function notch(loop, zone, path) {
  const n = loop.length, inside = loop.map(([x, y]) => inLoop(zone, x, y)), start = inside.findIndex((v, i) => !v && inside[(i + 1) % n]);
  if (start < 0) return loop;
  const out = []; let used = false;
  for (let i = 0; i < n; i++) { const j = (start + i) % n; if (inside[j]) { if (!used) { out.push(...path); used = true; } } else out.push(loop[j]); }
  return out;
}

export function dent(loop, path) {
  const n = loop.length, at = (p) => { let best = Infinity, pos = 0; for (let i = 0; i < n; i++) { const a = loop[i], b = loop[(i + 1) % n], d = [b[0] - a[0], b[1] - a[1]], l = d[0] * d[0] + d[1] * d[1] || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l)), e = Math.hypot(a[0] + d[0] * t - p[0], a[1] + d[1] * t - p[1]); if (e < best) { best = e; pos = i + t; } } return pos; };
  let s = at(path[0]), e = at(path.at(-1)), run = path; if (s > e) { [s, e] = [e, s]; run = [...path].reverse(); }
  if (e - s < n / 2) return [...loop.filter((_, i) => i <= s), ...run, ...loop.filter((_, i) => i > e)];
  return [...loop.filter((_, i) => i > s && i <= e), ...[...run].reverse()];
}

export function frame(add, part, material, { x, z, y0, y1, w, h, r, hole: [hw, hh], step = 0.5 }) {
  const n = Math.ceil((2 * h) / step), outer = (d) => (d > h - r ? w - r + Math.sqrt(Math.max(0, r * r - (d - h + r) ** 2)) : w), inner = (d) => (d >= hh ? 0 : d > hh - hw ? Math.sqrt(Math.max(0, hw * hw - (d - hh + hw) ** 2)) : hw);
  for (let i = 0; i < n; i++) {
    const a = -h + ((2 * h) * i) / n, b = a + (2 * h) / n, d = Math.abs((a + b) / 2), o = outer(d), e = inner(d), put = (u0, u1) => add(p.box([r2(x + (u0 + u1) / 2), r2((y0 + y1) / 2), r2(z + (a + b) / 2)], [r2(u1 - u0), r2(y1 - y0), r2(b - a, 1e4)], material), part);
    if (e < 0.05) put(-o, o); else { put(-o, -e); put(e, o); }
  }
}

export function kit(M) {
  const add = (prim, part) => M.add(prim, part);
  const box = (x0, y0, z0, x1, y1, z1, material, part, extra = {}) => add(p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], material, extra), part);
  const plate = (loops, z0, z1, material, part, extra = {}) => add(p.outline(loops, r2(z1 - z0), material, { view: "top", z: r2((z0 + z1) / 2), smooth: false, ...extra }), part);
  const disc = (x, y, r, z0, z1, material, part, extra = {}) => add(p.cyl([x, y, (z0 + z1) / 2], "z", r, z1 - z0, material, extra), part);
  const ring = (x, y, r, inner, z0, z1, material, part, extra = {}) => add(p.tube([x, y, (z0 + z1) / 2], "z", r, inner, z1 - z0, material, extra), part);
  const hole = (x, y, r, z0, z1, material, part, density = 1) => disc(x, y, r, z0, z1, material, part, { density: -density });
  const wall = (pts, thick, z0, z1, material, part, extra = {}) => {
    const run = pts.slice(1).map((q, i) => { const o = pts[i], l = Math.hypot(q[0] - o[0], q[1] - o[1]); return { o, l, d: [(q[0] - o[0]) / l, (q[1] - o[1]) / l] }; }).filter((r) => r.l > 1e-3), closed = Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1e-3, bends = (i, j) => (!closed && (j < 0 || j >= run.length) ? 0 : ((t) => (t < 0.9 ? thick / 2 : 0))(run[i].d[0] * run[(j + run.length) % run.length].d[0] + run[i].d[1] * run[(j + run.length) % run.length].d[1]));
    run.forEach(({ o, l, d }, i) => {
      const before = bends(i, i - 1), after = bends(i, i + 1), whole = l + before + after, n = Math.max(1, Math.ceil(whole / 9));
      for (let k = 0; k < n; k++) { const c = -before + (whole * (k + 0.5)) / n; add(p.box([r2(o[0] + d[0] * c), r2(o[1] + d[1] * c), (z0 + z1) / 2], [r2(whole / n), thick, z1 - z0], material, { u: [r2(d[0], 1e4), r2(d[1], 1e4), 0], v: [r2(-d[1], 1e4), r2(d[0], 1e4), 0], ...extra }), part); }
    });
  };
  const fence = (pts, thick, z0, z1, material, part, extra = {}) => plate(band(pts, thick), z0, z1, material, part, extra);
  const loop = (pts) => [...pts, pts[0]];
  const wire = (pts, r, material, part, extra = {}) => add(p.wire(pts, r, material, extra), part);
  const slab = (x, y, w, h, deg, z0, z1, material, part, extra = {}) => { const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); return add(p.box([x, y, (z0 + z1) / 2], [w, h, z1 - z0], material, deg ? { u: [r2(c, 1e4), r2(s, 1e4), 0], v: [r2(-s, 1e4), r2(c, 1e4), 0], ...extra } : extra), part); };
  const spin = (axis, section, material, part, extra = {}) => M.many(p.turned(axis, section, material, extra), part);
  const screw = (x, y, z, part, { head = 1.0, headH = 0.6, shank = 0.55, length = 3, down = 1, pitch = 0.4, socket = 0.45, material = "steel" } = {}) => {
    const dir = [0, 0, down];
    add(p.cyl([x, y, z - (down * headH) / 2], "z", head, headH, material), part);
    add(p.cyl([x, y, z - down * headH * 0.62], "z", head * socket, headH * 0.7, material, { density: -1 }), part);
    add(p.cyl([x, y, z + (down * length) / 2], "z", shank * 0.86, length, material), part);
    const turns = Math.max(1, Math.floor((length * 0.8) / pitch));
    add(p.lineup(turns, [0, 0, down * pitch], [p.cyl([x, y, z + down * (length - (turns - 0.5) * pitch)], "z", shank, pitch * 0.45, material)], material), part);
    return dir;
  };
  const side = (at, axis, part, { head = 1.0, headH = 0.6, shank = 0.55, length = 3, pitch = 0.4, material = "steel" } = {}) => {
    const k = axis[0] ? 0 : axis[1] ? 1 : 2, s = Math.sign(axis[k]), on = (d) => at.map((c, i) => (i === k ? c + s * d : c)), a = "xyz"[k];
    add(p.cyl(on(-headH / 2), a, head, headH, material), part);
    add(p.cyl(on(-headH * 0.62), a, head * 0.45, headH * 0.7, material, { density: -1 }), part);
    add(p.cyl(on(length / 2), a, shank * 0.86, length, material), part);
    const turns = Math.max(1, Math.floor((length * 0.8) / pitch));
    add(p.lineup(turns, [0, 0, 0].map((_, i) => (i === k ? s * pitch : 0)), [p.cyl(on(length - (turns - 0.5) * pitch), a, shank, pitch * 0.45, material)], material), part);
  };
  return { M, add, box, plate, fence, disc, ring, hole, wall, loop, wire, slab, spin, screw, side };
}
