import * as p from "../../kit/parts.mjs";
import { PLAYER, X, Y, Z, at, plan } from "./place.mjs";
import { AXIS, CUP } from "./turntable.mjs";
import { OUTLET, CLOCK } from "./carrier.mjs";
import { plateY, plateX, rounded, rect, disc, block, rodX, rodY, ringX, ringY, helix, FRONT } from "./shapes.mjs";
import { dryCell } from "./bits.mjs";

export const SLOT = { u0: 12.05, u1: 13.95, w0: 86.6, w1: 126.4 };
export const OPENING = { u0: 8.9, u1: 60.6, w0: 30.9, w1: 61.5 };
export const CELL = { r: 12.5, long: 49, rod: 3, d: 25.05, gap: 1.1, wall: 0.7, top: 27 };
export const CELLS = {
  across: { u: 28.0, w: 15.0, axis: [-1, 0, 0] },
  lower: { u: 15.0, w: 53.95, axis: [0, 0, -1] },
  left: { u: 15.0, w: 105.85, axis: [0, 0, -1] },
  right: { u: 40.8, w: 105.85, axis: [0, 0, 1] },
};
export const POST = { u: 65.6, w: 142.4, r: 3.0 };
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
  const { cellBox, playerCans, playerMix, playerRods, playerContacts } = part, C = CELL, half = C.long / 2, floor = DEPTH - PLAYER.floor, t = 0.4, side = PLAYER.wall;
  for (const { u, w, axis } of Object.values(CELLS)) {
    const q = dryCell(at(u - axis[0] * half, w - axis[2] * half, C.d), axis, C);
    M.many(q.can, playerCans); M.many(q.mix, playerMix); M.many(q.rod, playerRods);
    for (const s of [-1, 1]) {
      const end = half + (C.gap - t) / 2, plate = half + C.gap - t / 2, lying = axis[0] !== 0;
      M.add(p.cyl(lying ? at(u + s * end, w, C.d) : at(u, w + s * end, C.d), lying ? "x" : "z", 2.6, C.gap - t, "brass"), playerContacts);
      M.add(lying ? slab(u + s * plate - t / 2, u + s * plate + t / 2, w - 5.5, w + 5.5, C.d - 5.5, C.d + 5.5, "brass") : slab(u - 5.5, u + 5.5, w + s * plate - t / 2, w + s * plate + t / 2, C.d - 5.5, C.d + 5.5, "brass"), playerContacts);
    }
  }
  const { across, lower, left, right } = CELLS, reach = half + C.gap, wall = (u0, u1, w0, w1, top = C.top) => M.add(slab(u0, u1, w0, w1, top, floor, "plastic"), cellBox);
  wall(across.u + reach, across.u + reach + C.wall, side, across.w + C.r + 0.9);
  wall(6.0, across.u + reach + C.wall, lower.w - reach - C.wall, lower.w - reach);
  wall(lower.u + C.r + 0.1, lower.u + C.r + 0.1 + C.wall, lower.w - reach, lower.w + reach);
  wall(6.0, lower.u + C.r + 0.1 + C.wall, lower.w + reach, left.w - reach);
  wall(left.u + C.r + 0.05, right.u - C.r - 0.05, left.w - reach, left.w + reach);
  wall(right.u - C.r, right.u + 1.5, right.w - reach - C.wall, right.w - reach);
  wall(right.u + C.r + 0.1, right.u + C.r + 0.1 + C.wall, right.w - reach - C.wall, right.w + reach + C.wall);
  wall(6.0, right.u + C.r + 0.1, right.w + reach, right.w + reach + C.wall);

  const strap = (u0, u1, w0, w1, d0 = C.d - 1.6, d1 = C.d + 1.6) => M.add(slab(u0, u1, w0, w1, d0, d1, "brass"), playerContacts), low = lower.w - reach, end = across.u + reach;
  strap(end - t, end, across.w + 5.5, low + t, C.d + 2.0, C.d + 5.2);
  strap(lower.u + 5.5, end - t, low, low + t, C.d + 2.0, C.d + 5.2);
  strap(lower.u - 1.6, lower.u + 1.6, lower.w + reach, left.w - reach, C.d - 1.6, C.d + 1.6);
  strap(left.u + 5.5, right.u - 5.5, left.w + reach - t, left.w + reach, C.d - 4.8, C.d - 1.6);
  strap(across.u - reach, across.u - reach + t, across.w - 1.2, across.w + 1.2, C.d - 12.5, C.d - 5.5);
  strap(right.u + 3.2, right.u + 5.5, right.w - reach - 2.8, right.w - reach, C.d + 4.6, C.d + 5.0);
  M.mark("baby cell", { min: at(left.u - C.r, left.w - half, C.d - C.r), max: at(left.u + C.r, left.w + half, C.d + C.r) });
  M.mark("cell box", { min: at(side, side, C.d - C.r), max: at(right.u + C.r, right.w + reach, C.d + C.r) });
}
