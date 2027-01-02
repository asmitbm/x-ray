import { exposureReport, muOf, viewOf, alphaOf, REFERENCE_KV } from "./xray-kit.mjs";
import { BEAM_MAX_PARTS, beamPrepare, beamViewMatrix, beamLeanRows, beamLeanOf, beamQuatFromRows, beamQuatToRows, beamQuatMul, beamQuatAxis, beamChordJs, beamHullChordJs, beamHullSdf, beamOpenSpecs, beamHeightSdf, beamTrimSdf, beamInstanceBounds, beamInstanceExtremes, beamSmoothPoints, beamBins, beamExposure, beamShare } from "./beam.mjs";
import { mirrorPrim } from "./parts.mjs";
import { partSolids, componentSolids, boxesOverlap, deepest, instanceSdf, hullSolidSdf, setSolidScale } from "./solids.mjs";
import { explodeReplay, explodeReversals, explodePrefixStates, explodeShifts } from "./explode.mjs";

const fmt = (n) => (Math.round(n * 10) / 10).toString();
const pt = (p) => `(${p.map(fmt).join(", ")})`;

function sheetOf(prepared, rows, { u0, v0, cols, lines, cell }, take) {
  const inst = prepared.instances, [right, down, beam] = rows, ray = (i, j) => { const u = u0 + (i + 0.5) * cell, v = v0 + (j + 0.5) * cell; return [right[0] * u + down[0] * v, right[1] * u + down[1] * v, right[2] * u + down[2] * v]; };
  for (let n = 0; n < prepared.count; n++) {
    const k = n * 20, { min, max } = beamInstanceBounds(inst, k);
    let a = 0, b = 0, c = 0, d = 0;
    for (let q = 0; q < 3; q++) { a += Math.min(right[q] * min[q], right[q] * max[q]); b += Math.max(right[q] * min[q], right[q] * max[q]); c += Math.min(down[q] * min[q], down[q] * max[q]); d += Math.max(down[q] * min[q], down[q] * max[q]); }
    const i0 = Math.max(0, Math.ceil((a - u0) / cell - 0.5 - 1e-6)), i1 = Math.min(cols - 1, Math.floor((b - u0) / cell - 0.5 + 1e-6)), j0 = Math.max(0, Math.ceil((c - v0) / cell - 0.5 - 1e-6)), j1 = Math.min(lines - 1, Math.floor((d - v0) / cell - 0.5 + 1e-6));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const t = beamChordJs(inst, k, ray(i, j), beam); if (t > 0) take(j * cols + i, inst[k + 1], t); }
  }
}

export function coverageReport(prims, { view = "top", kv = REFERENCE_KV, cell = 2.5, threshold = 0.04, maxEmpty = 0.3, burnt = 0.99, maxBurnt = 400, prepared, countShells = false } = {}) {
  prepared = prepared ?? beamPrepare(prims, muOf);
  const rows = beamViewMatrix(view);
  const housings = (prepared.envelope ?? prepared.hulls).filter((h) => h.wall > 0);
  if (!housings.length) return { view, empty: 0, cells: 0, blobs: [], burntBlobs: [], text: `coverage · ${view} view · no housing to measure`, ok: true };
  const right = rows[0], down = rows[1], beam = rows[2];
  let minU = Infinity, minV = Infinity, maxU = -Infinity, maxV = -Infinity;
  for (const h of housings) for (const x of [h.min[0], h.max[0]]) for (const y of [h.min[1], h.max[1]]) for (const z of [h.min[2], h.max[2]]) {
    const u = right[0] * x + right[1] * y + right[2] * z, v = down[0] * x + down[1] * y + down[2] * z;
    minU = Math.min(minU, u); maxU = Math.max(maxU, u); minV = Math.min(minV, v); maxV = Math.max(maxV, v);
  }
  const cols = Math.ceil((maxU - minU) / cell), lines = Math.ceil((maxV - minV) / cell);
  const empty = new Uint8Array(cols * lines), hot = new Uint8Array(cols * lines);
  let insideCount = 0, emptyCount = 0;
  const lit = new Float64Array(cols * lines), all = new Float64Array(cols * lines);
  sheetOf(prepared, rows, { u0: minU, v0: minV, cols, lines, cell }, (at, mu, t) => { all[at] += mu * t; if (mu > 0) lit[at] += mu * t; });
  for (let j = 0; j < lines; j++) for (let i = 0; i < cols; i++) {
    const u = minU + (i + 0.5) * cell, v = minV + (j + 0.5) * cell;
    const o = [right[0] * u + down[0] * v, right[1] * u + down[1] * v, right[2] * u + down[2] * v];
    let silhouette = 0;
    for (const h of housings) silhouette += beamHullChordJs({ ...h, wall: 0 }, o, beam);
    if (silhouette <= 0.5) continue;
    insideCount++;
    let dens = lit[j * cols + i], total = all[j * cols + i];
    for (const h of prepared.hulls) { const d = h.mu * beamHullChordJs(h, o, beam); if (h.wall === 0 || (countShells && d > 0)) dens += d; total += d; }
    if (alphaOf(dens, 1, kv) < threshold) { empty[j * cols + i] = 1; emptyCount++; }
    if (alphaOf(Math.max(0, total), 1, kv) >= burnt) hot[j * cols + i] = 1;
  }
  const blobsOf = (mask) => {
    const seen = new Uint8Array(cols * lines);
    const blobs = [];
    for (let s = 0; s < cols * lines; s++) {
      if (!mask[s] || seen[s]) continue;
      const stack = [s]; seen[s] = 1;
      let n = 0, su = 0, sv = 0;
      while (stack.length) {
        const c = stack.pop(); n++;
        const ci = c % cols, cj = Math.floor(c / cols);
        su += minU + (ci + 0.5) * cell; sv += minV + (cj + 0.5) * cell;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ni = ci + di, nj = cj + dj;
          if (ni < 0 || nj < 0 || ni >= cols || nj >= lines) continue;
          const t = nj * cols + ni;
          if (mask[t] && !seen[t]) { seen[t] = 1; stack.push(t); }
        }
      }
      blobs.push({ cells: n, area: n * cell * cell, u: su / n, v: sv / n });
    }
    return blobs.sort((a, b) => b.cells - a.cells);
  };
  const blobs = blobsOf(empty), burntBlobs = blobsOf(hot);
  const fraction = insideCount ? emptyCount / insideCount : 0;
  const out = [`coverage · ${view} view · ${kv} kV · ${insideCount} cells of ${cell} mm inside the housing · ${(fraction * 100).toFixed(1)}% empty (under ${(threshold * 100).toFixed(0)}% attenuation beyond the shell)`];
  for (const b of blobs.slice(0, 6)) out.push(`  empty region ${b.area.toFixed(0)} mm² at screen (${fmt(b.u)}, ${fmt(b.v)}) mm`);
  const bigBurnt = burntBlobs.filter((b) => b.area > maxBurnt);
  for (const b of bigBurnt.slice(0, 6)) out.push(`  burnt region ${b.area.toFixed(0)} mm² at screen (${fmt(b.u)}, ${fmt(b.v)}) mm: a block with no structure, look at it`);
  const ok = fraction <= maxEmpty;
  out.push(ok ? `coverage passed (limit ${(maxEmpty * 100).toFixed(0)}%)${bigBurnt.length ? ` · ${bigBurnt.length} burnt regions over ${maxBurnt} mm² listed, not failing` : ""}` : `coverage failed: ${(fraction * 100).toFixed(1)}% empty, limit ${(maxEmpty * 100).toFixed(0)}%`);
  return { view, empty: fraction, cells: insideCount, blobs, burntBlobs: bigBurnt, text: out.join("\n"), ok };
}

export function partBounds(prepared) {
  const bounds = new Map();
  const grow = (key, b) => {
    const e = bounds.get(key) ?? { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], samples: [] };
    for (let k = 0; k < 3; k++) { e.min[k] = Math.min(e.min[k], b.min[k]); e.max[k] = Math.max(e.max[k], b.max[k]); }
    if (e.samples.length < 400) e.samples.push(b.min, b.max, b.min.map((v, k) => (v + b.max[k]) / 2));
    bounds.set(key, e);
  };
  const inst = prepared.instances;
  for (let n = 0; n < prepared.count; n++) { const k = n * 20; const part = inst[k + 2]; if (!part || !(inst[k + 1] > 0)) continue; grow(prepared.parts[part - 1], beamInstanceBounds(inst, k)); }
  for (const h of prepared.hulls) if (h.wall === 0 && h.part) grow(prepared.parts[h.part - 1], { min: h.tight.min, max: h.tight.max });
  return bounds;
}

export function containmentReport(prims, { outside = [], margin = 0.3, prepared } = {}) {
  prepared = prepared ?? beamPrepare(prims, muOf);
  const housings = (prepared.envelope ?? prepared.hulls).filter((h) => h.wall > 0);
  if (!housings.length) return { ok: true, text: "containment · no housing to test", failures: [] };
  const housingParts = new Set(prepared.envelope ? [] : housings.map((h) => prepared.parts[h.part - 1]));
  const wall = Math.min(...housings.map((h) => h.wall));
  const openPlanes = (h) => (h.open ?? []).map((spec) => {
    const sign = spec[0] === "-" ? -1 : 1, axis = "xyz".indexOf(spec[spec.length - 1]);
    const face = h.faces.find((f) => f.axis === axis && !f.kind) ?? h.faces.find((f) => f.axis === axis);
    return face ? { axis, sign, plane: face.centre + sign * face.half } : null;
  }).filter(Boolean);
  const hullInside = (h, p) => {
    let q = p, beyond = -Infinity;
    for (const o of openPlanes(h)) {
      const limit = o.plane - o.sign * (h.wall + margin);
      q = q.slice();
      q[o.axis] = o.sign > 0 ? Math.min(q[o.axis], limit) : Math.max(q[o.axis], limit);
      beyond = Math.max(beyond, o.sign * (p[o.axis] - o.plane));
    }
    for (const f of h.faces) if (f.cap) beyond = Math.max(beyond, f.trim ? beamTrimSdf(h, f, p) : beamHeightSdf(f, p));
    return Math.max(beamHullSdf(h, q, h.faces.some((f) => f.cap) ? [] : null) + h.wall, beyond);
  };
  const housingIdx = new Set((prepared.envelope ? prepared.hulls.filter((h) => h.wall > 0) : housings).map((h) => h.part));
  const cuts = [];
  for (let n = 0; n < prepared.count; n++) { const k = n * 20; if (prepared.instances[k + 1] < 0 && housingIdx.has(prepared.instances[k + 2])) cuts.push({ k, b: beamInstanceBounds(prepared.instances, k) }); }
  const inCut = (p) => cuts.some(({ k, b }) => p[0] >= b.min[0] - 0.05 && p[0] <= b.max[0] + 0.05 && p[1] >= b.min[1] - 0.05 && p[1] <= b.max[1] + 0.05 && p[2] >= b.min[2] - 0.05 && p[2] <= b.max[2] + 0.05 && instanceSdf(prepared.instances, k, p) <= 0.05);
  const sdf = (p) => (inCut(p) ? -margin : Math.min(...housings.map((h) => hullInside(h, p))));
  const failures = [];
  const inst = prepared.instances;
  for (let n = 0; n < prepared.count; n++) {
    const k = n * 20;
    const part = inst[k + 2] ? prepared.parts[inst[k + 2] - 1] : "(unnamed)";
    if (outside.some((g) => glob(g, part)) || housingParts.has(part)) continue;
    let worst = -Infinity, where = null;
    for (const c of beamInstanceExtremes(inst, k)) { const d = sdf(c); if (d > worst) { worst = d; where = c; } }
    if (worst > margin) failures.push({ part, by: worst, at: where });
  }
  const byPart = new Map();
  for (const f of failures) { const e = byPart.get(f.part); if (!e || f.by > e.by) byPart.set(f.part, f); }
  const rows = [...byPart.values()].sort((a, b) => b.by - a.by);
  const opens = housings.flatMap((h) => h.open ?? []);
  const out = [`containment · ${prepared.count} primitives against the inner wall of ${housings.length} housing hull${housings.length > 1 ? "s" : ""} (wall ${fmt(wall)} mm, ${fmt(margin)} mm allowed into it${opens.length ? `, open on ${opens.join(", ")}` : ""}) · ${outside.length} parts declared outside`];
  for (const r of rows) out.push(`  ${r.part} reaches ${fmt(r.by)} mm into or past the housing wall at ${pt(r.at)} (${failures.filter((f) => f.part === r.part).length} primitives)`);
  out.push(rows.length ? `containment failed: ${rows.length} parts outside the housing` : "containment passed");
  return { ok: !rows.length, text: out.join("\n"), failures: rows };
}

