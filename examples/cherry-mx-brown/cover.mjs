import { readFileSync } from "node:fs";
import { PARTS, flat, alongY, alongX, block, hull, rod, bend, both, lerp, trim, bands } from "./draw.mjs";

const { top } = PARTS, NY = {}, MAT = "nylon";
const RIM = 6.0, DECK = 11.05, SHELF = 7.4, ROOF = 10.47, BRIDGE = 8.83, STRIP = 6.6;
const bar = (x0, x1, y0, y1, z0, z1) => block(x0, x1, y0, y1, z0, z1, top, MAT, NY);
const plan = (loops, z0, z1) => flat(loops, z0, z1, top, MAT, NY);
const marking = JSON.parse(readFileSync(new URL("./marking.json", import.meta.url), "utf8"));

const NORTH = [[7.3, RIM], [6.13, 10.039], [6.048, 10.255], [5.935, 10.45], [5.793, 10.622], [5.627, 10.769], [5.439, 10.888], [5.234, 10.976], [5.015, 11.031], [4.786, DECK]];
const SOUTH = [[-7.3, RIM], [-3.913, 10.837], [-3.876, 10.884], [-3.833, 10.926], [-3.786, 10.963], [-3.734, 10.993], [-3.68, 11.018], [-3.623, 11.035], [-3.564, 11.046], [-3.504, DECK]];
const EAST = [[7.3, RIM], [5.235, 10.749], [5.204, 10.81], [5.165, 10.864], [5.12, 10.913], [5.07, 10.955], [5.014, 10.99], [4.953, 11.018], [4.89, 11.037], [4.823, DECK]];
const END = 4.86;

const VAULT = [[5.87, RIM], [5.77, 6.6], [5.77, 9.8], [5.7, 10.08], [5.57, 10.3], [5.38, 10.48], [5.14, 10.6], [4.9, 10.64], [4.45, 10.64], [4.18, 10.58], [3.95, 10.44], [3.76, 10.24], [3.63, 10.0], [3.58, 9.75]];
const NICHE = [[6.17, RIM], [6.05, 6.62], [5.84, 6.62], [5.77, 6.7], ...VAULT.slice(2)];
alongX([...NORTH, [3.58, DECK], ...VAULT.slice().reverse()], -2.45, 2.45, top, MAT, NY);
both((s) => alongX([...NORTH, [3.58, DECK], ...NICHE.slice().reverse()], s * 2.45, s * 3.5, top, MAT, NY));
const POST = { x0: 3.55, x1: 4.43, south: 4.87, north: 5.88, r: 0.44, end: 4.86 };
both((s) => {
  alongX([...NORTH, [3.58, DECK], [3.58, BRIDGE], [POST.south, BRIDGE], [POST.south, 6.62], [6.05, 6.62], [6.17, RIM]], s * 3.5, s * 4.4, top, MAT, NY);
  alongX([...NORTH, [3.58, DECK], [3.58, STRIP], [5.8, STRIP], [5.87, RIM]], s * 4.4, s * END, top, MAT, NY);
  plan([[POST.x0 + 0.12, POST.south], [POST.x1 - 0.12, POST.south], [POST.x1, POST.south + 0.12], ...bend((POST.x0 + POST.x1) / 2, POST.north - POST.r, POST.r, 0, 180, 12), [POST.x0, POST.south + 0.12]].map(([x, y]) => [s * x, y]), POST.end, 6.62);
});

