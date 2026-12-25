import { readFileSync } from "node:fs";
import * as p from "../../kit/parts.mjs";
import { plateY, plateX, plateZ, rect, rounded, disc, block, rodY, ringY, rodZ, pan } from "./shapes.mjs";
import { POSTS } from "./chassis.mjs";
import { JACKS } from "./case.mjs";

const ART = JSON.parse(readFileSync(new URL("./boards.json", import.meta.url), "utf8"));
export const MAIN = { y0: 9.5, y1: 10.75 }, SERVO = { y0: 9.6, y1: 10.8 }, JACK = { y0: -12.45, y1: -11.25 };
export const HOLES = { main: ART.main.holes, servo: ART.servo.holes, jack: ART.jack.holes };
export const SERVO_SCREWS = [[2.6, 55.1], [-25.4, 40.1]], BOLT = [32.1, 2.3];
const LEAD = 0.25;

const CARRIES = { R211: 0, R209: 0, R213: 0, R212: 1, R111: 1, R210: 0, R206: 1, R207: 0, R208: 0, R205: 1, R201: 0, R204: 1, R202: 0, R203: 0, R107: 0, R105: 0, R104: 0, R103: 0, R102: 1, R110: 0, R108: 1, R106: 0, R114: 1, R116: 0 };
const LARGE = new Set(["R209", "R205", "R204", "R105", "R104"]);
const DROPS = {
  C112: [17.1, -41.6, 1.35, 1.2], C212: [19.2, -39.2, 1.4, 1.3], C111: [21.6, -29.0, 1.25, 1.2], C211: [21.1, -25.9, 1.3, 1.3], C201: [18.1, -11.5, 1.5, 1.4], C101: [10.1, -4.8, 1.4, 1.3],
  C208: [16.4, -15.9, 1.6, 1.6], C203: [20.0, -7.9, 1.55, 1.6], C108: [-3.1, -17.0, 1.55, 1.6], C103: [-9.4, -10.7, 1.5, 1.7], C105: [6.3, -5.6, 1.75, 2.5], C205: [8.4, -1.7, 1.75, 2.5],
  C115: [-25.9, -26.6, 2.3, 2.3], C218: [-31.1, -29.2, 2.2, 2.4], C219: [-37.4, -29.4, 2.3, 2.5], C215: [-34.7, -24.4, 2.2, 2.3], C118: [-36.0, -3.4, 2.45, 2.3], C119: [-38.3, 0.7, 2.45, 2.3],
};
const LYING = { C301: { at: [-13.2, -13.0], half: [1.8, 3.3] }, C113: { at: [-22.3, -28.6], half: [1.45, 2.3] }, C213: { at: [-15.3, -30.2], half: [2.6, 1.55] } };
const DISCS = { C109: [3.1, 2.3], C110: [3.1, 2.3], C209: [3.1, 2.3], C210: [3.1, 2.3], C116: [3.7, 2.5], C117: [3.7, 2.5], C216: [3.7, 2.5], C217: [3.7, 2.5], C114: [1.75, 2.2], C214: [1.75, 2.2], C102: [1.85, 2.3], C202: [1.85, 2.3], C106: [1.95, 2.3], C206: [1.95, 2.3], C104: [2.1, 1.9], C204: [2.1, 1.9], C107: [2.1, 1.9], C207: [2.1, 1.9] };

export function boards({ M, part }) {
  const add = (q, to) => (Array.isArray(q) ? M.many(q, to) : M.add(q, to));
  main(add, part); volume(add, part); servo(add, part); jack(add, part);
}