const glob = (pattern, name) => (pattern.endsWith("*") ? name.startsWith(pattern.slice(0, -1)) : pattern === name);
const pairAllowed = (list, a, b) => list.some(([x, y]) => (glob(x, a) && glob(y, b)) || (glob(x, b) && glob(y, a)));

function pairDepth(a, b, rel = [0, 0, 0], pad = 0) {
  if (!boxesOverlap(a, b, rel, pad)) return { depth: -Infinity, gap: Infinity, at: null };
  const ab = deepest(a, b, rel, { pad });
  const ba = deepest(b, a, rel.map((v) => -v), { pad });
  const worst = ab.distance < ba.distance ? ab : ba;
  return { depth: -worst.distance, gap: worst.distance, at: worst.at };
}

export const sunkLimit = (size) => (size?.length ? Math.min(0.5, Math.max(0.06, 0.004 * Math.max(...size))) : 0.5);

export function sunkReport(prims, { prepared, sunk = 0.5, seated = [], solids } = {}) {
  prepared = prepared ?? beamPrepare(prims, muOf);
  solids = solids ?? partSolids(prepared);
  const rows = [], rest = new Map();
  for (let x = 0; x < solids.length; x++) for (let y = x + 1; y < solids.length; y++) {
    const a = solids[x], b = solids[y];
    const r = pairDepth(a, b);
    if (r.depth <= 0) continue;
    rest.set(a.part + "|" + b.part, r.depth); rest.set(b.part + "|" + a.part, r.depth);
    if (r.depth > sunk && !pairAllowed(seated, a.part, b.part)) rows.push({ a: a.part, b: b.part, depth: r.depth, at: r.at });
  }
  rows.sort((p, q) => q.depth - p.depth);
  const out = [`sunk · ${solids.length} parts, pairs sunk more than ${sunk.toFixed(2)} mm into each other at rest · ${seated.length} pairs declared seated`];
  for (const r of rows) out.push(`  ${r.a} × ${r.b} sunk ${r.depth.toFixed(2)} mm at ${pt(r.at)}`);
  out.push(rows.length ? `sunk failed: ${rows.length} pairs` : "sunk passed");
  return { ok: !rows.length, text: out.join("\n"), rows, rest };
}

export function cuttersReport(prims, { prepared, solids, slack = 0.05, limit = 0.1 } = {}) {
  prepared = prepared ?? beamPrepare(prims, muOf);
  solids = solids ?? partSolids(prepared);
  const inst = prepared.instances;
  const bad = [];
  let count = 0;
  for (const s of solids) {
    const positive = (p) => { let best = Infinity; for (const e of s.instances) { if (p[0] < e.min[0] - 1 || p[0] > e.max[0] + 1 || p[1] < e.min[1] - 1 || p[1] > e.max[1] + 1 || p[2] < e.min[2] - 1 || p[2] > e.max[2] + 1) continue; const d = instanceSdf(inst, e.i, p); if (d < best) best = d; if (best < -slack) return best; } for (const h of s.hulls) { const d = hullSolidSdf(h, p); if (d < best) best = d; } return best; };
    for (const e of s.negatives) {
      count++;
      const pts = [];
      for (const fx of [1 / 6, 0.5, 5 / 6]) for (const fy of [1 / 6, 0.5, 5 / 6]) for (const fz of [1 / 6, 0.5, 5 / 6]) {
        const p = [e.min[0] + (e.max[0] - e.min[0]) * fx, e.min[1] + (e.max[1] - e.min[1]) * fy, e.min[2] + (e.max[2] - e.min[2]) * fz];
        if (instanceSdf(inst, e.i, p) < 0) pts.push(p);
      }
      if (!pts.length) continue;
      const out = pts.filter((p) => positive(p) > slack);
      if (out.length / pts.length > limit) bad.push({ part: s.part, at: [0, 1, 2].map((k) => (e.min[k] + e.max[k]) / 2), share: out.length / pts.length, size: [0, 1, 2].map((k) => e.max[k] - e.min[k]) });
    }
  }
  const lines = [`cutters · ${count} negative primitives, each must lie inside its own part's material (more than ${Math.round(limit * 100)}% of samples outside fails)`];
  const per = new Map();
  for (const b of bad) { per.set(b.part, (per.get(b.part) ?? 0) + 1); if (per.get(b.part) <= 3) lines.push(`  ${b.part}: cutter at ${pt(b.at)} size ${b.size.map(fmt).join(" × ")} mm is ${Math.round(b.share * 100)}% outside its host; size it to the wall it cuts`); }
  for (const [k, n] of per) if (n > 3) lines.push(`  ${k}: ${n - 3} more cutters like these`);
  lines.push(bad.length ? `cutters failed: ${bad.length} overreaching cutters` : "cutters passed");
  return { ok: !bad.length, text: lines.join("\n") };
}

export function supportReport(prims, { prepared, touch = 0.3, ground = [] } = {}) {
  prepared = prepared ?? beamPrepare(prims, muOf);
  const comps = componentSolids(prepared);
  const isGround = (c) => c.housing || ground.some((g) => glob(g, c.part));
  const adj = comps.map(() => []);
  const order = comps.map((_, i) => i).sort((p, q) => comps[p].min[0] - comps[q].min[0]);
  for (let x = 0; x < order.length; x++) {
    const a = comps[order[x]];
    for (let y = x + 1; y < order.length; y++) {
      const b = comps[order[y]];
      if (b.min[0] - touch > a.max[0]) break;
      if (!boxesOverlap(a, b, [0, 0, 0], touch)) continue;
      const ab = deepest(a, b, [0, 0, 0], { pad: touch, stopAt: -touch });
      const hit = ab.distance <= touch || deepest(b, a, [0, 0, 0], { pad: touch, stopAt: -touch }).distance <= touch;
      if (hit) { adj[order[x]].push(order[y]); adj[order[y]].push(order[x]); }
    }
  }
  const held = new Uint8Array(comps.length);
  const queue = [];
  comps.forEach((c, i) => { if (isGround(c)) { held[i] = 1; queue.push(i); } });
  while (queue.length) { const i = queue.pop(); const limpOnly = comps[i].limp && !isGround(comps[i]); for (const j of adj[i]) if (!held[j] && (!limpOnly || comps[j].limp)) { held[j] = 1; queue.push(j); } }
  const loose = comps.filter((_, i) => !held[i]);
  const rigid = comps.filter((c) => !c.limp);
  const endsBad = [];
  let runs = 0;
  for (const prim of prims) {
    if (!(prim.limp ?? !!prim.sheath) || !prim.points || prim.points.length < 2 || prim.skipBeam || prim.inside) continue;
    if (prim.kind !== "wire" && prim.kind !== "strip") continue;
    runs++;
    const r = prim.kind === "wire" ? (prim.sheath ? prim.sheath.r : prim.r) : (prim.thick ?? 0.2) / 2;
    for (const end of [prim.points[0], prim.points[prim.points.length - 1]]) {
      let best = Infinity;
      for (const c of rigid) {
        const m0 = Math.max(3, r + touch + 0.5); if (end[0] < c.min[0] - m0 || end[0] > c.max[0] + m0 || end[1] < c.min[1] - m0 || end[1] > c.max[1] + m0 || end[2] < c.min[2] - m0 || end[2] > c.max[2] + m0) continue;
        for (const e of c.instances) {
          const m = r + touch + 0.5; if (end[0] < e.min[0] - m || end[0] > e.max[0] + m || end[1] < e.min[1] - m || end[1] > e.max[1] + m || end[2] < e.min[2] - m || end[2] > e.max[2] + m) continue;
          const d = instanceSdf(prepared.instances, e.i, end);
          if (d < best) best = d;
        }
        for (const h of c.hulls) { const d = hullSolidSdf(h, end); if (d < best) best = d; }
        if (best <= r + touch) break;
      }
      if (!(best <= r + touch)) endsBad.push({ part: prim.part ?? "(unnamed)", at: end, gap: best - r });
    }
  }
  const byPart = new Map();
  for (const c of loose) { if (!byPart.has(c.part)) byPart.set(c.part, []); byPart.get(c.part).push(c); }
  const out = [`support · ${comps.length} connected pieces in ${new Set(comps.map((c) => c.part)).size} parts, each must reach the housing through contacts within ${fmt(touch)} mm`];
  for (const [part, list] of byPart) out.push(`  ${part}: ${list.length} piece${list.length > 1 ? "s" : ""} touch nothing that leads to the housing, e.g. ${pt(list[0].min.map((v, k) => (v + list[0].max[k]) / 2))} size ${list[0].max.map((v, k) => fmt(v - list[0].min[k])).join(" × ")} mm`);
  out.push(`ends · ${runs} limp runs (cables, sheathed wires, flex), each end must land on something rigid within its radius + ${fmt(touch)} mm`);
  const shown = new Map();
  for (const e of endsBad) { const k = e.part; shown.set(k, (shown.get(k) ?? 0) + 1); if (shown.get(k) <= (process.env.AUDIT_ALL ? 1e9 : 3)) out.push(`  ${e.part}: an end at ${pt(e.at)} lands on nothing (${isFinite(e.gap) ? fmt(e.gap) + " mm short" : "nothing near"})`); }
  for (const [k, n] of shown) if (n > 3) out.push(`  ${k}: ${n - 3} more ends like these`);
  const ok = !loose.length && !endsBad.length;
  out.push(ok ? "support passed" : `support failed: ${loose.length} floating pieces in ${byPart.size} parts, ${endsBad.length} loose ends`);
  return { ok, text: out.join("\n"), loose, endsBad };
}

