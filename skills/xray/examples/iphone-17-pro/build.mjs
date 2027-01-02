import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import { bodySurfaces } from "./body.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 560;
const KV = 80, TUNE = { even: 0.8 };
const { shapes: Q, body: BODY, board: BOARD, small: SMALL } = read("scan.json");

const W = 71.85, H = 150.01, T = 8.75, HALF = T / 2;
const Z = { glass: HALF, cover: HALF - 0.6, panel: HALF - 1.1 };
Z.trayF = Z.panel; Z.trayB = Z.trayF - 0.35; Z.trayDeep = Z.trayF - 0.6;
Z.vcF = Z.trayF - 0.1; Z.vcB = Z.vcF - 0.45;
Z.cellF = Z.trayDeep - 0.05; Z.cellB = -2.05; Z.floorF = -2.1;
Z.plateau = HALF - 11.2984; Z.ring = HALF - 12.995; Z.lens = HALF - 13.1802; Z.deck = Z.plateau + 1.0;
Z.windowB = -HALF + 0.05; Z.windowF = Z.windowB + 0.65; Z.ledge = Z.windowF + 0.1; Z.magnetF = Z.windowF + 0.78;
Z.po = 1.75; Z.pi = Z.po - 0.55; Z.ri = Z.pi - 1.4; Z.ro = Z.ri - 0.55;
const CAN = 0.95;
const UW = [21.555, -60.635], MAIN = [21.555, -41.395], TELE = [3.565, -51.015];
const FLASH = [-22.105, -61.185], LIDAR = [-22.105, -40.845], REAR_MIC = [-22.105, -51.015], MAG = [0.04, 2.6];

const LIFT = 60;
const M = new p.Model();
const asmDisplay = M.assembly("display", "Display, its adhesive and the display connector cowling", [0, 0, 5 * LIFT]);
const asmAudio = M.assembly("battery-audio", "Battery on its tray with the vapor chamber, speakers, Taptic Engine, microphone and USB-C, with the battery cowling", [0, 0, 4 * LIFT]);
const asmCameras = M.assembly("cameras", "Rear camera block, front camera and their cowlings", [0, 0, 3 * LIFT]);
const asmBoard = M.assembly("logic-board", "Logic board sandwich with the two cowlings on it", [0, 0, 2 * LIFT]);
const asmFlash = M.assembly("flash-lidar", "Flash, rear microphone and LiDAR scanner on their flexes", [0, 0, 1 * LIFT]);
const asmEnclosure = M.assembly("enclosure", "Enclosure: the unibody with its camera plateau, buttons and mmWave antenna", [0, 0, 0]);
const asmBack = M.assembly("back-glass", "Back glass with MagSafe and its adhesive", [0, 0, -1.25 * LIFT]);

const display = M.part("display", "Display: cover glass, OLED panel with the Dynamic Island, the bezel frame with its rows of holes, spring clips, the front sensor module, the driver chip and capacitors, and the flex to the board", "glass", asmDisplay);
const displayAdhesive = M.part("display-adhesive", "Display adhesive: the bead under the bezel frame", "plastic", asmDisplay);
const displayCowling = M.part("display-connector-cowling", "Display connector cowling: covers the display and front sensor plugs", "steel", asmDisplay);
const batteryCowling = M.part("battery-connector-cowling", "Battery connector cowling: covers the battery and USB-C plugs", "steel", asmAudio);
const battery = M.part("battery", "Battery: 4,252 mAh L-shaped cell in a metal shell, its protection board, the aluminium tray it hangs from on 14 Torx Plus screws, and the copper vapor chamber set in the tray's window", "steel", asmAudio);
const topSpeaker = M.part("top-speaker", "Top speaker: a flat driver with one plate magnet and four bar magnets round it", "magnet", asmAudio);
const topGrille = M.part("top-speaker-grille", "Top speaker grille: the mesh in the earpiece slot", "steel", asmAudio);
const bottomSpeaker = M.part("bottom-speaker", "Bottom speaker: the same kind of driver turned 45 degrees, in an L-shaped housing", "magnet", asmAudio);
const cameraCowling = M.part("camera-connector-cowling", "Camera connector cowling: covers the three rear camera plugs", "steel", asmCameras);
const taptic = M.part("taptic-engine", "Taptic Engine: a heavy moving mass with its magnets and coils, held on springs in a steel can", "steel", asmAudio);
const camera = M.part("camera", "Camera: ultra-wide, main and tetraprism telephoto in one milled bracket, each with its magnets, coils and sensor", "steel", asmCameras);
const frontCowling = M.part("front-camera-connector-cowling", "Front camera connector cowling: covers the two front camera plugs", "steel", asmCameras);
const mainMic = M.part("main-microphone", "Main microphone: the microphone and the pressure sensor, standing on edge beside the port", "steel", asmAudio);
const frontCamera = M.part("front-camera", "Front camera: the camera with four corner magnets, and the infrared camera and dot projector", "steel", asmCameras);
const boardCowling = M.part("logic-board-connector-cowling", "Logic board connector cowling: covers the plugs of the button cables", "steel", asmBoard);
const board = M.part("logic-board", "Logic board: two boards joined by about 400 solder posts, every chip, capacitor and socket where the photographs show it", "pcb", asmBoard);
const usb = M.part("usb-c-connector", "USB-C connector: the port, the board it sits on along the bottom edge, and the flex with its steel stiffener up the left side", "steel", asmAudio);
const enclosure = M.part("enclosure", "Enclosure: one aluminium body from the rails to the lens rings, with its bosses, button plates, spring contacts and screws", "aluminium", asmEnclosure);
const backAdhesive = M.part("back-glass-adhesive", "Back glass adhesive: a band round the edge of the glass", "plastic", asmBack);
const backCowling = M.part("back-glass-connector-cowling", "Back glass connector cowling: covers the charging coil's plug on the back of the board", "steel", asmBoard);
const backGlass = M.part("back-glass", "Back glass: 18 magnets in the MagSafe ring, three in the alignment bar, the charging coil and its flex", "magnet", asmBack);
const flash = M.part("flash", "Flash and rear microphone: both on one board, not sold as a separate part", "steel", asmFlash);
const lidar = M.part("lidar", "LiDAR scanner: on its own cable, not sold as a separate part", "steel", asmFlash);
const mmwave = M.part("mmwave-antenna", "mmWave antenna: in the top edge, with its cable round the telephoto camera, not sold as a separate part", "steel", asmEnclosure);

