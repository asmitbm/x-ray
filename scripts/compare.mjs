export const compare = async ({ shot, url, state, from, to, axes: [across, up], tile, reach, spots, mask = [], map = null }) => {
  const open = async (src) => { const image = new Image(); image.src = src; await image.decode(); return image; };
  const [ours, real] = [await open(shot), await open(url)];
  const lo = [Math.min(to[0], to[2]), Math.min(to[1], to[3])], span = [Math.abs(to[2] - to[0]), Math.abs(to[3] - to[1])], per = Math.min(12, 900 / Math.max(...span));
  const flip = [Math.sign(state.rows[0][across] || state.rows[1][across]) || 1, Math.sign(state.rows[1][up] || state.rows[0][up]) || 1], turned = Math.abs(state.rows[0][across]) < 0.5;
  const m = [state.rows[0][across] * state.scale, state.rows[1][across] * state.scale, state.rows[0][up] * state.scale, state.rows[1][up] * state.scale], det = m[0] * m[3] - m[1] * m[2], k = ours.width / state.w;
  const back = (x, y) => { const u = x / k - state.offset[0], v = y / k - state.offset[1]; return [(m[3] * u - m[2] * v) / det, (m[0] * v - m[1] * u) / det]; };
  const known = map ? (x, y) => [map[0] * x + map[1] * y + map[2], map[3] * x + map[4] * y + map[5]] : (x, y) => [to[0] + ((x - from[0]) * (to[2] - to[0])) / (from[2] - from[0]), to[1] + ((y - from[1]) * (to[3] - to[1])) / (from[3] - from[1])];
  const spotOn = (v, k, per) => (flip[k] > 0 ? (v - lo[k]) * per : (lo[k] + span[k] - v) * per);
  const hidden = mask.map(([x0, y0, x1, y1]) => { const [p, q] = [known(x0, y0), known(x1, y1)].map((r) => r.map((v, k) => spotOn(v, k, 1))); return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; });
  const under = (x, y, w, h) => hidden.reduce((s, [x0, y0, x1, y1]) => s + Math.max(0, Math.min(x + w, x1) - Math.max(x, x0)) * Math.max(0, Math.min(y + h, y1) - Math.max(y, y0)), 0) / (w * h);
  const lay = (per) => {
    const W = Math.round(span[0] * per), H = Math.round(span[1] * per), place = (v, k) => spotOn(v, k, per);
    const affine = (pen, map, w, h) => { const o = map(0, 0), a = map(w, 0), b = map(0, h), p = (q) => [place(q[0], 0), place(q[1], 1)], [O, A, B] = [p(o), p(a), p(b)]; pen.setTransform((A[0] - O[0]) / w, (A[1] - O[1]) / w, (B[0] - O[0]) / h, (B[1] - O[1]) / h, O[0], O[1]); };
    const grid = (draw) => { const c = document.createElement("canvas"); [c.width, c.height] = [W, H]; const pen = c.getContext("2d", { willReadFrequently: true }); pen.imageSmoothingQuality = "high"; pen.fillStyle = "#000"; pen.fillRect(0, 0, W, H); draw(pen); return pen.getImageData(0, 0, W, H).data; };
    const A = grid((pen) => { affine(pen, back, ours.width, ours.height); pen.drawImage(ours, 0, 0); });
    const B = grid((pen) => { affine(pen, known, real.width, real.height); pen.drawImage(real, 0, 0); });
    return { W, H, A, B };
  };
  const grey = (d) => Float64Array.from({ length: d.length / 4 }, (_, i) => (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255);
  const { W, H, A, B } = lay(per);
  const mean = (a, r) => {
    const s = new Float64Array((W + 1) * (H + 1)), out = new Float64Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0, row = 0; x < W; x++) { row += a[y * W + x]; s[(y + 1) * (W + 1) + x + 1] = s[y * (W + 1) + x + 1] + row; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(W, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(H, y + r + 1); out[y * W + x] = (s[y1 * (W + 1) + x1] - s[y0 * (W + 1) + x1] - s[y1 * (W + 1) + x0] + s[y0 * (W + 1) + x0]) / ((x1 - x0) * (y1 - y0)); }
    return out;
  };
  const side = Math.round(tile * per), far = Math.round(reach * per), ring = Math.max(4, Math.round(side * 0.6));
  const local = (g) => { const m1 = mean(g, ring), m2 = mean(g.map((v) => v * v), ring), rough = new Float64Array(W * H), out = new Float64Array(W * H); for (let i = 0; i < W * H; i++) { rough[i] = Math.sqrt(Math.max(0, m2[i] - m1[i] ** 2)); out[i] = (g[i] - m1[i]) / (rough[i] + 0.02); } return { out: mean(out, 1), rough }; };
  const edges = (g) => { const s = mean(g, 1), out = new Float64Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; out[i] = Math.hypot(s[i + 1] - s[i - 1], s[i + W] - s[i - W]); } return mean(out, 1); };
  const link = (a, b, x0, y0, w, h, dx = 0, dy = 0) => {
    let n = 0, sa = 0, sb = 0, aa = 0, bb = 0, ab = 0;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const p = a[y * W + x], q = b[Y * W + X]; n++; sa += p; sb += q; aa += p * p; bb += q * q; ab += p * q; }
    const va = aa / n - (sa / n) ** 2, vb = bb / n - (sb / n) ** 2; return n < 20 || va < 1e-7 || vb < 1e-7 ? 0 : (ab / n - (sa * sb) / n / n) / Math.sqrt(va * vb);
  };
  const ga = grey(A), gb = grey(B), la = local(ga), lb = local(gb), ea = local(edges(ga)), eb = local(edges(gb));
  const straight = link(la.out, lb.out, 0, 0, W, H), byEdge = link(ea.out, eb.out, 0, 0, W, H), sign = straight < 0 ? -1 : 1, useEdges = byEdge > Math.abs(straight);
  const a = useEdges ? ea.out : la.out, b = useEdges ? eb.out : sign < 0 ? lb.out.map((v) => -v) : lb.out, tiles = [], cut = (r) => [...r].sort((p, q) => p - q)[Math.floor(r.length * 0.5)] * 0.35, thinA = Math.max(0.012, cut(la.rough)), thinB = Math.max(0.012, cut(lb.rough)), ranked = gb.filter((_, i) => i % 23 === 0).sort(), shades = [ranked[Math.floor(ranked.length * 0.005)], ranked[Math.floor(ranked.length * 0.995)]], solid = shades[sign < 0 ? 0 : 1];
  for (let y = 0; y + side / 2 < H; y += side) for (let x = 0; x + side / 2 < W; x += side) {
    const w = Math.min(side, W - x), h = Math.min(side, H - y), avg = (r) => { let s = 0; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) s += r[j * W + i]; return s / w / h; }, inOurs = avg(la.rough) > thinA, inReal = avg(lb.rough) > thinB;
    const at = [flip[0] > 0 ? lo[0] + (x + w / 2) / per : lo[0] + span[0] - (x + w / 2) / per, flip[1] > 0 ? lo[1] + (y + h / 2) / per : lo[1] + span[1] - (y + h / 2) / per];
    if ((!inOurs && !inReal) || under(x / per, y / per, w / per, h / per) > 0.3) { tiles.push({ x, y, w, h, at, kind: "empty" }); continue; }
    if (!inOurs || !inReal) { tiles.push({ x, y, w, h, at, kind: inReal ? "missing" : Math.abs(avg(gb) - solid) < 0.05 * (shades[1] - shades[0]) ? "burnt" : "extra" }); continue; }
    let best = { c: link(a, b, x, y, w, h), dx: 0, dy: 0 }; const still = best.c;
    for (let dy = -far; dy <= far; dy += 2) for (let dx = -far; dx <= far; dx += 2) { const c = link(a, b, x, y, w, h, dx, dy) - 0.0006 * Math.hypot(dx, dy); if (c > best.c) best = { c, dx, dy }; }
    for (let dy = best.dy - 1; dy <= best.dy + 1; dy++) for (let dx = best.dx - 1; dx <= best.dx + 1; dx++) { const c = link(a, b, x, y, w, h, dx, dy) - 0.0006 * Math.hypot(dx, dy); if (c > best.c) best = { c, dx, dy }; }
    const off = Math.hypot(best.dx, best.dy) / per;
    tiles.push({ x, y, w, h, at, still, best: best.c, move: [(best.dx / per) * flip[0], (best.dy / per) * flip[1]], off, kind: best.c < 0.35 ? "wrong" : off > Math.max(0.15, tile * 0.08) && best.c - still > 0.06 ? "moved" : "good" });
  }
  const sheet = document.createElement("canvas"), gap = 16, pen = sheet.getContext("2d"); [sheet.width, sheet.height] = [W * 3 + gap * 2, H + 26]; pen.fillStyle = "#111"; pen.fillRect(0, 0, sheet.width, sheet.height); pen.font = "15px sans-serif";
  const put = (n, title, colour) => { const image = pen.createImageData(W, H); for (let i = 0; i < W * H; i++) { const c = colour(i); image.data[i * 4] = c[0]; image.data[i * 4 + 1] = c[1]; image.data[i * 4 + 2] = c[2]; image.data[i * 4 + 3] = 255; } pen.putImageData(image, n * (W + gap), 26); pen.fillStyle = "#ddd"; pen.fillText(title, n * (W + gap) + 4, 18); };
  const tone = (v) => Math.max(0, Math.min(255, 128 + v * 60));
  put(0, "figure", (i) => [A[i * 4], A[i * 4 + 1], A[i * 4 + 2]]); put(1, "real", (i) => [B[i * 4], B[i * 4 + 1], B[i * 4 + 2]]); put(2, `over each other: figure green, real magenta${useEdges ? " (compared by edges)" : sign < 0 ? " (tones reversed)" : ""}`, (i) => { const p = tone(a[i]), q = tone(b[i]); return [q, p, q]; });
  if (hidden.length) { pen.fillStyle = "rgba(120,120,130,.55)"; for (const n of [0, 1, 2]) for (const [x0, y0, x1, y1] of hidden) { const l = Math.max(0, x0 * per), t = Math.max(0, y0 * per), r = Math.min(W, x1 * per), b = Math.min(H, y1 * per); if (r > l && b > t) pen.fillRect(n * (W + gap) + l, 26 + t, r - l, b - t); } }
  const INK = { moved: "#ffd400", missing: "#ff3b30", extra: "#3b9dff", wrong: "#ff9500", burnt: "#8a8f98" };
  for (const t of tiles) if (INK[t.kind]) { pen.strokeStyle = INK[t.kind]; pen.lineWidth = 2; const X = t.x + 2 * (W + gap), Y = t.y + 26; pen.strokeRect(X + 2, Y + 2, t.w - 4, t.h - 4); if (t.kind === "moved") { const c = [X + t.w / 2, Y + t.h / 2], g = [t.move[0] * per * flip[0] * 2, t.move[1] * per * flip[1] * 2]; pen.beginPath(); pen.moveTo(...c); pen.lineTo(c[0] + g[0], c[1] + g[1]); pen.stroke(); pen.beginPath(); pen.arc(...c, 3, 0, 7); pen.stroke(); } }
  const findSpots = () => {
    const fine = Math.min(24, 2600 / Math.max(...span)), { W: w, H: h, A: a, B: b } = lay(fine), mine = grey(a), theirs = grey(b), size = Math.max(...span);
    const blur = (g, s) => {
      const n = Math.max(1, Math.ceil(s * 2.6)), kernel = Array.from({ length: 2 * n + 1 }, (_, i) => Math.exp(-((i - n) ** 2) / (2 * s * s))), total = kernel.reduce((p, q) => p + q, 0), mid = new Float32Array(w * h), out = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0; for (let i = -n; i <= n; i++) t += kernel[i + n] * g[y * w + Math.max(0, Math.min(w - 1, x + i))]; mid[y * w + x] = t / total; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0; for (let i = -n; i <= n; i++) t += kernel[i + n] * mid[Math.max(0, Math.min(h - 1, y + i)) * w + x]; out[y * w + x] = t / total; }
      return out;
    };
    const wide = (g) => { const some = []; for (let i = 0; i < g.length; i += 37) some.push(g[i]); some.sort((p, q) => p - q); return Math.max(0.05, some[Math.floor(some.length * 0.98)] - some[Math.floor(some.length * 0.05)]); };
    const range = [wide(mine), wide(theirs)], found = [];
    for (const r of [0.0024, 0.0036, 0.0054, 0.008].map((q) => q * size)) {
      const s = (r * fine) / 1.4, near = blur(theirs, s), far = blur(theirs, s * 1.6), gap = Math.max(2, Math.round(s));
      for (let y = gap; y < h - gap; y++) for (let x = gap; x < w - gap; x++) {
        const v = near[y * w + x] - far[y * w + x];
        if (v < 0.07 * range[1]) continue;
        let top = true;
        for (let j = -gap; j <= gap && top; j++) for (let i = -gap; i <= gap; i++) if ((i || j) && near[(y + j) * w + x + i] - far[(y + j) * w + x + i] > v) { top = false; break; }
        if (top) found.push({ x, y, r, v });
      }
    }
    found.sort((p, q) => q.v - p.v);
    const kept = [];
    for (const f of found) if (!kept.some((q) => Math.hypot(q.x - f.x, q.y - f.y) < Math.max(q.r, f.r) * fine * 1.1)) kept.push(f);
    const spokes = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);
    const stands = (g, x, y, r) => { let inner = 0, n = 0; const round = [], at = (u, v) => g[Math.max(0, Math.min(h - 1, Math.round(v))) * w + Math.max(0, Math.min(w - 1, Math.round(u)))]; for (const q of [0, 0.35, 0.7]) for (const [c, s] of spokes) { inner += at(x + c * r * q, y + s * r * q); n++; } for (const q of [1.5, 1.9]) for (const [c, s] of spokes) round.push(at(x + c * r * q, y + s * r * q)); round.sort((p, q) => p - q); return inner / n - round[12]; };
    const reachPx = Math.max(2, Math.min(reach, size * 0.006) * fine), hop = Math.max(1, Math.round(reachPx / 5));
    return kept.map((f) => {
      const r = f.r * fine, there = stands(theirs, f.x, f.y, r) / range[1], still = stands(mine, f.x, f.y, r) / range[0], need = Math.max(0.03, Math.min(0.12, there * 0.3));
      let best = null;
      if (still < need) for (let j = -reachPx; j <= reachPx; j += hop) for (let i = -reachPx; i <= reachPx; i += hop) { const d = Math.hypot(i, j); if (d <= reachPx && (!best || d < best.d) && stands(mine, f.x + i, f.y + j, r) / range[0] >= need) best = { d }; }
      return { at: [flip[0] > 0 ? lo[0] + f.x / fine : lo[0] + span[0] - f.x / fine, flip[1] > 0 ? lo[1] + f.y / fine : lo[1] + span[1] - f.y / fine], px: [(f.x / fine) * per, (f.y / fine) * per], r: f.r, bright: there, kind: still >= need ? "there" : best ? "moved" : "missing", off: (best?.d ?? 0) / fine };
    }).filter((f) => f.bright > 0.06 && under(f.px[0] / per - f.r, f.px[1] / per - f.r, 2 * f.r, 2 * f.r) < 0.5);
  };
  const dots = spots ? findSpots() : null;
  if (dots) for (const d of dots) if (d.kind !== "there") { pen.strokeStyle = d.kind === "missing" ? "#ff2fd0" : "#00e5ff"; pen.lineWidth = 1.5; for (const n of [0, 1]) { pen.beginPath(); pen.arc(d.px[0] + n * (W + gap), d.px[1] + 26, Math.max(3.5, d.r * per * 1.6), 0, 7); pen.stroke(); } }
  return { dots: dots?.map(({ px, ...d }) => d), whole: Math.max(Math.abs(straight), byEdge), how: useEdges ? "edges" : sign < 0 ? "tones, reversed" : "tones", turned, per, size: [W, H], tiles: tiles.map(({ at, kind, best, still, move, off }) => ({ at, kind, best, still, move, off })), sheet: sheet.toDataURL("image/png") };
};
