import { beamArcDir, beamHullSdf, beamInstanceBounds, beamOpenPoint, beamIsOpen } from "./beam.mjs";

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function segmentSdf(p, a, b, r) {
  const ab = sub(b, a), ap = sub(p, a);
  const t = Math.max(0, Math.min(1, dot(ap, ab) / (dot(ab, ab) || 1)));
  return len(sub(ap, mul(ab, t))) - r;
}

function cappedCylinderSdf(p, c, a, r, h) {
  const q = sub(p, c);
  const along = dot(q, a);
  const radial = len(sub(q, mul(a, along)));
  const dx = radial - r, dy = Math.abs(along) - h;
  return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
}

function coneSdf(inst, i, p) {
  const a = [inst[i + 8], inst[i + 9], inst[i + 10]], q = sub(p, [inst[i + 4], inst[i + 5], inst[i + 6]]), x = dot(q, a), out = sub(q, mul(a, x)), r = len(out), h = inst[i + 14], arc = inst[i + 15];
  const rim = [[-h, inst[i + 16]], [h, inst[i + 17]], [h, inst[i + 13]], [-h, inst[i + 12]]];
  let near = Infinity, inside = true;
  for (let k = 0; k < 4; k++) {
    const [ax, ar] = rim[k], [bx, br] = rim[(k + 1) % 4], ex = bx - ax, er = br - ar, l2 = ex * ex + er * er;
    if (l2 < 1e-12) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (r - ar) * er) / l2));
    if (k === 0 && inst[i + 16] <= 0 && inst[i + 17] <= 0) continue;
    near = Math.min(near, Math.hypot(x - ax - ex * t, r - ar - er * t));
    if (ex * (r - ar) - er * (x - ax) < 0) inside = false;
  }
  const d = inside ? -near : near;
  if (arc > 3.1415) return d;
  const wide = arc > Math.PI / 2, u = beamArcDir(a, inst[i + 7] + (wide ? Math.PI : 0)), w = cross(a, u), f = wide ? Math.PI - arc : arc, s = Math.sin(f), c = Math.cos(f);
  const one = dot(out, u) * s + dot(out, w) * c, two = dot(out, u) * s - dot(out, w) * c, gap = wide ? Math.min(one, two) : Math.max(-one, -two);
  return d > 0 && gap > 0 ? Math.hypot(d, gap) : Math.max(d, gap);
}

const SECTORS = new WeakMap();
function sectorOf(inst, i) {
  let all = SECTORS.get(inst); if (!all) SECTORS.set(inst, (all = new Map()));
  let s = all.get(i);
  if (!s) { const arc = inst[i + 15], wide = arc > Math.PI / 2, a = [inst[i + 8], inst[i + 9], inst[i + 10]], u = beamArcDir(a, inst[i + 7] + (wide ? Math.PI : 0)), w = cross(a, u), f = wide ? Math.PI - arc : arc; all.set(i, (s = Float64Array.of(u[0], u[1], u[2], w[0], w[1], w[2], Math.sin(f), Math.cos(f), wide ? 1 : 0))); }
  return s;
}
function coneAt(inst, i, px, py, pz) {
  const ax = inst[i + 8], ay = inst[i + 9], az = inst[i + 10], qx = px - inst[i + 4], qy = py - inst[i + 5], qz = pz - inst[i + 6], x = qx * ax + qy * ay + qz * az, ox = qx - ax * x, oy = qy - ay * x, oz = qz - az * x, r = Math.sqrt(ox * ox + oy * oy + oz * oz);
  const h = inst[i + 14], r0 = inst[i + 12], r1 = inst[i + 13], q0 = inst[i + 16], q1 = inst[i + 17], bored = q0 > 0 || q1 > 0;
  let near = Infinity, inside = true, t, dx, dr;
  if (h > 5e-7) {
    if (bored) { const er = q1 - q0, l2 = 4 * h * h + er * er; t = ((x + h) * 2 * h + (r - q0) * er) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x + h - 2 * h * t; dr = r - q0 - er * t; near = dx * dx + dr * dr; if (2 * h * (r - q0) - er * (x + h) < 0) inside = false; }
    { const er = r0 - r1, l2 = 4 * h * h + er * er; t = ((x - h) * -2 * h + (r - r1) * er) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x - h + 2 * h * t; dr = r - r1 - er * t; const d = dx * dx + dr * dr; if (d < near) near = d; if (-2 * h * (r - r1) - er * (x - h) < 0) inside = false; }
  }
  { const er = r1 - q1; if (er * er > 1e-12) { t = (r - q1) / er; t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x - h; dr = r - q1 - er * t; const d = dx * dx + dr * dr; if (d < near) near = d; if (-er * (x - h) < 0) inside = false; } }
  { const er = q0 - r0; if (er * er > 1e-12) { t = (r - r0) / er; t = t < 0 ? 0 : t > 1 ? 1 : t; dx = x + h; dr = r - r0 - er * t; const d = dx * dx + dr * dr; if (d < near) near = d; if (-er * (x + h) < 0) inside = false; } }
  const d = inside ? -Math.sqrt(near) : Math.sqrt(near);
  if (inst[i + 15] > 3.1415) return d;
  const c = sectorOf(inst, i), u = (ox * c[0] + oy * c[1] + oz * c[2]) * c[6], w = (ox * c[3] + oy * c[4] + oz * c[5]) * c[7], gap = c[8] ? Math.min(u + w, u - w) : Math.max(-u - w, w - u);
  return d > 0 && gap > 0 ? Math.sqrt(d * d + gap * gap) : Math.max(d, gap);
}