const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((c) => c / l); };
function fitting(add, S) {
  const { face, back, sign } = S, up = (h) => face + sign * h;
  const pin = (x, z, to, lead) => add(p.cyl([x, (up(to) + back - sign * 0.55) / 2, z], "y", LEAD, Math.abs(up(to) - back + sign * 0.55), "copper"), lead);
  const joint = (x, z, solder, r = 0.92) => { add(p.cone([x, back - sign * 0.4, z], "y", sign < 0 ? [r, 0.42] : [0.42, r], 0.8, "solder"), solder); };
  const land = ([x, z, w, h, t = 0.5], solder) => add(block(x - w / 2, x + w / 2, back, back - sign * t, z - h / 2, z + h / 2, "solder"), solder);
  const upright = ([a, b], carries, to, big = false) => {
    const [r, L] = big ? [1.2, 3.9] : [0.86, 3.4], foot = carries ? b : a, other = carries ? a : b, y0 = 0.35, top = y0 + L, dx = other[0] - foot[0], dz = other[1] - foot[1];
    add(p.cyl([foot[0], up(y0 + L / 2), foot[1]], "y", r * 0.72, L - 0.5, "ceramic", { density: 0.55 }), to);
    add(p.tube([foot[0], up(y0 + L / 2), foot[1]], "y", r, r * 0.74, L, "carbon", { density: 0.8 }), to);
    for (const h of [y0 + 0.42, top - 0.42]) add(p.cyl([foot[0], up(h), foot[1]], "y", r * 0.86, 0.75, "steel"), to);
    pin(...foot, y0 + 0.2, to);
    add(p.wire([[foot[0], up(top - 0.1), foot[1]], [foot[0] + dx * 0.12, up(top + 0.75), foot[1] + dz * 0.12], [foot[0] + dx * 0.72, up(top + 0.7), foot[1] + dz * 0.72], [other[0], up(top - 0.4), other[1]], [other[0], back - sign * 0.55, other[1]]], LEAD, "copper", { smooth: true, tension: 0.4 }), to);
  };
  const flat = ([a, b], to, h = 1.0, r = 0.86, L = 3.4, shift = 0) => {
    const u = unit([b[0] - a[0], 0, b[1] - a[1]]), m = [(a[0] + b[0]) / 2 + u[0] * shift, (a[1] + b[1]) / 2 + u[2] * shift], at = (s) => [m[0] + u[0] * s, up(h), m[1] + u[2] * s];
    add(p.cyl(at(0), u, r * 0.72, L - 0.5, "ceramic", { density: 0.55 }), to);
    add(p.tube(at(0), u, r, r * 0.74, L, "carbon", { density: 0.8 }), to);
    for (const s of [-1, 1]) { add(p.cyl(at(s * (L / 2 - 0.42)), u, r * 0.86, 0.75, "steel"), to); const e = s < 0 ? a : b; add(p.wire([at(s * (L / 2 - 0.3)), [e[0] - s * u[0] * 0.35, up(h), e[1] - s * u[2] * 0.35], [e[0], up(h - 0.5), e[1]], [e[0], back - sign * 0.55, e[1]]], LEAD, "copper"), to); }
  };
  const jumper = ([a, b], to) => add(p.wire([[a[0], back - sign * 0.55, a[1]], [a[0], up(0.4), a[1]], [b[0], up(0.4), b[1]], [b[0], back - sign * 0.55, b[1]]], 0.3, "copper"), to);
  const drop = ([a, b], [x, z, r, long], to) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lean = Math.hypot(x - m[0], z - m[1]), h = lean > 2 ? long * 0.62 + r * 0.45 + 0.25 : 0.9 + r, c = [x, up(h), z], foot = [m[0], up(0.25), m[1]], d = unit(foot.map((v, i) => v - c[i])), L = Math.hypot(...foot.map((v, i) => v - c[i]));
    const g = Math.max(0, long - r) * 0.8;
    add(p.sphere(c, r, "plastic", { density: 1.35 }), to);
    if (g > 0.15) add(p.sphere(c.map((v, i) => v - d[i] * g), r * 0.92, "plastic", { density: 1.35 }), to);
    if (L > r + 0.2) add(p.cone(c.map((v, i) => v + d[i] * (r * 0.62 + (L - r * 0.62) / 2)), d, [r * 0.8, 0.55], L - r * 0.62, "plastic", { density: 1.35 }), to);
    add(p.cyl(c.map((v, i) => v - d[i] * g * 0.5), d, r * 0.5, r * 1.15 + g, "tantalum", { density: 0.5 }), to);
    const side = unit([b[0] - a[0], 0, b[1] - a[1]]);
    for (const [s, e] of [[-1, a], [1, b]]) add(p.wire([c.map((v, i) => v + d[i] * r * 0.55 + side[i] * s * 0.32), [e[0] * 0.55 + m[0] * 0.45, up(0.75), e[1] * 0.55 + m[1] * 0.45], [e[0], up(0.1), e[1]], [e[0], back - sign * 0.55, e[1]]], LEAD, "copper", { smooth: true, tension: 0.4 }), to);
  };
  const lying = ([a, b], { at: [x, z], half: [hx, hz] }, to) => {
    const r = Math.min(hx, hz), along = hx > hz ? [1, 0, 0] : [0, 0, 1], g = Math.max(hx, hz) - r, h = r + (z < -28 && x < -20 ? 1.15 : z > -14 ? 0.5 : 0.25), c = [x, up(h), z], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = Math.sign((m[0] - x) * along[0] + (m[1] - z) * along[2]) || 1;
    add(p.cyl(c, along, r, 2 * g, "plastic", { density: 1.35 }), to);
    for (const q of [-1, 1]) add(p.sphere(c.map((v, i) => v + along[i] * q * g), r, "plastic", { density: 1.35 }), to);
    add(p.cyl(c, along, r * 0.56, 2 * g + r * 0.5, "tantalum", { density: 0.5 }), to);
    const cross = [along[2], 0, along[0]];
    for (const e of [a, b]) { const q = Math.sign((e[0] - m[0]) * cross[0] + (e[1] - m[1]) * cross[2]) || 1; add(p.wire([c.map((v, i) => v + along[i] * s * (g + r * 0.35) + cross[i] * q * 0.35), [e[0] + (x - e[0]) * 0.18 * along[0], up(h * 0.8), e[1] + (z - e[1]) * 0.18 * along[2]], [e[0], up(0.3), e[1]], [e[0], back - sign * 0.55, e[1]]], LEAD, "copper"), to); }
  };
  const pillow = ([a, b], [r, t], to, at = null) => {
    const m = at ?? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit([b[0] - a[0], 0, b[1] - a[1]]), n = [-u[2], 0, u[0]], h = 0.7 + r, c = [m[0], up(h), m[1]];
    add(p.lens(c, n, r, t, 0.5, "plastic", { density: 1.3 }), to);
    add(p.cyl(c, n, r * 0.86, 0.32, "bariumtitanate"), to);
    for (const e of [a, b]) add(p.wire([[m[0] + (e[0] - m[0]) * 0.8 * Math.min(1, (r * 0.7) / Math.hypot(e[0] - m[0], e[1] - m[1])), up(h - r * 0.35), m[1] + (e[1] - m[1]) * 0.8 * Math.min(1, (r * 0.7) / Math.hypot(e[0] - m[0], e[1] - m[1]))], [m[0] + (e[0] - m[0]) * 0.75, up(0.9), m[1] + (e[1] - m[1]) * 0.75], [e[0], up(0.1), e[1]], [e[0], back - sign * 0.55, e[1]]], LEAD, "copper"), to);
  };
  const sip = (pins, side, to) => {
    const n = pins.length, m = pins.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]), u = unit([pins[n - 1][0] - pins[0][0], 0, pins[n - 1][1] - pins[0][1]]), w = [-u[2], 0, u[0]], L = 20.3, c = (s, h, o = 0) => [m[0] + u[0] * s + w[0] * o, up(h), m[1] + u[2] * s + w[2] * o];
    const lie = { u, v: [0, 1, 0], snug: true };
    add(p.box(c(0, 4.2, side * 0.15), [L, 6.4, 2.3], "plastic", { ...lie, density: 1.6 }), to);
    add(p.box(c(0, 7.0, side * 1.38), [L, 0.8, 0.45], "plastic", { ...lie, density: 1.6 }), to);
    add(p.box(c(0, 4.6, 0), [4.2, 3.0, 0.25], "copper", lie), to);
    add(p.box(c(0, 4.6, 0.28), [2.4, 1.9, 0.3], "silicon", lie), to);
    pins.forEach(([x, z], i) => {
      const s = (i - (n - 1) / 2) * (Math.hypot(pins[n - 1][0] - pins[0][0], pins[n - 1][1] - pins[0][1]) / (n - 1)), t = Math.sign(s) * Math.min(Math.abs(s), 2.5 + Math.abs(s) * 0.06);
      add(p.box([x, (up(1.6) + back - sign * 0.45) / 2, z], [0.5, Math.abs(up(1.6) - back + sign * 0.45), 0.25], "copper", lie), to);
      add(p.strip([c(s, 1.4), c(s, 2.4), c(t, 3.6 + (Math.abs(s) > 5 ? 0.6 : 0))], w, 0.25, 0.7, "copper"), to);
    });
  };
  const can = (pins, flat, to, { r = 2.4, height = 4.7, from = 1.0, deep = 3.7 } = {}) => {
    const m = pins.reduce((s, q) => [s[0] + q[0] / pins.length, s[1] + q[1] / pins.length], [0, 0]), base = Math.atan2(flat[1], flat[0]), half = Math.acos(Math.min(1, (deep - r) / r)), loop = [];
    for (let i = 0; i <= 18; i++) { const a = base + half + (i / 18) * (2 * Math.PI - 2 * half); loop.push([m[0] + r * Math.cos(a), m[1] + r * Math.sin(a)]); }
    add(plateY(loop, up(from), up(from + height), "plastic", { density: 1.6 }), to);
    add(p.box([m[0], up(from + height * 0.6), m[1]], [2.2, 1.6, 0.4], "copper", { u: unit([pins[1][0] - pins[0][0], 0, pins[1][1] - pins[0][1]]), v: [0, 1, 0], snug: true }), to);
    add(p.box([m[0], up(from + height * 0.6), m[1]], [0.9, 0.9, 0.75], "silicon", { snug: true }), to);
    for (const [x, z] of pins) add(p.wire([[m[0] + (x - m[0]) * 0.8, up(from + height * 0.45), m[1] + (z - m[1]) * 0.8], [m[0] + (x - m[0]) * 0.8, up(from + 0.1), m[1] + (z - m[1]) * 0.8], [x, up(0.2), z], [x, back - sign * 0.55, z]], LEAD, "copper"), to);
  };
  return { up, pin, joint, land, upright, flat, jumper, drop, lying, pillow, sip, can };
}
const inventory = {};
export const COUNTS = inventory;

