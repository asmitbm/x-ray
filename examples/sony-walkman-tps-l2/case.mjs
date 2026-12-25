import * as p from "../../kit/parts.mjs";
import { plateY, plateX, plateZ, rect, rounded, disc, slot, block, rodY, ringY, rodZ, bend, knuckle, pan } from "./shapes.mjs";

export const OUT = { x0: -44.25, seam: 24.6, front: 40.35, hump: 41.75, recess: 37.7, y0: -14.45, y1: 14.4, z0: -65.85, z1: 65.85, skin: 0.8, wall: 1.0, split: -2.7, bevel: -4.1, rib: 1.4, door: 44.85, cap: 59.9, step: 18.0 };
export const HUB = { x: -13.23, up: 13.0, down: -29.5 };
export const JACKS = [[3.08, -6.95], [16.2, -6.95]];
export const BATTERY_DOOR = { x: 14.65, z: -34.45, lipX: -32.3, lipY: -2.35, cornerY: 8.4 };
export const SPLIT = -7.95;

const B = OUT, T = B.skin, AL = "aluminium";
const LEFT = [-1, 0, 0], RIGHT = [1, 0, 0], FRONT = [0, -1, 0], BACK = [0, 1, 0], UP = [0, 0, 1], DOWN = [0, 0, -1];

