import * as p from "../../kit/parts.mjs";
import { PLAYER, X, Y, Z, at, plan } from "./place.mjs";
import { AXIS, CUP } from "./turntable.mjs";
import { OUTLET, CLOCK } from "./carrier.mjs";
import { plateY, plateX, rounded, rect, disc, block, rodX, rodY, ringX, ringY, helix, FRONT } from "./shapes.mjs";
import { mignon } from "./bits.mjs";

export const SLOT = { u0: 12.05, u1: 13.95, w0: 86.6, w1: 126.4 };
export const OPENING = { u0: 8.9, u1: 60.6, w0: 30.9, w1: 61.5 };
export const BOX = { u0: 4.0, u1: 62.0, w0: 77.4, w1: 135.2, d0: 17.9, d1: 34.3, wall: 1.0, pitch: 14.1, r: 7.1, long: 50.5 };
export const POST = { u: 65.6, w: 142.4, r: 3.0 };
export const cellAt = (k) => BOX.u0 + BOX.wall + BOX.r + 0.3 + k * BOX.pitch;
const DEPTH = PLAYER.y1 - PLAYER.y0;
const slab = (u0, u1, w0, w1, d0, d1, material, extra) => block(X(u0), X(u1), Y(d0), Y(d1), Z(w0), Z(w1), material, extra);

export function playerCase({ M, part }) {
  const { deck, tub, outlet, clock, playerScrew } = part, B = PLAYER, W = B.wall, floor = DEPTH - B.floor, outer = rounded(B.x0, B.z0, B.x1, B.z1, B.corner, 6), inner = rounded(B.x0 + W, B.z0 + W, B.x1 - W, B.z1 - W, Math.max(0.3, B.corner - W), 6);
  const slot = rounded(X(SLOT.u0), Z(SLOT.w0), X(SLOT.u1), Z(SLOT.w1), 0.9, 4), opening = rect(X(OPENING.u0), Z(OPENING.w0), X(OPENING.u1), Z(OPENING.w1));
  M.add(plateY([outer, disc(X(AXIS.u), Z(AXIS.w), CUP.rIn, 72), slot, opening], Y(0), Y(B.deck), "plastic"), deck);
  M.add(plateY([outer, inner], Y(B.deck), Y(B.seam), "plastic"), deck);
  M.add(plateY([outer, inner], Y(B.seam), Y(floor), "plastic"), tub);
  M.add(plateY([outer, disc(X(POST.u), Z(POST.w), 4.1, 18)], Y(floor), Y(DEPTH), "plastic"), tub);

  for (const [socket, S, name] of [[outlet, OUTLET, "outlet"], [clock, CLOCK, "clock"]]) {
    M.add(p.cyl([X(W / 2), Y(S.d), Z(S.w)], "x", 2.45, W + 0.2, "plastic", { density: -1 }), deck);
    M.add(ringX(Y(S.d), Z(S.w), 2.4, 1.8, X(0.2), X(7.4), "brass"), socket);
    M.add(ringX(Y(S.d), Z(S.w), 3.3, 2.4, X(W), X(W + 0.8), "brass"), socket);
    M.add(slab(7.4, 8.4, S.w - 3.6, S.w + 3.6, B.deck, S.d + 3.2, "fr1"), socket);
    M.add(p.strip([at(8.55, S.w - 2.4, S.d + 1.4), at(14.5, S.w - 1.8, S.d + 2.2), at(17.0, S.w - 0.4, S.d + 0.9)], [0, 0, 1], 2.0, 0.3, "brass", { smooth: false }), socket);
    M.add(slab(8.4, 12.4, S.w + 1.6, S.w + 3.2, S.d + 2.4, S.d + 2.8, "brass"), socket);
    M.mark(name + " socket", at(0, S.w, S.d));
  }

  M.add(ringY(X(POST.u), Z(POST.w), POST.r, 2.2, Y(B.deck), Y(floor - 0.2), "plastic"), deck);
  M.add(ringY(X(POST.u), Z(POST.w), 2.2, 1.3, Y(floor - 6.2), Y(floor - 0.2), "brass"), playerScrew);
  M.add(rodY(X(POST.u), Z(POST.w), 1.3, Y(floor - 5.6), Y(DEPTH - 1.5), "steel"), playerScrew);
  M.add(rodY(X(POST.u), Z(POST.w), 4.0, Y(DEPTH - 1.5), Y(DEPTH + 0.3), "nickel"), playerScrew);
  M.add(p.box([X(POST.u), Y(DEPTH - 0.2), Z(POST.w)], [6.4, 0.9, 1.2], "nickel", { density: -0.9 }), playerScrew);
  M.mark("player box", { min: [B.x0, B.y0, B.z0], max: [B.x1, B.y1, B.z1] });
}

