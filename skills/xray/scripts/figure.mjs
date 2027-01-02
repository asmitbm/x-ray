import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import * as kit from "../kit/xray-kit.mjs";
import { modelMark } from "../kit/audit.mjs";
import { beamInstanceBounds, beamPrepare } from "../kit/beam.mjs";

const names = Object.keys(kit);

export function primsOf(page, drop = []) {
  const html = readFileSync(page, "utf8"), i = html.indexOf("\nconst PRIMS = "), code = html.slice(i + 15, html.indexOf("\n", i + 5)).replace(/;\s*$/, "");
  if (i < 0) throw new Error(`${page} mounts no PRIMS`);
  const all = new Function(...names, `return (${code})`)(...names.map((n) => kit[n])), parts = new Set(all.map((q) => q.part)), strange = drop.filter((id) => !parts.has(id));
  if (strange.length) throw new Error(`no part called ${strange.join(", ")}; the figure has ${[...parts].join(", ")}`);
  return all.filter((q) => !drop.includes(q.part));
}

export function boxOf(prims) {
  const { instances, count, hulls } = beamPrepare(prims, kit.muOf), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  const grow = (b) => { for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], b.min[k]); max[k] = Math.max(max[k], b.max[k]); } };
  for (let n = 0; n < count; n++) if (instances[n * 20 + 1] > 0) grow(beamInstanceBounds(instances, n * 20));
  for (const h of hulls) if (h.mu > 0) grow(h.tight);
  return { min, max };
}

export const cornersOf = ({ min, max }) => [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [0, 1, 2].map((k) => (n & (1 << k) ? max : min)[k]));

export const RECORD = {
  record: [String, null, "write the score to this file (judged.json beside the build script), where the judged gate reads it"],
  what: [String, null, "with --record: the picture in a few words, such as \"Lumafield's CT scan, rear layer\""],
  kind: [String, null, "with --record: xray, ct or photograph"],
  of: [String, null, "with --record: inside or outside, what the picture shows; an X-ray or a CT shows the inside"],
};

export function checkRecord({ record, kind, of }) {
  if (!record) return;
  if (!["xray", "ct", "photograph"].includes(kind)) throw new Error("--record needs --kind xray, ct or photograph");
  if (kind === "photograph" && !["inside", "outside"].includes(of)) throw new Error("--record needs --of inside or outside for a photograph");
}

export function recordScore(want, page, score) {
  if (!want.record) return;
  const file = resolve(want.record), old = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}, picture = basename(want.picture), view = want.view ?? null;
  const entry = { what: want.what ?? picture, kind: want.kind, of: want.of ?? "inside", picture, ...(view ? { view } : {}), ...score, ...(want.without.length ? { without: want.without } : {}), model: modelMark(primsOf(page)) };
  const rest = (old.pictures ?? []).filter((p) => p.picture !== picture || (p.view ?? null) !== view);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ ...old, pictures: [...rest, entry] }, null, 2)}\n`);
  console.log(`recorded in ${want.record}`);
}