const DEG = Math.PI / 180;
const DOWN = [0, 0, -1], UP = [0, 0, 1];
const add = (prim, part) => M.add(prim, part);
const block = (x0, y0, z0, x1, y1, z1, material, part, extra = {}) => { const s = (a, b) => [Math.min(a, b), Math.max(a, b)], [a, b] = s(x0, x1), [c, d] = s(y0, y1), [e, f] = s(z0, z1); return add(p.box([(a + b) / 2, (c + d) / 2, (e + f) / 2], [b - a, d - c, f - e], material, extra), part); };
const plate = (points, z0, z1, material, part, extra = {}) => add(p.outline(points, Math.abs(z1 - z0), material, { view: "top", z: (z0 + z1) / 2, smooth: false, ...extra }), part);
const slab = (x0, y0, x1, y1, r, z0, z1, material, part, extra = {}) => {
  if (r < 0.06) return block(x0, y0, z0, x1, y1, z1, material, part, extra);
  const h = Math.abs(z1 - z0), z = (z0 + z1) / 2;
  block(x0 + r, y0, z0, x1 - r, y1, z1, material, part, extra);
  block(x0, y0 + r, z0, x0 + r, y1 - r, z1, material, part, extra);
  block(x1 - r, y0 + r, z0, x1, y1 - r, z1, material, part, extra);
  for (const [cx, cy, a] of [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180], [x1 - r, y0 + r, 270]]) add(p.cone([cx, cy, z], "z", [r, r], h, material, { arc: [a, a + 90], ...extra }), part);
};
const disc = (x, y, r, z0, z1, material, part, extra = {}) => add(p.cyl([x, y, (z0 + z1) / 2], "z", r, Math.abs(z1 - z0), material, extra), part);
const ring = (x, y, r, inner, z0, z1, material, part, extra = {}) => add(p.tube([x, y, (z0 + z1) / 2], "z", r, inner, Math.abs(z1 - z0), material, extra), part);
const fillets = (points, r, closed = true) => points.map((b, i) => {
  const n = points.length, a = points[(i + n - 1) % n], c = points[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), t = Math.min(r, la / 2, lc / 2);
  if ((!closed && (i === 0 || i === n - 1)) || t < 1e-3) return { from: b, to: b };
  const u = [(a[0] - b[0]) / la, (a[1] - b[1]) / la], v = [(c[0] - b[0]) / lc, (c[1] - b[1]) / lc], half = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2;
  if (half > 1.56) return { from: b, to: b };
  const m = [u[0] + v[0], u[1] + v[1]], lm = Math.hypot(...m) || 1, d = t / Math.cos(half), at = [b[0] + (m[0] / lm) * d, b[1] + (m[1] / lm) * d], from = [b[0] + u[0] * t, b[1] + u[1] * t], to = [b[0] + v[0] * t, b[1] + v[1] * t];
  const a0 = Math.atan2(from[1] - at[1], from[0] - at[0]) / DEG; let turn = Math.atan2(to[1] - at[1], to[0] - at[0]) / DEG - a0; turn -= Math.round(turn / 360) * 360;
  return { from, to, at, r: t * Math.tan(half), a0, turn };
});
const round = (points, r, n = 4) => {
  const out = fillets(points, r).flatMap((f) => (f.at ? Array.from({ length: n + 1 }, (_, i) => { const a = (f.a0 + (f.turn * i) / n) * DEG; return [f.at[0] + Math.cos(a) * f.r, f.at[1] + Math.sin(a) * f.r]; }) : [f.from]));
  return Object.assign(out, { poly: points, bend: r });
};
const loop = (points) => Object.assign([...points, points[0]], { poly: points.poly ?? points, bend: points.poly ? points.bend : 0.02, closed: true });
const wall = (points, thick, z0, z1, material, part, extra = {}) => {
const poly = points.closed ? points.poly : points, f = fillets(poly, points.closed ? points.bend : 0.35, !!points.closed), z = (z0 + z1) / 2, h = Math.abs(z1 - z0);
  f.forEach((q, i) => {
    if (q.at) add(p.cone([...q.at, z], "z", [q.r + thick / 2, q.r + thick / 2], h, material, { inner: Math.max(0, q.r - thick / 2), arc: [Math.min(q.a0, q.a0 + q.turn), Math.max(q.a0, q.a0 + q.turn)], ...extra }), part);
    if (!points.closed && i === f.length - 1) return;
    const next = f[(i + 1) % f.length], dx = next.from[0] - q.to[0], dy = next.from[1] - q.to[1], l = Math.hypot(dx, dy);
    if (l > 1e-3) tilted((q.to[0] + next.from[0]) / 2, (q.to[1] + next.from[1]) / 2, z0, z1, l, thick, Math.atan2(dy, dx) / DEG, material, part, extra);
  });
};
const rect = (x0, y0, x1, y1, r = 0) => (r > 0 ? round([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r) : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const circle = (cx, cy, r, n = 48, from = 0, to = 360) => Array.from({ length: n + (to - from < 360 ? 1 : 0) }, (_, i) => { const a = (from + ((to - from) * i) / n) * DEG; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const move = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);
const box2 = (points) => [Math.min(...points.map((q) => q[0])), Math.min(...points.map((q) => q[1])), Math.max(...points.map((q) => q[0])), Math.max(...points.map((q) => q[1]))];
const inset = (points, d) => {
  const n = points.length, out = [];
  let area = 0;
  for (let i = 0; i < n; i++) { const a = points[i], b = points[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const a = points[(i + n - 1) % n], b = points[i], c = points[(i + 1) % n];
    const n1 = [(b[1] - a[1]) * s, -(b[0] - a[0]) * s], n2 = [(c[1] - b[1]) * s, -(c[0] - b[0]) * s], l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
    const m = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2], lm = Math.hypot(...m) || 1, turn = d / Math.max(0.3, Math.sqrt((1 + (n1[0] * n2[0] + n1[1] * n2[1]) / (l1 * l2)) / 2));
    out.push([b[0] - (m[0] / lm) * turn, b[1] - (m[1] / lm) * turn]);
  }
  if (points.poly) Object.assign(out, { poly: inset(points.poly, d), bend: Math.max(0.05, points.bend - d) });
  return out;
};
const COUNT = { screws: 0, posts: 0, magnets: 0 };
const screw = (x, y, z, length, part, { headR = 0.9, headH = 0.4, shankR = 0.42, axis = DOWN, drive = "phillips", pitch = 0.28 } = {}) => (COUNT.screws++, M).many(p.screw([x, y, z], axis, { headR, headH, shankR, length, pitch, drive }), part);
const post = (x, y, z0, z1, r, bore, part, material = "aluminium") => ring(x, y, r, bore, z0, z1, material, part);
const flex = (points, part, width, traces, extra = {}) => {
  M.many(p.flexBoard(points, { width, traces, normal: "z", smooth: false, trace: 0.05, copper: 0.05, thick: 0.02, ...extra }), part);
  for (const [a, b] of [[points[0], points[1]], [points.at(-1), points.at(-2)]]) { const d = b.map((c, k) => c - a[k]), l = Math.hypot(...d), u = d.map((c) => c / l), flat = Math.hypot(u[0], u[1]) || 1, v = [-u[1] / flat, u[0] / flat, 0]; add(p.box(a.map((c, k) => c + u[k] * 0.3), [0.6, width - 0.1, 0.09], "copper", { density: 0.35, u, v }), part); }
};
const lean = (x, y, z, w, h, a) => ({ at: [x, y, z], w, h, u: [Math.cos(a * DEG), Math.sin(a * DEG), 0], v: [-Math.sin(a * DEG), Math.cos(a * DEG), 0] });
const tilted = (x, y, z0, z1, w, h, a, material, part, extra = {}) => { const o = lean(x, y, (z0 + z1) / 2, w, h, a); return add(p.box(o.at, [w, h, Math.abs(z1 - z0)], material, a % 90 === 0 && a % 180 === 0 ? extra : { u: o.u, v: o.v, ...extra }), part); };

const GRID = [384, 384, 256, 256], FIELDS = [[-36.6, -75.7, 36.6, 52], [0, -75.7, 36.6, 52], [-36.6, -23.7, 36.6, 99.4], [0, -23.7, 36.6, 99.4]];
const OUTLINE = BODY.outline, SKINS = FIELDS.map((box, i) => bodySurfaces(BODY, { n: GRID[i], box, thick: T }));
const RIM_TOP = 4.24;
for (const [i, box] of FIELDS.entries()) add(p.shell({ surface: { box, n: GRID[i], top: SKINS[i].face, bottom: SKINS[i].back, fillet: 0.3 }, top: { outline: OUTLINE, depth: RIM_TOP + 12, from: -12, smooth: false } }, 1.0, "aluminium", { open: ["+z"] }), enclosure);
const FRAME = (points) => points.map(([x, y]) => [x * 1.008, y * 1.0161 + 0.53]);
const INNER = inset(OUTLINE, 1.0);
const clipBelow = (points, y0) => { const out = []; points.forEach((a, i) => { const b = points[(i + 1) % points.length]; if (a[1] >= y0) out.push(a); if ((a[1] >= y0) !== (b[1] >= y0)) out.push([a[0] + ((b[0] - a[0]) * (y0 - a[1])) / (b[1] - a[1]), y0]); }); return out; };
const MAG_R = 27.6, MAG_HOLE = (() => {
  const a0 = Math.atan2(-6.8, Math.sqrt(MAG_R ** 2 - 6.8 ** 2)) / DEG, a1 = Math.atan2(-Math.sqrt(MAG_R ** 2 - 11.2 ** 2), 11.2) / DEG + 360;
  return [...circle(...MAG, MAG_R, 72, a0, a1), [12.7, -24.9], [22.5, -24.9], [22.8, -18.2], [30.1, -18.0], [30.1, -4.5]];
})();
const BAR = Q["ms.bar"][0], BAR_BOX = box2(BAR);
const BAR_HOLE = rect(BAR_BOX[0] - 0.3, BAR_BOX[1] - 0.3, BAR_BOX[2] + 0.3, BAR_BOX[3] + 0.3, 0.5);
const TAPTIC_HOLE = rect(10.8, 55.7, 26.1, 62.5, 0.5), SLOTS = [rect(26.4, 57.7, 28.5, 60.7, 0.4), rect(26.2, 63.5, 29.9, 65.6, 0.3), rect(-18.0, 66.1, 16.3, 69.6, 0.8)];
const FLOOR = clipBelow(inset(INNER, 0.05), -28.9);
plate(BODY.window, -HALF - 0.05, Z.ledge, "aluminium", enclosure, { density: -1 });
plate([MAG_HOLE, BAR_HOLE], Z.ledge, -HALF + 1.0, "aluminium", enclosure, { density: -1 });
plate([FLOOR, MAG_HOLE, BAR_HOLE, TAPTIC_HOLE, ...SLOTS], -HALF + 1.0, Z.floorF, "aluminium", enclosure);
const GRAPHITE = FRAME([[-29.8, -20], [-29.9, -22.2], [-28.9, -23.1], [-26, -23.3], [-25, -24], [-24.3, -25.7], [-24, -28.3], [-21.9, -28.7], [-17, -28.8], [8.9, -28.8], [9.9, -27], [11.3, -26], [11.7, -25], [10.8, -22.2], [9.6, -17], [10.2, -12.6], [13, -7.6], [18, -4.3], [26.7, -4.1], [28, -3.8], [29.5, -3.6], [29.5, 14.8], [28.6, 17], [28.5, 42.9], [25, 42.9], [25, 47.4], [18.4, 47.4], [18.4, 53.7], [10.8, 54], [9.8, 54.6], [4.7, 54.6], [3, 55.5], [2.3, 57.5], [2.1, 59.4], [-20.7, 59.5], [-21.7, 58.9], [-24.6, 58.7], [-25.1, 57.3], [-26.7, 55.6], [-26.9, 54.5], [-25.6, 51.8], [-25.4, 48.2], [-24.9, 47.9], [-17.7, 47.9], [-17.2, 47.3], [-17.2, 43.4], [-17.7, 42.9], [-28.3, 42.8], [-28.8, 42.4], [-28.8, 16], [-29.4, 15], [-29.9, 14.2], [-29.9, -5.5], [-29, -6.5], [-28.7, -12.9], [-28.3, -13.4], [-23.5, -13.5], [-23, -14], [-23, -15.8], [-23.5, -16.3], [-25, -16.3], [-27.5, -18.2], [-29, -19.1]]);
disc(29.3, -28.05, 0.56, -3.2, Z.floorF, "aluminium", enclosure, { density: -1 });
plate(GRAPHITE, Z.floorF, Z.floorF + 0.05, "carbon", enclosure, { density: 2 });

const SINK_Z = Z.deck;
const RING = [[Z.plateau - 0.02, 8.0], [HALF - 11.499, 8.1], [HALF - 12.357, 8.1], [HALF - 12.526, 8.095], [HALF - 12.656, 8.075], [HALF - 12.764, 8.03], [HALF - 12.856, 7.96], [HALF - 12.926, 7.868], [HALF - 12.97, 7.76], [HALF - 12.992, 7.63], [Z.ring, 7.46], [Z.ring, 6.95], [Z.plateau - 0.02, 6.95]];
for (const [x, y] of [UW, MAIN, TELE]) {
  disc(x, y, 6.95, Z.plateau, Z.deck, "aluminium", enclosure, { density: -1 });
  M.many(p.turned("z", RING, "aluminium", { at: [x, y, 0] }), enclosure);
  disc(x, y, 6.9, Z.lens, Z.lens + 0.95, "sapphire", enclosure);
  ring(x, y, 6.95, 6.2, Z.lens + 0.95, -5.35, "steel", enclosure, { density: 0.9 });
  ring(x, y, 7.75, 6.95, Z.deck, -5.35, "aluminium", enclosure, { density: 1.4 });
  for (const a of [45, 135, 225, 315]) for (let i = -4; i < 5; i++) add(p.sphere([x + Math.cos((a + i * 5.2) * DEG) * 6.62, y + Math.sin((a + i * 5.2) * DEG) * 6.62, -5.32], 0.16, "steel"), enclosure);
}
disc(...FLASH, 3.4, Z.plateau, Z.deck, "aluminium", enclosure, { density: -1 });
disc(...LIDAR, 3.325, Z.plateau, Z.deck, "aluminium", enclosure, { density: -1 });
disc(...REAR_MIC, 0.525, Z.plateau, Z.deck, "aluminium", enclosure, { density: -1 });
disc(...LIDAR, 3.3, Z.plateau, Z.plateau + 0.7, "glass", enclosure);

const FIXINGS = [
  [-28.0, -46.55, 2.72, 7.5, 1.05, battery, 1.25, Z.deck], [3.9, -37.45, 2.72, 5.9, 1.05, battery, 0, 0], [-28.0, -25.5, 2.72, 3.4, 1.05, battery, 0, 0], [29.12, -19.43, 2.72, 2.3, 1.05, battery, 0, 0],
  [32.26, -54.95, 2.72, 3.7, 0.95, battery, 0, Z.deck], [32.53, -8.66, 2.72, 3.7, 0.95, battery, 1.2, Z.floorF], [32.23, -0.25, 2.72, 3.7, 0.95, battery, 1.2, Z.floorF], [32.45, 35.66, 2.72, 3.7, 0.95, battery, 1.17, Z.floorF], [32.33, 47.9, 2.72, 3.7, 0.95, battery, 1.15, Z.floorF],
  [-32.46, -0.71, 2.72, 3.7, 0.95, battery, 1.12, Z.floorF], [-32.46, 2.14, 2.72, 3.7, 0.95, battery, 1.11, Z.floorF], [-32.45, 24.52, 2.72, 3.7, 0.95, battery, 1.06, Z.floorF], [-32.43, 33.82, 2.72, 3.7, 0.95, battery, 1.05, Z.floorF], [-32.4, 48.13, 2.72, 3.7, 0.95, battery, 1.05, Z.floorF],
  [-21.39, -70.9, 0.4, 2.2, 1.0, topSpeaker, 1.3, Z.deck], [-31.4, -62.56, 1.4, 2.2, 1.0, topSpeaker, 1.23, Z.deck], [-17.27, -46.0, 1.9, 2.2, 1.0, topSpeaker, 1.2, Z.deck],
  [21.76, -70.23, 2.5, 4.0, 1.05, camera, 1.45, Z.deck], [29.3, -28.05, 1.5, 4.0, 1.05, camera, 1.34, -3.3], [-16.7, -41.6, 0.7, 4.4, 1.05, camera, 1.35, Z.deck],
  [-29.17, -68.34, -1.9, 1.8, 0.95, flash, 1.07, Z.deck], [-16.4, -63.3, -3.1, 1.5, 0.95, flash, 1.25, Z.deck], [-24.4, -55.1, -4.6, 1.0, 1.0, flash, 1.2, Z.deck], [-27.95, -49.85, -3.6, 1.5, 0.9, flash, 0.95, Z.deck], [-15.05, -49.41, -3.2, 1.8, 0.85, flash, 1.04, Z.deck], [-27.65, -37.65, -2.5, 1.5, 0.85, lidar, 0.95, Z.deck],
  [-12.1, -34.0, -3.7, 1.0, 0.85, enclosure, 0.95, Z.deck], [-11.9, -29.75, -2.7, 0.8, 0.85, enclosure, 0.95, -3.35], [0.8, -34.0, -3.7, 1.0, 0.8, enclosure, 0.9, Z.deck], [-4.65, -30.2, -2.3, 0.8, 0.85, enclosure, 0.95, -3.35],
  [7.2, -60.3, -4.4, 1.1, 0.95, enclosure, 0.97, Z.deck], [5.45, -64.65, -3.4, 1.6, 1.2, flash, 1.2, Z.deck], [-5.62, -64.65, -3.4, 1.6, 1.2, flash, 1.2, Z.deck], [6.15, -70.15, -2.8, 1.3, 0.95, flash, 0.95, -4.3], [23.05, -51.15, -4.4, 1.1, 0.95, enclosure, 1.0, Z.deck], [29.25, -43.9, -4.2, 1.2, 0.8, enclosure, 0.85, Z.deck],
  [32.27, -58.2, 2.3, 1.6, 0.95, enclosure, 1.1, 0.5],
  [-32.42, 4.66, 1.9, 1.7, 0.95, usb, 1.2, Z.floorF], [-32.46, 30.02, 1.9, 1.7, 0.95, usb, 1.17, Z.floorF], [-19.47, 47.1, 0.2, 1.5, 0.95, usb, 1.33, Z.floorF], [-29.7, -17.1, -1.7, 1.2, 0.95, usb, 1.1, -3.3], [-30.52, 66.88, 0.3, 1.5, 0.95, usb, 1.17, Z.floorF], [7.45, 65.6, -0.4, 1.3, 0.95, usb, 1.35, Z.floorF],
  [-27.55, 49.94, 1.9, 2.7, 1.0, bottomSpeaker, 1.28, Z.floorF], [4.75, 58.55, 1.9, 2.7, 1.0, bottomSpeaker, 1.45, Z.floorF], [-7.55, 65.55, 0.9, 2.0, 1.0, bottomSpeaker, 1.35, Z.floorF], [-25.17, 70.89, 1.1, 2.0, 1.0, bottomSpeaker, 1.17, Z.floorF], [-31.49, 62.01, 0.9, 1.5, 0.95, bottomSpeaker, 1.12, Z.floorF],
  [27.55, 62.25, 1.9, 4.0, 1.2, taptic, 1.24, Z.floorF], [26.0, 67.16, 1.9, 4.0, 1.25, taptic, 1.3, Z.floorF], [31.6, 62.0, 0.9, 2.0, 0.95, usb, 1.17, Z.floorF], [29.87, 67.93, 0.9, 2.0, 0.95, usb, 1.21, Z.floorF], [24.88, 70.89, 1.2, 2.0, 0.95, mainMic, 1.14, Z.floorF],
];
for (const [x, y, seat, length, headR, part, bossR, from] of FIXINGS) {
  screw(x, y, seat, length, part, { headR, headH: headR > 1.1 ? 0.5 : 0.4, drive: part === taptic ? "slot" : "phillips" });
  if (bossR) post(x, y, from, seat - (part === battery ? 0.32 : part === camera ? 0.5 : 0.12), bossR, 0.5, enclosure);
}
plate([rect(31.05, -56.1, 33.35, -53.8, 0.35), circle(32.26, -54.95, 0.5, 24)], Z.deck, 2.4, "aluminium", enclosure);
for (const [x, y, r] of [[-32.75, 27.32, 0.62], [32.9, 2.14, 0.58]]) disc(x, y, r, Z.floorF, 2.5, "aluminium", enclosure, { density: 1.6 });
ring(-32.0, 45.42, 1.25, 0.45, Z.floorF, 1.4, "aluminium", enclosure); disc(-32.0, 45.42, 0.42, -1.4, 1.2, "steel", enclosure, { density: 0.7 });
slab(32.6, -59.2, 35.0, -57.2, 0.1, 0.4, 1.3, "aluminium", enclosure);
const across = (x, y, z, dir, length, headR, part, extra = {}) => screw(x, y, z, length, part, { axis: dir, headR, headH: 0.45, shankR: 0.45, ...extra });
for (const [x, y, z, s, l] of [[-31.1, -55.55, 0.2, -1, 1.1], [31.6, -63.0, 0.2, 1, 0.85], [-31.02, 55.92, 0.2, -1, 0.75], [30.98, 55.6, 0.2, 1, 0.7]]) across(x, y, z, [s, 0, 0], l, 0.98, enclosure);

const RAIL_PADS = [[[-34.4, -4.0], [-32.4, -4.0], [-31.6, -3.0], [-31.4, 8.6], [-34.4, 8.6]], [[-34.4, 20.3], [-33.3, 20.0], [-31.5, 21.0], [-31.2, 28.5], [-31.5, 37.4], [-34.0, 37.5], [-34.4, 36.8]], [[-34.4, 46.0], [-33.6, 45.6], [-31.4, 45.6], [-31.3, 49.0], [-33.0, 50.2], [-34.4, 49.4]], [[31.3, -11.4], [33.6, -11.5], [34.3, -10.8], [34.3, -8.0], [33.4, -7.4], [31.9, -8.2], [31.2, -9.4]], [[31.2, -1.6], [32.2, -1.9], [33.8, -1.8], [34.3, -1.2], [34.3, 3.4], [33.3, 4.1], [32.0, 3.0], [31.2, 0.8]], [[32.0, 33.0], [33.4, 32.4], [34.3, 33.1], [34.3, 36.9], [33.4, 37.7], [31.6, 36.9], [31.2, 35.0]], [[31.4, 45.6], [33.0, 44.6], [34.3, 45.6], [34.3, 49.0], [32.9, 49.5], [31.4, 48.6]]].map(FRAME);
for (const pad of RAIL_PADS) plate(round(pad, 0.5), Z.floorF, -1.4, "aluminium", enclosure);
for (const [x, y] of [[-32.46, -0.71], [-32.46, 2.14], [-32.45, 24.52], [-32.43, 33.82], [-32.4, 48.13], [32.53, -8.66], [32.23, -0.25], [32.45, 35.66], [32.33, 47.9]]) disc(x, y, 0.5, -1.6, -1.38, "aluminium", enclosure, { density: -1 });

const spring = (path, z0, z1, thick = 0.32, part = enclosure) => { wall(path, thick, z0, z1, "steel", part); wall(path, thick + 0.36, z0 + 0.3, z1 - 0.3, "steel", part, { density: 0.12 }); };
spring(Q["rail.L"][0], -1.7, 1.7);
spring(Q["rail.R"][0], -1.7, 1.7);
spring(Q["rail.R2"][0], -1.5, 1.5, 0.28);
wall(Q["rail.R3"][0], 0.16, -1.2, 1.2, "steel", enclosure, { density: 0.3 });
spring(Q["rail.R4"][0], -1.6, 1.6, 0.3);
const capsule = (x0, y0, x1, y1, z0, z1, thick, part = enclosure) => { const r = Math.min(x1 - x0, y1 - y0) / 2; wall(loop(rect(x0 + thick / 2, y0 + thick / 2, x1 - thick / 2, y1 - thick / 2, r - thick / 2)), thick, z0, z1, "steel", part); };
const stadium = (x0, y0, x1, y1, z0, z1, d) => slab(x0, y0, x1, y1, Math.min(x1 - x0, y1 - y0) / 2 - 0.01, z0, z1, "steel", enclosure, { density: d });
for (const [y0, y1] of [[-44.45, -36.95], [-31.35, -21.85], [-17.05, -7.6]]) { stadium(-33.75, y0, -32.72, y1, -1.55, -0.2, 0.72); capsule(-33.75, y0, -32.72, y0 + 1.75, -0.1, 1.5, 0.25); capsule(-33.75, y1 - 1.75, -32.72, y1, -0.1, 1.5, 0.25); }
stadium(32.35, -25.5, 33.42, -13.4, -1.55, -0.2, 0.72); capsule(32.35, -25.5, 33.42, -23.4, -0.1, 1.5, 0.25); capsule(32.35, -15.6, 33.42, -13.4, -0.1, 1.5, 0.25);
stadium(31.35, 18.0, 32.3, 29.5, -1.5, -0.1, 0.72); capsule(31.35, 18.0, 32.3, 19.9, -0.1, 1.4, 0.2); capsule(31.35, 27.6, 32.3, 29.5, -0.1, 1.4, 0.2);
for (const [x, y] of [[-31.95, -42.4], [-31.95, -39.2], [-32.35, -28.15], [-32.35, -25.0], [-32.35, -13.85], [-32.35, -10.7]]) add(p.cyl([x, y, 0.3], "x", 0.32, 0.5, "steel"), enclosure);
for (const [x, y, z] of [[32.05, -21.15, 0.3], [32.05, -17.95, 0.3]]) add(p.cyl([x, y, z], "x", 0.34, 0.6, "steel"), enclosure);
for (const [x, y, s] of [[-32.1, -47.1, -1], [-32.55, -33.95, -1], [-32.45, -19.35, -1], [-32.15, -5.0, -1], [31.15, -11.3, 1], [32.05, 4.3, 1], [31.9, 32.7, 1]]) across(x, y, 0, [s, 0, 0], 1.05, 0.95, enclosure, { headH: 0.35 });
const button = (x, y0, y1, material = "aluminium") => { const s = Math.sign(x), mid = (y0 + y1) / 2, len = y1 - y0; add(p.box([x - s * 0.2, mid, 0], [1.3, len - 2.66, 2.66], material), enclosure); for (const e of [-1, 1]) add(p.cyl([x - s * 0.2, mid + (e * (len - 2.66)) / 2, 0], "x", 1.33, 1.3, material), enclosure); for (const e of [-0.33, 0.33]) add(p.cyl([x - s * 1.4, mid + e * len, 0], "x", 0.55, 1.2, "aluminium"), enclosure); };
const fromTop = (a) => a - H / 2;
button(-W / 2 - 0.05, fromTop(30.83), fromTop(37.73)); button(-W / 2 - 0.05, fromTop(42.83), fromTop(54.03)); button(-W / 2 - 0.05, fromTop(57.03), fromTop(68.23)); button(W / 2 + 0.05, fromTop(46.68), fromTop(64.38));
button(W / 2 - 0.45, fromTop(89.85), fromTop(106.95), "sapphire");
for (const [y0, y1] of [[17.4, 29.9]]) { slab(32.5, 19.4, 32.9, 28.2, 0.1, -1.3, 1.3, "steel", enclosure, { density: 0.4 }); slab(32.92, y0, 33.2, y1, 0.1, -1.3, 1.3, "steel", enclosure, { density: 0.25 }); slab(33.2, y0 + 0.4, 33.6, y1 - 0.2, 0.1, -1.2, 1.2, "silicon", enclosure); }
slab(31.3, -6.4, 32.3, -2.5, 0.15, -1.2, 1.2, "brass", enclosure, { density: 0.3 }); slab(32.3, -5.7, 32.9, -3.9, 0.1, -0.8, 0.8, "brass", enclosure, { density: 0.25 });
slab(31.4, 9.0, 31.75, 12.9, 0.1, -1.0, 1.0, "brass", enclosure, { density: 0.35 }); slab(31.75, 9.3, 31.98, 12.4, 0.1, -1.1, 1.1, "copper", enclosure, { density: 0.6 });
slab(32.3, 11.7, 33.3, 15.0, 0.2, -1.4, 0.6, "aluminium", enclosure, { density: 2.2 });
const latch = (s, y0, y1, screws, body) => { for (const y of screws) { across(s * 31.95 + (s < 0 ? -0.35 : -0.55), y, 0, [s, 0, 0], 1.2, 0.8, enclosure, { headH: 0.3 }); slab(s < 0 ? -32.3 : 30.95, y - 1.1, s < 0 ? -31.75 : 31.5, y + 1.1, 0.1, -1.1, 1.1, "steel", enclosure, { density: 0.55 }); } const [a, b] = body; slab(Math.min(s * 31.9, s * 33.1), a, Math.max(s * 31.9, s * 33.1), b, 0.15, -1.3, 1.3, "steel", enclosure, { density: 0.22 }); slab(Math.min(s * 32.2, s * 32.75), a, Math.max(s * 32.2, s * 32.75), b, 0.1, -1.5, 1.5, "steel", enclosure, { density: 0.25 }); const x = s < 0 ? -32.05 : 31.25; wall([[x, y0], [s < 0 ? -32.3 : 31.35, y0 + 1.9], [s < 0 ? -32.4 : 31.4, a]], 0.18, -1.0, 1.0, "steel", enclosure, { density: 0.8 }); wall([[s < 0 ? -32.4 : 31.4, b], [s < 0 ? -32.3 : 31.35, y1 - 1.9], [x, y1]], 0.18, -1.0, 1.0, "steel", enclosure, { density: 0.8 }); };
latch(-1, 8.9, 20.2, [7.75, 21.25], [12.0, 16.4]);
latch(1, 38.9, 44.9, [37.8, 45.65], [40.1, 43.4]);
for (const s of [-1, 1]) for (const y of [-58.82, 58.75]) block(s * (W / 2 - 0.98), y - 0.735, -2.6, s * (W / 2 - 0.02), y + 0.735, 3.0, "aluminium", enclosure, { density: -0.8 });
const HOLES_X = [-20.525, -18.275, -16.015, -13.765, -11.505, 11.505, 13.765, 16.015, 18.275, 20.525], OPENING = [9.0, 3.14], PORT_SCREWS = [-6.925, 6.925];
for (const x of HOLES_X) add(p.cyl([x, H / 2 - 0.5, 0], "y", 0.53, 1.0, "aluminium", { density: -1 }), enclosure);
add(p.box([0, H / 2 - 0.5, 0], [OPENING[0] - OPENING[1], 1.0, OPENING[1]], "aluminium", { density: -1 }), enclosure);
for (const s of [-1, 1]) add(p.cyl([s * (4.5 - 1.57), H / 2 - 0.5, 0], "y", 1.57, 1.0, "aluminium", { density: -0.5 }), enclosure);
for (const x of PORT_SCREWS) { add(p.cyl([x, H / 2 - 0.5, 0], "y", 0.75, 1.0, "aluminium", { density: -1 }), enclosure); screw(x, H / 2 - 0.35, 0, 7.1, enclosure, { axis: [0, -1, 0], headR: 0.72, headH: 0.6, shankR: 0.47, drive: "hex" }); }
add(p.tube([-6.88, 70.6, 0], "y", 1.0, 0.5, 5.6, "aluminium"), enclosure); add(p.tube([6.96, 70.6, 0], "y", 1.0, 0.5, 5.6, "aluminium"), enclosure);
for (const x of [-8.05, 8.2]) { across(x, 70.75, 0.5, [0, 1, 0], 3.1, 0.85, usb, { headH: 0.55 }); add(p.tube([x, 73.0, 0.5], "y", 0.85, 0.48, 3.2, "aluminium"), enclosure); }

slab(-1.5, -72.08, 18.6, -71.72, 0, -3.1, 1.3, "pcb", mmwave, { density: 1.6 });
block(-1.5, -72.14, -3.1, 18.6, -72.08, 1.3, "steel", mmwave, { density: 0.55 });
for (const [a, b] of [[-1.55, 0.45], [16.6, 18.55]]) slab(a, -72.16, b, -71.62, 0.05, -2.6, 0.8, "steel", mmwave, { density: 0.35 });
for (let i = 0; i < 5; i++) block(1.6 + i * 3.1, -71.72, -2.4, 3.6 + i * 3.1, -71.66, 0.4, "copper", mmwave);
across(-3.9, -71.75, -1.2, [0, -1, 0], 1.4, 1.02, mmwave, { headH: 0.5 });
slab(-4.95, -71.62, -2.75, -71.28, 0.05, -2.2, -0.2, "steel", mmwave, { density: 0.7 });
wall([[-2.75, -71.45], [-2.1, -71.0], [-1.5, -70.45], [-1.05, -70.6], [1.35, -70.6]], 0.14, -2.4, -0.6, "steel", mmwave);
slab(-1.0, -70.45, -0.05, -69.45, 0.1, -2.2, -1.5, "steel", mmwave); block(1.05, -71.7, -2.0, 1.35, -70.55, -1.2, "nickel", mmwave);
const TURN = (r, from, to, z, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * DEG; return [TELE[0] + Math.cos(a) * r, TELE[1] + Math.sin(a) * r, z]; });
flex([[-2.6, -70.9, -2.0], [-2.5, -70.1, -3.4], [-2.3, -68.6, -5.0], [-2.1, -67.4, SINK_Z + 0.1], [-2.1, -61.8, SINK_Z + 0.1], ...TURN(10.4, -121, -242, SINK_Z + 0.1), [-1.6, -40.9, SINK_Z + 0.2], [-1.5, -39.9, -4.6], [-1.48, -39.0, -2.6], [-1.47, -38.3, -1.75], [-1.47, -36.7, -1.72]], mmwave, 3.6, 8);
for (const [a, b] of [[-214, -150], [-238, -219]]) add(p.cone([TELE[0], TELE[1], SINK_Z + 0.5], "z", [12.3, 12.3], 0.7, "foam", { inner: 8.3, arc: [a, b], density: 4 }), mmwave);
slab(-3.4, -69.5, -1.7, -67.9, 0.1, SINK_Z + 0.14, SINK_Z + 0.5, "steel", mmwave, { density: 0.35 });

const BEZEL_OUT = inset(OUTLINE, 2.35), BEZEL_IN = inset(OUTLINE, 4.15);
const CLEAR = [[21.76, -70.23, 1.95], [-21.39, -70.9, 1.6], [-31.4, -62.56, 1.6], [32.3, -55.9, 1.95], [32.3, -53.9, 1.95], [32.27, -58.2, 1.6], [-29.17, -68.34, 1.3]];
const clearOf = (x, y, extra = 0) => CLEAR.every(([a, b, r]) => Math.hypot(x - a, y - b) > r + extra);
const rimLine = (sx, sy, cut, d, end) => { const line = [[sx * (W / 2 - d), sy * cut], ...inset(OUTLINE, d).filter(([x, y]) => x * sx > 0 && y * sy > cut && x * sx > end).sort((a, b) => a[1] * sy - b[1] * sy || b[0] * sx - a[0] * sx), [sx * end, sy * (H / 2 - d)]], out = []; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.35)); for (let q = 0; q < n; q++) out.push([a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n]); } return [...out, line.at(-1)]; };
const arcOf = (sx, sy, cut) => {
  const outer = rimLine(sx, sy, cut, 2.35, 13.8), inner = rimLine(sx, sy, cut, 4.15, 13.8).map(([x, y]) => { let q = [x, y]; const near = outer.reduce((best, o) => (Math.hypot(o[0] - x, o[1] - y) < Math.hypot(best[0] - x, best[1] - y) ? o : best)), l = Math.hypot(near[0] - x, near[1] - y); for (let t = 0; t < l - 0.12 && !clearOf(...q); t += 0.08) q = [x + ((near[0] - x) * t) / l, y + ((near[1] - y) * t) / l]; return q; });
  return [...outer, ...inner.reverse()];
};
const alongRim = (sx, sy, cut, pitch, d) => { const line = rimLine(sx, sy, cut, d, 14.4), out = []; let carry = pitch / 2; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (carry < l) { out.push([a[0] + ((b[0] - a[0]) * carry) / l, a[1] + ((b[1] - a[1]) * carry) / l]); carry += pitch; } carry -= l; } return out.filter(([x, y]) => clearOf(x, y, 0.45)); };
for (const [sx, sy, cut] of [[-1, -1, 48.2], [1, -1, 48.2], [-1, 1, 50.4], [1, 1, 50.2]]) {
  plate(arcOf(sx, sy, cut), 1.5, Z.panel, "plastic", display, { density: 2.4 });
  for (const [x, y] of alongRim(sx, sy, cut, 1.62, 3.2)) disc(x, y, 0.3, 1.5, Z.panel, "plastic", display, { density: -2.4 });
}
const GLASS = inset(OUTLINE, 1.2), ACTIVE = inset(OUTLINE, 2.64);
plate(GLASS, Z.cover, Z.glass, "glass", display);
plate([ACTIVE, rect(-10.38, -70.05, 10.38, -63.98, 3.03)], Z.cover - 0.25, Z.cover, "glass", display, { density: 0.6 });
plate([ACTIVE, rect(-10.38, -70.05, 10.38, -63.98, 3.03)], Z.panel + 0.16, Z.panel + 0.26, "steel", display);
ring(7.35, -67.05, 3.0, 2.55, Z.panel, Z.cover, "plastic", display); ring(-6.2, -67.05, 2.6, 2.2, Z.panel, Z.cover, "plastic", display);
plate([inset(OUTLINE, 1.4), inset(OUTLINE, 2.3)], Z.cover - 0.32, Z.cover - 0.22, "plastic", displayAdhesive);
plate([inset(OUTLINE, 1.22), inset(OUTLINE, 2.36)], Z.panel - 0.4, Z.cover, "plastic", display, { density: 1.2 });
for (const [x0, x1, y] of [[-26.62, -23.62, -71.1], [24.42, 27.32, -70.56]]) { for (const x of [x0, x1]) slab(x - 0.28, y - 0.2, x + 0.28, y + 0.2, 0.15, 1.4, Z.panel, "steel", display, { density: 0.6 }); block(x0, y - 0.05, 1.9, x1, y + 0.05, Z.panel, "steel", display, { density: 0.5 }); slab(x0 - 0.1, y + 0.1, x1 + 0.2, y + 1.2, 0.2, 2.7, Z.panel, "aluminium", display, { density: 1.5 }); }

const DRIVER = { x0: -28.0, x1: -19.2, y0: 48.4, y1: 52.7 };
slab(DRIVER.x0, DRIVER.y0, DRIVER.x1, DRIVER.y1, 0.2, Z.panel - 0.12, Z.panel, "pcb", display);
slab(-26.9, 48.8, -21.6, 52.4, 0.15, Z.panel - 0.75, Z.panel - 0.3, "silicon", display);
for (let j = 0; j < 9; j++) add(p.lineup(14, [0.4, 0, 0], [p.sphere([-26.85, 48.95 + j * 0.4, Z.panel - 0.2], 0.11, "solder")], "solder"), display);
const caps = (x, y0, y1, w, part, z0, z1, pitch = 0.62) => { const n = Math.max(1, Math.round((y1 - y0) / pitch)), step = (y1 - y0) / n; for (let i = 0; i < n; i++) slab(x - w / 2, y0 + i * step + 0.05, x + w / 2, y0 + (i + 1) * step - 0.05, 0, z0, z1, "bariumtitanate", part, { density: 0.75 }); };
caps(-20.95, 48.65, 50.85, 0.55, display, Z.panel - 0.7, Z.panel - 0.12); caps(-20.3, 48.65, 51.45, 0.5, display, Z.panel - 0.7, Z.panel - 0.12); caps(-27.05, 48.75, 50.3, 0.45, display, Z.panel - 0.7, Z.panel - 0.12);
slab(-28.0, 54.0, -22.2, 61.0, 0.3, Z.panel - 0.12, Z.panel, "pcb", display);
{ const [a, b, c] = Q["bs.strips"].map(box2); for (const [s, y1] of [[a, 57.4], [b, 58.0], [c, 60.65]]) caps((s[0] + s[2]) / 2, s[1], y1, s[2] - s[0], display, Z.panel - 0.85, Z.panel - 0.12, 0.6); }
caps(-26.6, 57.5, 58.1, 1.0, display, Z.panel - 0.6, Z.panel - 0.12); caps(-25.85, 58.3, 58.8, 0.9, display, Z.panel - 0.85, Z.panel - 0.12); caps(-24.3, 59.1, 60.2, 0.55, display, Z.panel - 0.85, Z.panel - 0.12); caps(-25.0, 59.0, 60.6, 0.6, display, Z.panel - 0.5, Z.panel - 0.12);
const SENSOR = { x0: -16.45, y0: -70.25, x1: -12.35, y1: -67.12 };
wall(loop(rect(SENSOR.x0, SENSOR.y0, SENSOR.x1, SENSOR.y1, 0.3)), 0.24, 1.2, 3.0, "steel", display, { density: 0.09 });
slab(SENSOR.x0, SENSOR.y0, SENSOR.x1, SENSOR.y1, 0.3, 3.0, Z.panel, "aluminium", display); slab(SENSOR.x0 + 0.75, SENSOR.y0 + 0.35, SENSOR.x1 - 0.35, SENSOR.y1 - 0.35, 0.2, 1.7, 2.3, "silicon", display); slab(SENSOR.x0, SENSOR.y0, SENSOR.x1, SENSOR.y1, 0.3, 1.1, 1.2, "steel", display, { density: 0.75 });
slab(-17.4, -66.6, -11.6, -62.4, 0.4, 3.1, Z.panel, "pcb", display); slab(-16.8, -65.8, -11.2, -62.6, 0.2, 2.95, 3.1, "steel", display, { density: 0.35 });
for (const [x, y, r] of [[-20.57, -69.62, 0.98], [-29.45, -66.41, 1.0]]) { ring(x, y, r, 0.42, 0.7, 3.0, "steel", display, { density: 0.55 }); disc(x, y, r, 3.0, Z.panel, "steel", display); }
slab(-28.4, -69.3, -21.0, -66.9, 0.3, 3.05, Z.panel, "pcb", display);

