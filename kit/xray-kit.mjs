import { beamNest, beamSmoothPoints } from "./beam.mjs";
export const MATERIALS = {
  air: { mu: 0, photo: 0, label: "air" },
  foam: { mu: 0.004, photo: 0.04, label: "foam" },
  paper: { mu: 0.012, photo: 0.09, label: "paper" },
  plastic: { mu: 0.022, photo: 0.05, label: "plastic" },
  nylon: { mu: 0.02, photo: 0.06, label: "nylon" },
  polycarbonate: { mu: 0.022, photo: 0.068, label: "polycarbonate" },
  polysulfone: { mu: 0.025, photo: 0.143, label: "polysulfone" },
  polyester: { mu: 0.026, photo: 0.07, label: "polyester" },
  ptfe: { mu: 0.039, photo: 0.092, label: "PTFE" },
  silicone: { mu: 0.028, photo: 0.28, label: "silicone rubber" },
  fibreglass: { mu: 0.046, photo: 0.3, label: "fibreglass" },
  betacloth: { mu: 0.066, photo: 0.38, label: "beta cloth" },
  cork: { mu: 0.005, photo: 0.06, label: "cork" },
  rubber: { mu: 0.03, photo: 0.3, label: "rubber" },
  mica: { mu: 0.06, photo: 0.4, label: "mica" },
  pcb: { mu: 0.055, photo: 0.34, label: "FR4 board" },
  glass: { mu: 0.07, photo: 0.36, label: "glass" },
  opticalglass: { mu: 0.24, photo: 0.8, label: "optical glass" },
  aluminium: { mu: 0.075, photo: 0.425, label: "aluminium" },
  silicon: { mu: 0.08, photo: 0.485, label: "silicon" },
  ceramic: { mu: 0.11, photo: 0.35, label: "ceramic" },
  ruby: { mu: 0.12, photo: 0.33, label: "ruby" },
  sapphire: { mu: 0.12, photo: 0.33, label: "sapphire" },
  leather: { mu: 0.015, photo: 0.1, label: "leather" },
  titanium: { mu: 0.33, photo: 0.795, label: "titanium" },
  magnesium: { mu: 0.055, photo: 0.37, label: "magnesium alloy" },
  polyimide: { mu: 0.025, photo: 0.07, label: "polyimide flex" },
  nickel: { mu: 1.3, photo: 0.89, label: "nickel silver" },
  cell: { mu: 0.16, photo: 0.72, label: "lithium cell" },
  pvc: { mu: 0.05, photo: 0.5, label: "PVC insulation" },
  fr1: { mu: 0.03, photo: 0.1, label: "paper-phenolic board" },
  cathode: { mu: 0.21, photo: 0.79, label: "alkaline cathode (MnO2)" },
  anode: { mu: 0.41, photo: 0.88, label: "zinc gel anode" },
  zinc: { mu: 1.41, photo: 0.9, label: "zinc" },
  carbon: { mu: 0.03, photo: 0.055, label: "carbon" },
  ferrite: { mu: 0.5, photo: 0.84, label: "ferrite" },
  nichrome: { mu: 1.0, photo: 0.87, label: "nichrome" },
  steel: { mu: 1.05, photo: 0.865, label: "steel" },
  lanthanumflint: { mu: 3.05, photo: 0.94, label: "dense lanthanum glass" },
  lanthanumcrown: { mu: 1.63, photo: 0.93, label: "lanthanum crown glass" },
  niobiumflint: { mu: 0.74, photo: 0.89, label: "niobium phosphate glass" },
  phosphatecrown: { mu: 0.63, photo: 0.88, label: "dense phosphate glass" },
  titaniumflint: { mu: 0.084, photo: 0.42, label: "light flint glass" },
  crownglass: { mu: 0.062, photo: 0.3, label: "crown glass" },
  neodymium: { mu: 3.0, photo: 0.93, label: "neodymium-iron-boron" },
  magnet: { mu: 1.1, photo: 0.9, label: "neodymium" },
  brass: { mu: 1.3, photo: 0.893, label: "brass" },
  copper: { mu: 1.43, photo: 0.89, label: "copper" },
  solder: { mu: 2.6, photo: 0.93, label: "solder" },
  tungsten: { mu: 6.2, photo: 0.93, label: "tungsten" },
  lead: { mu: 5.7, photo: 0.93, label: "lead" },
  tantalum: { mu: 5.8, photo: 0.93, label: "tantalum" },
  bariumtitanate: { mu: 3.0, photo: 0.94, label: "barium titanate" },
  liquidmetal: { mu: 2.1, photo: 0.92, label: "gallium alloy" },
};

export const REFERENCE_KV = 60;

export function hardness(kv = REFERENCE_KV) {
  return Math.pow(REFERENCE_KV / kv, 2.2);
}

export function muOf(material) {
  if (typeof material === "number") return material;
  const found = MATERIALS[material];
  if (!found) throw new Error(`unknown material ${material}`);
  return found.mu;
}

export function photoOf(material) {
  return typeof material === "number" ? null : MATERIALS[material]?.photo ?? null;
}

export function alphaOf(mu, thickness, kv = REFERENCE_KV) {
  const a = 1 - Math.exp(-mu * Math.max(0, thickness) * hardness(kv));
  return a < 0.002 ? 0 : Math.min(0.999, a);
}

const AXES = { x: 0, y: 1, z: 2 };

export const VIEWS = {
  top: { u: 0, v: 1, d: 2, su: 1, sv: 1, name: "top" },
  bottom: { u: 0, v: 1, d: 2, su: -1, sv: 1, name: "bottom" },
  side: { u: 0, v: 2, d: 1, su: 1, sv: -1, name: "side" },
  front: { u: 1, v: 2, d: 0, su: 1, sv: -1, name: "front" },
  edge: { u: 1, v: 2, d: 0, su: 1, sv: -1, name: "edge", faces: "front" },
  above: { u: 0, v: 1, d: 2, su: 1, sv: -1, name: "above", borrow: "top" },
  below: { u: 0, v: 1, d: 2, su: 1, sv: 1, name: "below", faces: "top" },
  back: { u: 0, v: 2, d: 1, su: 1, sv: -1, name: "back", faces: "side" },
  right: { u: 1, v: 2, d: 0, su: 1, sv: -1, name: "right", faces: "front" },
  rear: { u: 1, v: 2, d: 0, su: -1, sv: -1, name: "rear", borrow: "front" },
  intake: { u: 1, v: 2, d: 0, su: -1, sv: -1, name: "intake", borrow: "front" },
  elevation: { u: 0, v: 2, d: 1, su: 1, sv: -1, name: "elevation", faces: "side" },
  profile: { u: 1, v: 2, d: 0, su: 1, sv: -1, name: "profile", faces: "front" },
};

export function viewOf(name) {
  const view = VIEWS[name];
  if (!view) throw new Error(`unknown view ${name}`);
  return view;
}

export function project(point, view) {
  return [point[view.u] * view.su, point[view.v] * view.sv];
}

function faceIn(prim, view) {
  const own = prim.faces[view.faces ?? view.name];
  if (own && !own.trim) return own;
  if (prim.faces.radial) return radialFace(prim, view);
  const lent = view.borrow && prim.faces[view.borrow];
  if (!lent || lent.trim) return latheFace(prim, view);
  const from = VIEWS[view.borrow], fu = from.su * view.su, fv = from.sv * view.sv, turn = (points) => (Array.isArray(points[0][0]) ? points.map(turn) : points.map(([u, v]) => [u * fu, v * fv]));
  return { ...lent, outline: turn(lent.outline), ribs: lent.ribs?.map((rib) => ({ ...rib, points: turn(rib.points) })) };
}

export function radialAt(n, i, j) {
  const az = (((i + 0.5) / n - 0.5) / 0.9375) * Math.PI * 2, el = (((j + 0.5) / n - 0.5) / 0.9375) * Math.PI, c = Math.cos(el);
  return [c * Math.cos(az), c * Math.sin(az), Math.sin(el)];
}

function trimmedTo(prim) {
  const planes = { top: [0, 1, 2, 1], side: [0, 2, 1, -1], front: [1, 2, 0, -1] };
  const trims = Object.entries(prim.faces).filter(([name, face]) => planes[name] && face.outline).map(([name, face]) => ({ at: planes[name], from: face.from ?? -face.depth / 2, to: (face.from ?? -face.depth / 2) + face.depth, loops: Array.isArray(face.outline[0][0]) ? face.outline : [face.outline] }));
  return (q) => trims.every(({ at: [a, b, c, flip], from, to, loops }) => {
    if (q[c] < from || q[c] > to) return false;
    let inside = false;
    const x = q[a], y = q[b] * flip;
    for (const loop of loops) loop.forEach(([ax, ay], i) => { const [bx, by] = loop[(i + 1) % loop.length]; if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay || 1e-9)) inside = !inside; });
    return inside;
  });
}

export function wallOf(prim) {
  const { radial, hollow } = prim.faces ?? {};
  if (!hollow) return prim.wall;
  const { centre, n, r } = radial, step = Math.max(1, Math.floor(n / 48)), within = trimmedTo(prim), gaps = [];
  for (let j = 0; j < n; j += step) for (let i = 0; i < n; i += step) { const k = j * n + i, d = radialAt(n, i, j), gap = r[k] - hollow.r[k]; if (gap > 0.02 && within(centre.map((c, a) => c + d[a] * r[k]))) gaps.push(gap); }
  return gaps.sort((a, b) => a - b)[gaps.length >> 1] ?? 0.02;
}

