import * as p from "../../kit/parts.mjs";

export const round = (cx, cy, r, n = Math.max(12, Math.min(110, Math.round(12 + r * 9)))) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r]);
export const loopOf = (a) => (a.c ? round(...a.c) : a.p);
export const loopsOf = (set) => set.map(loopOf);
export const moved = (loop, [dx, dy]) => loop.map(([x, y]) => [x + dx, y + dy]);
export const turnedLoop = (loop, [cx, cy], degrees) => { const c = Math.cos((degrees * Math.PI) / 180), s = Math.sin((degrees * Math.PI) / 180); return loop.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
export const polar = (r, degrees) => [Math.cos((degrees * Math.PI) / 180) * r, Math.sin((degrees * Math.PI) / 180) * r];
export const clock = (hours, r) => [Math.sin((hours / 6) * Math.PI) * r, Math.cos((hours / 6) * Math.PI) * r];
export const lerp = (table, x) => {
  const list = table[0][0] <= table[table.length - 1][0] ? table : [...table].reverse();
  if (x <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (x <= list[i][0]) { const [a, u] = list[i - 1], [b, v] = list[i]; return u + ((v - u) * (x - a)) / (b - a); }
  return list[list.length - 1][1];
};

export function spiral(cx, cy, stages, per = 40, turn = 0) {
  const out = [];
  let angle = turn;
  for (const [r0, r1, turns] of stages) {
    const n = Math.ceil(turns * per);
    for (let i = out.length ? 1 : 0; i <= n; i++) { const r = r0 + ((r1 - r0) * i) / n, a = angle + (i / n) * turns * 2 * Math.PI; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    angle += turns * 2 * Math.PI;
  }
  return out;
}

export function windows(cx, cy, r0, r1, spokes, width, turn = 0) {
  const out = [];
  for (let s = 0; s < spokes; s++) {
    const a0 = turn + (s * 2 * Math.PI) / spokes, a1 = a0 + (2 * Math.PI) / spokes, loop = [];
    for (let i = 0; i <= 14; i++) { const e = width / 2 / r1, a = a0 + e + ((a1 - a0 - 2 * e) * i) / 14; loop.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); }
    for (let i = 14; i >= 0; i--) { const e = Math.min(0.48 * (a1 - a0), width / 2 / r0), a = a0 + e + ((a1 - a0 - 2 * e) * i) / 14; loop.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); }
    out.push(loop);
  }
  return out;
}

export function gear(cx, cy, root, tip, count, { phase = 0, foot = 0.62, head = 0.24 } = {}) {
  const out = [], step = (2 * Math.PI) / count, at = (r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  for (let i = 0; i < count; i++) { const a = (phase * Math.PI) / 180 + i * step; out.push(at(root, a - step * 0.5), at(root, a - (step * foot) / 2), at(root + (tip - root) * 0.55, a - (step * (foot + head)) / 4), at(tip - (tip - root) * 0.08, a - (step * head) / 2), at(tip, a), at(tip - (tip - root) * 0.08, a + (step * head) / 2), at(root + (tip - root) * 0.55, a + (step * (foot + head)) / 4), at(root, a + (step * foot) / 2)); }
  return out;
}

export function shaper(M, fit = null) {
  const add = (prim, part) => M.add(prim, part);
  const hosts = [], heads = [];
  const host = (key, sets, a, b, material, part) => {
    const id = `${key}@${Math.min(a, b).toFixed(2)}`;
    hosts.push({ id, z: [Math.min(a, b), Math.max(a, b)], part: part.id, sets });
    for (const loops of fit?.[id] ?? sets) slab(loops, a, b, material, part, fit ? {} : { host: id });
  };
  const slab = (loops, a, b, material, part, extra = {}) => add(p.outline(loops, Math.abs(b - a), material, { view: "top", z: (a + b) / 2, smooth: false, ...extra }), part);
  const rod = (x, y, a, b, r, material, part, extra = {}) => add(p.cyl([x, y, (a + b) / 2], "z", r, Math.abs(b - a), material, extra), part);
  const sleeve = (x, y, a, b, r, bore, material, part, extra = {}) => add(p.tube([x, y, (a + b) / 2], "z", r, bore, Math.abs(b - a), material, extra), part);
  const turn = (x, y, loop, material, part, extra = {}) => M.many(p.turned("z", loop, material, { at: [x, y, 0], ...extra }), part);
  const steps = (x, y, list, material, part) => { for (const [a, b, r, bore = 0] of list) (bore ? sleeve(x, y, a, b, r, bore, material, part) : rod(x, y, a, b, r, material, part)); };
  const teeth = (x, y, a, b, root, tip, count, material, part, phase = 0, fat = 0.52) => {
    const h = tip - root, pitch = (2 * Math.PI * root) / count, zc = (a + b) / 2, t = Math.abs(b - a);
    add(p.array("z", count, [p.box([x + root + h * 0.3, y, zc], [h * 0.6, pitch * fat, t], material), p.box([x + root + h * 0.8, y, zc], [h * 0.4, pitch * fat * 0.62, t], material)], material, { at: [x, y, 0], phase }), part);
  };
  const wheel = (x, y, a, b, { root, tip, count, holes = [], bore = 0.2, phase = 0, fat }, material, part) => {
    if (holes.length) slab([round(x, y, root, 84), ...holes, ...(bore ? [round(x, y, bore)] : [])], a, b, material, part);
    else sleeve(x, y, a, b, root, bore, material, part);
    teeth(x, y, a, b, root, tip, count, material, part, phase, fat);
  };
  const pinion = (x, y, a, b, { root, tip, count, bore = 0, phase = 0 }, material, part) => { steps(x, y, [[a, b, root, bore]], material, part); teeth(x, y, a, b, root, tip, count, material, part, phase, 0.46); };
  const screw = (x, y, top, dir, { head, high, shank, length, spin = 20, tip = 0 }, part) => {
    const under = top + dir * high, end = under + dir * length, cut = top + dir * Math.min(high * 0.5, 0.3), wide = Math.max(0.14, head * 0.2);
    rod(x, y, fit ? cut : top, under, head, "steel", part);
    heads.push({ x, y, head, wide, spin, top, cut, part });
    rod(x, y, under, end, shank * 0.84, "steel", part);
    const pitch = Math.max(0.16, shank * 0.34), n = Math.floor((length - 0.1) / pitch);
    if (n > 1) add(p.lineup(n, [0, 0, dir * pitch], [p.tube([x, y, under + dir * (0.05 + pitch * 0.35)], "z", shank, shank * 0.84, pitch * 0.45, "steel")], "steel"), part);
    if (tip) rod(x, y, end, end + dir * tip, shank * 0.6, "steel", part);
  };
  const jewel = (x, y, a, b, r, bore, part) => sleeve(x, y, a, b, r, bore, "ruby", part);
  const ribbon = (points, z, width, thick, material, part, extra = {}) => add(p.strip(points.map(([x, y]) => [x, y, z]), "z", width, thick, material, { smooth: false, ...extra }), part);
  const leaf = (points, z, width, thick, material, part) => {
    for (let i = 0; i + 1 < points.length; i++) {
      const [a, b] = [points[i], points[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len > 1e-3) add(p.box([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], [len, thick, width], material, { u: [(b[0] - a[0]) / len, (b[1] - a[1]) / len, 0], v: [-(b[1] - a[1]) / len, (b[0] - a[0]) / len, 0] }), part);
    }
  };
  const finish = () => {
    const groups = new Map();
    for (const h of heads) { const key = [h.part.id, h.top.toFixed(2), h.cut.toFixed(2)].join(); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(h); }
    for (const list of groups.values()) slab(list.flatMap(({ x, y, head, wide, spin }) => [0, 180].map((flip) => { const a0 = (Math.asin(wide / 2 / head) * 180) / Math.PI; return Array.from({ length: 12 }, (_, i) => { const [u, v] = polar(head, spin + flip + a0 + ((180 - 2 * a0) * i) / 11); return [x + u, y + v]; }); })), list[0].top, list[0].cut, "steel", list[0].part);
    heads.length = 0;
  };
  return { add, slab, host, hosts, rod, sleeve, turn, steps, teeth, wheel, pinion, screw, jewel, ribbon, leaf, finish };
}
