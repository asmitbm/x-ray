export function bodySurfaces({ outline, plateau, edge, front, flank }, { n, box, thick }) {
  const [bx, by, bw, bh] = box, half = thick / 2;
  const table = (rows) => (x) => {
    if (x <= rows[0][0]) return rows[0][1];
    for (let i = 1; i < rows.length; i++) if (x <= rows[i][0]) { const [a, u] = rows[i - 1], [b, v] = rows[i]; return b === a ? v : u + ((v - u) * (x - a)) / (b - a); }
    return rows[rows.length - 1][1];
  };
  const away = (loop) => {
    const m = loop.length, flat = new Float64Array(m * 4);
    loop.forEach(([x, y], i) => { const [u, v] = loop[(i + 1) % m]; flat.set([x, y, u - x, v - y], i * 4); });
    return (x, y) => {
      let near = Infinity, inside = false;
      for (let i = 0; i < flat.length; i += 4) {
        const ax = x - flat[i], ay = y - flat[i + 1], ex = flat[i + 2], ey = flat[i + 3], t = Math.max(0, Math.min(1, (ax * ex + ay * ey) / (ex * ex + ey * ey || 1))), dx = ax - ex * t, dy = ay - ey * t;
        near = Math.min(near, dx * dx + dy * dy);
        if (flat[i + 1] > y !== flat[i + 1] + ey > y && x < flat[i] + (ay * ex) / (ey || 1e-12)) inside = !inside;
      }
      return (inside ? -1 : 1) * Math.sqrt(near);
    };
  };
  const eased = (at, from) => { const value = at(from), slope = (at(from + 0.03) - at(from - 0.03)) / 0.06; return (x) => (x > from ? at(x) : value + slope * (Math.max(-2, x) - from)); };
  const edgeAt = eased(table(edge), 0.3), frontAt = eased(table(front), 0.3), flankAt = table(flank), past = away(outline), beyond = away(plateau), deepest = edge[edge.length - 1][1];
  const back = new Float64Array(n * n), face = new Float64Array(n * n), low = Math.max(...plateau.map((q) => q[1])) + flank[flank.length - 1][0];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = bx + ((i + 0.5) / n) * bw, y = by + ((j + 0.5) / n) * bh, at = j * n + i;
    const middle = Math.abs(x) < 30.6 && Math.abs(y) < 55, rim = middle ? 6 : -past(x, y);
    back[at] = half - (edgeAt(rim) + (y < low ? flankAt(Math.max(0, beyond(x, y))) : deepest) - deepest);
    face[at] = frontAt(rim);
  }
  const sharpen = (a) => {
    const line = new Float64Array(n), c = new Float64Array(n);
    const solve = (from, step) => {
      let b = 5 / 6;
      line[0] = a[from] / b;
      for (let i = 1; i < n; i++) { c[i] = 1 / 6 / b; b = (i === n - 1 ? 5 / 6 : 4 / 6) - c[i] / 6; line[i] = (a[from + i * step] - line[i - 1] / 6) / b; }
      for (let i = n - 2; i >= 0; i--) line[i] -= c[i + 1] * line[i + 1];
      for (let i = 0; i < n; i++) a[from + i * step] = line[i];
    };
    for (let j = 0; j < n; j++) solve(j * n, 1);
    for (let i = 0; i < n; i++) solve(i, n);
    return Array.from(a);
  };
  return { back: sharpen(back), face: sharpen(face) };
}
