import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import * as kit from "../../skills/xray/kit/xray-kit.mjs";
import { beamArcDir, beamAxis, beamExposure, beamPrepare, beamShare, beamSmoothPoints, beamViewMatrix } from "../../skills/xray/kit/beam.mjs";
import { thin } from "../../skills/xray/kit/settle.mjs";
import { engineSkins } from "../engine/mesh.mjs";
import { Skin, hollow, prism } from "./shapes.mjs";
import { FINISHES, POSES, finishOf } from "./finishes.mjs";
import { bake } from "./bake.mjs";
import { BODIES } from "./bodies.mjs";
import { sign } from "./sign.mjs";
import { comb } from "./fold.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), PUBLIC = join(HERE, "..", "public");
const ENERGIES = [0.72, 0.96, 1.22, 1.6];
const compton = (e) => { const a = e / 511, l = Math.log(1 + 2 * a); return ((1 + a) / (a * a)) * ((2 * (1 + a)) / (1 + 2 * a) - l / a) + l / (2 * a) - (1 + 3 * a) / (1 + 2 * a) ** 2; };
const half = (() => { const f = new Float32Array(1), u = new Uint32Array(f.buffer); return (v) => { f[0] = v; const x = u[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112, m = x & 0x7fffff; return e <= 0 ? (e < -10 ? s : s | (((m | 0x800000) >> (1 - e)) + 0x1000 >> 13)) : e >= 31 ? s | 0x7bff : (s | (e << 10) | (m >> 13)) + ((m >> 12) & 1); }; })();
const add = (a, b) => a.map((v, k) => v + b[k]), sub = (a, b) => a.map((v, k) => v - b[k]), mul = (a, s) => a.map((v) => v * s);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a), norm = (a) => mul(a, 1 / (len(a) || 1));
const perp = (a) => { const p = norm(Math.abs(a[2]) < 0.9 ? [a[1], -a[0], 0] : [0, a[2], -a[1]]); return [p, cross(a, p)]; };
const fold = (n) => { const s = 1 / (Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) || 1); let x = n[0] * s, y = n[1] * s; if (n[2] < 0) { const o = x; x = (1 - Math.abs(y)) * (o < 0 ? -1 : 1); y = (1 - Math.abs(o)) * (y < 0 ? -1 : 1); } return [Math.round(x * 32767), Math.round(y * 32767)]; };

const lighter = (q) => {
  if (q.kind !== "wire") return q;
  const o = { ...q, points: q.points.length > 2 ? thin(q.smooth ? beamSmoothPoints(q.points, false, q.tension ?? 0.5, 5) : q.points, 2.2) : q.points, smooth: false, lean: false };
  if (q.sheath) { const a = q.r ** 2, b = q.sheath.r ** 2, all = a * kit.muOf(q.material) * (q.density ?? 1) + (b - a) * kit.muOf(q.sheath.material) * (q.sheath.density ?? 1); o.r = q.sheath.r; o.sheath = undefined; o.density = all / b / kit.muOf(q.material); o.loom = true; }
  return o;
};

