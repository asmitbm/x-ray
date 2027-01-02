import * as p from "../../kit/parts.mjs";
import { RADIO, RX, RZ, RY, face } from "./place.mjs";
import { plateY, rounded, rect, disc, block, rodX, rodY, ringX, ringY, helix, pan, FRONT, arcThrough } from "./shapes.mjs";
import { dryCell, joint } from "./bits.mjs";

export const WIDE = RADIO.x1 - RADIO.x0, TALL = RADIO.z1 - RADIO.z0, DEEP = RADIO.y1 - RADIO.y0, WALL = RADIO.wall;
export const GRILLE = { a: 41.3, b: 42.8, pitch: 5.52, hole: 1.4, rings: [1, 6, 12, 20, 24, 32, 36], turn: [0, 30, 30, 18, 15, 11.25, 10] };
export const WINDOW = { a0: 116.3, a1: 138.2, b0: 38.0, b1: 49.4 };
export const SEAM = 7.5;
export const BOARD = { d0: 13.5, d1: 15.0, bar: [4.0, 145.25, 3.5, 22.5], body: [16.3, 132.9, 22.5, 79.5], magnet: [24.25, 58.25, 32.2, 59.3], notch: [82.95, 114.45, 6.0] };
export const SUB = { a0: 18.6, a1: 60.6, b0: 14.6, b1: 48.2, d0: 26.8, d1: 28.3, screws: [[45.0, 44.0], [30.7, 26.9]], pads: [[52.0, 29.0], [52.3, 43.4]] };
export const GANG = { a: 103.95, b: 42.0, box: [82.65, 120.45, 25.7, 58.0], top: 27.0 };
export const DISC = { r: 24.5, d0: 3.0, d1: 3.8 };
export const ROD = { r: 4.0, a0: 4.6, a1: 144.6, b: 9.2, d: 29.4 };
export const CELLS = { r: 6.9, long: 50.5, a: [9.0, 140.2], d: [18.0, 31.9], b0: 27.6 };
export const BACK_HOLES = { a0: 47.9, pitch: 6.02, rows: [21.5, 26.1, 30.7], r: 0.8, count: 11 };
export const TIMER = { a: 39.5, b: 27.7 };
export const LOCK = { a: 75.25, b: 51.0 };
export const WHEELS = { volume: [14.6, 10.6], tuning: [136.9, 10.6], r: 10.0, d0: 2.8, d1: 5.8, pocket: 4.0, half: 8.8 };
export const KNOB = { a: 99.5, half: 3.1, travel: 3.0, d0: 9.2, d1: 12.8 };
export const PICKUP_JACK = { b: 69.5, d: 4.75 };
export const EAR = { a0: 2.3, a1: 7.9, b0: 7.2, b1: 16.4, tall: 5.6 };
export const POT = { r: 6.0, tall: 6.4 };
export const TAGS = [-11.8, -13.8], TAG_D = 13.0;
export const SCREWS = [[79.0, 24.5], [79.2, 57.6]], RESTS = [[131.0, 70.0], [24.0, 77.5]];

export const L = (px, py) => [149.45 - px / 10, py / 10 - 37.5];
export const pt = (a, b, d) => [RX(a), RY(d), RZ(b)];
export const sheet = (loops, d0, d1, material, extra) => plateY(face(loops), RY(d0), RY(d1), material, extra);
export const slab = (a0, a1, b0, b1, d0, d1, material, extra) => block(RX(a0), RX(a1), RY(d0), RY(d1), RZ(b0), RZ(b1), material, extra);
export const post = (a, b, r, d0, d1, material, extra) => rodY(RX(a), RZ(b), r, RY(d0), RY(d1), material, extra);
export const sleeve = (a, b, r, inner, d0, d1, material, extra) => ringY(RX(a), RZ(b), r, inner, RY(d0), RY(d1), material, extra);
export const round = (a, b, r, n = 16) => disc(a, b, r, n);

