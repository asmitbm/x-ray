import { C, DX, disc, frame, hullOf, rounded } from "./shapes.mjs";
import { CLAMP, HOODS } from "./tub.mjs";
import { motor130, slab } from "./motor.mjs";
import { wheel, WHEELS } from "./wheels.mjs";

export const AXLE = { x: WHEELS.rear.x, z: WHEELS.rear.r };
export const A = frame(AXLE.x, AXLE.z);
const M = [5.7, 14.0], TILT = -8, PIN = [-0.76, 8.47], P = "plastic";
export const DRIVE = {};

export function pod(add, many, part) {
  const H = part.podCase, turnTo = ([u, v]) => { const c = Math.cos((TILT * Math.PI) / 180), s = Math.sin((TILT * Math.PI) / 180); return [M[0] + u * c - v * s, M[1] + u * s + v * c]; };
  const place = motor130(A, { axis: "y", at: M, tilt: TILT, face: -8.3, dir: 1, shaft: [-9.4, 26.4] }, add, many, { can: part.driveCan, magnets: part.driveMagnets, rotor: part.driveRotor, ends: part.driveEnds });
  Object.assign(DRIVE, { spot: (u, v, y) => { const [x, z] = turnTo([u, v]); return A.at([x, y, z]); } });

  const outer = slab(11.35, 8.8).map(turnTo), inner = slab(10.2, 7.7).map(turnTo), y0 = -9.9, y1 = 1.95;
  add(A.plateY([outer, inner], -8.35, y1, P), H);
  add(A.plateY([outer, disc(...M, 3.35), disc(...PIN, 0.8)], y0, -8.4, P), H);
  const open = (r, h) => { const q = slab(r, h, 12); return [...q.slice(0, 13).reverse(), ...q.slice(13).reverse()].map(turnTo); };
  add(A.plateY([[...open(11.35, 8.8), ...open(10.2, 7.7).reverse()]], y1, 17.2, P), H);

  const axleBox = hullOf([[0, 0, 4.2], [2.9, 0.4, 5.5]]), axleIn = hullOf([[0, 0, 3.05], [2.9, 0.4, 4.35]]);
  add(A.plateY([axleBox, axleIn], -2.4, 17.5, P), H);
  add(A.plateY([axleBox, disc(0, 0, 1.6)], 17.5, 18.7, P), H);

  const G0 = -20.4, G1 = -16.2, G2 = -2.4, crown = [[-7.8, 21.8], [-6.5, 23.2]], round = (r, dr) => hullOf([...slab(11.35 - dr, 8.8 - dr).map((q) => [...turnTo(q), 0.02]), [...PIN, 8.0 - dr], [0, 0, 8.4 - dr], ...crown.map(([x, z]) => [x + dr * 0.8, z - dr, 0.05])], 30);
  const big = round(6.2, 0), bigIn = round(6.2, 1.15), small = hullOf([[...M, 4.6], [...PIN, 6.9]]), smallIn = hullOf([[...M, 3.5], [...PIN, 5.8]]);
  add(A.plateY([big, bigIn], G1, G2, P), H);
  const top = [[-8.4, 16.4], [-7.8, 21.8], [-6.5, 23.2], [8.0, 21.6], [9.9, 19.8], [10.4, 16.4]];
  add(A.plateY([top, [[-7.3, 17.5], [-6.8, 21.4], [-6.1, 22.0], [7.5, 20.5], [8.8, 19.3], [9.2, 17.5]]], -19.3, G1 - 1.1, P), H);
  add(A.plateY([big, slab(10.35, 7.85).map(turnTo), disc(0, 0, 1.62)], G2, G2 + 1.1, P), H);
  add(A.plateY([big, smallIn, disc(0, 0, 1.62)], G1 - 1.1, G1, P), H);
  for (const [cx, cz, r] of [[...PIN, 6.9], [0, 0, 6.6]]) add(A.ringY(cx, cz, r, r - 1.0, G0 + 1.1, G1 - 1.1, P, { density: 0.8 }), H);
  add(A.plateY([small, smallIn], G0 + 1.1, G1 - 1.1, P), H);
  add(A.plateY([small, disc(...M, 1.15), disc(...PIN, 0.78)], G0, G0 + 1.1, P), H);
  add(A.ringY(...PIN, 1.9, 0.78, G0 - 0.7, G0, P), H);
  add(A.ringY(...M, 2.6, 1.15, G0 - 0.7, G0, P), H);
  add(A.ringY(0, 0, 3.4, 1.62, -20.4, G1 - 1.1, P), H);
  for (const [cx, cz, w] of [[M[0] + 1.6, M[1] + 9.3, 8.6], [8.6, 3.0, 8.0]]) {
    const top = cz > 9, at = (a, y) => (top ? [cx + a, y, cz] : [cx, y, cz + a]), ax = top ? "z" : "x";
    add(A.strip([at(-w / 2, -16.0), at(-w / 2, -7.3), at(-w / 2 + 1.2, -5.9), at(w / 2 - 1.2, -5.9), at(w / 2, -7.3), at(w / 2, -16.0)], ax, 1.0, 1.5, P, { smooth: false }), H);
    add(A.block(...(top ? [cx - 2.4, cx + 2.4] : [cx - 0.8, cx + 0.8]), -9.6, -7.9, ...(top ? [cz - 0.8, cz + 0.9] : [cz - 2.4, cz + 2.4]), P), H);
  }

  const lid = part.podLid, lug = [[-9.9, 5.2], [8.6, 8.6], [10.9, -3.4]];
  add(A.plateY([slab(11.1, 8.5).map(turnTo), disc(0, 0, 7.1, 32).map(([u, v]) => [Math.max(-5.6, u), v]).map(turnTo)], 17.3, 18.6, P), lid);
  add(A.plateY([slab(11.1, 8.5).map(turnTo), slab(10.1, 7.5).map(turnTo)], 18.6, 19.4, P), lid);
  for (const [u, v] of lug) add(A.ringY(...turnTo([u, v]), 2.1, 1.05, 17.25, 19.4, P), lid);

  for (const [a, b] of HOODS) {
    const mid = (a + b) / 2, x0 = 14.6, x1 = 14.45 + DX;
    add(A.block(x0, x1, mid - 1.85, mid + 1.85, 5.75, 8.75, P), part.podArms);
    add(A.plateY([[x1 - 3.0, 8.75], [x1 - 0.3, 8.75], [x1 - 1.6, 9.35], [x1 - 3.0, 9.35]], mid - 1.85, mid + 1.85, P), part.podArms);
  }

  many(A.gear("y", [M[0], -15.1, M[1]], 10, 0.5, 5.2, { bore: 0.98, phase: 9 }), part.driveGears);
  many(A.gear("y", [PIN[0], -14.7, PIN[1]], 24, 0.5, 2.2, { bore: 0.8, web: 2.2 }), part.driveGears);
  many(A.gear("y", [PIN[0], -11.75, PIN[1]], 10, 0.5, 3.6, { bore: 0.8, phase: 12 }), part.driveGears);
  many(A.gear("y", [0, -11.3, 0], 24, 0.5, 2.6, { bore: 1.48, web: 2.0 }), part.driveGears);
  add(A.ringY(0, 0, 3.0, 1.48, -15.6, -12.62, "nylon"), part.driveGears);
  add(A.rodY(...PIN, 0.77, -20.9, -9.3, "steel"), part.gearPin);

  const X = part.rearAxle;
  add(A.rodY(0, 0, 1.5, -WHEELS.rear.tip, WHEELS.rear.tip, "steel"), X);
  for (const s of [-1, 1]) {
    const from = s < 0 ? 20.5 : 21.9, to = WHEELS.rear.y - WHEELS.rear.w / 2 + 2.58;
    add(A.ringY(0, 0, 3.0, 1.55, s * from, s * to, "plastic", { density: 1.3 }), X);
  }
  add(A.ringY(0, 0, 2.9, 1.55, 18.75, 21.85, "nylon"), X);
  for (const s of [-1, 1]) wheel(add, many, part.rearWheels, WHEELS.rear, s, A, 0, 0);

  const K = part.clampPlate, [kx, ky] = CLAMP;
  add(C.plateZ([rounded(kx - 5.2, ky - 5.0, kx + 11.0, ky + 4.4, 1.4), disc(kx, ky, 0.95)], 10.05, 11.55, P), K);
  add(C.block(kx - 5.2, kx + 11.0, ky - 0.6, ky + 0.6, 11.55, 12.6, P), K);
  add(A.block(-8.4, -3.9, 0.6, 9.2, -1.6, -0.2, P), H);
  return place;
}
