import * as p from "../../kit/parts.mjs";
import { rect, circle, frame, r2 } from "./tools.mjs";
import { PORTS } from "./housing.mjs";

const ST = "steel", PL = "plastic", TOP = 30.62;

export function rearPorts(k, L, part, front) {
  const { add, box, plate, disc, ring, wall, fence, wire } = k, D = 1.7, NI = "nickel", CU = "copper";
  const face = (loops, y, t, material, who, extra = {}) => add(p.outline(loops, t, material, { view: "side", z: y, smooth: false, ...extra }), who), leaf = (loops, x, t, material, who, extra = {}) => add(p.outline(loops, t, material, { view: "front", z: x, smooth: false, ...extra }), who);
  const tray = { x0: -45.2, x1: -18.3, y0: 46.35, y1: 57.7, z0: 13.7 };
  plate([rect(tray.x0, tray.y0, tray.x1, tray.y1, 0.8), ...PORTS.usbBack.flatMap((x) => [55.3, 49.2].map((y) => circle(1.3, [x, y], 24)))], tray.z0, tray.z0 + 0.25, ST, part);
  for (const x of PORTS.usbBack) for (const y of [55.3, 49.2]) add(p.cone([x, y, tray.z0 + 0.42], "z", [1.0, 1.3], 0.35, ST, { inner: 0.85, inner2: 1.15 }), part);
  wall([[tray.x0, 57.6], [tray.x0, 48.0]], 0.22, tray.z0 + 0.25, 25.6, ST, part); wall([[tray.x1, 57.6], [tray.x1, 48.0]], 0.22, tray.z0 + 0.25, 28.6, ST, part);
  wall([[tray.x0 + 1.4, tray.y0], [tray.x1 - 1.4, tray.y0]], 0.22, tray.z0 + 0.25, 30.0, ST, part);
  for (const x of [-35.95, -27.45]) for (const z of [14.8, 29.2]) { add(p.cyl([x, 55.3, z], "y", 0.88, 8.2, PL, { density: D }), part); add(p.cyl([x, 60.6, z], "y", 0.88, 2.4, PL, { density: D }), front); }
  const rows = [48.0, 48.4, 48.8, 49.2, 50.5, 50.9, 51.3, 51.7, 53.2, 53.6, 54.0, 54.4];
  for (const x of PORTS.usbBack) {
    const h = 3.38, z0 = 15.45;
    box(x - h + 0.6, 47.1, z0, x + h - 0.6, 58.8, z0 + 0.2, ST, part); box(x - h + 0.5, 56.7, 28.5, x + h - 0.5, 58.8, 28.7, ST, part);
    wall([[x - h, 58.8], [x - h, 48.0], [x - h + 1.0, 46.95], [x + h - 1.0, 46.95], [x + h, 48.0], [x + h, 58.8]], 0.2, z0 + 0.4, 30.4, ST, part);
    frame(add, part, ST, { x, z: 22.08, y0: 58.83, y1: 59.08, w: h + 0.1, h: 6.62, r: 0.9, hole: [1.85, 5.6] });
    box(x - h + 0.2, 47.1, 16.1, x + h - 0.2, 55.8, 30.3, PL, part, { density: D * 0.72 }); box(x - 0.25, 46.55, 29.6, x + 0.75, 47.0, 32.0, "solder", part, { density: 0.6 });
    leaf([[[47.2, -18.5], [55.7, -18.5], [55.7, -17.0], [56.3, -17.0], [56.3, -19.0], [59.4, -19.0], [59.4, -25.4], [56.3, -25.4], [56.3, -27.4], [55.7, -27.4], [55.7, -30.2], [47.2, -30.2]], rect(49.3, -29.0, 52.6, -28.5), rect(49.3, -27.1, 52.6, -26.6), rect(49.3, -25.1, 52.6, -24.5), rect(49.3, -22.6, 51.5, -22.0), rect(52.9, -23.0, 53.8, -21.2)], x, 0.18, ST, part);
    box(x - 0.09, 59.4, 19.0, x + 0.09, 61.05, 25.4, ST, front);
    for (const s of [-1, 1]) { const zc = 22.15 + s * 4.6; wire([[x, 56.2, zc - s * 0.55], [x, 56.2, zc + s * 0.35], [x, 56.6, zc + s * 0.42], [x, 59.4, zc + s * 0.42]], 0.17, ST, part); wire([[x, 59.4, zc + s * 0.42], [x, 60.8, zc + s * 0.4], [x, 61.2, zc + s * 0.05], [x, 60.9, zc - s * 0.32], [x, 60.2, zc - s * 0.36]], 0.17, ST, front); }
    box(x - 0.34, 56.3, 18.7, x + 0.34, 59.4, 25.7, PL, part, { density: D }); box(x - 0.34, 59.4, 18.7, x + 0.34, 61.2, 25.7, PL, front, { density: D });
    for (const s of [-1, 1]) {
      box(x + s * 0.65 - 0.07, 56.35, 19.0, x + s * 0.65 + 0.07, 58.3, 25.35, ST, part); box(x + s * 0.72 - 0.4, 55.85, 18.7, x + s * 0.72 + 0.4, 56.1, 25.6, ST, part);
      rows.forEach((y, i) => { const z = 19.4 + i * 0.5, a = x + s * 0.53, b = x + s * 0.42; wire([[a, y, 30.6], [a, y, r2(z + 1.0)], [a, y + 0.3, r2(z + 0.3)], [a, y + 1.0, z], [a, 55.8, z], [b, 56.4, z], [b, 59.4, z]], 0.1, CU, part, { density: 0.9 }); });
      add(p.lineup(12, [0, 0, 0.5], [p.box([x + s * 0.42, 60.2, 19.4], [0.14, 1.6, 0.26], CU)], CU), front);
    }
  }
  const H = { x0: -17.0, x1: -1.25, y0: 44.1, y1: 58.9, z0: 18.42 };
  plate(rect(H.x0 + 0.1, H.y0, H.x1 - 0.1, H.y1, 0.6), H.z0, H.z0 + 0.22, ST, part);
  wall([[H.x0, 58.9], [H.x0, 45.0], [H.x0 + 0.9, H.y0], [H.x1 - 0.9, H.y0], [H.x1, 45.0], [H.x1, 58.9]], 0.22, H.z0 + 0.25, 25.6, ST, part); wall([[H.x0, 49.3], [H.x0, 45.0], [H.x0 + 0.9, H.y0], [H.x1 - 0.9, H.y0], [H.x1, 45.0], [H.x1, 49.3]], 0.22, 25.6, 30.3, ST, part);
  for (const x of [H.x0, H.x1]) { box(x - 0.11, 49.7, 26.5, x + 0.11, 51.7, 30.7, ST, part); box(x - 0.11, 55.6, 25.6, x + 0.11, 56.6, 30.7, ST, part); }
  plate([[-16.4, 58.9], [-1.85, 58.9], [-1.85, 51.9], [-16.4, 51.9]], 26.0, 26.2, ST, part); for (const [x, s] of [[H.x0, 1], [H.x1, -1]]) add(p.box([x + s * 0.32, 55.4, 25.8], [0.75, 7.0, 0.2], ST, { u: [0.78, 0, s * 0.62], v: [0, 1, 0] }), part);
  box(-16.2, 51.75, 26.2, -2.1, 51.95, 29.8, ST, part, { density: 0.5 });
  face([rect(-18.1, -27.6, -0.15, -16.8, 1.6), rect(-16.9, -26.1, -1.35, -18.5, 1.0)], 59.2, 0.25, ST, part);
  for (const x of [-14.4, -9.4, -4.4]) for (const [a, b] of [[[52.6, 26.0], [56.0, 25.75]], [[56.0, 25.75], [57.6, 25.2]], [[57.6, 25.2], [58.8, 24.25]], [[58.8, 24.25], [59.4, 24.75]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); add(p.box([x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [1.7, l, 0.16], ST, { u: [1, 0, 0], v: [0, r2((b[0] - a[0]) / l, 1e4), r2((b[1] - a[1]) / l, 1e4)] }), part); }
  for (const x of [-14.1, -11.95, -9.4, -6.95, -4.7]) for (const [a, b] of [[[52.4, 18.75], [55.6, 19.0]], [[55.6, 19.0], [57.6, 19.4]], [[57.6, 19.4], [58.6, 20.2]], [[58.6, 20.2], [59.3, 19.7]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); add(p.box([x, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [1.3, l, 0.16], ST, { u: [1, 0, 0], v: [0, r2((b[0] - a[0]) / l, 1e4), r2((b[1] - a[1]) / l, 1e4)] }), part); }
  for (const [x, s] of [[H.x0, 1], [H.x1, -1]]) { box(x + s * 0.12, 51.8, 21.0, x + s * 0.34, 53.6, 23.8, ST, part); for (const z of [21.05, 23.7]) box(x + s * 0.34, 51.8, z - 0.1, x + s * 1.35, 53.6, z + 0.1, ST, part); wall([[x + s * 0.24, 53.6], [x + s * 0.8, 56.6], [x + s * 0.2, 58.6]], 0.18, 21.9, 22.9, ST, part); }
  box(-16.7, 44.5, 18.8, -1.55, 51.5, 29.8, PL, part, { density: D * 0.72 }); box(-14.6, 51.5, 21.95, -3.6, 58.4, 22.45, PL, part, { density: D });
  const tails = [[-14.3, 0], [-13.83, 1], [-13.2, 0], [-12.45, 2], [-11.98, 1], [-11.4, 2], [-10.7, 0], [-10.15, 1], [-9.6, 0], [-8.93, 2], [-8.25, 1], [-7.83, 2], [-7.1, 0], [-6.58, 1], [-6.0, 0], [-5.35, 2], [-4.78, 1], [-4.28, 2], [-3.83, 0]];
  for (const [i, [x, row]] of tails.entries()) { const nose = -13.5 + i * 0.5, y = [49.35, 48.05, 46.8][row], z = i % 2 ? 21.8 : 22.62; wire([[nose, 58.5, z], [nose, 52.2, z], [x, 50.8, z], [x, y + 0.6, z], [x, y, z + 0.6], [x, y, TOP + 0.5]], 0.13, CU, part); }
  const R = { x0: 2.35, x1: 17.1, y0: 40.95, y1: 58.9 }, prof = [[18.75, 41.0], [13.72, 50.85], [13.6, 58.9]], mid = (R.x0 + R.x1) / 2;
  for (const [a, b] of [[prof[0], prof[1]], [prof[1], prof[2]]]) { const dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy); add(p.box([mid, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2], [R.x1 - R.x0, l, 0.24], ST, { u: [1, 0, 0], v: [0, r2(dy / l, 1e4), r2(dz / l, 1e4)] }), part); }
  for (const x of [R.x0, R.x1]) leaf([[[41.0, -30.6], [58.9, -30.6], [58.9, -13.75], [50.9, -13.9], [41.0, -18.9]], rect(49.4, -22.2, 56.7, -18.9, 1.5, 4)], x, 0.22, ST, part);
  face([rect(1.0, -31.0, 18.45, -12.1, 0.9), rect(2.6, -29.6, 16.85, -13.9, 0.6)], 59.2, 0.25, ST, part);
  wall([[R.x0 + 0.12, R.y0], [R.x1 - 0.12, R.y0]], 0.22, 18.9, TOP, ST, part);
  box(R.x0 + 0.4, 48.8, 29.25, R.x1 - 0.4, 58.6, 29.45, ST, part); box(4.4, 47.6, 28.25, 14.9, 48.9, 28.45, ST, part); box(4.4, 48.7, 28.45, 14.9, 48.9, 29.25, ST, part);
  for (const s of [-1, 1]) {
    const at = (d) => mid + s * (mid - R.x0 - d), pair = (a, b) => [Math.min(at(a), at(b)), Math.max(at(a), at(b))], [a0, a1] = pair(0.14, 0.38), [b0, b1] = pair(0.38, 2.05);
    box(a0, 46.9, 18.25, a1, 49.6, 22.85, ST, part); for (const z of [18.35, 22.75]) box(b0, 46.9, z - 0.1, b1, 49.6, z + 0.1, ST, part); wall([[at(0.26), 49.6], [at(1.2), 53.1], [at(1.75), 55.2], [at(0.95), 56.3]], 0.2, 19.5, 21.8, ST, part);
    const [c0, c1] = pair(0.3, 3.9); box(c0, 49.0, 23.9, c1, 58.2, 29.1, PL, part, { density: D * 0.5 });
  }
  box(6.25, 49.0, 27.3, 13.2, 58.2, 29.1, PL, part, { density: D * 0.5 }); box(2.8, 46.5, 14.9, 16.6, 57.4, 15.6, PL, part, { density: D }); box(3.0, 41.4, 20.2, 16.45, 48.3, 28.1, PL, part, { density: D * 0.62 });
  for (let i = 0; i < 8; i++) { const x = r2(6.08 + i * 1.03), run = [[44.97, 18.5], [48.33, 16.6], [54.0, 16.67], [55.17, 15.95], [56.3, 15.95], [56.8, 16.5], [56.5, 17.07], [48.83, 20.33]]; wire([...(i % 2 ? [[43.67, TOP + 0.5], [43.67, 22.0], [44.93, 20.3]] : [[44.97, TOP + 0.5]]), ...run].map(([y, z]) => [x, y, z]), 0.17, CU, part); }
  add(p.cyl([9.7, 59.5, 15.15], "y", 0.66, 3.8, ST), front);
  for (const [x, y, w, h] of L.joints) box(x - w / 2, y - h / 2, 30.2, x + w / 2, y + h / 2, 32.05, "solder", part, { density: 0.55 });
  const B = [-47.2, 50.4]; ring(...B, 2.0, 0.6, 31.8, 32.65, ST, part); disc(...B, 2.0, 31.62, 31.85, ST, part); disc(...B, 0.85, 27.0, 32.0, ST, part);
  plate([rect(-49.0, 48.4, -45.6, 53.0), circle(0.95, B, 18)], 25.5, 27.0, ST, part); box(-49.0, 48.4, 27.0, -45.6, 53.0, 29.2, ST, part);
  add(p.cyl([-47.3, 54.6, 27.4], "y", 1.05, 3.2, ST), part); add(p.cyl([-47.15, 47.35, 27.45], "y", 0.58, 2.1, ST), part);
}