export function grilleHoles() {
  const out = [];
  GRILLE.rings.forEach((count, ring) => { for (let k = 0; k < count; k++) { const t = ((GRILLE.turn[ring] + (k * 360) / count) * Math.PI) / 180; out.push([GRILLE.a + ring * GRILLE.pitch * Math.cos(t), GRILLE.b - ring * GRILLE.pitch * Math.sin(t)]); } });
  return out;
}

export function radioCase({ M, part }) {
  const { front, rear, lens, cloth } = part, W = WALL, R = RADIO.corner;
  const outer = rounded(0, 0, WIDE, TALL, R, 6), inner = rounded(W, W, WIDE - W, TALL - W, Math.max(0.3, R - W), 6);
  const window = rounded(WINDOW.a0, WINDOW.b0, WINDOW.a1, WINDOW.b1, 0.5, 3);
  const pockets = [WHEELS.volume, WHEELS.tuning].map(([a]) => rect(a - WHEELS.half, -0.2, a + WHEELS.half, WHEELS.pocket));
  M.add(sheet([outer, ...grilleHoles().map(([a, b]) => round(a, b, GRILLE.hole, 12)), window], 0, W, "plastic"), front);
  M.add(sheet([outer, inner], W, WHEELS.d0 - 0.3, "plastic"), front);
  M.add(sheet([outer, inner, ...pockets], WHEELS.d0 - 0.3, SEAM, "plastic"), front);
  M.add(p.cyl([RX(W / 2), RY(PICKUP_JACK.d), RZ(PICKUP_JACK.b)], "x", 2.5, W + 0.2, "plastic", { density: -1 }), front);
  M.add(sheet([rounded(WINDOW.a0 - 1.4, WINDOW.b0 - 1.4, WINDOW.a1 + 1.4, WINDOW.b1 + 1.4, 0.6, 3), rounded(WINDOW.a0, WINDOW.b0, WINDOW.a1, WINDOW.b1, 0.5, 3)], W, W + 0.9, "plastic"), front);
  M.add(sheet(rounded(WINDOW.a0 + 0.05, WINDOW.b0 + 0.05, WINDOW.a1 - 0.05, WINDOW.b1 - 0.05, 0.45, 3), 0.5, W + 0.9, "polycarbonate"), lens);
  for (const [a, b] of [...SCREWS, ...RESTS]) M.add(sleeve(a, b, 2.6, 1.0, W, BOARD.d0, "plastic"), front);

  const holes = BACK_HOLES.rows.flatMap((b) => Array.from({ length: BACK_HOLES.count }, (_, k) => round(BACK_HOLES.a0 + k * BACK_HOLES.pitch, b, BACK_HOLES.r, 10)));
  M.add(sheet([outer, ...holes, round(TIMER.a, TIMER.b, 3.1, 16), round(LOCK.a, LOCK.b, 4.1, 18)], DEEP - W, DEEP, "plastic"), rear);
  const knobGate = rect(KNOB.a - KNOB.half - KNOB.travel - 0.4, -0.2, KNOB.a + KNOB.half + KNOB.travel + 0.4, W + 0.2);
  M.add(sheet([outer, inner, knobGate], SEAM, KNOB.d1 + 0.4, "plastic"), rear);
  M.add(sheet([outer, inner], KNOB.d1 + 0.4, DEEP - W, "plastic"), rear);
  M.add(p.box([RX(W / 2), RY(BOARD.d1 + EAR.tall / 2 + 0.2), RZ((EAR.b0 + EAR.b1) / 2)], [W + 0.2, EAR.tall + 0.6, EAR.b1 - EAR.b0 - 1.0], "plastic", { density: -1 }), rear);
  for (const s of [0, 1]) {
    const a0 = s ? WIDE - W - 14.6 : W, a1 = s ? WIDE - W : W + 14.6, wall = s ? a0 - 0.6 : a1;
    M.add(slab(a0, a1, 23.0, 24.0, 16.0, DEEP - W, "plastic"), rear);
    M.add(slab(wall, wall + 0.6, 30.0, TALL - W, 16.0, DEEP - W, "plastic"), rear);
  }
  M.add(sleeve(LOCK.a, LOCK.b, 5.6, 4.1, 32.0, DEEP - W, "plastic"), rear);
  M.add(sleeve(LOCK.a, LOCK.b, 5.6, 1.6, 31.0, 32.0, "plastic"), rear);
  M.add(sheet(rect(46.0, 18.6, 110.0, 33.6), DEEP - W - 0.7, DEEP - W, "polyester"), cloth);
  M.mark("radio box", { min: [RADIO.x0, RADIO.y0, RADIO.z0], max: [RADIO.x1, RADIO.y1, RADIO.z1] });
  M.mark("grille centre", pt(GRILLE.a, GRILLE.b, 0));
}

