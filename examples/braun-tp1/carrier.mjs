import * as p from "../../kit/parts.mjs";
import { CARRIER, RADIO, PLAYER, RX, RY, RZ, X, Y, Z } from "./place.mjs";
import { plateY, plateX, plateZ, rect, rounded, disc, block, rodX, ringX, bend, pan, LEFT, RIGHT, FRONT, BACK, UP, DOWN } from "./shapes.mjs";
import { PICKUP_JACK, TIMER } from "./radio.mjs";

export const OUTLET = { w: 140.6, d: 5.6 };
export const CLOCK = { w: 11.2, d: 5.6 };
export const PLUG = { pin: 1.75, reach: 9.0 };

export function carrier({ M, part }) {
  const { tray, liner, strap, eyelets } = part, C = CARRIER, T = C.sheet, AL = "aluminium", R = 2.0, inner = C.back - T;
  const notch = [...Array.from({ length: 9 }, (_, i) => { const t = Math.PI + (i / 8) * Math.PI; return [RX(TIMER.a) + C.notch.r * Math.cos(t), C.rim - C.notch.deep + C.notch.r + C.notch.r * Math.sin(t)]; })];
  const back = [[-C.x + R, C.floor + R], [C.x - R, C.floor + R], [C.x - R, C.rim], [notch[8][0], C.rim], ...notch.slice().reverse(), [notch[0][0], C.rim], [-C.x + R, C.rim]];
  M.add(plateY(back, inner, C.back, AL), tray);
  M.add(plateY(rect(-C.x + T, C.floor + T, C.x - T, C.rim - 0.6), inner - C.lining, inner, "pvc", { density: 0.6 }), liner);
  for (const s of [-1, 1]) {
    const cable = s < 0, wall = [[C.edge, C.floor + R], [inner - R + 0.01, C.floor + R], [inner - R + 0.01, C.rim], [C.edge, C.rim]];
    const cut = cable ? [[C.edge - 0.1, C.clock.z0 + R - 0.1], [C.clock.y1, C.clock.z0 + R - 0.1], [C.clock.y1, C.clock.z1], [C.edge - 0.1, C.clock.z1]] : null;
    const ports = cable ? [disc(RY(PICKUP_JACK.d), RZ(PICKUP_JACK.b), 5.4, 18), disc(Y(OUTLET.d), Z(OUTLET.w), 5.4, 18)] : [];
    M.add(plateX([wall, ...(cut ? [cut] : []), ...ports, disc(C.eyelet.y, C.eyelet.z, 3.25, 16)], s * (C.x - T), s * C.x, AL), tray);
    M.add(bend("z", [s * (C.x - R), inner - R + R, (C.floor + R + C.rim) / 2].map((v, i) => (i === 1 ? C.back - R : v)), R, T, C.rim - C.floor - R, s < 0 ? LEFT : RIGHT, BACK, AL), tray);
    M.add(plateX(rect(C.front + T, C.tab.z0, C.edge, C.tab.z1), s * (C.x - T), s * C.x, AL), tray);
    M.add(plateY(rect(s * (C.x - C.tab.lap), C.tab.z0, s * (C.x - T), C.tab.z1), C.front, C.front + T, AL), tray);
    M.add(bend("z", [s * (C.x - T), C.front + T, (C.tab.z0 + C.tab.z1) / 2], T, T, C.tab.z1 - C.tab.z0, s < 0 ? LEFT : RIGHT, FRONT, AL), tray);
    M.add(ringX(C.eyelet.y, C.eyelet.z, 3.2, 1.6, s * (C.x + 2.9), s * (C.x - T), "brass"), eyelets);
    M.add(ringX(C.eyelet.y, C.eyelet.z, 4.4, 1.6, s * (C.x + 2.9), s * (C.x + 3.4), "brass"), eyelets);
    M.add(ringX(C.eyelet.y, C.eyelet.z, 4.2, 1.6, s * (C.x - T - 0.3), s * (C.x - T), "brass"), eyelets);
  }
  M.add(plateZ(rect(-C.x + R, C.edge, C.x - R, inner - R + 0.01), C.floor, C.floor + T, AL), tray);
  M.add(bend("x", [0, C.back - R, C.floor + R], R, T, 2 * (C.x - R), DOWN, BACK, AL), tray);

  const thick = 2.4, sx = C.x + 0.2 + thick / 2, top = RADIO.z1 + 10.5, sy = C.eyelet.y, run = [];
  for (const s of [-1, 1]) {
    const pts = [[s * sx, sy, C.eyelet.z - 9.0], [s * sx, sy, C.eyelet.z + 16.0], [s * (sx - 0.4), sy, RADIO.z1 - 4.0], [s * (sx - 4.6), sy, RADIO.z1 + 4.6], [s * (sx - 16.0), sy, RADIO.z1 + 8.4], [s * 34.0, sy, top]];
    run.push(s < 0 ? pts : pts.slice().reverse());
  }
  M.add(p.strip([...run[0], [0, sy, top + 0.6], ...run[1]], [0, 1, 0], 13.0, thick, "leather", { smooth: true, tension: 0.5 }), strap);
  M.mark("carrier box", { min: [-C.x, C.front, C.floor], max: [C.x, C.back, C.rim] });
}

export function cord({ M, part }) {
  const { plugs, cable } = part, C = CARRIER, ends = [[RY(PICKUP_JACK.d), RZ(PICKUP_JACK.b)], [Y(OUTLET.d), Z(OUTLET.w)]], x0 = -C.x - 0.6;
  const tails = [];
  for (const [y, z] of ends) {
    M.add(rodX(y, z, PLUG.pin, x0 - 1.0, x0 + 0.6 + PLUG.reach, "brass"), plugs);
    M.add(ringX(y, z, 2.6, PLUG.pin, x0 - 0.6, x0 + 0.4, "brass"), plugs);
    M.add(block(x0 - 8.2, x0 - 0.6, y - 4.4, y + 9.6, z - 4.6, z + 4.6, "pvc", { r: 3.6 }), plugs);
    M.add(p.wire([[x0 - 1.0, y, z], [x0 - 4.4, y, z], [x0 - 4.4, y + 7.0, z]], 0.5, "copper", { smooth: false }), plugs);
    tails.push([x0 - 4.4, y + 10.9, z]);
  }
  const [a, b] = tails, mid = (a[2] + b[2]) / 2;
  const path = [a, [a[0], a[1] + 6.0, a[2] - 0.6], [a[0] - 0.4, a[1] + 15.0, mid + 5.0], [a[0] - 0.5, a[1] + 18.0, mid], [b[0] - 0.4, b[1] + 15.0, mid - 5.0], [b[0], b[1] + 6.0, b[2] + 0.6], b];
  M.add(p.wire(path, 0.28, "copper", { smooth: true, tension: 0.5, sheath: { r: 1.45, material: "pvc" }, limp: true }), cable);
  M.add(p.wire(path, 1.05, "copper", { bore: 0.95, smooth: true, tension: 0.5, density: 0.45, inside: true, limp: true }), cable);
}
