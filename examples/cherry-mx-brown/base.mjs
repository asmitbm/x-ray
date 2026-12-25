import { M, PARTS, flat, alongY, alongX, block, turn, dome, rect, ring, bend, both, trim, bands } from "./draw.mjs";

const { base } = PARTS, NY = {}, MAT = "nylon";
const UNDER = 0.5, PAD = 0.17, FLOOR = 1.0, RIM = 6.0, TAB = 5.8, SHELF = 5.0;
const plan = (loops, z1, z0 = UNDER, cut = false) => flat(loops, z0, z1, base, MAT, { cut, ...NY });
const bar = (x0, x1, y0, y1, z0, z1) => block(x0, x1, y0, y1, z0, z1, base, MAT, NY);

turn([[-2.7, 0], [-2.7, 1.31], [-2.6, 1.41], [-1.7, 1.925], [0.1, 1.925], [0.36, 2.1], [UNDER, 2.37], [UNDER, 2.1], [1.14, 2.1], [1.14, 1.62], [2.2, 1.595], [4.8, 1.49], [5.72, 1.2], [TAB, 1.1], [TAB, 1.015], [-1.7, 1.015], [-1.7, 0]], base, MAT);

const LED = [1.27, -5.08], DIODE = [3.81, -5.08], SLOT = { fixed: rect(-4.41, 2.29, -3.21, 2.86), leaf: rect(1.97, 4.98, 3.11, 5.43) };
const PADS = { fixed: [[-5.23, 1.6], [-2.5, 1.6], [-1.5, 2.6], [-1.5, 6.65], [-5.23, 6.65]], leaf: [[5.23, 1.6], [2.62, 1.6], [1.62, 2.6], [1.62, 6.65], [5.23, 6.65]] };
for (const [name, at, r] of [["fixed", [-3.81, 2.56], 0.76], ["leaf", [2.54, 5.2], 0.74]]) {
  plan([PADS[name], ring(...at, r, 36)], 0.3, PAD);
  plan([PADS[name], SLOT[name]], UNDER, 0.3);
}
both((s) => {
  dome(s * 4.55, -6.0, UNDER, 0.6, 0.48, base, MAT);
  dome(s * 4.55, 5.95, PAD, 0.45, 0.16, base, MAT);
});

const SILL = 2.115;
const DISC = { x: 5.072, r: 1.258, top: 1.14, steps: 2 };
const disc = (s) => {
  for (let i = 0; i < DISC.steps; i++) {
    const h = (DISC.top - UNDER) / DISC.steps, z = UNDER + h * i, face = 6.155 + 0.2733 * h * (i + 0.5), half = Math.acos((face - DISC.x) / DISC.r);
    plan(Array.from({ length: 13 }, (_, k) => { const a = half * (1 - k / 6); return [s * (DISC.x + DISC.r * Math.cos(a)), DISC.r * Math.sin(a)]; }), z + h, z);
  }
};

const S_WALL = 2.96, S_FOOT = 3.99;
const SEAT = 2.1;
bar(-3.83, 3.83, -S_WALL, -SEAT, UNDER, FLOOR);
both((s) => {
  bar(s * SEAT, s * 3.83, -SEAT, 1.54, UNDER, FLOOR);
  bar(s * 2.45, s * 3.83, 1.54, s > 0 ? 2.28 : 2.29, UNDER, FLOOR);
});
plan([[[-SEAT, -SEAT], [SEAT, -SEAT], [SEAT, 1.54], [1.42, 2.2], [1.42, 2.29], [-1.42, 2.29], [-1.42, 2.2], [-SEAT, 1.54]], ring(0, 0, SEAT, 60)], FLOOR);
both((s) => plan([[s * 2.35, 1.54], [s * 2.45, 1.54], [s * 2.45, 1.65]], FLOOR));
both((s) => {
  const lips = s > 0 ? [[2.45, 2.2], [2.45, 1.65], [2.35, 1.54], [2.1, 1.54], [1.42, 2.2]] : [[-2.45, 2.29], [-2.45, 1.65], [-2.35, 1.54], [-2.1, 1.54], [-1.42, 2.2], [-1.42, 2.29]];
  plan(lips, 3.13);
});
bar(2.09, 2.45, 2.2, 3.42, UNDER, 3.13);
bar(1.42, 2.09, 2.2, 2.29, UNDER, FLOOR);

