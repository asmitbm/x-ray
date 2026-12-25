import * as p from "../../kit/parts.mjs";
import { RX, RY, RZ } from "./place.mjs";
import { BOARD, SUB, GANG, ROD, LOCK, WHEELS, EAR, POT, SCREWS, TIMER, L, pt, sheet, slab, post, sleeve, round } from "./radio.mjs";
import { plateX, plateZ, rounded, rect, FRONT, BACK } from "./shapes.mjs";
import { resistor, electrolytic, glassTransistor, joint } from "./bits.mjs";

const D0 = BOARD.d1, CAN_TOP = 31.0;
const CANS = [["F1", L(358, 982), L(175, 1168), L(268, 1075)], ["F2", L(690, 982), L(510, 1168), L(600, 1075)], ["F3", L(1058, 982), L(697, 1168), L(878, 1075)]];
const OSC = [[L(790, 680), 6.5, 8], [L(232, 735), 4.8, 5]];
const TRIMMERS = [[L(1065, 530), 4.6], [L(920, 628), 4.0], [L(270, 637), 2.6], [L(490, 1145), 2.2]];
const DRIVER = [...L(890, 760), ...L(770, 895)], OUTPUT = [...L(1310, 1040), ...L(1190, 1140)];
const CAN170 = [47.5, 7.0];

const STANDING = [
  ["R", 1120, 565], ["R", 1180, 565], ["R", 1230, 555], ["R", 1252, 590], ["C", 1155, 605], ["R", 1022, 582], ["R", 1090, 645], ["R", 1160, 655],
  ["R", 205, 818], ["E", 258, 818, 2.6, 11], ["R", 180, 855], ["E", 255, 880, 3.2, 14], ["E", 208, 945, 3.2, 12.5], ["R", 270, 930], ["R", 258, 963],
  ["T", 705, 790], ["R", 745, 765], ["R", 742, 830], ["R", 690, 838], ["R", 692, 900], ["E", 808, 945, 3.2, 12.5], ["R", 860, 960], ["R", 850, 735], ["R", 880, 675], ["C", 712, 688],
  ["T", 1300, 665], ["R", 1298, 718], ["R", 1295, 775], ["R", 1295, 835], ["R", 1268, 940], ["R", 1262, 975], ["D", 1296, 896],
  ["E", 385, 985, 2.8, 11], ["C", 480, 987], ["R", 385, 1028], ["R", 428, 1020], ["T", 445, 1068], ["R", 385, 1085], ["R", 490, 1108], ["E", 395, 1135, 3.0, 12],
  ["TS", 1108, 1045], ["TS", 1108, 1095], ["E", 1165, 1085, 2.5, 12.5], ["E", 1175, 1020, 2.5, 12.5], ["R", 1075, 1152],
];

function registry() {
  const discs = [], boxes = [], [a0, a1, b0, b1] = BOARD.bar, [c0, c1, , c3] = BOARD.body, [m0, m1, m2, m3] = BOARD.magnet, [n0, n1, n2] = BOARD.notch;
  const outside = (a, b, m) => {
    const inBar = a >= a0 + m && a <= a1 - m && b >= b0 + m && b <= b1 + (a >= c0 + m && a <= c1 - m ? m : -m), inBody = a >= c0 + m && a <= c1 - m && b >= b1 - m && b <= c3 - m;
    if (!inBar && !inBody) return true;
    if (a > m0 - m && a < m1 + m && b > m2 - m && b < m3 + m) return true;
    return a > n0 - m && a < n1 + m && b < n2 + m;
  };
  const gap = (a, b) => {
    let best = 99;
    for (const [x, y, r] of discs) best = Math.min(best, Math.hypot(a - x, b - y) - r);
    for (const [x0, x1, y0, y1] of boxes) { const dx = Math.max(x0 - a, 0, a - x1), dy = Math.max(y0 - b, 0, b - y1); best = Math.min(best, dx || dy ? Math.hypot(dx, dy) : -Math.min(a - x0, x1 - a, b - y0, y1 - b)); }
    return best;
  };
  const free = (a, b, r) => !outside(a, b, r + 0.2) && gap(a, b) >= r + 0.15;
  const seek = (a, b, r, reach = 5.2) => {
    if (free(a, b, r)) return [a, b];
    for (let step = 0.3; step <= reach; step += 0.3) for (let k = 0; k < 24; k++) { const t = (k / 24) * 2 * Math.PI, q = [a + step * Math.cos(t), b + step * Math.sin(t)]; if (free(q[0], q[1], r)) return q; }
    return null;
  };
  const ceiling = (a, b, r) => {
    let top = 38.2;
    const over = (x0, x1, y0, y1) => a + r > x0 && a - r < x1 && b + r > y0 && b - r < y1;
    if (over(SUB.a0 - 0.4, SUB.a1 + 0.4, SUB.b0 - 0.4, SUB.b1 + 0.4)) top = Math.min(top, SUB.d0 - 0.3);
    if (over(ROD.a0, ROD.a1, ROD.b - ROD.r - 0.3, ROD.b + ROD.r + 0.3)) top = Math.min(top, ROD.d - ROD.r - 0.3);
    if (over(104.0, 138.3, ROD.b - 5.6, ROD.b + 5.6) || over(44.7, 84.0, ROD.b - 5.6, ROD.b + 5.6)) top = Math.min(top, ROD.d - 5.7);
    if (over(7.0, 17.6, ROD.b - 6.7, ROD.b + 6.7)) top = Math.min(top, ROD.d - 6.8);
    if (over(TIMER.a - 5.0, TIMER.a + 5.0, TIMER.b - 5.0, TIMER.b + 5.0)) top = Math.min(top, 29.8);
    if (over(LOCK.a - 6.0, LOCK.a + 6.0, LOCK.b - 6.0, LOCK.b + 6.0)) top = Math.min(top, 30.6);
    if (over(46.0, 110.0, 18.6, 33.6)) top = Math.min(top, 37.9);
    return top;
  };
  return { discs, boxes, gap, free, seek, ceiling, hold: (a, b, r) => discs.push([a, b, r]), fence: (x0, x1, y0, y1) => boxes.push([x0, x1, y0, y1]) };
}

