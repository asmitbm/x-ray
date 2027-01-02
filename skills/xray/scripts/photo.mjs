import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as kit from "../kit/xray-kit.mjs";
import { beamInstanceBounds, beamPrepare } from "../kit/beam.mjs";
import { hullSolidSdf, sdfAt } from "../kit/solids.mjs";
import { RECORD, checkRecord, primsOf, recordScore } from "./figure.mjs";

function sceneOf(prims) {
  const prep = beamPrepare(prims, kit.muOf), inst = prep.instances, long = Math.max(...[0, 1, 2].map((k) => prep.bounds.max[k] - prep.bounds.min[k])), cell = long / 56, pad = cell * 0.45, grid = new Map(), low = prep.bounds.min, box = [low.map((v) => v - pad * 1.1), prep.bounds.max.map((v) => v + pad * 1.1)];
  const key = (a, b, c) => (a + 256) * 1048576 + (b + 256) * 1024 + c + 256;
  const put = (min, max, item) => { const lo = min.map((v, k) => Math.floor((v - pad - low[k]) / cell)), hi = max.map((v, k) => Math.floor((v + pad - low[k]) / cell)); for (let a = lo[0]; a <= hi[0]; a++) for (let b = lo[1]; b <= hi[1]; b++) for (let c = lo[2]; c <= hi[2]; c++) { const n = key(a, b, c), g = grid.get(n); if (g) g.push(item); else grid.set(n, [item]); } };
  for (let n = 0; n < prep.count; n++) { const i = n * 20, b = beamInstanceBounds(inst, i); put(b.min, b.max, { i, part: inst[i + 2], cut: inst[i + 1] < 0 }); }
  for (const h of prep.hulls) put(h.tight.min, h.tight.max, { h, part: h.part, cut: h.mu < 0 });
  const away = (it, x, y, z) => (it.h ? hullSolidSdf(it.h, [x, y, z]) : sdfAt(inst, it.i, x, y, z));
  const flush = long * 0.0003;
  let who = 0;
  const at = (x, y, z) => {
    const list = grid.get(key(Math.floor((x - low[0]) / cell), Math.floor((y - low[1]) / cell), Math.floor((z - low[2]) / cell)));
    if (!list) return null;
    let best = pad; who = 0;
    for (const it of list) {
      if (it.cut) continue;
      let d = away(it, x, y, z);
      if (d >= best) continue;
      for (const c of list) if (c.cut && c.part === it.part) { const q = flush - away(c, x, y, z); if (q > d) d = q; }
      if (d < best) { best = d; who = it.part; }
    }
    return best;
  };
  return { at, who: () => who, cell, low, box, parts: ["", ...prep.parts], thin: long * 0.00012 };
}

function castRows({ page, drop, eye, turn, focal, middle, bend, box, step, W, rows }) {
  const scene = sceneOf(primsOf(page, drop)), ids = new Uint16Array(W * rows.length), shade = new Uint8Array(W * rows.length), { cell, low, thin } = scene;
  rows.forEach((row, r) => {
    for (let col = 0; col < W; col++) {
      const w = [box[0] + (col + 0.5) * step - middle[0], box[1] + (row + 0.5) * step - middle[1]]; let q = w.slice();
      if (bend) for (let n = 0; n < 6; n++) { const s = 1 + (bend * (q[0] ** 2 + q[1] ** 2)) / focal ** 2; q = [w[0] / s, w[1] / s]; }
      const c = [q[0] / focal, q[1] / focal, 1], l = Math.hypot(...c), d = [0, 1, 2].map((k) => (turn[0][k] * c[0] + turn[1][k] * c[1] + turn[2][k] * c[2]) / l);
      let t0 = 0, t1 = 1e12;
      for (let k = 0; k < 3; k++) { const inv = 1 / (d[k] || 1e-12), a = (scene.box[0][k] - eye[k]) * inv, b = (scene.box[1][k] - eye[k]) * inv; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }
      for (let t = t0, n = 0; t < t1 && n < 400; n++) {
        const p = [eye[0] + d[0] * t, eye[1] + d[1] * t, eye[2] + d[2] * t], gap = scene.at(...p);
        if (gap === null) { let hop = 1e12; for (let k = 0; k < 3; k++) { const v = (p[k] - low[k]) / cell, e = d[k] > 0 ? Math.floor(v) + 1 - v : v - Math.floor(v); if (Math.abs(d[k]) > 1e-9) hop = Math.min(hop, (e * cell) / Math.abs(d[k])); } t += hop + cell * 1e-3; continue; }
        if (gap < thin) {
          ids[r * W + col] = scene.who();
          const e = thin * 2, near = (k, s) => { const v = p.slice(); v[k] += s * e; return scene.at(...v) ?? 0; }, g = [0, 1, 2].map((k) => near(k, 1) - near(k, -1)), s = Math.hypot(...g) || 1;
          shade[r * W + col] = Math.round(255 * Math.max(0, Math.min(1, -(g[0] * d[0] + g[1] * d[1] + g[2] * d[2]) / s)));
          break;
        }
        t += Math.max(thin, gap * 0.95);
      }
    }
  });
  return { ids, shade, parts: scene.parts };
}

