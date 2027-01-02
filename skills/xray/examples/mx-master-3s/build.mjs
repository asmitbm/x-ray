import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { beamPrepare, beamHullSdf } from "../../kit/beam.mjs";
import { hullSolidSdf } from "../../kit/solids.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 600, KV = 55;

const SOURCES = [
  { label: "Lumafield, CT scan of a Logitech MX Master 3 (video): two complete sweeps of slices, side to side and bottom to top. The places, sizes and counts inside this figure were measured on them", url: "https://www.youtube.com/shorts/yginT6SGj34" },
  { label: "Logitech, MX Master 3S product page: 124.9 × 84.3 × 51 mm, 141 g, 500 mAh, and the five renders the outline and the part lines are held to", url: "https://www.logitech.com/en-us/shop/p/mx-master-3s" },
  { label: "A 3D scan of the MX Master 3 shell (Printables 1149616, CC BY): the outer surface, corrected round the buttons with the CT and Logitech's renders", url: "https://www.printables.com/model/1149616" },
  { label: "iFixit, MX Master 3S guides (opening, battery, top shell, switches): the order of disassembly, screw lengths, battery label and the 3S main board", url: "https://www.ifixit.com/Device/Logitech_MX_Master_3S" },
  { label: "tomo_naru, repairing the MX Master 3S (note.com): the square-on photograph of the 3S main board that places its parts, and the silent switches", url: "https://note.com/tomo_naru/n/n0280f7c27761" },
  { label: "Bolt, MX Master 3 teardown: the wheel module, the side-button board, the inside of the top shell, the older main board with its printed ruler", url: "https://blog.bolt.io/logitech-mx-master-3-vs-2s/" },
  { label: "Logitech, US 10,726,984 B2 and US 2020/0004346 A1: how the wheel's electropermanent magnet works", url: "https://patents.google.com/patent/US10726984B2/en" },
];

const L = read("layout.json"), SURF = read("surface.json");
const N = SURF.n, [SX0, SY0, SSIZE] = SURF.box, PLATE = 0.62, DESK = -0.1;
const TOPS = Float32Array.from(SURF.top);
const quiet = (g) => {
  const pass = (src, dx, dy) => Float32Array.from(src, (_, q) => { const i = q % N, j = (q - i) / N; let s = 0, w = 0; for (let k = -6; k <= 6; k++) { const a = i + k * dx, b = j + k * dy; if (a < 0 || b < 0 || a >= N || b >= N) continue; const e = Math.exp((-k * k) / 8); s += src[b * N + a] * e; w += e; } return s / w; });
  const broad = pass(pass(g, 1, 0), 0, 1), out = new Float32Array(N * N), near = new Float32Array(25);
  for (let q = 0; q < N * N; q++) { const i = q % N, j = (q - i) / N; let n = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = Math.min(N - 1, Math.max(0, i + a)), v = Math.min(N - 1, Math.max(0, j + b)); near[n++] = g[v * N + u] - broad[v * N + u]; } out[q] = broad[q] + near.slice().sort()[12]; }
  return out;
};
const BOTS = quiet(Float32Array.from(SURF.bottom, (v) => (v < 0.86 ? PLATE : v)));
{
  const solid = Uint8Array.from({ length: N * N }, (_, q) => (SURF.top[q] > SURF.bottom[q] && TOPS[q] > BOTS[q] ? 1 : 0)), rim = [], cell = SSIZE / N;
  for (let q = N; q < N * N - N; q++) if (solid[q] && !(solid[q - 1] && solid[q + 1] && solid[q - N] && solid[q + N])) rim.push([q % N, Math.floor(q / N), (TOPS[q] + BOTS[q]) / 2]);
  for (let q = 0; q < N * N; q++) { if (solid[q]) continue; const i = q % N, j = Math.floor(q / N); let near = Infinity, sum = 0, weight = 0; for (const [a, b, m] of rim) { const d = (a - i) ** 2 + (b - j) ** 2, w = 1 / (d * d); if (d < near) near = d; sum += m * w; weight += w; } const d = Math.sqrt(near) * cell, fall = d < 0.5 ? 2 * d : 1 + 9 * (d - 0.5); TOPS[q] = sum / weight - fall; BOTS[q] = sum / weight + fall; }
}
const sample = (g, x, y) => {
  const fx = Math.max(0, Math.min(N - 1.001, ((x - SX0) / SSIZE) * N - 0.5)), fy = Math.max(0, Math.min(N - 1.001, ((y - SY0) / SSIZE) * N - 0.5));
  const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
  return g[y0 * N + x0] * (1 - tx) * (1 - ty) + g[y0 * N + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * N + x0] * (1 - tx) * ty + g[(y0 + 1) * N + x0 + 1] * tx * ty;
};
const topZ = (x, y) => sample(TOPS, x, y), botZ = (x, y) => sample(BOTS, x, y);
const steep = (f, x, y) => Math.hypot(1, f(x + 0.6, y) - f(x - 0.6, y) === 0 ? 0 : (f(x + 0.6, y) - f(x - 0.6, y)) / 1.2, (f(x, y + 0.6) - f(x, y - 0.6)) / 1.2);
const inPoly = (poly, x, y) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit; } return hit; };
const LIP = new Float32Array(N * N), RIM = new Float32Array(N * N);
{
  const high = TOPS.slice(), low = BOTS.slice(), ease = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const within = (poly, x, y) => [[0, 0], [0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].some(([a, b]) => inPoly(poly, x + a, y + b));
  const rise = ({ c, x: [x0, x1], y: [y0, y1] }, x, y) => { const a = Math.max(x0, Math.min(x1, x)), b = Math.max(y0, Math.min(y1, y)); return c[0] + c[1] * a + c[2] * b + c[3] * a * b + c[4] * a * a + c[5] * b * b; };
  for (let q = 0; q < N * N; q++) {
    const x = SX0 + (((q % N) + 0.5) * SSIZE) / N, y = SY0 + ((Math.floor(q / N) + 0.5) * SSIZE) / N, side = ease(-x, 8, 16) * ease(y, 23, 35), nose = ease(y, 44, 57), west = ease(-x, -3, 4);
    const lift = within(L.leftButton, x, y) ? rise(L.lift.left, x, y) : within(L.rightButton, x, y) ? rise(L.lift.right, x, y) : 0;
    TOPS[q] = sample(high, x + 0.42 * side, y - 0.65 * nose) + lift; LIP[q] = sample(low, x + 0.42 * side, y - 0.65 * nose) + lift;
    BOTS[q] = sample(low, x + 0.35 * side, y - 0.4 * nose * west); RIM[q] = sample(high, x + 0.35 * side, y - 0.4 * nose * west);
  }
}

const WALL = { palm: 3.1, spine: 2.3, side: 2.0, pad: 1.9, thumb: 1.15, bezel: 3.0, base: 2.0, skin: 1.7, pocket: 1.0 }, CELL_MM = SSIZE / N;
const inside = ([x0, x1, y0, y1], x, y) => x > x0 && x < x1 && y > y0 && y < y1, OTHER = Uint8Array.from({ length: N * N }, (_, q) => { const x = SX0 + ((q % N) + 0.5) * CELL_MM, y = SY0 + (Math.floor(q / N) + 0.5) * CELL_MM; return inside(L.slot, x, y) || inside(L.modeHole, x, y) || inPoly(L.leftButton, x, y) || inPoly(L.rightButton, x, y) ? 1 : 0; });
const parallel = (g, wallOf, side, skip = null) => {
  const out = new Float32Array(N * N), reach = Math.ceil(WALL.palm / CELL_MM);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const w = wallOf(SX0 + (i + 0.5) * CELL_MM, SY0 + (j + 0.5) * CELL_MM); let best = Infinity;
    for (let b = -reach; b <= reach; b++) for (let a = -reach; a <= reach; a++) { const d = (a * a + b * b) * CELL_MM * CELL_MM; if (d > w * w || i + a < 0 || j + b < 0 || i + a >= N || j + b >= N || (skip && skip[(j + b) * N + i + a])) continue; best = Math.min(best, side * g[(j + b) * N + i + a] - Math.sqrt(w * w - d)); }
    out[j * N + i] = Number.isFinite(best) ? side * best : g[j * N + i] - side * w;
  }
  return out;
};
const thick = (x, y) => (x < -13 && y > -20.8 && y < -6 && !(x < -22.5) && !inPoly(L.thumbPlan, x, y) ? WALL.bezel : x < -22.5 && y > -15.3 && y < -7.7 ? WALL.pad : inPoly(L.thumbPlan, x, y) ? WALL.thumb : x < -14 && y > -20.5 && y < 12.5 ? WALL.side + (WALL.palm - WALL.side) * Math.max(0, Math.min(1, (x + 16.4) / 2.4)) : x > 2.4 && x < 16.5 && y > 12.8 ? WALL.spine : WALL.palm);
const ROOF = parallel(TOPS, thick, 1, OTHER), GROUND = parallel(BOTS, (x) => (x < -29 ? 1.1 + (WALL.base - 1.1) * Math.max(0, (x + 32) / 3) : WALL.base), -1);
const floorZ = (x, y) => sample(GROUND, x, y);
const lowest = (f, x, y, r) => Math.min(...[[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => f(x + a, y + b)));
const under = (x, y, wall) => topZ(x, y) - wall * Math.hypot(1, (topZ(x + 0.6, y) - topZ(x - 0.6, y)) / 1.2, (topZ(x, y + 0.6) - topZ(x, y - 0.6)) / 1.2);
const shoulder = (y) => (y < -16 ? 38 : y < -9.2 ? 31.8 - 0.3506 * y : Math.min(44.73 - 0.3506 * y, 41.61 + (y + 7.29) / 0.3506));
const lid = { palm: [], over: [], under: [] }, POCKET = [2.4, 15.6, 48.6, 58.9], FLANK = [33.7, 46, 21.4, 53];
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const q = j * N + i, x = SX0 + (i + 0.5) * CELL_MM, y = SY0 + (j + 0.5) * CELL_MM, t = TOPS[q], b = BOTS[q], r = RIM[q], covered = [[0.24, 0], [-0.24, 0], [0, 0.24], [0, -0.24]].some(([a, b]) => inPoly(L.topPlan, x + a, y + b));
  const open = inside(L.slot, x, y) || inside(L.modeHole, x, y), lo = b + 2.6, hi = t - 3.2, seam = lo <= hi ? Math.min(hi, Math.max(lo, 5.6)) : (t + b) / 2;
  const gap = seam - (x > 36 ? 0.15 : 0), high = GROUND[q] + 0.02, front = y > 6 && x > -20;
  lid.over.push(+Math.min(r < b ? r : covered ? gap : front ? r - 4.4 : Math.min(gap, r), x < -28.8 ? high : inside([0.8, 17.2, 47.6, 55.4], x, y) ? 10.75 : 99).toFixed(2));
    const step = seam + (x > 36 || (x > -23 && y > 12) ? 0.6 : 0.2), flank = x < -12.5 && y > -24 && y < 11.6 && t > 22, edge = Math.max(step, flank ? Math.max(shoulder(y), x > -16.9 && y > -12.6 && y < -5 ? 41.4 : 0) : 0), keep = Math.max(ROOF[q], edge);
  lid.under.push(+(t < b ? seam : Math.max(edge, Math.min(ROOF[q], 14))).toFixed(2));
  lid.palm.push(+(open || keep < t - 0.05 || t < b ? keep : t + 20).toFixed(2));
}

const along = (line, y) => { if (y < line[0][1] || y > line.at(-1)[1]) return null; const i = Math.max(1, line.findIndex(([, b]) => b >= y)), [[x0, y0], [x1, y1]] = [line[i - 1], line[i]]; return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0 || 1); };
const CARRY = { top: Array.from(TOPS), bottom: Array.from(BOTS), rest: Array.from(TOPS), under: lid.palm.slice() };
for (let j = 0; j < N; j++) {
  const y = SY0 + (j + 0.5) * CELL_MM, column = (x) => (x - SX0) / CELL_MM - 0.5, right = along(L.flankTop, y), low = along(L.flank, y), left = along(L.shoulderLine, y), rest = along(L.restLine, y);
  if (right !== null && y > L.flankTop[0][1] + 1.2) { const last = Math.floor(column(right - 0.35)); for (let i = last + 1; i < Math.min(N, last + 14); i++) { const q = j * N + i, from = j * N + last; CARRY.top[q] = CARRY.top[from] - 0.8 * (i - last) * CELL_MM; for (const key of ["palm", "under"]) lid[key][q] = lid[key][from]; } }
  if (low !== null && y > L.flank[0][1] + 1.2) { const last = Math.floor(column(low - 0.35)); for (let i = last + 1; i < Math.min(N, last + 14); i++) { const q = j * N + i, from = j * N + last; CARRY.bottom[q] = CARRY.bottom[from]; lid.over[q] = lid.over[from]; } }
  if (rest !== null) { const last = Math.floor(column(rest)); for (let i = last + 1; i < Math.min(N, last + 40); i++) { const q = j * N + i, from = j * N + last, rise = 1.3 * (i - last) * CELL_MM; CARRY.rest[q] = CARRY.rest[from] + rise; CARRY.under[q] = CARRY.under[from] + rise; } }
  if (left !== null) { const first = Math.ceil(column(left + 0.12)); for (let i = first - 1; i > Math.max(0, first - 40); i--) { const q = j * N + i, from = j * N + first; CARRY.top[q] = CARRY.top[from] - 0.3 * (first - i) * CELL_MM; lid.palm[q] = lid.palm[from]; lid.under[q] = lid.under[from]; } }
}

const M = new p.Model(), LIFT = 40;
const asmUnder = M.assembly("underside", "Feet and case screws, which come out first", [0, 0, -1.1 * LIFT]);
const asmTop = M.assembly("top-shell", "Top shell with everything screwed to its underside: click buttons, mode board, thumb-wheel module and gesture button", [0, 0, 4.7 * LIFT]);
const asmBattery = M.assembly("battery", "Battery in its tray", [0, 0, 2.9 * LIFT]);
const asmLeft = M.assembly("left-switch", "Left switch board on its two posts, which overlaps the wheel module and comes off before it", [0, 0, 2.38 * LIFT]);
const asmWheel = M.assembly("wheel", "Scroll-wheel module with its encoder board, ribbon cable and coil lead", [0, 0, 1.75 * LIFT]);
const asmBoard = M.assembly("board", "Main board", [0, 0, 0.85 * LIFT]);
const asmBase = M.assembly("lower-case", "Lower case", [0, 0, 0]);

