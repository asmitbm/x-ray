import { readFileSync } from "node:fs";

const KIT = new URL("../kit/", import.meta.url), ORDER = ["xray-kit.mjs", "parts.mjs", "beam.mjs", "gpu/beam-gpu.js", "explode.mjs", "live.mjs"];

const asScript = (file) => {
  const code = readFileSync(new URL(file, KIT), "utf8");
  if (!file.endsWith(".mjs")) return code;
  return code.split("\n").filter((line) => !line.startsWith("import ")).map((line) => (line.startsWith("export ") ? line.slice(7) : line)).join("\n");
};

export const kitScript = () => ORDER.slice(0, 2).map(asScript).join("\n");
export const pageScript = () => ORDER.map(asScript).join("\n");
