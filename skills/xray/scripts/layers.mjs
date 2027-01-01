#!/usr/bin/env node
import { readFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const page = argv.find((a) => !a.startsWith("--") && argv[argv.indexOf(a) - 1]?.startsWith("--") !== true);
const opt = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
if (!page) { console.log("usage: node scripts/layers.mjs <page.html> --out <dir> [--view <name>] [--zoom x,y,w,h]"); process.exit(1); }
const out = resolve(opt("--out") ?? "layers");
mkdirSync(out, { recursive: true });
const html = readFileSync(page, "utf8");
const m = html.match(/const EXPLODE = (\{.*?\});\n/s);
if (!m) { console.log("this page does not come apart"); process.exit(1); }
const explode = JSON.parse(m[1]);
const views = JSON.parse(html.match(/views: (\[[^\]]*\])/)?.[1] ?? '["top"]');
const view = opt("--view");
const viewKeys = view && views.indexOf(view) > 0 ? Array(views.indexOf(view)).fill("v") : [];
const shot = (name, { assembly, keys = [] } = {}) => {
  const args = [join(here, "shoot.mjs"), page, "--out", join(out, name + ".png"), "--select", ".xr-stage", "--scale", "1.5"];
  if (assembly) args.push("--assembly", assembly);
  const all = [...viewKeys, ...keys];
  if (all.length) args.push("--key", all.join(","));
  if (opt("--zoom")) args.push("--zoom", opt("--zoom"));
  const r = spawnSync(process.execPath, args, { encoding: "utf8" });
  console.log(`${name}.png ${r.status === 0 ? "" : "FAILED " + (r.stderr || r.stdout).slice(-300)}`.trim());
};
shot("all-rest");
shot("all-apart", { keys: ["Space"] });
for (const a of explode.assemblies) {
  shot(`${a.id}-apart`, { assembly: a.id });
  shot(`${a.id}-rest`, { assembly: a.id, keys: ["Space"] });
}
console.log(`wrote ${2 + explode.assemblies.length * 2} shots to ${out}; read every one`);