export function togetherReport(prims, { prepared, explode, touch = 0.3, free = [], housings } = {}) {
  if (!explode) return { ok: true, text: "together · the figure does not come apart" };
  prepared = prepared ?? beamPrepare(prims, muOf);
  const asmOf = {}, moves = {};
  for (const a of explode.assemblies) { moves[a.id] = (a.move ?? [0, 0, 0]).some((v) => Math.abs(v) > 1e-9); for (const part of a.parts) asmOf[part] = a.id; }
  const comps = componentSolids(prepared).filter((c) => asmOf[c.part] != null && (!c.housing || moves[asmOf[c.part]] || (housings && !housings.some((g) => glob(g, c.part)))));
  const byAsm = new Map();
  comps.forEach((c) => { const id = asmOf[c.part]; if (!byAsm.has(id)) byAsm.set(id, []); byAsm.get(id).push(c); });
  const bad = [];
  for (const [id, list] of byAsm) {
    const parent = list.map((_, i) => i);
    const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
      const a = list[x], b = list[y];
      if (find(x) === find(y) || !boxesOverlap(a, b, [0, 0, 0], touch)) continue;
      if (deepest(a, b, [0, 0, 0], { pad: touch, stopAt: -touch }).distance <= touch || deepest(b, a, [0, 0, 0], { pad: touch, stopAt: -touch }).distance <= touch) parent[find(x)] = find(y);
    }
    const parts = new Map();
    list.forEach((c, i) => { if (c.limp || free.some((g) => glob(g, c.part))) return; if (!parts.has(c.part)) parts.set(c.part, []); parts.get(c.part).push(i); });
    for (const [part, idx] of parts) {
      if (idx.length < 2) continue;
      const vol = (i) => list[i].max.reduce((v, m, k) => v * Math.max(0.1, m - list[i].min[k]), 1);
      const main = idx.reduce((a, b) => (vol(b) > vol(a) ? b : a));
      for (const i of idx) if (find(i) !== find(main)) { const c = list[i]; bad.push({ asm: id, part, at: c.min.map((v, k) => (v + c.max[k]) / 2), size: c.max.map((v, k) => v - c.min[k]) }); }
    }
  }
  const out = [`together · ${comps.length} pieces in ${byAsm.size} assemblies; every rigid piece of a part must be joined to the rest of that part, inside its own assembly, so it leaves with it when the figure comes apart`];
  for (const b of bad.slice(0, process.env.AUDIT_ALL ? 1e9 : 12)) out.push(`  ${b.part} (${b.asm}): piece at ${pt(b.at)} size ${b.size.map(fmt).join(" × ")} mm is joined only to other assemblies or to nothing`);
  if (bad.length > 12 && !process.env.AUDIT_ALL) out.push(`  ${bad.length - 12} more`);
  out.push(bad.length ? `together failed: ${bad.length} pieces would be left hanging` : "together passed");
  return { ok: !bad.length, text: out.join("\n") };
}

export function explodeReport(prims, { prepared, explode, sunk = 0.5, seated = [], solids, rest = new Map(), soft, shard = null } = {}) {
  if (!explode) return { ok: true, text: "explode · the figure does not come apart" };
  const started = Date.now();
  prepared = prepared ?? beamPrepare(prims, muOf);
  solids = solids ?? partSolids(prepared);
  const asmOf = {};
  for (const a of explode.assemblies) for (const part of a.parts) asmOf[part] = a.id;
  const unassigned = solids.filter((s) => !(s.part in asmOf) && s.part !== "(unnamed)").map((s) => s.part);
  const frames = [...explodeReplay(explode, { reversals: explodeReversals(explode) }), ...explodePrefixStates(explode), { label: "apart", shares: Object.fromEntries(explode.order.map((id) => [id, 1])) }];
  const cache = new Map(), known = new Map();
  const worst = new Map();
  let spared = 0;
  const q = (v) => Math.round(v / 0.1);
  const yields = (id) => !!soft && soft.parts.some((g) => glob(g, id));
  for (const frame of frames) {
    const shifts = explodeShifts(explode, frame.shares);
    for (let x = 0; x < solids.length; x++) for (let y = x + 1; y < solids.length; y++) {
      const a = solids[x], b = solids[y];
      if (shard && (x * 7 + y) % shard[1] !== shard[0]) continue;
      if ((asmOf[a.part] ?? null) === (asmOf[b.part] ?? null) || yields(a.part) || yields(b.part)) continue;
      const oa = shifts[a.part] ?? [0, 0, 0], ob = shifts[b.part] ?? [0, 0, 0];
      const rel = [ob[0] - oa[0], ob[1] - oa[1], ob[2] - oa[2]];
      if (!rel.some((v) => Math.abs(v) > 1e-6)) continue;
      if (!boxesOverlap(a, b, rel)) continue;
      const key = a.key + "|" + b.key + "|" + rel.map(q).join(",");
      const mates = a.part + "|" + b.part; if (!rest.has(mates)) rest.set(mates, pairDepth(a, b).depth);
      const allowed = Math.max(sunk, Math.max(0, rest.get(mates)) + 0.1);
      let r = cache.get(key);
      if (!r) {
        const pair = x * 1e5 + y; let list = known.get(pair); if (!list) known.set(pair, (list = []));
        let safe = false; for (let n = list.length - 1; n >= 0 && !safe; n--) { const s = list[n], u = rel[0] - s[0], v = rel[1] - s[1], w = rel[2] - s[2]; if (u * u + v * v + w * w < s[3] * s[3]) safe = true; }
        if (safe) { spared++; continue; }
        r = pairDepth(a, b, rel); cache.set(key, r);
        const slack = allowed - Math.max(0, r.depth) - 0.05; if (slack > 0) list.push([rel[0], rel[1], rel[2], slack]);
      }
      if (r.depth > allowed) {
        const id = a.part + " × " + b.part;
        const prev = worst.get(id);
        if (!prev || r.depth > prev.depth) worst.set(id, { pair: id, depth: r.depth, frame: frame.label, at: r.at, count: (prev?.count ?? 0) + 1 });
        else prev.count++;
      }
    }
  }
  const rows = [...worst.values()].sort((p, q2) => q2.depth - p.depth);
  const out = [`explode · ${explode.assemblies.length} assemblies, order ${explode.order.join(" → ")} · ${frames.length} frames (opening, closing, reversals 8 ms either side of every stagger boundary, prefix states, apart) · ${cache.size} pair poses measured, ${spared} more within reach of a measured one · ${((Date.now() - started) / 1000).toFixed(1)} s`];
  if (shard) out.push(`  shard ${shard[0] + 1} of ${shard[1]}: every ${shard[1]}th pair of parts; run all ${shard[1]} for the full check`);
  if (unassigned.length) out.push(`  parts in no assembly (they stay with the housing): ${unassigned.join(", ")}`);
  if (soft) out.push(`  parts that bend out of the way (${soft.reason}): ${soft.parts.join(", ")}`);
  for (const r of rows) out.push(`  through: ${r.pair} ${r.depth.toFixed(2)} mm deep in ${r.count} frames, worst at ${r.frame} at ${pt(r.at)}`);
  out.push(rows.length ? `explode failed: ${rows.length} pairs pass through each other` : "explode passed");
  return { ok: !rows.length, text: out.join("\n"), rows };
}

function twistOf(loop) {
  const n = loop.length, cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const areaOf = (pts) => Math.abs(pts.reduce((sum, p, i) => { const q = pts[(i + 1) % pts.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  const box = loop.map((p, i) => { const q = loop[(i + 1) % n]; return [Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1])]; });
  let area = 0, at = null;
  const whole = areaOf(loop);
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if ((i === 0 && j === n - 1) || box[i][1] < box[j][0] || box[j][1] < box[i][0] || box[i][3] < box[j][2] || box[j][3] < box[i][2]) continue;
    const a = loop[i], b = loop[(i + 1) % n], c = loop[j], d = loop[(j + 1) % n], ca = cross(c, d, a), cb = cross(c, d, b);
    if (cross(a, b, c) * cross(a, b, d) >= 0 || ca * cb >= 0) continue;
    const t = ca / (ca - cb), x = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ear = areaOf([x, ...loop.slice(i + 1, j + 1)]), rest = areaOf([x, ...loop.slice(j + 1), ...loop.slice(0, i + 1)]), small = Math.min(ear, rest);
    if (small > area) { area = small; at = x; }
  }
  return { area, at, share: whole > 0 || area > 0 ? area / Math.max(whole, area) : 0 };
}

export function facesReport(prims) {
  const planeAxes = { top: [0, 1], bottom: [0, 1], side: [0, 2], front: [1, 2] };
  const flips = { top: [1, 1], bottom: [-1, 1], side: [1, -1], front: [1, -1] };
  const problems = [];
  let shells = 0;
  for (const prim of prims) {
    if (prim.kind !== "shell") continue;
    shells++;
    const faces = Object.entries(prim.faces).filter(([name]) => planeAxes[name]);
    const extrudeAxis = { top: 2, bottom: 2, side: 1, front: 0 };
    for (const spec of prim.open ?? []) {
      const axis = "xyz".indexOf(spec[spec.length - 1]);
      if (!Object.keys(prim.faces).some((name) => extrudeAxis[name] === axis || name === "surface" || (name === "lathe" && axis === 0))) problems.push(`${prim.part ?? "shell"}: open "${spec}" has no face extruded along ${"xyz"[axis]}, so the face stays closed; add a ${axis === 2 ? "top" : axis === 1 ? "side" : "front"} face (a plan outline) for the opening to take effect`);
    }
    for (const [name, face] of faces) {
      const loopsRaw = Array.isArray(face.outline[0][0]) ? face.outline : [face.outline];
      for (const loop of loopsRaw) {
        const n = loop.length;
        const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        let hits = 0;
        for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
          if (i === 0 && j === n - 1) continue;
          const a = loop[i], b = loop[(i + 1) % n], c = loop[j], d = loop[(j + 1) % n];
          if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) hits++;
        }
        if (hits) problems.push(`${prim.part ?? "shell"}: ${name} outline crosses itself (${hits} crossings): its points are out of order or a limb is traced inside out`);
      }
      if (face.smooth === false) continue;
      const loops = loopsRaw;
      for (const loop of loops) {
        const sm = beamSmoothPoints(loop, true, face.tension ?? 0.5, 8);
        const ext = (pts) => [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
        const c = ext(loop), m = ext(sm);
        const over = Math.max(c[0] - m[0], m[1] - c[1], c[2] - m[2], m[3] - c[3]);
        if (over > 1.5) problems.push(`${prim.part ?? "shell"}: ${name} outline's smoothing overshoots its points by ${fmt(over)} mm (square corners: use smooth: false, a lower tension, or more points)`);
      }
    }
    const extents = faces.filter(([, face]) => !face.trim).map(([name, face]) => {
      const loops = Array.isArray(face.outline[0][0]) ? face.outline : [face.outline];
      const pts = loops.flat().map(([u, v]) => [u * flips[name][0], v * flips[name][1]]);
      const axes = planeAxes[name];
      const ext = {};
      ext[axes[0]] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))];
      ext[axes[1]] = [Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
      const depthAxis = 3 - axes[0] - axes[1];
      const from = face.from ?? -face.depth / 2;
      ext[depthAxis] = [from, from + face.depth];
      return { name, ext };
    });
    for (let i = 0; i < extents.length; i++) for (let j = i + 1; j < extents.length; j++) {
      for (const axis of [0, 1, 2]) {
        const a = extents[i].ext[axis], b = extents[j].ext[axis];
        const span = Math.max(a[1] - a[0], b[1] - b[0]);
        const diff = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
        if (span > 0 && diff > 0.15 * span + 2) problems.push(`${prim.part ?? "shell"}: ${extents[i].name} face spans ${"xyz"[axis]} ${fmt(a[0])}…${fmt(a[1])} but ${extents[j].name} face spans ${fmt(b[0])}…${fmt(b[1])}`);
      }
    }
  }
  let flats = 0;
  for (const prim of prims) {
    if (prim.kind !== "outline" || prim.stroke || prim.close === false) continue;
    flats++;
    for (const raw of Array.isArray(prim.points[0][0]) ? prim.points : [prim.points]) {
      const twist = twistOf(prim.smooth !== false ? beamSmoothPoints(raw, true, prim.tension ?? 0.5, 6) : raw);
      if (twist.share > 0.001) problems.push(`${prim.part ?? "outline"}: a flat outline of ${raw.length} points crosses itself at [${twist.at.map(fmt).join(", ")}], so ${(twist.share * 100).toFixed(1)}% of it (${twist.area.toFixed(2)} mm²) hangs on by a single point: its points are out of order, or a lug was traced without its neck`);
    }
  }
  const out = [`faces · ${shells} shells, ${flats} flat outlines`];
  for (const p of problems) out.push(`  ${p}`);
  out.push(problems.length ? `faces failed: ${problems.length} disagreements (an outline on the wrong face, or wrong from/depth)` : "faces passed");
  return { ok: !problems.length, text: out.join("\n"), problems };
}

