import * as p from "../../kit/parts.mjs";
import { RAD, TUBE, INWARD, UPWARD, mix, plus, sub, unit, cross, dot, len, round, bar, skin, tubeAt } from "./shape.mjs";
import { bulbR } from "./crt.mjs";

export const PARTS = [
  { id: "wire-coil", assembly: "tube", label: "Coil cable: four wires to the power board, with their white plug", material: "copper" },
  { id: "wire-tube", assembly: "neck", label: "Tube cable: seven wires from the socket to the power board", material: "copper" },
  { id: "wire-coating", assembly: "neck", label: "Tube earth: black wire from a tube screw over the glass to the tube cable", material: "copper" },
  { id: "wire-tube-sleeve", assembly: "neck", label: "Ferrite sleeve on the tube cable: 29 mm long, it stops radio noise", material: "ferrite" },
  { id: "wire-anode", assembly: "analog", label: "High voltage lead: red silicone cable with a soft cap on the tube, 13,000 volts", material: "copper" },
  { id: "wire-logic", assembly: "analog", label: "Logic board cable: ten wires in a clear sleeve, for power, picture and sound", material: "copper" },
  { id: "wire-logic-sleeve", assembly: "analog", label: "Ferrite sleeve on the logic board cable: 28 mm long", material: "ferrite" },
  { id: "wire-earth", assembly: "analog", label: "Earth wire: green and yellow, from the mains socket to the chassis", material: "copper" },
  { id: "wire-ribbon", assembly: "drive", label: "Drive cable: flat ribbon of 20 wires, from the drive down to the logic board", material: "copper" },
];