const P = {
  feet: M.part("feet", "Feet: four PTFE pads stuck to the base", "ptfe", asmUnder),
  caseScrews: M.part("case-screws", "Case screws: five Phillips, 4.3 mm, under the feet, and one Torx T5, 4.2 mm, in the nose", "steel", asmUnder),
  topShell: M.part("top-shell", "Top shell: palm and thumb rest with a rubber skin, 3.1 mm thick over the palm and 1.2 mm where the thumb presses, with ribs, screw posts and an inner shelf under the buttons", "plastic", asmTop),
  buttons: M.part("click-buttons", "Left and right buttons: two skins, each with a long arm that runs back under the palm and bends when you click", "plastic", asmTop),
  clickScrews: M.part("click-screws", "Click-button screws: three, 3.1 mm, with 5 mm heads", "steel", asmTop),
  clickSprings: M.part("click-springs", "Button springs: two small torsion springs, one under each button, that hold it on its switch", "steel", asmTop),
  modeButton: M.part("mode-button", "Scroll-mode button: sits behind the wheel, on its own lever", "plastic", asmTop),
  modeScrew: M.part("mode-screws", "Mode-board screws: three, 3.5 mm, and one, 3.1 mm, for the button's lever", "steel", asmTop),
  modeBoard: M.part("mode-board", "Mode board: a T-shaped board under the palm with the scroll-mode switch and the battery lights", "pcb", asmTop),
  modeSwitch: M.part("mode-switch", "Scroll-mode switch: a 5 mm tactile switch", "steel", asmTop),
  modeSockets: M.part("mode-sockets", "Mode-board ribbon sockets: two, on its underside, with forked contacts 0.5 mm apart", "plastic", asmTop),
  mainRibbon: M.part("main-ribbon", "Main ribbon cable: 14 conductors from the mode board to the main board, folded twice over the battery", "polyester", asmTop),
  sideRibbon: M.part("side-ribbon", "Side ribbon cable: mode board to side board", "polyester", asmTop),
  lightPipe: M.part("light-pipe", "Light pipe: a clear bar that carries the battery light from the mode board to the slit behind the thumb wheel", "polycarbonate", asmTop),
  lightScrews: M.part("light-screws", "Light-pipe screws: 3.5 mm and 3.4 mm", "steel", asmTop),
  thumbFrame: M.part("thumb-frame", "Thumb-wheel frame: the bracket that carries the thumb wheel, the side board and the side buttons", "plastic", asmTop),
  thumbScrews: M.part("thumb-screws", "Thumb-frame screws: two, 3.5 mm, into the top shell", "steel", asmTop),
  sideScrews: M.part("side-screws", "Side-module screws: seven, 3.5 mm, five of them lying on their side", "steel", asmTop),
  thumbWheel: M.part("thumb-wheel", "Thumb wheel: two rims with 35 ribs each, a metal skin on a plastic core", "aluminium", asmTop),
  thumbMagnet: M.part("thumb-magnet", "Thumb-wheel magnet: a 6 mm cylinder whose turning field the sensor beside it reads", "magnet", asmTop),
  shieldSpring: M.part("shield-spring", "Static shield: a curved copper sheet under the thumb wheel, soldered to the side board", "copper", asmTop),
  sideBoard: M.part("side-board", "Side board: stands on edge behind the thumb wheel with the magnet sensor and a ribbon socket", "pcb", asmTop),
  sideSwitches: M.part("side-switches", "Back and forward switches: two 4 mm tactile switches on the side board", "steel", asmTop),
  sideButtons: M.part("side-buttons", "Back and forward buttons: two hollow plastic caps on their spring levers", "plastic", asmTop),
  gestureFrame: M.part("gesture-frame", "Gesture-button bracket under the thumb rest", "plastic", asmTop),
  gestureBoard: M.part("gesture-board", "Gesture board: tilted 11°, hung from the thumb rest", "pcb", asmTop),
  gestureSwitch: M.part("gesture-switch", "Gesture switch: the thumb rest itself bends to press it", "steel", asmTop),
  gestureClip: M.part("gesture-clip", "Gesture spring: a flat steel plate held by one screw", "steel", asmTop),
  gestureScrews: M.part("gesture-screws", "Gesture screws: three, 3.5 mm, for the bracket, two for the board and one for the spring", "steel", asmTop),
  gestureLead: M.part("gesture-lead", "Gesture lead: three wires up to the side board", "copper", asmTop),
  cell: M.part("cell", "Battery cell: Synergy AHB572535, 3.7 V, 500 mAh, marked 1ICP6/25/35", "cell", asmBattery),
  cellBoard: M.part("cell-board", "Battery protection board: folded over the end of the cell", "pcb", asmBattery),
  cellLead: M.part("cell-lead", "Battery lead: three wires and their plug", "copper", asmBattery),
  tray: M.part("tray", "Battery tray: stands the cell above the main board on three arms", "plastic", asmBattery),
  trayScrews: M.part("tray-screws", "Tray screws: two, 3.5 mm", "steel", asmBattery),
  wheel: M.part("wheel", "Scroll wheel: a turned steel ring, 25 mm across and 7.5 mm wide, with 94 notches in each of two bands", "steel", asmWheel),
  teeth: M.part("wheel-teeth", "Ratchet ring: 24 iron teeth inside the wheel, one for each click", "steel", asmWheel),
  hub: M.part("wheel-hub", "Wheel hub: a thin web, a plastic carrier and a 1 mm steel axle", "steel", asmWheel),
  hubMagnet: M.part("hub-magnet", "Encoder magnet: a ring magnet on the hub", "magnet", asmWheel),
  poles: M.part("poles", "Pole plates: two iron plates with four teeth each, facing the ratchet ring", "steel", asmWheel),
  bar: M.part("bar-magnet", "Permanent magnet: a neodymium bar that never changes", "magnet", asmWheel),
  alnico: M.part("alnico", "Switchable magnet: an alnico bar. A 25 V pulse flips it, and the ratchet grips or lets go", "steel", asmWheel),
  windings: M.part("windings", "Two windings round the alnico bar", "copper", asmWheel),
  holder: M.part("wheel-frame", "Wheel frame: cradle, cheeks and the front arm that hinges on two screws so the wheel can click", "plastic", asmWheel),
  wheelScrews: M.part("wheel-screws", "Wheel-frame screws: two, through the board into the base", "steel", asmWheel),
  coilPlug: M.part("coil-plug", "Coil plug: four pins, three wires, and the copper contact that earths the wheel", "brass", asmWheel),
  coilLead: M.part("coil-lead", "Coil lead: three wires to the main board, once round the ferrite ring", "copper", asmWheel),
  ferrite: M.part("ferrite", "Ferrite ring: stops radio noise from the coil pulse", "ferrite", asmWheel),
  encoder: M.part("encoder-board", "Encoder board: stands beside the wheel with a magnetic angle sensor on the axle's line", "pcb", asmWheel),
  encoderScrew: M.part("encoder-screw", "Encoder-board screw", "steel", asmWheel),
  encoderRibbon: M.part("encoder-ribbon", "Encoder ribbon cable to the main board", "polyester", asmWheel),
  board: M.part("main-board", "Main board M-R0077: 1 mm thick, with its antenna under the printed ruler", "pcb", asmBoard),
  mcu: M.part("mcu", "Processor and radio: Nordic nRF52832", "silicon", asmBoard),
  chips: M.part("chips", "Other chips and transistors: shift register, regulators, coil drivers and a BCP53 power transistor", "plastic", asmBoard),
  passives: M.part("passives", "Resistors, capacitors and solder pads: about 300, the top side placed from a photograph of this board, the underside from the CT", "solder", asmBoard),
  tank: M.part("tank-capacitor", "Tank capacitor: 180 µF, 8 mm across. It stores the pulse that switches the wheel", "aluminium", asmBoard),
  choke: M.part("inductor", "Boost inductor: 10 µH, for the 25 V supply", "ferrite", asmBoard),
  sockets: M.part("sockets", "Board connectors: battery, coil and two ribbon sockets", "plastic", asmBoard),
  sensor: M.part("sensor", "Darkfield sensor: a 16-pin package set into a slot in the board", "copper", asmBoard),
  lens: M.part("sensor-lens", "Sensor lens: clear plastic with ribs that keep stray light and dust out", "polycarbonate", asmBoard),
  usb: M.part("usb-c", "USB-C socket under the front of the board", "steel", asmBoard),
  middle: M.part("middle-switch", "Middle-click switch: the whole wheel module rocks onto it", "steel", asmBoard),
  underSwitches: M.part("under-switches", "Power switch and Easy-Switch: under the board, with three channel lights", "steel", asmBoard),
  rightSwitch: M.part("right-switch", "Right main switch, the silent type: a soft pad inside takes the click out", "copper", asmBoard),
  boardScrews: M.part("board-screws", "Main-board screws: three, 3.5 mm", "steel", asmBoard),
  strip: M.part("left-board", "Left switch board: stands 7 mm higher on its own two posts", "pcb", asmLeft),
  leftSwitch: M.part("left-switch", "Left main switch, the same silent type", "copper", asmLeft),
  stripLead: M.part("left-lead", "Left switch lead: two wires from the left switch board to the main board", "copper", asmLeft),
  stripScrews: M.part("left-screws", "Left-board screws: two, 3.5 mm", "steel", asmLeft),
  lowerCase: M.part("lower-case", "Lower case: base, nose and left wing, with ribs that carry the board and a deep tube for the rear screw", "plastic", asmBase),
  slider: M.part("slider", "Power slider", "plastic", asmBase),
  easy: M.part("easy-switch", "Easy-Switch button: on its coil of plastic springs, with three light guides", "plastic", asmBase),
};

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], DOWN = [0, 0, -1];
const add = (prim, part) => M.add(prim, part), many = (list, part) => M.many(list, part);
const box = (part, x0, x1, y0, y1, z0, z1, material = "plastic", extra = {}) => add(p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], material, extra), part);
const plate = (part, points, z0, z1, material = "plastic", extra = {}) => add(p.outline(points, z1 - z0, material, { view: "top", z: (z0 + z1) / 2, smooth: false, ...extra }), part);
const slab = (part, points, x0, x1, material = "plastic", extra = {}) => add(p.outline((Array.isArray(points[0][0]) ? points : [points]).map((loop) => loop.map(([y, z]) => [y, -z])), x1 - x0, material, { view: "front", z: (x0 + x1) / 2, smooth: false, ...extra }), part);
const rod = (part, at, axis, r, length, material = "plastic", extra = {}) => add(p.cyl(at, axis, r, length, material, extra), part);
const tube = (part, at, axis, r, inner, length, material = "plastic", extra = {}) => add(p.tube(at, axis, r, inner, length, material, extra), part);
const post = (part, x, y, r, bore, z0, z1, material = "plastic") => tube(part, [x, y, (z0 + z1) / 2], "z", r, bore, z1 - z0, material);
const rib = (part, x0, y0, x1, y1, thick, z0, z1, material = "plastic", extra = {}) => { const l = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / l, (y1 - y0) / l, 0]; add(p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [l, thick, z1 - z0], material, { u, v: [-u[1], u[0], 0], ...extra }), part); };
const ribUp = (part, x0, y0, x1, y1, thick, z0, wall = 0) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(l / 2.4)), at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; for (let i = 0; i < n; i++) { const a = at(i / n), b = at((i + 1) / n), z1 = (wall ? Math.min(under(...a, wall), under(...b, wall)) : Math.min(roof(...a, z0), roof(...b, z0), roof(...at((i + 0.5) / n), z0))) + 0.15; if (z1 - z0 > 0.5) rib(part, ...a, ...b, thick, z0, z1); } };
const rail = (part, path, width, d0, d1, f = topZ, lap = 0.12) => path.slice(1).forEach((b, i) => {
  const a = path[i], A = [...a, f(...a)], B = [...b, f(...b)], l = Math.hypot(...B.map((c, q) => c - A[q])), u = B.map((c, q) => (c - A[q]) / l), v = unit([-u[1], u[0], 0]), w = crossed(u, v);
  add(p.box(A.map((c, q) => (c + B[q]) / 2 - (w[q] * (d0 + d1)) / 2), [l + lap, width, d1 - d0], "plastic", { u, v }), part);
});
const fine = (x0, y0, x1, y1, step = 4) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); };
const loop = (cx, cy, w, h, r) => p.roundPolygon([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]], r);
const ring = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r]);
const postUp = (part, x, y, r, bore, z0) => { const z1 = Math.min(...[[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => roof(x + a, y + b, z0))) + 0.2; if (z1 - z0 > 0.3) post(part, x, y, r, bore, z0, z1); };
const COUNT = { screws: 0, notches: 94, teeth: 24, thumbRibs: 35, contacts: 14, underPads: L.underDots.length, underJoints: L.underTerms.length };
const bolt = (part, at, dir, length, { R = 1.97, H = 0.65, r = 0.74, drive = "phillips" } = {}) => ++COUNT.screws && many(p.screw(at.map((v, i) => v + dir[i] * H), dir, { headR: R, headH: H, shankR: r, length: length - H, pitch: 0.58, drive }), part);
const lead = (part, points, r = 0.17, jacket = 0.42, extra = {}) => add(p.wire(points, r, "copper", { sheath: { r: jacket, material: "pvc" }, smooth: true, tension: 0.5, ...extra }), part);
const joint = (part, x, y, z, w, d, h = 0.18) => box(part, x - w / 2, x + w / 2, y - d / 2, y + d / 2, z, z + h, "solder", { r: 0.08, density: 0.6 });

const unit = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, crossed = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const plane = (part, [x0, x1], [y0, z0], [y1, z1], t, sx = 0, material = "plastic", extra = {}) => {
  const sy = (z1 - z0) / (y1 - y0), n = unit([-sx, -sy, 1]), v = unit([0, 1, sy]);
  add(p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2].map((c, i) => c - (n[i] * t) / 2), [(x1 - x0) * Math.hypot(1, sx), Math.hypot(y1 - y0, z1 - z0), t], material, { u: crossed(v, n), v, ...extra }), part);
};
const lean = (part, [x0, z0], [x1, z1], y0, y1, t, material = "plastic", extra = {}) => { const u = unit([x1 - x0, 0, z1 - z0]); add(p.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.hypot(x1 - x0, z1 - z0), Math.abs(y1 - y0), t], material, { u, v: Y, ...extra }), part); };
const across = (part, points, y0, y1, material = "plastic", extra = {}) => add(p.outline((Array.isArray(points[0][0]) ? points : [points]).map((l) => l.map(([x, z]) => [x, -z])), y1 - y0, material, { view: "side", z: (y0 + y1) / 2, smooth: false, ...extra }), part);
const chain = (part, xs, points, t, sx) => points.slice(1).forEach((b, i) => plane(part, xs, points[i], b, t, sx));
const spline = (pts, step = 0.8) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]], m = Math.max(1, Math.ceil(Math.hypot(...b.map((v, k) => c[k] - v)) / step)); for (let k = 0; k < m; k++) { const s = k / m; out.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * s + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * s * s + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * s ** 3))); } } out.push(pts.at(-1)); return out; };
const twist = (path, count, r, pitch, phase = 0) => { const out = Array.from({ length: count }, () => []); let side = null, run = 0; path.forEach((q, i) => { const go = unit((path[i + 1] ?? q).map((v, k) => v - (path[i - 1] ?? q)[k])), guess = side ?? (Math.abs(go[2]) < 0.8 ? Z : X), along = guess.reduce((s, v, k) => s + v * go[k], 0); side = unit(guess.map((v, k) => v - along * go[k])); const other = crossed(go, side); if (i) run += Math.hypot(...q.map((v, k) => v - path[i - 1][k])); for (let n = 0; n < count; n++) { const w = (run / pitch + n / count) * Math.PI * 2 + phase; out[n].push(q.map((v, k) => v + side[k] * Math.cos(w) * r + other[k] * Math.sin(w) * r)); } }); return out; };
const local = (part, at, ex, ey) => {
  const ez = crossed(ex, ey), q = (a, b, c) => at.map((v, i) => v + ex[i] * a + ey[i] * b + ez[i] * c);
  return { ez, q, bit: (a0, a1, b0, b1, c0, c1, material = "plastic", extra = {}) => add(p.box(q((a0 + a1) / 2, (b0 + b1) / 2, (c0 + c1) / 2), [Math.abs(a1 - a0), Math.abs(b1 - b0), Math.abs(c1 - c0)], material, { u: ex, v: ey, ...extra }), part), disc: (a, b, c, r, h, material, extra = {}) => add(p.cyl(q(a, b, c), ez, r, h, material, extra), part) };
};
const tactile = (part, at, ex, ey) => {
  const { ez, q, bit, disc } = local(part, at, ex, ey), ring4 = (o, w, i, c0, c1) => { for (const s of [-1, 1]) { bit(-o, o, s * i, s * w, c0, c1, "steel"); bit(s * i, s * o, -i, i, c0, c1, "steel"); } };
  bit(-2.5, 2.5, -2.5, 2.5, 0.05, 1.05, "plastic", { density: 1.2 });
  for (const a of [-1, 1]) { for (const b of [-1, 1]) { bit(a * 2, a * 3.85, b * 1.35, b * 2.45, 0, 0.3, "brass"); bit(a * 1.2, a * 2.6, b * 1.6, b * 2.2, 0.3, 0.62, "brass"); } bit(-0.65, 0.65, a * 2.35, a * 2.85, 0.05, 1.1, "steel"); bit(a * 1.35, a * 2.2, -0.75, 0.75, 0.42, 0.68, "brass"); }
  disc(0, 0, 0.58, 0.8, 0.26, "brass"); add(p.cone(q(0, 0, 1.08), ez, [1.95, 1.1], 0.36, "steel", { inner: 1.8, inner2: 0.95 }), part); disc(0, 0, 1.26, 1.1, 0.14, "steel");
  ring4(2.6, 2.8, 2, 1.05, 1.27); ring4(2.2, 2.2, 1.7, 1.27, 1.5); ring4(1.8, 1.8, 1.15, 1.5, 1.7); disc(0, 0, 1.6, 1.1, 0.54, "steel", { density: 0.8 });
};
const ffc = (part, at, ex, ey, n, key = [-1.1, 2.4], first = -1) => {
  const { bit } = local(part, at, ex, ey), end = (n - 1) * 0.25;
  for (let i = 0; i < n; i++) { const b = (i - (n - 1) / 2) * 0.5, s = i % 2 ? first : -first, put = (a0, a1, c0, c1) => bit(a0, a1, b - 0.11, b + 0.11, c0, c1, "brass"); put(-0.95, -0.55, 1.2, 3.95); put(0.45, 0.9, 1.2, 3.95); put(-0.95, 0.9, 0.5, 1.2); put(s * 0.7, s * 2.05, 0, 0.42); bit(s * 0.85, s * 2.05, b - 0.24, b + 0.24, 0, 0.3, "solder", { density: 0.7 }); }
  for (const s of [-1, 1]) { const b = s * (end + 0.75); bit(-1.1, 1.1, b, b + s * 0.35, 0.3, 3.3, "brass", { density: 0.8 }); for (const a of [-1, 1]) { bit(a * 0.78, a * 1.1, b + s * 0.35, b + s * 1.3, 0.3, 3.3, "brass", { density: 0.8 }); bit(a * 0.8, a * 2.05, b - s * 0.1, b + s * 0.75, 0, 0.4, "brass"); } bit(-0.85, 0.85, b + s * 0.05, b + s * 0.3, 0, 0.32, "brass"); }
  bit(-1.3, 1.3, -end - 1.4, end + 1.4, 0.25, 4.05, "plastic", { density: 1.35, hollow: 0.3 }); bit(key[0], key[1], -end - 0.85, end + 0.85, 4.0, 5.3, "plastic", { density: 1.2, hollow: 0.45 }); for (const s of [-1, 1]) bit(-1, 1.05, s * (end + 0.8), s * (end + 3.1), 4.02, 5.28, "plastic", { density: 1.2 });
};
const skin = { box: SURF.box, n: N, top: Array.from(TOPS), bottom: Array.from(BOTS), fillet: 0.3 };
const away = (outline, { box: [ox, oy], n }) => {
  const loops = Array.isArray(outline[0][0]) ? outline : [outline], out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ox + (i + 0.5) * CELL_MM, y = oy + (j + 0.5) * CELL_MM; let within = false, near = 1e9;
    for (const l of loops) for (let a = 0, b = l.length - 1; a < l.length; b = a++) {
      const [x0, y0] = l[b], [x1, y1] = l[a], ex = x1 - x0, ey = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * ex + (y - y0) * ey) / (ex * ex + ey * ey || 1))), d = (x - x0 - ex * t) ** 2 + (y - y0 - ey * t) ** 2;
      if (d < near) near = d; if (y0 > y !== y1 > y && x < (ex * (y - y0)) / ey + x0) within = !within;
    }
    out[j * n + i] = within ? 0 : Math.sqrt(near);
  }
  return out;
};
const box4 = ([x0, x1, y0, y1]) => [[1, 0, x0], [-1, 0, -x1], [0, 1, y0], [0, -1, -y1]], loopsOf = (outline) => (Array.isArray(outline[0][0]) ? outline : [outline]);
const clip = (outline, planes) => loopsOf(outline).map((loop) => planes.reduce((points, [a, b, c]) => points.flatMap((q, i) => { const prev = points[(i + points.length - 1) % points.length], here = a * q[0] + b * q[1] - c, was = a * prev[0] + b * prev[1] - c, t = was / (was - here || 1), edge = [prev[0] + (q[0] - prev[0]) * t, prev[1] + (q[1] - prev[1]) * t]; return here >= 0 === was >= 0 ? (here >= 0 ? [q] : []) : here >= 0 ? [edge, q] : [edge]; }), loop)).filter((loop) => loop.length > 2);
const without = (outline, areas) => [...loopsOf(outline), ...areas.flatMap((planes) => clip(outline, planes))];
const trimmed = (surface, outline, wall = 0, area = null, ease = 0.05) => {
  const plan = area ? clip(outline, area.map(([a, b, c]) => [a, b, c - ease * Math.hypot(a, b)])) : outline;
  let field = surface, zone = [-42.4, 42.4, -62.4, 62.4];
  if (area) {
    const flat = plan.flat(), low = [0, 1].map((k) => Math.min(...flat.map((q) => q[k])) - 1.6), high = [0, 1].map((k) => Math.max(...flat.map((q) => q[k])) + 1.6), n = Math.ceil(Math.max(high[0] - low[0], high[1] - low[1]) / CELL_MM), i0 = Math.min(N - n, Math.max(0, Math.floor((low[0] - SX0) / CELL_MM))), j0 = Math.min(N - n, Math.max(0, Math.floor((low[1] - SY0) / CELL_MM)));
    zone = [low[0], high[0], low[1], high[1]];
    const part = (a) => (a ? Array.from({ length: n * n }, (_, q) => a[(j0 + Math.floor(q / n)) * N + i0 + (q % n)]) : a);
    field = { ...surface, box: [SX0 + i0 * CELL_MM, SY0 + j0 * CELL_MM, n * CELL_MM, n * CELL_MM], n, top: part(surface.top), bottom: part(surface.bottom), capTop: part(surface.capTop), capBottom: part(surface.capBottom) };
  }
  if (!wall) {
    const gap = away(plan, field), hi = field.top.reduce((a, b) => Math.max(a, b)), lo = field.bottom.reduce((a, b) => Math.min(a, b)), open = (v, i, way) => (gap[i] > 0.9 && inside(zone, field.box[0] + ((i % field.n) + 0.5) * CELL_MM, field.box[1] + (Math.floor(i / field.n) + 0.5) * CELL_MM) ? (way > 0 ? hi : lo) : v);
    field = { ...field, top: field.top.map((v, i) => open(v, i, 1)), bottom: field.bottom.map((v, i) => open(v, i, -1)) };
  }
  for (const key of ["top", "bottom", "capTop", "capBottom"]) if (!field[key]) delete field[key];
  return p.shell({ surface: field, top: { outline: plan, depth: 51.4, from: 0, trim: true, smooth: false } }, wall, "plastic");
};
const PALM_PLAN = [L.palmPlan.map(([x, y]) => (y < -25 ? [x * 0.9945, (y + 25) * 0.9945 - 25] : [x, y])), ...[L.slot, L.modeHole].map(([x0, x1, y0, y1]) => p.roundPolygon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0.8))];
const SPINE = [[1, 0, 2.2], [-1, 0, -16.7], [0, 1, 18.35]], BLOCK = box4([-23, -18.4, 11.6, 24]);
const PALM = { ...skin, top: CARRY.top, bottom: undefined, capBottom: lid.under }, FULL = { ...skin, top: CARRY.top, bottom: lid.palm }, BASE = { ...skin, top: undefined, capTop: lid.over, bottom: CARRY.bottom };
const facing = CARRY.top.map((t, q) => { const i = q % N, j = (q - i) / N, at = (a, b) => CARRY.top[Math.max(0, Math.min(N - 1, j + b)) * N + Math.max(0, Math.min(N - 1, i + a))]; return +(t - WALL.palm * Math.hypot(1, (at(1, 0) - at(-1, 0)) / (2 * CELL_MM), (at(0, 1) - at(0, -1)) / (2 * CELL_MM)) + 0.06).toFixed(2); });
const LINER = { ...skin, top: facing, bottom: lid.palm };
const HULL = {
  base: [trimmed(BASE, without([L.rimPlan, L.sole], [box4(FLANK), box4(POCKET)]), WALL.base), trimmed(BASE, L.rimPlan, WALL.pocket, box4(POCKET))],
  flank: [trimmed(BASE, L.rimPlan, WALL.base, box4([FLANK[0] + 0.14, FLANK[1], FLANK[2] + 0.14, FLANK[3]]))],
  rim: [trimmed(skin, L.rims, WALL.base)],
  palm: [trimmed(PALM, without(PALM_PLAN, [SPINE, BLOCK]), WALL.palm), trimmed(PALM, PALM_PLAN, WALL.spine, SPINE), trimmed(FULL, PALM_PLAN, 0, BLOCK), ...[[-23, -9, -24.2, 11.6], [-20, 6, -57, -19.5]].map((area) => trimmed(LINER, PALM_PLAN, 0, box4(area)))],
  rest: [trimmed({ ...skin, top: CARRY.rest, bottom: CARRY.under }, L.restPlan, 0, box4([-43, -20, -25, 21]))],
};
for (const [name, part] of [["base", P.lowerCase], ["rim", P.lowerCase], ["flank", P.topShell], ["palm", P.topShell], ["rest", P.topShell]]) for (const piece of HULL[name]) add(piece, part);
const BUTTON = { ...skin, bottom: undefined, capBottom: skin.top.map((t, q) => +Math.max(t - 2.6, LIP[q]).toFixed(2)) };
const SKINS = [[L.leftButton, [-19.6, 9.4, 12.4, 63.7]], [L.rightButton, [8.9, 38.5, 9.6, 63.7]]].map(([outline, area]) => trimmed(BUTTON, outline, WALL.skin, box4(area)));
for (const skinShell of SKINS) add(skinShell, P.buttons);

const solid = Object.fromEntries(Object.entries(HULL).map(([name, pieces]) => [name, pieces.map((prim) => beamPrepare([{ ...prim, part: name }], () => 1).hulls[0])]));
{
  const hullOf = (prim) => beamPrepare([{ ...prim, part: "palm" }], () => 1).hulls[0], exact = hullOf(trimmed(FULL, PALM_PLAN, 0, box4([28, 43, -40, 41]))), drawn = solid.palm[0], long = 3.45, liner = [];
  const wallAt = (hull, y, z) => { let out = null; for (let x = 43.5; x > 28.4; x -= 0.06) { const on = hullSolidSdf(hull, [x, y, z]) < 0; if (on && out === null) out = x; if (!on && out !== null) return [x, out]; } return null; };
  for (let k = 0; k < 20; k++) {
    const y = -29 + k * long, runs = [[]];
    for (let z = 5.2; z < 31; z += 0.5) {
      const cuts = [0.12, 0.37, 0.63, 0.88].map((t) => { const at = Math.min(y + t * long, 39.4), a = wallAt(exact, at, z), b = wallAt(drawn, at, z); return a && a[1] - a[0] < 6 ? [a[0], b ? Math.min(a[1], Math.max(a[0], b[0])) + 0.03 : a[1]] : null; }).filter(Boolean), mean = (i) => cuts.reduce((sum, c) => sum + c[i], 0) / cuts.length;
      if (cuts.length > 2 && mean(1) - mean(0) > 0.12) runs.at(-1).push([z, mean(0), mean(1)]); else if (runs.at(-1).length) runs.push([]);
    }
    for (const run of runs) if (run.length > 1) { const prim = p.outline([...run.map(([z, a]) => [a, -z]), ...run.slice().reverse().map(([z, , b]) => [b, -z])], Math.min(long, 40 - y), "plastic", { view: "side", z: (y + Math.min(y + long, 40)) / 2, smooth: false }); add(prim, P.topShell); liner.push(hullOf(prim)); }
  }
  solid.palm.push(...liner);
}
const crossings = (hull, o, d, far = 14) => { const out = []; let from = null; for (let t = 0; t <= far; t += 0.05) { const inside = hull.some((h) => hullSolidSdf(h, [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]) <= 0); if (inside && from === null) from = t; if (!inside && from !== null) { if (t - from > 0.2) out.push([from, t]); from = null; } } return out; };
const cut = (name, part, cells, d, size, v = Math.abs(d[2]) > 0.9 ? X : Z, wide = false, depth = 0) => {
  const hull = solid[name], [sv, sw] = Array.isArray(size) ? size : [size, size], w = [d[1] * v[2] - d[2] * v[1], d[2] * v[0] - d[0] * v[2], d[0] * v[1] - d[1] * v[0]];
  const move = (o, a, b, t = 0) => o.map((c, i) => c + v[i] * a + w[i] * b + d[i] * t);
  for (const o of cells) for (const [t0, t1] of crossings(hull, o, d).slice(0, 1)) {
    const ends = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => crossings(hull, move(o, a * sv * 0.45, b * sw * 0.45), d)[0]);
    const rough = ends.some((e) => !e || Math.abs(e[0] - t0) > 0.28 || Math.abs(e[1] - t1) > 0.28);
    if (rough && depth < 2) { cut(name, part, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => move(o, (a * sv) / 4, (b * sw) / 4)), d, [sv / 2, sw / 2], v, wide, depth + 1); continue; }
    const all = ends.filter(Boolean), near = all.map((e) => e[0]), far = all.map((e) => e[1]), a = wide ? Math.min(t0, ...near) - 0.07 : Math.max(t0, ...near) + 0.02, b = wide ? Math.max(t1, ...far) + 0.07 : Math.min(t1, ...far) - 0.02;
    if (b - a > 0.2) add(p.box(move(o, 0, 0, (a + b) / 2), [b - a, sv + 0.01, sw + 0.01], "plastic", { density: -1, u: d, v }), part);
  }
};
const roof = (x, y, z0) => { const hits = [solid.palm, solid.rest].map((h) => crossings(h, [x, y, z0], Z, 46)[0]).filter(Boolean).map(([a]) => a); return hits.length ? z0 + Math.min(...hits) : z0; };
const grid = (a0, a1, b0, b1, step, keep = () => true) => { const out = [], na = Math.max(1, Math.round((a1 - a0) / step)), nb = Math.max(1, Math.round((b1 - b0) / step)); for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const a = a0 + ((i + 0.5) * (a1 - a0)) / na, b = b0 + ((j + 0.5) * (b1 - b0)) / nb; if (keep(a, b)) out.push([a, b]); } return out; };

