import { MATERIALS, materialClass } from "../../skills/xray/kit/xray-kit.mjs";
import { fair } from "../../skills/xray/examples/rolls-royce-trent-970/shape.mjs";
import { EDGE, LINES, between } from "../../skills/xray/examples/rolls-royce-trent-970/lines.mjs";
import { fanPoint, sectionsFor } from "../../skills/xray/examples/rolls-royce-trent-970/inside.mjs";
import { thin } from "../../skills/xray/kit/settle.mjs";

const RAD = Math.PI / 180, MU6 = { aluminium: 0.0096, carbon: 0.0057, titanium: 0.0154, nickel: 0.031 };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => { const l = Math.hypot(...a) || 1; return mul(a, 1 / l); };

export function engineSkins() {
  const at = [], n = [], uv = [], tris = [], groups = [];
  const vertex = (p, q, a = 0, b = 0) => { at.push(p); n.push(q); uv.push([a, b]); return at.length - 1; };
  const sheet = (rows, cols, make) => { const base = at.length; for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) vertex(...make(r / rows, c / cols, r, c)); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const k = base + r * (cols + 1) + c; tris.push([k, k + 1, k + cols + 2], [k, k + cols + 2, k + cols + 1]); } };
  const group = (part, material, kind, make, solidOnly = false) => { const v0 = at.length, t0 = tris.length; make(); const base = MATERIALS[material].mu; groups.push({ part, kind, v0, v1: at.length, t0, t1: tris.length, mu: solidOnly ? 0 : MU6[material], sort: materialClass(base) }); };
  const wind = (deg, r) => [Math.sin(deg * RAD) * r, Math.cos(deg * RAD) * r];
  const fine = (line, step) => { const out = []; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]); } out.push(line.at(-1)); return out; };
  function skin(part, material, line, thick, { outer, inner, deg = [0, 360], face = 1, step = 420 }) {
    const pts = fine(thin(line.map(([x, r]) => [x, r, 0]), 0.6).map(([x, r]) => [x, r]), step), slope = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(-(b[1] - a[1]) / l) * face, ((b[0] - a[0]) / l) * face]; });
    const back = pts.map(([x, r], i) => [x - slope[i][0] * thick, Math.max(0.3, r - slope[i][1] * thick)]), wide = Math.max(...pts.map((p) => p[1])), whole = deg[1] - deg[0] > 359.9, cols = Math.max(4, Math.round(((deg[1] - deg[0]) / 360) * (wide > 1100 ? 132 : wide > 700 ? 96 : 72)));
    const side = (list, sign) => sheet(list.length - 1, cols, (_, c, r) => { const d = deg[0] + (deg[1] - deg[0]) * c, [y, z] = wind(d, 1), [x, q] = list[r]; return [[x, y * q, z * q], [slope[r][0] * sign, y * slope[r][1] * sign, z * slope[r][1] * sign]]; });
    group(part, material, outer, () => side(pts, 1));
    group(part, material, inner, () => {
      side(back, -1);
      for (const [r, s] of [[0, -1], [pts.length - 1, 1]]) if (pts[r][1] > 1) sheet(1, cols, (t, c) => { const [y, z] = wind(deg[0] + (deg[1] - deg[0]) * c, 1), [x, q] = t ? back[r] : pts[r]; return [[x, y * q, z * q], norm([slope[r][1] * face * s, -slope[r][0] * face * y * s, -slope[r][0] * face * z * s])]; });
      if (!whole) for (const [d, s] of [[deg[0], -1], [deg[1], 1]]) { const [y, z] = wind(d, 1), t = wind(d + 90, s); sheet(pts.length - 1, 1, (_, c, r) => { const [x, q] = c ? back[r] : pts[r]; return [[x, y * q, z * q], [0, t[0], t[1]]]; }); }
    });
  }
  const O = LINES.outer, T = LINES.throat, cut = 0.35, halves = [["right", [cut, 180 - cut]], ["left", [180 + cut, 360 - cut]]], swap = (side, a, b) => (side === "right" ? [a, b] : [360 - b, 360 - a]);
  skin("inlet", "aluminium", between(O, EDGE.lip, EDGE.joint), 3.2, { outer: "lip", inner: "lip", step: 120 });
  skin("inlet", "aluminium", between(T, EDGE.lip, EDGE.joint), 3.2, { outer: "lip", inner: "lip", face: -1, step: 120 });
  skin("inlet", "carbon", between(O, EDGE.joint, EDGE.front - 2), 2.6, { outer: "paint", inner: "carbon" });
  skin("inlet", "carbon", between(T, EDGE.joint, 20), 1.3, { outer: "liner", inner: "carbon", face: -1 });
  for (const [side, deg] of halves) {
    skin(`fan-cowl-${side}`, "carbon", between(O, 3, EDGE.cowl - 3), 3.4, { outer: "paint", inner: "carbon", deg });
    skin(`reverser-${side}`, "carbon", between(O, EDGE.cowl + 3, 4440), 2, { outer: "paint", inner: "carbon", deg });
    skin(`reverser-${side}`, "titanium", between(O, 4440, EDGE.exit), 3, { outer: "paint", inner: "nozzle", deg });
    skin(`reverser-${side}`, "carbon", between(LINES.duct, 2036, 2400), 3, { outer: "liner", inner: "carbon", deg: swap(side, 12, 171), face: -1 });
    skin(`reverser-${side}`, "carbon", between(LINES.duct, 2884, EDGE.exit - 6), 1.4, { outer: "liner", inner: "carbon", deg: swap(side, 12, 171), face: -1 });
    skin(`reverser-${side}`, "carbon", between(LINES.core, 2056, 4230), 1.6, { outer: "coreCowl", inner: "carbon", deg: swap(side, 13, 168) });
    skin(`reverser-${side}`, "carbon", between(LINES.core, 4230, 4690), 1.6, { outer: "coreCowl", inner: "carbon", deg: swap(side, 22, 168) });
  }
  skin("exhaust", "nickel", LINES.nozzleIn, 2.2, { outer: "nozzle", inner: "nozzle", face: -1 });
  skin("exhaust", "nickel", LINES.nozzleOut, 1.6, { outer: "nozzle", inner: "nozzle" });
  skin("exhaust", "titanium", LINES.plug, 1.8, { outer: "plug", inner: "nozzle", step: 200 });
  skin("spinner", "carbon", fair([[-790, 0.5], [-782, 9], [-746, 28], [-560, 126], [-300, 263], [-51, 394.4], [40, 430], [77, 440]], 5), 7.5, { outer: "spinner", inner: "carbon", step: 120 });
  group("fan-blades", "titanium", "blade", () => {
    const spans = 17, chords = 9, e = 0.004;
    for (let k = 0; k < 24; k++) for (const s of [-1, 1]) sheet(spans, chords, (f, c) => {
      const u = (1 - Math.cos(c * Math.PI)) / 2, uu = Math.min(1 - e, Math.max(e, u)), ff = Math.min(1 - e, Math.max(e, f)), turn = k * 15, P = (a, b, q = s) => fanPoint(a, b, q, turn);
      const q = norm(cross(sub(P(ff + e, uu), P(ff - e, uu)), sub(P(ff, uu + e), P(ff, uu - e)))), out = sub(P(ff, uu), P(ff, uu, 0));
      return [P(f, u), dot(q, out) < 0 ? mul(q, -1) : q, u, f];
    });
  }, true);
  group("outlet-guide-vanes", "titanium", "titanium", () => {
    const { count, sections } = sectionsFor("ogv", 8), e = 0.01;
    const point = (f, u, side, turn) => {
      const k = Math.min(sections.length - 2, Math.floor(f * (sections.length - 1))), t = f * (sections.length - 1) - k, mix = (key) => sections[k][key] + (sections[k + 1][key] - sections[k][key]) * t, chord = mix("chord"), st = mix("stagger") * RAD, r = mix("r") + (mix("r2") - mix("r")) * u;
      const along = (u - 0.5) * chord, bow = 4 * mix("camber") * chord * u * (1 - u) + (side * mix("thick") / 2) * Math.pow(Math.max(0, 4 * u * (1 - u)), 0.55), a = turn + (along * Math.sin(st) + bow * Math.cos(st)) / r;
      return [mix("x") + along * Math.cos(st) - bow * Math.sin(st), -r * Math.sin(a), r * Math.cos(a)];
    };
    for (let k = 0; k < count; k++) for (const s of [-1, 1]) sheet(7, 6, (f, c) => { const u = (1 - Math.cos(c * Math.PI)) / 2, uu = Math.min(1 - e, Math.max(e, u)), ff = Math.min(1 - e, Math.max(e, f)), turn = (k / count) * Math.PI * 2, P = (a, b, q = s) => point(a, b, q, turn), q = norm(cross(sub(P(ff + e, uu), P(ff - e, uu)), sub(P(ff, uu + e), P(ff, uu - e)))), out = sub(P(ff, uu), P(ff, uu, 0)); return [P(f, u), dot(q, out) < 0 ? mul(q, -1) : q]; });
  }, true);
  return { at, n, uv, tris, groups };
}
