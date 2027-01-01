import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";
import { mix, plus, unit, onFace, INWARD, OUTWARD, UPWARD, ACROSS, arcOf, rectOf, ringOf, hull, leanPlate, plateX, plateY, plateZ, block, bar, leanBar, profile, band, arcTube, screw } from "./shape.mjs";

const T = 1;
export const PARTS = [
  { id: "chassis-floor", assembly: "chassis", label: "Chassis floor: steel sheet 1 mm thick that slopes with the drive, with four openings over the logic board", material: "steel" },
  { id: "chassis-front", assembly: "chassis", label: "Chassis front: the flange that screws to the bezel, open for the drive", material: "steel" },
  { id: "chassis-rear", assembly: "chassis", label: "Chassis rear wall: five round openings and a folded top edge", material: "steel" },
  { id: "chassis-rails", assembly: "chassis", label: "Chassis rails: two side plates with folded ledges, the logic board slides on them", material: "steel" },
  { id: "chassis-gussets", assembly: "chassis", label: "Chassis corners: five triangular webs with holes", material: "steel" },
  { id: "chassis-screws", assembly: "chassis", label: "Chassis screws: five to the bezel, one for the earth wire", material: "steel" },
  { id: "chassis-bolts", assembly: "bolts", label: "Drive screws: four, from below through the chassis into the drive's carrier", material: "steel" },
  { id: "shroud", assembly: "shroud", label: "Port shroud: tinned steel round the ports and under the rear of the logic board", material: "steel" },
];

export const floorZ = (x) => 61.7 + 0.1 * x;
export const RAILS = { right: 116.4, left: -110.2, inner: [115.4, -109.2] };
export const EARTH = { at: [-262.2, -52.1, 67.1], out: [-1, 0, 0] };
export const FLANGE = { d: -25.2, screws: [[95.85, 68.3], [-34.3, 68.4], [108.5, 9.5], [-57, 14], [-96, 27]] };
const HERE = dirname(fileURLToPath(import.meta.url)), read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8")), PLACE = read("place.json"), CARRIER = read("drive.json").carrier;
export const DRIVE_SCREWS = [CARRIER.wideTaps[1], CARRIER.wideTaps[2], CARRIER.narrowTaps[1], CARRIER.narrowTaps[2]].map(([u, v]) => [0, 1].map((i) => PLACE.drive[i] + u * PLACE.axes.drive.back[i] + v * PLACE.axes.drive.across[i] + CARRIER.flange[0] * PLACE.axes.drive.up[i]));

export const PLUGS = () => ({ "chassis.earth": { at: EARTH.at, out: EARTH.out } });

const smooth = (loop, r, n = 4) => {
  const out = [], m = loop.length;
  loop.forEach((q, i) => {
    const a = loop[(i + m - 1) % m], b = loop[(i + 1) % m], la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]), k = Math.min(r, la * 0.45, lb * 0.45), u = [(a[0] - q[0]) / la, (a[1] - q[1]) / la], v = [(b[0] - q[0]) / lb, (b[1] - q[1]) / lb];
    for (let j = 0; j <= n; j++) { const t = j / n; out.push([q[0] + u[0] * k * (1 - t) ** 2 + v[0] * k * t * t, q[1] + u[1] * k * (1 - t) ** 2 + v[1] * k * t * t]); }
  });
  return out;
};

const WINDOWS = {
  A: smooth([[-97.5, -80.2], [-95.6, -68.5], [-111, -52.2], [-168.5, -50], [-174.2, -57], [-174.2, -73], [-167.5, -78.8]], 6),
  B: smooth([[-187.2, -71.5], [-187.2, -50.4], [-239.2, -50.8], [-238.6, -72]], 3.5),
  C: smooth([[-198.5, -35.2], [-234, -35.4], [-234.6, 41], [-226, 64.2], [-216, 59.5], [-172, 14.5], [-167, 1], [-172, -9.5]], 7),
  E: smooth([[-130.5, 38], [-143, 33.8], [-154, 37], [-190.5, 79], [-187, 88], [-131.5, 85.2]], 7),
};