export function instanceSdf(inst, i, p) {
  const type = inst[i];
  const c = [inst[i + 4], inst[i + 5], inst[i + 6]];
  if (type === 0) return len(sub(p, c)) - inst[i + 7];
  if (type === 1) return segmentSdf(p, c, [inst[i + 8], inst[i + 9], inst[i + 10]], inst[i + 12]);
  if (type === 2) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], r = inst[i + 12], inner = inst[i + 13], h = inst[i + 14];
    const outer = cappedCylinderSdf(p, c, a, r, h);
    if (!(inner > 0)) return outer;
    const q = sub(p, c);
    const radial = len(sub(q, mul(a, dot(q, a))));
    return Math.max(outer, inner - radial);
  }
  if (type === 3) {
    const u = [inst[i + 8], inst[i + 9], inst[i + 10]], v = [inst[i + 12], inst[i + 13], inst[i + 14]], w = cross(u, v);
    const h = [inst[i + 16], inst[i + 17], inst[i + 18]], round = inst[i + 19];
    const q = sub(p, c);
    const d = [Math.abs(dot(q, u)) - h[0] + round, Math.abs(dot(q, v)) - h[1] + round, Math.abs(dot(q, w)) - h[2] + round];
    return len(d.map((x) => Math.max(x, 0))) + Math.min(Math.max(d[0], d[1], d[2]), 0) - round;
  }
  if (type === 4) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]];
    if (inst[i + 15] > 0.5) {
      const r = inst[i + 12], h = inst[i + 14] / 2, lo = -h - inst[i + 16], hi = h + inst[i + 17];
      let d = cappedCylinderSdf(p, add(c, mul(a, (lo + hi) / 2)), a, r, (hi - lo) / 2);
      for (const [end, rise, sign] of [[lo, inst[i + 16], 1], [hi, inst[i + 17], -1]]) if (rise > 0.002) { const R = (r * r + rise * rise) / (2 * rise); d = Math.max(d, len(sub(p, add(c, mul(a, end + sign * R)))) - R); }
      return d;
    }
    return cappedCylinderSdf(p, c, a, inst[i + 12], Math.max(inst[i + 13], inst[i + 14]) / 2);
  }
  if (type === 5) return coneSdf(inst, i, p);
  return Infinity;
}

