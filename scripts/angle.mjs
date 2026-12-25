import { readFileSync } from "node:fs";
import { showsReport } from "../kit/audit.mjs";
import { unpackPrims, muOf } from "../kit/xray-kit.mjs";
import { beamPrepare } from "../kit/beam.mjs";

const argv = process.argv.slice(2), page = argv.shift(), want = { part: null, of: null, view: "front", turn: 45, tip: 12 };
while (argv.length) { const word = argv.shift().replace(/^--/, ""); if (!(word in want)) throw new Error(`unknown option --${word}`); want[word] = argv.shift(); }
if (!page || !want.part) {
  console.log("Find the opening angle where a detail stands out most.\n\n  node scripts/angle.mjs examples/<slug>/<slug>.html --part <id> [--of <ids that form it>] [--view front] [--turn 45] [--tip 12]\n\nTurns the view up to --turn degrees either way and tips it up to --tip degrees from above, and scores each angle as the shows gate does.");
  process.exit(page ? 1 : 0);
}
const html = readFileSync(page, "utf8"), from = html.indexOf("PRIMS = unpackPrims(") + 20, [packed, table] = JSON.parse(`[${html.slice(from, html.indexOf(");\n", from))}]`);
const mount = html.slice(html.lastIndexOf("mountXray({")), kv = Number(mount.match(/kv: ([\d.]+)/)?.[1] ?? 60), prims = unpackPrims(packed, table), prepared = beamPrepare(prims, muOf), rad = Math.PI / 180;
const score = (yaw, pitch) => showsReport(prims, { shows: [{ what: want.part, part: want.part, of: want.of?.split(","), view: want.view }], view: want.view, kv, pose: { [want.view]: { yaw: yaw * rad, pitch: pitch * rad } }, prepared }).found[0]?.ratio ?? 0;
const tried = new Map(), test = (yaw, pitch) => { const key = `${yaw},${pitch}`; if (Math.abs(yaw) <= want.turn && pitch >= 0 && pitch <= want.tip && !tried.has(key)) tried.set(key, { yaw, pitch, ratio: score(yaw, pitch) }); };
for (let yaw = -Math.floor(want.turn / 4) * 4; yaw <= want.turn; yaw += 4) for (let pitch = 0; pitch <= want.tip; pitch += 4) test(yaw, pitch);
const best = () => [...tried.values()].sort((a, b) => b.ratio - a.ratio);
for (const { yaw, pitch } of best().slice(0, 4)) for (const a of [-2, 0, 2]) for (const b of [-2, 0, 2]) test(yaw + a, pitch + b);
console.log(`${want.part}, ${want.view} view, ${tried.size} angles tried; straight on it scores ${(tried.get("0,0")?.ratio ?? 0).toFixed(1)}, the shows gate wants 1.5`);
for (const { yaw, pitch, ratio } of best().slice(0, 8)) console.log(`  ${ratio.toFixed(1).padStart(5)} · turned ${yaw}°, tipped ${pitch}° · pose: { ${want.view}: { yaw: ${(yaw * rad).toFixed(2)}, pitch: ${(pitch * rad).toFixed(2)} } }`);