const tidy = (q) => q.map((c) => round(c));
const hook = (points, r, sheath, extra = {}) => p.wire(points.map(tidy), r, "copper", { smooth: true, tension: 0.5, limp: true, sheath: { r: sheath, material: "pvc" }, ...extra });
const frames = (line, hint) => line.map((q, i) => { const t = unit(sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)])), u = unit(plus(hint, t, -dot(hint, t))); return { q, t, u, v: cross(t, u) }; });
const loom = (line, hint, offsets) => { const f = frames(line, hint); return offsets.map(([a, b]) => f.map(({ q, u, v }) => plus(plus(q, u, a), v, b))); };
const packed = (n, d) => { const out = [[0, 0]]; for (let ring = 1; out.length < n; ring++) for (let k = 0; k < 6 * ring && out.length < n; k++) { const t = (k / (6 * ring)) * 2 * Math.PI + ring * 0.5; out.push([ring * d * Math.cos(t), ring * d * Math.sin(t)]); } return out; };
const curve = (P, step) => {
  const fine = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 16; k++) { const u = k / 16, v = u * u, w = v * u; fine.push([0, 1, 2].map((j) => (2 * w - 3 * v + 1) * b[j] + (w - 2 * v + u) * (c[j] - a[j]) * 0.5 + (3 * v - 2 * w) * c[j] + (w - v) * (d[j] - b[j]) * 0.5)); } } fine.push(P[P.length - 1]);
  const run = [0]; for (let i = 1; i < fine.length; i++) run.push(run[i - 1] + len(sub(fine[i], fine[i - 1]))); const all = run[run.length - 1], n = Math.max(4, Math.round(all / step)), out = []; let i = 0;
  for (let k = 0; k <= n; k++) { const q = (all * k) / n; while (i + 2 < run.length && run[i + 1] < q) i++; const t = (q - run[i]) / Math.max(1e-9, run[i + 1] - run[i]); out.push(fine[i].map((c, j) => mix(c, fine[i + 1][j], Math.min(1, t)))); }
  return out;
};
const apart = (lines, gap, { from = 6, to = 13, step = 2, rounds = 600, thin = 2, calm = 0.25 } = {}) => {
  const P = lines.map((l) => curve(l, step)), at = [], own = [], loose = [], first = [];
  P.forEach((l, k) => { first.push(own.length); l.forEach((q, i) => { at.push(...q); own.push(k); loose.push(i * step > from && (l.length - 1 - i) * step > to); }); });
  const X = Float64Array.from(at), N = own.length, bend = new Float64Array(3 * N), inner = own.map((k, i) => i > 0 && i + 1 < N && own[i - 1] === k && own[i + 1] === k);
  for (let i = 0; i < N; i++) if (inner[i]) for (let c = 0; c < 3; c++) bend[3 * i + c] = (X[3 * i - 3 + c] + X[3 * i + 3 + c]) / 2 - X[3 * i + c];
  let pairs = [];
  for (let n = 0; n < rounds; n++) {
    if (n % 25 === 0) { pairs = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (own[i] !== own[j] && (loose[i] || loose[j]) && (X[3 * i] - X[3 * j]) ** 2 + (X[3 * i + 1] - X[3 * j + 1]) ** 2 + (X[3 * i + 2] - X[3 * j + 2]) ** 2 < (gap + 3) ** 2) pairs.push(i, j); }
    for (let k = 0; k < pairs.length; k += 2) {
      const i = 3 * pairs[k], j = 3 * pairs[k + 1]; let dx = X[i] - X[j], dy = X[i + 1] - X[j + 1], dz = X[i + 2] - X[j + 2], l = Math.hypot(dx, dy, dz); if (l >= gap) continue;
      if (l < 0.05) { dx = 0.6; dy = own[i / 3] - own[j / 3]; dz = 0.8; l = Math.hypot(dx, dy, dz); }
      const both = loose[i / 3] && loose[j / 3] ? 0.5 : 1, w = (Math.max(0, gap - Math.hypot(X[i] - X[j], X[i + 1] - X[j + 1], X[i + 2] - X[j + 2])) * both) / l;
      if (loose[i / 3]) { X[i] += dx * w; X[i + 1] += dy * w; X[i + 2] += dz * w; } if (loose[j / 3]) { X[j] -= dx * w; X[j + 1] -= dy * w; X[j + 2] -= dz * w; }
    }
    if (n + 150 < rounds) for (let i = 0; i < N; i++) if (loose[i] && inner[i]) for (let c = 0; c < 3; c++) X[3 * i + c] += calm * ((X[3 * i - 3 + c] + X[3 * i + 3 + c]) / 2 - X[3 * i + c] - bend[3 * i + c]);
  }
  return P.map((l, k) => l.map((_, i) => [0, 1, 2].map((c) => X[3 * (first[k] + i) + c])).filter((_, i) => i === 0 || i === l.length - 1 || (i % thin === 0 && i + 1 < l.length - 1)));
};
const mid = (a, b) => a.map((c, i) => (c + b[i]) / 2);
const sleeve = (a, b, r, inner) => p.tube(tidy(mid(a, b)), unit(sub(b, a)).map((c) => round(c, 1e6)), r, inner, round(len(sub(b, a))), "ferrite", { limp: true });
const tie = (at, along, r, side) => { const t = unit(along), s = unit(plus(side, t, -dot(side, t))); return [p.tube(tidy(at), t, r + 1.1, r, 3.6, "nylon", { limp: true }), bar(plus(at, s, r + 2.2), [3.2, 4.6, 5], s, cross(t, s), "nylon", { limp: true })]; };
const pins = (plug, slots) => slots.map((k) => plus(plug.at, plug.along, k * plug.pitch)), KEYED = [-5, -3, -2, -1, 0, 1, 2, 3, 4, 5], NINE = [-4, -3, -2, 0, 1, 2, 3, 4], FOUR = [-1.5, -0.5, 0.5, 1.5];

