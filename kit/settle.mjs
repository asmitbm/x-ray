import { beamInstanceBounds, beamPrepare } from "./beam.mjs";
import { sdfAt } from "./solids.mjs";
import { muOf } from "./xray-kit.mjs";

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const key = (a, b, c) => (a + 4096) * 67108864 + (b + 4096) * 8192 + (c + 4096);

export class Field {
  constructor({ cell = 60 } = {}) { this.cell = cell; this.items = []; this.grid = new Map(); this.rings = new Map(); this.stamp = []; this.turn = 0; }
  put(map, k, v) { const l = map.get(k); if (l) l.push(v); else map.set(k, [v]); }
  file(item, lo, hi) { const c = this.cell, n = this.items.push(item) - 1; this.stamp.push(0); for (let x = Math.floor(lo[0] / c); x <= Math.floor(hi[0] / c); x++) for (let y = Math.floor(lo[1] / c); y <= Math.floor(hi[1] / c); y++) for (let z = Math.floor(lo[2] / c); z <= Math.floor(hi[2] / c); z++) this.put(this.grid, key(x, y, z), n); }
  solids(prims) {
    const { instances: inst, count, parts } = beamPrepare(prims, muOf), c = this.cell;
    for (let n = 0; n < count; n++) {
      const i = n * 20, type = inst[i]; if (!(inst[i + 1] > 0)) continue;
      const item = { inst, i, tag: parts[inst[i + 2] - 1] };
      if ((type === 2 || type === 5) && Math.abs(inst[i + 8]) > 0.9999 && Math.hypot(inst[i + 5], inst[i + 6]) < 0.5) {
        const h = inst[i + 14], outer = type === 5 ? Math.max(inst[i + 12], inst[i + 13]) : inst[i + 12], inner = Math.max(0, type === 5 ? Math.min(inst[i + 16], inst[i + 17]) : inst[i + 13]), id = this.items.push(item) - 1; this.stamp.push(0);
        for (let x = Math.floor((inst[i + 4] - h) / c); x <= Math.floor((inst[i + 4] + h) / c); x++) for (let r = Math.floor(inner / c); r <= Math.floor(outer / c); r++) this.put(this.rings, x * 1000 + r, id);
      } else { const b = beamInstanceBounds(inst, i); this.file(item, b.min, b.max); }
    }
    return this;
  }
  tube(line, r, tag) { for (let k = 0; k + 1 < line.length; k++) { const a = line[k], b = line[k + 1]; this.file({ a, b, r, tag }, [0, 1, 2].map((n) => Math.min(a[n], b[n]) - r), [0, 1, 2].map((n) => Math.max(a[n], b[n]) + r)); } return this; }
  away(item, p) {
    if (item.inst) return sdfAt(item.inst, item.i, p[0], p[1], p[2]);
    const { a, b, r } = item, x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], u = p[0] - a[0], v = p[1] - a[1], w = p[2] - a[2], t = Math.max(0, Math.min(1, (u * x + v * y + w * z) / (x * x + y * y + z * z || 1)));
    return Math.sqrt((u - x * t) ** 2 + (v - y * t) ** 2 + (w - z * t) ** 2) - r;
  }
  near(p, reach, skip = null) {
    const c = this.cell, turn = ++this.turn, out = [], look = (list) => { if (list) for (const n of list) { if (this.stamp[n] === turn) continue; this.stamp[n] = turn; const item = this.items[n]; if (skip && skip.has(item.tag)) continue; if (this.away(item, p) < reach) out.push(item); } };
    const lo = p.map((v) => Math.floor((v - reach) / c)), hi = p.map((v) => Math.floor((v + reach) / c));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) look(this.grid.get(key(x, y, z)));
    const r = Math.hypot(p[1], p[2]);
    for (let x = lo[0]; x <= hi[0]; x++) for (let q = Math.max(0, Math.floor((r - reach) / c)); q <= Math.floor((r + reach) / c); q++) look(this.rings.get(x * 1000 + q));
    return out;
  }
  gap(p, reach, skip = null, list = this.near(p, reach, skip)) { let best = reach, tag = null; for (const item of list) { const d = this.away(item, p); if (d < best) { best = d; tag = item.tag; } } return { gap: best, tag }; }
}

