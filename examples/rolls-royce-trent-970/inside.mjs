import { readFileSync } from "node:fs";
import * as p from "../../kit/parts.mjs";
import * as H from "./hardware.mjs";
import { fair } from "./shape.mjs";

const X0 = 790, D = Math.PI / 180;
const { C, out, round, add, sub, mul, unit, size } = H;
const DATA = JSON.parse(readFileSync(new URL("./section.json", import.meta.url), "utf8"));
const LOOP = new Map(DATA.loops.map((l) => [l.id, l])), ROW = new Map(DATA.rows.map((r) => [r.id, r]));
const IPC_CASE = [[2055, 582], [2100, 566.4], [2160, 550.6], [2230, 531.5], [2300, 519.3], [2325, 512], [2400, 497], [2500, 485.5], [2600, 475], [2700, 460], [2800, 443], [2866, 428], [2920, 419]];
const caseIn = (x) => { for (let i = 0; i + 1 < IPC_CASE.length; i++) if (x <= IPC_CASE[i + 1][0]) { const [a, u] = IPC_CASE[i], [b, v] = IPC_CASE[i + 1]; return u + ((v - u) * (x - a)) / (b - a); } return IPC_CASE.at(-1)[1]; };
for (const [id, row] of ROW) if (/^ipc-r/.test(id)) for (const edge of ["le", "te"]) row.tip[edge][1] = Math.min(row.tip[edge][1], caseIn(row.tip[edge][0]) - 5);
const at = (loop) => loop.map(([x, r]) => [x - X0, r]);
const ring = (x0, x1, r, q, material, extra) => H.ring(x0 - X0, x1 - X0, Array.isArray(r) ? r : [r, r], Array.isArray(q) ? q : [q, q], material, extra);
const area = (l) => Math.abs(l.reduce((s, [x, r], i) => { const [a, b] = l[(i + 1) % l.length]; return s + x * b - a * r; }, 0)) / 2;
const round_ = (l) => l.reduce((s, q, i) => s + Math.hypot(q[0] - l[(i + 1) % l.length][0], q[1] - l[(i + 1) % l.length][1]), 0);
const thinned = (l) => (l.core ? 0.14 : l.wall ? Math.max(0.35, Math.min(1, l.wall / (area(l.loop) / (round_(l.loop) / 2)))) : 1);
const bolts = (x, r, n, d, grip = d * 2.6, extra = {}) => H.boltCircle(x - X0, r, n, { size: d, grip, ...extra });
const along = (line, r) => { for (let i = 0; i + 1 < line.length; i++) if (r <= line[i + 1][1] || i + 2 === line.length) { const [a, b] = [line[i], line[i + 1]], t = (r - a[1]) / (b[1] - a[1] || 1); return a[0] + (b[0] - a[0]) * Math.max(-0.05, Math.min(1.05, t)); } return line.at(-1)[0]; };
const mix = (a, b, t) => a + (b - a) * t;

const TURBINE = /^(hpt|ipt|lpt|hp-ngv|ip-ngv)/;
export const sectionsFor = (id, spans) => ({ count: ROW.get(id).count, sections: sectionsOf(ROW.get(id), spans) });
function sectionsOf(row, spans) {
  const hp = row.spool === "HP" || row.id.startsWith("hpc") || row.id === "hp-ngv", rotor = row.kind === "rotor", way = hp ? -1 : 1, turbine = TURBINE.test(row.id);
  const camber = (turbine ? (rotor ? 0.2 : -0.17) : rotor ? -0.07 : 0.09) * way, sign = (rotor ? -1 : 1) * way;
  return Array.from({ length: spans + 1 }, (_, i) => {
    const f = i / spans, st = Math.abs(mix(row.stagger_deg.hub, row.stagger_deg.tip, f)), le = [mix(row.hub.le[0], row.tip.le[0], f), mix(row.hub.le[1], row.tip.le[1], f)], te = [mix(row.hub.te[0], row.tip.te[0], f), mix(row.hub.te[1], row.tip.te[1], f)];
    if (row.le_line && row.te_line) { le[0] = along(row.le_line, le[1]); te[0] = along(row.te_line, te[1]); }
    return { r: le[1], r2: te[1], x: (le[0] + te[0]) / 2 - X0, chord: (te[0] - le[0]) / Math.cos(st * D), stagger: st * sign, thick: mix(row.thickness_mm.hub, row.thickness_mm.tip, f), camber: camber * (1 - 0.45 * f) };
  });
}