const L30 = (points) => points.map(([x, y]) => [-31 + x / 30, -45 + y / 30]), R30 = (points) => points.map(([x, y]) => [-2 + x / 30, -40 + y / 30]);
const BOARD_OUT = BOARD.outline;
const CAVITY = [...L30([[100, 512], [66, 503], [66, 108], [92, 89], [288, 89], [318, 97], [345, 150], [382, 181], [470, 206], [512, 226], [960, 229]]), ...R30([[120, 78], [150, 102], [180, 146], [193, 156], [193, 246], [185, 330], [181, 385], [201, 404], [540, 394], [592, 411], [622, 425], [690, 420], [750, 394], [830, 394], [872, 431], [923, 480], [923, 524], [878, 548], [800, 512], [742, 560], [735, 606], [702, 629], [215, 629], [150, 650], [62, 709]]), ...L30([[900, 860], [470, 862], [402, 836], [192, 838], [167, 820], [167, 612], [152, 545]])];
const HOLES = [[-28.0, -25.5, 1.45], [3.9, -37.45, 1.0], [24.83, -20.38, 1.0]].map(([x, y, r]) => circle(x, y, r, 28));
plate([BOARD_OUT, ...HOLES], Z.pi, Z.po, "pcb", board);
plate([BOARD_OUT, ...HOLES], Z.ro, Z.ri, "pcb", board);
plate([inset(BOARD_OUT, 0.12), CAVITY, circle(-28.0, -25.5, 1.9, 28), circle(3.9, -37.45, 1.5, 28), circle(24.83, -20.38, 1.7, 28)], Z.ri, Z.pi, "pcb", board, { density: 0.9 });
wall(loop(inset(BOARD_OUT, 0.06)), 0.05, Z.ri, Z.pi, "copper", board, { density: 0.15 });
wall(CAVITY, 0.05, Z.ri, Z.pi, "copper", board, { density: 0.12 });
for (const [x, y, w, h] of BOARD.joints) {
  if (h) { const a = h > w ? 0 : 90; slab(x - w / 2.6, y - h / 2.4, x + w / 2.6, y + h / 2.4, 0, Z.ri, Z.pi, "copper", board, { density: 0.5 }); continue; }
  disc(x, y, 0.15, Z.ri, Z.pi, "copper", board, { density: 0.3 });
  for (const [a, b] of [[Z.ri, Z.ri + 0.07], [Z.pi - 0.07, Z.pi]]) disc(x, y, w / 2.2, a, b, "solder", board, { density: 0.35 });
}
for (const [x, y] of BOARD.grid) slab(x - 0.22, y - 0.22, x + 0.22, y + 0.22, 0.05, Z.ro - 0.07, Z.ro, "solder", board, { density: 0.7 });

const FACE = { po: [Z.po, 1], pi: [Z.pi, -1], ro: [Z.ro, -1], ri: [Z.ri, 1] };
const passive = (x, y, w, h, a, tone, z, dir, part) => {
  const tall = Math.min(0.62, Math.max(0.2, w * 0.86)), z0 = z, z1 = z + dir * tall, capacitor = tone > 14 || (w > 0.42 && tone > 4), extra = a === 0 ? {} : {}, c = Math.cos(a * DEG), s = Math.sin(a * DEG), e = h * 0.19;
  tilted(x, y, z0, z1, w, h - 2 * e + 0.02, a, capacitor ? "bariumtitanate" : "ceramic", part, { density: capacitor ? 0.36 : 1, ...extra });
  for (const q of [-1, 1]) tilted(x - q * s * (h / 2 - e / 2), y + q * c * (h / 2 - e / 2), z0, z1, w, e, a, "solder", part, { density: 0.26 });
};
const balls = (x0, y0, x1, y1, z, part, pitch = 0.5, r = 0.11, skip = 0) => {
  const nx = Math.max(1, Math.floor((x1 - x0 - 0.2) / pitch)), ny = Math.max(1, Math.floor((y1 - y0 - 0.2) / pitch)), ox = (x0 + x1) / 2 - ((nx - 1) * pitch) / 2, oy = (y0 + y1) / 2 - ((ny - 1) * pitch) / 2;
  for (let j = 0; j < ny; j++) { if (skip && j > skip && j < ny - 1 - skip) { for (const from of [0, nx - skip]) add(p.lineup(skip, [pitch, 0, 0], [p.sphere([ox + from * pitch, oy + j * pitch, z], r, "solder")], "solder"), part); continue; } add(p.lineup(nx, [pitch, 0, 0], [p.sphere([ox, oy + j * pitch, z], r, "solder")], "solder"), part); }
};
const chip = ([x0, y0, x1, y1, kind], z, dir, part) => {
  const at = (h) => z + dir * h, w = x1 - x0, h = y1 - y0, m = Math.min(w, h);
  if (kind === "ind") {
    const tall = m > 2.2 ? 0.85 : 0.7, n = Math.min(w, h) * 0.3;
    slab(x0, y0, x1, y1, 0.08, at(0.03), at(tall), "ferrite", part, { density: 0.42 });
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, bent = w > h ? [w * 0.32, h * 0.3] : [w * 0.3, h * 0.32];
    wall(loop(rect(cx - bent[0], cy - bent[1], cx + bent[0], cy + bent[1], n * 0.8)), Math.min(0.32, m * 0.17), at(0.16), at(tall - 0.16), "copper", part, { density: 0.42 });
    for (const q of [-1, 1]) w > h ? block(cx + q * (w / 2 - 0.12) - 0.12, y0 + 0.08, at(0), cx + q * (w / 2 - 0.12) + 0.12, y1 - 0.08, at(0.06), "solder", part) : block(x0 + 0.08, cy + q * (h / 2 - 0.12) - 0.12, at(0), x1 - 0.08, cy + q * (h / 2 - 0.12) + 0.12, at(0.06), "solder", part);
    return;
  }
  if (kind === "can") { add(p.box([(x0 + x1) / 2, (y0 + y1) / 2, at(0.3)], [w, h, 0.55], "steel", { hollow: 0.08 }), part); slab(x0 + 0.25, y0 + 0.25, x1 - 0.25, y1 - 0.25, 0, at(0.25), at(0.33), "glass", part, { density: 1.6 }); return; }
  const tall = kind === "soc" ? 0.98 : kind === "nand" ? 0.8 : kind === "mod" ? 0.72 : 0.6;
  slab(x0, y0, x1, y1, 0.06, at(0.16), at(tall), "plastic", part, { density: 1.7 });
  if (kind === "soc") { slab(x0 + 1.3, y0 + 2.6, x1 - 1.3, y1 - 2.4, 0, at(0.24), at(0.4), "silicon", part); for (const [a, b] of [[0.12, 0.47], [0.53, 0.88]]) slab(x0 + w * a, y0 + 1, x0 + w * b, y1 - 1, 0, at(0.62), at(0.86), "silicon", part, { density: 1.3 }); balls(x0, y0, x1, y1, at(0.09), part, 0.42, 0.1); balls(x0, y0, x1, y1, at(0.5), part, 0.45, 0.12, 4); return; }
  if (kind === "nand") { for (let i = 0; i < 4; i++) slab(x0 + 0.9 + i * 0.35, y0 + 0.8, x1 - 1.9 + i * 0.35, y1 - 0.8, 0, at(0.26 + i * 0.11), at(0.33 + i * 0.11), "silicon", part); block(x0, y0, at(tall), x1, y1, at(tall + 0.03), "nickel", part, { density: 0.4 }); balls(x0, y0, x1, y1, at(0.09), part, 0.62, 0.15); return; }
  if (kind === "mod") { const nx = w > 4 ? 2 : 1, ny = h > 4 ? 2 : 1; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) slab(x0 + 0.35 + (i * (w - 0.4)) / nx, y0 + 0.35 + (j * (h - 0.4)) / ny, x0 + ((i + 1) * (w - 0.4)) / nx, y0 + ((j + 1) * (h - 0.4)) / ny, 0, at(0.28), at(0.45), "silicon", part, { density: 1.2 }); block(x0, y0, at(tall), x1, y1, at(tall + 0.02), "nickel", part, { density: 0.35 }); for (const [a, b, c, d] of [[x0, y0, x1, y0 + 0.02], [x0, y1 - 0.02, x1, y1], [x0, y0, x0 + 0.02, y1], [x1 - 0.02, y0, x1, y1]]) block(a, b, at(0.16), c, d, at(tall), "nickel", part, { density: 0.6 }); balls(x0, y0, x1, y1, at(0.09), part, 0.5, 0.12); return; }
  slab(x0 + w * 0.12, y0 + h * 0.12, x1 - w * 0.12, y1 - h * 0.12, 0, at(0.24), at(0.46), "silicon", part, { density: 1.15 });
  if (m > 1) balls(x0, y0, x1, y1, at(0.09), part, m > 5 ? 0.45 : 0.4, 0.1);
};
for (const [name, { parts, chips }] of Object.entries(BOARD.faces)) {
  const [z, dir] = FACE[name];
  for (const [x, y, w, h, a, tone] of parts) passive(x, y, w, h, a, tone, z, dir, board);
  for (const c of chips) chip(c, z, dir, board);
}
const SOCKET = 0.5;
const socket = ([x0, y0, x1, y1], z, dir, part, tall = SOCKET) => {
  const at = (h) => z + dir * h, wide = x1 - x0 > y1 - y0, long = wide ? x1 - x0 : y1 - y0, n = Math.max(3, Math.floor((long - 1.5) / 0.35)), step = (long - 1.5) / n;
  slab(x0 + 0.12, y0 + 0.12, x1 - 0.12, y1 - 0.12, 0.1, at(0.02), at(tall), "plastic", part, { density: 1.5 });
  for (const q of [0, 1]) wide ? block(q ? x1 - 0.42 : x0, y0 + 0.1, at(0), q ? x1 : x0 + 0.42, y1 - 0.1, at(tall), "nickel", part, { density: 0.3 }) : block(x0 + 0.1, q ? y1 - 0.42 : y0, at(0), x1 - 0.1, q ? y1 : y0 + 0.42, at(tall), "nickel", part, { density: 0.3 });
  for (const q of [0, 1]) { const c = wide ? (q ? y1 - 0.3 : y0 + 0.3) : q ? x1 - 0.3 : x0 + 0.3, first = (wide ? x0 : y0) + 0.75 + step / 2; add(p.lineup(n, wide ? [step, 0, 0] : [0, step, 0], [p.box(wide ? [first, c, at(tall / 2)] : [c, first, at(tall / 2)], wide ? [0.15, 0.55, tall * 0.9] : [0.55, 0.15, tall * 0.9], "brass", { density: 0.2 })], "brass"), part); }
};
const SOCKETS = BOARD.faces.po.sockets, BACK_SOCKETS = BOARD.faces.ro.sockets;
for (const s of SOCKETS) socket(s, Z.po, 1, board);
for (const s of BACK_SOCKETS) socket(s, Z.ro, -1, board, 0.45);
{ const [x0, y0, x1, y1] = BACK_SOCKETS[0]; wall(loop(rect(x0 + 0.05, y0 + 0.05, x1 - 0.05, y1 - 0.05, 0.4)), 0.16, Z.ro - 0.62, Z.ro, "steel", board, { density: 0.8 }); }

const FRONT_CAN = round([...L30([[290, 351], [446, 349], [463, 338], [469, 285], [491, 263], [935, 262]]), ...R30([[74, 112], [100, 141], [150, 175], [157, 192], [157, 334], [145, 350], [64, 352], [54, 366], [52, 640], [49, 698], [18, 708]]), ...L30([[905, 855], [642, 855], [628, 840], [625, 790], [610, 772], [456, 772], [426, 755], [425, 660], [415, 640], [316, 638], [300, 620], [300, 560], [285, 540], [281, 520], [283, 370]])], 0.3);
const BACK_CANS = [
  [...L30([[60, 335], [345, 335], [366, 350], [420, 420], [430, 490], [450, 497], [495, 500], [510, 515], [510, 855], [495, 868], [220, 868], [190, 855], [130, 835], [90, 790], [70, 775], [36, 770], [32, 690], [38, 660], [60, 650], [132, 640], [165, 600], [172, 560], [150, 520], [110, 505], [60, 500], [48, 490], [48, 346]])],
  L30([[530, 497], [795, 497], [807, 510], [807, 855], [795, 868], [530, 868], [518, 855], [518, 510]]),
  [...L30([[840, 325], [990, 325]]), ...R30([[195, 175], [208, 185], [213, 300], [245, 350], [248, 365], [250, 635], [240, 650], [150, 650], [60, 705], [30, 718]]), ...L30([[890, 868], [830, 865], [815, 850], [815, 510], [845, 480], [845, 440], [828, 400], [828, 340]])],
  L30([[470, 240], [545, 238], [560, 210], [576, 200], [695, 200], [710, 215], [715, 240], [730, 250], [765, 255], [778, 270], [778, 325], [765, 338], [700, 340], [685, 355], [682, 390], [670, 402], [610, 402], [598, 390], [595, 360], [580, 350], [480, 350], [468, 335], [464, 256]]),
  R30([[770, 362], [865, 362], [880, 385], [890, 410], [940, 435], [950, 450], [950, 540], [935, 550], [880, 552], [850, 530], [800, 520], [765, 515], [752, 500], [752, 380]]),
].map((c) => round(c, 0.3));
const lidded = (points, z, dir, tall) => { wall(loop(points), 0.13, z, z + dir * tall, "steel", board, { density: 0.16 }); plate(points, z + dir * tall, z + dir * (tall + 0.08), "steel", board, { density: 0.35 }); };
lidded(FRONT_CAN, Z.po, 1, CAN - 0.08);
for (const c of BACK_CANS) lidded(c, Z.ro, -1, CAN);
lidded(round(L30([[205, 505], [300, 505], [318, 490], [322, 470], [335, 465], [580, 462], [597, 475], [597, 650], [585, 665], [480, 665], [460, 650], [390, 650], [370, 665], [205, 665], [190, 650], [190, 515]]), 0.3), Z.ri, 1, 0.78);
lidded(rect(...R30([[417, 410], [527, 555]]).flat(), 0.5), Z.ri, 1, 0.7);
lidded(rect(...R30([[585, 431], [722, 567]]).flat(), 0.5), Z.pi, -1, 0.7);
wall(round([...L30([[605, 275], [620, 260], [985, 260]]), ...R30([[105, 110], [150, 148], [180, 155], [190, 165], [190, 245], [165, 300], [165, 360], [160, 410], [160, 600], [100, 640], [50, 655]]), ...L30([[960, 795], [720, 795], [700, 790], [620, 785], [605, 770]])], 0.3), 0.12, Z.pi - 0.25, Z.pi, "solder", board, { density: 0.15 });

const knurled = (x, y, z0, z1, r) => { ring(x, y, r, 0.36, z0, z1, "steel", board); ring(x, y, r + 0.12, r, z0 + 0.1, z1 - 0.15, "steel", board, { density: 0.5 }); };
knurled(-15.35, -38.17, Z.po, 2.6, 1.1); knurled(-28.46, -33.27, Z.po, 2.6, 1.12); knurled(-18.8, -17.58, Z.po, 2.6, 1.05); knurled(25.18, -23.39, Z.po, 2.6, 0.95);
knurled(-6.12, -37.88, Z.ro - 0.95, Z.ro, 0.92); knurled(16.4, -19.4, Z.ro - 0.95, Z.ro, 1.1);
plate([round([[-30.1, -26.6], [-29.4, -27.5], [-28.0, -27.75], [-26.7, -27.3], [-26.0, -26.2], [-25.5, -25.75], [-22.7, -25.75], [-22.7, -24.1], [-26.0, -24.1], [-26.8, -23.6], [-28.1, -23.3], [-29.6, -23.9], [-30.2, -25.2]], 0.35), circle(-28.0, -25.5, 1.42, 28), rect(-25.4, -25.4, -23.2, -24.6, 0.2)], Z.po, Z.po + 0.35, "steel", board, { density: 0.8 });
ring(-28.0, -25.5, 2.15, 1.45, Z.pi - 0.05, Z.po + 0.03, "nickel", board, { density: 0.4 });
ring(-28.0, -25.5, 2.12, 1.38, Z.ro - 1.25, Z.ro, "steel", board, { density: 0.8 }); ring(-28.0, -25.5, 1.38, 0.5, Z.ro - 1.25, Z.po - 0.2, "steel", board, { density: 0.25 }); ring(-28.0, -25.5, 2.25, 1.6, Z.ri, Z.pi, "nickel", board, { density: 0.35 });
ring(24.83, -20.38, 2.25, 1.35, Z.ro - 1.1, Z.ro, "steel", board, { density: 0.75 }); ring(24.83, -20.38, 1.35, 0.5, Z.ro - 0.7, Z.po - 0.1, "steel", board, { density: 0.3 }); ring(24.83, -20.38, 2.35, 1.6, Z.ri, Z.pi, "nickel", board, { density: 0.35 });
disc(24.83, -20.38, 0.42, Z.po - 0.1, Z.po + 0.35, "steel", board); disc(24.83, -20.38, 0.95, Z.po + 0.32, Z.po + 0.6, "steel", board, { density: 0.8 });
const FOOT = round(R30([[780, 500], [790, 470], [822, 458], [855, 476], [863, 520], [860, 560], [925, 562], [955, 565], [992, 592], [994, 640], [965, 664], [905, 657], [868, 652], [760, 650], [742, 632], [742, 590], [775, 545]]), 0.4);
plate([FOOT, circle(25.18, -23.39, 0.5, 20), circle(29.12, -19.43, 0.5, 20)], Z.po, Z.po + 0.32, "steel", board, { density: 0.85 });
ring(29.12, -19.43, 1.74, 0.5, -0.4, Z.po, "steel", board, { density: 0.42 }); ring(29.12, -19.43, 1.1, 0.5, -1.2, -0.4, "steel", board, { density: 0.4 });
plate([round([[1.9, -38.95], [4.6, -39.0], [5.6, -37.9], [5.6, -35.9], [4.0, -35.6], [2.6, -36.0], [1.95, -37.2]], 0.4), circle(3.9, -37.45, 1.0, 28)], Z.po, Z.po + 0.3, "steel", board, { density: 0.85 });
ring(3.9, -37.45, 1.95, 1.05, Z.ri, Z.pi, "nickel", board, { density: 0.45 }); ring(3.9, -37.45, 1.75, 1.05, Z.ro - 0.35, Z.ro, "steel", board, { density: 0.8 }); ring(3.9, -37.45, 1.05, 0.5, Z.ro - 1.7, Z.po - 0.1, "steel", board, { density: 0.35 });
plate([rect(14.0, -19.7, 20.6, -18.2, 0.15), rect(15.0, -19.5, 19.5, -19.0, 0.15)], Z.po, Z.po + 0.35, "steel", board, { density: 0.7 });
slab(-29.9, -43.1, -27.4, -41.75, 0.1, Z.po, Z.po + 0.28, "steel", board, { density: 0.75 }); slab(-29.75, -41.75, -28.9, -39.2, 0.15, Z.po, Z.po + 0.4, "steel", board, { density: 0.6 });
slab(18.5, -26.7, 22.0, -24.75, 0.35, Z.ro - 0.35, Z.ro, "steel", board, { density: 0.6 });
wall([[-29.95, -22.75], [-29.95, -19.55], [-29.5, -19.2], [-28.6, -18.95], [-27.8, -18.3], [-27.35, -17.4], [-27.25, -16.6]], 0.14, Z.ro - 0.4, Z.po, "copper", board, { density: 0.55 }); wall([[-29.95, -22.75], [-29.5, -23.0], [-27.6, -23.0]], 0.14, Z.ri, Z.po, "copper", board, { density: 0.45 });
wall([[-27.2, -22.9], [-27.2, -16.7]], 0.16, Z.ri, Z.pi, "copper", board, { density: 0.6 }); block(-29.2, -22.6, Z.ri, -29.0, -20.4, Z.pi, "copper", board, { density: 0.5 });

const CAN_OUT = round(Q["ba.can"][0], 1.5, 6), CELL_OUT = round(Q["ba.cell"][0].map(([x, y]) => [Math.min(x, 29.0), y < -11 ? -11.9 : Math.min(y, 55.3)]), 1.1, 5);
wall(loop(CAN_OUT), 0.3, Z.cellB, Z.cellF, "aluminium", battery);
plate(CAN_OUT, Z.cellB, Z.cellB + 0.12, "aluminium", battery);
plate(CAN_OUT, Z.cellF - 0.12, Z.cellF, "aluminium", battery);
plate(CELL_OUT, Z.cellB + 0.12, Z.cellF - 0.12, "cell", battery);
for (let i = 0; i < 12; i++) { const z = Z.cellB + 0.32 + i * 0.36; block(-27.7, -11.5, z, 28.6, 43.95, z + 0.03, i % 2 ? "copper" : "aluminium", battery, { density: i % 2 ? 0.2 : 1 }); block(-12.6, 43.95, z, 28.6, 54.9, z + 0.03, i % 2 ? "copper" : "aluminium", battery, { density: i % 2 ? 0.2 : 1 }); }

const TRAY = round([[-15.2, -58.9], [10.9, -58.9], [11.5, -55.6], [13.9, -53.2], [28.3, -53.2], [30.4, -56.3], [33.5, -56.3], [33.6, -53.6], [31.1, -52.8], [31.1, -26.0], [32.3, -24.6], [32.3, -15.4], [30.9, -14.2], [30.9, -10.2], [33.7, -10.0], [33.8, -7.2], [31.0, -7.0], [31.0, -1.8], [33.7, -1.7], [33.7, 1.2], [31.0, 1.5], [30.7, 17.5], [29.9, 19.0], [29.9, 24.0], [30.8, 26.0], [30.8, 34.2], [33.8, 34.2], [33.8, 37.1], [30.8, 37.2], [30.8, 46.4], [33.7, 46.4], [33.7, 49.3], [30.6, 49.4], [30.2, 55.2], [29.0, 56.2], [-13.2, 56.2], [-14.7, 54.8], [-14.9, 47.3], [-16.8, 44.8], [-18.4, 44.4], [-31.2, 44.4], [-31.2, 49.5], [-33.9, 49.5], [-33.9, 46.7], [-32.5, 46.5], [-32.5, 43.4], [-31.2, 42.8], [-31.2, 35.3], [-33.9, 35.3], [-33.9, 32.4], [-31.2, 32.4], [-31.2, 26.0], [-33.9, 26.0], [-33.9, 23.1], [-31.2, 23.1], [-31.2, 3.6], [-33.9, 3.6], [-33.9, -2.2], [-31.2, -2.2], [-31.2, -12.6], [-32.3, -14.0], [-32.3, -24.2], [-31.2, -26.4], [-31.2, -47.6], [-29.6, -48.4], [-15.6, -48.4]].filter(([x, y], i, all) => i === all.findIndex((q) => q[0] === x && q[1] === y)), 0.5, 3);
const TRAY_WINDOWS = [round([[-30.5, -40.8], [-20.4, -40.8], [-20.1, -44.0], [-15.2, -44.0], [-15.2, -40.8], [-16.2, -39.9], [-16.2, -33.8], [-30.5, -33.8]], 0.4), rect(-27.6, -24.4, -10.5, -13.9, 0.5)];
const VC_RIM = [[-5.38, 36.6], [-5.38, -21], [-5.8, -23], [-7.1, -24.8], [-8.9, -25.8], [-11.2, -26.5], [-12.6, -27.6], [-12.95, -29.2], [-12.95, -32.9], [-12.2, -33.7], [11.9, -33.7], [12.65, -33.0], [12.65, 36.6], [12.2, 37.03], [-4.9, 37.03]];
const VC_WINDOW = round([[-8.6, 38.4], [-8.6, -19.5], [-9.4, -21.4], [-15.2, -23.6], [-15.8, -36.2], [14.6, -36.2], [15.6, -34.8], [15.6, 38.4], [13.8, 40.4], [-6.8, 40.4]], 0.8);
plate([TRAY, ...TRAY_WINDOWS, VC_WINDOW, ...FIXINGS.filter((f) => f[5] === battery).map(([x, y]) => circle(x, y, 1.12, 24))], Z.trayB, Z.trayF - 0.04, "aluminium", battery);
plate([TRAY, ...TRAY_WINDOWS, ...FIXINGS.filter((f) => f[5] === battery).map(([x, y]) => circle(x, y, 1.12, 24))], Z.trayF - 0.04, Z.trayF, "carbon", battery, { density: 1.6 });
const MILLED = round([[-30.9, -12.4], [30.6, -12.4], [30.6, 55.9], [-13.4, 55.9], [-14.5, 54.4], [-14.7, 46.9], [-16.7, 44.5], [-30.9, 44.2]], 0.8);
plate([MILLED, rect(-8.6, -12.2, 15.6, 40.4, 1.8)], Z.trayDeep, Z.trayB, "aluminium", battery, { density: 0.7 });
for (const [x, y] of FIXINGS.filter((f) => f[5] === battery)) { ring(x, y, 1.28, 1.08, 2.62, Z.trayF - 0.04, "steel", battery, { density: 0.45 }); ring(x, y, 1.28, 0.5, 2.57, 2.7, "steel", battery, { density: 0.6 }); }
ring(-16.7, -42.6, 1.05, 0.35, 1.5, 2.7, "steel", battery, { density: 0.5 }); slab(-18.4, -44.6, -15.1, -41.4, 0.3, 2.0, 2.3, "aluminium", battery); block(-18.2, -44.6, 2.3, -15.3, -44.1, Z.trayB + 0.1, "aluminium", battery);