function radialFace(prim, view) {
  const { radial: { centre, n, r }, hollow } = prim.faces, step = Math.max(1, Math.floor(n / 48)), within = trimmedTo(prim), pts = [];
  for (let j = 0; j < n; j += step) for (let i = 0; i < n; i += step) { const at = j * n + i, d = radialAt(n, i, j), q = centre.map((c, k) => c + d[k] * r[at]); if ((!hollow || r[at] - hollow.r[at] > 0.02) && within(q)) pts.push(project(q, view)); }
  if (pts.length < 3) return null;
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => { const h = []; for (const q of list) { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return { outline: [...half(pts), ...half(pts.reverse())], depth: 2 * Math.max(...r), draft: 0.035, faces: 2, smooth: false };
}

function latheFace(prim, view) {
  const lathe = prim.faces.lathe;
  if (!lathe) return null;
  const prof = lathe.profile, rmax = Math.max(...prof.map(([, r]) => r));
  if (view.d === 0) {
    const ring = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, q = [0, Math.cos(a) * rmax, Math.sin(a) * rmax]; return project(q, view); });
    return { outline: ring, depth: 2 * rmax, faces: 2, smooth: false };
  }
  const other = view.u === 0 ? view.v : view.u;
  const at = (x, r) => { const q = [x, 0, 0]; q[other] = r; return project(q, view); };
  return { outline: [...prof.map(([x, r]) => at(x, r)), ...prof.slice().reverse().map(([x, r]) => at(x, -r))], depth: 2 * rmax, faces: 2, smooth: false };
}

export function axisVector(axis) {
  if (Array.isArray(axis)) {
    const n = Math.hypot(...axis) || 1;
    return axis.map((c) => c / n);
  }
  const out = [0, 0, 0];
  out[AXES[axis]] = 1;
  return out;
}

const num = (n) => (Math.abs(n) < 1e-9 ? "0" : String(Math.round(n * 1000) / 1000));

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const safe = (text) => String(text).replace(/[&<>"]/g, (sign) => ENTITIES[sign]);

function attributes(list) {
  let text = "";
  for (const name in list) {
    const value = list[name];
    if (value !== undefined && value !== null && value !== false) text += ` ${name}="${String(value).replaceAll('"', "&quot;")}"`;
  }
  return text;
}

export const chord = (r, x) => (Math.abs(x) >= r ? 0 : 2 * Math.sqrt(r * r - x * x));

export const tubeChord = (R, r, x) => chord(R, x) - chord(r, x);

export function roundedRectPath(x, y, w, h, r = 0) {
  const rr = Math.min(r, w / 2, h / 2);
  if (rr <= 0) return `M${num(x)} ${num(y)}h${num(w)}v${num(h)}h${num(-w)}Z`;
  return `M${num(x + rr)} ${num(y)}h${num(w - 2 * rr)}a${num(rr)} ${num(rr)} 0 0 1 ${num(rr)} ${num(rr)}v${num(h - 2 * rr)}a${num(rr)} ${num(rr)} 0 0 1 ${num(-rr)} ${num(rr)}h${num(-(w - 2 * rr))}a${num(rr)} ${num(rr)} 0 0 1 ${num(-rr)} ${num(-rr)}v${num(-(h - 2 * rr))}a${num(rr)} ${num(rr)} 0 0 1 ${num(rr)} ${num(-rr)}Z`;
}

export function circlePath(cx, cy, r) {
  return `M${num(cx - r)} ${num(cy)}a${num(r)} ${num(r)} 0 1 0 ${num(2 * r)} 0a${num(r)} ${num(r)} 0 1 0 ${num(-2 * r)} 0Z`;
}

export function polyPath(points, close = true) {
  if (!points.length) return "";
  return points.map(([x, y], i) => `${i ? "L" : "M"}${num(x)} ${num(y)}`).join("") + (close ? "Z" : "");
}

export function smoothPath(points, close = true, tension = 0.5) {
  const n = points.length;
  if (n < 3) return polyPath(points, close);
  const at = (i) => points[close ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${num(points[0][0])} ${num(points[0][1])}`;
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = [p1[0] + ((p2[0] - p0[0]) * tension) / 3, p1[1] + ((p2[1] - p0[1]) * tension) / 3];
    const c2 = [p2[0] - ((p3[0] - p1[0]) * tension) / 3, p2[1] - ((p3[1] - p1[1]) * tension) / 3];
    d += `C${num(c1[0])} ${num(c1[1])} ${num(c2[0])} ${num(c2[1])} ${num(p2[0])} ${num(p2[1])}`;
  }
  return d + (close ? "Z" : "");
}

export function ellipsePath(cx, cy, rx, ry) {
  return `M${num(cx - rx)} ${num(cy)}a${num(rx)} ${num(ry)} 0 1 0 ${num(2 * rx)} 0a${num(rx)} ${num(ry)} 0 1 0 ${num(-2 * rx)} 0Z`;
}

export function lensPath(cx, cy, halfWidth, halfHeight) {
  const h = halfHeight, w = halfWidth;
  if (w <= 0.01) return `M${num(cx)} ${num(cy - h)}v${num(2 * h)}`;
  const R = (h * h + w * w) / (2 * w);
  return `M${num(cx)} ${num(cy - h)}A${num(R)} ${num(R)} 0 0 1 ${num(cx)} ${num(cy + h)}A${num(R)} ${num(R)} 0 0 1 ${num(cx)} ${num(cy - h)}Z`;
}

function domeSvg(prim, view, at, S, mu, kv, defs) {
  const a = axisVector(prim.axis), [cu, cv] = at(prim.at), te = prim.edge ?? 0, [s0, s1] = prim.rise, r = prim.r;
  const sag = (rise, u) => { if (rise < 0.002) return 0; const R = (r * r + rise * rise) / (2 * rise); return rise - (R - Math.sqrt(Math.max(0, R * R - (u * r) ** 2))); };
  if (Math.abs(a[view.d]) > 0.98) {
    const id = defs.gradient("radial", stopsRadial((u) => te + sag(s0, u) + sag(s1, u), mu, kv), gradientKey("dome", mu, r, te, s0, s1, kv));
    return gradientPath(circlePath(cu, cv, r * S), id);
  }
  const angle = (Math.atan2(a[view.v] * view.sv, a[view.u] * view.su) * 180) / Math.PI, h = (te / 2) * S, R = r * S;
  const arc = (rise) => (rise < 0.002 ? 0 : ((r * r + rise * rise) / (2 * rise)) * S);
  const id = defs.gradient("across", stopsAcross((x) => chord(r, x * r), mu, kv), gradientKey("domeside", mu, r, kv));
  const left = arc(s0), right = arc(s1), line = (to) => `L${num(to[0])} ${num(to[1])}`, bow = (rad, to) => (rad ? `A${num(rad)} ${num(rad)} 0 0 1 ${num(to[0])} ${num(to[1])}` : line(to));
  const d = `M${num(cu - h)} ${num(cv - R)}L${num(cu + h)} ${num(cv - R)}${bow(right, [cu + h, cv + R])}L${num(cu - h)} ${num(cv + R)}${bow(left, [cu - h, cv - R])}Z`;
  return gradientPath(d, id, { transform: `rotate(${num(angle)} ${num(cu)} ${num(cv)})` });
}

export class Defs {
  constructor() {
    this.map = new Map();
    this.count = 0;
  }
  gradient(kind, stops, key, bleach = false) {
    const id = `xg${this.count}`;
    const full = `${kind}:${key}:${bleach ? "b" : "i"}`;
    if (this.map.has(full)) return this.map.get(full).id;
    const body = stops.map(([at, alpha]) => `<stop class="${bleach ? "xr-bleach-stop" : "xr-stop"}" offset="${num(at * 100)}%" stop-opacity="${num(alpha)}"/>`).join("");
    const svg =
      kind === "across"
        ? `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${body}</linearGradient>`
        : kind === "along"
          ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${body}</linearGradient>`
          : `<radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5">${body}</radialGradient>`;
    this.map.set(full, { id, svg });
    this.count++;
    return id;
  }
  toString() {
    return [...this.map.values()].map((entry) => entry.svg).join("");
  }
}

function stopsAcross(thicknessAt, mu, kv, samples = 24) {
  const stops = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    stops.push([u, alphaOf(mu, thicknessAt(u * 2 - 1), kv)]);
  }
  return stops;
}

function stopsRadial(thicknessAt, mu, kv, samples = 24) {
  const stops = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    stops.push([u, alphaOf(mu, thicknessAt(u), kv)]);
  }
  return stops;
}

const gradientKey = (...parts) => parts.map((p) => (typeof p === "number" ? Math.round(p * 500) / 500 : p)).join(",");

export function bandProfile(thicknessAt, outer, bands = [1, 0.82, 0.58, 0.3]) {
  const means = bands.map((c, i) => {
    const hi = c * outer, lo = i + 1 < bands.length ? bands[i + 1] * outer : 0;
    let sum = 0;
    const n = 12;
    for (let k = 0; k < n; k++) sum += thicknessAt(lo + ((k + 0.5) / n) * (hi - lo));
    return sum / n;
  });
  return bands.map((c, i) => ({ width: 2 * c * outer, thickness: means[i] - (i ? means[i - 1] : 0) }));
}

export function strokeProfile(d, thicknessAt, outer, mu, kv, extra = {}) {
  return bandProfile(thicknessAt, outer)
    .filter((band) => band.thickness > 0.0005)
    .map((band) => {
      const alpha = alphaOf(mu, band.thickness, kv);
      if (!alpha) return "";
      return `<path class="xr-stroke" d="${d}"${attributes({ "stroke-width": num(band.width), "stroke-opacity": num(alpha), ...extra })}/>`;
    })
    .join("");
}

export function fillPath(d, alpha, extra = {}) {
  if (!alpha) return "";
  return `<path class="xr-fill" d="${d}"${attributes({ "fill-opacity": num(alpha), ...extra })}/>`;
}

export function gradientPath(d, id, extra = {}) {
  return `<path class="xr-grad" d="${d}" fill="url(#${id})"${attributes(extra)}/>`;
}