export function sdfAt(inst, i, x, y, z) {
  const type = inst[i], cx = inst[i + 4], cy = inst[i + 5], cz = inst[i + 6], qx = x - cx, qy = y - cy, qz = z - cz;
  if (type === 0) return Math.sqrt(qx * qx + qy * qy + qz * qz) - inst[i + 7];
  if (type === 1) {
    const bx = inst[i + 8] - cx, by = inst[i + 9] - cy, bz = inst[i + 10] - cz, l2 = bx * bx + by * by + bz * bz, t = Math.max(0, Math.min(1, (qx * bx + qy * by + qz * bz) / (l2 || 1))), dx = qx - bx * t, dy = qy - by * t, dz = qz - bz * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - inst[i + 12];
  }
  if (type === 2) {
    const ax = inst[i + 8], ay = inst[i + 9], az = inst[i + 10], along = qx * ax + qy * ay + qz * az, ox = qx - ax * along, oy = qy - ay * along, oz = qz - az * along, far = Math.sqrt(ox * ox + oy * oy + oz * oz), dx = far - inst[i + 12], dy = Math.abs(along) - inst[i + 14];
    const outer = Math.min(Math.max(dx, dy), 0) + (dx > 0 ? (dy > 0 ? Math.sqrt(dx * dx + dy * dy) : dx) : dy > 0 ? dy : 0);
    return inst[i + 13] > 0 ? Math.max(outer, inst[i + 13] - far) : outer;
  }
  if (type === 3) {
    const ux = inst[i + 8], uy = inst[i + 9], uz = inst[i + 10], vx = inst[i + 12], vy = inst[i + 13], vz = inst[i + 14], round = inst[i + 19];
    const a = Math.abs(qx * ux + qy * uy + qz * uz) - inst[i + 16] + round, b = Math.abs(qx * vx + qy * vy + qz * vz) - inst[i + 17] + round, c = Math.abs(qx * (uy * vz - uz * vy) + qy * (uz * vx - ux * vz) + qz * (ux * vy - uy * vx)) - inst[i + 18] + round;
    const a0 = a > 0 ? a : 0, b0 = b > 0 ? b : 0, c0 = c > 0 ? c : 0;
    return Math.sqrt(a0 * a0 + b0 * b0 + c0 * c0) + Math.min(Math.max(a, b, c), 0) - round;
  }
  if (type === 5) return coneAt(inst, i, x, y, z);
  return instanceSdf(inst, i, [x, y, z]);
}

export function hullSolidSdf(h, p) {
  const d = beamHullSdf(h, p);
  if (!(h.wall > 0)) return d;
  const cavity = (beamIsOpen(h) ? beamHullSdf(h, beamOpenPoint(h, p), []) : d) + h.wall;
  return Math.max(d, -cavity);
}

