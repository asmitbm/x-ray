import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), OUT = join(ROOT, "site", "public", "xray.zip");
const stage = mkdtempSync(join(tmpdir(), "xray-pack-")), home = join(stage, "xray");
mkdirSync(home);
const keep = (from) => !/(^|\/)(node_modules|\.DS_Store)(\/|$)/.test(from) && !/\.html$/.test(from);
const finished = readdirSync(join(ROOT, "examples")).filter((d) => existsSync(join(ROOT, "site", "public", "figures", `${d}.json`)));
for (const name of ["SKILL.md", "LICENSE", "kit", "references", "evals", ...finished.map((d) => join("examples", d))]) cpSync(join(ROOT, name), join(home, name), { recursive: true, filter: keep });
mkdirSync(join(home, "scripts"));
for (const name of ["browser.mjs", "shoot.mjs", "match.mjs", "photo.mjs", "compare.mjs", "camera.mjs", "figure.mjs", "audit.mjs", "pace.mjs", "drawing.py", "layers.mjs", "inline-kit.mjs", "build-gpu.mjs"]) cpSync(join(ROOT, "scripts", name), join(home, "scripts", name));
if (existsSync(OUT)) rmSync(OUT);
execFileSync("zip", ["-qr", "-X", OUT, "xray"], { cwd: stage });
rmSync(stage, { recursive: true });
console.log(`wrote site/public/xray.zip · ${(statSync(OUT).size / 1048576).toFixed(1)} MB · ${finished.length} examples`);