export function fitView(prims, view, width, height, pad = 24) {
  let minU = Infinity, minV = Infinity, maxU = -Infinity, maxV = -Infinity;
  const take = ([u, v]) => {
    minU = Math.min(minU, u); maxU = Math.max(maxU, u);
    minV = Math.min(minV, v); maxV = Math.max(maxV, v);
  };
  for (const prim of prims) if ((prim.density ?? 1) > 0) for (const point of boundsOf(prim, view)) take(point);
  if (!isFinite(minU)) { minU = minV = -1; maxU = maxV = 1; }
  const scale = Math.min((width - 2 * pad) / (maxU - minU), (height - 2 * pad) / (maxV - minV));
  const ox = width / 2 - ((minU + maxU) / 2) * scale;
  const oy = height / 2 - ((minV + maxV) / 2) * scale;
  return { scale, ox, oy, width, height, view: view.name, bounds: [minU, minV, maxU, maxV] };
}

export function fitViews(prims, views, width, height, pad = 24) {
  const fits = Object.fromEntries(views.map((name) => [name, fitView(prims, viewOf(name), width, height, pad)]));
  const scale = Math.min(...Object.values(fits).map((fit) => fit.scale));
  for (const fit of Object.values(fits)) {
    const [minU, minV, maxU, maxV] = fit.bounds;
    fit.scale = scale;
    fit.ox = width / 2 - ((minU + maxU) / 2) * scale;
    fit.oy = height / 2 - ((minV + maxV) / 2) * scale;
  }
  return fits;
}

export const screen = (point, fit, view) => {
  const [u, v] = project(point, view);
  return [fit.ox + u * fit.scale, fit.oy + v * fit.scale];
};

function arcBasis(axis) {
  const a = axisVector(axis), s = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], k = a[0] * s[0] + a[1] * s[1] + a[2] * s[2], p = s.map((v, i) => v - a[i] * k), n = Math.hypot(...p), u = p.map((v) => v / n);
  return [a, u, [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]]];
}
function ringSpots(prim) {
  const [a, u, v] = arcBasis(prim.axis), [from, to] = prim.arc ?? [0, 360], n = Math.max(2, Math.ceil(Math.abs(to - from) / 12)), pts = [];
  for (const [s, rs] of [[-1, [prim.r, prim.inner ?? 0]], [1, [prim.r2 ?? prim.r, prim.inner2 ?? prim.inner ?? 0]]]) for (const r of rs) for (let i = 0; i <= n; i++) { const t = ((from + ((to - from) * i) / n) * Math.PI) / 180; pts.push(prim.at.map((c, k) => c + a[k] * s * (prim.length / 2) + (u[k] * Math.cos(t) + v[k] * Math.sin(t)) * r)); }
  return pts;
}
function arrayBand(prim) {
  const [a, u, v] = arcBasis(prim.axis), at = prim.at ?? [0, 0, 0], on = (p, d) => p.reduce((s, c, k) => s + (c - at[k]) * d[k], 0), turns = [];
  let x0 = Infinity, x1 = -Infinity, r0 = Infinity, r1 = 0, solid = 0;
  const take = (p, pad) => { const x = on(p, a), s = on(p, u), t = on(p, v), r = Math.hypot(s, t); x0 = Math.min(x0, x - pad); x1 = Math.max(x1, x + pad); r0 = Math.min(r0, Math.max(0, r - pad)); r1 = Math.max(r1, r + pad); turns.push(r > pad + 1e-6 ? [(Math.atan2(t, s) * 180) / Math.PI, (Math.asin(Math.min(1, pad / r)) * 180) / Math.PI] : [0, 180]); };
  for (const q of prim.of) {
    const weight = Math.abs(q.density ?? 1);
    if (q.kind === "box") { const n = [q.u ?? [1, 0, 0], q.v ?? [0, 1, 0]], w = [n[0][1] * n[1][2] - n[0][2] * n[1][1], n[0][2] * n[1][0] - n[0][0] * n[1][2], n[0][0] * n[1][1] - n[0][1] * n[1][0]]; for (const s of [-1, 1]) for (const t of [-1, 1]) for (const e of [-1, 1]) take(q.at.map((c, k) => c + (n[0][k] * s * q.size[0] + n[1][k] * t * q.size[1] + w[k] * e * q.size[2]) / 2), 0); solid += q.size[0] * q.size[1] * q.size[2] * weight; }
    else if (q.points) { for (const p of q.points) take(p, q.r ?? (q.width ?? 0) / 2); for (let i = 0; i + 1 < q.points.length; i++) solid += Math.hypot(...q.points[i].map((c, k) => c - q.points[i + 1][k])) * (q.kind === "strip" ? q.width * q.thick : Math.PI * (q.r ** 2 - (q.bore ?? 0) ** 2)) * weight; }
    else if (q.length && q.r) { for (const p of ringSpots(q)) take(p, 0); const e = q.r2 ?? q.r, h = q.inner ?? 0, g = q.inner2 ?? h; solid += (Math.PI / 3) * q.length * (q.r * q.r + q.r * e + e * e - h * h - h * g - g * g) * (Math.min(360, Math.abs((q.arc?.[1] ?? 360) - (q.arc?.[0] ?? 0))) / 360) * weight; }
    else { const r = q.r ?? 0; take(q.at ?? at, r); solid += (4 / 3) * Math.PI * r ** 3 * weight; }
  }
  const sweep = prim.sweep ?? 360, phase = prim.phase ?? 0, mean = turns.length ? turns[0][0] : 0, lap = (d) => ((((d - mean + 180) % 360) + 360) % 360) - 180;
  const lo = mean + phase + Math.min(0, sweep) + Math.min(...turns.map(([d, w]) => lap(d) - w)), hi = mean + phase + Math.max(0, sweep) + Math.max(...turns.map(([d, w]) => lap(d) + w)), wide = hi - lo;
  const room = Math.PI * Math.max(1e-6, r1 * r1 - r0 * r0) * Math.max(1e-6, x1 - x0) * Math.min(1, wide / 360);
  return { at, x0, x1, r0, r1, arc: wide < 330 ? [lo, hi] : null, fill: Math.min(1, (solid * (prim.count - (prim.skip?.length ?? 0))) / room) };
}

function untangled(loops, smooth, tension = 0.5) {
  if (loops.length < 2) return null;
  const fine = smooth ? loops.map((loop) => beamSmoothPoints(loop, true, tension)) : loops, tidy = beamNest(fine);
  return tidy === fine ? null : tidy;
}
function outlineIn(prim, view) {
  const plane = VIEWS[prim.view ?? prim.only?.[0] ?? "top"] ?? VIEWS.top, loops = Array.isArray(prim.points[0][0]) ? prim.points : [prim.points];
  if (plane.d === view.d) return { loops: loops.map((loop) => loop.map(([u, v]) => [u * plane.su * view.su, v * plane.sv * view.sv])) };
  const lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  let area = 0;
  for (const loop of loops) loop.forEach(([u, v], i) => { const [x, y] = loop[(i + 1) % loop.length]; area += (u * y - x * v) / 2; lo[0] = Math.min(lo[0], u); hi[0] = Math.max(hi[0], u); lo[1] = Math.min(lo[1], v); hi[1] = Math.max(hi[1], v); });
  const at = [0, 0, 0], size = [0, 0, 0];
  at[plane.u] = ((lo[0] + hi[0]) / 2) * plane.su; at[plane.v] = ((lo[1] + hi[1]) / 2) * plane.sv; at[plane.d] = prim.z ?? 0;
  size[plane.u] = hi[0] - lo[0]; size[plane.v] = hi[1] - lo[1]; size[plane.d] = prim.thickness || 0.1;
  const fill = prim.stroke ? 0.3 : Math.min(1, Math.abs(area) / Math.max(1e-6, size[plane.u] * size[plane.v]));
  return { box: { kind: "box", at, size, material: prim.material, part: prim.part, density: (prim.density ?? 1) * fill } };
}

