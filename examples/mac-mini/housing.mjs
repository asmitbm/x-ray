import * as p from "../../kit/parts.mjs";
import { rect, circle, offset, dent, polar } from "./tools.mjs";

export const BODY = { w: 127, z0: 6.45, z1: 50.05, wall: 1.6, lid: 48.2, ledge: 8.9, rim: 12.9, shelfFront: 29.1, shelfBack: 30.7 };
export const PORTS = { usbBack: [-40.3, -31.85, -23.3], usbFront: [-36.4, -21.8], usbZ: 22.15, usbH: 8.55, usbW: 2.6, hdmi: [-16.1, -1.8, 19.8, 24.7], rj45: [3.7, 15.85, 17.15, 27.5], ac: { x: [21.2, 41.4], z: [16.4, 28.2] }, led: [23.8, 22.3], jack: [35.6, 22.3] };

export const WALL_SCREWS = { back: [[9.7, 15.15], [21.6, 32.5], [41.0, 15.05]], front: [[-41.83, 22.15], [-31.07, 22.15], [-27.23, 22.15], [-16.27, 22.15], [31.15, 21.5], [41.45, 21.5]] };
export const USB_PEGS = [[-43.0, 20.6], [-30.2, 23.6], [-28.3, 20.9], [-15.5, 23.6]];
const lobe = ([x, z]) => { const big = Array.from({ length: 29 }, (_, i) => polar(3.7, 122 + (i / 28) * 296, [x, -z])), small = Array.from({ length: 9 }, (_, i) => polar(1.95, 18 + (i / 8) * 144, [x, -18.65])); return [...big, ...small]; };
export const CORNER_BOSS = [[-52.67, 52.52], [52.34, 52.45], [-52.54, -52.37], [52.24, -52.36]];
export const POST = [[-52.45, 44.3], [52.15, 44.3], [-47.85, -47.5], [47.5, -47.65]];