export function speaker({ M, part }) {
  const { basket, cone, yoke, magnet, voiceCoil } = part, S = GRILLE, x = RX(S.a), z = RZ(S.b), at = (d) => [x, RY(d), z], ya = 16.2, yb = 10.4, rim = 2.7, neck = 11.1, sheet = 0.7, fall = (30.6 - 14.0) / (neck - rim);
  const wide = (d) => 30.6 - (d - rim) * fall, dir = (deg) => [Math.cos((deg * Math.PI) / 180), 0, Math.sin((deg * Math.PI) / 180)];
  const dish = (d0, d1, extra = {}) => p.cone(at((d0 + d1) / 2), "y", [wide(d0) + sheet, wide(d1) + sheet], d1 - d0, "steel", { inner: wide(d0), inner2: wide(d1), ...extra });
  M.many(p.turned("y", [[WALL, 30.6], [WALL, 35.0], [rim, 35.0], [rim, 30.6]], "steel", { at: at(0) }), basket);
  M.add(dish(rim, 4.6), basket);
  for (let k = 0; k < 4; k++) M.add(dish(4.6, 9.0, { arc: arcThrough("y", dir(k * 90 - 27), dir(k * 90), dir(k * 90 + 27)) }), basket);
  M.add(dish(9.0, neck), basket);
  M.add(plateY([disc(x, z, 14.7, 40), disc(x, z, 8.2, 24)], RY(neck), RY(neck + sheet), "steel"), basket);
  M.add(plateY([rounded(x - ya, z - yb, x + ya, z + yb, 1.2), disc(x, z, 7.6, 24)], RY(11.8), RY(15.3), "steel"), yoke);
  M.add(p.cyl(at(13.05), "y", 6.5, 4.5, "steel"), yoke);
  M.add(p.cyl(at(19.05), "y", 8.0, 7.5, "steel", { density: 0.93 }), magnet);
  const [sa, sb] = SUB.screws[0];
  M.add(plateY([rounded(x - ya, z - yb, x + ya, z + yb, 1.2), disc(RX(sa), RZ(sb), 1.3, 10)], RY(SUB.d0 - 4.0), RY(SUB.d0), "steel"), yoke);
  for (const s of [-1, 1]) M.add(block(x + s * (ya - 4), x + s * ya, RY(15.3), RY(SUB.d0 - 4.0), z - yb, z + yb, "steel"), yoke);
  M.add(p.tube(at(11.4), "y", 7.15, 6.85, 4.6, "copper", { density: 0.7 }), voiceCoil);
  M.add(p.cone(at(6.45), "y", [29.0, 7.2], 6.5, "paper", { inner: 28.7, inner2: 6.9 }), cone);
  M.add(p.tube(at(9.4), "y", 7.2, 7.15, 0.6, "paper"), cone);
  M.add(p.tube(at(3.0), "y", 29.5, 28.7, 0.5, "paper", { density: 2 }), cone);
  M.add(block(x - 2.5, x + 2.5, RY(neck + sheet), RY(TAG_D - 0.4), z - 14.7, z - 10.9, "fr1"), basket);
  for (const dz of TAGS) M.add(block(x - 1.5, x + 1.5, RY(TAG_D - 0.4), RY(TAG_D), z + dz - 0.6, z + dz + 0.6, "brass"), basket);
  M.mark("speaker centre", at(WALL));
}

