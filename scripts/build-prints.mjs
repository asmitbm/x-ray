import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { sheet } from "../site/gallery/prints.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), SITE = join(HERE, "..", "site"), OUT = process.argv[2] ?? join(SITE, "public", "prints.webp");
const work = mkdtempSync(join(tmpdir(), "xray-prints-")), page = join(work, "sheet.html"), png = join(work, "sheet.png");
writeFileSync(page, sheet(pathToFileURL(join(SITE, "fonts", "Allo.woff2")).href));
execFileSync(process.execPath, [join(HERE, "..", "skills", "xray", "scripts", "shoot.mjs"), page, "--select", "#sheet", "--width", "2100", "--height", "2100", "--scale", "2", "--wait", "900", "--out", png]);
execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert('L').crop((0,0,4096,4096)).save(sys.argv[2],lossless=True,method=4)", png, OUT]);
rmSync(work, { recursive: true });
console.log(`wrote ${OUT}`);