function transformer(M, part, [a0, b0, a1, b1], leg, K) {
  const { transformers, windings, solder } = part, along = leg === "b", wide = along ? a1 - a0 : b1 - b0, limb = wide * 0.17, core = wide * 0.32, gapW = (wide - 2 * limb - core) / 2, stack = 6.0, lift = 2.3, dm = D0 + 0.4 + lift + stack / 2, mid = along ? (a0 + a1) / 2 : (b0 + b1) / 2, end = 2.2;
  const windows = [-1, 1].map((s) => { const q0 = mid + s * (core / 2), q1 = mid + s * (core / 2 + gapW), lo = Math.min(q0, q1), hi = Math.max(q0, q1); return along ? rect(lo, b0 + end, hi, b1 - end) : rect(a0 + end, lo, a1 - end, hi); });
  M.add(sheet([rect(a0, b0, a1, b1), ...windows], dm - stack / 2, dm + stack / 2, "steel", { density: 0.9 }), transformers);
  M.add(sheet([rect(a0, b0, a1, b1)], D0, D0 + 0.4, "fr1"), transformers);
  for (const s of [-1, 1]) M.add(along ? slab(mid + s * (wide / 2 - limb / 2) - 0.6, mid + s * (wide / 2 - limb / 2) + 0.6, b0 + 1.0, b1 - 1.0, D0 + 0.4, dm - stack / 2, "fr1") : slab(a0 + 1.0, a1 - 1.0, mid + s * (wide / 2 - limb / 2) - 0.6, mid + s * (wide / 2 - limb / 2) + 0.6, D0 + 0.4, dm - stack / 2, "fr1"), transformers);
  const out = core / 2 + gapW - 0.1, hole = core / 2 + 0.05, tall = stack / 2 + lift - 0.2, bore = stack / 2 + 0.05;
  const ring = (q, d) => [[mid - out, dm - tall], [mid + out, dm - tall], [mid + out, dm + tall], [mid - out, dm + tall]].map(([m, dd]) => q(m, dd));
  const inner = (q) => [[mid - hole, dm - bore], [mid + hole, dm - bore], [mid + hole, dm + bore], [mid - hole, dm + bore]].map(([m, dd]) => q(m, dd));
  if (along) M.add(plateZ([ring((m, dd) => [RX(m), RY(dd)]), inner((m, dd) => [RX(m), RY(dd)])], RZ(b1 - end - 0.1), RZ(b0 + end + 0.1), "copper", { density: 0.32 }), windings);
  else M.add(plateX([ring((m, dd) => [RY(dd), RZ(m)]), inner((m, dd) => [RY(dd), RZ(m)])], RX(a0 + end + 0.1), RX(a1 - end - 0.1), "copper", { density: 0.32 }), windings);
  const pins = along ? [[a0 + 1.5, b0 - 0.7], [a1 - 1.5, b0 - 0.7], [a0 + 1.5, b1 + 0.7], [a1 - 1.5, b1 + 0.7], [mid, b1 + 0.7]] : [[a0 - 0.7, b0 + 1.5], [a0 - 0.7, b1 - 1.5], [a1 + 0.7, b0 + 1.5], [a1 + 0.7, b1 - 1.5], [a1 + 0.7, mid]];
  for (const [a, b] of pins) { M.add(p.wire([pt(a, b, BOARD.d0 - 1.1), pt(a, b, D0 + 1.4), along ? pt(a, b < (b0 + b1) / 2 ? b0 + 1.2 : b1 - 1.2, D0 + 2.4) : pt(a < (a0 + a1) / 2 ? a0 + 1.2 : a1 - 1.2, b, D0 + 2.4)], 0.3, "copper"), transformers); M.add(joint(pt(a, b, BOARD.d0), FRONT), solder); K.hold(a, b, 0.6); }
  K.fence(a0 - 0.2, a1 + 0.2, b0 - 0.2, b1 + 0.2);
}

