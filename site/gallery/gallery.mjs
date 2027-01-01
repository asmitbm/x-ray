import { draw, effect, frame, geometry, init, sampler, surface, target, texture } from "vgpu";
import SHADERS from "xray:shaders";
import { aim, itemOf } from "./aim.mjs";
import { BARE, PIECE, RING, units } from "./units.mjs";
import { PALETTES } from "../../skills/xray/kit/xray-kit.mjs";
import { uncomb, unfold } from "./fold.mjs";

const ADD = { color: { src: "one", dst: "one" }, alpha: { src: "one", dst: "one" } };
const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);

export { aim };
export async function letters(url) {
  const image = await createImageBitmap(await (await fetch(url)).blob()), n = image.width, pen = new OffscreenCanvas(n, n).getContext("2d", { willReadFrequently: true });
  pen.drawImage(image, 0, 0);
  const shades = pen.getImageData(0, 0, n, n).data, levels = [new Uint8Array(n * n)];
  for (let i = 0; i < n * n; i++) levels[0][i] = shades[i * 4];
  for (let side = n; levels.length < Math.log2(n) - 2; side /= 2) {
    const level = levels.at(-1), half = side / 2, next = new Uint8Array(half * half);
    for (let y = 0, to = 0; y < half; y++) for (let x = 0, up = y * 2 * side, down = up + side; x < half; x++, up += 2, down += 2) next[to++] = (level[up] + level[up + 1] + level[down] + level[down + 1] + 2) >> 2;
    levels.push(next);
  }
  return levels;
}
export async function decode(packed) {
  const buffer = await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const text = new Uint32Array(buffer, 0, 1)[0], head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, text)));
  let at = 4 + text;
  const read = head.combed ? (part, stride) => uncomb(new Uint8Array(part), stride) : (part) => part;
  let inst = read(buffer.slice(at, (at += head.count * 36)), 36), loops = read(buffer.slice(at, (at += (head.loops ?? 0) * 60)), 60);
  if (head.folds) ({ inst, loops, at } = unfold(head, buffer, inst, loops, at, read));
  const verts = read(buffer.slice(at, (at += head.verts * 24)), 24), index = head.small ? Uint32Array.from(new Uint16Array(read(buffer.slice(at), 2))) : new Uint32Array(buffer.slice(at));
  return { head, inst, loops, verts, index };
}
export async function mount(canvas, prints) {
  if (!("gpu" in navigator)) throw new Error("no WebGPU");
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
  if (!adapter || adapter.info?.isFallbackAdapter) throw new Error("no WebGPU adapter");
  const deep = adapter.features.has("float32-blendable");
  const gpu = await init({ powerPreference: "high-performance", requiredFeatures: deep ? ["float32-blendable"] : [] });
  const faults = [];
  gpu.onError((e) => { faults.push(e); console.error("gallery gpu:", e.code ?? "", e.message ?? e, JSON.stringify(e.detail ?? {})); });
  const shapes = units(), unitBuffer = geometry(gpu, { buffers: [{ data: shapes.vertices, stride: 32, attributes: { corner: "float32x4", face: "float32x4" } }], indices: shapes.indices });
  const screen = surface(gpu, canvas, { autoResize: false, dpr: 1, size: [Math.max(1, canvas.width), Math.max(1, canvas.height)], alphaMode: "premultiplied" });
  const blend = effect(gpu, SHADERS.blend, { label: "blend" }), fade = effect(gpu, SHADERS.glow, { label: "glow" }), expose = effect(gpu, SHADERS.reveal, { label: "reveal" });
  const things = [], fine = sampler(gpu, { minFilter: "linear", magFilter: "linear", mipmapFilter: "linear", maxAnisotropy: 8 });
  const levels = Array.isArray(prints) ? prints : await letters(prints), wide = Math.sqrt(levels[0].length);
  const sheet = texture(gpu, { kind: "2d", size: [wide, wide], format: "r8unorm", mipLevelCount: levels.length, usage: ["texture_binding", "copy_dst"] });
  levels.forEach((level, k) => { const side = wide >> k; gpu.device.queue.gpu.writeTexture({ texture: sheet.gpu, mipLevel: k }, level, { bytesPerRow: side }, [side, side]); });
  let size = [0, 0], body = null, sum = null, plate = null, words = null, stale = true, pools = [], pond = "";
  const fit = (w, h) => {
    if (body && size[0] === w && size[1] === h) return;
    size = [w, h];
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    screen.resize([w, h]);
    for (const old of [body, sum, plate, words]) old?.destroy?.();
    body = target(gpu, { size: [w, h], colors: [{ format: "rgba8unorm" }, { format: "rgba8unorm" }], depth: true, msaa: true });
    sum = target(gpu, { size: [w, h], format: deep ? "rgba32float" : "rgba16float" });
    plate = target(gpu, { size: [w, h], format: "rgba8unorm" });
    words = texture(gpu, { kind: "2d", size: [w, h], format: "rgba8unorm", usage: ["texture_binding", "copy_dst", "render_attachment"] });
    stale = true;
  };
  const doze = () => { for (const old of [body, sum, plate, words]) old?.destroy?.(); body = sum = plate = words = null; };
  fit(64, 64);
  async function add(file) {
    const { head, inst, loops, verts, index } = file.head ? file : await decode(file);
    const pieces = geometry(gpu, { buffers: [{ buffer: unitBuffer.buffers[0].gpu, stride: 32, attributes: { corner: "float32x4", face: "float32x4" } }, { data: inst, stride: 36, stepMode: "instance", attributes: PIECE }], indexBuffer: unitBuffer.indexBuffer, indexFormat: "uint32", indexCount: shapes.indices.length, vertexCount: shapes.vertices.length / 8, instanceCount: head.count });
    const rings = head.loops ? geometry(gpu, { buffers: [{ buffer: unitBuffer.buffers[0].gpu, stride: 32, attributes: { corner: "float32x4", face: "float32x4" } }, { data: loops, stride: 60, stepMode: "instance", attributes: RING }], indexBuffer: unitBuffer.indexBuffer, indexFormat: "uint32", indexCount: shapes.indices.length, vertexCount: shapes.vertices.length / 8, instanceCount: head.loops }) : null;
    const shell = head.verts ? geometry(gpu, { buffers: [{ data: verts, stride: 24, attributes: BARE }], indices: index }) : null;
    const looks = Array.from({ length: 256 }, () => [0, 0, 0, 0]);
    head.looks.forEach((l, k) => { looks[k * 2] = l.slice(0, 4); looks[k * 2 + 1] = l.slice(4, 8); });
    const marks = Array.from({ length: 40 }, (_, k) => { const m = head.marks?.[k]; return m ? { at: m[0], u: m[1], v: m[2], box: m[3], ink: m[4] } : { at: [0, 0, 0, 0], u: [0, 0, 0, 0], v: [0, 0, 0, 0], box: [0, 0, 0, 0], ink: [0, 0, 0, 0] }; });
    const make = (shader, geo, vertex, extra) => draw(gpu, { shader, geometry: geo, entry: { vertex, fragment: "fs_main" }, cull: "none", ...extra });
    const thing = {
      head, looks, slot: things.length + 1,
      solid: [make(SHADERS.solid, pieces, "vs_unit", { set: { marks, sheet, fine } }), shell && make(SHADERS.solid, shell, "vs_skin", { set: { marks, sheet, fine } }), rings && make(SHADERS.solid, rings, "vs_ring", { set: { marks, sheet, fine } })],
      rays: [make(SHADERS.rays, pieces, "vs_unit", { blend: ADD, depth: false }), shell && make(SHADERS.rays, shell, "vs_skin", { blend: ADD, depth: false }), rings && make(SHADERS.rays, rings, "vs_ring", { blend: ADD, depth: false })],
    };
    await Promise.all([...thing.solid.filter(Boolean).map((d) => d.compile(body)), ...thing.rays.filter(Boolean).map((d) => d.compile(sum))]);
    things.push(thing);
    return thing;
  }
  const spread = (p, d, groups, key, fine = false) => { for (const g of groups) if (g[key]) p.draw(d, { firstIndex: shapes.shapes[fine && g.grade === "box" ? "chip" : g.grade].first, indices: shapes.shapes[fine && g.grade === "box" ? "chip" : g.grade].count, firstInstance: g.first, instances: g[key] }); };
  function stage(list, { day = 0, rays = true } = {}) {
    const [w, h] = size, n = Math.max(1, list.length);
    if (rays) stale = true;
    frame(gpu, (f) => {
      const live = list.map(({ thing, rows, x, y, scale }, k) => ({ thing, item: itemOf(thing.head, { rows, x, y, scale, w, h, near: k / n, deep: 0.98 / n, slot: thing.slot }) }));
      for (const { thing, item } of live) { thing.looks[255] = [day, thing.head.marks?.length ?? 0, 0, 0]; for (const d of thing.solid) d?.set({ item, looks: thing.looks }); if (rays) for (const d of thing.rays) d?.set({ item }); }
      f.pass({ target: body, clear: [0, 0, 0, 0] }, (p) => { for (const { thing } of live) { spread(p, thing.solid[0], thing.head.groups, "seen", true); if (thing.solid[1] && thing.head.solid) p.draw(thing.solid[1], { firstIndex: 0, indices: thing.head.solid }); if (thing.solid[2]) spread(p, thing.solid[2], thing.head.hoops, "seen"); } });
      if (rays) f.pass({ target: sum, clear: [0, 0, 0, 0] }, (p) => { for (const { thing } of live) { spread(p, thing.rays[0], thing.head.groups, "count"); if (thing.rays[1] && thing.head.rays) p.draw(thing.rays[1], { firstIndex: thing.head.solid, indices: thing.head.rays }); if (thing.rays[2]) spread(p, thing.rays[2], thing.head.hoops, "count"); } });
    });
  }
  function develop({ mix = 0, spot = null, film = "film", grain = 1 }, onto) {
    const p = (PALETTES.find((q) => q.id === film) ?? PALETTES[0]), shows = Array.from({ length: 16 }, () => [2, 3, 0, 0]);
    for (const t of things) if (t.slot < 16) shows[t.slot] = [2, Math.min(3.4, t.head.toe), 0, 0];
    blend.set({ look: { size: [...size, 0, 0], tone: [mix, grain, p.mode === "riso" ? 2 : p.mode === "material" ? 1 : 0, things.some((t) => t.head.flat) ? 1 : 0], spot: spot ? [spot.x, spot.y, spot.r, spot.on] : [0, 0, 1, 0], ramp: p.film.ramp.map((c) => [...rgb(c), 1]), mat: (p.film.mat ?? ["#ffffff", "#ffffff", "#ffffff"]).map((c) => [...rgb(c), 1]), shows }, solid: body.colors[0], note: body.colors[1], rays: sum.color });
    frame(gpu, (f) => f.pass({ target: onto, clear: [0, 0, 0, 0] }, blend));
  }
  const print = (how) => develop(how, screen);
  const write = (page) => gpu.device.queue.gpu.copyExternalImageToTexture({ source: page }, { texture: words.gpu, premultipliedAlpha: true }, [Math.min(size[0], page.width), Math.min(size[1], page.height)]);
  let shown = "";
  function glow({ field, dt }) {
    const [w, h] = size, wide = Math.max(64, Math.round(Math.min(900, (480 * w) / h))), high = Math.max(64, Math.round((wide * h) / w)), key = `${wide}x${high}`;
    if (key !== pond) {
      for (const p of pools) p.destroy?.();
      pools = [0, 1].map(() => target(gpu, { size: [wide, high], format: "rgba16float" })); pond = key;
      frame(gpu, (f) => { for (const p of pools) f.pass({ target: p, clear: [0, 0, 0, 0] }, () => {}); });
    }
    fade.set({ glow: { size: [wide, high, dt, 0], field }, before: pools[0].color, smooth_: fine });
    frame(gpu, (f) => f.pass({ target: pools[1], clear: [0, 0, 0, 0] }, fade));
    pools.reverse();
  }
  function reveal({ field = [9, 9, 9, 9], open = 1, face = 0, seed = 0, noise = 0, cross = [0, 0, 0], tick = 0.1, line = 1, film = "film", ink = [1, 1, 1] }) {
    if (stale || shown !== film) { develop({ mix: 1, film }, plate); stale = false; shown = film; }
    if (!pools.length) glow({ field: [9, 9, 9, 9], dt: 0 });
    expose.set({ look: { size: [...size, line, 0], now: [face, open, seed, noise], field, cross: [...cross, tick], ink: [...ink, 1] }, solid: body.colors[0], plate: plate.color, words, glow: pools[0].color, smooth_: fine });
    frame(gpu, (f) => f.pass({ target: screen, clear: [0, 0, 0, 0] }, expose));
  }
  await Promise.all([blend.compile(screen), blend.compile(plate), expose.compile(screen)]);
  return { fit, doze, add, stage, print, glow, reveal, write, things, faults, settled: () => gpu.settled(), lost: gpu.lost, destroy() { gpu.dispose(); } };
}
