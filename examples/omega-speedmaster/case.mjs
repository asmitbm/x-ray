import * as p from "../../kit/parts.mjs";
import { clock, lerp, polar, round, shaper } from "./shapes.mjs";
import { Z } from "./movement.mjs";

const RAD = Math.PI / 180;
export const CASE = { lugToLug: 48.2, gap: 20.17, left: 20.62, right: 21.15, core: 18.9, bezel: 19.72, crystal: 16.72, dial: 15.3, opening: 15.5, apex: 5.5, back: -8.3, push: 25.5, bar: [21.8, -4.6] };
const FLANK = [[0, 20.62], [2, 20.52], [4, 20.24], [6, 19.73], [8, 19.04], [10, 18.26], [11, 17.87], [12, 17.47], [13, 17.06], [14, 16.68], [15, 16.28], [16, 15.88], [17, 15.48], [18, 15.07], [19, 14.67], [20, 14.28], [21, 13.87], [21.5, 13.68], [22, 13.46], [22.5, 13.25], [23, 12.8], [23.4, 11.95], [23.8, 10.95], [24.1, 10.2]];
const BEVEL = [[0, 0.42], [9.9, 0.45], [11.7, 0.5], [13.25, 0.7], [15.2, 0.95], [17.2, 1.4], [18.5, 1.75], [20.2, 2.25], [21.7, 2.7], [23.1, 2.75], [24.1, 2.2]];
const RIDGE = [[0, -0.5], [10, -0.52], [16, -0.65], [18, -0.8], [20.2, -1.03], [21.35, -1.45], [22.5, -2.16], [23, -2.8], [23.5, -3.35], [24.1, -4.5]];
const EDGE = [[0, -2.8], [12, -3.0], [15, -3.14], [16.9, -3.27], [18.7, -3.57], [20.3, -3.97], [21.4, -4.4], [22.3, -4.95], [22.8, -5.4], [24.1, -6.1]];
const UNDER = [[0, -4.75], [12, -4.9], [14.5, -5.1], [16.9, -5.42], [18.7, -5.82], [20.3, -6.17], [22.4, -6.56], [24.1, -6.66]];
const GUARD = [[3.28, 21.15], [4, 21.13], [5, 20.92], [6.6, 20.36]];

const arc = (r, from, to, n = 24) => Array.from({ length: n + 1 }, (_, i) => polar(r, from + ((to - from) * i) / n));
const along = (s, off, a) => [Math.cos(a * RAD) * s - Math.sin(a * RAD) * off, Math.sin(a * RAD) * s + Math.cos(a * RAD) * off];
const degrees = ([x, y]) => Math.atan2(y, x) / RAD;

export function casePlan() {
  const R = CASE.core, w = CASE.gap / 2, foot = degrees([w, Math.sqrt(R * R - w * w)]), half = 2.52, pocket = (off) => along(Math.sqrt(R * R - off * off), off, CASE.push);
  const lug = FLANK.filter(([y]) => y >= 13).reverse().map(([y, x]) => [x, y]);
  const quarter = [[w, Math.sqrt(R * R - w * w)], [w, CASE.lugToLug / 2], ...lug, along(20.95, half, CASE.push), pocket(half)];
  const a0 = degrees(pocket(half)), a1 = degrees(pocket(-half)), gate = Math.sqrt(R * R - 3.28 ** 2);
  const guard = [...arc(R, a0, a1, 8).slice(1, -1), pocket(-half), [20.05, 6.62], [20.36, 6.56], ...[...GUARD].reverse().slice(1).map(([y, x]) => [x, y]), [gate, 3.28]];
  const upper = [...quarter, ...guard], right = [...upper, ...arc(R, degrees([gate, 3.28]), 0, 6).slice(1)];
  const down = right.slice(0, -1).reverse().map(([x, y]) => [x, -y]);
  const left = [[-w, -Math.sqrt(R * R - w * w)], [-w, -CASE.lugToLug / 2], ...[...FLANK].reverse().map(([y, x]) => [-x, -y]), ...FLANK.slice(1).map(([y, x]) => [-x, y]), [-w, CASE.lugToLug / 2], [-w, Math.sqrt(R * R - w * w)]];
  return [...right, ...down, ...arc(R, -foot, -180 + foot, 30).slice(1, -1), ...left, ...arc(R, 180 - foot, foot, 30).slice(1, -1)];
}

