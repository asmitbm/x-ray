import { readFileSync } from "node:fs";
import * as kit from "../kit/xray-kit.mjs";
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