const moved = (q, d) => ({ ...q, ...(q.kind === "array" ? { of: q.of.map((c) => moved(c, d)) } : {}), ...(q.at || !q.points ? { at: (q.at ?? [0, 0, 0]).map((c, i) => c + d[i]) } : { points: q.points.map((c) => c.map((v, i) => v + d[i])) }) });
function boundsOf(prim, view) {
  if (prim.only && !prim.only.includes(view.name)) return [];
  const pts = [];
  const push = (p, r = 0, a = null, more = 0) => {
    const [u, v] = project(p, view), [ru, rv] = [view.u, view.v].map((k) => (a ? r * Math.sqrt(Math.max(0, 1 - a[k] * a[k])) : r) + more);
    pts.push([u - ru, v - rv], [u + ru, v + rv]);
  };
  switch (prim.kind) {
    case "box": {
      const unit = (q) => { const l = Math.hypot(...q) || 1; return q.map((c) => c / l); }, u = unit(prim.u ?? [1, 0, 0]), lean = prim.v ?? [0, 1, 0], over = lean.reduce((t, c, k) => t + c * u[k], 0), v = unit(lean.map((c, k) => c - over * u[k])), w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], half = [0, 1, 2].map((k) => (Math.abs(u[k]) * prim.size[0] + Math.abs(v[k]) * prim.size[1] + Math.abs(w[k]) * prim.size[2]) / 2);
      push(prim.at.map((c, k) => c - half[k])); push(prim.at.map((c, k) => c + half[k]));
      break;
    }
    case "cyl": case "tube": {
      const a = axisVector(prim.axis);
      const half = prim.length / 2;
      push(prim.at.map((c, i) => c + a[i] * half), prim.r, a);
      push(prim.at.map((c, i) => c - a[i] * half), prim.r, a);
      break;
    }
    case "cone": {
      const a = axisVector(prim.axis), half = prim.length / 2;
      if (prim.arc) { for (const p of ringSpots(prim)) push(p); break; }
      push(prim.at.map((c, i) => c - a[i] * half), prim.r, a);
      push(prim.at.map((c, i) => c + a[i] * half), prim.r2 ?? prim.r, a);
      break;
    }
    case "array": if (prim.step) { for (const n of [0, prim.count - 1]) for (const q of prim.of) pts.push(...boundsOf(moved(q, prim.step.map((v) => v * n)), view)); break; } else { const b = arrayBand(prim), a = axisVector(prim.axis); for (const x of [b.x0, b.x1]) push(b.at.map((c, i) => c + a[i] * x), b.r1, a); break; }
    case "sphere": push(prim.at, prim.r); break;
    case "lens": push(prim.at, prim.r, axisVector(prim.axis), Math.max(prim.thick ?? 0, (prim.edge ?? 0) + 2 * Math.max(0, ...(prim.rise ?? []))) / 2); break;
    case "wire": for (const p of prim.points) push(p, prim.r); break;
    case "strip": { const a = prim.axis && !prim.sides && !prim.normal ? axisVector(prim.axis) : null; for (const p of prim.points) if (a) for (const s of [-0.5, 0.5]) push(p.map((c, k) => c + a[k] * prim.width * s), prim.thick); else push(p, prim.width / 2 + prim.thick); break; }
    case "coil": {
      const a = axisVector(prim.axis), half = prim.length / 2;
      push(prim.at.map((c, i) => c + a[i] * half), prim.r, a, prim.wire);
      push(prim.at.map((c, i) => c - a[i] * half), prim.r, a, prim.wire);
      break;
    }
    case "outline": { const { loops, box } = outlineIn(prim, view); if (box) return boundsOf(box, view); for (const loop of loops) pts.push(...loop); break; }
    case "shell": {
      const face = faceIn(prim, view);
      if (face) for (const p of (Array.isArray(face.outline[0][0]) ? face.outline.flat() : face.outline)) pts.push(p);
      const surf = prim.faces.surface;
      if (surf) {
        const [bx, by, bw, bh] = surf.box, n = surf.n, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const t = (surf.top ?? surf.capTop)[j * n + i], b = (surf.bottom ?? surf.capBottom)[j * n + i];
          if (t <= b) continue;
          const x = bx + ((i + 0.5) / n) * bw, y = by + ((j + 0.5) / n) * bh;
          lo[0] = Math.min(lo[0], x); hi[0] = Math.max(hi[0], x); lo[1] = Math.min(lo[1], y); hi[1] = Math.max(hi[1], y); lo[2] = Math.min(lo[2], b); hi[2] = Math.max(hi[2], t);
        }
        if (isFinite(lo[0])) for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) push([x, y, z]);
      }
      break;
    }
  }
  return pts;
}

export function renderPrim(prim, ctx) {
  const { view, fit, kv } = ctx;
  if (prim.only && !prim.only.includes(view.name)) return "";
  const bleach = (prim.density ?? 1) < 0;
  const mu = muOf(prim.material) * Math.abs(prim.density ?? 1);
  const S = fit.scale;
  const at = (p) => screen(p, fit, view);
  const defs = bleach ? { gradient: (kind, stops, key) => ctx.defs.gradient(kind, stops, key, true) } : ctx.defs;
  const svg = renderShape(prim, { view, fit, kv, defs, mu, S, at, ctx });
  return bleach ? svg.replace(/class="xr-(fill|stroke|grad)"/g, 'class="xr-$1 xr-bleach"') : svg;
}