plate(round(inset(VC_RIM, -0.66), 1.0), Z.vcF - 0.09, Z.vcF, "copper", battery, { density: 0.8 });
plate(round(inset(VC_RIM, -0.66), 1.0), Z.vcB, Z.vcB + 0.09, "copper", battery, { density: 0.8 });
plate([round(inset(VC_RIM, -0.68), 1.0), round(inset(VC_RIM, 0.68), 0.6)], Z.vcB + 0.09, Z.vcF - 0.09, "copper", battery, { density: 0.25 });
wall(VC_RIM.slice(1, 9), 1.36, Z.vcB + 0.09, Z.vcF - 0.09, "copper", battery, { density: 0.75 }); wall([[-5.38, 36.5], [-5.38, -20.65]], 1.36, Z.vcB + 0.09, Z.vcF - 0.09, "copper", battery, { density: 0.75 }); wall([[12.65, 36.5], [12.65, -31.6]], 1.36, Z.vcB + 0.09, Z.vcF - 0.09, "copper", battery, { density: 0.75 });
const VC_IN = inset(VC_RIM, 1.0), within = (x, y, points) => points.reduce((hit, [x0, y0], i) => { const [x1, y1] = points[(i + 1) % points.length]; return (y0 > y) !== (y1 > y) && x < x0 + ((x1 - x0) * (y - y0)) / (y1 - y0) ? !hit : hit; }, false);
for (let i = -5; i < 11; i++) { const x = -3.79 + i * 1.483, even = i % 2 === 0; for (let k = -4; k < 14; k++) { const y = even ? (k === 13 ? 34.9 : -17.05 + k * 4.03) : -19.07 + k * 4.025; if (within(x, y - 0.8, VC_IN) && within(x, y + 0.8, VC_IN) && ++COUNT.posts) slab(x - 0.13, y - 0.89, x + 0.13, Math.min(y + 0.89, 35.6), 0.1, Z.vcB + 0.09, Z.vcF - 0.09, "copper", battery); } }
{ const [port] = Q["vc.port"]; plate(port, Z.vcB + 0.05, Z.vcF - 0.05, "copper", battery, { density: 0.45 }); }
for (let y = -30.5; y < 36; y += 5.26) { slab(13.3, y, 14.8, y + 3.1, 0.15, Z.vcB + 0.18, Z.vcB + 0.3, "nickel", battery, { density: 0.2 }); if (y > -20) slab(-7.6, y, -6.05, y + 3.1, 0.15, Z.vcB + 0.18, Z.vcB + 0.3, "nickel", battery, { density: 0.2 }); }

const TOP_FLEX = [[-11.4, -13.75], [-17.4, -13.75], [-18.9, -14.1], [-19.9, -14.85], [-20.7, -15.05], [-21.3, -14.7], [-21.4, -14.1], [-21.0, -13.6], [-19.6, -13.35], [-8.0, -13.35], [-3.4, -13.65], [-1.9, -13.9], [0.7, -15.4], [2.6, -16.35], [3.9, -16.45]];
wall(TOP_FLEX, 0.16, -1.3, 1.5, "copper", battery, { density: 0.12 });
slab(-19.6, -14.0, -11.3, -13.05, 0.1, -0.9, 1.7, "nickel", battery, { density: 0.07 });
slab(3.2, -14.95, 9.95, -12.95, 0.2, -1.5, 1.8, "plastic", battery, { density: 2.6 });
slab(3.9, -14.85, 8.8, -14.4, 0.1, -1.2, 1.5, "nickel", battery, { density: 0.12 }); slab(3.9, -16.6, 8.6, -15.75, 0.1, -1.1, 1.4, "silicon", battery, { density: 1.4 });
for (const [x, w] of [[4.4, 0.8], [5.5, 0.6], [6.4, 0.6], [7.3, 0.6], [8.1, 0.7]]) slab(x - w / 2, -16.45, x + w / 2, -15.95, 0, -0.6, 0.7, "bariumtitanate", battery, { density: 0.16 });
block(3.4, -15.7, -1.2, 22.0, -15.5, 1.5, "pcb", battery);
for (let i = 0; i < 11; i++) { const x = 15.45 + i * 0.63; slab(x - 0.25, -16.2 + (i % 3) * 0.1, x + 0.25, -15.55, 0, -0.9 + (i % 2) * 0.5, 0.6 + (i % 2) * 0.5, i % 3 ? "bariumtitanate" : "silicon", battery, { density: i % 3 ? 0.2 : 1.5 }); }
for (const [x, y, d] of [[18.75, -15.3, 0.3], [19.25, -15.3, 0.3], [20.45, -15.35, 0.34], [17.6, -15.4, 0.12], [21.3, -15.4, 0.2]]) slab(x - 0.22, y - 0.22, x + 0.22, y + 0.22, 0, -0.6, 0.8, "bariumtitanate", battery, { density: d });
for (let i = 0; i < 12; i++) slab(9.2 + i * 0.48, -15.9 + (i % 2) * 0.35, 9.5 + i * 0.48, -15.55 + (i % 2) * 0.35, 0, -0.5, 0.4, "bariumtitanate", battery, { density: 0.09 });
wall([[15.0, -16.5], [22.6, -16.5], [23.2, -16.3], [23.55, -15.6], [23.9, -15.2], [26.3, -15.15]], 0.2, -1.3, 1.6, "nickel", battery, { density: 0.24 });
slab(24.0, -15.3, 26.35, -14.95, 0.05, -1.0, 1.3, "nickel", battery, { density: 0.12 });
{ const [x0, y0, x1, y1] = SOCKETS[8]; slab(x0 + 0.2, y0 + 0.15, x1 - 0.2, y1 - 0.15, 0.2, Z.po + SOCKET, Z.po + SOCKET + 0.22, "pcb", battery, { density: 2 }); for (const q of [0.24, 0.76]) slab(x0 + 0.9, y0 + (y1 - y0) * q - 0.2, x1 - 0.9, y0 + (y1 - y0) * q + 0.2, 0.05, Z.po + SOCKET - 0.2, Z.po + SOCKET, "brass", battery, { density: 0.5 });
  flex([[x0 + 1.5, y1 - 0.4, Z.po + SOCKET + 0.11], [x0 + 1.5, -15.1, Z.po + SOCKET + 0.11], [x0 + 1.5, -14.2, 1.4]], battery, 3.2, 6); }

const CAM = { back: -3.7, front: 2.75, plateB: -4.4, plateF: -3.7 };
const BRACKET = round([[29.4, -65.3], [26.5, -67.7], [23.6, -67.9], [23.3, -70.6], [22.4, -71.6], [21.0, -71.6], [20.1, -70.6], [19.9, -67.9], [17.0, -67.7], [13.5, -65.4], [13.5, -62.7], [11.5, -61.6], [-14.1, -61.9], [-14.7, -61.3], [-14.8, -42.6], [-13.8, -40.1], [10.0, -40.1], [10.4, -39.4], [10.4, -31.2], [11.0, -30.6], [27.8, -30.7], [30.0, -30.8], [31.3, -32.8], [31.6, -34.0], [31.6, -51.3], [31.2, -52.3], [29.8, -53.0], [29.4, -53.8]], 0.5);
plate([BRACKET, circle(...UW, 6.1), circle(...MAIN, 6.1), circle(...TELE, 6.1)], CAM.plateB, CAM.plateF, "aluminium", camera, { density: 1.1 });
for (const [x, y] of [UW, MAIN, TELE]) { ring(x, y, 7.9, 6.1, -5.1, CAM.plateB, "aluminium", camera, { density: 0.5 }); ring(x, y, 6.95, 6.0, -5.35, -5.1, "foam", camera, { density: 3 }); }
for (const [x, y, z0, z1] of [[21.76, -70.23, 2.02, 2.4], [29.3, -28.05, 1.02, 1.4], [-16.7, -41.6, 0.22, 0.6]]) { ring(x, y, 1.6, 0.55, z0, z1, "steel", camera, { density: 0.7 }); }
wall([[21.76, -69.0], [21.76, -67.8]], 2.6, 1.9, 2.4, "aluminium", camera); block(20.4, -68.0, CAM.plateF, 23.1, -67.7, 2.4, "aluminium", camera, { density: 1.2 });
block(28.2, -30.95, -3.0, 29.9, -29.8, 1.4, "aluminium", camera, { density: 1.2 }); slab(28.0, -29.7, 30.6, -28.9, 0.1, 1.05, 1.4, "aluminium", camera, { density: 1.2 });
slab(-15.6, -42.4, -13.6, -40.7, 0.2, 0.25, 0.6, "aluminium", camera, { density: 1.2 }); block(-14.0, -43.2, CAM.plateF, -13.6, -40.9, 0.6, "aluminium", camera, { density: 1.2 });
disc(-12.89, -47.74, 0.64, -5.4, CAM.plateF, "steel", camera); disc(12.55, -60.18, 0.6, -5.4, CAM.plateF, "steel", camera); disc(12.55, -60.18, 0.5, CAM.plateF, 0.8, "steel", camera, { density: 0.5 });
screw(7.6, -41.05, -3.4, 1.0, camera, { headR: 0.9 });

const boxOf = (points, r) => rect(...box2(points), r);
const shield = (points, z0, z1, thick, lid, part, heavy = 1) => { wall(loop(points), thick, z0, z1, "steel", part, { density: heavy }); if (lid) plate(points, z1 - 0.1, z1, lid, part, { density: lid === "steel" ? 0.5 : 1.4 }); };
const TELE_CAN = boxOf(Q["tele.can"][0], 1.3), MAIN_CAN = boxOf(Q["main.can"][0], 0.85), UW_CAN = round(Q["uw.can"][0], 0.5);
shield(TELE_CAN, CAM.plateF, CAM.front, 0.3, "aluminium", camera, 0.2);
wall([[-13.62, -60.2], [-13.62, -42.2]], 0.3, CAM.plateF, 2.2, "steel", camera, { density: 0.5 }); wall([[10.88, -60.2], [10.88, -48.5]], 0.26, CAM.plateF, 2.2, "steel", camera, { density: 0.28 });
wall([[-13.1, -58.9], [-13.1, -54.9]], 0.3, -1.2, 1.9, "steel", camera, { density: 0.12 }); slab(-13.05, -54.5, -12.55, -47.2, 0.1, -1.4, 1.6, "copper", camera, { density: 0.22 }); for (const y of [-54.7, -47.4]) disc(-12.85, y, 0.32, -0.6, 1.0, "steel", camera, { density: 0.6 });
{
  const [top, bottom, left] = Q["tele.mags"].map(box2);
  slab(...top, 0.12, -1.6, 0.8, "magnet", camera); slab(...bottom, 0.12, -1.5, 0.9, "magnet", camera); slab(...left, 0.2, -1.3, 1.1, "magnet", camera);
  wall(loop(rect(top[0] + 0.7, top[3] + 0.25, top[2] - 0.7, top[3] + 1.0, 0.2)), 0.3, -0.7, 1.3, "copper", camera, { density: 0.14 });
  wall(loop(rect(bottom[0] + 0.3, bottom[3] + 0.2, bottom[2] - 0.2, bottom[3] + 0.95, 0.2)), 0.3, -0.7, 1.3, "copper", camera, { density: 0.16 });
  wall(loop(rect(left[2] + 0.35, left[1] + 0.4, left[2] + 0.8, left[3] - 0.4, 0.15)), 0.14, -0.4, 1.6, "copper", camera, { density: 0.32 });
  const out = round(Q["tele.carrierOut"][0], 0.3), window = rect(-8.27, -54.4, -1.75, -46.95, 0.4);
  plate([out, window], -1.3, 1.0, "pcb", camera, { density: 1.2 });
  slab(-1.3, -56.4, -0.12, -45.7, 0.3, -1.1, 1.2, "copper", camera, { density: 0.3 }); slab(-9.05, -56.4, -8.35, -45.9, 0.2, -1.1, 1.2, "copper", camera, { density: 0.3 });
  slab(-0.1, -55.9, 0.75, -45.3, 0.2, -0.9, 0.9, "pcb", camera, { density: 0.6 });
  slab(-8.15, -54.2, -1.9, -47.1, 0.1, 0.2, 0.5, "silicon", camera); slab(-8.6, -54.8, -1.4, -46.6, 0.2, 1.0, 1.35, "ceramic", camera);
  for (const y of [-54.9, -53.85, -52.8, -51.75, -50.25, -48.4, -47.15]) slab(-1.68, y - 0.34, -1.36, y + 0.34, 0.12, 0.1, 0.55, "solder", camera, { density: 0.8 });
  for (const y of [-53.35, -52.25, -49.85, -48.8, -47.7, -46.55]) slab(-8.68, y - 0.36, -8.34, y + 0.36, 0.12, -0.3, 0.2, "solder", camera, { density: 0.75 });
  for (const [x, y] of [[-5.03, -55.7], [-4.03, -55.7], [-2.13, -55.7], [-5.2, -46.5], [-4.7, -46.5], [-1.7, -46.3]]) disc(x, y, 0.22, 0.0, 0.45, "solder", camera, { density: 0.6 });
  tilted(-8.1, -55.55, 0, 0.45, 0.35, 0.75, -40, "solder", camera, { density: 0.7 });
  for (const [x, y, r] of Q["tele.balls"]) add(p.sphere([x, y, -0.18], Math.min(0.4, r * 0.92), "steel"), camera);
  for (const [x0, y0, x1, y1, d] of [[0.5, -57.05, 1.75, -56.75, 0.3], [1.72, -58.55, 2.05, -57.45, 0.25], [3.5, -57.8, 4.25, -57.5, 0.4], [5.95, -57.8, 6.6, -57.5, 0.4], [4.25, -57.72, 5.95, -57.6, 0.3], [0.5, -45.45, 1.7, -45.2, 0.3], [1.7, -44.6, 2.05, -43.45, 0.25], [3.5, -44.75, 6.55, -44.45, 0.35], [-12.4, -58.5, -12.0, -57.4, 0.15], [-12.3, -60.5, -11.6, -60.2, 0.3], [-0.2, -60.5, 0.4, -60.2, 0.3], [-12.35, -44.9, -12.05, -43.5, 0.2], [-12.4, -42.4, -11.7, -42.0, 0.3], [-10.5, -42.35, -9.7, -42.05, 0.3], [-0.1, -42.4, 1.0, -42.05, 0.3]]) block(x0, y0, -0.3, x1, y1, 1.2, "steel", camera, { density: d });
  wall([[0.5, -60.35], [1.6, -60.75], [2.2, -60.4], [2.55, -59.95]], 0.22, -0.2, 1.2, "steel", camera, { density: 0.35 }); wall([[1.0, -42.2], [1.9, -42.4], [2.4, -42.15]], 0.24, -0.2, 1.2, "steel", camera, { density: 0.35 });
  for (const [x, y, w, d] of [[-8.75, -42.4, 0.6, 0.6], [-8.45, -41.65, 0.7, 0.7], [-1.25, -42.35, 0.6, 0.5], [2.1, -41.25, 1.3, 0.35], [6.75, -41.75, 0.9, 0.3], [6.55, -60.7, 0.8, 0.2], [-9.55, -43.35, 0.6, 0.25]]) slab(x - w / 2, y - 0.25, x + w / 2, y + 0.25, 0.1, -0.6, 0.6, "solder", camera, { density: d * 0.4 });
  block(8.58, -55.35, -2.4, 8.9, -46.95, 0.6, "steel", camera, { density: 0.12 });
  add(p.box([4.2, -51.02, -1.4], [7.6, 9.4, 4.2], "glass", { density: 0.3 }), camera);
  const [cx, cy, r] = Q["tele.lens"][0]; add(p.lens([cx, cy, -5.05], "z", r, 1.5, 0.75, "phosphatecrown"), camera);
  add(p.lens([cx, cy, -3.95], "z", 3.5, 0.6, 0.3, "plastic"), camera); ring(cx, cy, 6.0, 4.95, -5.3, -4.4, "aluminium", camera, { density: 2.6 }); ring(cx, cy, 4.95, r, -5.2, -4.6, "plastic", camera);
}
plate(round(Q["tele.tab"][0], 0.25), -1.0, 0.6, "brass", camera);
plate([inset(TELE_CAN, 0.1), rect(-8.27, -54.4, -2.6, -46.95, 0.4), circle(...TELE, 6.0)], -1.35, -0.55, "plastic", camera, { density: 0.7 });
plate([inset(MAIN_CAN, 0.1), rect(17.0, -46.95, 26.2, -35.7, 0.6)], -0.6, 0.12, "plastic", camera, { density: 0.7 }); plate([inset(UW_CAN, 0.1), rect(18.3, -64.8, 24.95, -56.8, 0.4)], -0.95, -0.5, "plastic", camera, { density: 0.7 });

shield(MAIN_CAN, -3.3, CAM.front, 0.26, "steel", camera, 0.2); wall([[11.5, -51.2], [11.5, -31.9]], 0.26, CAM.plateF, 2.3, "steel", camera, { density: 0.4 }); wall([[31.72, -51.2], [31.72, -32.0]], 0.28, -3.2, 2.3, "steel", camera, { density: 0.5 });
wall([[31.38, -50.8], [31.38, -32.2]], 0.24, -2.4, 2.0, "steel", camera, { density: 0.3 }); wall([[11.95, -50.6], [11.95, -41.0]], 0.24, -2.0, 1.4, "steel", camera, { density: 0.1 });
for (const m of Q["main.mags"]) { const q = round(m, 0.25); plate(q, -0.45, 1.7, "magnet", camera); wall(loop(round(inset(m, 0.55), 0.3)), 0.5, -1.15, -0.55, "copper", camera, { density: 0.35 }); }
{
  const bars = Q["main.bars"].map(box2);
  for (const [i, d] of [[0, 0.8], [3, 0.8]]) slab(...bars[i], 0.1, 1.0, 2.3, "copper", camera, { density: d });
  for (const path of [[[29.45, -44.3], [29.75, -42.4], [30.95, -41.5]], [[29.45, -38.7], [29.75, -40.6], [30.95, -41.5]], [[28.6, -41.5], [30.95, -41.5]]]) wall(path, 0.32, 0.1, 1.2, "steel", camera, { density: 0.3 });
  for (const [x, a, b, d] of [[13.35, -45.2, -37.8, 0.14], [14.1, -45.4, -38.0, 0.14], [29.75, -47.0, -44.4, 0.14], [29.75, -38.6, -36.0, 0.14], [28.9, -45.5, -42.2, 0.12]]) wall([[x, a], [x, b]], 0.16, 0.1, 1.4, "steel", camera, { density: d });
  slab(17.2, -46.9, 17.58, -36.0, 0.05, 0.2, 1.3, "copper", camera, { density: 0.1 }); slab(...bars[2], 0.05, 0.2, 1.3, "copper", camera, { density: 0.13 });
  for (const x of [15.72, 27.6]) for (let i = 0; i < 20; i++) disc(x, -46.9 + i * 0.62, 0.22, 1.4, 1.62, "solder", camera, { density: 0.75 });
  for (const [x, y] of Q["main.dots"]) disc(x, y, 0.19, 0.6, 1.5, "solder", camera, { density: 0.7 });
  for (const [x, y, r] of Q["main.pads"].slice(0, 4)) disc(x, y, r, -3.55, -2.9, "steel", camera);
  slab(12.6, -41.95, 13.15, -41.05, 0.25, -0.6, 0.6, "steel", camera, { density: 0.7 }); slab(30.0, -41.95, 30.6, -41.05, 0.2, -0.6, 0.6, "steel", camera, { density: 0.35 });
  slab(16.9, -46.95, 26.4, -35.7, 0.3, 1.62, 2.05, "ceramic", camera); slab(17.7, -46.4, 25.6, -36.2, 0.05, 1.35, 1.62, "silicon", camera); slab(17.4, -46.9, 25.9, -35.8, 0.2, 0.2, 0.42, "glass", camera, { density: 0.7 });
  const frameOut = rect(13.6, -49.6, 29.8, -33.2, 1.2), frameIn = rect(16.6, -47.2, 26.7, -35.5, 0.8);
  plate([frameOut, frameIn], 1.45, 1.75, "pcb", camera, { density: 1.6 });
  for (const q of [[[13.0, -49.9], [15.1, -51.6], [15.8, -51.5], [15.4, -50.8], [13.3, -48.9], [12.8, -49.2]], [[28.4, -51.6], [29.2, -51.6], [30.8, -49.6], [30.75, -48.5], [30.3, -48.7], [28.3, -50.9]], [[29.3, -32.3], [30.7, -33.7], [30.75, -34.5], [30.2, -34.6], [28.9, -33.2], [28.9, -32.5]]]) plate(q, 0, 1.5, "steel", camera, { density: q[0][1] > -40 ? 0.3 : 0.18 });
  for (let i = 0; i < 15; i++) for (const [y, d] of [[-49.0, 0.16], [-48.2, 0.18], [-34.4, 0.13]]) slab(17.6 + i * 0.6, y - 0.28, 17.85 + i * 0.6, y + 0.28, 0, 1.75, 1.95, "solder", camera, { density: d * 2.4 });
  for (const [x, y] of [[13.95, -39.5], [14.45, -39.5], [28.5, -39.5], [29.05, -39.5], [12.2, -39.5], [15.0, -37.9]]) slab(x - 0.13, y - 0.4, x + 0.13, y + 0.4, 0.05, 0.4, 0.9, "solder", camera, { density: 0.35 });
  for (let i = 0; i < 5; i++) add(p.lens([...MAIN, -4.4 + i * 0.85], "z", 5.0 - Math.abs(i - 2) * 0.35, 0.62, 0.35, "plastic", { density: 1.1 }), camera);
  ring(...MAIN, 6.0, 5.3, -5.3, 0.3, "aluminium", camera, { density: 0.75 }); ring(...MAIN, 5.3, 5.05, -5.0, -0.2, "plastic", camera, { density: 1.4 });
}
plate(round(Q["uw.flex"][0], 0.15), 0.4, 1.9, "brass", camera, { density: 0.8 });

