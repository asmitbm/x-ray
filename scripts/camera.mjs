const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const many = (A, B) => A.map((row) => [0, 1, 2].map((k) => row[0] * B[0][k] + row[1] * B[1][k] + row[2] * B[2][k]));
const sum = (e) => e.reduce((s, v) => s + v * v, 0);
const spin = ([x, y, z]) => {
  const a = Math.hypot(x, y, z) || 1e-12, u = [x / a, y / a, z / a], c = Math.cos(a), s = Math.sin(a), v = 1 - c;
  return [
    [c + u[0] * u[0] * v, u[0] * u[1] * v - u[2] * s, u[0] * u[2] * v + u[1] * s],
    [u[1] * u[0] * v + u[2] * s, c + u[1] * u[1] * v, u[1] * u[2] * v - u[0] * s],
    [u[2] * u[0] * v - u[1] * s, u[2] * u[1] * v + u[0] * s, c + u[2] * u[2] * v],
  ];
};
const FAR = 5, FOCAL = 6, BEND = 7, MIDDLE = 8, STRETCH = 10, SLANT = 11;
const LENGTHS = new Set([3, 4]);

function solveOne({ marks, size, middle, focal, film, hold }) {
  const used = marks.filter((m) => !m.check), n = used.length;
  const centre = [0, 1, 2].map((k) => used.reduce((s, m) => s + m.at[k], 0) / n);
  const spread = Math.sqrt(used.reduce((s, m) => s + m.at.reduce((q, v, k) => q + (v - centre[k]) ** 2, 0), 0) / n);
  const held = focal ?? null, foot = middle ?? size.map((v) => v / 2), lens = !film && n >= 12, loose = film && !middle && n >= (hold ? 6 : 8), scanned = film && n >= 10;
  const free = [...(hold ? [2] : [0, 1, 2]), 3, 4, FAR, ...(held ? [] : [FOCAL]), ...(lens ? [BEND] : []), ...(loose ? [MIDDLE, MIDDLE + 1] : []), ...(scanned ? [STRETCH, SLANT] : [])];
  const nudge = (k) => (LENGTHS.has(k) ? spread * 1e-4 : 1e-5), unit = (k) => (LENGTHS.has(k) ? spread : 1);

  const seen = (q, at, base) => {
    const R = many(spin(q.slice(0, 3)), base), f = held ?? Math.exp(q[FOCAL]), p = at.map((v, k) => v - centre[k]), c = [0, 1, 2].map((k) => dot(R[k], p)), z = c[2] + Math.exp(q[FAR]);
    if (z < spread * 0.05) return [1e6, 1e6];
    const x = (c[0] + q[3]) / z, y = (c[1] + q[4]) / z, b = 1 + (lens ? q[BEND] * (x * x + y * y) : 0);
    return [foot[0] + q[MIDDLE] * size[0] + f * (x * b + q[SLANT] * y), foot[1] + q[MIDDLE + 1] * size[0] + f * y * b * (1 + q[STRETCH])];
  };
  const errors = (q, base) => {
    const out = [];
    for (const m of used) { const p = seen(q, m.at, base); out.push(p[0] - m.px[0], p[1] - m.px[1]); }
    if (lens) out.push(q[BEND] * 40);
    if (loose) out.push(q[MIDDLE] * 0.3, q[MIDDLE + 1] * 0.3);
    if (scanned) out.push(q[STRETCH] * 5, q[SLANT] * 5);
    return out;
  };
  const slopes = (q, base, e) => free.map((k) => { const h = nudge(k), v = q.slice(); v[k] += h; return errors(v, base).map((w, i) => (w - e[i]) / h); });

  const settle = (start, base, rounds) => {
    let q = start.slice(), e = errors(q, base), cost = sum(e), damp = 1e-2;
    for (let round = 0; round < rounds; round++) {
      const J = slopes(q, base, e), size = free.length, A = J.map((a) => J.map((b) => a.reduce((s, v, i) => s + v * b[i], 0))), g = J.map((a) => a.reduce((s, v, i) => s + v * e[i], 0));
      let done = false;
      for (let tries = 0; tries < 7; tries++) {
        const M = A.map((row, i) => [...row.map((v, j) => (i === j ? v * (1 + damp) + 1e-12 : v)), -g[i]]);
        for (let i = 0; i < size; i++) {
          let p = i;
          for (let j = i + 1; j < size; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
          [M[i], M[p]] = [M[p], M[i]];
          const d = M[i][i] || 1e-18;
          for (let j = 0; j < size; j++) if (j !== i) { const f = M[j][i] / d; if (f) for (let k = i; k <= size; k++) M[j][k] -= f * M[i][k]; }
        }
        const v = q.slice();
        free.forEach((k, i) => (v[k] += Math.max(-1, Math.min(1, M[i][size] / (M[i][i] || 1e-18) / unit(k))) * unit(k)));
        const e2 = errors(v, base), c2 = sum(e2);
        if (c2 < cost) { done = cost - c2 < cost * 1e-9; q = v; e = e2; cost = c2; damp = Math.max(1e-9, damp * 0.3); break; }
        damp *= 6;
        if (tries === 6) done = true;
      }
      if (done) break;
    }
    return { q, cost, base };
  };

  const across = Math.max(...[0, 1].map((k) => Math.max(...used.map((m) => m.px[k])) - Math.min(...used.map((m) => m.px[k]))));
  const luck = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(7), starts = [], guesses = held ? [held] : film ? [size[0] * 3, size[0] * 12] : [size[0], size[0] * 3];
  const begin = (base) => { for (const f of guesses) starts.push(settle([0, 0, 0, 0, 0, Math.log((f * spread * 2.4) / across), Math.log(f), 0, 0, 0, 0, 0], base, 14)); };
  if (hold) for (let turn = 0; turn < 8; turn++) begin(many(spin([0, 0, (turn * Math.PI) / 4]), hold));
  else for (let k = 0; k < 60; k++) {
    let v;
    do v = [luck() * 2 - 1, luck() * 2 - 1, luck() * 2 - 1, luck() * 2 - 1]; while (Math.hypot(...v) > 1 || Math.hypot(...v) < 0.1);
    const l = Math.hypot(...v), [w, x, y, z] = v.map((c) => c / l);
    begin([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]);
  }
  starts.sort((a, b) => a.cost - b.cost);
  const best = starts.slice(0, 6).map((s) => settle(s.q, s.base, 120)).sort((a, b) => a.cost - b.cost)[0], { q, base } = best;
  const length = held ?? Math.exp(q[FOCAL]), turn = many(spin(q.slice(0, 3)), base), back = [q[3], q[4], Math.exp(q[FAR])];
  const eye = [0, 1, 2].map((k) => centre[k] - (turn[0][k] * back[0] + turn[1][k] * back[1] + turn[2][k] * back[2]));
  const far = (at) => dot(turn[2], at.map((v, k) => v - eye[k]));

  const doubt = () => {
    const e = errors(q, base), J = slopes(q, base, e), n = free.length, noise = Math.max(1, sum(e) / Math.max(1, e.length - n)), M = J.map((a, i) => [...J.map((b) => a.reduce((s, v, k) => s + v * b[k], 0)), ...free.map((_, k) => (k === i ? 1 : 0))]);
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
      [M[i], M[p]] = [M[p], M[i]];
      const d = M[i][i] || 1e-18;
      for (let k = 0; k < 2 * n; k++) M[i][k] /= d;
      for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i]; for (let k = 0; k < 2 * n; k++) M[j][k] -= f * M[i][k]; }
    }
    const at = free.indexOf(FAR);
    return Math.sqrt(Math.max(0, M[at][n + at] * noise));
  };
  const off = marks.map((m) => { const p = seen(q, m.at, base), px = Math.hypot(p[0] - m.px[0], p[1] - m.px[1]); return { ...m, off: px, mm: (px * far(m.at)) / length }; });
  return { cost: best.cost, turn, eye, focal: length, held, middle: [foot[0] + q[MIDDLE] * size[0], foot[1] + q[MIDDLE + 1] * size[0]], bend: lens ? q[BEND] : 0, stretch: q[STRETCH], slant: q[SLANT], lens, centre, spread, used, off, doubt: doubt(), far, seen: (at) => seen(q, at, base) };
}