export function sizeReport(prims, { size, tolerance = 0.08, outside = [], prepared } = {}) {
  if (!size) return { ok: true, text: "size · none" };
  prepared = prepared ?? beamPrepare(prims, muOf);
  const bounds = partBounds(prepared);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const h of prepared.hulls) if (h.wall > 0) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], h.tight.min[k]); max[k] = Math.max(max[k], h.tight.max[k]); }
  for (const [part, b] of bounds) { if (outside.some((g) => glob(g, part))) continue; for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], b.min[k]); max[k] = Math.max(max[k], b.max[k]); } }
  const got = [0, 1, 2].map((k) => max[k] - min[k]);
  const sorted = (a) => [...a].sort((x, y) => y - x);
  const want = sorted(size), have = sorted(got);
  const problems = [];
  for (let k = 0; k < 3; k++) if (Math.abs(have[k] - want[k]) > tolerance * want[k] + 1) problems.push(`dimension ${k + 1}: model ${fmt(have[k])} mm vs declared ${fmt(want[k])} mm`);
  const out = [`size · model ${got.map(fmt).join(" × ")} mm (x × y × z, without parts declared outside) vs declared ${size.map(fmt).join(" × ")} mm`];
  for (const p of problems) out.push(`  ${p}`);
  out.push(problems.length ? `size failed: ${problems.length} dimensions off by more than ${(tolerance * 100).toFixed(0)}%` : "size passed");
  return { ok: !problems.length, text: out.join("\n"), problems };
}

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function namesReport(parts = [], longest = 48) {
  const long = parts.map((q) => ({ id: q.part ?? q.id, name: (q.label ?? "").split(": ")[0] })).filter((q) => q.name.length > longest), many = parts.length > BEAM_MAX_PARTS, bad = long.length + (many ? 1 : 0);
  return { ok: !bad, text: [`names · ${parts.length} parts, each a short name, then a colon and the detail`, ...long.map((q) => `  ${q.id}: "${q.name}" is ${q.name.length} letters before the colon; ${longest} is the most a list can show`), ...(many ? [`  ${parts.length} parts, but the renderers can move ${BEAM_MAX_PARTS}: the ones after that would never light up or come apart. Join small parts that always move together`] : []), bad ? `names failed: ${bad}` : "names passed"].join("\n") };
}

export function inventoryReport(parts, inventory) {
  if (!inventory) return { ok: true, text: "inventory · no manufacturer parts list declared (references/research.md, section 1c)" };
  const list = inventory.parts ?? [];
  const extras = inventory.extras ?? [];
  const ids = new Set((parts ?? []).map((p) => p.part));
  const labels = (parts ?? []).map((p) => ({ id: p.part, head: slug(String(p.label).split(":")[0]) }));
  const missing = [];
  const matched = new Set();
  for (const name of list) {
    const want = slug(name);
    const hit = ids.has(want) ? want : labels.find((l) => l.head === want)?.id;
    if (hit) matched.add(hit); else missing.push(name);
  }
  const unlisted = [...ids].filter((id) => !matched.has(id) && !extras.includes(id));
  const out = [`inventory · ${list.length - missing.length} of ${list.length} parts in ${inventory.of ?? "the manufacturer's list"} modelled · ${extras.length} declared extra${extras.length === 1 ? "" : "s"} (${extras.join(", ") || "none"})`];
  for (const name of missing) out.push(`  missing: ${name}`);
  for (const id of unlisted) out.push(`  not in the list and not declared extra: ${id}`);
  out.push(missing.length || unlisted.length ? `inventory failed: ${missing.length} missing, ${unlisted.length} undeclared` : "inventory passed");
  return { ok: !missing.length && !unlisted.length, text: out.join("\n"), missing, unlisted };
}

function regionBounds(prepared, part, within) {
  const inst = prepared.instances;
  const index = prepared.parts.indexOf(part) + 1;
  if (!index) return null;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const inside = (b) => !within || [0, 1, 2].every((k) => { const c = (b.min[k] + b.max[k]) / 2; return c >= within[k] && c <= within[k + 3]; });
  const grow = (b) => { if (!inside(b)) return; for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], b.min[k]); max[k] = Math.max(max[k], b.max[k]); } };
  for (let n = 0; n < prepared.count; n++) { const k = n * 20; if (inst[k + 2] !== index || !(inst[k + 1] > 0)) continue; grow(beamInstanceBounds(inst, k)); }
  for (const h of prepared.hulls) if (h.part === index && h.mu > 0) grow(h.tight);
  return isFinite(min[0]) ? { min, max } : null;
}

export function ledgerQuery(prepared, marks = {}) {
  const box = (spec) => {
    if (spec.mark) { const m = marks[spec.mark]; if (!m) return null; return m.min ? m : { min: m, max: m }; }
    return regionBounds(prepared, spec.part, spec.within);
  };
  const axisOf = (a) => (typeof a === "number" ? a : "xyz".indexOf(a));
  return (check) => {
    if (check.mark && !check.what) { const m = marks[check.mark]; return m == null ? null : m.min ? [0, 1, 2].map((k) => (m.min[k] + m.max[k]) / 2) : m; }
    if (check.distance) {
      const [a, b] = check.distance.map((key) => { const m = marks[key]; return m == null ? null : m.min ? [0, 1, 2].map((k) => (m.min[k] + m.max[k]) / 2) : m; });
      if (!a || !b) return null;
      return Math.hypot(...a.map((v, k) => v - (b[k] ?? 0)).slice(0, check.dims ?? 3));
    }
    const b = box(check);
    if (!b) return null;
    if (check.what === "size") return check.axis != null ? b.max[axisOf(check.axis)] - b.min[axisOf(check.axis)] : [0, 1, 2].map((k) => b.max[k] - b.min[k]);
    if (check.what === "centre") return check.axis != null ? (b.min[axisOf(check.axis)] + b.max[axisOf(check.axis)]) / 2 : [0, 1, 2].map((k) => (b.min[k] + b.max[k]) / 2);
    if (check.what === "min") return b.min[axisOf(check.axis)];
    if (check.what === "max") return b.max[axisOf(check.axis)];
    return null;
  };
}

export function ledgerReport(prims, { prepared, ledger, marks = {}, parts = [], mirror = null } = {}) {
  if (mirror) { prims = prims.map((prim) => mirrorPrim(prim, mirror)); prepared = null; }
  if (!ledger) return { ok: true, text: "ledger · none" };
  prepared = prepared ?? beamPrepare(prims, muOf);
  const entries = ledger.entries ?? ledger;
  const query = ledgerQuery(prepared, marks);
  const rows = [], problems = [];
  const covered = new Set();
  for (const e of entries) {
    if (!e.source) problems.push(`  ${e.key}: no source`);
    if (!e.check) { rows.push(`  ${e.key.padEnd(30)} ${JSON.stringify(e.value)} ${e.unit ?? ""} · recorded, not geometry (${e.source ?? "no source"})`); continue; }
    const model = query(e.check);
    if (e.check.part) covered.add(e.check.part);
    for (const part of e.parts ?? []) covered.add(part);
    if (model == null) { problems.push(`  ${e.key}: the model has nothing to measure for ${JSON.stringify(e.check)}`); continue; }
    const want = Array.isArray(e.value) ? e.value : [e.value];
    const have = Array.isArray(model) ? model : [model];
    const tol = e.tol ?? 0.5;
    const diffs = want.map((v, k) => (v == null ? 0 : Math.abs((have[k] ?? NaN) - v)));
    const worst = Math.max(...diffs.map((d) => (Number.isNaN(d) ? Infinity : d)));
    const ok = worst <= tol;
    rows.push(`  ${ok ? "ok  " : "FAIL"} ${e.key.padEnd(30)} model ${have.map((v) => fmt(v)).join(", ")} vs ${want.map((v) => (v == null ? "·" : fmt(v))).join(", ")} ${e.unit ?? "mm"} (±${tol}) · ${e.source}`);
    if (!ok) problems.push(`  ${e.key}: model ${have.map(fmt).join(", ")} differs from ${want.map((v) => (v == null ? "·" : fmt(v))).join(", ")} by ${fmt(worst)} (tolerance ${tol}) · ${e.source}`);
  }
  const unmeasured = ledger.unmeasured ?? {};
  const inferred = ledger.inferred ?? {};
  const bases = ["predecessor", "sibling", "mechanism"];
  for (const [id, inf] of Object.entries(inferred)) {
    if (!inf || !bases.includes(inf.basis)) problems.push(`  ${id}: inferred needs a basis, one of ${bases.join(", ")} (an older version of the model, a sibling on the same platform, or how the mechanism works)`);
    if (!inf?.from) problems.push(`  ${id}: inferred needs from, the model or mechanism it is borrowed from`);
    if (!inf?.source) problems.push(`  ${id}: inferred needs a source for what it is borrowed from`);
  }
  const bare = parts.map((p) => p.part).filter((id) => !covered.has(id) && !(id in unmeasured) && !(id in inferred));
  for (const id of bare) problems.push(`  ${id}: no ledger entry measures this part (add one with a source, or list it in unmeasured with the reason)`);
  const out = [`ledger · ${entries.length} sourced entries, ${entries.filter((e) => e.check).length} checked against the model's geometry · ${covered.size} of ${parts.length} parts measured, ${Object.keys(unmeasured).length} declared unmeasured`, ...rows];
  for (const [id, why] of Object.entries(unmeasured)) out.push(`  unmeasured ${id}: ${why}`);
  for (const [id, inf] of Object.entries(inferred)) out.push(`  inferred ${id} (${inf?.basis}): from ${inf?.from} · ${inf?.source}${inf?.note ? ` · ${inf.note}` : ""}`);
  out.push(...problems);
  out.push(problems.length ? `ledger failed: ${problems.length} problems` : "ledger passed");
  return { ok: !problems.length, text: out.join("\n"), problems };
}