export function boards({ M, part }) {
  const { mainBoard, subBoard, subScrews, pads, boardScrews } = part, B = BOARD, [a0, a1, b0, b1] = B.bar, [c0, c1, , c3] = B.body, [m0, m1, m2, m3] = B.magnet, [n0, n1, n2] = B.notch;
  const tee = [[a0, b0], [n0, b0], [n0, n2], [n1, n2], [n1, b0], [a1, b0], [a1, b1], [c1, b1], [c1, c3], [c0, c3], [c0, b1], [a0, b1]];
  const [va, vb] = WHEELS.volume;
  M.add(sheet([p.roundPolygon(tee, 0.8, 3), rounded(m0, m2, m1, m3, 2.2, 4), round(GANG.a, GANG.b, 8.2, 28), round(LOCK.a, LOCK.b, 1.6, 12), round(va, vb, 1.65, 12), ...SCREWS.map(([a, b]) => round(a, b, 1.15, 10))], B.d0, B.d1, "fr1"), mainBoard);
  for (const [a, b] of SCREWS) M.many(pan(pt(a, b, B.d1), FRONT, { d: 2.2, length: 7.0, headR: 2.0, headH: 1.3 }), boardScrews);
  const S = SUB, [[s0a, s0b], [s1a, s1b]] = S.screws;
  M.add(sheet([rounded(S.a0, S.b0, S.a1, S.b1, 1.0, 3), round(s0a, s0b, 1.4, 10), round(s1a, s1b, 1.4, 10), round(38.0, 19.5, 1.3, 10)], S.d0, S.d1, "fr1"), subBoard);
  M.add(sheet(rect(S.a0 + 0.8, S.b0 + 0.8, S.a1 - 0.8, 23.0), S.d1, S.d1 + 0.035, "copper"), subBoard);
  M.add(sheet([[S.a0 + 0.8, 24.4], [47.5, 24.4], [56.0, 36.5], [56.0, S.b1 - 0.8], [S.a0 + 0.8, S.b1 - 0.8]], S.d1, S.d1 + 0.035, "copper"), subBoard);
  M.add(sheet([[49.6, 24.4], [S.a1 - 0.8, 24.4], [S.a1 - 0.8, S.b1 - 0.8], [57.6, S.b1 - 0.8], [57.6, 36.0]], S.d1, S.d1 + 0.035, "copper"), subBoard);
  M.many(pan(pt(s0a, s0b, S.d1 + 0.04), FRONT, { d: 2.4, length: 4.2, headR: 2.3, headH: 1.4 }), subScrews);
  M.many(pan(pt(s1a, s1b, S.d1 + 0.04), FRONT, { d: 2.4, length: 6.0, headR: 2.3, headH: 1.4 }), subScrews);
  M.add(sleeve(s1a, s1b, 2.4, 1.25, B.d1, S.d0, "brass"), subScrews);
  M.add(sleeve(38.0, 19.5, 2.4, 1.3, S.d1 + 0.04, S.d1 + 2.6, "brass"), subScrews);
  for (const [a, b] of S.pads) M.add(p.lens(pt(a, b, S.d1 + 0.5), "y", 3.1, 0.9, 0.2, "solder"), pads);
  for (const [a, b] of [[19.5, 17.0], [26.0, 16.4], [33.0, 16.4], [19.6, 46.0]]) M.add(p.lens(pt(a, b, S.d1 + 0.4), "y", 1.7, 0.7, 0.15, "solder"), pads);
  M.mark("sub-board pads", pt(S.pads[0][0], S.pads[0][1], S.d1));
}