function instanceSamples(inst, i) {
  const type = inst[i];
  const c = [inst[i + 4], inst[i + 5], inst[i + 6]];
  const pts = [];
  const ring = (centre, a, radius, n = 8) => {
    const seed = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const p = norm(cross(a, seed)), q = cross(a, p);
    for (let k = 0; k < n; k++) { const t = (k / n) * Math.PI * 2; pts.push(add(add(centre, mul(p, Math.cos(t) * radius)), mul(q, Math.sin(t) * radius))); }
  };
  if (type === 0) {
    const r = inst[i + 7];
    for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) pts.push(add(c, mul(d, r)));
  } else if (type === 1) {
    const p1 = [inst[i + 8], inst[i + 9], inst[i + 10]], r = inst[i + 12];
    const a = norm(sub(p1, c));
    const L = len(sub(p1, c));
    const n = Math.max(1, Math.ceil(L / (2 * SCALE.cell / 3)));
    for (let k = 0; k <= n; k++) ring(add(c, mul(sub(p1, c), k / n)), a, r, 6);
    pts.push(add(c, mul(a, -r)), add(p1, mul(a, r)));
  } else if (type === 2) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], r = inst[i + 12], inner = inst[i + 13], h = inst[i + 14];
    const n = Math.max(1, Math.ceil((2 * h) / (2 * SCALE.cell / 3)));
    const per = Math.max(8, Math.min(48, Math.ceil((2 * Math.PI * r) / (2 * SCALE.cell / 3))));
    for (let k = 0; k <= n; k++) ring(add(c, mul(a, -h + (2 * h * k) / n)), a, r, per);
    if (inner > 0) { ring(add(c, mul(a, h)), a, inner, per); ring(add(c, mul(a, -h)), a, inner, per); }
    else { pts.push(add(c, mul(a, h)), add(c, mul(a, -h))); for (const f of [0.5]) { ring(add(c, mul(a, h)), a, r * f, 6); ring(add(c, mul(a, -h)), a, r * f, 6); } }
  } else if (type === 3) {
    const u = [inst[i + 8], inst[i + 9], inst[i + 10]], v = [inst[i + 12], inst[i + 13], inst[i + 14]], w = cross(u, v);
    const h = [inst[i + 16], inst[i + 17], inst[i + 18]];
    const axes = [u, v, w];
    const steps = h.map((x) => Math.max(1, Math.ceil((2 * x) / (2.5 * SCALE.cell / 3))));
    for (let f = 0; f < 3; f++) for (const sign of [-1, 1]) {
      const g = (f + 1) % 3, k = (f + 2) % 3;
      for (let a = 0; a <= steps[g]; a++) for (let b = 0; b <= steps[k]; b++) {
        const pg = -h[g] + (2 * h[g] * a) / steps[g], pk = -h[k] + (2 * h[k] * b) / steps[k];
        pts.push(add(add(add(c, mul(axes[f], sign * h[f])), mul(axes[g], pg)), mul(axes[k], pk)));
      }
    }
  } else if (type === 4 && inst[i + 15] > 0.5) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], r = inst[i + 12], h = inst[i + 14] / 2;
    for (const [s, rise] of [[-1, inst[i + 16]], [1, inst[i + 17]]]) {
      pts.push(add(c, mul(a, s * (h + rise))));
      const R = rise > 0.002 ? (r * r + rise * rise) / (2 * rise) : 0;
      for (const f of [0.35, 0.7, 1]) ring(add(c, mul(a, s * (h + (R ? rise - (R - Math.sqrt(Math.max(0, R * R - (r * f) ** 2))) : 0)))), a, r * f, 12);
    }
  } else if (type === 4) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], r = inst[i + 12], t = Math.max(inst[i + 13], inst[i + 14]) / 2;
    ring(add(c, mul(a, t)), a, r, 12); ring(add(c, mul(a, -t)), a, r, 12);
    pts.push(add(c, mul(a, t)), add(c, mul(a, -t)));
  }
  const core = [];
  if (type === 5) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14], arc = inst[i + 15], full = arc > 3.1415, mid = inst[i + 7], pitch = (2 * SCALE.cell) / 3, big = Math.max(inst[i + 12], inst[i + 13]);
    const along = Math.max(1, Math.ceil((2 * h) / pitch)), round = Math.max(full ? 8 : 2, Math.min(48, Math.ceil((2 * arc * big) / pitch)));
    const spot = (f, r, t) => add(add(c, mul(a, -h + 2 * h * f)), mul(beamArcDir(a, t), r)), outer = (f) => inst[i + 12] + (inst[i + 13] - inst[i + 12]) * f, inner = (f) => inst[i + 16] + (inst[i + 17] - inst[i + 16]) * f, turn = (k) => mid - arc + (2 * arc * k) / round;
    for (let j = 0; j <= along; j++) for (let k = 0; k <= round - (full ? 1 : 0); k++) { const f = j / along; pts.push(spot(f, outer(f), turn(k))); if (inner(f) > 0.01) pts.push(spot(f, inner(f), turn(k))); }
    for (const f of [0, 1]) for (let k = 0; k <= round - (full ? 1 : 0); k++) for (let g = 1, n = Math.ceil((outer(f) - inner(f)) / pitch); g < n; g++) pts.push(spot(f, inner(f) + ((outer(f) - inner(f)) * g) / n, turn(k)));
    for (const t of full ? [0, Math.PI / 2, Math.PI, -Math.PI / 2] : [mid]) core.push(spot(0.5, (outer(0.5) + inner(0.5)) / 2, t));
  }
  if (type === 0 || type === 2 || type === 3 || type === 4) core.push(c);
  if (type === 1) core.push(c, [inst[i + 8], inst[i + 9], inst[i + 10]]);
  return core.filter((p) => sdfAt(inst, i, p[0], p[1], p[2]) < -0.05).concat(pts.map((p) => {
    const [x, y, z] = p, d = sdfAt(inst, i, x, y, z);
    if (Math.abs(d) < 1e-4) return p;
    const e = 1e-3;
    const g = norm([sdfAt(inst, i, x + e, y, z) - sdfAt(inst, i, x - e, y, z), sdfAt(inst, i, x, y + e, z) - sdfAt(inst, i, x, y - e, z), sdfAt(inst, i, x, y, z + e) - sdfAt(inst, i, x, y, z - e)]);
    return sub(p, mul(g, d));
  }));
}