const FLOOR = PLATE + WALL.base, BOARD = { z0: 6.2, z1: 7.2 }, SEAT = BOARD.z0;
plate(P.lowerCase, L.sole.map(([x, y]) => [x + Math.sign(x - 9.4) * 0.42, y + Math.sign(y) * 0.42]), PLATE, PLATE + WALL.base);
for (const [q, [x0, y0, x1, y1, t]] of L.baseRibs.entries()) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3)); for (let i = 0; i < n; i++) { const a = [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n], b = [x0 + ((x1 - x0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n], z0 = Math.min(floorZ(...a), floorZ(...b)) - 0.15, z1 = Math.max(L.ribTops[q], z0 + 0.6); if (z1 - z0 > 0.4) rib(P.lowerCase, ...a, ...b, t, z0, z1); } }
for (const [x, y, r, bore, z1] of L.baseBosses) post(P.lowerCase, x, y, r, bore, Math.max(lowest(floorZ, x, y, r * 0.8) - 0.15, -lowest((a, b) => -botZ(a, b), x, y, r) + 0.6), z1);
const REAR = [10, -41.9];
box(P.lowerCase, 9.52, 10.48, -48.25, -45.4, 7.6, 13.4);
slab(P.lowerCase, [...[-55.2, -54, -52.6, -51.4, -50.25].map((y) => [y, floorZ(10, y) - 0.12]), [-50.25, 16.05], [-55.2, 16.05]], 9.42, 10.58);
post(P.lowerCase, ...REAR, 3.75, 2.65, FLOOR - 0.1, 15.4);
tube(P.lowerCase, [...REAR, 16.6], "z", 3.75, 1.0, 1.1);
tube(P.lowerCase, [...REAR, 15.72], "z", 3.75, 2.05, 0.66);
rod(P.lowerCase, [...REAR, PLATE + WALL.base / 2 + 0.02], "z", 2.65, WALL.base + 0.06, "plastic", { density: -1 });
for (const [x, y, z] of L.caseScrews.slice(0, 4)) {
  const shelf = z + 0.68;
  post(P.lowerCase, x, y, 3.1, 2.05, botZ(x, y) + 0.4, shelf);
  tube(P.lowerCase, [x, y, shelf + 0.35], "z", 3.1, 1.0, 0.7);
  cut("base", P.lowerCase, grid(x - 2.25, x + 2.25, y - 2.25, y + 2.25, 0.5, (a, b) => Math.hypot(a - x, b - y) < 2.3).map(([a, b]) => [a, b, floorZ(a, b) + 1]), DOWN, 0.5, X, true);
}
const through = (points) => plate(P.lowerCase, points, PLATE, PLATE + WALL.base + 0.06, "plastic", { density: -1 });
through(loop(9.5, -0.6, 5.7, 8.6, 2.8)); through(loop(9.6, 22.7, 5.0, 8.6, 2.45)); rod(P.lowerCase, [9.75, -25.9, PLATE + WALL.base / 2 + 0.03], "z", 2.95, WALL.base + 0.06, "plastic", { density: -1 });
cut("base", P.lowerCase, grid(4.7, 13.5, 2.7, 6.9, 0.7).map(([x, z]) => [x, 46.6, z]), Y, 0.7);
for (const [w, h, r] of [[16.7, 19.1, 5], [13.2, 15.6, 3.6]]) plate(P.lowerCase, [loop(9.6, 0.7, w, h, r), loop(9.6, 0.7, w - 1.4, h - 1.4, r - 0.7)], FLOOR - 0.1, 3.35);

for (const poly of read("feet.json")) plate(P.feet, poly, DESK, PLATE, "ptfe");
for (const [x, y, z, length] of L.caseScrews) bolt(P.caseScrews, [x, y, z], Z, length, { R: 1.92, H: 0.68, r: 0.8 });
const NOSE = [10.05, 52.2];
{ const [x, y] = NOSE, z = botZ(x, y) - 0.1; bolt(P.caseScrews, [x, y, z], Z, 4.3, { R: 1.7, H: 0.7, r: 0.8, drive: "hex" }); cut("base", P.lowerCase, grid(x - 1.89, x + 1.89, y - 1.89, y + 1.89, 0.42, (a, b) => Math.hypot(a - x, b - y) < 1.86).map(([a, b]) => [a, b, z + 3.2]), DOWN, 0.42, X, true); }

const TILT = [0, 0.94368, -0.33089], ACROSS = [0, 0.33089, 0.94368];
for (const [x0, y0, x1, y1, t, z0] of L.topRibs) ribUp(P.topShell, x0, y0, x1, y1, t, z0);
for (const [x, y, r, bore, z0] of L.topBosses) postUp(P.topShell, x, y, r, bore, z0);
for (const [x, y, z] of L.caseScrews.slice(0, 2)) { post(P.topShell, x, y, 2.05, 0.8, z + 1.42, Math.min(topZ(x - 0.6, y) - 3.1, topZ(x + 2, y) - 1.7)); for (const s of [-1, 1]) for (const [a, b] of [[-1.5, 0.25], [0.2, 1.9]]) rib(P.topShell, x + a, y + s * 2.9, x + b, y + s * 2.9, 0.9, y > -10 ? 10.4 : 9.2, Math.min(topZ(x + a, y + s * 3.3), topZ(x + b, y + s * 3.3)) - 1.8); }
for (const [x, y, z] of L.caseScrews.slice(2, 4)) postUp(P.topShell, x, y, 1.9, 0.8, z + 1.42);
box(P.topShell, 7.35, 13.1, -54.0, -53.0, 16.5, 21.6);
const LID = P.topShell, INSIDE = -11.5, blind = (x, y, tip, r = 1.02) => { const a = roof(x, y, tip - 3), b = tip + 0.25; if (b - a > 0.05) rod(LID, [x, y, (a + b) / 2], "z", r, b - a, "plastic", { density: -1 }); };
for (const [x, y, z, length] of L.caseScrews.slice(0, 4)) blind(x, y, z + length, 1.1);
blind(-6.8, -13.1, 48.65); blind(-23.2, 0.4, 7.97);
const SKEW = [-1, 0, 0], skew = (c, a0, a1, q0, q1, step, keep) => cut("palm", LID, grid(a0, a1, q0, q1, step, keep).map(([a, q]) => [INSIDE, c[0] + TILT[1] * a + ACROSS[1] * q, c[1] + TILT[2] * a + ACROSS[2] * q]), SKEW, [(a1 - a0) / Math.max(1, Math.round((a1 - a0) / step)), (q1 - q0) / Math.max(1, Math.round((q1 - q0) / step))], TILT, true);
box(LID, -16.3, -14.3, -16.4, -10.5, 45.75, 46.95, "plastic", { density: -1 }); box(LID, -13.9, -11.4, -10.05, -9.4, 41.6, 46.4);
skew([-13.2, 43.55], -2.1, 2.1, -1.26, 1.26, 0.42);


{
  const { y: ys, z: zs } = L.thumbWall, look = (table, y, z) => { const at = (list, v) => { let i = 0; while (i < list.length - 2 && v > list[i + 1]) i++; return [i, Math.max(0, Math.min(1, (v - list[i]) / (list[i + 1] - list[i])))]; }, [i, a] = at(ys, y), [j, b] = at(zs, z); return (table[i][j] * (1 - a) + table[i + 1][j] * a) * (1 - b) + (table[i][j + 1] * (1 - a) + table[i + 1][j + 1] * a) * b; };
  const out = (y, z) => look(L.thumbWall.out, y, z), inn = (y, z) => look(L.thumbWall.in, y, z), mid = (y, z) => (out(y, z) + inn(y, z)) / 2, crest = (y) => 27.4 - 0.3506 * y;
  const panel = (y0, y1, z0, z1) => { const y = (y0 + y1) / 2, z = (z0 + z1) / 2, sy = (mid(y1, z) - mid(y0, z)) / (y1 - y0), sz = (mid(y, z1) - mid(y, z0)) / (z1 - z0), n = unit([1, -sy, -sz]), v = unit([sy, 1, 0]); add(p.box([mid(y, z), y, z], [(inn(y, z) - out(y, z)) * n[0], (y1 - y0) * Math.hypot(1, sy), (z1 - z0) * Math.hypot(1, sz)], "plastic", { u: n, v }), LID); };
  for (const [z0, z1] of [[14.6, 17], [17, 20], [20, 24], [24, 28], [28, 32], [32, 35], [35, 38.02]]) for (const [y0, y1] of [[-23.95, -19.2], [-19.2, -14.62]]) panel(y0, y1, z0, z1);
  for (let i = 0; i < 11; i++) { const y0 = -14.62 + i * 2.385, y1 = y0 + 2.385, top = crest(y1) - 1.6, y = (y0 + y1) / 2; panel(y0, y1, y0 > -3 && y1 < 11.4 ? 12.5 : 14.4, 17); if (top - 17 > 5) { panel(y0, y1, 17, (17 + top) / 2); panel(y0, y1, (17 + top) / 2, top); } else panel(y0, y1, 17, top); slab(LID, [[y0, top], [y1, top], [y1, crest(y1)], [y0, crest(y0)]], out(y, top + 1), inn(y, top + 1)); }
  for (const [a0, a1, x0, x1] of [[-9.2, -4, -21.8, -17.6], [-4, 2, -22, -18], [2, 12.9, -22.1, -18.4]]) for (const [q0, q1, d0, d1] of [[-7.05, -5.6, 0, 0], [-5.6, -4.85, 1.1, 0.5]]) add(p.box([(x0 + d0 + x1 - d1) / 2, 1.3 + (TILT[1] * (a0 + a1)) / 2 + (ACROSS[1] * (q0 + q1)) / 2, 38.6 + (TILT[2] * (a0 + a1)) / 2 + (ACROSS[2] * (q0 + q1)) / 2], [x1 - d1 - x0 - d0, a1 - a0, q1 - q0], "plastic", { u: X, v: TILT }), LID);
  { const { c } = L.sideSlots[0], a = -7.65, q = -0.33; add(p.box([-20.25, c[0] + TILT[1] * a + ACROSS[1] * q, c[1] + TILT[2] * a + ACROSS[2] * q], [3.3, 1.65, 4.3], "plastic", { u: X, v: TILT }), LID); }
  for (const [y0, y1, low, high, t] of L.bezel) { const at = ([a, b], y, end) => [end ? b[1] : a[1], y, end ? b[0] : a[0]], [o, along, up] = [at(low, y0, 0), at(low, y1, 1), at(high, y0, 0)], v = along.map((c, k) => c - o[k]), w = up.map((c, k) => c - o[k]), n = unit(crossed(v, w)), g = unit(v); add(p.box(along.map((c, k) => (c + up[k]) / 2), [t, Math.hypot(...v), Math.hypot(...crossed(g, w))], "plastic", { u: n, v: g }), LID); }
}
const LEFT = { sw: [-5.9, 38.8], floor: 14.65 }, RIGHT = { sw: [24.3, 34.9], floor: BOARD.z1 }, SWITCH = 7.3;

const deck = (x, y) => {
  const f = (c, a, b) => c[0] + c[1] * a + c[2] * b + c[3] * a * b + c[4] * a * a + c[5] * b * b + c[6] * a * a * b + c[7] * a * b * b + c[8] * b ** 3, lip = along(L.plateLip.map(([a, b]) => [b, a]), x) ?? 12, v = Math.max(12, x > 17 ? lip : 12, Math.min(50.5, y)), west = f(L.plateTop.left, Math.min(x, 2) / 20, v / 40), east = f(L.plateTop.right, Math.max(16, Math.min(x, 34)) / 20, v / 40);
  const flat = x < 2 ? west : x > 16 ? east : west + ((east - west) * (x - 2)) / 14, edge = Math.max(0, Math.min(1, (x - 31.6) / 1)) * Math.max(0, Math.min(1, (21 - y) / 2));
  return flat * (1 - edge) + (topZ(Math.min(x, 35.4), y) - 4.9) * edge + (y > 50.5 ? Math.max(-9, topZ(x, y) - topZ(x, 50.5)) : 0);
};
{
  const cell = 0.8, n = 68, tip = botZ(...NOSE) + 4.5, at = (q) => [-17.4 + ((q % n) + 0.5) * cell, 6.6 + (Math.floor(q / n) + 0.5) * cell], top = [], bottom = [];
  for (let q = 0; q < n * n; q++) { const [x, y] = at(q), z = deck(x, y); top.push(+z.toFixed(2)); bottom.push(+Math.max(z - (x < -11.2 && y < 29 ? 2.25 : 1.75), Math.min(z - 0.4, sample(lid.over, x, y) < topZ(x, y) && y > 44 ? Math.min(sample(lid.over, x, y), botZ(x, y) + 2.6) + 0.12 : -9), Math.hypot(x - NOSE[0], y - NOSE[1]) < 2 ? Math.min(z - 0.45, tip + 0.1) : -9).toFixed(2)); }
  const sheet = p.shell({ surface: { box: [-17.4, 6.6, n * cell, n * cell], n, top, bottom, fillet: 0.2 }, top: { outline: L.plate, depth: 51.4, from: 0, trim: true, smooth: false } }, 0, "plastic"); add(sheet, LID);
  const layer = (key, prims, x, y, from) => { const [a, b] = crossings(prims.map((prim) => beamPrepare([{ ...prim, part: "mark" }], () => 1).hulls[0]), [x, y, from], Z, 22)[0]; M.mark(key, [from + b, b - a, 0]); };
  layer("skin.left", SKINS, -11, 33, 26); layer("skin.right", SKINS, 28, 25, 22); layer("skin.side", SKINS, 31, 38, 16); layer("deck.left", [sheet], -11, 46, 16); layer("deck.right", [sheet], 31, 35, 12); layer("deck.front", [sheet], 24, 50.5, 8);
}
for (const [y0, z0, y1, z1] of [[13.5, 38.6, 24, 33.4], [24, 33.4, 31, 29.5]]) plane(LID, y0 > 20 ? [-14.75, -14] : [-15.2, -14.4], [y0, z0], [y1, z1], 1.2);
box(LID, -12.4, -11.2, 16.6, 24, 33.7, 35.4); lean(LID, [-11.9, 34.2], [-8.7, 29.7], 16.7, 24, 1.2); box(LID, -9.2, -1.9, 17.2, 23.6, 28.55, 29.85); box(LID, -2, 1.5, 18.2, 23.6, 28.55, 29.85);
chain(LID, [-11.5, 1.7], [[23.2, 29.9], [26, 32.4]], 1.3);
slab(LID, [[13, 29.2], [23, 26.2], [23.4, 22.6], [20.4, 16], [18, 13.3], [16.3, 13.3], [16.3, 23], [14.9, 23.6], [14.9, 27], [13, 27.6]], -19.3, -17.75); box(LID, -11, -8, 26.1, 27, 28.5, 32); { const v = unit([0, 1.8, -8]); add(p.box([-6.3, 27.7, 28.2], [3.4, 8.2, 0.8], "plastic", { u: X, v }), LID); }
slab(LID, [[15, 37.8], [15, 33], [22.5, 30], [22.7, 25], [27.7, 25], [27.7, 27.5], [33.3, 25.8], [33.3, 22.5], [39, 22.5], [39, 24.9], [30, 30.2], [22, 34.8]], -12.7, -11.7);
across(P.lowerCase, [[-14.9, 24.9], [-10.1, 24.9], [-10.1, 13.9], [-11.6, 14.5], [-13.4, 18]], 25.5, 26.6); across(P.lowerCase, [[-13.4, 22.4], [-10.1, 22.4], [-10.1, 14.7], [-11, 15.2], [-12.2, 18.6]], 35.5, 36.4);
for (const [y0, y1] of [[16.4, 18.8], [18.8, 21.2], [21.2, 23.6], [23.6, 26]]) for (const [x0, z0, x1, w] of [[2.0, 28.6, 3.0, 1.5], [15.1, 30, 15.7, 1.4]]) lean(LID, [x0, z0], [x1, Math.min(topZ(x1 - 0.8, y1), topZ(x1 + 0.8, y1)) - 1.6], y0, y1, w);

{ const [x, y] = NOSE, tip = botZ(x, y) + 4.5; post(LID, x, y, 1.9, 0.8, 11.1, tip + 0.1); if (deck(x, y) - tip > 0.6) rod(LID, [x, y, (tip + deck(x, y) - 0.3) / 2 + 0.02], "z", 1.8, deck(x, y) - 0.3 - tip, "plastic"); for (const s of [-1, 1]) rib(LID, x + s * 1.35, y - 1.05, x + s * 4.1, y - 3.2, 0.95, 12.4, deck(x + s * 1.35, y - 1.05) - 1.45); }
const hung = (y) => deck(-1.1, y) - 1.5;
slab(LID, [...[24.6, 30, 36, 42, 47, 51.3].map((y) => [y, hung(y)]), [51.3, 15.5], [42.6, 15.5], [42.4, hung(42.4) - 1.9], [36, hung(36) - 1.9], [30, hung(30) - 1.9], [24.6, hung(24.6) - 1.9]], -1.55, -0.65);
across(LID, [[-0.8, 15.5], [15.6, 15.5], [15.6, deck(15.6, 48.6) - 1.45], [9, deck(9, 48.6) - 1.45], [-0.8, deck(-0.8, 48.6) - 1.45]], 48.25, 48.95);
box(LID, -1, 15.2, 45.42, 46.18, 16.3, 21.3);
plate(LID, [[-10, 51], [-9.7, 48.6], [-8.8, 47], [-7.4, 46.1], [-6.1, 45.9], [-4.8, 46.2], [-3.4, 47.1], [-2.6, 48.6], [-2.4, 51]], 16.6, 17.12);
for (let i = 0; i < 9; i++) { const at = (k) => { const w = Math.PI * (1.02 + (k / 9) * 0.96); return [-6.2 + Math.cos(w) * 3.45, 50.3 + Math.sin(w) * 3.45]; }, a = at(i), b = at(i + 1), z1 = Math.min(deck(...a), deck(...b)) - 1.45; if (z1 > 17.6) rib(LID, ...a, ...b, 0.95, 17, z1); }
box(LID, -7.0, -6.1, 49.7, 51.3, 9.2, 17); box(LID, -7.0, -6.1, 48.9, 49.9, 15.6, 17);
rail(LID, fine(-13.05, 40.3, -12.55, 49.4, 3.2), 2.2, 1.55, 3.4, deck);
box(LID, 15.7, 16.5, 42.4, 49.4, 13.8, deck(16.1, 49.4) - 1.4); rib(LID, 16.5, 42.1, 21, 42.1, 0.8, 14.5, deck(21, 42.1) - 1.4); box(LID, 20.2, 21, 42.4, 47.8, 13.9, deck(20.6, 47.8) - 1.4);
box(LID, 21, 28.3, 41.6, 42.5, 14.5, 17.6); box(LID, 21, 28.3, 42.4, 46.3, 13.6, 14.7); box(LID, 24.6, 25.5, 43, 45.7, 7.8, 13.7); box(LID, 21.2, 28.2, 45.6, 46.4, 9.3, 13.7); box(LID, 21.2, 27.2, 46.3, 48.4, 9.3, 10.2); box(LID, 21.2, 22.1, 46.3, 48.4, 7.6, 9.4);
rib(LID, 21.6, 23.2, 29, 20.2, 0.8, 19, 24.6); rib(LID, 29, 20.2, 34.2, 18.2, 0.8, 11.5, 23.2);
box(LID, 24.6, 25.5, 24, 29.4, 17.6, 24.3); box(LID, 22.6, 24.6, 29.3, 30.2, 16.6, 22); box(LID, 22.6, 24.7, 23.6, 24.3, 16.7, 25); box(LID, 25.4, 30.2, 28.5, 29.4, 15.4, 22.6); box(LID, 29.5, 30.3, 29.3, 36, 15.6, 19.6); box(LID, 30.2, 34, 31.5, 32.7, 11.55, 18.6); box(P.lowerCase, 31.2, 32.5, 29.2, 35.2, floorZ(31.8, 30) - 0.2, 11.45);

plate(P.buttons, [[17.7, 15.7], [24, 13.8], [30.8, 11.4], [30.8, -22.5], [24.6, -35.2], [18.2, -35.2]], 27.55, 29.1);
for (const [x0, y0, x1, y1] of [[18.7, -34.8, 18.7, 3.2], [18.7, 3.2, 21.2, 3.2], [21.2, 3.2, 21.2, 9.2], [21.2, 9.2, 27.2, 9.2], [27.2, 9.2, 27.2, 3.2], [27.2, 3.2, 30.4, 3.2], [30.4, 3.2, 30.4, -22.3], [30.4, -22.3, 24.4, -34.7], [24.4, -34.7, 18.7, -34.7], [18.7, -6, 30.4, -6], [18.7, -12.4, 30.4, -12.4], [18.7, -18.8, 30.4, -18.8], [24.6, -6, 24.6, -18.8]]) rib(P.buttons, x0, y0, x1, y1, 0.9, 26.0, 27.6);
ribUp(P.buttons, 17.4, 15.7, 31.1, 11.25, 0.95, 28.9, WALL.skin + 0.1);
const gusset = (x, y0, d0, y1, d1, z0) => slab(P.buttons, [[y0, Math.max(z0, topZ(x, y0) - d0)], [y1, topZ(x, y1) - d1], [y1, under(x, y1, WALL.skin) + 0.1], [(y0 + y1) / 2, under(x, (y0 + y1) / 2, WALL.skin) + 0.1], [y0, under(x, y0, WALL.skin) + 0.1]], x - 0.35, x + 0.35);
for (const [x, y0, d0, y1, d1] of [[18.4, 15.6, 5.9, 23.4, 2.8], [21.4, 14.7, 4.9, 20.6, 2.8], [26.9, 12.9, 6.2, 17.8, 2.8], [29.5, 12.1, 6.2, 17.4, 2.8]]) gusset(x, y0, d0, y1, d1, 28.9);

plate(P.buttons, [[[-9.9, -12.6], [1.2, -12.6], [1.2, -32.5], [-1.8, -34.9], [-9.9, -27.8]], ring(-2.5, -25.6, 2.0, 16), ring(-2.7, -31, 1.4, 14)], 33.4, 34.6);
for (const [x0, y0, x1, y1] of [[0.8, -33, 0.8, -12.6], [-9.5, -27.6, -9.5, -12.6], [-9.5, -27.6, -1.9, -34.5], [-9.9, -17.2, 1.2, -17.2], [-7.3, -17, -7.3, -12.8], [-2.9, -17, -2.9, -12.8]]) rib(P.buttons, x0, y0, x1, y1, 0.75, 34.5, 36.2);
plane(P.buttons, [-10.2, 1.0], [-14.6, 35.2], [-8.35, 46.7], 1.6); plane(P.buttons, [-10.2, 1.0], [-8.4, 46.65], [-4.2, 45.3], 1.3); box(P.buttons, -10.2, 1.0, -5.0, -4.2, 43.3, 44.6);
for (const x of [-7.4, -2.5]) slab(P.buttons, [[-16.9, 34.6], [-16.9, 36.2], [-13.9, 41], [-12.4, 41], [-13.4, 37.5], [-14.6, 35]], x - 0.4, x + 0.4);
for (const [x, z] of [[-8.4, 44], [-5.2, 42.2], [-1.85, 42.2]]) box(P.buttons, x - 0.42, x + 0.42, -8.2, 0, z, 45.3); slab(P.buttons, [[-14.8, 33.6], [-8.4, 33.6], [-7.8, 38], [-1, 42.6], [0, 43.4], [-4.4, 45.2], [-8.6, 45.8], [-14.8, 35]], 0.25, 1.0);
plane(P.buttons, [-8.2, 1.0], [-4.6, 44.5], [4.6, 44.1], 1.25);
for (const [x0, x1] of [[-10.8, -8.9], [-7.8, -2.8], [-1.3, 0.4]]) chain(P.buttons, [x0, x1], [[3.6, 44.1], [9, 42.0], [13, 40.0]], 1.25);
plane(P.buttons, [-10.6, 1.0], [12.2, 40.05], [16, 38.4], 1.25); ribUp(P.buttons, -10.6, 15.1, 0.7, 17.3, 0.95, 36.2, WALL.skin + 0.1); for (const [x, y0, d0, y1, d1] of [[-8.65, 15.8, 6.4, 24.6, 2.8], [-2.85, 16.9, 5.9, 24, 2.8], [0.2, 17.5, 5.2, 23, 2.7]]) gusset(x, y0, d0, y1, d1, 36.2);
{
  const band = (path, w) => { const side = (s) => path.map(([x, y], i) => { const [a, b] = path[Math.max(0, i - 1)], [c, d] = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(c - a, d - b); return [x + (s * w * (b - d)) / (2 * l), y + (s * w * (c - a)) / (2 * l)]; }); return [...side(1), ...side(-1).reverse()]; };
  const cell = 0.8, n = 74, left = -19.6, rear = 11, top = [], bottom = [], spots = L.skirts.flatMap((path) => path.slice(1).flatMap((b, i) => fine(...path[i], ...b, 0.6))).map(([x, y]) => { const tx = (x < 9.3 ? -2 : 20) - x, ty = 36 - y, l = Math.hypot(tx, ty), ix = x + (0.9 * tx) / l, iy = y + (0.9 * ty) / l, gx = topZ(ix + 0.5, iy) - topZ(ix - 0.5, iy), gy = topZ(ix, iy + 0.5) - topZ(ix, iy - 0.5); return [x, y, topZ(ix, iy) + gx * (x - ix) + gy * (y - iy), gx, gy]; });
  for (let q = 0; q < n * n; q++) { const x = left + ((q % n) + 0.5) * cell, y = rear + (Math.floor(q / n) + 0.5) * cell, [a, b, c, gx, gy] = spots.reduce((best, spot) => ((spot[0] - x) ** 2 + (spot[1] - y) ** 2 < (best[0] - x) ** 2 + (best[1] - y) ** 2 ? spot : best)), s = Math.hypot(1, gx, gy), z = c + gx * Math.max(-2, Math.min(2, x - a)) + gy * Math.max(-2, Math.min(2, y - b)); top.push(+(z - (WALL.skin - 0.2) * s).toFixed(2)); bottom.push(+(z - 2.25 * s).toFixed(2)); }
  add(p.shell({ surface: { box: [left, rear, n * cell, n * cell], n, top, bottom, fillet: 0.15 }, top: { outline: [band(L.skirts[0], 1.85), band(L.skirts[1], 1.7)], depth: 51.4, from: 0, trim: true, smooth: false } }, 0, "plastic"), P.buttons);
}
for (const [x0, y0, x1, y1, w, d] of [[-14.5, 18, -14.65, 37.3, 0.65, 2.25], [-12.35, 18, -12.45, 57.4, 0.65, 2.3], [-8.8, 23.6, -9.15, 34.9, 0.65, 2.4], [-9.0, 40.8, -9.1, 59, 0.65, 2.45], [-3.0, 23.4, -3.2, 34.9, 0.65, 2.4], [-3.3, 40.8, -3.3, 59.2, 0.65, 2.45], [0.05, 22.4, -0.3, 59, 0.65, 2.4], [18.35, 22.8, 18.2, 47.2, 0.65, 2.2], [21.35, 20, 21.25, 47.4, 0.65, 2.3], [26.8, 17.4, 26.5, 47.6, 0.65, 2.25], [29.45, 17, 29.1, 47.4, 0.65, 2.25], [19.4, 48.45, 28, 48.45, 0.6, 2.15], [18.2, 47.2, 19.4, 48.45, 0.6, 2.15], [28, 48.45, 29.1, 47.4, 0.6, 2.15], [24, 48.6, 24, 53.2, 0.65, 2.25], [-16.2, 37.3, -9.1, 37.3, 0.4, 2.1], [-16.2, 30.2, -12.4, 30.2, 0.4, 2.0], [-16.2, 21.1, -9, 21.1, 0.4, 2.0], [-16.2, 50.2, -9.1, 50.2, 0.4, 2.1]]) rail(P.buttons, fine(x0, y0, x1, y1, 4.6), w, WALL.skin - 0.2, d);
for (const [cx, cy, r, z0] of [[-6.25, 50.3, 1.5, 18.7], [24.0, 45.7, 1.58, 17.0]]) for (let i = 0; i < 14; i++) { const at = (k) => [cx + Math.cos((k / 14) * Math.PI * 2) * r, cy + Math.sin((k / 14) * Math.PI * 2) * r], a = at(i), b = at(i + 1), z1 = Math.min(under(...a, WALL.skin), under(...b, WALL.skin)) + 0.12; if (z1 - z0 > 0.4) rib(P.buttons, ...a, ...b, 0.46, z0, z1); }
for (const [x0, x1, y0, y1, ya, z0] of [[-9.1, -3.25, 30.4, 40.85, 34.7, 22.02], [21.3, 26.9, 26.8, 37.4, 31.25, 14.58]]) { box(P.buttons, x0, x1, y0, y1, z0, z0 + 1); for (const x of [x0 + 0.47, x1 - 0.47]) ribUp(P.buttons, x, ya, x, y1, 0.94, z0 + 0.9, WALL.skin + 0.1); ribUp(P.buttons, x0 + 0.3, y1 - 0.47, x1 - 0.3, y1 - 0.47, 0.94, z0 + 0.9, WALL.skin + 0.1); }
for (const [x, y0, y1, z0, z1] of [[-6.1, 32.4, 37.9, 22.9, 27.1], [23.85, 29.4, 33.9, 15.5, 19.3]]) for (const s of [-1, 1]) box(P.buttons, x + s * 0.32, x + s * 1.25, y0, y1, z0, z1);
for (const [x, y, z] of [[24.75, -24.15, 26.65], [24.35, -0.8, 26.7], [-5.1, 2.2, 41.85]]) { bolt(P.clickScrews, [x, y, z], Z, 3.15, { R: 2.45, H: 0.72, r: 0.72 }); rod(P.buttons, [x, y, z < 30 ? 28.32 : 43.7], "z", 1.0, z < 30 ? 1.6 : 1.4, "plastic", { density: -1 }); }
postUp(LID, -5.1, 2.2, 1.55, 0.62, 44.45);
for (const [x, y, z, up, down] of [[23.9, 26.7, 16.8, [[-0.3, -0.98, 0.5], [-0.2, -1.7, 2.8], [0, -2.6, 5.4]], [[0.3, 0.1, -1], [0.2, 3.3, -0.95], [0.1, 6.4, -0.85], [0.1, 6.75, -0.5], [0.1, 6.8, 1.8], [0.1, 6.5, 2.25], [0.1, 4.2, 2.3]]], [-6.15, 30.3, 24.2, [[-0.3, -0.98, 0.45], [-0.05, -1.7, 2.8], [0.45, -2.6, 5.5]], [[0.3, 0.1, -1], [0.1, 3.7, -1.1], [0.05, 6.8, -1.2], [0.05, 7.1, -0.8], [0.05, 7.1, 1.6], [0.05, 6.8, 2], [0.05, 4.3, 2.05]]]]) {
  add(p.coil([x, y, z], "x", 1.0, 0.8, 2, 0.19, "steel"), P.clickSprings); for (const leg of [up, down]) add(p.wire(leg.map(([a, b, c]) => [x + a, y + b, z + c]), 0.19, "steel"), P.clickSprings); rod(LID, [x + 0.15, y, z], "x", 0.72, 1.9);
}
box(LID, 24.5, 25.5, 26, 27.6, 15.9, 17.7); box(LID, -5.6, -4.3, 27.4, 31.5, 23.4, 31.6); box(LID, -4.4, -0.9, 31.6, 33, 25.2, 29.4);

const MODE = { z0: 33.85, z1: 34.95 };
plate(P.modeButton, [[[4.6, -1.6], [5.2, 8.8], [14.1, 8.8], [14.1, 0.2], [17, -5.2], [17, -24], [14.6, -27], [6.7, -27], [6.7, -5.8]], [[9.2, -14.2], [14.8, -14.2], [14.8, -6.4], [9.2, -6.4]], ring(12, -17, 1.0, 14)], 37.75, 39.1);
tube(P.modeButton, [12, -17, 37.25], "z", 2.2, 1.0, 1.1); box(P.topShell, 9.75, 14.35, -13.85, -7.05, 37.85, 39.02);
{
  const [x0, x1, y0, y1] = [6.8, 11.82, 9.3, 17.45], crest = [[9.3, 43.25], [9.9, 43.95], [10.4, 43.95], [12, 43.3], [14, 42.45], [16, 41.6], [16.4, 41.4], [16.9, 41.1], [17.2, 40.6], [17.45, 39.9]], roof = (y) => { const i = Math.max(1, crest.findIndex(([v]) => v >= y)), [[a, b], [c, d]] = [crest[i - 1], crest[i]]; return b - 0.55 + ((d - b) * (y - a)) / (c - a); }, ys = crest.map(([y]) => y);
  for (const [x, tilt] of [[x0, 0.1], [x1 - 0.85, -0.25]]) slab(P.modeButton, [...ys.map((y) => [y, roof(y) + tilt]), [y1, 36.45], [10.3, 39.85], [y0, 39.0]], x, x + 0.85);
  slab(P.modeButton, [...ys.map((y) => [y, roof(y)]), [y1, 36.05], [16.75, 36.05], [16.45, roof(16.4) - 1.35], [14, roof(14) - 1.35], [12, roof(12) - 1.35], [10.9, roof(10.9) - 1.45], [10.8, 39.0], [y0, 38.2]], x0 + 0.85, x1 - 0.85);
  M.mark("mode-button.top", [9.3, 10, roof(10)]);
  box(P.modeButton, x0 + 0.6, x1 - 0.6, 8.6, 10.6, 37.75, 39.2); rod(P.modeButton, [9.4, 9.9, 37.35], "z", 0.95, 0.9);
}
plate(P.modeBoard, [[[0, 11], [4.9, 13.4], [13.7, 13.4], [18.3, 11], [18.5, 3.2], [15.5, -2.4], [15.5, -28], [15, -32.3], [4.9, -32.3], [3.4, -27.8], [3.4, -1.9], [0.1, 3]], ring(3, 9, 1.12, 14), ring(15.7, 9, 1.12, 14), ring(11.2, -29.5, 1.12, 14), ring(15.4, 5, 0.8, 12), ring(13.2, -24.6, 1.0, 14), loop(6.4, -29.4, 1.2, 2.2, 0.5)], MODE.z0, MODE.z1, "pcb");
for (const z of [MODE.z0 + 0.05, MODE.z1 - 0.05]) plate(P.modeBoard, [[[0.6, 10.7], [5.1, 12.9], [13.5, 12.9], [17.8, 10.7], [18, 3.4], [15, -2.2], [15, -31.8], [5.2, -31.8], [3.9, -27.7], [3.9, -1.8], [0.6, 3.2]], ring(3, 9, 1.6, 14), ring(15.7, 9, 1.6, 14), ring(11.2, -29.5, 1.6, 14), ring(13.2, -24.6, 1.5, 14)], z - 0.05, z + 0.05, "copper", { density: 0.2 });
for (const [x0, x1, y0, y1] of [[4.05, 4.85, -19.5, 2.4], [5.2, 6.1, -12.2, -3], [8.35, 8.95, 4.9, 11.8], [8.4, 9.2, -12.4, -3.1], [11.75, 13.1, -12.4, -3], [13.8, 14.7, -12.6, 0]]) box(P.modeBoard, x0, x1, y0, y1, MODE.z0 - 0.02, MODE.z0 + 0.04, "copper", { density: 0.6 });
for (const [x, y, r = 0.42] of L.modeDots) add(p.cyl([x, y, MODE.z0 - 0.11], "z", r, 0.3, "solder", { density: 0.7 }), P.modeBoard);
for (const [y, ys] of [[-6.55, [-6.05, -7.05]], [-12.65, [-12.15, -13.18]]]) for (const x of [6.65, 8.02, 9.48, 10.85]) { box(P.modeBoard, x - 0.24, x + 0.24, y - 0.6, y + 0.6, MODE.z1, MODE.z1 + 0.35, "ceramic"); for (const q of ys) box(P.modeBoard, x - 0.27, x + 0.27, q - 0.28, q + 0.28, MODE.z1 - 0.01, MODE.z1 + 0.36, "solder", { density: 0.6 }); }
for (const x of [7.38, 10.08]) { box(P.modeBoard, x - 1, x + 1, -10.42, -9.18, MODE.z1 + 0.05, MODE.z1 + 0.95, "plastic", { density: 1.35 }); box(P.modeBoard, x - 0.35, x + 0.35, -10.1, -9.5, MODE.z1 + 0.42, MODE.z1 + 0.58, "silicon"); for (const o of [-0.66, 0, 0.66]) for (const s of [-1, 1]) { box(P.modeBoard, x + o - 0.14, x + o + 0.14, -9.8 + s * 0.94 - 0.35, -9.8 + s * 0.94 + 0.35, MODE.z1, MODE.z1 + 0.2, "brass"); box(P.modeBoard, x + o - 0.22, x + o + 0.22, -9.8 + s * 0.98 - 0.36, -9.8 + s * 0.98 + 0.36, MODE.z1 - 0.01, MODE.z1 + 0.26, "solder", { density: 0.6 }); } }
{ const u = unit([0.32, 0.95, 0]), v = [-u[1], u[0], 0], at = (a) => [5.1 + u[0] * a, -18.1 + u[1] * a, MODE.z1 + 0.3], lamp = (a, l, w, h, material, extra) => add(p.box(at(a), [l, w, h], material, { u, v, ...extra }), P.modeBoard); lamp(0, 1.1, 1, 0.6, "plastic", { density: 1.3 }); for (const s of [-1, 1]) lamp(s * 0.78, 0.55, 1.05, 0.6, "solder", { density: 0.6 }); lamp(0, 0.35, 0.35, 0.2, "silicon", {}); }
tactile(P.modeSwitch, [9.3, 9.95, MODE.z1], X, Y);
ffc(P.modeSockets, [8.77, -17.3, MODE.z0], [-1, 0, 0], Y, COUNT.contacts, [-2.4, 1.1]); ffc(P.modeSockets, [8.75, 1.0, MODE.z0], [-1, 0, 0], Y, 10, [-2.4, 1.1]);
const ribbon = (part, points, width, wires) => { add(p.strip(points, "y", width, 0.24, "polyester", { smooth: true, limp: true }), part); for (let i = 0; i < wires; i++) { const o = (i - (wires - 1) / 2) * (width / (wires + 0.6)); add(p.strip(points.map(([x, y, z]) => [x, y + o, z]), "y", (width / wires) * 0.6, 0.05, "copper", { smooth: true, limp: true, density: 0.6 }), part); } };
const flat = (list, y) => list.map(([x, z, dy = 0]) => [x, y + dy, z]);
ribbon(P.mainRibbon, flat([[8.55, 29.2], [8.6, 27.2], [9.2, 25], [10.3, 23.3], [10.3, 21.7], [8.6, 21.35], [6.8, 21.5], [5.3, 22.8], [4, 24.8], [2.4, 25.9], [0.6, 26], [-2, 25.2], [-4.4, 23.6], [-5.55, 21.6], [-5.4, 20.1], [-4.2, 20.1], [-2.2, 20.8], [1, 21.1], [6, 21.1], [10, 21.45], [13.5, 22.3], [17, 22.7], [20, 22.4], [23, 21.2], [25.3, 18.8], [26.75, 15.8], [27.05, 11.75]], -17.2), 7.6, COUNT.contacts);
ribbon(P.sideRibbon, flat([[8.6, 29.2], [8.7, 26.8], [9.3, 25], [11, 23.4], [13.3, 21.9], [13.9, 20.8], [12.8, 20.4], [9, 20.3], [5.8, 20.3], [4.4, 21.0], [2.5, 23.2], [0.8, 24.6], [-0.6, 24.95], [-3.95, 25]], 1.1), 5.4, 10);
for (const [x, y] of [[3, 9], [15.7, 9], [11.2, -29.5]]) bolt(P.modeScrew, [x, y, MODE.z0 - 0.65], Z, 3.55);
bolt(P.modeScrew, [12, -17, 36.0], Z, 3.15, { R: 2.4, H: 0.7, r: 0.7 });

for (const s of [-0.9, 0, 0.9]) add(p.wire([[-17.5, -13.2, 43.55, 1], [-13, -13.2, 43.6, 1], [-8.8, -13.2, 43.55, 1], [-4.6, -13.6, 42.9, 0.8], [-1, -14.7, 42.15, 0.4], [2, -16.4, 40.9, 0], [4.1, -17.5, 38.9, 0], [4.7, -17.7, 36.4, 0]].map(([x, y, z, k]) => [x, y + s * (TILT[1] * k + 1 - k), z + s * TILT[2] * k]), 0.95, "polycarbonate", { smooth: true }), P.lightPipe);
box(P.lightPipe, 1.9, 4.6, -20.4, -16.4, 38.95, 40.6, "polycarbonate");
tube(P.lightPipe, [3.4, -22.7, 39.75], "z", 2.35, 1.1, 1.66, "polycarbonate"); rod(P.lightPipe, [3.4, -20.6, 39.75], "z", 0.6, 1.6, "polycarbonate");
box(P.lightPipe, -16.1, -8.2, -15.8, -11.0, 45.95, 46.65); box(P.lightPipe, -11.6, -9.6, -14.6, -11.8, 44.2, 45.9); tube(P.lightPipe, [-6.8, -13.1, 46.38], "z", 1.9, 1.1, 1.0);
bolt(P.lightScrews, [3.4, -22.7, 38.2], Z, 3.55);
bolt(P.lightScrews, [-6.8, -13.1, 45.2], Z, 3.45);
postUp(LID, 3.4, -22.7, 1.5, 0.62, 40.75); postUp(LID, -6.8, -13.1, 1.45, 0.62, 47.05);

const TW = { c: [-16.78, 1.3, 38.6], r: 4.45 }, drum = (a, n = 0, dx = 0) => [TW.c[0] + dx, TW.c[1] + TILT[1] * a + ACROSS[1] * n, TW.c[2] + TILT[2] * a + ACROSS[2] * n];
M.mark("thumb-wheel.rims", { min: [TW.c[0] - 4.8, drum(-8.3)[1], drum(8.45)[2]], max: [TW.c[0] + 4.8, drum(8.45)[1], drum(-8.3)[2]] });
for (const [a0, a1] of [[-8.3, -0.82], [0.92, 8.45]]) {
  const m = (a0 + a1) / 2, l = a1 - a0;
  tube(P.thumbWheel, drum(m), TILT, TW.r, 4.0, l, "aluminium", { density: 1.25 });
  add(p.array(TILT, COUNT.thumbRibs, [p.box([TW.c[0] + TW.r + 0.15, drum(m)[1], drum(m)[2]], [0.36, l - 0.3, 0.42], "aluminium", { u: X, v: TILT, density: 1.25 })], "aluminium", { at: TW.c }), P.thumbWheel);
}
tube(P.thumbWheel, drum(0.05), TILT, 4.35, 3.95, 1.78, "aluminium", { density: 1.25 });
for (const s of [-1, 1]) {
  rod(P.thumbWheel, drum(s * 7.3), TILT, 4.0, 2.0, "plastic", { density: 0.9 }); tube(P.thumbWheel, drum(s * 5.2), TILT, 3.95, 0.62, 1.8, "plastic", { density: 1.05 });
  tube(P.thumbWheel, drum(s * 3.3), TILT, 3.95, 3.15, 2.1, "plastic", { density: 1.05 }); tube(P.thumbWheel, drum(s * 3.3), TILT, 1.65, 0.62, 2.1, "plastic", { density: 1.05 });
  for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2 + Math.PI / 4; add(p.box(drum(s * 3.3, Math.sin(t) * 2.4, Math.cos(t) * 2.4), [1.6, 2.1, 0.75], "plastic", { u: [Math.cos(t), ACROSS[1] * Math.sin(t), ACROSS[2] * Math.sin(t)], v: TILT }), P.thumbWheel); }
}
tube(P.thumbWheel, drum(0.15), TILT, 3.95, 3.02, 4.3, "plastic", { density: 1.05 });
rod(P.thumbMagnet, drum(0.15), TILT, 3.0, 4.3, "magnet");
const SB = { x0: -9.05, x1: -8.0 };
const F = P.thumbFrame;
box(F, -13.8, -12.2, -20.3, 12.2, 10.7, 19); box(F, -13.2, -6.0, -20.3, 12.3, 18.95, 20.3); box(F, -13.8, -8.0, -10.5, 12.2, 9.6, 10.8); box(F, -13.8, -12.2, -20.3, -10.4, 9.6, 10.8); box(F, -12.3, -8, -20.3, -19.5, 9.6, 10.8); box(F, -12.3, -8, -16, -10.4, 9.6, 10.8);
for (const y of [-20, -15.8, -6, 1.15, 8.8]) box(F, -12.25, -7.6, y - 0.4, y + 0.4, 10.75, 19);
slab(F, [[[-33.2, 32.7], [-33.2, 29.4], [-30.3, 24.7], [-26.8, 21.2], [-24, 20.2], [-22.4, 19], [13.6, 19], [16, 21.2], [18.6, 24], [25.2, 24], [25.2, 27.3], [17.2, 27.6], [14.5, 28.8], [14.5, 31.6], [8.3, 31.8], [-12.2, 31.3], [-13, 32.7]], ring(-9.9, 23.6, 1.0, 14), ring(12.2, 24.1, 1.0, 14), ring(12.1, 29, 1.0, 14), [[-3.6, 23.2], [5.2, 23.2], [5.2, 27.4], [0.3, 27.4], [0.3, 30.7], [-4.1, 30.7], [-4.1, 27.4], [-3.6, 27.4]], [[-24.6, 27.4], [-17.4, 27.4], [-17.4, 31], [-24.6, 31]]], -7.95, -6.05);
rib(F, -6.2, -17.9, -1.6, -17.9, 0.8, 23.9, 27.5); plate(F, [[[-7.9, -12.8], [2.3, -12.8], [2.3, -39.8], [-2.9, -39.5], [-7.9, -32.6]], ring(-2.5, -25.6, 0.95, 14)], 31.2, 32.8);
for (const [x0, y0, x1, y1] of [[-7.0, -24.8, -7.0, -32.7], [-7.0, -32.7, -2.2, -39], [-2.2, -39.1, 2.2, -39.3]]) rib(F, x0, y0, x1, y1, 1.3, 28.9, 31.3);
box(F, -6.1, 1.6, -29.8, -29, 27.4, 31.3);
across(F, [[-7.3, 32.7], [2.2, 32.7], [2.2, 26.6], [-5, 22.8], [-5.2, 20.2], [-7.3, 20.2]], -13.9, -13);
plate(F, [[-6.3, -13.2], [2.2, -13.2], [2.2, -4.3], [-6.3, -4.3]], 27.9, 28.85);
box(F, -6.1, 2.0, -10.3, -5.0, 29.6, 31.1); box(F, -6.1, -2.4, -10.3, -5.0, 28.8, 29.7); box(F, -6.1, 1.4, -12.7, -11.4, 28.8, 31.1);
across(F, [[-6.2, 28], [2, 28], [2, 26], [-4.8, 23.4], [-6.2, 23.4]], -8.2, -7.4);
plate(F, [[-6.3, 0.3], [2, 0.3], [2, 9.7], [-6.3, 9.7]], 27.9, 28.9); box(F, -5.8, 1.9, 0.5, 1.3, 28.8, 31.2); box(F, -5.8, 1.9, 6.4, 10.8, 28.8, 31.2); box(F, -5.8, 1.9, 1.2, 6.5, 29.45, 31.2);
across(F, [[-6.1, 28], [1, 28], [1, 24.4], [-1.2, 21], [-4.6, 17.6], [-6.1, 17.6]], 8.3, 9.1); box(F, -8.6, 1.9, 8.9, 10.2, 31.1, 32.8);
plate(F, [[[-8.2, 8.7], [0.8, 8.7], [0.8, 25.5], [-8.2, 25.5]], ring(-2.9, 20.2, 0.95, 14), ring(-3.05, 13.25, 0.95, 14)], 25.6, 27.4);
plate(F, [[[-6.2, 10.4], [0.7, 10.4], [0.7, 16], [-6.2, 16]], ring(-3.05, 13.25, 0.95, 14)], 27.35, 28.6); plate(F, [[[-5.6, 10.4], [-0.8, 10.4], [-0.8, 14.8], [-5.6, 14.8]], ring(-3.05, 13.25, 0.95, 14)], 28.55, 30.35);
tube(F, [-1.15, -2.6, 29.6], "z", 1.6, 0.95, 2.8); box(F, -6.1, -2.4, -4.5, 0.5, 28.0, 28.85); box(F, 0.2, 2.0, -4.5, 0.5, 28.0, 28.85);
bolt(P.thumbScrews, [-2.9, 20.2, 25.2 - 0.25], Z, 3.55); bolt(P.thumbScrews, [-2.5, -25.6, 30.5], Z, 3.55);
bolt(P.sideScrews, [-3.05, 13.25, 31.05], DOWN, 3.55); bolt(P.sideScrews, [-1.15, -2.6, 31.7], DOWN, 3.55);
const flap = (a0, a1, [x0, n0], [x1, n1], h, extra = {}) => { const a = (a0 + a1) / 2, l = Math.hypot(x1 - x0, n1 - n0), u = [(x1 - x0) / l, ACROSS[1] * ((n1 - n0) / l), ACROSS[2] * ((n1 - n0) / l)]; add(p.box(drum(a, (n0 + n1) / 2, (x0 + x1) / 2), [l, a1 - a0, h], "plastic", { u, v: TILT, ...extra }), F); };
flap(-10.3, -9.0, [1.1, -1.75], [9.6, -6.4], 5.1); flap(-8.95, -8.62, [0.4, -1.7], [3.9, -1.7], 3.7);
flap(9.1, 10.5, [1.5, -1.1], [10.4, -3.6], 3.4); flap(9.1, 10.5, [2.6, -3.6], [7.2, -6.4], 2.0); flap(8.72, 9.15, [0.4, -1.4], [3.8, -1.4], 3.7);
for (const s of [-1, 1]) for (const [n0, n1] of [[-2.5, -7.0], [-4.1, -8.4]]) flap(s * 8.3 - 0.35, s * 8.3 + 0.35, [4.9, n0 + (s > 0 ? 0.8 : 0)], [10.6, n1 + (s > 0 ? 2.6 : 0)], 0.65);
across(F, [[-10.5, 34.6], [-3.8, 37.6], [-1.2, 33.8], [-0.8, 31.1], [0, 31], [0, 29.5], [-6.2, 29.3], [-7.2, 33.6]], -10.35, -9.0);
slab(F, [[-10.2, 29], [-3.4, 29], [-3, 32], [-4.1, 35.4], [-9.8, 38.2], [-10.3, 36]], -5.8, -4.5); slab(F, [[-5.4, 31], [-4.2, 39.6], [6.4, 39.5], [8.3, 37.9], [5.4, 29.6], [1, 29.6], [1, 34.4], [-1.6, 34.4], [-1.6, 31]], -7.3, -6.3);
add(p.cone(drum(-0.2), TILT, [6.2, 6.2], 14.8, "plastic", { inner: 5.6, inner2: 5.6, arc: [65, 166] }), F);
slab(P.sideBoard, [[[-25, 26], [-12.8, 26], [-11.4, 24.6], [-8.6, 21.3], [12.4, 21.3], [14.2, 22.2], [14.9, 24.2], [14.2, 26.2], [12.2, 27.1], [10, 27.1], [9.9, 28.9], [2.7, 28.9], [2.7, 34], [6.2, 34], [6.2, 35.3], [3.8, 35.6], [3.8, 37.7], [6.2, 37.9], [6.2, 39.4], [-2.5, 39.4], [-4, 38], [-4, 32.8], [-25, 32.8]], ring(-9.9, 23.6, 1.0, 14), ring(12.2, 24.1, 1.0, 14), ring(-15.6, 29.3, 1.3, 14)], SB.x0, SB.x1, "pcb");
for (const x of [SB.x0 + 0.05, SB.x1 - 0.05]) slab(P.sideBoard, [[-24.4, 26.6], [-12.4, 26.6], [-8, 22], [12.4, 22], [14.2, 24.2], [12, 26.4], [9.2, 26.6], [9.2, 28.3], [2, 28.4], [2, 38.6], [-3.3, 38.6], [-3.4, 32.2], [-24.4, 32.2]], x - 0.05, x + 0.05, "copper", { density: 0.22 });
for (const y of [-23.2, -21.1, -19.1]) { tube(P.sideBoard, [-8.52, y, 29.5], "x", 0.75, 0.3, 1.1, "copper"); rod(P.sideBoard, [-8.0, y, 29.5], "x", 0.55, 2.5, "solder", { density: 0.7 }); }
for (const [y, z] of L.sideDots) rod(P.sideBoard, [SB.x1 + 0.1, y, z], "x", 0.42, 0.3, "solder", { density: 0.7 });
for (const [y, z] of [[-8.35, 29.75], [5.35, 25.6]]) tactile(P.sideSwitches, [SB.x0, y, z], Y, Z.map((v) => -v));
ffc(P.sideBoard, [SB.x1, 0.7, 25.0], Z, [0, -1, 0], 10, [-2.4, 1.0]);
{ const x = SB.x0; box(P.sideBoard, x - 0.95, x, -1.5, 1.3, 36.0, 37.6, "plastic", { density: 1.3 }); box(P.sideBoard, x - 0.7, x - 0.45, -0.8, 0.6, 36.3, 37.3, "copper"); for (const [y, z] of [[-1.1, 35.6], [0.9, 35.6], [-0.1, 38]]) box(P.sideBoard, x - 0.3, x, y - 0.25, y + 0.25, z - 0.5, z + 0.5, "brass"); for (const y of [-2.7, 2.8]) { box(P.sideBoard, x - 0.7, x, y - 0.4, y + 0.4, 36.7, 38.4, "ceramic"); for (const z of [36.9, 38.2]) box(P.sideBoard, x - 0.72, x, y - 0.42, y + 0.42, z - 0.2, z + 0.2, "solder", { density: 0.6 }); } }
{
  const on = (deg, r = 6.45) => { const t = (deg * Math.PI) / 180; return [Math.cos(t) * r, Math.sin(t) * r]; }, at = ([dx, n], a) => drum(a, n, dx), arc = (from, to) => Array.from({ length: 9 }, (_, i) => on(from + ((to - from) * i) / 8));
  for (const [a0, a1] of [[-5.8, -2.8], [3.0, 6.0]]) add(p.strip(arc(13, -57).map((q) => at(q, (a0 + a1) / 2)), TILT, a1 - a0, 0.2, "copper", { smooth: true }), P.shieldSpring);
  add(p.strip([...arc(13, -48), [3.3, -5.15], [2.95, -5.75], [3.4, -6.45], [5.2, -6.75], [7.75, -6.85]].map((q) => at(q, 0.1)), TILT, 5.9, 0.2, "copper", { smooth: true }), P.shieldSpring);
  for (const [dx0, dx1, w, h, d] of [[7.05, 7.7, 4.8, 2.0, 0.7], [8.8, 9.4, 4.6, 2.0, 0.7]]) add(p.box(at([(dx0 + dx1) / 2, -6.8], 0.1), [dx1 - dx0, w, h], "solder", { u: X, v: TILT, r: 0.25, density: d }), P.shieldSpring);
  for (const [dx0, dx1, w, h] of [[6.35, 7.1, 4.4, 1.9], [5.65, 6.35, 4.2, 1.4], [4.9, 5.65, 3.8, 0.85]]) add(p.box(at([(dx0 + dx1) / 2, -6.75], 0.1), [dx1 - dx0, w, h], "solder", { u: X, v: TILT, r: 0.25, density: 0.7 }), P.shieldSpring);
  add(p.box(at([8.255, -6.8], 0.1), [1.02, 4.0, 1.5], "solder", { u: X, v: TILT, density: 0.7 }), P.shieldSpring);
  add(p.box(at([8.255, -6.8], 0.1), [1.04, 4.1, 1.6], "pcb", { u: X, v: TILT, density: -1 }), P.sideBoard);
}
for (const [x, y, z, sx] of [[-9.7, -9.9, 23.6, 1], [-9.7, 12.2, 24.1, 1], [-10.8, 12.2, 29, 1], [-17.05, -7.9, 14.2, 1], [-17.15, 4.9, 11.7, 1]]) bolt(P.sideScrews, [x, y, z], [sx, 0, 0], 3.55);
for (const [y, z, x1] of [[-9.9, 23.6, -4.9], [12.2, 24.1, -4.9]]) tube(F, [(-6.1 + x1) / 2, y, z], "x", 1.55, 0.7, x1 + 6.1);
tube(F, [-9.05, 12.1, 29], "x", 1.75, 1.0, 2.2);
for (const [y, z] of [[-7.9, 14.2], [4.9, 11.7]]) rod(F, [-13.0, y, z], "x", 1.0, 1.62, "plastic", { density: -1 });
for (const [y, z] of [[-13.9, 14.2], [10.6, 11.6]]) rod(F, [-14.8, y, z], "x", 0.55, 2.1);
const G = P.sideButtons, hoop = (points, x0, x1, t = 0.65) => points.forEach((a, i) => { const b = points[(i + 1) % points.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); add(p.box([(x0 + x1) / 2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [x1 - x0, l + t * 0.6, t], "plastic", { u: X, v: [0, (b[0] - a[0]) / l, (b[1] - a[1]) / l] }), G); });
for (const [{ c }, a0, a1, q0, q1, round, face] of [[L.sideSlots[0], -6, 5.35, -1.72, 1.15, 1, -23.4], [L.sideSlots[1], -5.6, 5.5, -1.8, 1, -1, -23.0]]) {
  const r = (q1 - q0) / 2, qm = (q0 + q1) / 2, e = round > 0 ? a1 - r : a0 + r, sq = round > 0 ? a0 : a1, inner = -15.8, at = (x, a, q) => [x, c[0] + TILT[1] * a + ACROSS[1] * q, c[1] + TILT[2] * a + ACROSS[2] * q], turn = round > 0 ? [160.7, 340.7] : [-19.3, 160.7];
  const wall = (x0, x1, a, b, qa, qb, extra = {}) => add(p.box(at((x0 + x1) / 2, (a + b) / 2, (qa + qb) / 2), [x1 - x0, Math.abs(b - a), Math.abs(qb - qa)], "plastic", { u: X, v: TILT, ...extra }), G);
  wall(face, inner, sq, e, q1 - 0.8, q1); wall(face, inner, sq, e, q0, q0 + 0.8); wall(face, face + 1.25, sq, e, q0 + 0.8, q1 - 0.8); wall(face + 0.2, inner, sq, sq + round * 0.85, q0 + 0.8, q1 - 0.8); wall(face + 0.2, inner, -0.55, 0.35, q0 + 0.8, q1 - 0.8);
  add(p.cone(at((face + inner) / 2, e, qm), "x", [r, r], inner - face, "plastic", { inner: r - 0.8, inner2: r - 0.8, arc: turn }), G); add(p.cone(at(face + 0.62, e, qm), "x", [r - 0.8, r - 0.8], 1.24, "plastic", { arc: turn }), G);
}
const REARBTN = [[-13.8, 33.2], [-10.6, 31.5], [-8.9, 29.9], [-4, 30.2], [-4, 23.9], [-13.7, 23.9]], FRONTBTN = [[-0.2, 28.7], [2.4, 26.9], [6, 25.3], [9.4, 25], [9.4, 19.5], [-0.2, 19.5]];
for (const [poly, sw] of [[REARBTN, [-8.3, 30]], [FRONTBTN, [5.3, 25.7]]]) { hoop(poly, -15.8, -14.4); slab(G, poly, -16.8, -15.75); box(G, -15.8, -11.3, sw[0] - 0.8, sw[0] + 0.8, sw[1] - 0.8, sw[1] + 0.8); }
for (const [y0, y1, z0, z1] of [[-13.8, -4, 17.9, 18.55], [-10.7, -10, 13.9, 23.9], [-6.4, -5.7, 9.7, 23.9], [-6.4, -0.4, 13.1, 13.75], [-0.4, 9.5, 13.6, 14.25], [-7, 13.7, 9.4, 10.0], [-0.4, 0.3, 9.7, 19.6], [2.5, 3.1, 9.7, 13.8], [7, 7.7, 9.7, 19.6]]) box(G, -16.6, -14.5, y0, y1, z0, z1);
for (const [y, z] of [[-7.9, 14.2], [4.9, 11.7]]) { tube(G, [-15.2, y, z], "x", 1.9, 1.0, 2.55); } tube(G, [-14.8, -13.9, 14.2], "x", 1.15, 0.6, 0.8); box(G, -15.4, -14.6, -12.9, -9.7, 13.9, 14.5); tube(G, [-14.8, 10.6, 11.6], "x", 1.15, 0.6, 0.8); box(G, -15.4, -14.6, 7.4, 9.6, 11.3, 11.9);
box(LID, -18.6, -13.4, -2.5, -1.4, 16.8, 23.2);

{
  const tilt = 0.2, U = [1, 0, tilt], at = (x) => 5.25 + tilt * (x + 22), long = Math.hypot(1, tilt);
  const lay = (part, x0, x1, ya, yb, up0, up1, material = "plastic", extra = {}) => { const xm = (x0 + x1) / 2, um = (up0 + up1) / 2, y0 = Math.min(ya, yb), y1 = Math.max(ya, yb); add(p.box([xm - (um * tilt) / long, (y0 + y1) / 2, at(xm) + um / long], [(x1 - x0) * long, y1 - y0, up1 - up0], material, { u: U, v: Y, ...extra }), part); };
  const ab = (part, a0, a1, b0, b1, up0, up1, material = "plastic", extra = {}) => { const slip = part === P.gestureBoard ? 0 : (((up0 + up1) / 2) * tilt) / long; lay(part, -22 + a0 * 0.98 + slip, -22 + a1 * 0.98 + slip, b0 - 18, b1 - 18, up0, up1, material, extra); };
  const hole = (part, x, y, r, up = 0, h = 1.02, material = "pcb") => add(p.cyl([x, y, at(x) + up], [-tilt, 0, 1], r, h, material, { density: -1 }), part);
  for (const [a0, a1, b0, b1] of [[-12.2, -7.2, 1, 11.4], [-11.2, -7.2, 11.4, 12.3], [-7.2, -5.6, -4.2, 13.8], [-5.6, -1.9, -4.2, 15], [-1.9, 1.25, 8.4, 15], [-1.9, 1.25, -9, 4.2], [-10.1, -7.2, -4.2, 1], [-12, -10.1, -0.2, 1], [-3.6, -1.9, -16.3, -4.2], [-5, -3.6, -5.5, -4.2], [-1.9, 1.25, -16.3, -9], [1.25, 5.4, -16.3, -9], [-1.9, -0.9, 4.2, 5], [-1.9, -0.9, 7.6, 8.4]]) { ab(P.gestureBoard, a0, a1, b0, b1, -0.5, 0.5, "pcb"); if ((a1 - a0) * (b1 - b0) > 6) ab(P.gestureBoard, a0, a1, b0, b1, 0.4, 0.5, "copper", { density: 0.24 }); }
  for (const [a, b] of [[-1.1, 11.6], [-1.1, 12.4], [-1.1, -0.3]]) hole(P.gestureBoard, -22 + a * 0.98, b - 18, 1.1);
  for (const [q, r] of [[[-12, 10.5], [-12, 2.6]], [[-12, 2.6], [-9.6, -0.8]], [[-9.6, -0.8], [-2.2, -7.8]], [[-2.2, -7.8], [0.8, -10.4]], [[0.8, -10.4], [3.7, -10.5]]]) { const l = Math.hypot(r[0] - q[0], r[1] - q[1]), xm = -22 + ((q[0] + r[0]) / 2) * 0.98; add(p.box([xm, (q[1] + r[1]) / 2 - 18, at(xm) + 0.55], [l, 0.5, 0.16], "solder", { u: unit([r[0] - q[0], r[1] - q[1], (r[0] - q[0]) * tilt]), v: unit([-(r[1] - q[1]), r[0] - q[0], -(r[1] - q[1]) * tilt]), density: 0.45 }), P.gestureBoard); }
  for (const [x, y] of [[-21, -28.5], [-31.6, -15.2], [-29.4, -11.4]]) add(p.cyl([x, y, at(x) - 0.6], [-tilt, 0, 1], 0.42, 0.3, "solder", { density: 0.7 }), P.gestureBoard);
  const bracket = P.gestureFrame, sheet = P.gestureClip;
  for (const [x, y] of [[-26.4, -5.6], [-26.3, -17.8]]) { hole(P.gestureBoard, x, y, 1.05); bolt(P.gestureScrews, [x, y, at(x) - 1.2], Z, 3.5); post(bracket, x, y, 1.75, 0.72, at(x) + 0.85, at(x) + 2.3); }
  ab(bracket, -12.3, -7, 10.4, 13.4, 0.6, 1.85); ab(bracket, -7, -5.7, 10.9, 14.6, 0.6, 1.85); ab(bracket, -3.2, 0.5, 13.3, 15.2, 0.6, 1.85); ab(bracket, -0.5, 0.5, 11.2, 13.3, 0.6, 1.85); ab(bracket, -5.7, -3.2, 13.7, 15.2, 0.6, 1.85); ab(bracket, 0.4, 3.4, 13.4, 14.6, 1.2, 2.1); ab(bracket, 1.4, 6.3, 16.1, 17.1, 0.9, 2.1); ab(bracket, 2.6, 3.6, 14.4, 16.4, 1.2, 2.1);
  ab(bracket, -12.3, -5.8, -1, 1.8, 0.6, 1.85); ab(bracket, -6.9, -2.2, -2.3, -1.5, 0.6, 1.85); ab(bracket, -3.3, -1.7, -1.5, 2.2, 0.6, 1.85);
  for (const [y, i] of [[-28.5, 0], [-30.6, 1], [-32.7, 2]]) { hole(P.gestureBoard, -18.4, y, 0.45); rod(P.gestureBoard, [-18.4, y, at(-18.4) - 0.2], "z", 0.44, 2.0, "solder", { density: 0.7 }); rod(P.gestureBoard, [-18.4, y, at(-18.4) + 0.68], "z", 0.75, 0.3, "solder", { density: 0.7 }); }
  { const [x, y] = [-30.2, -11.65], up = unit([-tilt, 0, 1]), ey = unit(U); tactile(P.gestureSwitch, [x - 0.1, y, at(x) + 0.5], Y, ey.map((v) => -v)); }
  ab(sheet, -3.8, 3.2, 1.6, 2.4, 2.7, 3.0, "steel"); ab(sheet, -3.8, 1.2, 2.4, 8.7, 2.7, 3.0, "steel"); ab(sheet, 2.2, 3.2, 2.4, 8.7, 2.7, 3.0, "steel"); ab(sheet, 1.2, 2.2, 5, 8.7, 2.7, 3.0, "steel"); ab(sheet, -3.8, -2.3, 8.7, 10, 2.7, 3.0, "steel"); ab(sheet, -1, 3.2, 8.7, 10, 2.7, 3.0, "steel"); ab(sheet, -3.8, 3.2, 10, 10.9, 2.7, 3.0, "steel"); hole(sheet, -22.4, -11.8, 1.0, 2.9, 0.32, "steel");
  for (const b of [3.0, 9.4]) ab(sheet, -7.3, -3.7, b - 0.32, b + 0.32, 2.7, 3.0, "steel"); ab(sheet, -10, -7.2, 2.7, 9.8, 2.7, 3.0, "steel"); ab(sheet, -11.2, -10, 4.6, 8, 2.7, 3.0, "steel");
  ab(bracket, -3.3, 3.4, 1.1, 4.2, 1.85, 2.68); ab(bracket, -3.3, 3.4, 8.2, 11.2, 1.85, 2.68); ab(bracket, -3.3, -1.7, 4.1, 8.3, 1.85, 2.68); ab(bracket, 1.0, 3.4, 4.1, 8.3, 1.85, 2.68); tube(bracket, [-22.4, -11.8, at(-22.4) + 1.6], "z", 1.65, 0.64, 1.6);
  ab(bracket, 3.3, 5.0, 8.6, 9.6, 1.85, 2.6);
  plate(bracket, [[[-26, -1.2], [-15.2, -1.2], [-15.2, 7.3], [-24.8, 7.3], [-26, 6]], ring(-23.2, 0.4, 1.02, 14)], 5.12, 6.2); box(bracket, -20.6, -15.8, -2.6, -0.4, 6.15, 7.4);
  box(bracket, -16.4, -13, -10.5, -8.6, 8.0, 9.1); box(bracket, -16.4, -13, -14.6, -12.9, 8.0, 9.1); plate(bracket, [[[-13.1, -14.6], [-8.6, -14.6], [-8.6, -8.6], [-13.1, -8.6]], ring(-10.9, -11.5, 2.05, 18)], 8.0, 8.8); plate(bracket, [[[-13.1, -14.6], [-8.6, -14.6], [-8.6, -8.6], [-13.1, -8.6]], ring(-10.9, -11.5, 1.02, 14)], 9.42, 9.62);
  bolt(P.gestureScrews, [-22.4, -11.8, at(-22.4) + 3.8], DOWN, 3.6);
  for (const [x, y, z] of [[-23.2, 0.4, 4.42], [-18, -23.2, 5.85], [-10.9, -11.5, 8.75]]) bolt(P.gestureScrews, [x, y, z], Z, 3.55);
  postUp(LID, -23.2, 0.4, 1.7, 0.66, 6.25);
  plate(F, [[[-20.4, -23.4], [-19.5, -25.3], [-17.2, -25.9], [-11.6, -24.3], [-9.4, -21.4], [-7.9, -21.4], [-7.9, -19.4], [-13, -19.2], [-18.2, -21]], ring(-18, -23.2, 1.02, 14)], 8.62, 10.1); tube(F, [-18, -23.2, 7.56], "z", 1.9, 1.02, 2.1);
  rod(F, [-10.9, -11.5, 10.2], "z", 1.05, 1.2, "plastic", { density: -1 }); tube(F, [-10.9, -11.5, 11.9], "z", 1.5, 0.7, 2.3);
  postUp(LID, -18, -23.2, 1.5, 0.7, 10.15);
  const start = at(-18.4) + 1.0;
  for (const [i, y] of [-32.7, -30.6, -28.5].entries()) lead(P.gestureLead, [[-18.4, y, start - 0.1], ...L.wires.gesture[i], [-9.4, [-23.2, -21.1, -19.1][i], 29.5]], 0.19, 0.36, { smooth: false });
}

const HEADERS = [{ x: 30.65, ys: [-30.75, -32.3, -33.85], legs: 26.6, body: [28.4, 32, -36.2, -28.5], back: 0.6 }, { x: 29.65, ys: [7.7, 9.2, 10.7, 12.2], legs: 25.7, body: [27.2, 31, 5.3, 14.5], back: 0.9 }];
const crimp = (part, x, y) => box(part, x - 0.55, x + 0.55, y - 0.58, y + 0.58, 9.75, 14.0, "brass", { density: 0.7, hollow: 0.24 });
const CELL = { x0: -3.9, x1: 20.7, y0: -29.3, y1: -1.6, z0: 14.55, z1: 20.5 };
M.mark("battery.stack", { min: [CELL.x0, CELL.y0, CELL.z0], max: [CELL.x1, CELL.y1, CELL.z1] });
{
  const zm = (CELL.z0 + CELL.z1) / 2, xm = (CELL.x0 + CELL.x1) / 2, w = CELL.x1 - CELL.x0, h = CELL.z1 - CELL.z0;
  const track = (d) => { const r = h / 2 - d, a = w / 2 - h / 2, out = []; for (let i = 0; i <= 12; i++) { const t = -Math.PI / 2 + (i / 12) * Math.PI; out.push([xm + a + Math.cos(t) * r, -(zm + Math.sin(t) * r)]); } for (let i = 0; i <= 12; i++) { const t = Math.PI / 2 + (i / 12) * Math.PI; out.push([xm - a + Math.cos(t) * r, -(zm + Math.sin(t) * r)]); } return out; };
  const along = (points, y0, y1, material, extra = {}) => add(p.outline(points, y1 - y0, material, { view: "side", z: (y0 + y1) / 2, smooth: false, ...extra }), P.cell);
  along(track(0), CELL.y0, CELL.y1, "cell", { density: 0.92 });
  for (const d of [0.12, 0.62, 1.12, 1.62, 2.12, 2.6]) along([track(d), track(d + 0.12)], CELL.y0 + 0.6, CELL.y1 - 0.6, "copper", { density: 0.1 });
  box(P.cell, 1.5, 16.5, -26.5, -4.5, 14.2, 14.57, "polyester", { density: 0.8 }); add(p.box([13.93, -19.98, zm], [3.05, 18.75, 0.12], "nickel", { u: unit([1, -0.032, 0]), v: unit([0.032, 1, 0]), density: 0.8 }), P.cell); box(P.cell, 2.2, 5.3, -29.35, -24, zm - 0.06, zm + 0.06, "aluminium"); for (const [x, h] of [[3.75, 0], [14.15, 0.3]]) add(p.strip([[-33.35, 17.3], [-34.1, 18.45], [-33.5, 19.35 + h], [-32.3, 19.2 + h], [-31.2, 18.35 + h], [-30.2, 17.75 + h * 0.5], [-29.2, 17.52]].map(([y, z]) => [x, y, z]), X, 3.1, 0.13, "nickel", { smooth: true }), P.cell);
  box(P.cell, xm - 11, xm + 11, CELL.y0 - 2.0, CELL.y0 + 0.05, zm - 0.35, zm + 0.35, "aluminium", { density: 0.5 }); box(P.cell, xm - 11.2, xm + 11.2, CELL.y1 - 0.05, CELL.y1 + 0.9, zm - 1.6, zm + 1.6, "polyester", { density: 0.8 });
  box(P.cell, 2, 17, -27, -4, CELL.z1 - 0.02, CELL.z1 + 0.1, "polyester");
  const lean = [0, -0.5, 0.866], C = [9.1, -32.5, 16.62], on = (x, a, b) => [x, C[1] + lean[1] * a + 0.866 * b, C[2] + lean[2] * a + 0.5 * b];
  const chip = (x, a, w0, d0, h0, material, extra = {}) => add(p.box(on(x, a, 0.3 + h0 / 2), [w0, d0, h0], material, { u: X, v: lean, ...extra }), P.cellBoard), pad = (x0, x1, a0, a1) => add(p.box(on(9.1 + (x0 + x1) / 2, (a0 + a1) / 2, -0.47), [x1 - x0, a1 - a0, 0.34], "nickel", { u: X, v: lean }), P.cellBoard);
  add(p.box(C, [21, 4.1, 0.6], "pcb", { u: X, v: lean }), P.cellBoard); for (const s of [-1, 1]) add(p.box(on(9.1, 0, s * 0.27), [20, 3.6, 0.06], "copper", { u: X, v: lean, density: 0.5 }), P.cellBoard);
  for (const [x0, x1] of [[-9.8, -8.5], [-7, -2.95], [-0.6, 0.8], [3.2, 7.4], [8.7, 10.3]]) pad(x0, x1, -2, 1.2);
  chip(16.05, -0.8, 3.3, 2.8, 0.75, "plastic", { density: 1.4 }); add(p.box(on(16.6, -0.4, 1.1), [2, 2.7, 0.24], "copper", { u: X, v: lean }), P.cellBoard); for (const x of [14.75, 17.3]) chip(x, -0.8, 0.75, 2.8, 0.3, "copper");
  for (const [x, w0, a, d0] of [[0, 1.5, -0.2, 2.5], [2.3, 1.4, -0.2, 2.4], [4.1, 0.5, -0.9, 1.2], [5.4, 0.7, -0.8, 1.6], [6.5, 0.45, 0, 1.6], [8.35, 0.5, -0.6, 1.5], [9.75, 0.6, 0.1, 1.4], [11.85, 0.4, -0.2, 1.4]]) { chip(x, a, w0, d0, 0.5, "ceramic"); for (const s of [-1, 1]) chip(x, a + s * d0 * 0.38, w0 + 0.02, d0 * 0.25, 0.52, "solder", { density: 0.6 }); }
  const { x: px, ys, back } = HEADERS[0], cx = px - back;
  for (const [i, y] of ys.entries()) { const x = [18.5, 9.2, 0.2][i]; add(p.box(on(x, 0.1, -0.72), [1.5, 3, 0.8], "solder", { u: X, v: lean, r: 0.3, density: 0.7 }), P.cellBoard); lead(P.cellLead, [on(x, 0.7, -0.85), ...L.wires.battery[i], [cx + 0.45, y, 13.9], [cx, y, 13.3]], 0.22, 0.38, { smooth: false }); crimp(P.cellLead, cx, y); }
  box(P.cellLead, 29.0, 31.4, -35.1, -29.5, 9.6, 13.5, "plastic", { density: 1.2, hollow: 0.35 });
}
{
  const f = [13.0, 14.2], arm = (x0, y0, x1, y1, w, z0, z1) => rib(P.tray, x0, y0, x1, y1, w, z0, z1);
  plate(P.tray, loop(9.2, -17.1, 28.8, 40.8, 1.2), f[0], f[1]);
  for (const [x0, x1, y0, y1, z] of [[-5.2, -4.4, -37.5, 3.3, 17.3], [22.8, 23.6, -30, 3.3, 18], [-5.2, 23.6, 2.5, 3.3, 17.8], [-5.2, 5, -37.5, -36.7, 16.4], [4.9, 24.2, -37.5, -36.7, 17.9]]) box(P.tray, x0, x1, y0, y1, f[1] - 0.05, z);
  slab(P.tray, [[-37.5, f[0]], [-37.5, 17.9], [-35.9, 17.9], [-35.9, f[0]]], 23.4, 24.2);
  for (const x of [2.8, 14.8]) box(P.tray, x - 0.45, x + 0.45, -35, 1.5, 12.2, f[0] + 0.05);
  arm(-4, 5.9, -1.4, 1.2, 4.2, 11.2, 12.6); rod(P.tray, [-4, 5.9, 11.9], "z", 2.7, 1.4); arm(-2.6, 3.4, 0.2, -1.8, 1.0, 12.5, 13.05); box(P.tray, -3.2, 1.4, -2.6, 1.6, 12.5, 13.05);
  arm(27.05, -40.8, 20.4, -32.6, 4.6, 11.2, 12.4); rod(P.tray, [27.05, -40.8, 11.8], "z", 2.7, 1.2); box(P.tray, 18.4, 22.6, -35.2, -30.6, 12.3, 13.05);
  arm(-12.1, -38.8, -2, -32.2, 4.8, 10.9, 12.2); rod(P.tray, [-12.1, -38.8, 11.55], "z", 2.7, 1.3); box(P.tray, -4.6, 0.6, -35.2, -30.4, 12.1, 13.05);
  for (const [x, y, z] of [[-4, 5.9, 12.6], [27.05, -40.8, 12.4]]) { rod(P.tray, [x, y, (11.2 + z) / 2], "z", 1.0, z - 11.2 + 0.02, "plastic", { density: -1 }); bolt(P.trayScrews, [x, y, z + 0.65], DOWN, 3.55); }
}

const W = { y: 32.96, z: 21.8 }, hubAt = (x) => [x, W.y, W.z], spin = (count, of, material, extra = {}) => p.array("x", count, of, material, { at: hubAt(0), ...extra });
M.mark("wheel", { min: [5.2, W.y - 12.48, W.z - 12.48], max: [12.7, W.y + 12.48, W.z + 12.48] });
{
  const R = 12.32;
  for (const [x0, x1, r] of [[5.2, 6.1, 11.2], [6.1, 8.45, R], [8.45, 9.4, 12.08], [9.4, 11.8, R], [11.8, 12.7, 11.0]]) tube(P.wheel, hubAt((x0 + x1) / 2), "x", r, 8.2, x1 - x0, "steel");
  for (const [x0, x1, r0, r1, inner] of [[5.2, 5.5, 11.25, 11.98, 11.2], [5.5, 6.1, 11.98, R, 11.2], [11.8, 12.4, R, 11.88, 11.0], [12.4, 12.7, 11.88, 11.05, 11.0]]) add(p.cone(hubAt((x0 + x1) / 2), "x", [r0, r1], x1 - x0, "steel", { inner }), P.wheel);
  for (const x of [7.27, 10.6]) add(spin(COUNT.notches, [p.box([x, W.y, W.z + R + 0.07], [2.15, 0.44, 0.2], "steel")], "steel"), P.wheel);
  tube(P.teeth, hubAt(9.1), "x", 8.18, 6.95, 4.4, "steel");
  add(spin(COUNT.teeth, [p.box([9.1, W.y, W.z + 6.68], [4.4, 0.8, 0.62], "steel")], "steel"), P.teeth);
  for (const a of [-63, 57, 177]) add(p.cone(hubAt(9.1), "x", [8.06, 8.06], 4.36, "steel", { inner: 7.86, inner2: 7.86, arc: [a - 37, a + 37], density: -1 }), P.teeth);
  tube(P.hub, hubAt(4.95), "x", 8.4, 3.42, 0.8, "steel", { density: 0.75 });
  for (const [x0, x1] of [[5.4, 6.9], [11.3, 12.2]]) tube(P.hub, hubAt((x0 + x1) / 2), "x", 8.18, 7.1, x1 - x0);
  tube(P.hub, hubAt(3.85), "x", 1.74, 0.5, 3.1);
  tube(P.hub, hubAt(5.6), "x", 3.6, 0.55, 0.5); 
  rod(P.hub, hubAt(8.6), "x", 0.47, 15.2, "steel");
  tube(P.hubMagnet, hubAt(3.7), "x", 3.36, 1.76, 2.6, "magnet");
}
{
  const E = { x0: 8.6, x1: 12.5, y0: 28.8, y1: 37.12 };
  box(P.bar, E.x0, E.x1, E.y0, E.y1, 23.12, 25.05, "magnet"); box(P.alnico, E.x0, E.x1, E.y0, E.y1, 18.9, 20.9, "steel", { density: 0.95 });
  for (const s of [-1, 1]) { const y = s < 0 ? E.y0 : E.y1; box(P.poles, E.x0, E.x1, y, y + s * 1.15, 18.65, 25.2, "steel"); box(P.poles, E.x0, E.x1, y + s * 1.1, y + s * 1.5, 20, 23.6, "steel"); for (const a of [-22.5, -7.5, 7.5, 22.5]) { const t = (a * Math.PI) / 180, n = [0, s * Math.cos(t), Math.sin(t)]; add(p.box([(E.x0 + E.x1) / 2, W.y + n[1] * 5.68, W.z + n[2] * 5.68], [E.x1 - E.x0, 0.78, 0.95], "steel", { u: X, v: [0, -n[2], n[1]] }), P.poles); } }
  for (const [y0, y1] of [[29.55, 31.95], [34.0, 36.4]]) { const n = 11, step = (y1 - y0) / n; for (let i = 0; i < n; i++) { const a = y0 + i * step + 0.03, b = y0 + (i + 1) * step - 0.03; for (const [x0, x1, z0, z1] of [[7.45, 8.5, 17.35, 22.6], [12.6, 13.95, 17.35, 22.6], [8.5, 12.6, 17.35, 18.7], [8.5, 12.6, 21.1, 22.6]]) box(P.windings, x0, x1, a, b, z0, z1, "copper", { density: 0.62 }); } }
  const H = P.holder;
  for (const y of [29.3, 32.2, 33.75, 36.6]) for (const [z0, z1] of [[17.0, 18.8], [21.0, 22.95]]) box(H, 7.3, 14.1, y - 0.18, y + 0.18, z0, z1);
  slab(H, [[27.4, 16.6], [38.6, 16.6], [38.6, 23.6], [36.6, 25.6], [27.4, 25.6]], 13.95, 15.4); rod(H, hubAt(14.68), "x", 0.5, 1.47, "plastic", { density: -1 });
  for (const y of [28.3, 37.6]) box(H, 12.5, 14.0, y - 0.45, y + 0.45, 18.6, 25.2);
  box(H, 15.3, 16.3, 31.2, 34.8, 19.8, 23.8); rod(H, hubAt(15.8), "x", 0.5, 1.02, "plastic", { density: -1 });
  slab(H, [[22, 10.6], [44, 10.6], [44, 13.6], [39.4, 16.8], [27, 16.8], [22.8, 13.6]], 13.9, 15.3);
  add(p.cone(hubAt(9.2), "x", [13.65, 13.65], 9.6, "plastic", { inner: 12.85, inner2: 12.85, arc: [126, 232] }), H);
  slab(H, [[[21.6, 10.6], [44, 10.6], [44, 13.6], [39.6, 17.4], [38.6, 23], [36.2, 26.2], [29.8, 26.2], [27.4, 23], [26.4, 17.4], [22, 15]], ring(W.y, W.z, 3.62, 24)], 2.45, 4.35);
  box(H, 0.9, 2.3, 30.6, 35.4, 19.4, 24.2); rod(H, hubAt(1.6), "x", 0.5, 1.42, "plastic", { density: -1 }); for (const [y0, y1] of [[29.2, 30.8], [35.2, 36.8]]) box(H, 0.9, 2.6, y0, y1, 19.4, 24.2);
  box(H, 5.5, 13.2, 17.15, 19.4, 10.8, 20.5); box(H, 6.0, 12.2, 17.1, 19.5, 20.4, 22.5); box(H, 6.2, 11.85, 16.6, 17.55, 21.5, 25.9); box(H, 4.3, 5.6, 18.4, 20.0, 14.4, 23.8); box(H, 4.3, 5.6, 19.0, 21.6, 12.2, 14.6); box(H, 13.1, 15.3, 16.7, 19.4, 14.6, 20.4); box(H, 13.0, 14.0, 19.3, 22.4, 12.2, 14.7);
  box(H, 8, 10.4, 19.4, 23.4, 11.05, 12.6);
  box(H, 3.2, 14.5, 43.5, 45.2, 9.7, 15.3); box(H, 1.4, 3.3, 42.4, 45.2, 9.7, 14.2); box(H, 14.4, 16.8, 42.4, 45.2, 9.7, 14.2); box(H, -0.7, 18.8, 47.2, 48.6, 10.4, 12.7); for (const x of [0.8, 17.2]) box(H, x - 0.8, x + 0.8, 44.5, 47.3, 9.7, 11.4);
  for (const [x, y] of [[-0.7, 41.75], [18.65, 41.9]]) { tube(H, [x, y, 9.15], "z", 3.2, 1.02, 2.8);  bolt(P.wheelScrews, [x, y, 11.2], DOWN, 4.6); }
  box(H, 15.2, 19.4, 17.2, 18.9, 12.6, 14.4); box(H, 18.65, 19.6, 17.2, 18.9, 9.3, 12.7); box(H, 15.2, 16.5, 17.2, 18.9, 9.3, 12.7); box(H, 15.4, 19.4, 17.2, 18.8, 7.75, 9.4); box(H, 13.8, 15.4, 17.5, 23, 12.4, 14.6);
  const pins = [24, 25.55, 27.05, 28.6];
  box(P.coilPlug, 15.4, 18.2, 22.9, 29.9, 18.4, 19.8, "plastic", { density: 1.2 }); box(P.coilPlug, 15.0, 18.2, 22.9, 29.9, 13.5, 18.4, "plastic", { density: 1.1, hollow: 0.7 }); box(H, 15.3, 15.6, 27.4, 30.2, 19, 22);
  for (const [i, y] of pins.entries()) { box(P.coilPlug, 16.55, 17.25, y - 0.35, y + 0.35, 16.0, i % 2 ? 24.8 : 22.4, "brass"); if (i !== 2) { box(P.coilPlug, 15.5, 16.55, y - 0.52, y + 0.52, 13.75, 16.4, "brass", { density: 0.85, hollow: 0.26 }); box(P.coilPlug, 15.5, 17.35, y - 0.55, y + 0.55, 16.3, 18.1, "brass", { density: 0.8, hollow: 0.24 }); } if (i % 2) add(p.coil([16.9, y, 24.1], "z", 0.62, 1.1, 4, 0.12, "copper"), P.coilPlug); }
  add(p.wire([[16.9, 28.7, 24.3], [16.5, 29.4, 25.0], [15.2, 30.2, 25.9], [13.6, 30.7, 25.2], [13.4, 30.7, 22.7]], 0.09, "copper", { smooth: true }), P.coilPlug); add(p.wire([[16.9, 25.6, 24.4], [16.5, 27.2, 25.2], [15.4, 32, 26.0], [13.6, 35.2, 25.4], [13.4, 35.2, 22.7]], 0.09, "copper", { smooth: true }), P.coilPlug);
  add(p.strip([[17.2, 24.4, 22.7], [15.6, 24.4, 22.9], [14.2, 25.4, 24.1], [13.3, 26.6, 25.3]], Y, 2.6, 0.2, "copper"), P.coilPlug);
}
const EB = { x0: -1.35, x1: -0.2 };
slab(P.encoder, [[[12.6, 12.8], [20, 12.8], [21.6, 12.6], [24.2, 12.7], [25.2, 13.6], [35, 13.6], [35.5, 14.2], [35.5, 20.8], [34.6, 22.9], [32, 23.8], [30, 23.6], [22, 23.2], [16.4, 23], [15.2, 22.2], [12.6, 22.2]], loop(27.45, 19.2, 3.6, 2.5, 1.2), ring(33.2, 16.2, 0.95, 14)], EB.x0, EB.x1, "pcb");
for (const x of [EB.x0 + 0.05, EB.x1 - 0.05]) slab(P.encoder, [[[13.2, 13.4], [24, 13.4], [35, 14.1], [35, 20.7], [34.2, 22.5], [32, 23.2], [22, 22.7], [16.6, 22.5], [13.2, 21.6]], loop(27.45, 19.2, 4, 2.9, 1.4), ring(33.2, 16.2, 1.25, 14)], x - 0.05, x + 0.05, "copper", { density: 0.22 });
{ const c = [32.6, 21.75], u = [0, Math.cos(-0.54), Math.sin(-0.54)], v = [0, -u[2], u[1]], bit = (a, b, w, h, x0, x1, material, extra = {}) => add(p.box([EB.x0 - (x0 + x1) / 2, c[0] + u[1] * a + v[1] * b, c[1] + u[2] * a + v[2] * b], [w, h, x1 - x0], material, { u, v, ...extra }), P.encoder); bit(0, 0, 3.1, 2.5, 0.02, 0.62, "plastic", { density: 1.4 }); bit(0, 0, 1.9, 1.45, 0.04, 0.24, "copper"); bit(0, 0, 2, 1.5, 0, 0.05, "solder"); bit(0, 0, 1.3, 1, 0.26, 0.44, "silicon"); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { bit((i - 2) * 0.5, s * 1.12, 0.26, 0.55, 0, 0.2, "brass"); bit((i - 2) * 0.5, s * 1.2, 0.34, 0.6, 0, 0.12, "solder", { density: 0.6 }); } }
for (const [y, z] of [[29.9, 16.05], [31.6, 19.4], [30.6, 22.1]]) rod(P.encoder, [EB.x1 + 0.1, y, z], "x", 0.4, 0.3, "solder", { density: 0.7 });
{ const x = EB.x1, E = P.encoder; for (let i = 0; i < 8; i++) { const z = 18.35 + (i - 3.5) * 0.5, put = (x0, x1, y0, y1) => box(E, x + x0, x + x1, y0, y1, z - 0.11, z + 0.11, "brass"); put(1.4, 1.75, 20, 23); put(0.1, 1.75, 22.95, 23.5); put(0.5, 0.78, 20.3, 22.95); put(0, 0.3, 23.45, 24.3); } for (const z of [14.5, 22.15]) { box(E, x + 0.6, x + 1.5, 19.6, 22.3, z - 0.16, z + 0.16, "brass"); box(E, x, x + 0.4, 19.4, 21.5, z - 0.45, z + 0.45, "brass"); } box(E, x + 0.05, x + 2.0, 20.1, 23.1, 15, 21.7, "plastic", { density: 1.35, hollow: 0.3 }); box(E, x + 0.6, x + 2.15, 18.6, 20.15, 15.1, 21.5, "plastic", { density: 1.2, hollow: 0.4 }); for (const z of [15, 17, 19, 21]) tube(E, [(EB.x0 + EB.x1) / 2, 17.6, z], "x", 0.42, 0.16, 1.17, "copper"); }
bolt(P.encoderScrew, [EB.x0 - 0.65, 27.5, 19.1], X, 3.55);
tube(P.holder, [1.15, 27.5, 19.1], "x", 1.6, 0.72, 2.7);
{
  const yf = 9.9, w = 4.3, fall = [[2.4, 17.6], [4, 16.1], [6, 14.9], [8, 14.5], [10, 15.2], [12.6, 17.4], [15.6, 20.4], [18.6, 23.3], [19.8, 23.9], [20.35, 23.2], [20.5, 20], [20.6, 16], [20.65, 11.45]];
  const run = (o, width, thick, material, extra = {}) => { const pts = [[0.9, 19.42, 17 + o], [1.0, 15.5, 17 + o], [1.15, yf + o, 17 + o], ...fall.map(([x, z]) => [x, yf + o, z])]; add(p.strip(pts, Y, width, thick, material, { sides: pts.slice(1).map((_, i) => (i < 2 ? Z : Y)), limp: true, ...extra }), P.encoderRibbon); };
  run(0, w, 0.24, "polyester"); for (let i = 0; i < 7; i++) run((i - 3) * 0.56, 0.34, 0.05, "copper", { density: 0.6 });
}
{
  const axis = [0, 0.85, 0.527], C = [26.6, 3.5, 15.7], side = [0, 0.527, -0.85], on = (a, r, t) => C.map((v, i) => v + axis[i] * a + (i === 0 ? Math.cos(t) * r : side[i] * Math.sin(t) * r));
  tube(P.ferrite, C, axis, 3.15, 1.5, 3.9, "ferrite", { density: 1.2 });
  const { x: px, ys, back } = HEADERS[1], ends = [ys[0], ys[1], ys[3]], cx = px - back;
  const turned = twist(spline(L.wires.trunk, 0.9), 3, 0.46, 8, -0.17), strands = [2, 1, 0].map((n) => turned[n]);
  for (let i = 0; i < 3; i++) {
    const a1 = [0, -2.1, 2.1][i], a2 = a1 + 1.05, out = [-0.03, -0.3, -0.63][i], far = [4.25, 4, 3.85][i];
    const turn = (from, to, end) => Array.from({ length: 7 }, (_, k) => { const s = k / 6, w = s * Math.PI, mid = (0.92 + far) / 2, wide = (far - 0.92) / 2; return on(end * (2.05 + 0.5 * Math.sin(w)), mid - (end > 0 ? 1 : -1) * wide * Math.cos(w), from + (to - from) * s * s * (3 - 2 * s)); });
    const loopPath = spline([strands[i].at(-1), on(-3.1, 0.75, a1), on(-2, 0.9, a1), on(0, 0.9, a1), ...turn(a1, out, 1), on(0, far, out), ...turn(out, a2, -1), on(0, 0.9, a2), on(1.95, 0.92, a2), ...L.wires.tails[i], [cx, ends[i], 13.4]], 0.6);
    lead(P.coilLead, [...L.wires.coil[i], ...strands[i], ...loopPath.slice(1)], 0.16, 0.34, { smooth: false }); crimp(P.coilLead, cx, ends[i]);
  }
  box(P.coilLead, 27.8, 30.3, 6.1, 13.6, 9.6, 13.5, "plastic", { density: 1.2, hollow: 0.35 });
}

const PB = P.board, top = BOARD.z1, low = BOARD.z0;
const slotted = (cx, cy, r, reach, h) => { const a = Math.asin(h / r), arc = (x, R, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n; return [x + Math.cos(t) * R, cy + Math.sin(t) * R]; }); return [...arc(cx + reach - h, h, -Math.PI / 2, Math.PI / 2, 6), ...arc(cx, r, a, Math.PI - a, 12), ...arc(cx - reach + h, h, Math.PI / 2, Math.PI * 1.5, 6), ...arc(cx, r, Math.PI + a, Math.PI * 2 - a, 12)]; };
const windowLoop = [[4.75, -8.1], [14.1, -8.1], [14.1, 10.2], [4.75, 10.2]];
plate(PB, [L.board, windowLoop, ...L.boardHoles.map(([x, y, r]) => ring(x, y, r)), slotted(18.7, 41.9, 1.85, 2.95, 0.8)], low, top, "pcb");
const antenna = ([x]) => x < -8.3, pour = []; let gone = false;
for (const q of L.board) { if (antenna(q)) { if (!gone) pour.push([-6.7, -38.2], [-6.5, -5.8]); gone = true; continue; } pour.push(q); }
const bare = [[3.0, -8.9], [15.9, -8.9], [15.9, 10.6], [3.0, 10.6]];
const clear = [...L.boardHoles.map(([x, y, r]) => ring(x, y, r + 0.3)), slotted(18.7, 41.9, 2.2, 3.3, 1.1), ring(-2.15, 19.5, 2.7).filter(([x]) => x > -3.75)];
for (const z of [low, top - 0.1]) { plate(PB, [pour, bare, ...clear], z, z + 0.1, "copper", { density: 0.27 }); box(PB, -2.95, -1.35, 18.65, 20.35, z, z + 0.1, "copper", { density: 0.27 }); }
for (const { w, p: route } of L.traces) add(p.strip(route.map(([x, y]) => [x, y, top - 0.02]), "z", 0.036, w, "copper"), PB);
for (const [x0, x1, y0, y1] of [[-13.9, -12.9, -30.4, -8.3], [-13, -6.4, -24.7, -23.8], [-13, -6.4, -30.6, -29.7]]) box(PB, x0, x1, y0, y1, top - 0.06, top, "copper", { density: 0.7 });
for (const [x, y0, y1, n] of [[-5.95, -28.8, -5, 34], [-5.25, -28.4, -5.4, 31], [2.3, -5.6, 7.4, 12], [31.9, -19, -10.4, 9]]) for (let i = 0; i < n; i++) tube(PB, [x, y0 + ((y1 - y0) * i) / (n - 1), (low + top) / 2], "z", 0.24, 0.1, BOARD.z1 - BOARD.z0 + 0.02, "copper");
for (const [x, y] of [[-3.4, 15.4], [-1.6, 15.8], [2.1, 11.5], [5.8, 11.5], [8.5, 11.6], [13.4, 11.5], [5.7, 15.4], [9.6, 16.1], [13.4, 15.2], [13.4, 17.1], [17.4, 17.2], [17.9, 14.9], [2.2, 18], [1.6, 20.7], [2.9, 22.9], [4.6, 25.6], [2.2, 25.5], [-0.6, 25.5], [15.4, 19.8], [18.8, 28.4], [18.9, 31], [16.8, 32.9], [18.9, 34.6], [18.9, 37], [15, 36.6], [10.5, 22.9], [10.7, 18.9], [22.4, 39.8], [24.4, 39.8], [26, 36.6], [22.5, 12.4], [25.7, 9.4], [25.7, 6.2], [21.8, 4.5], [22.7, 1.2], [19.8, -1.2], [23.4, -9.4], [21.4, -9.4], [18.4, -8.8], [10.6, -9.3], [7.2, -8.7], [24.6, -10.8], [24, -13.6], [24, -15.7], [24.1, -17.6], [22.9, -19.8], [15.2, -20.8], [17.8, -21.4], [21.2, -21.6], [12.5, -23.4], [10.8, -23.8], [8.4, -26], [13.8, -29.9], [-3.6, -13.6], [-3.4, -15.6], [-4.8, -19.4], [0.4, -20.6], [2.6, -20.2], [-1.2, -47.8], [1, -48.6], [3.6, -48.4], [4.4, -46.4], [16.4, -48.6], [19, -48.6], [22.4, -46.8], [29.4, -20.6], [28.6, -26.9], [31.2, -29.6], [27.6, -36.4]]) tube(PB, [x, y, (low + top) / 2], "z", 0.27, 0.12, BOARD.z1 - BOARD.z0 + 0.02, "copper");
for (let i = 0; i < 8; i++) for (const [x, y] of [[3.92, 8.72 - i * 1.858], [14.98, 7.98 - i * 1.858]]) tube(PB, [x, y, (low + top) / 2], "z", 0.72, 0.45, BOARD.z1 - BOARD.z0 + 0.06, "copper");

