import { compute, draw, effect, frame, init, sampler, storage, surface, target, texture } from "vgpu";
import SHADERS from "xray:shaders";

const RAYS = 4;
const GRID = 64;
const SHELL_MOTES = 8192;
const ADD = { color: { src: "one", dst: "one" }, alpha: { src: "one", dst: "one" } };
const KEY = [-0.52, -0.7, -0.44];

export async function supported() {
  try {
    if (!globalThis.navigator?.gpu) return null;
    const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
    if (!adapter || adapter.info?.isFallbackAdapter) return null;
    const l = adapter.limits;
    if (l.maxStorageBuffersPerShaderStage < 6 || (l.maxStorageBuffersInVertexStage ?? 4) < 2) return null;
    return adapter;
  } catch { return null; }
}

function tower(f, wall) {
  const n = f.sdf.resolution, g = f.sdf.data, [, , bw, bh] = f.sdf.box, s = f.kind === 1 || f.kind === 3 ? 1 : -1, skin = f.kind < 3 ? wall : 0, out = new Float32Array(43680), M = 128;
  let hi = new Float32Array(M * M).fill(-1e9), lo = new Float32Array(M * M).fill(1e9);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const q = j * n + i, h = g[q] * s;
    let low = h;
    if (skin) { const l = i ? g[q] - g[q - 1] : 0, r = i < n - 1 ? g[q + 1] - g[q] : 0, d = j ? g[q] - g[q - n] : 0, u = j < n - 1 ? g[q + n] - g[q] : 0; low = h - skin * Math.hypot(1, (Math.max(Math.abs(l), Math.abs(r)) * n) / bw, (Math.max(Math.abs(d), Math.abs(u)) * n) / bh); }
    const a0 = Math.max(0, Math.floor(((i - 1.5) / n) * M)), a1 = Math.min(M - 1, Math.floor(((i + 2.5) / n) * M)), b0 = Math.max(0, Math.floor(((j - 1.5) / n) * M)), b1 = Math.min(M - 1, Math.floor(((j + 2.5) / n) * M));
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const c = b * M + a; if (h > hi[c]) hi[c] = h; if (low < lo[c]) lo[c] = low; }
  }
  for (let m = M; m >= 4; m /= 2) {
    const at = (m * m - 16) / 3;
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
      let top = -1e9, floor = 1e9;
      for (let b = Math.max(0, j - 1); b <= Math.min(m - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(m - 1, i + 1); a++) { const c = b * m + a; if (hi[c] > top) top = hi[c]; if (lo[c] < floor) floor = lo[c]; }
      out[at + j * m + i] = top;
      out[21840 + at + j * m + i] = floor;
    }
    const w = m / 2, up = new Float32Array(w * w), down = new Float32Array(w * w);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const c = 2 * j * m + 2 * i; up[j * w + i] = Math.max(hi[c], hi[c + 1], hi[c + m], hi[c + m + 1]); down[j * w + i] = Math.min(lo[c], lo[c + 1], lo[c + m], lo[c + m + 1]); }
    hi = up; lo = down;
  }
  return out;
}
function scatterPoints(prepared, kit, budget = 90000) {
  const inst = prepared.instances, n = prepared.count, vol = new Float64Array(n);
  let total = 0;
  for (let k = 0; k < n; k++) {
    const i = k * 20, t = inst[i], r = inst[i + 12];
    let v = 0;
    if (t === 0) v = (4 / 3) * Math.PI * inst[i + 7] ** 3;
    else if (t === 1) v = Math.PI * (r * r - inst[i + 13] ** 2) * Math.hypot(inst[i + 8] - inst[i + 4], inst[i + 9] - inst[i + 5], inst[i + 10] - inst[i + 6]);
    else if (t === 2) v = Math.PI * (r * r - inst[i + 13] ** 2) * 2 * inst[i + 14];
    else if (t === 3) v = 8 * inst[i + 16] * inst[i + 17] * inst[i + 18];
    else if (t === 5) { const r1 = inst[i + 13], q0 = inst[i + 16], q1 = inst[i + 17]; v = (inst[i + 15] * 2 * inst[i + 14] * (r * r + r * r1 + r1 * r1 - q0 * q0 - q0 * q1 - q1 * q1)) / 3; }
    else v = Math.PI * r * r * (inst[i + 13] + inst[i + 14]) * 0.5;
    vol[k] = Math.max(v, 1e-9);
    total += Math.sqrt(vol[k]);
  }
  const share = Float64Array.from(vol, (v) => 1 + Math.round((budget * Math.sqrt(v)) / Math.max(total, 1e-9)));
  const out = new Float32Array(Math.max(1, share.reduce((a, b) => a + b, 0)) * 8);
  let seed = 9, at = 0;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let k = 0; k < n; k++) {
    const i = k * 20, t = inst[i], mu = inst[i + 1], photo = inst[i + 11] % 1, m = (mu * vol[k]) / share[k], r = inst[i + 12];
    const c = [inst[i + 4], inst[i + 5], inst[i + 6]], a = [inst[i + 8], inst[i + 9], inst[i + 10]];
    let axis = a, half = inst[i + 14], mid = c, p = null, q = null;
    if (t === 1) {
      const d = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], l = Math.hypot(...d) || 1;
      axis = d.map((v) => v / l); half = l / 2; mid = [0, 1, 2].map((j) => (a[j] + c[j]) / 2);
    } else if (t === 4) half = (inst[i + 13] + inst[i + 14]) / 4;
    if (t === 5) { p = kit.beamArcDir(axis, 0); q = kit.beamArcDir(axis, Math.PI / 2); }
    if (t === 1 || t === 2 || t === 4) {
      const s = Math.abs(axis[2]) < 0.9 ? [axis[1], -axis[0], 0] : [0, axis[2], -axis[1]], l = Math.hypot(...s) || 1;
      p = s.map((v) => v / l);
      q = [axis[1] * p[2] - axis[2] * p[1], axis[2] * p[0] - axis[0] * p[2], axis[0] * p[1] - axis[1] * p[0]];
    }
    const v = [inst[i + 12], inst[i + 13], inst[i + 14]], w = t === 3 ? [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]] : null;
    for (let j = 0; j < share[k]; j++) {
      let x, y, z;
      if (t === 0) {
        const u = 2 * rnd() - 1, th = rnd() * 6.283185, R = inst[i + 7] * Math.cbrt(rnd()), s = Math.sqrt(1 - u * u);
        x = c[0] + R * s * Math.cos(th); y = c[1] + R * s * Math.sin(th); z = c[2] + R * u;
      } else if (t === 3) {
        const h0 = (2 * rnd() - 1) * inst[i + 16], h1 = (2 * rnd() - 1) * inst[i + 17], h2 = (2 * rnd() - 1) * inst[i + 18];
        x = c[0] + a[0] * h0 + v[0] * h1 + w[0] * h2; y = c[1] + a[1] * h0 + v[1] * h1 + w[1] * h2; z = c[2] + a[2] * h0 + v[2] * h1 + w[2] * h2;
      } else if (t === 5) {
        const f = rnd(), out = r + (inst[i + 13] - r) * f, inn = inst[i + 16] + (inst[i + 17] - inst[i + 16]) * f, R = Math.sqrt(inn * inn + rnd() * (out * out - inn * inn)), th = inst[i + 7] + (2 * rnd() - 1) * inst[i + 15], s = (2 * f - 1) * half, A = R * Math.cos(th), B = R * Math.sin(th);
        x = c[0] + axis[0] * s + p[0] * A + q[0] * B; y = c[1] + axis[1] * s + p[1] * A + q[1] * B; z = c[2] + axis[2] * s + p[2] * A + q[2] * B;
      } else {
        const inner = t === 4 ? 0 : inst[i + 13], R = Math.sqrt(inner * inner + rnd() * (r * r - inner * inner)), th = rnd() * 6.283185, s = (2 * rnd() - 1) * half, A = R * Math.cos(th), B = R * Math.sin(th);
        x = mid[0] + axis[0] * s + p[0] * A + q[0] * B; y = mid[1] + axis[1] * s + p[1] * A + q[1] * B; z = mid[2] + axis[2] * s + p[2] * A + q[2] * B;
      }
      out[at++] = x; out[at++] = y; out[at++] = z; out[at++] = inst[i + 2];
      out[at++] = m * photo; out[at++] = m * (1 - photo); at += 2;
    }
  }
  return out;
}