const FAN = ROW.get("fan"), STAGGER = [[0, 28], [0.3, 41], [0.65, 54], [1, 64]];
const smooth = (line) => fair(line, 5);
const LEAD = smooth(FAN.le_line), TRAIL = smooth(FAN.te_line);
const fanThick = (f) => mix(38, 9, Math.pow(f, 0.8));
export function fanPoint(f, u, side = 0, turn = 0) {
  let st = 64; for (let i = 0; i + 1 < STAGGER.length; i++) if (f <= STAGGER[i + 1][0]) { st = mix(STAGGER[i][1], STAGGER[i + 1][1], (f - STAGGER[i][0]) / (STAGGER[i + 1][0] - STAGGER[i][0])); break; }
  const rl = mix(462, 1473, f), rt = mix(590, 1473, f), r = mix(rl, rt, u), a = along(LEAD, Math.max(462, rl)), b = along(TRAIL, Math.max(597, rt)), s = st * D, chord = (b - a) / Math.cos(s), t = (u - 0.5) * chord;
  const bow = 0.30 * (1 - 0.8 * f) * chord * u * (1 - u), half = (fanThick(f) / 2) * Math.pow(Math.max(0, 4 * u * (1 - u)), 0.6) * side;
  const deg = 13 * f + 3.2 * Math.sin(2 * Math.PI * f) + ((t * Math.sin(s) + (bow + half) * Math.cos(s)) / r) / D + turn;
  return C((a + b) / 2 + t * Math.cos(s) - (bow + half) * Math.sin(s) - X0, r, deg);
}
function fanBlade(P, M) {
  const n = FAN.count, spans = 12, chords = 5, point = fanPoint;
  const plate = (a, b, c, d, t, material, extra) => { const m = mul(add(add(a, b), add(c, d)), 0.25), w = mul(add(sub(b, a), sub(c, d)), 0.5), h = mul(add(sub(d, a), sub(c, b)), 0.5), wl = size(w), u = mul(w, 1 / wl), up = sub(h, mul(u, H.dot(h, u))), hl = size(up); return p.box(m, [wl + 1, hl + 1, t], material, { u, v: mul(up, 1 / hl), ...extra }); };
  const of = [];
  for (let i = 0; i < spans; i++) { const f0 = i / spans, f1 = (i + 1) / spans; for (let j = 0; j < chords; j++) { const u0 = j / chords, u1 = (j + 1) / chords; for (const side of [-1, 1]) of.push(plate(point(f0, u0, side), point(f0, u1, side), point(f1, u1, side), point(f1, u0, side), mix(3.4, 2.1, f0), "titanium")); } }
  for (let i = 1; i < spans - 1; i++) { const f0 = i / spans, f1 = (i + 1) / spans; for (let k = 0; k < 9; k++) { const u = 0.14 + k * 0.09, s = k % 2 ? 1 : -1, a = point(f0, u, -s), b = point(f0, u + 0.05, s), c = point(f1, u + 0.05, s), d = point(f1, u, -s); of.push(plate(a, b, c, d, 1.2, "titanium")); } }
  for (let i = 0; i < spans; i++) { const f0 = i / spans, f1 = (i + 1) / spans; for (const [a, b] of [[0, 0.05], [0.95, 1]]) of.push(plate(point(f0, a), point(f0, b), point(f1, b), point(f1, a), mix(9, 3.4, f0), "titanium")); }
  M.add(p.array("x", n, of, "titanium"), P.fanBlades);
  M.add(p.array("x", n, [p.box([1080 - X0, 0, 406], [334, 46, 50], "titanium", { r: 8 }), p.box([1080 - X0, 0, 390], [334, 66, 20], "titanium", { r: 6 }), p.box([1086 - X0, 6, 450], [360, 30, 40], "titanium", { density: 0.7 })], "titanium"), P.fanBlades);
  M.add(p.array("x", n, [...p.turned("x", at([[884, 452], [1000, 474], [1140, 520], [1300, 594], [1300, 588], [1140, 513], [1000, 467], [884, 446]]), "carbon", { arc: [-4.6, 4.6] }), ...[930, 1040, 1150, 1260].map((x) => p.box([x - X0, 0, 420 + (x - 900) * 0.22], [6, 60, 60 + (x - 900) * 0.16], "carbon"))], "carbon", { phase: 7.5 }), P.fanBlades);
}