export function build(add) {
  const FL = "chassis-floor", FR = "chassis-front", RW = "chassis-rear", RL = "chassis-rails", GU = "chassis-gussets", SC = "chassis-screws", x0 = -25.2, x1 = -261.7;
  const plan = [[x0, -74.5], [-54.5, -74.5], [-69.6, -106.9], [-69.6, -110.2], [-208.8, -110.2], [-208.8, -106], [-214, -106], [-214, -110.2], [x1, -110.2], [x1, 81], [-242, 81], [-242, 101], [x1, 101], [x1, 112], [-264, 112], [-264, 116.4], [-214, 116.4], [-214, 112.4], [-208.8, 112.4], [-208.8, 116.4], [-79.5, 116.4], [-79.5, 112.4], [-77, 112.4], [-77, 116.4], [x0, 116.4]].map(([x, y]) => [Math.max(x, x1), y]);
  const holes = [...Object.values(WINDOWS), rectOf(-61, -46, -50, -6, 1.2), rectOf(-61, 8, -50, 48, 1.2), ringOf(-222, -43, 1.5, 12), ringOf(-172.8, -94, 1.5, 12), ...DRIVE_SCREWS.map(([x, y]) => ringOf(x, y, 1.9, 14))];
  add(hull({ side: [[[x0, floorZ(x0)], [x1, floorZ(x1)], [x1, floorZ(x1) - T], [x0, floorZ(x0) - T]], -112, 118], top: [[plan, ...holes], 20, 70] }, "steel"), FL);
  const bead = (xa, xb, y) => { for (const s of [-1, 1]) add(bar([(xa + xb) / 2, y + s * 2, floorZ((xa + xb) / 2) + 0.5], [Math.abs(xb - xa) / -INWARD[0], 0.7, 1.4], INWARD, ACROSS, "steel"), FL); };
  bead(-80, -202, -96); bead(-167.5, -231, 103); bead(-195, -240, 88);
  for (const [x, y] of [[-55.5, -26], [-55.5, 28]]) add(bar([x + 5, y, floorZ(x) + 3.4], [6.6, 40, T], UPWARD, ACROSS, "steel"), FL);

  const w0 = FLANGE.d, w1 = FLANGE.d + T, foot = -9.6, tall = 80.3;
  const frame = [[-111, 77.8], [-75, 78.4], [-71.5, tall], [116.4, tall], [116.4, foot], [100, foot], [100, 0], [106, 4], [106, 60.2], [54.3, 61.2], [53, 69.8], [13.5, 69.8], [10.8, 61.1], [-42, 60.2], [-42, 0], [-38, foot], [-74.5, foot], [-74.5, 18], [-111, 18]];
  add(leanPlate([frame, ringOf(-95.1, 61.4, 6, 24), ringOf(-57.4, 35.2, 4.6, 20), ...FLANGE.screws.map(([y, s]) => ringOf(y, s, 2.4, 16))], w0, w1, "steel", { ends: 2 }), FR);
  add(leanBar(-42, 106, tall - T, tall, w0 - 6, w0, "steel"), FR);
  add(leanBar(-111.9, -110.9, 18, 77.8, w0 - 11, w1, "steel"), FR);
  add(leanBar(-104, -88, 26, 44, w0 - 0.6, w0, "steel"), FR);

  const X = -261.2, holesOf = [[78.7, 52.3, 10.9], [38.8, 55.1, 10.6], [0.4, 55.1, 10.6], [-38, 55.2, 10.6], [-76.3, 52.6, 10.9]];
  add(plateX([[[-110.2, floorZ(X) - T], [81, floorZ(X) - T], [81, 37.4], [101, 37.4], [101, floorZ(X) - T], [112, floorZ(X) - T], [112, 71.2], [-110.2, 71.2]], ...holesOf.map(([y, z, r]) => ringOf(y, z, r, 32)), ...[[97.2, 45.5], [-96.9, 45.7]].map(([y, z]) => ringOf(y, z, 1.9, 12)), rectOf(97, 58, 100.6, 62, 0.6), rectOf(-103, 57.5, -99.4, 61.5, 0.6), ringOf(-52.1, 67.1, 1.5, 12)], X - T / 2, X + T / 2, "steel"), RW);
  add(plateZ([[X, -106], [X, 108], [X + 9.5, 104], [X + 9.5, -102]], 70.2, 71.2, "steel"), RW);
  for (const [y, z, r] of [holesOf[0], holesOf[4]]) add(p.tube([X + 1.3, y, z], "x", r + 0.9, r, 1.8, "steel"), RW);

  const rail = (m) => {
    const y = m > 0 ? RAILS.right : RAILS.left, a = Math.min(y, y - m * T), b = Math.max(y, y - m * T), front = m > 0 ? -79.8 : -69.6, edge = [[front, floorZ(front)], [-208.8, floorZ(-208.8)], [-207.2, 19], [-204, 13.7], [-200, 12.1], [-195.6, 13], [-195.4, 14.6], [-166.8, 14.6], [-165.6, 12.4], [-157.6, 11.8], [-155.9, 14.6], [-127.4, 14.6], [-126.2, 12.6], [-118.4, 12.4], [-117, 14.6], [-87.6, 14.6], [-86.4, 12.4], [m > 0 ? -78.4 : -68.4, 12.6], [m > 0 ? -76.6 : -66.8, 14.6]];
    const win = [[-87.6, -116.6], [-127.6, -156], [-167, -195.4]].map(([p0, p1]) => rectOf(p1, 18.2, p0, 22.5, 1.4, 3)), spots = [[-93.3, 36.8, 7.1], [-113.7, 35.5, 5.9], [-134.1, 34.4, 4.9], [-151.7, 33.3, 3.9]].map(([x, z, r]) => ringOf(x, z, r, 24));
    add(plateY([edge, ...win, ...spots], a, b, "steel"), RL);
    for (const [p0, p1] of [[-88.4, -116.2], [-128.2, -155.2], [-167.6, -194.6]]) {
      const yi = y - m * T, out = Math.min(yi, yi - m * 5.9), top = Math.max(yi, yi - m * 5.9);
      add(block(p1, p0, out, top, 13.75, 14.75, "steel"), RL);
      add(arcTube([p0, yi - m * 5.9, 13.25], [p1, yi - m * 5.9, 13.25], 1.5, 1, [0, 0, 1], [0, -m, 0], "steel"), RL);
    }
    for (const x of [-82.3, -122.2, -161.6, -200.6]) add(p.cyl([x, y + m * 0.25, 17.4], "z", 0.9, 5.4, "steel", { density: 0.4 }), RL);
  };
  rail(1); rail(-1);
  for (const [a, b] of [[78.34, 2.87], [157.44, 2.97]]) { const q = PLACE.axes.analog, c = PLACE.analog.map((v, i) => v + a * q.back[i] + (b - 0.45) * q.up[i]); add(bar([c[0], -112.8, c[2]], [11.2, 5.2, 0.9], q.back, ACROSS, "steel"), RL); }

  const tri = (loop, y0, y1, hole) => add(plateY([smooth(loop, 1.5, 3), ...hole.map(([x, z, r]) => ringOf(x, z, r, 26))], y0, y1, "steel"), GU);
  const fx = (z) => onFace(0, (z - 71.06 + 25.2 * 0.0996) / 0.99503, FLANGE.d)[0];
  tri([[fx(148.3), 148.3], [fx(148.3) - 3.4, 147.6], [-77.2, 64], [-77.2, 54.2], [x0 + 0.3, floorZ(x0) - T]], 115.4, 116.4, [[-45.9, 77.1, 11.6], [-41, 103.8, 4.8]]);
  tri([[fx(147), 147], [fx(147) - 4.4, 146.2], [-53.5, 113], [-54.4, floorZ(-54.4)], [x0 + 0.2, floorZ(x0)]], -75.5, -74.5, [[-40.5, 101, 5]]);
  const back = [[-214.3, floorZ(-214.3)], [-253.4, 70.8], [-260.7, 70.8], [-260.7, floorZ(-261) - T], [-216, floorZ(-216) - T]];
  tri(back, 115.4, 116.4, [[-247.7, 49.2, 5.3]]); tri(back, -110.2, -109.2, [[-247.7, 49.2, 5.3], [-256.5, 52.6, 1.3], [-256.4, 42.1, 1.3]]);
  add([block(X - T / 2, X + T / 2, 112, 116.4, floorZ(X), 70.6, "steel")], GU);

  for (const [y, s] of FLANGE.screws) add(screw(onFace(y, s, FLANGE.d - 1.1), OUTWARD, { head: 4.1, tall: 2.6, washer: 5.6, thick: 1.1, shank: 2.11, length: 13 }), SC);
  for (const [x, y] of DRIVE_SCREWS) add(screw([x, y, floorZ(x) - T - 0.8], UPWARD, { head: 2.8, tall: 1.9, washer: 3.1, thick: 0.8, shank: 1.75, length: 10, pitch: 0.7, drive: "phillips" }), "chassis-bolts");
  add(screw([-262.52, -52.1, 67.1], [1, 0, 0], { head: 3.4, tall: 2.2, shank: 1.75, length: 9.5, pitch: 0.794, drive: "phillips" }), SC);

  const LOW = -269.1, HIGH = -266.8, arcs = (cy, cz, r, a0, a1) => arcOf(cy, cz, r, a0, a1, 10);
  const upper = [[113, 34.5], [113, 51], [111.6, 52.6], [92.8, 52.6], [91.4, 51.4], ...arcs(80.3, 52.4, 10.8, -8, -172), [68.6, 52.6], [-57.6, 52.8], ...arcs(-71.8, 51.4, 11.2, -8, -172), [-85.2, 52], [-106.6, 52], [-108.4, 50.4], [-109.4, 34.5]];
  const port = (y0, y1) => rectOf(y0, 16.6, y1, 29, 2, 3), jacks = [88.15, 63.16, 50.59, 11.65, -8.05, -55.27];
  add(plateX([upper, ...[[97.2, 45.5], [-96.9, 45.7]].map(([y, z]) => rectOf(y - 2.4, z - 3.4, y + 2.4, z + 3.4, 2.3, 4))], HIGH - 0.25, HIGH + 0.25, "steel"), "shroud");
  add(hull({ side: [[[HIGH - 0.27, 34.5], [HIGH + 0.27, 34.5], [LOW + 0.27, 31.4], [LOW - 0.27, 31.4]], -109.6, 113] }, "steel"), "shroud");
  add(plateX([[[113, 11.6], [113, 31.4], [-109.6, 31.4], [-110.6, 11.6]], port(65.8, 85.6), port(14.4, 47.8), port(-52.8, -10.6), ...jacks.map((y) => ringOf(y, 23.1, 3.1, 14)), ringOf(101.4, 23.3, 4.2, 18), ringOf(-76.68, 23.67, 7.1, 24), ringOf(-92.56, 23.67, 7.1, 24)], LOW - 0.25, LOW + 0.25, "steel"), "shroud");
  for (const [x, y0, y1, z] of [[HIGH, -61, 67.5, 44.9], [LOW, -108, 108, 14.2]]) add(p.strip([[x - 0.42, y0, z], [x - 0.42, y1, z]], "z", 2.2, 0.35, "steel", { smooth: false }), "shroud");
  add(arcTube([LOW + 1.55, -110.6, 11.6], [LOW + 1.55, 113, 11.6], 1.8, 0.5, [-1, 0, 0], [0, 0, -1], "steel"), "shroud");
  add(plateZ([[LOW + 1.55, -110.6], [LOW + 1.55, 113], [-180, 105], [-180, -103]], 9.8, 10.3, "steel"), "shroud");
  return { marks: { "chassis right rail hole": [-93.3, RAILS.right, 36.8], "chassis rear hole": [X, 0.4, 55.1], "chassis top right": onFace(116, tall, FLANGE.d), "chassis earth": EARTH.at,
    "chassis flange screw right": onFace(...FLANGE.screws[0], FLANGE.d), "chassis flange screw left": onFace(...FLANGE.screws[1], FLANGE.d), "chassis web hole low": [-45.9, 115.9, 77.1], "chassis web hole high": [-41, 115.9, 103.8], "chassis floor under the drive": [-68, 107, floorZ(-68)] } };
}