function renderShape(prim, { view, fit, kv, defs, mu, S, at, ctx }) {
  switch (prim.kind) {
    case "box": {
      const [w, d, h] = prim.size;
      const size = [w, d, h];
      const su = size[view.u], sv = size[view.v], depth = size[view.d];
      const [cu, cv] = at(prim.at);
      const r = prim.rAxis === undefined || prim.rAxis === "xyz"[view.d] ? (prim.r ?? 0) : 0;
      const d2 = roundedRectPath(cu - (su * S) / 2, cv - (sv * S) / 2, su * S, sv * S, r * S);
      if (prim.hollow) {
        const wall = prim.hollow;
        const inner = roundedRectPath(cu - (su * S) / 2 + wall * S, cv - (sv * S) / 2 + wall * S, (su - 2 * wall) * S, (sv - 2 * wall) * S, Math.max(0, r - wall) * S);
        return fillPath(d2 + inner, alphaOf(mu, depth, kv), { "fill-rule": "evenodd" }) + fillPath(inner, alphaOf(mu, 2 * wall, kv));
      }
      return fillPath(d2, alphaOf(mu, depth, kv));
    }
    case "cyl": case "tube": {
      const inner = prim.kind === "tube" ? prim.inner : 0;
      const a = axisVector(prim.axis);
      const [cu, cv] = at(prim.at);
      const ad = a[view.d];
      const au = a[view.u] * view.su, av = a[view.v] * view.sv;
      const across = Math.hypot(au, av);
      if (across < 0.02) {
        const outer = circlePath(cu, cv, prim.r * S);
        if (inner) return fillPath(outer + circlePath(cu, cv, inner * S), alphaOf(mu, prim.length, kv), { "fill-rule": "evenodd" });
        return fillPath(outer, alphaOf(mu, prim.length, kv));
      }
      const len = prim.length * across;
      const angle = (Math.atan2(av, au) * 180) / Math.PI;
      const profile = (x) => tubeChord(prim.r, inner, x * prim.r) / across;
      const id = defs.gradient("across", stopsAcross(profile, mu, kv), gradientKey("cyl", mu, prim.r, inner, across, kv));
      const capAlpha = Math.abs(ad) > 0.02 ? 1 : 0;
      const body = roundedRectPath(cu - (len * S) / 2, cv - prim.r * S, len * S, 2 * prim.r * S, prim.round ? prim.r * S : 0);
      let out = gradientPath(body, id, { transform: `rotate(${num(angle)} ${num(cu)} ${num(cv)})` });
      if (capAlpha && Math.abs(ad) > 0.1) {
        const ry = prim.r * Math.abs(ad);
        const endAlpha = alphaOf(mu, (inner ? (prim.r - inner) : prim.r) * 0.9, kv);
        for (const sign of [-1, 1]) {
          const cap = ellipsePath(cu + sign * (len * S) / 2, cv, ry * S, prim.r * S);
          out += fillPath(cap, endAlpha, { transform: `rotate(${num(angle)} ${num(cu)} ${num(cv)})` });
        }
      }
      return out;
    }
    case "cone": {
      const a = axisVector(prim.axis), half = prim.length / 2, r0 = prim.r, r1 = prim.r2 ?? prim.r, q0 = prim.inner ?? 0, q1 = prim.inner2 ?? q0, e0 = at(prim.at.map((c, k) => c - a[k] * half)), e1 = at(prim.at.map((c, k) => c + a[k] * half)), across = Math.hypot(a[view.u], a[view.v]);
      if (prim.arc) {
        const spots = ringSpots(prim).map(at).sort((p, q) => p[0] - q[0] || p[1] - q[1]), turn = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]), side = (list) => list.reduce((l, p) => { while (l.length > 1 && turn(l[l.length - 2], l[l.length - 1], p) <= 0) l.pop(); l.push(p); return l; }, []).slice(0, -1), hull = [...side(spots), ...side(spots.slice().reverse())];
        const area = Math.abs(hull.reduce((s, p, i) => { const q = hull[(i + 1) % hull.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / (2 * S * S), volume = ((Math.abs(prim.arc[1] - prim.arc[0]) * Math.PI) / 360) * prim.length * ((r0 * r0 + r0 * r1 + r1 * r1 - q0 * q0 - q0 * q1 - q1 * q1) / 3);
        return area > 1e-6 ? fillPath(polyPath(hull), alphaOf(mu, volume / area, kv)) : "";
      }
      const R = (r0 + r1) / 2, Q = (q0 + q1) / 2;
      if (across < 0.02) return fillPath(circlePath(...at(prim.at), Math.max(r0, r1) * S) + (Math.min(q0, q1) > 0 ? circlePath(...at(prim.at), Math.min(q0, q1) * S) : ""), alphaOf(mu, prim.length, kv), { "fill-rule": "evenodd" });
      const angle = (Math.atan2(e1[1] - e0[1], e1[0] - e0[0]) * 180) / Math.PI, [cu, cv] = at(prim.at), len = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) / 2;
      const id = defs.gradient("across", stopsAcross((x) => tubeChord(R, Q, x * R) / across, mu, kv), gradientKey("cyl", mu, R, Q, across, kv));
      return gradientPath(polyPath([[cu - len, cv - r0 * S], [cu + len, cv - r1 * S], [cu + len, cv + r1 * S], [cu - len, cv + r0 * S]]), id, { transform: `rotate(${num(angle)} ${num(cu)} ${num(cv)})` });
    }
    case "array": {
      if (prim.step) return Array.from({ length: prim.count }, (_, n) => prim.of.map((q) => renderShape(moved(q, prim.step.map((v) => v * n)), { view, fit, kv, defs, mu, S, at, ctx })).join("")).join("");
      const b = arrayBand(prim), a = axisVector(prim.axis), mid = (b.x0 + b.x1) / 2;
      if (b.r1 * S < 0.4) return "";
      const band = { at: b.at.map((c, k) => c + a[k] * mid), axis: prim.axis, r: b.r1, inner: b.r0, length: b.x1 - b.x0 }, as = { view, fit, kv, defs, mu: mu * b.fill, S, at, ctx };
      if (!b.arc) return renderShape({ kind: b.r0 > 0.01 ? "tube" : "cyl", ...band }, as);
      const cuts = Math.max(1, Math.ceil((b.arc[1] - b.arc[0]) / 20)), wide = (b.arc[1] - b.arc[0]) / cuts;
      return Array.from({ length: cuts }, (_, n) => renderShape({ kind: "cone", ...band, arc: [b.arc[0] + wide * n, b.arc[0] + wide * (n + 1)] }, as)).join("");
    }
    case "sphere": {
      const [cu, cv] = at(prim.at);
      const id = defs.gradient("radial", stopsRadial((u) => chord(prim.r, u * prim.r), mu, kv), gradientKey("sph", mu, prim.r, kv));
      return gradientPath(circlePath(cu, cv, prim.r * S), id);
    }
    case "lens": {
      if (prim.rise) return domeSvg(prim, view, at, S, mu, kv, defs);
      const a = axisVector(prim.axis);
      const [cu, cv] = at(prim.at);
      const ad = Math.abs(a[view.d]);
      const tc = prim.thick, te = prim.edge ?? 0.3;
      if (ad > 0.98) {
        const id = defs.gradient("radial", stopsRadial((u) => te + (tc - te) * (1 - u * u), mu, kv), gradientKey("lens", mu, tc, te, kv));
        return gradientPath(circlePath(cu, cv, prim.r * S), id);
      }
      const au = a[view.u] * view.su, av = a[view.v] * view.sv;
      const angle = (Math.atan2(av, au) * 180) / Math.PI;
      const id = defs.gradient("across", stopsAcross((x) => chord(prim.r, x * prim.r), mu, kv), gradientKey("lensside", mu, prim.r, kv));
      const d2 = lensPath(cu, cv, (tc / 2) * S, prim.r * S);
      const edge = roundedRectPath(cu - (te / 2) * S, cv - prim.r * S, te * S, 2 * prim.r * S, 0);
      return gradientPath(d2 + edge, id, { transform: `rotate(${num(angle)} ${num(cu)} ${num(cv)})` });
    }
    case "wire": {
      const pts = prim.points.map(at);
      const d2 = prim.smooth ? smoothPath(pts, false, prim.tension ?? 0.5) : polyPath(pts, false);
      const r = prim.r;
      let out = "";
      if (prim.sheath) {
        const R = prim.sheath.r;
        out += strokeProfile(d2, (x) => tubeChord(R, r, x), R, muOf(prim.sheath.material) * (prim.sheath.density ?? 1), kv, { "stroke-width": undefined });
      }
      out += strokeProfile(d2, (x) => chord(r, x), r, mu, kv);
      return out;
    }
    case "strip": {
      const a = axisVector(prim.normal ?? prim.axis);
      const along = Math.abs(a[view.d]);
      const pts = prim.points.map(at);
      const d2 = prim.smooth ? smoothPath(pts, false, prim.tension ?? 0.5) : polyPath(pts, false);
      const flat = !!prim.normal;
      const thickness = flat ? prim.thick * along + prim.width * (1 - along) : prim.width * along + prim.thick * (1 - along);
      const width = flat ? prim.width * along + prim.thick * (1 - along) : prim.thick * along + prim.width * (1 - along);
      return strokeProfile(d2, () => thickness, width / 2, mu, kv, { "stroke-linecap": "butt" });
    }
    case "coil": {
      const a = axisVector(prim.axis);
      const [cu, cv] = at(prim.at);
      const ad = Math.abs(a[view.d]);
      const turns = prim.turns, wire = prim.wire;
      if (ad > 0.98) {
        const ring = circlePath(cu, cv, prim.r * S);
        return strokeProfile(ring, (x) => turns * chord(wire, x), wire, mu, kv);
      }
      const au = a[view.u] * view.su, av = a[view.v] * view.sv;
      const across = Math.hypot(au, av);
      const ux = au / across, uy = av / across;
      const px = -uy, py = ux;
      const len = prim.length * across * S;
      const steps = Math.max(8, Math.round(turns * 24));
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const along = (t - 0.5) * len;
        const side = Math.sin(t * turns * Math.PI * 2 + (prim.phase ?? 0)) * prim.r * S;
        pts.push([cu + ux * along + px * side, cv + uy * along + py * side]);
      }
      const d2 = smoothPath(pts, false, 0.9);
      const tilt = 1 / Math.max(0.35, Math.cos(Math.atan2(prim.length / turns, 2 * Math.PI * prim.r)));
      return strokeProfile(d2, (x) => chord(wire, x) * Math.min(1.8, tilt), wire, mu, kv);
    }
    case "outline": {
      const { loops, box } = outlineIn(prim, view);
      if (box) return renderPrim(box, ctx);
      const tidy = prim.stroke || prim.close === false ? null : untangled(loops, prim.smooth, prim.tension);
      const d2 = (tidy ?? loops).map((loop) => { const pts = loop.map(([u, v]) => [fit.ox + u * S, fit.oy + v * S]); return prim.smooth && !tidy ? smoothPath(pts, prim.close !== false, prim.tension ?? 0.5) : polyPath(pts, prim.close !== false); }).join("");
      if (prim.stroke) return strokeProfile(d2, (x) => prim.thickness, prim.stroke, mu, kv);
      return fillPath(d2, alphaOf(mu, prim.thickness, kv), prim.evenodd || loops.length > 1 ? { "fill-rule": "evenodd" } : {});
    }
    case "shell": {
      const face = faceIn(prim, view);
      if (!face) return "";
      const loops = Array.isArray(face.outline[0][0]) ? face.outline : [face.outline];
      const tidy = untangled(loops, face.smooth !== false, face.tension);
      const d2 = (tidy ?? loops).map((loop) => { const pts = loop.map(([u, v]) => [fit.ox + u * S, fit.oy + v * S]); return face.smooth === false || tidy ? polyPath(pts, true) : smoothPath(pts, true, face.tension ?? 0.5); }).join("");
      const wall = wallOf(prim);
      if (!(wall > 0)) return fillPath(d2, alphaOf(mu, face.depth, kv), { "fill-rule": "evenodd" });
      const faces = face.faces ?? 2;
      const depth = face.depth;
      const id = `xc${ctx.clipCount++}`;
      const fillet = face.fillet ?? wall * 2;
      let out = `<clipPath id="${id}"><path d="${d2}" clip-rule="evenodd"/></clipPath>`;
      out += fillPath(d2, alphaOf(mu, faces * wall, kv), { "fill-rule": "evenodd" });
      const rim = [
        { width: 2 * wall, thickness: depth * (face.draft ?? 0.55) },
        { width: 2 * (wall + fillet), thickness: depth * 0.1 },
        { width: 2 * (wall + 2.5 * fillet), thickness: depth * 0.035 },
      ];
      for (const band of rim) {
        const alpha = alphaOf(mu, band.thickness, kv);
        if (alpha) out += `<path class="xr-stroke" d="${d2}" clip-path="url(#${id})"${attributes({ "stroke-width": num(band.width * S), "stroke-opacity": num(alpha) })}/>`;
      }
      for (const rib of face.ribs ?? []) {
        const rp = rib.points.map(([u, v]) => [fit.ox + u * S, fit.oy + v * S]);
        const rd = rib.smooth ? smoothPath(rp, false, 0.5) : polyPath(rp, false);
        out += `<path class="xr-stroke" d="${rd}" clip-path="url(#${id})"${attributes({ "stroke-width": num((rib.wall ?? wall) * S), "stroke-opacity": num(alphaOf(mu, rib.height, kv)) })}/>`;
      }
      return out;
    }
    default:
      throw new Error(`unknown primitive ${prim.kind}`);
  }
}

export function render(prims, { view = "top", kv = REFERENCE_KV, width = 600, height = 380, pad = 24, fit } = {}) {
  const V = viewOf(view);
  const F = fit ?? fitView(prims, V, width, height, pad);
  const defs = new Defs();
  const ctx = { view: V, fit: F, kv, defs, clipCount: 0 };
  const groups = new Map();
  for (const prim of prims) {
    const svg = renderPrim(prim, ctx);
    if (!svg) continue;
    const key = prim.part ?? "";
    if (!groups.has(key)) groups.set(key, { label: prim.label, material: prim.material, svg: [] });
    groups.get(key).svg.push(svg);
  }
  const body = [...groups.entries()]
    .map(([key, group]) => `<g class="xr-part"${attributes({ "data-part": key || undefined, "data-label": group.label, "data-material": typeof group.material === "string" ? group.material : undefined })}>${group.svg.join("")}</g>`)
    .join("");
  return { body, defs: defs.toString(), fit: F };
}