function blades(M, part, id, { spans = 3, chords = 2, material, root = 0, platform = 2.5, shroud = 0, inner = 0, foot = 0, fins = 0, holes = 0 } = {}) {
  const row = ROW.get(id), s = sectionsOf(row, spans), mat = material ?? (row.id.startsWith("ipc") ? "titanium" : "nickel"), hub = row.hub, tip = row.tip;
  M.add(p.aerofoil("x", row.count, s, mat, { chords }), part);
  const x0 = Math.min(hub.le[0], hub.te[0]) - 3, x1 = Math.max(hub.le[0], hub.te[0]) + 3, grow = (hub.te[1] - hub.le[1]) / (hub.te[0] - hub.le[0]), r0 = hub.le[1] - grow * 3, r1 = hub.te[1] + grow * 3;
  if (platform) M.add(ring(x0, x1, [r0 + 0.4, r1 + 0.4], [r0 - platform, r1 - platform], mat), part);
  if (root) M.add(p.array("x", row.count, [p.box([(x0 + x1) / 2 - X0, 0, (r0 + r1) / 2 - platform - root / 2], [(x1 - x0) * 0.86, Math.max(3, (2 * Math.PI * r0 / row.count) * 0.46), root], mat), ...(root > 14 ? [0.3, 0.62, 0.9].map((f, k) => p.box([(x0 + x1) / 2 - X0, 0, (r0 + r1) / 2 - platform - root * f], [(x1 - x0) * 0.86, (2 * Math.PI * r0 / row.count) * [0.78, 0.68, 0.56][k], root * 0.13], mat)) : [])], mat), part);
  const g = (tip.te[1] - tip.le[1]) / (tip.te[0] - tip.le[0] || 1), a0 = Math.min(tip.le[0], tip.te[0]) - 2, a1 = Math.max(tip.le[0], tip.te[0]) + 2, q0 = tip.le[1] - g * 2, q1 = tip.te[1] + g * 2;
  if (shroud) { M.add(ring(a0, a1, [q0 + shroud, q1 + shroud], [q0 - 0.4, q1 - 0.4], mat), part); for (let k = 0; k < fins; k++) { const f = fins === 1 ? 0.7 : 0.22 + (0.56 * k) / (fins - 1), x = mix(a0, a1, f), r = mix(q0, q1, f); M.add(ring(x - 1.4, x + 1.4, r + shroud + 11, r + shroud - 0.5, mat), part); } }
  if (foot) M.add(ring(a0 - 4, a1 + 4, [q0 + foot, q1 + foot], [q0 - 0.4, q1 - 0.4], mat, { density: 0.8 }), part);
  if (inner) { M.add(ring(x0 - 2, x1 + 2, [r0 - platform, r1 - platform], [r0 - platform - inner, r1 - platform - inner], mat, { density: 0.7 }), part); }
  void holes;
}

function bearing(M, part, b) {
  const x = b.xe, half = b.width / 2, d = b.element.d, in1 = b.inner_race_r ?? b.pitch_r - d / 2, out0 = b.outer_race_r ?? b.pitch_r + d / 2;
  if (b.type === "ball") {
    M.many(p.turned("x", at([[x - half, b.bore_r], [x - half, in1 + d * 0.2], [x - d * 0.36, in1 + d * 0.2], [x - d * 0.2, in1 + d * 0.05], [x, in1], [x + d * 0.2, in1 + d * 0.05], [x + d * 0.36, in1 + d * 0.2], [x + half, in1 + d * 0.2], [x + half, b.bore_r]]), "steel"), part);
    M.many(p.turned("x", at([[x - half, b.outer_r], [x - half, out0 - d * 0.2], [x - d * 0.36, out0 - d * 0.2], [x - d * 0.2, out0 - d * 0.05], [x, out0], [x + d * 0.2, out0 - d * 0.05], [x + d * 0.36, out0 - d * 0.2], [x + half, out0 - d * 0.2], [x + half, b.outer_r]]), "steel"), part);
    M.add(p.array("x", b.elements, [p.sphere([x - X0, 0, b.pitch_r], d / 2, "steel")], "steel"), part);
    for (const s of [-1, 1]) M.add(ring(x + s * d * 0.44 - 3, x + s * d * 0.44 + 3, b.pitch_r + d * 0.17, b.pitch_r - d * 0.17, "steel"), part);
    M.add(p.array("x", b.elements, [p.box([x - X0, 0, b.pitch_r], [d * 0.9, 3.4, d * 0.3], "steel")], "steel", { phase: 180 / b.elements }), part);
  } else {
    M.add(ring(x - half, x + half, in1, b.bore_r, "steel"), part); M.add(ring(x - half, x + half, b.outer_r, out0, "steel"), part);
    for (const s of [-1, 1]) { M.add(ring(x + s * (half - 2) - 2, x + s * (half - 2) + 2, in1 + d * 0.22, in1 - 0.2, "steel"), part); M.add(ring(x + s * (b.element.l / 2 + 3) - 2, x + s * (b.element.l / 2 + 3) + 2, b.pitch_r + d * 0.18, b.pitch_r - d * 0.18, "steel"), part); }
    M.add(p.array("x", b.elements, [p.cyl([x - X0, 0, b.pitch_r], "x", d / 2, b.element.l, "steel")], "steel"), part);
  }
  if (b.squeeze_film) for (const s of [-1, 1]) M.add(ring(x + s * (half - 4) - 1.3, x + s * (half - 4) + 1.3, b.outer_r + 3.4, b.outer_r - 0.4, "steel"), part);
  M.add(p.array("x", 6, [p.cyl([x + half + 16 - X0, 0, b.pitch_r + 4], unit([1, 0, -0.18]), 2.6, 26, "steel"), p.cyl([x + half + 26 - X0, 0, b.pitch_r + 16], "z", 3.6, 24, "steel")], "steel", { phase: 11 }), part);
}

