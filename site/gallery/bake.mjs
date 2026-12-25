import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compute, draw, frame, geometry, init, storage, target } from "vgpu/node";
import { prepareShader } from "@vgpu/wgsl/prepare";
import { aim, itemOf } from "./aim.mjs";
import { units } from "./units.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(HERE, f), "utf8");
const WAYS = 96, SIZE = 1024;
const MARK = `
struct Flat { @builtin(position) at: vec4f, @location(0) @interpolate(flat) id: f32, @location(1) deep: f32 }
@vertex fn vs_unit(i: Unit, @builtin(instance_index) k: u32) -> Flat { let s = see(place(i).p); var o: Flat; o.at = s.at; o.id = f32(k) + 1.0; o.deep = s.at.z; if (i.label.w == 2u) { o.at = vec4f(2.0, 2.0, 2.0, 1.0); } return o; }
@vertex fn vs_ring(i: Ring) -> Flat { let s = see(placeRing(i).p); var o: Flat; o.at = s.at; o.id = i.size.y + i.face.x * 0.0 + i.mu.x * 0.0; o.deep = s.at.z; if (i.label.w == 2u) { o.at = vec4f(2.0, 2.0, 2.0, 1.0); } return o; }
@vertex fn vs_skin(i: Bare) -> Flat { let s = see(i.spot.xyz); var o: Flat; o.at = s.at; o.id = -1.0; o.deep = s.at.z; return o; }
@fragment fn fs_main(in: Flat) -> @location(0) vec4f { return vec4f(in.id, in.deep, 0.0, 1.0); }`;
const COUNT = `
@group(0) @binding(0) var<storage, read_write> seen: array<atomic<u32>>;
@group(0) @binding(1) var ids: texture_2d<f32>;
@compute @workgroup_size(8, 8) fn cs_main(@builtin(global_invocation_id) at: vec3u) { let v = textureLoad(ids, vec2i(at.xy), 0).r; if (v > 0.5) { atomicAdd(&seen[u32(v) - 1u], 1u); } }`;
const LIGHT = `
@group(0) @binding(1) var<uniform> way: vec4f;
@group(0) @binding(2) var<storage, read> spots: array<vec4f>;
@group(0) @binding(3) var<storage, read> faces: array<vec4f>;
@group(0) @binding(4) var<storage, read_write> open: array<vec2f>;
@group(0) @binding(5) var ids: texture_2d<f32>;
@compute @workgroup_size(256) fn cs_main(@builtin(global_invocation_id) at: vec3u) {
  if (at.x >= arrayLength(&open)) { return; }
  let n = faces[at.x].xyz; let d = -dot(n, item.r2.xyz);
  if (d <= 0.0) { return; }
  let s = see(spots[at.x].xyz + n * way.x);
  let uv = vec2f(s.at.x, -s.at.y) * 0.5 + 0.5;
  let z = textureLoad(ids, vec2i(uv * ${SIZE}.0), 0).g;
  open[at.x] += vec2f(d * select(0.0, 1.0, z >= s.at.z - way.y), d);
}`;
let gpu = null, kit = null;
async function ready() {
  if (gpu) return;
  gpu = await init({ requiredFeatures: ["float32-blendable"] });
  gpu.onError((e) => { console.error("bake", e.message, JSON.stringify(e.detail ?? {})); });
  const cast = read("cast.wgsl");
  kit = { mark: prepareShader(cast + MARK, "mark.wgsl"), count: prepareShader(COUNT, "count.wgsl"), light: prepareShader(cast + LIGHT, "light.wgsl"), rays: prepareShader(cast + read("rays.wgsl").replace("item.low.xyz + i.spot.xyz * item.span.xyz", "i.spot.xyz"), "rays.wgsl") };
}