shield(UW_CAN, CAM.plateF, CAM.front, 0.28, "steel", camera, 0.72);
wall(loop(inset(Q["uw.can"][0], 0.55)), 0.18, -2.2, 1.8, "steel", camera, { density: 0.22 });
for (const m of Q["uw.mags"]) plate(round(m, 0.3), -0.5, 1.8, "magnet", camera, { density: 0.32 });
for (const [i, m] of Q["uw.reds"].entries()) { const b = box2(m); slab(...b, 0.15, 1.3, 2.5, "steel", camera, { density: i < 4 ? 1 : 0.5 }); if (i < 4) slab(...b, 0.15, -3.3, -2.5, "steel", camera); }
for (const m of Q["uw.squares"]) slab(...box2(m), 0.12, -1.2, -0.7, "solder", camera, { density: 0.85 });
plate(round([[25.0, -66.4], [26.2, -66.2], [28.3, -64.9], [28.35, -56.3], [26.5, -55.2], [25.0, -56.3]], 0.3), -0.9, 1.0, "copper", camera, { density: 0.3 }); plate(round([[18.1, -66.1], [16.6, -65.7], [14.9, -64.8], [14.9, -56.4], [16.7, -55.2], [18.1, -56.4]], 0.3), -0.9, 1.0, "copper", camera, { density: 0.15 }); slab(16.1, -62.0, 17.3, -57.4, 0.2, -0.6, 0.8, "copper", camera, { density: 0.16 });
slab(18.1, -67.2, 25.0, -65.0, 0.3, -0.6, 1.0, "copper", camera, { density: 0.045 }); slab(18.1, -56.7, 25.0, -54.5, 0.3, -0.6, 1.0, "copper", camera, { density: 0.04 });
for (const [x, y, w, h, a] of [[17.95, -64.55, 0.35, 0.85, 35], [16.9, -63.55, 0.35, 0.85, 45], [24.75, -64.85, 0.35, 0.8, -40], [26.0, -63.7, 0.32, 1.9, -45], [16.85, -58.05, 0.35, 0.8, -30], [17.75, -58.0, 0.35, 0.9, -25], [17.8, -57.3, 0.4, 0.8, -15], [26.15, -58.4, 0.45, 1.0, -40], [24.75, -56.55, 0.4, 0.9, 30]]) tilted(x, y, 0.9, 1.3, w, h, a, "solder", camera, { density: 0.7 });
for (const [x, y] of [[20.3, -65.25], [22.85, -65.25], [24.0, -65.25], [19.05, -56.3], [20.2, -56.25]]) slab(x - 0.3, y - 0.22, x + 0.3, y + 0.22, 0.1, 0.9, 1.3, "bariumtitanate", camera, { density: 0.35 });
slab(18.4, -64.7, 24.8, -56.9, 0.2, 1.3, 1.65, "ceramic", camera); slab(18.95, -64.4, 24.3, -57.0, 0.05, 1.05, 1.3, "silicon", camera); slab(18.3, -64.8, 24.95, -56.8, 0.4, 0.1, 0.3, "glass", camera, { density: 0.7 });
for (let i = 0; i < 5; i++) add(p.lens([...UW, -4.5 + i * 0.85], "z", 4.9 - i * 0.55, 0.6, 0.35, "plastic", { density: 1.1 }), camera);
ring(...UW, 6.0, 5.35, -5.3, -1.2, "aluminium", camera, { density: 0.8 });

const foldTop = Z.po + SOCKET + 0.12;
flex([[-4.7, -40.9, 1.6], [-4.7, -40.4, CAM.front - 0.05], [-4.7, -32.2, CAM.front - 0.05]], camera, 9.8, 10);
for (const x of [-9.0, -0.65]) slab(x - 0.8, -41.1, x + 0.8, -38.6, 0.1, 1.5, 1.7, "copper", camera, { density: 0.35 });
flex([[-0.5, -32.0, CAM.front + 0.05], [5.9, -32.0, CAM.front + 0.05]], camera, 3.6, 6);
wall([[6.3, -38.2], [6.45, -35.5], [6.55, -33.0], [6.85, -30.9], [7.6, -30.05], [9.4, -29.75], [17.4, -29.7], [19.9, -29.65], [20.9, -29.0], [20.85, -28.1], [19.7, -27.45], [18.2, -28.1], [17.6, -28.9]], 0.13, 0.2, 2.6, "polyimide", camera, { density: 3});
slab(6.05, -39.35, 6.55, -38.3, 0.15, 0.6, 1.8, "nickel", camera, { density: 0.35 });
flex([[24.0, -54.6, 1.0], [24.0, -53.2, CAM.front + 0.06], [24.0, -30.6, CAM.front + 0.06], [24.0, -28.4, foldTop], [24.0, -26.9, foldTop]], camera, 5.6, 9);
flex([[17.2, -31.4, CAM.front + 0.06], [17.2, -29.8, CAM.front], [17.2, -27.0, foldTop], [17.2, -26.0, foldTop]], camera, 4.8, 8);
for (const i of [9, 10, 11]) { const [x0, y0, x1, y1] = SOCKETS[i]; slab(x0 + 0.15, y0 + 0.1, x1 - 0.15, y1 - 0.1, 0.2, Z.po + SOCKET, Z.po + SOCKET + 0.24, "pcb", camera, { density: 2 }); }
slab(8.7, -39.8, 10.35, -31.4, 0.2, CAM.plateF, CAM.plateF + 0.4, "copper", camera, { density: 0.2 }); slab(9.5, -39.7, 10.3, -31.5, 0.1, CAM.plateF + 0.4, CAM.plateF + 0.8, "copper", camera, { density: 0.16 });

const cover = (points, holes, z0, z1, part, drop = []) => { plate(holes.length ? [points, ...holes] : points, z1 - 0.15, z1, "steel", part, { density: 0.8 }); for (const [a, b] of drop) wall([a, b], 0.15, z0, z1 - 0.15, "steel", part, { density: 0.8 }); };
const COVER_Z = 2.78;
cover(round([[14.85, -28.2], [27.2, -28.2], [27.6, -26.6], [28.65, -26.0], [30.1, -25.7], [30.2, -22.6], [27.7, -22.3], [26.1, -21.4], [23.3, -21.3], [22.5, -20.5], [19.5, -20.4], [19.5, -19.75], [15.1, -19.75], [14.6, -20.6], [14.6, -24.0]], 0.4), [circle(25.18, -23.39, 0.5, 20)], Z.po + 0.05, COVER_Z, cameraCowling, [[[14.68, -27.9], [14.68, -20.8]], [[15.0, -28.12], [27.0, -28.12]], [[15.4, -19.82], [19.3, -19.82]]]);
screw(25.18, -23.39, COVER_Z, 1.0, cameraCowling, { headR: 0.78, headH: 0.18 });
cover(round([[-29.7, -43.1], [-17.9, -43.1], [-17.6, -41.3], [-16.1, -39.5], [-14.4, -39.1], [-14.2, -37.6], [-15.3, -37.0], [-16.4, -37.5], [-17.1, -38.4], [-27.4, -38.5], [-27.6, -39.3], [-29.7, -39.4]], 0.35), [circle(-15.35, -38.17, 0.45, 20)], Z.po + 0.05, COVER_Z, frontCowling, [[[-29.62, -42.9], [-29.62, -39.6]], [[-29.4, -43.02], [-18.1, -43.02]], [[-27.2, -38.58], [-17.2, -38.5]]]);
screw(-15.35, -38.17, COVER_Z, 1.0, frontCowling, { headR: 0.78, headH: 0.18 });

const FC = { back: -2.6, front: 3.2 };
const IR_CAN = boxOf(Q["ir.can"][0], 0.45), FC_CAN = boxOf(Q["fc.can"][0], 0.5);
shield(IR_CAN, FC.back, FC.front, 0.18, "aluminium", frontCamera, 0.12); shield(FC_CAN, FC.back, FC.front, 0.2, "steel", frontCamera, 0.2);
wall([[-10.42, -70.6], [-10.42, -63.2]], 0.34, FC.back, 2.6, "steel", frontCamera, { density: 0.4 });
{
  const b = box2(Q["fc.can"][0]), hole = Q["fc.hole"][0];
  plate([rect(b[0] + 0.25, b[1] + 0.2, b[2] - 0.25, b[3] - 0.2, 0.4), circle(hole[0], hole[1], hole[2], 40)], 0.1, 1.5, "steel", frontCamera, { density: 0.16 }); for (const [x0, x1] of [[b[0] + 0.5, hole[0] - 3.05], [hole[0] + 3.05, b[2] - 0.5]]) slab(x0, b[1] + 0.9, x1, b[3] - 0.8, 0.3, 0.1, 1.5, "steel", frontCamera, { density: 0.1 });
  for (const m of Q["fc.mags"]) plate(round(m, 0.2), -0.2, 1.7, "magnet", frontCamera, { density: 0.55 });
  wall(loop(rect(hole[0] - 3.7, hole[1] - 3.3, hole[0] + 3.7, hole[1] + 3.3, 1.8)), 0.45, 0.2, 1.4, "copper", frontCamera, { density: 0.12 });
  for (let i = 0; i < 6; i++) add(p.lens([hole[0], hole[1], 2.9 - i * 0.62], "z", 1.5 + i * 0.22, 0.5, 0.3, "plastic", { density: 1.2 }), frontCamera);
  ring(hole[0], hole[1], 2.85, 2.55, -0.6, FC.front, "aluminium", frontCamera); ring(hole[0], hole[1], 2.0, 1.1, 2.4, FC.front, "aluminium", frontCamera);
  slab(3.0, -70.0, 11.8, -64.0, 0.3, FC.back, FC.back + 0.5, "ceramic", frontCamera); slab(4.4, -69.5, 10.4, -64.8, 0.05, FC.back + 0.5, FC.back + 0.75, "silicon", frontCamera); slab(4.2, -69.8, 10.6, -64.5, 0.2, -1.2, -1.0, "glass", frontCamera);
  slab(2.35, -70.4, 4.2, -63.5, 0.3, FC.back + 0.5, FC.back + 1.1, "copper", frontCamera, { density: 0.16 }); slab(10.4, -70.4, 12.5, -63.5, 0.3, FC.back + 0.5, FC.back + 1.1, "copper", frontCamera, { density: 0.16 }); slab(4.95, -68.35, 6.55, -66.9, 0.1, FC.back + 0.5, FC.back + 1.0, "silicon", frontCamera, { density: 3 });
  for (const [x, y] of [[4.1, -67.6], [2.55, -64.6], [12.2, -64.5], [2.35, -69.6], [3.3, -63.4]]) slab(x - 0.18, y - 0.35, x + 0.18, y + 0.35, 0.08, -2.0, -1.5, "solder", frontCamera, { density: 0.4 });
}
{
  slab(-9.5, -70.35, 0.9, -63.25, 0.2, -1.6, -1.2, "ceramic", frontCamera, { density: 1.2 });
  plate([rect(-9.6, -70.45, -3.95, -63.3, 0.3), rect(-8.4, -69.8, -4.35, -64.35, 0.5)], -1.2, 1.4, "pcb", frontCamera, { density: 1.6 });
  slab(-9.6, -70.35, -8.5, -63.35, 0.15, -1.1, 1.0, "copper", frontCamera, { density: 0.22 }); slab(-9.4, -69.2, -8.65, -65.7, 0.2, 0, 1.4, "steel", frontCamera, { density: 0.7 });
  slab(-8.2, -69.6, -4.6, -64.6, 0.05, -1.2, -0.95, "silicon", frontCamera); for (let i = 0; i < 5; i++) add(p.lens([-6.25, -67.1, 2.8 - i * 0.7], "z", 1.5 + i * 0.12, 0.5, 0.3, "plastic", { density: 1.2 }), frontCamera); ring(-6.25, -67.1, 2.55, 2.1, -0.6, FC.front, "aluminium", frontCamera, { density: 0.9 });
  slab(-4.2, -69.6, -2.6, -64.8, 0.15, -0.9, 0.6, "copper", frontCamera, { density: 0.12 }); for (let i = 0; i < 10; i++) slab(-3.95 + (i % 2) * 0.25, -69.35 + i * 0.47, -2.75 - ((i + 1) % 2) * 0.2, -69.12 + i * 0.47, 0.05, -0.9, 0.2, "copper", frontCamera, { density: 0.16 }); slab(-2.4, -69.0, 0.85, -65.0, 0.2, -1.2, -0.6, "silicon", frontCamera, { density: 1.6 });
  ring(-0.35, -67.15, 1.25, 1.0, -0.6, 2.9, "aluminium", frontCamera); add(p.lens([-0.35, -67.15, 2.4], "z", 0.95, 0.5, 0.25, "glass"), frontCamera); slab(-0.95, -67.75, 0.25, -66.55, 0.05, -0.6, -0.3, "silicon", frontCamera, { density: 2 });
  slab(-0.3, -67.7, 0.15, -66.6, 0.15, -0.3, 0.4, "steel", frontCamera, { density: 0.5 });
  for (const [x, y, w, h, d] of [[-0.45, -68.55, 0.95, 0.35, 0.3], [-0.45, -65.85, 0.95, 0.3, 0.3], [-1.05, -65.55, 0.7, 0.4, 0.45], [-2.55, -66.6, 0.7, 0.45, 0.4], [0.7, -68.0, 0.4, 2.0, 0.2], [0.85, -65.1, 0.35, 0.8, 0.35], [-3.05, -70.2, 1.2, 0.75, 0.8], [-0.5, -69.85, 0.95, 1.5, 0.8], [-3.8, -69.8, 0.6, 0.35, 0.35], [-2.9, -64.7, 0.3, 0.55, 0.5]]) slab(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.08, -0.6, 0.1, "solder", frontCamera, { density: d });
  for (let i = 0; i < 6; i++) slab(-8.0 + i * 0.65, -64.55, -7.7 + i * 0.65, -64.2, 0.05, -0.95, -0.6, "solder", frontCamera, { density: 0.35 });
  slab(-12.7, -70.2, -10.45, -67.2, 0.1, -1.6, -1.45, "steel", frontCamera, { density: 0.7 }); wall([[-12.6, -70.0], [-12.6, -65.8], [-12.75, -65.4], [-13.1, -65.3], [-13.1, -64.5]], 0.3, -1.6, 2.4, "steel", frontCamera, { density: 0.16 });
}
wall([[-10.4, -65.9], [-11.6, -65.4], [-12.6, -64.4], [-12.75, -63.5], [-13.6, -62.6], [-14.9, -61.8], [-15.35, -60.6], [-15.35, -58.4], [-15.1, -55.6], [-15.15, -46.6], [-15.35, -44.6], [-15.9, -43.8], [-17.2, -43.55], [-18.6, -43.35]], 0.2, 0.3, 2.35, "polyimide", frontCamera, { density: 6});
flex([[-18.6, -43.35, 2.2], [-20.6, -42.8, foldTop], [-20.6, -40.2, foldTop]], frontCamera, 1.7, 4);
flex([[-20.6, -40.1, foldTop + 0.1], [-25.5, -40.1, foldTop + 0.1]], frontCamera, 1.8, 6);
for (const i of [0, 1]) { const [x0, y0, x1, y1] = SOCKETS[i]; slab(x0 + 0.1, y0 + 0.1, x1 - 0.1, y1 - 0.1, 0.2, Z.po + SOCKET, Z.po + SOCKET + 0.22, "pcb", frontCamera, { density: 2 }); }

const SP = { back: -2.6, front: 2.25 };
const TOP_BOX = round([[-27.9, -69.4], [-22.1, -69.4], [-21.9, -68.2], [-19.2, -68.2], [-18.7, -70.6], [-14.0, -70.6], [-13.4, -69.8], [-13.4, -66.2], [-14.0, -65.6], [-15.6, -65.0], [-16.4, -63.8], [-16.4, -50.0], [-17.4, -49.2], [-18.4, -48.6], [-18.6, -47.4], [-24.0, -47.3], [-25.6, -48.3], [-26.4, -49.4], [-29.0, -49.6], [-29.2, -53.6], [-30.3, -54.0], [-30.3, -58.4], [-29.4, -58.9], [-29.3, -64.9], [-27.9, -65.3]], 0.4);
wall(loop(inset(TOP_BOX, 0.25)), 0.5, SP.back + 0.4, SP.front, "plastic", topSpeaker, { density: 0.35 });
plate(TOP_BOX, SP.front, SP.front + 0.4, "plastic", topSpeaker, { density: 1.3 });
plate(round([[-27.3, -55.9], [-25.6, -56.3], [-23.9, -58.8], [-22.9, -59.2], [-18.9, -59.2], [-18.3, -58.6], [-18.3, -53.0], [-18.9, -52.4], [-26.7, -52.4], [-27.3, -53.0]], 0.5), SP.front + 0.4, SP.front + 0.55, "steel", topSpeaker, { density: 0.35 });
const driver = (part, bars, core, coil, z0, z1, yoke, pole = 0.42) => {
  for (const b of bars) plate(round(b, 0.18), z0, z1, "magnet", part);
  plate(core, z0, z1, "magnet", part, { density: pole });
  plate(yoke, z0 - 0.22, z0, "steel", part, { density: 0.35 }); plate(core, z1, z1 + 0.2, "steel", part, { density: 0.3 });
  wall(loop(coil), 0.3, z0 + 0.5, z1 + 0.5, "copper", part, { density: 0.22 });
};
{ const [cx0, cy0, cx1, cy1] = box2(Q["spk.core"][0]); driver(topSpeaker, Q["spk.bars"], rect(cx0, cy0, cx1, cy1, 0.75), rect(cx0 - 0.3, cy0 - 0.25, cx1 + 0.28, cy1 + 0.2, 1.0), 0.1, 2.05, rect(-27.65, -66.15, -18.75, -49.85, 1.7)); }
wall(loop(rect(-27.55, -66.05, -18.85, -49.95, 1.6)), 0.2, 0.1, 1.6, "steel", topSpeaker, { density: 0.12 });
for (const [x, y] of Q["spk.pads"]) { disc(x, y, 0.35, -2.55, -0.9, "steel", topSpeaker, { density: 0.8 }); slab(x - 0.95, y - 0.85, x + 0.95, y + 0.8, 0.1, -0.9, -0.65, "nickel", topSpeaker, { density: 0.8 }); }
for (const [x, y] of [[-21.39, -70.9], [-31.4, -62.56], [-17.27, -46.0]]) { const z = x === -17.27 ? 1.9 : x === -21.39 ? 0.4 : 1.4; ring(x, y, 1.2, 0.46, z - 0.12, z, "nickel", topSpeaker, { density: 0.8 }); }
ring(-17.27, -46.0, 1.2, 0.52, -2.4, 1.66, "steel", enclosure, { density: 0.55 });
slab(-22.4, -70.6, -21.0, -68.0, 0.1, 0.28, 0.4, "nickel", topSpeaker); slab(-24.25, -68.5, -21.6, -66.9, 0.15, 1.95, 2.25, "steel", topSpeaker, { density: 0.9 }); slab(-23.4, -68.5, -22.4, -67.6, 0.15, 1.6, 1.95, "steel", topSpeaker, { density: 0.8 }); for (let i = 0; i < 9; i++) slab(-25.6 + i * 0.42, -67.0 + (i % 2) * 0.25, -25.42 + i * 0.42, -66.35 + (i % 2) * 0.1, 0, 2.0, 2.25, "solder", topSpeaker, { density: 0.3 }); slab(-31.0, -62.6, -29.2, -60.2, 0.1, 1.28, 1.4, "nickel", topSpeaker);
slab(-18.6, -47.4, -17.0, -46.6, 0.1, 1.78, 1.9, "nickel", topSpeaker);
slab(-28.35, -69.05, -26.4, -67.3, 0.15, 2.0, 2.25, "steel", topSpeaker, { density: 0.75 }); block(-26.12, -69.25, -0.6, -25.8, -67.05, 2.25, "steel", topSpeaker, { density: 0.42 }); slab(-25.75, -69.2, -24.3, -68.0, 0.15, 2.0, 2.25, "steel", topSpeaker, { density: 0.9 });
for (let i = 0; i < 4; i++) disc(-23.6 + i * 0.68, -67.75, 0.22, 2.3, 2.4, "steel", topSpeaker);
slab(-30.25, -64.6, -29.25, -62.5, 0.15, 2.0, 2.25, "steel", topSpeaker, { density: 0.6 }); slab(-29.2, -63.95, -28.9, -62.1, 0.05, 1.0, 2.25, "steel", topSpeaker, { density: 0.22 });
flex([[-21.4, -49.0, 0.12], [-20.3, -49.0, 0.1], [-19.5, -49.2, -0.4], [-18.7, -49.6, -0.78], [-17.6, -50.4, -0.8]], topSpeaker, 1.6, 3);
slab(-18.75, -51.8, -16.75, -49.1, 0.2, -1.1, -0.85, "pcb", topSpeaker); for (const [x, y] of [[-18.2, -51.2], [-17.6, -50.9], [-18.0, -50.2], [-17.3, -50.0], [-18.2, -49.5], [-17.5, -49.4]]) slab(x - 0.25, y - 0.2, x + 0.25, y + 0.2, 0, -0.85, -0.4, "bariumtitanate", topSpeaker, { density: 0.4 });
slab(-25.0, -49.9, -20.6, -48.05, 0.2, 0.2, 0.6, "silicon", topSpeaker, { density: 1.6 });
block(-13.69, -73.9, 2.55, 13.69, -72.7, 2.85, "steel", topGrille, { density: 0.45 });
for (let i = 0; i < 54; i++) block(-13.44 + i * 0.5, -73.85, 2.85, -13.36 + i * 0.5, -72.75, 2.95, "steel", topGrille);