plan([[[-5.42, 2.29], [2.05, 2.29], [2.05, 2.84], [-5.42, 2.84]], SLOT.fixed], 1.12);
bar(-0.78, 0.78, 2.84, 3.2, UNDER, 2.1);
alongX([[2.84, 2.1], [3.25, 2.47], [4.66, 2.47], [4.66, UNDER], [3.2, UNDER], [3.2, 2.1]], -0.78, 0.78, base, MAT, NY);
both((s) => {
  const inner = 0.78, outer = 2.3;
  const x0 = s > 0 ? inner : -outer, x1 = s > 0 ? outer - 0.21 : -inner;
  alongX([[2.84, UNDER], [2.84, 2.6], [3.85, 3.52], [4.66, 3.52], [4.66, UNDER]], x0, x1, base, MAT, NY);
});
alongX([[3.42, UNDER], [3.42, 3.13], [3.85, 3.52], [4.66, 3.52], [4.66, UNDER]], 2.09, 2.3, base, MAT, NY);
plan([[2.45, 2.28], [4.72, 2.28], [4.72, 4.5], [2.3, 4.5], [2.3, 3.42], [2.45, 3.42]], 0.7);
plan([[-4.72, 2.84], [-2.3, 2.84], [-2.3, 4.5], [-4.72, 4.5]], 0.7);
both((s) => bar(s * 2.3, s * 4.72, 4.5, 4.66, UNDER, 1.08));

plan([rect(-4.72, 4.66, 4.72, 5.12), SLOT.leaf.map(([x, y]) => [x, Math.min(y, 5.12)])], 1.08, UNDER, true);
const INNER = [[5.12, UNDER], [5.12, 1.08], [5.13, 3.3], [5.2, 4.2], [5.32, 5.6], [5.4, 6.5], [5.46, 6.58], [5.72, 6.58], [5.79, 6.5], [5.87, 1.08], [5.87, UNDER]];
const PIN = { x0: 1.97, x1: 3.11, y: 5.43 };
const SHOULDER = [[6.65, UNDER], [6.65, RIM], [6.06, RIM], [5.86, 6.58], [5.55, 6.58]], POCKET = [[6.65, UNDER], [6.65, RIM], [6.07, 4.65], [5.42, 4.65]];
const FACE = [[5.2, 4.2], [5.13, 3.3], [5.12, 1.08], [5.12, UNDER]], GROOVE = [[PIN.y, 1.08], [PIN.y, UNDER]];
alongX(INNER, -2.5, PIN.x0, base, MAT, NY);
alongX([...INNER.filter(([y]) => y > PIN.y), ...[[PIN.y, UNDER], [PIN.y, 6.5]]], PIN.x0, 2.5, base, MAT, NY);
const mouth = (z) => 2.5 + 0.0523 * Math.max(0, z - 1.3), STEPS = [UNDER, 1.3, 2.9, 4.5, 6.58];
for (const [s, profile] of [[1, [...SHOULDER, ...GROOVE]], [-1, [...SHOULDER, [5.4, 6.45], ...FACE]]]) {
  alongX(trim(profile, ([y]) => 5.87 - y), s * 2.5, s * PIN.x1, base, MAT, NY);
  bands(trim(profile, ([y]) => y - 5.87), STEPS, (piece, z) => alongX(piece, s * mouth(z), s * PIN.x1, base, MAT, NY));
}
both((s) => alongX([...POCKET, ...FACE], s * PIN.x1, s * 4.72, base, MAT, NY));
plan(rect(-2.5, 5.87, 2.5, 6.35), 1.08);

const CLIP = [[6.35, UNDER], [6.35, 2.5], [6.55, 3.5], [6.76, 4.2], [7.26, 4.2], [7.1, 3.5], [6.95, 2.8], [6.65, UNDER]];
const TONGUE = [[6.35, UNDER], [6.35, 2.5], [6.55, 3.5], [6.76, 4.2], [6.93, 4.8], [7.15, 5.85], [8.385, 5.85], [8.385, 5.25], [7.53, 5.25], [7.26, 4.2], [7.1, 3.5], [6.95, 2.8], [6.65, UNDER]];
const NUB = [[6.85, 2.2], [7.42, 3.02], [7.42, 3.25], [7.15, 3.71], [7.1, 3.5], [6.95, 2.8]];
const flip = (points) => points.map(([y, z]) => [-y, z]);
const flank = (z) => 1.99 - 0.055 * Math.max(0, z - 1.489), tongue = (z) => (z < 4.2 ? 1 : 1.048 - 0.055 * (z - 4.215));
for (const s of [1, -1]) {
  const way = s > 0 ? (q) => q : flip;
  both((t) => bands(CLIP, [UNDER, 1.3, 2.0, 2.7, 3.4, 4.2], (piece, z) => alongX(way(piece), t * 1.0, t * flank(z), base, MAT, NY)));
  bands(TONGUE, [UNDER, 4.2, 4.75, 5.25, 5.85], (piece, z) => alongX(way(piece), -tongue(z), tongue(z), base, MAT, NY));
  both((t) => {
    bands(NUB, [2.2, 3.0, 3.71], (piece, z) => alongX(way(piece), t * (flank(z) - 0.792), t * flank(z), base, MAT, NY));
    alongX(way([[6.35, UNDER], [6.35, 1.3], [6.72, 1.3], [6.65, UNDER]]), t * 2.0, t * 2.5, base, MAT, NY);
  });
}