if (!isMainThread) { const got = castRows(workerData); parentPort.postMessage({ rows: workerData.rows, ...got }); }
else {
  const FLAGS = {
    picture: [String, null, "a photograph of the real object, as large as you have it"],
    marks: [String, null, "a json file of points you can name in the photograph: { marks: [{ name, at: [x, y, z] in mm in the model, px: [u, v] in the photograph }] }. Six or more, not all in one plane. A mark with check: true is left out of the solving and only measured. Optional: focal (in pixels) and middle ([u, v] of the lens axis), when you know them"],
    without: [(text) => text.split(","), [], "parts to leave out, by id: covers that are off in the photograph, or glass you look through"],
    width: [Number, 760, "how many pixels across the compared picture is"],
    tile: [Number, 0, "size of a compared tile in mm; a sixteenth of the picture if left out"],
    threads: [Number, Math.max(1, Math.min(3, cpus().length - 2)), "processor cores to use"],
    out: [String, "photo.png", "where to write the comparison sheet: the figure drawn solid, the photograph, and both over each other"],
    ...RECORD,
  };
  const want = Object.fromEntries(Object.entries(FLAGS).map(([name, [, fallback]]) => [name, fallback])), rest = [], argv = process.argv.slice(2);
  while (argv.length) { const word = argv.shift(), flag = word.startsWith("--") && FLAGS[word.slice(2)]; if (flag) want[word.slice(2)] = flag[0](argv.shift()); else rest.push(word); }
  if (!rest[0] || !want.picture || !want.marks) { console.log(`node scripts/photo.mjs <page.html> --picture <file> --marks <file>\n\nWorks out where the camera of a photograph stood, draws the figure solid through that camera, and compares the two.\nUse it when nobody has X-rayed the object.\n\n${Object.entries(FLAGS).map(([name, [, , says]]) => `  --${name.padEnd(9)} ${says}`).join("\n")}`); process.exit(1); }
  checkRecord(want);
  const { Browser } = await import("./browser.mjs"), { compare } = await import("./compare.mjs"), { solveCamera, describe } = await import("./camera.mjs");

  const given = JSON.parse(readFileSync(resolve(want.marks), "utf8")), marks = given.marks, png = readFileSync(resolve(want.picture)), kind = extname(want.picture).slice(1).toLowerCase().replace("jpg", "jpeg"), url = `data:image/${kind};base64,${png.toString("base64")}`;
  const tab = await Browser.open();
  try {
    await Promise.all(["Page", "Runtime", "Log"].map((domain) => tab.ask(`${domain}.enable`)));
    await tab.ask("Page.navigate", { url: "data:text/html,<body>" });
    const size = await tab.run(async (src) => { const image = new Image(); image.src = src; await image.decode(); return [image.naturalWidth, image.naturalHeight]; }, url), middle = given.middle ?? size.map((v) => v / 2);
    const cam = solveCamera({ marks, size, middle, focal: given.focal ?? null }), { turn, eye, focal, bend, centre, far, seen } = cam, [first, ...more] = describe(cam, { focal: given.focal });
    console.log(`camera · ${first}`);
    for (const line of more) console.log(line);

    const page = resolve(rest[0]), drop = want.without, prims = primsOf(page, drop), edge = beamPrepare(prims, kit.muOf).bounds, corners = [];
    for (const x of [edge.min[0], edge.max[0]]) for (const y of [edge.min[1], edge.max[1]]) for (const z of [edge.min[2], edge.max[2]]) corners.push(seen([x, y, z]));
    const box = [Math.max(0, Math.min(...corners.map((c) => c[0])) - 6), Math.max(0, Math.min(...corners.map((c) => c[1])) - 6), Math.min(size[0], Math.max(...corners.map((c) => c[0])) + 6), Math.min(size[1], Math.max(...corners.map((c) => c[1])) + 6)];
    if (box[2] - box[0] < 8 || box[3] - box[1] < 8) throw new Error("the figure falls outside the photograph: check the marks");
    const step = Math.max(1, (box[2] - box[0]) / want.width), W = Math.floor((box[2] - box[0]) / step), H = Math.floor((box[3] - box[1]) / step), threads = Math.max(1, want.threads), ids = new Uint16Array(W * H), shade = new Uint8Array(W * H); let parts = [];
    await Promise.all(Array.from({ length: threads }, (_, n) => new Promise((done, fail) => {
      const rows = Array.from({ length: H }, (_, y) => y).filter((y) => y % threads === n), worker = new Worker(fileURLToPath(import.meta.url), { workerData: { page, drop, eye, turn, focal, middle, bend, box, step, W, rows } });
      worker.on("message", (got) => { got.rows.forEach((y, r) => { ids.set(got.ids.subarray(r * W, (r + 1) * W), y * W); shade.set(got.shade.subarray(r * W, (r + 1) * W), y * W); }); parts = got.parts; done(); }); worker.on("error", fail);
    })));
    const pack = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString("base64");
    const made = await tab.run(async ({ src, ids, shade, W, H, box, step }) => {
      const open = async (s) => { const image = new Image(); image.src = s; await image.decode(); return image; }, bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), part = new Uint16Array(bytes(ids).buffer), light = bytes(shade), photo = await open(src);
      const sheet = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; }, real = sheet(), pen = real.getContext("2d", { willReadFrequently: true }); pen.imageSmoothingQuality = "high"; pen.drawImage(photo, box[0], box[1], W * step, H * step, 0, 0, W, H);
      const px = pen.getImageData(0, 0, W, H).data, by = new Map(); for (let i = 0; i < W * H; i++) { const k = part[i]; if (!by.has(k)) by.set(k, []); by.get(k).push(i); }
      const paint = new Map(); for (const [k, list] of by) paint.set(k, list.length < 20 ? [110, 110, 110] : [0, 1, 2].map((c) => { const v = list.map((i) => px[i * 4 + c]).sort((a, b) => a - b); return v[v.length >> 1]; }));
      const ours = sheet(), ink = ours.getContext("2d"), image = ink.createImageData(W, H); for (let i = 0; i < W * H; i++) { const c = paint.get(part[i]), l = part[i] ? 0.55 + (0.45 * light[i]) / 255 : 1; for (let k = 0; k < 3; k++) image.data[i * 4 + k] = c[k] * l; image.data[i * 4 + 3] = 255; } ink.putImageData(image, 0, 0);
      return { ours: ours.toDataURL("image/png"), real: real.toDataURL("image/png") };
    }, { src: url, ids: pack(ids), shade: pack(shade), W, H, box, step });
    const mm = (far(centre) / focal) * step, tile = want.tile ? want.tile / mm : Math.max(W, H) / 16, got = await tab.run(compare, { shot: made.ours, url: made.real, state: { rows: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], scale: 1, offset: [0, 0], w: W, h: H }, from: [0, 0, W, H], to: [0, 0, W, H], axes: [0, 1], tile, reach: tile / 3, spots: false });
    mkdirSync(dirname(resolve(want.out)), { recursive: true }); writeFileSync(want.out, Buffer.from(got.sheet.split(",")[1], "base64"));
    const inside = (t) => { let n = 0, all = 0; const [cx, cy] = t.at, r = tile / 2; for (let y = Math.max(0, Math.round(cy - r)); y < Math.min(H, cy + r); y += 2) for (let x = Math.max(0, Math.round(cx - r)); x < Math.min(W, cx + r); x += 2) { all++; if (ids[y * W + x]) n++; } return n / Math.max(1, all); }, over = (t) => { const tally = {}; const [cx, cy] = t.at, r = tile / 2; for (let y = Math.max(0, Math.round(cy - r)); y < Math.min(H, cy + r); y += 2) for (let x = Math.max(0, Math.round(cx - r)); x < Math.min(W, cx + r); x += 2) { const p = parts[ids[y * W + x]]; if (p) tally[p] = (tally[p] ?? 0) + 1; } return Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "nothing"; };
    const tiles = got.tiles.filter((t) => t.kind !== "empty" && inside(t) >= 0.35), count = (kind) => tiles.filter((t) => t.kind === kind).length;
    console.log(`photo · likeness ${got.whole.toFixed(2)} by ${got.how} · ${Math.round((100 * count("good")) / Math.max(1, tiles.length))}% of ${tiles.length} tiles of ${(tile * mm).toFixed(1)} mm agree · a pixel of the sheet is ${mm.toFixed(3)} mm`);
    const group = (kind, says) => { const by = {}; for (const t of tiles.filter((q) => q.kind === kind)) (by[over(t)] ??= []).push(t); const list = Object.entries(by).sort((a, b) => b[1].length - a[1].length); if (list.length) console.log(`  ${kind} · ${count(kind)} · ${says}: ${list.slice(0, 14).map(([p, ts]) => `${p} ×${ts.length}${kind === "moved" ? ` by ${[0, 1].map((k) => { const v = ts.map((t) => t.move[k] * mm).sort((a, b) => a - b)[ts.length >> 1]; return `${v > 0 ? "+" : ""}${v.toFixed(2)}`; }).join(", ")} mm` : ""}`).join(" · ")}`); };
    group("moved", "there, but off (right, down)"); group("wrong", "something else is there"); group("missing", "in the photograph, not in the figure"); group("extra", "in the figure, not in the photograph");
    console.log(`wrote ${want.out}`);
    recordScore(want, page, { agree: Math.round((100 * count("good")) / Math.max(1, tiles.length)), tiles: tiles.length });
  } finally { await tab.close(); }
  process.exit(0);
}
