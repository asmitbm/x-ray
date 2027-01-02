import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { walkman } from "./model.mjs";
import { OUT, JACKS } from "./case.mjs";
import { CAPSTAN, CELLS } from "./chassis.mjs";
import { HOTLINE, BAR } from "./controls.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 720, KV = 75, TUNE = {};
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));

const SOURCES = [
  { label: "Sony, TPS-L2 Service Manual (1979, revised 1980): size and weight, the four exploded views with every part number, and the mounting diagrams of the boards, whose tracks and lead holes were read off for the model", url: "https://freeservicemanuals.info/servicemanuals/download/Sony/tps-l2.pdf" },
  { label: "EEVblog, Original 1979 Sony TPS-L2 Walkman Teardown: twelve photographs of an early unit taken apart. Nine were solved as cameras in one frame, and the parts inside were measured from them (CC BY 2.0)", url: "https://www.flickr.com/photos/eevblog/albums/72157653924562880" },
  { label: "Wikimedia Commons, the same photographs at full size, 3648 × 2736 pixels", url: "https://commons.wikimedia.org/wiki/File:Original_1979_Sony_TPS-L2_Walkman_Teardown_(18477657218).jpg" },
  { label: "ECMA-34, third edition (1976): the dimensioned drawings of the compact cassette, used for the whole cassette and to set the scale of every photograph (hubs 42.5 mm apart, locating holes 28 mm apart)", url: "https://ecma-international.org/wp-content/uploads/ECMA-34_3rd_edition_september_1976.pdf" },
  { label: "Internet Archive, photographs of another TPS-L2 from six sides and with its battery door and lid open, for the outside, the battery contacts and the lid arm", url: "https://archive.org/details/20220223_20220223_0100" },
  { label: "Anna Gerdén, Walkman TPS-L2, for the outside from an angle (CC BY-SA 3.0)", url: "https://commons.wikimedia.org/wiki/File:Walkman_TPS-L2.jpg" },
  { label: "Computer History Museum, catalogue 102624295: 88.9 × 133.4 × 28.6 mm", url: "https://www.computerhistory.org/collections/catalog/102624295" },
];

const { M } = walkman();
const prims = M.prims, views = ["side", "right"];
const EXPLODE = M.explode(["screw", "upper", "side", "strip", "lid", "door", "back", "armSet", "cells", "cassette", "top", "panel", "servo", "main", "slide", "mechanism"], { stagger: 0.085 }, { yaw: 0.72, pitch: -0.3 });
const HANDED = [
  { view: "side", what: "the STOP and EJECT bar", a: [BAR.x1, -5.4, 38.8], b: [OUT.x0, 0, 38.8], side: "right", near: { what: "the cassette lid", at: [0, OUT.y0, 0], than: [0, OUT.y1, 0], behind: "the back with the battery door" }, source: "the photographs of the face: the silver panel with the STOP bar is on the right" },
  { view: "side", what: "the hot line button", a: [HOTLINE.x, HOTLINE.y, 67], b: [HOTLINE.x, HOTLINE.y, 0], side: "above", near: { what: "the playback head", at: [28, -7, -8.7], than: [CAPSTAN[0], 9, CAPSTAN[1]], behind: "the flywheel" }, source: "the same photographs: the orange button is on top, left of the two sockets" },
  { view: "side", what: "the hot line button", a: [HOTLINE.x, HOTLINE.y, 67], b: [JACKS[0][0], JACKS[0][1], 65], side: "left", near: { what: "the playback head", at: [28, -7, -8.7], than: [CAPSTAN[0], 9, CAPSTAN[1]], behind: "the flywheel" }, source: "the photograph of the top: button, two sockets and lamp, from left to right" },
  { view: "side", what: "the plus ends of the two cells", a: [CELLS.x1, CELLS.y, CELLS.z[0]], b: [CELLS.x0, CELLS.y, CELLS.z[0]], side: "right", near: { what: "the cassette lid", at: [0, OUT.y0, 0], than: [0, CELLS.y, CELLS.z[0]], behind: "the cells" }, source: "three photographs with the cells in place, and the plus sign on the battery door of a second player" },
  { view: "right", what: "the cassette lid", a: [0, OUT.y0, 0], b: [0, OUT.y1, 0], side: "left", near: { what: "the STOP bar", at: [BAR.x1, -5.4, 38.8], than: [OUT.x0, 0, 38.8], behind: "the hinge side" }, source: "the photograph of the key side: the face with the lid is on the left, the back on the right" },
];

const THIN_PLASTIC_CLOTH_AND_BARE_BOARDS_THAT_STOP_UNDER_4_PERCENT = ["window", "latch", "ornament", "ribbon", "belts", "fast-pulley", "holder", "main-board", "main-copper", "tone-knob", "padding", "servo-pads", "servo-board", "servo-copper", "jack-board", "jack-copper", "strip", "knobs"];
const SOLID_METAL_SEEN_EDGE_ON = { "gear-plate": ["right"], flywheel: ["right"], cathodes: ["right"] };
const ALLOW = { ...SOLID_METAL_SEEN_EDGE_ON, ...Object.fromEntries(THIN_PLASTIC_CLOTH_AND_BARE_BOARDS_THAT_STOP_UNDER_4_PERCENT.map((id) => [id, true])) };
const LEADS_SOLDERED_THROUGH = { "main-board": ["resistors", "tantalums", "ceramics", "chips", "tone-switch"], "servo-board": ["servo-parts", "servo-chip", "lamp", "trimmer"], "jack-board": ["jack-parts", "jacks", "hotline"], "dc-jack": ["harness"], "bay-metal": ["harness"] };
const SEATED = Object.entries(LEADS_SOLDERED_THROUGH).flatMap(([board, parts]) => parts.map((id) => [id, board]));