export function handedReport(views, handed) {
  const problems = [], rows = [];
  if (!Array.isArray(handed)) return { ok: false, text: "handed failed: say, for every rest view, where one feature lies beside another in a picture of the real object taken from that side (handed: [{ view, what, a, b, side, source }]), or why the view cannot be mirrored ({ view, symmetric })" };
  for (const view of views) if (!handed.some((h) => h.view === view)) problems.push(`  ${view}: no fact fixes which way round this view is`);
  for (const h of handed) {
    if (!views.includes(h.view)) { problems.push(`  ${h.view}: not a rest view`); continue; }
    if (h.symmetric) { rows.push(`  ${h.view}: symmetric, ${h.symmetric}`); continue; }
    if (!h.source) problems.push(`  ${h.view} ${h.what}: no source picture`);
    const depthOf = (p) => { const d = beamViewMatrix(h.view)[2]; return d[0] * p[0] + d[1] * p[1] + d[2] * p[2]; };
    if (!h.near) problems.push(`  ${h.view} ${h.what}: no near fact. A radiograph looks the same from both sides, so left and right alone cannot catch a mirrored model: add near: { what, at, than, behind }, a feature the reader would touch first from this side and one that lies behind it (near: "reason" for an object that is its own mirror image)`);
    else if (typeof h.near === "object") {
      const front = depthOf(h.near.at), back = depthOf(h.near.than), good = front < back;
      rows.push(`  ${h.view}: ${h.near.what} in front of ${h.near.behind} by ${(back - front).toFixed(1)} mm · ${good ? "ok" : "SEEN FROM THE WRONG SIDE"}`);
      if (!good) problems.push(`  ${h.view}: ${h.near.what} should be nearer than ${h.near.behind} but lies behind it. If left and right are right, the model itself is a mirror image: build it in a right-handed frame, or call M.mirror(axis) after the last part`);
    }
    const v = viewOf(h.view), rows2 = beamViewMatrix(h.view);
    const svg = (p) => [v.su * p[v.u], v.sv * p[v.v]];
    const beam = (p) => [rows2[0][0] * p[0] + rows2[0][1] * p[1] + rows2[0][2] * p[2], rows2[1][0] * p[0] + rows2[1][1] * p[1] + rows2[1][2] * p[2]];
    const sideOf = ([ax, ay], [bx, by]) => Math.abs(ax - bx) >= Math.abs(ay - by) ? (ax < bx ? "left" : "right") : (ay < by ? "above" : "below");
    const got = sideOf(svg(h.a), svg(h.b)), gotBeam = sideOf(beam(h.a), beam(h.b));
    const ok = got === h.side && gotBeam === h.side;
    rows.push(`  ${h.view}: ${h.what} ${h.side} · drawn ${gotBeam}${gotBeam === got ? "" : `, fallback ${got}`} · ${ok ? "ok" : "MIRRORED"}`);
    if (!ok) problems.push(`  ${h.view}: ${h.what} should be ${h.side} (${h.source}) but is drawn ${gotBeam}; the figure is mirrored from that picture: if it is the view from the other side (below for top, rear for front), name the view so and say so in the caption; otherwise choose the mirrored view (above for top, bottom for below)`);
  }
  const out = [`handed · ${handed.length} facts over ${views.length} rest views`, ...rows, ...problems, problems.length ? `handed failed: ${problems.length} problems` : "handed passed"];
  return { ok: !problems.length, text: out.join("\n"), problems };
}

export function detailReport(prims, { view = "top", cell = 2.5, rim = 2, plainBelow = 3, minMedian = 8, maxPlain = 0.15, reason, prepared, countShells = false } = {}) {
  prepared = prepared ?? beamPrepare(prims, muOf);
  const rows = beamViewMatrix(view), right = rows[0], down = rows[1], beam = rows[2];
  const housings = (prepared.envelope ?? prepared.hulls).filter((h) => h.wall > 0);
  if (!housings.length) return { ok: true, text: `detail · ${view} view · no housing to measure` };
  let minU = Infinity, minV = Infinity, maxU = -Infinity, maxV = -Infinity;
  for (const h of housings) for (const x of [h.min[0], h.max[0]]) for (const y of [h.min[1], h.max[1]]) for (const z of [h.min[2], h.max[2]]) {
    const u = right[0] * x + right[1] * y + right[2] * z, v = down[0] * x + down[1] * y + down[2] * z;
    minU = Math.min(minU, u); maxU = Math.max(maxU, u); minV = Math.min(minV, v); maxV = Math.max(maxV, v);
  }
  const cols = Math.ceil((maxU - minU) / cell), lines = Math.ceil((maxV - minV) / cell);
  const ray = (i, j) => { const u = minU + (i + 0.5) * cell, v = minV + (j + 0.5) * cell; return [right[0] * u + down[0] * v, right[1] * u + down[1] * v, right[2] * u + down[2] * v]; };
  let inside = new Uint8Array(cols * lines);
  for (let j = 0; j < lines; j++) for (let i = 0; i < cols; i++) { let silhouette = 0; const o = ray(i, j); for (const h of housings) silhouette += beamHullChordJs({ ...h, wall: 0 }, o, beam); if (silhouette > 0.5) inside[j * cols + i] = 1; }
  for (let pass = 0; pass < rim; pass++) {
    const next = new Uint8Array(cols * lines);
    for (let j = 1; j < lines - 1; j++) for (let i = 1; i < cols - 1; i++) { const t = j * cols + i; next[t] = inside[t] && inside[t - 1] && inside[t + 1] && inside[t - cols] && inside[t + cols] ? 1 : 0; }
    inside = next;
  }
  const counts = [], crossed = new Uint32Array(cols * lines);
  sheetOf(prepared, rows, { u0: minU, v0: minV, cols, lines, cell }, (at, mu, t) => { if (mu > 0 && t > 0.02) crossed[at]++; });
  for (let j = 0; j < lines; j++) for (let i = 0; i < cols; i++) {
    if (!inside[j * cols + i]) continue;
    const o = ray(i, j);
    let n = crossed[j * cols + i];
    for (const h of prepared.hulls) if ((h.wall === 0 || countShells) && h.mu > 0 && beamHullChordJs(h, o, beam) > 0.02) n++;
    counts.push(n);
  }
  counts.sort((a, b) => a - b);
  const median = counts.length ? counts[counts.length >> 1] : 0;
  const plain = counts.length ? counts.filter((c) => c < plainBelow).length / counts.length : 0;
  const ok = median >= minMedian && plain <= maxPlain;
  const head = `detail · ${view} view · ${counts.length} rays of ${cell} mm through the housing's interior (${rim * cell} mm in from its rim) · median ${median} parts per ray · ${(plain * 100).toFixed(0)}% plain (fewer than ${plainBelow})`;
  const tail = ok ? `detail passed (median at least ${minMedian}, plain at most ${(maxPlain * 100).toFixed(0)}%${reason ? `; relaxed after looking: ${reason}` : ""})` : `detail failed: a real radiograph of a device like this has structure on nearly every ray (the iPhone 11 parts per ray, the Mac mini 9); add the parts the teardowns show (boards with chips and passives, flexes, screws in every boss, gear trains, barrels, ribs), or, for an object hollow by nature, relax it with a reason after looking`;
  return { ok, median, plain, text: `${head}\n${tail}` };
}

export function mechanicsReport(prims, { mechanics, prepared, touch = 0.5 } = {}) {
  const out = [];
  if (!mechanics) return { ok: false, text: ["mechanics · no declaration: every figure declares mechanics: { chains: [{ name, parts: [a, b, ...] }] } naming each drive and load path part by part (motor → gears → axle → wheel; fan → shaft → turbine; mount → case), or mechanics: { none: reason }", "mechanics failed: undeclared"].join("\n") };
  if (mechanics.none) return { ok: true, text: `mechanics · none: ${mechanics.none}\nmechanics passed` };
  const chains = mechanics.chains ?? [];
  const min = mechanics.min ?? 1;
  prepared = prepared ?? beamPrepare(prims, muOf);
  const comps = componentSolids(prepared);
  const byPart = new Map();
  for (const c of comps) { if (!byPart.has(c.part)) byPart.set(c.part, []); byPart.get(c.part).push(c); }
  const memo = new Map();
  const touching = (a, b) => {
    const key = a < b ? a + "|" + b : b + "|" + a;
    if (memo.has(key)) return memo.get(key);
    let best = Infinity;
    for (const ca of byPart.get(a) ?? []) for (const cb of byPart.get(b) ?? []) {
      if (!boxesOverlap(ca, cb, [0, 0, 0], touch)) continue;
      const d = Math.min(deepest(ca, cb, [0, 0, 0], { pad: touch, stopAt: -touch }).distance, deepest(cb, ca, [0, 0, 0], { pad: touch, stopAt: -touch }).distance);
      if (d < best) best = d;
      if (best <= touch) break;
    }
    memo.set(key, best);
    return best;
  };
  out.push(`mechanics · ${chains.length} declared chains (at least ${min}), each link must touch within ${fmt(touch)} mm`);
  let bad = 0;
  if (chains.length < min) { bad++; out.push(`  only ${chains.length} chains declared; draw and declare every drive and load path`); }
  for (const chain of chains) {
    const links = [];
    for (let i = 0; i + 1 < chain.parts.length; i++) {
      const [a, b] = [chain.parts[i], chain.parts[i + 1]];
      if (!byPart.has(a) || !byPart.has(b)) { bad++; links.push(`${a} → ${b}: no such part`); continue; }
      const d = touching(a, b);
      if (d > touch) { bad++; const near = [...byPart.keys()].filter((q) => q !== a && touching(a, q) <= touch); links.push(`${a} → ${b}: ${isFinite(d) ? fmt(d) + " mm apart" : "not near each other"} (${a} touches ${near.join(", ") || "nothing"})`); }
    }
    out.push(`  ${chain.name}: ${chain.parts.join(" → ")}${links.length ? "\n    broken: " + links.join("; ") : " · connected"}`);
  }
  out.push(bad ? `mechanics failed: ${bad} problems` : "mechanics passed");
  return { ok: !bad, text: out.join("\n") };
}

export function wiringReport(prims, { wiring, prepared } = {}) {
  if (!wiring) return { ok: false, text: "wiring · not declared. Real objects are full of wire: battery and motor leads, speaker and switch pairs, coax antenna cables, shielded head leads, jumpers looping over a board's solder side. Model the wires the teardown shows with hookup(), coax(), shielded() or bundle(), each routed with bends from its source to the face it lands on, and declare wiring: { min, to: [parts the wires must reach] }; or, for an object with no wires (a mechanical watch), wiring: { none: \"why\" }\nwiring failed: not declared" };
  if (wiring.none) return { ok: true, text: `wiring · none: ${wiring.none}\nwiring passed` };
  const runs = prims.filter((q) => q.kind === "wire" && q.sheath && (q.limp ?? true) && q.points?.length >= 2 && !q.skipBeam);
  const routed = runs.filter((q) => q.points.length >= 3);
  const min = wiring.min ?? 8;
  const problems = [];
  if (runs.length < min) problems.push(`  only ${runs.length} wire runs, the teardown calls for at least ${min}`);
  if (runs.length && routed.length / runs.length < 0.6) problems.push(`  ${runs.length - routed.length} of ${runs.length} runs are straight two-point lines; real wires are routed, with bends and slack (give each run three or more points)`);
  prepared = prepared ?? beamPrepare(prims, muOf);
  const ends = runs.flatMap((q) => [q.points[0], q.points[q.points.length - 1]].map((pt) => ({ pt, r: q.sheath.r })));
  for (const id of wiring.to ?? []) {
    const b = regionBounds(prepared, id);
    if (!b) { problems.push(`  ${id}: no such part`); continue; }
    const hit = ends.some(({ pt, r }) => [0, 1, 2].every((k) => pt[k] >= b.min[k] - r - 0.6 && pt[k] <= b.max[k] + r + 0.6));
    if (!hit) problems.push(`  ${id}: no wire lands on it`);
  }
  const out = [`wiring · ${runs.length} wire runs, ${routed.length} routed with bends · ${(wiring.to ?? []).length} parts that must be wired`, ...problems];
  out.push(problems.length ? `wiring failed: ${problems.length} problems` : "wiring passed");
  return { ok: !problems.length, text: out.join("\n") };
}