export function playerPower({ M, part }) {
  const { tub, cellBox, playerCans, playerMix, playerRods, playerContacts } = part, K = BOX, floor = DEPTH - PLAYER.floor, t = K.wall;
  M.add(plateY(plan([rect(K.u0, K.w0, K.u1, K.w1)]), Y(K.d1 - t), Y(K.d1), "plastic"), cellBox);
  M.add(plateY(plan([rect(K.u0, K.w0, K.u1, K.w1), rect(K.u0 + t, K.w0 + t, K.u1 - t, K.w1 - t)]), Y(K.d0 + 6.0), Y(K.d1 - t), "plastic"), cellBox);
  for (const u of [K.u0 + 6, (K.u0 + K.u1) / 2, K.u1 - 6]) M.add(slab(u - 0.8, u + 0.8, K.w0 + 4, K.w1 - 4, K.d1, floor, "plastic"), tub);
  for (let k = 0; k < 4; k++) {
    const u = cellAt(k), up = k % 2 === 0, low = K.w0 + t + 3.4, q = mignon(up ? at(u, low, K.d0 + 1.0 + K.r) : at(u, low + K.long, K.d0 + 1.0 + K.r), up ? [0, 0, 1] : [0, 0, -1], { r: K.r, long: K.long });
    M.many(q.can, playerCans); M.many(q.mix, playerMix); M.many(q.rod, playerRods);
    const d = K.d0 + 1.0 + K.r;
    M.add(helix(at(u, K.w0 + t + 0.4, d), at(u, low, d), 3.0, 4, 0.35), playerContacts);
    M.add(slab(u - 4.6, u + 4.6, K.w0 + t, K.w0 + t + 0.4, d - 4.6, d + 4.6, "brass"), playerContacts);
    M.add(slab(u - 4.6, u + 4.6, low + K.long, low + K.long + 0.4, d - 4.6, d + 4.6, "brass"), playerContacts);
    M.add(slab(u - 4.6, u + 4.6, low + K.long + 0.4, K.w1 - t, d - 0.5, d + 0.5, "brass"), playerContacts);
  }
  const d = K.d0 + 1.0 + K.r, low = K.w0 + t + 3.4, high = low + K.long;
  for (const k of [0, 2]) M.add(slab(cellAt(k) + 4.6, cellAt(k + 1) - 4.6, high, high + 0.4, d - 1.6, d + 1.6, "brass"), playerContacts);
  M.add(slab(cellAt(1) + 4.6, cellAt(2) - 4.6, K.w0 + t, K.w0 + t + 0.4, d - 1.6, d + 1.6, "brass"), playerContacts);
  for (const k of [0, 3]) M.add(slab(cellAt(k) - 1.2, cellAt(k) + 1.2, K.w0 - 2.4, K.w0 + t, d - 0.25, d + 0.25, "brass"), playerContacts);
  M.mark("cell box", { min: at(K.u0, K.w0, K.d0), max: at(K.u1, K.w1, K.d1) });
}
