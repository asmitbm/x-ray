import { readFileSync } from "node:fs";
import * as p from "../../kit/parts.mjs";
import { gear, loopOf, loopsOf, moved, polar, round, shaper, spiral, turnedLoop, windows } from "./shapes.mjs";

const DATA = () => JSON.parse(readFileSync(new URL("./movement.json", import.meta.url), "utf8"));

export const AXIS = { centre: [0, 0], fourth: [-6.58, -0.03], third: [-3.764, -1.875], escape: [-6.56, 3.24], pallet: [-4.36, 5.23], balance: [-1.96, 7.4], barrel: [2.9, -6.02], crownWheel: [7.49, 0.13], minute: [6.6, 0.03], hour: [0, -6.4], between: [3.23, 1.89], coupling: [-3.22, -4.03], minuteWheel: [2.06, 2.97], settingA: [6.64, 0.08], settingB: [5.61, 1.91] };
export const TEETH = { barrel: 86, centre: 75, third: 72, fourth: 84, escape: 15, centrePinion: 12, thirdPinion: 10, fourthPinion: 9, escapePinion: 7, driving: 80, coupling: 60, runner: 160, minute: 30, between: 20, cannon: 12, minuteWheel: 36, minutePinion: 12, hourWheel: 48, setting: 14, ratchet: 60, crownWheel: 44, hourRunner: 72, hourDrive: 43 };
export const Z = { dial0: 0, plate1: -0.77, plate0: -2.56, seam: -2.58, bridge0: -4.31, top: -6.87, stem: -2.55, centre: -3.72, third: -3.3, fourth: -2.78, escape: -2.15, runner: -5.38, minute: -5.13, hammer: -5.92, hourRunner: -0.42 };

const S = { s2033: { head: 0.8, high: 0.62, shank: 0.46, length: 2.05 }, s2544: { head: 0.97, high: 0.36, shank: 0.36, length: 1.05, tip: 0.35 }, s2545: { head: 0.97, high: 0.36, shank: 0.46, length: 1.15, tip: 0.45 }, s2548: { head: 0.86, high: 0.62, shank: 0.36, length: 1.3, tip: 0.35 }, s2549: { head: 0.8, high: 0.36, shank: 0.38, length: 1.25 }, s2354: { head: 0.92, high: 0.42, shank: 0.34, length: 0.95, tip: 0.35 }, s2355: { head: 0.8, high: 0.42, shank: 0.36, length: 1.2 }, s2553: { head: 1.03, high: 0.4, shank: 0.5, length: 1.7 }, s2237: { head: 0.55, high: 0.32, shank: 0.2, length: 0.6 }, s2352: { head: 0.66, high: 0.4, shank: 0.36, length: 1.1, tip: 0.35 }, s2351: { head: 0.7, high: 0.42, shank: 0.36, length: 1.15 }, s2353: { head: 0.92, high: 0.36, shank: 0.34, length: 0.72, tip: 0.3 }, s2504: { head: 0.55, high: 0.3, shank: 0.36, length: 0.62, tip: 0.2 }, s2350: { head: 0.78, high: 0.4, shank: 0.34, length: 1.0 }, s2357: { head: 0.92, high: 0.34, shank: 0.32, length: 0.9 }, s2224: { head: 0.62, high: 0.42, shank: 0.33, length: 0.7 }, s2243: { head: 0.55, high: 0.4, shank: 0.33, length: 0.72 }, s2372: { head: 0.53, high: 0.34, shank: 0.33, length: 0.95 }, s2346: { head: 0.8, high: 0.7, shank: 0.3, length: 0.8, tip: 0.3 }, s2417: { head: 0.62, high: 0.62, shank: 0.3, length: 0.55 }, s2510: { head: 0.6, high: 0.32, shank: 0.32, length: 0.7 } };