export function toneField(prims, { view = "top", kv = REFERENCE_KV, cell = 1.5, bright = 1, even = 0, thin = 0, pose = null, flat = false, prepared, housings } = {}) {
  prepared = prepared ?? beamPrepare(prims, muOf);
  const rows = beamLeanRows(view, beamLeanOf(pose, view)), [right, down, beam] = rows, inst = prepared.instances, along = (r, q) => r[0] * q[0] + r[1] * q[1] + r[2] * q[2];
  const spanOf = (min, max) => { let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) { const u = along(right, [x, y, z]), v = along(down, [x, y, z]); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } return [u0, u1, v0, v1]; };
  const [u0, u1, v0, v1] = spanOf(prepared.bounds.min, prepared.bounds.max), cols = Math.ceil((u1 - u0) / cell), lines = Math.ceil((v1 - v0) / cell), photo = new Float64Array(cols * lines), rest = new Float64Array(cols * lines);
  const at = (i, j) => { const u = u0 + (i + 0.5) * cell, v = v0 + (j + 0.5) * cell; return [0, 1, 2].map((k) => right[k] * u + down[k] * v); };
  const lay = (min, max, mu, share, chord) => {
    const [a, b, c, d] = spanOf(min, max);
    for (let j = Math.max(0, Math.floor((c - v0) / cell - 0.5)); j <= Math.min(lines - 1, Math.ceil((d - v0) / cell)); j++) for (let i = Math.max(0, Math.floor((a - u0) / cell - 0.5)); i <= Math.min(cols - 1, Math.ceil((b - u0) / cell)); i++) { const t = chord(at(i, j)); if (t > 0) { photo[j * cols + i] += mu * t * share; rest[j * cols + i] += mu * t * (1 - share); } }
  };
  for (let n = 0; n < prepared.count; n++) { const k = n * 20, b = beamInstanceBounds(inst, k); lay(b.min, b.max, inst[k + 1], beamShare(inst[k + 11]), (o) => beamChordJs(inst, k, o, beam)); }
  for (const h of prepared.hulls) lay(h.tight?.min ?? h.min, h.tight?.max ?? h.max, h.mu, h.photo ?? 0.5, (o) => beamHullChordJs(h, o, beam));
  const bins = beamBins(kv, flat), dark = new Float32Array(cols * lines * 4);
  for (let q = 0; q < cols * lines; q++) { let I = 0; for (const [p, c, w] of bins) I += w * Math.exp(-Math.max(0, photo[q] * p + rest[q] * c)); dark[q * 4] = -Math.log10(Math.max(1e-6, I)); dark[q * 4 + 2] = Math.max(1e-6, I); }
  const { window, toe } = beamExposure(dark, bright), light = new Float32Array(cols * lines);
  for (let q = 0; q < cols * lines; q++) { const l = Math.min(1, (1 - Math.exp((-toe * dark[q * 4]) / window)) / (1 - Math.exp(-toe))); const e = l + even * l * (1 - l) * (1 - 2 * l); light[q] = e + thin * 0.2 * (1 - e) ** 2 * (1 - Math.exp(-dark[q * 4] / 0.06)); }
  const inside = new Uint8Array(cols * lines), shells = (housings ?? prepared.hulls).filter((h) => h.wall > 0);
  for (let j = 0; j < lines; j++) for (let i = 0; i < cols; i++) { const o = at(i, j); if (shells.some((h) => beamHullChordJs({ ...h, wall: 0 }, o, beam) > 0.5)) inside[j * cols + i] = 1; }
  return { cols, lines, cell, light, inside, window, toe, at: (i, j) => [u0 + (i + 0.5) * cell, v0 + (j + 0.5) * cell] };
}

export function toneReport(prims, { view = "top", kv, prepared, housings, bright = 1, even = 0, thin = 0, pose = null, flat, middle = 0.4, black = 0.12, white = 0.03, emptiest = 0.2, patch = 6, rim = 4, cell, reason } = {}) {
  const f = toneField(prims, { view, kv, prepared, housings, bright, even, thin, pose, flat, cell }), on = [];
  for (let q = 0; q < f.light.length; q++) if (f.inside[q] || f.light[q] > 0.04) on.push(f.light[q]);
  const share = (lo, hi) => on.filter((v) => v >= lo && v < hi).length / Math.max(1, on.length), got = { middle: share(0.3, 0.7), black: share(0, 0.1), white: share(0.95, 2) };
  const side = Math.max(1, Math.round(patch / f.cell)), edge = Math.round(rim / f.cell);
  let least = Infinity, where = [0, 0];
  for (let j = edge; j + side + edge < f.lines; j++) for (let i = edge; i + side + edge < f.cols; i++) {
    let sum = 0, whole = true;
    for (let y = -edge; y < side + edge && whole; y++) for (let x = -edge; x < side + edge; x++) { const q = (j + y) * f.cols + i + x; if (!f.inside[q]) { whole = false; break; } if (y >= 0 && x >= 0 && y < side && x < side) sum += f.light[q]; }
    if (whole && sum / (side * side) < least) { least = sum / (side * side); where = f.at(i + side / 2, j + side / 2); }
  }
  const pc = (v) => `${Math.round(v * 100)}%`, bad = [];
  if (got.middle < middle) bad.push(`mid grey ${pc(got.middle)}, at least ${pc(middle)} wanted`);
  if (got.black > black) bad.push(`near black ${pc(got.black)}, at most ${pc(black)} wanted`);
  if (got.white > white) bad.push(`clipped ${pc(got.white)}, at most ${pc(white)} wanted`);
  if (least < emptiest) bad.push(`the emptiest ${patch} mm patch inside the housing is ${least.toFixed(2)}, at least ${emptiest} wanted, at screen (${fmt(where[0])}, ${fmt(where[1])}) mm`);
  const lean = beamLeanOf(pose, view), head = `tone · ${view} view${lean ? ` turned by ${fmt(((lean.yaw ?? 0) * 180) / Math.PI)}° and ${fmt(((lean.pitch ?? 0) * 180) / Math.PI)}°` : ""} · ${kv} kV · ${on.length} samples · mid grey ${pc(got.middle)} · near black ${pc(got.black)} · clipped ${pc(got.white)} · emptiest patch ${least.toFixed(2)}`;
  return { ok: !bad.length, got, least, text: [head, ...bad.map((b) => `  ${b}`), bad.length ? "tone failed: real radiographs are mostly mid grey, with no black inside the object; add the material that is missing, correct a density, or set the voltage for the object" : `tone passed${reason ? ` (limits set after comparing: ${reason})` : ""}`].join("\n") };
}

export function showsReport(prims, { shows, view = "front", kv = REFERENCE_KV, pose = null, explode = null, prepared, clear = 1.5 } = {}) {
  if (!shows?.length) return { ok: true, text: "shows · none" };
  prepared = prepared ?? beamPrepare(prims, muOf);
  const inst = prepared.instances, bins = beamBins(kv, false), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const dark = ([p, c]) => { let I = 0; for (const [x, y, w] of bins) I += w * Math.exp(-Math.max(0, p * x + c * y)); return -Math.log10(Math.max(1e-6, I)); }, mean = (list) => [0, 1].map((k) => list.reduce((t, v) => t + v[k], 0) / list.length);
  const out = [], bad = [], found = [];
  for (const item of shows) for (const where of [item.view ?? view].flat()) {
    const apart = where === "apart", b = regionBounds(prepared, item.part), name = `${item.what}, ${apart ? "taken apart" : `${where} view`}`;
    if (!b || (apart && !explode)) { bad.push(name); out.push(`  ${name}: ${b ? "the figure does not come apart" : `no part called ${item.part}`}`); continue; }
    const lean = explode?.view ?? { yaw: 0.62, pitch: -0.42 }, rest = pose?.[view] ? beamViewMatrix(view) : beamLeanRows(view, beamLeanOf(pose, view));
    const rows = apart ? beamQuatToRows(beamQuatMul(beamQuatAxis([0, 1, 0], lean.yaw), beamQuatMul(beamQuatAxis([1, 0, 0], lean.pitch), beamQuatFromRows(rest)))) : beamLeanRows(where, beamLeanOf(pose, where));
    const shifts = apart ? explodeShifts(explode, Object.fromEntries(explode.order.map((id) => [id, 1]))) : {}, off = (part) => shifts[part] ?? [0, 0, 0], of = new Set(item.of ?? [item.part]);
    const span = (lo, hi, s) => { const box = [Infinity, -Infinity, Infinity, -Infinity]; for (let i = 0; i < 8; i++) { const q = plus([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]], s), u = dot(rows[0], q), v = dot(rows[1], q); box[0] = Math.min(box[0], u); box[1] = Math.max(box[1], u); box[2] = Math.min(box[2], v); box[3] = Math.max(box[3], v); } return box; };
    const near = span(b.min, b.max, off(item.part)), cell = Math.min(near[1] - near[0], near[3] - near[2]) / 12, cols = Math.ceil((near[1] - near[0]) / cell) + 3, lines = Math.ceil((near[3] - near[2]) / cell) + 3, mine = [], others = [];
    const meets = (a) => a[0] < near[1] + 2 * cell && a[1] > near[0] - 2 * cell && a[2] < near[3] + 2 * cell && a[3] > near[2] - 2 * cell, pieces = [];
    for (let n = 0; n < prepared.count; n++) { const k = n * 20, part = prepared.parts[inst[k + 2] - 1], s = off(part), a = beamInstanceBounds(inst, k); if (meets(span(a.min, a.max, s))) pieces.push({ part, s, mu: inst[k + 1], photo: beamShare(inst[k + 11]), chord: (o) => beamChordJs(inst, k, o, rows[2]) }); }
    for (const h of prepared.hulls) { const part = prepared.parts[h.part - 1], s = off(part), a = h.tight ?? h; if (meets(span(a.min, a.max, s))) pieces.push({ part, s, mu: h.mu, photo: h.photo ?? 0.5, chord: (o) => beamHullChordJs(h, o, rows[2]) }); }
    for (let j = 0; j < lines; j++) for (let i = 0; i < cols; i++) {
      const u = near[0] + (i - 1) * cell, v = near[2] + (j - 1) * cell, o = [0, 1, 2].map((k) => rows[0][k] * u + rows[1][k] * v), a = [0, 0], c = [0, 0];
      for (const q of pieces) { const t = q.chord([o[0] - q.s[0], o[1] - q.s[1], o[2] - q.s[2]]); if (t > 0) { const sum = of.has(q.part) ? a : c; sum[0] += q.mu * t * q.photo; sum[1] += q.mu * t * (1 - q.photo); } }
      mine.push(a); others.push(c);
    }
    const mid = mean(others), own = mean(mine), step = mine.map((v) => dark([v[0] + mid[0], v[1] + mid[1]])).sort((x, y) => x - y), field = others.map((v) => dark([v[0] + own[0], v[1] + own[1]]));
    let rough = 0, pairs = 0;
    for (let j = 0; j < lines; j++) for (let i = 0; i < cols; i++) { const q = j * cols + i; if (i) { rough += Math.abs(field[q] - field[q - 1]); pairs++; } if (j) { rough += Math.abs(field[q] - field[q - cols]); pairs++; } }
    const ratio = (step[Math.floor(step.length * 0.92)] - step[Math.floor(step.length * 0.08)]) / Math.max(1e-5, rough / pairs), ok = ratio >= (item.clear ?? clear);
    found.push({ name, ratio });
    if (!ok) bad.push(name);
    out.push(`  ${name}: ${ratio.toFixed(1)} times as strong as the clutter behind it${ok ? "" : `, at least ${item.clear ?? clear} wanted; turn the rest view until something calm lies behind it`}`);
  }
  return { ok: !bad.length, found, text: [`shows · ${out.length} things people look for`, ...out, bad.length ? `shows failed: ${bad.join("; ")}` : "shows passed"].join("\n") };
}