function main(add, part) {
  const { mainBoard, mainCopper, mainSolder, chips, transistors, tantalums, ceramics, resistors, toneSwitch, toneKnob, boardScrews, padding } = part, H = ART.main.holes, S = fitting(add, { face: MAIN.y0, back: MAIN.y1, sign: -1 });
  const slots = [[-11.8, -7.8], [-29.8, -25.1], [-41.1, -35.0]].map(([a, b]) => rect(23.95, a, 25.35, b));
  const edge = ART.main.outline.map(([x, z]) => [Math.max(-43.12, x), z]);
  add(plateY([edge, ...slots, disc(...POSTS.front, 1.6, 20), disc(...POSTS.hinge, 0.8, 16), disc(26.28, 4.33, 1.0, 16), disc(...BOLT, 1.1, 16)], MAIN.y0, MAIN.y1, "fr1"), mainBoard);
  for (const tile of ART.main.copper) add(plateY(tile, MAIN.y1, MAIN.y1 + 0.1, "copper", { density: 0.35 }), mainCopper);
  for (const pins of Object.values(H)) for (const [x, z] of pins) S.joint(x, z, mainSolder, 0.88);
  for (const l of LANDS) S.land(l, mainSolder);
  const count = { tantalums: 0, ceramics: 0, resistors: 0 };
  for (const [name, pins] of Object.entries(H)) {
    if (name.startsWith("IC")) S.sip(pins, name === "IC201" || name === "IC202" ? 1 : -1, chips);
    else if (name === "Q101") S.can(pins, [0, -1], transistors);
    else if (name === "Q201") S.can(pins, [-1, 0], transistors);
    else if (name.startsWith("J")) S.jumper(pins, resistors);
    else if (DROPS[name]) { S.drop(pins, DROPS[name], tantalums); count.tantalums++; }
    else if (LYING[name]) { S.lying(pins, LYING[name], tantalums); count.tantalums++; }
    else if (DISCS[name]) { S.pillow(pins, DISCS[name], ceramics, name === "C104" ? [6.2, -14.0] : name === "C204" ? [9.0, -14.0] : null); count.ceramics++; }
    else if (name in CARRIES) { S.upright(pins, CARRIES[name], resistors, LARGE.has(name)); count.resistors++; }
    else { S.flat(pins, resistors, 1.0, 0.86, 3.4, name === "R214" ? -0.75 : 0); count.resistors++; }
  }
  Object.assign(inventory, count);
  add(p.box([-37.4, 6.55, -13.3], [6.8, 5.5, 11.2], "plastic", { hollow: 0.9, snug: true }), toneSwitch);
  add(plateY(rect(-40.6, -18.6, -34.2, -8.0), 9.0, 9.3, "fr1"), toneSwitch);
  add(block(-40.9, -33.9, 3.55, 3.8, -19.0, -7.6, "steel"), toneSwitch);
  for (const x of [-38.6, -36.2]) { for (const z of [-16.4, -13.3, -10.2]) { add(block(x - 0.35, x + 0.35, 8.2, 8.95, z - 0.9, z + 0.9, "copper"), toneSwitch); add(rodY(x, z, 0.35, 8.9, 11.1, "copper"), toneSwitch); } add(p.strip([[x, 7.7, -15.2], [x, 7.0, -13.6], [x, 7.7, -12.0]], "x", 1.0, 0.18, "copper", { smooth: true }), toneSwitch); }
  add(block(-39.4, -35.4, 5.4, 6.9, -15.4, -11.8, "plastic"), toneSwitch);
  add(block(-42.0, -40.83, 5.2, 6.7, -14.6, -12.0, "plastic"), toneKnob);
  add(block(-43.2, -42.0, 4.72, 7.3, -23.7, -1.9, "plastic"), toneKnob);
  add(block(-44.85, -43.2, 4.72, 7.05, -16.4, -9.4, "plastic"), toneKnob);
  add(p.lineup(6, [0, 0, 1.08], [p.box([-44.95, 5.9, -15.6], [0.24, 2.0, 0.4], "plastic", { snug: true })], "plastic"), toneKnob);
  add(pan([POSTS.hinge[0], MAIN.y1, POSTS.hinge[1]], [0, -1, 0], { d: 1.4, length: 2.9, headR: 1.3, headH: 0.6 }), boardScrews);
  add(pan([BOLT[0], 1.93, BOLT[1]], [0, 1, 0], { d: 2.0, length: 10.7, headR: 1.75, headH: 0.75 }), boardScrews);
  const [nx, nz] = BOLT;
  add(plateY([Array.from({ length: 6 }, (_, i) => [nx + 2.35 * Math.cos((i * Math.PI) / 3 + 0.4), nz + 2.35 * Math.sin((i * Math.PI) / 3 + 0.4)]), disc(nx, nz, 0.95, 16)], 10.87, 12.4, "steel"), boardScrews);
  add(p.lineup(20, [0.6, 0, 0], [p.box([-13.4, 12.96, -17.9], [0.42, 0.1, 30.0], "fibreglass", { snug: true })], "fibreglass"), padding);
  add(plateY(rounded(25.4, -37.4, 34.2, -19.7, 0.5), 12.5, 13.15, "polyester", { density: 0.35 }), padding);
}
const LANDS = [[21.6, -0.5, 2.4, 1.8], [-4.1, -0.7, 3.4, 1.5], [-3.6, 3.2, 3.0, 1.5], [-1.9, -30.8, 1.4, 2.2], [-33.0, -4.9, 3.0, 1.6], [-37.9, -10.9, 2.3, 1.9], [-34.0, -10.8, 2.3, 1.9], [-37.7, -15.0, 2.6, 2.6], [-28.0, -28.0, 2.2, 2.0], [2.7, -30.2, 1.7, 2.8], [5.2, -27.7, 2.2, 1.6], [5.2, -31.1, 2.4, 1.3], [4.2, -4.5, 2.4, 1.7], [11.8, -0.8, 2.4, 1.8], [20.3, -4.6, 2.6, 1.6], [23.0, -5.0, 1.8, 2.4], [24.7, -17.0, 2.0, 2.0], [23.0, -22.8, 2.4, 1.8], [22.1, -26.3, 2.2, 2.2], [22.0, -29.0, 2.2, 1.6], [23.5, -36.0, 1.1, 2.0], [22.2, -38.6, 2.4, 1.4], [22.6, -40.4, 2.2, 1.4], [17.9, -2.2, 1.8, 2.6], [23.0, -9.8, 1.5, 3.2], [-39.6, 4.4, 2.0, 1.6], [-40.4, 2.0, 1.8, 1.5]];
export const MAIN_LANDS = LANDS;