export function coils({ M, part }) {
  const { ifCans, ifCores, oscCoils, trimmers, windings, solder, transistors, diodes, leads, capacitors } = part, wall = 0.4, K = registry();
  part.keep = K;
  K.fence(...GANG.box);
  K.fence(52.0, 136.0, 10.0, 21.5);
  K.fence(EAR.a0, EAR.a1 + 1.6, EAR.b0, EAR.b1);
  K.fence(29.3, 31.9, ROD.b - 2.0, ROD.b + 2.0); K.fence(140.3, 142.9, ROD.b - 2.0, ROD.b + 2.0);
  K.fence(0, 16.9, 23.0, 90); K.fence(132.5, 150, 23.0, 90); K.fence(18.0, 37.5, 14.9, 17.7);
  K.hold(...WHEELS.volume, POT.r); K.hold(LOCK.a, LOCK.b, 2.6); K.hold(...SUB.screws[1], 2.4); K.hold(...CAN170, 4.6);
  for (const [a, b] of SCREWS) K.hold(a, b, 2.1);
  for (const [a, b] of [[17.9, 27.0], [131.3, 27.0], [22.5, 9.5], [27.2, 9.4], [24.5, 18.6], [28.5, 18.9], [33.5, 19.2], [36.5, 20.2]]) K.hold(a, b, 0.9);
  for (const [a, b] of [[WHEELS.volume[0] - 3.4, WHEELS.volume[1] + 6.6], [WHEELS.volume[0], WHEELS.volume[1] + 7.4], [WHEELS.volume[0] + 3.4, WHEELS.volume[1] + 6.6]]) K.hold(a, b, 0.8);

  for (const [name, [a0, b0], [a1, b1], [ca, cb]] of CANS) {
    const extra = name === "F3" ? [round(L(788, 1105)[0], L(788, 1105)[1], 2.4, 12)] : [];
    M.add(sheet([rounded(a0, b0, a1, b1, 1.6, 3), rounded(a0 + wall, b0 + wall, a1 - wall, b1 - wall, 1.2, 3)], D0, CAN_TOP - wall, "aluminium"), ifCans);
    M.add(sheet([rounded(a0, b0, a1, b1, 1.6, 3), round(ca, cb, 3.7, 16), ...extra], CAN_TOP - wall, CAN_TOP, "aluminium"), ifCans);
    M.add(sleeve(ca, cb, 3.6, 2.6, D0, CAN_TOP + 0.6, "plastic"), ifCores);
    M.add(post(ca, cb, 2.5, D0 + 5.0, D0 + 13.0, "ferrite"), ifCores);
    M.add(p.box(pt(ca, cb, D0 + 12.55), [3.6, 0.8, 0.7], "ferrite", { density: -0.9 }), ifCores);
    M.add(sleeve(ca, cb, 6.0, 3.65, D0 + 4.2, D0 + 9.6, "copper", { density: 0.4 }), windings);
    M.add(sleeve(ca, cb, 6.9, 6.05, D0 + 3.6, D0 + 10.4, "ferrite", { density: 0.8 }), ifCores);
    M.add(sleeve(ca, cb, 6.9, 3.65, D0 + 3.0, D0 + 3.6, "fr1"), ifCores);
    for (const [da, db] of [[-5.6, -6.2], [5.6, -6.2], [-5.6, 6.2], [5.6, 6.2], [0, 7.6]]) { M.add(post(ca + da, cb + db, 0.4, BOARD.d0 - 1.1, D0 + 3.3, "brass"), ifCores); M.add(joint(pt(ca + da, cb + db, BOARD.d0), FRONT), solder); }
    M.add(post(ca - 6.4, cb - 3.0, 1.3, D0 + 0.6, D0 + 7.8, "ceramic"), capacitors);
    M.add(p.wire([pt(ca - 6.4, cb - 3.0, D0 + 0.6), pt(ca - 5.9, cb - 5.0, D0 + 0.5), pt(ca - 5.6, cb - 6.2, D0 + 0.8)], 0.25, "copper"), leads);
    if (name === "F3") {
      M.add(sheet([round(ca, cb, 7.5, 28), round(ca, cb, 3.7, 16)], CAN_TOP, CAN_TOP + 0.5, "fr1"), ifCans);
      const ta = a1 - wall - 3.0, tz = [RZ(b0 + 3.4), RZ(b0 + 15.9)], ty = RY(D0 + 3.0), tx = RX(ta);
      M.add(p.tube([tx, ty, (tz[0] + tz[1]) / 2], "z", 2.6, 2.15, 12.5, "glass", { density: 1.5 }), transistors);
      M.add(p.box([tx, ty, (tz[0] + tz[1]) / 2 + 1.0], [1.5, 0.22, 2.9], "nickel"), transistors);
      M.add(p.cyl([tx, ty + 0.25, (tz[0] + tz[1]) / 2 + 1.0], "y", 0.72, 0.3, "silicon", { density: 14 }), transistors);
      for (const k of [-1, 0, 1]) { const end = [tx + k * 1.05, RY(BOARD.d0 - 1.1), tz[1] - 3.4]; M.add(p.wire([[tx + k * 0.8, ty, (tz[0] + tz[1]) / 2 + 0.4], [tx + k * 1.0, ty, tz[1] - 1.6], [tx + k * 1.05, ty - 1.4, tz[1] - 3.2], end], 0.22, "copper"), leads); M.add(joint([end[0], RY(BOARD.d0), end[2]], FRONT), solder); }
      const da = a0 + wall + 3.1, dz = [RZ(b0 + 3.0), RZ(b0 + 15.7)], dy = RY(D0 + 2.9), dx = RX(da);
      M.add(p.tube([dx, dy, (dz[0] + dz[1]) / 2], "z", 2.5, 2.05, 12.7, "glass", { density: 1.4 }), diodes);
      M.add(p.box([dx, dy, (dz[0] + dz[1]) / 2 + 2.0], [1.2, 0.5, 1.2], "silicon", { density: 14 }), diodes);
      M.add(p.wire([[dx, RY(BOARD.d0 - 1.1), dz[0] + 2.2], [dx, dy, dz[0] + 1.6], [dx, dy, dz[1] - 1.6], [dx, RY(BOARD.d0 - 1.1), dz[1] - 2.2]], 0.3, "copper"), leads);
      for (const z of [dz[0] + 2.2, dz[1] - 2.2]) M.add(joint([dx, RY(BOARD.d0), z], FRONT), solder);
      const [ka, kb] = L(788, 1105);
      M.add(post(ka, kb, 2.1, D0, CAN_TOP - wall + 0.9, "ceramic"), trimmers);
      M.add(post(ka, kb, 0.8, D0 - 0.4, D0, "brass"), trimmers);
    }
    K.fence(a0 - 0.1, a1 + 0.1, b0 - 0.1, b1 + 0.1);
  }
  for (const [[a, b], r, pins] of OSC) {
    M.add(sleeve(a, b, r, r - 0.8, D0, D0 + 13.0, "plastic"), oscCoils);
    M.add(sleeve(a, b, r - 0.85, 2.3, D0 + 3.0, D0 + 9.0, "copper", { density: 0.35 }), windings);
    M.add(post(a, b, 2.2, D0 + 4.0, D0 + 12.0, "ferrite"), oscCoils);
    M.add(sleeve(a, b, r - 0.8, 2.25, D0 + 2.2, D0 + 3.0, "plastic"), oscCoils);
    for (let k = 0; k < pins; k++) { const t = (k / pins) * 2 * Math.PI, q = [a + (r - 0.4) * Math.cos(t), b + (r - 0.4) * Math.sin(t)]; M.add(post(q[0], q[1], 0.35, BOARD.d0 - 1.1, D0 + 1.6, "brass"), oscCoils); M.add(joint(pt(q[0], q[1], BOARD.d0), FRONT), solder); }
    K.hold(a, b, r + 0.1);
  }
  for (const [[a, b], r] of TRIMMERS) {
    M.add(post(a, b, r, D0, D0 + 1.6, "ceramic"), trimmers);
    M.add(sleeve(a, b, r * 0.92, 0.9, D0 + 1.6, D0 + 2.4, "ceramic"), trimmers);
    M.add(post(a, b, 0.9, D0 + 1.6, D0 + 3.6, "brass"), trimmers);
    M.add(p.box(pt(a, b, D0 + 3.3), [2.0, 0.5, 0.45], "brass", { density: -0.85 }), trimmers);
    K.hold(a, b, r + 0.1);
  }
  transformer(M, part, DRIVER, "b", K);
  transformer(M, part, OUTPUT, "a", K);

  const [ca, cb] = CAN170, base = D0 + 0.6;
  M.add(sleeve(ca, cb, 4.55, 4.2, base, base + 9.5, "steel", { density: 0.8 }), transistors);
  M.add(post(ca, cb, 4.2, base + 9.1, base + 9.5, "steel", { density: 0.8 }), transistors);
  M.add(post(ca, cb, 4.2, base, base + 0.8, "glass", { density: 1.5 }), transistors);
  M.add(p.box(pt(ca, cb, base + 3.2), [1.6, 0.25, 2.6], "nickel"), transistors);
  for (const k of [-2.44, 0, 1.22, 2.44]) { M.add(p.wire([pt(ca + k, cb, BOARD.d0 - 1.1), pt(ca + k, cb, base + 2.4)], 0.22, "copper"), leads); M.add(joint(pt(ca + k, cb, BOARD.d0), FRONT), solder); }
}

