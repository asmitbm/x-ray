const TAU = Math.PI * 2;
export function units() {
  const v = [], ix = [], out = {};
  const put = (p, w, n) => { v.push(p[0], p[1], p[2], w, n[0], n[1], n[2], 0); return v.length / 8 - 1; };
  const shape = (name, make) => { const first = ix.length; make((a, b, c) => ix.push(a, b, c)); out[name] = { first, count: ix.length - first }; };
  shape("box", (tri) => { for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { const a = (f + 1) % 3, b = (f + 2) % 3, n = [0, 0, 0]; n[f] = s; const at = (x, y) => { const p = [0, 0, 0]; p[f] = s; p[a] = x; p[b] = y; return put(p, 1, n); }, q = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)]; if (s > 0) { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } else { tri(q[0], q[2], q[1]); tri(q[0], q[3], q[2]); } } });
  shape("chip", (tri) => {
    const ids = {}, signs = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) signs.push([x, y, z]);
    for (const s of signs) ids[s] = [0, 1, 2].map((f) => { const n = [0, 0, 0]; n[f] = s[f]; return put(s, 3 + f, n); });
    const face = (q, out) => { const [a, b, c] = q.slice(0, 3).map((k) => { const r = signs.flatMap((s) => ids[s].map((id, f) => [id, s, f])).find((e) => e[0] === k); return r[1].map((v, i) => v * (i === r[2] ? 1 : 0.8)); }), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const good = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] > 0; for (let i = 1; i + 1 < q.length; i++) if (good) tri(q[0], q[i], q[i + 1]); else tri(q[0], q[i + 1], q[i]); };
    for (let f = 0; f < 3; f++) for (const side of [-1, 1]) { const a = (f + 1) % 3, d = (f + 2) % 3, pick = (p, q) => { const s = [0, 0, 0]; s[f] = side; s[a] = p; s[d] = q; return ids[s][f]; }, n = [0, 0, 0]; n[f] = side; face([pick(-1, -1), pick(1, -1), pick(1, 1), pick(-1, 1)], n); }
    for (let e = 0; e < 3; e++) for (const p of [-1, 1]) for (const q of [-1, 1]) { const a = (e + 1) % 3, d = (e + 2) % 3, s0 = [0, 0, 0], s1 = [0, 0, 0], n = [0, 0, 0]; s0[a] = s1[a] = n[a] = p; s0[d] = s1[d] = n[d] = q; s0[e] = -1; s1[e] = 1; face([ids[s0][a], ids[s1][a], ids[s1][d], ids[s0][d]], n); }
    for (const s of signs) face(ids[s], s);
  });
  [8, 20, 72].forEach((n, i) => shape(`tube${i}`, (tri) => {
    const c = (k) => [Math.cos((k / n) * TAU), Math.sin((k / n) * TAU)];
    const ring = (za, wa, zb, wb, normal) => { const a = [], b = []; for (let k = 0; k <= n; k++) { const [x, y] = c(k); a.push(put([x, y, za], wa, normal(x, y))); b.push(put([x, y, zb], wb, normal(x, y))); } for (let k = 0; k < n; k++) { tri(a[k], a[k + 1], b[k + 1]); tri(a[k], b[k + 1], b[k]); } };
    ring(-1, 1, 1, 1, (x, y) => [x, y, 0]);
    ring(1, 0, -1, 0, (x, y) => [-x, -y, 0]);
    ring(1, 1, 1, 0, () => [0, 0, 1]);
    ring(-1, 0, -1, 1, () => [0, 0, -1]);
  }));
  [[4, 6], [8, 12], [20, 32]].forEach(([r, n], i) => shape(`ball${i}`, (tri) => {
    const at = []; for (let a = 0; a <= r; a++) for (let b = 0; b <= n; b++) { const t = (a / r) * Math.PI, p = (b / n) * TAU, q = [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)]; at.push(put(q, 1, q)); }
    for (let a = 0; a < r; a++) for (let b = 0; b < n; b++) { const k = a * (n + 1) + b; if (a) tri(at[k], at[k + n + 1], at[k + 1]); if (a < r - 1) tri(at[k + 1], at[k + n + 1], at[k + n + 2]); }
  }));
  shape("lens", (tri) => {
    const n = 40, m = 6;
    for (const s of [-1, 1]) { const g = []; for (let a = 0; a <= m; a++) for (let b = 0; b <= n; b++) { const r = a / m, x = r * Math.cos((b / n) * TAU), y = r * Math.sin((b / n) * TAU), l = Math.hypot(0.3 * r, 1); g.push(put([x, y, s], 2, [(0.3 * x) / l, (0.3 * y) / l, s / l])); } for (let a = 0; a < m; a++) for (let b = 0; b < n; b++) { const k = a * (n + 1) + b, q = [g[k], g[k + n + 1], g[k + n + 2], g[k + 1]]; if (s > 0) { tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } else { tri(q[0], q[2], q[1]); tri(q[0], q[3], q[2]); } } }
    const e = []; for (let b = 0; b <= n; b++) { const x = Math.cos((b / n) * TAU), y = Math.sin((b / n) * TAU); e.push([put([x, y, -1], 2, [x, y, 0]), put([x, y, 1], 2, [x, y, 0])]); }
    for (let b = 0; b < n; b++) { tri(e[b][0], e[b + 1][0], e[b + 1][1]); tri(e[b][0], e[b + 1][1], e[b][1]); }
  });
  [10, 30, 96].forEach((n, i) => shape(`ring${i}`, (tri) => {
    const at = (t, s, k, kind) => { v.push(t, s, k, kind, 0, 0, 0, 0); return v.length / 8 - 1; }, quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    for (let j = 0; j < n; j++) {
      const a = (j / n) * 2 - 1, b = ((j + 1) / n) * 2 - 1;
      quad(at(a, -1, 0, 0), at(b, -1, 0, 0), at(b, 1, 0, 0), at(a, 1, 0, 0));
      quad(at(b, -1, 1, 1), at(a, -1, 1, 1), at(a, 1, 1, 1), at(b, 1, 1, 1));
      quad(at(a, 1, 1, 2), at(a, 1, 0, 2), at(b, 1, 0, 2), at(b, 1, 1, 2));
      quad(at(b, -1, 1, 2), at(b, -1, 0, 2), at(a, -1, 0, 2), at(a, -1, 1, 2));
    }
    quad(at(1, -1, 1, 3), at(1, 1, 1, 3), at(1, 1, 0, 3), at(1, -1, 0, 3));
    quad(at(-1, -1, 0, 3), at(-1, 1, 0, 3), at(-1, 1, 1, 3), at(-1, -1, 1, 3));
  }));
  return { vertices: new Float32Array(v), indices: new Uint32Array(ix), shapes: out };
}
export const PIECE = { mid: "float32x3", label: "uint8x4", u: "float16x4", v: "float16x4", mu: "float16x2" };
export const RING = { mid: "float32x3", label: "uint8x4", axis: "snorm16x4", up: "snorm16x4", rad: "float32x4", size: "float32x2", mu: "float16x2" };
export const BARE = { spot: "unorm16x4", fold: "snorm16x2", label: "uint8x4", mu: "float16x2", skin: "snorm16x2" };
