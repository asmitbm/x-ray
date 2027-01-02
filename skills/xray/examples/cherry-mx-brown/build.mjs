import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { M, EXPLODE, ENVELOPE } from "./model.mjs";
import { SOURCES, CAPTION, LABEL } from "./card.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (name) => (existsSync(join(HERE, name)) ? JSON.parse(readFileSync(join(HERE, name), "utf8")) : null);
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 520, HEIGHT = 520, KV = 40, TUNE = { even: 0.5, focus: 0.12, bright: 1.2 };
const prims = M.prims, views = ["right", "side", "above"];

const HANDED = [
  { view: "right", what: "the pins", a: [2.54, 5.08, -2], b: [0, -5.08, -2], side: "right", near: { what: "the moving leaf's pin", at: [2.54, 5.08, -2], than: [-3.81, 2.54, -2], behind: "the stationary pin to its west" }, source: "Cherry's footprint: both pins on the north side, the LED holes on the south; this end view looks from the east with north to the right" },
  { view: "side", what: "the moving leaf's pin", a: [2.54, 5.08, -2], b: [-3.81, 2.54, -2], side: "right", near: { what: "the LED holes on the south side", at: [0, -5.08, 0], than: [0, 5.08, 0], behind: "the pins on the north" }, source: "Cherry's footprint: the moving leaf's pin at x +2.54 east of the stationary pin at −3.81, seen from the south" },
  { view: "above", what: "the pins", a: [0, 5.08, 0], b: [0, -5.08, 0], side: "above", near: { what: "the keycap", at: [0, 0, 18], than: [2.54, 5.08, -3], behind: "the pins" }, source: "seen from above with north (the pins) up" },
];
const LEDGER = read("ledger.json"), OUTLINES = read("outline.json");
if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the spring round its tube", part: "spring", of: ["spring"], view: "right" }, { what: "the keycap", part: "keycap", of: ["keycap"], view: "right" }],
  size: { none: "every part of a switch reaches through its plate or its housing, so nothing closed is left to measure; the widths, the deck and the pins are checked one by one in the ledger" },
  tone: { views, even: TUNE.even, bright: TUNE.bright, cell: 0.2, patch: 1, rim: 0.6, emptiest: 0.03, reason: "a switch is a plastic box round one spring and two thin leaves, and no radiograph of one exists to set the limits by, so they hold the finished figure where it is", right: { middle: 0.12, black: 0.35 }, side: { middle: 0.3, black: 0.1 }, above: { middle: 0.015, black: 0.27 } },
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  view: views, handed: HANDED, kv: KV, sources: SOURCES, parts: M.parts, explode: EXPLODE,
  wiring: { none: "a switch has no wires: its circuit runs from one pin through the moving leaf and the gold bars to the stationary contact and out of the other pin, and all of that is drawn" },
  mechanics: { chains: [
    { name: "key travel", parts: ["keycap", "stem", "spring", "bottom-housing"] },
    { name: "the stem's legs hold the leaf's tabs, and the leaf stands in the housing", parts: ["stem", "moving-leaf", "bottom-housing"] },
    { name: "the stationary contact stands in the housing", parts: ["stationary-contact", "bottom-housing"] },
    { name: "housing", parts: ["top-housing", "bottom-housing"] },
  ] },
  outside: ["stationary-contact", "moving-leaf", "keycap", "stem", "bottom-housing", "top-housing"], ground: ["bottom-housing"], envelope: ENVELOPE, seated: [["stem", "keycap"]],
  cell: 1, solidScale: { cell: 0.4, hullStep: 0.2 }, touch: 0.15,
  detail: { cell: 1, rim: 1, minMedian: 5, reason: "a key switch has seven parts in all, the keycap included, and the middle ray crosses six of them" },
  ledger: LEDGER, marks: M.marks,
  ...(OUTLINES ? { silhouette: OUTLINES } : {}),
});

const bare = prims.map(({ label, ...q }) => q);
const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 18);
const initial = k.render(prims.filter((q) => q.kind !== "shell"), { view: views[0], kv: KV, fit: fits[views[0]] });
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label: LABEL, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${k.packPrims(bare)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  riso: { paper: "rose", parts: ["stem"] },
  fig: "Fig 14",
  title: "Cherry MX Brown",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: CAPTION,
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Cherry MX Brown switch with its keycap: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the end, side and top views" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="end view at ${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});
const file = theme === "print" ? "cherry-mx-brown-print.html" : "cherry-mx-brown.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Cherry MX Brown, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${p.pieces(prims)} pieces · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