export function smallParts({ M, part }) {
  const { resistors, capacitors, electrolytics, transistors, leads, solder, diodes } = part, K = part.keep, skipped = [];
  const lay = (item) => { M.many(item.leads, leads); for (const j of item.joints) M.add(joint(j, FRONT), solder); };
  const dirs = Array.from({ length: 8 }, (_, k) => [Math.cos((k * Math.PI) / 4), Math.sin((k * Math.PI) / 4)]);
  const second = (a, b, pitch) => dirs.map(([da, db]) => ({ da, db, room: K.free(a + da * pitch, b + db * pitch, 0.55) ? K.gap(a + da * pitch, b + db * pitch) : -1 })).sort((x, y) => y.room - x.room)[0];
  const way = ({ da, db }) => [da, 0, -db];
  for (const [kind, px, py, r, long] of STANDING) {
    const [a0, b0] = L(px, py), body = kind === "E" ? r + 0.1 : kind === "R" ? 1.7 : kind === "C" ? 1.6 : 2.7, spot = K.seek(a0, b0, body, kind === "E" ? 8.4 : 7.2);
    if (!spot) { skipped.push(`${kind}@${px},${py}`); continue; }
    const [a, b] = spot, top = K.ceiling(a, b, body), foot = pt(a, b, D0);
    if (kind === "R" || kind === "C") {
      const lean = second(a, b, 3.4), tall = Math.min(kind === "R" ? 8.6 : 9.5, top - D0 - 3.5);
      if (lean.room < 0 || tall < 4.4) { skipped.push(`${kind}@${px},${py}`); continue; }
      const q = resistor(foot, BACK, way(lean), kind === "R" ? { long: tall } : { r: 1.5, long: tall });
      if (kind === "R") { M.many(q.body, resistors); M.many(q.caps, resistors); } else { M.many(q.body.map((c) => ({ ...c, density: 1 })), capacitors); M.many(q.caps.map((c) => ({ ...c, material: "solder", density: 0.35 })), capacitors); }
      lay(q); K.hold(a, b, body); K.hold(a + lean.da * 3.4, b + lean.db * 3.4, 0.6);
    } else if (kind === "E") {
      const lean = second(a, b, 0.01), q = electrolytic(foot, BACK, way(lean), { r, long: Math.min(long, top - D0 - 0.9) });
      M.many(q.can, electrolytics); M.many(q.foil, electrolytics); lay(q); K.hold(a, b, body);
    } else if (kind === "D") {
      const q = resistor(foot, BACK, way(second(a, b, 3.4)), { r: 2.5, long: Math.min(12.7, top - D0 - 3.5) });
      M.many(q.body.map((c) => ({ ...c, material: "glass", density: 0.5 })), diodes); M.add(p.box(q.body[0].at, [1.2, 1.2, 0.5], "silicon", { density: 14 }), diodes); lay(q); K.hold(a, b, 2.6);
    } else {
      const spez = kind === "TS", long2 = spez ? 18 : 15, fits = top - D0 >= long2 + 2.7;
      const q = glassTransistor(foot, BACK, way(second(a, b, 0.01)), { long: fits ? long2 : Math.max(8.0, top - D0 - 2.7), sink: spez });
      M.many(q.glass, transistors); M.many(q.inside, transistors); lay(q); K.hold(a, b, body);
    }
  }
  if (skipped.length) console.warn("radio: no room on the board for", skipped.join(" "));
}
