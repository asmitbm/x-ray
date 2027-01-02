import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { LINES } from "./lines.mjs";
import { trent } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 420, KV = 60;
const ENERGY = { unit: "MV", ref: 6, exponent: 0.5, min: 2, max: 9 };
const LEDGER = JSON.parse(readFileSync(join(HERE, "ledger.json"), "utf8"));

const SOURCES = [
  { label: "EASA type certificate E.012, RB211 Trent 900 series, issue 12: 5477.5 mm from the spinner tip to the plug mount flange, 2.95 m fan, 6,246 kg, stage counts, contra-rotating HP spool", url: "https://www.easa.europa.eu/en/downloads/7779/en" },
  { label: "ATSB AO-2010-089, Qantas flight 32: Rolls-Royce's own half-section of the engine and its turbine detail, traced loop by loop for every disc, shaft, case and bearing; the IP turbine disc's weight, the 12 bearing-support struts and the lower crossing that carries the core's services", url: "https://www.faa.gov/sites/faa.gov/files/QantasA380_Accident_Report.pdf" },
  { label: "Universidad de Sevilla, ETSI: photographs of the bare Trent 900 the school was given, solved as cameras and used to trace the pipes, valves and looms", url: "https://etsi.us.es/noticias/actualidad/instalado-el-motor-de-un-airbus-a380-donado-por-rolls-royce-en-la-escuela-tecnica-superior-de-ingenieria-de-la-us" },
  { label: "Lufthansa Technical Training, A380 with Trent 900, ATA 71 to 80: 20 fuel nozzles, 14 gas thermocouples, 52 outlet guide vanes, 14 tail housing vanes, 21 borescope ports, which accessory sits on which face of the gearbox, 18 pylon connectors, 17 on the controller, eight bearings, the mounts and the four cowl latches", url: "https://pdfcoffee.com/a380rr7180b12x1-pdf-free.html" },
  { label: "Airbus A380 Aircraft Characteristics, figure 2-12-0: the nacelle's lengths and 3.88 m diameter", url: "https://www.airbus.com/sites/g/files/jlcbta136/files/2021-11/Airbus-Commercial-Aircraft-AC-A380.pdf" },
  { label: "Rolls-Royce, Trent 900 poster: the fan case profile, tip shrouds and 24 fan blades", url: "https://www.rolls-royce.com/~/media/Files/R/Rolls-Royce/documents/civil-aerospace-downloads/High-Res-posters/High-Res-poster_Trent-900.pdf" },
  { label: "A380 level I powerplant guide: the electric thrust reverser, with two upper, two centre and two lower actuators, a power drive unit, flexible shafts, and locks in the upper pair", url: "https://www.scribd.com/document/349573225/Level-i-Ata-70-Power-Plant-Rr" },
  { label: "Avio, Trent 900 accessory drive train and oil system: the radial drive, step-aside gearbox, transfer gearbox and accessory gearbox", url: "https://webapi.partcommunity.com/23d-libs/tpa/avio/pdf/trent900_2010.pdf" },
  { label: "Kawasaki Technical Review 179: the Trent 1000's shafts, bearings and IP compressor, borrowed where the Trent 900's are not published", url: "https://global.kawasaki.com/en/corp/rd/magazine/179/pdf/n179en04.pdf" },
  { label: "Rolls-Royce live-engine radiography (US 3,992,627, 8 MeV linac) and NIST XCOM: attenuation at 6 MV", url: "https://patents.google.com/patent/US3992627A" },
];

const { M, facts, eec: EEC_AT, tank: TANK_AT, gearbox: BOX_AT } = trent();
const prims = M.prims, views = ["side", "above", "intake"];
const EXPLODE = M.explode(["inlet", "exhaust", "fan-cowl-left", "fan-cowl-right", "reverser-left", "reverser-right", "fan-rotor", "fan-case", "core"], { damping: 26 }, { yaw: 0.7, pitch: 0.45 });
const HANDED = [
  { view: "intake", what: "the controller on the left of the fan case", a: EEC_AT, b: TANK_AT, side: "right", near: { what: "the spinner", at: [-700, 0, 0], than: [6500, 0, 0], behind: "the exhaust plug" }, source: "photographs of bare Trent 900s and the A380 training deck: the controller at 10 o'clock on the engine's left, the oil tank on its right; looking into the intake, the engine's left is on the viewer's right" },
  { view: "above", what: "the controller on the engine's left, the oil tank on its right", a: EEC_AT, b: TANK_AT, side: "below", near: { what: "the controller on the upper half of the case", at: EEC_AT, than: BOX_AT, behind: "the gearbox underneath" }, source: "the same photographs; from above with the intake to the left the engine faces left, so its own left is down" },
  { view: "side", what: "the intake", a: [0, 0, 0], b: [4800, 0, 0], side: "left", near: { what: "the controller on the engine's left", at: EEC_AT, than: TANK_AT, behind: "the oil tank on its right" }, source: "Rolls-Royce's section, air from left to right: with the intake at the left the reader stands on the engine's left" },
];