function peakThickness(prim, view) {
  switch (prim.kind) {
    case "box": return [prim.size[view.d], prim.hollow ? 2 * prim.hollow : prim.size[view.d]];
    case "cyl": case "tube": {
      const a = axisVector(prim.axis);
      const along = Math.abs(a[view.d]) > 0.98;
      const wall = prim.kind === "tube" ? prim.r - prim.inner : prim.r;
      return along ? [prim.length, prim.length] : [2 * wall, chord(prim.r, prim.r * 0.5) - (prim.kind === "tube" ? chord(prim.inner, prim.r * 0.5) : 0)];
    }
    case "cone": {
      const along = Math.abs(axisVector(prim.axis)[view.d]) > 0.98, R = Math.max(prim.r, prim.r2 ?? prim.r), Q = Math.max(prim.inner ?? 0, prim.inner2 ?? 0);
      return along ? [prim.length, prim.length] : [2 * (R - Q), chord(R, R * 0.5) - (Q ? chord(Q, R * 0.5) : 0)];
    }
    case "array": if (prim.step) return peakThickness(prim.of[0], view); else { const b = arrayBand(prim), along = Math.abs(axisVector(prim.axis)[view.d]) > 0.98, t = along ? b.x1 - b.x0 : 2 * (b.r1 - b.r0); return [t * b.fill, t * b.fill * 0.6]; }
    case "sphere": return [2 * prim.r, chord(prim.r, prim.r * 0.5)];
    case "lens": if (prim.rise) { const te = prim.edge ?? 0, along = Math.abs(axisVector(prim.axis)[view.d]) > 0.98; return along ? [te + prim.rise[0] + prim.rise[1], te + 0.75 * (prim.rise[0] + prim.rise[1])] : [2 * prim.r, chord(prim.r, prim.r * 0.5)]; }
      return [prim.thick, (prim.thick + (prim.edge ?? 0.3)) / 2];
    case "wire": return [2 * prim.r, chord(prim.r, prim.r * 0.5)];
    case "strip": { const along = Math.abs(axisVector(prim.axis)[view.d]); const t = prim.width * along + prim.thick * (1 - along); return [t, t]; }
    case "coil": return [2 * prim.wire, chord(prim.wire, prim.wire * 0.5)];
    case "outline": { const { box } = outlineIn(prim, view), t = box ? (box.size[view.d] * box.density) / (prim.density ?? 1) : prim.thickness; return [t, t]; }
    case "shell": {
      const face = faceIn(prim, view);
      return face ? [face.depth * (face.draft ?? 0.55), (face.faces ?? 2) * wallOf(prim)] : [0, 0];
    }
    default: return [0, 0];
  }
}

export function exposureReport(prims, { view = "top", kv = REFERENCE_KV, ghost = 0.04, burnt = 0.985 } = {}) {
  const V = viewOf(view);
  const parts = new Map();
  for (const prim of prims) {
    if (prim.only && !prim.only.includes(V.name)) continue;
    if (prim.kind === "array" && !prim.of?.length) continue;
    const bleach = (prim.density ?? 1) < 0;
    const mu = muOf(prim.material) * Math.abs(prim.density ?? 1);
    const [peak, bulk] = peakThickness(prim, V);
    const key = prim.part ?? "(unnamed)";
    if (!parts.has(key)) parts.set(key, { part: key, label: prim.label, prims: 0, peak: 0, burnt: 0, bleach: 0 });
    const entry = parts.get(key);
    entry.prims++;
    if (bleach) { entry.bleach++; continue; }
    const top = alphaOf(mu, peak, kv);
    entry.peak = Math.max(entry.peak, top);
    if (alphaOf(mu, bulk, kv) >= burnt) entry.burnt++;
  }
  const rows = [...parts.values()];
  const ghosts = rows.filter((row) => row.peak < ghost && row.prims > row.bleach);
  const burnts = rows.filter((row) => row.burnt === row.prims - row.bleach && row.prims > row.bleach);
  const lines = rows.map((row) => `  ${row.part.padEnd(14)} ${String(row.prims).padStart(4)} prims  peak ${row.peak.toFixed(2)}  burnt ${row.burnt}/${row.prims - row.bleach}${row.peak < ghost ? "  GHOST" : ""}${row.burnt === row.prims - row.bleach && row.prims > row.bleach ? "  BURNT" : ""}`);
  return { view: V.name, kv, rows, ghosts, burnts, text: [`exposure · ${V.name} view · ${kv} kV · ${rows.length} parts · ${prims.length} primitives`, ...lines, `ghost parts (peak alpha under ${ghost}): ${ghosts.length}`, `burnt parts (every primitive saturated): ${burnts.length}`, ghosts.length || burnts.length ? "exposure failed" : "exposure passed"].join("\n") };
}

export function auditOrExit(prims, options = {}) {
  const views = Array.isArray(options.view) ? options.view : [options.view ?? "top"];
  const allow = options.allow ?? {};
  let failed = false;
  for (const view of views) {
    const report = exposureReport(prims, { ...options, view });
    const excused = (row) => (allow[row.part] ?? []).includes(view) || allow[row.part] === true;
    const ghosts = report.ghosts.filter((row) => !excused(row));
    const burnts = report.burnts.filter((row) => !excused(row));
    const seen = [...report.ghosts, ...report.burnts].filter(excused).map((row) => row.part);
    console.log(report.text.split("\n").slice(0, -3).join("\n"));
    console.log(`ghost parts (peak alpha under ${options.ghost ?? 0.04}): ${ghosts.length}`);
    console.log(`burnt parts (every primitive saturated): ${burnts.length}`);
    if (seen.length) console.log(`allowed after looking (not failing): ${seen.join(", ")}`);
    console.log(ghosts.length || burnts.length ? "exposure failed" : "exposure passed");
    if (ghosts.length || burnts.length) failed = true;
  }
  if (failed) process.exit(1);
}

export function figureSvg({ width, height, label, body, defs = "", grain = 0.08, focus = 0.22, standalone = false, className }) {
  const sheet = `width="${width}" height="${height}"`, names = ["xr-svg", standalone && "xray", className].filter(Boolean).join(" ");
  const soft = `<filter id="xr-focus" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation="${num(focus)}"/></filter>`;
  const noise = `<filter id="xr-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 ${num(grain)} 0"/></filter>`;
  const lit = `<filter id="xr-accent" x="-5%" y="-5%" width="110%" height="110%"><feFlood flood-color="var(--xray-accent)" result="tint"/><feComposite in="tint" in2="SourceGraphic" operator="in"/></filter>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" class="${names}"${standalone ? ` data-theme="${standalone}"` : ""} viewBox="0 0 ${width} ${height}" role="img" aria-label="${String(label).replaceAll('"', "&quot;")}">`,
    standalone ? `<style>${XRAY_CSS}</style>` : "",
    `<defs>${soft}${noise}${lit}${defs}</defs>`,
    `<rect class="xr-bg" ${sheet}/>`,
    `<g class="xr-beam" filter="url(#xr-focus)">${[body].flat().join("")}</g>`,
    `<rect class="xr-grain" ${sheet} filter="url(#xr-grain)"/>`,
    "</svg>",
  ].join("");
}

export const PALETTES = [
  { id: "film", label: "Film", film: { ramp: ["#05070b", "#12283d", "#4f7da3", "#a9c9e6", "#f4f9ff"], accent: "#ffb24d" }, print: { ramp: ["#f7f7f4", "#c3ccd6", "#7c8b9c", "#333f4e", "#0b0d10"], accent: "#2457d6" } },
  { id: "bone", label: "Bone", film: { ramp: ["#060606", "#2e2c29", "#7d7972", "#c9c4ba", "#fbf8f1"], accent: "#4fd1ff" }, print: { ramp: ["#f8f6f1", "#cfcac0", "#8c867b", "#45413a", "#0e0d0b"], accent: "#2457d6" } },
  { id: "negative", label: "Negative", film: { ramp: ["#f3f1ec", "#c2c0bb", "#7f7e7b", "#3a3a39", "#0a0a0a"], accent: "#2457d6" }, print: { ramp: ["#07090d", "#1b2a3a", "#5d7f9d", "#b4cde3", "#f4f9ff"], accent: "#ffb24d" } },
  { id: "heat", label: "Heat", film: { ramp: ["#04040a", "#3b0f70", "#b63679", "#fb8861", "#fcfdbf"], accent: "#5ff0ff" }, print: { ramp: ["#fdfcf3", "#fbd168", "#ee6a3b", "#a11d5c", "#2a0a4a"], accent: "#0aa5c2" } },
  { id: "material", label: "Material", mode: "material", film: { ramp: ["#05070b", "#05070b", "#05070b", "#05070b", "#f4f9ff"], mat: ["#ff9a3c", "#4cd964", "#4a9bff"], accent: "#ff4fd8" }, print: { ramp: ["#fbfbf8", "#fbfbf8", "#fbfbf8", "#fbfbf8", "#0b0d10"], mat: ["#e8730c", "#1f9d3d", "#1f5fd0"], accent: "#d6249f" } },
  { id: "riso", label: "Riso", mode: "riso", film: { ramp: ["#f4ede4", "#0a1b70", "#2c47a6", "#8496da", "#dfe6ff"], mat: ["#b32a86", "#ee5bab", "#ffd3ec"], accent: "#e0347f", ink: "#14246f" }, print: { ramp: ["#f4ede4", "#0a1b70", "#2c47a6", "#8496da", "#dfe6ff"], mat: ["#b32a86", "#ee5bab", "#ffd3ec"], accent: "#e0347f", ink: "#14246f" } },
];
export const PAPERS = { cream: "#f4ede4", sky: "#bdd3f8", rose: "#f7dce3" };
export const MATERIAL_CLASSES = ["organic", "light inorganic", "metal"];

export function materialClass(material) {
  const mu = Math.abs(typeof material === "number" ? material : MATERIALS[material]?.mu ?? 0);
  return mu < 0.046 ? 0 : mu < 0.7 ? 1 : 2;
}

export function paletteColours(id, theme = "film", paper = null) {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const p = PALETTES.find((x) => x.id === id) ?? PALETTES[0];
  const side = p[theme === "print" ? "print" : "film"], t = p.mode === "riso" && PAPERS[paper] ? { ...side, ramp: [PAPERS[paper], ...side.ramp.slice(1)] } : side;
  const mat = t.mat ?? PALETTES.find((x) => x.id === "material")[theme === "print" ? "print" : "film"].mat;
  const base = hex(t.ramp[0]);
  return { id: p.id, mode: p.mode ?? "ramp", ramp: t.ramp.map(hex), mat: mat.map(hex), accent: hex(t.accent), light: 0.2126 * base[0] + 0.7152 * base[1] + 0.0722 * base[2] > 0.5, css: { film: t.ramp[0], ink: t.ink ?? t.ramp[4], accent: t.accent } };
}