const onBoard = (part, x, y, w, d, h, material, extra = {}) => box(part, x - w / 2, x + w / 2, y - d / 2, y + d / 2, top, top + h, material, extra);
const packaged = (part, x, y, w, d, h, frame = 0.06) => { onBoard(part, x, y, w, d, h, "plastic", { density: 1.35, r: 0.08 }); box(part, x - w * 0.28, x + w * 0.28, y - d * 0.28, y + d * 0.28, top + frame + 0.2, top + frame + 0.2 + h * 0.2, "silicon"); box(part, x - w * 0.36, x + w * 0.36, y - d * 0.36, y + d * 0.36, top + frame, top + frame + 0.18, "copper"); };
for (const [id, x, y, w, d, h] of L.chips) {
  const part = id === "mcu" ? P.mcu : P.chips; packaged(part, x, y, w, d, h, id === "mcu" || id === "u2" ? 0.06 : h * 0.45);
  if (id === "mcu") { box(part, x - 2.3, x + 2.3, y - 2.45, y + 2.45, top + 0.02, top + 0.22, "copper"); box(part, x - 2.3, x + 2.3, y - 2.45, y + 2.45, top - 0.01, top + 0.05, "solder", { density: 0.8 }); for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const o = (i - 5.5) * 0.41; box(part, x + o - 0.12, x + o + 0.12, y + s * 3.1 - 0.35, y + s * 3.1 + 0.35, top, top + 0.22, "brass"); box(part, x + s * 3.05 - 0.35, x + s * 3.05 + 0.35, y + o - 0.12, y + o + 0.12, top, top + 0.22, "brass"); } }
  if (id === "u14") for (let i = 0; i < 8; i++) for (const s of [-1, 1]) box(part, x + s * 2.95 - 0.8, x + s * 2.95 + 0.8, y + (i - 3.5) * 0.66 - 0.15, y + (i - 3.5) * 0.66 + 0.15, top, top + 0.28, "brass");
  if (id === "u3" || id === "u11") { for (const o of id === "u3" ? [-1, 1] : [-1, 0, 1]) box(part, x + o - 0.24, x + o + 0.24, y + 0.7, y + 1.95, top, top + 0.3, "brass"); for (const o of id === "u3" ? [-0.95, 0, 0.95] : [-0.95, 0.95]) box(part, x + o - 0.24, x + o + 0.24, y - 1.9, y - 0.7, top, top + 0.3, "brass"); }
  if (id === "u2") for (let i = 0; i < 5; i++) for (const s of [-1, 1]) box(part, x + s * 1.35 - 0.35, x + s * 1.35 + 0.35, y + (i - 2) * 0.5 - 0.12, y + (i - 2) * 0.5 + 0.12, top, top + 0.22, "brass");
  if (id === "d2") for (const s of [-1, 1]) box(part, x + s * 0.95 - 0.4, x + s * 0.95 + 0.4, y - 0.4, y + 0.4, top, top + 0.25, "brass");
}
for (const [x, y, w, d, count, axis] of L.sot) {
  const n = Math.abs(count), h = 1.0, part = P.chips; packaged(part, x, y, w, d, h, 0.5);
  const rise = (s, o) => axis === "x" ? box(part, x + s * (w / 2 + 0.12) - 0.08, x + s * (w / 2 + 0.12) + 0.08, y + o - 0.2, y + o + 0.2, top + 0.2, top + 0.66, "brass") : box(part, x + o - 0.2, x + o + 0.2, y + s * (d / 2 + 0.12) - 0.08, y + s * (d / 2 + 0.12) + 0.08, top + 0.2, top + 0.66, "brass");
  const leg = (s, o) => rise(s, o) && axis === "x" ? box(part, x + s * (w / 2 + 0.35) - 0.55, x + s * (w / 2 + 0.35) + 0.55, y + o - 0.2, y + o + 0.2, top, top + 0.28, "brass") : box(part, x + o - 0.2, x + o + 0.2, y + s * (d / 2 + 0.35) - 0.55, y + s * (d / 2 + 0.35) + 0.55, top, top + 0.28, "brass");
  if (n === 3) for (const s of [-1, 1]) for (const o of axis === "x" ? [-0.68, 0, 0.68] : [-0.98, 0, 0.98]) leg(s, o);
  else { const s = count < 0 ? -1 : 1; for (const o of [-0.95, 0.95]) leg(s, o); leg(-s, 0); }
}
{ const x = 18.05, y = -30.75; onBoard(P.chips, x, y, 3.5, 6.6, 1.65, "plastic", { density: 1.35, r: 0.08 }); box(P.chips, 16.4, 20.6, -32.25, -29.2, top + 0.8, top + 1.02, "copper"); box(P.chips, 17.2, 18.9, -31.6, -29.9, top + 1.02, top + 1.24, "silicon"); for (const o of [-2.33, 2.33]) box(P.chips, 15.4, 18.9, y + o - 0.38, y + o + 0.38, top + 0.8, top + 1.02, "copper"); for (const o of [-2.33, 0, 2.33]) box(P.chips, 15.95, 16.15, y + o - 0.38, y + o + 0.38, top + 0.2, top + 1.0, "brass"); for (const o of [-2.33, 0, 2.33]) box(P.chips, 14.1, 16.4, y + o - 0.42, y + o + 0.42, top, top + 0.32, "brass"); box(P.chips, 19.6, 22.0, y - 1.6, y + 1.6, top, top + 0.32, "brass"); box(P.chips, 20.4, 20.62, y - 1.55, y + 1.55, top + 0.2, top + 1.0, "brass"); }
{ const x = 14.1, y = -37.3; onBoard(P.chips, x, y, 1.5, 2.7, 1.0, "plastic", { density: 1.35 }); box(P.chips, x - 0.5, x + 0.5, y - 0.5, y + 0.5, top + 0.4, top + 0.65, "silicon"); for (const s of [-1, 1]) box(P.chips, x - 0.55, x + 0.55, y + s * 1.55 - 0.65, y + s * 1.55 + 0.65, top, top + 0.35, "brass"); }
{ const x = 9.45, y = -15.75; onBoard(P.passives, x, y, 2.5, 2.0, 1.3, "ferrite"); for (const s of [-1, 1]) onBoard(P.passives, x + s * 1.4, y, 0.5, 2.1, 1.3, "solder", { density: 0.45 }); add(p.coil([x, y, top + 0.65], "x", 0.6, 1.8, 6, 0.08, "copper"), P.passives); }
for (const [x, y, w, d] of L.smd) {
  const big = w * d > 1.9 && !(x === 7.7), long = w >= d, s = Math.min(w, d), h = big ? 0.95 : s > 0.6 ? 0.55 : 0.42; onBoard(P.passives, x, y, w, d, h, big ? "bariumtitanate" : "ceramic", big ? { density: 0.35 } : {});
  const e = Math.max(w, d) * 0.2; for (const q of [-1, 1]) box(P.passives, x + (long ? q * (w - e) / 2 : 0) - (long ? e / 2 : w / 2 + 0.01), x + (long ? q * (w - e) / 2 : 0) + (long ? e / 2 : w / 2 + 0.01), y + (long ? 0 : q * (d - e) / 2) - (long ? d / 2 + 0.01 : e / 2), y + (long ? 0 : q * (d - e) / 2) + (long ? d / 2 + 0.01 : e / 2), top, top + h + 0.01, "solder", { density: 0.55 });
}
for (const [x, y] of L.pads) joint(P.passives, x, y, top, 1.7, 0.75, 0.16);
for (const [x, y] of L.testPads) joint(P.passives, x, y, top, 1.55, 1.55, 0.22);
for (const [x, y] of L.testDots) add(p.cyl([x, y, top + 0.15], "z", 0.45, 0.3, "solder", { density: 0.7 }), P.passives);
for (const [x, y, w, d] of L.smallPads) joint(P.passives, x, y, top, w, d, 0.14);
for (const oy of [21.5, 18.7]) for (let i = 0; i < 5; i++) joint(P.passives, 23.15 + i * 0.55, oy, top, 0.28, 0.9, 0.14);
for (const [x, y, r = 0.42] of L.underDots) add(p.cyl([x, y, low - 0.11], "z", r, 0.3, "solder", { density: 0.7 }), P.passives);
for (const [x, y, w, d] of L.underTerms) box(P.passives, x - w / 2, x + w / 2, y - d / 2, y + d / 2, low - 0.42, low + 0.02, "solder", { density: 0.6, r: 0.06 });
for (const [x, y, w, d, h, material, density = 1] of L.underBodies) box(P.passives, x - w / 2, x + w / 2, y - d / 2, y + d / 2, low - h, low - 0.02, material, { density });

