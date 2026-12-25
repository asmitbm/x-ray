import * as p from "../../kit/parts.mjs";
import { HX, MX, MY } from "./model.mjs";
import { BLOCK, safetyPlug } from "./plug.mjs";

const RIB_TIPS = [12.99, 12.54, 12.13, 11.73, 11.33, 10.92, 10.52, 10.11, 9.71, 9.31, 8.9, 8.5, 8.09, 7.69, 7.28, 6.88];
const RIB_ROOTS = [8.78, 8.48, 8.19, 7.91, 7.64, 7.39, 7.14, 6.91, 6.69, 6.49, 6.31, 6.14, 6, 5.89, 5.81, 5.77];
const SLIDE_Z = -57.79, SHOT_Z = -72.6, PART = -10.9;

export function handle({ M, add, parts, tools }) {
  const { polar, onHandle, plus, less, unit, long, halfway, aboutZ, rod, sleeveOn, bar, block, lead, D, BLADES, PADS } = tools;
  const { buttons, sleeve, rings, cage, mesh, baseScrews, tub, plate, slide, cold, seal, switchScrews, front, frameScrews, frame, stator, rotor, bearings, impeller, drive, mount, rear, tie, felt, mains, harness, relief, grip, cord, plug, blades, trip, leak } = parts;
  const both = [-1, 1], ring = (z0, z1, r0, r1, sector, material = "plastic") => p.cone([HX, 0, (z0 + z1) / 2], "z", [r1, r1], Math.abs(z1 - z0), material, { inner: r0, ...(sector ? { arc: sector } : {}) });

  const skin = (z) => 19.19 - (0.27 * (-40.3 - z)) / 122.92, WALL = 1.1;
  const opening = (z) => { let w = 0; if (z < -50.36 && z > -62.68) { const d = z > -55.25 ? z + 55.25 : z < SLIDE_Z ? SLIDE_Z - z : 0; w = Math.sqrt(Math.max(0, 4.89 ** 2 - d * d)); } if (Math.abs(z - SHOT_Z) < 4.892) w = Math.sqrt(4.892 ** 2 - (z - SHOT_Z) ** 2); return w; };
  const steps = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n), curve = (c, r, s, n) => Array.from({ length: n + 1 }, (_, i) => c + s * r * Math.sin((i / n) * 90 * D));
  const levels = [...new Set([-40.3, ...curve(-55.25, 4.89, 1, 6).reverse(), ...curve(SLIDE_Z, 4.89, -1, 6), ...curve(SHOT_Z, 4.892, 1, 6).reverse(), ...curve(SHOT_Z, 4.892, -1, 6), ...steps(-90, -163.22, 2)].map((z) => +z.toFixed(3)))].sort((a, b) => b - a);
  for (let i = 0; i + 1 < levels.length; i++) {
    const [a, b] = [levels[i], levels[i + 1]], w = opening((a + b) / 2), half = Math.asin(w / 18.4) / D;
    if (a - b > 0.01) add(p.cone([HX, 0, (a + b) / 2], "z", [skin(b), skin(a)], a - b, "plastic", { inner: skin(b) - WALL, inner2: skin(a) - WALL, ...(w ? { arc: [180 + half, 540 - half] } : {}) }), sleeve);
  }
  for (const z of [-96, -117]) add(p.turned("z", Array.from({ length: 8 }, (_, i) => [z + 0.62 * Math.cos((i * 45 + 22.5) * D), 17.2 + 0.62 * Math.sin((i * 45 + 22.5) * D)]), "rubber", { at: [HX, 0, 0] }), rings);
  for (const [face, z] of [[-31.13, SLIDE_Z], [-30.14, SHOT_Z]]) {
    add(p.turned("x", [[face, 0], [face, 3.5], [face + 0.25, 4.181], [-27.9, 4.181], [-27.9, 3.2], [face + 1.2, 3.2], [face + 1.2, 0]], "plastic", { at: [0, 0, z] }), buttons);
    add([p.cyl([(face + 1.2 - 26.9) / 2, 0, z], "x", 1.4, -26.9 - face - 1.2, "plastic"), p.box([(face + 1.2 - 27.9) / 2, 0, z], [-27.9 - face - 1.2, 6.2, 0.8], "plastic")], buttons);
    M.mark(z === SLIDE_Z ? "button.slide" : "button.shot", [face, 0, z]);
  }

  add(aboutZ([[-163.22, 17.62], [-163.22, 18.92], [-203.25, 18.88], [-207.6, 13.85], [-206.2, 13.85], [-202.75, 17.62]], "plastic"), cage);
  const holes = [];
  for (let row = 0; row < 26; row++) for (const a of row % 2 ? [-3.55, 10.8, 26.9] : [-10.6, 3.55, 18.05]) holes.push(p.cyl(onHandle(18.26, a, -166.7 - 1.345 * row), [Math.cos(a * D), Math.sin(a * D), 0], 1.1, 1.22, "plastic", { density: -1 }));
  add(p.array("z", 8, holes, "plastic", { at: [HX, 0, 0] }), cage);
  add(p.array("z", 42, [[-205.4, 1.3], [-205.95, 1.8], [-206.5, 1.3]].map(([z, w]) => p.box([HX + 14.94 + (z + 205.95) * 1.156, 0, z], [1.05, w, 0.55], "plastic", { density: -1 })), "plastic", { at: [HX, 0, 0] }), cage);
  const SPLIT = 7;
  add(p.cone([HX, 0, -182.8], "z", [16.8, 16.8], 33.2, "steel", { inner: 16.65, density: 0.62, arc: [SPLIT, 360 - SPLIT] }), mesh);
  add([ring(-163.6, -164.8, 16.6, 17.5, [SPLIT, 360 - SPLIT]), ring(-164.8, -166.2, 16.2, 16.95, [SPLIT, 360 - SPLIT]), ring(-199.4, -201, 16.2, 16.95, [SPLIT, 360 - SPLIT]), ring(-201, -201.9, 13.95, 16.95, [SPLIT, 360 - SPLIT]), ring(-166.2, -199.4, 15.8, 16.95, [SPLIT - 3.5, SPLIT + 1.5]), ring(-166.2, -199.4, 15.8, 16.95, [-SPLIT - 1.5, -SPLIT + 3.5])], mesh);
  for (const [x, y] of [[-22.2, 5.9], [1, -6.3]]) add(p.screw([x, y, -201.9], [0, 0, 1], { headR: 1.5, headH: 1, shankR: 0.55, length: 7.9, pitch: 0.6, drive: "hex" }), baseScrews);

  add([block([-16.6, -15.4], [-8.4, 8.4], [-72.6, -38.8], "nylon"), ...both.flatMap((s) => [block([-22.4, -16.6], [s * 7.45, s * 8.45], [-76.4, -44], "nylon"), block([-18, -16.6], [s * 7.45, s * 8.45], [-44, -38.8], "nylon")]), bar([-16.1, 0, -72], [-18.4, 0, -74.6], 16.8, 1.2, [0, 1, 0], "nylon"), bar([-18.4, 0, -74.6], [-22.2, 0, -78.9], 4.2, 1.2, [0, 1, 0], "nylon"), ...both.map((s) => bar([-18.4, s * 7.5, -74.6], [-21.6, s * 7.5, -78.2], 1.8, 1.2, [0, 1, 0], "nylon"))], tub);
  add([block([-24.2, -22.1], [-11, 11], [-47.2, -44.8], "plastic"), block([-24.2, -22.1], [-2.1, 2.1], [-78.2, -76.6], "plastic"), ...both.map((s) => block([-24.2, -22.1], [s * 5.8, s * 11], [-76.6, -47.2], "plastic")), ...both.map((s) => block([-24.2, -22.1], [s * 6.6, s * 11], [-78.2, -76.6], "plastic"))], plate);
  const SWITCH_SCREWS = [[8.6, -48.7], [-8.6, -48.7], [8.25, -71.9], [-8.2, -71.9]];
  for (const [i, [y, z]] of SWITCH_SCREWS.entries()) M.mark(`switch-screw.${i + 1}`, [-23.5, y, z]);
  for (const [y, z] of SWITCH_SCREWS) { add(p.tube([-19.55, y, z], "x", 2.05, 0.75, 5.1, "nylon"), tub); add(p.screw([-23, y, z], "x", { headR: 1.22, headH: 1.1, shankR: 0.52, length: 4.6, pitch: 0.55, drive: "hex" }), switchScrews); }
  add([block([-24.2, -23.2], [-4.9, 5.4], [-66.6, -44.7], "nylon"), block([-18.5, -17.5], [-4.9, 5.4], [-66.6, -44.7], "nylon"), ...[[-4.9, -4], [4.6, 5.4]].map((y) => block([-23.2, -18.5], y, [-66.6, -44.7], "nylon")), block([-26.3, -24.2], [-3, 3], [-60.9, -54.7], "nylon"), block([-23.2, -21.7], [-3.6, 4.2], [-61, -54], "nylon")], slide);
  add([block([-21, -20.3], [1.35, 3.6], [-53.3, -43.4], "copper"), block([-21, -20.3], [-1.4, 1.35], [-44.7, -43.7], "copper"), block([-21, -20.3], [-1.4, 1.35], [-47, -45.9], "copper"), p.cyl([-20.8, 2.47, -44.8], "x", 1.25, 2.1, "brass"), block([-19.9, -19.2], [3.9, 4.6], [-50, -43], "copper"), block([-21, -20.3], [1.7, 4.1], [-61.7, -53.8], "copper"), block([-21, -20.3], [-2.4, 5.1], [-64.4, -61.7], "copper"), ...[0.95, 3.95].map((y) => p.cyl([-20.65, y, -63], "x", 0.75, 0.68, "copper", { density: -1 })), sleeveOn([-20.6, 3.6, -64.3], [-20.3, 3.8, -69.6], 1.3, 0.6, "copper"), p.sphere([-21.6, 0.1, -53.4], 0.72, "steel"), p.coil([-20.6, 0.1, -53.4], "x", 0.55, 1.8, 5, 0.1, "steel"), p.strip([[-21.4, 2.6, -51], [-21.9, 2.6, -53.4], [-21.4, 2.7, -56]], "y", 1.7, 0.25, "copper")], slide);
  add(sleeveOn([-18.7, 2.4, -38.3], [-19.8, 2.5, -43.3], 1.15, 0.6, "copper"), harness);
  M.mark("slide.rivet", [-20.8, 2.47, -44.8]);
  add([block([-23.4, -22.3], [-5, 4.4], [-76.2, -66.6], "pcb"), block([-24.9, -23.4], [-2.4, 2.8], [-75, -70], "plastic"), block([-25.1, -24.9], [-2, 2.4], [-74.5, -70.5], "steel"), p.cyl([-25.7, 0.07, -72.5], "x", 1.15, 1.2, "plastic"), p.cyl([-24.4, 0.07, -72.5], "x", 1.2, 0.22, "steel"), ...[[2.7, -70.5], [-2.4, -70.6], [2.8, -74.2], [-2.35, -74.5]].map(([y, z]) => p.box([-23.7, y, z], [0.6, 1.1, 0.8], "steel")), ...[[-1.34, -68], [-3.59, -68.2]].map(([y, z]) => p.cone([-23.75, y, z], "x", [0.35, 0.85], 0.7, "solder", { density: 0.6 }))], cold);
  add([p.cyl([-26.55, 0.07, -72.6], "x", 0.9, 0.6, "rubber"), block([-26.9, -26.3], [-6.4, 6.4], [-79, -49], "rubber", { r: 0.2 }), p.tube([-27.05, 0, SLIDE_Z], "x", 5.9, 5.1, 0.7, "rubber"), p.tube([-27.05, 0, SHOT_Z], "x", 5.5, 4.8, 0.7, "rubber"), ...both.map((s) => block([-26.3, -24.2], [s * 5.9, s * 6.4], [-79, -47.4], "rubber")), block([-26.3, -24.2], [-6.4, 6.4], [-47.9, -47.4], "rubber")], seal);

  const PLANE = 91.4;
  const shellAt = (z0, z1, r0, r1, spans, part) => add(spans.map((q) => ring(z0, z1, r0, r1, q)), part);
  const REAR_SHELL = [[PLANE, 165.6], [174.6, 192.7], [201.7, 360 - PLANE]], GROOVES = [[165.6, 174.6], [192.7, 201.7]];
  for (const s of both) add([ring(-44.6, -82.5, 13.4, 17.65, s > 0 ? [PLANE, 110] : [250, 360 - PLANE]), ring(-44.6, -80, 13.2, 14.4, s > 0 ? [110, 128] : [232, 250]), ring(-46.6, -48, 14.4, 17.65, s > 0 ? [110, 131] : [229, 250]), ring(-62.6, -64, 14.4, 17.65, s > 0 ? [110, 131] : [229, 250]), ring(-78.4, -82.5, 14.4, 17.65, s > 0 ? [110, 139] : [221, 250])], rear);
  shellAt(-82.5, -83.6, 15.25, 17.65, [[PLANE, 139], [221, 360 - PLANE]], rear);
  shellAt(-83.6, -88.4, 15.25, 17.65, [[PLANE, 162.4], [177.6, 188.6], [204.6, 360 - PLANE]], rear);
  for (const [z0, z1, r] of [[-88.4, -95.1, 17.65], [-95.1, -96.9, 16.55], [-96.9, -116.1, 17.65], [-116.1, -117.9, 16.55], [-117.9, -126, 17.65]]) { shellAt(z0, z1, 15.25, r, REAR_SHELL, rear); shellAt(z0, z1, 15.25, 15.9, GROOVES, rear); }
  add(aboutZ([[-126, 15.25], [-126, 17.65], [-130, 17.65], [-130, 13], [-128.5, 13.8]], "plastic", [PLANE, 160]), rear);
  add(aboutZ([[-126, 15.25], [-126, 17.65], [-130, 17.65], [-130, 13], [-128.5, 13.8]], "plastic", [206, 360 - PLANE]), rear);
  add(aboutZ([[-126, 15.25], [-126, 17.65], [-130, 17.65], [-130, 13], [-128.5, 13.8]], "plastic", REAR_SHELL[1]), rear);
  add(aboutZ([[-126, 15.25], [-126, 15.9], [-130, 15.4], [-130, 13], [-128.5, 13.8]], "plastic", [PLANE, 360 - PLANE]), rear);
  add(aboutZ([[-130, 13], [-130, 14.4], [-134.2, 14.4], [-134.2, 12.3], [-131.5, 12.4]], "plastic", [120, 240]), rear); add(ring(-130, -134.2, 14.4, 17.65, [178, 190]), rear); for (const q of [[PLANE, 120], [240, 360 - PLANE]]) add(aboutZ([[-130, 12.6], [-130, 13.3], [-134.2, 13.3], [-134.2, 12.3], [-131, 12.3]], "plastic", q), rear);
  for (const q of [[-70, 70], [110, 250]]) add(ring(-134.2, -142, 12.3, 13.6, q), rear); for (const q of [[70, 110], [250, 290]]) add(ring(-134.2, -137, 12.1, 12.6, q), rear);
  for (const [a, b] of [[17, 68], [112, 164], [196, 248], [292, 343]]) add(ring(-134.2, -135.6, 13.6, 17.65, [a, b]), rear);

  const cell = 5, side = cell / Math.sqrt(3), bars = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const cx = cell * (i + j / 2), cy = (cell * Math.sqrt(3) * j) / 2;
    for (const a of [0, 60, 120]) { const [ex, ey] = polar(cell / 2, a), x = cx + ex, y = cy + ey, t = polar(1, a + 90), far = Math.max(Math.hypot(x + (t[0] * side) / 2, y + (t[1] * side) / 2), Math.hypot(x - (t[0] * side) / 2, y - (t[1] * side) / 2)); if (far < 12.9) bars.push(p.box([HX + x, y, -135.6], [side + 0.3, 0.55, 2.2], "plastic", { u: [...t, 0], v: [...polar(1, a), 0] })); }
  }
  add(bars, rear);
  add([block([-28, -23.2], [-1.7, 0], [-154.6, -134.2], "plastic"), block([2.3, 7], [-0.85, 0.85], [-154.6, -134.2], "plastic")], rear);
  for (const s of both) {
    const sector = (a, b) => (s > 0 ? [a, b] : [360 - b, 360 - a]);
    const lean = (z) => 10.9 + ((z + 137) * 4.4) / 51, inner = (z0, z1, x0, x1) => p.box([(x0 + x1) / 2, s * (lean((z0 + z1) / 2) + 0.7), (z0 + z1) / 2], [x1 - x0, 1.4, Math.hypot(z0 - z1, lean(z0) - lean(z1))], "plastic", { u: [1, 0, 0], v: unit([0, z1 - z0, -s * (lean(z1) - lean(z0))]) });
    add([inner(-137, -154.6, -19.4, -5.8), block([-19.4, -17.9], [s * 11.2, s * 15], [-154.6, -136], "plastic"), block([-7.3, -5.8], [s * 11.2, s * 16.6], [-154.6, -136], "plastic"), ring(-137, -154.6, 16.4, 17.65, sector(74, 116)), ring(-134.6, -137, 13.6, 17.65, sector(112, 119)), ring(-134.6, -137, 13.6, 17.65, sector(68, 75))], rear);
    add([ring(-154.6, -163.1, 12.6, 17.65, sector(0, 74)), ring(-154.6, -163.1, 12.6, 17.65, sector(107, 180)), ring(-154.6, -163.1, 16.3, 17.65, sector(74, 107)), inner(-154.6, -163.1, -17.4, -5.6)], rear);
    for (const [z0, z1, x0, x1] of [[-163.1, -169, -16.4, -7.2], [-169, -175, -16.1, -7.4], [-175, -181, -15.6, -7.8], [-181, -187.6, -14.9, -8.4]]) add(inner(z0, z1, x0 + 0.5, x1 - 0.5), rear);
    add([bar([-15.8, s * 12.1, -163.1], [-14.1, s * 12.1, -187.6], 6.4, 1.4, [0, 1, 0], "plastic"), bar([-7.8, s * 12.1, -163.1], [-9.2, s * 12.1, -187.6], 6.4, 1.4, [0, 1, 0], "plastic")], rear);
  }
  for (const [z0, z1, back, fore] of Array.from({ length: 10 }, (_, i) => [-163.1 - 2.49 * i, -165.59 - 2.49 * i, -23.6 + 0.78 * (i + 0.5), 1.6 - 0.78 * (i + 0.5)])) add([block([-26.9, back], [-1.6, 0.1], [z1, z0], "plastic"), block([fore, 5.2], [-0.85, 0.85], [z1, z0], "plastic")], rear);
  add(aboutZ([[-186.9, 0], [-186.9, 12.6], [-188.1, 13.6], [-194.4, 13.6], [-194.4, 0]], "plastic"), rear);
  add(aboutZ([[-194.4, 6.6], [-194.4, 13.6], [-207.3, 13.6], [-207.3, 6.6]], "plastic"), rear);
  add(p.cyl([-11.3, 7.1, -190.65], unit([-0.04, 0.73, 1]), 1.8, 10, "plastic", { density: -1 }), rear); add(p.cyl([-10.85, -7.1, -190.65], unit([-0.02, -0.73, 1]), 1.8, 10, "plastic", { density: -1 }), rear);
  for (const [x, y] of [[-22.2, 5.9], [1, -6.3]]) add(p.tube([x, y, -197.4], "z", 2.2, 0.7, 7.2, "plastic"), rear);
  add([p.cyl([-9.4, 0.3, -188.5], "x", 0.8, 21, "steel"), p.cyl([1.4, 0.3, -188.5], "x", 2.35, 1.5, "steel"), p.lineup(14, [0.62, 0, 0], [p.cyl([-19.4, 0.3, -188.5], "x", 1.05, 0.24, "steel", { density: 0.5 })], "steel")], tie);
  add(p.screw([-17.2, -13.5, -158.6], [0, 0, 1], { headR: 1.5, headH: 1.1, shankR: 0.6, length: 7.8, pitch: 0.62, drive: "hex" }), tie);
  for (const [a, b] of [[16, 59], [129, 163], [197, 231], [301, 344]]) add(ring(-141.5, -154, 14.4, 17.6, [a, b], "foam"), felt);

  const ROUND = [-88.4, 88.4];
  for (const s of both) add([ring(-47.8, -82.5, 13.4, 17.65, s > 0 ? [70, 88.4] : [-88.4, -70])], front);
  add([...both.map((s) => ring(-46, -57.4, 13.2, 14.4, s > 0 ? [11, 70] : [-70, -11])), ring(-57.4, -80, 13.2, 14.4, [-70, 70]), ...both.map((s) => ring(-46, -47.8, 14.4, 17.65, s > 0 ? [36, 86] : [-86, -36])), ...both.map((s) => ring(-46, -52.6, 14.4, 17.65, s > 0 ? [11, 36] : [-36, -11])), ring(-65.2, -66.8, 14.4, 17.65, [-70, 70]), ring(-80, -84, 14.4, 17.65, [-70, 70]), ring(-57.6, -72.5, 14.4, 17.65, [-13, 13])], front);
  const slant = (z0, a0, z1, a1) => { for (let i = 0; i < 5; i++) { const A = onHandle(16, a0 + ((a1 - a0) * i) / 5, z0 + ((z1 - z0) * i) / 5), B = onHandle(16, a0 + ((a1 - a0) * (i + 1)) / 5, z0 + ((z1 - z0) * (i + 1)) / 5), [cx, cy] = polar(1, a0 + ((a1 - a0) * (i + 0.5)) / 5); add(bar(A, B, 3.2, 1.4, [cx, cy, 0], "plastic"), front); } };
  for (const s of both) { slant(-60.8, s * 10, -52, s * 40); slant(-52, s * 40, -47.8, s * 58); slant(-71.2, s * 10, -80, s * 44); slant(-71.4, s * 5, -80, s * 14); }
  add(p.tube([5.35, -0.2, -54], "x", 3, 1.1, 3.6, "plastic"), front);
  add(ring(-84, -88.4, 15.25, 17.65, ROUND), front); add(ring(-82.5, -84, 15.25, 17.65, [70, 88.4]), front); add(ring(-82.5, -84, 15.25, 17.65, [-88.4, -70]), front);
  for (const [z0, z1, r] of [[-88.4, -95.1, 17.65], [-95.1, -96.9, 16.55], [-96.9, -116.1, 17.65], [-116.1, -117.9, 16.55], [-117.9, -126, 17.65]]) add(ring(z0, z1, 15.25, r, ROUND), front);
  add(aboutZ([[-126, 15.25], [-126, 17.65], [-129.4, 17.65], [-129.4, 13.3], [-128.5, 13.8]], "plastic", ROUND), front); add(aboutZ([[-129.4, 13.3], [-129.4, 17.65], [-133, 17.65], [-133, 12.4], [-131, 12.6]], "plastic", [-72, 72]), front);
  for (const y of [-14.3, 14.3]) add(p.screw([-8, y, -56], [-1, 0, 0], { headR: 1.7, headH: 1.5, shankR: 0.68, length: 7.2, pitch: 0.6 }), frameScrews);
  add(p.screw([5.5, -0.2, -54], [-1, 0, 0], { headR: 1.7, headH: 1.5, shankR: 0.68, length: 6.2, pitch: 0.6 }), frameScrews);
  M.mark("frame-screw.front", [6.35, -0.2, -54]); M.mark("frame-screw.right", [-7.15, 14.3, -56]);

  const mz = (z0, z1, r0, r1, sector, material) => p.cone([MX, MY, (z0 + z1) / 2], "z", [r1, r1], Math.abs(z1 - z0), material, { inner: r0, ...(sector ? { arc: sector } : {}) });
  const aboutM = (loop, material, sector) => p.turned("z", loop, material, { at: [MX, MY, 0], ...(sector ? { arc: sector } : {}) });
  const SLOT = 105, gap = 11.2;
  add([mz(-90.9, -103.2, 12.5, 13.5, [SLOT + gap, SLOT + 360 - gap], "zinc"), mz(-103.2, -122.1, 12.5, 13.5, null, "zinc")], frame);
  add(aboutM([[-101.8, 4.02], [-101.8, 7.2], [-103, 7.6], [-112.7, 7.6], [-117.2, 5.2], [-117.2, 4.02]], "zinc"), frame);
  add(p.aerofoil("z", 7, [{ x: -107.8, r: 7.5, chord: 12.4, thick: 1.1, stagger: -15, camber: -0.05 }, { x: -105.1, r: 12.55, chord: 19.4, thick: 0.9, stagger: -21, camber: -0.05 }], "zinc", { at: [MX, MY, 0], chords: 4, phase: 20 }), frame);
  const tabAt = (deg, r, z) => [MX + r * Math.cos(deg * D), MY + r * Math.sin(deg * D), z], tabU = [-Math.sin(SLOT * D), Math.cos(SLOT * D), 0], tabV = [Math.cos(SLOT * D), Math.sin(SLOT * D), 0];
  add([p.box(tabAt(SLOT, 12.95, -99.6), [2.7, 0.8, 8.4], "zinc", { u: tabU, v: tabV }), p.box(tabAt(SLOT, 13.55, -96), [3.9, 0.32, 10.4], "brass", { u: tabU, v: tabV }), ...both.map((q) => p.box(plus(tabAt(SLOT, 13.3, -97.4), tabU, q * 1.8), [0.35, 0.7, 7], "brass", { u: tabU, v: tabV })), sleeveOn(tabAt(101.5, 13.1, -86.8), tabAt(102.5, 13.3, -92.4), 0.95, 0.5, "brass")], frame);
  M.mark("motor.top", [MX, MY, -90.9]); M.mark("motor.bottom", [MX, MY, -122.1]);

  const LEAN = -12, ca = Math.cos(LEAN * D), sa = Math.sin(LEAN * D), loc = (x, y, z) => [MX + x * ca - y * sa, MY + x * sa + y * ca, z], X = [ca, sa, 0], Y = [-sa, ca, 0];
  const slab = (x, y, z, material, extra = {}) => p.box(loc((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2), [Math.abs(x[1] - x[0]), Math.abs(y[1] - y[0]), Math.abs(z[1] - z[0])], material, { u: X, v: Y, ...extra });
  const TOP = -86.2, BASE = -99;
  for (const s of both) add(slab([s * 6.6, s * 8.2], [-1.6, 1.6], [-102.6, BASE], "zinc"), frame);
  for (const s of both) {
    add(slab([s * 6.9, s * 8.7], [-3.1, 3.1], [BASE, TOP], "steel", { density: 0.97 }), stator);
    for (const t of both) {
      const y = t * 2.3, a = ((Math.atan2(t * 0.72, s) / D) + LEAN + 360) % 360;
      add(slab([s * 3.9, s * 6.9], [y - 0.8, y + 0.8], [BASE + 0.3, TOP - 0.4], "steel", { density: 0.97 }), stator);
      add(mz(TOP - 0.4, BASE + 0.3, 3.35, 4.7, [a - 33, a + 33], "steel"), stator);
      const turnsOf = [0, 1, 2].map((k) => { const w = 1.2 + k * 0.34, x = s * 4.5, hi = TOP - 0.2 + w * 0.92, lo = BASE + 0.1 - w * 0.92; return p.wire([[y - w, lo + w * 0.7], [y - w, hi - w * 0.7], [y - w * 0.6, hi - w * 0.12], [y, hi], [y + w * 0.6, hi - w * 0.12], [y + w, hi - w * 0.7], [y + w, lo + w * 0.7], [y + w * 0.6, lo + w * 0.12], [y, lo], [y - w * 0.6, lo + w * 0.12], [y - w, lo + w * 0.7]].map(([v, z]) => loc(x, v, z)), 0.16, "copper"); });
      add(p.lineup(7, [s * 0.34 * ca, s * 0.34 * sa, 0], turnsOf, "copper"), stator);
      add([slab([s * 4.05, s * 4.28], [y - 2.05, y + 2.05], [BASE - 0.4, TOP + 0.6], "nylon"), slab([s * 6.66, s * 6.88], [y - 2.05, y + 2.05], [BASE - 0.4, TOP + 0.6], "nylon")], stator);
      const [px, py] = loc(s * 2.1, t * 5.3, 0);
      add([p.cyl([px, py, -84.4], "z", 0.48, 9.4, "brass"), p.sphere([px, py, -79.75], 1.2, "solder", { density: 0.5 }), p.cone([px, py, -82.9], "z", [0.6, 1.1], 1.2, "solder", { density: 0.5 }), slab([s * 0.9, s * 3.4], [t * 4.5, t * 6.2], [BASE + 4, TOP - 0.6], "nylon")], stator);
      M.mark(`coil.${s > 0 ? "front" : "rear"}.${t > 0 ? "right" : "left"}`, loc(s * 5.5, y, (TOP + BASE) / 2));
    }
  }
  for (const t of both) add(slab([-4, 4], [t * 4.6, t * 5.4], [BASE - 0.4, TOP + 0.3], "nylon"), stator);

  add([p.cyl([MX, MY, -105.15], "z", 1.5, 43.7, "steel"), p.tube([MX, MY, -94.5], "z", 3, 1.5, 11.4, "magnet"), p.tube([MX, MY, -88.5], "z", 2.9, 1.5, 0.6, "brass"), p.tube([MX, MY, -100.6], "z", 2.9, 1.5, 0.8, "brass")], rotor);
  M.mark("shaft.tip", [MX, MY, -127]);
  for (const z of [-104.3, -115.4]) add([p.tube([MX, MY, z], "z", 4, 3.3, 3.8, "steel"), p.tube([MX, MY, z], "z", 2.15, 1.5, 3.8, "steel"), p.array("z", 7, [p.sphere([MX + 2.72, MY, z], 0.72, "steel")], "steel", { at: [MX, MY, 0] }), ...both.map((s) => p.tube([MX, MY, z + s * 1.75], "z", 3.3, 2.3, 0.15, "steel"))], bearings);
  add(p.coil([MX, MY, -109.85], "z", 3.55, 6.6, 4.5, 0.375, "steel"), bearings);

  add(aboutM([[-124, 1.5], [-124, 6.3], [-123.2, 6.95], [-115.8, 6.95], [-115.8, 5.9], [-121.2, 5.9], [-121.2, 2.6], [-117.6, 2.6], [-117.6, 1.5]], "aluminium"), impeller);
  add(p.aerofoil("z", BLADES, [{ x: -119.5, r: 6.8, chord: 5.5, thick: 0.95, stagger: 34, camber: 0.08 }, { x: -119.5, r: 9.6, chord: 5.9, thick: 0.75, stagger: 46, camber: 0.06 }, { x: -119.5, r: 12.25, chord: 6.4, thick: 0.55, stagger: 55, camber: 0.05 }], "aluminium", { at: [MX, MY, 0], chords: 3 }), impeller);

  add([slab([-4.7, 4.7], [-4.4, 4.4], [-82.3, -80.7], "pcb"), slab([-3, 3], [4.4, 6.8], [-82.3, -80.7], "pcb"), slab([-3, 3], [-6.8, -4.4], [-82.3, -80.7], "pcb"), p.box([-9.9, -0.2, -76.7], [10.6, 6.4, 8], "nylon", { hollow: 0.7 }), ...[-12.35, -7.4].flatMap((x) => [p.box([x, -0.2, -79.2], [0.7, 0.7, 7.6], "brass"), p.cone([x, -0.2, -82.9], "z", [0.5, 1], 1, "solder", { density: 0.5 })])], drive);
  M.mark("connector.pin", [-12.35, -0.2, -79.2]);

  add(aboutM([[-90, 13.52], [-90, 14.6], [-88.2, 14.7], [-87.4, 15.1], [-85.2, 15.1], [-83.7, 14], [-83.7, 12.4], [-84.7, 12.4], [-85.4, 13.8], [-87, 13.8], [-88.4, 13.52]], "rubber"), mount);
  add(aboutM([[-90, 13.52], [-90, 14.6], [-124, 14.6], [-124, 13.52]], "rubber"), mount);
  for (const [z, phase] of [[-93.6, 9], [-118.4, 27]]) add(p.array("z", 10, [p.cone([MX + 14.9, MY, z], "x", [0.9, 0.55], 0.62, "rubber")], "rubber", { at: [MX, MY, 0], phase }), mount);
  add(p.array("z", 26, [p.box([MX + 14.05, MY, -124.4], [0.95, 2.3, 2.3], "rubber", { u: [1, 0, 0], v: [0, 0.707, 0.707] })], "rubber", { at: [MX, MY, 0] }), mount);

  const WIRE = [0.6, 1];
  add(lead([[-26.9, ...PADS.E], [-23.5, 25.1, -20.6], [-20.5, 24.8, -22.2], [-18.8, 23.5, -23.2], [-16.9, 20.9, -25.1], [-16.8, 18.3, -26.5], [-18, 15.5, -28.6], [-20.1, 10.1, -30.8], [-22.4, 5, -31.6], [-23.4, 1.1, -29.8], [-23, -1.7, -29.2], [-21.8, -4.1, -30.4], [-21, -6, -32.8], [-19.8, -6.9, -38.3], [-19.7, -6.1, -46], [-19.6, -5.9, -51], [-20.6, -5.6, -57], [-20.4, -5.7, -64.5], [-19.6, -5.3, -73], [-22.2, -4.5, -78.6], [-25.7, -4.3, -85.4], [-26.8, -4.4, -90], [-26.8, -4.4, -108], [-26.8, -4.4, -125], [-26.2, -5.4, -129.6], [-24.4, -8.4, -132.6], [-21.2, -12.4, -132.8], [-17.6, -14.8, -131.8], [-13.6, -15.3, -131.6], [-10.6, -15.2, -133], [-9.4, -14.6, -135.4], [-9.3, -14.2, -138.4]], ...WIRE), mains);
  add(lead([[-20.3, 3.8, -69.4], [-21.7, 3.6, -77.4], [-25.7, 3.5, -84.8], [-27, 3.2, -89.5], [-27.05, 3.2, -108], [-27, 3.2, -125], [-26.5, 4, -129.4], [-25.2, 6.4, -132], [-22.8, 9.6, -132.9], [-19, 13.4, -132.2], [-15.4, 15.2, -131.8], [-13, 15.2, -132.9], [-11.9, 14.7, -135], [-11.8, 14.3, -137.6]], ...WIRE), mains);
  const SPLICES = [[[-11.8, 14.3, -136.6], [-10.8, 13.9, -158]], [[-9.3, -14.1, -137.6], [-11, -13.8, -158.4]]];
  for (const [A, B] of SPLICES) {
    const w = unit(less(B, A)), on = (d) => plus(A, w, d), u = unit([-w[2], 0, w[0]]);
    add([sleeveOn(A, on(6.8), 1.6, 0.6, "brass"), p.box(on(11), [5.8, 2.7, 8.6], "brass", { u, v: [0, 1, 0], hollow: 0.4 }), p.box(on(11), [5, 0.8, 7.4], "brass", { u, v: [0, 1, 0] }), p.cone(on(16.4), w, [2.1, 1.45], 2.4, "brass", { inner: 1.7, inner2: 1 }), sleeveOn(on(17.6), on(21.6), 1.4, 0.6, "brass")], mains);
  }
  M.mark("splice.live", [-11.3, 14.1, -147.6]); M.mark("splice.neutral", [-10.2, -13.95, -148.5]);

  const HOT = [0.42, 0.85];
  add(lead([[-1, -25, 4.8], [-0.9, -26.3, 2.6], [-1.4, -28, -1.1], [-2.6, -28.7, -4.7], [-4, -28.6, -8.9], [-6.4, -25.8, -16.3], [-9, -21.6, -22.1], [-11.9, -18.5, -25.3], [-15.9, -15.2, -27.5], [-22.9, -9.6, -29.8], [-26.6, -8, -30.5]], ...HOT), harness);
  add(lead([[-4.7, -13.1, -22.8], [-5.2, -12.4, -24], [-6.4, -10.4, -24.8], [-8.5, -7.3, -24.6], [-12, -3, -22.6], [-14.5, -0.8, -21.9], [-16.4, 0.8, -22.4], [-18.3, 2.9, -24.5], [-19.8, 4.2, -27.7], [-20.2, 4.1, -31.3], [-19.6, 3.4, -34.6], [-18.7, 2.4, -38.9]], ...WIRE), harness);
  add(lead([[-26.4, ...PADS.C], [-24.3, 31.3, 5.1], [-22.3, 30.4, 5.2], [-19.9, 30.4, 4.6], [-15.5, 31.4, 3.9], [-11.5, 31.7, 1.4], [-9, 31.1, -1.3], [-7.8, 30.4, -4.4], [-7.3, 28.9, -8.5], [-8.8, 25.6, -15.1], [-9.9, 21.6, -21.4], [-9, 19.6, -23.9], [-6.6, 18.8, -24.5]], ...HOT), harness);
  add(lead([[-26.4, ...PADS.D], [-22.5, 31.5, -8.3], [-19.7, 31.3, -8.6], [-15.6, 31.8, -8.9], [-13.3, 31.5, -10.1], [-11.1, 30, -12.5], [-10.5, 28.3, -14.5], [-10.5, 25.5, -17.2], [-11.7, 19.9, -21.6], [-12.3, 14.3, -25], [-12.1, 11.9, -26.4], [-10.4, 5.8, -28.4], [-8.2, 2.2, -29.2], [-5.5, 0.6, -29.4]], ...HOT), harness);

  const THIN = [0.16, 0.42], ribbon = [0, 1, 2, 3, 4].map((k) => { const x = -31.4 + k * 0.95; return [[-33.6, 32.2, -1.4 + k * 1.25], [-32.2 + k * 0.3, 34.3, -1.2 + k * 0.5], [x + 0.6, 34.7, -4.4], [x + 1.4, 33.6, -10], [x + 2.4, 31.4, -14.6], [x + 3.4, 28.9, -18.8], [x + 4.6, 25.6, -23.4], [-24.4 + k * 0.3, 19.4, -28.2]]; });
  const toMotor = (k, side) => [...ribbon[k], [-20.4 + k * 0.5, 11.6, -33], [-15 + side * 0.4, 6 + side * 0.4, -34], [-11.6 + side * 0.4, 2.4, -33], [-8.8 + side * 0.5, -2.4, -31.4], [-7.4 + side * 0.6, -6.6, -34], [-6.9 + side * 0.6, -8.4, -40], [-6.9 + side * 0.6, -7.6, -50], [-8 + side * 0.6, -4.1, -54]];
  for (const [k, side, x] of [[4, -1, -12.35], [3, 1, -7.4]]) add(lead([...toMotor(k, side), [-9.8 + side * 0.7, 0.3, -58], [-10.3 + side * 1, 2.4, -62], [-10.3 + side * 1.6, 2, -66], [x, 0, -71], [x, -0.2, -73]], ...THIN, "ptfe"), harness);
  add(lead([...toMotor(2, 0), [-10.6, 1.4, -58], [-12.8, 6, -62], [-13.8, 9.8, -66.5], [-13, 11.4, -72], [-12.3, 12.4, -78], [-12.4, 12.8, -87.4]], ...THIN, "ptfe"), harness);
  for (const [k, y, z] of [[1, -1.34, -68], [0, -3.59, -68.2]]) add(lead([...ribbon[k], [-22 + k, 11, -33], [-22.6, 3, -33.6], [-21.4, -3.4 - k * 0.4, -35], [-20.9, -5.1 - k * 0.5, -40], [-21.2, -5.4 - k * 0.5, -46], [-22, -5.6 - k * 0.2, -58], [-22.8, -5.2, -64], [-23.8, y, z + 0.4]], ...THIN, "ptfe"), harness);
  for (const x of [-12.35, -7.4]) add([p.box([x, -0.2, -77.2], [1.25, 1.25, 4], "brass", { hollow: 0.22 }), p.tube([x, -0.2, -74], "z", 0.62, 0.2, 2.4, "brass"), p.box([x, -0.2, -72.7], [1.7, 0.4, 0.3], "brass")], harness);
  add(p.box([-9.9, -0.2, -75.6], [8.6, 4.4, 6.6], "nylon", { hollow: 0.8 }), harness);

  add(lead([[-34.9, 30.9, 14.9], [-34.9, 30.4, 17.7], [-35.2, 26.6, 23.5], [-34.6, 23.7, 26.5], [-34.2, 19.3, 29.7], [-33.8, 16.3, 31], [-33.6, 11.6, 31.2], [-34, 5.2, 34.3], [-34.4, 2.5, 35.3], [-34.9, -0.5, 35.8], [-35.2, -4, 35.6], [-35, -10.9, 34], [-34.6, -16.9, 32], [-33.4, -20.9, 29.6], [-31.8, -25.6, 25.3], [-29.9, -28.9, 21.3], [-28.4, -31.2, 17], [-25.4, -31.5, 11.5], [-21.6, -32.1, 8.6], [-16, -32.6, 6.9], [-9, -32.8, 6.2], [-2.1, -32.4, 6.5]], 0.13, 0.32, "ptfe"), harness);
  add(lead([[-34.9, 30.8, 13.6], [-32, 31.8, 13.8], [-29.9, 32.2, 14.2], [-24.7, 32.1, 15.5], [-19.1, 31.3, 17.5], [-13.3, 29.2, 20.2], [-8, 28.4, 21.4], [-3.4, 27, 21.2], [-0.8, 26.8, 21]], 0.13, 0.32, "ptfe"), harness);

  add([p.cone([HX, 0, -203.4], "z", [6.4, 6.4], 8.6, "rubber", { inner: 3.5 }), ...RIB_TIPS.map((r, i) => p.cone([HX, 0, -208.32 - 2.51 * i], "z", [r - 0.18, r], 1.28, "rubber", { inner: 3.5 })), ...RIB_ROOTS.map((r, i) => p.cone([HX, 0, -209.575 - 2.51 * i], "z", [r - 0.05, r + 0.05], 1.23, "rubber", { inner: 3.5 })), p.cone([HX, 0, -248.9], "z", [7.05, 5.77], 2.1, "rubber", { inner: 3.5 })], relief);
  add([p.coil([HX, 0, -196.65], "z", 4.2, 2.2, 1.8, 0.55, "steel", { phase: 0.6 }), p.wire([[-10.2, 4.4, -197.4], [-12.4, 5, -197.8], [-14.6, 5.2, -198.2]], 0.55, "steel")], grip);

  const SKEW = 45, dir = [Math.cos(SKEW * D), Math.sin(SKEW * D)], off = [-dir[1], dir[0]], at = (s, t, z) => [HX + s * dir[0] + t * off[0], s * dir[1] + t * off[1], z];
  const bend = (cs, cz, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const q = (a + ((b - a) * i) / n) * D; return [cs + r * Math.cos(q), cz + r * Math.sin(q)]; });
  const PLUG = 58, END = -246, stand = at(PLUG, 0, END + BLOCK.sleeve + BLOCK.high / 2);
  const made = safetyPlug({ add, parts: { plug, blades, trip, leak }, centre: stand });
  const route = [[0, -200], [0, -225], [0, -252], ...bend(PLUG / 2, -254, PLUG / 2, 180, 360, 10), [PLUG, -250], [PLUG, -238], [PLUG, made.top]];
  add(p.wire(route.map(([s, z]) => at(s, 0, z)), 0.01, "air", { sheath: { r: 3.5, material: "pvc" }, smooth: true, limp: true }), cord);
  const core = (k) => [...route.slice(0, -1).map(([s, z]) => at(s, k * 1.3, z)), ...made.core(k)];
  add(lead([[-10.8, 13.9, -157.4], [-11.9, 13, -162.8], [-12.2, 12.5, -171.8], [-11.8, 11.1, -181.2], [-11.4, 9.2, -187.6], [-11.2, 5.4, -192.8], [-10.8, 2.2, -196.4], ...core(1)], 0.62, 1.15, "pvc"), cord);
  add(lead([[-11, -13.8, -157.8], [-11.4, -12.9, -167.8], [-11.1, -12.2, -176.7], [-10.9, -10.5, -185], [-10.9, -9, -188.2], [-10.8, -5.4, -193], [-10.8, -2.2, -196.6], ...core(-1)], 0.62, 1.15, "pvc"), cord);
  M.mark("plug.middle", stand);
  M.mark("plug.blade.wide", made.q(-6.35, 27.7, 10.6));
  M.mark("plug.blade.narrow", made.q(6.35, 27.7, 10.6));
  M.mark("plug.reset", made.q(0, -17.64, 10.47));
  M.mark("plug.test", made.q(0, -15.86, -0.38));

  const GLASS_FILLED = ["body", "cover", "nozzle", "rear-plate", "carrier", "sleeve", "filter-cage", "frame-front", "frame-rear"], filled = (q) => ({ ...q, material: "nylon", ...(q.of ? { of: q.of.map((c) => ({ ...c, material: "nylon" })) } : {}) });
  M.prims = M.prims.map((q) => (GLASS_FILLED.includes(q.part) ? { ...filled(q), density: (q.density ?? 1) * 1.2 } : q));
  for (const row of M.parts) if (GLASS_FILLED.includes(row.part)) row.material = "nylon";
}
