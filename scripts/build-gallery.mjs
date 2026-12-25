import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), HOME = join(ROOT, "site", "gallery");
const from = join(ROOT, "site", "node_modules");
if (!existsSync(join(from, "vgpu"))) { console.error(`vgpu is not in ${from}. Run npm install in site/ first.`); process.exit(1); }
const need = createRequire(join(from, "index.js"));
const { build } = await import(pathToFileURL(need.resolve("esbuild")).href), { prepareShader } = await import(pathToFileURL(need.resolve("@vgpu/wgsl/prepare")).href);
const shaders = {};
for (const [name, files] of Object.entries({ solid: ["cast", "solid", "dress"], rays: ["cast", "rays"], blend: ["blend"], glow: ["glow"], reveal: ["reveal"] })) {
  try { shaders[name] = prepareShader(files.map((f) => readFileSync(join(HOME, `${f}.wgsl`), "utf8")).join("\n"), `${name}.wgsl`); }
  catch (error) { console.error(name, error.message, JSON.stringify(error.detail ?? "")); process.exit(1); }
}
const plugin = { name: "xray", setup(b) { b.onResolve({ filter: /^xray:shaders$/ }, () => ({ path: "shaders", namespace: "xray" })); b.onLoad({ filter: /.*/, namespace: "xray" }, () => ({ contents: `export default ${JSON.stringify(shaders)}`, loader: "js" })); } };
const out = await build({ entryPoints: [join(HOME, "gallery.mjs")], bundle: true, minify: true, write: false, format: "iife", globalName: "XrayGallery", target: "es2022", platform: "browser", nodePaths: [from], plugins: [plugin], legalComments: "none", footer: { js: "window.XrayGallery=XrayGallery;" } });
writeFileSync(join(ROOT, "site", "public", "gallery.js"), `/*! Includes vgpu\n${readFileSync(join(from, "vgpu", "LICENSE"), "utf8").trim()}\n*/\n${out.outputFiles[0].text}`);
console.log(`wrote site/public/gallery.js · ${(out.outputFiles[0].text.length / 1024).toFixed(0)} KB`);
const seal = createHash("sha1").update(out.outputFiles[0].text), MODELS = join(ROOT, "site", "public", "models");
for (const file of readdirSync(MODELS).filter((f) => f.endsWith(".bin")).sort()) seal.update(readFileSync(join(MODELS, file)));
seal.update(readFileSync(join(ROOT, "site", "public", "prints.webp")));
writeFileSync(join(ROOT, "site", "content", "gallery.json"), JSON.stringify({ version: seal.digest("hex").slice(0, 8) }) + "\n");