function lugSurfaces(n, half) {
  const top = [], bottom = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -half + ((i + 0.5) / n) * 2 * half, y = -half + ((j + 0.5) / n) * 2 * half, ax = Math.abs(x), ay = Math.min(24.1, Math.abs(y)), guard = x > 0 && ay < 7.4;
    const edge = guard ? lerp(GUARD, ay) : lerp(FLANK, ay), wide = guard ? 0.95 : lerp(BEVEL, ay), ridge = edge - wide, zr = guard ? -0.42 : lerp(RIDGE, ay), ze = guard ? -2.75 : lerp(EDGE, ay);
    const t = Math.min(1.15, (ax - ridge) / wide);
    top.push(+(t > 0 ? zr + (ze - zr) * Math.pow(t, 1.12) : zr - (ridge - ax) * 0.05).toFixed(3));
    bottom.push(+(guard ? -4.72 : lerp(UNDER, ay)).toFixed(3));
  }
  return { top, bottom };
}

export function buildCase(M, part, asm, chrono = 0) {
  const t = shaper(M), { add, slab, rod, sleeve, turn } = t;
  const middle = part("case-middle", "Case middle: stainless steel, with twisted lyre lugs and the shoulders that guard the crown", "steel", asm.case);
  const bezel = part("bezel", "Bezel: a polished steel ring pressed onto the case", "steel", asm.case);
  const scale = part("tachymeter", "Tachymeter scale: a black anodised aluminium ring", "aluminium", asm.case);
  const tubes = part("case-tubes", "Tubes: guide the crown and the push-buttons through the case wall", "steel", asm.case);
  const pushers = part("push-buttons", "Push-buttons: start and stop at 2 o'clock, reset at 4, each with its return spring", "steel", asm.case);
  const seals = part("seals", "Seals: rubber rings in the crown, the push-buttons and the back", "rubber", asm.case);

  const half = 26, n = 200, { top, bottom } = lugSurfaces(n, half), R = CASE.core;
  add(p.shell({ surface: { box: [-half, -half, 2 * half, 2 * half], n, top, bottom, fillet: 0.04 }, top: { outline: [casePlan(), round(0, 0, R - 0.01, 160)], depth: 9, from: -8, smooth: false } }, 0, "steel"), middle);
  turn(0, 0, [[-4.72, 17.95], [-4.72, 18.6], [-4.55, R], [-0.75, R], [-0.25, 18.5], [0.2, 18.45], [0.2, 17.9], [1.3, 17.9], [1.3, 16.9], [0.5, 16.9], [0.5, CASE.opening], [-0.35, CASE.opening], [-0.35, 15.85], [-3.62, 15.85], [-3.62, 16.75], [-4.3, 16.75], [-4.3, 17.95]], "steel", middle);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(p.cyl([sx * 10.85, sy * CASE.bar[0], CASE.bar[1]], "x", 0.5, 1.8, "steel", { density: -1 }), middle);

  turn(0, 0, [[0.22, 18.5], [0.5, 18.9], [1.35, 19.66], [1.62, CASE.bezel], [2.0, 19.62], [2.22, 19.3], [2.24, 19.02], [2.0, 19.02], [2.3, 16.92], [2.52, 16.92], [2.56, 16.78], [1.34, 16.78], [1.34, 17.94], [0.22, 17.94]], "steel", bezel);
  turn(0, 0, [[2.0, 19.0], [2.22, 19.0], [2.54, 16.94], [2.31, 16.94]], "aluminium", scale);
  for (let i = 0; i < 60; i++) { const a = i * 6 + 3, [x, y] = polar(17.4, a); add(p.box([x, y, 2.46], [i % 5 ? 0.5 : 0.9, 0.1, 0.05], "aluminium", { u: [Math.cos(a * RAD), Math.sin(a * RAD), -0.15], v: [-Math.sin(a * RAD), Math.cos(a * RAD), 0], density: -0.8 }), scale); }

  add(p.tube([18.8, 0, Z.stem], "x", 1.2, 0.72, 5.86, "steel"), tubes);
  add(p.cyl([17.38, 0, Z.stem], "x", 1.2, 3.02, "steel", { density: -1 }), middle);
  for (const a of [CASE.push, -CASE.push]) {
    const u = [Math.cos(a * RAD), Math.sin(a * RAD), 0], on = (s) => [u[0] * s, u[1] * s, Z.stem], bar = (from, to, r, extra = {}) => p.cyl(on((from + to) / 2), u, r, to - from, "steel", extra);
    M.many(p.turned(u, [[15.92, 0.86], [15.92, 1.12], [18.88, 1.12], [18.88, 1.57], [21.3, 1.57], [21.3, 0.86]], "steel", { at: [0, 0, Z.stem] }), tubes);
    add(bar(15.88, 18.86, 1.12, { density: -1 }), middle);
    M.many(p.turned(u, [[20.72, 1.74], [20.72, 2.3], [20.8, 2.36], [23.36, 2.36], [23.6, 2.16], [23.69, 1.9], [23.69, 0], [22.95, 0], [22.95, 1.74]], "steel", { at: [0, 0, Z.stem] }), pushers);
    add(bar(15.82, 22.95, 0.7), pushers);
    add(bar(15.44, 15.82, 0.92), pushers);
    add(p.coil(on(22.12), u, 1.2, 1.5, 4.5, 0.15, "steel"), pushers);
    add(p.tube(on(19.9), u, 0.86, 0.7, 0.6, "rubber"), seals);
  }
  turn(0, 0, [[-4.34, 16.8], [-4.34, 17.9], [-4.72, 17.9], [-4.72, 16.8]], "rubber", seals);

  const crystal = part("crystal", "Crystal: domed Hesalite, an acrylic that does not splinter", "plastic", asm.crystal);
  const tension = part("tension-ring", "Tension ring: springs the crystal's wall outward against the case", "steel", asm.crystal);
  turn(0, 0, [[0.55, 15.86], [0.55, 16.7], [2.6, 16.74], [3.05, 16.66], [3.62, 16.15], [4.3, 15.0], [4.86, 13.0], [5.18, 10.5], [5.4, 7.0], [5.48, 3.5], [CASE.apex, 0], [4.12, 0], [4.05, 5], [3.8, 9.5], [3.4, 12.6], [2.8, 14.5], [2.1, 15.5], [1.7, 15.8]], "plastic", crystal);
  turn(0, 0, [[0.55, 15.34], [0.55, 15.84], [1.6, 15.78], [1.6, 15.58], [0.95, 15.58], [0.95, 15.34]], "steel", tension);

  const back = part("case-back", "Case back: screwed steel, with six key slots round its bevel and the seahorse medallion", "steel", asm.back);
  const ironCover = part("iron-cover", "Inner cover: soft iron, keeps magnetism from the movement and presses it into the case", "steel", asm.back);
  turn(0, 0, [[-3.7, 15.95], [-3.7, 16.55], [-4.3, 16.62], [-4.78, 16.62], [-4.78, 18.3], [-5.45, 18.32], [-5.62, 18.18], [-6.3, 17.1], [-6.3, 14.9], [-7.98, 14.9], [-8.05, 14.6], [-8.05, 7.35], [-7.96, 7.25], [-7.96, 6.95], [CASE.back + 0.08, 6.95], [CASE.back + 0.08, 6.2], [CASE.back, 6.0], [CASE.back, 0], [-7.5, 0], [-7.5, 13.9], [-7.0, 14.6], [-5.2, 15.4]], "steel", back);
  const slot = 7.6;
  for (let i = 0; i < 6; i++) { const a = 12 + i * 60; for (const [zs, rs] of [[[-6.3, -8.0], [17.1, 14.95]]]) add(p.cone([0, 0, (zs[0] + zs[1]) / 2], "z", [rs[1], rs[0]], Math.abs(zs[0] - zs[1]), "steel", { inner: 14.9, inner2: 14.9, arc: [a + slot / 2, a + 60 - slot / 2] }), back); }
  turn(0, 0, [[-4.98, 13.3], [-4.98, 13.86], [-6.5, 13.86], [-7.18, 12.5], [-7.26, 12.0], [-7.26, 2.9], [-7.45, 2.6], [-7.45, 0], [-7.14, 0], [-7.0, 2.4], [-6.94, 2.8], [-6.94, 11.9], [-6.86, 12.3], [-6.3, 13.4]], "steel", ironCover);

  const ring = part("movement-ring", "Movement ring: brass, fills the case round the movement, notched for the stem and the push-buttons", "brass", asm.plate);
  const notches = [[-155.5, 2.1], [-25.5, 2.1], [-1.2, 2.15], [25.5, 2.1], [44.4, 2.6]];
  notches.forEach(([c, w], i) => {
    const [d, v] = i + 1 < notches.length ? notches[i + 1] : [notches[0][0] + 360, notches[0][1]], half = (q) => (q / 2 / 14.8) / RAD, arc = [c + half(w), d - half(v)];
    add(p.cone([0, 0, -1.82], "z", [15.74, 15.74], 2.92, "brass", { inner: 13.55, inner2: 13.55, arc }), ring);
    add(p.cone([0, 0, -3.43], "z", [15.74, 15.74], 0.3, "brass", { inner: 14.2, inner2: 14.2, arc }), ring);
  });
  sleeve(0, 0, -3.28, -4.96, 14.2, 13.55, "brass", ring);

  const dial = part("dial", "Dial: brass, thinned behind its middle, with three sunken registers and two feet", "brass", asm.dial);
  const regs = [[-6.58, 0], [6.58, 0], [0, -6.5]], holes = [round(0, 0, 1.24), ...regs.map(([x, y]) => round(x, y, 0.5))];
  sleeve(0, 0, 0, 0.2, CASE.dial, 12.75, "brass", dial);
  slab([round(0, 0, CASE.dial, 110), ...holes], 0.2, 0.32, "brass", dial);
  slab([round(0, 0, CASE.dial, 110), ...regs.map(([x, y]) => round(x, y, 4.42, 44)), holes[0]], 0.32, 0.42, "brass", dial);
  for (const [x, y] of [[7.34, 8.25], [-10.12, -4.42]]) rod(x, y, -2.35, 0.2, 0.4, "copper", dial);
  for (let h = 0; h < 12; h++) { const [x, y] = clock(h, h ? 12.75 : 12.95), a = Math.PI / 2 - (h / 6) * Math.PI, u = [Math.cos(a), Math.sin(a), 0]; add(p.box([x, y, 0.48], [h ? 2.7 : 2.4, 0.56, 0.12], "ceramic", { u, v: [-u[1], u[0], 0] }), dial); }
  for (const x of [-0.9, 0.9]) rod(x, 11.85, 0.42, 0.54, 0.24, "ceramic", dial);

  const hourHand = part("hour-hand", "Hour hand: brass, painted white, with a strip of luminous paint", "brass", asm.hands);
  const minuteHand = part("minute-hand", "Minute hand", "brass", asm.hands);
  const chronoHand = part("chronograph-hand", "Chronograph seconds hand: pressed on the runner's arbor, stopped here at 37 seconds", "brass", asm.hands);
  const registerHands = part("register-hands", "Register hands: running seconds at 9, 30-minute counter at 3, 12-hour counter at 6", "brass", asm.hands);
  const stick = (hours, z, thick, { tip, wide, neck, boss, bore, tail = 0 }, ref) => {
    const a = Math.PI / 2 - (hours / 6) * Math.PI, c = Math.cos(a), s = Math.sin(a), at = ([x, y]) => [x * c - y * s, x * s + y * c], w = wide / 2;
    slab([[[neck, w], [tip - 0.95, w * 0.92], [tip, 0.05], [tip, -0.05], [tip - 0.95, -w * 0.92], [neck, -w]].map(at), [[neck + 0.9, w * 0.5], [tip - 1.3, w * 0.46], [tip - 1.3, -w * 0.46], [neck + 0.9, -w * 0.5]].map(at)], z, z + thick, "brass", ref);
    slab([[[neck + 0.9, w * 0.48], [tip - 1.3, w * 0.44], [tip - 1.3, -w * 0.44], [neck + 0.9, -w * 0.48]].map(at)], z + 0.02, z + thick, "ceramic", ref);
    sleeve(0, 0, z, z + thick, boss, bore, "brass", ref); sleeve(0, 0, z - 0.28, z, bore + 0.22, bore, "brass", ref);
  };
  stick(10 + 8.5 / 60, 1.3, 0.18, { tip: 9.2, wide: 1.0, neck: 1.28, boss: 1.4, bore: 0.86 }, hourHand);
  stick(8.5 / 5, 1.84, 0.16, { tip: 13.6, wide: 0.92, neck: 1.0, boss: 1.12, bore: 0.52 }, minuteHand);
  { const a = Math.PI / 2 + chrono * RAD, at = ([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    slab([[[-4.3, 0.46], [-4.3, -0.46], [-0.6, -0.22], [7.4, -0.13], [8.2, -0.48], [9.5, -0.07], [14.0, -0.05], [14.0, 0.05], [9.5, 0.07], [8.2, 0.48], [7.4, 0.13], [-0.6, 0.22]].map(at), round(0, 0, 0.2)], 2.36, 2.5, "brass", chronoHand);
    sleeve(0, 0, 2.2, 2.36, 0.62, 0.2, "brass", chronoHand); sleeve(0, 0, 2.5, 2.62, 0.62, 0.2, "brass", chronoHand); }
  for (const [[x, y], h] of [[regs[0], 0], [regs[1], 0], [regs[2], 0]]) { const [ux, uy] = clock(h, 1); add(p.strip([[x - ux * 0.5, y - uy * 0.5, 0.86], [x + ux * 2.2, y + uy * 2.2, 0.86]], "z", 0.12, 0.34, "brass", { smooth: false }), registerHands); add(p.strip([[x + ux * 2.33, y + uy * 2.33, 0.86], [x + ux * 3.85, y + uy * 3.85, 0.86]], "z", 0.12, 0.2, "brass", { smooth: false }), registerHands); sleeve(x, y, 0.92, 1.08, 0.5, 0.12, "brass", registerHands); sleeve(x, y, 0.66, 0.8, 0.3, 0.12, "brass", registerHands); }

  const crown = part("crown", "Crown: steel, 24 flutes, turned over the tube in the case", "steel", asm.crown);
  const stem = part("stem-1106", "1106 Winding stem: 1 mm thick, grooved for the setting lever", "steel", asm.crown);
  const X = (loop, material, ref) => M.many(p.turned("x", loop, material, { at: [0, 0, Z.stem] }), ref);
  X([[19.75, 1.98], [19.75, 2.9], [19.9, 3.02], [22.1, 3.02], [22.3, 2.86], [22.5, 2.3], [22.82, 1.4], [23.0, 0], [21.95, 0], [21.95, 1.98]], "steel", crown);
  add(p.array("x", 24, [p.box([21.0, 0, Z.stem + 3.12], [2.4, 0.46, 0.24], "steel")], "steel", { at: [21.0, 0, Z.stem] }), crown);
  add(p.tube([20.9, 0, Z.stem], "x", 1.9, 1.22, 1.5, "rubber"), crown);
  for (const [a, b, r] of [[7.3, 8.15, 0.17], [8.15, 10.2, 0.42], [10.2, 11.45, 0.5], [11.45, 11.95, 0.3], [11.95, 13.6, 0.5], [13.6, 21.86, 0.4]]) add(p.cyl([(a + b) / 2, 0, Z.stem], "x", r, b - a, "steel"), stem);
  add(p.lineup(30, [0.27, 0, 0], [p.tube([13.8, 0, Z.stem], "x", 0.5, 0.4, 0.13, "steel")], "steel"), stem);

  buildBracelet(M, part, asm);
}

function buildBracelet(M, part, asm) {
  const add = (prim, ref) => M.add(prim, ref);
  const ends = part("end-links", "849 End links: solid steel, curved to the case", "steel", asm.bracelet);
  const outer = part("outer-links", "Outer links: brushed, oval in section, from the 1998 bracelet", "steel", asm.bracelet);
  const inner = part("centre-links", "Centre links: each with a polished strip on either side", "steel", asm.bracelet);
  const pins = part("bracelet-pins", "Link pins", "steel", asm.bracelet);
  const bars = part("spring-bars", "Spring bars: a tube with a sprung pin in each end, held in the lugs", "steel", asm.bracelet);
  const PITCH = 8.25, LONG = 8.1, THICK = 3.5, [by, bz] = CASE.bar;
  const oval = (cy, cz, tilt, long, thick, s) => { const c = Math.cos(tilt * RAD), k = Math.sin(tilt * RAD), n = 28; return Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, u = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.72) * (long / 2), v = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.86) * (thick / 2); return [s * (cy + u * c + v * k), -(cz - u * k + v * c)]; }); };
  const disc = (y, z, r, s, n = 10) => Array.from({ length: n }, (_, i) => [s * (y + Math.cos((i / n) * 2 * Math.PI) * r), -(z + Math.sin((i / n) * 2 * Math.PI) * r)]);
  const bar = (loops, x0, x1, ref, extra = {}) => add(p.outline(loops, x1 - x0, "steel", { view: "front", z: (x0 + x1) / 2, smooth: false, ...extra }), ref);
  const tilts = [36, 50, 59], joints = [[24.55, -4.75]];
  for (const a of tilts) { const [y, z] = joints.at(-1); joints.push([y + PITCH * Math.cos(a * RAD), z - PITCH * Math.sin(a * RAD)]); }
  for (const s of [1, -1]) {
    const w = 9.92, R = 19.06, plan = [[-w, Math.sqrt(R * R - w * w)], ...Array.from({ length: 21 }, (_, i) => { const x = -w + (i / 20) * 2 * w; return [x, Math.sqrt(R * R - x * x)]; }).slice(1, -1), [w, Math.sqrt(R * R - w * w)], [w, 24.5], [4.78, 24.5], [4.78, 27.0], [-4.78, 27.0], [-4.78, 24.5], [-w, 24.5]].map(([x, y]) => [x, y * s]);
    const side = [[15.8, -1.35], [19.2, -1.5], [22.4, -2.15], [24.6, -3.05], [26.3, -4.2], [27.0, -5.3], [26.9, -6.3], [26.0, -7.0], [24.6, -6.95], [22.8, -6.55], [20.6, -6.3], [19.0, -5.6], [15.8, -5.2]].map(([y, z]) => [y * s, -z]);
    add(p.shell({ top: { outline: plan, depth: 7, from: -8, smooth: false, fillet: 0.05 }, front: { outline: [side, disc(by, bz, 0.98, s), disc(joints[0][0] + 1.3 * Math.cos(tilts[0] * RAD), joints[0][1] - 1.3 * Math.sin(tilts[0] * RAD), 0.56, s)], depth: 20, from: -10, smooth: false } }, 0, "steel"), ends);
    for (const x of [-4.76, 4.76, -3.68, 3.68]) for (const [ya, yb, za, zb] of [[20.6, 22.4, -1.79, -2.15], [22.4, 24.5, -2.15, -3.01]]) { const l = Math.hypot(yb - ya, zb - za); add(p.box([x, (s * (ya + yb)) / 2, (za + zb) / 2 - 0.27], [0.12, l * 0.96, 0.44], "steel", { density: -1, u: [1, 0, 0], v: [0, (yb - ya) / l, (s * (zb - za)) / l] }), ends); }
    add(p.tube([0, s * by, bz], "x", 0.9, 0.62, 19.2, "steel"), bars);
    for (const k of [-1, 1]) { add(p.cyl([k * 9.9, s * by, bz], "x", 0.44, 3.2, "steel"), bars); add(p.tube([k * 8.5, s * by, bz], "x", 0.6, 0.44, 0.5, "steel"), bars); }
    add(p.coil([0, s * by, bz], "x", 0.5, 16, 26, 0.08, "steel"), bars);
    for (let i = 0; i < tilts.length; i++) {
      const [y0, z0] = joints[i], [y1, z1] = joints[i + 1], cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, a = tilts[i], c = Math.cos(a * RAD), k = Math.sin(a * RAD), near = [y0 + 1.3 * c, z0 - 1.3 * k], far = [y1 - 1.3 * c, z1 + 1.3 * k], wide = 9.85 - i * 0.16, next = i + 1 < tilts.length ? (tilts[i] + tilts[i + 1]) / 2 : tilts[i] + 4, off = -0.95;
      for (const q of [-1, 1]) { const x0 = q > 0 ? 4.8 : -wide, x1 = q > 0 ? wide : -4.8; bar([oval(cy, cz, a, LONG, THICK, s), disc(...near, 0.56, s), disc(...far, 0.56, s)], x0, x1, outer); }
      const cs = Math.cos(next * RAD), ks = Math.sin(next * RAD), my = y1 + off * cs, mz = z1 - off * ks;
      for (const [x0, x1] of [[-3.64, 3.64], [3.72, 4.74], [-4.74, -3.72]]) bar([oval(my, mz, next, LONG * 0.98, THICK * 0.96, s), disc(...far, 0.56, s), ...(i + 1 < tilts.length ? [disc(joints[i + 1][0] + 1.3 * Math.cos(tilts[i + 1] * RAD), joints[i + 1][1] - 1.3 * Math.sin(tilts[i + 1] * RAD), 0.56, s)] : [disc(my + 2.6 * cs, mz - 2.6 * ks, 0.56, s)])], x0, x1, inner);
      for (const [y, z] of [near, far]) add(p.cyl([0, s * y, z], "x", 0.54, 2 * wide - 0.9, "steel"), pins);
    }
  }
}
