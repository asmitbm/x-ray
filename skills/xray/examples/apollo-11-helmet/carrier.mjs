import * as p from "../../kit/parts.mjs";
import { mix, smooth, unit, sub, plus, cross, len } from "./shape.mjs";

export const SCALE = 3.55, MID = 88, CUP = { inner: -12, outer: 13 };
export const WORN = { y: 20, z: 97, tilt: 12 }, FLAT = { y: 0, z: 0, tilt: 0 };
const RAD = Math.PI / 180;
const PORTS = { right: [445, 270], left: [219, 273] };

const BODY = {
  right: [[425, 15], [455, 12], [482, 13], [499, 24], [513, 50], [525, 90], [535, 130], [544, 166], [550, 200], [558, 226], [558.5, 262], [545, 303], [529, 337], [502, 365], [473, 384], [436, 399], [396, 411], [357, 424], [318, 436], [290, 441], [264, 436], [248, 420], [242, 395], [246, 360], [252, 330], [250, 312], [245, 300], [244, 270], [245, 242], [254, 228], [284, 211], [310, 200], [334, 189], [350, 176], [359, 148], [362, 120], [362, 90], [363, 62], [376, 40], [400, 22]],
  left: [[222, 16], [200, 23], [185, 45], [172, 67], [160, 95], [146, 131], [134, 166], [125, 192], [120, 206], [115, 226], [111, 250], [106, 275], [114, 310], [134, 346], [164, 380], [204, 404], [245, 418], [285, 422], [320, 418], [352, 404], [380, 386], [404, 362], [417, 334], [418, 300], [416, 268], [404, 248], [385, 236], [360, 226], [340, 216], [329, 204], [321, 185], [318, 150], [321, 110], [323, 80], [316, 60], [299, 43], [272, 29], [247, 20]],
};
const HEART = { right: [462, 236], left: [212, 246] };
const HOLLOW = {
  right: [[483, 202], [498, 211], [506, 223], [508, 236], [508, 248], [506, 260], [503, 272], [499, 284], [492, 296], [481, 308], [468, 320], [452, 332], [435, 344], [418, 354], [400, 360], [390, 356], [387, 344], [388, 332], [393, 320], [398, 308], [402, 296], [406, 284], [411, 272], [415, 260], [421, 248], [427, 236], [437, 223], [462, 209]],
  left: [[184, 201], [200, 211], [217, 223], [230, 235], [240, 247], [245, 260], [248, 272], [251, 284], [254, 296], [258, 308], [262, 320], [266, 332], [271, 344], [273, 356], [268, 364], [250, 364], [232, 356], [215, 344], [201, 332], [189, 320], [178, 308], [168, 296], [160, 284], [154, 272], [151, 260], [150, 248], [152, 236], [156, 224], [166, 211]],
};
const turnedAbout = ([u0, v0], [u1, v1], deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return ([u, v]) => [u1 + (u - u0) * c - (v - v0) * s, v1 + (u - u0) * s + (v - v0) * c]; };
const same = (q) => q;
const EARMOD = { right: same, left: turnedAbout([451.5, 127.5], [239.5, 139.5], 6.7) };
const MICMOD = { right: same, left: turnedAbout([327, 269.7], [334, 295], 180) };

export function cupFrame(side, pose = WORN) {
  const s = side === "left" ? 1 : -1, port = PORTS[side], front = side === "left" ? 1 : -1, c = Math.cos(pose.tilt * RAD), n = Math.sin(pose.tilt * RAD);
  const yz = ([u, v]) => { const a = (front * (u - port[0])) / SCALE, d = (v - port[1]) / SCALE; return [pose.y - (a * c - d * n), pose.z - (a * n + d * c)]; };
  const at = (q, w) => [s * (MID + w), ...yz(q)];
  return { s, yz, at, side, out: [s, 0, 0] };
}

const grow = (pts, d) => { const n = pts.length, area = pts.reduce((a, c, i) => a + c[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * c[1], 0) > 0 ? 1 : -1; return pts.map((c, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], x = [c[0] - a[0], c[1] - a[1]], y = [b[0] - c[0], b[1] - c[1]], lx = Math.hypot(...x) || 1, ly = Math.hypot(...y) || 1, nn = [x[1] / lx + y[1] / ly, -x[0] / lx - y[0] / ly], l = Math.hypot(...nn) || 1, m2 = Math.min(2, 2 / l); return [c[0] + (area * nn[0] * d * m2) / l, c[1] + (area * nn[1] * d * m2) / l]; }); };
const inside = (poly, [x, y]) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = [poly[i], poly[j]]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };
const rayTo = (poly, [cu, cv], a) => { const d = [Math.cos(a), Math.sin(a)]; let best = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const p0 = poly[j], e = [poly[i][0] - p0[0], poly[i][1] - p0[1]], det = d[0] * e[1] - d[1] * e[0]; if (Math.abs(det) < 1e-9) continue; const w = [p0[0] - cu, p0[1] - cv], t = (w[0] * e[1] - w[1] * e[0]) / det, k = (w[0] * d[1] - w[1] * d[0]) / det; if (t > 0 && k >= 0 && k <= 1 && t < best) best = t; } return best / SCALE; };
export const cupReach = (side, a) => rayTo(BODY[side], HEART[side], a);
export function cupSurface(frame, by = 0) {
  const o = frame.at(HEART[frame.side], 0), eu = unit(sub(frame.at([HEART[frame.side][0] + 10, HEART[frame.side][1]], 0), o)), ev = unit(sub(frame.at([HEART[frame.side][0], HEART[frame.side][1] + 10], 0), o)), table = Array.from({ length: 721 }, (_, i) => cupReach(frame.side, (i / 720) * 2 * Math.PI));
  const reach = (d) => {
    const a = d[0] * eu[0] + d[1] * eu[1] + d[2] * eu[2], b = d[0] * ev[0] + d[1] * ev[1] + d[2] * ev[2], w = d[0] * frame.s, ang = ((Math.atan2(b, a) / (2 * Math.PI) + 1) % 1) * 720, i = Math.floor(ang), r = mix(table[i], table[i + 1], ang - i) + by;
    const flat = Math.hypot(a, b) || 1e-6, rear = (frame.side === "right" ? a : -a) / flat, h = w > 0 ? CUP.outer + by : -CUP.inner + by * 0.3, n = frame.side === "right" ? mix(2.4, 12, (1 + rear) / 2) : mix(2.2, 6, (1 + rear) / 2);
    return ((flat / r) ** n + (Math.abs(w) / h) ** n) ** (-1 / n);
  };
  return { o, reach };
}