if (process.argv.includes("--audit")) {
  const hull = (profile) => p.shell({ lathe: { profile } }, 3, "carbon", { open: ["-x", "+x"] });
  A.auditOrExit(prims, {
    shows: [{ what: "the fan", part: "fan-blades", of: ["fan-blades", "fan-disc"], view: "side" }, { what: "the turbines", part: "lp-turbine", of: ["lp-turbine", "ip-turbine", "hp-turbine"], view: "side" }],
    size: { none: "every part is declared outside, because the engine has no closed housing; its length, its fan and its nacelle are checked in the ledger" },
    tone: { none: "the limits come from camera-sized radiographs at 60 to 150 kV, and this is a machine 8.4 metres long at 6 MV, where nickel discs burn out white on real film too" },
    judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
    outside: ["*"], housings: [], envelope: [hull(LINES.outer), hull(LINES.core.filter(([x]) => x > 2400))],
    seated: LEDGER.seated.map((s) => s.pair), ground: ["intermediate-case"],
    view: views, kv: KV, sources: SOURCES, parts: M.parts, handed: HANDED, explode: EXPLODE, ledger: LEDGER, marks: M.marks, mirror: M.mirrored,
    maxEmpty: { side: 0.35, above: 0.35, intake: 0.1 }, cell: 40, solidScale: { cell: 40, hullStep: 20 }, touch: LEDGER.tolerance.touch, sunk: LEDGER.tolerance.sunk,
    detail: { cell: 40, rim: 2 },
    mechanics: { chains: [
      { name: "LP spool", parts: ["fan-blades", "fan-disc", "lp-shaft", "lp-turbine"] },
      { name: "IP spool", parts: ["ip-compressor", "ip-shaft", "ip-turbine"] },
      { name: "HP spool", parts: ["hp-shaft", "hp-compressor", "hp-turbine"] },
      { name: "bearings", parts: ["lp-shaft", "bearings", "intermediate-case"] },
      { name: "accessory drive", parts: ["hp-shaft", "radial-drive", "gearbox", "generator"] },
      { name: "hydraulic pumps", parts: ["gearbox", "hydraulic-pumps"] },
      { name: "fuel pumps", parts: ["gearbox", "fuel-pump"] },
      { name: "oil pump", parts: ["gearbox", "oil-pump"] },
      { name: "starting", parts: ["starter-air", "starter", "gearbox"] },
      { name: "controller power", parts: ["alternator", "gearbox"] },
      { name: "breather", parts: ["breather", "gearbox"] },
      { name: "vane actuation", parts: ["vane-actuation", "ip-compressor-case"] },
      { name: "fan case on the core", parts: ["fan-case", "outlet-guide-vanes", "front-bearing-housing"] },
      { name: "thrust path", parts: ["bearings", "intermediate-case", "mounts"] },
    ] },
    wiring: { min: 60, to: ["eec", "monitoring-unit", "pylon-panels", "generator-feeders", "ignition-units", "sensors", "handling-bleed-valves", "vane-actuation", "hydro-mechanical-unit", "fuel-filter", "hydraulic-pumps", "hydraulic-filters", "oil-tank", "starter-air", "cowl-openers", "igniters", "anti-ice-duct", "inlet", "reverser-left", "reverser-right"] },
  });
}

const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 14);
const TUNE = { even: 1, sharpen: 1, bright: 0.6 };
const span = (q) => Math.max(...(q.size ?? [q.length ?? 0, (q.r ?? 0) * 2])), wall = (q) => Math.max(q.r, q.r2 ?? q.r) - Math.min(q.inner ?? 0, q.inner2 ?? q.inner ?? 0);
const poster = prims.filter((q) => (q.kind === "cone" ? q.length > 9 && (q.skin ? !/reverser/.test(q.part) || q.length > 60 : q.r > 260 && wall(q) > 7) : q.kind === "array" ? !q.step && q.of.length < 3 && q.count <= 60 && Math.max(...q.of.map(span)) > 200 : (q.kind === "box" || q.kind === "tube" || q.kind === "cyl") && span(q) > 420));
const initial = k.render(poster, { view: views[0], kv: KV, fit: fits[views[0]] });
const label = "A 6 MV radiograph of a Rolls-Royce Trent 970 in its A380 inboard nacelle, air flowing left to right: the anti-iced inlet lip, 24 swept fan blades on their titanium disc, the fan case wrapped in looms, pipes, its controller, oil tank and gearbox, 52 outlet guide vanes, the 8-stage and 6-stage compressors, the combustor with 20 burners, the HP, IP and five-stage LP turbines, three shafts on eight bearings, the bleed valves and pipes round the core, the thrust reverser's cascades and actuators, and the nozzle and plug.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });
const pieces = p.pieces(prims);
const live = `
const PRIMS = ${k.packPrims(prims, { digits: 4 })};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, energy: ${JSON.stringify(ENERGY)}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  riso: { paper: "cream", parts: ["combustor", "burners", "hp-turbine"] },
  fig: "Fig 12",
  title: "Rolls-Royce Trent 970",
  hint: "Tap to take apart · drag to turn · ← → MV",
  readout: `6.0 MV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: LEDGER.caption.replace("{metres}", Math.round(facts.fan.metres + facts.core.metres)),
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Rolls-Royce Trent 970: tap to take it apart, drag to turn it, arrow keys change the beam energy, V flips between the side, above and intake views" aria-valuemin="2" aria-valuemax="9" aria-valuenow="6" aria-valuetext="side view at 6 MV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: 6, min: 2, max: 9, step: 0.1, unit: "MV", unitName: "Linac energy in megavolts", views, apart: true }),
});
const file = theme === "print" ? "rolls-royce-trent-970-print.html" : "rolls-royce-trent-970.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Rolls-Royce Trent 970, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${pieces} solids · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources · ${facts.fan.runs + facts.core.runs} runs, ${Math.round(facts.fan.metres + facts.core.metres)} m · svg ${(svg.length / 1e6).toFixed(2)} MB`);
