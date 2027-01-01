import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, ".."), SHOOT = join(ROOT, "skills", "xray", "scripts", "shoot.mjs");
const OUT = process.argv[2] ?? join(ROOT, "site", "public", "stills");
const only = process.argv.slice(3);
const RAW = mkdtempSync(join(tmpdir(), "xray-stills-"));
mkdirSync(OUT, { recursive: true });

const FILMS = { film: [], bone: ["c"], negative: ["c", "c"], heat: ["c", "c", "c"], material: ["c", "c", "c", "c"], riso: ["c", "c", "c", "c", "c"] };
const LOOKS = { xray: [], depth: ["d"] };
const run = (command, args) => new Promise((done, fail) => {
  const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
  let said = "";
  child.stdout.on("data", (d) => (said += d));
  child.stderr.on("data", (d) => (said += d));
  child.on("exit", (code) => (code ? fail(new Error(`${args.join(" ")}\n${said}`)) : done(said)));
});

const jobs = [];
for (const slug of readdirSync(join(ROOT, "examples")).filter((d) => !d.startsWith("."))) {
  for (const [look, lookKeys] of Object.entries(LOOKS)) for (const [film, filmKeys] of Object.entries(FILMS)) jobs.push({ name: `${slug}-${look}-${film}`, page: join(ROOT, "examples", slug, `${slug}.html`), keys: [...filmKeys, ...lookKeys], cream: film === "riso" });
}

const queue = jobs.filter((j) => !only.length || only.some((o) => j.name.startsWith(o)));
const failed = [];
async function work() {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const png = join(RAW, `${job.name}.png`);
    try {
      if (job.cream) {
        const html = readFileSync(job.page, "utf8");
        job.page = join(RAW, `${job.name}.html`);
        writeFileSync(job.page, html.replace(/(data-riso="{&quot;paper&quot;:&quot;)(sky|rose)&quot;/, "$1cream&quot;"));
      }
      const said = await run(process.execPath, [SHOOT, job.page, "--select", ".xr-canvas", "--reduced", "--wait", "300", "--after-keys", "200", "--settle", "30000", ...(job.keys.length ? ["--key", job.keys.join(",")] : []), "--out", png]);
      if (!said.includes("no page errors")) failed.push(`${job.name}: ${said}`);
      await run("python3", ["-c", "import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB')\nw,h=im.size\nim=im.crop((14,14,w-14,h-14))\nim.thumbnail((1200,1200),Image.LANCZOS)\nim.save(sys.argv[2],quality=86,method=6)", png, join(OUT, `${job.name}.webp`)]);
      console.log(job.name);
    } catch (error) { failed.push(`${job.name}: ${error.message}`); }
  }
}
await Promise.all([work(), work(), work()]);

if (!only.length || only.includes("films")) {
  const shots = ["film", "bone", "negative", "heat", "material", "riso"].map(async (film, turns) => {
    const png = join(RAW, `sheet-${film}.png`);
    const said = await run(process.execPath, [SHOOT, join(ROOT, "examples", "cherry-mx-brown", "cherry-mx-brown.html"), "--select", ".xr-canvas", "--reduced", "--wait", "300", "--after-keys", "200", "--settle", "30000", ...(turns ? ["--key", Array(turns).fill("c").join(",")] : []), "--out", png]);
    if (!said.includes("no page errors")) failed.push(`sheet-${film}: ${said}`);
    await run("python3", ["-c", "import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB')\nw,h=im.size\ns=int(min(w,h)*0.94)\nx=(w-s)//2;y=(h-s)//2\nim.crop((x,y,x+s,y+s)).resize((168,168),Image.LANCZOS).save(sys.argv[2],quality=88,method=6)", png, join(OUT, `sheet-${film}.webp`)]);
  });
  await Promise.all(shots).then(() => console.log("films"), (error) => failed.push(`films: ${error.message}`));
}

if (!only.length || only.some((o) => "hero".startsWith(o))) {
  const server = createServer((ask, reply) => {
    const path = new URL(ask.url, "http://x").pathname;
    try { reply.setHeader("content-type", path === "/" ? "text/html" : path.endsWith(".js") ? "text/javascript" : "application/octet-stream"); reply.end(readFileSync(path === "/" ? join(HERE, "hero-stage.html") : join(ROOT, "site", "public", path))); }
    catch { reply.statusCode = 404; reply.end(); }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const shoot = async (name, query, size = [1200, 793]) => {
    const png = join(RAW, `${name}.png`), said = await run(process.execPath, [SHOOT, `http://127.0.0.1:${server.address().port}/?w=${size[0]}&h=${size[1]}&${query}`, "--select", "canvas", "--width", "1400", "--wait", "3500", "--zoom", `0,0,${size.join(",")}`, "--zoom-scale", "2", "--out", png]);
    if (!said.includes("no page errors")) failed.push(`${name}: ${said}`);
    return png;
  };
  try {
    const solids = await Promise.all([shoot("black", "bg=000000"), shoot("white", "bg=ffffff"), shoot("day-black", "day=1&bg=000000"), shoot("day-white", "day=1&bg=ffffff")]);
    const rays = await Promise.all([shoot("ray-film", "t=1&film=film&bg=05070b"), shoot("ray-negative", "t=1&film=negative&bg=f3f1ec"), shoot("ray-bone", "t=1&film=bone&bg=060606"), shoot("ray-heat", "t=1&film=heat&bg=04040a"), shoot("ray-material", "t=1&film=material&bg=060807"), shoot("ray-riso", "t=1&film=riso&bg=f4ede4"), shoot("share", "t=1&field=-0.06,-0.3,0.62,0.3&x=0.28&y=0&film=film&bg=05070b&fill=0.8", [1200, 630])]);
    await run("python3", ["-c", `import sys
from PIL import Image,ImageChops
b,w,db,dw,film,negative,bone,heat,material,riso,share,out=sys.argv[1:]
def lift(black,white,name):
    k=Image.open(black).convert('RGB');l=Image.open(white).convert('RGB')
    im=k.copy();im.putalpha(ImageChops.invert(ImageChops.subtract(l,k)).convert('L').point(lambda v:0 if v<3 else v))
    im.resize((1600,1057),Image.LANCZOS).save(f'{out}/{name}.webp',quality=88,method=6)
lift(b,w,'hero-solid');lift(db,dw,'hero-solid-day')
for p,n in ((film,'film'),(negative,'negative'),(bone,'bone'),(heat,'heat'),(material,'material'),(riso,'riso')): Image.open(p).convert('RGB').resize((1600,1057),Image.LANCZOS).save(f'{out}/hero-ray-{n}.webp',quality=86,method=6)
Image.open(share).convert('RGB').resize((1200,630),Image.LANCZOS).save(f'{out}/share.jpg',quality=90)`, ...solids, ...rays, OUT]);
    console.log("hero");
  } catch (error) { failed.push(`hero: ${error.message}`); }
  server.close();
}
if (failed.length) { console.error(failed.join("\n")); process.exit(1); }