const FL = flash, SINK = Z.deck + 0.02;
{
  const [fx, fy] = FLASH;
  add(p.lens([fx, fy, -6.35], "z", 3.36, 1.1, 0.8, "polycarbonate", { density: 1.4 }), FL);
  for (let i = 1; i < 5; i++) ring(fx, fy, i * 0.68, i * 0.68 - 0.1, -5.85, -5.72, "polycarbonate", FL, { density: 2 });
  ring(fx, fy, 3.72, 3.4, -5.9, -5.45, "steel", FL, { density: 0.12 });
  slab(-26.25, -66.0, -18.85, -57.1, 1.1, -5.42, -5.2, "pcb", FL, { density: 1.4 }); disc(fx, fy, 3.05, -5.5, -5.42, "copper", FL, { density: 0.7 });
  slab(fx - 1.35, fy - 1.2, fx + 1.15, fy + 1.2, 0.3, -5.6, -5.5, "copper", FL, { density: 1.1 });
  for (const [x, y, r] of Q["fl.pads"]) { disc(x + 0.12, y, Math.min(0.36, r), -5.72, -5.45, "solder", FL); slab(x - 0.2, y - 0.32, x + 0.44, y + 0.32, 0.05, -5.78, -5.72, "silicon", FL, { density: 3 }); }
  slab(-26.2, -57.1, -18.9, -52.7, 0.7, -5.3, -5.15, "steel", FL, { density: 0.5 }); slab(-26.0, -57.4, -23.0, -56.1, 0.2, -5.15, -4.9, "copper", FL, { density: 0.12 }); block(-25.6, -53.8, -5.15, -18.8, -53.2, -4.95, "copper", FL, { density: 0.24 });
  wall([[-26.3, -56.6], [-26.3, -53.4], [-26.0, -52.4], [-25.3, -51.6]], 0.2, -5.6, -4.6, "steel", FL, { density: 0.35 });
  for (const q of [[-26.75, -65.15, 0.35, 0.8, 50], [-24.9, -64.9, 1.5, 0.45, -18], [-27.65, -64.15, 1.2, 0.4, 0]]) tilted(q[0], q[1], q[0] < -26 ? -4.65 : -5.2, q[0] < -26 ? -4.2 : -4.75, q[2], q[3], q[4], "solder", FL, { density: 0.45 });
}
{
  const [x0, y0, x1, y1] = box2(Q["mic.can"][0]);
  wall(loop(rect(x0 + 0.08, y0 + 0.08, x1 - 0.08, y1 - 0.08, 0.25)), 0.16, -5.4, -4.35, "steel", FL, { density: 0.75 }); slab(x0, y0, x1, y1, 0.25, -5.5, -5.35, "steel", FL, { density: 1 }); slab(x0, y0, x1, y1, 0.25, -4.35, -4.2, "pcb", FL);
  slab(-24.0, -51.0, -22.8, -49.9, 0.05, -4.7, -4.35, "silicon", FL, { density: 2.2 }); slab(-22.4, -51.2, -21.4, -50.2, 0.05, -4.65, -4.35, "silicon", FL, { density: 2 }); ring(...REAR_MIC, 0.85, 0.5, SINK, -5.5, "foam", FL, { density: 3 });
}
const FLEX_BOARD = round([[-28.3, -69.6], [-24.5, -70.0], [-21.2, -69.9], [-20.2, -68.8], [-16.8, -68.0], [-15.9, -67.2], [-15.9, -62.4], [-13.4, -61.0], [-13.0, -58.6], [-15.8, -57.5], [-16.0, -52.2], [-16.3, -48.6], [-24.9, -48.0], [-25.8, -49.0], [-26.4, -52.6], [-29.8, -52.7], [-30.1, -66.4], [-29.6, -68.4]], 0.6);
plate(FLEX_BOARD, -4.2, -4.05, "polyimide", FL, { density: 3 }); plate(FLEX_BOARD, -4.05, -4.02, "copper", FL, { density: 0.55 });
const FLASH_SOCKET = [-24.9, -51.6, -16.4, -48.8];
socket(FLASH_SOCKET, -4.02, 1, FL, 0.6);
slab(-24.6, -51.4, -16.7, -49.0, 0.25, -3.42, -3.3, "pcb", board, { density: 1.6 }); slab(-24.6, -51.4, -16.7, -49.0, 0.25, -3.3, -3.15, "steel", board, { density: 0.4 });
flex([[-20.6, -50.2, -3.1], [-20.6, -47.4, -3.0], [-20.6, -45.9, -2.35], [-20.6, -43.6, -2.2], [-20.6, -42.2, Z.ro - 0.1], [-20.6, -40.9, Z.ro - 0.08]], board, 5.6, 12);
for (const [x, y, w, h] of [[-24.9, -64.0, 1.9, 1.9], [-17.1, -56.05, 1.35, 1.6], [-17.1, -54.1, 1.35, 1.6]]) slab(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.2, -4.02, -3.9, "brass", FL, { density: 0.6 });
for (const [a, b, c, d, z] of [[-29.6, -61.7, -26.9, -60.1, 0.5], [-29.5, -56.1, -28.1, -54.4, 0.6], [-25.7, -59.1, -23.9, -57.7, 0.4], [-22.6, -68.1, -21.0, -67.2, 0.5], [-29.9, -52.65, -26.9, -51.75, 0.5], [-20.6, -64.0, -19.3, -62.0, 0.5]]) slab(a, b, c, d, 0.12, -4.02, -4.02 + z, "nickel", FL, { density: 0.22 });
tilted(-27.7, -66.35, -4.0, -3.3, 0.75, 2.35, 45, "steel", FL, { density: 0.5 }); tilted(-28.6, -67.4, -4.0, -3.85, 0.9, 1.2, -40, "nickel", FL);
slab(-29.9, -51.9, -28.9, -51.75, 0.05, -3.9, -3.7, "nickel", FL); slab(-28.4, -51.9, -27.6, -50.6, 0.05, -4.0, -3.72, "nickel", FL); slab(-19.6, -63.9, -17.4, -62.8, 0.05, -4.02, -3.7, "nickel", FL, { density: 0.6 }); slab(-17.9, -64.9, -16.1, -64.3, 0.1, -4.02, -3.3, "steel", FL, { density: 0.35 }); slab(-25.2, -56.9, -24.0, -56.2, 0.05, -4.05, -3.7, "nickel", FL);
block(-15.9, -57.0, -4.6, -15.55, -52.35, -2.6, "steel", FL, { density: 0.22 }); slab(-15.9, -50.6, -14.2, -48.6, 0.2, -3.35, -3.2, "steel", FL);
flex([[-16.4, -53.0, -4.12], [-14.9, -53.0, -4.2], [-13.6, -53.0, -5.5], [-12.8, -53.0, SINK_Z + 0.1], [-10.4, -53.0, SINK_Z + 0.1]], FL, 4.8, 10);
flex([[-13.4, -65.0, -4.1], [-8.0, -65.0, -4.2], [5.5, -65.0, -4.25], [8.8, -65.8, -4.5], [10.4, -66.4, -5.6], [11.8, -66.9, SINK_Z + 0.1], [13.8, -67.1, SINK_Z + 0.1]], FL, 4.2, 9);
const AERIAL = [-11.95, -45.35, -9.75, -41.1];
slab(AERIAL[0] - 0.6, AERIAL[1] - 0.4, AERIAL[2] + 0.6, AERIAL[3] + 0.5, 0.3, SINK_Z, SINK_Z + 0.14, "pcb", enclosure, { density: 1.6 });
socket(AERIAL, SINK_Z + 0.14, 1, enclosure, 0.6);
slab(AERIAL[0] - 0.1, AERIAL[1] + 0.1, AERIAL[2] + 0.1, AERIAL[3] - 0.1, 0.2, SINK_Z + 0.74, SINK_Z + 0.96, "pcb", board, { density: 2 });
flex([[-10.85, -42.6, SINK_Z + 1.02], [-10.85, -40.3, SINK_Z + 1.02], [-10.85, -39.4, -3.2], [-10.85, -38.4, Z.ro - 0.2], [-10.85, -37.2, Z.ro - 0.06]], board, 3.0, 6);
flex([[-9.4, -42.2, SINK_Z + 0.1], [-6.6, -41.6, SINK_Z + 0.1], [-3.4, -40.7, SINK_Z + 0.1], ...TURN(10.7, 108, 24, SINK_Z + 0.1, 7), [14.6, -49.6, SINK_Z + 0.1], [16.4, -50.6, SINK_Z + 0.1], [20.2, -50.8, SINK_Z + 0.1]], enclosure, 2.6, 6);
plate(round([[19.6, -52.1], [21.4, -52.6], [25.0, -52.8], [28.4, -52.7], [28.6, -49.0], [27.0, -48.3], [22.4, -49.4], [19.6, -49.5]], 0.4), SINK_Z, SINK_Z + 0.14, "pcb", enclosure, { density: 1.6 });
flex([[28.2, -51.0, SINK_Z + 0.2], [29.6, -50.4, SINK_Z + 0.24], [30.4, -48.6, -5.2], [30.9, -47.4, -4.2], [31.5, -47.0, -2.4], [31.9, -47.0, -0.6]], enclosure, 2.2, 5); slab(31.5, -48.1, 34.95, -45.9, 0.1, -0.6, -0.46, "nickel", enclosure, { density: 0.4 });
for (const [x0, y0, x1, y1, z] of [[-12.1, -34.0, -11.9, -29.75, -2.85], [0.8, -34.0, -1.6, -34.0, -3.85], [-4.65, -30.2, -5.0, -33.2, -2.45]]) { const l = Math.hypot(x1 - x0, y1 - y0); tilted((x0 + x1) / 2, (y0 + y1) / 2, z, z + 0.14, l, 1.1, Math.atan2(y1 - y0, x1 - x0) / DEG, "nickel", enclosure, { density: 0.6 }); }
slab(-8.1, -35.3, -1.4, -32.6, 0.3, -4.55, -3.86, "pcb", enclosure, { density: 0.8 }); slab(-6.7, -34.2, -4.4, -33.0, 0.1, -3.86, -2.4, "nickel", enclosure, { density: 0.1 });
slab(24.9, -51.9, 27.5, -49.2, 0.2, SINK_Z + 0.14, SINK_Z + 0.65, "silicon", enclosure, { density: 1.4 }); for (const [x, y] of [[24.3, -52.2], [24.3, -50.9], [25.4, -52.3], [26.4, -52.3], [27.4, -52.3], [28.1, -51.2]]) slab(x - 0.3, y - 0.18, x + 0.3, y + 0.18, 0, SINK_Z + 0.14, SINK_Z + 0.5, "bariumtitanate", enclosure, { density: 0.5 });
slab(4.85, -66.2, 8.65, -65.0, 0.1, -4.2, -3.9, "nickel", FL, { density: 0.25 }); slab(5.3, -70.9, 7.0, -69.2, 0.2, -2.92, -2.8, "nickel", FL, { density: 0.5 }); block(5.6, -69.35, -4.2, 6.7, -69.2, -2.8, "nickel", FL, { density: 0.4 }); slab(5.6, -69.35, 6.7, -67.0, 0.05, -4.2, -4.08, "nickel", FL, { density: 0.5 }); slab(6.7, -66.3, 10.6, -63.8, 0.2, -4.1, -3.3, "steel", FL, { density: 0.12 }); slab(-7.7, -69.3, -4.7, -67.1, 0.2, SINK_Z, SINK_Z + 0.6, "steel", enclosure, { density: 0.18 });
plate([round([[22.0, -52.0], [22.6, -52.5], [24.2, -52.3], [24.8, -51.2], [24.5, -49.8], [23.0, -49.6], [22.1, -50.2]], 0.3), circle(23.05, -51.15, 0.5, 20)], -4.52, -4.4, "nickel", enclosure, { density: 0.9 });

const LZ = { back: -5.55, front: -2.75 };
{
  const can = round(Q["lid.can"][0], 0.4), inner = boxOf(Q["lid.inner"][0], 0.35), wins = Q["lid.wins"].map((w) => boxOf(w, 0.4));
  wall(loop(can), 0.35, LZ.back, LZ.front, "steel", lidar, { density: 0.26 }); wall(loop(inset(can, 0.55)), 0.55, LZ.back + 0.2, LZ.front - 0.5, "steel", lidar, { density: 0.14 });
  plate([can, ...wins], LZ.back, LZ.back + 0.25, "aluminium", lidar, { density: 1.6 }); plate(can, LZ.front - 0.3, LZ.front, "pcb", lidar, { density: 1.6 });
  wall(loop(inner), 0.4, LZ.back + 0.3, LZ.front - 0.6, "steel", lidar, { density: 0.12 }); block(-24.6, -41.0, LZ.back + 0.3, -19.4, -40.55, LZ.front - 0.6, "steel", lidar, { density: 0.12 });
  for (const [cx, cy, r] of [[-22.25, -42.3, 1.45], [-22.4, -39.2, 1.3]]) { for (let i = 0; i < 3; i++) add(p.lens([cx, cy, LZ.back + 0.55 + i * 0.6], "z", r, 0.45, 0.25, "plastic", { density: 1.5 }), lidar); ring(cx, cy, r + 0.2, r, LZ.back + 0.3, LZ.front - 0.7, "plastic", lidar, { density: 1.5 }); slab(cx - 1.2, cy - 1.0, cx + 1.2, cy + 1.0, 0.05, LZ.front - 0.55, LZ.front - 0.3, "silicon", lidar, { density: 1.6 }); }
  tilted(-25.1, -44.6, LZ.back + 0.4, LZ.front - 0.4, 0.55, 1.4, 45, "steel", lidar, { density: 0.18 }); tilted(-24.9, -35.9, LZ.back + 0.4, LZ.front - 0.4, 0.5, 1.7, -42, "steel", lidar, { density: 0.2 }); tilted(-19.2, -44.7, LZ.back + 0.4, LZ.front - 0.4, 0.5, 1.3, -45, "steel", lidar, { density: 0.12 }); slab(-24.75, -44.45, -24.2, -43.1, 0.15, -4.2, -3.4, "bariumtitanate", lidar, { density: 0.35 });
  for (const x of [-22.7, -21.4]) slab(x - 0.4, -36.35, x + 0.4, -35.75, 0.1, -3.5, -3.05, "bariumtitanate", lidar, { density: 0.35 });
  plate(round([[-26.4, -45.6], [-19.2, -45.6], [-17.4, -47.2], [-16.2, -46.9], [-16.0, -45.2], [-17.0, -44.2], [-17.8, -43.4], [-17.8, -35.2], [-18.6, -34.7], [-26.4, -34.8], [-26.6, -36.4], [-28.4, -36.7], [-28.6, -38.6], [-26.6, -38.9]], 0.4), LZ.front, LZ.front + 0.22, "aluminium", lidar, { density: 1.5 });
  flex([[-26.2, -42.0, LZ.front - 0.15], [-28.6, -42.0, LZ.front - 0.15], [-31.2, -42.0, -1.2]], lidar, 4.4, 8); slab(-32.0, -44.2, -31.0, -39.8, 0.1, -1.7, 1.2, "pcb", enclosure);
}

const BS = { back: -1.45, front: 1.85 };
const BOTTOM_BOX = round([[-25.7, 48.7], [-16.6, 48.7], [-15.8, 49.3], [-15.6, 51.9], [-15.3, 55.0], [-14.6, 56.3], [-13.1, 57.1], [2.0, 57.1], [2.4, 58.8], [3.4, 60.5], [5.7, 60.9], [5.7, 63.4], [-9.7, 63.5], [-9.8, 68.6], [-10.2, 69.3], [-22.7, 69.4], [-23.1, 67.6], [-24.9, 68.6], [-27.4, 67.6], [-29.2, 65.1], [-29.4, 61.0], [-29.7, 60.1], [-29.2, 55.0], [-29.9, 54.4], [-29.9, 52.2], [-29.1, 51.7], [-26.5, 51.6], [-25.7, 50.8]], 0.5);
wall(loop(inset(BOTTOM_BOX, 0.3)), 0.6, BS.back, BS.front - 0.35, "plastic", bottomSpeaker, { density: 0.35 });
plate([BOTTOM_BOX, circle(-16.85, 50.03, 0.85, 20)], BS.front - 0.35, BS.front, "plastic", bottomSpeaker, { density: 1.4 }); plate(BOTTOM_BOX, BS.back - 0.25, BS.back, "plastic", bottomSpeaker, { density: 1.2 });
{
  const core = round(Q["bs.core"][0], 1.0), bars = [...Q["bs.mags"], ...Q["bs.magNW"]];
  driver(bottomSpeaker, bars, core, round(inset(Q["bs.core"][0], -0.42), 1.3), -0.7, 1.05, round([[-24.3, 51.6], [-19.2, 51.6], [-12.7, 58.2], [-12.7, 63.2], [-15.8, 66.4], [-20.9, 66.4], [-27.3, 60.1], [-27.3, 55.0]], 0.8), 0.62);
  plate(round([[-24.6, 53.1], [-22.0, 52.6], [-20.3, 53.4], [-14.3, 59.7], [-13.8, 61.5], [-16.3, 64.3], [-18.5, 64.6], [-20.2, 63.9], [-25.2, 58.9], [-25.9, 56.9]], 0.8), 1.85, 2.0, "steel", bottomSpeaker, { density: 0.35 });
}
for (const [x, y, z] of [[-27.55, 49.94, 1.9], [4.75, 58.55, 1.9], [-7.55, 65.55, 0.9], [-25.17, 70.89, 1.1], [-31.49, 62.01, 0.9]]) ring(x, y, 1.25, 0.46, z - 0.13, z, "nickel", bottomSpeaker, { density: 0.8 });
slab(-28.6, 48.9, -26.3, 51.9, 0.3, 1.77, 1.9, "nickel", bottomSpeaker, { density: 0.3 }); slab(2.4, 57.4, 5.3, 61.0, 0.3, 1.77, 1.9, "nickel", bottomSpeaker, { density: 0.3 }); slab(-9.8, 63.4, -7.0, 66.6, 0.3, 0.77, 0.9, "nickel", bottomSpeaker, { density: 0.4 }); slab(-26.2, 68.0, -24.2, 71.4, 0.3, 0.97, 1.1, "nickel", bottomSpeaker, { density: 0.4 }); slab(-31.8, 61.0, -29.0, 62.9, 0.2, 0.77, 0.9, "nickel", bottomSpeaker, { density: 0.35 });
ring(-16.85, 50.03, 0.93, 0.55, -0.2, 1.7, "brass", bottomSpeaker, { density: 0.8 });
plate([round([[-25.1, 63.2], [-24.1, 63.2], [-20.5, 66.8], [-20.8, 67.3], [-28.0, 67.3], [-28.2, 66.8]], 0.3), [[-24.5, 65.0], [-22.9, 66.5], [-26.3, 66.5]]], BS.front, BS.front + 0.15, "steel", bottomSpeaker, { density: 0.7 });
slab(-15.5, 65.0, -14.2, 67.0, 0.1, BS.front, BS.front + 0.15, "steel", bottomSpeaker, { density: 0.7 }); slab(-14.3, 66.1, -10.6, 66.8, 0.2, BS.front, BS.front + 0.12, "steel", bottomSpeaker, { density: 0.5 }); tilted(-28.2, 61.6, BS.front, BS.front + 0.15, 1.1, 2.6, -62, "steel", bottomSpeaker, { density: 0.5 }); slab(-29.2, 63.4, -26.9, 64.8, 0.2, BS.front, BS.front + 0.15, "steel", bottomSpeaker, { density: 0.5 });
slab(-25.4, 62.4, -24.4, 65.4, 0.3, -0.6, 0.6, "steel", bottomSpeaker, { density: 0.12 }); slab(-22.6, 64.8, -21.45, 67.0, 0.3, -0.6, 0.8, "steel", bottomSpeaker, { density: 0.32 }); slab(-24.3, 66.0, -22.9, 67.9, 0.2, -0.8, 0.4, "steel", bottomSpeaker, { density: 0.12 }); slab(-24.4, 67.9, -23.3, 68.3, 0.15, -0.8, 0.8, "steel", bottomSpeaker, { density: 0.3 }); tilted(-17.7, 66.8, -0.8, 0.4, 1.3, 1.3, 45, "steel", bottomSpeaker, { density: 0.1 }); slab(-20.0, 66.2, -18.3, 67.0, 0.3, -0.8, 0.8, "steel", bottomSpeaker, { density: 0.14 });
slab(-22.4, 69.4, -17.7, 72.6, 1.2, -1.5, 1.3, "rubber", bottomSpeaker, { density: 0.4 });
{ const row = [[-17.05, -16.5], [-16.45, -16.05], [-15.9, -15.55], [-15.4, -14.95]]; for (const [i, [a, b]] of row.entries()) slab(a, 69.9, b, 70.8, 0.05, -0.8, 0.6, i ? "bariumtitanate" : "solder", usb, { density: i ? 0.15 : 0.28 }); slab(-17.3, 69.4, -16.5, 69.7, 0.05, -0.8, 0.4, "bariumtitanate", usb, { density: 0.16 }); slab(-15.45, 69.2, -14.6, 69.55, 0.05, -0.8, 0.4, "bariumtitanate", usb, { density: 0.16 }); block(-17.4, 70.8, -1.2, -14.6, 71.0, 1.2, "pcb", usb); }

const TA = { back: -1.75, front: 2.6 };
{
  const can = rect(7.05, 57.0, 25.55, 65.45, 0.55);
  wall(loop(can), 0.32, TA.back, TA.front, "steel", taptic, { density: 0.62 }); plate(can, TA.front - 0.18, TA.front, "steel", taptic, { density: 0.6 }); plate(can, TA.back, TA.back + 0.18, "steel", taptic, { density: 0.6 });
  slab(6.6, 57.3, 6.9, 61.3, 0.1, -1.2, 1.9, "steel", taptic, { density: 0.35 }); plate([[7.2, 62.4], [7.7, 63.2], [7.9, 65.2], [7.2, 65.3]], -1.2, 1.9, "steel", taptic, { density: 0.3 }); plate([[24.5, 57.2], [25.4, 57.2], [25.4, 60.2], [24.9, 60.0], [24.5, 58.8]], -1.2, 1.9, "steel", taptic, { density: 0.3 }); slab(25.65, 59.8, 25.95, 64.7, 0.1, -1.0, 1.6, "steel", taptic, { density: 0.3 });
  const [l, r] = Q["ta.reds"];
  plate(round([[9.75, 57.5], [10.6, 57.1], [10.75, 57.6], [10.35, 60.5], [10.3, 63.6], [10.6, 65.1], [9.5, 64.8], [9.4, 64.1], [9.7, 60.8]], 0.15), -1.3, 2.1, "tungsten", taptic, { density: 0.42 });
  plate(round([[21.9, 57.1], [22.9, 57.7], [23.05, 58.4], [22.85, 61.8], [22.9, 64.6], [22.2, 65.1], [22.2, 63.0], [22.15, 60.5]], 0.15), -1.3, 2.1, "tungsten", taptic, { density: 0.42 });
  plate([rect(10.4, 57.35, 22.15, 65.05, 0.5), rect(12.6, 58.6, 20.5, 64.3, 1.2)], -1.3, 2.1, "tungsten", taptic, { density: 0.105 });
  slab(12.6, 58.6, 20.2, 64.3, 1.2, -1.2, 2.0, "magnet", taptic, { density: 0.42 });
  wall(loop(rect(20.45, 58.4, 21.0, 64.4, 0.2)), 0.14, -0.9, 1.7, "copper", taptic, { density: 0.3 });
  for (const z of [-1.42, 2.2]) for (let i = 0; i < 6; i++) wall(loop(rect(11.7 + i * 0.32, 58.0 + i * 0.32, 21.2 - i * 0.32, 64.9 - i * 0.32, 2.2 - i * 0.28)), 0.24, z, z + 0.16, "copper", taptic, { density: 0.5 });
  for (const [x, b] of [[9.1, 0.35], [23.45, -0.35]]) { wall([[x, 57.6], [x - b * 0.4, 59.8], [x - b * 0.6, 62.0], [x, 64.9]], 0.14, -0.9, 1.7, "steel", taptic, { density: 0.35 }); wall([[x - b * 2, 57.4], [x - b * 1.6, 61.2], [x - b * 2, 65.0]], 0.12, -0.9, 1.7, "steel", taptic, { density: 0.2 }); }
}
plate([round([[25.5, 60.3], [28.4, 60.7], [28.95, 62.2], [28.4, 63.7], [27.0, 64.1], [27.3, 66.3], [27.3, 68.0], [26.0, 68.6], [24.7, 68.1], [24.3, 66.9], [23.8, 67.6], [22.2, 67.6], [22.2, 65.5], [25.5, 65.5]], 0.4), circle(27.55, 62.25, 0.55, 20), circle(26.0, 67.16, 0.55, 20)], 1.6, 1.9, "steel", taptic, { density: 0.4 });
flex([[12.0, 65.3, -1.0], [12.0, 66.4, -1.2], [14.6, 66.4, -1.3], [14.6, 64.4, -1.35]], taptic, 1.8, 5);

const MIC_BOARD = { y0: 68.45, z0: -1.55, z1: 1.65 };
slab(9.85, 68.5, 12.3, 68.8, 0.05, -1.3, 1.3, "copper", mainMic, { density: 0.16 }); block(9.85, 68.8, -1.6, 23.3, 69.05, 1.4, "pcb", mainMic, { density: 0.8 }); block(9.85, 68.6, -1.3, 10.1, 71.6, 1.3, "steel", mainMic, { density: 0.12 });
block(9.7, 71.5, -1.7, 23.6, 72.6, 1.4, "plastic", mainMic, { density: 0.5 }); slab(9.7, 67.35, 23.4, 68.45, 0.2, -1.5, 1.4, "plastic", mainMic, { density: 1.2 });
{ const c = box2(Q["mm.can"][0]), can = rect(c[0] - 0.02, c[1], c[2] + 0.02, c[3], 0.35); wall(loop(can), 0.28, -1.0, 1.0, "steel", mainMic, { density: 0.14 }); for (const z of [-1.0, 0.9]) plate(can, z, z + 0.1, "steel", mainMic, { density: 0.6 }); for (const x of [c[0] + 0.25, c[2] - 0.25]) slab(x - 0.2, c[3] - 0.65, x + 0.2, c[3] - 0.1, 0.1, -0.8, 0.8, "solder", mainMic, { density: 0.3 }); for (let i = 0; i < 3; i++) slab(c[0] + 0.75 + i * 0.55, c[3] - 0.3, c[0] + 1.05 + i * 0.55, c[3] - 0.05, 0, -0.5, 0.5, "solder", mainMic, { density: 0.1 }); slab(c[0] + 0.5, c[1] + 0.4, c[2] - 0.5, c[1] + 0.75, 0.05, -0.6, 0.6, "silicon", mainMic); }
{ const b = round(Q["mm.baro"][0], 0.15), c = box2(Q["mm.baro"][0]); wall(loop(inset(b, 0.12)), 0.24, -1.1, 1.1, "steel", mainMic, { density: 0.32 }); plate(b, -1.1, 1.1, "steel", mainMic, { density: 0.14 }); for (const [x, y] of [[c[0] + 0.45, 70.3], [c[2] - 0.6, 70.3], [c[0] + 0.7, 71.3], [c[2] - 0.45, 71.3]]) disc(x, y, 0.34, -1.0, 1.0, "steel", mainMic, { density: 0.35 }); }
wall([[20.5, 67.85], [22.3, 67.9], [22.75, 68.4], [23.35, 68.65], [23.5, 69.2], [23.5, 71.5]], 0.26, -1.2, 1.2, "steel", mainMic, { density: 0.17 }); slab(23.4, 69.6, 25.9, 71.9, 0.3, 1.07, 1.2, "nickel", mainMic, { density: 0.7 }); block(23.38, 69.6, -0.2, 23.62, 71.4, 1.2, "nickel", mainMic, { density: 0.5 });
flex([[19.4, 67.9, -1.3], [19.4, 66.9, -1.45], [20.6, 65.2, -1.4], [20.6, 63.8, -1.35]], mainMic, 1.6, 4);
for (const [x, y, d] of [[14.35, 69.72, 0.35], [14.95, 69.83, 0.2]]) disc(x, y, 0.24, -0.8, 0.8, "steel", mainMic, { density: d });

