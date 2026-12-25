const GRADES = ["box", "tube0", "tube1", "tube2", "ball0", "ball1", "ball2", "lens", "ring0", "ring1", "ring2"];
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
const open = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023; return e ? s * 2 ** (e - 15) * (1 + m / 1024) : s * m * 2 ** -24; };
const shut = (v) => { f32[0] = v; const x = u32[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; return e <= 0 ? (e < -10 ? s : s | (((m | 0x800000) >> (1 - e)) + 0x1000 >> 13)) : e >= 31 ? s | 0x7bff : (s | (e << 10) | (m >> 13)) + ((m >> 12) & 1); };

export function comb(bytes, stride) {
  const w = new Uint16Array(bytes), cols = stride / 2, rows = Math.floor(w.length / cols), out = new Uint8Array(cols * rows * 2);
  for (let c = 0; c < cols; c++) for (let r = 0, was = 0; r < rows; r++) { const v = w[r * cols + c], d = (v - was) & 65535; was = v; out[c * rows * 2 + r] = d & 255; out[c * rows * 2 + rows + r] = d >> 8; }
  return out;
}
export function uncomb(bytes, stride) {
  const cols = stride / 2, rows = Math.floor(bytes.length / stride), out = new Uint16Array(cols * rows);
  for (let c = 0; c < cols; c++) { const lo = c * rows * 2, hi = lo + rows; for (let r = 0, was = 0; r < rows; r++) { was = (was + bytes[lo + r] + (bytes[hi + r] << 8)) & 65535; out[r * cols + c] = was; } }
  return out.buffer;
}

export function unfold(head, buffer, inst, loops, at, read = (b) => b) {
  const { folds } = head, nu = folds.reduce((s, f) => s + f.units, 0), nr = folds.reduce((s, f) => s + f.rings, 0);
  const units = new DataView(read(buffer.slice(at, at + nu * 36), 36)), rings = new DataView(read(buffer.slice((at += nu * 36), at + nr * 60), 60)), grades = new Uint8Array(buffer, (at += nr * 60), nu + nr);
  at += Math.ceil((nu + nr) / 4) * 4;
  const copies = (f) => (Array.isArray(f.live) ? f.live : Array.from({ length: f.live }, (_, n) => n)), more = Object.fromEntries(GRADES.map((g) => [g, 0]));
  let u = 0, r = 0;
  for (const f of folds) { const n = copies(f).length; for (let k = 0; k < f.units; k++) more[GRADES[grades[u++]]] += n; for (let k = 0; k < f.rings; k++) more[GRADES[grades[nu + r++]]] += n; }
  const grow = (old, groups, size, names) => {
    const next = []; let first = 0;
    for (const name of names) { const g = groups.find((v) => v.grade === name), had = g?.count ?? 0, all = had + more[name]; if (!all) continue; next.push({ grade: name, first, count: all, seen: g?.seen ?? 0, from: g?.first ?? 0, had }); first += all; }
    const out = new Uint8Array(first * size), was = new Uint8Array(old);
    for (const g of next) out.set(was.subarray(g.from * size, (g.from + g.had) * size), g.first * size);
    return { out: out.buffer, next, put: Object.fromEntries(next.map((g) => [g.grade, g.first + g.had])) };
  };
  const a = grow(inst, head.groups, 36, GRADES.slice(0, 8)), b = grow(loops, head.hoops ?? [], 60, GRADES.slice(8)), av = new DataView(a.out), bv = new DataView(b.out);
  u = 0; r = 0;
  for (const f of folds) {
    const list = copies(f), [x, y, z] = f.axis;
    const spin = (v, c, s) => { const k = (x * v[0] + y * v[1] + z * v[2]) * (1 - c); return [v[0] * c + (y * v[2] - z * v[1]) * s + x * k, v[1] * c + (z * v[0] - x * v[2]) * s + y * k, v[2] * c + (x * v[1] - y * v[0]) * s + z * k]; };
    const move = (p, n, c, s) => (f.step ? p.map((v, k) => v + f.step[k] * n) : spin(p.map((v, k) => v - f.at[k]), c, s).map((v, k) => v + f.at[k]));
    for (let k = 0; k < f.units + f.rings; k++) {
      const ring = k >= f.units, from = ring ? rings : units, base = ring ? r++ * 60 : u++ * 36, size = ring ? 60 : 36, grade = GRADES[grades[ring ? nu + r - 1 : u - 1]], to = ring ? bv : av, put = ring ? b.put : a.put;
      const mid = [0, 4, 8].map((o) => from.getFloat32(base + o, true)), one = ring ? [0, 1, 2].map((j) => from.getInt16(base + 16 + j * 2, true) / 32767) : [0, 1, 2].map((j) => open(from.getUint16(base + 16 + j * 2, true))), two = ring ? [0, 1, 2].map((j) => from.getInt16(base + 24 + j * 2, true) / 32767) : [0, 1, 2].map((j) => open(from.getUint16(base + 24 + j * 2, true)));
      for (const n of list) {
        const o = put[grade]++ * size, c = f.step ? 1 : Math.cos(f.turn * n), s = f.step ? 0 : Math.sin(f.turn * n);
        for (let j = 0; j < size; j += 4) to.setUint32(o + j, from.getUint32(base + j, true), true);
        move(mid, n, c, s).forEach((v, j) => to.setFloat32(o + j * 4, v, true));
        if (f.step) continue;
        const p = spin(one, c, s), q = spin(two, c, s);
        for (let j = 0; j < 3; j++) if (ring) { to.setInt16(o + 16 + j * 2, Math.round(p[j] * 32767), true); to.setInt16(o + 24 + j * 2, Math.round(q[j] * 32767), true); } else { to.setUint16(o + 16 + j * 2, shut(p[j]), true); to.setUint16(o + 24 + j * 2, shut(q[j]), true); }
      }
    }
  }
  head.groups = a.next; head.hoops = b.next; head.count = a.out.byteLength / 36; head.loops = b.out.byteLength / 60;
  return { inst: a.out, loops: b.out, at };
}
