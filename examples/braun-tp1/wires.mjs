import * as p from "../../kit/parts.mjs";
import { PLAYER, RX, RY, RZ, at } from "./place.mjs";
import { GRILLE, BOARD, SUB, GANG, DISC, ROD, CELLS, TIMER, WHEELS, PICKUP_JACK, TAGS, TAG_D, DEEP, WALL, pt } from "./radio.mjs";
import { BOX, cellAt } from "./player.mjs";
import { OUTLET, CLOCK } from "./carrier.mjs";
import { place, spot, SHAFT_D, MOTOR } from "./drive.mjs";
import { headFrame, LOWER, UPPER } from "./arm.mjs";
import { FRONT } from "./shapes.mjs";
import { joint } from "./bits.mjs";

const lead = (points) => p.wire(points, 0.2, "copper", { smooth: true, tension: 0.5, sheath: { r: 0.5, material: "pvc" }, limp: true });
const screened = (points) => [p.wire(points, 0.16, "copper", { smooth: true, tension: 0.5, sheath: { r: 0.9, material: "pvc" }, limp: true }), p.wire(points, 0.66, "copper", { bore: 0.58, smooth: true, tension: 0.5, density: 0.45, inside: true, limp: true })];
const fine = (points) => p.wire(points, 0.11, "copper", { smooth: true, tension: 0.5, sheath: { r: 0.24, material: "polyester" }, limp: true });

export function radioWires({ M, part }) {
  const { radioLeads, backLeads, aerialLeads, solder, cord } = part, back = 37.6, [la, ra] = CELLS.a, [fd, rd] = CELLS.d, lt = la + 5.3, rt = ra - 5.3;
  M.add(lead([pt(lt, 24.9, fd), pt(17.9, 26.8, fd + 0.4), pt(17.9, 27.0, 30.0), pt(18.2, 30.5, 36.8), pt(19.0, 50.0, back), pt(19.6, 76.8, back), pt(40.0, 78.6, back), pt(110.0, 78.6, back), pt(129.6, 76.8, back), pt(130.4, 50.0, back), pt(131.1, 30.5, 36.8), pt(131.3, 27.0, 30.0), pt(131.3, 26.8, fd + 0.4), pt(rt, 24.9, fd)]), backLeads);
  M.add(lead([pt(lt, 24.9, rd), pt(17.9, 25.4, 33.2), pt(21.0, 23.6, 36.6), pt(30.0, 21.0, back), pt(45.0, 17.0, back), pt(57.0, 22.0, back), pt(63.0, 29.0, back - 0.1)]), backLeads);
  M.add(lead([pt(rt, 24.9, rd), pt(131.3, 25.4, 33.2), pt(127.0, 25.0, 36.6), pt(112.0, 36.2, back), pt(70.0, 37.4, back), pt(52.0, 36.0, 36.0), pt(45.5, 33.2, 33.0), pt(TIMER.a + 3.4, TIMER.b + 2.4, DEEP - 10.6)]), backLeads);
  M.add(lead([pt(TIMER.a - 3.4, TIMER.b + 2.4, DEEP - 10.6), pt(TIMER.a - 3.6, TIMER.b + 7.0, 33.6), pt(40.0, 41.0, 36.6), pt(52.0, 47.4, back), pt(63.3, 43.4, back - 0.1)]), backLeads);

  const S = GRILLE;
  for (const [dz, a, b] of [[TAGS[0], 48.6, 62.2], [TAGS[1], 48.6, 65.2]]) { M.add(lead([[RX(S.a + 1.9), RY(TAG_D - 0.2), RZ(S.b) + dz], [RX(S.a + 4.6), RY(TAG_D - 0.5), RZ(S.b) + dz - 1.0], pt(a - 1.2, b - 2.4, 12.3), pt(a, b, BOARD.d0 - 0.55)]), radioLeads); M.add(joint(pt(a, b, BOARD.d0), FRONT), solder); }
  for (const [a, b, ta, tb] of [[19.5, 17.0, 22.5, 9.5], [26.0, 16.4, 27.2, 9.4]]) { M.add(lead([pt(a, b, SUB.d1 + 1.0), pt(a + 0.3, 14.6, SUB.d1 + 1.0), pt(a + 0.7, 13.6, 27.4), pt(ta - 0.6, 13.3, 23.2), pt(ta, 11.5, 19.0), pt(ta, tb, BOARD.d1 + 0.55)]), radioLeads); M.add(joint(pt(ta, tb, BOARD.d0), FRONT), solder); }
  const J = PICKUP_JACK;
  for (const [db, dd, b] of [[-2.6, 1.6, 66.0], [2.6, -1.3, 73.2]]) { M.add(lead([pt(15.95, J.b + db, J.d + dd), pt(16.9, J.b + db, J.d + dd + 2.8), pt(17.7, b, 11.6), pt(17.9, b, BOARD.d0 - 0.55)]), radioLeads); M.add(joint(pt(17.9, b, BOARD.d0), FRONT), solder); }

  const R = ROD, tag = (k) => pt(55.0 + k * 4.55, 19.2, BOARD.d1 + 5.75), on = (a, rho) => pt(a, R.b + rho * Math.sin(0.9), R.d - rho * Math.cos(0.9));
  for (const [a, k] of [[137.95, 17], [126.35, 16], [115.95, 13], [104.35, 11], [73.05, 4], [69.15, 3], [59.35, 1], [55.15, 0]]) {
    const from = on(a, 5.1), to = tag(k);
    M.add(fine([from, [(from[0] + to[0]) / 2, from[1] - 3.0, (from[2] + to[2]) / 2], [to[0], to[1] + 1.6, to[2] + 0.5], to]), aerialLeads);
  }
  [[17.0, 36.5, 20.2], [13.6, 33.5, 19.2], [10.4, 28.5, 18.9], [7.6, 24.5, 18.6]].forEach(([a, ea, eb], k) => {
    const lane = 15.3 + k * 0.65, high = 23.8 - k * 0.3;
    M.add(fine([on(a, 6.5), pt(a + 1.2, lane, high), pt(19.0, lane, high), pt(21.2, lane, high - 0.4), pt(22.9, lane, 19.6), ...(ea > 26 ? [pt(ea - 2.6, lane, 19.0)] : []), pt(ea - 1.1, lane + 0.1, 18.6), pt(ea - 0.1, eb - 0.9, 17.4), pt(ea, eb, 16.2), pt(ea, eb, BOARD.d1 + 0.3)]), aerialLeads);
    M.add(joint(pt(ea, eb, BOARD.d0), FRONT), solder);
  });

  const [wa, wb] = WHEELS.tuning, G = GANG, y = RY(DISC.d1 + 2.8), drum = 15.25, bush = 2.85, a0 = [RX(wa), RZ(wb)], c0 = [RX(G.a), RZ(G.b)], path = [];
  const dx = c0[0] - a0[0], dz = c0[1] - a0[1], span = Math.hypot(dx, dz), base = Math.atan2(dz, dx), beta = Math.acos((bush - drum) / span);
  for (let i = 0; i <= 10; i++) { const t = base + beta + ((2 * Math.PI - 2 * beta) * i) / 10; path.push([a0[0] + bush * Math.cos(t), y, a0[1] + bush * Math.sin(t)]); }
  for (let i = 0; i <= 16; i++) { const t = base - beta + (2 * beta * i) / 16; path.push([c0[0] + drum * Math.cos(t), y, c0[1] + drum * Math.sin(t)]); }
  path.push(path[0]);
  M.add(p.wire(path, 0.22, "nylon", { smooth: false, limp: true }), cord);
}