function weld(inst, first, count, { beamFold, beamTilt }) {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], on = (p, d, s) => [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s], less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const boxes = new Array(count), read = (n) => {
    if (boxes[n]) return boxes[n];
    const i = (first + n) * 20, get = (o) => [inst[i + o], inst[i + o + 1], inst[i + o + 2]], u = get(8), v = get(12);
    return (boxes[n] = { i, c: get(4), axes: [u, v, cross(u, v)], half: get(16), run: -1, ends: [null, null] });
  };
  const like = (a, b, by = 0.03) => Math.abs(a - b) <= by * Math.max(a, b);
  const join = (A, B, bent) => {
    const apart = less(B.c, A.c), gap = Math.hypot(...apart);
    if (gap < 1e-6 || gap > (Math.hypot(...A.half) + Math.hypot(...B.half)) * 1.05) return false;
    for (let a = 0; a < 3; a++) {
      if (A.run >= 0 && A.run !== a) continue;
      const way = dot(apart, A.axes[a]), sa = way > 0 ? 1 : 0, ha = A.half[a];
      if (A.ends[sa] || Math.abs(way) < ha * 0.5 || ha < 1.01 * Math.min(A.half[(a + 1) % 3], A.half[(a + 2) % 3])) continue;
      const ua = A.axes[a], ka = sa ? ha : -ha, wide = 3.5 * Math.max(A.half[(a + 1) % 3], A.half[(a + 2) % 3]);
      let da = null;
      for (let b = 0; b < 3; b++) {
        if (B.run >= 0 && B.run !== b) continue;
        const ub = B.axes[b], lean = dot(ub, ua) * (sa ? 1 : -1), straight = Math.abs(lean) > 0.9999995;
        if (straight === bent) continue;
        const sb = lean > 0 ? 0 : 1, hb = B.half[b], kb = sb ? hb : -hb, ex = apart[0] + ub[0] * kb - ua[0] * ka, ey = apart[1] + ub[1] * kb - ua[1] * ka, ez = apart[2] + ub[2] * kb - ua[2] * ka;
        if (ex * ex + ey * ey + ez * ez > wide * wide && (bent || ex * ex + ey * ey + ez * ez > 4 * ha * ha)) continue;
        if (Math.abs(lean) < 0.55 || B.ends[sb] || hb < 1.01 * Math.min(B.half[(b + 1) % 3], B.half[(b + 2) % 3])) continue;
        da ??= ua.map((c) => (sa ? c : -c));
        const db = ub.map((c) => (lean > 0 ? c : -c)), bend = cross(da, db), turn = Math.hypot(...bend), mine = [(a + 1) % 3, (a + 2) % 3], theirs = [(b + 1) % 3, (b + 2) % 3];
        let deep = 0, flat = Infinity, slip = 0;
        if (bent) {
          const pin = bend.map((c) => c / turn), p = mine.find((k) => Math.abs(dot(A.axes[k], pin)) > 0.998), q = theirs.find((k) => Math.abs(dot(B.axes[k], pin)) > 0.998);
          if (p === undefined || q === undefined || !like(A.half[p], B.half[q], 0.3)) continue;
          const p2 = mine.find((k) => k !== p), q2 = theirs.find((k) => k !== q);
          if (!like(A.half[p2], B.half[q2])) continue;
          deep = A.half[p2]; flat = Math.min(A.half[p], deep); slip = 0.25 * Math.min(A.half[p], B.half[q]);
        } else {
          const p = mine[0], q = theirs.find((k) => Math.abs(dot(B.axes[k], A.axes[p])) > 0.998);
          if (q === undefined || !like(A.half[p], B.half[q]) || !like(A.half[mine[1]], B.half[theirs.find((k) => k !== q)])) continue;
          deep = flat = Math.min(A.half[mine[0]], A.half[mine[1]]); slip = flat * 0.15;
        }
        let s, t;
        if (bent) { const k = dot(da, db), x = dot(apart, da), y = dot(apart, db), d = 1 - k * k; s = (x - k * y) / d; t = (k * x - y) / d; }
        else { const x = dot(apart, da); s = (ha + x - hb) / 2; t = s - x; }
        const pa = on(A.c, da, s), pb = on(B.c, db, t);
        if (Math.hypot(...less(pa, pb)) > slip + 1e-5) continue;
        const spareA = ha - s, spareB = hb + t, most = bent ? deep * 1.7 : Math.min(ha, hb) * 0.9, least = bent ? -deep * Math.min(1, turn) * 0.6 - flat * 0.05 : -flat * 0.05;
        if (spareA > most || spareB > most || spareA < least || spareB < least || s < ha * 0.2 || t > -hb * 0.2) continue;
        const fold = beamFold(da, db), at = pa.map((c, k) => (c + pb[k]) / 2);
        const tilt = (box, r) => { const u = box.axes[r], k = dot(fold, u) > 0 ? fold : fold.map((c) => -c); return beamTilt(k, u, box.axes[(r + 1) % 3]); }, ta = tilt(A, a), tb = tilt(B, b);
        if (!ta || !tb) continue;
        A.run = a; A.ends[sa] = { at, tilt: ta }; B.run = b; B.ends[sb] = { at, tilt: tb };
        return true;
      }
    }
    return false;
  };
  const fit = (n) => { const i = (first + n) * 20; return inst[i + 1] > 0 && inst[i + 19] <= 0.001 && inst[i + 7] === 0 && inst[i + 15] === 0; };
  const near = new Float32Array(count * 6), kin = new Int32Array(count), kinds = new Map();
  for (let n = 0, was = -1; n < count; n++) {
    const i = (first + n) * 20, x = inst[i + 16], y = inst[i + 17], z = inst[i + 18], thin = Math.min(x, y, z), b = n * 6;
    if (fit(n)) {
      if (was >= 0 && inst[was + 2] === inst[i + 2] && inst[was + 1] === inst[i + 1] && inst[was + 11] === inst[i + 11]) kin[n] = kin[was / 20 - first];
      else { const key = `${inst[i + 2]} ${inst[i + 1]} ${inst[i + 11]}`; if (!kinds.has(key)) kinds.set(key, kinds.size + 1); kin[n] = kinds.get(key); }
      was = i;
    }
    near[b] = inst[i + 4]; near[b + 1] = inst[i + 5]; near[b + 2] = inst[i + 6]; near[b + 3] = Math.sqrt(x * x + y * y + z * z) * 1.05; near[b + 4] = thin; near[b + 5] = x + y + z - thin - Math.max(x, y, z);
  }
  let joints = 0;
  let pairs = new Int32Array(4096), many = 0;
  for (let n = 0; n < count; n++) {
    if (!kin[n]) continue;
    const a = n * 6, x = near[a], y = near[a + 1], z = near[a + 2], far = near[a + 3], thin = near[a + 4], wide = near[a + 5];
    for (let m = n + 1, last = Math.min(count, n + 97); m < last; m++) {
      if (kin[m] !== kin[n]) continue;
      const b = m * 6, dx = near[b] - x, dy = near[b + 1] - y, dz = near[b + 2] - z, reach = far + near[b + 3];
      if (dx * dx + dy * dy + dz * dz > reach * reach) continue;
      const t = near[b + 4] / thin, w = near[b + 5] / wide;
      if (t < 0.69 || t > 1.45 || ((t < 0.96 || t > 1.04) && (w < 0.96 || w > 1.04) && Math.abs(near[b + 4] - wide) > 0.04 * wide && Math.abs(near[b + 5] - thin) > 0.04 * thin)) continue;
      if (many + 2 > pairs.length) { const more = new Int32Array(pairs.length * 2); more.set(pairs); pairs = more; }
      pairs[many++] = n; pairs[many++] = m;
    }
  }
  for (const bent of [true, false]) for (let k = 0; k < many; k += 2) {
    const A = read(pairs[k]);
    if (!(A.ends[0] && A.ends[1]) && join(A, read(pairs[k + 1]), bent)) joints++;
  }
  for (const box of boxes) {
    if (!box || box.run < 0) continue;
    const r = box.run, u = box.axes[r], v = box.axes[(r + 1) % 3], h = [box.half[r], box.half[(r + 1) % 3], box.half[(r + 2) % 3]], [e0, e1] = box.ends, s0 = e0 ? dot(less(e0.at, box.c), u) : -h[0], s1 = e1 ? dot(less(e1.at, box.c), u) : h[0];
    const mid = e0 && e1 ? (s0 + s1) / 2 : e1 ? (s1 + s0 + h[2]) / 2 : (s0 + s1 - h[2]) / 2, long = e0 && e1 ? (s1 - s0) / 2 + h[2] : (s1 - s0 + h[2]) / 2, c = on(box.c, u, mid);
    inst.set([c[0], c[1], c[2], e0 ? e0.tilt : 0, u[0], u[1], u[2]], box.i + 4); inst.set([v[0], v[1], v[2], e1 ? e1.tilt : 0, long, h[1], h[2]], box.i + 12);
  }
  return joints;
}
function splice(inst, first, count, { beamFold }) {
  const ends = new Map(), cell = (v, r) => Math.round(v / (r * 0.3)), get = (i, o) => [inst[i + o], inst[i + o + 1], inst[i + o + 2]], unit = (a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); return l > 1e-6 ? [d[0] / l, d[1] / l, d[2] / l] : null; };
  for (let n = 0; n < count; n++) {
    const i = (first + n) * 20, r = inst[i + 12];
    if (!(inst[i + 1] > 0) || !(r > 0)) continue;
    for (const tail of [false, true]) {
      if (tail ? inst[i + 19] > 0.5 : inst[i + 7] || inst[i + 14] || inst[i + 15]) continue;
      const p = get(i, tail ? 8 : 4), key = `${inst[i + 2]} ${inst[i + 1]} ${r} ${inst[i + 13]} ${cell(p[0], r)},${cell(p[1], r)},${cell(p[2], r)}`, list = ends.get(key);
      if (list) list.push([i, tail, p]); else ends.set(key, [[i, tail, p]]);
    }
  }
  let joints = 0;
  for (const list of ends.values()) {
    if (list.length !== 2 || list[0][0] === list[1][0]) continue;
    const far = list.map(([i, tail]) => get(i, tail ? 4 : 8)), out = list.map(([, , p], k) => unit(p, far[k]));
    if (!out[0] || !out[1] || out[0][0] * out[1][0] + out[0][1] * out[1][1] + out[0][2] * out[1][2] > 0.3 || Math.hypot(...[0, 1, 2].map((k) => list[0][2][k] - list[1][2][k])) > list.map(([i]) => inst[i + 12])[0] * 0.2) continue;
    list.forEach(([i, tail, p], k) => {
      const other = far[1 - k];
      if (tail) { inst[i + 16] = other[0]; inst[i + 17] = other[1]; inst[i + 18] = other[2]; inst[i + 19] = 1; }
      else { const fold = beamFold(unit(other, p), out[k]); inst[i + 7] = fold[0]; inst[i + 14] = fold[1]; inst[i + 15] = fold[2]; }
    });
    joints++;
  }
  return joints;
}
function lineUp({ instances: inst, count, bounds }, kit) {
  const wide = Math.max(1e-6, ...[0, 1, 2].map((k) => bounds.max[k] - bounds.min[k])), cuts = new Uint8Array(count).fill(1), tally = [0, 0, 0, 0, 0, 0];
  for (let n = 0; n < count; n++) {
    const i = n * 20, type = inst[i];
    if (type === 5) {
      const R = Math.max(inst[i + 12], inst[i + 13]), arc = Math.min(Math.PI, inst[i + 15]), full = inst[i + 15] > 3.1415;
      if (R > wide * 0.006) { const deep = Math.max(2 * inst[i + 14], R - Math.min(inst[i + 16], inst[i + 17]), wide * 0.0016), k = Math.round((Math.min(40, Math.PI * 0.75 * Math.sqrt(R / deep)) * arc) / Math.PI); if (k > (full ? 2 : 1)) cuts[n] = k; }
      if (!full && arc > 1.57 && cuts[n] < 2) cuts[n] = 2;
    }
    tally[type] += cuts[n];
  }
  const sorted = new Float32Array(Math.max(1, tally.reduce((a, b) => a + b, 0)) * 20), runs = [], at = [];
  let first = 0; for (let type = 0; type < 6; type++) { at.push(first); if (tally[type]) runs.push({ type, first, count: tally[type] }); first += tally[type]; }
  for (let n = 0; n < count; n++) {
    const i = n * 20, k = cuts[n], one = inst.subarray(i, i + 20);
    for (let j = 0; j < k; j++) {
      const to = at[inst[i]]++ * 20; sorted.set(one, to); if (k === 1) continue;
      const full = one[15] > 3.1415, half = full ? Math.PI : one[15], step = half / k;
      sorted[to + 7] = one[7] - half + (2 * j + 1) * step; sorted[to + 15] = step; sorted[to + 18] = (full || j < k - 1 ? 1 : 0) + (full || j > 0 ? 2 : 0); sorted[to + 19] = full ? (j ? 2 : 1) : 0;
    }
  }
  const boxes = runs.find((r) => r.type === 3);
  if (boxes) weld(sorted, boxes.first, boxes.count, kit);
  const wires = runs.find((r) => r.type === 1);
  if (wires) splice(sorted, wires.first, wires.count, kit);
  return { sorted, runs };
}

