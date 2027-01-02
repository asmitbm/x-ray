import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pageFile } from "./inline-kit.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), argv = process.argv.slice(2), names = [], want = { jobs: Math.max(2, Math.floor(cpus().length / 2)), shards: 3, pace: 1, out: null, page: null, own: null };
while (argv.length) { const word = argv.shift(); if (word.startsWith("--")) want[word.slice(2)] = ["--out", "--page", "--own"].includes(word) ? argv.shift() : Number(argv.shift()); else names.push(word); }
const shipped = (slug) => ({ slug, build: join(ROOT, "examples", slug, "build.mjs"), page: () => pageFile(join(ROOT, "examples", slug), `${slug}.html`) });
const brought = (name) => {
  const at = resolve(name), build = at.endsWith(".mjs") ? at : join(at, "build.mjs"), folder = dirname(build), slug = basename(folder);
  if (!existsSync(build)) { console.log(`no build script at ${build}`); process.exit(1); }
  const newest = () => readdirSync(folder).filter((f) => f.endsWith(".html") && !f.endsWith("-print.html")).map((f) => join(folder, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  return { slug, build, mine: true, page: () => (want.page ? resolve(want.page) : newest()) };
};
const figures = names.length ? names.map((name) => (existsSync(join(ROOT, "examples", name, "build.mjs")) ? shipped(name) : brought(name))) : readdirSync(join(ROOT, "examples")).filter((d) => existsSync(join(ROOT, "examples", d, "build.mjs"))).map(shipped);
const slugs = figures.map((f) => f.slug);
const groups = [["facts", "exposure,declared,judged,handed,names,inventory,wiring,mechanics,faces,containment,ledger,size,tone,shows,silhouette,mass,prescription"], ["support", "support"], ["together", "together"], ["sunk", "sunk"], ["cutters", "cutters"], ...Array.from({ length: want.shards }, (_, n) => [`explode ${n + 1}/${want.shards}`, "explode", `--shard=${n}/${want.shards}`])];
const queue = figures.flatMap(({ slug, build }) => groups.map(([name, only, ...rest]) => ({ slug, name, args: [build, "--audit", `--only=${only}`, ...rest] }))), done = [];
const run = (job) => new Promise((end) => {
  const from = Date.now(), child = spawn(job.alone ? process.execPath : "nice", job.alone ? job.args : [process.execPath, ...job.args], { stdio: ["ignore", "pipe", "pipe"] });
  let said = "";
  child.stdout.on("data", (d) => (said += d)); child.stderr.on("data", (d) => (said += d));
  child.on("exit", (code) => { Object.assign(job, { said, ok: code === 0, seconds: (Date.now() - from) / 1000 }); done.push(job); if (!job.ok) console.log(`${job.slug} · ${job.name} · FAILED after ${job.seconds.toFixed(0)} s`); end(); });
});
const work = async () => { for (let job = queue.shift(); job; job = queue.shift()) await run(job); };
await Promise.all(Array.from({ length: want.jobs }, work));
for (const { slug, build, mine, page } of figures) {
  if (want.page === "none") continue;
  if (mine) await run({ slug, name: "build", args: [build] });
  const file = page();
  if (!file || !existsSync(file)) { done.push({ slug, name: "page", ok: false, seconds: 0, said: "page failed: no page found beside the build script. Name it with --page, or say --page none when the user wants only an svg" }); continue; }
  await run({ slug, name: "page", args: [join(ROOT, "scripts", "page.mjs"), file, ...(want.own ? ["--own", want.own] : [])] });
  if (want.pace && !process.env.CI) await run({ slug, name: "pace", alone: true, args: [join(ROOT, "scripts", "pace.mjs"), file] });
}
if (want.out) { mkdirSync(want.out, { recursive: true }); for (const job of done) writeFileSync(join(want.out, `${job.slug}-${job.name.replace(/\W+/g, "-")}.txt`), job.said); }
const whyOf = ({ name, said }) => {
  const lines = said.split("\n").filter((line) => line.trim()), close = lines.filter((line) => /fail|error|sunk|float|loose|outside|missing|too slow|not measured/i.test(line) && !/not failing|passed|^\s+ok /.test(line));
  if (name === "page") return lines;
  const told = ["declared", "judged", "tone"].flatMap((gate) => { const end = lines.findIndex((line) => line.startsWith(`${gate} failed`)), from = lines.slice(0, Math.max(0, end)).findLastIndex((line) => line.startsWith(`${gate} ·`)); return end < 0 ? [] : lines.slice(from, end + 1); });
  return [...told, ...close.filter((line) => !told.includes(line) && !/ · \d+ .* declared outside/.test(line))];
};
for (const slug of slugs) {
  const mine = done.filter((j) => j.slug === slug), bad = mine.filter((j) => !j.ok);
  console.log(`${slug.padEnd(24)} ${bad.length ? `failed: ${bad.map((j) => j.name).join(", ")}` : "every gate passed"}${mine.some((j) => j.name === "pace") ? (mine.some((j) => /pace not measured/.test(j.said)) ? " · pace not measured" : "") : " · pace not run"} · ${mine.reduce((s, j) => s + j.seconds, 0).toFixed(0)} s of work`);
  for (const job of bad) console.log(whyOf(job).slice(0, 14).map((line) => `    ${line.slice(0, 260)}`).join("\n"));
}
process.exit(done.some((j) => !j.ok) ? 1 : 0);