export function silhouetteField(prims, picture, { without = [], step = 0.2 } = {}) {
  const { eye, right, down, forward, focal, centre, perMm } = picture, d3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], px = perMm * step;
  const project = (q) => { const v = q.map((c, k) => c - eye[k]), z = d3(v, forward); return [centre[0] + (focal * d3(v, right)) / z, centre[1] + (focal * d3(v, down)) / z]; };
  const ray = (u, v) => { const a = (u - centre[0]) / focal, b = (v - centre[1]) / focal, d = forward.map((c, k) => c + right[k] * a + down[k] * b), l = Math.hypot(...d); return d.map((c) => c / l); };
  const shown = prims.filter((q) => !q.skipBeam && (q.density ?? 1) > 0 && !without.some((g) => glob(g, q.part ?? ""))), prepared = beamPrepare(shown, muOf), corners = (min, max) => { const out = []; for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) out.push(project([x, y, z])); return out; };
  const all = corners(prepared.bounds.min, prepared.bounds.max), u0 = Math.min(...all.map((q) => q[0])) - 4 * px, v0 = Math.min(...all.map((q) => q[1])) - 4 * px, cols = Math.ceil((Math.max(...all.map((q) => q[0])) + 4 * px - u0) / px), lines = Math.ceil((Math.max(...all.map((q) => q[1])) + 4 * px - v0) / px), mask = new Uint8Array(cols * lines);
  const paint = (min, max, hit) => { const c = corners(min, max), a = Math.floor((Math.min(...c.map((q) => q[0])) - u0) / px) - 1, b = Math.ceil((Math.max(...c.map((q) => q[0])) - u0) / px) + 1, e = Math.floor((Math.min(...c.map((q) => q[1])) - v0) / px) - 1, f = Math.ceil((Math.max(...c.map((q) => q[1])) - v0) / px) + 1; for (let j = Math.max(0, e); j < Math.min(lines, f); j++) for (let n = Math.max(0, a); n < Math.min(cols, b); n++) if (!mask[j * cols + n] && hit(ray(u0 + (n + 0.5) * px, v0 + (j + 0.5) * px))) mask[j * cols + n] = 1; };
  const meets = (h, d) => {
    let ta = -Infinity, tb = Infinity;
    for (let c = 0; c < 3; c++) { const v = Math.abs(d[c]) < 1e-9 ? 1e-9 : d[c], p = (h.min[c] - eye[c]) / v, q = (h.max[c] - eye[c]) / v; ta = Math.max(ta, Math.min(p, q)); tb = Math.min(tb, Math.max(p, q)); }
    const far = h.faces.some((f) => f.kind && f.kind < 5) ? 1.5 : Infinity, least = Math.max(0.01, Math.min(0.25, ...h.faces.map((f) => f.half ?? 0.25)));
    for (let t = ta; t < tb;) { const g = beamHullSdf(h, eye.map((c, k) => c + d[k] * t)); if (g < 0) return true; t += Math.max(least, Math.min(far, g * 0.8)); }
    return false;
  };
  for (const h of prepared.hulls) paint(h.tight?.min ?? h.min, h.tight?.max ?? h.max, (d) => meets(h, d));
  for (let n = 0; n < prepared.count; n++) { const k = n * 20, b = beamInstanceBounds(prepared.instances, k); paint(b.min, b.max, (d) => beamChordJs(prepared.instances, k, eye, d) > 0.02); }
  return { mask, cols, lines, px, u0, v0 };
}

export function silhouetteReport(prims, { silhouette } = {}) {
  if (!silhouette) return { ok: true, text: "silhouette · no traced outline declared" };
  const { pictures, without = [], mean = 0.5, worst = 2.5, source } = silhouette, rows = [], bad = [];
  for (const picture of pictures) {
    const { mask, cols, lines, px, u0, v0 } = silhouetteField(picture.only ? prims.filter((q) => picture.only.some((g) => glob(g, q.part ?? ""))) : prims, picture, { without: picture.without ?? without, step: silhouette.step ?? 0.2 }), edge = [];
    for (let j = 1; j < lines - 1; j++) for (let i = 1; i < cols - 1; i++) { const q = j * cols + i; if (mask[q] && (!mask[q - 1] || !mask[q + 1] || !mask[q - cols] || !mask[q + cols])) edge.push([u0 + (i + 0.5) * px, v0 + (j + 0.5) * px]); }
    let sum = 0, top = 0, at = null;
    for (const [u, v] of picture.points) { let best = Infinity; for (const [a, b] of edge) { const d = (a - u) ** 2 + (b - v) ** 2; if (d < best) best = d; } best = Math.sqrt(best) / picture.perMm; sum += best; if (best > top) { top = best; at = [u, v]; } }
    const avg = sum / picture.points.length, ok = avg <= (picture.mean ?? mean) && top <= (picture.worst ?? worst);
    rows.push(`  ${picture.name}: ${picture.points.length} traced points · mean ${avg.toFixed(2)} mm · worst ${top.toFixed(2)} mm at pixel ${at.map((v) => Math.round(v)).join(", ")}${ok ? "" : " · OUT"}`);
    if (!ok) bad.push(picture.name);
  }
  return { ok: !bad.length, text: [`silhouette · the model's outline through each picture's own camera against the outline traced off it · ${source ?? "no source"}`, ...rows, bad.length ? `silhouette failed: ${bad.join(", ")}` : "silhouette passed"].join("\n") };
}

const GRAMS = { air: 0, foam: 0.05, paper: 0.8, plastic: 1.15, nylon: 1.14, polycarbonate: 1.2, polysulfone: 1.24, polyester: 1.39, ptfe: 2.2, silicone: 1.15, fibreglass: 1.9, betacloth: 2, cork: 0.24, rubber: 1.3, mica: 2.8, pcb: 1.9, glass: 2.5, opticalglass: 3.6, aluminium: 2.7, silicon: 2.33, ceramic: 3.8, ruby: 4, sapphire: 4, leather: 0.9, titanium: 4.5, magnesium: 1.8, polyimide: 1.42, nickel: 8.7, cell: 2.6, pvc: 1.4, fr1: 1.35, cathode: 3, anode: 3, zinc: 7.1, carbon: 1.6, ferrite: 4.9, nichrome: 8.4, steel: 7.85, magnet: 7.5, neodymium: 7.5, brass: 8.5, copper: 8.9, solder: 7.4, tungsten: 19, lead: 11.3, tantalum: 16.6, bariumtitanate: 5.6, liquidmetal: 6.4, lanthanumflint: 5.52, lanthanumcrown: 4.2, niobiumflint: 3.61, phosphatecrown: 3.5, titaniumflint: 2.63, crownglass: 2.4 };

export function massReport(prims, { mass, step = 0.6 } = {}) {
  if (!mass) return { ok: true, text: "mass · no maker's weight declared" };
  const { groups, within = 0.2 } = mass, volume = (prim) => {
    const one = beamPrepare([{ ...prim, density: 1, material: 1, ...(prim.sheath ? { sheath: { ...prim.sheath, material: 0 } } : {}) }], (m) => (typeof m === "number" ? m : 1)), inst = one.instances;
    let sum = 0;
    for (let n = 0; n < one.count; n++) {
      const k = n * 20, type = inst[k], r = inst[k + 12], sign = Math.sign(inst[k + 1]);
      let v = 0;
      if (type === 0) v = (4 / 3) * Math.PI * inst[k + 7] ** 3;
      else if (type === 1) v = Math.PI * (r * r - inst[k + 13] ** 2) * Math.hypot(inst[k + 8] - inst[k + 4], inst[k + 9] - inst[k + 5], inst[k + 10] - inst[k + 6]);
      else if (type === 2) v = Math.PI * (r * r - inst[k + 13] ** 2) * 2 * inst[k + 14];
      else if (type === 3) v = 8 * inst[k + 16] * inst[k + 17] * inst[k + 18];
      else if (type === 5) { const [a, b, half, arc] = inst.slice(k + 12, k + 16), [c, d] = inst.slice(k + 16, k + 18), f = (p, q) => (Math.PI * 2 * half * (p * p + p * q + q * q)) / 3; v = (f(a, b) - f(c, d)) * Math.min(1, arc / Math.PI); }
      else if (type === 4) { const cap = (h) => (Math.PI * h * (3 * r * r + h * h)) / 6; v = inst[k + 15] > 0.5 ? Math.PI * r * r * inst[k + 14] + cap(inst[k + 16]) + cap(inst[k + 17]) : Math.PI * r * r * inst[k + 14] + 2 * cap((inst[k + 13] - inst[k + 14]) / 2); }
      sum += sign * v;
    }
    for (const h of one.hulls) {
      const { min, max } = h.tight ?? h, long = [0, 1, 2].sort((a, b) => max[b] - min[b] - (max[a] - min[a])), thin = long[2], [a, b] = long, fine = Math.max(step, Math.sqrt(((max[a] - min[a]) * (max[b] - min[b])) / 9000)), d = [0, 0, 0];
      d[thin] = 1;
      for (let x = min[a] + fine / 2; x < max[a]; x += fine) for (let y = min[b] + fine / 2; y < max[b]; y += fine) { const o = [0, 0, 0]; o[a] = x; o[b] = y; o[thin] = min[thin] - 1; sum += beamHullChordJs(h, o, d) * fine * fine; }
    }
    return sum;
  };
  const per = new Map(), full = new Map();
  for (const prim of prims) { if (prim.skipBeam) continue; const { sheath, ...bare } = prim, heavy = (volume(bare) * (prim.grams ?? GRAMS[prim.material] ?? 0) + (sheath?.r ? volume({ ...bare, r: sheath.r, bore: prim.r, material: sheath.material }) * (GRAMS[sheath.material] ?? 0) : 0)) * 1e-3; per.set(prim.part, (per.get(prim.part) ?? 0) + heavy * (prim.grams ? Math.sign(prim.density ?? 1) : prim.density ?? 1)); full.set(prim.part, (full.get(prim.part) ?? 0) + heavy * Math.sign(prim.density ?? 1)); }
  const lines = [], bad = [];
  for (const { name, parts, not = [], grams } of groups) {
    const mine = [...per].filter(([id]) => (!parts || parts.some((q) => glob(q, id ?? ""))) && !not.some((q) => glob(q, id ?? ""))), got = mine.reduce((s, [, g]) => s + g, 0), off = got / grams - 1, solid = mine.reduce((s, [id]) => s + full.get(id), 0), by = (v) => `${v >= 0 ? "+" : ""}${(v * 100).toFixed(0)}%`;
    lines.push(`  ${name}: model ${got.toFixed(0)} g against ${grams} g (${by(off)}) · ${solid.toFixed(0)} g with every shape at its material's full density (${by(solid / grams - 1)}) · heaviest ${mine.sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, g]) => `${id} ${g.toFixed(0)}`).join(", ")}`);
    if (Math.abs(off) > within) bad.push(name);
  }
  return { ok: !bad.length, per, text: [`mass · volume × density of every primitive against the maker's weight, within ${Math.round(within * 100)}%`, ...lines, bad.length ? `mass failed: ${bad.join(", ")}; a shortfall means missing structure or the wrong metal, an excess means something drawn too thick` : "mass passed"].join("\n") };
}

export function prescriptionReport(prims, { prescription, prepared } = {}) {
  if (!prescription) return { ok: true, text: "prescription · no optical prescription declared" };
  prepared = prepared ?? beamPrepare(prims, muOf);
  const { part, axis = "x", within = 0.3, surfaces, source } = prescription, k = "xyz".indexOf(axis), bounds = regionBounds(prepared, part), inst = prepared.instances, index = prepared.parts.indexOf(part) + 1, edges = [];
  if (!bounds) return { ok: false, text: `prescription failed: no part called ${part}` };
  for (let n = 0; n < prepared.count; n++) { const i = n * 20; if (inst[i + 2] !== index) continue; const b = beamInstanceBounds(inst, i); edges.push(b.min[k], b.max[k]); }
  const lines = surfaces.map(([name, at]) => { const near = edges.reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a), Infinity); return { name, at, near, off: Math.abs(near - at) }; }), bad = lines.filter((l) => l.off > within);
  return { ok: !bad.length, text: [`prescription · ${surfaces.length} surfaces of ${part} on the axis against ${source}, within ${within} mm`, ...bad.map((l) => `  ${l.name}: nearest surface at ${l.near.toFixed(2)}, should be ${l.at}`), bad.length ? `prescription failed: ${bad.length} surfaces out of place` : `prescription passed, worst ${Math.max(...lines.map((l) => l.off)).toFixed(2)} mm`].join("\n") };
}

