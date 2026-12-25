import * as p from "../../kit/parts.mjs";
import { beamArcOf } from "../../kit/beam.mjs";
import { RAD, mix, plus, sub, dot, unit, cross, round, OUTWARD, INWARD, UPWARD, ACROSS, TUBE, tubeAt, polarAt, outAt, roundAt, onFace, leanPlate, hull, spline, bar, screw, profile } from "./shape.mjs";

export const PARTS = [
  { id: "tube-face", assembly: "tube", label: "Picture tube, front glass: 24 cm across the corners, about 8.7 mm thick, with a little lead in it", material: "opticalglass" },
  { id: "tube-cone", assembly: "tube", label: "Picture tube, cone and neck: lead glass 4 mm thick, thinning to 1.4 mm", material: "glass" },
  { id: "tube-band", assembly: "tube", label: "Tension band: steel round the tube's edge, with four ears and a welded joint on top", material: "steel" },
  { id: "tube-screws", assembly: "tube", label: "Tube screws: four, through the ears into the front bezel", material: "steel" },
  { id: "tube-button", assembly: "tube", label: "Anode contact: a metal cup sealed into the glass, for 13,000 volts", material: "steel" },
  { id: "tube-gun", assembly: "tube", label: "Electron gun: five cylinders and discs in a row", material: "steel" },
  { id: "tube-rods", assembly: "tube", label: "Glass rods: two, holding the parts of the gun in line", material: "glass" },
  { id: "tube-heater", assembly: "tube", label: "Heater and cathode: a tungsten coil inside a nickel sleeve", material: "tungsten" },
  { id: "tube-getter", assembly: "tube", label: "Getter ring: on a strap, it cleans up the last of the air", material: "steel" },
  { id: "tube-pins", assembly: "tube", label: "Tube pins: seven, with their wires through the glass foot", material: "nickel" },
  { id: "coil-line", assembly: "tube", label: "Deflection coil, line windings: two saddles that sweep the beam sideways", material: "copper" },
  { id: "coil-field", assembly: "tube", label: "Deflection coil, field windings: wound round the ring, they move the beam up and down", material: "copper" },
  { id: "coil-core", assembly: "tube", label: "Deflection coil, ferrite ring: two halves clamped at the sides", material: "ferrite" },
  { id: "coil-frame", assembly: "tube", label: "Deflection coil, plastic frame: front ring, liner, rear flanges and slotted collar", material: "plastic" },
  { id: "coil-clamps", assembly: "tube", label: "Coil clamps: two screws that hold the ring's halves, and the band round the neck", material: "steel" },
  { id: "coil-magnets", assembly: "tube", label: "Correction magnets: eight on plastic pins, they straighten the picture's edges", material: "ferrite" },
  { id: "coil-centring", assembly: "tube", label: "Centring rings: two magnetic rings with tabs, they shift the picture", material: "steel" },
  { id: "coil-box", assembly: "tube", label: "Coil terminal box: where the four coil wires are joined", material: "plastic" },
  { id: "socket-body", assembly: "neck", label: "Tube socket: white nylon, with a spark gap inside", material: "nylon" },
  { id: "socket-contacts", assembly: "neck", label: "Socket contacts: seven", material: "brass" },
];