export function spaced(line, step) {
  const at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + len(sub(line[i], line[i - 1])));
  const whole = at.at(-1), n = Math.max(2, Math.round(whole / step)), out = []; let k = 1;
  for (let i = 0; i <= n; i++) { const s = (whole * i) / n; while (k < line.length - 1 && at[k] < s) k++; out.push(add(line[k - 1], mul(sub(line[k], line[k - 1]), (s - at[k - 1]) / (at[k] - at[k - 1] || 1)))); }
  return out;
}

export function thin(line, tol) {
  const keep = new Uint8Array(line.length), stack = [[0, line.length - 1]]; keep[0] = keep[line.length - 1] = 1;
  while (stack.length) { const [a, b] = stack.pop(); if (b - a < 2) continue; const d = sub(line[b], line[a]), l = dot(d, d) || 1; let far = 0, at = -1; for (let i = a + 1; i < b; i++) { const q = sub(line[i], line[a]), t = Math.max(0, Math.min(1, dot(q, d) / l)), e = len(sub(q, mul(d, t))); if (e > far) { far = e; at = i; } } if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]); } }
  return line.filter((_, i) => keep[i]);
}

export function seatEnds(field, line, r, { deep = 2, reach = 120, skip = null, fixed = [] } = {}) {
  const solid = (p, list) => { let best = r + 40; for (const item of list) if (item.inst) best = Math.min(best, field.away(item, p)); return best; };
  for (const flip of [false, true]) {
    if (fixed.includes(flip ? 1 : 0)) continue;
    const run = spaced(flip ? line.slice().reverse() : line, 2), most = Math.min(run.length - 2, Math.round(reach / 2), Math.floor(run.length * 0.4)), list = field.near(run[0], reach + r + 42, skip); let cut = 0, best = -Infinity;
    for (let i = 0; i <= most; i++) { const g = solid(run[i], list); if (g > best) { best = g; cut = i; } if (g >= r - deep) break; }
    const kept = run.slice(cut); line = flip ? kept.reverse() : kept;
  }
  return line;
}

export function reachEnds(field, line, r, { reach = 260, touch = 0.5, skip = null, fixed = [] } = {}) {
  for (const end of [0, 1]) {
    if (fixed.includes(end)) continue;
    const p = line[end ? line.length - 1 : 0]; let best = Infinity, item = null; for (const q of field.near(p, reach, skip)) { if (!q.inst) continue; const d = field.away(q, p); if (d < best) { best = d; item = q; } }
    if (!item || best <= r + touch) continue;
    const e = 0.5, g = unit([0, 1, 2].map((k) => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return field.away(item, a) - field.away(item, b); })), to = add(p, mul(g, -(best - r + 1.5)));
    line = end ? [...line, to] : [to, ...line];
  }
  return line;
}

