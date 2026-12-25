export const FACE = -20.9;
export const CARRIER = { sheet: 1.0, lining: 0.6, x: 76.0, back: 21.7, front: -21.9, edge: -19.4, floor: -117.5, rim: 93.6, tab: { z0: 10.0, z1: 60.0, lap: 5.2 }, notch: { x: 39.5, r: 5.6, deep: 9.4 }, eyelet: { z: 80.2, y: 4.8 }, clock: { z0: -117.5, z1: -98.0, y1: -3.0 } };
export const RADIO = { x0: -74.6, x1: 74.6, z0: 34.0, z1: 117.0, y0: FACE, y1: 20.1, wall: 2.0, corner: 3.0 };
export const PLAYER = { x0: -74.6, x1: 74.6, z0: -116.0, z1: 33.2, y0: -19.9, y1: 20.1, wall: 2.4, corner: 3.0, deck: 2.2, floor: 2.4, seam: 9.0 };

export const X = (u) => PLAYER.x0 + u;
export const Z = (w) => PLAYER.z0 + w;
export const Y = (d) => PLAYER.y0 + d;
export const at = (u, w, d) => [X(u), Y(d), Z(w)];
export const plan = (loop) => (Array.isArray(loop[0][0]) ? loop.map(plan) : loop.map(([u, w]) => [X(u), Z(w)]));

export const RX = (a) => RADIO.x0 + a;
export const RZ = (b) => RADIO.z1 - b;
export const RY = (d) => RADIO.y0 + d;
export const face = (loop) => (Array.isArray(loop[0][0]) ? loop.map(face) : loop.map(([a, b]) => [RX(a), RZ(b)]));