export function playerWires({ M, part }) {
  const { playerLeads, pickupLead } = part, K = BOX, d = K.d0 + 1.0 + K.r, floor = PLAYER.y1 - PLAYER.y0 - PLAYER.floor - 0.7, low = K.w0 - 2.7, plan = (t, r, dd) => place(t, r, dd);
  M.add(lead([at(cellAt(0), low, d), at(cellAt(0) - 2.4, low - 3.2, d + 4.0), at(5.2, 66.0, floor - 0.5), at(4.7, 50.0, floor), at(4.7, 30.0, floor), at(5.2, 20.5, 33.0), at(7.4, 16.0, 22.0), at(9.6, 14.2, 12.6), at(10.4, CLOCK.w + 2.4, CLOCK.d + 3.35)]), playerLeads);
  M.add(lead([at(8.6, CLOCK.w - 2.4, CLOCK.d + 2.1), at(6.6, CLOCK.w - 4.4, 13.0), at(4.6, 6.0, 26.0), at(3.3, 9.0, floor - 0.6), at(3.3, 30.0, floor), at(3.3, 110.0, floor), at(3.8, 141.5, floor), at(20.0, 145.3, floor), at(45.0, 143.0, floor - 0.4), at(58.0, 137.5, 35.0), at(64.0, 137.3, 30.0), at(69.4, 139.2, 20.0), at(72.3, 140.8, 12.6), at(72.3, 140.0, 9.4)]), playerLeads);
  M.add(lead([at(78.0, 140.0, 9.4), at(79.4, 143.4, 15.5), at(94.0, 144.6, 23.5), at(116.0, 141.6, 24.0), plan(15.5, MOTOR.r1 + 5.6, SHAFT_D + 1.4), plan(14.5, MOTOR.r1 + 2.5, SHAFT_D + 0.2)]), playerLeads);
  const turn = spot(-15.5, MOTOR.r1 + 6.0);
  M.add(lead([plan(-14.5, MOTOR.r1 + 2.5, SHAFT_D + 0.2), at(turn[0], turn[1], SHAFT_D + 2.0), at(86.0, 133.0, 33.5), at(70.0, 129.5, floor), at(64.3, 112.0, floor), at(64.3, 86.0, floor), at(62.4, 77.6, 34.4), at(58.0, 74.4, 29.0), at(cellAt(3), low, d + 0.3)]), playerLeads);
  const F = headFrame(), top = 1.4, mid = (UPPER.d1 + LOWER.d0) / 2;
  M.many(screened([F.point(8.4, 3.9, top - 4.55), F.point(3.0, 3.4, top - 5.2), at(55.2, 68.5, mid), at(55.2, 82.0, mid), at(55.6, 100.0, mid), at(54.6, 114.0, mid), at(49.5, 121.5, mid), at(44.0, 124.4, 11.6), at(38.0, 129.5, 10.4), at(28.0, 139.0, 9.6), at(16.0, 143.4, 9.4), at(10.4, OUTLET.w + 2.4, OUTLET.d + 3.75)]), pickupLead);
}