const DOCK = round([[-27.8, 47.7], [-15.2, 47.7], [-14.9, 52.3], [-12.5, 55.6], [2.0, 55.6], [3.2, 60.4], [5.5, 61.0], [10.5, 61.3], [24.0, 61.6], [25.2, 65.7], [15.0, 66.3], [8.9, 66.6], [6.9, 68.2], [5.9, 68.2], [5.9, 62.6], [-5.9, 62.6], [-6.0, 68.4], [-8.6, 68.4], [-9.0, 66.9], [-10.2, 66.6], [-10.4, 63.5], [-21.0, 63.6], [-21.8, 66.5], [-26.2, 68.8], [-29.0, 67.0], [-30.3, 63.5], [-29.9, 58.3], [-27.9, 56.5]], 0.6);
plate(DOCK, Z.floorF + 0.02, Z.floorF + 0.3, "pcb", usb, { density: 1.2 }); plate(DOCK, Z.floorF + 0.3, Z.floorF + 0.33, "copper", usb, { density: 0.55 });
const DOCK_Z = Z.floorF + 0.33;
slab(11.9, 55.9, 25.0, 61.3, 0.2, Z.floorF - 1.0, Z.floorF - 0.2, "pcb", usb, { density: 1.6 }); for (const x of [14.6, 20.9]) slab(x - 2.4, 57.0, x + 2.4, 60.3, 0.4, Z.floorF - 0.2, Z.floorF - 0.02, "ceramic", usb);
for (const [x, y] of [[14.6, 63.8], [20.6, 63.2]]) { slab(x - 1.9, y - 0.75, x + 1.9, y + 0.75, 0.15, DOCK_Z, DOCK_Z + 0.4, "plastic", usb, { density: 1.6 }); for (const q of [-0.45, 0.45]) add(p.lineup(6, [0.4, 0, 0], [p.box([x - 1, y + q, DOCK_Z + 0.2], [0.15, 0.45, 0.36], "brass", { density: 0.5 })], "brass"), usb); }
const TUNER = round([[26.2, 56.3], [29.2, 56.5], [29.8, 60.0], [32.4, 60.6], [32.9, 62.4], [32.0, 63.6], [30.6, 64.4], [31.2, 66.8], [31.0, 68.8], [29.6, 69.4], [26.8, 69.8], [26.2, 71.6], [24.6, 72.2], [23.7, 70.8], [24.3, 68.9], [24.4, 68.6], [27.6, 68.8], [27.9, 64.4], [29.2, 62.6], [28.9, 60.2], [26.4, 60.1]], 0.4);
plate(TUNER, 0.62, 0.78, "pcb", usb, { density: 1.4 }); plate(TUNER, 0.78, 0.8, "copper", usb, { density: 0.55 });
for (const [x, y] of [[31.6, 62.0], [29.87, 67.93]]) ring(x, y, 1.15, 0.46, 0.8, 0.9, "nickel", usb, { density: 0.7 });
for (const [x, y, z] of [[-19.47, 47.1, 0.2], [-29.7, -17.1, -1.7], [-30.52, 66.88, 0.3], [7.45, 65.6, -0.4], [-32.42, 4.66, 1.9], [-32.46, 30.02, 1.9]]) ring(x, y, 1.12, 0.46, z - 0.12, z, "nickel", usb, { density: 0.8 });

const STIFF = [[-22.9, -14.25], [-28.6, -14.25], [-29.7, -13.8], [-30.25, -12.7], [-30.32, -11], [-30.32, 43.3], [-30.1, 44.5], [-29.2, 45.2], [-27.8, 45.4], [-19.2, 45.45], [-18.4, 45.7], [-18.15, 46.3], [-18.15, 47.15]];
wall(STIFF, 0.36, -1.7, 2.1, "steel", usb, { density: 0.13 });
const DOCK_FLEX = [[-22.95, -14.52], [-27.2, -14.7], [-28.4, -15.3], [-29.6, -15.5], [-30.5, -14.9], [-30.95, -13.5], [-31.16, -11], [-31.18, -3], [-31.16, 20], [-31.18, 33], [-31.3, 37], [-31.3, 41.5], [-31.1, 43.6], [-30.7, 45.2], [-29.8, 46.05], [-28.6, 46.38], [-22.0, 46.4]];
wall(DOCK_FLEX, 0.4, -1.6, 2.2, "copper", usb, { density: 0.1 }); wall(inset([...DOCK_FLEX, [-20, 46.4], [-20, -14.52]], 0.43).slice(0, DOCK_FLEX.length), 0.4, -1.6, 2.2, "copper", usb, { density: 0.08 });
wall([[-23.0, 46.4], [-22.0, 46.9], [-21.8, 48.2]], 0.2, -1.6, 0.4, "copper", usb, { density: 0.12 }); slab(-22.2, 46.2, -21.0, 48.4, 0.2, Z.floorF + 0.3, -1.4, "pcb", usb);
slab(-18.35, 45.7, -17.95, 47.2, 0.1, -0.6, 1.4, "steel", usb, { density: 0.25 }); slab(-20.4, 46.2, -18.0, 48.0, 0.3, 0.05, 0.2, "steel", usb, { density: 0.5 }); block(-18.3, 46.0, 0.05, -18.0, 47.0, 0.3, "steel", usb);
for (const y of [4.66, 30.02]) { slab(-31.75, y - 1.0, -31.5, y + 1.1, 0.05, -0.6, 1.9, "nickel", usb, { density: 0.25 }); slab(-32.6, y - 0.9, -31.5, y + 0.9, 0.1, 1.78, 1.9, "nickel", usb, { density: 0.6 }); }
slab(-24.6, -14.75, -22.7, -14.1, 0.1, -1.4, 1.8, "nickel", usb, { density: 0.08 }); block(-30.6, -17.6, -1.82, -29.3, -14.3, -1.7, "steel", usb, { density: 0.6 }); block(-30.3, -14.45, -1.82, -29.0, -14.1, -0.4, "steel", usb, { density: 0.35 }); slab(-29.9, -16.6, -28.7, -15.6, 0.1, 0.9, 1.05, "nickel", usb, { density: 0.5 }); block(-29.0, -16.1, 0.9, -28.7, -14.2, 1.05, "nickel", usb, { density: 0.5 });
{ const [a, b] = [SOCKETS[6], SOCKETS[7]]; for (const [s, z] of [[a, 0.22], [b, 0.22]]) slab(s[0] + 0.15, s[1] + 0.1, s[2] - 0.15, s[3] - 0.1, 0.2, Z.po + SOCKET, Z.po + SOCKET + z, "pcb", usb, { density: 2 }); flex([[-24.0, -14.5, 1.4], [-24.0, -15.6, foldTop], [-24.0, -18.4, foldTop]], usb, 3.6, 7); flex([[-24.6, -18.4, foldTop + 0.12], [-24.6, -21.2, foldTop + 0.12]], usb, 3.6, 7); }
for (const x of [-29.95, -29.4, -28.9]) block(x, 57.4, DOCK_Z, x + 0.25, 63.6, DOCK_Z + 0.02, "copper", usb);

{
  const PZ = 0, SH = { x: 5.62, y0: 63.25, y1: H / 2 - 0.9 };
  for (const path of Q["us.shell"]) wall(path, 0.42, -1.25, 1.25, "steel", usb, { density: 0.55 });
  for (const [i, [x, y, r]] of Q["us.pins"].entries()) { disc(x, y, Math.min(0.36, r), i % 2 ? -1.6 : -1.75, 1.35, "steel", usb); disc(x, y, 0.5, DOCK_Z, DOCK_Z + 0.08, "solder", usb); }
  for (const e of [-1, 1]) block(e * 5.55, 69.9, -0.95, e * 8.95, 70.2, 1.35, "steel", usb, { density: 0.7 });
  slab(-30.6, 66.2, -28.75, 67.5, 0.1, 0.18, 0.3, "nickel", usb, { density: 0.8 }); block(-28.95, 66.2, DOCK_Z, -28.8, 67.4, 0.3, "nickel", usb, { density: 0.5 });
  slab(5.1, 64.75, 5.5, 65.45, 0.12, -1.0, 1.0, "steel", usb, { density: 0.7 });
  slab(-SH.x, 64.0, SH.x, 71.2, 0.5, -1.62, -1.34, "plastic", usb, { density: 1.7 }); slab(-SH.x, 64.0, SH.x, 71.2, 0.5, 1.34, 1.62, "plastic", usb, { density: 1.7 });
  slab(-3.55, 63.1, 3.5, 67.0, 0.2, -1.1, 1.1, "nylon", usb, { density: 1.7 });
  const sleeve = rect(-4.47, -1.57, 4.47, 1.57, 1.5).map(([x, z]) => [x, z]);
  add(p.strip(loop(sleeve).map(([x, z]) => [x, 71.0, z]), "y", 6.2, 0.22, "steel", { density: 0.5 }), usb);
  slab(-3.34, 67.4, 3.34, 73.9, 0.3, -0.35, 0.35, "nylon", usb, { density: 1.8 }); slab(-2.95, 68.3, 2.95, 73.6, 0.2, -0.06, 0.06, "steel", usb, { density: 1 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) { const x = -2.75 + i * 0.5; block(x - 0.12, s > 0 ? 63.35 : 64.35, s * 0.22, x + 0.12, 73.2, s * 0.36, "brass", usb, { density: i % 3 ? 0.55 : 0.9 }); block(x - 0.13, s > 0 ? 63.1 : 64.15, DOCK_Z, x + 0.13, s > 0 ? 63.35 : 64.4, s * 0.36, "brass", usb, { density: 0.45 }); block(x - 0.14, s > 0 ? 63.35 : 64.6, -0.2, x + 0.14, s > 0 ? 63.8 : 65.1, 0.3, "brass", usb, { density: 0.3 }); }
    slab(s * 4.25 - 0.45, 67.05, s * 4.25 + 0.4, 67.6, 0.1, -1.34, 1.34, "steel", usb, { density: 0.07 });
    slab(s * 5.45 - 0.17, 70.35, s * 5.45 + 0.17, 71.1, 0.1, -1.34, 1.34, "steel", usb, { density: 0.16 });
    wall([[s * 5.0, 68.2], [s * 4.75, 69.2], [s * 4.45, 70.4], [s * 4.35, 71.6]], 0.12, -0.6, 0.6, "steel", usb, { density: 0.3 });
    for (const [y, d] of [[68.5, 0.55], [69.78, 0.5]]) add(p.tube([s * 6.95, y, 0], "y", 0.95, 0.5, 0.26, "steel", { density: d }), usb);
    block(s * 6.95 - 0.95, 67.2, -1.0, s * 6.95 + 0.95, 69.2, -0.75, "steel", usb, { density: 0.9 }); block(s * 6.95 - 0.95, 67.2, 0.75, s * 6.95 + 0.95, 69.2, 1.0, "steel", usb, { density: 0.9 });
    block(s > 0 ? SH.x : -6.1, 67.4, -0.2, s > 0 ? 6.1 : -SH.x, 69.0, 0.2, "steel", usb, { density: 0.5 });
  }
  slab(-3.45, 65.4, 3.45, 65.78, 0.1, -0.7, 0.7, "steel", usb, { density: 0.11 });
  for (const [a, b] of [[-3.4, -1.95], [-0.9, 1.1], [2.1, 3.5]]) { slab(a, 66.55, b, 66.95, 0.1, -0.7, 0.7, "steel", usb, { density: 0.12 }); slab(a, 62.25, b, 62.62, 0.1, DOCK_Z, DOCK_Z + 0.55, "steel", usb, { density: 0.35 }); }
  slab(...box2(Q["us.nut"][0]), 0.2, -0.8, 0.9, "steel", usb, { density: 0.85 }); slab(9.75, 70.85, 10.1, 71.6, 0.1, -0.7, 0.7, "steel", usb, { density: 0.35 });
  wall([[-10.2, 67.4], [-10.1, 68.6], [-9.5, 69.4], [-9.35, 70.4], [-9.5, 71.6]], 0.14, -1.0, 0.8, "steel", usb, { density: 0.3 });
  const u = box2(Q["usm.can"][0]); wall(loop(rect(...u, 0.2)), 0.22, -1.0, 1.0, "steel", usb, { density: 0.24 }); for (const z of [-1.0, 0.9]) slab(...u, 0.2, z, z + 0.1, "steel", usb, { density: 0.6 }); slab(u[0] + 0.5, u[1] + 0.4, u[2] - 0.5, u[1] + 0.8, 0.05, -0.6, 0.6, "silicon", usb);
  slab(-11.85, 67.35, -10.75, 68.55, 0.15, -1.0, 0.9, "steel", usb, { density: 0.3 }); slab(-12.75, 68.25, -11.85, 68.55, 0.05, -1.0, 0.4, "steel", usb, { density: 0.2 }); block(-14.0, 69.55, -1.3, -9.9, 69.8, 1.3, "pcb", usb); block(-12.4, 68.6, -1.2, -10.4, 69.55, -1.0, "pcb", usb, { density: 1.4 });
}

const GL = backGlass, WINDOW = inset(BODY.window, 0.08), MZ = Z.windowF;
plate(WINDOW, Z.windowB, Z.windowF, "glass", GL);
plate([inset(BODY.window, 0.2), inset(BODY.window, 1.35)], Z.windowF, Z.ledge, "plastic", backAdhesive);
plate([circle(...MAG, 27.2, 72), circle(...MAG, 23.2, 72)], MZ, MZ + 0.06, "plastic", GL, { density: 1.2 });
const magnet = (a, b, d = 1) => (COUNT.magnets++, M).add(p.cone([MAG[0], MAG[1], (MZ + 0.06 + Z.magnetF) / 2], "z", [26.49, 26.49], Z.magnetF - MZ - 0.06, "magnet", { inner: 23.69, arc: [a, b], density: d }), GL);
for (let i = 0; i < 16; i++) magnet(-32.3 + i * 17.74 + 0.12, -32.3 + (i + 1) * 17.74 - 0.12, 0.9);
magnet(-89.75, -72.6, 0.9); magnet(-72.4, -54.75, 0.9);
for (const [y0, y1] of [[BAR_BOX[1], 40.45], [40.6, 46.75], [46.9, BAR_BOX[3]]]) slab(BAR_BOX[0], y0, BAR_BOX[2], y1, 0.15, MZ + 0.06, Z.magnetF, "magnet", GL, { density: 0.9 });
plate([circle(...MAG, 23.0, 64), circle(...MAG, 3.2, 32)], Z.magnetF - 0.14, Z.magnetF - 0.02, "ferrite", GL, { density: 0.8 });
ring(...MAG, 21.0, 9.75, MZ + 0.12, MZ + 0.4, "copper", GL, { density: 0.38 });
plate([circle(...MAG, 8.35, 48), circle(...MAG, 4.05, 32)], MZ + 0.12, MZ + 0.3, "copper", GL, { density: 0.24 });
for (const d of [-0.34, 0.34]) wall([[4.75 + d * 0.65, -6.7 + d * 0.75], [12.35 + d * 0.65, -13.1 + d * 0.75]], 0.42, MZ + 0.4, MZ + 0.5, "copper", GL, { density: 0.9 });
{
  const LEAD = round([[11.7, -14.6], [15.5, -14.8], [16.3, -16.2], [17.9, -16.3], [18.3, -15.0], [21.6, -15.4], [23.2, -14.9], [23.0, -13.6], [19.4, -10.4], [18.0, -10.6], [15.2, -13.2], [13.4, -11.6], [11.7, -11.6]], 0.4), LZ0 = MZ + 0.5;
  plate(LEAD, LZ0, LZ0 + 0.12, "pcb", GL, { density: 1.6 }); plate(LEAD, LZ0 + 0.12, LZ0 + 0.14, "copper", GL, { density: 0.5 });
  wall([[14.6, -14.4], [18.4, -10.95]], 0.26, LZ0 + 0.14, LZ0 + 0.2, "copper", GL, { density: 0.7 }); wall([[18.9, -10.95], [21.8, -13.9]], 0.6, LZ0 + 0.14, LZ0 + 0.2, "copper", GL, { density: 0.9 });
  tilted(17.35, -15.25, LZ0 + 0.14, LZ0 + 0.5, 0.65, 1.15, 25, "brass", GL, { density: 0.6 }); disc(18.75, -13.6, 0.58, LZ0 + 0.14, LZ0 + 0.65, "steel", GL); disc(22.35, -14.35, 0.72, LZ0 + 0.14, LZ0 + 0.55, "brass", GL, { density: 0.7 }); add(p.cone([18.3, -18.4, Z.ro - 0.5], "z", [0.75, 0.75], 0.5, "steel", { inner: 0.3, arc: [-80, 90] }), backCowling); add(p.cone([22.35, -14.35, LZ0 + 0.35], "z", [0.72, 0.72], 0.5, "steel", { inner: 0.42, arc: [-100, 60] }), GL);
  const s = BACK_SOCKETS[1], sy = (s[1] + s[3]) / 2, sx = (s[0] + s[2]) / 2;
  flex([[sx, -14.6, LZ0 + 0.2], [sx, -16.6, LZ0 + 0.2], [sx, -18.6, Z.ro - 0.7], [sx, sy + 0.9, Z.ro - 0.7]], GL, 3.0, 6);
  slab(s[0] + 0.1, s[1] + 0.1, s[2] - 0.1, s[3] - 0.1, 0.2, Z.ro - 0.67, Z.ro - 0.45, "pcb", GL, { density: 2 });
}
{
  const c = round([[15.1, -20.7], [17.9, -20.7], [17.9, -24.1], [19.2, -24.1], [19.2, -25.8], [20.4, -25.8], [20.4, -24.1], [22.4, -24.1], [22.4, -18.2], [15.1, -18.2]], 0.3), z = Z.ro - 0.98;
  plate([c, circle(16.4, -19.4, 0.46, 20)], z - 0.15, z, "steel", backCowling, { density: 0.7 }); screw(16.4, -19.4, z - 0.15, 1.0, backCowling, { headR: 0.75, headH: 0.18, axis: UP });
  wall([[22.32, -23.8], [22.32, -18.5]], 0.15, z, Z.ro - 0.05, "steel", backCowling, { density: 0.7 }); wall([[19.3, -25.72], [20.3, -25.72]], 0.15, z, Z.ro - 0.05, "steel", backCowling, { density: 0.7 });
}
{
  const [x0, y0, x1, y1] = BACK_SOCKETS[0], z = Z.ro - 0.98, c = round([[x0 - 0.3, y0 - 0.5], [-5.4, y0 - 0.5], [-5.2, -38.9], [-7.1, -38.9], [-7.1, -36.8], [-5.2, -36.8], [-4.4, y1 + 0.35], [x1 + 0.3, y1 + 0.35], [x1 + 0.3, y0 - 0.5]], 0.2);
  slab(x0 + 0.1, y0 + 0.1, x1 - 0.1, y1 - 0.1, 0.2, Z.ro - 0.67, Z.ro - 0.45, "pcb", mmwave, { density: 2 });
  const plateTop = rect(Math.min(x0 - 0.3, -7.1), y0 - 0.45, x1 + 0.3, y1 + 0.35, 0.4); plate([plateTop, circle(-6.12, -37.88, 0.46, 20)], z - 0.15, z, "steel", mmwave, { density: 0.6 }); screw(-6.12, -37.88, z - 0.15, 1.0, mmwave, { headR: 0.75, headH: 0.18, axis: UP });
}
const DF = Z.panel + 0.08;
plate([round([[-30.2, -29.8], [-10.4, -29.8], [-10.4, 41.7], [-15.2, 41.7], [-15.2, 56.0], [31.4, 56.0], [31.4, 60.5], [28.8, 64.3], [-25.6, 64.3], [-29.2, 61.6], [-30.9, 58.0], [-30.9, 44.0]], 0.8)], Z.panel + 0.04, Z.panel + 0.14, "pcb", display, { density: 1.1 });
for (let i = 0; i < 22; i++) block(-29.4 + i * 0.86, -24.5, Z.panel + 0.14, -29.4 + i * 0.86 + 0.5, 41.2, Z.panel + 0.16, "copper", display, { density: 0.7 });
for (let i = 0; i < 5; i++) block(-13.5, 57.0 + i * 1.4, Z.panel + 0.14, 30.0, 57.7 + i * 1.4, Z.panel + 0.16, "copper", display, { density: 0.7 });
plate(round([[-9.2, -57.4], [15.8, -57.4], [17.0, -55.6], [26.5, -54.8], [27.7, 53.0], [-8.0, 53.0], [-8.0, -30.8], [-27.0, -31.5], [-27.0, -41.2], [-9.4, -41.5]], 1.2), Z.panel + 0.06, Z.panel + 0.14, "carbon", display, { density: 1.6 });
for (const x of [2.7, 11.1]) for (let i = 0; i < 4; i++) for (const y of [57.2, 58.6]) slab(x + i * 1.4, y - 0.45, x + i * 1.4 + 0.9, y + 0.45, 0.4, Z.panel, Z.panel + 0.04, "brass", display);
plate(round([[-15.5, -60.1], [-18.0, -60.1], [-19.0, -61.5], [-19.3, -64.3], [-19.5, -66.9], [-23.7, -66.9], [-23.7, -68.7], [-25.5, -68.7], [-26.1, -67.5], [-26.1, -64.5], [-30.4, -64.5], [-30.8, -48.8], [-15.5, -48.8]], 0.4), Z.panel + 0.04, Z.panel + 0.14, "pcb", display, { density: 1.1 });
for (const [x, y, w, h] of [[-27.9, -68.3, 3.2, 1.6], [-27.9, -60.4, 2.9, 1.7], [-32.6, -41.9, 1.2, 2.4], [-11.0, -68.4, 1.2, 2.1], [23.5, -70.2, 3.0, 1.1], [32.4, -59.2, 1.5, 3.2]]) slab(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.5, Z.panel, Z.panel + 0.08, "brass", display);
flex([[-28.6, -50.2, DF], [-31.3, -50.0, DF], [-32.0, -48.6, DF], [-31.8, -40.0, DF], [-31.3, -37.0, DF], [-30.75, -36.45, DF], [-30.2, -36.4, 2.9], [-29.75, -36.4, foldTop + 0.12], [-27.4, -36.4, foldTop + 0.12]], display, 1.4, 6);
flex([[-27.0, -24.4, DF], [-26.4, -28.6, DF], [-23.0, -32.0, DF], [-21.2, -33.6, DF], [-20.95, -34.0, DF - 0.1], [-20.9, -34.35, foldTop + 0.5], [-20.9, -34.8, foldTop + 0.12], [-20.9, -36.4, foldTop + 0.12]], display, 5.4, 12);
slab(-29.9, -29.6, -24.2, -23.3, 0.4, Z.panel - 0.02, Z.panel + 0.04, "pcb", display);
for (const i of [2, 3]) { const [x0, y0, x1, y1] = SOCKETS[i]; slab(x0 + 0.1, y0 + 0.1, x1 - 0.1, y1 - 0.1, 0.2, Z.po + SOCKET, Z.po + SOCKET + 0.16, "pcb", display, { density: 2 }); }
{ slab(-33.0, 9.6, -32.7, 19.4, 0.05, 0.9, 3.5, "steel", display, { density: 0.5 }); slab(-33.0, 9.6, -31.4, 19.4, 0.1, 3.4, 3.55, "steel", display, { density: 0.6 }); for (const y of [-5.0, 42.0]) { for (const e of [-1.35, 1.35]) block(32.75, y + e - 0.25, 0.8, 32.95, y + e + 0.25, 3.5, "steel", display); block(32.75, y - 1.6, 0.6, 32.95, y + 1.6, 0.95, "steel", display); slab(31.6, y - 1.7, 32.95, y + 1.7, 0.1, 3.42, 3.55, "steel", display, { density: 0.6 }); } }
for (const x of [-4.4, 9.3]) { slab(x - 0.6, 69.0, x + 0.8, 70.3, 0.1, Z.panel - 0.02, Z.panel + 0.14, "steel", display); wall([[x, 69.6], [x + 2.2, 67.0], [x + 6.2, 65.8]], 0.14, 2.75, 3.2, "polyimide", display, { density: 2 }); }

