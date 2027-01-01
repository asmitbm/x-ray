import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), SKILL = join(ROOT, "skills", "xray"), OUT = join(ROOT, "site", "public", "xray.zip");
const stage = mkdtempSync(join(tmpdir(), "xray-pack-"));
const unfinished = readdirSync(join(SKILL, "examples")).filter((d) => !existsSync(join(ROOT, "site", "public", "figures", `${d}.json`)));
const keep = (from) => {
  const [top, slug] = relative(SKILL, from).split(sep);
  return !/(^|\/)(node_modules|\.DS_Store)(\/|$)|\.html$/.test(from) && !(top === "examples" && unfinished.includes(slug));
};
cpSync(SKILL, join(stage, "xray"), { recursive: true, filter: keep });
if (existsSync(OUT)) rmSync(OUT);
execFileSync("zip", ["-qr", "-X", OUT, "xray"], { cwd: stage });
console.log(`wrote site/public/xray.zip · ${(statSync(OUT).size / 1048576).toFixed(1)} MB · ${readdirSync(join(stage, "xray", "examples")).length} examples`);
rmSync(stage, { recursive: true });
