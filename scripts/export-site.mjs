import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as kit from "../skills/xray/kit/xray-kit.mjs";
import { beamInstanceBounds, beamPrepare } from "../skills/xray/kit/beam.mjs";
import { pieces } from "../skills/xray/kit/parts.mjs";
import { pageScript } from "../skills/xray/scripts/inline-kit.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), SITE = join(ROOT, "site"), EXAMPLES = join(ROOT, "skills", "xray", "examples");
const DATA = join(SITE, "public", "figures"), META = join(SITE, "content");
mkdirSync(DATA, { recursive: true });
mkdirSync(META, { recursive: true });

const names = Object.keys(kit);
const read = (code) => new Function(...names, `return (${code.replace(/;\s*$/, "")})`)(...names.map((n) => kit[n]));
const cut = (html, name) => {
  const start = html.indexOf(`\nconst ${name} = `);
  if (start < 0) return null;
  const from = start + name.length + 10;
  return html.slice(from, html.indexOf("\n", from));
};
const ledgerOf = (slug) => { const file = join(EXAMPLES, slug, "ledger.json"); return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")).entries ?? []).length : 0; };
const poseOf = (mount) => { const m = mount.match(/pose: (\{(?:[^{}]|\{[^}]*\})*\})/); return m ? new Function(`return (${m[1]})`)() : null; };
const tuneOf = (mount) => { const m = mount.match(/tune: (\{[^}]*\})/); return m ? new Function(`return (${m[1]})`)() : {}; };
const only = process.argv.slice(2);
for (const slug of readdirSync(EXAMPLES).filter((d) => !d.startsWith(".") && (!only.length || only.includes(d)))) {
  globalThis.xrayPlates = [];
  const log = console.log;
  console.log = () => {};
  await import(pathToFileURL(join(EXAMPLES, slug, "build.mjs")).href);
  console.log = log;
  const plate = globalThis.xrayPlates.at(-1), riso = plate.riso ? { ...plate.riso, paper: "cream" } : null;
  const html = readFileSync(join(ROOT, "examples", slug, `${slug}.html`), "utf8");
  const prims = read(cut(html, "PRIMS"));
  const mount = html.slice(html.lastIndexOf("\nmountXray({"));
  const field = (name) => { const m = mount.match(new RegExp(`${name}: (\\{[^}]*\\}|\\[[^\\]]*\\]|[\\d.]+)`)); return m ? JSON.parse(m[1]) : null; };
  const prepared = beamPrepare(prims.filter((p) => p.kind !== "shell"), kit.muOf);
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (let n = 0; n < prepared.count; n++) { const b = beamInstanceBounds(prepared.instances, n * 20); for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], b.min[k]); max[k] = Math.max(max[k], b.max[k]); } }
  const [packed, table] = JSON.parse(kit.packPrims(prims).replace(/^unpackPrims\(/, "[").replace(/\)$/, "]"));
  const explode = cut(html, "EXPLODE");
  writeFileSync(join(DATA, `${slug}.json`), JSON.stringify({ riso, packed, table, fits: read(cut(html, "FITS")), legend: read(cut(html, "LEGEND")), explode: explode ? read(explode) : null, views: field("views"), kv: field("kv"), energy: field("energy"), viewBox: field("viewBox"), tune: tuneOf(mount), pose: poseOf(mount) }));
  const parts = plate.legend.map((p) => { const i = p.label.indexOf(": "), named = i > 0 && i < 48; return { id: p.part, name: named ? p.label.slice(0, i) : p.label, detail: named ? p.label.slice(i + 2) : "", material: p.material, assembly: p.assembly ?? null }; });
  writeFileSync(join(META, `${slug}.json`), JSON.stringify({ slug, riso, title: plate.title, caption: plate.caption, sources: plate.sources, assemblies: plate.assemblies.map(({ id, label }) => ({ id, label })), parts, views: field("views"), kv: field("kv"), energy: field("energy"), viewBox: field("viewBox"), pieces: pieces(prims), ledger: ledgerOf(slug), size: max.map((v, k) => Math.round((v - min[k]) * 10) / 10) }, null, 1));
  log(slug, pieces(prims), "pieces");
}
const script = `(()=>{${pageScript()}\nwindow.XrayKit={mountXray,prepareXray,unpackPrims,figureSvg,PALETTES};})();`;
writeFileSync(join(SITE, "public", "xray-kit.js"), script);
writeFileSync(join(META, "kit.json"), JSON.stringify({ version: createHash("sha1").update(script).digest("hex").slice(0, 8), palettes: kit.PALETTES.map((p) => ({ id: p.id, label: p.label, chip: p.mode === "material" ? p.film.mat : p.film.ramp })), papers: kit.PAPERS }));
const essay = join(ROOT, "how-i-built-it.md");
if (existsSync(essay)) copyFileSync(essay, join(META, "how-i-built-it.md"));
console.log("wrote the kit");
process.exit(0);