function volume(add, { volumeBoard, volume }) {
  const zs = [[-11.7, -7.9], [-29.7, -25.2], [-41.0, -35.1]];
  const face = [[2.0, -43.0], [9.45, -43.0], ...zs.slice().reverse().flatMap(([a, b]) => [[9.45, a], [11.25, a], [11.25, b], [9.45, b]]), [9.45, 2.9], [2.0, 2.9]];
  add(plateX(face, 24.15, 25.15, "fr1"), volumeBoard);
  for (const y of [2.6, 3.6, 4.8, 6.0, 7.4, 8.6]) add(block(24.05, 24.15, y - 0.35, y + 0.35, -42.0, y < 4 ? -2.0 : 2.2, "copper", { density: 0.35 }), volumeBoard);
  for (const [a, b] of zs) for (const s of [0.2, 0.5, 0.8]) add(p.sphere([23.9, 11.05, a + (b - a) * s], 0.6, "solder"), volumeBoard);
  for (const [base, stem] of [[1.95, 3.8], [5.35, 8.6]]) {
    add(plateY([rounded(25.5, -43.5, 35.5, 3.4, 0.5), ...[[33.6, -40.8], [33.6, -36.9], [28.2, 0.6]].map(([x, z]) => disc(x, z, 0.85, 14)), disc(...BOLT, 1.1, 14), rect(29.6, -31.0, 31.2, -5.0)], base, base + 0.95, "fr1"), volume);
    add(plateY([rounded(25.5, -43.5, 35.5, -20.8, 0.4)], base + 1.05, base + 2.0, "fr1"), volume);
    add(plateY([rounded(25.5, -20.6, 35.5, 3.4, 0.4), disc(...BOLT, 1.1, 14), rect(27.2, -19.6, 33.6, 0.0)], base + 1.05, base + 2.0, "fr1"), volume);
    for (const x of [27.1, 28.5, 32.6]) add(block(x - 0.45, x + 0.45, base + 0.95, base + 1.05, -34.5, -2.6, x > 30 ? "copper" : "carbon", { density: x > 30 ? 0.6 : 1 }), volume);
    for (const z of [-40.8, -36.9]) add(ringY(33.6, z, 1.15, 0.6, base - 0.25, base + 2.2, "brass"), volume);
    for (const z of [-40.1, -36.2, -9.6, -27.4]) { add(block(25.15, 26.9, base + 0.96, base + 1.04, z - 1.4, z + 1.4, "copper"), volume); add(p.sphere([25.95, base + 0.6, z], 0.75, "solder", { density: 0.9 }), volume); }
    add(block(35.62, 37.3, stem - 1.7, stem + 0.9, -20.4, 3.2, "plastic"), volume);
    add(plateY([rect(26.6, -14.4, 35.62, -2.6), rect(27.9, -12.9, 34.0, -4.1)], base + 2.04, base + 2.55, "plastic"), volume);
    add(block(28.9, 32.9, base + 1.4, base + 1.95, -9.6, -7.2, "plastic"), volume);
    for (const z of [-13.65, -3.35]) add(block(30.4, 31.6, base + 1.4, base + 2.04, z - 0.6, z + 0.6, "plastic"), volume);
    for (const x of [28.5, 32.6]) add(p.strip([[x, base + 1.6, -12.0], [x, base + 1.12, -8.2], [x, base + 1.6, -4.4]], "x", 0.8, 0.15, "copper", { smooth: true }), volume);
  }
  add(plateY([rounded(27.0, 3.6, 35.0, 5.9, 0.5)], 1.95, 9.45, "nylon"), volume);
  add(ringY(...BOLT, 1.7, 1.08, 3.98, 5.33, "nylon"), volume);
  add(ringY(...BOLT, 1.7, 1.08, 7.4, 9.45, "nylon"), volume);
}