if (process.argv.includes("--audit")) {
  const gap = 0.12, B = OUT;
  const ENVELOPE = [p.shell({ top: { outline: [[B.x0 - gap, B.y0 - gap], [B.front + 0.3 + gap, B.y0 - gap], [B.front + 0.3 + gap, B.bevel - gap], [B.hump + gap, B.split - 2 * gap], [B.hump + gap, B.y1 + gap], [B.x0 - gap, B.y1 + gap]], depth: B.z1 - B.z0 + 2 * gap, from: B.z0 - gap, fillet: 0.2, smooth: false } }, 0.3, "plastic")].map((q) => ({ ...q, part: "envelope", label: "envelope" }));
  A.auditOrExit(prims, {
    shows: [{ what: "the reels of the cassette", part: "spindles", of: ["reels", "spindles", "tape"], view: "side" }, { what: "the flywheel", part: "flywheel", of: ["flywheel", "capstan"], view: "side" }, { what: "the two cells", part: "cans", of: ["cans", "cathodes", "anodes"], view: "side" }],
    tone: { views, emptiest: 0.015, reason: "no radiograph of one exists to set the limits by, so they hold the finished figure where it is", right: { emptiest: 0.05, black: 0.2 } },
    judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
    view: views, kv: KV, sources: SOURCES, parts: M.parts, marks: M.marks, envelope: ENVELOPE, housings: [], ground: ["cabinet", "grille"], handed: HANDED, explode: EXPLODE,
    ledger: existsSync(join(HERE, "ledger.json")) ? read("ledger.json") : undefined,
    inventory: existsSync(join(HERE, "inventory.json")) ? read("inventory.json") : undefined,
    outside: ["stop-bar", "keys", "knobs", "tone-knob", "hotline", "latch"], size: [88, 29, 133.5],
    mechanics: { chains: [
      { name: "motor to flywheel", parts: ["armature", "belts", "flywheel", "capstan"] },
      { name: "motor belt round the reverse wheel", parts: ["belts", "reverse"] },
      { name: "play: flywheel to tape", parts: ["flywheel", "belts", "middle", "idler", "takeup", "spindles", "reels", "tape"] },
      { name: "tape end gears", parts: ["middle", "stop-gears"] },
      { name: "fast wind", parts: ["fast-pulley", "fast-gears", "takeup"] },
      { name: "rewind", parts: ["fast-gears", "spindles"] },
      { name: "keys", parts: ["keys", "key-levers", "posts", "plate"] },
      { name: "stop", parts: ["stop-bar", "stop-lever"] },
      { name: "head to slide", parts: ["head", "slide"] },
      { name: "pinch roller to slide", parts: ["roller", "pinch", "slide"] },
      { name: "volume", parts: ["knobs", "volume", "main-board"] },
    ] },
    wiring: { min: 24, to: ["main-solder", "servo-solder", "jack-parts", "motor", "head", "mic", "dc-jack", "bay-metal", "power"] },
    detail: { views, minMedian: 5, maxPlain: 0.2 },
    allow: ALLOW,
    maxEmpty: 0.1,
    seated: SEATED,
    soft: { parts: ["harness", "screened-leads", "belts", "ribbon", "springs"], reason: "insulated wires, rubber belts, the cloth ribbon and the springs bend and stretch" },
    free: ["*"],
    mass: { groups: [{ name: "whole player with two cells and no cassette, Sony's 390 g", not: ["shell", "tape", "reels", "rollers", "fittings"], grams: 390 }], within: 0.2 },
    ...(existsSync(join(HERE, "outline.json")) ? { silhouette: read("outline.json") } : {}),
  });
}

const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 14);
const initial = k.render(prims, { view: views[0], kv: KV, fit: fits[views[0]] });
const label = "An X-ray of the first Sony Walkman, the TPS-L2 of 1979, seen from the front with a cassette in it. The motor stands along the left edge at the top. Two rubber belts lead from it to the large brass flywheel on the right and on to a train of nylon gears that turns the reels. The faint rings are the two packs of tape. Behind them are the main board and the motor control board with their solder joints, capacitors and chips. Two AA cells lie across the bottom. The playback head and the pinch roller sit on a steel slide at the right, and the keys, the STOP bar, the two volume slides and the DC socket are along the right edge.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });

const live = `
const PRIMS = ${k.packPrims(prims)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;

const body = k.plateHtml({
  riso: { paper: "rose", parts: ["tape", "reels"] },
  fig: "Fig 10",
  title: "Sony Walkman TPS-L2",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: "The first Walkman, Sony's TPS-L2 of 1979, seen from the front with a C-60 cassette in it. It is stopped, so the head stands clear of the tape. No X-ray of one could be found, so it was measured on photographs. Nine teardown pictures by EEVblog were solved together as one set, with the distances that every cassette keeps as the ruler. The joints, gears and screws that could be checked mostly lie 0.2 to 0.3 mm from their place in those pictures. The battery compartment was checked on a second player. The tracks and the 290 solder joints were read off the wiring diagrams in Sony's service manual. The outside was fitted to four photographs, to 0.3 mm on average and 1.3 mm at worst, and the cassette follows its standard. Some things are estimated: the inside of the motor, the head, the flywheel and the two cells, the small fittings in the cassette, the levers and openings that other parts hide, the heights of the small parts on the boards, and the path of the wires, which hang loose in the photographs. With two cells the model comes to 350 g. Sony gives 390 g.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Sony Walkman TPS-L2: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the face and side views" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="face view at ${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});

const file = theme === "print" ? "sony-walkman-tps-l2-print.html" : "sony-walkman-tps-l2.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Sony Walkman TPS-L2, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
