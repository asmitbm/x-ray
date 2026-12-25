import * as p from "../../kit/parts.mjs";
import { mix, unit, sub, plus, cross, polar, outAt, sideAt, azOf } from "./shape.mjs";

const RAD = Math.PI / 180;
export const DOGS = Array.from({ length: 8 }, (_, i) => -4 + i * 45);
export const SLOT = { az: 156.2, half: 13.5, r: 117, wide: 10.6 };
export const RING = { flange: 138.25, neck: 131, groove: 128.7, lip: 131.1, open: 120.5, top: 1, foot: -17.3, wall: [124.4, 125.5], channel: 128.6 };
export const SUIT = { outer: 146.45, bore: 131.3, low: 129.5, height: 27.9 };

export function neck({ add, many, P }) {
  const cut = (q, part) => add({ ...q, density: -(q.density ?? 1) }, part);
  const turn = (loop, m, part, e = {}) => many(p.turned("z", loop.map(([r, z]) => [z, r]), m, { snug: true, ...e }), part);
  const block = (r, az, z, size, m, part, e = {}) => add(p.box(polar(r, az, z), size, m, { u: outAt(az), v: sideAt(az), ...e }), part);
  const arcStrip = (r, z, from, to, tall, thick, m, part, e = {}, n = 12) => add(p.strip(Array.from({ length: n + 1 }, (_, i) => polar(r, mix(from, to, i / n), z)), "z", tall, thick, m, e), part);
  const plan = (pts, z0, z1, m, part, e = {}) => add({ kind: "outline", view: "top", points: pts, z: (z0 + z1) / 2, thickness: Math.abs(z1 - z0), material: m, smooth: false, ...e }, part);
  const ringPts = (r0, r1, a0, a1, round = 0, n = 24) => {
    const on = (r, a) => polar(r, a, 0).slice(0, 2), out = [], mid = (r0 + r1) / 2, half = (r1 - r0) / 2;
    if (!round) { for (let i = 0; i <= n; i++) out.push(on(r1, mix(a0, a1, i / n))); for (let i = n; i >= 0; i--) out.push(on(r0, mix(a0, a1, i / n))); return out; }
    for (let i = 0; i <= n; i++) out.push(on(r1, mix(a0, a1, i / n)));
    for (let i = 1; i < 10; i++) { const t = (i / 10) * Math.PI, c = on(mid, a1), o = outAt(a1), s = sideAt(a1); out.push([c[0] + (o[0] * Math.cos(t) + s[0] * Math.sin(t)) * half, c[1] + (o[1] * Math.cos(t) + s[1] * Math.sin(t)) * half]); }
    for (let i = n; i >= 0; i--) out.push(on(r0, mix(a0, a1, i / n)));
    for (let i = 1; i < 10; i++) { const t = (i / 10) * Math.PI, c = on(mid, a0), o = outAt(a0), s = sideAt(a0); out.push([c[0] - (o[0] * Math.cos(t) + s[0] * Math.sin(t)) * half, c[1] - (o[1] * Math.cos(t) + s[1] * Math.sin(t)) * half]); }
    return out;
  };

  if (P.ring) {
    const { flange, neck: n, groove, lip, open, top, foot, wall, channel } = RING;
    turn([[129.8, top], [flange - 0.3, top], [flange, top - 0.3], [flange, 0], [n, 0], [n, -4.2], [groove, -4.2], [groove, -8.55], [lip, -9.8], [lip, -13.7], [126.5, foot], [open, foot], [open, -14.7], [wall[0], -14.7], [wall[0], 3.6], [wall[1], 3.6], [wall[1], -3], [channel, -3], [channel, 0.2]], "aluminium", P.ring);
    plan(ringPts(109, open + 0.1, 131.5, 194.3, 0), foot, foot + 2.4, "aluminium", P.ring);
    plan(ringPts(SLOT.r - SLOT.wide / 2, SLOT.r + SLOT.wide / 2, SLOT.az - SLOT.half + 2.6, SLOT.az + SLOT.half - 2.6, 1), foot, foot + 2.4, "aluminium", P.ring, { density: -1 });
    for (const az of [-1.1, 1.1]) block(134, az, top - 0.1, [6.6, 1, 0.2], "aluminium", P.ring, { density: -1 });
  }
  if (P.foot) {
    turn([[125.6, -2.95], [128.5, -2.95], [128.5, 1.2], [128.2, 4.4], [126.2, 4.4], [125.6, 3.4]], "polycarbonate", P.foot);
    turn([[128.55, 0.25], [129.75, 1], [130.9, 1.05], [130.4, 2.4], [128.3, 3.4]], "silicone", P.bead);
  }
  if (!P.locking) return;

  const red = "aluminium", Z = { dog: -6.4 };
  turn([[131.5, 0], [SUIT.outer - 0.5, 0], [SUIT.outer, -0.5], [SUIT.outer, -11.5], [145.2, -14.6], [143.9, -14.6], [143.9, -1.7], [131.5, -1.7]], red, P.locking);
  turn([[SUIT.bore, -1.85], [135.6, -1.85], [135.6, -10.6], [143.7, -10.6], [143.7, -14.8], [145.4, -14.8], [145.4, -18], [139.4, -18], [139.4, -19.6], [138, -19.6], [138, -25.8], [139.4, -25.8], [139.4, -SUIT.height], [135.6, -SUIT.height], [130.4, -17.4], [SUIT.low, -16.95], [131.35, -14.4], [132, -12.3], [SUIT.bore, -7]], red, P.housing);
  turn([[130.45, -14.3], [131.3, -14.3], [129.45, -16.85], [127.2, -16.85]], "silicone", P.neckSeal);
  for (const az of [-1.2, 1.2]) block(139, az, -0.1, [10, 1, 0.2], red, P.locking, { density: -1 });

  DOGS.forEach((az) => {
    const out = outAt(az), t = sideAt(az), on = (r, z = Z.dog) => polar(r, az, z), bar = (r0, r1, w, h, e = {}) => add(p.box(on((r0 + r1) / 2), [r1 - r0, w, h], "steel", { u: out, v: t, ...e }), P.latches);
    cut(p.box(on(133.4), [4.3, 5, 6], red, { u: out, v: t }), P.housing);
    for (let i = 0; i < 4; i++) bar(128.9 + i * 0.45, 129.35 + i * 0.45, 2 + i * 0.65, 1.9 + i * 0.95);
    bar(130.7, 142, 4.6, 5.6);
    for (const q of [-1, 1]) block(139.4, az + q * 1.72, -6.4, [7.4, 3.4, 8.2], red, P.housing);
    add(p.cyl(polar(136.4, az, -2.45), "z", 0.95, 3.4, "steel"), P.latches);
    const slant = unit(plus(t, out, 0.32)); cut(p.box(polar(136.4, az, -1.2), [13, 2, 1], red, { u: slant, v: unit(cross([0, 0, 1], slant)) }), P.locking);
  });
  for (const az of [-9.8, -14.6]) { cut(p.cyl(polar(133.45, az, -7), outAt(az), 1.2, 4.2, red), P.housing); cut(p.cyl(polar(131.75, az, -7), outAt(az), 1.6, 0.85, red), P.housing); many(p.screw(polar(131.45, az, -7), outAt(az), { headR: 1.35, headH: 0.8, shankR: 0.9, length: 5.4, pitch: 0.4, drive: "slot" }), P.lock); }

  const SPRING = { r: 140, z: -6.4, from: -142.3, to: -171.6, turns: 46, coil: 2.1 }, steps = SPRING.turns * 8;
  add(p.wire(Array.from({ length: steps + 1 }, (_, i) => { const t = i / steps, w = i * (Math.PI / 4); return polar(SPRING.r + Math.cos(w) * SPRING.coil, mix(SPRING.from, SPRING.to, t), SPRING.z + Math.sin(w) * SPRING.coil); }), 0.3, "steel"), P.returnSpring);
  for (const [az, d] of [[SPRING.to, -1]]) { const e = az + d * 1.5; add(p.wire([polar(SPRING.r + SPRING.coil, az, SPRING.z), polar(SPRING.r, az + d * 0.5, SPRING.z), polar(SPRING.r, e, SPRING.z)], 0.32, "steel"), P.returnSpring); }
  add(p.wire([polar(SPRING.r + SPRING.coil, SPRING.from, SPRING.z), polar(143, SPRING.from - 0.5, SPRING.z), polar(143, SPRING.from - 1.6, SPRING.z)], 0.32, "steel"), P.returnSpring);
  block(143.45, SPRING.from - 1.2, SPRING.z, [1.1, 3.4, 3], red, P.locking);
  block(139.9, -175.4, -6.4, [7.2, 10.4, 8.4], red, P.housing); cut(p.cyl(polar(SPRING.r, -173.8, SPRING.z), sideAt(-173.8), 0.45, 1, red), P.housing);
  for (const az of [-173.9, -176.5]) { cut(p.cyl(polar(145.17, az, -6.6), outAt(az), 1.95, 2.5, red), P.locking); cut(p.cyl(polar(141, az, -6.6), outAt(az), 1.25, 4.8, red), P.housing); many(p.screw(polar(146, az, -6.6), outAt(az).map((v) => -v), { headR: 1.7, headH: 1.7, shankR: 0.95, length: 6.4, pitch: 0.4, drive: "slot" }), P.returnSpring); }

  {
    const up = [0, 0, 1], zMid = -6.4, tall = 20.6, lay = (r, az) => polar(r, az, 0).slice(0, 2);
    const rim = (a, b) => Array.from({ length: 7 }, (_, i) => lay(146.62, mix(a, b, i / 6))), body = [...rim(11.4, -2.7), lay(164.6, -2.4), lay(165.2, 0), lay(165.2, 9), lay(164.4, 11.2)], web = [...rim(24.4, 11.5), lay(163.2, 11.4), lay(160.8, 13.4)], stop = [...rim(-20, -7.7), lay(163.4, -7.4), lay(161.4, -9)];
    const inset = (pts, d) => { const c = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]); return pts.map((q, i) => { if (i < 7) { const a = azOf(q), m = azOf(c) - a; return lay(146.62 + d, a + Math.sign(m) * Math.min(0.8, Math.abs(m))); } const v = [c[0] - q[0], c[1] - q[1]], l = Math.hypot(...v); return [q[0] + (v[0] / l) * d, q[1] + (v[1] / l) * d]; }); };
    for (const [pts, lid, deep] of [[body, 2.2, 2], [web, 1.6, 3.8], [stop, 1.6, 3.8]]) {
      plan([pts, inset(pts, deep)], -16.7, 1.6, red, P.lockBlock); plan(pts, 1.6, 1.6 + lid, red, P.lockBlock); if (pts === body) plan(pts, -16.7, -14.9, red, P.lockBlock);
    }
    const c = 4.6, o = outAt(c), t = sideAt(c);
    cut(p.box(polar(155.6, c, 2.7), [8, 13.6, 2.2], red, { u: o, v: t }), P.lockBlock);
    add(p.box(polar(155.6, c, 3.2), [7.6, 13.2, 2.2], "brass", { u: o, v: t, r: 0.5, density: 0.5 }), P.lock);
    for (let i = 0; i < 5; i++) add(p.cyl(polar(155.6 + (i - 2) * 1.5, c, 4.3), t, 0.42, 12, "brass", { density: 0.6 }), P.lock);
    add(p.box(polar(155.6, c, -2.2), [3.2, 8, 8.7], "steel", { u: o, v: t }), P.lock);
    many(p.spring(polar(155.6, c, -10.7), "z", 2.5, 8.3, 6.5, 0.5), P.lock);
    add(p.box(polar(150.6, c, -5), [7, 5, 4.4], "steel", { u: o, v: t }), P.lock);
    cut(p.box(polar(145.15, c, -5), [2.45, 5.6, 5], red, { u: o, v: t }), P.locking); cut(p.box(polar(147.62, c, -5), [2.1, 5.3, 4.7], red, { u: o, v: t }), P.lockBlock);
    add(p.box(polar(145.8, c, -5), [3.4, 5, 4.4], "steel", { u: o, v: t }), P.lock);
    for (const az of [-0.8, 9.6]) { add(p.cyl(polar(161, az, -6.6), "z", 1.1, 16.4, "steel"), P.lock); }
    for (const az of [-14.4, 17.4]) many(p.screw(polar(148.6, az, 3.3), [0, 0, -1], { headR: 1.8, headH: 1, shankR: 0.95, length: 11, pitch: 0.7, drive: "slot" }), P.lock);
    for (const az of [-14.4, 17.4]) { cut(p.cyl(polar(148.6, az, 2.4), "z", 1.85, 1.5, red), P.lockBlock); cut(p.cyl(polar(148.6, az, -3.3), "z", 1.35, 9.8, red), P.lockBlock); }
  }

  if (P.vent) {
    const top = -19.7, low = -28.7, sl = [SLOT.az - SLOT.half + 2.4, SLOT.az + SLOT.half - 2.4], xy = (list) => list.map(([az, r]) => polar(r, az, 0).slice(0, 2));
    const rim = Array.from({ length: 21 }, (_, i) => [mix(133, 181, i / 20), mix(130.2, 130.2, 0)]), block0 = p.roundPolygon(xy([...rim, [182.6, 121], [181.7, 108], [179, 103.4], [174, 102.7], [169, 101.4], [156, 100.6], [142, 102.5], [137.3, 104.5], [134.4, 107.4], [132.6, 114], [131.8, 122]]), 2.4, 3);
    const hole = ringPts(112.4, 121.6, sl[0], sl[1], 1);
    plan([block0, hole], low, top, "aluminium", P.vent);
    for (const [a0, a1] of [[182.2, 192.6], [121.6, 132.4]]) plan(xy([...Array.from({ length: 7 }, (_, i) => [mix(a0, a1, i / 6), 129.6]), ...Array.from({ length: 7 }, (_, i) => [mix(a1, a0, i / 6), 122])]), low + 2, top, "aluminium", P.vent);
    for (const [d, z0, z1, wide] of [[3.4, top, -17.4, 1.3], [1.2, top, -18.2, 1.1]]) plan([ringPts(112.4 - d - wide, 121.6 + d + wide, sl[0], sl[1], 1), ringPts(112.4 - d, 121.6 + d, sl[0], sl[1], 1)], z0, z1, "silicone", P.gasket, { density: 1.3 });
    const c = polar(117, SLOT.az + 0.8, 0), o = outAt(SLOT.az + 0.8), t = sideAt(SLOT.az + 0.8);
    plan([cornerRect(c, o, t, 10.4, 45.6, 4.6), cornerRect(c, o, t, 9, 44.2, 3.9)], -49, low + 0.02, "aluminium", P.vent);
    plan([cornerRect(c, o, t, 13.4, 48.6, 6), cornerRect(c, o, t, 10.4, 45.6, 4.6)], low - 1.6, low + 0.01, "aluminium", P.vent);
    for (const az of [124.1, 129.2, 185.6, 190.9]) {
      const z = -23.4; cut(p.cyl(polar(126, az, z), outAt(az), 1.3, 6.8, "aluminium"), P.vent); cut(p.cyl(polar(135.2, az, z), outAt(az), 1.3, 3.6, red), P.housing);
      many(p.screw(polar(122.2, az, z), outAt(az), { headR: 1.9, headH: 1.5, shankR: 1, length: 13, pitch: 0.4, drive: "slot" }), P.vent);
      block(130.5, az, z, [3, 5.6, 6], "aluminium", P.vent); cut(p.cyl(polar(130.5, az, z), outAt(az), 1.3, 2.95, "aluminium"), P.vent);
    }
  }
  if (P.clamp) {
    const z = -22.5;
    turn([[139.45, -18.1], [140.4, -18.1], [140.4, -31], [139.45, -31]], "rubber", P.bladder);
    turn([[140.42, -19.6], [140.95, -19.6], [140.95, -25.8], [140.42, -25.8]], "steel", P.clamp);
    const az = 96, r = 148.6, s = sideAt(az), c = polar(r * Math.cos(10 * RAD), az, z);
    for (const q of [-1, 1]) { add(p.box(polar(144.6, az + q * 7.6, z), [6.6, 3.4, 5.6], "steel", { u: outAt(az + q * 9.4), v: sideAt(az + q * 9.4), hollow: 1 }), P.clamp); add(p.cyl(plus(c, s, q * 18.6), "z", 2.4, 7, "steel"), P.clamp); }
    add(p.cyl(c, s, 1.5, 42, "steel"), P.clamp); add(p.cyl(plus(c, s, 22.4), s, 3, 3.6, "steel"), P.clamp);
    for (let i = 0; i < 19; i++) add(p.cyl(plus(c, s, -14.4 + i * 1.6), s, 1.85, 0.6, "steel", { density: 0.6 }), P.clamp);
  }
  return { SPRING };

  function cornerRect(c, o, s, d, w, r = 5) { const out = []; for (const [a, b, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= 4; i++) { const t = (a0 + i * 22.5) * RAD; const x = a * (d / 2 - r) + r * Math.cos(t), y = b * (w / 2 - r) + r * Math.sin(t); out.push([c[0] + o[0] * x + s[0] * y, c[1] + o[1] * x + s[1] * y]); } return out; }
}