export function solveCamera({ marks, size, middle = null, focal = null, film = false, hold = null, mirrored = null }) {
  const used = marks.filter((m) => !m.check).length, least = hold ? 4 : focal ? 4 : 6;
  if (used < least) throw new Error(`${used} marks to solve with; ${least} is the fewest${focal ? "" : ", or give the focal length in pixels"}`);
  const plain = () => ({ ...solveOne({ marks, size, middle, focal, film, hold }), mirrored: false });
  const flipped = () => {
    const over = ([u, v]) => [size[0] - u, v], got = solveOne({ marks: marks.map((m) => ({ ...m, px: over(m.px) })), size, middle: middle && over(middle), focal, film, hold });
    return { ...got, mirrored: true, seen: (at) => over(got.seen(at)), off: got.off.map((m, i) => ({ ...m, px: marks[i].px })) };
  };
  if (!film) return plain();
  if (mirrored !== null) return mirrored ? flipped() : plain();
  const both = [plain(), flipped()].sort((a, b) => a.cost - b.cost);
  return { ...both[0], other: both[1].cost };
}

export function describe(cam, { focal = null, eye = "eye" } = {}) {
  const { used, off, spread } = cam, said = [];
  said.push(`${cam.far(cam.centre).toFixed(0)} mm from the marks · ${eye} at (${cam.eye.map((v) => v.toFixed(1)).join(", ")}) · focal length ${cam.focal.toFixed(0)} px${focal ? " as given" : ""}${cam.lens ? ` · lens bend ${cam.bend.toFixed(3)}` : ""}`);
  if (cam.doubt > 0.05) said.push(`  the distance could be ${Math.round(Math.min(cam.doubt, 9) * 100)}% off: ${focal ? "the marks lie too close together" : "the marks lie almost in one plane, or too close together. Add marks at other depths, or give the focal length in pixels"}`);
  const solved = off.filter((m) => !m.check).map((m) => m.mm).sort((a, b) => a - b), usual = solved[Math.floor(solved.length / 2)], checks = off.filter((m) => m.check);
  said.push(`marks · ${used.length} solved, half of them within ${usual.toFixed(2)} mm, worst ${solved.at(-1).toFixed(2)} mm${checks.length ? ` · ${checks.length} left out as a check: ${checks.map((m) => `${m.name} ${m.mm.toFixed(2)}`).join(", ")} mm` : ""}`);
  const bad = off.filter((m) => m.mm > Math.max(usual * 3.5, spread * 0.004)).sort((a, b) => b.mm - a.mm);
  if (bad.length) said.push(`  look again at: ${bad.slice(0, 8).map((m) => `${m.name ?? m.at.join(",")} ${m.mm.toFixed(2)} mm (${m.off.toFixed(1)} px)`).join(" · ")}`);
  return said;
}