function servo(add, part) {
  const { servoBoard, servoCopper, servoSolder, servoChip, servoParts, servoTantalums, trimmer, choke, lamp, servoScrews, servoPads, posts } = part, H = ART.servo.holes, S = fitting(add, { face: SERVO.y0, back: SERVO.y1, sign: -1 });
  add(plateY([ART.servo.outline, ...SERVO_SCREWS.map(([x, z]) => disc(x, z, 0.8, 16))], SERVO.y0, SERVO.y1, "fr1"), servoBoard);
  for (const tile of ART.servo.copper) add(plateY(tile, SERVO.y1, SERVO.y1 + 0.1, "copper", { density: 0.35 }), servoCopper);
  for (const pins of Object.values(H)) for (const [x, z] of pins) S.joint(x, z, servoSolder, 0.85);
  for (const l of [[-26.3, 56.0, 2.4, 3.0], [-26.6, 51.8, 2.0, 1.8], [-26.0, 62.5, 1.6, 1.6], [-15.9, 41.3, 1.5, 2.6], [-15.6, 38.5, 2.6, 1.4], [3.7, 50.8, 3.0, 1.5], [10.7, 36.3, 2.4, 1.8], [14.4, 36.4, 2.0, 2.8], [-13.0, 62.4, 3.4, 1.0], [-22.1, 49.4, 1.8, 1.6], [-16.0, 56.4, 1.8, 1.5], [13.2, 56.6, 1.8, 1.6]]) S.land(l, servoSolder);
  S.sip(H.IC601, 1, servoChip);
  S.can(H.Q601, [0, -1], servoParts); S.can(H.Q602, [1, 0], servoParts);
  S.can(H.Q603, [1, 0], servoParts, { r: 2.5, height: 7.8, from: 0.9, deep: 3.9 });
  for (const name of ["R601", "R602", "R603", "R604", "R605"]) S.upright(H[name], name === "R603" ? 1 : 0, servoParts);
  for (const name of ["R607", "R608", "R609", "R610"]) S.flat(H[name], servoParts);
  for (const name of ["J1", "J2"]) S.jumper(H[name], servoParts);
  for (const name of ["D601", "D602"]) {
    const [a, b] = H[name], u = unit([b[0] - a[0], 0, b[1] - a[1]]), m = [(a[0] + b[0]) / 2, S.up(1.0), (a[1] + b[1]) / 2];
    add(p.cyl(m, u, 0.85, 2.0, "glass"), servoParts); add(p.cyl(m, u, 0.4, 0.5, "silicon"), servoParts);
    for (const [s, e] of [[-1, a], [1, b]]) { add(p.cyl(m.map((v, i) => v + u[i] * s * 0.6), u, 0.42, 0.7, "copper"), servoParts); add(p.wire([m.map((v, i) => v + u[i] * s * 0.9), [e[0], S.up(1.0), e[1]], [e[0], SERVO.y1 + 0.55, e[1]]], LEAD, "copper"), servoParts); }
  }
  const far = (name, h, r, L, tilt) => { const [a, b] = H[name], m = [(a[0] + b[0]) / 2, SERVO.y1 + h, (a[1] + b[1]) / 2], u = unit([Math.cos(tilt), 0, Math.sin(tilt)]); add(p.cyl(m, u, r * 0.72, L - 0.4, "ceramic", { density: 0.55 }), servoParts); add(p.tube(m, u, r, r * 0.74, L, "carbon", { density: 0.8 }), servoParts); for (const [s, e] of [[-1, a], [1, b]]) { const near = Math.sign((e[0] - m[0]) * u[0] + (e[1] - m[2]) * u[2]) || s; add(p.cyl(m.map((v, i) => v + u[i] * near * (L / 2 - 0.35)), u, r * 0.86, 0.6, "steel"), servoParts); add(p.wire([m.map((v, i) => v + u[i] * near * (L / 2 - 0.2)), m.map((v, i) => v + u[i] * near * (L / 2 + 0.5)), [e[0], SERVO.y1 + 0.75, e[1]]], LEAD, "copper"), servoParts); } };
  far("R606", 1.55, 0.72, 3.0, 0.35);
  { const a = [9.87, 39.64], b = [6.59, 47.24], c = [12.1, SERVO.y1 + 1.55, 46.0], u = unit([1.9, 0, -3.2]); add(p.cyl(c, u, 0.6, 2.8, "ceramic", { density: 0.55 }), servoParts); add(p.tube(c, u, 0.84, 0.62, 3.2, "carbon", { density: 0.8 }), servoParts); for (const [s, e] of [[1, a], [-1, b]]) { add(p.cyl(c.map((v, i) => v + u[i] * s * 1.25), u, 0.72, 0.6, "steel"), servoParts); add(p.wire([c.map((v, i) => v + u[i] * s * 1.4), c.map((v, i) => v + u[i] * s * 2.2), [e[0], SERVO.y1 + 0.8, e[1]]], LEAD, "copper"), servoParts); } }
  { const [a, b] = H.THP601, c = [9.5, SERVO.y1 + 1.55, 49.6]; add(p.lens(c, "y", 1.7, 1.5, 0.6, "plastic", { density: 1.3 }), servoParts); add(p.cyl(c, "y", 1.1, 0.5, "steel", { density: 0.7 }), servoParts); for (const [e, s] of [[a, 1], [b, -1]]) add(p.wire([[c[0] + s * 0.7, c[1], c[2] - 0.8], [c[0] + s * 1.2, c[1], c[2] - 2.4], [e[0], SERVO.y1 + 0.75, e[1]]], LEAD, "copper"), servoParts); }
  const size = { C601: [1.75, 1.9], C602: [1.2, 1.2], C603: [1.3, 1.3], C604: [1.75, 1.9], C605: [1.75, 1.9], C606: [2.35, 2.6], C607: [1.7, 1.9] };
  let n = 0;
  for (const [name, [r, long]] of Object.entries(size)) { const [a, b] = H[name]; S.drop([a, b], [(a[0] + b[0]) / 2 + 0.05, (a[1] + b[1]) / 2 + 0.05, r, long], servoTantalums); n++; }
  inventory.servoTantalums = n;
  add(plateZ([rounded(-14.75, 3.2, -8.75, 9.4, 0.6), disc(-11.7, 5.9, 1.4, 18)], 62.3, 64.2, "plastic", { density: 1.2 }), trimmer);
  add(p.tube([-11.7, 5.9, 63.6], "z", 1.9, 0.5, 1.5, "nylon"), trimmer);
  add(p.cone([-11.7, 5.9, 62.5], "z", [2.6, 2.6], 0.3, "carbon", { inner: 1.6, arc: [-60, 240] }), trimmer);
  add(p.box([-11.7, 5.9, 64.35], [2.8, 0.5, 0.3], "copper", { u: [0.7, 0.7, 0], v: [-0.7, 0.7, 0], snug: true }), trimmer);
  for (const [x, z] of H.RV601) { add(p.wire([[x, 8.2, 62.6], [x, 9.2, z], [x, SERVO.y1 + 0.55, z]], 0.3, "copper"), trimmer); add(p.sphere([x, 8.5, 62.9], 0.55, "solder"), trimmer); }
  const L = [-18.75, 6.4, 61.9];
  add(p.tube(L, "x", 2.3, 1.1, 3.4, "ferrite"), choke);
  add(p.tube(L, "x", 2.95, 2.8, 6.6, "pvc"), choke);
  add(p.array("x", 11, [p.box([L[0], L[1] + 2.45, L[2]], [3.9, 0.28, 0.28], "copper", { snug: true }), p.box([L[0], L[1] + 0.95, L[2]], [3.9, 0.28, 0.28], "copper", { snug: true }), p.box([L[0] - 1.85, L[1] + 1.7, L[2]], [0.28, 1.6, 0.28], "copper", { snug: true }), p.box([L[0] + 1.85, L[1] + 1.7, L[2]], [0.28, 1.6, 0.28], "copper", { snug: true })], "copper", { at: L, sweep: 260 }), choke);
  const D = [18.2, 8.0];
  add(rodZ(...D, 1.85, 60.2, 63.4, "polycarbonate"), lamp); add(p.sphere([...D, 63.35], 1.45, "polycarbonate", { density: 0.9 }), lamp); add(rodZ(...D, 2.05, 59.7, 60.3, "polycarbonate"), lamp);
  for (const [s, hole] of [[-1, H.D901[0]], [1, H.D901[1]]]) add(p.wire([[D[0] + s * 0.8, D[1], 62.0 + s * 0.2], [D[0] + s * 0.8, D[1], 59.4], [15.4 + s * 0.6, 8.6, 58.4 + s * 0.6], [hole[0] + 0.6, 8.9, hole[1]], [hole[0], 9.5, hole[1]], [hole[0], SERVO.y1 + 0.55, hole[1]]], LEAD, "copper", { smooth: true, tension: 0.3 }), lamp);
  add(block(D[0] + 0.3, D[0] + 1.3, D[1] - 0.5, D[1] + 0.5, 61.8, 62.2, "copper"), lamp);
  add(plateY([[-24.2, 52.2], [15.4, 52.4], [15.6, 62.3], [-24.0, 61.0]], 12.9, 13.55, "polyester", { density: 0.35 }), servoPads);
  add(plateY([[-28.2, 33.0], [-18.4, 33.4], [-19.0, 50.4], [-28.0, 50.0]], 12.9, 13.5, "polyester", { density: 0.35 }), servoPads);
  add(plateY(rounded(-13.9, 33.2, 3.8, 41.8, 0.4), 12.9, 13.5, "polyester", { density: 0.35 }), servoPads);
  for (const [x, z] of SERVO_SCREWS) { add(pan([x, SERVO.y1, z], [0, -1, 0], { d: 1.4, length: 2.6, headR: 1.3, headH: 0.6 }), servoScrews); add(ringY(x, z, 1.15, 0.6, -1.75, SERVO.y0, "steel"), posts); }
}