const ANG = [0, 10, 20, 30, 34.667, 40, 50, 60, 70, 80, 90], SEC = [0, 10, 20, 30, 40, 50, 60, 61.2], LESS = 1.7, A1 = 35.5;
const TAB = [
  [108.3, 109.8, 114.2, 121.9, 123.9, 121.6, 106.6, 95.6, 88.8, 85.0, 83.8], [105.4, 106.8, 111.0, 117.7, 119.4, 117.4, 104.4, 93.9, 87.3, 83.7, 82.5], [98.0, 99.2, 102.9, 107.8, 109.2, 108.1, 99.1, 90.0, 83.9, 80.6, 79.5], [88.4, 89.4, 92.2, 95.7, 96.6, 96.2, 91.0, 84.2, 79.0, 76.1, 75.1],
  [78.1, 78.9, 81.0, 83.2, 83.8, 83.8, 81.2, 76.8, 72.9, 70.5, 69.7], [66.8, 67.4, 68.8, 70.4, 70.9, 71.2, 70.3, 68.1, 65.6, 63.8, 63.2], [54.5, 54.9, 55.8, 56.8, 57.2, 57.5, 57.5, 56.8, 55.8, 54.9, 54.5], [53.0, 53.3, 54.2, 55.1, 55.4, 55.7, 55.7, 55.2, 54.3, 53.4, 53.1],
];
const NECK = [[101, 46.7], [105, 41.6], [110, 35.2], [116.6, 27.2], [122, 20.6], [127, 16.0], [132, 13.0], [137, 11.2], [142, 10.3], [148, 10.0], [212, 10.0]];
const closed = (pts) => {
  const n = pts.length, h = pts.map((q, i) => Math.hypot(pts[(i + 1) % n][0] - q[0], pts[(i + 1) % n][1] - q[1]));
  const solve = (k) => { let m = pts.map(() => 0); for (let t = 0; t < 200; t++) for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n; m[i] = (6 * ((pts[b][k] - pts[i][k]) / h[i] - (pts[i][k] - pts[a][k]) / h[a]) - h[a] * m[a] - h[i] * m[b]) / (2 * (h[a] + h[i])); } return m; };
  const m = [solve(0), solve(1)], out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < 24; j++) { const b = (i + 1) % n, t = (j / 24) * h[i], u = h[i] - t; out.push([0, 1].map((k) => (m[k][i] * u ** 3 + m[k][b] * t ** 3) / (6 * h[i]) + (pts[i][k] / h[i] - (m[k][i] * h[i]) / 6) * u + (pts[b][k] / h[i] - (m[k][b] * h[i]) / 6) * t)); }
  return out;
};
const ROWS = TAB.map((row) => {
  const quarter = ANG.map((a, i) => [a, row[i]]), all = [...quarter, ...quarter.slice(0, -1).reverse().map(([a, r]) => [180 - a, r]), ...quarter.slice(1).map(([a, r]) => [180 + a, r]), ...quarter.slice(1, -1).reverse().map(([a, r]) => [360 - a, r])];
  const line = closed(all.map(([a, r]) => [r * Math.cos(a * RAD), r * Math.sin(a * RAD)])).map(([x, y]) => [Math.atan2(y, x) / RAD, Math.hypot(x, y)]).filter(([a]) => a >= -0.01 && a <= 90.6).sort((q, w) => q[0] - w[0]);
  return (a) => { let i = 0; while (i + 2 < line.length && line[i + 1][0] < a) i++; const [q, w] = [line[i], line[i + 1]]; return mix(q[1], w[1], (a - q[0]) / (w[0] - q[0])); };
}), BY_ANGLE = [];
export const bulbR = (phi, a) => {
  let ph = Math.abs(((((phi + 180) % 360) + 360) % 360) - 180);
  if (ph > 90) ph = 180 - ph;
  const key = Math.min(180, Math.max(0, Math.round(ph * 2)));
  const f = (BY_ANGLE[key] ??= (() => { const tab = ROWS.map((g) => g(key / 2) - LESS); return { flat: tab[0], run: spline([...SEC.map((s) => A1 + s), ...NECK.map((n) => n[0])], [...tab, ...NECK.map((n) => n[1])]) }; })());
  return a <= A1 ? f.flat : f.run(a);
};
export const neckR = (a) => bulbR(0, a);