export function plateHtml({ fig, title, hint, readout = "", legend = [], caption, body, controls = "", sources = [], assemblies = [], riso = null }) {
  globalThis.xrayPlates?.push({ fig, title, legend, caption, sources, assemblies, riso });
  const no = (n) => String(n).padStart(2, "0");
  const split = (label) => { const i = label.indexOf(": "); return i > 0 && i < 48 ? [label.slice(0, i), label.slice(i + 2)] : [label, ""]; };
  const known = (m) => Object.keys(MATERIALS).find((id) => MATERIALS[id].label === m || id === m);
  const key = (item, solo = false) => {
    const [name, detail] = split(item.label);
    const cls = materialClass(known(item.material ?? "") ?? 0);
    return `<li class="xr-key"${solo === true ? " data-solo" : ""} data-for="${safe(item.part)}"><span class="xr-key-no">${no(item.no)}</span><span class="xr-key-label"><span class="xr-key-name">${safe(name)}</span>${detail ? `<span class="xr-key-detail">${safe(detail.charAt(0).toUpperCase() + detail.slice(1))}</span>` : ""}</span><span class="xr-key-material" data-class="${cls}">${safe(item.material ?? "")}</span></li>`;
  };
  const grouped = assemblies.length
    ? `<ol class="xr-assemblies">${assemblies.map((a) => { const items = legend.filter((item) => item.assembly === a.id); return `<li class="xr-assembly"><button type="button" class="xr-assembly-key" data-assembly="${safe(a.id)}" aria-pressed="false"><span class="xr-key-no">${no(a.no)}</span><span class="xr-assembly-label">${safe(a.label)}</span><span class="xr-assembly-count">${items.length}</span></button><ol class="xr-legend-list">${items.map((item) => key(item, items.length === 1 && split(item.label)[0].toLowerCase() === a.label.toLowerCase())).join("")}</ol></li>`; }).join("")}</ol>`
    : "";
  const list = grouped || (legend.length ? `<ol class="xr-legend-list">${legend.map((item) => key(item)).join("")}</ol>` : "");
  const parts = list ? `<section class="xr-parts"><h2 class="xr-h">${assemblies.length ? "Assemblies and parts" : "Parts"}<span class="xr-h-count">${legend.length}</span></h2>${list}</section>` : "";
  const sourceList = sources.length ? `<details class="xr-sources-wrap"><summary class="xr-h">Sources<span class="xr-h-count">${sources.length}</span></summary><ol class="xr-sources">${sources.map((source) => `<li class="xr-source">${source.url ? `<a href="${safe(source.url)}" rel="noopener">${safe(source.label)}</a>` : safe(source.label)}${source.note ? ` <span class="xr-source-note">${safe(source.note)}</span>` : ""}</li>`).join("")}</ol></details>` : "";
  const head = `<header class="xr-head"><p class="xr-eyebrow">${safe(fig)}<span>X-ray</span></p>${title ? `<h1 class="xr-title">${safe(title)}</h1>` : ""}</header>`;
  const about = caption ? `<p class="xr-caption">${safe(caption)}</p>` : "";
  const matKey = `<ul class="xr-matkey" aria-label="Material colours">${MATERIAL_CLASSES.map((c, i) => `<li data-class="${i}">${c}</li>`).join("")}</ul>`;
  const says = [hint && `<p class="xr-hint">${safe(hint)}</p>`, `<p class="xr-readout" data-readout>${safe(readout)}</p>`].filter(Boolean).join("");
  const side = about || parts || sourceList ? `<figcaption class="xr-legend">${about}${parts}${sourceList}</figcaption>` : "";
  return `<figure class="xr-figure"${riso ? ` data-riso="${safe(JSON.stringify(riso))}"` : ""}>${head}<div class="xr-plate">${body}<div class="xr-says">${says}</div>${controls}${controls ? matKey : ""}</div>${side}</figure>`;
}

export function controlsHtml({ kv = REFERENCE_KV, min = 35, max = 110, step = 1, unit = "kV", unitName = "Tube voltage in kilovolts", views = [], apart = false, palettes = true, looks = true } = {}) {
  const buttons = views.length > 1 ? `<span class="xr-views xr-seg" role="group" aria-label="View">${views.map((v, i) => `<button type="button" class="xr-view"${i === 0 ? ' aria-pressed="true"' : ' aria-pressed="false"'} data-view="${v}">${safe(v)}</button>`).join("")}</span>` : "";
  const chip = (p, theme) => `linear-gradient(90deg,${(p.mode === "material" ? p[theme].mat : p[theme].ramp).join(",")})`;
  const pals = palettes ? `<span class="xr-pals xr-seg" role="group" aria-label="Colour">${PALETTES.map((p, i) => `<button type="button" class="xr-pal" data-palette="${p.id}" aria-pressed="${i === 0}" title="${safe(p.label)} colours"><i class="xr-pal-chip" style="--chip-film:${chip(p, "film")};--chip-print:${chip(p, "print")}"></i><span>${safe(p.label)}</span></button>`).join("")}</span>` : "";
  const look = looks ? `<span class="xr-looks xr-seg" role="group" aria-label="Look"><button type="button" class="xr-look" data-look="film" aria-pressed="true" title="A flat radiograph, as film records it">X-ray</button><button type="button" class="xr-look" data-look="depth" aria-pressed="false" title="Lit surfaces, nearer parts in front">Depth</button></span>` : "";
  const take = apart ? `<button type="button" class="xr-apart" data-apart aria-pressed="false">Take apart</button>` : "";
  return `<div class="xr-controls"><label class="xr-kv"><span class="xr-kv-label">${safe(unit)}</span><input type="range" data-kv min="${min}" max="${max}" step="${step}" value="${kv}" aria-label="${safe(unitName)}"><span class="xr-kv-value" data-kv-value>${kv}</span></label><div class="xr-controls-row">${look}${buttons}${pals}${take}</div></div>`;
}

export function packPrims(prims, { digits = 3, hoist = 1000 } = {}) {
  const k = 10 ** digits, table = [], index = new Map();
  const round = (v) => Math.round(v * k) / k;
  const walk = (v) => {
    if (typeof v === "number") return round(v);
    if (ArrayBuffer.isView(v)) v = Array.from(v);
    if (Array.isArray(v)) {
      if (v.length >= hoist && v.every((x) => typeof x === "number")) {
        const r = v.map(round), key = r.join(",");
        if (!index.has(key)) { index.set(key, table.length); table.push(r); }
        return { "@a": index.get(key) };
      }
      return v.map(walk);
    }
    if (v && typeof v === "object") { const o = {}; for (const [key, x] of Object.entries(v)) o[key] = walk(x); return o; }
    return v;
  };
  const packed = walk(prims);
  return `unpackPrims(${JSON.stringify(packed)}, ${JSON.stringify(table)})`;
}

export function unpackPrims(packed, table) {
  const walk = (v) => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") { if ("@a" in v && Object.keys(v).length === 1) return table[v["@a"]]; const o = {}; for (const [key, x] of Object.entries(v)) o[key] = walk(x); return o; }
    return v;
  };
  return walk(packed);
}