export function tuning({ M, part }) {
  const { gang, gangVanes, scale, tuneWheel, drum } = part, G = GANG, [a0, a1, b0, b1] = G.box, d0 = BOARD.d1, d1 = G.top, w = 1.0, n0 = a0 + 5.85, n1 = a0 + 17.85, cut = 6.5;
  const housing = p.roundPolygon([[a0, b0], [a1, b0], [a1, b1], [n1, b1], [n1, b1 - cut], [n0, b1 - cut], [n0, b1], [a0, b1]], 1.2, 3);
  const cavity = [[a0 + w, b0 + w], [a1 - w, b0 + w], [a1 - w, b1 - w], [n1 + w, b1 - w], [n1 + w, b1 - cut - w], [n0 - w, b1 - cut - w], [n0 - w, b1 - w], [a0 + w, b1 - w]];
  M.add(sheet([housing, round(G.a, G.b, 2.05, 14), ...[[a0 + 3.9, 29.2], [a1 - 3.0, 29.2], [a0 + 3.9, 47.0], [a1 - 3.0, 52.0], [G.a + 5.6, 36.5]].map(([a, b]) => round(a, b, 0.9, 8))], d1 - w, d1, "plastic"), gang);
  M.add(sheet([housing, cavity], d0, d1 - w, "plastic"), gang);
  for (let k = 0; k < 9; k++) {
    const d = d0 + 1.3 + k * 1.05, arc = Array.from({ length: 13 }, (_, i) => { const t = (-90 + i * 15) * (Math.PI / 180); return [G.a + 13.0 * Math.cos(t), G.b + 13.0 * Math.sin(t)]; });
    M.add(sheet([[...arc, [G.a - 2.9, G.b + 13.0], [G.a - 2.9, G.b - 13.0]], round(G.a, G.b, 2.0, 14)], d, d + 0.4, "aluminium"), gangVanes);
    M.add(sheet([[a0 + w, b0 + 2.0], [G.a - 4.4, b0 + 2.0], [G.a - 4.4, b1 - cut - 2.6], [a0 + w, b1 - cut - 2.6]], d + 0.525, d + 0.925, "aluminium"), gangVanes);
  }
  M.add(post(G.a, G.b, 2.0, DISC.d0 - 0.6, d1 + 0.6, "brass"), gang);
  M.add(p.box(pt(G.a, G.b, d1 + 0.3), [3.4, 0.6, 0.6], "brass", { density: -0.85 }), gang);
  M.add(sleeve((n0 + n1) / 2, b1 - 3.3, 4.2, 0.9, d0 + 5.0, d0 + 8.6, "nylon"), gang);
  M.add(post((n0 + n1) / 2, b1 - 3.3, 0.9, d0, d0 + 10.5, "steel"), gang);
  M.add(sheet([round(G.a, G.b, DISC.r, 60), round(G.a, G.b, 2.0, 14), p.roundPolygon([[G.a - 5.4, G.b + 3.4], [G.a + 5.4, G.b + 3.4], [G.a + 7.6, G.b + 22.0], [G.a - 7.6, G.b + 22.0]], 2.0, 4)], DISC.d0, DISC.d1, "plastic"), scale);
  M.add(sleeve(G.a, G.b, 15.0, 2.0, DISC.d1, DISC.d1 + 4.0, "plastic"), drum);
  M.add(sleeve(G.a, G.b, 16.2, 15.0, DISC.d1, DISC.d1 + 0.7, "plastic"), drum);
  M.add(sleeve(G.a, G.b, 16.2, 15.0, DISC.d1 + 3.3, DISC.d1 + 4.0, "plastic"), drum);
  M.add(helix(pt(G.a - 8.0, G.b + 6.0, DISC.d1 + 5.0), pt(G.a + 4.5, G.b + 9.5, DISC.d1 + 5.0), 0.95, 16, 0.2), drum);
  const [wa, wb] = WHEELS.tuning;
  M.add(sleeve(wa, wb, WHEELS.r - 0.6, 1.2, WHEELS.d0, WHEELS.d1, "plastic"), tuneWheel);
  M.add(p.array("y", 48, [p.box(pt(wa + WHEELS.r - 0.3, wb, (WHEELS.d0 + WHEELS.d1) / 2), [0.7, WHEELS.d1 - WHEELS.d0, 0.7], "plastic")], "plastic", { at: pt(wa, wb, 0) }), tuneWheel);
  M.add(post(wa, wb, 1.2, WALL, BOARD.d0, "steel"), tuneWheel);
  M.add(sleeve(wa, wb, 2.6, 1.2, WHEELS.d1 + 0.2, WHEELS.d1 + 4.2, "brass"), tuneWheel);
  M.mark("scale disc centre", pt(G.a, G.b, DISC.d0));
}

