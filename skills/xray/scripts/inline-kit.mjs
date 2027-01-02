import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KIT = new URL("../kit/", import.meta.url), ORDER = ["xray-kit.mjs", "parts.mjs", "beam.mjs", "gpu/beam-gpu.js", "explode.mjs", "live.mjs"];

const asScript = (file) => {
  const code = readFileSync(new URL(file, KIT), "utf8");
  if (!file.endsWith(".mjs")) return code;
  return code.split("\n").filter((line) => !line.startsWith("import ")).map((line) => (line.startsWith("export ") ? line.slice(7) : line)).join("\n");
};

export const kitScript = () => ORDER.slice(0, 2).map(asScript).join("\n");
export const pageScript = () => ORDER.map(asScript).join("\n");

const SKILL = join(dirname(fileURLToPath(import.meta.url)), ".."), REPO = join(SKILL, "..", ".."), IN_REPO = existsSync(join(REPO, "scripts", "pack-skill.mjs"));
export const pageFile = (from, file) => {
  const to = process.argv.indexOf("--to"), folder = to > 0 && process.argv[to + 1] ? resolve(process.argv[to + 1]) : IN_REPO && dirname(from) === join(SKILL, "examples") ? join(REPO, "examples", basename(from)) : from;
  mkdirSync(folder, { recursive: true });
  return join(folder, file);
};