function hullSamples(h, step) {
  const pts = [];
  const { min, max } = h.tight;
  const lo = min.map((v) => v - step), hi = max.map((v) => v + step);
  for (let x = lo[0]; x <= hi[0]; x += step) for (let y = lo[1]; y <= hi[1]; y += step) for (let z = lo[2]; z <= hi[2]; z += Math.min(step, Math.max(0.1, (hi[2] - lo[2]) / 6))) {
    const p = [x, y, z];
    const d = hullSolidSdf(h, p);
    if (Math.abs(d) < step * 0.6) {
      const e = 0.05;
      const g = norm([hullSolidSdf(h, add(p, [e, 0, 0])) - hullSolidSdf(h, sub(p, [e, 0, 0])), hullSolidSdf(h, add(p, [0, e, 0])) - hullSolidSdf(h, sub(p, [0, e, 0])), hullSolidSdf(h, add(p, [0, 0, e])) - hullSolidSdf(h, sub(p, [0, 0, e]))]);
      const q = sub(p, mul(g, d));
      if (Math.abs(hullSolidSdf(h, q)) < Math.max(0.1, step * 0.15)) pts.push(q);
    }
  }
  return pts;
}

function collect(prepared) {
  const inst = prepared.instances;
  const entries = [];
  for (let n = 0; n < prepared.count; n++) {
    const i = n * 20;
    if (!inst[i + 1]) continue;
    const b = beamInstanceBounds(inst, i);
    entries.push({ kind: inst[i + 1] < 0 ? "neg" : "inst", i, part: inst[i + 2], min: b.min, max: b.max, limp: inst[i + 3] === 1 });
  }
  for (const h of prepared.hulls) if (h.mu > 0) entries.push({ kind: "hull", h, part: h.part, min: h.tight.min, max: h.tight.max });
  else if (h.mu < 0) entries.push({ kind: "neghull", h, part: h.part, min: h.tight.min, max: h.tight.max });
  return entries;
}