export function aerial({ M, part }) {
  const { rod, rodCoils, rodHolders } = part, R = ROD, z = RZ(R.b), y = RY(R.d);
  M.add(rodX(y, z, R.r, RX(R.a0), RX(R.a1), "ferrite"), rod);
  const former = (a0, a1, r1 = R.r + 0.9) => M.add(ringX(y, z, r1, R.r + 0.05, RX(a0), RX(a1), "paper", { density: 2.5 }), rodCoils);
  const winding = (a0, a1, r0, turns, wire) => M.add(p.coil([RX((a0 + a1) / 2), y, z], "x", r0 + wire, Math.abs(a1 - a0), turns, wire, "copper"), rodCoils);
  former(104.0, 138.3);
  winding(126.7, 137.6, R.r + 0.95, 34, 0.16); winding(104.7, 115.6, R.r + 0.95, 34, 0.16);
  former(68.7, 84.0); winding(69.5, 72.7, R.r + 0.95, 6, 0.25);
  former(44.7, 59.8); winding(55.5, 59.0, R.r + 0.95, 7, 0.25);
  for (const [a0, a1] of [[13.0, 17.6], [7.0, 11.0]]) M.add(ringX(y, z, R.r + 2.4, R.r + 0.05, RX(a0), RX(a1), "copper", { density: 0.42 }), rodCoils);
  for (const a of [30.6, 141.6]) {
    M.add(ringX(y, z, R.r + 1.5, R.r + 0.05, RX(a - 1.3), RX(a + 1.3), "nylon"), rodHolders);
    M.add(slab(a - 1.3, a + 1.3, R.b - 2.0, R.b + 2.0, BOARD.d1, R.d - R.r - 1.5, "nylon"), rodHolders);
  }
  M.mark("rod", { min: pt(R.a0, R.b + R.r, R.d - R.r), max: pt(R.a1, R.b - R.r, R.d + R.r) });
}