export function build(add, P) {
  const Y = [0, 1, 0], Z = [0, 0, 1], X = [1, 0, 0], colours = ["green", "yellow", "red", "blue"];

  const j1 = P["analog.yoke"], j1pins = pins(j1, FOUR).reverse(), housed = (plug, n, slots, id, { from = -10.7, to = 2.7, wide = 5.7, grip = 1.25, bore = 0.86, back = 1.3 } = {}) => {
    const o = plug.out, a = plug.along, c = cross(o, a), L = n * plug.pitch, deep = to - from, at = plus(plug.at, o, (from + to) / 2), wall = 0.9;
    for (const s of [-1, 1]) add(bar(plus(at, c, (s * (wide - wall)) / 2), [L, deep, wall], a, o, "nylon"), id);
    for (let i = 0; i <= n; i++) add(bar(plus(at, a, (i - n / 2) * plug.pitch), [wall, deep, wide - 2 * wall], a, o, "nylon"), id);
    for (const q of pins(plug, slots)) add([p.tube(tidy(plus(q, o, (from + 0.6 + back) / 2)), o, grip, bore, back - from - 0.6, "brass"), bar(plus(q, o, back - 0.5), [plug.pitch - wall, 0.9, 0.35], a, o, "brass"), bar(plus(q, o, back - 0.5), [wide - 2 * wall, 0.9, 0.35], c, o, "brass")], id);
  };
  housed(j1, 4, FOUR, "wire-coil", { from: 0.2, to: 12, wide: 9, grip: 1.7, bore: 1.25, back: 10.4 });
  for (const q of j1pins) add([p.tube(tidy(plus(q, j1.out, -6.3)), j1.out, 2.55, 1.75, 13, "nylon"), p.tube(tidy(plus(q, j1.out, -5.5)), j1.out, 1.7, 1.25, 12, "brass")], "wire-coil");
  const yoke = [[-173, -46, 219], [-186, -47.8, 229], [-184, -49.5, 238], [-176, -50.5, 246], [-160, -53.6, 256.9], [-146, -55.5, 264], [-134, -57.4, 270.5], [-124.5, -60, 278]], quad = [[0.98, 0.98], [-0.98, 0.98], [-0.98, -0.98], [0.98, -0.98]];
  loom(yoke, Y, quad).forEach((line, k) => { const c = P[`coil.${colours[k]}`], q = j1pins[k], out = j1.out; add(hook([c.at, plus(c.at, c.out, 4.5), plus(mid(c.at, line[0]), c.out, 2.5), ...line, plus(plus(q, out, 20.5), [-0.8, 0, -3 - k * 0.4]), plus(q, out, 15), plus(q, out, 11.2)], 0.36, 0.95), "wire-coil"); });
  add([tie(yoke[0], sub(yoke[1], yoke[0]), 2.45, [0, -1, 0]), tie(yoke[4], sub(yoke[5], yoke[3]), 2.45, [0, 0, 1])], "wire-coil");

  const j2 = P["analog.tube"], j2pins = pins(j2, NINE), sa = [-217.4, -41.8, 199.1], sb = [-221.2, -68.5, 209.9], sw = unit(sub(sb, sa)), knot = plus(sa, sw, -7.5);
  housed(j2, 9, NINE, "wire-tube");
  add(sleeve(sa, sb, 8.4, 4.9), "wire-tube-sleeve");
  const core = [knot, plus(sa, sw, -2), plus(sa, sw, 9), plus(sa, sw, 20), plus(sb, sw, 1.5), plus(sb, sw, 6)], runs = loom(core, X, packed(8, 1.85).sort((q, w) => w[1] - q[1])), loops = {
    1: [[-229, -11, 201], [-224, -20, 195.5]], 2: [[-228.5, -1, 195], [-222, -14, 189.5], [-219, -25, 191]], 3: [[-233, 15.2, 199], [-224, 6, 186], [-215.3, -14, 182.5], [-215.5, -26, 188.5]], 4: [[-233.5, 20, 209], [-231, 17.5, 196], [-222, 6, 185], [-215.8, -5, 181], [-213.5, -22, 185.5]],
    5: [[-234.5, 14.5, 228], [-238.5, 4, 233], [-238, -13, 230], [-231, -25.5, 215], [-223, -29, 203]], 6: [[-236, 0.5, 231.5], [-238.3, -7, 232], [-235.5, -19.5, 225.5], [-227, -27.5, 210]], 7: [[-235, -13.5, 225], [-231, -23, 215], [-224.5, -26.5, 205]],
  }, seat = { 3: 0, 4: 2, 6: 3, 1: 4, 2: 5, 7: 7, 5: 1 }, lie = [3, 7, 0, 1, 4, 2, 5, 6];
  const tubeRuns = [1, 2, 3, 4, 5, 6, 7].map((k) => { const s = P[`socket.${k}`], q = j2pins[seat[k]], line = runs[lie[k]]; return [plus(s.at, s.out, -0.3), plus(s.at, s.out, 2.6), plus(s.at, s.out, 5.4), ...loops[k], ...line, plus(q, j2.out, 12.5), plus(q, j2.out, 6.5), plus(q, j2.out, 2)]; });
  add([tie(knot, sw, 3.1, [0, 0, 1]), tie(plus(sb, sw, 3.4), sw, 3.1, [0, 0, 1])], "wire-tube");

  const glass = [[-61, 90, 313.2], [-71, 84.5, 311], [-82, 77.5, 306], [-91.5, 69, 300], [-99, 64.2, 292], [-106.4, 60, 283], [-113, 56, 274.7], [-119.5, 51, 263], [-125, 47, 249.5], [-128.6, 44.2, 237], [-132.2, 40, 224.5], [-136, 33, 211], [-141, 31, 199], [-150, 34, 184], [-166, 33, 176.5], [-187, 26, 178.5], [-201, 10, 183], [-207, -9, 189.5], [-209.6, -24, 194.6]], q8 = j2pins[6], line8 = runs[lie[0]];
  const lug = P["tube.earth"].at, ring = lug;
  add(p.tube(tidy(ring), P["tube.earth"].out, 4.6, 2.3, 0.7, "copper"), "wire-coating");
  add(p.strip([plus(ring, [0, -4.4, 0.6]), [-52.6, 96, 312.4], [-55.5, 93, 313.7]].map(tidy), P["tube.earth"].out, 2.4, 0.7, "copper", { smooth: false }), "wire-coating");
  const coating = apart([...tubeRuns, [...glass.slice(-4), ...line8, plus(q8, j2.out, 12.5), plus(q8, j2.out, 6.5), plus(q8, j2.out, 2)]], 2.05);
  coating.slice(0, 7).forEach((line) => add(hook(line, 0.34, 0.9), "wire-tube"));
  add(hook([[-55.5, 93, 313.7], ...glass.slice(0, -4), ...coating[7]], 0.3, 0.85), "wire-coating");

  const an = P["analog.anode"], cap = P["tube.anode"], o = cap.out, face = plus(cap.at, o, 0.4), b0 = [-104.2, 80.6, 236.6], b1 = [-120.1, 84.7, 251.1];
  const over = (table) => (P) => { const rel = sub(P, tubeAt(0)), a = dot(rel, INWARD), h = dot(rel, UPWARD), phi = Math.atan2(h, rel[1]) / RAD, slope = bulbR(phi, a + 0.5) - bulbR(phi, a - 0.5), off = (Math.hypot(rel[1], h) - bulbR(phi, a)) / Math.hypot(1, slope), v = sub(P, cap.at), r = len(plus(v, o, -dot(v, o))); let i = 0; while (i + 2 < table.length && table[i + 1][0] < r) i++; const [q, w] = [table[i], table[i + 1]]; return off < (r > w[0] ? w[1] : mix(q[1], w[1], (r - q[0]) / (w[0] - q[0]))); };
  const near = [-1, 1].map((k) => k * 30.5), room = { side: [near.flatMap((x) => (x < 0 ? near : near.slice().reverse()).map((z) => [cap.at[0] + x, cap.at[2] + z])), cap.at[1] - 34, cap.at[1] + 24] }, heart = plus(cap.at, o, -38);
  add(skin(heart, over([[0, 15.2], [4, 14.8], [6.4, 13.2], [7.4, 11.4], [10.5, 7.6], [18.5, 4], [27.8, 2], [29.2, 1.2], [29.9, 0.12], [30.3, -1], [60, -1]]), room, 0, "silicone", { n: 128, density: 1.15, hollow: over([[0, 11.6], [3.6, 11.2], [4.6, 9.8], [6.4, 6.6], [9.4, 3.8], [17.5, 1.9], [25, 0.12], [60, 0.12]]) }), "wire-anode");
  add(p.cone(tidy(mid(b0, b1)), unit(sub(b1, b0)), [5.8, 4.7], round(len(sub(b1, b0))), "silicone", { inner: 2.1, density: 1.15 }), "wire-anode");
  const lead = [plus(an.at, an.out, 1.95), plus(an.at, an.out, 4.6), plus(plus(an.at, an.out, 8.8), Y, 3.4), plus(plus(an.at, an.out, 10.2), Y, 9.6), [-183.6, -41, 261.2], [-189.2, -27, 258.6], [-190.9, -12, 255], [-190.3, 2, 252.6], [-181, 16, 256.4], [-171.2, 20.5, 261.8], [-166.2, 33, 268.8], [-164.6, 48, 273.6], [-160.5, 63, 275.6], [-151, 74.5, 272], [-138.5, 81.5, 262.5], [-128.5, 84.5, 255.6], b1, mid(b0, b1), plus(face, o, 9.6)];
  add(p.wire(lead.map(tidy), 0.42, "copper", { smooth: true, limp: true, sheath: { r: 2, material: "silicone" } }), "wire-anode");
  const legs = unit(cross(o, Z)); for (const k of [-1, 1]) add(p.strip([plus(plus(face, o, 9.6), legs, k * 0.5), plus(plus(face, o, 5), legs, k * 1.2), plus(plus(cap.at, o, -0.6), legs, k * 2.75), plus(plus(cap.at, o, -3.4), legs, k * 2.86)].map(tidy), Z, 2, 0.3, "steel", { smooth: false }), "wire-anode");

  const j4 = P["analog.logic"], j4pins = pins(j4, KEYED), j8 = P["logic.power"], j8pins = pins(j8, KEYED), da = [-184.9, -7.7, 77.1], db = [-201.3, 4.6, 58.8], dw = unit(sub(db, da));
  housed(j4, 11, KEYED, "wire-logic"); housed(j8, 11, KEYED, "wire-logic", { from: -10.8, to: 2.6 });
  const down = [[-138.5, -46, 184.5], [-139.6, -35.5, 178.5], [-141.1, -29.1, 171.5], [-142.1, -26.6, 160], [-142.6, -26, 147], [-147.5, -23, 135], [-156.6, -18.8, 123.7], [-166, -15, 107], [-175.5, -12, 91], [-182.1, -9.8, 80.6], plus(da, dw, 6), plus(da, dw, 20), plus(db, dw, 1)], ten = loom(down, X, packed(10, 1.8));
  apart(ten.map((line, k) => { const a = j4pins[k], b = j8pins[9 - k]; return [plus(a, j4.out, 2), plus(a, j4.out, 7), plus(a, j4.out, 16), plus(mid(plus(a, j4.out, 34), line[0]), Y, -4), ...line, plus(mid(line[line.length - 1], plus(b, j8.out, 14)), [-0.5, 0, 0.5]), plus(b, j8.out, 13), plus(b, j8.out, 7), plus(b, j8.out, 2)]; }), 1.76, { from: 9, to: 9, thin: 3 }).forEach((line) => add(hook(line, 0.36, 0.86), "wire-logic"));
  add(p.pipe(down.slice(2, 10).map(tidy), 5.6, 0.45, "pvc", { limp: true, inside: true }), "wire-logic");
  add([tie(down[1], sub(down[2], down[0]), 4.6, [1, 0, 0]), tie(down[6], sub(down[7], down[5]), 5.7, [0, 1, 0]), tie(down[9], sub(down[9], down[8]), 5.7, [0, 1, 0])], "wire-logic");
  add(sleeve(da, db, 8.4, 4.9), "wire-logic-sleeve");

  const tag = P["analog.earth"], lugAt = P["chassis.earth"].at, red = [[-262.6, -58.2, 84.5], [-262.6, -55.4, 73.8]];
  add(p.wire([plus(tag.at, tag.out, 1.1), plus(tag.at, tag.out, 2.6), plus(plus(tag.at, tag.out, 4.4), [0, 2.8, 2]), plus(plus(tag.at, tag.out, 3.2), [0, 7.4, 5.4]), [-244.6, -78.5, 112], [-252, -71, 115.4], [-261, -62.5, 110], [-263.4, -58.6, 100], [-263, -58.2, 90], ...red].map(tidy), 0.55, "copper", { smooth: true, limp: true, sheath: { r: 1.35, material: "pvc" } }), "wire-earth");
  add(p.tube(tidy(mid(...red)), unit(sub(red[1], red[0])), 2.3, 1.4, 10.6, "pvc"), "wire-earth");
  add(p.tube([lugAt[0] + 0.1, lugAt[1], lugAt[2]].map((c) => round(c)), "x", 3.7, 1.85, 0.8, "copper"), "wire-earth");
  add(p.strip([[lugAt[0] + 0.1, lugAt[1] - 1.2, lugAt[2] + 3.2], [lugAt[0] - 0.3, -54.6, 73], [-262.6, -55.4, 74.6]].map(tidy), Y, 3, 0.8, "copper", { smooth: false }), "wire-earth");

  const dr = P["drive.ribbon"], lo = P["logic.drive"], w = 1.27, flat = [[-169, 15.8, 84.2], [-169.8, 17.2, 77], [-169, 20.4, 68.4], [-169.8, 22.8, 59.6], [-174.6, 23.8, 53.4], [-184, 24, 51.8], [-195, 24, 55.2], [-204, 23.8, 60.6], [-212.5, 23.8, 62.8], [-220.5, 24, 59.4], [-226.8, 24.6, 51.2], [-231, 25.4, 41.8], [-236, 26, 34.6], [-243, 26.6, 32.4], [-249.5, 27, 33.2]], up = lo.out;
  for (let k = 0; k < 20; k++) { const off = (k - 9.5) * w, a = plus(plus(dr.at, dr.out, 3.4), Y, off), b = plus(plus(lo.at, up, 3), lo.along, off); add(p.wire([a, ...flat.map((q) => plus(q, Y, off)), b].map(tidy), 0.17, "copper", { smooth: true, limp: true, sheath: { r: 0.6, material: "pvc" } }), "wire-ribbon"); }
  const back = dr.out, tall = [back[2], 0, -back[0]].map((c) => -c || 0), inner = plus(dr.at, back, -4.2);
  add([-1, 1].map((s) => bar(plus(inner, tall, s * 2.45), [11, 30.2, 0.9], back, Y, "plastic")), "wire-ribbon"); add([-1, 1].map((s) => bar(plus(inner, Y, s * 14.7), [11, 0.8, 4], back, Y, "plastic")), "wire-ribbon"); add(bar(plus(dr.at, back, 0.6), [1.4, 28.6, 4], back, Y, "plastic"), "wire-ribbon");
  add([bar(plus(dr.at, back, 5.1), [2.2, 33.6, 6.4], back, Y, "plastic"), ...[-1, 1].map((s) => bar(plus(plus(dr.at, back, 3.2), Y, s * 16.1), [4, 1.4, 5], back, Y, "plastic")), bar(plus(dr.at, back, 1.9), [1.2, 33.6, 6], back, Y, "plastic")], "wire-ribbon");
  const low = plus(lo.at, up, -2);
  add([-1, 1].map((s) => bar(plus(low, X, s * 2.35), [0.8, 30.2, 8], X, Y, "plastic")), "wire-ribbon"); add([-1, 1].map((s) => bar(plus(low, Y, s * 14.7), [3.9, 0.8, 8], X, Y, "plastic")), "wire-ribbon"); add(bar(plus(low, up, 3.4), [3.9, 28.6, 1.2], X, Y, "plastic"), "wire-ribbon");
  add([bar(plus(lo.at, up, 4.5), [5.6, 33.6, 1.6], X, Y, "plastic"), ...[-1, 1].map((s) => bar(plus(plus(lo.at, up, 2.7), Y, s * 16.1), [5, 1.4, 2.2], X, Y, "plastic")), bar(plus(lo.at, up, 2), [5.6, 33.6, 0.9], X, Y, "plastic")], "wire-ribbon");
  for (let k = 0; k < 10; k++) for (const s of [-1.27, 1.27]) { const off = (k - 4.5) * 2.54; for (const g of [-0.5, 0.5]) { add(p.strip([plus(plus(plus(dr.at, back, -8.8), Y, off + g), tall, s), plus(plus(plus(dr.at, back, 2.8), Y, off + g), tall, s)].map(tidy), Y, 0.3, 0.6, "brass", { smooth: false }), "wire-ribbon"); add(p.strip([plus(plus(lo.at, up, -5.4), [s, off + g, 0]), plus(plus(lo.at, up, 2.6), [s, off + g, 0])].map(tidy), Y, 0.3, 0.6, "brass", { smooth: false }), "wire-ribbon"); } }
  return { marks: { "logic cable tie": down[6], "coil cable tie": yoke[4] } };
}
