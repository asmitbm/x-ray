import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pageFile } from "./inline-kit.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), argv = process.argv.slice(2), names = [], want = { jobs: Math.max(2, Math.floor(cpus().length / 2)), shards: 3, pace: 1, out: null };
while (argv.length) { const word = argv.shift(); if (word.startsWith("--")) want[word.slice(2)] = word === "--out" ? argv.shift() : Number(argv.shift()); else names.push(word); }
const slugs = names.length ? names : readdirSync(join(ROOT, "examples")).filter((d) => existsSync(join(ROOT, "examples", d, "build.mjs")));
const groups = [["facts", "exposure,handed,names,inventory,wiring,mechanics,faces,containment,ledger,size,tone,shows,silhouette,mass,prescription"], ["support", "support"], ["together", "together"], ["sunk", "sunk"], ["cutters", "cutters"], ...Array.from({ length: want.shards }, (_, n) => [`explode ${n + 1}/${want.shards}`, "explode", `--shard=${n}/${want.shards}`])];
const queue = slugs.flatMap((slug) => groups.map(([name, only, ...rest]) => ({ slug, name, args: [join(ROOT, "examples", slug, "build.mjs"), "--audit", `--only=${only}`, ...rest] }))), done = [];
const run = (job) => new Promise((end) => {
  const from = Date.now(), child = spawn(job.alone ? process.execPath : "nice", job.alone ? job.args : [process.execPath, ...job.args], { stdio: ["ignore", "pipe", "pipe"] });
  let said = "";
  child.stdout.on("data", (d) => (said += d)); child.stderr.on("data", (d) => (said += d));
  child.on("exit", (code) => { Object.assign(job, { said, ok: code === 0, seconds: (Date.now() - from) / 1000 }); done.push(job); if (!job.ok) console.log(`${job.slug} · ${job.name} · FAILED after ${job.seconds.toFixed(0)} s`); end(); });
});
const work = async () => { for (let job = queue.shift(); job; job = queue.shift()) await run(job); };
await Promise.all(Array.from({ length: want.jobs }, work));
if (want.pace && !process.env.CI) for (const slug of slugs) { const page = pageFile(join(ROOT, "examples", slug), `${slug}.html`); if (existsSync(page)) await run({ slug, name: "pace", alone: true, args: [join(ROOT, "scripts", "pace.mjs"), page] }); }
if (want.out) { mkdirSync(want.out, { recursive: true }); for (const job of done) writeFileSync(join(want.out, `${job.slug}-${job.name.replace(/\W+/g, "-")}.txt`), job.said); }
for (const slug of slugs) {
  const mine = done.filter((j) => j.slug === slug), bad = mine.filter((j) => !j.ok);
  console.log(`${slug.padEnd(24)} ${bad.length ? `failed: ${bad.map((j) => j.name).join(", ")}` : "every gate passed"}${mine.some((j) => j.name === "pace") ? (mine.some((j) => /pace not measured/.test(j.said)) ? " · pace not measured" : "") : " · pace not run"} · ${mine.reduce((s, j) => s + j.seconds, 0).toFixed(0)} s of work`);
  for (const job of bad) console.log(job.said.split("\n").filter((line) => /fail|error|sunk|float|loose|outside|missing|too slow|not measured/i.test(line)).slice(0, 12).map((line) => `    ${line.slice(0, 200)}`).join("\n"));
}
process.exit(done.some((j) => !j.ok) ? 1 : 0);