export function controls({ M, part }) {
  const { volume, volumeWheel, bandSwitch, switchTags, bandKnob, earSocket, pickupJack, timerJack, solder } = part, d0 = BOARD.d1, [va, vb] = WHEELS.volume, P = POT;
  M.add(sleeve(va, vb, WHEELS.r - 0.6, 1.5, WHEELS.d0, WHEELS.d1, "plastic"), volumeWheel);
  M.add(p.array("y", 48, [p.box(pt(va + WHEELS.r - 0.3, vb, (WHEELS.d0 + WHEELS.d1) / 2), [0.7, WHEELS.d1 - WHEELS.d0, 0.7], "plastic")], "plastic", { at: pt(va, vb, 0) }), volumeWheel);
  M.add(post(va, vb, 1.5, WHEELS.d0 - 0.4, d0 + P.tall - 0.8, "brass"), volume);
  M.add(sleeve(va, vb, 3.0, 1.5, WHEELS.d1 + 0.3, BOARD.d0, "brass"), volume);
  M.add(sleeve(va, vb, P.r, P.r - 0.5, d0, d0 + P.tall, "steel", { density: 0.7 }), volume);
  M.add(sleeve(va, vb, P.r - 0.5, 1.5, d0 + P.tall - 0.6, d0 + P.tall, "steel", { density: 0.7 }), volume);
  M.add(sleeve(va, vb, P.r - 0.5, 3.6, d0, d0 + 0.8, "fr1"), volume);
  M.add(p.cone(pt(va, vb, d0 + 0.85), "y", [P.r - 1.0, P.r - 1.0], 0.1, "carbon", { inner: P.r - 2.0, arc: [-140, 140] }), volume);
  M.add(sleeve(va, vb, 2.6, 1.5, d0 + 1.6, d0 + 2.6, "brass"), volume);
  M.add(slab(va + 2.6, va + P.r - 1.3, vb - 0.7, vb + 0.7, d0 + 0.9, d0 + 1.2, "brass"), volume);
  for (const [da, db] of [[-3.4, 6.6], [0, 7.4], [3.4, 6.6]]) { M.add(slab(va + da - 0.6, va + da + 0.6, vb + db - 0.25, vb + db + 0.25, BOARD.d0 - 1.1, d0 + 1.2, "brass"), volume); M.add(joint(pt(va + da, vb + db, BOARD.d0), FRONT), solder); }

  M.add(slab(52.0, 136.0, 10.0, 21.5, d0, d0 + 1.6, "fr1"), bandSwitch);
  for (let k = 0; k < 18; k++) {
    const a = 55.0 + k * 4.55;
    M.add(slab(a - 0.75, a + 0.75, 19.0, 19.4, BOARD.d0 - 1.1, d0 + 5.6, "brass"), switchTags);
    M.add(joint(pt(a, 19.2, BOARD.d0), FRONT), solder);
    if (k % 2 === 0) { M.add(slab(a - 0.75, a + 0.75, 12.2, 12.6, BOARD.d0 - 1.1, d0 + 4.4, "brass"), switchTags); M.add(joint(pt(a, 12.4, BOARD.d0), FRONT), solder); }
  }
  M.add(slab(68.0, 130.0, 6.2, 11.4, 8.9, BOARD.d0, "plastic"), bandSwitch);
  for (let k = 0; k < 6; k++) M.add(slab(72.0 + k * 10.2, 78.0 + k * 10.2, 7.2, 10.2, 8.6, 8.9, "brass"), switchTags);
  M.add(slab(KNOB.a - KNOB.half, KNOB.a + KNOB.half, -0.9, 4.2, KNOB.d0, KNOB.d1, "plastic"), bandKnob);
  M.add(slab(KNOB.a - 5.5, KNOB.a + 5.5, 4.2, 6.2, 8.9, BOARD.d0, "plastic"), bandKnob);

  const E = EAR;
  M.add(slab(E.a0, E.a1, E.b0, E.b1, d0, d0 + E.tall, "fr1"), earSocket);
  for (const b of [9.5, 14.1]) { M.add(slab(E.a1, E.a1 + 1.4, b - 0.6, b + 0.6, BOARD.d0 - 1.1, d0 + 2.9, "brass"), earSocket); M.add(joint(pt(E.a1 + 0.7, b, BOARD.d0), FRONT), solder); }
  const J = PICKUP_JACK, jz = RZ(J.b), jy = RY(J.d);
  M.add(ringX(jy, jz, 2.4, 1.8, RX(0.4), RX(6.0), "brass"), pickupJack);
  M.add(ringX(jy, jz, 2.7, 2.4, RX(WALL), RX(WALL + 0.8), "brass"), pickupJack);
  M.add(sheet([rect(6.0, J.b - 4.0, 7.0, J.b + 4.0)], WALL, J.d - 2.5, "steel", { density: 0.8 }), pickupJack);
  M.add(sheet([rect(6.0, J.b - 4.0, 7.0, J.b - 2.5)], J.d - 2.5, J.d + 2.5, "steel", { density: 0.8 }), pickupJack);
  M.add(sheet([rect(6.0, J.b + 2.5, 7.0, J.b + 4.0)], J.d - 2.5, J.d + 2.5, "steel", { density: 0.8 }), pickupJack);
  M.add(slab(7.0, 15.4, J.b - 4.0, J.b + 4.0, WALL, WALL + 0.8, "steel", { density: 0.8 }), pickupJack);
  M.add(slab(14.4, 15.4, J.b - 4.0, J.b + 4.0, WALL + 0.8, J.d + 4.4, "fr1"), pickupJack);
  M.add(p.strip([pt(14.4, J.b - 2.6, J.d + 1.6), pt(10.0, J.b - 1.9, J.d + 2.5), pt(8.2, J.b - 0.9, J.d + 2.2)], [0, 0, 1], 1.6, 0.3, "brass", { smooth: false }), pickupJack);
  M.add(p.strip([pt(14.4, J.b + 2.6, J.d - 1.3), pt(11.0, J.b + 2.3, J.d - 2.1), pt(9.0, J.b + 1.4, J.d - 1.9)], [0, 0, 1], 1.6, 0.3, "brass", { smooth: false }), pickupJack);

  const T = TIMER;
  M.add(sleeve(T.a, T.b, 3.0, 1.8, DEEP - 6.4, DEEP + 0.2, "brass"), timerJack);
  M.add(sleeve(T.a, T.b, 4.3, 3.0, DEEP - WALL - 1.2, DEEP - WALL, "brass"), timerJack);
  M.add(sheet([rect(T.a - 4.0, T.b - 4.2, T.a + 4.0, T.b + 4.2), round(T.a, T.b, 3.0, 14)], DEEP - 7.4, DEEP - 6.4, "fr1"), timerJack);
  for (const s of [-1, 1]) M.add(p.strip([pt(T.a + s * 3.4, T.b + 2.4, DEEP - 9.8), pt(T.a + s * 3.0, T.b + 1.0, DEEP - 8.6), pt(T.a + s * 3.2, T.b, DEEP - 7.55)], [1, 0, 0], 1.6, 0.3, "brass", { smooth: false }), timerJack);
}