function jack(add, { jackBoard, jackCopper, jackParts, jacks, topScrews }) {
  const H = ART.jack.holes, S = fitting(add, { face: JACK.y1, back: JACK.y0, sign: 1 }), PL = "plastic";
  add(plateY([ART.jack.outline, disc(-29.6, 62.9, 1.1, 16), disc(-38.5, 49.5, 0.6, 12), disc(-6.2, 49.5, 0.6, 12)], JACK.y0, JACK.y1, "fr1"), jackBoard);
  for (const tile of ART.jack.copper) add(plateY(tile, JACK.y0 - 0.1, JACK.y0, "copper", { density: 0.35 }), jackCopper);
  for (const pins of Object.values(H)) for (const [x, z] of pins) S.joint(x, z, jackParts, 0.85);
  for (const l of [[-18.3, 59.6, 2.6, 2.4], [-14.0, 60.3, 3.0, 1.8], [8.2, 57.8, 3.0, 3.0], [9.2, 53.8, 3.4, 2.4], [3.2, 51.4, 4.8, 4.0], [14.4, 52.9, 4.0, 1.8], [-34.6, 55.2, 2.2, 1.8], [-34.2, 51.9, 2.2, 1.8]]) S.land(l, jackParts);
  for (const s of [-1, 1]) for (const z of [51.3, 53.8, 56.0]) S.joint(-20.15 + s * 1.65, z, jackParts, 0.8);
  for (const name of ["R810", "R811", "R815", "R814", "R812", "R804", "R801", "R803", "R802"]) { const [a, b] = H[name]; (Math.hypot(a[0] - b[0], a[1] - b[1]) > 3.8 ? S.flat(H[name], jackParts) : S.upright(H[name], 0, jackParts)); }
  S.jumper(H.J1, jackParts);
  for (const name of ["C801", "C802"]) { const [a, b] = H[name]; S.drop([a, b], [(a[0] + b[0]) / 2 + 0.05, (a[1] + b[1]) / 2, 1.2, 1.3], jackParts); }
  const x0 = -1.9, x1 = 21.3, y0 = -11.2, y1 = -2.95, z0 = 52.4, z1 = 64.9;
  add(plateZ([rounded(x0, y0, x1, -1.9, 0.8), ...JACKS.map(([x, y]) => disc(x, y, 2.82, 28))], z1 - 1.6, z1, PL), jacks);
  for (const [a, b] of [[x0, x0 + 1], [8.9, 10.5], [x1 - 1, x1]]) add(block(a, b, y0, y1, z0, z1 - 1.6, PL), jacks);
  for (const [a, b] of [[x0 + 1, 8.9], [10.5, x1 - 1]]) { add(block(a, b, y0, y0 + 0.9, z0, z1 - 1.6, PL), jacks); add(block(a, b, y1 - 0.9, y1, z0, z1 - 1.6, PL), jacks); add(block(a, b, y0 + 0.9, y1 - 0.9, z0, z0 + 0.9, PL), jacks); }
  const feet = [[H.J801[1], H.J801[2], H.J801[0]], [H.J801[4], H.J801[5], H.J801[3]]];
  JACKS.forEach(([x, y], i) => {
    add(p.tube([x, y, 62.9], "z", 2.8, 1.86, 4.0, "steel"), jacks);
    add(p.tube([x, y, 60.6], "z", 2.45, 1.86, 0.6, "steel"), jacks);
    add(p.strip([[x - 2.9, y, 53.6], [x - 2.7, y, 56.4], [x - 1.75, y, 58.4], [x - 2.5, y, 60.0]], "y", 1.7, 0.25, "copper", { smooth: true }), jacks);
    add(p.strip([[x + 2.9, y, 53.6], [x + 2.6, y, 54.4], [x + 1.2, y, 55.8], [x + 2.4, y, 57.6]], "y", 1.7, 0.25, "copper", { smooth: true }), jacks);
    [[x - 2.9, 53.6], [x + 2.9, 53.6], [x - 2.4, 60.7]].forEach(([fx, fz], k) => { const [hx, hz] = feet[i][k]; add(p.wire([[fx, y, fz], [fx, -10.6, fz], [hx, -11.0, hz], [hx, JACK.y0 - 0.55, hz]], 0.38, "copper"), jacks); });
  });
  add(pan([-29.6, JACK.y0, 62.9], [0, 1, 0], { d: 2.0, length: 4.6, headR: 1.9, headH: 1.0 }), topScrews);
  add(pan([14.4, -12.2, 45.6], [0, 1, 0], { d: 1.4, length: 3.2, headR: 1.3, headH: 0.6 }), topScrews);
  add(pan([-40.1, -6.4, 55.8], [0, 1, 0], { d: 1.4, length: 3.2, headR: 1.3, headH: 0.6 }), topScrews);
  add(pan([3.3, 0.6, 62.95], [0, 0, -1], { d: 1.4, length: 2.6, headR: 1.3, headH: 0.6 }), topScrews);
}