export function casing({ M, part }) {
  const { lid, window, hinge, upper, strip, stripScrews, grille, sidePlate, cabinet, cabinetScrews, bottomScrew, door, latch } = part;
  const add = (prim, to) => M.add(prim, to), many = (prims, to) => M.many(prims, to);
  const cut = (prim, to) => M.add({ ...prim, density: -(prim.density ?? 1) }, to);
  const IN0 = B.y0 + T, IN1 = B.y1 - T;

  const cap = (to) => {
    const F = 1.7, R = 5, E = 1.5, z1 = B.z1 - E;
    add(plateY(rect(B.x0 + F, B.door, B.seam, z1), B.y0, IN0, AL), to);
    add(plateY(rect(B.x0 + R, B.cap, B.seam, z1), IN1, B.y1, AL), to);
    const top = [[B.x0 + E, B.y0 + F], [B.x0 + F, B.y0 + E], [B.seam, B.y0 + E], [B.seam, B.y1 - E], [B.x0 + R, B.y1 - E], ...[1, 2, 3, 4].map((i) => { const a = Math.PI / 2 + (i / 4) * (Math.PI / 2); return [B.x0 + R + (R - E) * Math.cos(a), B.y1 - R + (R - E) * Math.sin(a)]; })];
    add(plateZ([top, rounded(-27.1, -11.1, -13.2, -1.9, 0.8), ...JACKS.map(([x, y]) => disc(x, y, 3.75)), disc(18.2, 8.0, 1.25)], B.z1 - T, B.z1, AL), to);
    add(plateX([[B.y0 + F, B.door], [-9.9, B.door], [-9.9, 61.8], [B.y1 - R, 61.8], [B.y1 - R, z1], [B.y0 + F, z1]], B.x0, B.x0 + T, AL), to);
    add(bend("z", [B.x0 + F, B.y0 + F, (B.door + z1) / 2], F, T, z1 - B.door, LEFT, FRONT, AL), to);
    add(bend("z", [B.x0 + R, B.y1 - R, (B.cap + z1) / 2], R, T, z1 - B.cap, LEFT, BACK, AL), to);
    add(bend("x", [(B.x0 + F + B.seam) / 2, B.y0 + E, z1], E, T, B.seam - B.x0 - F, UP, FRONT, AL), to);
    add(bend("x", [(B.x0 + R + B.seam) / 2, B.y1 - E, z1], E, T, B.seam - B.x0 - R, UP, BACK, AL), to);
    add(bend("y", [B.x0 + E, (B.y0 + F + B.y1 - R) / 2, z1], E, T, B.y1 - R - B.y0 - F, UP, LEFT, AL), to);
    many(knuckle([B.x0 + F, B.y0 + F, z1], F, E, T, 1, LEFT, FRONT, AL), to);
    many(knuckle([B.x0 + R, B.y1 - R, z1], R, E, T, 1, LEFT, BACK, AL), to);
  };
  cap(upper);

  {
    const F = 1.7, R = 2, z0 = B.z0 + R, x1 = B.seam - 0.15, top = B.door - 0.35, deep = -9.95;
    add(plateY([rect(B.x0 + F, z0, x1, top), rounded(-28.35, -42.2, -1.45, 24.05, 2.4)], B.y0, IN0, AL), lid);
    add(bend("z", [B.x0 + F, B.y0 + F, (z0 + top) / 2], F, T, top - z0, LEFT, FRONT, AL), lid);
    add(plateX(rect(B.y0 + F, z0, deep, top), B.x0, B.x0 + T, AL), lid);
    add(bend("x", [(B.x0 + F + x1) / 2, B.y0 + R, z0], R, T, x1 - B.x0 - F, DOWN, FRONT, AL), lid);
    add(plateZ(rect(B.x0 + F, B.y0 + R, x1, SPLIT), B.z0, B.z0 + T, AL), lid);
    many(knuckle([B.x0 + F, B.y0 + R, z0], F, F, T, -1, LEFT, FRONT, AL), lid);
    for (const z of [40, 28, -45, -57]) add(p.tube([-43.2, -9.1, z], "z", 0.74, 0.42, 4.2, AL), lid);
    add(plateZ([[-42.6, -13.6], [-41.1, -13.6], [-41.1, -9.0], [-42.0, -7.95], [-43.4, -8.4], [-43.4, -12.7]], -64.4, -61.4, AL), lid);
    add(rodZ(-43.2, -9.1, 0.4, 24.5, 43.5, "steel"), hinge);
    add(rodZ(-43.2, -9.1, 0.4, -60.5, -41.5, "steel"), hinge);
    add(plateY(rounded(-28.1, -41.95, -1.7, 23.8, 2.2), B.y0 + 0.15, IN0, "polycarbonate"), window);
    add(plateY([rounded(-30.1, -43.9, 0.3, 25.7, 2.5)], IN0, IN0 + 0.75, "polycarbonate"), window);
    add(plateY([rounded(-28.1, -41.95, -1.7, 23.8, 2.2), rounded(-27.0, -41.1, -2.5, 23.4, 1.8)], IN0 - 0.6, IN0, "polycarbonate", { density: 0.8 }), window);
  }

  {
    const R = 5, E = 1.5, z1 = B.cap - 0.2, lower = BATTERY_DOOR.z + 0.2, z0 = B.z0;
    const back = [[B.x0 + R, lower], [BATTERY_DOOR.x + 0.2, lower], [BATTERY_DOOR.x + 0.2, z0 + E], [B.seam - 0.1, z0 + E], [B.seam - 0.1, z1], [B.x0 + R, z1]];
    add(plateY([back, rounded(-16.8, -33.4, -4.8, -26.1, 0.5), disc(21.7, 50.0, 1.4, 18), disc(21.05, -34.0, 1.4, 18)], IN1, B.y1, AL), cabinet);
    for (let i = 0; i < 9; i++) cut(block(-38.6 + i * 0.98, -38.3 + i * 0.98, B.y1 - 0.2, B.y1, lower + 0.4, z1 - 0.4, AL), cabinet);
    add(bend("z", [B.x0 + R, B.y1 - R, (lower + z1) / 2], R, T, z1 - lower, LEFT, BACK, AL), cabinet);
    add(plateX(rect(7.95, lower, B.y1 - R, z1), B.x0, B.x0 + T, AL), cabinet);
    add(plateX(rect(-8.25, B.z0 + 1, -7.75, 44), B.x0, B.x0 + T, AL), cabinet);
    for (const z of [34, -51]) add(p.tube([-43.2, -9.1, z], "z", 0.74, 0.42, 7.4, AL), cabinet);
    add(bend("x", [(BATTERY_DOOR.x + 0.2 + B.seam - 0.1) / 2, B.y1 - E, z0 + E], E, T, B.seam - BATTERY_DOOR.x - 0.3, DOWN, BACK, AL), cabinet);
    const floor = [[B.x0 + 1.2, SPLIT + 0.2], [B.seam - 0.1, SPLIT + 0.2], [B.seam - 0.1, B.y1 - E], [BATTERY_DOOR.x + 0.2, B.y1 - E], [BATTERY_DOOR.x + 0.2, BATTERY_DOOR.lipY - 0.2], [BATTERY_DOOR.lipX - 0.2, BATTERY_DOOR.lipY - 0.2], [BATTERY_DOOR.lipX - 0.2, BATTERY_DOOR.cornerY - 0.2], [B.x0 + 1.2, BATTERY_DOOR.cornerY - 0.2]];
    add(plateZ([floor, disc(-8.35, -4.2, 1.4, 18)], z0, z0 + T, AL), cabinet);
    add(bend("y", [B.x0 + 1.2, (SPLIT + 8.4) / 2, z0 + 1.2], 1.2, T, 8.0 - SPLIT, LEFT, DOWN, AL), cabinet);
    many(pan([21.7, B.y1 - 0.55, 50.0], FRONT, { d: 1.4, length: 3.5, headR: 1.35, headH: 0.5 }), cabinetScrews);
    many(pan([21.05, B.y1 - 0.55, -34.0], FRONT, { d: 1.4, length: 3.5, headR: 1.35, headH: 0.5 }), cabinetScrews);
    many(pan([-8.35, -4.2, z0 + 0.55], UP, { d: 1.4, length: 4.0, headR: 1.35, headH: 0.5 }), bottomScrew);
  }

  {
    const R = 5, E = 2, D = BATTERY_DOOR, z1 = D.z, z0 = B.z0;
    add(plateY(rect(B.x0 + R, z0 + E, D.x, z1), IN1, B.y1, AL), door);
    add(bend("z", [B.x0 + R, B.y1 - R, (z0 + E + z1) / 2], R, T, z1 - z0 - E, LEFT, BACK, AL), door);
    add(plateX(rect(D.cornerY, z0 + E, B.y1 - R, z1), B.x0, B.x0 + T, AL), door);
    add(bend("x", [(B.x0 + R + D.x) / 2, B.y1 - E, z0 + E], E, T, D.x - B.x0 - R, DOWN, BACK, AL), door);
    many(knuckle([B.x0 + R, B.y1 - R, z0 + E], R, E, T, -1, LEFT, BACK, AL), door);
    add(plateZ([[D.lipX, D.lipY], [D.x, D.lipY], [D.x, B.y1 - E], [B.x0 + R, B.y1 - E], [B.x0 + R - 1.8, B.y1 - E - 0.6], [B.x0 + E, B.y1 - R], [B.x0 + E, D.cornerY], [D.lipX, D.cornerY]], z0, z0 + T, AL), door);
    for (const x of [-25.2, 12.1]) add(block(x - 0.42, x + 0.42, -4.4, -1.75, z0 + T, z0 + T + 0.6, "steel"), door);
    add(plateY(rounded(-16.7, -33.3, -4.9, -26.2, 0.45), IN1 + 0.1, B.y1 - 0.05, "plastic"), latch);
    add(plateY(rounded(-18.2, -36.2, -3.4, -25.0, 0.6), IN1 - 0.55, IN1 + 0.05, "plastic"), latch);
    for (let i = 0; i < 7; i++) add(block(-15.9, -5.7, B.y1 - 0.05, B.y1 + 0.1, -31.6 + i * 0.75, -31.25 + i * 0.75, "plastic"), latch);
  }

  {
    const t = 0.98, x0 = B.x0 - 0.02;
    const screwAt = [55.1, 38.0, -42.2], sheet = [rounded(-7.5, -63.7, 7.75, 61.55, 0.8), slot(3.95, -21.7, 7.3, -3.8)];
    add(plateX([...sheet, ...screwAt.map((z) => disc(0.1, z, 1.36, 18))], x0, x0 + 0.38, AL), strip);
    add(plateX([...sheet, ...screwAt.map((z) => disc(0.1, z, 0.85)), disc(-0.15, 23.9, 1.5, 18), rounded(-1.65, 60.1, 1.35, 61.5, 0.1)], x0 + 0.38, x0 + t, AL), strip);
    for (let i = 0; i < 11; i++) {
      const y = -6.6 + i * 1.32, gaps = [...(Math.abs(y - 0.1) < 1.8 ? screwAt.map((z) => [z - 2.0, z + 2.0]) : []), ...(y > 3.4 && y < 7.8 ? [[-22.4, -3.1]] : [])].sort((a, b) => a[0] - b[0]);
      let from = -62.8;
      for (const [a, b] of [...gaps, [60.8, 61]]) { if (Math.abs(y) > 0.4) cut(block(x0, x0 + 0.2, y - 0.15, y + 0.15, from, a, AL), strip); from = b; }
    }
    for (const z of screwAt) many(pan([x0 + 0.38, 0.1, z], RIGHT, { d: 1.4, length: 3.0, headR: 1.28, headH: 0.4 }), stripScrews);
  }

  {
    const W = 1.0, PL = "plastic", R = 1.3, z1 = B.z1, z0 = B.z0, x0 = B.seam + 0.05, YF = B.y0, YB = B.y1, end = z1 - 1.4;
    add(plateY([rect(x0, z0, B.front - R, z1 - R), disc(28.3, -18.2, 1.85)], YF, YF + W, PL), grille);
    add(bend("z", [B.front - R, YF + R, (z0 + z1 - R) / 2], R, W, z1 - R - z0, RIGHT, FRONT, PL), grille);
    add(bend("x", [(x0 + B.front - R) / 2, YF + R, z1 - R], R, W, B.front - R - x0, UP, FRONT, PL), grille);
    many(knuckle([B.front - R, YF + R, z1 - R], R, R, W, 1, RIGHT, FRONT, PL), grille);
    const mic = Array.from({ length: 25 }, (_, i) => disc(-11.15 + (i % 5) * 1.56, 57.45 + Math.floor(i / 5) * 1.55, 0.5, 10)), stop = rounded(-11.35, 25.4, -2.3, 52.3, 0.8);
    add(plateX([rect(YF + R, z0, B.bevel, z1 - R), stop, ...mic], B.front - W, B.front, PL), grille);
    add(plateX([rounded(YF + 1.6, z0 + 0.3, B.bevel - 0.1, 64.7, 0.5), stop, rounded(-12.5, 56.1, -4.25, 64.4, 0.6)], B.front, B.front + 0.3, AL), sidePlate);
    add(plateX([rounded(-12.45, 56.15, -4.3, 64.35, 0.6), ...mic], B.front, B.front + 0.6, PL), grille);
    const slope = (from, to) => { const dx = B.hump - B.front, dy = B.split - B.bevel, l = Math.hypot(dx, dy); add(p.box([(B.front + B.hump) / 2 - (W / 2) * (dy / l), (B.bevel + B.split) / 2 + (W / 2) * (dx / l), (from + to) / 2], [l, W, to - from], PL, { u: [dx / l, dy / l, 0], v: [-dy / l, dx / l, 0], snug: true }), grille); };
    slope(z0, 25.4); slope(52.3, end);
    add(plateX([rect(B.split, z0, YB - R, B.step), rect(1.2, -25, 11.0, 16.7), disc(7.3, -52.9, 3.5)], B.hump - W, B.hump, PL), grille);
    add(plateX(rect(B.split, B.step, B.rib, end), B.hump - W, B.hump, PL), grille);
    add(plateY(rect(B.recess - W, B.step, B.hump - W, z1 - W), B.rib - W, B.rib, PL), grille);
    add(plateZ([[B.front - W, B.bevel], [B.hump - W, B.split], [B.hump, B.split], [B.hump, B.rib], [B.front - W, B.rib]], end, end + 0.7, PL), grille);
    add(plateZ([[x0, YF + R], [B.front - R, YF + R], [B.front, YF + R], [B.front, B.rib], [B.recess, B.rib], [B.recess, YB - R], [x0, YB - R]], z1 - W, z1, PL), grille);
    add(plateX([rect(B.rib, B.step, YB - R, z1 - W), rounded(2.9, 57.4, 13, 64.3, 0.6), rounded(2.9, 46.3, 13, 53.4, 0.6), rounded(2.9, 22.0, 13, 40.6, 0.6)], B.recess - W, B.recess, PL), grille);
    add(plateY(rect(x0, B.step, B.recess - R, z1 - R), YB - W, YB, PL), grille);
    add(plateY(rect(x0, z0 + W, B.hump - R, B.step), YB - W, YB, PL), grille);
    add(bend("z", [B.recess - R, YB - R, (B.step + 2.4 + z1 - R) / 2], R, W, z1 - R - B.step - 2.4, RIGHT, BACK, PL), grille);
    add(bend("x", [(x0 + B.recess - R) / 2, YB - R, z1 - R], R, W, B.recess - R - x0, UP, BACK, PL), grille);
    many(knuckle([B.recess - R, YB - R, z1 - R], R, R, W, 1, RIGHT, BACK, PL), grille);
    add(bend("z", [B.hump - R, YB - R, (z0 + B.step) / 2], R, W, B.step - z0, RIGHT, BACK, PL), grille);
    { const dx = B.hump - B.recess, dz = 2.6, l = Math.hypot(dx, dz), u = [dx / l, 0, -dz / l]; add(p.box([(B.recess + B.hump) / 2 - (W / 2) * (dz / l), (B.rib + YB - R) / 2, B.step + dz / 2 - (W / 2) * (dx / l)], [l, YB - R - B.rib, W], PL, { u, v: [0, 1, 0], snug: true }), grille); }
    add(plateZ([[x0, YF + R], [B.front - W, YF + R], [B.front - W, B.bevel + 0.6], [B.hump - W, B.split + 0.6], [B.hump - W, YB - W], [x0, YB - W]], z0, z0 + W, PL), grille);
    add(block(25.0, 27.4, YF + W, YF + W + 1.2, 36, 38.6, PL), grille);
    add(rodY(28.3, -18.2, 1.8, YF - 0.05, YF + W, PL), grille);
    add(ringY(28.3, -18.2, 2.5, 1.1, YF + W, YF + W + 1.3, PL), grille);
  }
}