export function radioPower({ M, part }) {
  const { cellCans, cellMix, cellRods, cellContacts, lugs, lockScrew } = part, C = CELLS, W = WALL, low = C.b0 + C.long;
  C.a.forEach((a, side) => C.d.forEach((d, layer) => {
    const flip = (side + layer) % 2 === 1, q = dryCell(flip ? pt(a, low, d) : pt(a, C.b0, d), flip ? [0, 0, 1] : [0, 0, -1], { r: C.r, long: C.long });
    M.many(q.can, cellCans); M.many(q.mix, cellMix); M.many(q.rod, cellRods);
  }));
  C.a.forEach((a, side) => {
    const inward = side ? -1 : 1;
    M.add(slab(a - 5.6, a + 5.6, low, low + 0.4, C.d[0] - 5.0, C.d[1] + 5.0, "brass"), cellContacts);
    M.add(slab(a - 5.6, a + 5.6, low + 0.4, TALL - W, C.d[1] + 2.0, C.d[1] + 5.0, "plastic"), part.rear);
    for (const d of C.d) {
      M.add(helix(pt(a, 24.4, d), pt(a, C.b0, d), 3.0, 4, 0.35), cellContacts);
      M.add(slab(a - 4.4, a + 4.4, 24.0, 24.4, d - 4.4, d + 4.4, "brass"), cellContacts);
      M.add(slab(a + inward * 4.4, a + inward * 6.2, 24.0, 24.4, d - 1.0, d + 1.0, "brass"), cellContacts);
    }
  });
  for (const [a, b] of SUB.pads) {
    M.add(p.strip([pt(a + 13.0, b, DEEP - W - 0.2), pt(a + 5.0, b, DEEP - W - 0.2), pt(a + 1.6, b, SUB.d1 + 3.6), pt(a - 0.4, b, SUB.d1 + 1.15)], [0, 0, 1], 4.0, 0.4, "brass", { smooth: false }), lugs);
    M.add(post(a + 11.0, b, 1.3, DEEP - W - 0.9, DEEP - W - 0.4, "brass"), lugs);
  }
  M.add(post(LOCK.a, LOCK.b, 1.5, BOARD.d1 + 2.0, DEEP - 1.6, "steel"), lockScrew);
  M.add(post(LOCK.a, LOCK.b, 4.0, DEEP - 1.6, DEEP + 0.3, "nickel"), lockScrew);
  M.add(p.box(pt(LOCK.a, LOCK.b, DEEP - 0.2), [6.4, 0.9, 1.2], "nickel", { density: -0.9 }), lockScrew);
  M.add(sleeve(LOCK.a, LOCK.b, 2.4, 1.5, BOARD.d1, BOARD.d1 + 9.0, "brass"), lockScrew);
}