const MID = 58, CUT = 21.5, REAR = 107, GLASS = { face: 8.7, back: 610, skirt: 6.5 };
const wallAt = (a) => (a < 30 ? GLASS.skirt : a < 50 ? mix(GLASS.skirt, 4.15, (a - 30) / 20) : a < 110 ? mix(4.15, 2.5, (a - 50) / 60) : a < 135 ? mix(2.5, 1.4, (a - 110) / 25) : 1.4);
const inside = (a, r, phi, deep) => {
  const slope = (bulbR(phi, a + 0.5) - bulbR(phi, a - 0.5)), cos = 1 / Math.hypot(1, slope);
  const front = deep ? (GLASS.face + (r * r) / (2 * GLASS.back) - a) : (r * r) / (2 * 690) - a, side = (r - bulbR(phi, a)) * cos + (deep ? wallAt(a) : 0), k = deep ? 9 : 7;
  return front > -k && side > -k ? Math.hypot(front + k, side + k) - k : Math.max(front, side);
};
const reach = (deep) => (d) => {
  const da = -dot(d, OUTWARD), dy = d[1], dh = dot(d, UPWARD), phi = Math.atan2(dh, dy) / RAD, s = Math.hypot(dy, dh);
  let lo = 5, hi = 5;
  const f = (t) => inside(MID + da * t, s * t, phi, deep);
  while (hi < 150 && f(hi) < 0) { lo = hi; hi += 2.5; }
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
  return round(lo, 100);
};
const slab = (a0, a1) => ({ side: { outline: profile([[-60, TUBE.d - a0], [400, TUBE.d - a0], [400, TUBE.d - a1], [-60, TUBE.d - a1]]).map(([x, z]) => [round(x), round(-z)]), depth: 300, from: -150, smooth: false, trim: true, fillet: 0 } });
const spun = (loop, material, extra = {}) => p.turned(INWARD, loop, material, { at: tubeAt(0), ...extra });
const turnedArc = (loop, from, to, material, extra = {}) => { const m = beamArcOf(INWARD, outAt((from + to) / 2)) / RAD, half = (to - from) / 2; return spun(loop, material, { arc: [round(m - half), round(m + half)], ...extra }); };
const along = (a, y, h, da, dy, dh, r, material, extra = {}) => p.cyl(tubeAt(a, y, h), plus(plus(INWARD.map((c) => c * da), ACROSS, dy), UPWARD, dh), r, Math.hypot(da, dy, dh), material, extra);
const cuboid = (a0, a1, y0, y1, h0, h1, material, extra = {}) => bar(tubeAt((a0 + a1) / 2, (y0 + y1) / 2, (h0 + h1) / 2), [Math.abs(a1 - a0), Math.abs(y1 - y0), Math.abs(h1 - h0)], INWARD, ACROSS, material, extra);
const lugs = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([y, h]) => ({ y: y * 104, h: 0.5 + h * 76.3 })), LUG = 15.5;

export const ANODE = { a: 72, phi: 0, r: bulbR(0, 72) };
export const anodeAt = (() => {
  const slope = bulbR(0, 72.5) - bulbR(0, 71.5), n = unit(plus(ACROSS.map((c) => c), INWARD, -slope)), at = tubeAt(72, ANODE.r, 0);
  return { at, out: n };
})();
export const LUGS = lugs.map(({ y, h }) => tubeAt(LUG, y, h));
export const BOX = { a0: 142.4, a1: 161.5, y0: -32, y1: -18.7, h0: -15.2, h1: 10.9 };
export const SOCKET = { a0: 206, a1: 215, r: 13.3, y: 1.6 };
const PIN = (k) => ((k * 45 - 135) + 360) % 360;

export const PLUGS = () => ({
  "coil.red": { at: tubeAt(143.5, BOX.y0, -11), out: [0, -1, 0] },
  "coil.blue": { at: tubeAt(143.5, BOX.y0, 7), out: [0, -1, 0] },
  "coil.green": { at: tubeAt(157.5, BOX.y0, 7), out: [0, -1, 0] },
  "coil.yellow": { at: tubeAt(157.5, BOX.y0, -11), out: [0, -1, 0] },
  "tube.anode": { at: plus(anodeAt.at, anodeAt.out, 1), out: anodeAt.out },
  "tube.earth": { at: tubeAt(LUG + 0.87, 104, 76.8), out: INWARD },
  ...Object.fromEntries(Array.from({ length: 7 }, (_, k) => [`socket.${k + 1}`, { at: plus(tubeAt(208.9, SOCKET.y, 0), outAt(PIN(k)), 10.6), out: outAt(PIN(k)) }])),
});

