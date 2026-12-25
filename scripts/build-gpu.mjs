import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const GPU = join(dirname(fileURLToPath(import.meta.url)), "..", "kit", "gpu");
const from = process.argv.includes("--modules") ? resolve(process.argv[process.argv.indexOf("--modules") + 1]) : join(GPU, "node_modules");
if (!existsSync(join(from, "vgpu"))) {
  console.error(`vgpu is not in ${from}. Run npm install in kit/gpu, or pass --modules <node_modules>.`);
  process.exit(1);
}
const need = createRequire(join(from, "index.js"));
const { build } = await import(pathToFileURL(need.resolve("esbuild")).href);
const { prepareShader } = await import(pathToFileURL(need.resolve("@vgpu/wgsl/prepare")).href);

const RECIPES = {
  trace: ["trace"],
  finer: ["finer"],
  partFilm: ["scene", "part", "part-film"],
  shellFilm: ["scene", "field", "shell", "shell-film"],
  partSlabs: ["scene", "part", "slabs", "part-slabs"],
  shellSlabs: ["scene", "field", "shell", "slabs", "shell-slabs"],
  partShade: ["scene", "part", "slabs", "shade", "part-shade"],
  shellShade: ["scene", "field", "shell", "slabs", "shade", "shell-shade"],
  splat: ["scene", "field", "grid", "splat"],
  settle: ["grid", "settle"],
  march: ["scene", "grid", "march"],
  scatter: ["scene", "grid", "scatter"],
  expose: ["expose"], stack: ["stack"], glow: ["glow"], read: ["read"], mean: ["mean"], spread: ["spread"], blur: ["blur"], film: ["film"], gauge: ["gauge"],
};
const shaders = {};
for (const [name, files] of Object.entries(RECIPES)) {
  const text = files.map((f) => readFileSync(join(GPU, `${f}.wgsl`), "utf8")).join("\n");
  try { shaders[name] = prepareShader(text, `${name}.wgsl`); }
  catch (error) { console.error(name, error.message, error.detail ?? ""); process.exit(1); }
}
const plugin = {
  name: "xray",
  setup(b) {
    b.onResolve({ filter: /^xray:shaders$/ }, () => ({ path: "shaders", namespace: "xray" }));
    b.onLoad({ filter: /.*/, namespace: "xray" }, () => ({ contents: `export default ${JSON.stringify(shaders)}`, loader: "js" }));
  },
};
const out = await build({ entryPoints: [join(GPU, "beam-gpu.mjs")], bundle: true, minify: true, write: false, format: "iife", globalName: "xrayGpu", target: "es2022", platform: "browser", nodePaths: [from], plugins: [plugin], legalComments: "none" });
const licence = readFileSync(join(from, "vgpu", "LICENSE"), "utf8").trim();
const text = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
writeFileSync(join(GPU, "beam-gpu.js"), `/*! Includes vgpu ${JSON.parse(readFileSync(join(from, "vgpu", "package.json"), "utf8")).version}\n${licence}\n*/\n${text}`);
console.log(`wrote kit/gpu/beam-gpu.js · ${(text.length / 1024).toFixed(0)} KB · ${Object.keys(shaders).length} shaders`);