export function housing(k, L, part, posts, logo = part) {
  const { add, plate, hole, disc, box } = k, half = BODY.w / 2, AL = "aluminium", W = BODY.wall;
  const side = rect(-half, -BODY.z1, half, -BODY.z0, 0.9, 5);
  add(p.shell({ top: { outline: L.outer, depth: BODY.z1 - BODY.z0, from: BODY.z0, fillet: 0.9, smooth: false }, side: { outline: side, depth: BODY.w, from: -half, fillet: 0.9, smooth: false } }, W, AL, { open: ["-z"] }), part);
  const skin = offset(L.outer, W), midRing = L.in_mid.map(([x, y]) => [Math.max(-half + W + 0.02, Math.min(half - W - 0.02, x)), y]);
  const rim = [28.2, -27.8].reduce((loop, y) => dent(loop, [[-60.3, y - 1.75], [-61.0, y - 1.6], [-61.3, y - 1.2], [-61.3, y + 1.2], [-61.0, y + 1.6], [-60.3, y + 1.75]]), offset(L.outer, 3.2));
  plate([skin, rim], BODY.ledge, BODY.rim, AL, part);
  plate([skin, L.in_low], BODY.z0, BODY.ledge, AL, part);
  const order = (loop) => loop.slice().sort((u, v) => Math.atan2(u[1], u[0]) - Math.atan2(v[1], v[0]));
  const arc = (loop, from, to) => order(loop).filter(([x, y]) => { const a = (Math.atan2(y, x) * 180) / Math.PI; return a >= from && a <= to; });
  const band = (from, to) => [...arc(skin, from, to), ...arc(midRing, from, to).reverse()];
  plate(band(24, 54.5), BODY.rim, 27.6, AL, part); plate(band(54, 156), BODY.rim, BODY.shelfBack, AL, part);
  plate(band(-156, -24), BODY.rim, BODY.shelfFront, AL, part);
  const brow = skin.filter(([x, y]) => y > 55 && x > 30 && x < 43.2).sort((u, v) => u[0] - v[0]); plate([[18.4, 60.2], [18.4, half - W], ...brow, [43.4, brow.at(-1)[1] - 0.1], [43.4, 60.2]], BODY.shelfBack, 35.3, AL, part);
  const lidInner = offset(L.outer, W + 0.02);
  plate([lidInner, L.pads], 45.9, BODY.lid, AL, part);
  plate([lidInner, L.pocketTop], BODY.lid, BODY.z1 - W, AL, part);
  plate(offset(L.pads, 0.15), 47.65, BODY.lid - 0.02, "plastic", part, { density: 1.4 });
  plate(L.pocketTop, BODY.z1 - W, 49.1, AL, part, { density: -1 });
  for (const q of [L.apple, L.leaf]) plate(q, 49.1, BODY.z1, AL, part, { density: -1 });
  plate(L.seat, 48.4, 49.08, "glass", logo, { density: 1.7 });
  for (const q of [L.apple, L.leaf]) plate(offset(q, 0.03), 49.08, 49.95, "glass", logo, { density: 1.9 });
  k.add(p.cyl([60.3, 0.5, 11.9], "x", 0.85, 3.2, "steel"), part); k.add(p.cyl([59.0, 0.5, 11.9], "x", 1.45, 0.9, "steel"), part);
    const Q = PORTS, deep = [59.94, half + 0.04], through = deep[1] - deep[0], wallMid = (deep[0] + deep[1]) / 2, side2 = (loops, thick, y, m, e = {}) => k.add(p.outline(loops, thick, m, { view: "side", z: y, smooth: false, ...e }), part);
  const slot = (x, back) => side2(rect(x - Q.usbW / 2, -(Q.usbZ + Q.usbH / 2), x + Q.usbW / 2, -(Q.usbZ - Q.usbH / 2), Q.usbW / 2 - 0.02, 6), through, (back ? 1 : -1) * wallMid, AL, { density: -1 });
  for (const x of Q.usbBack) slot(x, true); for (const x of Q.usbFront) slot(x, false);
  for (const [list, back] of [[Q.usbBack, true], [Q.usbFront, false]]) for (const x of list) for (const [a, b] of [[16.1, 17.9], [26.4, 28.25]]) k.add(p.box([x, (back ? 1 : -1) * (half - 3.36 + 1.05), (a + b) / 2], [1.2, 2.1, b - a], AL, { density: -1 }), part);
  side2([[Q.hdmi[0], -Q.hdmi[3]], [Q.hdmi[1], -Q.hdmi[3]], [Q.hdmi[1], -21.9], [-4.0, -Q.hdmi[2]], [-13.9, -Q.hdmi[2]], [Q.hdmi[0], -21.9]], through, wallMid, AL, { density: -1 });
  side2(rect(Q.rj45[0], -Q.rj45[3], Q.rj45[1], -Q.rj45[2], 0.7), through, wallMid, AL, { density: -1 });
  side2(rect(Q.ac.x[0], -Q.ac.z[1], Q.ac.x[1], -Q.ac.z[0], 5.88, 8), through, wallMid, AL, { density: -1 });
  const bore = (x, z, r, back, d, from = deep[0]) => k.add(p.cyl([x, (back ? 1 : -1) * (from + d / 2), z], "y", r, d, AL, { density: -1 }), part);
  side2([[28.8, -24.6], [32.9, -24.6], [32.9, -28.7], [38.8, -28.7], [38.8, -16.4], [32.9, -16.4], [32.9, -19.1], [28.8, -19.1]], 1.12, -(deep[0] + 0.56), AL, { density: -1 });
  k.add(p.cyl([Q.jack[0], -61.85, Q.jack[1]], "y", 2.4, 1.7, AL, { density: -1 }), part); k.add(p.cyl([Q.jack[0], -63.05, Q.jack[1]], "y", 2.0, 0.8, AL, { density: -1 }), part);
  k.add(p.box([34.65, -61.62, 24.6], [1.3, 1.24, 1.7], AL, { density: -1 }), part);
  side2(lobe(Q.led), 2.0, -(deep[0] + 1.0), AL, { density: -1 }); k.add(p.cyl([Q.led[0], -(half - 0.86), Q.led[1]], "y", 1.7, 1.76, AL, { density: -1 }), part);
  for (const [x, z] of WALL_SCREWS.back) bore(x, z, 1.04, true, x < 40 ? 2.4 : 2.8, x < 40 ? deep[0] : 59.7); for (const [x, z] of WALL_SCREWS.front) bore(x, z, 0.76, false, x > 40 ? 1.9 : 2.6, x > 40 ? 59.7 : deep[0]);
  for (const [x, z] of USB_PEGS) bore(x, z, 0.62, false, 1.5); bore(-47.3, 27.4, 1.25, true, 2.2, 58.9);
  for (const x of [-35.95, -27.45]) for (const z of [14.8, 29.2]) bore(x, z, 0.95, true, 1.9);
  for (const [x0, x1] of [[-25.6, -16.2], [21.6, 31.2]]) for (const back of [true, false]) k.add(p.box([(x0 + x1) / 2, (back ? 1 : -1) * (half - W + 0.27), 41.1], [x1 - x0, 0.5, 7.8], AL, { density: -1 }), part);
  for (const [x, y] of CORNER_BOSS) { const lim = 76.3, post = circle(2.1, [x, y], 28).map(([a, b]) => { const r = Math.hypot(a, b); return r > lim ? [(a * lim) / r, (b * lim) / r] : [a, b]; }); plate([post, circle(0.92, [x, y], 16)], 9.66, 12.95, AL, posts); }
  for (const y of [28.2, -27.8]) { const ear = [[-61.93, y - 3.3], [-61.2, y - 2.55], [-60.5, y - 1.95], ...Array.from({ length: 9 }, (_, i) => polar(1.8, -80 + i * 20, [-59.95, y])), [-60.5, y + 1.95], [-61.2, y + 2.55], [-61.93, y + 3.3]]; plate([ear, circle(0.95, [-59.35, y], 18)], 25.45, 27.6, AL, part); plate(ear, 27.6, 29.4, AL, part); }
  disc(-28.15, -57.75, 2.35, 12.62, 15.2, AL, posts); box(-30.5, -59.9, 12.95, -25.8, -57.75, 15.2, AL, posts); disc(-28.15, -57.75, 1.02, 12.58, 14.3, AL, posts, { density: -1.6 });
  for (const [x, y] of POST) { hole(x, y, 1.62, 45.9, 48.7, AL, part); }
  return { skin, midRing };
}