function settleDown(px, w, h) {
  const k = [0.199, 0.176, 0.121, 0.065, 0.027, 0.009, 0.002], mid = new Float32Array(px.length), out = new Float32Array(px.length);
  const run = (from, to, along, across, step, skip) => {
    for (let j = 0; j < across; j++) for (let i = 0; i < along; i++) for (const c of [0, 2]) {
      const at = (n) => from[(j * skip + Math.max(0, Math.min(along - 1, n)) * step) * 4 + c];
      let sum = at(i) * k[0];
      for (let t = 1; t < 7; t++) sum += (at(i + t) + at(i - t)) * k[t];
      to[(j * skip + i * step) * 4 + c] = sum;
    }
  };
  run(px, mid, w, h, 1, w);
  run(mid, out, h, w, w, 1);
  return out;
}

export async function mount(canvas, prepared, options, kit) {
  const adapter = await supported();
  if (!adapter) throw new Error("no WebGPU");
  const wants = ["float32-blendable"].filter((f) => adapter.features.has(f));
  const roomy = adapter.limits.maxColorAttachmentBytesPerSample >= 40;
  const deep = wants.includes("float32-blendable") && roomy ? "rgba32float" : "rgba16float";
  const bind = Math.min(adapter.limits.maxStorageBufferBindingSize, 1 << 30), whole = Math.min(adapter.limits.maxBufferSize, 1 << 30);
  const gpu = await init({ powerPreference: "high-performance", requiredFeatures: wants, requiredLimits: { maxStorageBufferBindingSize: bind, maxBufferSize: whole, ...(deep === "rgba32float" ? { maxColorAttachmentBytesPerSample: 40 } : {}) } });
  const faults = [];
  gpu.onError((e) => { faults.push(e); console.error("x-ray gpu:", e.code ?? "", e.where ?? "", e.message ?? e, e.cause?.message ?? "", JSON.stringify(e.detail ?? {})); });
  const linear = sampler(gpu, { minFilter: "linear", magFilter: "linear", addressModeU: "clamp-to-edge", addressModeV: "clamp-to-edge", addressModeW: "clamp-to-edge" });
  const tune = Object.assign({}, kit.BEAM_TUNE, { samples: 256 }, options.tune ?? {});

  const { sorted, runs } = lineUp(prepared, kit);
  const solids = storage(gpu, sorted.byteLength, "read");
  solids.write(sorted);

  const isPrism = (h) => h.faces.length === 1 && !(h.wall > 0) && !h.faces[0].kind && h.faces[0].plane < 3;
  const scanned = (h) => h.faces.some((f) => f.kind && f.kind < 5), scans = prepared.hulls.filter(scanned), hulls = [...prepared.hulls.filter(isPrism), ...prepared.hulls.filter((h) => !isPrism(h) && !scanned(h)), ...scans], plain = hulls.length - scans.length;
  const flats = prepared.hulls.filter(isPrism).length;
  const span = Math.max(...[0, 1, 2].map((k) => prepared.bounds.max[k] - prepared.bounds.min[k]));
  const FINE = 512;
  const reliefs = [], outlines = [];
  let size32 = 0;
  for (const h of hulls) for (const f of h.inner ? [...h.faces, h.inner] : h.faces) if (f.kind) { f.fine = { box: f.sdf.box, resolution: FINE }; f.slot = size32; size32 += FINE ** 2; reliefs.push(f); }
  for (const h of hulls) for (const f of h.faces) if (!f.kind) { if (!f.sdf.traced) f.sdf.resolution = f.thin ? 1024 : Math.max(f.sdf.box[2], f.sdf.box[3]) > span * 0.3 ? 512 : 256; f.slot = size32; size32 += f.sdf.resolution ** 2; outlines.push(f); }
  for (const h of hulls) for (const f of h.faces) if (f.kind && f.kind < 5) { f.tower = tower(f, h.wall); f.towerAt = size32; size32 += f.tower.length; }
  const fields = storage(gpu, Math.max(16, size32 * 4), "read-write");
  for (const f of reliefs) if (f.tower) { fields.write(f.tower, f.towerAt * 4); delete f.tower; }
  if (reliefs.length) {
    const jobs = [], rough = new Float32Array(reliefs.reduce((sum, f) => sum + f.sdf.resolution ** 2, 0));
    let from_ = 0;
    for (const f of reliefs) { rough.set(f.sdf.data, from_); jobs.push({ from_, n: f.sdf.resolution, at: f.slot, m: FINE }); from_ += f.sdf.resolution ** 2; }
    const coarse = storage(gpu, rough.byteLength, "read");
    coarse.write(rough);
    const refineField = compute(gpu, SHADERS.finer, { label: "finer", set: { rough: coarse, fields } });
    frame(gpu, (f) => f.computePass((pass) => { for (const job of jobs) { refineField.set({ job }); pass.dispatch(refineField, FINE / 16, FINE / 16); } }));
  }
  if (outlines.length) {
    const edges = [], jobs = [];
    for (const f of outlines) {
      const first = edges.length / 4;
      for (const loop of f.sdf.loops) loop.forEach((p, i) => { const q = loop[(i + 1) % loop.length]; edges.push(p[0], p[1], q[0], q[1]); });
      jobs.push({ box: f.sdf.box, first, count: edges.length / 4 - first, at: f.slot, n: f.sdf.resolution });
    }
    const lines = storage(gpu, edges.length * 4, "read");
    lines.write(new Float32Array(edges));
    const trace = compute(gpu, SHADERS.trace, { label: "trace", set: { edges: lines, fields } });
    frame(gpu, (f) => f.computePass((pass) => { for (const job of jobs) { trace.set({ job }); pass.dispatch(trace, Math.ceil(job.n / 16), Math.ceil(job.n / 16)); } }));
    fields.read().then((raw) => { const all = new Float32Array(raw); for (const f of outlines) if (!f.sdf.traced) f.sdf.data = all.slice(f.slot, f.slot + f.sdf.resolution ** 2); }).catch(() => {});
  }
  const packed = new Float32Array(Math.max(1, hulls.length) * 56);
  hulls.forEach((h, k) => {
    const opens = kit.beamOpens(h), none = opens.length || h.faces.some((f) => f.cap) ? -1 : -2, at = k * 56;
    const lo = h.min.map((v, i) => Math.max(v, h.tight.min[i] - 0.02 * (h.tight.max[i] - h.tight.min[i]) - 0.05)), hi = h.max.map((v, i) => Math.min(v, h.tight.max[i] + 0.02 * (h.tight.max[i] - h.tight.min[i]) + 0.05));
    packed.set([...lo, h.inner?.wall ?? h.wall, ...hi, h.fillet, h.mu, kit.beamBlend(h.photo, h.base), h.part, h.faces.length, ...(opens[0] ?? [none, 0, 0, 0]), ...(opens[1] ?? [-1, 0, 0, 0])], at);
    if (opens[0]?.[0] < 0) packed[at + 12] = -1;
    h.faces.forEach((f, i) => packed.set([...f.sdf.box, f.centre, f.kind === 5 ? f.half * 1.0005 + 0.01 : f.half, f.plane, f.trim ? 6 : f.kind ?? 0, f.slot, (f.fine ?? f.sdf).resolution, !i && h.inner ? h.inner.slot : f.towerAt ?? 0, f.kind === 5 ? (h.wall > 0 && i === 0 && h.faces.every((g, j) => !j || g.trim) && opens.length === 0 ? 3 : 2) : f.thin ? 1 : 0], at + 20 + i * 12));
  });
  const hullBuffer = storage(gpu, packed.byteLength, "read");
  hullBuffer.write(packed);

  const motes = scatterPoints(prepared, kit);
  const moteBuffer = storage(gpu, motes.byteLength, "read");
  moteBuffer.write(motes);
  const cells = storage(gpu, GRID ** 3 * 8, "read-write");
  const volume = (label) => texture(gpu, { kind: "3d", size: [GRID, GRID, GRID], format: "rgba16float", usage: ["storage_binding", "texture_binding"], label });
  const mass = volume("mass"), lit = volume("lit");

  const pass4 = (label, shader, extra = {}) => runs.map((r) => ({ d: draw(gpu, { label: `${label}-${r.type}`, shader, vertices: 6, instances: r.count, firstInstance: r.first, blend: ADD, depth: false, constants: { TYPE: r.type }, set: { solids, ...extra } }) }));
  const shellDraw = (label, shader, first, count, constants, extra = {}) => (count ? [{ d: draw(gpu, { label, shader, vertices: 6, instances: count, firstInstance: first, blend: ADD, depth: false, ...(constants ? { constants } : {}), set: { hulls: hullBuffer, fields, ...extra } }) }] : []);
  const scanDraw = (label, shader, constants, extra) => [false, true].flatMap((fine) => shellDraw(fine ? `${label}-fine` : label, shader, plain, scans.length, { ...constants, RELIEF: fine }, extra).map((x) => ({ ...x, fine })));
  const film = [...pass4("part", SHADERS.partFilm), ...shellDraw("plates", SHADERS.shellFilm, 0, flats, { PRISM: true, LIST: false }), ...shellDraw("shells", SHADERS.shellFilm, flats, plain - flats, { PRISM: false, LIST: false }), ...scanDraw("scans", SHADERS.shellFilm, { PRISM: false, LIST: false })];
  const slabs = [...pass4("part-slabs", SHADERS.partSlabs), ...shellDraw("shell-slabs", SHADERS.shellSlabs, 0, plain), ...scanDraw("scan-slabs", SHADERS.shellSlabs, {})];
  const shade = [...pass4("part-shade", SHADERS.partShade, { lit, linear }), ...shellDraw("shell-shade", SHADERS.shellShade, 0, plain, null, { lit, linear }), ...scanDraw("scan-shade", SHADERS.shellShade, {}, { lit, linear })];

  const clear = compute(gpu, SHADERS.splat, { label: "clear", entry: "cs_clear", set: { cells } });
  const drop = compute(gpu, SHADERS.splat, { label: "motes", entry: "cs_motes", set: { cells, motes: moteBuffer } });
  const dropShells = compute(gpu, SHADERS.splat, { label: "shell-motes", entry: "cs_shells", set: { cells, hulls: hullBuffer, fields } });
  const settle = compute(gpu, SHADERS.settle, { label: "settle", set: { cells, out: mass } });
  const march = compute(gpu, SHADERS.march, { label: "march", set: { mass, linear, out: lit } });

  const expose = effect(gpu, SHADERS.expose, { label: "expose", blend: ADD });
  const stack = effect(gpu, SHADERS.stack, { label: "stack", blend: ADD });
  const read = effect(gpu, SHADERS.read, { label: "read" });
  const mean = effect(gpu, SHADERS.mean, { label: "mean" });
  const spread = effect(gpu, SHADERS.spread, { label: "spread", set: { linear } });
  const blur = effect(gpu, SHADERS.blur, { label: "blur", set: { linear } });
  const print = effect(gpu, SHADERS.film, { label: "film", entry: { fragment: "fs_film" }, set: { linear } });
  const relief = effect(gpu, SHADERS.film, { label: "depth", entry: { fragment: "fs_depth" }, set: { linear } });
  const gauge = compute(gpu, SHADERS.gauge, { label: "gauge", entry: "cs_main", set: { linear } });
  const gaugeDepth = compute(gpu, SHADERS.gauge, { label: "gauge-depth", entry: "cs_depth" });
  const screen = surface(gpu, canvas, { autoResize: false, dpr: 1, size: [Math.max(1, canvas.width), Math.max(1, canvas.height)], alphaMode: "opaque" });

  const half = "rgba16float";
  const tier = (w, h) => {
    const at = (k) => [Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k))];
    const hazeSize = [Math.max(8, Math.round((w / Math.max(w, h)) * 112)), Math.max(8, Math.round((h / Math.max(w, h)) * 112))];
    return {
      w, h, hazeSize,
      dens: target(gpu, { size: [w, h], colors: [{ format: deep }, { format: deep }, { format: half }] }),
      sum: target(gpu, { size: [w, h], format: deep }),
      s: target(gpu, { size: [w, h], format: half }),
      n0: target(gpu, { size: at(4), format: half }), n1: target(gpu, { size: at(4), format: half }),
      f0: target(gpu, { size: at(16), format: half }), f1: target(gpu, { size: at(16), format: half }),
      tally: storage(gpu, hazeSize[0] * hazeSize[1] * 8, "read-write"),
      haze: texture(gpu, { kind: "2d", size: hazeSize, format: half, usage: ["storage_binding", "texture_binding"], label: "haze" }),
      scatter: compute(gpu, SHADERS.scatter, { label: "scatter", entry: "cs_main", set: { mass, lit, linear } }),
      show: compute(gpu, SHADERS.scatter, { label: "haze", entry: "cs_show" }),
      slabs: null, shade: null, count: 0, puffs: 0,
    };
  };
  const relievo = (t) => { t.slabs ??= target(gpu, { size: [t.w, t.h], colors: [{ format: half }, { format: half }, { format: half }, { format: half }] }); t.shade ??= target(gpu, { size: [t.w, t.h], colors: [{ format: half }, { format: half }] }); };
  const drain = (t) => { if (!t) return; for (const x of [t.dens, t.sum, t.s, t.n0, t.n1, t.f0, t.f1, t.slabs, t.shade]) x?.destroy?.(); t.tally.destroy?.(); t.haze.destroy?.(); t.scatter.dispose(); t.show.dispose(); };
  let main = null, small = null, size = { w: 0, h: 0 }, held = null, cloud = "", piled = null;

  function resize(w, h) {
    if (size.w === w && size.h === h) return;
    size = { w, h };
    canvas.width = w; canvas.height = h;
    screen.resize([w, h]);
    drain(main);
    main = tier(w, h);
  }
  const box = { lo: [0, 0, 0], cell: [1, 1, 1] };
  function gridOf(state) {
    const lo = prepared.bounds.min.slice(), hi = prepared.bounds.max.slice();
    for (const s of Object.values(state.shifts ?? {})) for (let k = 0; k < 3; k++) { if (s[k] < 0) lo[k] = Math.min(lo[k], prepared.bounds.min[k] + s[k]); else hi[k] = Math.max(hi[k], prepared.bounds.max[k] + s[k]); }
    box.cell = lo.map((v, k) => ((hi[k] - v) * 1.04) / GRID + 1e-6);
    box.lo = lo.map((v, k) => v - (hi[k] - v) * 0.02);
  }
  function setScene(t, held, k, moving, uniforms) {
    const { state, frame: fr } = held, scale = state.scale * (t.w / size.w), ox = state.offset[0] * (t.w / size.w), oy = state.offset[1] * (t.h / size.h);
    const spot = Math.min(0.03 * fr.half, (tune.focus * (state.dpr ?? 1) * fr.reach) / (state.scale * 2.1 * Math.max(1e-3, fr.deep)));
    const rays = [];
    for (let i = 0; i < RAYS; i++) {
      const n = k * RAYS + i + 1, r = moving ? 0 : Math.sqrt(kit.beamHalton(n, 2)) * spot, th = kit.beamHalton(n, 3) * Math.PI * 2;
      rays.push([Math.cos(th) * r, Math.sin(th) * r, (kit.beamHalton(n, 5) - 0.5) * 1.15, (kit.beamHalton(n, 7) - 0.5) * 1.15]);
    }
    const bins = kit.beamBins(state.kv, !!state.flatSpectrum), ep = bins.reduce((a, b) => a + b[0] * b[2], 0), ec = bins.reduce((a, b) => a + b[1] * b[2], 0);
    const mid = (fr.zLo + fr.zHi) / 2, rows = fr.rows;
    const scene = {
      r0: [...rows[0], 0], r1: [...rows[1], 0], r2: [...rows[2], 0],
      cone: [fr.zs, fr.zd, fr.reach, fr.mag], view: [scale, ox, oy, moving ? 1 : 2], axis: [fr.axis[0], fr.axis[1], spot, state.dpr ?? 1],
      size: [t.w, t.h, mid - fr.deep, mid + fr.deep], cue: [state.cue ?? 0, mid, 2 / Math.max(1e-3, fr.zHi - fr.zLo), moving && state.thin ? 2 : RAYS],
      look: [ep, ec, 1 / Math.max(0.05, (state.exposure?.window ?? 2) * 2.3), moving ? 3 : 1.6], more: [2 * tune.thin, 0, 0, 0], rays,
    };
    const len = Math.hypot(...KEY);
    uniforms.scene = scene;
    uniforms.parts = Array.from({ length: 160 }, (_, i) => [fr.parts[i * 4], fr.parts[i * 4 + 1], fr.parts[i * 4 + 2], fr.parts[i * 4 + 3]]);
    uniforms.grid = { lo: [...box.lo, 0], cell: [...box.cell, box.cell[0] * box.cell[1] * box.cell[2]], energy: [ep, ec, 0, 0], key: [...KEY.map((v) => v / len), Math.max(...box.cell)] };
    uniforms.bins = bins.map((b, i) => [...b, i ? 0 : 40 * tune.edge]);
    return uniforms;
  }
  const give = (list, values) => { for (const x of list) x.d.set(values); };
  function haul(f, u) {
    const key = JSON.stringify(held.state.shifts ?? {}) + held.frame.rows.flat().map((v) => v.toFixed(4)).join() + held.state.kv;
    if (key === cloud) return;
    const moved = JSON.stringify(held.state.shifts ?? {});
    f.computePass((pass) => {
      if (piled !== moved) {
        piled = moved;
        const n = motes.length / 8;
        clear.set({ grid: u.grid }); pass.dispatch(clear, Math.ceil((GRID ** 3 * 2) / 256));
        drop.set({ parts: u.parts, grid: u.grid }); pass.dispatch(drop, Math.ceil(n / 256));
        if (hulls.length) { dropShells.set({ parts: u.parts, grid: u.grid }); pass.dispatch(dropShells, SHELL_MOTES / 128, hulls.length); }
        settle.set({}); pass.dispatch(settle, GRID / 4, GRID / 4, GRID / 4);
      }
      march.set({ scene: u.scene, grid: u.grid }); pass.dispatch(march, GRID / 4, GRID / 4, GRID / 4);
    });
    cloud = key;
  }
  function puff(f, t, u, times) {
    f.computePass((pass) => {
      for (let i = 0; i < times; i++) {
        t.scatter.set({ scene: u.scene, grid: u.grid, tally: t.tally, out: t.haze, turn: [t.puffs, tune.scatter * kit.SCATTER, 0, 0] });
        pass.dispatch(t.scatter, Math.ceil(t.hazeSize[0] / 8), Math.ceil(t.hazeSize[1] / 8));
        t.puffs++;
      }
      t.show.set({ tally: t.tally, out: t.haze, turn: [t.puffs, tune.scatter * kit.SCATTER, 0, 0] });
      pass.dispatch(t.show, Math.ceil(t.hazeSize[0] / 8), Math.ceil(t.hazeSize[1] / 8));
    });
  }
  const aslant = () => Math.abs(held.frame.rows[2][2]) < 0.94;
  function exposeInto(f, t, passes, moving) {
    const u = {}, fine = !moving && aslant();
    for (let i = 0; i < passes; i++) {
      setScene(t, held, t.count, moving, u);
      give(film, { scene: u.scene, parts: u.parts });
      f.pass({ target: t.dens, clear: [0, 0, 0, 0] }, (p) => { for (const x of film) if (x.fine === undefined || x.fine === fine) p.draw(x.d); });
      expose.set({ beam: { bins: u.bins }, tp: t.dens.colors[0], tc: t.dens.colors[1], tk: t.dens.colors[2] });
      f.pass({ target: t.sum, clear: t.count === 0 ? [0, 0, 0, 0] : false }, expose);
      t.count++;
    }
  }
  function reliefInto(f, t, passes, moving) {
    relievo(t);
    const u = {}, fine = !moving && scans.length < 5 && aslant();
    for (let i = 0; i < passes; i++) {
      setScene(t, held, t.count, moving, u);
      u.scene.rays = u.scene.rays.map(() => u.scene.rays[t.count % RAYS]);
      give(slabs, { scene: u.scene, parts: u.parts });
      f.pass({ target: t.slabs, clear: [0, 0, 0, 0] }, (p) => { for (const x of slabs) if (x.fine === undefined || x.fine === fine) p.draw(x.d); });
      give(shade, { scene: u.scene, parts: u.parts, grid: u.grid, sa: t.slabs.colors[0], sb: t.slabs.colors[1], sc: t.slabs.colors[2], sd: t.slabs.colors[3] });
      f.pass({ target: t.shade, clear: [0, 0, 0, 0] }, (p) => { for (const x of shade) if (x.fine === undefined || x.fine === fine) p.draw(x.d); });
      stack.set({ sa: t.slabs.colors[0], sb: t.slabs.colors[1], sc: t.slabs.colors[2], sd: t.slabs.colors[3], ta: t.shade.colors[0], tb: t.shade.colors[1], turn: [t.count, 22 * (held.state.dpr ?? 1), held.state.colours.mode === "riso" ? 1 : 0, 12 * tune.edge] });
      f.pass({ target: t.sum, clear: t.count === 0 ? [0, 0, 0, 0] : false }, stack);
      t.count++;
    }
  }
  const smooth = (f, from, to, x, y) => { blur.set({ src: from.color, step: [x, y, to.size[0], to.size[1]] }); f.pass(to, blur); };
  function soften(f, t) {
    read.set({ sum: t.sum.color, count: t.count });
    f.pass(t.s, read);
    spread.set({ src: t.s.color, size: [t.w, t.h, t.n0.size[0], t.n0.size[1]] });
    f.pass(t.n0, spread);
    smooth(f, t.n0, t.n1, 1, 0); smooth(f, t.n1, t.n0, 0, 1);
    smooth(f, t.n0, t.f0, 1, 0); smooth(f, t.f0, t.f1, 0, 1); smooth(f, t.f1, t.f0, 1.6, 0); smooth(f, t.f0, t.f1, 0, 1.6);
  }
  function develop(f, t) {
    const { state } = held, c = state.colours, four = (v) => [...v, 0];
    const look = {
      size: [t.w, t.h, state.dpr ?? 1, tune.seed], tone: [state.exposure?.window ?? 2, state.exposure?.toe ?? 2.6, tune.sharpen, state.exposure?.gain ?? 1], mix: [c.light ? 1 : 0, c.mode === "riso" ? 2 : c.mode === "material" ? 1 : 0, tune.grain, tune.even],
      ramp: c.ramp.map(four), mat: c.mat.map(four), accent: four(c.accent), more: [tune.thin, 0, 0, 0],
    };
    if (state.look === "depth") {
      mean.set({ sum: t.sum.color, count: t.count });
      f.pass(t.s, mean);
      smooth(f, t.s, t.n1, 1, 0); smooth(f, t.n1, t.n0, 0, 1);
      smooth(f, t.n0, t.f0, 1, 0); smooth(f, t.f0, t.f1, 0, 1); smooth(f, t.f1, t.f0, 1.6, 0); smooth(f, t.f0, t.f1, 0, 1.6);
      relief.set({ film: look, sharp: t.s.color, near: t.n0.color, far: t.f1.color });
      f.pass(screen, relief);
      return;
    }
    soften(f, t);
    print.set({ film: look, sharp: t.s.color, near: t.n0.color, far: t.f1.color, haze: t.haze });
    f.pass(screen, print);
  }
  function shoot(passes, moving) {
    frame(gpu, (f) => {
      const u = setScene(main, held, main.count, moving, {}), deepLook = held.state.look === "depth";
      haul(f, u);
      if (deepLook) reliefInto(f, main, passes, moving);
      else { if (main.puffs < 160) puff(f, main, u, moving ? 1 : 2); exposeInto(f, main, passes, moving); }
      develop(f, main);
    });
  }
  const hold = (state) => { held = { state, frame: kit.beamFrame(prepared, state, size, tune) }; gridOf(state); };
  const limit = () => Math.ceil(tune.samples / (held?.state.look === "depth" ? 2 : RAYS));
  function render(state, passes = 1) {
    if (!main) return;
    hold(state);
    main.count = 0; main.puffs = 0;
    shoot(passes, !!state.moving);
  }
  function refine(passes = 1) {
    if (!held || main.count >= limit()) return false;
    shoot(Math.min(passes, limit() - main.count), false);
    return main.count < limit();
  }
  async function meter(state) {
    if (!main) return null;
    const w = Math.max(1, Math.round(size.w / 4)), h = Math.max(1, Math.round(size.h / 4)), kept = held;
    if (!small || small.w !== w || small.h !== h) { drain(small); small = tier(w, h); }
    const t = small, out = storage(gpu, w * h * 16, "read-write");
    hold(state);
    t.count = 0; t.puffs = 0;
    frame(gpu, (f) => {
      const u = setScene(t, held, 0, false, {});
      haul(f, u);
      puff(f, t, u, 6);
      exposeInto(f, t, 4, false);
      read.set({ sum: t.sum.color, count: t.count });
      f.pass(t.s, read);
      gauge.set({ sharp: t.s.color, haze: t.haze, cells: out });
      f.computePass((pass) => pass.dispatch(gauge, Math.ceil(w / 8), Math.ceil(h / 8)));
    });
    held = kept;
    if (held) gridOf(held.state);
    const found = kit.beamExposure(settleDown(new Float32Array(await out.read()), w, h), tune.bright, state.apart ? 3 : 5, 0);
    if (state.look !== "depth") { out.destroy?.(); return { ...found, gain: 1 }; }
    await warm;
    if (small !== t) { out.destroy?.(); return { ...found, gain: 1 }; }
    const after = held;
    hold({ ...state, exposure: found });
    t.count = 0;
    frame(gpu, (f) => {
      haul(f, setScene(t, held, 0, false, {}));
      reliefInto(f, t, 4, false);
      mean.set({ sum: t.sum.color, count: t.count });
      f.pass(t.s, mean);
      gaugeDepth.set({ sharp: t.s.color, cells: out });
      f.computePass((pass) => pass.dispatch(gaugeDepth, Math.ceil(w / 8), Math.ceil(h / 8)));
    });
    held = after;
    if (held) gridOf(held.state);
    const lum = new Float32Array(await out.read()), seen = [];
    out.destroy?.();
    for (let i = 0; i < lum.length; i += 4) if (lum[i + 1] > 0.03) seen.push(lum[i]);
    seen.sort((a, b) => a - b);
    return { ...found, gain: seen.length < 20 ? 1 : Math.min(5, Math.max(0.6, Math.min(1.3 / Math.max(0.05, seen[Math.floor(seen.length * 0.96)]), 0.36 / Math.max(0.02, seen[Math.floor(seen.length * 0.5)])))) };
  }
  const everything = [];
  main = tier(8, 8); relievo(main);
  for (const x of film) everything.push(x.d.compile(main.dens));
  everything.push(expose.compile(main.sum), read.compile(main.s), spread.compile(main.n0), blur.compile(main.n0), print.compile(screen));
  await Promise.all(everything);
  const warm = Promise.all([...slabs.map((x) => x.d.compile(main.slabs)), ...shade.map((x) => x.d.compile(main.shade)), stack.compile(main.sum), mean.compile(main.s), relief.compile(screen)]);
  warm.catch(() => {});
  return {
    kind: "webgpu", gpu, resize, render, refine, meter, warm, faults,
    rayAt: (px, py) => (held ? kit.beamRay(held, px, py) : null),
    settled: () => gpu.device.queue.gpu?.onSubmittedWorkDone?.() ?? gpu.settled(),
    destroy() { drain(main); drain(small); gpu.dispose(); },
    lost: gpu.lost,
    get samples() { return main.count * (held?.state.look === "depth" ? 1 : RAYS); },
    get done() { return main.count >= limit(); },
  };
}