class Cells {
  constructor(list, cell) {
    this.cell = cell; this.at = list.map((e) => e.i); this.box = new Float64Array(list.length * 6);
    list.forEach((e, n) => { this.box.set(e.min, n * 6); this.box.set(e.max, n * 6 + 3); });
    this.lo = [0, 0, 0]; this.n = [0, 0, 0]; this.start = new Int32Array(1); this.items = new Int32Array(0); this.map = null;
    if (!list.length) return;
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], span = (e) => [0, 1, 2].map((k) => [Math.floor((e.min[k] - 0.6) / cell), Math.floor((e.max[k] + 0.6) / cell)]);
    for (const e of list) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], Math.floor((e.min[k] - 0.6) / cell)); hi[k] = Math.max(hi[k], Math.floor((e.max[k] + 0.6) / cell)); }
    this.lo = lo; this.n = hi.map((v, k) => v - lo[k] + 1);
    const [nx, ny, nz] = this.n, flat = nx * ny * nz <= 3e6;
    if (!flat) this.map = new Map();
    const tally = flat ? new Int32Array(nx * ny * nz + 1) : null, visit = (take) => { for (let e = 0; e < list.length; e++) { const [a, b, c] = span(list[e]); for (let x = a[0] - lo[0]; x <= a[1] - lo[0]; x++) for (let y = b[0] - lo[1]; y <= b[1] - lo[1]; y++) for (let z = c[0] - lo[2]; z <= c[1] - lo[2]; z++) take((x * ny + y) * nz + z, e); } };
    if (flat) {
      visit((k) => { tally[k + 1]++; });
      for (let k = 0; k < tally.length - 1; k++) tally[k + 1] += tally[k];
      const next = tally.slice(); this.items = new Int32Array(tally[tally.length - 1]); visit((k, e) => { this.items[next[k]++] = e; });
      this.start = tally;
    } else {
      const lists = new Map();
      visit((k, e) => { let l = lists.get(k); if (!l) lists.set(k, (l = [])); l.push(e); });
      const start = [0], items = [];
      for (const [k, l] of lists) { this.map.set(k, start.length - 1); for (const e of l) items.push(e); start.push(items.length); }
      this.start = Int32Array.from(start); this.items = Int32Array.from(items);
    }
  }
  any(x0, y0, z0, x1, y1, z1) {
    if (!this.at.length) return false;
    if (this.map) return true;
    const [nx, ny, nz] = this.n, wy = nz + 1, wx = (ny + 1) * wy, c = this.cell, lo = this.lo;
    if (!this.sums) {
      const t = (this.sums = new Int32Array((nx + 1) * wx));
      for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { let line = 0; for (let z = 0; z < nz; z++) { const k = (x * ny + y) * nz + z; line += this.start[k + 1] > this.start[k] ? 1 : 0; t[(x + 1) * wx + (y + 1) * wy + z + 1] = line + t[x * wx + (y + 1) * wy + z + 1] + t[(x + 1) * wx + y * wy + z + 1] - t[x * wx + y * wy + z + 1]; } }
    }
    const a0 = Math.max(0, Math.floor(x0 / c) - lo[0]), b0 = Math.max(0, Math.floor(y0 / c) - lo[1]), c0 = Math.max(0, Math.floor(z0 / c) - lo[2]), a1 = Math.min(nx, Math.floor(x1 / c) - lo[0] + 1), b1 = Math.min(ny, Math.floor(y1 / c) - lo[1] + 1), c1 = Math.min(nz, Math.floor(z1 / c) - lo[2] + 1);
    if (a1 <= a0 || b1 <= b0 || c1 <= c0) return false;
    const t = this.sums, at = (x, y, z) => t[x * wx + y * wy + z];
    return at(a1, b1, c1) - at(a0, b1, c1) - at(a1, b0, c1) - at(a1, b1, c0) + at(a0, b0, c1) + at(a0, b1, c0) + at(a1, b0, c0) - at(a0, b0, c0) > 0;
  }
  slot(x, y, z) {
    if (!this.at.length) return -1;
    const a = Math.floor(x / this.cell) - this.lo[0], b = Math.floor(y / this.cell) - this.lo[1], c = Math.floor(z / this.cell) - this.lo[2];
    if (a < 0 || b < 0 || c < 0 || a >= this.n[0] || b >= this.n[1] || c >= this.n[2]) return -1;
    const k = (a * this.n[1] + b) * this.n[2] + c;
    return this.map ? this.map.get(k) ?? -1 : k;
  }
}