plate(round([[-29.9, -38.2], [-29.9, -34.7], [-16.5, -34.7], [-16.5, -40.4], [-17.2, -40.4], [-20.1, -38.2]], 0.3), 2.86, 3.01, "steel", displayCowling, { density: 0.8 });
plate([round([[-20.0, -43.8], [-15.6, -43.8], [-15.6, -40.4], [-20.0, -40.4]], 0.4), circle(-16.7, -42.6, 0.46, 20)], 2.72, 2.87, "steel", displayCowling, { density: 0.8 }); block(-17.2, -40.9, 2.72, -16.0, -40.3, 3.01, "steel", displayCowling, { density: 0.8 });
screw(-16.7, -42.6, 2.87, 1.4, displayCowling, { headR: 0.85, headH: 0.18 });
cover(round([[-27.3, -23.9], [-17.2, -23.9], [-17.2, -19.6], [-10.7, -19.6], [-10.7, -14.8], [-17.4, -14.8], [-18.0, -15.9], [-20.3, -16.0], [-20.3, -19.0], [-27.3, -19.0]], 0.35), [circle(-18.8, -17.58, 0.46, 20)], Z.po + 0.05, COVER_Z, batteryCowling, [[[-27.2, -23.6], [-27.2, -19.3]], [[-27.0, -23.82], [-17.5, -23.82]]]);
screw(-18.8, -17.58, COVER_Z, 1.3, batteryCowling, { headR: 0.8, headH: 0.12 });
cover(round([[-29.5, -34.2], [-27.4, -34.2], [-27.2, -33.6], [-22.4, -33.6], [-22.2, -26.7], [-25.2, -26.2], [-25.5, -28.0], [-29.5, -28.0]], 0.35), [circle(-28.46, -33.27, 0.46, 20)], Z.po + 0.05, COVER_Z, boardCowling, [[[-22.32, -33.3], [-22.3, -27.0]], [[-25.0, -26.3], [-22.6, -26.75]]]);
screw(-28.46, -33.27, COVER_Z, 1.0, boardCowling, { headR: 0.8, headH: 0.12 });
for (const [i, w] of [[4, 1.8], [5, 1.4], [12, 1.4]]) { const [x0, y0, x1, y1] = SOCKETS[i]; slab(x0 + 0.12, y0 + 0.12, x1 - 0.12, y1 - 0.12, 0.2, Z.po + SOCKET, Z.po + SOCKET + 0.14, "pcb", boardCowling, { density: 2 }); }
flex([[-23.8, -30.6, foldTop + 0.06], [-25.8, -30.6, foldTop + 0.06], [-27.0, -30.6, foldTop + 0.18], [-28.4, -30.6, foldTop + 0.18], [-29.7, -30.6, foldTop + 0.05], [-30.7, -30.6, 1.6]], boardCowling, 2.2, 6);
flex([[28.4, -23.7, foldTop + 0.06], [29.9, -23.7, foldTop + 0.06], [30.6, -23.7, 2.1], [31.15, -23.7, 1.6]], boardCowling, 2.4, 6);
wall([[-30.85, -46.6], [-30.85, -15.6]], 0.3, -1.5, 1.5, "copper", enclosure, { density: 0.1 });
wall([[31.2, -26.4], [31.2, -14.0]], 0.12, -1.5, 1.5, "copper", enclosure, { density: 0.35});

const bit = (x, y, w, h, a, z0, z1, part, density = 0.5, material = "steel") => (Math.max(w, h) / Math.min(w, h) < 1.25 && w < 0.9 && a % 90 !== 0 ? add(p.cyl([x, y, (z0 + z1) / 2], "z", (w + h) / 4, Math.abs(z1 - z0), material, { density }), part) : a % 90 === 0 ? slab(x - (a % 180 ? h : w) / 2, y - (a % 180 ? w : h) / 2, x + (a % 180 ? h : w) / 2, y + (a % 180 ? w : h) / 2, Math.min(0.14, Math.min(w, h) * 0.3), z0, z1, material, part, { density }) : tilted(x, y, z0, z1, w, h, a, material, part, { density }));
for (const [x, y, w, h, tone] of [[-5.52, 60.31, 0.46, 1.04, 20], [-3.77, 60.31, 0.6, 1.0, 20], [-2.21, 59.71, 0.75, 1.0, 40], [-0.6, 60.31, 0.7, 1.0, 20], [0.9, 59.71, 0.8, 1.04, 40], [-5.33, 61.4, 0.5, 1.0, 5]]) passive(x, y, w, h, 90, tone, DOCK_Z, 1, usb);
for (const [x, y, w, h] of [[1.75, 61.31, 0.42, 0.72], [2.35, 58.44, 0.5, 1.8], [-10.2, 61.9, 0.6, 1.1], [-12.46, 66.0, 0.5, 0.58], [-7.75, 62.35, 0.3, 0.5]]) passive(x, y, w, h, 0, 20, DOCK_Z, 1, usb);
for (const [x, y, w, h, a, top, d] of [[-8.79, 59.21, 0.95, 1.15, 0, 1.2, 1], [-10.36, 65.12, 1.45, 1.7, 0, 0.35, 0.9], [-9.67, 64.12, 0.25, 0.45, 90, 0.5, 0.6], [-10.45, 66.4, 0.5, 0.5, 45, 0.4, 0.7], [4.7, 61.35, 0.9, 1.5, 90, 0.3, 0.3]]) bit(x, y, w, h, a, DOCK_Z, DOCK_Z + top, usb, d);
for (const [x, y, w, h, a, z0, z1, d] of [[-29.12, 58.31, 0.75, 0.9, 90, -1.45, 1.5, 0.12], [-28.6, 59.5, 0.33, 0.46, 90, -1.45, 1.5, 0.12], [-27.08, 62.19, 0.33, 0.6, 0, -1.45, 1.5, 0.3], [-29.4, 63.56, 0.73, 1.0, 0, -1.45, 1.5, 0.26], [-28.42, 62.5, 0.4, 1.3, 0, -1.45, 1.5, 0.05], [-23.24, 66.5, 0.73, 1.0, 90, -1.45, 1.5, 0.16], [-27.98, 68.32, 0.95, 1.05, -51, -1.45, 1.5, 0.45], [-25.93, 67.49, 0.54, 0.57, 45, -1.45, 1.5, 0.2], [-26.06, 66.85, 0.46, 0.62, 90, -1.45, 1.5, 0.28], [-24.85, 64.04, 0.62, 1.08, 0, -1.45, 1.5, 0.08], [-24.24, 65.28, 0.5, 0.6, -66, -1.45, 1.5, 0.08], [-27.02, 66.71, 0.88, 1.8, 0, -1.45, 1.5, 0.08], [-23.9, 63.6, 0.62, 1.2, -45, -1.45, -0.7, 0.3], [-19.3, 49.92, 0.44, 0.67, 0, -1.45, 1.5, 0.26], [-19.04, 51.88, 0.25, 0.33, 0, -1.45, 1.5, 0.12], [-20.71, 52.42, 0.25, 0.25, 90, -1.45, 1.5, 0.14], [-19.04, 49.04, 0.25, 0.33, 0, -1.45, 1.5, 0.08], [-19.04, 50.95, 0.22, 0.8, 0, -1.45, 1.5, 0.08], [-24.6, 49.92, 1.42, 1.83, 0, -1.45, -1.1, 0.6], [-24.05, 51.43, 0.38, 0.71, -67, -1.45, -1.0, 0.7], [-25.8, 51.45, 0.33, 0.67, 40, -1.45, -1.0, 0.6]]) bit(x, y, w, h, a, z0, z1, bottomSpeaker, d);
for (const [x, y, w, h, a, d] of [[28.79, 65.44, 0.37, 0.54, 45, 0.9], [29.27, 57.65, 0.54, 1.21, 0, 0.7], [27.73, 59.35, 0.29, 0.46, 0, 0.7], [29.56, 62.23, 0.54, 1.54, 0, 0.45], [28.08, 66.17, 0.5, 0.75, 0, 0.3]]) bit(x, y, w, h, a, 0.2, 0.62, usb, d);
for (const [x, y, w, h, a, d] of [[27.0, 64.35, 0.29, 0.46, 90, 0.9], [26.7, 65.21, 0.57, 0.88, 14, 0.6]]) bit(x, y, w, h, a, 1.2, 1.6, taptic, d);
for (const [x, y, w, h, a, d] of [[13.75, 68.4, 0.31, 0.75, 56, 0.2], [14.81, 68.45, 0.32, 0.77, 63, 0.16], [15.58, 68.5, 0.33, 0.67, 0, 0.18], [16.4, 68.55, 0.6, 0.88, 90, 0.12]]) bit(x, y, w, h, a, -0.8, 0.8, mainMic, d);
wall([[13.9, 70.12], [14.3, 69.9], [15.2, 69.95], [16.3, 70.04], [17.6, 69.75]], 0.12, -0.9, 0.9, "polyimide", mainMic, { density: 2 }); slab(16.17, 69.88, 16.9, 70.2, 0.05, -0.6, 0.6, "steel", mainMic, { density: 0.22 });
for (const [x, y, w, h, a, d] of [[-17.0, -68.19, 0.38, 0.58, 90, 0.7], [-18.8, -67.84, 0.32, 0.37, 18, 0.35], [-17.5, -65.4, 0.75, 1.5, 0, 0.35], [-14.39, -63.75, 0.44, 0.54, 72, 0.2], [-12.02, -63.77, 0.39, 0.44, 22, 0.2]]) bit(x, y, w, h, a, 2.7, 3.12, display, d);
for (const [x, y, w, h, a, z, d] of [[-28.04, -63.44, 0.29, 0.5, 90, 0.5, 0.7], [-28.23, -62.42, 0.21, 0.25, 0, 0.5, 0.4], [-29.12, -59.12, 0.3, 1.02, 0, 0.5, 0.3], [-29.6, -61.12, 0.42, 1.0, 0, 0.5, 0.3], [-29.25, -52.4, 0.5, 0.83, 90, 0.8, 0.35], [-26.8, -52.4, 0.5, 0.92, 90, 0.8, 0.3], [-18.75, -48.95, 0.42, 0.71, 0, 0.5, 0.9], [-16.56, -50.46, 0.21, 0.58, 0, 0.9, 0.6], [-19.75, -52.0, 0.5, 0.9, 90, 0.4, 0.3]]) bit(x, y, w, h, a, -4.02, -4.02 + z, FL, d);
for (const [x, y, w, h, a] of [[-19.44, -46.7, 0.36, 1.17, 0], [-18.75, -47.79, 0.36, 1.11, 58], [-17.23, -48.38, 0.4, 1.2, 90]]) { bit(x, y, w, h, a, 1.65, 1.78, topSpeaker, 0.7, "nickel"); for (const e of [-0.32, 0.32]) bit(x - Math.sin(a * DEG) * e, y + Math.cos(a * DEG) * e, 0.3, 0.34, a, 1.5, 1.65, topSpeaker, 0.8, "solder"); }
plate(round([[-19.7, -47.5], [-18.9, -48.4], [-16.5, -48.7], [-16.5, -48.0], [-18.0, -47.6], [-19.0, -46.8], [-19.2, -46.0], [-19.7, -46.0]], 0.15), 1.78, 1.9, "nickel", topSpeaker, { density: 0.2 });
wall([[30.75, -61.3], [30.62, -57.6], [30.6, -54.6]], 0.16, -2.6, 1.2, "polyimide", enclosure, { density: 3 }); block(30.5, -61.3, -5.95, 30.9, -60.3, -2.4, "aluminium", enclosure);
for (const [x, y, w, h, a, z0, z1, d] of [[30.52, -60.79, 0.3, 0.83, 0, -1.0, 0.8, 0.9], [30.46, -58.5, 0.21, 1.33, 0, -1.0, 0.8, 0.5], [30.05, -55.65, 0.9, 2.6, 0, 0.5, 0.75, 0.8], [30.05, -56.56, 0.5, 0.79, 0, -1.2, 0.5, 0.3], [30.4, -55.27, 0.32, 0.34, 27, -1.2, 0.5, 0.7]]) bit(x, y, w, h, a, z0, z1, enclosure, d);
bit(33.4, -50.69, 0.38, 1.46, 0, -0.8, 0.8, enclosure, 0.3); bit(32.17, -52.42, 0.46, 0.5, 18, -5.95, -5.3, enclosure, 0.6); bit(-30.77, 32.71, 0.4, 0.97, 0, -1.6, -0.6, usb, 0.4);
bit(13.69, -65.7, 0.38, 0.79, 0, SINK_Z, SINK_Z + 0.6, enclosure, 0.6); bit(14.2, -67.35, 0.5, 1.48, 0, SINK_Z, SINK_Z + 0.7, enclosure, 0.45); bit(19.31, -69.29, 0.38, 0.5, 0, -5.95, -5.2, enclosure, 0.7); bit(25.9, -70.19, 0.54, 0.79, 0, 2.4, 2.7, display, 0.6); bit(27.31, -70.3, 0.65, 1.2, 0, 2.6, 2.75, display, 0.5);

const skinAt = (x, y) => {
  const f = FIELDS.findIndex(([a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h), [a, b, w, h] = FIELDS[f], N = GRID[f], u = ((x - a) / w) * N - 0.5, v = ((y - b) / h) * N - 0.5, i = Math.floor(u), j = Math.floor(v);
  const four = (t) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6], p4 = four(u - i), q4 = four(v - j), at = (k) => Math.max(0, Math.min(N - 1, k));
  return q4.reduce((sum, q, n) => sum + q * p4.reduce((row, p1, m) => row + p1 * SKINS[f].back[at(j - 1 + n) * N + at(i - 1 + m)], 0), 0);
};
const CUTS = { "V-V": [TELE[0], [0.8, 2, 3, 4, 4.6, 20, 43.4, 44, 45, 46, 47.5]], "S-S": [MAIN[0], [0.8, 2, 3, 4, 4.6, 43.4, 44, 45, 46, 47.5]], "T-T": [FLASH[0], [0.8, 2, 3, 4, 4.6, 43.4, 44, 45, 46, 47.5]] }, ACROSS = { "P-P": [7.99, [-33.66, -32.4, -31.13, -29.87, 29.89, 31.15, 32.42, 33.68]], "R-R": [10.85, [-34.59, -33.54, -32.48, -31.43, 31.43, 32.48, 33.54, 34.59]] };
for (const [name, [x, list]] of Object.entries(CUTS)) for (const t of list) M.mark(`cut.${name}.${t}`, HALF - skinAt(x, t - H / 2));
for (const [name, [t, list]] of Object.entries(ACROSS)) for (const x of list) M.mark(`cut.${name}.${x}`, HALF - skinAt(x, t - H / 2));
M.mark("count.screws", COUNT.screws); M.mark("count.magnets", COUNT.magnets); M.mark("port.holes", HOLES_X); M.mark("port.opening", OPENING); M.mark("port.screws", PORT_SCREWS); { const [x0, y0, x1, y1] = box2(OUTLINE); M.mark("outline", { min: [x0, y0, -HALF], max: [x1, y1, HALF] }); } M.mark("count.chamberPosts", COUNT.posts); M.mark("count.joints", BOARD.joints.length); M.mark("count.boardParts", Object.values(BOARD.faces).reduce((n, f) => n + f.parts.length, 0)); M.mark("count.chips", Object.values(BOARD.faces).reduce((n, f) => n + f.chips.length, 0)); M.mark("count.sockets", SOCKETS.length + BACK_SOCKETS.length);

M.mirror("z");
const EXPLODE = M.explode(["display", "battery-audio", "cameras", "logic-board", "flash-lidar", "back-glass", "enclosure"], {}, { yaw: 1.06, pitch: -0.16 });
const INVENTORY = { of: "Apple's exploded view (repair manual 124248)", parts: ["Display", "Display adhesive", "Display connector cowling", "Battery connector cowling", "Battery", "Top speaker", "Top speaker grille", "Bottom speaker", "Camera connector cowling", "Taptic Engine", "Camera", "Front camera connector cowling", "Main microphone", "Front camera", "Logic board connector cowling", "Logic board", "USB-C connector", "Enclosure", "Back glass adhesive", "Back glass connector cowling", "Back glass"], extras: ["flash", "lidar", "mmwave-antenna"] };
const prims = M.prims, views = ["bottom", "top", "edge"];
const LENS_FACE = M.seen([...MAIN, Z.lens]), SCREEN = M.seen([...MAIN, Z.glass]), AT_MAIN = M.seen([...MAIN, 0]), AT_FLASH = M.seen([FLASH[0], MAIN[1], 0]);
const HANDED = [
  { view: "bottom", what: "the main camera", a: AT_MAIN, b: AT_FLASH, side: "left", near: { what: "the camera's glass", at: LENS_FACE, than: SCREEN, behind: "the display" }, source: "Apple's back render: the cameras at the top left, the flash and LiDAR at the right" },
  { view: "top", what: "the main camera", a: AT_MAIN, b: AT_FLASH, side: "right", near: { what: "the display", at: SCREEN, than: LENS_FACE, behind: "the camera's glass" }, source: "Apple's Internal View, from the front: the cameras at the top right" },
  { view: "edge", symmetric: "edge-on, both rails project onto each other; the picture is the phone seen from either rail" },
];
const SOURCES = [
  { label: "Apple, iPhone 17 Pro dimensional drawing, for the outside: the outline, the rounded edges, five sections through the camera plateau, the lens rings, the buttons and every hole", url: "https://developer.apple.com/download/files/accessories/dimensional-drawings/iphone-17-pro.pdf" },
  { label: "iFixit and Lumafield, CT scan of an iPhone 17 Pro in two depth layers and at an angle, for the places, shapes and heights of the parts inside, with the teardown's pictures of the tray, the vapor chamber and the empty body", url: "https://www.ifixit.com/News/113388/iphone-17-pro-teardown" },
  { label: "Apple, iPhone 17 Pro repair manual, for the names of the 21 parts and their order", url: "https://support.apple.com/en-us/124248" },
  { label: "Apple, iPhone 17 Pro battery repair article, for the 14 tray screws of the eSIM model", url: "https://support.apple.com/en-us/123367" },
  { label: "iFixit, iPhone 17 Pro chip ID, for the four board photographs and the names of the chips", url: "https://www.ifixit.com/Teardown/iPhone+17+Pro+Chip+ID/196117" },
  { label: "iFixit, logic board guide, for the plugs, the cables, the connector covers and the camera screws", url: "https://www.ifixit.com/Guide/iPhone+17+Pro+Logic+Board+Replacement/207488" },
  { label: "iFixit, battery guide, for the lengths of the tray screws and the stack", url: "https://www.ifixit.com/Guide/iPhone+17+Pro+Battery+Replacement/199458" },
  { label: "iFixit, USB-C port guide, for the speaker, the Taptic Engine, the antenna cable and the port", url: "https://www.ifixit.com/Guide/iPhone+17+Pro+USB-C+Port+Assembly+Replacement/207498" },
  { label: "iFixit, screen guide, for the back of the screen, its clips and its two cables", url: "https://www.ifixit.com/Guide/iPhone+17+Pro+Screen+Replacement/199459" },
  { label: "iFixit, back glass guide, for the charging coil, its cable and the adhesive", url: "https://www.ifixit.com/Guide/iPhone+17+Pro+Back+Glass+Replacement/199457" },
  { label: "Apple, iPhone 17 Pro tech specs, for the weight of 206 g", url: "https://support.apple.com/en-us/125090" },
  { label: "Apple press pictures, solved as cameras to check the outline", url: "https://www.apple.com/newsroom/2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/" },
  { label: "REWA, iPhone 17 Pro teardown, for the screwed tray behind the screen", url: "https://rewa.tech/iphone-17-pro-teardown/" },
];
const file2 = (name) => { try { return read(name); } catch { return null; } };
const LEDGER = file2("ledger.json"), OUTLINES = file2("outline.json");
const MECHANICS = { chains: [
  { name: "haptics", parts: ["taptic-engine", "enclosure"] }, { name: "board", parts: ["logic-board", "enclosure"] }, { name: "cameras", parts: ["camera", "enclosure"] }, { name: "battery on its tray", parts: ["battery", "enclosure"] }, { name: "port", parts: ["usb-c-connector", "enclosure"] }, { name: "charging coil to the board", parts: ["back-glass", "logic-board"] }, { name: "screen to the board", parts: ["display", "logic-board"] },
] };
if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the three cameras", part: "camera", of: ["camera"], view: "bottom" }, { what: "the battery", part: "battery", of: ["battery"], view: "bottom" }],
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  mechanics: MECHANICS, wiring: { none: "no round wires: the CT and Apple's parts list show only flex cables, press connectors and spring contacts, and those are drawn from end to end" },
  view: views, handed: HANDED, kv: KV, allow: { "display-adhesive": true, "back-glass-adhesive": true }, outside: ["back-glass", "back-glass-adhesive", "display", "display-adhesive"],
  size: [W, H, HALF - Z.lens], sources: SOURCES, maxEmpty: 0.3, parts: M.parts, inventory: INVENTORY, explode: EXPLODE, ledger: LEDGER, marks: M.marks, mirror: M.mirrored, ...(OUTLINES ? { silhouette: OUTLINES } : {}),
  tone: { views: ["bottom", "top"], even: TUNE.even ?? 0, emptiest: 0.14, reason: "beside the lower right corner of the board the floor of the body is cut away for the charging cable; both layers of the real scan are as black there as the figure. The limit was 0.18 while the check still counted a wall across the open front, which the picture never had" },
  mass: { groups: [{ name: "the whole phone", not: [], grams: 206 }], within: 0.2 },
});
const fits = k.fitViews(prims.filter((q) => ["enclosure", "display"].includes(q.part)), views, WIDTH, HEIGHT, 14);
const bare = prims.map(({ label, ...q }) => q), SKIN = bare.flatMap((q, i) => (q.kind === "shell" ? [i] : []));
const LIGHT = bare.map((q) => (q.kind === "shell" ? { ...q, faces: { ...q.faces, surface: { ...q.faces.surface, top: 0, bottom: 0 } } } : q));
const maker = bodySurfaces.toString().replace(/\n\s*/g, " ");
const PACKED = `((list) => { const make = ${maker}, body = ${JSON.stringify(BODY)}; ${JSON.stringify(SKIN)}.forEach((at) => { const s = list[at].faces.surface, made = make(body, { n: s.n, box: s.box, thick: ${T} }); s.top = made.back.map((v) => -v); s.bottom = made.face.map((v) => -v); }); return list; })(${k.packPrims(LIGHT)})`;
const label = "An X-ray of an iPhone 17 Pro seen from the back. The aluminium body is a faint outline with bright rails. At the top left are the ultra-wide and main cameras and beside them the telephoto, each with a bright lens ring and bright magnets. At the top right are the speaker, the flash and the LiDAR scanner. Under the cameras lies the logic board with its chips, coils and small parts. The battery fills the middle, with the vapor chamber and its rows of posts in front of it and the MagSafe ring, the alignment bar and the charging coil behind it. At the bottom are the Taptic Engine, the USB-C port, the microphones and the second speaker. Tap to take it apart.";
const small = (q) => q.kind === "box" && Math.max(...q.size) < 1.6 || q.kind === "sphere" || q.kind === "array" || ((q.kind === "cyl" || q.kind === "tube" || q.kind === "cone") && Math.max(q.r, q.length) < 0.8);
const initial = k.render(prims.filter((q) => !small(q)), { view: views[0], kv: KV, fit: fits[views[0]] });
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${PACKED};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  riso: { paper: "sky", parts: ["camera"] },
  fig: "Fig 6",
  title: "iPhone 17 Pro",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  caption: "An iPhone 17 Pro, the eSIM model, seen from the back. The outside follows Apple's own drawing. The outline, the rounded edges, the camera plateau, the lens rings, the buttons and the holes are within 0.1 mm of it. The inside is traced from a CT scan of a real one, published by iFixit and Lumafield in two layers. Laid over that scan, the figure agrees with both layers in about 85 of every 100 squares. The rest is mostly parts that only one layer of the scan shows. The screws, magnets, cameras, speakers and spring plates sit where the scan shows them, within about 0.3 mm. The two circuit boards come from iFixit's photographs of all four faces: 146 chips and coils, about 1,100 small parts and 401 solder posts. Heights are less certain. They were read from the same scan at an angle, to about half a millimetre. Some things are estimates: the thickness of thin sheets, the layers in the battery and the screen, the lenses inside the cameras, the inside of the Taptic Engine, and the glue. The scan shows no screws in the six posts that hold the connector covers, so those covers and their screws are drawn from the repair guides. The figure comes apart in the order of Apple's repair manual.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of an iPhone 17 Pro seen from the back: tap or press Space to take it apart, drag to turn it, arrow keys change the tube voltage" aria-valuemin="35" aria-valuemax="110" aria-valuenow="${KV}" aria-valuetext="${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, views, apart: true }),
});
const file = theme === "print" ? "iphone-17-pro-print.html" : "iphone-17-pro.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "iPhone 17 Pro, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${p.pieces(prims)} pieces · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