const SKIN = [[6.65, UNDER], [6.65, SHELF], [6.9, SHELF], [6.9, 2.2], [6.7, UNDER]], GRIP = [[6.9, 3.0], [6.975, 3.5], [6.975, SHELF], [6.9, SHELF]], EDGE = 5.222;
both((s) => both((t) => {
  const way = t > 0 ? (q) => q : flip, at = ([x, y]) => [s * x, t * y];
  bands(SKIN, [UNDER, 1.3, 2.9, SHELF], (piece, z) => alongX(way(piece), s * mouth(z), s * 4.735, base, MAT, NY));
  alongX(way(GRIP), s * 3.15, s * 3.75, base, MAT, NY);
  plan([[4.735, 6.65], [4.735, 6.9], [EDGE, 6.67], [EDGE, 6.65]].map(at), SHELF, 2.2);
  plan([[4.735, 6.65], [4.735, 6.8], [5.05, 6.65]].map(at), 2.2);
}));

alongX(flip([[S_WALL, FLOOR], [S_WALL, RIM], [3.4, RIM], [3.47, 5.9], [3.62, 5.38], [3.8, 5.38], [3.8, 3.0], [S_FOOT, 3.0], [S_FOOT, FLOOR]]), -4.72, 4.72, base, MAT, { cut: true, ...NY });
bar(-4.72, 4.72, -S_WALL, -S_FOOT, UNDER, FLOOR);
const pierced = (x, y, half, r, z1, z0) => plan([rect(x - half, y - half, x + half, y + half), ring(x, y, r, 28)], z1, z0);
const LAMP = { half: 0.7, floor: 1.3, step: 0.8 };
bar(-2.25, 2.25, LED[1] + LAMP.half, -S_FOOT, UNDER, LAMP.floor);
bar(-2.25, 2.25, -6.35, LED[1] - LAMP.half, UNDER, LAMP.floor);
bar(-LED[0] + LAMP.half, LED[0] - LAMP.half, LED[1] - LAMP.half, LED[1] + LAMP.half, UNDER, LAMP.floor);
both((s) => {
  bar(s * (LED[0] + LAMP.half), s * 2.25, LED[1] - LAMP.half, LED[1] + LAMP.half, UNDER, LAMP.floor);
  pierced(s * LED[0], LED[1], LAMP.half, 0.35, LAMP.step, UNDER);
  pierced(s * LED[0], LED[1], LAMP.half, 0.65, LAMP.floor, LAMP.step);
});
both((s) => {
  bar(s * 2.25, s * 2.9, -S_FOOT, -6.35, UNDER, 3.0);
  bar(s * 2.9, s * 4.72, DIODE[1] + 0.4, -S_FOOT, UNDER, 0.9);
  bar(s * 2.9, s * 4.72, -6.35, DIODE[1] - 0.4, UNDER, 0.9);
  bar(s * 2.9, s * (DIODE[0] - 0.4), DIODE[1] - 0.4, DIODE[1] + 0.4, UNDER, 0.9);
  bar(s * (DIODE[0] + 0.4), s * 4.72, DIODE[1] - 0.4, DIODE[1] + 0.4, UNDER, 0.9);
  pierced(s * DIODE[0], DIODE[1], 0.4, 0.3, 0.9, UNDER);
  bands([[-6.65, UNDER], [-6.65, RIM], [-6.6, RIM], [-6.17, 4.55], [-6.17, 3.0], [-6.35, 3.0], [-6.35, UNDER]], [UNDER, 1.3, 2.9, 4.5, RIM], (piece, z) => alongX(piece, s * mouth(z), s * 4.72, base, MAT, NY));
});

