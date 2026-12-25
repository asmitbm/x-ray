export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const step = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const join = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h); };
export const less = (a, b, k = 0) => (k ? -join(-a, b, k) : Math.max(a, -b));
export const flat = (x, y, w, h, r) => { const a = Math.abs(x) - w + r, b = Math.abs(y) - h + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
export const soft = (x, y, w, h, r, n = 2.6) => { const a = Math.abs(x) - w + r, b = Math.abs(y) - h + r; return Math.min(Math.max(a, b), 0) + (Math.max(a, 0) ** n + Math.max(b, 0) ** n) ** (1 / n) - r; };
export const rise = (d, z, half, r) => { const a = d + r, b = Math.abs(z) - half + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
export const block = ([x, y, z], [cx, cy, cz], [w, h, d], r) => { const a = Math.abs(x - cx) - w + r, b = Math.abs(y - cy) - h + r, c = Math.abs(z - cz) - d + r; return Math.min(Math.max(a, b, c), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) - r; };
export const rod = (across, along, r, half, round) => rise(across - r, along, half, round);
export const heights = ({ box: [bx, by, bw, bh], n, top }, { floor = 3, blur = 4, fill = 0 } = {}) => {
  let g = Float32Array.from(top, (v) => (v > floor ? v : NaN));
  const away = new Uint8Array(n * n), queue = [];
  for (let i = 0; i < n; i++) for (const q of [i, (n - 1) * n + i, i * n, i * n + n - 1]) if (Number.isNaN(g[q]) && !away[q]) { away[q] = 1; queue.push(q); }
  while (queue.length) { const q = queue.pop(), x = q % n, y = (q - x) / n; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (a >= 0 && b >= 0 && a < n && b < n) { const r = b * n + a; if (!away[r] && Number.isNaN(g[r])) { away[r] = 1; queue.push(r); } } }
  for (let round = 0; round < fill; round++) { const next = g.slice(); for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (Number.isNaN(g[y * n + x]) && !away[y * n + x]) { let s = 0, c = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const v = g[(y + b) * n + x + a]; if (!Number.isNaN(v)) { s += v; c++; } } if (c > 2) next[y * n + x] = s / c; } g = next; }
  const solid = Uint8Array.from(g, (v) => (Number.isNaN(v) ? 0 : 1));
  for (let round = 0; round < blur; round++) { const next = g.slice(); for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (solid[y * n + x]) { let s = 0, c = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const v = g[(y + b) * n + x + a]; if (!Number.isNaN(v)) { const w = a && b ? 1 : a || b ? 2 : 4; s += v * w; c += w; } } next[y * n + x] = s / c; } g = next; }
  const edge = new Float32Array(n * n).fill(1e3);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = solid[y * n + x]; if ((x && solid[y * n + x - 1] !== v) || (y && solid[(y - 1) * n + x] !== v) || (x < n - 1 && solid[y * n + x + 1] !== v) || (y < n - 1 && solid[(y + 1) * n + x] !== v)) edge[y * n + x] = 0.5; }
  const relax = (x, y, dx, dy, w) => { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) return; const v = edge[Y * n + X] + w; if (v < edge[y * n + x]) edge[y * n + x] = v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { relax(x, y, -1, 0, 1); relax(x, y, 0, -1, 1); relax(x, y, -1, -1, 1.414); relax(x, y, 1, -1, 1.414); }
  for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) { relax(x, y, 1, 0, 1); relax(x, y, 0, 1, 1); relax(x, y, 1, 1, 1.414); relax(x, y, -1, 1, 1.414); }
  let rim = edge.map((v, i) => (solid[i] ? -v : v) * (bw / n));
  for (let round = 0; round < 9; round++) { const next = rim.slice(); for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) next[y * n + x] = (rim[y * n + x] * 2 + rim[y * n + x - 1] + rim[y * n + x + 1] + rim[(y - 1) * n + x] + rim[(y + 1) * n + x]) / 6; rim = next; }
  for (let i = 0; i < g.length; i++) if (Number.isNaN(g[i])) g[i] = 0;
  const spread = g.slice();
  for (let round = 0; round < 14; round++) for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (!solid[y * n + x] && !spread[y * n + x]) { let s = 0, c = 0; for (const q of [y * n + x - 1, y * n + x + 1, (y - 1) * n + x, (y + 1) * n + x]) if (spread[q]) { s += spread[q]; c++; } if (c) spread[y * n + x] = s / c; }
  const read = (field) => (x, y) => { const fx = clamp(((x - bx) / bw) * n - 0.5, 1, n - 2.001), fy = clamp(((y - by) / bh) * n - 0.5, 1, n - 2.001), a = Math.floor(fx), b = Math.floor(fy), u = fx - a, v = fy - b; return field[b * n + a] * (1 - u) * (1 - v) + field[b * n + a + 1] * u * (1 - v) + field[(b + 1) * n + a] * (1 - u) * v + field[(b + 1) * n + a + 1] * u * v; };
  return { up: read(spread), rim: read(rim), cell: bw / n };
};
export const lift = (map, x, y, z) => { const e = map.cell * 1.5, h = map.up(x, y), gx = (map.up(x + e, y) - map.up(x - e, y)) / (2 * e), gy = (map.up(x, y + e) - map.up(x, y - e)) / (2 * e); return (z - h) / Math.sqrt(1 + gx * gx + gy * gy); };