function buildSolid(prepared, key, part, entries, { cell, hullStep }) {
  const inst = prepared.instances;
  const s = { key, index: part, part: part ? prepared.parts[part - 1] : "(unnamed)", instances: [], negatives: [], hulls: [], points: [], min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], housing: false, cell };
  const grow = (min, max) => { for (let k = 0; k < 3; k++) { s.min[k] = Math.min(s.min[k], min[k]); s.max[k] = Math.max(s.max[k], max[k]); } };
  for (const e of entries) {
    if (e.kind === "neg") { s.negatives.push(e); continue; }
    if (e.kind === "neghull") { (s.negHulls ??= []).push(e.h); continue; }
    grow(e.min, e.max);
    if (e.kind === "inst") { s.instances.push(e); for (const p of instanceSamples(inst, e.i)) s.points.push(p); }
    else { s.hulls.push(e.h); if (e.h.wall > 0) s.housing = true; for (const p of hullSamples(e.h, hullStep)) s.points.push(p); }
  }
  s.grid = new Cells(s.instances, cell);
  s.negGrid = new Cells(s.negatives, cell);
  s.at = (x, y, z) => {
    let best = Infinity;
    const g = s.grid, k = g.slot(x, y, z);
    if (k >= 0) for (let n = g.start[k]; n < g.start[k + 1]; n++) {
      const j = g.items[n] * 6, box = g.box, gap = Math.max(box[j] - x, x - box[j + 3], box[j + 1] - y, y - box[j + 4], box[j + 2] - z, z - box[j + 5]);
      if (gap > best) continue;
      const d = sdfAt(inst, g.at[g.items[n]], x, y, z);
      if (d < best) best = d;
    }
    for (const h of s.hulls) { const d = hullSolidSdf(h, [x, y, z]); if (d < best) best = d; }
    if (best < 0) {
      const hole = s.holeAt(x, y, z);
      if (hole < 0) best = Math.max(best, -hole);
    }
    return best;
  };
  s.holeAt = (x, y, z) => {
    let hole = Infinity;
    const g = s.negGrid, k = g.slot(x, y, z);
    if (k >= 0) for (let n = g.start[k]; n < g.start[k + 1]; n++) { const d = sdfAt(inst, g.at[g.items[n]], x, y, z); if (d < hole) hole = d; }
    if (s.negHulls) for (const h of s.negHulls) { const d = beamHullSdf(h, [x, y, z]); if (d < hole) hole = d; }
    return hole;
  };
  s.sdf = (p) => s.at(p[0], p[1], p[2]);
  if (s.negatives.length || s.negHulls) s.points = s.points.filter((p) => s.holeAt(p[0], p[1], p[2]) > 0.05 && Math.abs(s.sdf(p)) < 0.15);
  return s;
}

const SCALE = { cell: 3, hullStep: 1.0 };
export function setSolidScale({ cell = 3, hullStep = 1.0 } = {}) { SCALE.cell = cell; SCALE.hullStep = hullStep; }
export function partSolids(prepared, { cell = SCALE.cell, hullStep = SCALE.hullStep } = {}) {
  const groups = new Map();
  for (const e of collect(prepared)) { if (!groups.has(e.part)) groups.set(e.part, []); groups.get(e.part).push(e); }
  return [...groups.entries()].map(([part, list]) => buildSolid(prepared, String(part), part, list, { cell, hullStep }));
}

export function componentSolids(prepared, { cell = SCALE.cell, hullStep = SCALE.hullStep, pad = 0.15 * SCALE.cell / 3 } = {}) {
  const byPart = new Map();
  for (const e of collect(prepared)) { if (!byPart.has(e.part)) byPart.set(e.part, []); byPart.get(e.part).push(e); }
  const out = [];
  for (const [part, list] of byPart) {
    const solid = list.filter((e) => e.kind !== "neg" && e.kind !== "neghull");
    const parent = solid.map((_, i) => i);
    const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    const order = solid.map((_, i) => i).sort((a, b) => solid[a].min[0] - solid[b].min[0]);
    for (let x = 0; x < order.length; x++) {
      const a = solid[order[x]];
      for (let y = x + 1; y < order.length; y++) {
        const b = solid[order[y]];
        if (b.min[0] - pad > a.max[0]) break;
        if (a.min[1] - pad > b.max[1] || b.min[1] - pad > a.max[1] || a.min[2] - pad > b.max[2] || b.min[2] - pad > a.max[2]) continue;
        if (!!a.limp !== !!b.limp) continue;
        const ra = find(order[x]), rb = find(order[y]);
        if (ra !== rb) parent[ra] = rb;
      }
    }
    const groups = new Map();
    solid.forEach((e, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(e); });
    const negs = list.filter((e) => e.kind === "neg" || e.kind === "neghull");
    let n = 0;
    for (const members of groups.values()) { const c = buildSolid(prepared, `${part}#${n++}`, part, [...members, ...negs], { cell, hullStep }); c.limp = members.every((e) => e.limp); out.push(c); }
  }
  return out;
}