export function twisted(axis, wide, count, size, turns, phase = 0, ease = 1) {
  const l = [0]; for (let i = 1; i < axis.length; i++) l.push(l[i - 1] + len(sub(axis[i], axis[i - 1])));
  let w = wide;
  const frames = axis.map((q, i) => { const t = unit(sub(axis[Math.min(axis.length - 1, i + 1)], axis[Math.max(0, i - 1)])); w = unit(sub(w, t.map((v) => v * (w[0] * t[0] + w[1] * t[1] + w[2] * t[2])))); return { q, w, n: cross(t, w), f: l[i] / l.at(-1) }; });
  return Array.from({ length: count }, (_, k) => frames.map(({ q, w: a, n, f }) => { const [A, B] = size(f), r = (k % 2 ? -1 : 1) * Math.acos(1 - (2 * (k + 0.5)) / count) + phase + f ** ease * turns * 2 * Math.PI; return plus(plus(q, a, A * Math.cos(r)), n, B * Math.sin(r)); }));
}

export function carrier({ add, many, P }, { sides = ["right", "left"], pose = WORN, boom = "worn" } = {}) {
  const cut = (q, part) => add({ ...q, density: -(q.density ?? 1) }, part);
  const frames = Object.fromEntries(sides.map((s) => [s, cupFrame(s, pose)]));
  const kit = (frame, map = same) => {
    const { s } = frame, at = (q, w = 0) => frame.at(map(q), w), way = (a, b) => unit(sub(at(b), at(a)));
    const slab = (loops, w0, w1, m, part, e = {}) => { const ring = (l) => l.map((q) => { const [y, z] = frame.yz(map(q)); return [y, -z]; }), many = Array.isArray(loops[0][0]); return add({ kind: "outline", view: "front", points: many ? loops.map(ring) : ring(loops), z: s * (MID + (w0 + w1) / 2), thickness: Math.abs(w1 - w0), material: m, smooth: false, ...e }, part); };
    const plate = ([u0, v0, u1, v1], w0, w1, m, part, e = {}) => add(p.box(at([(u0 + u1) / 2, (v0 + v1) / 2], (w0 + w1) / 2), [Math.abs(u1 - u0) / SCALE, Math.abs(v1 - v0) / SCALE, Math.abs(w1 - w0)], m, { u: way([0, 0], [10, 0]), v: way([0, 0], [0, 10]), ...e }), part);
    const disc = (q, r, w0, w1, m, part, e = {}) => add(p.cyl(at(q, (w0 + w1) / 2), "x", r, Math.abs(w1 - w0), m, e), part);
    const dot = (q, r, w, m, part, e = {}) => add(p.sphere(at(q, w), r, m, e), part);
    const lead = (pts, r, m, part, e = {}) => add(p.wire(pts.map(([u, v, w = 0]) => at([u, v], w)), r, m, e), part);
    const rod = (a, b, w, r, m, part, e = {}) => { const [A, B] = [at(a, w), at(b, w)]; return add(p.cyl(A.map((c, i) => (c + B[i]) / 2), unit(sub(B, A)), r, len(sub(B, A)), m, e), part); };
    const pipe = (a, b, w, r, inner, m, part, e = {}) => { const [A, B] = [at(a, w), at(b, w)]; return add(p.tube(A.map((c, i) => (c + B[i]) / 2), unit(sub(B, A)), r, inner, len(sub(B, A)), m, e), part); };
    return { at, way, slab, plate, disc, dot, lead, rod, pipe, s, frame };
  };
  const rect = (u0, v0, u1, v1, r = 0) => (r ? p.roundPolygon([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], r, 4) : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  const circle = ([u, v], r, n = 20) => Array.from({ length: n }, (_, i) => [u + r * Math.cos((i / n) * 2 * Math.PI), v + r * Math.sin((i / n) * 2 * Math.PI)]);
  const FLOOR = [-3, -2.2], LID = [4.2, 5], CAN = [-2.2, 2.2];

  const can = (k, [u, v], flip, part, spout) => {
    const h = 14.25, bar = flip ? -6.2 : 7.6, coil = flip ? 6.6 : -5.4;
    k.slab([rect(u - h, v - h, u + h, v + h, 2.2), rect(u - h + 1.6, v - h + 1.6, u + h - 1.6, v + h - 1.6, 1.4)], CAN[0], CAN[1], "steel", part);
    for (const w of [CAN[0], CAN[1] - 0.25]) k.plate([u - h + 1.5, v - h + 1.5, u + h - 1.5, v + h - 1.5], w, w + 0.25, "steel", part);
    k.plate([u - 11, v + bar - 3.4, u + 11, v + bar + 3.4], -1.96, 0.4, "steel", part, { density: 0.7 });
    k.plate([u - 5.9, v + coil - 2.7, u + 5.9, v + coil + 2.7], -1.96, 0.2, "copper", part, { density: 0.35 });
    k.plate([u - 10.4, v + (bar + coil) / 2 - 0.4, u + 10.4, v + (bar + coil) / 2 + 0.4], -1.96, -0.8, "steel", part, { density: 0.3 });
    if (spout) k.pipe([u + spout * 14, v + 0.6], [u + spout * 17.4, v + 0.6], 0, 0.75, 0.45, "brass", part);
  };

  for (const side of sides) {
    const f = frames[side], k = kit(f), { o, reach } = cupSurface(f);
    add(p.shell({ radial: { ...p.radial(o, reach, 112), fillet: 0.2 } }, 0, "silicone", { density: 0.62 }), P.earcups);
    const hollow = HOLLOW[side], mid = [side === "right" ? 458 : 206, 278], DEEP = 23.4, ear = f.at(mid, CUP.inner + 6), eu = unit(sub(f.at([mid[0] + 10, mid[1]], 0), f.at(mid, 0))), ev = unit(sub(f.at([mid[0], mid[1] + 10], 0), f.at(mid, 0))), rim = Array.from({ length: 361 }, (_, i) => rayTo(hollow, mid, (i / 360) * 2 * Math.PI));
    const bowl = (d) => { const a = d[0] * eu[0] + d[1] * eu[1] + d[2] * eu[2], b = d[0] * ev[0] + d[1] * ev[1] + d[2] * ev[2], w = d[0] * f.s, flat = Math.hypot(a, b) || 1e-6, ang = ((Math.atan2(b, a) / (2 * Math.PI) + 1) % 1) * 360, i = Math.floor(ang), r = mix(rim[i], rim[i + 1], ang - i) * 1.02, rear = (side === "right" ? a : -a) / flat, h = w > 0 ? DEEP - 6 : 5.6, n = w > 0 ? mix(2.2, 10, smooth((1.1 + rear) / 2)) : 9; return ((flat / r) ** n + (Math.abs(w) / h) ** n) ** (-1 / n); };
    add(p.shell({ radial: { ...p.radial(ear, bowl, 80), fillet: 0.2 } }, 0, "silicone", { density: -0.62 }), P.earcups);

    const e = kit(f, EARMOD[side]), port = PORTS[side], frameOut = p.roundPolygon([[404.4, 38.1], [499.4, 40], [498, 187], [405.6, 184.6]], 4, 4);
    k.slab(grow(frameOut, 1.5).map(EARMOD[side]), FLOOR[0] - 0.2, LID[1] + 0.2, "silicone", P.earcups, { density: -0.62 });
    const pockets = [[427.5, 88.5], [426.5, 126.5], [426, 164.5], [475.5, 91], [474.5, 128.5], [474.5, 167]];
    const pocket = ([u, v]) => rect(u - 17.6, v - 17.6, u + 17.6, v + 17.6, 3);
    e.slab([frameOut, ...pockets.map(pocket), rect(410, 44, 492, 69.5, 2), circle([451.5, 127.5], 5.3)], FLOOR[1], LID[0], "fibreglass", P.earphones, { density: 1.9 });
    for (const [w0, w1] of [FLOOR, LID]) e.slab([frameOut, circle([451.5, 127.5], 5.3)], w0, w1, "fibreglass", P.earphones, { density: 1.2 });
    e.slab([rect(446.5, 81, 459, 121, 1.5)], -0.9, 1.9, "fibreglass", P.earphones, { density: -1.9 }); e.slab([rect(446.5, 134, 459, 181, 1.5)], -0.9, 1.9, "fibreglass", P.earphones, { density: -1.9 });
    for (const u of [445.2, 460.2]) e.plate([u - 0.9, 80, u + 0.9, 182], FLOOR[1], -0.95, "aluminium", P.earphones);
    e.plate([496, 43, 498, 185], FLOOR[1], LID[0], "aluminium", P.earphones, { density: 0.8 });
    e.plate([459, 42, 496, 61], FLOOR[1], -1.7, "aluminium", P.earphones); e.plate([472, 69, 497, 73], FLOOR[1], LID[0], "aluminium", P.earphones, { density: 0.8 });
    pockets.forEach((q, i) => can(e, q, i > 2, P.earphones, i > 2 ? -1 : 1));
    e.plate([410, 37.5, 419, 44], FLOOR[1], 1, "brass", P.earphones, { density: 0.35 }); e.plate([413.5, 38, 415.5, 44], 1, 1.8, "brass", P.earphones);
    for (const [u0, u1] of [[432, 435], [438.6, 441.6], [447, 449.4], [452, 454.4]]) e.plate([u0, 46, u1, 60.6], FLOOR[1], 0.6, "brass", P.earphones);
    for (const [u, v] of [[436.8, 57], [450.7, 57]]) e.plate([u - 4.6, v - 1.6, u + 4.6, v + 5], FLOOR[1], 0.2, "brass", P.earphones, { density: 0.8 });
    for (const [u, v, r] of [[434.6, 48.5, 1.15], [431, 52.5, 0.9], [420.5, 64.5, 1.1], [425.5, 66, 1.2], [430.5, 65, 0.95], [417.8, 62.4, 0.7]]) e.dot([u, v], r, FLOOR[1] + r * 0.7, "solder", P.earphones);
    for (const pts of [[[431, 53, -1.2], [424, 56.5, -1], [418, 55, -1], [416.6, 60, -1.2], [418, 63, -1.4]], [[437, 61, -1.6], [438, 70, -1.7], [444, 76, -1.7], [445.5, 83, -1.7]], [[450.6, 61, -1.6], [453, 72, -1.7], [459, 80, -1.7], [462, 85, -1.7]], [[423, 68, -1.7], [430, 71.5, -1.7], [438, 70, -1.7]]]) e.lead(pts, 0.13, "copper", P.earphones);
    for (const [a, b] of [[[407, 70.5], [413, 67.6]], [[491.5, 72.8], [497.6, 69.8]], [[488.6, 185.4], [495, 182.2]], [[407.5, 182.5], [412.6, 179.8]]]) e.rod(a, b, 3.4, 0.22, "steel", P.earphones);
    e.pipe([450, 178.5], [450, 187.2], 0.4, 0.95, 0.55, "brass", P.earphones, { density: 0.35 }); e.pipe([450, 187.2], [450, 191.6], 0.4, 2.05, 0.55, "brass", P.earphones, { density: 0.35 }); e.pipe([450, 191.6], [450, 204.4], 0.4, 1.25, 0.55, "brass", P.earphones, { density: 0.35 });
    { const a = EARMOD[side]([450, 187]), b = EARMOD[side]([450, 205]), bend = side === "right" ? [[451.5, 218], [450, 238], [446.5, 255]] : [[227.5, 222], [224, 240], [220.5, 257]]; k.lead([[...a, 0.4], [...b, 0.4]], 2.1, "silicone", P.earcups, { density: -0.62 }); k.lead([[...b, 0.4], ...bend.map(([u, v], i) => [u, v, [6.6, 9, 9.3][i]]), [...port, 9.2]], 0.95, "silicone", P.earcups, { density: -0.62, smooth: true }); }
    k.disc(port, 3.1, 7.4, 10.6, "silicone", P.earcups, { density: -0.62 }); if (side === "left") k.disc([313, 232], 3.7, -4, 2, "silicone", P.earcups, { density: -0.62 });
    k.disc(port, 3.05, 9.7, 10, "aluminium", P.earphones, { density: 0.4 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI; k.disc([port[0] + Math.cos(a) * 7, port[1] + Math.sin(a) * 7], 0.3, 9.7, 10, "aluminium", P.earphones, { density: -0.4 }); }

    const m = kit(f, MICMOD[side]), box = p.roundPolygon([[266, 222.6], [388, 222.6], [388, 317], [266, 317]], 4, 4), mics = [[292, 245.5], [293, 295.2]];
    k.slab(grow(box, 1.3).map(MICMOD[side]), FLOOR[0] - 0.2, LID[1] + 0.2, "silicone", P.earcups, { density: -0.62 });
    m.slab([box, ...mics.map(([u, v]) => rect(u - 17.4, v - 17, u + 17.6, v + 17, 3)), circle([304.5, 270], 6.4), rect(314.4, 228, 354, 311.6, 3), rect(356, 228, 383.4, 311.6, 2)], FLOOR[1], LID[0], "fibreglass", P.mics, { density: 1.7 });
    for (const [w0, w1] of [FLOOR, LID]) m.slab([box, circle([304.5, 270], 6.4)], w0, w1, "fibreglass", P.mics, { density: 1.1 });
    mics.forEach((q) => can(m, q, true, P.mics, -1));
    m.dot([290, 270], 1, FLOOR[1] + 0.7, "solder", P.mics, { density: 0.6 });
    for (const [a, b] of [[[268, 229], [274, 226.4]], [[270.5, 313.4], [275.5, 311]], [[356, 225.6], [361.4, 223.4]], [[377.6, 315.4], [382.4, 313]]]) m.rod(a, b, 3.4, 0.22, "steel", P.mics);
    for (const v of [246, 295.8]) {
      m.pipe([273.6, v], [267.4, v], 0, 1, 0.5, "brass", P.mics, { density: 0.45 }); m.pipe([267.4, v], [264.6, v], 0, 2.1, 0.5, "brass", P.mics, { density: 0.5 }); m.pipe([264.6, v], [253.6, v], 0, 1.3, 0.5, "brass", P.mics, { density: 0.5 }); m.pipe([253.6, v], [251.4, v], 0, 1.05, 0.5, "brass", P.mics, { density: 0.5 }); m.pipe([251.4, v], [245.4, v], 0, 1.3, 0.5, "brass", P.mics, { density: 0.5 });
    }
    const ampFloor = FLOOR[1], amp = (u0, v0, u1, v1, h, mat, d = 1) => m.plate([u0, v0, u1, v1], ampFloor, ampFloor + h, mat, P.amps, { density: d });
    m.slab(rect(315, 228.6, 353.4, 311), ampFloor, ampFloor + 0.5, "fibreglass", P.amps);
    amp(319.5, 236.4, 349.6, 248.4, 3.8, "steel", 0.5); m.slab([p.roundPolygon([[326.4, 231.6], [343.6, 231.6], [343.6, 252.4], [326.4, 252.4]], 5, 4), rect(331, 235.4, 338.6, 237.2, 0.6), rect(331, 247.4, 338.6, 249.2, 0.6)], ampFloor, ampFloor + 5, "copper", P.amps, { density: 0.35 });
    amp(325.6, 255.6, 346.6, 263.4, 3, "steel", 0.6); amp(327, 266.2, 336.8, 272.4, 2.2, "steel", 0.6); amp(336.8, 266.2, 346.6, 272.4, 1.6, "steel", 0.35);
    const AW = ampFloor + 0.75;
    for (const [u0, u1, v, r] of [[315.6, 325.8, 260.5, 0.24], [346.4, 351, 259, 0.24], [318, 363, 264.8, 0.2], [317, 327.2, 269.6, 0.24], [346.4, 351, 267, 0.2], [318, 331, 275.6, 0.27], [338, 350.4, 275.2, 0.27], [334, 345, 279.8, 0.2], [338.4, 347, 286.4, 0.26], [338, 349.6, 290.4, 0.16], [318, 351, 298, 0.3], [319, 352.4, 303, 0.3], [340.6, 350.6, 309, 0.27], [319.6, 330, 310, 0.14]]) m.lead([[u0, v, AW], [(u0 + u1) / 2, v + (u1 - u0 > 25 ? 0.7 : 0), AW], [u1, v - 0.3, AW]], r, "copper", P.amps);
    for (const [u, v, r] of [[325, 283.6, 0.55], [325, 288.6, 0.5], [334.6, 285.8, 0.68], [329.6, 294.6, 0.75], [336, 293.6, 0.68], [336.4, 301, 0.45], [326, 306, 0.58], [331, 308.4, 0.52], [335.4, 307.8, 0.68], [316, 283, 0.33], [318.2, 288, 0.36], [317.2, 293.2, 0.36], [320.4, 310, 0.36], [349.6, 283, 0.36], [349.6, 289.4, 0.36]]) m.dot([u, v], r, ampFloor + 0.45 + r * 0.7, "solder", P.amps);
    for (const pts of [[[318.4, 252.6], [318, 262], [317.2, 272], [318.6, 280.4]], [[320, 254], [326, 253]], [[317, 281], [318.8, 288], [317.4, 294], [320, 299], [319, 307]], [[350, 251.6], [349.6, 257.6]], [[352.6, 256], [354, 262], [352, 270], [355.2, 275.6], [352.6, 284], [351.8, 298], [353, 304]], [[337, 276], [335, 281], [342, 280]], [[324, 298], [326.4, 291.6], [334, 290.4], [344, 293.4], [350.4, 297.4]], [[322, 230.6], [327, 233.4]], [[343, 231], [350, 229.6], [353, 229.8]], [[326.6, 283.6], [330.6, 286.6], [330.2, 293]], [[338, 301], [341, 304]], [[318.2, 309], [320.4, 304]]]) m.lead(pts.map(([u, v]) => [u, v, AW]), 0.14, "copper", P.amps);
    m.plate([383.8, 234.4, 387.2, 311], FLOOR[1], LID[0], "aluminium", P.mics, { density: 1.6 });
    m.plate([355.6, 229.4, 358.6, 255.2], ampFloor, ampFloor + 2.6, "aluminium", P.mics, { density: 2.4 }); m.plate([354, 226.6, 363.6, 230.4], ampFloor, ampFloor + 2.6, "aluminium", P.mics, { density: 1.6 }); m.plate([378.6, 226.6, 383.4, 231], ampFloor, ampFloor + 2.6, "aluminium", P.mics, { density: 1.6 });
    for (const u of [364, 378]) m.plate([u - 1, 223.6, u + 1, 239], ampFloor, ampFloor + 3.4, "brass", P.mics, { density: 0.7 });
    m.slab([[366.8, 241.4], [368.4, 234], [374.6, 234], [378.4, 239], [372, 242.4]], ampFloor, ampFloor + 1.4, "solder", P.amps, { density: 0.5 });
    m.slab(rect(362.6, 256, 380, 310.4, 1), ampFloor, ampFloor + 0.8, "fibreglass", P.amps, { density: 1.4 });
    m.slab([[363.5, 257], [367, 255.6], [372, 256], [376, 258.5], [378.6, 262], [378.6, 268], [377, 272], [378.6, 277], [377.5, 281], [373, 282.5], [377, 285], [378.6, 290], [374, 291.5], [373, 295], [378, 297], [379, 301], [375, 303], [377, 306], [378, 309.6], [368, 309.6], [364.5, 307], [365.5, 302], [366.5, 297], [364, 293], [366, 288], [366, 283], [363.4, 278], [365, 273], [363.2, 268], [364.5, 262]], ampFloor + 0.75, ampFloor + 3.4, "solder", P.amps, { density: 0.13 });
    for (let i = 0; i < 8; i++) for (const u of [366.8, 375]) m.disc([u, 259.2 + i * 6.5], 0.55, ampFloor + 0.7, ampFloor + 4.6, "brass", P.amps, { density: 0.8 });
    m.plate([357, 283, 363, 302], ampFloor, ampFloor + 2.4, "steel", P.amps, { density: 0.35 }); m.plate([379.4, 282.4, 383.7, 290.6], ampFloor, ampFloor + 2.2, "steel", P.amps, { density: 0.35 }); m.plate([379.4, 292.6, 383.7, 300], ampFloor, ampFloor + 2.2, "steel", P.amps, { density: 0.35 });
    for (const pts of [[[368.6, 241], [365.8, 247], [367.4, 253.6], [370.4, 257.4]], [[372.4, 241.6], [370.6, 247], [371, 255], [374.4, 258.6]], [[381.4, 238], [378.6, 246], [376.2, 255], [375.2, 259]], [[356.6, 255], [359, 261], [364, 262.6]], [[353, 262], [358, 266], [365, 265]], [[355.2, 274.6], [360, 279], [366, 278]]]) m.lead(pts.map(([u, v]) => [u, v, AW + 0.4]), 0.17, "copper", P.amps);

    const root = [[220.4, 250], [245, 233.6], [267, 233.2], [267, 307.8], [247, 307.8], [220.4, 289.4]], cone = [[184.4, 260.4], [184.4, 283.6], [212, 300.6], [238, 312.6], [240.5, 306.6], [219.2, 290.4], [219.2, 249.4], [240, 235.6], [237.4, 232.4], [212, 243.6]];
    const RW = [-4.6, 5.4];
    k.slab([grow(root, 0.8).map(MICMOD[side])], RW[0] - 0.2, RW[1] + 0.2, "silicone", P.earcups, { density: -0.62 });
    m.slab(root, RW[0], RW[1], "silicone", P.roots, { density: 2 });
    m.slab(cone, -3.6, 4.4, "silicone", P.roots, { density: 1.1 });
    for (const v of [246, 295.8]) { m.rod([266.9, v], [244.8, v], 0, 1.4, "silicone", P.roots, { density: -2 }); m.rod([266.9, v], [264.5, v], 0, 2.15, "silicone", P.roots, { density: -2 }); }
    for (const d of [-1, 1]) m.lead([[221, 271 + d * 7.4, 0.4], [240, 271 + d * 7, 0.4], [252, 271 + d * 6.6, 0.4], [250.4, 271 + d * 14, 0.2], [244.6, 271 + d * 21.6, 0]], 0.95, "silicone", P.roots, { density: -2, smooth: true });
    for (const [a, b] of [[[252, 234.6], [252, 240.4]], [[241.6, 239.6], [238, 245]], [[253.2, 302], [253.2, 307.6]], [[243, 301.6], [238.6, 296]]]) { m.rod(a, b, 2.4, 0.85, "silicone", P.roots, { density: -2 }); m.pipe(a, b, 2.4, 0.84, 0.5, "aluminium", P.roots, { density: 1.6 }); }
    m.rod([184.6, 271.2], [221, 271.2], 0.4, 2.55, "silicone", P.roots, { density: -1.1 });
    m.rod([220.6, 271.2], [229.6, 271.2], 0.4, 0.46, "silicone", P.roots, { density: -2 });

    const tubeStart = m.at([219.6, 271.2], 0.4), leave = m.at([184, 271.2], 0.4), coreStart = m.at([229.4, 271.2], 0.4), s = f.s;
    const line = boom === "worn"
      ? [tubeStart, leave, plus(leave, unit(sub(leave, tubeStart)), 8), [s * 71, leave[1] - 25, leave[2] - 1], [s * 54, leave[1] - 38, leave[2] + 0.5]]
      : [tubeStart, ...[[190, 270.5], [150, 272.5], [120, 277], [90, 283.5], [60, 292]].map((q) => m.at(q, 0.4))];
    const tip = boom === "worn" ? [s * 38, leave[1] - 47, leave[2] + 3] : m.at([25, 304], 0.4), last = line.at(-1), bd = unit(sub(tip, last)), hold = boom === "worn" ? plus(last, bd, 2) : tip;
    const run = [...line.slice(0, -1), last, hold];
    add(p.wire([tubeStart, ...run.slice(1)], 2.38, "nylon", { bore: 1.98, density: 3.4, smooth: true, tension: 0.6 }), P.booms);
    add(p.wire([coreStart, ...run.slice(1, -1), boom === "worn" ? hold : m.at([35, 301], 0.4)], 0.47, "steel", { smooth: true, tension: 0.6 }), P.booms);
    { const a = boom === "worn" ? plus(hold, bd, -3.4) : m.at([43, 298], 0.4); add(p.tube(a, bd, 1.98, 0.47, 2.8, "nylon", { density: 1.6 }), P.booms); }
    if (boom === "worn") {
    const TIP = 21, at1 = (t) => plus(hold, bd, t), side1 = unit(cross(bd, [0, 0, 1])), up1 = cross(side1, bd);
    add(p.tube(at1(TIP / 2 - 1), bd, 3.7, 2.46, TIP - 1, "plastic", { density: 1.1 }), P.tips);
    add(p.tube(at1(TIP / 2 - 1.6), bd, 4.5, 3.72, TIP - 4.5, "nylon", { density: 0.7 }), P.tips);
    add(p.tube(at1(TIP - 1.7), bd, 4.2, 3.72, 2.6, "aluminium"), P.tips);
    add(p.cyl(at1(TIP - 0.7), bd, 4.2, 0.6, "aluminium"), P.tips);
    for (let i = 0; i < 19; i++) { const r = i ? (i < 7 ? 1.45 : 2.9) : 0, a = i < 7 ? i * 1.0472 : i * 0.5236; add(p.cyl(plus(plus(at1(TIP - 0.7), side1, Math.cos(a) * r), up1, Math.sin(a) * r), bd, 0.42, 0.6, "aluminium", { density: -1 }), P.tips); }
    f.tip = at1(TIP - 0.4); f.leave = leave; f.tubeLine = run;
    }
  }

  const CABLE = { r: 0.6, braid: 0.46, core: 0.15 };
  const cable = (pts, part = P.wiring, e = {}) => {
    add(p.wire(pts, CABLE.braid, "pvc", { sheath: { r: CABLE.r, material: "copper", density: 0.34 }, smooth: true, tension: 0.6, density: 0.8, ...e }), part);
    const t = pts.map((q, i) => unit(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]))), n = t.map((d) => unit(cross(d, Math.abs(d[0]) > 0.8 ? [0, 0, 1] : [1, 0, 0])));
    for (const o of [-0.2, 0.2]) add(p.wire(pts.map((q, i) => plus(q, n[i], o)), CABLE.core, "copper", { smooth: true, tension: 0.6, inside: true, limp: true }), part);
  };
  const along = (path, t) => { const q = path.map((v) => v.slice(0, 2)), l = [0]; for (let i = 1; i < q.length; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const at = t * l.at(-1); let i = 0; while (i < q.length - 2 && l[i + 1] < at) i++; const f = (at - l[i]) / (l[i + 1] - l[i] || 1), a = q[i], b = q[i + 1], d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(...d) || 1; return { at: [mix(a[0], b[0], f), mix(a[1], b[1], f)], normal: [-d[1] / n, d[0] / n] }; };
  const ends = {};
  if (frames.right) {
    const f = frames.right, k = kit(f), B = [[320, 366], [342, 362], [366, 366], [392, 374], [418, 376], [448, 366], [478, 346], [502, 318], [520, 290], [529, 264]], start = Array.from({ length: 8 }, (_, i) => [302.5 + i * 1.72, 359 + i * 4.25]);
    const STATION = [[320, 366], [350, 363], [370, 367], [390, 373], [410, 376], [430, 373], [449, 365], [467, 355], [489, 334], [508, 310], [523, 283]];
    const LANES = [[-13, -14, -8.7, -5.9, -5.9, -4.4, -3, -4, -5.9, -6.3, -6.3], [-9.4, -10.8, -5.9, -4.2, -4.2, -2.9, -1.3, -2.4, -4.1, -4, -4.2], [-5.9, -5.9, -3.8, -2.2, -2.4, -1, 0.4, -0.8, -2.2, 0.6, -2], [-2.4, -2.3, -1.5, 0.2, -0.2, 0.9, 2, 2.2, 1.3, 2.7, 0.2], [1.3, 2, 3.4, 2, 1.9, 2.4, 3.6, 3.7, 3.1, 4.6, 2.3], [4.9, 5.2, 6.3, 6.3, 6.4, 4, 5, 5.5, 5.1, 6.2, 4.3], [9.1, 8.6, 9.1, 8.3, 8, 6, 6.4, 7, 7.2, 9.1, 9], [13.6, 12.6, 12, 10.2, 9.4, 7.6, 8, 8.6, 9.2, 11.3, 11]];
    const layerOf = (i) => (i % 2 ? 7.5 : 9.1);
    const trunk = (i) => [[...start[i], 1.7], ...STATION.map((q, j) => { const a = STATION[Math.max(0, j - 1)], b = STATION[Math.min(STATION.length - 1, j + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]), o = LANES[i][j]; return [q[0] - ((b[1] - a[1]) / n) * o, q[1] + ((b[0] - a[0]) / n) * o, j ? layerOf(i) : mix(3, layerOf(i), 0.5)]; })];
    const upper = [[531, 238], [529, 216], [519, 192], [505, 171], [488, 157], [466, 149], [445, 147.4]], lower = [[533, 236], [527, 220], [513, 207], [492, 194], [466, 183], [440, 178.5], [420, 177.6]];
    const toGland = (o) => [[428 + o * 0.6, 152 + o * 0.8], [405 + o * 0.7, 166 + o * 0.7], [386 + o * 0.75, 185 + o * 0.65], [374.4 + o * 0.7, 204 + o * 0.3], [369.4 + o * 0.5, 222], [369.4 + o * 0.5, 236]];
    const shift = (pts, o, w) => pts.map(([u, v], j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [u - ((b[1] - a[1]) / n) * o, v + ((b[0] - a[0]) / n) * o, w]; });
    const over = (pts, w) => pts.map(([u, v], i) => [u, v, i < pts.length - 3 ? w : i === pts.length - 3 ? w * 0.75 : i === pts.length - 2 ? 2.6 : 0.6]);
    const local = [[0, [...shift(upper, -5.8, 9.1), ...over(toGland(2.4), 9.1)]], [1, [...shift(upper, -3.2, 7.5), ...over(toGland(6), 7.5)]], [2, [...shift(lower, 0, 9.1), ...over([[409, 182.4], [395, 195], [383, 209], [376.6, 222], [374.8, 236]], 9.1)]], [4, [...shift(lower, 2.2, 7.6), ...over([[408, 180.4], [394, 193], [382, 207], [375.8, 221], [373.6, 236]], 7.6)]], [3, [...shift(upper, -0.6, 6.1), [427, 154, 6.1], [411, 162, 6.1], [397, 146, 6.1], [387, 122, 6.1], [383, 95, 6.1], [385, 72, 6.1], [393, 56, 5.9], [404, 50, 5.4], [416, 50.4, 3.4], [424, 54, 0.2], [430, 53, -0.8]]]];
    for (const [i, tail] of local) cable([...trunk(i), ...tail].map(([u, v, w]) => k.at([u, v], w)));
    ends.branch = [5, 6, 7].map((i) => { const o = (i - 6) * 3; return [...trunk(i), [535, 252 + o * 0.7, layerOf(i)], [546, 245 + o * 0.6, 6], [560, 241.5 + o * 0.5, 4], [574, 238 + o * 0.5, 2.6], [584, 236 + o * 0.5, 1.4]].map(([u, v, w]) => k.at([u, v], w)); });

    const SW = [-4, 6], q = (pts) => pts, wallOut = [[318, 329], [317, 325], [313, 321.5], [306, 320], [299, 321], [292, 323.5], [283, 328.5], [270, 334.5], [260, 339.5], [253, 344.5], [250.6, 350], [250, 360], [243, 363], [232, 368.5], [222, 372.5], [217, 378], [216.5, 385], [215, 390], [213, 392], [227, 435], [233, 432], [237, 434], [241, 439], [247, 440], [252, 437], [262, 430], [272, 425], [277, 424.5], [282, 428], [288, 432], [295, 433], [303, 430.5], [312, 426], [322, 421.5], [331, 417], [340, 413], [346, 408], [348, 400], [345, 395.5]];
    k.slab(grow(wallOut, 0.9), SW[0] - 0.2, SW[1] + 0.2, "silicone", P.earcups, { density: -0.62 });
    k.slab([[[242, 338], [238, 348], [236, 357], [224, 362], [211, 368], [206, 377], [205, 387], [203, 396], [219, 447], [230, 444], [240, 450], [247, 451], [246, 441.6], [240, 441], [236, 436], [232.6, 434], [228, 435.6], [226, 437], [211.6, 392.4], [213.6, 389.4], [215, 385], [215.4, 377.4], [221, 371], [231.6, 367], [242, 361.6], [247, 359.6]]], -5, 6, "silicone", P.boot, { density: 0.5 });
    k.slab([wallOut, grow(wallOut, -1.9)], SW[0], SW[1], "aluminium", P.splice);
    for (const [w0, w1] of [[SW[0], SW[0] + 0.45], [SW[1] - 0.45, SW[1]]]) k.slab(grow(wallOut, -1.7), w0, w1, "aluminium", P.splice, { density: 1.9 });
    k.slab([[299, 323], [308, 320.6], [314, 322.6], [317, 328], [312, 330], [311, 336], [306, 330]], SW[0] + 0.45, 3, "aluminium", P.splice, { density: 1.3 }); k.slab([[345, 396], [347, 401], [345, 407.4], [338, 412], [334, 409], [331, 398], [338, 401]], SW[0] + 0.45, 3, "aluminium", P.splice, { density: 1.3 });
    for (const [a, b] of [[[301, 330], [311, 353]], [[305, 330], [313, 352]], [[327, 386], [334, 402]], [[331, 385], [338, 400]]]) { const d = unit([...sub(b, a), 0]), n = [-d[1], d[0]]; k.slab([[a[0] + n[0] * 0.7, a[1] + n[1] * 0.7], [b[0] + n[0] * 0.7, b[1] + n[1] * 0.7], [b[0] - n[0] * 0.7, b[1] - n[1] * 0.7], [a[0] - n[0] * 0.7, a[1] - n[1] * 0.7]], SW[0] + 0.45, 4, "aluminium", P.splice); }
    k.rod([309.4, 329], [313, 336], 3, 0.33, "steel", P.splice); k.dot([343.5, 397], 1.2, 2.6, "solder", P.splice, { density: 0.7 }); k.dot([340.4, 397.2], 0.9, 2.6, "solder", P.splice, { density: 0.7 });
    k.slab(grow(wallOut, -1.9), SW[0] + 0.45, SW[1] - 0.45, "silicone", P.splice, { density: 1.15 });
    const hex = ([u, v]) => Array.from({ length: 6 }, (_, i) => [u + 11.7 * Math.cos((27 + i * 60) * RAD), v + 11.7 * Math.sin((27 + i * 60) * RAD)]);
    for (const c of [[282.5, 343], [312, 411]]) { k.slab([hex(c), circle(c, 2.9)], SW[0] + 0.45, SW[0] + 3.6, "aluminium", P.splice, { density: 1.8 }); k.disc(c, 0.8, SW[0] + 0.45, SW[0] + 4.4, "nylon", P.splice); }
    const board = [[223, 374], [304, 352], [319, 392], [246, 434]], BF = SW[0] + 0.45, T = BF + 0.9;
    k.slab(board, BF, T, "fibreglass", P.splice, { density: 0.8 });
    const rightPins = start, leftPins = [[225, 380], [227, 387], [230.6, 392], [232.4, 398], [235, 404.6], [237.6, 409.8], [239.6, 416], [241.6, 421], [243.2, 426], [246.6, 430.2]];
    for (const c of rightPins) { k.disc(c, 0.5, T, 3.4, "brass", P.splice); k.dot(c, 0.8, T + 0.6, "solder", P.splice, { density: 0.8 }); k.dot([c[0] + 1.4, c[1] - 0.4], 0.62, 1.7, "solder", P.splice, { density: 0.8 }); }
    leftPins.forEach((c, i) => { k.disc(c, 0.5, T, 3.4, "brass", P.splice); k.dot(c, 0.78, T + 0.6, "solder", P.splice, { density: 0.8 }); if (i % 2) k.dot([c[0] - 1.6, c[1] + 0.8], 0.6, T + 0.5, "solder", P.splice, { density: 0.8 }); });
    const joints = [[236, 378, 1], [252.5, 375, 0.85], [250, 381, 0.7], [256, 391, 0.7], [257, 395, 0.55], [257, 367, 0.72], [259, 363, 0.52], [266.5, 352, 0.72], [265.4, 358.6, 0.7], [266, 365, 0.62], [273, 359, 0.8], [279.5, 362, 0.9], [268, 373, 1], [258.4, 378, 0.85], [285.5, 364, 0.75], [290, 353.6, 0.85], [294, 352, 0.8], [300.5, 357, 0.7], [294.5, 363, 0.6], [293.5, 374, 0.75], [298, 372.4, 0.64], [298.6, 381, 0.7], [265.5, 386, 0.7], [266, 391, 0.5], [274, 382.4, 0.56], [276, 387, 0.56], [299, 388, 0.85], [300.6, 392.6, 0.7], [302.5, 400, 0.8], [296, 398, 0.7], [306, 397, 0.62], [290, 399, 0.62], [281.5, 399.6, 0.62], [279, 395.4, 0.5], [278.5, 406.6, 0.7], [284.6, 409, 0.7], [289, 409.4, 0.62], [262.5, 408, 0.56], [270, 410, 0.56], [272, 403, 0.56], [274, 415, 0.85], [281, 416, 0.85], [286, 421.4, 0.72], [283.4, 418.4, 0.7], [265.6, 420, 1], [269, 418, 0.85], [257, 422.4, 0.66], [255, 418, 0.56], [251, 419, 0.7], [248, 408.6, 0.66], [254.4, 413, 0.52], [241, 393, 0.62], [243.4, 402, 0.62], [246, 414, 0.5]];
    for (const [u, v, r] of joints) k.dot([u, v], r * 0.86, T + r * 0.6, "solder", P.splice, { density: 0.55 });
    const dirR = [17 / 50.9, 48 / 50.9], resist = [[262, 399, 6.6, 1.05, 1], [270, 395, 6.6, 1.05, 1], [277.6, 391, 6.4, 1.05, 1], [252, 402, 5.6, 0.9, 0.8], [291, 390, 7.4, 1.35, 1.1], [286, 378, 8, 1.5, 1.1], [296, 392, 4.4, 0.9, 0.8]];
    for (const [u, v, half, r, d] of resist) { const a = [u - dirR[0] * half, v - dirR[1] * half], b = [u + dirR[0] * half, v + dirR[1] * half], w = T + r; k.rod(a, b, w, r, "plastic", P.resistors, { density: 1.6 * d }); for (const e of [a, b]) { const g = [e[0] === a[0] ? -1 : 1][0], c = [e[0] + dirR[0] * g * 0.5, e[1] + dirR[1] * g * 0.5]; k.rod([c[0] - dirR[0] * 0.5, c[1] - dirR[1] * 0.5], [c[0] + dirR[0] * 0.5, c[1] + dirR[1] * 0.5], w, r * 0.96, "brass", P.resistors); k.lead([[e[0], e[1], w], [e[0] + dirR[0] * g * 4.6, e[1] + dirR[1] * g * 4.6, w], [e[0] + dirR[0] * g * 7, e[1] + dirR[1] * g * 7, T + 0.3]], 0.22, "copper", P.resistors); } }
    const long = [[[253, 377], [259, 392], [264, 407]], [[262, 374], [269, 391], [276, 407]], [[277, 378], [283, 392], [288, 406]], [[256, 380], [261, 394], [267, 410]], [[270, 376], [279, 392], [285, 407]], [[241, 380], [246, 392], [249, 404]], [[289, 360], [296, 376], [302, 388]], [[293, 364], [299, 370], [305, 371]]];
    for (const pts of long) k.lead(pts.map(([u, v]) => [u, v, 1.4]), 0.18, "copper", P.splice);
    const cross0 = [[[233, 396], [250, 384], [268, 376]], [[236, 404], [252, 392], [262, 386]], [[238, 410], [250, 400], [262, 392]], [[240, 417], [256, 410], [272, 402]], [[242, 422], [258, 415], [276, 406]], [[244, 427], [262, 418], [282, 408]], [[266, 368], [280, 366], [290, 356]], [[300, 357], [290, 355.6], [284, 362]], [[303, 362], [297, 368], [293, 362]], [[306, 368], [303, 378], [300, 388]], [[309, 378], [305, 386], [304, 398]], [[270, 372], [276, 378], [282, 392]]];
    for (const pts of cross0) k.lead(pts.map(([u, v], i) => [u, v, i === 1 ? 1.9 : T + 0.5]), 0.16, "copper", P.splice, { smooth: true });
    for (const pts of [[[225, 379], [232, 374.6], [243, 372], [256, 371.4]], [[246.6, 430.4], [256, 430.6], [268, 426], [283, 418], [300, 407], [311, 396], [315, 389]], [[252, 424.6], [262, 424.6], [274, 420], [290, 411], [302, 402]]]) k.lead(pts.map(([u, v], i, a) => [u, v, i && i < a.length - 1 ? 1.2 : T + 0.5]), 0.24, "copper", P.splice, { smooth: true });
    k.lead([[294.4, 409, T + 0.75], [297.6, 414.4, T + 0.75], [297, 420, T + 0.75], [293, 424, T + 0.75]], 0.72, "solder", P.splice, { density: 0.85, smooth: true });
    k.lead([[266.6, 351.4, T + 0.7], [265.2, 359, T + 0.7], [266.2, 366, T + 0.7]], 0.62, "solder", P.splice, { density: 0.85 });
    ends.pins = leftPins.map((c) => k.at(c, T + 0.6)); ends.pinsHigh = leftPins.map((c) => k.at(c, 2.8)); ends.mouth = (i, w) => { const t = i / 13; return k.at([mix(214, 227.4, t), mix(395, 433, t)], w); }; ends.relief = { a: k.at([209, 398], 0.8), b: k.at([221, 439], 0.8), c: k.at([215, 418.5], 0.8), out: unit(sub(k.at([200, 424], 0.8), k.at([215, 418.5], 0.8))), across: unit(sub(k.at([221, 439], 0.8), k.at([209, 398], 0.8))) };
    k.lead([[166, 456, 1.6], [185, 444, 2.6], [203, 440, 3.4], [212, 438, 3.6], [217.6, 432.6, 3.7], [219.6, 425, 3.7], [218, 415.4, 3.7], [212.6, 407.4, 3.6], [204.6, 402.4, 3.5], [196, 401.6, 3], [188, 405, 2.4], [174, 420, 1.6]], 0.55, "steel", P.boot, { smooth: true });
    k.lead([[219.4, 424, 3.7], [226, 421, 3.6], [232, 418, 3.4]], 0.42, "steel", P.boot);
  }
  if (frames.left) {
    const k = kit(frames.left), RUN = [[111, 252], [126, 270], [138, 287], [151, 306], [165, 325], [181, 343], [196, 360], [213, 374], [235, 383], [257, 380], [270, 374], [284, 356]], OFF = [[-1.7, -2.9, -3, -0.6, 1.4, 1.9, -2, -3.1, -3.1, -5.3, -1.7, 6], [7.6, 5.4, 6, 9.4, 11, 9.7, 5.4, 1.9, 0.4, 2.6, 4, 1]];
    const mic = [0, 1].map((n) => [[93, n ? 248 : 243, 2.6], ...RUN.map((q, j) => { const a = RUN[Math.max(0, j - 1)], b = RUN[Math.min(RUN.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = OFF[n][j]; return [q[0] - ((b[1] - a[1]) / l) * o, q[1] + ((b[0] - a[0]) / l) * o, (j ? 7.6 : 5) + (n ? 1.5 : 0)]; }), [n ? 291.6 : 288, 343, n ? 3.4 : 2.2], [n ? 291.6 : 288, 331, 0.6]]);
    const ear = [[92, 250, 4.2], [112, 247.4, 6.4], [125.4, 234, 7.4], [135, 209.4, 7.6], [148, 179.4, 7.6], [164, 139.6, 7.6], [175, 105, 7.6], [181, 80, 7.6], [190, 64.4, 7.4], [203, 59, 6.2], [212.6, 60.6, 3], [219, 65.6, 0], [225.6, 64.6, -0.8]];
    ends.left = [...mic, ear].map((r) => r.map(([u, v, w]) => k.at([u, v], w)));
  }
  if (!ends.branch || !ends.left) for (const r of [...(ends.branch ?? []), ...(ends.left ?? [])]) cable(r);
  return { frames, ends, cable, cut, kit };
}