export function build(add) {
  const marks = {};
  const N = 176, solid = (deep) => ({ ...p.radial(tubeAt(MID), reach(deep), N), fillet: 0 });
  const outer = solid(false), inner = solid(true);
  add(p.shell({ radial: outer, hollow: inner, ...slab(-6, CUT + 0.05) }, 0, "opticalglass", { density: 0.75 }), "tube-face");
  add(p.shell({ radial: outer, hollow: inner, ...slab(CUT - 0.05, REAR + 0.12) }, 0, "glass", { density: 4.6, grams: 2.9 }), "tube-cone");
  const run = [REAR, 109, 111, 113.5, 116.6, 119.5, 122, 124.5, 127, 129.5, 132, 134.5, 137, 142, 148], thick = (a) => { const s = neckR(a + 0.5) - neckR(a - 0.5); return wallAt(a) * Math.hypot(1, s); };
  add(spun([...run.map((a) => [a, neckR(a)]), [197.5, 10], [199.5, 9.2], [199.5, 0], [196.5, 0], [196.5, 8.6], [148, 8.6], ...run.slice(0, -1).reverse().map((a) => [a, neckR(a) - thick(a)])], "glass", { density: 4.6, grams: 2.9 }), "tube-cone");
  add(spun([[199.5, 2.6], [206, 2.4], [207.5, 1.2], [207.5, 0], [206.3, 0], [205.2, 1.6], [199.5, 1.7]], "glass", { density: 4.6, grams: 2.9 }), "tube-cone");

  const loop = [];
  const swell = (phi, r) => Math.max(...lugs.map(({ y, h }) => { const w = Math.atan2(h, y) / RAD, gap = Math.abs((((phi - w) % 360) + 540) % 360 - 180) * RAD * r; return Math.max(0, Math.min(1, (20 - gap) / 12)); }));
  for (let i = 0; i <= 360; i += 1.5) { const r = bulbR(i, 24); loop.push(polarAt(24, r + 0.55 + 1.05 * swell(i, r), i)); }
  add(p.strip(loop, OUTWARD, 20, 0.8, "steel", { smooth: false }), "tube-band");
  const joint = bulbR(90, 24) + 0.95;
  add(cuboid(14, 34, -13, 13, joint, joint + 0.8, "steel"), "tube-band");
  lugs.forEach(({ y, h }, i) => {
    const phi = Math.atan2(h, y) / RAD, d = outAt(phi), t = roundAt(phi), reachR = Math.hypot(y, h), foot = bulbR(phi, 24);
    const at = (r, w) => [d[1] * r + t[1] * w, TUBE.s + dot(d, UPWARD) * r + dot(t, UPWARD) * w];
    const hole = Array.from({ length: 20 }, (_, k) => { const q = (k / 20) * 2 * Math.PI; return at(reachR + 0.5 * Math.sign(Math.cos(q)) + 3.5 * Math.cos(q), 3.5 * Math.sin(q)); });
    add(leanPlate([[at(foot + 0.1, -7.5), at(reachR + 1.5, -7.5), at(reachR + 7, -3.8), at(reachR + 7, 3.8), at(reachR + 1.5, 7.5), at(foot + 0.1, 7.5)], hole], TUBE.d - LUG - 0.5, TUBE.d - LUG + 0.5, "steel"), "tube-band");
    add(bar(polarAt(24.5, foot + 0.6, phi), [17, 15, 1], INWARD, t, "steel"), "tube-band");
    add(screw(tubeAt(LUG + (i ? 0.5 : 1.25), y, h), OUTWARD, { head: 4.1, tall: 2.6, washer: 5.6, thick: 1.1, shank: 2.11, length: 13 }), "tube-screws");
    marks[`lug ${i + 1}`] = tubeAt(LUG, y, h);
  });

  const b = anodeAt.at, n = anodeAt.out, inn = n.map((c) => -c);
  add(p.turned(inn, [[-0.2, 4.6], [0.4, 4.6], [0.4, 3.4], [4.4, 3.4], [4.4, 0], [4, 0], [4, 3], [-0.2, 3]], "steel", { at: b }), "tube-button");
  add(p.cyl(plus(b, inn, wallAt(ANODE.a) / 2), inn, 3.4, wallAt(ANODE.a) + 0.1, "glass", { density: -4.6, grams: 2.9 }), "tube-cone");

  const thin = (a0, a1, r, w = 0.25) => spun([[a0, r], [a1, r], [a1, r - w], [a0, r - w]], "steel"), plate = (a, r, bore, w = 0.3) => spun([[a, r], [a + w, r], [a + w, bore], [a, bore]], "steel");
  add([thin(184, 191.5, 5.6), plate(183.7, 5.6, 0.3), thin(181.4, 183, 5.6), plate(181.1, 5.6, 0.35)].flat(), "tube-gun");
  add([spun([[161, 5.9], [171.5, 5.9], [173.5, 4.2], [179.6, 4.2], [179.6, 3.95], [173.6, 3.95], [171.6, 5.65], [161, 5.65]], "steel"), plate(179.6, 4.2, 0.6), plate(160.7, 5.9, 2.6)].flat(), "tube-gun");
  add([thin(153.8, 159.2, 6.4), plate(153.5, 6.4, 5.2), plate(159.2, 6.4, 5.2)].flat(), "tube-gun");
  add([thin(140.5, 152.4, 5.9), plate(152.4, 5.9, 2.6), plate(140.2, 5.9, 2.2)].flat(), "tube-gun");
  for (const deg of [0, 120, 240]) add(p.strip([polarAt(141.5, 6, deg + 20), polarAt(138.6, 7.4, deg + 20), polarAt(136, 9.05, deg + 20)], roundAt(deg + 20), 1.6, 0.15, "steel", { smooth: false }), "tube-gun");
  for (const deg of [22.5, 202.5]) {
    add(p.cyl(polarAt(166.5, 7.55, deg), INWARD, 0.98, 52, "glass", { density: 1.6 }), "tube-rods");
    for (const a of [142.5, 154.6, 162, 177.8, 182.3, 185]) {
      const r = a > 172 && a < 180 ? 4.1 : a > 153 && a < 160 ? 6.3 : 5.6;
      add(p.cyl(polarAt(a, (r + 7.6) / 2, deg), outAt(deg), 0.45, 7.6 - r, "steel"), "tube-gun");
    }
  }
  add(spun([[184.6, 1.1], [191.5, 1.1], [191.5, 0.95], [184.9, 0.95], [184.9, 0], [184.6, 0]], "nickel"), "tube-heater");
  add(spun([[186.2, 5.35], [187.2, 5.35], [187.2, 1.1], [186.2, 1.1]], "ceramic"), "tube-heater");
  add(p.coil(tubeAt(188.2), INWARD, 0.55, 5.4, 9, 0.12, "tungsten"), "tube-heater");
  add(p.wire([tubeAt(190.9, 0, 0.55), tubeAt(192.5, 1.2, 1), polarAt(196.5, 4.76, PIN(2))], 0.14, "tungsten", { smooth: false }), "tube-heater");
  add(p.wire([tubeAt(190.9, 0, -0.55), tubeAt(192.5, 1.2, -1), polarAt(196.5, 4.76, PIN(3))], 0.14, "tungsten", { smooth: false }), "tube-heater");

  const ringAt = tubeAt(112, 0, 27.6), tilt = unit(plus(INWARD.map((c) => c * 0.82), UPWARD, 0.57));
  add(p.turned(tilt, [[-0.6, 5.2], [0.6, 5.2], [0.6, 3.9], [-0.6, 3.9]], "steel", { at: ringAt }), "tube-getter");
  add(p.strip([tubeAt(140.6, 0, 5.2), tubeAt(136, 0, 6.6), tubeAt(128, 0, 12), tubeAt(119, 0, 20), plus(ringAt, unit(sub(tubeAt(119, 0, 20), ringAt)), 4.6)], ACROSS, 1.6, 0.18, "steel", { smooth: false }), "tube-getter");

  for (let k = 0; k < 7; k++) {
    const deg = PIN(k), to = [184.6, 191.8, 192.5, 192.5, 176, 156, 182.3][k], rr = [5.7, 5.7, 0, 0, 4.3, 6.5, 5.7][k];
    add(p.cyl(polarAt(202.6, 4.76, deg), INWARD, 0.51, 9.6, "nickel"), "tube-pins");
    add(p.wire([polarAt(197.8, 4.76, deg), polarAt(194.2, 4.9, deg), ...(rr ? [polarAt(192.6, 7.1, deg), polarAt(to + 1.5, 7.1, deg), polarAt(to, rr, deg)] : [])], 0.32, "nickel", { smooth: false }), "tube-pins");
    marks[`tube pin ${k + 1}`] = polarAt(203, 4.76, deg);
  }

  const skin = (a) => neckR(a), bed = (a) => skin(a) + 1.15;
  add(spun([[113, 34.5], [122.4, 34.5], [122.4, 27.6], [120.8, 27.6], [120.8, 33.3], [113, 33.3]], "plastic"), "coil-frame");
  const lined = [114.5, 117, 120, 122.5, 125, 128, 131, 135, 140, 148, 157];
  add(spun([...lined.map((a) => [a, skin(a) + 1.05]), ...lined.slice().reverse().map((a) => [a, skin(a) + 0.25])], "plastic"), "coil-frame");
  add(turnedArc([[149.8, 24.4], [151.4, 24.4], [151.4, 16.2], [149.8, 16.2]], -138, 138, "plastic"), "coil-frame");
  add(turnedArc([[154.4, 24.4], [156, 24.4], [156, 18.4], [154.4, 18.4]], -138, 138, "plastic"), "coil-frame"); for (const [from, to] of [[-138, 39.5], [56.5, 138]]) add(turnedArc([[156, 24.4], [160.8, 24.4], [160.8, 22.9], [156, 22.9]], from, to, "plastic"), "coil-frame"); add(spun([[154.4, 18.4], [156, 18.4], [156, 11.05], [154.4, 11.05]], "plastic"), "coil-frame");
  for (let i = 0; i < 8; i++) if (i !== 4) add(bar(polarAt(152.9, 20.3, i * 45 + 22.5), [3, 7.8, 1.3], INWARD, outAt(i * 45 + 22.5), "plastic"), "coil-frame");
  add(cuboid(156, 161.5, 18.8, 24.6, -12.4, 12.2, "plastic", { density: 0.45 }), "coil-frame");
  for (const h of [-10.5, 9.4]) add(cuboid(154.4, 156, BOX.y1 - 0.1, -15.4, h - 0.9, h + 0.9, "plastic"), "coil-frame");
  for (const h of [-10.4, 0, 10.2]) add(along(152.6, 19.5, h, 3.4, 0, 0, h ? 1.4 : 2.2, "plastic"), "coil-frame");
  add(spun([[156, 12.6], [169.4, 12.6], [169.4, 10.95], [156, 10.95]], "nylon"), "coil-frame");
  for (let i = 0; i < 8; i++) add(bar(polarAt(166.4, 11.78, i * 45), [6, 1.55, 1.2], INWARD, outAt(i * 45), "nylon", { density: -1 }), "coil-frame");
  for (const deg of [90, 270]) add(p.array(INWARD, 5, [bar(polarAt(123.6, 26.8, deg), [2.4, 2.2, 5], INWARD, outAt(deg), "plastic")], "plastic", { at: tubeAt(0), phase: -48, sweep: 96 }), "coil-frame");

  const front = 125.8, back = 147.6, ringIn = spline([front, 131, 137, back], [20.6, 17.6, 16.2, 15.3]), ringOut = (a) => mix(24.6, 22.6, (a - front) / (back - front)), steps = [front, 128, 131, 134, 137, 142, back];
  const half = spun([...steps.map((a) => [a, ringOut(a)]), ...steps.slice().reverse().map((a) => [a, ringIn(a)])], "ferrite");
  add(half, "coil-core");
  for (const y of [1, -1]) for (let i = 0; i + 1 < steps.length; i++) { const a = (steps[i] + steps[i + 1]) / 2; add(cuboid(steps[i], steps[i + 1], y * ringIn(a), y * ringOut(a), -0.12, 0.12, "ferrite", { density: -1 }), "coil-core"); }
  for (let layer = 0; layer < 3; layer++) for (const deg of [90, 270]) {
    const r = 0.33, up = 0.36 + layer * 0.72, u = 0.36 + Math.min(layer, 1) * 0.5, turn = [[front - u, ringIn(front) - u], [131, ringIn(131) - u], [137, ringIn(137) - u], [back + u, ringIn(back) - u], [back + u, ringOut(back) + up], [front - u, ringOut(front) + up], [front - u, ringIn(front) - u]];
    add(p.array(INWARD, 46 - layer * 3, [p.wire(turn.map(([a, q]) => polarAt(a, q, deg)), r, "copper", { smooth: false })], "copper", { at: tubeAt(0), phase: -42 + layer * 1.4, sweep: 84 - layer * 2.8 }), "coil-field");
  }

  for (const side of [90, 270]) for (let k = 0; k < 15; k++) {
    const spread = mix(24, 84, k / 14), row = k % 3, col = Math.floor(k / 3), af = 120 - col * 1.08, rf = Math.max(skin(af) + 1.75, 28.2 + row * 1.08 + col * 0.55), ab = 149.8 + col * 0.95, rb = 11.9 + row * 1.05, lift = (a) => bed(a) + 0.5;
    const bend = (a, r, from, to, m) => Array.from({ length: m + 1 }, (_, i) => polarAt(a, r, mix(from, to, i / m))), run = [124, 127, 130, 134, 139, 145], edge = (deg) => run.map((a) => polarAt(a, lift(a), deg));
    const steps = Math.max(4, Math.round(spread / 6));
    add(p.wire([...bend(af, rf, side - spread, side + spread, steps * 2), ...edge(side + spread), ...bend(ab, rb, side + spread, side - spread, steps), ...edge(side - spread).reverse(), polarAt(af, rf, side - spread)], 0.5, "copper", { smooth: false }), "coil-line");
  }

  for (const y of [1, -1]) {
    add(along(139.1, y * 26.2, -0.5, 0, 0, 17.4, 1.5, "steel"), "coil-clamps");
    for (const h of [5.4, -7.2]) {
      add(cuboid(134.8, 143.4, y * 22.95, y * 29.6, h - 0.6, h + 0.6, "steel"), "coil-clamps");
      add(along(139.1, y * 26.2, h > 0 ? h + 1.7 : h - 1.5, 0, 0, h > 0 ? 2.2 : 1.8, 3, "steel"), "coil-clamps");
    }
  }
  add(spun([[163.4, 13.35], [170.2, 13.35], [170.2, 12.65], [163.4, 12.65]], "steel"), "coil-clamps");
  for (const y of [-3.6, 3.6]) add(cuboid(163.4, 170.2, y - 0.5, y + 0.5, 12.8, 20.4, "steel"), "coil-clamps");
  add(along(166.8, -2.4, 17, 0, 21, 0, 1.45, "steel"), "coil-clamps");
  add(along(166.8, 9.6, 17, 0, 2.6, 0, 3, "steel"), "coil-clamps");
  add(cuboid(163.9, 169.7, -7.6, -4.2, 14.1, 19.9, "steel"), "coil-clamps");
  add(cuboid(165.8, 167.8, 10.2, 11, 14.2, 19.8, "steel", { density: -1 }), "coil-clamps");

  for (const deg of [90, 36, 0, -36, -90, -144, 180, 144]) {
    add(bar(polarAt(124.7, 36.4, deg), [4.5, 12.5, 10.5], INWARD, outAt(deg), "ferrite"), "coil-magnets");
    add(p.cyl(polarAt(124.7, 35.6, deg), INWARD, 1.35, 4.5, "ferrite", { density: -1 }), "coil-magnets");
    add(p.cyl(polarAt(126.6, 35.6, deg), INWARD, 1.3, 10.6, "plastic"), "coil-frame");
    add(bar(polarAt(121.9, 34.4, deg), [1, 4.6, 6], INWARD, outAt(deg), "plastic"), "coil-frame");
    marks[`magnet ${deg}`] = polarAt(125.5, 36.4, deg);
  }
  for (const [a, deg] of [[157.4, 158], [159, 48]]) {
    add(spun([[a - 0.55, 18.5], [a + 0.55, 18.5], [a + 0.55, 12.75], [a - 0.55, 12.75]], "steel", { density: 0.8 }), "coil-centring");
    add(bar(polarAt(a, 21.8, deg), [1.1, 7.4, 6], INWARD, outAt(deg), "steel", { density: 0.8 }), "coil-centring");
    add(p.cyl(polarAt(a, 25.4, deg), INWARD, 3, 1.1, "steel", { density: 0.8 }), "coil-centring");
  }
  add(spun([[170.6, 10.75], [180.4, 10.75], [180.4, 10.1], [170.6, 10.1]], "pvc"), "coil-frame");

  const B = BOX, w = 1.4;
  add(cuboid(B.a0, B.a1, B.y0, B.y0 + w, B.h0, B.h1, "plastic"), "coil-box");
  add(cuboid(B.a1 - w, B.a1, B.y0 + w, B.y1, B.h0, B.h1, "plastic"), "coil-box");
  add(cuboid(B.a0, B.a0 + w, B.y0 + w, -25.6, B.h0, B.h1, "plastic"), "coil-box");
  for (const h of [B.h0 + w / 2, B.h1 - w / 2]) { add(cuboid(B.a0 + w, B.a1 - w, B.y0 + w, -25.6, h - w / 2, h + w / 2, "plastic"), "coil-box"); add(cuboid(149.4, B.a1 - w, -25.6, B.y1, h - w / 2, h + w / 2, "plastic"), "coil-box"); }
  for (const a of [143.5, 157.5]) for (const h of [-11, 7]) { add(p.tube(tubeAt(a, B.y0 - 0.7, h), ACROSS, 2.6, 1.3, 1.4, "plastic"), "coil-box"); add(p.cyl(tubeAt(a, B.y0 + 2.85, h), ACROSS, 0.9, 3, "solder"), "coil-box"); }

  const S = SOCKET, o = tubeAt(0, S.y);
  const own = (loop, material, extra = {}) => p.turned(INWARD, loop, material, { at: o, ...extra });
  add(own([[201, 10.6], [206, 10.6], [206, 13.3], [214.2, 13.3], [215, 12.6], [215, 2.3], [212.6, 2.3], [212.6, 11.6], [207.4, 11.6], [207.4, 7], [201, 7]], "nylon"), "socket-body");
  add(own([[202, 3.4], [212.6, 3.4], [212.6, 2.7], [202, 2.7]], "nylon"), "socket-body");
  add(own([[210.9, 6.2], [211.7, 6.2], [211.7, 2.9], [210.9, 2.9]], "brass"), "socket-contacts");
  add(own([[212.7, 2.2], [214.4, 2.2], [214.4, 1.5], [212.7, 1.5]], "brass"), "socket-contacts");
  add(bar(plus(tubeAt(210.5, S.y), outAt(67.5), 14), [7, 5, 2], INWARD, roundAt(67.5), "nylon"), "socket-body");
  for (let k = 0; k < 7; k++) {
    const deg = PIN(k), out = outAt(deg);
    add(bar(plus(tubeAt(208.9, S.y), out, 12.43), [2.4, 2.4, 1.86], INWARD, roundAt(deg), "nylon", { density: -1 }), "socket-body");
    add(p.tube(plus(tubeAt(205, 0), out, 4.76), INWARD, 0.95, 0.52, 5.6, "brass"), "socket-contacts");
    add(p.strip([plus(tubeAt(207.4, 0), out, 5.2), plus(tubeAt(208.4, 0), out, 6.4), plus(tubeAt(208.4, S.y), out, 9.9)], INWARD, 1.8, 0.4, "brass", { smooth: false }), "socket-contacts");
  }
  marks["tube face"] = tubeAt(0);
  marks["tube axis at the socket"] = tubeAt(215);
  marks["anode"] = anodeAt.at;
  return { marks };
}
