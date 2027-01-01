import earcut from "earcut";
import { MeshoptSimplifier } from "meshoptimizer";
import { beamHullSdf, beamOpenPoint } from "../../skills/xray/kit/beam.mjs";

export class Skin {
  constructor() { this.at = []; this.n = []; this.tag = []; this.index = []; this.caps = []; }
  vertex(p, n, tag) { this.at.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.tag.push(tag); return this.tag.length - 1; }
  tri(a, b, c) { this.index.push(a, b, c); }
}

const lift = (plane, u, v, w) => (plane === 0 ? [u, v, w] : plane === 1 ? [u, w, v] : [w, u, v]);
const area = (loop) => loop.reduce((s, [x, y], i) => { const [a, b] = loop[(i + 1) % loop.length]; return s + x * b - a * y; }, 0) / 2;

const within = (p, loop) => { let odd = false; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) { const [a, b] = loop[i], [c, d] = loop[j]; if (b > p[1] !== d > p[1] && p[0] < a + ((p[1] - b) * (c - a)) / (d - b)) odd = !odd; } return odd; };

export function prism(skin, face, tag, bevel) {
  const loops = face.sdf.loops.map((loop) => loop.filter((p, i) => { const q = loop[(i + 1) % loop.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; })).filter((l) => l.length > 2 && Math.abs(area(l)) > 1e-7);
  const nest = loops.map((l, i) => loops.map((o, j) => j).filter((j) => j !== i && within(l[0], loops[j])));
  loops.forEach((l, i) => { if (nest[i].length % 2 === 0) plate(skin, face, [l, ...loops.filter((o, j) => nest[j].length === nest[i].length + 1 && nest[j].includes(i))], tag, bevel); });
}

function plate(skin, face, loops, tag, bevel) {
  const turned = face.plane === 1 ? -1 : 1, lo = face.centre - face.half, hi = face.centre + face.half;
  const outerSign = Math.sign(area(loops[0])) || 1;
  const flat = loops.flat(), holes = [];
  let at = 0;
  loops.forEach((l, i) => { if (i) holes.push(at); at += l.length; });
  const tris = earcut(flat.flat(), holes.length ? holes : null);
  const across = Math.max(...flat.map((p) => p[0])) - Math.min(...flat.map((p) => p[0]));
  const b = Math.min(bevel ?? 0.3, face.half * 0.45, across * 0.06);
  const norms = loops.map((loop, li) => loop.map((p, i) => {
    const a = loop[(i - 1 + loop.length) % loop.length], c = loop[(i + 1) % loop.length], s = (Math.sign(area(loop)) || 1) * (li ? -1 : 1);
    const e = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [((r[1] - q[1]) / l) * s, (-(r[0] - q[0]) / l) * s]; };
    return [e(a, p), e(p, c)];
  }));
  const inset = loops.map((loop, li) => loop.map((p, i) => { const [m, k] = norms[li][i], x = m[0] + k[0], y = m[1] + k[1], l = Math.hypot(x, y) || 1, grow = Math.min(2, 2 / l); return [p[0] - (x / l) * b * grow, p[1] - (y / l) * b * grow]; }));
  for (const side of [-1, 1]) {
    const base = skin.tag.length;
    for (const p of inset.flat()) skin.vertex(lift(face.plane, p[0], p[1], side > 0 ? hi : lo), lift(face.plane, 0, 0, side), tag);
    for (let i = 0; i < tris.length; i += 3) { const [x, y, z] = [tris[i], tris[i + 1], tris[i + 2]], s2 = area([flat[x], flat[y], flat[z]]) > 0 ? 1 : -1; if (s2 * side * turned > 0) skin.tri(base + x, base + y, base + z); else skin.tri(base + x, base + z, base + y); }
    skin.caps.push({ first: base, count: skin.tag.length - base, tris: tris.slice(), n: lift(face.plane, 0, 0, side) });
  }
  loops.forEach((loop, li) => {
    const n = loop.length, way = (Math.sign(area(loop)) || 1) * turned * (li ? -1 : 1);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, e = norms[li][i][1], prev = norms[li][i][0], next = norms[li][j][1];
      const blend = (m) => { const d = m[0] * e[0] + m[1] * e[1]; if (d < 0.8) return e; const x = m[0] + e[0], y = m[1] + e[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
      const na = blend(prev), nb = blend(next), ring = [[inset[li], lo, -1], [loop, lo + b, 0], [loop, hi - b, 0], [inset[li], hi, 1]];
      for (let r = 0; r < 3; r++) {
        const [pa, za, ta] = ring[r], [pb, zb, tb] = ring[r + 1], tilt = (m, t) => { const k = t * 0.7, l = Math.hypot(1, k); return lift(face.plane, m[0] / l, m[1] / l, k / l); };
        const q = [skin.vertex(lift(face.plane, ...pa[i], za), tilt(na, ta), tag), skin.vertex(lift(face.plane, ...pa[j], za), tilt(nb, ta), tag), skin.vertex(lift(face.plane, ...pb[j], zb), tilt(nb, tb), tag), skin.vertex(lift(face.plane, ...pb[i], zb), tilt(na, tb), tag)];
        if (way > 0) { skin.tri(q[0], q[1], q[2]); skin.tri(q[0], q[2], q[3]); } else { skin.tri(q[0], q[2], q[1]); skin.tri(q[0], q[3], q[2]); }
      }
    }
  });
  void outerSign;
}

export async function hollow(skin, hull, tag, { target = 9000, step, field: own, crisp = false } = {}) {
  await MeshoptSimplifier.ready;
  const lo = hull.tight.min, hi = hull.tight.max, span = hi.map((v, k) => v - lo[k]);
  const relief = hull.faces.some((f) => f.kind), s = step ?? Math.max(Math.min(hull.wall * 0.42, Math.max(...span) / 150), Math.max(...span) / 330), dims = span.map((v) => Math.ceil(v / s) + 5), o = lo.map((v, k) => (v + hi[k]) / 2 - ((dims[k] - 1) * s) / 2);
  const field = own ?? ((p) => { const h = beamHullSdf(hull, p); if (!(hull.wall > 0) || h > 2 * s) return h; return Math.max(h, -(beamHullSdf(hull, beamOpenPoint(hull, p), true) + hull.wall)); });
  const [nx, ny, nz] = dims, grid = new Float32Array(nx * ny * nz), id = (x, y, z) => (z * ny + y) * nx + x;
  const B = 5, reach = B * s * 0.95;
  for (let z0 = 0; z0 < nz; z0 += B) for (let y0 = 0; y0 < ny; y0 += B) for (let x0 = 0; x0 < nx; x0 += B) {
    const mid = field([o[0] + (x0 + 2) * s, o[1] + (y0 + 2) * s, o[2] + (z0 + 2) * s]), skip = Math.abs(mid) > reach;
    for (let z = z0; z < Math.min(nz, z0 + B); z++) for (let y = y0; y < Math.min(ny, y0 + B); y++) for (let x = x0; x < Math.min(nx, x0 + B); x++) grid[id(x, y, z)] = skip ? mid : field([o[0] + x * s, o[1] + y * s, o[2] + z * s]);
  }
  const cell = new Map(), at = [], index = [];
  const corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const g = corner.map(([a, b, c]) => grid[id(x + a, y + b, z + c)]);
    if (g.every((v) => v < 0) || g.every((v) => v >= 0)) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of edges) if (g[a] < 0 !== g[b] < 0) { const t = g[a] / (g[a] - g[b]); sx += corner[a][0] + (corner[b][0] - corner[a][0]) * t; sy += corner[a][1] + (corner[b][1] - corner[a][1]) * t; sz += corner[a][2] + (corner[b][2] - corner[a][2]) * t; n++; }
    cell.set(id(x, y, z), at.length / 3);
    at.push(o[0] + (x + sx / n) * s, o[1] + (y + sy / n) * s, o[2] + (z + sz / n) * s);
  }
  const quad = (a, b, c, d, flip) => { if (a === undefined || b === undefined || c === undefined || d === undefined) return; if (flip) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const v = grid[id(x, y, z)] < 0;
    if (v !== grid[id(x + 1, y, z)] < 0) quad(cell.get(id(x, y - 1, z - 1)), cell.get(id(x, y, z - 1)), cell.get(id(x, y, z)), cell.get(id(x, y - 1, z)), !v);
    if (v !== grid[id(x, y + 1, z)] < 0) quad(cell.get(id(x - 1, y, z - 1)), cell.get(id(x - 1, y, z)), cell.get(id(x, y, z)), cell.get(id(x, y, z - 1)), !v);
    if (v !== grid[id(x, y, z + 1)] < 0) quad(cell.get(id(x - 1, y - 1, z)), cell.get(id(x, y - 1, z)), cell.get(id(x, y, z)), cell.get(id(x - 1, y, z)), !v);
  }
  if (relief) {
    const near = Array.from({ length: at.length / 3 }, () => new Set());
    for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) { near[index[i + k]].add(index[i + ((k + 1) % 3)]); near[index[i + ((k + 1) % 3)]].add(index[i + k]); }
    for (let round = 0; round < 28; round++) {
      const pull = round % 2 ? -0.52 : 0.5, next = at.slice();
      for (let i = 0; i < near.length; i++) { const n = near[i].size; if (!n) continue; let x = 0, y = 0, z = 0; for (const j of near[i]) { x += at[j * 3]; y += at[j * 3 + 1]; z += at[j * 3 + 2]; } next[i * 3] += (x / n - at[i * 3]) * pull; next[i * 3 + 1] += (y / n - at[i * 3 + 1]) * pull; next[i * 3 + 2] += (z / n - at[i * 3 + 2]) * pull; }
      for (let i = 0; i < at.length; i++) at[i] = next[i];
    }
  }
  let places = new Float32Array(at), kept = MeshoptSimplifier.simplify(new Uint32Array(index), places, 3, Math.min(index.length, target * 3), crisp ? 0.00025 : 0.0007, [])[0];
  const limit = Math.max(...span) / 15;
  for (let round = 0; round < 3; round++) {
    const more = [...places], mids = new Map(), out = [], long = (a, b) => Math.hypot(places[a * 3] - places[b * 3], places[a * 3 + 1] - places[b * 3 + 1], places[a * 3 + 2] - places[b * 3 + 2]) > limit;
    const half = (a, b) => { const key = a < b ? `${a},${b}` : `${b},${a}`; if (!mids.has(key)) { mids.set(key, more.length / 3); for (let k = 0; k < 3; k++) more.push((places[a * 3 + k] + places[b * 3 + k]) / 2); } return mids.get(key); };
    for (let i = 0; i < kept.length; i += 3) {
      const t = [kept[i], kept[i + 1], kept[i + 2]], cut = [0, 1, 2].map((k) => long(t[k], t[(k + 1) % 3])), n = cut.filter(Boolean).length;
      if (!n) { out.push(...t); continue; }
      if (n === 3) { const [m, p, q] = [half(t[0], t[1]), half(t[1], t[2]), half(t[2], t[0])]; out.push(t[0], m, q, m, t[1], p, q, p, t[2], m, p, q); continue; }
      const s = n === 1 ? cut.indexOf(true) : (cut.indexOf(false) + 1) % 3, [a, b, c] = [t[s], t[(s + 1) % 3], t[(s + 2) % 3]], m = half(a, b);
      if (n === 1) out.push(a, m, c, m, b, c); else { const p = half(b, c); out.push(m, b, p, a, m, p, a, p, c); }
    }
    if (!mids.size) break;
    places = new Float32Array(more); kept = new Uint32Array(out);
  }
  const slope = (p) => { const e = s * (crisp ? 0.45 : relief ? 2.4 : 1.1), g = [0, 1, 2].map((k) => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return field(a) - field(b); }), l = Math.hypot(...g) || 1; return g.map((v) => v / l); };
  const made = new Map(), put = (i, face) => {
    const p = [places[i * 3], places[i * 3 + 1], places[i * 3 + 2]];
    if (!made.has(i)) made.set(i, slope(p));
    const n = made.get(i), d = n[0] * face[0] + n[1] * face[1] + n[2] * face[2];
    return skin.vertex(p, d < 0.6 ? face : n, tag);
  };
  const shared = new Map();
  for (let i = 0; i < kept.length; i += 3) {
    const p = [0, 1, 2].map((k) => { const j = kept[i + k] * 3; return [places[j], places[j + 1], places[j + 2]]; });
    const a = p[1].map((v, k) => v - p[0][k]), b = p[2].map((v, k) => v - p[0][k]), c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...c);
    if (l < 1e-9) continue;
    const face = c.map((v) => v / l), out = [0, 1, 2].map((k) => { const j = kept[i + k], n = made.get(j) ?? (made.set(j, slope(p[k])), made.get(j)), sharp = n[0] * face[0] + n[1] * face[1] + n[2] * face[2] < 0.6; if (sharp) return put(j, face); if (!shared.has(j)) shared.set(j, skin.vertex(p[k], n, tag)); return shared.get(j); });
    skin.tri(...out);
  }
  return { grid: dims, raw: index.length / 3, kept: kept.length / 3 };
}
