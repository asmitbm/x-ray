import * as p from "../../kit/parts.mjs";

export const WHEELS = {
  rear: { x: 0, r: 15.57, y: 33.75, w: 11.4, tip: 33.3, bore: 1.49, dish: 5.9, open: true },
  front: { x: 111.2, r: 15.35, y: 33.15, w: 10.2, tip: 34.3, bore: 1.24, dish: 3.8 },
};

export function wheel(add, many, part, spec, side, F, x, z) {
  const { r, y, w, bore, dish, open } = spec, { tyre, rim } = part, at = [x, 0, z], out = side * (y + w / 2), s = -side, ring = (loop, m, to, extra = {}) => many(F.turned("y", loop.map(([a, b]) => [out + s * a, b]), m, { at, ...extra }), to);
  const R = 13.35, W = w;
  ring([[0.45, r - 1.0], [0.8, r - 0.62], [W - 0.8, r - 0.62], [W - 0.45, r - 1.0], [W - 0.25, R + 0.7], [W - 0.05, R - 0.35], [W - 0.75, R - 0.35], [W - 0.95, R + 0.02], [W - 2.3, R + 0.02], [W - 2.5, R + 0.45], [2.5, R + 0.45], [2.3, R + 0.02], [0.95, R + 0.02], [0.75, R - 0.35], [0.05, R - 0.35], [0.25, R + 0.7]], "rubber", tyre, { density: 1.3 });
  const spot = (a, k) => [x, out + s * a, z + k], N = 28, tread = [];
  for (const q of [-1, 1]) for (const [d0, d1, slant] of [[0.12, 2.15, 0.62], [2.05, W / 2 - 1.25, 0.95]]) {
    const mid = (d0 + d1) / 2, len = (d1 - d0) / Math.cos(slant), c = F.at(spot(W / 2 + q * mid, r - 0.33)), swing = d0 < 1 ? mid * Math.tan(slant) : 1.45 + (mid - 2.1) * Math.tan(slant);
    tread.push(p.box([c[0] + swing - 2.2, c[1], c[2] - 0.02], [len, d0 < 1 ? 2.1 : 1.55, 0.62], "rubber", { u: [Math.sin(slant), s * q * Math.cos(slant), 0], v: [Math.cos(slant), -s * q * Math.sin(slant), 0], density: 1.3 }));
  }
  add(p.array("y", N, tread, "rubber", { at: F.at([x, 0, z]) }), tyre);
  add(p.array("y", 56, [-1, 1].map((q) => p.box(F.at(spot(W / 2 + q * (W / 2 - 0.92), r - 0.5)), [1.0, 0.62, 0.62], "rubber", { density: 1.3 })), "rubber", { at: F.at([x, 0, z]) }), tyre);

  const P = "plastic", D = { density: 1.15 };
  ring([[0.75, R], [0.75, R - 1.1], [1.7, R - 1.35], [1.95, R - 2.1], [dish, R - 2.35], [dish, R - 3.0], [dish + 1.7, R - 3.0], [dish + 1.9, R - 2.0], [W - 1.6, R - 1.45], [W - 0.75, R - 1.1], [W - 0.75, R], [W - 2.4, R], [W - 2.5, R - 0.35], [2.5, R - 0.35], [2.4, R]], P, rim, D);
  ring(open ? [[dish - 0.6, 2.0], [dish - 0.6, 2.5], [dish - 0.1, 3.1], [dish + 1.8, 3.4], [W - 2.6, 3.0], [W - 2.6, bore], [dish + 0.2, bore], [dish + 0.2, 2.0]] : [[dish - 0.6, 0], [dish - 0.6, 1.9], [dish - 0.1, 3.1], [dish + 1.8, 3.4], [W - 2.6, 3.0], [W - 2.6, bore], [dish + 0.9, bore], [dish + 0.9, 0]], P, rim, D);
  const yy = out + s * (dish + 1.2), arm = (deg, k) => { const a = (deg * Math.PI) / 180; return F.at([x + k * Math.sin(a), yy, z + k * Math.cos(a)]); }, spokes = [p.strip([arm(0, 2.9), arm(0, 5.6)], "y", 2.5, 2.4, P, { smooth: false, ...D })];
  for (const q of [-1, 1]) spokes.push(p.strip([arm(q * 3, 5.0), arm(q * 11, 7.6), arm(q * 17.5, R - 2.6)], "y", 2.4, 1.3, P, { smooth: false, ...D }));
  add(p.array("y", 5, spokes, P, { at: F.at([x, 0, z]) }), rim);
}
