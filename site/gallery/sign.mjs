import { readFileSync } from "node:fs";
import * as p from "../../skills/xray/kit/parts.mjs";

const TALL = 300, DEEP = 62, WALL = 2.6, UNIT = TALL / 1490, TIGHT = 78;
const STROKES = {
  X: [[[250, 1300], [1270, 190]], [[1270, 1300], [860, 850]], [[660, 640], [250, 190]]],
  R: [[[260, 1330], [260, 170]], [[520, 1320], [800, 1305], [1010, 1180], [1075, 985], [1000, 790], [820, 670], [520, 650]], [[850, 470], [1060, 180]]],
  A: [[[650, 1300], [265, 170]], [[925, 1300], [1310, 170]], [[600, 385], [980, 385]]],
  Y: [[[240, 1310], [640, 640]], [[1175, 1310], [790, 640]], [[708, 520], [708, 170]]],
};
const inset = (loop, by) => {
  const area = loop.reduce((s, [x, y], i) => { const [a, b] = loop[(i + 1) % loop.length]; return s + x * b - a * y; }, 0), way = area > 0 ? 1 : -1;
  return loop.map((q, i) => { const a = loop[(i - 1 + loop.length) % loop.length], c = loop[(i + 1) % loop.length], e = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, m = e(a, q), n = e(q, c), x = m[0] + n[0], y = m[1] + n[1], l = Math.hypot(x, y) || 1, k = Math.min(1.8, 2 / l); return [q[0] + (x / l) * by * k * way, q[1] + (y / l) * by * k * way]; });
};
const along = (line, step) => { const out = []; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n; k++) out.push({ at: [a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, a[1] + ((b[1] - a[1]) * (k + 0.5)) / n], dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }); } return out; };