export async function bake({ flat: even = false, loops = [], pieces, skin, spans, mid, size, rows, pose, bins, tax, caps = [] }) {
  let luck = 7;
  const chance = () => ((luck = (Math.imul(luck, 1664525) + 1013904223) >>> 0) / 4294967296), probes = [];
  for (const cap of caps) { const at = (k) => skin.at.slice((cap.first + k) * 3, (cap.first + k) * 3 + 3), big = []; let whole = 0; for (let i = 0; i < cap.tris.length; i += 3) { const [a, b, c] = [at(cap.tris[i]), at(cap.tris[i + 1]), at(cap.tris[i + 2])], u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), s = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]); whole += s; big.push([whole, a, u, w]); } cap.probe = probes.length; for (let n = 0; n < 40 && whole > 0; n++) { const pick = chance() * whole, [, a, u, w] = big.find((q) => q[0] >= pick) ?? big.at(-1); let s = chance(), r = chance(); if (s + r > 1) { s = 1 - s; r = 1 - r; } probes.push([a.map((v, k) => v + u[k] * s + w[k] * r), cap.n]); } cap.probes = probes.length - cap.probe; }
  const solidIx = spans.filter((s) => s.solid).flatMap((s) => skin.index.slice(s.first, s.first + s.count)), base = probes.length;
  for (let i = 0; i < solidIx.length; i += 3) { const v = [0, 1, 2].map((k) => skin.at.slice(solidIx[i + k] * 3, solidIx[i + k] * 3 + 3)), n = [0, 1, 2].map((a) => skin.n[solidIx[i] * 3 + a] + skin.n[solidIx[i + 1] * 3 + a] + skin.n[solidIx[i + 2] * 3 + a]), l = Math.hypot(...n) || 1; for (const w of [[0.66, 0.17, 0.17], [0.17, 0.66, 0.17], [0.17, 0.17, 0.66]]) probes.push([[0, 1, 2].map((a) => v[0][a] * w[0] + v[1][a] * w[1] + v[2][a] * w[2]), n.map((q) => q / l)]); }
  await ready();
  const shapes = units(), f16 = (v) => v;
  void f16;
  const order = pieces.map((p, i) => i).sort((a, b) => (pieces[a].grade < pieces[b].grade ? -1 : pieces[a].grade > pieces[b].grade ? 1 : 0));
  const wide = { mid: "float32x3", label: "uint8x4", u: "float32x4", v: "float32x4", mu: "float32x2" }, buf = new ArrayBuffer(Math.max(1, pieces.length) * 56), f = new Float32Array(buf), b = new Uint8Array(buf);
  order.forEach((from, to) => { const p = pieces[from], o = to * 14; f.set(p.mid, o); b.set([0, p.sort ?? 0, 0, p.cut || p.hide ? 2 : 1], o * 4 + 12); f.set([...p.u, p.hole, ...p.v, p.w, ...p.mu], o + 4); });
  const unit = geometry(gpu, { buffers: [{ data: shapes.vertices, stride: 32, attributes: { corner: "float32x4", face: "float32x4" } }, { data: f, stride: 56, stepMode: "instance", attributes: wide }], indices: shapes.indices });
  const runs = [];
  order.forEach((from, to) => { const g = pieces[from].grade; if (runs.at(-1)?.g !== g) runs.push({ g, first: to, count: 0 }); runs.at(-1).count++; });
  const hoops = loops.map((p, i) => i).sort((a, b) => (loops[a].grade < loops[b].grade ? -1 : loops[a].grade > loops[b].grade ? 1 : 0)), rb = new ArrayBuffer(Math.max(1, loops.length) * 80), rf = new Float32Array(rb), rn = new Uint8Array(rb), bands = [];
  hoops.forEach((from, to) => { const p = loops[from], o = to * 20; rf.set(p.mid, o); rn.set([0, p.sort, 0, p.cut || p.hide ? 2 : 1], o * 4 + 12); rf.set([...p.axis, p.arc > 3.1415 ? 1 : p.arc / Math.PI, ...p.up, 0, ...p.rad, p.half, pieces.length + to + 1, ...p.mu], o + 4); if (bands.at(-1)?.g !== p.grade) bands.push({ g: p.grade, first: to, count: 0 }); bands.at(-1).count++; });
  const ringGeo = loops.length ? geometry(gpu, { buffers: [{ data: shapes.vertices, stride: 32, attributes: { corner: "float32x4", face: "float32x4" } }, { data: rf, stride: 80, stepMode: "instance", attributes: { mid: "float32x3", label: "uint8x4", axis: "float32x4", up: "float32x4", rad: "float32x4", size: "float32x2", mu: "float32x2" } }], indices: shapes.indices }) : null;
  const verts = skin.tag.length, vb = new Float32Array(Math.max(1, verts) * 9);
  for (let k = 0; k < verts; k++) vb.set([skin.at[k * 3], skin.at[k * 3 + 1], skin.at[k * 3 + 2], 0, 0, 0, tax[k][0], tax[k][1], 0], k * 9);
  const bareLayout = { spot: "float32x3", fold: "float32x2", label: "uint8x4", mu: "float32x2", skin: "unorm16x2" };
  const bare = solidIx.length ? geometry(gpu, { buffers: [{ data: vb, stride: 36, attributes: bareLayout }], indices: new Uint32Array(solidIx) }) : null;
  const ids = target(gpu, { size: [SIZE, SIZE], format: "rg32float", depth: true });
  const both = pieces.length + loops.length, seen = storage(gpu, Math.max(4, both * 4), "read-write"), nearSeen = storage(gpu, Math.max(4, both * 4), "read-write");
  const lots = verts + probes.length, spots = storage(gpu, Math.max(16, lots * 16), "read"), faces = storage(gpu, Math.max(16, lots * 16), "read"), open = storage(gpu, Math.max(8, lots * 8), "read-write");
  if (verts) { const a = new Float32Array(lots * 4), n = new Float32Array(lots * 4); probes.forEach(([p, q], k) => { a.set(p, (verts + k) * 4); n.set(q, (verts + k) * 4); }); for (let k = 0; k < verts; k++) { a.set(skin.at.slice(k * 3, k * 3 + 3), k * 4); n.set(skin.n.slice(k * 3, k * 3 + 3), k * 4); } spots.write(a); faces.write(n); }
  const dUnit = draw(gpu, { shader: kit.mark, geometry: unit, entry: { vertex: "vs_unit", fragment: "fs_main" } }), dBare = bare && draw(gpu, { shader: kit.mark, geometry: bare, entry: { vertex: "vs_skin", fragment: "fs_main" } });
  const dRing = ringGeo && draw(gpu, { shader: kit.mark, geometry: ringGeo, entry: { vertex: "vs_ring", fragment: "fs_main" }, cull: "none" }), rings = (p, d) => { for (const r of bands) p.draw(d, { firstIndex: shapes.shapes[r.g].first, indices: shapes.shapes[r.g].count, firstInstance: r.first, instances: r.count }); };
  const tally = compute(gpu, kit.count, {}), light = compute(gpu, kit.light, {});
  const head = { mid, size, bins, flat: even }, fit = (SIZE / size) * 0.62, expect = new Float64Array(both);
  const shoot = (view, into, lit) => {
    const item = itemOf(head, { rows: view, x: SIZE / 2, y: SIZE / 2, scale: fit, w: SIZE, h: SIZE, lens: 4000 });
    frame(gpu, (fr) => {
      dUnit.set({ item }); if (dBare) dBare.set({ item }); if (dRing) dRing.set({ item });
      fr.pass({ target: ids, clear: [0, 1, 0, 0] }, (p) => { for (const r of runs) p.draw(dUnit, { firstIndex: shapes.shapes[r.g].first, indices: shapes.shapes[r.g].count, firstInstance: r.first, instances: r.count }); if (dBare) p.draw(dBare); if (dRing) rings(p, dRing); });
      fr.computePass((p) => { tally.set({ seen: into, ids: ids.color }); p.dispatch(tally, SIZE / 8, SIZE / 8); if (lit && verts) { light.set({ item, way: [size * 0.0012, 0.0016, 0, 0], spots, faces, open, ids: ids.color }); p.dispatch(light, Math.ceil(lots / 256)); } });
    });
  };
  const cross = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
  for (let i = 0; i < WAYS; i++) {
    const y = 1 - (2 * (i + 0.5)) / WAYS, r = Math.sqrt(1 - y * y), th = i * 2.399963, z = [Math.cos(th) * r, y, Math.sin(th) * r], x = norm(Math.abs(z[2]) < 0.9 ? [z[1], -z[0], 0] : [0, z[2], -z[1]]);
    shoot([x, cross(z, x), z], seen, true);
    loops.forEach((p, k) => { const R = Math.max(p.rad[0], p.rad[1]), Q = Math.max(p.rad[2], p.rad[3]), c = Math.abs(dot(p.axis, z)), part = Math.min(1, p.arc / Math.PI); expect[pieces.length + k] += fit * fit * part * (Math.PI * (R * R - Q * Q) * c + 4 * R * p.half * Math.sqrt(1 - c * c)); });
    pieces.forEach((p, k) => {
      const U = Math.hypot(...p.u), V = Math.hypot(...p.v), n = norm(cross(p.u, p.v)), c = Math.abs(dot(n, z));
      expect[k] += fit * fit * (p.shape === "ball" ? Math.PI * U * U : p.shape === "box" ? 4 * (U * V * c + V * p.w * Math.abs(dot(norm(p.u), z)) + U * p.w * Math.abs(dot(norm(p.v), z))) : Math.PI * U * U * (1 - (p.shape === "tube" ? p.hole ** 2 * 0.8 : 0)) * c + 4 * U * p.w * Math.sqrt(1 - c * c));
    });
  }
  for (let a = 0; a < 24; a++) for (let b = -5; b <= 5; b++) shoot(aim(rows, pose.yaw + (a * Math.PI) / 12, pose.pitch + b * 0.3, pose.roll), nearSeen, false);
  const counts = new Uint32Array(await seen.read()), near = new Uint32Array(await nearSeen.read()), lit = new Float32Array(await open.read());
  const sky = new Array(both), shown = new Array(both);
  hoops.forEach((from, to) => { const k = pieces.length + to; sky[pieces.length + from] = Math.min(1, (counts[k] / Math.max(1, expect[pieces.length + from])) * 1.7); shown[pieces.length + from] = near[k]; });
  order.forEach((from, to) => { sky[from] = Math.min(1, (counts[to] / Math.max(1, expect[from])) * 1.7); shown[from] = near[to]; });

  const rayIx = spans.filter((s) => s.rays).flatMap((s) => skin.index.slice(s.first, s.first + s.count)), W = 512;
  const sum = target(gpu, { size: [W, W], format: "rgba32float" }), ADD = { color: { src: "one", dst: "one" }, alpha: { src: "one", dst: "one" } };
  const item = itemOf(head, { rows: aim(rows, pose.yaw, pose.pitch, pose.roll), x: W / 2, y: W / 2, scale: (W / size) * 0.8, w: W, h: W });
  const rUnit = draw(gpu, { shader: kit.rays, geometry: unit, entry: { vertex: "vs_unit", fragment: "fs_main" }, blend: ADD, depth: false, cull: "none" });
  const thick = rayIx.length ? geometry(gpu, { buffers: [{ data: vb, stride: 36, attributes: bareLayout }], indices: new Uint32Array(rayIx) }) : null;
  const rBare = thick && draw(gpu, { shader: kit.rays, geometry: thick, entry: { vertex: "vs_skin", fragment: "fs_main" }, blend: ADD, depth: false, cull: "none" });
  const rRing = ringGeo && draw(gpu, { shader: kit.rays, geometry: ringGeo, entry: { vertex: "vs_ring", fragment: "fs_main" }, blend: ADD, depth: false, cull: "none" });
  frame(gpu, (fr) => { rUnit.set({ item }); if (rRing) rRing.set({ item }); if (rBare) rBare.set({ item }); fr.pass({ target: sum, clear: [0, 0, 0, 0] }, (p) => { for (const r of runs) p.draw(rUnit, { firstIndex: shapes.shapes[r.g].first, indices: shapes.shapes[r.g].count, firstInstance: r.first, instances: r.count }); if (rBare) p.draw(rBare); if (rRing) rings(p, rRing); }); });
  const px = new Float32Array(await sum.color.readFloats?.({ mipLevel: 0, region: "all" }) ?? await sum.color.read({ mipLevel: 0, region: "all" })), SHARE = [0.2, 0.3, 0.29, 0.21], film = new Float32Array(px.length);
  let worst = 0;
  for (let i = 0; i < px.length; i += 4) { let I = 0; for (let k = 0; k < 4; k++) { if (even) { I += SHARE[k] * Math.exp(-Math.max(0, px[i])); worst = Math.min(worst, px[i]); continue; } I += SHARE[k] * Math.exp(-Math.max(0, px[i + k])); worst = Math.min(worst, px[i + k]); } film[i] = 1 - I; film[i + 2] = Math.max(1e-6, I); }
  const reach = { min: [1e9, 1e9], max: [-1e9, -1e9] };
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (film[(y * W + x) * 4] > 0.01) { const u = (x - W / 2) / ((W / size) * 0.8), v = (y - W / 2) / ((W / size) * 0.8); reach.min[0] = Math.min(reach.min[0], u); reach.max[0] = Math.max(reach.max[0], u); reach.min[1] = Math.min(reach.min[1], v); reach.max[1] = Math.max(reach.max[1], v); }
  if (worst < -0.5) console.log("  most negative depth", worst.toFixed(2));
  for (const g of [ids, sum, seen, nearSeen, spots, faces, open]) g.destroy?.();
  unit.destroy(); bare?.destroy(); ringGeo?.destroy();
  const tri = new Float32Array(solidIx.length / 3);
  const share = (k) => (lit[k * 2 + 1] > 0 ? lit[k * 2] / lit[k * 2 + 1] : 0), flat = new Array(verts).fill(0), weigh = new Float64Array(verts);
  for (let i = 0; i < solidIx.length; i += 3) {
    const got = [0, 1, 2].map((k) => share(verts + base + i + k)); tri[i / 3] = Math.max(...got);
    const v = [0, 1, 2].map((k) => skin.at.slice(solidIx[i + k] * 3, solidIx[i + k] * 3 + 3)), u = v[1].map((q, a) => q - v[0][a]), w = v[2].map((q, a) => q - v[0][a]), s = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) + 1e-9;
    for (let k = 0; k < 3; k++) { const j = solidIx[i + k], mine = 0.5 * got[k] + 0.25 * (got[0] + got[1] + got[2]) / 1.5; flat[j] += mine * s; weigh[j] += s; }
  }
  for (let k = 0; k < verts; k++) flat[k] = weigh[k] ? flat[k] / weigh[k] : 0;
  const spot = new Map(), at = new Int32Array(verts);
  for (let k = 0; k < verts; k++) { const key = [0, 1, 2].map((a) => Math.round((skin.at[k * 3 + a] / size) * 20000)).join() + [0, 1, 2].map((a) => Math.round(skin.n[k * 3 + a] * 1.4)).join(); if (!spot.has(key)) spot.set(key, spot.size); at[k] = spot.get(key); }
  const pool = new Float64Array(spot.size), heft = new Float64Array(spot.size);
  for (let k = 0; k < verts; k++) if (weigh[k]) { pool[at[k]] += flat[k] * weigh[k]; heft[at[k]] += weigh[k]; }
  for (let k = 0; k < pool.length; k++) if (heft[k]) pool[k] /= heft[k];
  for (let round = 0; round < 3; round++) {
    const sum = new Float64Array(pool.length), n = new Float64Array(pool.length);
    for (let i = 0; i < solidIx.length; i += 3) for (let k = 0; k < 3; k++) { const a = at[solidIx[i + k]], b = at[solidIx[i + ((k + 1) % 3)]]; sum[a] += pool[b]; sum[b] += pool[a]; n[a]++; n[b]++; }
    for (let k = 0; k < pool.length; k++) if (n[k]) pool[k] = 0.4 * pool[k] + (0.6 * sum[k]) / n[k];
  }
  for (let k = 0; k < verts; k++) flat[k] = pool[at[k]];
  for (const cap of caps) if (cap.probes) { const got = Array.from({ length: cap.probes }, (_, k) => share(verts + cap.probe + k)).sort((a, b) => a - b), v = got[Math.floor(got.length * 0.6)]; for (let k = 0; k < cap.count; k++) flat[cap.first + k] = v; }
  return { tri, sky, seen: shown, skin: flat, film, reach };
}