export function buildMovement(M, part, asm, D = DATA(), STATE = { chrono: 0 }) {
  const t = shaper(M, D.fit), { slab, host, rod, sleeve, turn, steps, teeth, wheel, pinion, screw, jewel, ribbon, leaf, finish, add } = t;
  const layer = (name, a, b, material, ref) => host(name, D[name] ?? [], a, b, material, ref);
  const flat = (name, a, b, material, ref, shift, outer) => host(name, D[name] ? [loopsOf(outer ? D[name].slice(0, outer) : D[name]).map((l) => (shift ? moved(l, shift) : l))] : [], a, b, material, ref);
  const at = (name) => AXIS[name];
  const B0 = Z.bridge0;

  const plate = part("plate-1000", "1000 Mainplate: 27 mm of rhodium-plated brass, sunk for every wheel, with its jewels", "brass", asm.plate);
  const footScrews = part("dial-screws-2372", "2372 Dial-foot screws: two, in from the edge of the plate", "steel", asm.plate);
  const pushPieces = part("push-pieces", "093ST Push pieces: two short plungers in the edge of the plate, they pass each push on to its lever", "steel", asm.plate);
  const sliding = part("sliding-pinion-1107", "1107 Sliding pinion: moves along the stem's square to set the hands", "steel", asm.plate);
  const winding = part("winding-pinion-1108", "1108 Winding pinion: turns the crown wheel", "steel", asm.plate);

  layer("plate_front", Z.plate1, -1.2, "brass", plate);
  layer("plate_core", -1.2, -1.72, "brass", plate);
  layer("plate_rear", -1.72, Z.plate0, "brass", plate);
  for (const [name, a, b] of [["back_balance", -1.72, -2.22], ["back_fourth", -1.72, -2.4], ["back_third", -1.72, -2.28], ["back_centre", -1.72, -2.1], ["back_a132", -1.72, -2.3], ["back_a139", -1.72, -2.3], ["back_rim135", -1.72, -2.4], ["back_rim136", -1.72, -2.4]]) host(name, D.lands?.[name] ?? [], a, b, "brass", plate);
  for (const [name, a, b] of [["dial_land67", -0.95, -1.2], ["dial_land68", -0.95, -1.2]]) host(name, D.lands?.[name] ?? [], a, b, "brass", plate);
    for (const [n, r, a, b] of [["escape", 0.69, -1.32, -1.68], ["fourth", 0.69, -1.32, -1.68], ["third", 0.69, -1.32, -1.68], ["pallet", 0.49, -1.32, -1.68]]) jewel(...at(n), a, b, r, n === "fourth" ? 0.14 : 0.08, plate);
  sleeve(0, 0, -1.3, -2.1, 0.64, 0.545, "brass", plate);
  const taps = Object.values(D.screws_dial);
  for (const [x, y, r] of D.bushes_dial.filter(([x, y]) => !["530", "467", "567", "569", "583"].some((n) => Math.hypot(D.posts_dial[n][0] - x, D.posts_dial[n][1] - y) < 0.4))) { const screwed = taps.some((q) => Math.hypot(q[0] - x, q[1] - y) < 0.4), near = taps.find((q) => Math.hypot(q[0] - x, q[1] - y) < 0.4) ?? [x, y]; sleeve(near[0], near[1], Z.plate1, -1.72, screwed ? Math.max(0.56, r) : Math.max(0.3, r - 0.06), screwed ? 0.38 : Math.max(0.12, r - 0.24), "steel", plate); }
  for (const n of ["530", "467"]) { const [x, y, r] = D.posts_dial[n]; rod(x, y, Z.plate1, -1.9, r * 0.92, "steel", plate); }
  rod(...at("minuteWheel"), -0.42, -1.72, 0.3, "steel", plate);
  rod(...at("settingB"), -0.86, -1.72, 0.32, "steel", plate);
  rod(...at("settingA"), -0.86, -1.72, 0.36, "steel", plate);
  for (const [foot, side] of [[[7.34, 8.25], 1], [[-10.12, -4.42], 1]]) {
    const r = Math.hypot(...foot), u = [foot[0] / r, foot[1] / r, 0];
    add(p.cyl([u[0] * 12.95, u[1] * 12.95, -1.5], u, 0.5, 0.34 * side, "steel"), footScrews);
    add(p.cyl([u[0] * 12.14, u[1] * 12.14, -1.5], u, 0.3, 1.32, "steel"), footScrews);
    add(p.box([u[0] * 13.05, u[1] * 13.05, -1.5], [0.12, 0.92, 0.16], "steel", { u, v: [-u[1], u[0], 0], density: -1 }), footScrews);
  }

  const crossGear = (x0, x1, root, tip, count, ref) => { const mid = (x0 + x1) / 2, pitch = (2 * Math.PI * root) / count; add(p.tube([mid, 0, Z.stem], "x", root, 0.52, x1 - x0, "steel"), ref); add(p.array("x", count, [p.box([mid, 0, Z.stem + (root + tip) / 2], [x1 - x0, pitch * 0.5, tip - root], "steel")], "steel", { at: [mid, 0, Z.stem] }), ref); };
  crossGear(10.45, 11.24, 0.86, 1.16, 14, winding);
  crossGear(10.2, 10.45, 0.56, 0.76, 10, winding);
  crossGear(9.95, 10.2, 0.56, 0.76, 10, sliding);
  crossGear(7.3, 7.75, 0.58, 0.77, 12, sliding);
  for (const [a, b, r] of [[7.75, 8.58, 0.77], [8.58, 9.25, 0.57], [9.25, 9.95, 0.77]]) add(p.tube([(a + b) / 2, 0, Z.stem], "x", r, 0.52, b - a, "steel"), sliding);

  const barrel = part("barrel-1200", "1200 Barrel: the toothed drum, 86 teeth, and its lid", "brass", asm.train);
  const barrelArbor = part("barrel-arbor-1204", "1204 Barrel arbor: the hub the mainspring winds round", "steel", asm.train);
  const mainspring = part("mainspring-1208", "1208 Mainspring: half wound, 48 hours when full", "steel", asm.train);
  const hourDrive = part("hour-drive-1791", "1791 and 1792 Hour-counter drive: a pinion under a clover spring on the barrel", "brass", asm.train);
  const centre = part("centre-wheel-1224", "1224 Centre wheel: 75 teeth, on a hollow arbor", "brass", asm.train);
  const third = part("third-wheel-1240", "1240 Third wheel: 72 teeth", "brass", asm.train);
  const fourth = part("fourth-wheel-1243", "1243 Fourth wheel: one turn a minute, its arbor carries the small seconds", "brass", asm.train);
  const escape = part("escape-wheel-1305", "1305 Escape wheel: fifteen club teeth", "steel", asm.train);

  const [bx, by] = at("barrel");
  turn(bx, by, [[-1.33, 0.62], [-1.33, 5.35], [-1.42, 5.5], [-2.7, 5.5], [-2.7, 5.62], [-3.02, 5.62], [-3.02, 5.28], [-1.53, 5.28], [-1.53, 0.62]], "brass", barrel);
  teeth(bx, by, -2.7, -3.02, 5.62, 5.97, TEETH.barrel, "brass", barrel, 1.2);
  turn(bx, by, [[-2.82, 0.6], [-2.82, 5.1], [-3.08, 5.1], [-3.08, 1.3], [-2.98, 0.6]], "brass", barrel);
  steps(bx, by, [[-0.36, -1.33, 0.45], [-1.33, -1.54, 0.6], [-1.54, -2.76, 1.32], [-2.76, -3.1, 0.58], [-3.56, -4.22, 0.37]], "steel", barrelArbor);
  add(p.box([bx, by, -3.33], [0.58, 0.58, 0.46], "steel", { u: [Math.SQRT1_2, Math.SQRT1_2, 0], v: [-Math.SQRT1_2, Math.SQRT1_2, 0] }), barrelArbor);
  leaf(spiral(bx, by, [[1.38, 2.42, 5.6], [2.42, 4.3, 2.1], [4.3, 5.2, 5.8]], 40), -2.12, 1.18, 0.115, "steel", mainspring);
  slab([p.squircle(6.0, 5.2, 1.5, bx, by, { n: 3 }), ...[0, 1, 2, 3].map((q) => { const [ox, oy] = polar(1.68, 45 + q * 90); return round(bx + ox, by + oy * 0.86, 0.86); }), round(bx, by, 0.5)], -1.2, -1.31, "steel", hourDrive);
  steps(bx, by, [[-0.72, -1.2, 0.72, 0.47]], "brass", hourDrive);
  pinion(bx, by, -0.34, -0.72, { root: 0.9, tip: 1.03, count: TEETH.hourDrive, bore: 0.47 }, "brass", hourDrive);
  
  const wheelWindows = (name, dx = 0, dy = 0) => loopsOf(D[name].slice(1).filter((a) => a.p)).map((l) => moved(l, [dx, dy]));
  wheel(0, 0, Z.centre - 0.17, Z.centre + 0.17, { root: 3.42, tip: 3.72, count: TEETH.centre, holes: wheelWindows("centre_body"), bore: 0.5 }, "brass", centre);
  pinion(0, 0, -3.54, -2.62, { root: 0.6, tip: 0.86, count: TEETH.centrePinion, bore: 0.31 }, "steel", centre);
  steps(0, 0, [[-4.1, -3.89, 0.5, 0.31], [-3.89, -3.54, 0.5, 0.31], [-2.62, -2.28, 0.55, 0.31], [-2.28, -1.66, 0.52, 0.31], [-1.66, -0.9, 0.42, 0.31], [-0.9, 1.25, 0.38, 0.31]], "steel", centre);
  wheel(...at("third"), Z.third - 0.15, Z.third + 0.15, { root: 2.76, tip: 3.03, count: TEETH.third, holes: windows(...at("third"), 0.86, 2.3, 5, 0.32, 0.9), bore: 0.2, phase: 2.5 }, "brass", third);
  pinion(...at("third"), -3.95, -3.45, { root: 0.4, tip: 0.66, count: TEETH.thirdPinion }, "steel", third);
  steps(...at("third"), [[-4.22, -3.95, 0.12], [-3.45, -3.15, 0.2], [-3.15, -1.72, 0.28], [-1.72, -1.36, 0.12]], "steel", third);
  wheel(...at("fourth"), Z.fourth - 0.15, Z.fourth + 0.15, { root: 2.8, tip: 3.05, count: TEETH.fourth, holes: windows(...at("fourth"), 0.84, 2.36, 5, 0.3, 0.2), bore: 0.2 }, "brass", fourth);
  pinion(...at("fourth"), -3.62, -2.94, { root: 0.3, tip: 0.5, count: TEETH.fourthPinion }, "steel", fourth);
  steps(...at("fourth"), [[-5.6, -4.2, 0.17], [-4.2, -3.62, 0.26], [-2.94, -2.63, 0.2], [-2.63, -1.7, 0.28], [-1.7, 1.12, 0.13]], "steel", fourth);
  slab(loopsOf(D.escape_body).map((l) => turnedLoop(moved(l, [-0.11, 0.014]), at("escape"), 3.2)), Z.escape - 0.085, Z.escape + 0.085, "steel", escape);
  pinion(...at("escape"), -3.38, -2.24, { root: 0.2, tip: 0.36, count: TEETH.escapePinion }, "steel", escape);
  steps(...at("escape"), [[-3.92, -3.38, 0.1], [-2.24, -1.72, 0.14], [-1.72, -1.38, 0.08]], "steel", escape);

  const bridge = part("bridge-1002", "1002 Barrel and train bridge: the three-quarter plate, hollow underneath for the wheels", "brass", asm.bridges);
  const ratchet = part("ratchet-1100", "1100 Ratchet wheel: winds the mainspring, under the bridge", "steel", asm.bridges);
  const crownWheel = part("crown-wheel-1101", "1101 and 1102 Crown wheel and its core: pass the turn of the crown on to the ratchet", "steel", asm.bridges);
  const click = part("click-1104", "1104 and 1105 Click and its hairpin spring: keep the ratchet from turning back", "steel", asm.bridges);
  const escBridge = part("bridge-1004", "1004 Escape-wheel bridge", "brass", asm.bridges);
  const palBridge = part("bridge-1005", "1005 Pallet bridge", "brass", asm.bridges);
  const fork = part("pallet-fork-1316", "1316 Pallet fork: its two ruby pallets stop and release the escape wheel", "steel", asm.bridges);
  const cock = part("balance-cock-1030", "1030 Balance cock", "brass", asm.bridges);
  const balance = part("balance-1327", "1327 Balance: 10.4 mm across, 21,600 beats an hour, with staff and roller", "brass", asm.bridges);
  const hairspring = part("hairspring", "Hairspring: thirteen coils, pinned at the stud", "steel", asm.bridges);
  const index = part("index-1332", "1331, 1332 and 1363 Regulator: with its pointer and the stud holder", "steel", asm.bridges);
  const shock = part("shock-1347", "1346 and 1347 Incabloc shock settings: one at each end of the balance staff", "brass", asm.bridges);
  const bridgeScrews = part("bridge-screws", "Bridge screws: 2033, 2224, 2237, 2345, 2417, 2510 and the two casing screws 2553", "steel", asm.bridges);

  layer("bridge_low", Z.seam, -3.3, "brass", bridge);
  layer("bridge_mid", -3.3, -3.92, "brass", bridge);
  layer("bridge_roof", -3.92, B0, "brass", bridge);
  sleeve(0, 0, -3.94, B0, 0.62, 0.52, "brass", bridge);
  jewel(...at("fourth"), -3.96, -4.26, 0.54, 0.18, bridge);
  jewel(...at("third"), -3.96, -4.26, 0.54, 0.13, bridge);
  sleeve(4.36, -2.23, -3.95, B0, 0.22, 0.09, "copper", bridge);
  for (const [n, h] of [["205", 0.24], ["208", 0.84], ["211", 0.1], ["219", 0.1], ["324", 1.42], ["262", 0.44]]) { const [x, y] = D.posts_back[n]; sleeve(x, y, B0 + 0.35, B0 - h, n === "324" ? 0.34 : 0.62, n === "324" ? 0.1 : 0.47, "steel", bridge); }
  { const [x, y] = D.posts_back["215"]; sleeve(x, y, B0 + 0.35, -4.95, 0.6, 0.36, "steel", bridge); sleeve(x, y, -4.72, -4.82, 1.1, 0.6, "steel", bridge); }
  { const [x, y] = D.posts_back["334"]; sleeve(x, y, B0 + 0.35, -4.4, 0.6, 0.38, "steel", bridge); }

  sleeve(bx, by, -3.2, -3.52, 4.1, 0.36, "steel", ratchet);
  teeth(bx, by, -3.2, -3.52, 4.1, 4.44, TEETH.ratchet, "steel", ratchet, 3, 0.46);
  const [cx, cy] = at("crownWheel");
  sleeve(cx, cy, -3.2, -3.52, 2.98, 2.06, "steel", crownWheel);
  teeth(cx, cy, -3.2, -3.52, 2.98, 3.34, TEETH.crownWheel, "steel", crownWheel, 2.2, 0.48);
  slab([round(cx, cy, 2.04, 60), round(cx + 0.04, cy - 1.1, 0.26), round(cx - 0.02, cy + 1.09, 0.26), round(cx, cy, 0.33), round(cx - 1.05, cy, 0.42), round(cx + 1.04, cy, 0.32)], -3.34, -3.91, "steel", crownWheel);
  const clickAt = [D.click1104[1]?.c?.[0] ?? -0.85, D.click1104[1]?.c?.[1] ?? -9.0];
  flat("click1104", -3.3, -3.52, "steel", click);
  flat("clickspring1105", -3.32, -3.5, "steel", click);

  layer("esc_roof", -3.7, B0, "brass", escBridge);
  layer("esc_foot", Z.plate0, -3.7, "brass", escBridge);
  jewel(...at("escape"), -3.72, -4.02, 0.6, 0.11, escBridge);
  flat("pal1005", -2.24, -2.6, "brass", palBridge);
  jewel(...at("pallet"), -2.3, -2.58, 0.43, 0.08, palBridge);
  for (const [x, y] of [[-1.74, 3.97], [-5.01, 9.05]]) rod(x, y, -1.4, -2.66, 0.41, "steel", palBridge);
  const forkLoop = loopOf(D.fork1316[0]);
  slab([forkLoop], Z.escape - 0.09, Z.escape + 0.09, "steel", fork);
  steps(...at("pallet"), [[-2.56, -2.24, 0.09], [-2.24, -2.06, 0.18], [-2.06, -1.4, 0.09]], "steel", fork);
  add(p.box([-5.795, 5.868, Z.escape], [0.24, 0.935, 0.3], "ruby"), fork);
  add(p.box([-3.688, 3.745, Z.escape], [0.95, 0.225, 0.3], "ruby", { u: [0.916, 0.401, 0], v: [-0.401, 0.916, 0] }), fork);

  const [wx, wy] = at("balance"), turnTo = [wx + 1.84, wy - 7.28], onIndex = [wx + 1.89, wy - 7.309];
  layer("cock_roof", -3.62, B0, "brass", cock);
  layer("cock_foot", Z.plate0, -3.62, "brass", cock);
  sleeve(wx, wy, -2.8, -3.28, 5.18, 4.72, "brass", balance);
  slab([...loopsOf(D.balance_body.slice(0, 1)).map((l) => turnedLoop(moved(l, turnTo), [wx, wy], -19.8)), round(wx, wy, 0.36)], -2.95, -3.1, "brass", balance);
  steps(wx, wy, [[-4.5, -4.3, 0.06], [-4.3, -3.4, 0.12], [-3.4, -3.1, 0.24], [-3.1, -2.95, 0.36], [-2.95, -2.4, 0.22], [-2.05, -1.5, 0.12], [-1.5, -1.28, 0.06]], "steel", balance);
  slab([round(wx, wy, 1.16), round(wx, wy, 0.12)], -2.3, -2.44, "steel", balance);
  sleeve(wx, wy, -2.05, -2.3, 0.5, 0.12, "steel", balance);
  { const [ox, oy] = [at("pallet")[0] - wx, at("pallet")[1] - wy], l = Math.hypot(ox, oy); rod(wx + (ox / l) * 0.82, wy + (oy / l) * 0.82, -2.02, -2.42, 0.13, "ruby", balance); }
  leaf(spiral(wx, wy, [[0.55, 2.72, 12.6]], 34, 1.2), -3.38, 0.13, 0.04, "steel", hairspring);
  sleeve(wx, wy, -3.3, -3.46, 0.52, 0.24, "brass", hairspring);
  ribbon([[wx + 2.72 * Math.cos(1.2 + 12.6 * 2 * Math.PI), wy + 2.72 * Math.sin(1.2 + 12.6 * 2 * Math.PI)], [-3.6, 9.6], [-3.0, 9.92]], -3.38, 0.13, 0.04, "steel", hairspring);
  rod(-3.0, 9.92, -3.24, -4.62, 0.24, "steel", hairspring);
  flat("index1332", -4.68, -4.86, "steel", index, onIndex);
  flat("index1331", -4.5, -4.68, "steel", index, onIndex);
  flat("stud1363", B0, -4.5, "steel", index, onIndex, 1);
  add(p.cyl([-2.3, 10.75, -4.42], [0.66, 0.75, 0], 0.17, 1.2, "steel"), index);
  add(p.box([-1.93, 11.17, -4.42], [0.12, 0.34, 0.09], "steel", { u: [0.66, 0.75, 0], v: [-0.75, 0.66, 0], density: -1 }), index);
  for (const [x, y] of [[-4.95, 6.89], [-5.55, 6.79]]) rod(x, y, -3.3, -4.72, 0.13, "brass", index);
  screw(1.0, 9.15, -4.72, 1, { head: 0.42, high: 0.26, shank: 0.2, length: 0.5, spin: 40 }, index);
  turn(wx, wy, [[-3.66, 0.72], [-3.66, 1.4], [-4.86, 1.4], [-4.86, 1.02], [-4.4, 0.98], [-4.12, 0.6], [-3.9, 0.6]], "brass", shock);
  jewel(wx, wy, -4.14, -4.34, 0.56, 0.07, shock);
  rod(wx, wy, -4.42, -4.62, 0.62, "ruby", shock);
  add(p.wire([[0.95, 0.35], [0.5, 0.5], [0.42, 0.95], [-0.42, 0.95], [-0.5, 0.5], [-0.95, 0.35], [-0.95, -0.35], [-0.5, -0.5], [-0.42, -0.95], [0.42, -0.95], [0.5, -0.5], [0.95, -0.35]].map(([x, y]) => [wx + x, wy + y, -4.72]), 0.05, "steel"), shock);
  turn(wx, wy, [[-0.86, 0.66], [-0.86, 1.09], [-1.66, 1.09], [-1.66, 0.42], [-1.42, 0.42], [-1.2, 0.62]], "brass", shock);
  jewel(wx, wy, -1.26, -1.42, 0.42, 0.07, shock);
  rod(wx, wy, -1.0, -1.2, 0.6, "ruby", shock);

  const backScrew = (n, spec, top, to, spin, ref) => { const [x, y, head] = D.screws_back[n], use = S[spec], end = to - (use.tip ?? 0); screw(x, y, top, 1, { ...use, head, length: end - top - use.high, spin }, ref); };
  for (const row of [["440", "s2033", -4.24, -1.6, 142], ["442", "s2033", -4.24, -1.6, 34], ["446", "s2033", -4.24, -1.6, 160], ["249", "s2033", -4.24, -1.6, 57], ["251", "s2033", -4.24, -1.6, 174], ["448", "s2553", -4.72, -3.2, 68], ["465", "s2553", -4.72, -3.2, 128], ["253", "s2352", -4.26, -3.32, 112], ["173", "s2224", -3.02, -1.9, 10], ["175", "s2224", -3.02, -1.9, 48]]) backScrew(...row, bridgeScrews);
  screw(cx, cy, -3.36, -1, { ...S.s2510, high: 0.2, head: 0.33, shank: 0.3, length: 0.6, spin: 30 }, bridgeScrews);
  screw(...clickAt, -3.12, -1, { ...S.s2510, high: 0.18, length: 0.72, spin: 12 }, bridgeScrews);

  const chrono = asm.chrono;
  const driving = part("driving-wheel-1710", "1710 Driving wheel: 80 teeth, pressed on the fourth wheel's arbor", "brass", chrono);
  const coupling = part("coupling-wheel-1712", "1712 Coupling wheel: 60 teeth, joins the train to the chronograph", "brass", chrono);
  const couplingBridge = part("coupling-bridge-1716", "1716 Coupling-wheel bridge", "brass", chrono);
  const yoke = part("coupling-yoke-1724", "1724 Coupling yoke: swings the coupling wheel in and out", "steel", chrono);
  const runner = part("runner-1705", "1705 Chronograph runner: 160 fine teeth, its heart and the long arbor of the centre hand", "brass", chrono);
  const between = part("intermediate-1714", "1714 Intermediate wheel: steps the minute counter once a turn", "brass", chrono);
  const minute = part("minute-runner-1708", "1708 Minute-counter runner: 30 teeth and its heart", "brass", chrono);
  const jumper = part("minute-jumper-1766", "1766 and 1767 Minute jumper and its blade spring", "steel", chrono);
  const chronoBridge = part("chronograph-bridge-1037", "1037 Chronograph bridge: its two jewels carry the runner and the minute counter", "brass", chrono);
  const hammer = part("hammer-1728", "1728 Hammer: strikes both hearts to send the hands to zero", "steel", chrono);
  const hammerSpring = part("hammer-spring-1734", "1734 Hammer spring", "steel", chrono);
  const brake = part("blocking-lever-1726", "1726 Blocking lever: the brake on the runner, moulded in Delrin plastic", "plastic", chrono);
  const brakeSpring = part("blocking-spring-1733", "1733 Blocking-lever spring: a steel hairpin in its slot", "steel", chrono);
  const cams = part("cams-1843", "1843 and 1844 Cams: this chronograph's switch, in place of a column wheel", "steel", chrono);
  const camJumper = part("cam-jumper-1845", "1845 Cam jumper: holds the cams at start or at stop", "steel", chrono);
  const command = part("operating-lever-1720", "1720 Operating lever: carries the push of the start button", "steel", chrono);
  const link = part("connecting-lever-1840", "1840 Connecting lever: passes the push to the cams", "steel", chrono);
  const linkYoke = part("operating-yoke-1841", "1841 Operating-lever yoke", "steel", chrono);
  const linkSpring = part("yoke-spring-1842", "1842 Operating-lever yoke spring", "steel", chrono);
  const lever1774 = part("hour-lever-1774", "1774 Hour-counter operating lever: its foot reaches through to the dial side", "steel", chrono);
  const clutchSpring = part("coupling-spring-1731", "1731 Coupling-yoke spring", "steel", chrono);
  const friction = part("friction-spring-1735", "1735 Friction spring: steadies the runner", "steel", asm.bridges);
  const bolt = part("stem-bolt-1759", "1759 and 1752 Stem bolt and its hairpin spring: cock the hammer", "steel", chrono);
  const eccentrics = part("eccentrics-1701", "1701 and 1702 Eccentrics: set how deep the coupling wheel meshes", "steel", chrono);
  const chronoScrews = part("chronograph-screws", "Chronograph screws: 2033, 2243, 2354, 2355, 2544, 2545, 2548 and 2549", "steel", chrono);

  const [fx, fy] = at("fourth");
  wheel(fx, fy, Z.runner - 0.14, Z.runner + 0.14, { root: 2.79, tip: 3.03, count: TEETH.driving, holes: wheelWindows("driving_body", -0.069, -0.052), bore: 0.5 }, "brass", driving);
  turn(fx, fy, [[-6.3, 0.17], [-6.3, 0.62], [-6.12, 0.76], [-5.52, 0.76], [-5.52, 0.5], [-5.24, 0.5], [-5.24, 0.6], [-4.94, 0.6], [-4.94, 0.17]], "brass", driving);
  const [ux, uy] = at("coupling");
  wheel(ux, uy, Z.runner - 0.12, Z.runner + 0.12, { root: 2.07, tip: 2.3, count: TEETH.coupling, holes: wheelWindows("coupling_body", -0.001, 0.01), bore: 0.2, fat: 0.7 }, "brass", coupling);
  steps(ux, uy, [[-6.36, -5.96, 0.1], [-5.96, -5.5, 0.41], [-5.26, -5.08, 0.41], [-5.08, -4.72, 0.1]], "steel", coupling);
  flat("clutch1716", -5.98, -6.5, "brass", couplingBridge);
  layer("clutch_foot", -4.88, -5.98, "brass", couplingBridge);
  jewel(ux, uy, -6.12, -6.44, 0.5, 0.11, couplingBridge);
  flat("yoke1724", -4.46, -4.88, "steel", yoke);
  const spun = (l) => turnedLoop(l, [0, 0], STATE.chrono);
  slab([round(0, 0, 2.86, 96), ...loopsOf(D.runnerwheel.slice(1)).map(spun), round(0, 0, 0.26)], Z.runner - 0.13, Z.runner + 0.13, "brass", runner);
  add(p.array("z", TEETH.runner, [p.box([2.945, 0, Z.runner], [0.17, 0.062, 0.26], "brass")], "brass"), runner);
  slab([spun(loopOf(D.heart1705[0])), round(0, 0, 0.26)], -5.78, -6.08, "steel", runner);
  slab([...loopsOf(D.runnerdisc).map(spun), round(0, 0, 0.26)], -4.9, -5.16, "steel", runner);
  for (const c of [[-1.18, -0.12], [0.98, -1.12]]) { const [x, y] = spun([c])[0]; rod(x, y, -5.16, -5.25, 0.24, "steel", runner); }
  steps(0, 0, [[-6.6, -6.22, 0.13], [-6.22, -5.52, 0.26], [-5.52, -0.1, 0.255], [-0.1, 2.68, 0.2]], "steel", runner);
  const [nx, ny] = at("between");
  wheel(nx, ny, -5.2, -4.98, { root: 1.17, tip: 1.54, count: TEETH.between, bore: 0.18 }, "brass", between);
  steps(nx, ny, [[-6.44, -6.2, 0.09], [-6.2, -5.2, 0.18], [-5.2, -4.98, 0.18], [-4.98, -4.42, 0.18], [-4.42, -4.02, 0.09]], "steel", between);
  const [mx, my] = at("minute");
  slab([gear(mx, my, 2.03, 2.49, TEETH.minute, { phase: 6, foot: 0.74, head: 0.2 }), ...loopsOf(D.minutedisc.slice(1)), round(mx, my, 0.2)], Z.minute - 0.19, Z.minute + 0.19, "brass", minute);
  slab([round(mx, my, 1.96, 90), ...loopsOf(D.minutedisc.slice(1)), round(mx, my, 0.2)], -5.34, -5.7, "brass", minute);
  slab([loopOf(D.heart1708[0]), round(mx, my, 0.2)], -5.78, -6.08, "steel", minute);
  steps(mx, my, [[-6.6, -6.22, 0.13], [-6.22, -2.6, 0.2], [-2.6, 1.12, 0.1]], "steel", minute);
  flat("jumper1766", -4.94, -5.3, "steel", jumper);
  { sleeve(8.846, 2.704, -4.86, -5.5, 0.42, 0.28, "brass", jumper); add(p.strip([[8.5, 2.95, -5.6], [6.9, 4.95, -5.66], [5.42, 6.7, -5.6]], "z", 0.34, 0.09, "copper", { smooth: true }), jumper); sleeve(5.127, 7.051, -5.32, -5.88, 0.5, 0.28, "brass", jumper); }

  layer("b1037_roof", -6.26, Z.top, "brass", chronoBridge);
  layer("b1037_foot", B0, -6.26, "brass", chronoBridge);
  for (const [x, y] of [[0, 0], [mx, my]]) jewel(x, y, -6.42, -6.72, 0.55, 0.14, chronoBridge);
  sleeve(nx, ny, -6.3, Z.top, 0.3, 0.1, "copper", chronoBridge);
  for (const [x, y] of [[5.127, 7.051], [8.846, 2.704]]) rod(x, y, -6.84, B0, 0.27, "steel", chronoBridge);

  flat("hammer", Z.hammer + 0.18, Z.hammer - 0.18, "steel", hammer);
  { const [x, y] = D.posts_back["324"]; sleeve(x, y, -5.55, -6.34, 0.62, 0.35, "copper", hammer); }
  flat("hammerspring1734", -4.88, -5.14, "steel", hammerSpring);
  flat("jumper1845", -4.44, -4.86, "steel", camJumper);
  for (const [x, y] of [[-7.95, -6.59], [-7.8, -9.495]]) rod(x, y, B0 + 0.5, -5.15, 0.3, "steel", camJumper);
  flat("brake1726", -5.16, -5.6, "plastic", brake);
  rod(2.92, -4.46, -4.98, -5.72, 0.3, "steel", brake);
  flat("brakespring1733", -4.1, -4.42, "steel", brakeSpring);
  flat("cam1843", -4.46, -4.9, "steel", cams);
  flat("cam1844", -4.92, -5.44, "steel", cams);
  rod(1.624, -9.775, -4.46, -5.46, 0.3, "steel", cams);
  rod(-0.39, -7.362, -4.4, -4.96, 0.3, "steel", cams);
  const pushPiece = ([a, b, c, d], cap, reach, ref) => {
    const inner = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], outer = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], l = Math.hypot(outer[0] - inner[0], outer[1] - inner[1]), u = [(outer[0] - inner[0]) / l, (outer[1] - inner[1]) / l, 0], r = Math.hypot(b[0] - c[0], b[1] - c[1]) / 2;
    M.many(p.turned(u, [[-0.55, 0], [-0.55, r * 0.55], [0, r], [reach[0], r], [reach[0], cap], [reach[1], cap], [reach[1], 0]], "steel", { at: [...inner, Z.stem] }), ref);
  };
  flat("command1720", -4.42, -4.86, "steel", command);
  { const [x, y] = D.posts_back["269"]; rod(x, y, -3.24, -4.94, 0.46, "steel", command); screw(x, y, -1.66, -1, { head: 0.42, high: 0.2, shank: 0.26, length: 0.1, spin: 35 }, pushPieces); }
  pushPiece([[11.32, 4.64], [14.19, 6.01], [13.6, 7.25], [10.73, 5.88]], 0.6, [2.42, 3.2], pushPieces);
  flat("link1840", B0 - 0.03, -4.66, "steel", link);
  rod(4.51, -5.7, -4.6, -5.12, 0.26, "steel", link);
  flat("spring1842", -4.36, -4.66, "steel", linkSpring);
  flat("yoke1841", -4.7, -5.08, "steel", linkYoke);
  rod(7.4, -7.46, B0 + 0.3, -5.14, 0.24, "steel", linkSpring);
  flat("lever1774", -5.16, -5.58, "steel", lever1774);
  { const [x, y] = D.posts_dial["596"]; steps(x, y, [[-0.4, -5.6, 0.42]], "steel", lever1774); }
  flat("clutchspring1731", -4.36, -4.68, "steel", clutchSpring);
  rod(-10.95, -5.24, B0 + 0.4, -4.7, 0.24, "steel", clutchSpring);
  flat("friction1735", -4.12, -4.26, "steel", friction);
  flat("boltspring1752", -4.06, -4.36, "steel", bolt);
  flat("bolt1759", -3.95, -6.3, "steel", bolt);
  steps(9.98, -4.14, [[-3.5, -3.95, 0.155]], "steel", bolt);
  rod(-2.0, -7.89, B0 + 0.4, B0, 0.3, "steel", eccentrics);
  add(p.cyl([-2.05, -7.82, -4.63], [0.21, -0.978, 0], 0.32, 1.48, "steel"), eccentrics);
  add(p.box([-2.05, -7.82, -4.9], [1.5, 0.12, 0.14], "steel", { u: [0.21, -0.978, 0], v: [0.978, 0.21, 0], density: -1 }), eccentrics);
  { const [x, y] = D.posts_back["454"]; steps(x, y, [[-3.9, -4.44, 0.42], [-4.44, -4.92, 0.62], [-4.92, -5.4, 0.5]], "steel", eccentrics); add(p.box([x, y, -5.3], [0.96, 0.16, 0.2], "steel", { u: [0.5, 0.866, 0], v: [-0.866, 0.5, 0], density: -1 }), eccentrics); }
  for (const row of [["260", "s2544", -5.97, -3.95, 120], ["271", "s2544", -5.23, -3.2, 116], ["273", "s2544", -5.23, -3.95, 157], ["450", "s2544", -5.45, -3.95, 164], ["343", "s2545", -5.81, -3.95, 92], ["438", "s2354", -6.01, -3.2, 12], ["277", "s2549", -5.06, -3.0, 125], ["336", "s2355", -5.57, -3.2, 112], ["434", "s2548", -5.52, -3.2, 160], ["436", "s2549", -5.05, -3.2, 174], ["444", "s2033", -6.8, -3.4, 136], ["463", "s2243", -6.44, -4.5, 4]]) backScrew(...row, chronoScrews);
  backScrew("246", "s2237", -4.6, -3.95, 8, bridgeScrews);
  { const [x, y, head] = D.screws_back["255"]; screw(x, y, -4.24, 1, { head: head * 0.94, high: 0.4, shank: 0.27, length: 2.78, spin: 110 }, bridgeScrews); }

  const works = asm.dialWorks;
  const support = part("bridge-1776", "1776 Dial-support bridge", "brass", works);
  const hourBridge = part("bridge-1775", "1775 Hour-counter bridge", "brass", works);
  const hourRunner = part("hour-runner-1788", "1788 Hour-counter runner: one turn in twelve hours", "brass", works);
  const hourHammer = part("hour-hammer-1783", "1783 and 1784 Hour hammer and its lever: the reset button sends the hour counter to zero", "steel", works);
  const hourSpring = part("hour-spring-1794", "1794 Hour-hammer spring", "steel", works);
  const stop = part("stop-lever-1750", "1750 Stop lever: holds the hour counter when the chronograph is stopped", "steel", works);
  const stopSpring = part("stop-spring-1793", "1793 Stop-lever spring", "steel", works);
  const relay = part("switch-1779", "1779 Switch: passes the stroke of lever 1774 to the stop lever", "steel", works);
  const hourWheel = part("hour-wheel-1231", "1231 and 1298 Hour wheel and its foil washer: 48 teeth, carries the hour hand", "brass", works);
  const cannon = part("cannon-pinion-1218", "1218 Cannon pinion: carries the minute hand", "steel", works);
  const minuteWheel = part("minute-wheel-1246", "1246 Minute wheel: 36 teeth and a pinion of 12", "brass", works);
  const setting = part("setting-wheels-1113", "1113 Setting wheels: two, between the stem and the minute wheel", "steel", works);
  const settingLever = part("setting-lever-1109", "1109 Setting lever: locks into the stem's groove", "steel", works);
  const yokeLever = part("yoke-1111", "1111 and 1112 Yoke and its hairpin spring: slide the pinion", "steel", works);
  const cover = part("setting-spring-1110", "1110 Setting-lever spring: a cover plate with the two clicks of the crown", "steel", works);
  const dialScrews = part("dial-side-screws", "Dial-side screws: 2350, 2351, 2353, 2357 and 2504", "steel", works);

  flat("dialbridge", -0.02, -0.36, "brass", support);
  flat("dialbridge", -0.36, Z.plate1, "brass", support);
  layer("hour_roof", -0.02, -0.34, "brass", hourBridge);
  layer("hour_low", -0.34, Z.plate1, "brass", hourBridge);
  for (const [n, ref] of [["567", support], ["569", support], ["583", hourBridge]]) { const [x, y, r] = D.posts_dial[n]; rod(x, y, -0.03, -1.6, r * 0.9, "steel", ref); }
  const [hx, hy] = at("hour");
  sleeve(hx, hy, -0.03, -0.33, 0.44, 0.13, "copper", hourBridge);
  slab([round(hx, hy, 1.8, 90), round(hx, hy, 0.12), ...[90, 210, 330].map((a) => { const [x, y] = polar(1.05, a); return round(hx + x, hy + y, 0.3); })], Z.hourRunner - 0.07, Z.hourRunner + 0.07, "brass", hourRunner);
  teeth(hx, hy, Z.hourRunner - 0.07, Z.hourRunner + 0.07, 1.8, 1.97, TEETH.hourRunner, "brass", hourRunner);
  slab([loopOf(D.heart1708[0]).map(([x, y]) => [hx + (x - at("minute")[0]) * 0.82, hy + (y - at("minute")[1]) * 0.82]), round(hx, hy, 0.12)], -0.51, -0.74, "steel", hourRunner);
  steps(hx, hy, [[-1.0, 1.12, 0.12]], "steel", hourRunner);
  flat("hourhammer1783", -0.5, -0.76, "steel", hourHammer);
  { const [x, y] = D.posts_dial["545"]; rod(x, y, -0.06, -1.1, 0.42, "steel", hourHammer); }
  slab([[[9.86, -4.7], [12.0, -5.8], [11.3, -7.16], [9.16, -6.06]]], -0.86, -1.04, "steel", hourHammer);
  rod(10.5, -5.2, -1.04, -1.82, 0.3, "steel", hourHammer);
  pushPiece([[10.16, -5.42], [12.53, -6.48], [13.11, -5.18], [10.74, -4.12]].map((c) => turnedLoop([c], [0, 0], -1.05)[0]), 0.92, [2.76, 3.9], pushPieces);
  flat("spring1794", -0.36, -0.62, "steel", hourSpring);
  flat("stop1750", -0.03, -0.32, "steel", stop);
  for (const n of ["594", "595"]) { const [x, y, r] = D.posts_dial[n]; rod(x, y, -0.02, -0.9, r * 0.9, "steel", stop); }
  flat("spring1793", -0.42, -0.74, "steel", stopSpring);
  flat("switch1779", -0.4, -0.72, "steel", relay);
  { const [x, y] = D.screws_dial["557"]; sleeve(x, y, -0.72, Z.plate1, 0.55, 0.36, "steel", relay); }
  wheel(0, 0, -0.62, -0.36, { root: 2.56, tip: 2.94, count: TEETH.hourWheel, bore: 0.55 }, "brass", hourWheel);
  steps(0, 0, [[-0.36, -0.2, 2.18, 0.55], [-0.2, -0.02, 1.42, 0.55], [-0.02, 1.5, 0.86, 0.55]], "brass", hourWheel);
  turn(0, 0, [[-0.18, 1.46], [-0.02, 2.1], [0.0, 2.1], [-0.12, 1.46]], "brass", hourWheel);
  pinion(0, 0, -1.28, -0.66, { root: 0.56, tip: 0.87, count: TEETH.cannon, bore: 0.44 }, "steel", cannon);
  steps(0, 0, [[-0.66, 2.12, 0.52, 0.39]], "steel", cannon);
  wheel(...at("minuteWheel"), -1.19, -0.97, { root: 2.42, tip: 2.83, count: TEETH.minuteWheel, bore: 0.32, phase: 4 }, "brass", minuteWheel);
  pinion(...at("minuteWheel"), -0.97, -0.38, { root: 0.56, tip: 0.86, count: TEETH.minutePinion, bore: 0.32 }, "steel", minuteWheel);
  for (const [n, ph] of [["settingA", 0], ["settingB", 9]]) pinion(...at(n), -1.5, -0.99, { root: 0.8, tip: 1.25, count: TEETH.setting, bore: 0.38, phase: ph }, "steel", setting);
  flat("setting1109", -0.97, -1.19, "steel", settingLever);
  { rod(11.92, 0.36, -1.19, -2.2, 0.22, "steel", settingLever); rod(10.45, 3.7, -0.7, -0.97, 0.22, "steel", settingLever); }
  flat("yoke1111", -0.97, -1.19, "steel", yokeLever);
  flat("yokespring1112", -0.98, -1.18, "steel", yokeLever);
  flat("cover1110", Z.plate1, -0.95, "steel", cover);
  for (const [n, spec, top, to, spin] of [["498", "s2504", -0.46, -1.7, 176], ["500", "s2504", -0.46, -1.7, 144], ["553", "s2353", -0.08, -1.5, 16], ["555", "s2353", -0.03, -1.6, 20], ["557", "s2353", -0.1, -1.7, 140], ["571", "s2351", -0.06, -1.6, 40], ["573", "s2350", -0.1, -1.6, 4], ["575", "s2351", -0.06, -1.6, 151], ["580", "s2351", -0.06, -1.6, 127], ["588", "s2351", -0.06, -1.6, 170], ["592", "s2357", -0.03, -1.6, 40]]) { const [x, y, head] = D.screws_dial[n], use = S[spec], high = 0.3, tip = use.tip ?? 0; screw(x, y, top, -1, { ...use, high, head, length: top - high - to - tip, spin }, dialScrews); }
  rod(9.293, 6.341, -0.96, -1.7, 0.3, "steel", dialScrews);
  finish();
  return { D, hosts: t.hosts };
}