export function sign(file) {
  const { width, letters } = JSON.parse(readFileSync(file, "utf8")), M = new p.Model(), whole = (width - TIGHT * 3) * UNIT;
  const own = { face: M.part("face", "Face", "plastic"), can: M.part("can", "Letter can", "aluminium"), light: M.part("light", "Light modules", "pcb"), leads: M.part("leads", "Leads", "copper"), driver: M.part("driver", "Power supply", "steel"), fixings: M.part("fixings", "Fixings", "steel") };
  letters.forEach((L, n) => {
    const place = ([x, y]) => [(L.x - TIGHT * n + x) * UNIT - whole / 2, y * UNIT - TALL / 2], loops = L.loops.map((l) => l.map(place)), front = DEEP / 2, back = -DEEP / 2;
    const walls = loops.flatMap((l, i) => (i ? [inset(l, -WALL), l] : [l, inset(l, WALL)])), trims = loops.flatMap((l, i) => (i ? [inset(l, -7), l] : [l, inset(l, 7)]));
    const slab = (points, z, thickness, material, density = 1) => ({ kind: "outline", view: "top", points, smooth: false, z, thickness, material, density });
    M.add(slab(loops, front - 1.6, 3.2, "plastic"), own.face);
    M.add(slab(trims, front - 9, 11, "plastic"), own.face);
    M.add(slab(walls, -2, DEEP - 8, "aluminium"), own.can);
    M.add(slab(loops, back + 1, 2, "aluminium"), own.can);
    const within = (q, by) => { const hit = (loop) => { let odd = false; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) { const [a, b] = loop[i], [c, d] = loop[j]; if (b > q[1] !== d > q[1] && q[0] < a + ((q[1] - b) * (c - a)) / (d - b)) odd = !odd; } return odd; }, gap = Math.min(...loops.flatMap((loop) => loop.map((a, i) => { const b = loop[(i + 1) % loop.length], e = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * e[0] + (q[1] - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2 || 1))); return Math.hypot(q[0] - a[0] - e[0] * t, q[1] - a[1] - e[1] * t); }))); return hit(loops[0]) && !loops.slice(1).some(hit) && gap > by; };
    const core = L.ch === "R" ? place([260, 760]) : null, clear = (q) => !core || Math.abs(q[0] - core[0]) > 40 || Math.abs(q[1] - core[1]) > 106;
    const mods = STROKES[L.ch].map((line) => along(line.map(place), 58));
    for (const run of mods) {
      const lanes = [-17, 17].map((side) => run.map(({ at, dir }) => ({ at: [at[0] - dir[1] * side, at[1] + dir[0] * side], dir })).filter(({ at }) => within(at, 11) && clear(at)));
      for (const lane of lanes) {
        for (const { at: [x, y], dir } of lane) {
          const u = [dir[0], dir[1], 0], v = [-dir[1], dir[0], 0], z = back + 5, put = (a, b, h, size, material, density = 1, part = own.light) => M.add(p.box([x + u[0] * a + v[0] * b, y + u[1] * a + v[1] * b, z + h], size, material, { u, v, density }), part);
          put(0, 0, 0, [44, 13, 1.6], "pcb"); put(0, 0, 0.9, [40, 10, 0.12], "copper"); put(0, 0, 2, [47, 16, 5], "pvc", 0.5);
          for (const a of [-14, 0, 14]) { put(a, 0, 2, [5, 5, 1.6], "ceramic"); put(a, 0, 2.2, [2.6, 2.6, 0.7], "copper"); M.add(p.sphere([x + u[0] * a, y + u[1] * a, z + 4.6], 3.4, "glass", { density: 0.5 }), own.light); }
          for (const a of [-7, 7]) { put(a, 3.6, 1.3, [3.1, 1.6, 0.6], "ceramic"); for (const e of [-1.4, 1.4]) put(a + e, 3.6, 1.3, [0.5, 1.7, 0.7], "solder"); }
          for (const a of [-20.5, 20.5]) for (const b of [-3, 3]) M.add(p.sphere([x + u[0] * a + v[0] * b, y + u[1] * a + v[1] * b, z + 1.4], 1.3, "solder"), own.light);
        }
        for (let i = 0; i + 1 < lane.length; i++) for (const b of [-3, 3]) {
          if (Math.hypot(lane[i + 1].at[0] - lane[i].at[0], lane[i + 1].at[1] - lane[i].at[1]) > 90) continue;
          const A = lane[i], B = lane[i + 1], from = [A.at[0] + A.dir[0] * 21 - A.dir[1] * b, A.at[1] + A.dir[1] * 21 + A.dir[0] * b, back + 6.6], to = [B.at[0] - B.dir[0] * 21 - B.dir[1] * b, B.at[1] - B.dir[1] * 21 + B.dir[0] * b, back + 6.6];
          M.add(p.wire([from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, back + 12], to], 0.7, "copper", { sheath: { r: 1.5, material: "pvc" }, smooth: true }), own.leads);
        }
      }
      const ends = [run[0], run.at(-1)];
      for (const e of ends) for (const s of [-1, 1]) {
        const pull = e === ends[0] ? -38 : 38, c = [e.at[0] - e.dir[1] * s * 24 + e.dir[0] * pull, e.at[1] + e.dir[0] * s * 24 + e.dir[1] * pull];
        if (!within(c, 8)) continue;
        M.many(p.screw([c[0], c[1], back + 4], "z", { headR: 5.2, headH: 3.4, shankR: 2.6, length: 1, pitch: 0.9, drive: "hex" }), own.fixings);
        M.add(p.cyl([c[0], c[1], back - 9], "z", 2.6, 26, "steel"), own.fixings);
        for (let k = 0; k < 12; k++) M.add(p.tube([c[0], c[1], back - 20 + k * 1.9], "z", 3.1, 2.4, 0.8, "steel"), own.fixings);
      }
    }
    if (L.ch === "R") {
      const c = place([260, 760]), box = (dx, dy, dz, size, material, density = 1) => M.add(p.box([c[0] + dx, c[1] + dy, 4 + dz], size, material, { density }), own.driver);
      M.add(p.box([c[0], c[1], 4], [44, 168, 32], "aluminium", { hollow: 1.4 }), own.driver);
      box(0, 0, -11, [40, 160, 1.6], "pcb"); box(0, 14, -1, [27, 30, 18], "ferrite", 1.1); box(0, 14, -1, [30, 20, 21], "copper", 0.4);
      for (const [dx, dy, r, h] of [[-9, -42, 8, 22], [10, -44, 6, 18], [-10, 52, 6, 20], [9, 54, 5, 16]]) { M.add(p.cyl([c[0] + dx, c[1] + dy, -7 + h / 2], "z", r, h, "aluminium", { density: 1.6 }), own.driver); M.add(p.tube([c[0] + dx, c[1] + dy, -7 + h / 2], "z", r, r - 0.4, h, "aluminium", { density: 3 }), own.driver); }
      box(12, -14, -2, [3, 22, 16], "aluminium", 2); box(-14, -10, -4, [8, 10, 12], "copper", 0.7);
      for (let k = 0; k < 9; k++) box(-15 + (k % 3) * 14, -66 + Math.floor(k / 3) * 9, -9.4, [6, 3, 1.4], "ceramic");
      for (const dy of [-76, 76]) for (const dx of [-12, -4, 4, 12]) M.many(p.screw([c[0] + dx, c[1] + dy, -3], "z", { headR: 2.6, headH: 1.8, shankR: 1.4, length: 6, pitch: 0.7 }), own.driver);
    }
    const next = letters[n + 1];
    if (next) { const y = -TALL / 2 + 62, a = place([L.ch === "X" ? 1180 : L.ch === "R" ? 1040 : 1230, 0])[0], b = (next.x - TIGHT * (n + 1) + (next.ch === "R" ? 200 : next.ch === "A" ? 320 : 640)) * UNIT - whole / 2; for (const d of [-3, 3]) M.add(p.wire([[a, y + d, back + 10], [(a + b) / 2, y - 14 + d, back - 8], [b, y + d, back + 10]], 0.9, "copper", { sheath: { r: 2, material: "pvc" }, smooth: true }), own.leads); }
  });
  return { prims: M.prims, views: ["above"], kv: 70, energy: null };
}