both((s) => {
  for (const [y0, y1] of [[3.27, 6.65], [-6.65, -3.27]]) bar(s * 4.72, s * EDGE, y0, y1, UNDER, 4.03);
  for (const [y0, y1] of [[2.86, 3.27], [2.0, 2.26], [-3.27, -2.0]]) bar(s * 4.72, s * 5.18, y0, y1, UNDER, RIM);
  if (s > 0) bar(4.72, 5.18, 2.26, 2.86, UNDER, RIM);
  bar(s * 3.83, s * 4.62, -S_WALL, -1.75, UNDER, FLOOR);
  bar(s * 3.83, s * 4.62, 1.75, 2.28, UNDER, FLOOR);
  bar(s * 4.62, s * 4.72, -S_WALL, -2.0, UNDER, FLOOR);
  bar(s * 3.83, s * 5.18, -1.75, 1.75, UNDER, 1.44);
  alongY([[s * 5.18, UNDER], [s * 6.155, UNDER], [s * 6.428, 1.5], [s * 5.18, 1.5]], -SILL, SILL, base, MAT, { cut: true, ...NY });
  both((t) => {
    for (const [z0, z1, x] of [[1.5, 2.36, 6.43], [2.36, 3.225, 6.66], [3.225, 4.5, 6.9], [4.5, TAB, 6.9]]) {
      const z = (z0 + z1) / 2;
      plan([[5.18, 1.543 + 0.0524 * (z - 1.65)], [x, 1.887 + 0.0524 * (z - 1.642)], [x, SILL], [5.18, SILL]].map(([u, v]) => [s * u, t * v]), z1, z0);
    }
  });
  disc(s);
  alongX([[-2.0, 1.44], [2.0, 1.44], [2.0, RIM], [1.96, 8.6], [1.6, 8.85], [-1.6, 8.85], [-1.96, 8.6], [-2.0, RIM]], s * 4.62, s * 5.18, base, MAT, { cut: true, ...NY });
  alongY([[s * 4.62, 8.85], [s * 5.18, 8.85], [s * 4.95, 9.45], [s * 4.62, 9.45]], -1.6, 1.6, base, MAT, NY);
  both((t) => {
    alongX([[t * 1.2, 1.44], [t * 1.75, 1.44], [t * 1.85, 5.0], [t * 1.96, 8.6], [t * 1.6, 9.45], [t * 1.33, 9.45], [t * 1.2, 9.2]], s * 3.98, s * 4.62, base, MAT, { cut: true, ...NY });
    alongX([[t * 1.4, 1.44], [t * 1.75, 1.44], [t * 1.85, 5.0], [t * 1.9, 8.6], [t * 1.55, 9.3], [t * 1.45, 9.3]], s * 3.83, s * 3.98, base, MAT, { cut: true, ...NY });
    bar(s * 4.62, s * 5.18, t * 1.75, t * 2.0, UNDER, 1.44);
  });
});

const BLOCK = (s, y0, y1, notch = 5.18) => {
  alongY([[s * notch, UNDER], [s * 6.155, UNDER], [s * 6.9, 3.225], [s * 6.9, TAB], [s * 5.88, TAB], [s * 5.88, RIM], [s * notch, RIM]], y0, y1, base, MAT, { cut: true, ...NY });
};
both((s) => {
  if (s > 0) BLOCK(s, SILL, 3.265); else { BLOCK(s, SILL, 2.26); BLOCK(s, 2.26, 2.86, 5.42); BLOCK(s, 2.86, 3.265); }
  BLOCK(s, -3.265, -SILL);
  both((t) => alongY([[s * EDGE, UNDER], [s * 6.155, UNDER], [s * 6.975, 3.5], [s * 6.975, SHELF], [s * EDGE, SHELF]], t * 5.815, t * 6.515, base, MAT, NY));
});

const R = 1.0, corner = bend(6.815, 6.815, R, 90, 0, 10);
both((s) => both((t) => {
  const at = ([x, y]) => [s * x, t * y];
  flat([[5.88, 7.815], ...corner, [7.815, 5.81], [5.88, 5.81]].map(at), SHELF, TAB, base, MAT, NY);
  const inner = 6.65;
  flat([[2.72, inner], [2.72, 7.815], [5.88, 7.815], [5.88, inner]].map(at), SHELF, RIM, base, MAT, NY);
  const near = t > 0 ? 5.05 : 4.74;
  bar(s * near, s * 5.88, t * 5.81, t * inner, SHELF, RIM);
  bar(s * near, s * 5.88, t * 3.27, t * 5.81, 4.03, RIM);
  bar(s * 4.72, s * EDGE, t * 5.81, t * inner, 4.03, SHELF);
}));

M.mark("pocket.ledge.z", [POCKET[2][1]]);