export async function pack(slug) {
  const made = slug === "sign" ? sign(join(HERE, "letters.json")) : null, data = made ?? JSON.parse(readFileSync(join(PUBLIC, "figures", `${slug}.json`), "utf8")), engine = slug === "rolls-royce-trent-970", whole = made ? made.prims : kit.unpackPrims(data.packed, data.table), prims = engine ? whole.map(lighter) : whole;
  const hot = new Set(data.riso?.parts ?? []), bodies = prims.filter((p) => !p.skin), model = beamPrepare(bodies, kit.muOf, kit.photoOf), materialOf = new Map(prims.map((p) => [p.part, p.material]));
  const looks = [], lookOf = new Map();
  const look = (part, kind) => { const key = `${part}|${kind}`; if (!lookOf.has(key)) { const made = finishOf(slug, part, kind), text = JSON.stringify(made); let at = looks.findIndex((l) => JSON.stringify(l) === text); if (at < 0) { at = looks.length; looks.push(made); } if (at > 126) throw new Error(`${slug} has too many finishes`); lookOf.set(key, at); } return lookOf.get(key); };
  const body = BODIES[slug]?.({ surface: (part) => prims.find((p) => p.part === part && p.kind === "shell").faces.surface }) ?? {}, own = !!body.meshes;
  const paint = (made) => { const text = JSON.stringify(made); let at = looks.findIndex((l) => JSON.stringify(l) === text); if (at < 0) { at = looks.length; looks.push(made); } return at; };
  const byMu = Object.entries(kit.MATERIALS).map(([name, m]) => [name, m.mu]);
  const kindOf = (part, mu, density) => { const named = materialOf.get(part), a = Math.abs(mu); void density; if (named && Math.abs(kit.muOf(named) - a) / (a + 1e-6) < 0.03) return named; const near = byMu.reduce((b, m) => (Math.abs(m[1] - a) < Math.abs(b[1] - a) ? m : b)); return Math.abs(near[1] - a) / (a + 1e-6) < 0.03 ? near[0] : named; };

  const box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  const grow = (p, r) => { for (let k = 0; k < 3; k++) { box.min[k] = Math.min(box.min[k], p[k] - r); box.max[k] = Math.max(box.max[k], p[k] + r); } };
  const folds = [], origin = new Int32Array(model.count).fill(-1);
  if (engine) {
    let at = 0, run = [];
    const flush = () => { if (run.length) at += beamPrepare(run, kit.muOf).count; run = []; };
    for (const q of bodies) {
      if (q.kind !== "array") { run.push(q); continue; }
      flush();
      const unit = beamPrepare([{ ...q, count: 1, skip: [] }], kit.muOf).count, gone = new Set(q.skip ?? []), live = Array.from({ length: q.count }, (_, n) => n).filter((n) => !gone.has(n)), sweep = q.sweep ?? 360;
      const turn = q.step ? 0 : (sweep / (Math.abs(sweep) >= 359.999 ? q.count : Math.max(1, q.count - 1))) * (Math.PI / 180);
      const id = folds.push({ axis: beamAxis(q.axis ?? "z"), at: q.at ?? [0, 0, 0], turn, step: q.step ?? null, live: live.map((n) => n - live[0]), units: [], rings: [] }) - 1;
      for (let k = 0; k < unit * live.length; k++) origin[at + k] = k < unit ? id * 2 : id * 2 + 1;
      at += unit * live.length;
    }
    flush();
    if (at !== model.count) throw new Error(`${slug}: ${at} pieces counted, ${model.count} made`);
  }
  const raw = model.instances, pieces = [], loops = [], baseOf = (v) => 2 ** ((Math.floor(v) / 1023) * 12 - 8);
  for (let n = 0; n < model.count; n++) {
    const i = n * 20, type = raw[i], mu = raw[i + 1], part = model.parts[raw[i + 2] - 1] ?? "", photo = beamShare(raw[i + 11]), c = [raw[i + 4], raw[i + 5], raw[i + 6]], r = raw[i + 12], inner = raw[i + 13];
    const base = baseOf(raw[i + 11]), sort = kit.materialClass(base);
    let mid = c, u, v, w, hole = 0, shape;
    if (type === 5) {
      const axis = [raw[i + 8], raw[i + 9], raw[i + 10]], arc = raw[i + 15], up = beamArcDir(axis, arc < 3.1415 ? raw[i + 7] : 0), across = cross(axis, up), wide = Math.max(r, inner), h = raw[i + 14];
      for (const s of [-1, 1]) for (let k = 0; k < 12; k++) { const t = arc * (k / 6 - 1), R = s < 0 ? r : inner; grow(add(add(c, mul(axis, s * h)), add(mul(up, Math.cos(t) * R), mul(across, Math.sin(t) * R))), 0); }
      loops.push({ prim: "ring", shape: "ring", mid: c, axis, up, arc, rad: [r, inner, raw[i + 16], raw[i + 17]], half: h, u: mul(up, wide), v: mul(across, wide), w: h, hole: 0, mu: [mu * photo, mu * (1 - photo)], part, sort, kind: kindOf(part, base), cut: mu < 0, from: origin[n] });
      continue;
    }
    if (type === 0) { const R = raw[i + 7]; u = [R, 0, 0]; v = [0, R, 0]; w = R; shape = "ball"; grow(c, R); }
    else if (type === 1) {
      const e = [raw[i + 8], raw[i + 9], raw[i + 10]], d = sub(e, c), l = len(d); if (l < 1e-6) continue;
      const a = mul(d, 1 / l), [p, q] = perp(a); mid = mul(add(c, e), 0.5); u = mul(p, r); v = mul(q, r); w = l / 2 + r * 0.22; hole = inner / r; shape = "tube"; grow(c, r); grow(e, r);
    } else if (type === 2 || type === 4) {
      const a = [raw[i + 8], raw[i + 9], raw[i + 10]], [p, q] = perp(a); u = mul(p, r); v = mul(q, r);
      if (type === 2) { w = raw[i + 14]; hole = inner / r; shape = "tube"; } else { w = inner / 2; hole = Math.min(8, raw[i + 14] / Math.max(1e-4, inner)); shape = "lens"; }
      grow(add(c, mul(a, w)), r * 0.7); grow(add(c, mul(a, -w)), r * 0.7);
    } else {
      const a = [raw[i + 8], raw[i + 9], raw[i + 10]], b = [raw[i + 12], raw[i + 13], raw[i + 14]], h = [raw[i + 16], raw[i + 17], raw[i + 18]]; u = mul(a, h[0]); v = mul(b, h[1]); w = h[2]; shape = "box"; grow(c, Math.min(...h));
    }
    pieces.push({ prim: ["ball", "wire", "cyl", "box", "lens"][type] === "cyl" && hole > 0 ? "tube" : ["ball", "wire", "cyl", "box", "lens"][type], shape, mid, u, v, w, hole, mu: [mu * photo, mu * (1 - photo)], part, sort, kind: kindOf(part, base), cut: mu < 0, from: origin[n] });
  }
  const skin = new Skin(), notes = [];
  const begin = () => ({ v: skin.tag.length, i: skin.index.length });
  const seal = (from, part, kind, mu, photo, shows, finish) => { for (let k = from.v; k < skin.tag.length; k++) notes[k] = { look: finish ?? look(part, kind), mu: [mu * photo, mu * (1 - photo)], uv: notes[k]?.uv ?? [0, 0] }; spans.push({ first: from.i, count: skin.index.length - from.i, ...shows }); };
  const spans = [];
  if (engine) {
    const made = engineSkins(), from = begin();
    for (const g of made.groups) for (let k = g.v0; k < g.v1; k++) { skin.vertex(made.at[k], made.n[k], 0); grow(made.at[k], 0); notes[k] = { look: look(g.part, `engine:${g.kind}`), mu: [g.mu, 0], uv: made.uv[k], sort: g.sort, hot: hot.has(g.part) }; }
    let nth = 0; const keepFrom = made.groups.find((g) => g.part === "outlet-guide-vanes").t0; let split = 0;
    for (const t of made.tris) {
      if (nth++ === keepFrom) split = skin.index.length;
      const p = t.map((q) => made.at[q]), f = cross(sub(p[1], p[0]), sub(p[2], p[0])); if (len(f) < 1e-9) continue;
      if (t.reduce((s, q) => s + f[0] * made.n[q][0] + f[1] * made.n[q][1] + f[2] * made.n[q][2], 0) >= 0) skin.tri(...t); else skin.tri(t[0], t[2], t[1]);
    }
    spans.push({ first: from.i, count: split - from.i, solid: 1, rays: 1 }, { first: split, count: skin.index.length - split, solid: 1, rays: 0, whole: 1 });
  } else for (const h of model.hulls) {
    const part = model.parts[h.part - 1], from = begin();
    if (h.faces.length === 1 && !(h.wall > 0) && !h.faces[0].kind && h.faces[0].plane < 3) prism(skin, h.faces[0], 0, h.fillet); else if (!own && FINISHES[slug]?.body?.part === part) {
      await hollow(skin, h, 0, { target: 9000 });
      seal(from, part, kindOf(part, h.mu), h.mu, h.photo, { solid: 0, rays: 1 });
      const next = begin();
      await hollow(skin, h, 0, { target: 16000, field: FINISHES[slug].body.field(prims.find((p) => p.part === part && p.kind === "shell").faces.surface), step: FINISHES[slug].body.step });
      for (let k = from.v; k < skin.tag.length; k++) grow(skin.at.slice(k * 3, k * 3 + 3), 0);
      seal(next, part, kindOf(part, h.mu), 0, 0, { solid: 1, rays: 0 });
      continue;
    } else await hollow(skin, h, 0, { target: FINISHES[slug]?.detail ?? 9000 });
    for (let k = from.v; k < skin.tag.length; k++) grow(skin.at.slice(k * 3, k * 3 + 3), 0);
    seal(from, part, kindOf(part, h.mu), h.mu, h.photo, { solid: !own && h.mu > 0 && !(FINISHES[slug]?.hide ?? []).includes(part) ? 1 : 0, rays: 1 });
  }
  for (const m of body.meshes ?? []) {
    const from = begin(), k0 = skin.tag.length, [min, max] = m.box;
    await hollow(skin, { tight: { min, max }, wall: 0, faces: [] }, 0, { field: m.field, step: m.step, target: m.target ?? 12000, crisp: true });
    const at = paint(m.look);
    for (let k = k0; k < skin.tag.length; k++) grow(skin.at.slice(k * 3, k * 3 + 3), 0);
    seal(from, "", "", 0, 0, { solid: 1, rays: 0 }, at);
  }
  const size = Math.max(...box.max.map((v, k) => v - box.min[k])), mid = box.min.map((v, k) => (v + box.max[k]) / 2);
  const veiled = new Set(FINISHES[slug]?.hide ?? []), hides = (p) => (engine && (p.part === "fan-blades" || (p.part === "outlet-guide-vanes" && p.shape === "box"))) || veiled.has(p.part) || (own && !body.keep?.(p));
  const grade = (p) => { if (p.shape === "box" || p.shape === "lens") return p.shape; const r = len(p.u) / size; return p.shape + (r > 0.045 ? 2 : r > (engine ? 0.0034 : 0.008) ? 1 : 0); };
  for (const p of [...pieces, ...loops]) { p.grade = grade(p); p.hide = hides(p); p.look = own ? (p.hide ? 0 : paint(body.dress?.(p) ?? finishOf(slug, p.part, p.kind))) : look(p.part, p.kind); }
  const pose = POSES[slug], rows = beamViewMatrix(pose.view), kv = pose.kv ?? data.kv, flat = !!data.energy;
  const bins = ENERGIES.map((e) => { if (flat) { const h = Math.pow(60 / kv, 2.2); return [h, h]; } return [Math.pow(60 / (kv * e), 3), compton(kv * e) / compton(60)]; });
  const baked = await bake({ flat, loops, pieces, skin, spans, mid, size, rows, pose, bins, tax: notes.map((n) => n.mu), caps: skin.caps });
  if (process.argv.includes("--parts")) { const by = {}; pieces.forEach((p, i) => { if (baked.seen[i] > 0) { const key = `${p.part}|${p.kind}${p.cut ? "-" : ""}`; by[key] = (by[key] ?? 0) + baked.seen[i]; } }); console.log(slug, "PIECES", Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 34).map(([k, v]) => `${k} ${Math.round(v / 1000)}`).join(", ")); console.log(slug, "SHELLS", [...new Set(model.hulls.map((h) => `${model.parts[h.part - 1]}|${kindOf(model.parts[h.part - 1], h.mu)}`))].join(", ")); }
  pieces.forEach((p, i) => { p.sky = baked.sky[i]; p.seen = !p.hide && baked.seen[i] > 0; });
  loops.forEach((p, i) => { p.sky = baked.sky[pieces.length + i]; p.seen = !p.hide && baked.seen[pieces.length + i] > 0; });
  const shown2 = new Set([...pieces, ...loops].filter((p) => p.seen && p.from >= 0).map((p) => p.from >> 1)), again = (p) => p.from >= 0 && !shown2.has(p.from >> 1);
  for (const p of pieces) if (again(p) && !(p.from & 1)) folds[p.from >> 1].units.push(p);
  for (const p of loops) if (again(p) && !(p.from & 1)) folds[p.from >> 1].rings.push(p);
  if (engine) for (const list of [pieces, loops]) { const keep = list.filter((p) => p.seen || p.from >= 0 || Math.max(len(p.u), len(p.v), p.w ?? 0) > 6.5); list.length = 0; for (const p of keep) list.push(p); }
  const kept = folds.filter((f) => f.units.length || f.rings.length), every = [model.count - loops.length, loops.length];
  for (const list of [pieces, loops]) { const own = list.filter((p) => !again(p)); list.length = 0; for (const p of own) list.push(p); }
  const rank = loops.map((p, i) => i).sort((a, b) => (loops[a].grade < loops[b].grade ? -1 : loops[a].grade > loops[b].grade ? 1 : 0) || Number(loops[b].seen) - Number(loops[a].seen));
  const hoops = ["ring0", "ring1", "ring2"].map((g) => { const own = rank.filter((i) => loops[i].grade === g); return { grade: g, first: rank.indexOf(own[0]), count: own.length, seen: own.filter((i) => loops[i].seen).length }; }).filter((g) => g.count);
  const turns = new ArrayBuffer(loops.length * 60), tv = new DataView(turns), snorm = (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767);
  const ringBytes = (p, tv, o) => {
    p.mid.forEach((v, k) => tv.setFloat32(o + k * 4, v, true));
    [p.look, p.sort, Math.round(p.sky * 255), (p.seen ? 1 : 0) | (p.cut ? 2 : 0) | (hot.has(p.part) ? 4 : 0)].forEach((v, k) => tv.setUint8(o + 12 + k, v));
    [...p.axis, p.arc > 3.1415 ? 1 : p.arc / Math.PI, ...p.up, 0].forEach((v, k) => tv.setInt16(o + 16 + k * 2, snorm(v), true));
    [...p.rad, p.half, 0].forEach((v, k) => tv.setFloat32(o + 32 + k * 4, v, true));
    p.mu.forEach((v, k) => tv.setUint16(o + 56 + k * 2, half(v), true));
  };
  rank.forEach((from, to) => ringBytes(loops[from], tv, to * 60));
  const order = ["box", "tube0", "tube1", "tube2", "ball0", "ball1", "ball2", "lens"], sorted = pieces.map((p, i) => i).sort((a, b) => order.indexOf(pieces[a].grade) - order.indexOf(pieces[b].grade) || Number(pieces[b].seen) - Number(pieces[a].seen));
  const groups = order.map((g) => { const own = sorted.filter((i) => pieces[i].grade === g); return { grade: g, first: sorted.indexOf(own[0]), count: own.length, seen: own.filter((i) => pieces[i].seen).length }; }).filter((g) => g.count);
  const inst = new ArrayBuffer(pieces.length * 36), iv = new DataView(inst);
  const unitBytes = (p, iv, o) => {
    p.mid.forEach((v, k) => iv.setFloat32(o + k * 4, engine ? Math.round(v * 8) / 8 : v, true));
    [p.look, p.sort, Math.round(p.sky * 255), (p.seen ? 1 : 0) | (p.cut ? 2 : 0) | (hot.has(p.part) ? 4 : 0)].forEach((v, k) => iv.setUint8(o + 12 + k, v));
    [...p.u, p.hole, ...p.v, p.w, ...p.mu].forEach((v, k) => iv.setUint16(o + 16 + k * 2, half(v), true));
  };
  sorted.forEach((from, to) => unitBytes(pieces[from], iv, to * 36));
  const GRADES = [...order, "ring0", "ring1", "ring2"], foldUnits = kept.flatMap((f) => f.units), foldRings = kept.flatMap((f) => f.rings), fb = new ArrayBuffer(foldUnits.length * 36), fr = new ArrayBuffer(foldRings.length * 60);
  foldUnits.forEach((p, k) => unitBytes(p, new DataView(fb), k * 36)); foldRings.forEach((p, k) => ringBytes(p, new DataView(fr), k * 60));
  const grades = Uint8Array.from([...foldUnits, ...foldRings, ...Array((4 - ((foldUnits.length + foldRings.length) % 4)) % 4).fill({ grade: "box" })], (p) => GRADES.indexOf(p.grade));
  const verts = skin.tag.length, vb = new ArrayBuffer(verts * 24), vv = new DataView(vb), low = [0, 1, 2].map((a) => { let v = Infinity; for (let k = a; k < skin.at.length; k += 3) v = Math.min(v, skin.at[k]); return v; }), span = [0, 1, 2].map((a) => { let v = -Infinity; for (let k = a; k < skin.at.length; k += 3) v = Math.max(v, skin.at[k]); return Math.max(1e-6, v - low[a]); });
  for (let k = 0; k < verts; k++) {
    const o = k * 24, f = fold(skin.n.slice(k * 3, k * 3 + 3)), n = notes[k];
    for (let j = 0; j < 3; j++) vv.setUint16(o + j * 2, Math.round(((skin.at[k * 3 + j] - low[j]) / span[j]) * 65535), true);
    vv.setInt16(o + 8, f[0], true); vv.setInt16(o + 10, f[1], true);
    [n.look, n.sort ?? 0, Math.round((1 - (1 - Math.max(0.05, baked.skin[k])) * (1 - (FINISHES[slug]?.lift ?? (own ? 0.45 : 0)))) * 255), n.hot ? 5 : 1].forEach((v, j) => vv.setUint8(o + 12 + j, v));
    vv.setUint16(o + 16, half(n.mu[0]), true); vv.setUint16(o + 18, half(n.mu[1]), true);
    vv.setInt16(o + 20, Math.round(n.uv[0] * 32767), true); vv.setInt16(o + 22, Math.round(n.uv[1] * 32767), true);
  }
  const solid = [], rays = [];
  let nth = 0;
  for (const s of spans) for (let k = s.first; k < s.first + s.count; k += 3) {
    const t = [skin.index[k], skin.index[k + 1], skin.index[k + 2]];
    if (s.rays && (notes[t[0]].mu[0] || notes[t[0]].mu[1])) rays.push(...t);
    if (s.solid && (baked.tri[nth++] > 0.0025 || s.whole)) solid.push(...t);
  }
  const small = verts < 65536, index = small ? new Uint16Array([...solid, ...rays, ...((solid.length + rays.length) % 2 ? [0] : [])]) : new Uint32Array([...solid, ...rays]);
  const shown = beamExposure(baked.film, 1, 5, 0);
  const head = { slug, flat, loops: loops.length, hoops, count: pieces.length, groups, verts, solid: solid.length, rays: rays.length, looks, mid, size, rows, pose, bins, box, window: +shown.window.toFixed(3), toe: +shown.toe.toFixed(3), reach: baked.reach, marks: body.marks ?? [], ...(small ? { small, combed: 1 } : {}), ...(kept.length ? { folds: kept.map((f) => ({ axis: f.axis.map((v) => +v.toFixed(5)), at: f.at.map((v) => +v.toFixed(2)), ...(f.step ? { step: f.step } : { turn: f.turn }), live: f.live.length === f.live.at(-1) + 1 ? f.live.length : f.live, units: f.units.length, rings: f.rings.length })) } : {}), low: verts ? low : null, span: verts ? span : null };
  const tidy = (part, stride) => Buffer.from(small ? comb(part, stride) : part);
  let text = JSON.stringify(head);
  while ((text.length + 4) % 4) text += " ";
  const out = gzipSync(Buffer.concat([Buffer.from(new Uint32Array([text.length]).buffer), Buffer.from(text), tidy(inst, 36), tidy(turns, 60), tidy(fb, 36), tidy(fr, 60), Buffer.from(grades.buffer, 0, foldUnits.length + foldRings.length ? grades.length : 0), tidy(vb, 24), tidy(index.buffer, 2)]), { level: 9 });
  mkdirSync(join(PUBLIC, "models"), { recursive: true });
  writeFileSync(join(PUBLIC, "models", `${slug}.bin`), out);
  console.log(slug, `${(out.length / 1048576).toFixed(2)} MB · ${every[0]} pieces (${pieces.length} written, ${foldUnits.length} repeated), ${pieces.filter((p) => p.seen).length} seen · ${every[1]} rings (${loops.length} written), ${loops.filter((p) => p.seen).length} seen · ${verts} vertices · ${solid.length / 3} solid + ${rays.length / 3} ray triangles · window ${head.window} toe ${head.toe}`);
}
for (const slug of process.argv.slice(2).filter((a) => !a.startsWith("--"))) await pack(slug);
process.exit(0);