export function boxesOverlap(a, b, offset = [0, 0, 0], pad = 0) {
  for (let k = 0; k < 3; k++) if (a.min[k] - pad > b.max[k] + offset[k] || b.min[k] + offset[k] - pad > a.max[k]) return false;
  return true;
}

function bucketsOf(solid) {
  if (solid.buckets) return solid.buckets;
  const pts = solid.points, n = pts.length, side = Math.max(1e-6, Math.max(...[0, 1, 2].map((k) => solid.max[k] - solid.min[k])) / 24), dims = [0, 1, 2].map((k) => Math.max(1, Math.min(64, Math.floor((solid.max[k] - solid.min[k]) / side) + 1))), of = new Int32Array(n), start = new Int32Array(dims[0] * dims[1] * dims[2] + 1);
  const cellAt = (v, k) => Math.max(0, Math.min(dims[k] - 1, Math.floor((v - solid.min[k]) / side)));
  for (let i = 0; i < n; i++) { of[i] = (cellAt(pts[i][0], 0) * dims[1] + cellAt(pts[i][1], 1)) * dims[2] + cellAt(pts[i][2], 2); start[of[i] + 1]++; }
  for (let k = 0; k + 1 < start.length; k++) start[k + 1] += start[k];
  const next = start.slice(), order = new Int32Array(n);
  for (let i = 0; i < n; i++) order[next[of[i]]++] = i;
  return (solid.buckets = { dims, start, order, cellAt, side });
}

const meets = (b, x0, y0, z0, x1, y1, z1) => b.hulls.some((h) => x1 >= h.tight.min[0] - 1 && x0 <= h.tight.max[0] + 1 && y1 >= h.tight.min[1] - 1 && y0 <= h.tight.max[1] + 1 && z1 >= h.tight.min[2] - 1 && z0 <= h.tight.max[2] + 1) || b.grid.any(x0, y0, z0, x1, y1, z1);

export function deepest(a, b, offset = [0, 0, 0], { stopAt = Infinity, pad = 0 } = {}) {
  let worst = Infinity, at = null;
  const x0 = b.min[0] + offset[0] - pad, y0 = b.min[1] + offset[1] - pad, z0 = b.min[2] + offset[2] - pad, x1 = b.max[0] + offset[0] + pad, y1 = b.max[1] + offset[1] + pad, z1 = b.max[2] + offset[2] + pad, pts = a.points;
  const test = (p) => {
    if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1 || p[2] < z0 || p[2] > z1) return false;
    const d = b.at(p[0] - offset[0], p[1] - offset[1], p[2] - offset[2]);
    if (d < worst) { worst = d; at = p; if (worst < -stopAt) return true; }
    return false;
  };
  if (pts.length < 96) { for (const p of pts) if (test(p)) break; return { distance: worst, at }; }
  const g = bucketsOf(a), lo = [g.cellAt(x0, 0), g.cellAt(y0, 1), g.cellAt(z0, 2)], hi = [g.cellAt(x1, 0), g.cellAt(y1, 1), g.cellAt(z1, 2)];
  for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = (x * g.dims[1] + y) * g.dims[2] + z; if (g.start[k + 1] === g.start[k]) continue; const bx = a.min[0] + x * g.side - offset[0], by = a.min[1] + y * g.side - offset[1], bz = a.min[2] + z * g.side - offset[2], w = g.side + 1e-6; if (!meets(b, bx - 1e-6, by - 1e-6, bz - 1e-6, x + 1 === g.dims[0] ? Infinity : bx + w, y + 1 === g.dims[1] ? Infinity : by + w, z + 1 === g.dims[2] ? Infinity : bz + w)) continue; for (let n = g.start[k]; n < g.start[k + 1]; n++) if (test(pts[g.order[n]])) return { distance: worst, at }; }
  return { distance: worst, at };
}