const scallop = (x, y, way) => [[x, y - 0.32], [x - way * 0.08, y - 0.24], [x - way * 0.135, y - 0.12], [x - way * 0.15, y], [x - way * 0.135, y + 0.12], [x - way * 0.08, y + 0.24], [x, y + 0.32]];
const NOOK = [[1.86, 2.87], [1.78, 2.84], [1.55, 2.82], [1.36, 2.86], [1.25, 3.05], [1.0, 3.12], [0.7, 3.2], [0.35, 3.255], [0, 3.27]];
const FRONT = [[1.86, -2.87], [1.78, -2.85], [1.4, -2.85], [1.3, -2.9], [1.2, -3.06], [0.7, -3.06], [0.35, -2.98], [0, -2.95]];
const mirrored = (points) => [...points, ...points.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
const wide = END;

const MID = 3.3, nook = (edge) => [[edge, MID], ...mirrored(NOOK).filter(([x]) => Math.abs(x) <= edge), [-edge, MID]];
bar(-wide, wide, MID, 3.58, ROOF, DECK);
alongY([[-1.9, BRIDGE], [-1.9, 6.3], [-1.81, 6.09], [-1.6, RIM], [1.6, RIM], [1.81, 6.09], [1.9, 6.3], [1.9, BRIDGE]], MID, 3.58, top, MAT, { cut: true, ...NY });
bar(-3.8, 3.8, MID, 3.58, BRIDGE, ROOF);
plan(nook(1.86), ROOF, DECK);
plan(nook(1.6), RIM, 6.3);
plan(nook(1.78), 6.3, ROOF);
both((s) => {
  bar(s * 1.86, s * 3.8, 2.87, MID, ROOF, DECK);
  bar(s * 3.8, s * wide, 2.98, MID, ROOF, DECK);
  bar(s * 1.78, s * 3.8, 3.08, MID, BRIDGE, ROOF);
  bar(s * 1.78, s * 1.9, 3.08, MID, 6.3, BRIDGE);
  bar(s * 3.8, s * wide, 2.98, 3.58, BRIDGE, ROOF);
  bar(s * 4.4, s * wide, 2.98, 3.58, STRIP, BRIDGE);
});

const HEEL = [[-3.805, 10.95], [-3.908, 7.883], [-3.93, 7.75], [-3.99, 7.62], [-4.1, 7.5], [-4.25, 7.425], [-4.408, SHELF], [-3.805, SHELF]];
const CHEEK = [[4.05, 10.248], [3.967, 7.883], [3.954, 7.785], [3.923, 7.694], [3.876, 7.612], [3.814, 7.54], [3.741, 7.482], [3.658, 7.438], [3.566, 7.41], [3.467, SHELF], [4.05, SHELF]];
const LENS = [0, -5.126, 1.823], BACK = 3.805;
const reach = (y) => Math.sqrt(Math.max(0, LENS[2] ** 2 - (y - LENS[1]) ** 2));
const groove = (y, n = 12) => { const x = reach(y), a = Math.atan2(y - LENS[1], x); return Array.from({ length: n + 1 }, (_, i) => { const t = a + ((Math.PI - 2 * a) * i) / n; return [LENS[2] * Math.cos(t), LENS[1] + LENS[2] * Math.sin(t)]; }); };
const SIDE = 1.42, relief = [[SIDE, -2.86], [1.4, -2.86], [1.3, -2.9], [1.2, -3.08], [0.7, -3.08], [0.35, -2.98], [0, -2.95], [-0.35, -2.98], [-0.7, -3.08], [-1.2, -3.08], [-1.3, -2.9], [-1.4, -2.86], [-SIDE, -2.86]];
const middle = (edge, back) => [...edge, [-SIDE, back], ...groove(back).reverse(), [SIDE, back]];
plan(middle(mirrored(FRONT).filter(([x]) => Math.abs(x) < SIDE), -3.5), 10.9, DECK);
plan(middle(mirrored(FRONT).filter(([x]) => Math.abs(x) < SIDE), -BACK), ROOF, 10.9);
plan(middle(relief, -BACK), SHELF, ROOF);
both((s) => {
  bar(s * SIDE, s * 3.8, -3.5, -2.87, 10.9, DECK);
  bar(s * SIDE, s * 3.8, -BACK, -2.87, ROOF, 10.9);
  bar(s * SIDE, s * 3.8, -BACK, -3.08, SHELF, ROOF);
  bar(s * SIDE, s * 1.8, -3.08, -2.86, SHELF, ROOF);
  bar(s * 3.8, s * 4.05, -3.5, -2.98, 10.9, DECK);
  bar(s * 3.8, s * 4.05, -BACK, -2.98, SHELF, 10.9);
});
both((s) => {
  alongX([[-3.5, 10.9], [-3.5, DECK], [-3.504, DECK], [-3.564, 11.046], [-3.623, 11.035], [-3.68, 11.018], [-3.734, 10.993], [-3.786, 10.963], [-BACK, 10.94], [-BACK, 10.9]], s * 1.33, s * 4.05, top, MAT, NY);
  alongX(HEEL, s * 1.68, s * 4.05, top, MAT, NY);
  for (const [x0, x1, y] of [[1.42, 1.52, -4.06], [1.52, 1.68, -4.257]]) alongX(trim(HEEL, ([v]) => v - y), s * x0, s * x1, top, MAT, NY);
  for (const [z0, z1, y0, y1] of [[SHELF, 7.883, -5.98, -4.408], [7.883, 8.7, -5.41, -3.908], [8.7, 9.5, -4.85, -3.88], [9.5, 10.248, -4.33, -3.85]]) bands(CHEEK.map(([x, z]) => [s * x, z]), [z0, z1], (piece) => alongY(piece, y0, y1, top, MAT, NY));
  alongX([[-2.98, RIM], [-2.98, DECK], ...SOUTH.slice().reverse()], s * 4.05, s * END, top, MAT, NY);
});

const LOW = 6.5, slot = { y0: -5.66, y1: -4.6, x: 1.78 };
alongX([[-6.95, RIM], [slot.y0, RIM], [slot.y0 - 0.2, LOW], [-6.95, LOW]], -1.7, 1.7, top, MAT, NY);
alongX([[-3.08, RIM], [slot.y1, RIM], [slot.y1 + 0.2, LOW], [-3.08, LOW]], -1.7, 1.7, top, MAT, NY);
both((s) => {
  bar(s * 1.7, s * 4.05, -6.95, slot.y0, RIM, LOW);
  bar(s * 1.7, s * 4.05, slot.y1, -3.08, RIM, LOW);
  bar(s * slot.x, s * 4.05, slot.y0, slot.y1, RIM, LOW);
  bar(s * 3.8, s * 4.05, -3.08, -2.98, RIM, LOW);
});
alongX([[-7.3, RIM], [-6.95, LOW], [-6.95, RIM]], -4.05, 4.05, top, MAT, NY);
const back = LENS[1] + LENS[2], round = Array.from({ length: 41 }, (_, i) => { const t = -0.61 + (i / 40) * (Math.PI + 1.22); return [LENS[2] * Math.cos(t), LENS[1] + LENS[2] * Math.sin(t)]; }).filter(([, y]) => y > -6.05);
bar(-LENS[2], LENS[2], back, -3.08, LOW, SHELF);
both((s) => {
  bar(s * LENS[2], s * 4.05, -6.06, -3.08, LOW, SHELF);
  bar(s * 3.8, s * 4.05, -3.08, -2.98, LOW, SHELF);
  plan([[s * LENS[2], back], [0, back], ...round.filter(([x]) => x > 0.01).reverse().map(([x, y]) => [s * x, y]), [s * 1.566, -6.06], [s * LENS[2], -6.06]], LOW, SHELF);
});
const LEDGE = [[-6.06, LOW], [-6.06, SHELF], [-6.2, 7.385], [-6.33, 7.33], [-6.42, 7.25], [-6.469, 7.187], [-6.95, LOW]];
both((s) => {
  alongX(LEDGE, s * 1.566, s * 4.05, top, MAT, NY);
  for (const [x0, x1, y] of [[1.0, 1.2, -6.58], [1.2, 1.4, -6.405], [1.4, 1.566, -6.18]]) alongX(trim(LEDGE, ([v]) => y - v), s * x0, s * x1, top, MAT, NY);
});

both((s) => {
  const side = EAST.map(([x, z]) => [s * x, z]);
  alongY([...side, [s * 3.8, DECK], [s * 3.8, ROOF], [s * 4.81, ROOF], [s * 5.2, 8.85], [s * 5.2, 6.5], [s * 5.42, 6.05], [s * 5.42, RIM]], -1.72, 1.72, top, MAT, NY);
  both((t) => alongY([...side, [s * 3.8, DECK], [s * 3.8, 9.6], [s * 5.02, 9.6], [s * 5.2, 8.85], [s * 5.2, 6.5], [s * 5.42, 6.05], [s * 5.42, RIM]], t * 1.72, t * 2.1, top, MAT, NY));
  alongY([...side, [s * 3.8, DECK], [s * 3.8, 6.45], [s * 5.0, 6.45], [s * 5.1, RIM]], 2.1, 2.42, top, MAT, NY);
  alongY([...side, [s * 3.8, DECK], [s * 3.8, BRIDGE], [s * 4.4, BRIDGE], [s * 4.4, RIM]], 2.42, 2.98, top, MAT, NY);
  alongY([...side, [s * 3.8, DECK], [s * 3.8, RIM]], -2.98, -2.1, top, MAT, NY);
  both((t) => plan([scallop(s * 3.8, t * 2.31, s)], ROOF, DECK));
});

const LIP = [[7.3, RIM], [6.822, 7.1], [6.74, 7.24], [6.62, 7.34], [6.48, 7.39], [6.36, SHELF]];
const LATCH = { x0: 4.96, x1: 5.95, y0: 2.98, y1: 6.05 }, TURN = { n: 6.05, s: 5.5 };
both((s) => {
  const lipE = LIP.map(([x, z]) => [s * x, z]);
  both((t) => {
    const stop = t > 0 ? TURN.n : TURN.s;
    alongY([...lipE, [s * 6.35, SHELF], [s * 6.35, RIM]], t * LATCH.y0, t * stop, top, MAT, NY);
    bar(s * LATCH.x1, s * 6.35, t * LATCH.y0, t * 4.15, RIM, SHELF);
    bar(s * LATCH.x1, s * 6.35, t * 4.95, t * stop, RIM, SHELF);
  });
  alongX([[6.05, RIM], [7.3, RIM], [6.999, 7.04], [6.93, 7.18], [6.82, 7.3], [6.68, 7.38], [6.52, SHELF], [6.05, SHELF]], s * END, s * LATCH.x1, top, MAT, NY);
  alongX([[-6.05, RIM], [-7.3, RIM], [-6.469, 7.187], [-6.42, 7.25], [-6.33, 7.33], [-6.2, 7.385], [-6.05, SHELF]], s * END, s * LATCH.x1, top, MAT, NY);
});
both((s) => {
  alongX([[LATCH.y0, RIM], [LATCH.y0, 9], [LATCH.y1, 9], [LATCH.y1, RIM]], s * END, s * 4.92, top, MAT, NY);
  alongX([[-LATCH.y0, RIM], [-LATCH.y0, 9], [-5.2, 9], [-LATCH.y1, 7.79], [-LATCH.y1, RIM]], s * END, s * 4.92, top, MAT, NY);
});

const LEVELS = [RIM, 6.27, 6.54, 6.81, 7.08, 7.26, SHELF], EDGES = { e: LIP.map(([x, z]) => [z, x]), n: [[RIM, 7.3], [7.04, 6.999], [7.18, 6.93], [7.3, 6.82], [7.38, 6.68], [SHELF, 6.52]], s: [[RIM, 7.3], [7.187, 6.469], [7.25, 6.42], [7.33, 6.33], [7.385, 6.2], [SHELF, 6.06]] };
both((s) => both((t) => {
  const stop = t > 0 ? TURN.n : TURN.s;
  for (let i = 0; i + 1 < LEVELS.length; i++) {
    const z = (LEVELS[i] + LEVELS[i + 1]) / 2, ex = lerp(EDGES.e, z), ey = lerp(t > 0 ? EDGES.n : EDGES.s, z), r = Math.min(0.93, ex - LATCH.x1 - 0.02, ey - stop - 0.02);
    flat([[LATCH.x1, stop], [ex, stop], ...bend(ex - r, ey - r, r, 0, 90, 8), [LATCH.x1, ey]].map(([x, y]) => [s * x, t * y]), LEVELS[i], LEVELS[i + 1], top, MAT, NY);
  }
}));

const ARM = [[7.3, RIM], [7.18, 5.92], [7.05, 5.8], [6.96, 5.62], [6.92, 5.45], [6.92, 2.94], [6.51, 1.8], [6.38, 1.44], [6.18, 1.44], [5.98, 2.0], [5.72, 2.62], [5.48, 3.3], [5.4, 3.62], [5.38, 3.97], [5.95, 3.97], [5.95, RIM]];
both((s) => both((t) => hull({
  side: { shape: ARM.map(([x, z]) => [s * x, z]), lo: Math.min(t * 2.7, t * 6.4), hi: Math.max(t * 2.7, t * 6.4) },
  front: { shape: [[3.4, 7], [3.4, 1.94], [3.55, 1.58], [3.9, 1.2], [5.45, 1.2], [5.7, 3.43], [5.7, 7]].map(([y, z]) => [t * y, z]), lo: Math.min(s * 4.7, s * 8.1), hi: Math.max(s * 4.7, s * 8.1) },
}, top, MAT, NY)));

alongX([[-3.47, RIM], [-3.62, 5.42], [-4.02, 5.42], [-4.02, 5.88], [-4.14, RIM]], -4.45, 4.45, top, MAT, NY);
both((s) => {
  rod(s * 2.95, -5.55, 5.07, RIM, 0.48, top, MAT, NY);
  bar(s * 2.72, s * 3.18, -5.08, -4.14, 5.2, RIM);
  bar(s * 1.4, s * 1.78, -3.08, -2.86, RIM, SHELF);
});

for (const loops of marking.logo) plan(loops, DECK, 11.15);
plan(marking.anode, SHELF, 7.5);
rod(2.4, -5.8, SHELF, 7.6, 0.4, top, MAT, NY);