export function pageHtml({ title, theme = "film", body, script = "" }) {
  const closing = /<\/script/gi, run = script && ['<script type="module">', script.replace(closing, (tag) => "<\\/" + tag.slice(2)), "</script>"].join("");
  return [
    "<!doctype html>",
    '<html lang="en">',
    `<head><meta charset="utf-8"><title>${safe(title)}</title>`,
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<style>${XRAY_CSS}${PAGE_CSS}</style></head>`,
    `<body class="xray" data-theme="${theme}">`,
    `<main class="xr-page">${body}</main>`,
    run,
    "</body></html>",
  ].join("\n");
}

const PAGE_CSS = `
*{box-sizing:border-box}
html{color-scheme:dark;-webkit-text-size-adjust:100%}
body[data-theme="print"]{color-scheme:light}
body{margin:0;background:var(--xray-page);color:var(--xray-text);font:14px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.xr-page{width:min(1240px,100% - 32px);margin:0 auto;padding-block:28px 72px}
@media (min-width:960px){.xr-page{width:min(1240px,100% - 64px);padding-block:40px 96px}}
`;

export const XRAY_CSS = `
.xray{
  --xray-page:#07090c;--xray-card:#0c1015;--xray-film:#05070b;--xray-ink:#f4f9ff;--xray-accent:#8cc8ff;
  --xray-text:#a3adb9;--xray-strong:#eef2f7;--xray-muted:#6b7683;--xray-rule:#1e2630;--xray-rule-strong:#303b49;--xray-grain:.5;
  --xr-mat-0:#ff9a3c;--xr-mat-1:#4cd964;--xr-mat-2:#4a9bff;
  --xray-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
}
.xray[data-theme="print"]{
  --xray-page:#eeeeea;--xray-card:#fafaf8;--xray-film:#f7f7f4;--xray-ink:#0b0d10;--xray-accent:#2457d6;
  --xray-text:#4d5257;--xray-strong:#17191c;--xray-muted:#7d8186;--xray-rule:#dcdcd8;--xray-rule-strong:#bfc1c2;--xray-grain:.35;
  --xr-mat-0:#e8730c;--xr-mat-1:#1f9d3d;--xr-mat-2:#1f5fd0;
}
.xr-svg{display:block;width:100%;height:auto;overflow:visible}
.xr-bg{fill:var(--xray-film)}
.xr-fill{fill:var(--xray-ink);stroke:none}
.xr-grad{stroke:none}
.xr-stroke{fill:none;stroke:var(--xray-ink);stroke-linecap:round;stroke-linejoin:round}
.xr-stop{stop-color:var(--xray-ink)}
.xr-bleach-stop{stop-color:var(--xray-film)}
.xr-fill.xr-bleach{fill:var(--xray-film)}
.xr-stroke.xr-bleach{stroke:var(--xray-film)}
.xr-grain{fill:#fff;opacity:var(--xray-grain);mix-blend-mode:screen;pointer-events:none}
.xray[data-theme="print"] .xr-grain{fill:#000;mix-blend-mode:multiply}
.xr-part{transition:opacity .25s ease}
.xr-part[data-hot],.xr-part:hover{filter:url(#xr-accent)}
.xr-stage{position:relative;outline:none;touch-action:pan-y;cursor:crosshair;margin-inline:auto;background:var(--xray-film)}
.xr-stage:not([data-beam="svg"]){cursor:grab}
.xr-stage:not([data-beam="svg"]):active{cursor:grabbing}
.xr-canvas{display:block;width:100%;height:auto;background:var(--xray-film)}
.xr-stage:focus-visible{outline:2px solid var(--xray-rule-strong);outline-offset:3px}
.xr-figure{margin:0;display:grid;gap:20px;grid-template-columns:minmax(0,1fr)}
.xr-head{display:grid;gap:10px}
.xr-eyebrow{margin:0;font-family:var(--xray-mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--xray-muted);display:flex;gap:10px}
.xr-eyebrow span::before{content:"/";margin-right:10px;color:var(--xray-rule-strong)}
.xr-title{margin:0;font-size:clamp(26px,4.2vw,36px);line-height:1.1;font-weight:600;letter-spacing:-.015em;color:var(--xray-strong);text-wrap:balance}
.xr-caption{margin:0;color:var(--xray-text);font-size:14.5px;line-height:1.62;max-width:68ch;text-wrap:pretty}
.xr-plate{position:relative;padding:10px;background:var(--xray-card);border:1px solid var(--xray-rule);border-radius:10px;min-width:0}
.xr-says{display:flex;align-items:baseline;gap:16px;padding:10px 4px 0;font:10.5px/1.3 var(--xray-mono);color:var(--xray-muted)}
.xr-hint,.xr-readout{margin:0;white-space:nowrap}
.xr-hint{flex:none;letter-spacing:.08em;text-transform:uppercase}
.xr-readout{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;text-align:right;letter-spacing:.04em;font-variant-numeric:tabular-nums;color:var(--xray-text)}
.xr-controls{display:grid;gap:10px;margin-top:10px;padding:10px 4px 2px;border-top:1px solid var(--xray-rule);font-family:var(--xray-mono);font-size:11px;color:var(--xray-muted);letter-spacing:.04em}
.xr-controls-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.xr-kv{display:flex;align-items:center;gap:10px}
.xr-kv-label{text-transform:none}
.xr-kv input{flex:1;min-width:0;height:28px;accent-color:var(--xray-accent);margin:0}
.xr-kv-value{color:var(--xray-strong);min-width:2.6em;text-align:right;font-variant-numeric:tabular-nums}
.xr-seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--xray-rule-strong);border-radius:7px;overflow:hidden}
.xr-view,.xr-look,.xr-pal,.xr-apart{appearance:none;border:0;background:transparent;color:var(--xray-text);font:inherit;letter-spacing:.06em;text-transform:uppercase;min-height:32px;padding:0 11px;cursor:pointer;display:inline-flex;align-items:center;gap:7px;white-space:nowrap;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:background-color .15s ease,color .15s ease}
.xr-looks[hidden]{display:none}
.xr-seg>button+button{box-shadow:-1px 0 0 var(--xray-rule-strong)}
.xr-view[aria-pressed="true"],.xr-look[aria-pressed="true"],.xr-pal[aria-pressed="true"],.xr-apart[aria-pressed="true"]{background:var(--xray-rule-strong);color:var(--xray-strong)}
.xr-view:focus-visible,.xr-look:focus-visible,.xr-pal:focus-visible,.xr-apart:focus-visible,.xr-assembly-key:focus-visible,.xr-sources-wrap summary:focus-visible{outline:2px solid var(--xray-accent);outline-offset:-2px}
.xr-pal-chip{width:16px;height:10px;border-radius:2px;background:var(--chip-film);box-shadow:0 0 0 1px var(--xray-rule-strong)}
.xray[data-theme="print"] .xr-pal-chip{background:var(--chip-print)}
.xr-apart{border:1px solid var(--xray-rule-strong);border-radius:7px;margin-left:auto;color:var(--xray-strong)}
.xr-matkey{list-style:none;margin:8px 4px 2px;padding:0;display:none;gap:6px 16px;flex-wrap:wrap;font-family:var(--xray-mono);font-size:10.5px;letter-spacing:.04em;color:var(--xray-text)}
.xray[data-palette="material"] .xr-matkey{display:flex}
.xr-matkey li{display:inline-flex;align-items:center;gap:6px}
.xr-matkey li::before,.xray[data-palette="material"] .xr-key-material::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--xr-mat-0);flex:none}
.xr-matkey li[data-class="1"]::before,.xray[data-palette="material"] .xr-key-material[data-class="1"]::before{background:var(--xr-mat-1)}
.xr-matkey li[data-class="2"]::before,.xray[data-palette="material"] .xr-key-material[data-class="2"]::before{background:var(--xr-mat-2)}
.xr-legend{display:grid;gap:22px;align-content:start;color:var(--xray-text);font-size:13px;line-height:1.5;min-width:0}
.xr-h{margin:0 0 8px;font-family:var(--xray-mono);font-size:11px;font-weight:400;letter-spacing:.1em;text-transform:uppercase;color:var(--xray-muted);display:flex;align-items:baseline;gap:8px}
.xr-h-count{font-variant-numeric:tabular-nums;color:var(--xray-text)}
.xr-legend-list{list-style:none;margin:0;padding:0;display:grid}
.xr-assemblies{list-style:none;margin:0;padding:0;display:grid;gap:14px}
.xr-assembly{display:grid}
.xr-assembly-key{appearance:none;border:0;background:transparent;color:var(--xray-strong);font:inherit;font-size:13.5px;font-weight:600;text-align:left;display:grid;grid-template-columns:2.2em 1fr auto;gap:8px;align-items:baseline;min-height:36px;padding:6px 8px;margin:0 -8px;border-radius:6px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background-color .15s ease}
.xr-assembly-count{font-family:var(--xray-mono);font-size:10.5px;font-weight:400;color:var(--xray-muted);font-variant-numeric:tabular-nums}
.xr-assembly-key[data-hot],.xr-assembly-key[aria-pressed="true"]{background:var(--xray-rule)}
.xr-key{display:grid;grid-template-columns:2.2em minmax(0,1fr) auto;gap:8px;align-items:baseline;cursor:default;padding:7px 8px;margin:0 -8px;border-radius:6px;border-top:1px solid var(--xray-rule);transition:background-color .15s ease}
.xr-key[data-hot]{background:var(--xray-rule)}
.xr-key[data-solo]{border-top:0;padding-top:0}
.xr-key[data-solo] .xr-key-name,.xr-key[data-solo] .xr-key-no{visibility:hidden;height:0;overflow:hidden}
.xr-key[data-hot] .xr-key-name{color:var(--xray-strong)}
.xr-key-label{display:grid;gap:1px;min-width:0}
.xr-key-name{color:var(--xray-text);font-size:13.5px;overflow-wrap:anywhere}
.xr-assemblies .xr-key-name,.xr-legend-list .xr-key-name{color:var(--xray-strong);font-weight:500}
.xr-key-detail{color:var(--xray-muted);font-size:12.5px;line-height:1.45;overflow-wrap:anywhere}
.xr-key-no{font-family:var(--xray-mono);font-size:10.5px;color:var(--xray-muted);font-variant-numeric:tabular-nums}
.xr-key-material{font-family:var(--xray-mono);font-size:10px;color:var(--xray-muted);letter-spacing:.04em;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.xr-sources-wrap{border-top:1px solid var(--xray-rule);padding-top:12px}
.xr-sources-wrap summary{cursor:pointer;margin:0;list-style:none;min-height:32px;align-items:center;border-radius:6px}
.xr-sources-wrap summary::-webkit-details-marker{display:none}
.xr-sources-wrap summary::after{content:"+";margin-left:auto;font-size:14px;color:var(--xray-text)}
.xr-sources-wrap[open] summary::after{content:"\\2212"}
.xr-sources{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:8px;font-size:12px;line-height:1.5;color:var(--xray-muted)}
.xr-source a{color:var(--xray-text);text-decoration:underline;text-decoration-color:var(--xray-rule-strong);text-underline-offset:3px;overflow-wrap:anywhere}
.xr-source a:hover{color:var(--xray-strong);text-decoration-color:var(--xray-text)}
@media (hover:hover){.xr-view:hover,.xr-look:hover,.xr-pal:hover,.xr-apart:hover{color:var(--xray-strong)}.xr-assembly-key:hover,.xr-key:hover{background:var(--xray-rule)}}
@media (pointer:coarse){.xr-view,.xr-look,.xr-pal,.xr-apart{min-height:40px;padding:0 13px}.xr-kv input{height:40px}}
@media (max-width:1700px){.xr-pal:not([aria-pressed="true"]) span{display:none}}
@media (max-width:520px){.xr-pal span{display:none}.xr-pal{padding:0 12px}.xr-pal-chip{width:22px;height:12px}.xr-plate-corner[data-corner="hint"]{display:none}}
@media (min-width:960px){
  .xr-figure{grid-template-columns:minmax(0,1fr) minmax(340px,400px);grid-template-rows:auto 1fr;gap:28px 40px;align-items:start}
  .xr-plate{grid-column:1;grid-row:1 / span 2;position:sticky;top:24px;padding:14px}
  .xr-head,.xr-legend{grid-column:2}
  .xr-legend{gap:26px}
  .xr-stage{max-width:calc((100vh - 232px) * var(--xr-ar,1))}
  .xr-caption{font-size:14px}
}
@media (prefers-reduced-motion:reduce){.xr-view,.xr-look,.xr-pal,.xr-apart,.xr-key,.xr-assembly-key{transition:none}}
`;