const ASKED = {
  sources: "sources: [{ label, url, note }], what the figure was measured from",
  ledger: "ledger: { entries: [{ key, value, tol, source, check }] }, the numbers the model is measured against (references/research.md, section 1d)",
  size: "size: [w, d, h] in mm, from the maker's specification",
  shows: "shows: [{ what, part, of, view }], what people know this object by, standing out in the opening view",
  tone: "tone: { views }, so that an empty or a burnt picture is measured and not only looked at",
  judged: "judged: { pictures }, how far the figure agrees with real pictures of the object; scripts/match.mjs and scripts/photo.mjs write it with --record judged.json",
};
const SAID = 20, reasonOf = (value) => (value && typeof value === "object" && !Array.isArray(value) && typeof value.none === "string" ? value.none.trim() : null), spoken = (text) => typeof text === "string" && text.trim().length >= SAID;

export function declaredReport(options = {}) {
  const missing = [], waived = [];
  for (const [name, says] of Object.entries(ASKED)) {
    const value = options[name], reason = reasonOf(value);
    if (reason !== null) {
      if (name === "sources") missing.push("  sources: a figure without a source is a guess, so this one cannot be waived");
      else if (!spoken(reason)) missing.push(`  ${name}: none needs its reason in a full sentence`);
      else waived.push([name, reason]);
    } else if (!value || (Array.isArray(value) && !value.length)) missing.push(`  ${says}`);
    else if (name === "ledger" && !(value.entries ?? value).some?.((e) => e.check)) missing.push("  ledger: no entry has a check, so nothing in it is measured against the model");
  }
  const out = [`declared · ${Object.keys(ASKED).length - missing.length - waived.length} of ${Object.keys(ASKED).length} things every figure must say`, ...waived.map(([name, reason]) => `  ${name}: none, ${reason}`), ...missing];
  out.push(missing.length ? `declared failed: ${missing.length} missing. Do the work, or write { none: "why this object has none" }` : "declared passed");
  return { ok: !missing.length, waived, text: out.join("\n") };
}

export function modelMark(prims) {
  const per = new Map();
  for (const { part } of prims) per.set(part ?? "", (per.get(part ?? "") ?? 0) + 1);
  let mark = 2166136261;
  for (const letter of [...per].map(([part, count]) => `${part}:${count}`).sort().join("|")) mark = Math.imul(mark ^ letter.codePointAt(0), 16777619) >>> 0;
  return mark.toString(36);
}

const JUDGES = ["xray", "ct", "photograph", "drawing"];

export function judgedReport(prims, { judged, prepared } = {}) {
  if (!judged) return { ok: true, text: "judged · no score against a real picture" };
  prepared = prepared ?? beamPrepare(prims, muOf);
  const { pictures = [], floor = 70, reason } = judged, bad = [], rows = [], mark = modelMark(prims), long = Math.max(...[0, 1, 2].map((k) => prepared.bounds.max[k] - prepared.bounds.min[k])), near = long * 0.01;
  let inside = false, good = false;
  for (const p of pictures) {
    const name = p.what ?? p.picture ?? "a picture without a name", of = p.of ?? (p.kind === "xray" || p.kind === "ct" ? "inside" : null), scored = Number.isFinite(p.agree), laid = Number.isFinite(p.within), fits = (scored && p.agree >= floor) || (laid && p.within <= near);
    if (!JUDGES.includes(p.kind)) bad.push(`  ${name}: kind is one of ${JUDGES.join(", ")}`);
    if (!of) bad.push(`  ${name}: say whether it shows the inside or the outside (of)`);
    if (!scored && !laid) bad.push(`  ${name}: no number. agree is the share of tiles in percent, within is how far its parts lie off in mm`);
    if (!p.model && !p.source) bad.push(`  ${name}: a number typed in by hand needs its source; --record writes one that was measured`);
    if (p.model && p.model !== mark) bad.push(`  ${name}: parts were added or removed since this was scored. Score it again`);
    if (of === "inside") inside = true;
    if (fits) good = true;
    rows.push(`  ${name} · ${p.kind}, ${of ?? "?"}${scored ? ` · ${p.agree}% of the tiles agree` : ""}${laid ? ` · parts within ${p.within} mm` : ""}${fits ? "" : " · short of the bar"}`);
  }
  if (!pictures.length) bad.push("  no pictures listed");
  else if (!spoken(reason)) {
    if (!good) bad.push(`  nothing reaches ${floor}% of the tiles or ${near.toFixed(1)} mm. Work the list match.mjs prints and score again, or give the reason that holds it back`);
    if (!inside) bad.push("  every picture shows the outside. Find one of the inside, or give the reason there is none");
  }
  const out = [`judged · ${pictures.length} real picture${pictures.length === 1 ? "" : "s"}`, ...rows, ...(spoken(reason) ? [`  ${reason.trim()}`] : []), ...bad, bad.length ? `judged failed: ${bad.length} problems` : "judged passed"];
  return { ok: !bad.length, text: out.join("\n") };
}

export function auditOrExit(prims, options = {}) {
  const declared = declaredReport(options);
  options = { ...options, ...Object.fromEntries(declared.waived.map(([name]) => [name, undefined])) };
  const views = Array.isArray(options.view) ? options.view : [options.view ?? "top"];
  const allow = options.allow ?? {};
  setSolidScale(options.solidScale ?? {});
  const prepared = beamPrepare(prims, muOf), envelope = options.envelope ? beamPrepare(options.envelope, muOf).hulls : null;
  if (envelope) prepared.envelope = envelope;
  let failed = false;
  if (options.sources !== undefined) {
    const n = Array.isArray(options.sources) ? options.sources.length : 0;
    console.log(n ? `sources · ${n} on the card · passed` : "sources failed: none on the card; research first (references/research.md)");
    if (!n) failed = true;
    const list = Array.isArray(options.sources) ? options.sources : [];
    const host = (u) => { try { return new URL(u).hostname; } catch { return ""; } };
    const apple = list.some((s) => /(^|\.)apple\.com$/.test(host(s.url ?? "")));
    if (apple) {
      const drawing = list.find((s) => /developer\.apple\.com\/(accessories|download\/files\/accessories)/.test(s.url ?? ""));
      const none = options.ledger?.appleDrawing?.none;
      if (drawing) console.log(`apple drawing · ${drawing.url} · passed`);
      else if (none) console.log(`apple drawing · none: ${none} · passed`);
      else { console.log("apple drawing failed: an Apple product cites Apple but not its dimensional drawing; open https://developer.apple.com/accessories/dimensional-drawings/, download the device's PDF, measure the exterior off it and put it on the card, or, when the index lists none for this device, say so in ledger.json as appleDrawing: { none: reason }"); failed = true; }
    }
  }
  const onlyArg = process.argv.find((a) => a.startsWith("--only=")), shardArg = process.argv.find((a) => a.startsWith("--shard="));
  if (onlyArg) options.only = onlyArg.slice(7).split(",");
  if (shardArg) options.shard = shardArg.slice(8).split("/").map(Number);
  for (const view of options.only && !options.only.includes("exposure") ? [] : views) {
    const report = exposureReport(prims, { ...options, view });
    const excused = (row) => allow[row.part] === true || (Array.isArray(allow[row.part]) && allow[row.part].includes(view));
    const ghosts = report.ghosts.filter((row) => !excused(row));
    const burnts = report.burnts.filter((row) => !excused(row));
    const seen = [...report.ghosts, ...report.burnts].filter(excused).map((row) => row.part);
    console.log(report.text.split("\n").slice(0, -3).join("\n"));
    console.log(`ghost parts (peak alpha under ${options.ghost ?? 0.04}): ${ghosts.length}`);
    console.log(`burnt parts (every primitive saturated): ${burnts.length}`);
    if (seen.length) console.log(`allowed after looking (not failing): ${seen.join(", ")}`);
    console.log(ghosts.length || burnts.length ? "exposure failed" : "exposure passed");
    if (ghosts.length || burnts.length) failed = true;
    if (options.detail !== false && (view === views[0] || (options.detail?.views ?? []).includes(view))) {
      const spec = options.detail && typeof options.detail === "object" ? (options.detail[view] && typeof options.detail[view] === "object" ? options.detail[view] : options.detail) : {};
      const det = detailReport(prims, { view, prepared, countShells: options.countShells, ...spec });
      console.log(det.text);
      if (!det.ok) failed = true;
    }
    if (options.coverage !== false) {
      const limit = typeof options.maxEmpty === "object" ? options.maxEmpty[view] : options.maxEmpty;
      const cov = coverageReport(prims, { view, kv: options.kv, cell: options.cell, threshold: options.threshold, maxEmpty: limit, maxBurnt: options.maxBurnt, prepared, countShells: options.countShells });
      console.log(cov.text);
      if (!cov.ok) failed = true;
    }
  }
  const solids = partSolids(prepared);
  const gates = [
    ["declared", () => declared],
    ["judged", () => judgedReport(prims, { judged: options.judged, prepared })],
    ["handed", () => handedReport(views, options.handed)],
    ["names", () => namesReport(options.parts)],
    ["inventory", () => inventoryReport(options.parts, options.inventory)],
    ["wiring", () => wiringReport(prims, { wiring: options.wiring, prepared })],
    ["mechanics", () => mechanicsReport(prims, { mechanics: options.mechanics, prepared, touch: options.touch ?? 0.5 })],
    ["faces", () => facesReport(prims)],
    ["containment", () => containmentReport(prims, { outside: options.outside, margin: options.margin, prepared })],
    ["sunk", () => sunkReport(prims, { prepared, solids, sunk: options.sunk ?? sunkLimit(options.size), seated: options.seated ?? [] })],
    ["cutters", () => cuttersReport(prims, { prepared, solids })],
    ["support", () => supportReport(prims, { prepared, touch: options.touch, ground: options.ground ?? [] })],
    ["together", () => togetherReport(prims, { prepared, explode: options.explode, touch: options.touch, free: options.free ?? [], housings: options.housings })],
    ["explode", (memo) => explodeReport(prims, { prepared, solids, explode: options.explode, sunk: options.sunk, seated: options.seated ?? [], rest: memo.sunk?.rest, soft: options.soft, shard: options.shard })],
    ["ledger", () => ledgerReport(prims, { prepared, ledger: options.ledger, marks: options.marks, parts: options.parts, mirror: options.mirror })],
    ["size", () => sizeReport(prims, { size: options.size, tolerance: options.tolerance, outside: options.outside, prepared })],
  ];
  for (const view of options.tone ? options.tone.views ?? views : []) gates.push([`tone`, () => toneReport(prims, { ...options.tone, ...(options.tone[view] ?? {}), view, kv: options.kv, prepared, housings: envelope })]);
  gates.push(["shows", () => showsReport(prims, { shows: options.shows, view: views[0], kv: options.kv, pose: options.pose, explode: options.explode, prepared })]);
  if (options.silhouette) gates.push(["silhouette", () => silhouetteReport(prims, { silhouette: options.silhouette })]);
  if (options.mass) gates.push(["mass", () => massReport(prims, { mass: options.mass })]);
  if (options.prescription) gates.push(["prescription", () => prescriptionReport(prims, { prescription: options.prescription, prepared })]);
  const memo = {};
  for (const [name, run] of gates) {
    if (options.only && !options.only.includes(name)) continue;
    const report = run(memo);
    memo[name] = report;
    console.log(report.text);
    if (!report.ok) failed = true;
  }
  if (!options.only && declared.waived.length) console.log(`not measured, each with its reason above: ${declared.waived.map(([name]) => name).join(", ")}`);
  console.log(failed ? "audit failed" : "audit passed");
  if (failed) process.exit(1);
}