{
  const [x, y] = [-0.65, -43.2], z = top; M.mark("capacitor", { min: [x - 4.05, y - 4.05, z], max: [x + 4.05, y + 4.05, 18.1] });
  plate(P.tank, [[x - 4.2, y - 2.6], [x - 2.6, y - 4.2], [x + 4.2, y - 4.2], [x + 4.2, y + 4.2], [x - 2.6, y + 4.2], [x - 4.2, y + 2.6]], z + 0.4, z + 1.2, "plastic", { density: 1.3 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const q of [-1, 1]) add(p.box([x + a * 3.05 + q * 0.42 * a, y + b * 3.05 - q * 0.42 * b, z + 4], [1.2, 1.1, 5.7], "plastic", { u: unit([a, b, 0]), v: unit([-b, a, 0]), density: 1.2 }), P.tank);
  tube(P.tank, [x, y, (z + 1.1 + 18.1) / 2], "z", 4.0, 3.72, 18.1 - z - 1.1, "aluminium"); rod(P.tank, [x, y, 17.96], "z", 4.0, 0.28, "aluminium");
  rod(P.tank, [x, y, 10.2], "z", 3.7, 3.6, "rubber", { density: 1.2 }); tube(P.tank, [x, y, 14.85], "z", 3.55, 0.85, 5.6, "aluminium", { density: 0.55 });
  for (const r of [1.3, 1.85, 2.4, 2.95]) tube(P.tank, [x, y, 14.85], "z", r, r - 0.06, 5.6, "aluminium", { density: 1.2 });
  for (const s of [-1, 1]) { rod(P.tank, [x + s * 1.65, y, 9.2], "z", 0.55, 2.3, "steel"); rod(P.tank, [x + s * 1.65, y, 11.8], "z", 0.45, 3.2, "aluminium", { density: 2 }); box(P.tank, x + s * 3.25 - 1.95, x + s * 3.25 + 1.95, y - 0.55, y + 0.55, z + 0.02, z + 0.4, "steel"); joint(P.tank, x + s * 3.3, y, z - 0.005, 4, 2.3, 0.3); }
}
{
  const [x, y] = [18.1, -44.8], z = top, h = 4.35; M.mark("inductor", { min: [x - 3.05, y - 3.05, z], max: [x + 3.05, y + 3.05, z + h] });
  const eight = [[x - 3.05, y - 2.2], [x - 2.2, y - 3.05], [x + 2.2, y - 3.05], [x + 3.05, y - 2.2], [x + 3.05, y + 2.2], [x + 2.2, y + 3.05], [x - 2.2, y + 3.05], [x - 3.05, y + 2.2]];
  plate(P.choke, eight, z + 0.15, z + 1.05, "ferrite"); plate(P.choke, eight, z + h - 1.05, z + h, "ferrite"); rod(P.choke, [x, y, z + h / 2], "z", 1.5, h - 1.2, "ferrite");
  tube(P.choke, [x, y, z + h / 2 + 0.03], "z", 2.75, 1.52, h - 2.2, "copper", { density: 0.8 }); for (let i = 0; i < 9; i++) tube(P.choke, [x, y, z + 1.3 + i * 0.235], "z", 2.86, 2.7, 0.17, "copper");
  for (const s of [-1, 1]) box(P.choke, x + s * 2.25 - 0.85, x + s * 2.25 + 0.85, y - 2.75, y + 2.75, z, z + 0.3, "solder", { density: 0.8 });
}
{
  const S = P.sockets;
  ffc(S, [27.1, -17.15, top], X, Y, COUNT.contacts); ffc(S, [20.65, 9.72, top], X, Y, 8);
  for (const { x, ys, legs, body: [x0, x1, y0, y1] } of HEADERS) {
    for (const [a, b, c, d] of [[x0, x0 + 0.55, y0, y1], [x1 - 0.55, x1, y0, y1], [x0 + 0.5, x1 - 0.5, y0, y0 + 0.55], [x0 + 0.5, x1 - 0.5, y1 - 0.55, y1]]) box(S, a, b, c, d, top + 0.85, top + 5.7, "nylon", { density: 1.3 }); box(S, x0, x1, y0, y1, top + 0.85, top + 1.7, "nylon", { density: 1.2 });
    for (const y of ys) { box(S, legs, x + 0.34, y - 0.4, y + 0.4, top, top + 0.85, "brass"); box(S, x - 0.33, x + 0.33, y - 0.32, y + 0.32, top + 0.8, top + 4.4, "brass"); }
    for (const [y, s] of [[y0 + 0.75, -1], [y1 - 0.75, 1]]) { box(S, x - 1.55, x + 0.9, y - 0.22, y + 0.22, top, top + 3.8, "brass"); box(S, x - 1.2, x + 0.9, y, y + s * 0.8, top, top + 0.32, "brass"); }
  }
}
{
  const S = P.sensor, z = 9.15; box(S, 5.05, 13.8, -7.2, 9.6, 7.75, 10.4, "plastic", { density: 1.3 }); box(S, 4.8, 14.05, 9.0, 10.15, 7.3, 9.4, "polycarbonate"); box(S, 4.8, 14.05, -8.05, -7.1, 7.3, 9.4, "polycarbonate");
  const foil = (x0, x1, y0, y1) => box(S, x0, x1, y0, y1, z, z + 0.24, "copper");
  foil(7.3, 11.9, -7.0, 2.6); foil(9.6, 12.3, 0.6, 3.6); foil(5.6, 7.2, 1.6, 4.4); foil(5.4, 8.6, 5.4, 9.0); foil(9.0, 13.2, 7.3, 8.3); foil(12.2, 13.3, -6.4, -1.4); foil(5.6, 6.9, -6.9, -2.2);
  for (let i = 0; i < 8; i++) for (const [s, x, y] of [[-1, 3.92, 8.72 - i * 1.858], [1, 14.98, 7.98 - i * 1.858]]) { box(S, Math.min(x, x - s * (2.0 + (i % 3) * 0.6)), Math.max(x, x - s * (2.0 + (i % 3) * 0.6)), y - 0.25, y + 0.25, z, z + 0.24, "copper"); box(S, x - 0.13, x + 0.13, y - 0.24, y + 0.24, 5.5, z + 0.24, "copper"); rod(S, [x, y, 5.9], "z", 0.62, 0.55, "solder", { density: 0.75 }); rod(S, [x, y, top + 0.12], "z", 0.6, 0.2, "solder", { density: 0.5 }); }
  box(S, 8.4, 10.8, -1.4, 1.2, z + 0.24, z + 0.6, "silicon"); box(S, 8.9, 10, -5.6, -4.5, z + 0.24, z + 0.45, "silicon"); rod(S, [9.5, 0.9, 10.42], "z", 1.5, 0.06, "plastic", { density: -1 });
  const lens = P.lens, m = "polycarbonate";
  plate(lens, [loop(9.6, 0.7, 18.8, 21.4, 6), loop(9.6, 0.7, 9.6, 14, 1.2)], 3.7, 4.5, m); for (const [w, h, r] of [[18.4, 21, 5.8], [15, 17.4, 4.2]]) plate(lens, [loop(9.6, 0.7, w, h, r), loop(9.6, 0.7, w - 1.3, h - 1.3, r - 0.6)], FLOOR + 0.05, 3.75, m);
  box(lens, 5.0, 14.2, -6.9, 7.9, 3.5, 5.85, m); slab(lens, [[-5, 3.55], [-1.75, 3.55], [-3.4, 1.55]], 7.4, 11.6, m); for (const [x0, y0, x1, y1] of [[5.1, -3.9, 5.1, 4.6], [5.1, 4.6, 6.3, 6.0], [6.3, 6.0, 12.9, 6.0], [12.9, 6.0, 14.2, 4.6], [14.2, 4.6, 14.2, -2.9]]) rib(lens, x0, y0, x1, y1, 0.5, 2.7, 3.6, m); box(lens, 7.0, 12.2, 7.6, 10.2, 3.6, 5.4, m); box(lens, 7.4, 11.8, -9.0, -6.2, 3.6, 5.6, m); for (const y of [-4.2, 3.7]) rod(lens, [9.6, y, 6.7], "z", 0.45, 1.8, m); add(p.lens([9.5, 0.9, 3.45], "z", 2.0, 1.1, 0.2, m), lens);
}
{
  const [cx, y0, y1, zc] = [9.1, 41.55, 48.75, 4.55], U = P.usb; M.mark("usb", { min: [cx - 4.55, y0, 2.9], max: [cx + 4.55, y1, 6.17] });
  box(U, cx - 4.55, cx + 4.55, y0, y1, 2.9, 6.17, "steel", { hollow: 0.28, r: 1.3 }); box(U, cx - 3.1, cx + 3.1, 42.2, 48.15, 4.2, 4.96, "plastic", { density: 1.4 }); box(U, cx - 2.6, cx + 2.6, 42.6, 47.9, 4.5, 4.66, "steel", { density: 0.8 }); box(U, cx - 4.2, cx + 4.2, y0 + 0.25, 43.4, 3.3, 5.85, "plastic", { density: 1.3 });
  for (const [x, w, from] of [[6.25, 0.5, 43], [7.9, 0.42, 43.4], [10.4, 0.46, 43], [11.95, 0.5, 43]]) box(U, x - w / 2, x + w / 2, from, 48.05, 4.1, 5.05, "brass", { density: 0.9 });
  for (const [x, w] of [[5.95, 0.45], [7.15, 0.8], [10.95, 0.75], [12.25, 0.45]]) box(U, x - w / 2, x + w / 2, 42.2, 43.05, 4.2, 4.95, "brass", { density: 0.8 });
  for (const x of [8.4, 8.9, 9.4, 9.9]) for (const z of [4.19, 4.97]) box(U, x - 0.13, x + 0.13, 42.5, 47.8, z - 0.07, z + 0.07, "brass");
  for (const [x, w] of [[5.7, 0.32], [6.2, 0.32], [7.2, 1.25], [8.6, 0.65], [9.78, 1.2], [11.1, 0.9], [12.4, 0.55]]) { box(U, x - w / 2, x + w / 2, 41.65, 42.45, low - 0.3, low, "solder", { density: 0.7 }); box(U, x - w * 0.35, x + w * 0.35, 41.98, 42.2, 4.4, low - 0.1, "brass"); }
  for (const x of [4.45, 13.35]) for (const [y, l] of [[45.9, 1.9], [42.05, 1.3]]) { box(U, x - 0.22, x + 0.22, y - l / 2, y + l / 2, 4.15, top + 0.35, "steel"); box(PB, x - 0.42, x + 0.42, y - l / 2 - 0.2, y + l / 2 + 0.2, low - 0.01, top + 0.01, "pcb", { density: -1 }); }
}
const tact = (part, x, y, z, size, h, up, plunger) => { const s = up ? 1 : -1, zz = (a, b) => (up ? [z + a, z + b] : [z - b, z - a]); box(part, x - size / 2, x + size / 2, y - size / 2, y + size / 2, ...zz(0, h - 0.2), "plastic", { density: 1.2 }); box(part, x - size / 2, x + size / 2, y - size / 2, y + size / 2, ...zz(h - 0.2, h), "steel"); for (const a of [-1, 1]) box(part, x + a * size / 2 - 0.12, x + a * size / 2 + 0.12, y - size * 0.3, y + size * 0.3, ...zz(h * 0.3, h), "steel"); rod(part, [x, y, z + s * h * 0.55], "z", size * 0.3, 0.18, "steel"); rod(part, [x, y, z + s * (h + plunger / 2)], "z", size * 0.2, plunger); };
{
  const { bit, disc } = local(P.middle, [9.3, 21.05, top], X, Y);
  bit(-3.1, 3.1, -3, 3, 0.1, 2.6, "plastic", { density: 1.2, hollow: 0.8 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { bit(a * 1.75, a * 3.8, b * 1.4, b * 2.6, 0, 0.36, "brass"); bit(a * 2.4, a * 2.9, b * 1.5, b * 2.3, 0.3, 1.2, "brass"); disc(a * 2.25, b * 2.95, 1.6, 0.36, 2.9, "steel"); }
  for (const b of [-1, 1]) bit(-2.7, 2.7, b * 2.95, b * 3.2, 0.5, 2.8, "steel", { density: 0.6 }); for (const a of [-1, 1]) bit(a * 1.6, a * 2.9, -0.6, 1.1, 1.35, 1.65, "brass"); disc(0, 0.1, 1.55, 0.95, 0.3, "brass"); add(p.cone([9.3, 21.05, top + 1.95], "z", [2.4, 1.2], 0.4, "steel", { inner: 2.25, inner2: 1.05 }), P.middle);
  for (const s of [-1, 1]) { bit(-3.2, 3.2, s * 1.1, s * 3.2, 2.8, 3.05, "steel"); bit(s * 1.1, s * 3.2, -1.1, 1.1, 2.8, 3.05, "steel"); } disc(0, 0, 2.9, 1.0, 1.7, "plastic", { density: 1.1 });
  add(p.coil([9.1, 27.1, top + 0.75], "z", 0.95, 1.5, 4, 0.13, "steel"), P.middle);
}
{
  const U = P.underSwitches; box(U, 5.95, 8.75, 19.7, 26.3, low - 1.75, low, "steel", { hollow: 0.22 }); box(U, 6.4, 8.3, 20.3, 25.7, low - 0.6, low - 0.25, "plastic", { density: 1.3 }); for (let i = 0; i < 4; i++) box(U, 6.5, 8.2, 20.7 + i * 1.5, 21.1 + i * 1.5, low - 0.95, low - 0.8, "brass"); for (const y of [20.8, 22.35, 25.45]) { box(U, 4.8, 6.1, y - 0.2, y + 0.2, low - 0.25, low, "brass"); box(U, 4.75, 5.75, y - 0.28, y + 0.28, low - 0.32, low + 0.01, "solder", { density: 0.6 }); } for (const [x, y] of [[6.12, 26.75], [8.42, 26.85], [6.2, 19.45], [8.52, 19.45]]) { box(U, x - 0.4, x + 0.4, y - 0.38, y + 0.38, low - 0.34, low + 0.01, "solder", { density: 0.7 }); box(U, x - 0.25, x + 0.25, Math.min(y, y + (23 - y) * 0.2), Math.max(y, y + (23 - y) * 0.2), low - 0.4, low - 0.15, "steel"); }
  tact(U, 9.8, -26.1, low, 3.4, 0.75, false, 0.35); for (const a of [-1, 1]) { box(U, 9.8 + a * 1.68, 9.8 + a * 2.12, -27.7, -24.5, low - 0.5, low - 0.1, "steel", { density: 0.5 }); for (const b of [-1, 1]) { box(U, 9.8 + a * 2.1 - 0.42, 9.8 + a * 2.1 + 0.42, -26.12 + b * 1.76 - 0.3, -26.12 + b * 1.76 + 0.3, low - 0.24, low, "brass"); box(U, 9.8 + a * 2.1 - 0.46, 9.8 + a * 2.1 + 0.46, -26.12 + b * 1.76 - 0.34, -26.12 + b * 1.76 + 0.34, low - 0.3, low + 0.01, "solder", { density: 0.5 }); } }
  for (const [x, y] of [[4.55, -20.3], [9.7, -18.15], [14.75, -20.3]]) { box(U, x - 0.4, x + 0.4, y - 1.1, y + 1.1, low - 0.6, low, "ceramic"); for (const s of [-1, 1]) box(U, x - 0.42, x + 0.42, y + s * 0.9 - 0.25, y + s * 0.9 + 0.25, low - 0.32, low, "solder", { density: 0.6 }); }
}

const ST = { z0: 13.65, z1: 14.65 };
plate(P.strip, [[[-9.9, 18.4], [-2.6, 18.4], [-2.6, 24.4], [-3.4, 25.2], [-3.4, 28], [-2.6, 28.8], [-2.6, 47], [-3.6, 48.3], [-8.6, 48.3], [-9.4, 46.5], [-9.4, 29.5], [-10, 28.5]], ring(-5.95, 45.7, 1.05, 14), ring(-5.9, 26.6, 1.05, 14)], ST.z0, ST.z1, "pcb");
for (const z of [ST.z0 + 0.05, ST.z1 - 0.05]) plate(P.strip, [[-9.4, 18.9], [-3.1, 18.9], [-3.1, 24.1], [-4.4, 25.4], [-4.4, 28.2], [-3.1, 29.4], [-3.1, 46.6], [-8.4, 47.8], [-8.9, 29.2], [-9.4, 28.2]], z - 0.05, z + 0.05, "copper", { density: 0.2 });
const silent = (S, x, y, z) => {
  box(S, x - 3.1, x + 3.1, y - 3.1, y + 3.1, z, z + 5.0, "plastic", { density: 1.25, hollow: 0.75 }); box(S, x - 3.1, x + 3.1, y - 3.1, y + 3.1, z + 4.9, z + 5.5, "plastic", { density: 1.2 }); box(S, x - 1.7, x + 1.7, y - 2.9, y + 2.9, z + 5.45, z + 6.5, "plastic"); box(S, x - 2.9, x - 1.7, y - 1.7, y + 1.7, z + 5.45, z + 6.5, "plastic"); box(S, x + 1.7, x + 2.9, y - 1.7, y + 1.7, z + 5.45, z + 6.5, "plastic");
  rod(S, [x, y, z + 5.6], "z", 1.3, 3.4, "plastic"); for (const a of [-1, 1]) for (const b of [-1, 1]) rod(S, [x + a * 2.35, y + b * 2.35, z + 2.9], "z", 0.42, 5.4, "steel");
  add(p.coil([x, y, z + 2.6], "z", 1.15, 2.4, 5, 0.12, "steel"), S); rod(S, [x, y, z + 1.0], "z", 1.5, 0.7, "silicone");
  add(p.strip([[x - 2.2, y, z + 1.3], [x - 0.8, y, z + 1.75], [x + 0.8, y, z + 1.75], [x + 2.2, y, z + 1.3]], Y, 1.9, 0.12, "copper"), S);
  for (const s of [-1, 1]) { box(S, x - 0.35, x + 0.35, y + s * 2.4 - 0.15, y + s * 2.4 + 0.15, z - 2.8, z + 2.4, "copper"); box(S, x - 0.35, x + 0.35, y + s * 1.5 - 0.95, y + s * 1.5 + 0.95, z + 1.3, z + 1.45, "copper"); add(p.cone([x, y + s * 2.4, z - 1.48], "z", [0.4, 0.88], 0.96, "solder", { density: 0.8 }), S); }
};
const holesFor = (part, x, y, z0, z1) => { for (const s of [-1, 1]) rod(part, [x, y + s * 2.4, (z0 + z1) / 2], "z", 0.5, z1 - z0 + 0.02, "pcb", { density: -1 }); };
silent(P.leftSwitch, ...LEFT.sw, ST.z1); holesFor(P.strip, ...LEFT.sw, ST.z0, ST.z1); silent(P.rightSwitch, ...RIGHT.sw, top); holesFor(PB, ...RIGHT.sw, low, top);
for (const [x, y] of [[-6.86, 23.8], [-4.86, 23.8]]) rod(P.strip, [x, y, ST.z0 - 0.1], "z", 0.42, 0.3, "solder", { density: 0.7 });
for (const [i, x] of [-8.36, -6.24].entries()) {
  const foot = [-5.6, -3.45][i]; tube(P.strip, [x, 21.2, 14.15], "z", 0.85, 0.42, 1.04, "copper"); rod(P.strip, [x, 21.2, 14.15], "z", 0.42, 1.8, "solder", { density: 0.7 }); tube(PB, [foot, 10.4, (low + top) / 2], "z", 0.8, 0.42, 1.04, "copper"); rod(PB, [foot, 10.45, 6.4], "z", 0.42, 2.6, "solder", { density: 0.7 });
  lead(P.stripLead, [[foot, 10.4, 7.9], ...L.wires.left[i].slice().reverse(), [x, 21.2, ST.z1 + 0.7]], 0.23, 0.42, { smooth: false });
}
for (const [x, y] of [[0.95, 14], [16.65, -12.15], [9.9, -35.5]]) bolt(P.boardScrews, [x, y, top + 0.65], DOWN, 3.55);
for (const [x, y] of [[-5.95, 45.7], [-5.9, 26.6]]) bolt(P.stripScrews, [x, y, ST.z1 + 0.65], DOWN, 3.55);

box(P.slider, 5.6, 13, 17.6, 28.2, 3.05, 4.4); box(P.slider, 8.4, 10.8, 20.9, 24.6, 0.3, 3.1, "plastic", { r: 0.5 });
rod(P.easy, [9.75, -25.9, 2.75], "z", 2.7, 4.5); for (const s of [-1, 1]) box(P.easy, 8.55, 10.95, -25.9 + s * 1.05 - 0.4, -25.9 + s * 1.05 + 0.4, 1.7, 4.4, "plastic", { density: -1 }); tube(P.easy, [9.75, -25.9, 4.55], "z", 4.72, 2.65, 0.95);
for (const [r, i] of [[3.9, 3.35], [5.3, 4.75]]) tube(P.easy, [9.75, -25.9, 3.2], "z", r, i, 0.9); for (const a of [0.4, 2.5, 4.6]) rib(P.easy, 9.75 + Math.cos(a) * 2.6, -25.9 + Math.sin(a) * 2.6, 9.75 + Math.cos(a) * 3.6, -25.9 + Math.sin(a) * 3.6, 0.7, 2.8, 3.6); for (const a of [1.4, 3.5, 5.6]) rib(P.easy, 9.75 + Math.cos(a) * 3.7, -25.9 + Math.sin(a) * 3.7, 9.75 + Math.cos(a) * 5, -25.9 + Math.sin(a) * 5, 0.7, 2.8, 3.6);
for (const path of [[[1.9, -19.3], [2.0, -17.6], [3.4, -15.9], [5.2, -14.7], [7, -14.25], [9.6, -14.35], [12.6, -14.5], [15.3, -15.4], [17.2, -17.3], [16.6, -19.3]], [[9.6, -14.6], [9.6, -16.6]]]) for (let i = 1; i < path.length; i++) rib(P.easy, ...path[i - 1], ...path[i], 1.5, FLOOR + 0.03, 3.85, "polycarbonate"); rod(P.easy, [7, -14.25, (FLOOR + 4.05) / 2 + 0.02], "z", 1.5, 4.05 - FLOOR - 0.02, "polycarbonate");
for (const [x, y] of [[4.4, -20.2], [9.6, -17.9], [14.8, -20.2]]) rod(P.easy, [x, y, (FLOOR + 0.02 + 5.5) / 2], "z", 1.45, 5.5 - FLOOR - 0.02, "polycarbonate");
rib(P.easy, 5.4, -20.6, 7.4, -23.0, 0.8, 2.75, 3.6); rib(P.easy, 13.8, -20.6, 12.1, -23.0, 0.8, 2.75, 3.6); rib(P.easy, 9.6, -19.2, 9.7, -21.0, 0.8, 2.75, 3.6);

const prims = M.prims;
{ const e = { min: [99, 99, DESK], max: [-99, -99, -99] }; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i; if (TOPS[q] <= BOTS[q]) continue; const x = SX0 + (i + 0.5) * CELL_MM, y = SY0 + (j + 0.5) * CELL_MM; e.min[0] = Math.min(e.min[0], x - CELL_MM / 2); e.max[0] = Math.max(e.max[0], x + CELL_MM / 2); e.min[1] = Math.min(e.min[1], y - CELL_MM / 2); e.max[1] = Math.max(e.max[1], y + CELL_MM / 2); e.max[2] = Math.max(e.max[2], TOPS[q]); } M.mark("outside", e); }
{
  const edges = (loop, y) => loop.flatMap(([x1, y1], i) => { const [x0, y0] = loop.at(i - 1); return y0 > y !== y1 > y ? [x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)] : []; }).sort((a, b) => a - b), slit = (key, a, b, y) => { const from = Math.max(...edges(a, y)), to = edges(b, y).find((x) => x > from); M.mark(key, [(from + to) / 2, to - from, 0]); };
  slit("slit.right", L.rightButton, L.palmPlan, 18); slit("slit.middle", L.leftButton, L.rightButton, 58); slit("slit.left", L.leftButton, L.palmPlan, 25); M.mark("flank.right", [Math.max(...edges(L.palmPlan, 25.4)), 0, 0]);
  const reach = (solidAt, i) => { for (let j = N - 1; j; j--) if (solidAt(j * N + i)) return SY0 + (j + 0.5) * CELL_MM; };
  for (const [key, x] of [["lip.left", -1], ["lip.right", 19]]) { const i = Math.round((x - SX0) / CELL_MM - 0.5); M.mark(key, [reach((q) => TOPS[q] > LIP[q], i) - reach((q) => lid.over[q] > BOTS[q], i), 0, 0]); }
}
for (const [name, n] of Object.entries(COUNT)) M.mark(`count.${name}`, [n, 0, 0]);
for (const [name, x, y] of [["wall.palm", 12, -14], ["wall.palm.rear", 10, -30], ["wall.spine", 4, 21]]) { const [a, b] = crossings(solid.palm, [x, y, 18], Z, 36)[0]; M.mark(name, [(b - a) / Math.hypot(1, (topZ(x + 1, y) - topZ(x - 1, y)) / 2, (topZ(x, y + 1) - topZ(x, y - 1)) / 2), 0, 0]); }
const EXPLODE = M.explode(["underside", "top-shell", "battery", "left-switch", "wheel", "board", "lower-case"], {}, { yaw: 0.75, pitch: -0.2 });
const views = ["above", "back", "right"];
const HANDED = [
  { view: "above", what: "the thumb wheel", a: TW.c, b: [9, 1.3, 38.6], side: "left", near: { what: "the palm", at: [0, -10, 48], than: [0, -10, 0.6], behind: "the feet" }, source: "Logitech's top render: thumb rest and thumb wheel on the left, the word logi reads the right way" },
  { view: "back", what: "the thumb wheel", a: TW.c, b: hubAt(9), side: "left", near: { what: "the rear of the palm", at: [0, -58, 18], than: [9.1, 48.7, 4.7], behind: "the USB-C mouth in the nose" }, source: "Logitech's rear render: seen from behind, the thumb rest is on the left" },
  { view: "right", what: "the scroll wheel", a: hubAt(9), b: [-0.65, -43.2, 14], side: "right", near: { what: "the right flank", at: [40, -10, 12], than: TW.c, behind: "the thumb wheel" }, source: "Lumafield's side slices with the nose to the right, thumb side away; Logitech's left render is the opposite side" },
];
const PLAIN = [["feet", "0.7 mm of PTFE stops under 4% of the beam, and the CT hardly shows the feet either"], ["thumb-magnet", "a solid neodymium cylinder stops the whole beam; it is pure white in the CT too"], ["hub-magnet", "solid ring magnet, as above"], ["bar-magnet", "solid neodymium bar inside the steel wheel"], ["alnico", "solid alnico bar inside the steel wheel"], ["poles", "solid iron plates inside the steel wheel"], ["shield-spring", "from behind the copper sheet is seen along its 12 mm length"]];
const OUTLINE = existsSync(join(HERE, "outline.json")) ? read("outline.json") : null;
if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the scroll wheel", part: "wheel", of: ["wheel", "wheel-teeth", "wheel-hub", "wheel-frame"], view: "above" }, { what: "the thumb wheel", part: "thumb-wheel", of: ["thumb-wheel", "thumb-magnet"], view: "above" }],
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  view: views, kv: KV, allow: Object.fromEntries(PLAIN.map(([part]) => [part, true])), handed: HANDED, sources: SOURCES, parts: M.parts, explode: EXPLODE, marks: M.marks, ledger: existsSync(join(HERE, "ledger.json")) ? read("ledger.json") : undefined,
  size: [84.3, 124.9, 51.0], outside: ["feet", "case-screws", "wheel", "thumb-wheel", "side-buttons", "mode-button", "click-buttons", "slider", "easy-switch", "usb-c", "thumb-magnet", "light-pipe", "top-shell"], free: ["feet", "case-screws"],
  envelope: [p.shell({ surface: { ...skin, top: skin.top.map((v) => Math.max(v, -12)), bottom: skin.bottom.map((v, q) => Math.min(v, LIP[q], 62)) } }, 0.4, "plastic")],
  mechanics: { chains: [
    { name: "ratchet", parts: ["windings", "alnico", "poles"] }, { name: "wheel on its axle", parts: ["wheel", "wheel-teeth", "wheel-hub", "wheel-frame", "wheel-screws", "lower-case"] }, { name: "middle click", parts: ["wheel-frame", "middle-switch", "main-board"] },
    { name: "left click", parts: ["click-buttons", "left-switch", "left-board", "left-screws", "lower-case"] }, { name: "right click", parts: ["click-buttons", "right-switch", "main-board", "board-screws", "lower-case"] }, { name: "click arms", parts: ["click-buttons", "click-screws", "top-shell"] }, { name: "scroll mode", parts: ["mode-button", "mode-switch", "mode-board", "mode-screws", "top-shell"] },
    { name: "back and forward", parts: ["side-buttons", "side-switches", "side-board", "side-screws", "thumb-frame", "thumb-screws", "top-shell"] }, { name: "gesture", parts: ["top-shell", "gesture-clip", "gesture-switch", "gesture-board", "gesture-screws", "gesture-frame"] }, { name: "thumb wheel", parts: ["thumb-magnet", "thumb-wheel", "thumb-frame"] }, { name: "device button", parts: ["easy-switch", "under-switches", "main-board"] },
  ] },
  wiring: { min: 11, to: ["cell-lead", "sockets", "gesture-board", "side-board", "left-board", "coil-plug"] },
  detail: { above: { minMedian: 6, maxPlain: 0.22, reason: "the thumb rest, the palm's rear rim and the two buttons are a plastic skin over air in the CT as well" } },
  countShells: true, maxEmpty: 0.12, ...(OUTLINE ? { silhouette: OUTLINE } : {}),
  tone: { views, middle: 0.2, reason: "a mouse is a plastic shell round a few steel parts. The radiographs computed from the CT, put through this same window and curve, read 22% mid grey, 41% near black, 3% clipped and an emptiest patch of 0.02 from above; 19%, 23%, 13% and 0.06 from the right; 15%, 26%, 11% and 0.07 from behind", above: { black: 0.41, white: 0.03, emptiest: 0.03 }, right: { black: 0.15, white: 0.12, emptiest: 0.05 }, back: { black: 0.19, white: 0.08, emptiest: 0.07 } },
  mass: { within: 0.2, groups: [{ name: "whole mouse", grams: 141 }] },
});
const fits = k.fitViews(prims, views, WIDTH, HEIGHT, 14);
const initial = k.render(prims, { view: views[0], kv: KV, fit: fits[views[0]] });
const label = "An X-ray of a Logitech MX Master 3S seen from above, nose at the top and thumb rest on the left. The steel scroll wheel is bright at the front. Behind it lie the battery, the main board with its chips, the two silent switches and the thumb wheel with its magnet, held together by 40 screws. Tap to take it apart.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${k.packPrims(prims)};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: {} });
`;
const body = k.plateHtml({
  riso: { paper: "cream", parts: ["wheel", "wheel-teeth", "wheel-hub", "hub-magnet", "poles"] },
  fig: "Fig 8",
  title: "Logitech MX Master 3S",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: "The Logitech MX Master 3S, seen from above. The inside was measured on a real CT scan of the MX Master 3, which has the same model number, the same shell and the same screws. What changed for the 3S comes from a photograph of its own board: the silent switches, the chips beside the processor and the places of the small parts on top. No picture of the underside of that board was found, so the parts there come from the scan. On top, where both can be seen, 127 of 132 parts sit in the same place on the two boards, leaving out two areas where the boards differ. The outside is a 3D scan of the shell, corrected round the buttons with the CT and five of Logitech's own pictures. In front of the wheel the last few millimetres lie outside the CT, so the ribs there are carried on from what it shows. Its length follows Logitech's 124.9 mm, and parts of known size inside it then read about 1.5% too large. The inside of the silent switches, the metal pattern in the sensor and the windings in the battery and the capacitor are estimates.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of a Logitech MX Master 3S: tap or press Space to take it apart, drag to turn it, arrow keys change the tube voltage" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});
const file = theme === "print" ? "mx-master-3s-print.html" : "mx-master-3s.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Logitech MX Master 3S, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${k.pieces ? k.pieces(prims) : p.pieces ? p.pieces(prims) : prims.length} pieces · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