export function inside(M, P) {
  const partOf = (l) => {
    const id = l.id;
    if (/^spinner/.test(id)) return P.spinner;
    if (/^(fan-disc|annulus)/.test(id)) return P.fanDisc;
    if (/^(fan-shaft|lp-turbine-shaft|lp-centre|lp-stub|lp-shaft|lp-rear)/.test(id)) return P.lpShaft;
    if (/^lpt-disc/.test(id)) return P.lpt;
    if (/^ipc-disc/.test(id)) return P.ipc;
    if (/^(ip-front-stub|ip-drum|ip-rear-stub|ip-tone|ip-turbine-shaft|ip-bearing-stub)/.test(id)) return P.ipShaft;
    if (/^(ipt-disc|ip-rear-triple|ip-bearing-triple)/.test(id)) return P.ipt;
    if (/^hpc-disc/.test(id)) return P.hpc;
    if (/^(hp-front|hp-bevel|hp-cone)/.test(id)) return P.hpShaft;
    if (/^hpt-(disc|rear|triple)/.test(id)) return P.hpt;
    if (/^fbh|^splitter|^core-inlet|^igv-inner/.test(id)) return P.fbh;
    if (/^bypass|^ogv-support/.test(id)) return P.fairings;
    if (/^ipc-(front|rear)-case|^ipc-case/.test(id)) return P.ipcCase;
    if (/^intercase|^ip-location|^hp-location/.test(id)) return P.intercase;
    if (/^hpc-/.test(id)) return P.hpcCase;
    if (/^comb-|^diffuser/.test(id)) return P.combCase;
    if (/^liner/.test(id)) return P.combustor;
    if (/^(hub|support|hpt-outer|buffer|hpt-inner|chamber|hp-bearing|ip-bearing|inter-shaft)/.test(id)) return P.bearingSupport;
    if (/^ip-ngv/.test(id)) return P.ipt;
    if (/^(lp1|lpt-front|lpt-inter)/.test(id)) return P.lpt;
    if (/^(turbine-case|lpt-case)/.test(id)) return P.turbineCase;
    if (/^tbh/.test(id)) return P.tbh;
    return P.fanCase;
  };
  const skip = new Set(["annulus-filler", "intercase-strut-front-wall", "intercase-strut-rear-wall", "ogv-support-strut", "fbh-sump-front", "fbh-sump-rear", "comb-rear-flange", "hpc-flange", "lpt-case-ring-6", "fan-panel-post-1", "spinner-support", "ipc-case-ring"]);
  const under = { "lpt-case-ring-2": 849, "lpt-case-ring-3": 911, "lpt-case-ring-4": 922, "lpt-case-ring-5": 951 };
  for (const l of DATA.loops) if (!skip.has(l.id)) M.many(p.turned("x", at(under[l.id] ? l.loop.map(([x, r]) => [x, Math.min(r, under[l.id])]) : l.loop), l.material, { density: thinned(l), ...(/^spinner(-tip)?$/.test(l.id) ? { skin: true } : {}) }), partOf(l));
  const slice = (id, arc, count, phase = 0, density) => { const l = LOOP.get(id); return p.array("x", count, p.turned("x", at(l.loop), l.material, { arc, density: density ?? thinned(l) }), l.material, { phase }); };
  M.add(slice("intercase-strut-front-wall", [-3.4, 3.4], 10, 18), P.intercase); M.add(slice("intercase-strut-rear-wall", [-3.4, 3.4], 10, 18), P.intercase);
  M.add(slice("ogv-support-strut", [-1.1, 1.1], 10, 18, 0.6), P.fairings);
  M.add(slice("ipc-case-ring", [-13.5, 13.5], 10, 0), P.ipcCase);
  M.add(p.array("x", 10, [ring(2316, 2338, [606, 606], [578, 578], "titanium", { deg: [-13.5, 13.5] })], "titanium"), P.ipcCase);
  for (const id of ["fbh-sump-front", "fbh-sump-rear"]) M.many(p.turned("x", at(LOOP.get(id).loop), "titanium", { arc: [152, 208], density: thinned(LOOP.get(id)) }), P.fbh);
  M.many(p.turned("x", at(LOOP.get("spinner-support").loop), "titanium"), P.spinner);
  M.add(p.array("x", 12, [p.box([1580 - X0, 0, 300], [140, 5, 90], "titanium"), p.box([1770 - X0, 0, 300], [60, 5, 90], "titanium")], "titanium"), P.fbh);

  fanBlade(P, M);
  M.add(p.array("x", 24, [p.box([1080 - X0, 0, 372], [300, 4, 16], "titanium"), p.cyl([905 - X0, 0, 412], "x", 7, 46, "steel")], "titanium", { phase: 7.5 }), P.fanDisc);
  blades(M, P.ogv, "ogv", { spans: 10, chords: 4, material: "titanium", platform: 6, foot: 7 });
  M.add(p.array("x", ROW.get("ogv").count, [...[-0.36, 0.36].flatMap((f) => [p.cyl([1968 + f * 230 - X0, 0, 1510], "z", 7, 50, "steel"), p.cyl([1968 + f * 230 - X0, 0, 1537 - f * 26], "z", 13, 7, "steel")]), ...[-0.3, 0.3].map((f) => p.cyl([1794 + f * 200 - X0, 0, 866 + f * 34], "z", 7, 30, "steel"))], "steel"), P.ogv);
  blades(M, P.fbh, "ess", { spans: 4, chords: 3, material: "titanium", platform: 4, foot: 4 });
  blades(M, P.vanesIn, "igv", { spans: 3, chords: 3, material: "titanium", platform: 0 });
  M.add(p.array("x", 34, [p.cyl(add([1950 - X0, 0, 588], [0, 0, 0]), unit([76, 0, 87]), 9, 118, "titanium"), p.cyl([1896 - X0, 0, 452], unit([0.3, 0, 1]), 8, 44, "titanium")], "titanium"), P.vanesIn);
  for (let k = 1; k <= 8; k++) { blades(M, P.ipc, `ipc-r${k}`, { spans: k < 4 ? 4 : 3, chords: k < 3 ? 3 : 2, root: 15 - k * 0.6 }); const v = k < 3; blades(M, P.ipcCase, `ipc-s${k}`, { spans: 3, chords: 2, material: k > 5 ? "nickel" : "titanium", platform: 2, inner: 6, foot: v ? 0 : 7 }); if (v) M.add(p.array("x", ROW.get(`ipc-s${k}`).count, [p.cyl([[2165, 2303][k - 1] - X0, 0, [568, 536][k - 1]], "z", 6, 54, "titanium")], "titanium"), P.ipcCase); }
  for (let k = 1; k <= 6; k++) { blades(M, P.hpc, `hpc-r${k}`, { spans: 2, chords: 2, material: k < 4 ? "titanium" : "nickel", root: 11 }); blades(M, P.hpcCase, `hpc-s${k}`, { spans: 2, chords: 2, platform: 2, inner: 4, foot: 6 }); }
  blades(M, P.hpt, "hp-ngv", { spans: 2, chords: 4, platform: 5, foot: 5 });
  blades(M, P.hpt, "hpt", { spans: 3, chords: 4, platform: 4, root: 32, shroud: 4, fins: 2 });
  blades(M, P.ipt, "ip-ngv", { spans: 3, chords: 4, platform: 5, foot: 5 });
  blades(M, P.ipt, "ipt", { spans: 4, chords: 3, platform: 3.4, root: 38, shroud: 3, fins: 2 });
  for (let k = 1; k <= 5; k++) { blades(M, P.lpt, `lpt-v${k}`, { spans: 3, chords: 3, platform: 3.4, foot: 6 }); blades(M, P.lpt, `lpt-r${k}`, { spans: 4, chords: 3, platform: 3, root: 20, shroud: 3, fins: 2 }); }
  for (const [id, part] of [["ipc-r1", P.ipcCase], ["ipc-r2", P.ipcCase], ["hpc-r1", P.hpcCase]]) { const { le, te } = ROW.get(id).tip; M.add(ring(le[0] - 6, te[0] + 6, [le[1] + 4, te[1] + 4], [le[1] + 1, te[1] + 1], "aluminium", { density: 0.6 }), part); }
  for (const [xe, r, w] of [[3955, 428, 44], [4202, 600, 40], [4396, 745, 48], [4526, 820, 58], [4686, 886, 58], [4836, 912, 60], [5010, 912, 66]]) { M.add(ring(xe - w / 2, xe + w / 2, r + 9, r + 1.5, "nickel", { density: 0.24 }), P.turbineCase); M.add(ring(xe - w / 2, xe + w / 2, r + 11, r + 9, "nickel"), P.turbineCase); M.add(p.array("x", 36, [p.box([xe - X0, 0, r + 6], [w, 1.6, 11], "nickel")], "nickel"), P.turbineCase); }

  { const t = ROW.get("tbh-vane"); M.add(p.array("x", t.count, [...[-1, 1].flatMap((s) => [0, 1, 2].map((k) => { const u0 = 5140 + k * 76, u1 = u0 + 76, y0 = s * [4, 15, 13][k], y1 = s * [15, 13, 3][k]; return p.box([(u0 + u1) / 2 - X0, (y0 + y1) / 2, 750], [Math.hypot(76, y1 - y0) + 1, 3.4, 262], "nickel", { u: unit([76, y1 - y0, 0]), v: unit([-(y1 - y0), 76, 0]) }); })), p.box([5180 - X0, 0, 750], [3, 28, 250], "nickel"), p.box([5250 - X0, 0, 750], [3, 28, 250], "nickel"), p.cyl([5215 - X0, 0, 740], "z", 8, 300, "steel")], "nickel", { phase: 360 / 28 }), P.tbh); M.add(p.array("x", 14, [p.box([5200 - X0, 0, 510], [150, 5, 170], "nickel")], "nickel", { phase: 360 / 28 }), P.tbh); }
  { const n = 10; M.add(p.array("x", n, [...[-1, 1].flatMap((s) => [p.box([2976 - X0, s * 13, 362], [46, 3.4, 120], "titanium", { u: unit([46, s * 10, 0]), v: unit([-s * 10, 46, 0]) }), p.box([3024 - X0, s * 14, 350], [56, 3.4, 116], "titanium", { u: unit([56, -s * 9, 0]), v: unit([s * 9, 56, 0]) })])], "titanium", { phase: 18 }), P.intercase); M.add(p.array("x", 5, [p.cyl([3006 - X0, 6, 360], "z", 7, 190, "steel")], "steel", { phase: 54 }), P.intercase); }
  { const a = []; for (const s of [-1, 1]) a.push(p.box([4090 - X0, s * 7, 448], [56, 3, 92], "nickel", { u: unit([56, 0, 10]), v: [0, 1, 0] })); a.push(p.cyl([4070 - X0, 0, 519], "z", 5.2, 66, "steel"), p.cyl([4070 - X0, 0, 554], "z", 10, 9, "steel"), p.box([4110 - X0, 0, 300], [70, 6, 190], "nickel")); M.add(p.array("x", 12, a, "nickel"), P.bearingSupport); }
  M.add(p.array("x", 10, [p.tube([4111 - X0, 0, 190], "z", 8.7, 7.8, 74, "steel"), p.tube([4118 - X0, 0, 390], "z", 7.4, 6.4, 330, "steel"), p.tube([4111 - X0, 0, 228], "z", 12, 8, 12, "steel")], "steel", { phase: 15, sweep: 300 }), P.bearingSupport);

  for (const b of DATA.bearings) bearing(M, P.bearings, b);
  const outside = new Set(["hpc-case-2", "hpc-comb", "comb-turbine", "lpt-case-rear", "tbh-nozzle", "tbh-plug", "strut-bolts"]);
  const holder = { "spinner-disc": "spinner", "disc-fanshaft": "lpShaft", "ipc1-stub": "ipShaft", "stub-tube": "ipShaft", "ipc6-stub": "ipShaft", "hpc4-5": "hpc", "hpc-hpt": "hpt", "hpt-seal": "hpt", "ipt-shaft": "ipt", "lpt1-2": "lpt", "lpt2-3": "lpt", "lpt3-4": "lpt", "lpt4-5": "lpt", "lp-cone": "lpShaft", "fbh-igv": "fbh", "igv-inner": "fbh", "ipc-front-rear": "ipcCase", "ipc-inter": "intercase", "inter-hpc": "intercase", "comb-inner": "combCase", "lp1-panel": "lpt", "lpt-case-front": "turbineCase", "lpt-case-mid": "turbineCase", "case-front": "fanCase", "case-rear": "fanCase" };
  for (const j of DATA.joints) { if (outside.has(j.id)) continue; const part = P[holder[j.id] ?? (j.id.startsWith("tbh") ? "tbh" : "bearingSupport")]; M.add(bolts(j.xe, j.r, j.bolts, j.bolt_d_mm, j.bolt_length_mm ? j.bolt_length_mm * 0.7 : j.bolt_d_mm * 2.6), part); }

  const SEALS = [[1430, 1505, 150, 7, "lpShaft"], [1840, 1885, 146, 5, "ipShaft"], [2540, 2580, 124, 5, "lpShaft"], [3180, 3225, 118, 6, "hpShaft"], [4056, 4070, 118, 5, "bearingSupport"], [4081, 4097, 118, 8, "bearingSupport"], [4245, 4260, 118, 8, "bearingSupport"], [4264, 4279, 118, 5, "bearingSupport"], [4880, 4940, 84, 8, "lpShaft"]];
  for (const [x0, x1, r, n, id] of SEALS) for (let k = 0; k < n; k++) { const x = x0 + ((x1 - x0) * (k + 0.5)) / n; M.add(ring(x - 0.9, x + 0.9, r + 4.6, r - 1, "steel"), P[id]); }
  for (const [xe, r, id] of [[2196, 384, "ipc"], [2330, 384, "ipc"], [2446, 382, "ipc"], [2548, 380, "ipc"], [2640, 376, "ipc"], [2726, 368, "ipc"], [2806, 356, "ipc"], [3184, 279, "hpc"], [3254, 281, "hpc"], [3320, 286, "hpc"], [3388, 290, "hpc"], [3456, 294, "hpc"], [4447, 552, "lpt"], [4602, 600, "lpt"], [4760, 602, "lpt"], [4928, 586, "lpt"]]) for (let k = -1; k < 2; k++) M.add(ring(xe + k * 7 - 0.8, xe + k * 7 + 0.8, r + 6, r - 2, id === "ipc" ? "titanium" : "nickel"), P[id]);

  for (let k = 0; k < 5; k++) { const x0 = 3696 + k * 32, x1 = x0 + 35, o = (x) => mix(398, 376, (x - 3690) / 190), i = (x) => mix(318, 284, (x - 3690) / 190); M.add(p.array("x", 20, [ring(x0, x1, [o(x0) + 2, o(x1) + 5], [o(x0) - 2, o(x1) + 1], "nickel", { deg: [-8.7, 8.7] }), ...[-6, 6].flatMap((d) => [p.cyl(C((x0 + x1) / 2 - X0, o(x0) + 9, d), out(d), 2.4, 18, "nickel")])], "nickel", { phase: k % 2 ? 9 : 0 }), P.combustor); M.add(p.array("x", 20, [ring(x0, x1, [i(x0) + 2, i(x1) - 1], [i(x0) - 2, i(x1) - 5], "nickel", { deg: [-8.7, 8.7] }), ...[-6, 6].map((d) => p.cyl(C((x0 + x1) / 2 - X0, i(x0) - 9, d), out(d), 2.4, 18, "nickel"))], "nickel", { phase: k % 2 ? 9 : 0 }), P.combustor); }
  M.add(p.array("x", 40, [p.tube([3752 - X0, 0, 399], "z", 9, 7, 16, "nickel"), p.tube([3790 - X0, 0, 394], "z", 7, 5.4, 16, "nickel"), p.tube([3752 - X0, 0, 303], "z", 9, 7, 16, "nickel"), p.tube([3790 - X0, 0, 297], "z", 7, 5.4, 16, "nickel")], "nickel"), P.combustor);
  { const arm = [[3563, 452], [3568, 440], [3585, 408], [3606, 372], [3632, 344]].map(([x, r]) => [x - X0, 0, r]), way = unit([1, 0, 0.1]), head = [3654 - X0, 0, 336]; M.add(p.array("x", 20, [...arm.slice(1).map((q, i) => p.box(mul(add(arm[i], q), 0.5), [size(sub(q, arm[i])) + 5, 26, 15], "nickel", { u: unit(sub(q, arm[i])), v: [0, 1, 0], hollow: 4, r: 4 })), p.wire(arm.map((q) => add(q, [0, 0, 0])), 3, "steel"), p.tube(head, way, 31, 27.6, 42, "nickel"), p.tube(add(head, [5, 0, 0]), way, 21, 18.4, 36, "nickel"), p.cyl(add(head, [-6, 0, -1]), way, 9.5, 40, "nickel"), p.cone(add(head, [24, 0, 2]), way, [22, 33], 14, "nickel", { inner: 20.6, inner2: 31.4 }), p.array(way, 12, [p.box(add(head, [-8, 0, 24.2]), [22, 1.4, 6.6], "nickel")], "nickel", { at: head }), p.array(way, 8, [p.box(add(head, [-10, 0, 13.8]), [18, 1.4, 8.4], "nickel")], "nickel", { at: head }), p.tube(add(head, [16, 0, 1.6]), way, 41, 32, 5, "nickel")], "nickel", { phase: -2 }), P.injectors); }
  M.add(p.array("x", 20, [p.box([3676 - X0, 0, 338], [4, 96, 92], "nickel"), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => p.cyl([3676 - X0, a * 42, 338 + b * 40], "x", 3, 22, "nickel")))], "nickel", { phase: -2 }), P.combustor);
  M.add(p.array("x", 80, [p.box([3596 - X0, 0, 324], [34, 2, 36], "nickel")], "nickel"), P.combCase);

  { const top = [2985 - X0, 0, -138], foot = [3027 - X0, 0, -578], way = unit(sub(foot, top)); M.add(p.array("x", 46, [p.box([3006 - X0, 0, 124], [32, 5, 9], "steel", { u: unit([1, 0, 0.55]), v: [0, 1, 0] })], "steel"), P.hpShaft); M.many([p.tube(mul(add(top, foot), 0.5), way, 18, 12, size(sub(foot, top)), "steel"), p.cone(add(top, mul(way, 12)), way, [18, 36], 34, "steel", { inner: 12 }), p.array(way, 27, [p.box(add(add(top, mul(way, 14)), mul(H.across(way), 30)), [30, 4.4, 9], "steel", { u: way, v: H.cross(way, H.across(way)) })], "steel", { at: add(top, mul(way, 14)) }), p.tube(add(top, mul(way, 60)), way, 34, 26, 18, "steel"), p.array(way, 11, [p.sphere(add(add(top, mul(way, 60)), mul(H.across(way), 22)), 5, "steel")], "steel", { at: add(top, mul(way, 60)) }), p.tube(add(top, mul(way, 60)), way, 18.6, 18, 18, "steel"), p.tube(add(top, mul(way, 235)), way, 40, 37, 330, "titanium"), p.tube(add(foot, mul(way, -8)), way, 26, 18, 40, "steel")], P.drive);
    const gb = [2930 - X0, 0, -680], down = [2366 - X0, -31, -1698], start = add(gb, [-70, 4, -30]), run = unit(sub(down, start)), meet = add(start, mul(sub(down, start), 0.772)), L = size(sub(meet, start)), M2 = size(sub(down, meet)); M.many([p.cone(add(gb, [90, 0, 44]), "z", [48, 30], 26, "steel", { inner: 14 }), p.array("z", 32, [p.box(add(gb, [90 + 40, 0, 44]), [9, 4, 22], "steel")], "steel", { at: add(gb, [90, 0, 44]) }), p.cone(add(gb, [30, 0, 6]), "x", [30, 46], 24, "steel", { inner: 14 }), p.cyl(add(gb, [-10, 0, 6]), "x", 13, 190, "steel"), p.cone(add(gb, [-88, 0, 4]), "x", [44, 30], 24, "steel", { inner: 13 }), ...[-54, 62].map((x) => p.tube(add(gb, [x, 0, 6]), "x", 32, 13, 16, "steel")), p.tube(mul(add(start, meet), 0.5), run, 21, 16, L, "steel"), p.tube(add(start, mul(run, L / 2 + 20)), run, 41, 38.4, L - 40, "aluminium"), ...[0.12, 0.52].map((f) => p.tube(add(start, mul(run, L * f)), run, 47, 41, 22, "aluminium")), p.tube(add(start, mul(run, L * 0.52)), run, 38.6, 21, 14, "steel"), p.tube(add(meet, mul(run, -7)), run, 56, 38, 14, "aluminium"), p.tube(add(meet, mul(run, -16)), run, 38.6, 21, 14, "steel"), p.cone(add(start, mul(run, 10)), run, [40, 22], 26, "steel", { inner: 14 })], P.drive);
    M.many([p.tube(mul(add(meet, down), 0.5), run, 20, 15, M2, "steel"), p.tube(add(meet, mul(run, M2 * 0.44)), run, 41, 38.4, M2 * 0.88, "aluminium"), p.tube(add(meet, mul(run, 7)), run, 56, 38, 14, "aluminium"), p.tube(add(meet, mul(run, 16)), run, 38.6, 20, 14, "steel"), p.array(run, 8, [p.cyl(add(meet, mul(H.across(run), 48.6)), run, 3.4, 36, "steel")], "steel", { at: meet }), p.tube(add(meet, mul(run, M2 * 0.8)), run, 58, 41, 16, "aluminium")], P.gearbox); }
  return { loops: DATA.loops.length, rows: DATA.rows.length, blades: DATA.rows.reduce((s, r) => s + r.count, 0) };
}