export function settleRun(field, line, { r, gap = 1.5, step = 14, up = 36, down = 36, side = 30, rise = 3, slide = 7.5, free = Math.max(60, r * 1.6 + 20), skip = null, lid = null, outward = (p) => unit([0, p[1], p[2]]) }) {
  const over = (p) => (lid ? lid(p, r) : -1e9);
  const pts = spaced(line, step), n = pts.length, ups = Math.round(up / rise), downs = Math.round(down / rise), sides = Math.round(side / slide), H = ups + downs + 1, S = sides * 2 + 1, K = H * S, real = len(sub(pts[1], pts[0])) || step, far = Math.hypot(Math.max(up, down), side);
  const frames = pts.map((p, i) => { const t = unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), o = outward(p); let a = sub(o, mul(t, dot(o, t))); if (len(a) < 0.25) a = sub([1, 0, 0], mul(t, t[0])); a = unit(a); return [a, cross(t, a)]; });
  for (let i = 1; i < n; i++) if (dot(frames[i][0], frames[i - 1][0]) < 0) frames[i] = frames[i].map((v) => mul(v, -1));
  const spot = (i, k) => { const h = (Math.floor(k / S) - downs) * rise, s = ((k % S) - sides) * slide; return add(pts[i], add(mul(frames[i][0], h), mul(frames[i][1], s))); };
  const from = new Int32Array(n * K), here = new Float64Array(K), home = downs * S + sides, plain = Float64Array.from({ length: K }, (_, k) => Math.abs((Math.floor(k / S) - downs) * rise) * 0.02 + Math.abs(((k % S) - sides) * slide) * 0.012); let last = new Float64Array(K), next = new Float64Array(K), before = 0;
  const live = new Uint8Array(n), wide = Math.max(Math.ceil(Math.max(ups, downs) / 3), sides) + 3;
  for (let i = 0; i < n; i++) { if (Math.min(i, n - 1 - i) * real < free) continue; const g = field.gap(pts[i], r + gap, skip).gap, o = over(pts[i]); before = Math.max(before, r - g, o); if (g < r + gap || o > 0) for (let j = Math.max(0, i - wide); j <= Math.min(n - 1, i + wide); j++) live[j] = 1; }
  if (!live.includes(1)) return { line: pts, before, after: 0, moved: 0, at: null, hit: null };
  for (let i = 0; i < n; i++) {
    if (!live[i]) { let best = Infinity, pick = home; if (i) for (let da = -3; da <= 3; da++) for (let db = -1; db <= 1; db++) { const c = downs + da, d = sides + db; if (c < 0 || d < 0 || c >= H || d >= S) continue; const v = last[c * S + d] + da * da * 0.5 + db * db * 1.6; if (v < best) { best = v; pick = c * S + d; } } next.fill(1e9); next[home] = i ? best : 0; from[i * K + home] = pick; [last, next] = [next, last]; continue; }
    const end = Math.min(i, n - 1 - i) * real, loose = end < free ? 0.02 + 0.3 * (end / free) : 1, list = field.near(pts[i], far + r + gap, skip);
    for (let k = 0; k < K; k++) { here[k] = plain[k] + (end < 1 && k !== home ? 1e6 : 0); if (!list.length && !lid) continue; const at = spot(i, k), into = Math.max(over(at), list.length ? r + gap - field.gap(at, r + gap, null, list).gap : 0); if (into > 0) here[k] += (into * into * 0.6 + into * 3) * loose; }
    if (!i) { last.set(here); continue; }
    for (let a = 0; a < H; a++) for (let b = 0; b < S; b++) {
      let best = Infinity, pick = 0;
      for (let da = -3; da <= 3; da++) { const c = a + da; if (c < 0 || c >= H) continue; for (let db = -1; db <= 1; db++) { const d = b + db; if (d < 0 || d >= S) continue; const v = last[c * S + d] + da * da * 0.5 + db * db * 1.6; if (v < best) { best = v; pick = c * S + d; } } }
      next[a * S + b] = best + here[a * S + b]; from[i * K + a * S + b] = pick;
    }
    [last, next] = [next, last];
  }
  let k = home; const path = new Array(n); for (let i = n - 1; i >= 0; i--) { path[i] = k; k = from[i * K + k]; }
  let out = path.map((q, i) => spot(i, q));
  for (let pass = 0; pass < 2; pass++) out = out.map((p, i) => (i && i < n - 1 ? add(mul(p, 0.5), mul(add(out[i - 1], out[i + 1]), 0.25)) : p));
  let after = 0, moved = 0, at = null, hit = null;
  out.forEach((p, i) => { moved = Math.max(moved, len(sub(p, pts[i]))); if (Math.min(i, n - 1 - i) * real < free) return; const g = field.gap(p, r + gap, skip), o = over(p); if (Math.max(o, r - g.gap) > after) { after = Math.max(o, r - g.gap); at = p; hit = o > r - g.gap ? "the ceiling" : g.tag; } });
  return { line: out, before, after, moved, at, hit };
}
