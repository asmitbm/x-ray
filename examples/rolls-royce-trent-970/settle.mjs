import { writeFileSync } from "node:fs";
import { Field, reachEnds, seatEnds, settleRun, spaced, thin } from "../../kit/settle.mjs";
import * as H from "./hardware.mjs";
import * as core from "./dress-core.mjs";
import * as fan from "./dress-fan.mjs";
import { trent } from "./model.mjs";
import { PARTS } from "./parts.mjs";

const { add, sub, mul, unit, cross } = H, started = Date.now();
const HIDDEN = new Set(["fan-blades", "fan-disc", "spinner", "lp-shaft", "bearings", "inlet-vanes", "ip-compressor", "ip-shaft", "hp-compressor", "hp-shaft", "combustor", "burners", "hp-turbine", "ip-turbine", "turbine-bearing-support", "lp-turbine"]);
const { M } = trent({ bare: true }), field = new Field().solids(M.prims.filter((q) => !q.comb && !HIDDEN.has(q.part)));
const ROOM = { traced: { up: 36, down: 45, side: 37.5 }, stations: { up: 45, down: 54, side: 75, rise: 4.5, slide: 12.5 }, joined: { up: 60, down: 75, side: 135, rise: 5, slide: 15 } }; ROOM.copy = ROOM.stations;
const CEILING = (p, r) => (p[0] > 0 && p[0] < 2176 && !(p[0] > 1500 && Math.abs(p[1]) < 60 && p[2] < 0) ? Math.hypot(p[1], p[2]) + r + (r > 20 ? 10 : 2) - 1925 : -1e9);
const FREE = { up: 90, down: 120, side: 200, rise: 7.5, slide: 20 };
const WIDE = { "fan/nacelle-anti-ice-duct": { side: 150, slide: 15, rise: 5 }, "core/M01": { side: 105, slide: 10.5 }, "core/M02": { side: 105, slide: 10.5 } };
const THROUGH = { "fan/fuel-u-tube": ["fuel-filter"], "fan/start-air-duct": ["starter-air"], "fan/starter-duct": ["starter-air"], "core/Z22": ["front-bearing-housing"], "core/Z23": ["front-bearing-housing"], "core/Z24": ["front-bearing-housing"], "core/Z20": ["front-bearing-housing"], "core/Z21": ["front-bearing-housing"] };
const names = Object.fromEntries(Object.entries(PARTS).map(([key, [id]]) => [key, id]));
const jobs = [...core.RUNS.map((r) => ({ ...r, set: "core", part: core.partOf(r.run, names) })), ...fan.RUNS.map((r) => ({ ...r, set: "fan", part: fan.partOf(r.run, names) }))].sort((a, b) => (a.how === "joined") - (b.how === "joined") || b.r - a.r);
const tag = (job) => job.set + "/" + job.id, byId = new Map(jobs.map((j) => [tag(j), j])), parent = (job, end) => byId.get(job.set + "/" + end.replace(/\.joint$/, ""));
for (const job of jobs) { job.up = job.ends.map((e) => { const q = parent(job, e); return q && q !== job ? q : null; }); (job.up.filter(Boolean)).forEach((q) => (q.kids ??= []).push(job)); }
const BUTT = { "core/D02": [1], "fan/nacelle-anti-ice-duct": [0, 1] };
const OPEN = /^X-PYLON|^pylon\.start-air/;
for (const job of jobs) { const e = [0, 1].filter((n) => job.ends[n].startsWith("plate.") || OPEN.test(job.ends[n])); if (e.length) BUTT[tag(job)] = e; }
for (const job of jobs) {
  const kin = [...job.up.filter(Boolean), ...(job.kids ?? []), ...jobs.filter((q) => q !== job && q.set === job.set && q.ends.some((e) => !/^X-|^J-|raft/.test(e) && job.ends.includes(e)))];
  job.skip = new Set([job, ...kin].flatMap((q) => [tag(q), tag(q) + "leg", tag(q) + "end"]).concat(job.part, THROUGH[tag(job)] ?? []));
  const d = spaced(job.line, 10), n = Math.min(5, d.length - 1); field.tube(d.slice(0, n + 1), job.r + 2, tag(job) + "end"); field.tube(d.slice(-n - 1), job.r + 2, tag(job) + "end");
}
const order = [], placed = new Set(), place = (job) => { if (placed.has(job)) return; placed.add(job); job.up.forEach((q) => q && place(q)); order.push(job); }; jobs.forEach(place);
const closest = (line, p) => { let best = Infinity, q = p; for (let i = 0; i + 1 < line.length; i++) { const d = sub(line[i + 1], line[i]), t = Math.max(0, Math.min(1, H.dot(sub(p, line[i]), d) / (H.dot(d, d) || 1))), s = add(line[i], mul(d, t)), g = H.size(sub(p, s)); if (g < best) { best = g; q = s; } } return q; };
const pull = (line, i, to) => { const from = line[i], shift = sub(to, from); let run = 0; return line.map((_, n) => (i ? line.length - 1 - n : n)).map((n) => n).reduce((out, back, n) => { const k = i ? line.length - 1 - n : n; if (n) run += H.size(sub(line[k], line[i ? k + 1 : k - 1])); out[k] = add(line[k], mul(shift, Math.max(0, 1 - run / 220))); void back; return out; }, []); };
const routes = { core: {}, fan: {} }, note = [];
for (const job of order) {
  let dense = spaced(job.line.length > 2 ? H.soft(job.line) : job.line, 14);
  job.up.forEach((q, e) => { if (q?.settled) dense = pull(dense, e ? dense.length - 1 : 0, closest(q.settled, dense[e ? dense.length - 1 : 0])); });
  const steps = [WIDE[tag(job)] ? { ...ROOM.stations, ...WIDE[tag(job)] } : ROOM[job.how] ?? ROOM.joined, ROOM.stations, ROOM.joined, FREE];
  let out = null; for (const [n, room] of steps.entries()) { if (n && room === steps[0]) continue; const next = settleRun(field, dense, { r: job.r, skip: job.skip, lid: CEILING, ...room }); if (!out || next.after < out.after - 1) { out = next; job.room = n; } if (out.after < 2.5) break; }
  job.settled = out.line; const fixed = BUTT[tag(job)] ?? []; let line = seatEnds(field, out.line, job.r, { fixed });
  job.up.forEach((q, e) => { if (!q?.settled) return; let run = spaced(e ? line.slice().reverse() : line, 2), k = 0; while (k < run.length * 0.4 && H.size(sub(run[k], closest(q.settled, run[k]))) < q.r + job.r - 2) k++; run = run.slice(k); line = e ? run.reverse() : run; });
  line = reachEnds(field, line, job.r, { fixed: [...fixed, ...[0, 1].filter((n) => /\.joint$/.test(job.ends[n]) || (/^X-/.test(job.ends[n]) && jobs.some((q) => q !== job && q.set === job.set && q.ends.includes(job.ends[n]))))], skip: job.up.some(Boolean) ? new Set([...job.up.filter(Boolean).map(tag)]) : null });
  for (const e of BUTT[tag(job)] ?? []) { let run = spaced(e ? line.slice().reverse() : line, 2); run = run.slice(Math.round(job.r / 2)); line = e ? run.reverse() : run; }
  const slim = thin(line, 0.8), whole = slim.flatMap((p, i) => (i ? spaced([slim[i - 1], p], 70).slice(1) : [p]));
  field.tube(line, job.r, tag(job));
  if (job.run.what === "duct" && job.r > 24) for (const [a, b] of [[0, 1], [-1, -2]]) { const p = line.at(a), way = unit(sub(line.at(b), p)); field.tube([add(p, mul(way, -job.r)), add(p, mul(way, 24 - job.r))], job.r + Math.max(12, Math.min(20, job.r * 0.44)), tag(job)); }
  routes[job.set][job.id] = { line: whole.map((p) => p.map((v) => Math.round(v * 10) / 10)) };
  note.push({ ...job, ...out, id: tag(job) });
}
const settledIn = (Date.now() - started) / 1000;
let legs = 0, bare = 0;
for (const job of jobs) {
  if (!job.every) continue;
  const saved = routes[job.set][job.id], run = H.along(saved.line.length > 2 ? H.soft(saved.line) : saved.line), skip = new Set([tag(job), tag(job) + "leg", tag(job) + "end"]);
  saved.clips = H.stations(run.whole, job.every).map((s0) => {
    for (const ds of [0, 14, -14, 28, -28, 42, -42]) for (const hand of [1, -1]) {
      const s = s0 + ds, { at, way } = run.spot(s), [x, deg, r] = H.polar(at), n = H.out(deg), side = mul(unit(cross(way, n)), hand), foot = job.r + 9, tall = r - job.base(x);
      if (!(tall > job.r + 2 && tall < 260)) return [Math.round(s0 * 10) / 10, 0];
      let clear = field.gap(add(at, mul(side, foot + 6)), 8, skip).gap > 7;
      for (let h = 0; clear && h < tall - 16; h += 7) if (field.gap(add(add(at, mul(side, foot)), mul(n, -h)), 4, skip).gap < 2.4) clear = false;
      if (clear) { legs++; const top = add(at, mul(side, foot)); field.tube([top, add(top, mul(n, -tall))], 5, tag(job) + "leg"); return [Math.round(s * 10) / 10, hand]; }
    }
    bare++; return [Math.round(s0 * 10) / 10, 0];
  });
}
writeFileSync(new URL("./routes.json", import.meta.url), JSON.stringify(routes));
const eased = [0, 1, 2, 3].map((n) => note.filter((q) => q.room === n).length);
const mean = (l) => l.reduce((s, v) => s + v, 0) / (l.length || 1), sorted = (l) => l.slice().sort((a, b) => b - a), clash = (k) => note.filter((q) => q[k] > 1).length;
console.log(`settled ${note.length} runs in ${settledIn.toFixed(1)} s, clips in ${((Date.now() - started) / 1000 - settledIn).toFixed(1)} s · clashing over 1 mm ${clash("before")} before, ${clash("after")} after · moved ${mean(note.map((q) => q.moved)).toFixed(1)} mm on average, at most ${sorted(note.map((q) => q.moved))[0].toFixed(0)} · traced runs ${mean(note.filter((q) => q.how === "traced").map((q) => q.moved)).toFixed(1)} mm, at most ${sorted(note.filter((q) => q.how === "traced").map((q) => q.moved))[0].toFixed(0)} · ${eased.join("/")} runs needed their own room, wider, widest, free · ${legs} clips with a leg, ${bare} without`);
for (const q of note.filter((v) => v.after > 3).sort((a, b) => b.after - a.after).slice(0, Number(process.argv[2] ?? 40))) console.log(`  ${q.id} (${q.how}, r ${q.r.toFixed(1)}): ${q.before.toFixed(0)} mm deep before, ${q.after.toFixed(0)} after, moved ${q.moved.toFixed(0)} · ${q.hit} at ${q.at ? (([x, d, r]) => `xe ${Math.round(x + 790)}, ${Math.round(d)}°, r ${Math.round(r)}`)(H.polar(q.at)) : ""}`);
