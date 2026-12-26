(()=>{const MATERIALS = {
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

const REFERENCE_KV = 60;

function hardness(kv = REFERENCE_KV) {
  return Math.pow(REFERENCE_KV / kv, 2.2);
}

function muOf(material) {
  if (typeof material === "number") return material;
  const found = MATERIALS[material];
  if (!found) throw new Error(`unknown material ${material}`);
  return found.mu;
}

function photoOf(material) {
  return typeof material === "number" ? null : MATERIALS[material]?.photo ?? null;
}

function alphaOf(mu, thickness, kv = REFERENCE_KV) {
  const a = 1 - Math.exp(-mu * Math.max(0, thickness) * hardness(kv));
  return a < 0.002 ? 0 : Math.min(0.999, a);
}

const AXES = { x: 0, y: 1, z: 2 };

const VIEWS = {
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

function viewOf(name) {
  const view = VIEWS[name];
  if (!view) throw new Error(`unknown view ${name}`);
  return view;
}

function project(point, view) {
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

function radialAt(n, i, j) {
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

function wallOf(prim) {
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

function axisVector(axis) {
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

const chord = (r, x) => (Math.abs(x) >= r ? 0 : 2 * Math.sqrt(r * r - x * x));

const tubeChord = (R, r, x) => chord(R, x) - chord(r, x);

function roundedRectPath(x, y, w, h, r = 0) {
  const rr = Math.min(r, w / 2, h / 2);
  if (rr <= 0) return `M${num(x)} ${num(y)}h${num(w)}v${num(h)}h${num(-w)}Z`;
  return `M${num(x + rr)} ${num(y)}h${num(w - 2 * rr)}a${num(rr)} ${num(rr)} 0 0 1 ${num(rr)} ${num(rr)}v${num(h - 2 * rr)}a${num(rr)} ${num(rr)} 0 0 1 ${num(-rr)} ${num(rr)}h${num(-(w - 2 * rr))}a${num(rr)} ${num(rr)} 0 0 1 ${num(-rr)} ${num(-rr)}v${num(-(h - 2 * rr))}a${num(rr)} ${num(rr)} 0 0 1 ${num(rr)} ${num(-rr)}Z`;
}

function circlePath(cx, cy, r) {
  return `M${num(cx - r)} ${num(cy)}a${num(r)} ${num(r)} 0 1 0 ${num(2 * r)} 0a${num(r)} ${num(r)} 0 1 0 ${num(-2 * r)} 0Z`;
}

function polyPath(points, close = true) {
  if (!points.length) return "";
  return points.map(([x, y], i) => `${i ? "L" : "M"}${num(x)} ${num(y)}`).join("") + (close ? "Z" : "");
}

function smoothPath(points, close = true, tension = 0.5) {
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

function ellipsePath(cx, cy, rx, ry) {
  return `M${num(cx - rx)} ${num(cy)}a${num(rx)} ${num(ry)} 0 1 0 ${num(2 * rx)} 0a${num(rx)} ${num(ry)} 0 1 0 ${num(-2 * rx)} 0Z`;
}

function lensPath(cx, cy, halfWidth, halfHeight) {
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

class Defs {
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

function bandProfile(thicknessAt, outer, bands = [1, 0.82, 0.58, 0.3]) {
  const means = bands.map((c, i) => {
    const hi = c * outer, lo = i + 1 < bands.length ? bands[i + 1] * outer : 0;
    let sum = 0;
    const n = 12;
    for (let k = 0; k < n; k++) sum += thicknessAt(lo + ((k + 0.5) / n) * (hi - lo));
    return sum / n;
  });
  return bands.map((c, i) => ({ width: 2 * c * outer, thickness: means[i] - (i ? means[i - 1] : 0) }));
}

function strokeProfile(d, thicknessAt, outer, mu, kv, extra = {}) {
  return bandProfile(thicknessAt, outer)
    .filter((band) => band.thickness > 0.0005)
    .map((band) => {
      const alpha = alphaOf(mu, band.thickness, kv);
      if (!alpha) return "";
      return `<path class="xr-stroke" d="${d}"${attributes({ "stroke-width": num(band.width), "stroke-opacity": num(alpha), ...extra })}/>`;
    })
    .join("");
}

function fillPath(d, alpha, extra = {}) {
  if (!alpha) return "";
  return `<path class="xr-fill" d="${d}"${attributes({ "fill-opacity": num(alpha), ...extra })}/>`;
}

function gradientPath(d, id, extra = {}) {
  return `<path class="xr-grad" d="${d}" fill="url(#${id})"${attributes(extra)}/>`;
}

function fitView(prims, view, width, height, pad = 24) {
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

function fitViews(prims, views, width, height, pad = 24) {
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

const screen = (point, fit, view) => {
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

function renderPrim(prim, ctx) {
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

function render(prims, { view = "top", kv = REFERENCE_KV, width = 600, height = 380, pad = 24, fit } = {}) {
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

function exposureReport(prims, { view = "top", kv = REFERENCE_KV, ghost = 0.04, burnt = 0.985 } = {}) {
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

function auditOrExit(prims, options = {}) {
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

function figureSvg({ width, height, label, body, defs = "", grain = 0.08, focus = 0.22, standalone = false, className }) {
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

const PALETTES = [
  { id: "film", label: "Film", film: { ramp: ["#05070b", "#12283d", "#4f7da3", "#a9c9e6", "#f4f9ff"], accent: "#ffb24d" }, print: { ramp: ["#f7f7f4", "#c3ccd6", "#7c8b9c", "#333f4e", "#0b0d10"], accent: "#2457d6" } },
  { id: "bone", label: "Bone", film: { ramp: ["#060606", "#2e2c29", "#7d7972", "#c9c4ba", "#fbf8f1"], accent: "#4fd1ff" }, print: { ramp: ["#f8f6f1", "#cfcac0", "#8c867b", "#45413a", "#0e0d0b"], accent: "#2457d6" } },
  { id: "negative", label: "Negative", film: { ramp: ["#f3f1ec", "#c2c0bb", "#7f7e7b", "#3a3a39", "#0a0a0a"], accent: "#2457d6" }, print: { ramp: ["#07090d", "#1b2a3a", "#5d7f9d", "#b4cde3", "#f4f9ff"], accent: "#ffb24d" } },
  { id: "heat", label: "Heat", film: { ramp: ["#04040a", "#3b0f70", "#b63679", "#fb8861", "#fcfdbf"], accent: "#5ff0ff" }, print: { ramp: ["#fdfcf3", "#fbd168", "#ee6a3b", "#a11d5c", "#2a0a4a"], accent: "#0aa5c2" } },
  { id: "material", label: "Material", mode: "material", film: { ramp: ["#05070b", "#05070b", "#05070b", "#05070b", "#f4f9ff"], mat: ["#ff9a3c", "#4cd964", "#4a9bff"], accent: "#ff4fd8" }, print: { ramp: ["#fbfbf8", "#fbfbf8", "#fbfbf8", "#fbfbf8", "#0b0d10"], mat: ["#e8730c", "#1f9d3d", "#1f5fd0"], accent: "#d6249f" } },
  { id: "riso", label: "Riso", mode: "riso", film: { ramp: ["#f4ede4", "#0a1b70", "#2c47a6", "#8496da", "#dfe6ff"], mat: ["#b32a86", "#ee5bab", "#ffd3ec"], accent: "#e0347f", ink: "#14246f" }, print: { ramp: ["#f4ede4", "#0a1b70", "#2c47a6", "#8496da", "#dfe6ff"], mat: ["#b32a86", "#ee5bab", "#ffd3ec"], accent: "#e0347f", ink: "#14246f" } },
];
const PAPERS = { cream: "#f4ede4", sky: "#bdd3f8", rose: "#f7dce3" };
const MATERIAL_CLASSES = ["organic", "light inorganic", "metal"];

function materialClass(material) {
  const mu = Math.abs(typeof material === "number" ? material : MATERIALS[material]?.mu ?? 0);
  return mu < 0.046 ? 0 : mu < 0.7 ? 1 : 2;
}

function paletteColours(id, theme = "film", paper = null) {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const p = PALETTES.find((x) => x.id === id) ?? PALETTES[0];
  const side = p[theme === "print" ? "print" : "film"], t = p.mode === "riso" && PAPERS[paper] ? { ...side, ramp: [PAPERS[paper], ...side.ramp.slice(1)] } : side;
  const mat = t.mat ?? PALETTES.find((x) => x.id === "material")[theme === "print" ? "print" : "film"].mat;
  const base = hex(t.ramp[0]);
  return { id: p.id, mode: p.mode ?? "ramp", ramp: t.ramp.map(hex), mat: mat.map(hex), accent: hex(t.accent), light: 0.2126 * base[0] + 0.7152 * base[1] + 0.0722 * base[2] > 0.5, css: { film: t.ramp[0], ink: t.ink ?? t.ramp[4], accent: t.accent } };
}

function plateHtml({ fig, title, hint, readout = "", legend = [], caption, body, controls = "", sources = [], assemblies = [], riso = null }) {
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

function controlsHtml({ kv = REFERENCE_KV, min = 35, max = 110, step = 1, unit = "kV", unitName = "Tube voltage in kilovolts", views = [], apart = false, palettes = true, looks = true } = {}) {
  const buttons = views.length > 1 ? `<span class="xr-views xr-seg" role="group" aria-label="View">${views.map((v, i) => `<button type="button" class="xr-view"${i === 0 ? ' aria-pressed="true"' : ' aria-pressed="false"'} data-view="${v}">${safe(v)}</button>`).join("")}</span>` : "";
  const chip = (p, theme) => `linear-gradient(90deg,${(p.mode === "material" ? p[theme].mat : p[theme].ramp).join(",")})`;
  const pals = palettes ? `<span class="xr-pals xr-seg" role="group" aria-label="Colour">${PALETTES.map((p, i) => `<button type="button" class="xr-pal" data-palette="${p.id}" aria-pressed="${i === 0}" title="${safe(p.label)} colours"><i class="xr-pal-chip" style="--chip-film:${chip(p, "film")};--chip-print:${chip(p, "print")}"></i><span>${safe(p.label)}</span></button>`).join("")}</span>` : "";
  const look = looks ? `<span class="xr-looks xr-seg" role="group" aria-label="Look"><button type="button" class="xr-look" data-look="film" aria-pressed="true" title="A flat radiograph, as film records it">X-ray</button><button type="button" class="xr-look" data-look="depth" aria-pressed="false" title="Lit surfaces, nearer parts in front">Depth</button></span>` : "";
  const take = apart ? `<button type="button" class="xr-apart" data-apart aria-pressed="false">Take apart</button>` : "";
  return `<div class="xr-controls"><label class="xr-kv"><span class="xr-kv-label">${safe(unit)}</span><input type="range" data-kv min="${min}" max="${max}" step="${step}" value="${kv}" aria-label="${safe(unitName)}"><span class="xr-kv-value" data-kv-value>${kv}</span></label><div class="xr-controls-row">${look}${buttons}${pals}${take}</div></div>`;
}

function packPrims(prims, { digits = 3, hoist = 1000 } = {}) {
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

function unpackPrims(packed, table) {
  const walk = (v) => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") { if ("@a" in v && Object.keys(v).length === 1) return table[v["@a"]]; const o = {}; for (const [key, x] of Object.entries(v)) o[key] = walk(x); return o; }
    return v;
  };
  return walk(packed);
}

function pageHtml({ title, theme = "film", body, script = "" }) {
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

const XRAY_CSS = `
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


const add = (a, b) => a.map((c, i) => c + b[i]);
const mul = (a, s) => a.map((c) => c * s);
const perp = (axis) => {
  const a = axisVector(axis);
  const seed = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const c = [a[1] * seed[2] - a[2] * seed[1], a[2] * seed[0] - a[0] * seed[2], a[0] * seed[1] - a[1] * seed[0]];
  const n = Math.hypot(...c);
  const p = c.map((v) => v / n);
  const q = [a[1] * p[2] - a[2] * p[1], a[2] * p[0] - a[0] * p[2], a[0] * p[1] - a[1] * p[0]];
  return [p, q];
};

const PLANE_AXES = { top: [0, 1, 2], bottom: [0, 1, 2], side: [0, 2, 1], front: [1, 2, 0] };

function mirrorSurface(face, k) {
  const { n, box: [bx, by, bw, bh] } = face, list = (a) => a == null || Array.isArray(a) || ArrayBuffer.isView(a);
  if (!["top", "bottom", "capTop", "capBottom"].every((key) => list(face[key]))) throw new Error("mirroring a surface shell needs its caps as arrays");
  if (k === 2) { const under = (a) => (a ? Array.from(a, (v) => -v) : a); return { ...face, top: under(face.bottom), bottom: under(face.top), ...(face.capTop || face.capBottom ? { capTop: under(face.capBottom), capBottom: under(face.capTop) } : {}) }; }
  const turn = (a) => (a ? Array.from({ length: n * n }, (_, q) => { const i = q % n, j = (q - i) / n; return k === 0 ? a[j * n + n - 1 - i] : a[(n - 1 - j) * n + i]; }) : a);
  return { ...face, box: k === 0 ? [-bx - bw, by, bw, bh] : [bx, -by - bh, bw, bh], top: turn(face.top), bottom: turn(face.bottom), ...(face.capTop || face.capBottom ? { capTop: turn(face.capTop), capBottom: turn(face.capBottom) } : {}) };
}

function mirrorPrim(prim, axis) {
  const k = "xyz".indexOf(axis);
  const flip = (p) => p.map((c, i) => (i === k ? -c : c));
  const flat = (points, at) => (Array.isArray(points[0][0]) ? points.map((loop) => flat(loop, at)) : points.map((p) => p.map((c, i) => (i === at ? -c : c))));
  const out = { ...prim };
  for (const key of ["at", "u", "v"]) if (prim[key]) out[key] = flip(prim[key]);
  for (const key of ["axis", "normal"]) if (Array.isArray(prim[key])) out[key] = flip(prim[key]);
  if (prim.sides) out.sides = prim.sides.map((s) => (s ? flip(s) : s));
  if (prim.step) { out.of = prim.of.map((q) => mirrorPrim(q, axis)); out.step = flip(prim.step); return out; }
  if (prim.kind === "array" || prim.kind === "cone") {
    const was = axisVector(prim.axis), now = flip(was);
    if (Array.isArray(prim.axis) || "xyz".indexOf(prim.axis) === k) out.axis = now;
    if (prim.arc) { const mid = (beamArcOf(now, flip(beamArcDir(was, ((prim.arc[0] + prim.arc[1]) * Math.PI) / 360))) * 180) / Math.PI, half = Math.abs(prim.arc[1] - prim.arc[0]) / 2; out.arc = [mid - half, mid + half]; }
    if (prim.kind === "array") { out.of = prim.of.map((q) => mirrorPrim(q, axis)); out.phase = -(prim.phase ?? 0); out.sweep = -(prim.sweep ?? 360); }
  }
  if (prim.kind === "outline") {
    const plane = PLANE_AXES[prim.view ?? prim.only?.[0] ?? "top"], at = plane.indexOf(k);
    if (at === 2) out.z = -(prim.z ?? 0);
    else out.points = flat(prim.points, at);
  } else if (prim.points) out.points = prim.points.map(flip);
  if (prim.kind === "coil") {
    const m = flip(perp(axisVector(prim.axis))[0]);
    if (!Array.isArray(prim.axis) && "xyz".indexOf(prim.axis) === k) out.axis = flip(axisVector(prim.axis));
    const [p3, q3] = perp(axisVector(out.axis)), dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
    out.hand = -(prim.hand ?? 1);
    out.phase = Math.atan2(dot(m, q3), dot(m, p3)) - (prim.phase ?? 0);
  }
  if (prim.faces) {
    out.faces = {};
    for (const [name, face] of Object.entries(prim.faces)) {
      if (name === "lathe") { if (k === 0) throw new Error("mirroring a lathe along its own axis is not supported"); out.faces.lathe = face; continue; }
      if (name === "radial") throw new Error("mirroring a radial shell is not supported: build it the right way round");
      if (name === "surface") { out.faces.surface = mirrorSurface(face, k); continue; }
      const at = PLANE_AXES[name].indexOf(k), next = { ...face };
      const start = face.from ?? -face.depth / 2;
      if (at === 2) next.from = -(start + face.depth);
      else next.outline = flat(face.outline, at);
      if (face.ribs) next.ribs = face.ribs.map((rib) => (at === 2 ? { ...rib, from: -((rib.from ?? start) + rib.height) } : { ...rib, points: flat(rib.points, at) }));
      out.faces[name] = next;
    }
    if (prim.open) out.open = prim.open.map((spec) => (spec.endsWith(axis) ? (spec[0] === "-" ? "+" : "-") + axis : spec));
  }
  return out;
}

class Model {
  constructor() {
    this.prims = [];
    this.parts = [];
    this.assemblies = [];
    this.current = null;
    this.marks = {};
  }
  mark(key, value) {
    this.marks[key] = value;
    return value;
  }
  assembly(id, label, move = [0, 0, 0], { via } = {}) {
    const a = { no: this.assemblies.length + 1, id, label, move, ...(via ? { via } : {}), parts: [] };
    this.assemblies.push(a);
    this.current = a;
    return a;
  }
  mirror(axis) {
    this.mirrored = this.mirrored ? null : axis;
    this.prims = this.prims.map((prim) => mirrorPrim(prim, axis));
    const flip = (v) => v.map((c, i) => (i === "xyz".indexOf(axis) ? -c : c));
    for (const a of this.assemblies) { a.move = flip(a.move); if (a.via) a.via = flip(a.via); }
    return this;
  }
  seen(p) {
    return this.mirrored ? p.map((c, i) => (i === "xyz".indexOf(this.mirrored) ? -c : c)) : p;
  }
  part(id, label, material, assembly = this.current) {
    const row = { no: this.parts.length + 1, part: id, label, material };
    if (assembly) { row.assembly = assembly.id; assembly.parts.push(id); }
    this.parts.push(row);
    return { id, label, material, assembly: assembly ? assembly.id : null };
  }
  explode(order, spring = {}, view = null) {
    const ids = this.assemblies.map((a) => a.id);
    const stagger = order ?? ids;
    for (const id of stagger) if (!ids.includes(id)) throw new Error(`explode order names an unknown assembly: ${id}`);
    for (const id of ids) if (!stagger.includes(id)) throw new Error(`explode order leaves out assembly ${id}`);
    return { assemblies: this.assemblies.map(({ id, label, move, via, parts, no }) => ({ no, id, label, move, ...(via ? { via } : {}), parts })), order: stagger, spring: { ...SPRING, ...spring }, view };
  }
  add(prim, part) {
    this.prims.push(part ? { ...prim, part: part.id, label: part.label } : prim);
    return this;
  }
  many(prims, part) {
    for (const prim of prims) this.add(prim, part);
    return this;
  }
  legend(materialLabel = (m) => m) {
    return this.parts.map((p) => ({ ...p, material: materialLabel(p.material) }));
  }
}

const box = (at, size, material, extra = {}) => ({ kind: "box", at, size, material, ...extra });
const cyl = (at, axis, r, length, material, extra = {}) => ({ kind: "cyl", at, axis, r, length, material, ...extra });
const tube = (at, axis, r, inner, length, material, extra = {}) => ({ kind: "tube", at, axis, r, inner, length, material, ...extra });
const cone = (at, axis, [r, r2], length, material, { inner = 0, inner2 = inner, arc, ...extra } = {}) => ({ kind: "cone", at, axis, r, r2, inner, inner2, length, material, ...(arc ? { arc } : {}), ...extra });
const pipe = (points, r, wall, material, extra = {}) => ({ kind: "wire", points, r, bore: Math.max(0, r - wall), material, smooth: true, ...extra });
const lineup = (count, step, of, material, extra = {}) => ({ kind: "array", count, step, of, material, ...extra });
const array = (axis, count, of, material, { at = [0, 0, 0], ...extra } = {}) => ({ kind: "array", axis, at, count, of, material, ...extra });
const sphere = (at, r, material, extra = {}) => ({ kind: "sphere", at, r, material, ...extra });
const lens = (at, axis, r, thick, edge, material, extra = {}) => ({ kind: "lens", at, axis, r, thick, edge, material, ...extra });
const wire = (points, r, material, extra = {}) => ({ kind: "wire", points, r, material, ...extra });
const coil = (at, axis, r, length, turns, wireR, material, extra = {}) => ({ kind: "coil", at, axis, r, length, turns, wire: wireR, material, ...extra });
const outline = (points, thickness, material, extra = {}) => ({ kind: "outline", points, thickness, material, ...extra });
function band(points, width, thickness, material, { view = "top", z = 0, limit = 2.5, close = false, ...extra } = {}) {
  const n = points.length, half = width / 2, sides = [[], []], way = (i, j) => { const [a, b] = [points[(i + n) % n], points[(j + n) % n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(a[1] - b[1]) / l, (b[0] - a[0]) / l]; };
  points.forEach((p, i) => {
    const a = i || close ? way(i - 1, i) : way(i, i + 1), b = i < n - 1 || close ? way(i, i + 1) : a, k = Math.min(limit, 1 / Math.max(0.05, (1 + a[0] * b[0] + a[1] * b[1]) / 2)) / 2;
    for (const [s, side] of [[1, sides[0]], [-1, sides[1]]]) side.push([p[0] + (a[0] + b[0]) * k * half * s, p[1] + (a[1] + b[1]) * k * half * s]);
  });
  return outline(close ? sides : [...sides[0], ...sides[1].reverse()], thickness, material, { view, z, smooth: false, ...extra });
}
const radial = (centre, reach, n = 96) => ({ centre, n, r: Array.from({ length: n * n }, (_, k) => reach(radialAt(n, k % n, Math.floor(k / n)))) });
const shell = (faces, wall, material, extra = {}) => ({ kind: "shell", faces, wall, material, ...extra });

function turned(axis, loop, material, { at = [0, 0, 0], arc, least = 0.02, ...extra } = {}) {
  const a = axisVector(axis), loops = Array.isArray(loop[0][0]) ? loop : [loop], xs = [...new Set(loops.flat().map(([x]) => x))].sort((p, q) => p - q), out = [];
  for (let i = 0; i + 1 < xs.length; i++) {
    const x0 = xs[i], x1 = xs[i + 1], mid = (x0 + x1) / 2, hits = [];
    if (x1 - x0 < least) continue;
    for (const ring of loops) for (let j = 0; j < ring.length; j++) {
      const p = ring[j], q = ring[(j + 1) % ring.length];
      if (p[0] === q[0] || mid < Math.min(p[0], q[0]) || mid > Math.max(p[0], q[0])) continue;
      const on = (x) => Math.max(0, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]));
      hits.push([on(mid), on(x0), on(x1)]);
    }
    hits.sort((p, q) => p[0] - q[0]);
    for (let j = 0; j + 1 < hits.length; j += 2) { const [, i0, i1] = hits[j], [, o0, o1] = hits[j + 1]; if (Math.max(o0 - i0, o1 - i1) > 1e-4) out.push(cone(add(at, mul(a, mid)), axis, [o0, o1], x1 - x0, material, { inner: i0, inner2: i1, arc, ...extra })); }
  }
  return out;
}

function aerofoil(axis, count, sections, material, { at = [0, 0, 0], chords = 2, phase = 0, ...extra } = {}) {
  const a = axisVector(axis), D = Math.PI / 180, of = [];
  const spot = (s, u) => {
    const r = s.r + ((s.r2 ?? s.r) - s.r) * u, t = (u - 0.5) * s.chord, bow = 4 * (s.camber ?? 0) * s.chord * u * (1 - u), st = s.stagger * D, turn = (s.lean ?? 0) * D + (t * Math.sin(st) + bow * Math.cos(st)) / r;
    return add(add(at, mul(a, s.x + t * Math.cos(st) - bow * Math.sin(st))), mul(beamArcDir(a, turn), r));
  };
  const minus = (p, q) => p.map((v, k) => v - q[k]), size = (v) => Math.hypot(...v), shape = [[0.7], [0.74, 0.74], [0.62, 0.95, 0.6], [0.52, 0.94, 0.86, 0.46]][Math.min(4, chords) - 1];
  for (let i = 0; i + 1 < sections.length; i++) for (let j = 0; j < chords; j++) {
    const [lo, hi] = [sections[i], sections[i + 1]], p = [spot(lo, j / chords), spot(lo, (j + 1) / chords), spot(hi, (j + 1) / chords), spot(hi, j / chords)], mid = p[0].map((_, k) => (p[0][k] + p[1][k] + p[2][k] + p[3][k]) / 4);
    const wide = mul(add(minus(p[1], p[0]), minus(p[2], p[3])), 0.5), tall = mul(add(minus(p[3], p[0]), minus(p[2], p[1])), 0.5), w = size(wide), u = mul(wide, 1 / w), skew = tall.reduce((s, v, k) => s + v * u[k], 0), up = minus(tall, mul(u, skew)), h = size(up), thick = ((lo.thick + hi.thick) / 2) * shape[Math.min(shape.length - 1, j)];
    of.push({ kind: "box", at: mid, size: [w, h, thick], u, v: mul(up, 1 / h), material });
  }
  return array(axis, count, of, material, { at, phase, ...extra });
}

function screw(at, axis, { headR = 2.6, headH = 1.6, shankR = 1.3, length = 8, pitch = 0.7, drive = "phillips", material = "steel" } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [];
  out.push(cyl(add(at, mul(a, -headH / 2)), axis, headR, headH, material));
  out.push(cyl(add(at, mul(a, length / 2)), axis, shankR, length, material));
  const threads = Math.floor((length - 1) / pitch);
  for (let i = 0; i < threads; i++) {
    const s = 1 + i * pitch;
    const centre = add(at, mul(a, s));
    out.push(cyl(centre, axis, shankR + pitch * 0.42, pitch * 0.32, material, { density: 0.55 }));
  }
  const recess = drive === "hex" ? 0.9 : drive === "slot" ? 1 : 0.8;
  if (drive === "phillips" || drive === "slot") {
    const arms = drive === "slot" ? [p] : [p, q];
    for (const dir of arms) {
      out.push(wire([add(add(at, mul(dir, -headR * 0.62)), mul(a, -headH * 0.6)), add(add(at, mul(dir, headR * 0.62)), mul(a, -headH * 0.6))], headR * 0.14, material, { density: -recess }));
    }
  } else {
    out.push(cyl(add(at, mul(a, -headH * 0.6)), axis, headR * 0.45, headH * 0.8, material, { density: -recess }));
  }
  return out;
}

function spring(at, axis, r, length, turns, wireR, material = "steel") {
  return [coil(at, axis, r, length, turns, wireR, material)];
}

function pcb(at, size, { thickness = 1.2, traces = [], vias = [], holes = [], copper = 0.035, trace = 0.3, material = "pcb" } = {}) {
  const [cx, cy, cz] = at;
  const [w, d] = size;
  const out = [box(at, [w, d, thickness], material, { r: 1.5 })];
  const z = cz + thickness / 2;
  for (const run of traces) out.push(wire(run.map(([x, y]) => [cx + x, cy + y, z]), trace / 2, "copper", { density: copper / trace, smooth: run.smooth }));
  for (const [x, y] of vias) out.push(tube([cx + x, cy + y, cz], "z", 0.45, 0.2, thickness, "copper"));
  for (const [x, y, r] of holes) out.push(cyl([cx + x, cy + y, cz], "z", r, thickness, material, { density: -1 }));
  return out;
}

function chip(at, size, { pins = 0, pitch = 0.5, die = 0.55, pinLength = 0.8, sides = 2 } = {}) {
  const [w, d, h] = size;
  const out = [box(at, [w, d, h], "plastic", { r: 0.3 })];
  out.push(box(at, [w * die, d * die, 0.3], "silicon"));
  out.push(box([at[0], at[1], at[2] - h / 2 + 0.12], [w * 0.8, d * 0.8, 0.2], "copper", { density: 0.6 }));
  const count = pins || Math.floor((w - 1) / pitch);
  for (let i = 0; i < count; i++) {
    const x = at[0] - ((count - 1) * pitch) / 2 + i * pitch;
    for (const side of sides === 4 ? [-1, 1] : [-1, 1]) {
      out.push(box([x, at[1] + side * (d / 2 + pinLength / 2), at[2] - h / 2 + 0.1], [pitch * 0.45, pinLength, 0.2], "copper"));
      out.push(wire([[x, at[1] + side * (d / 2 - 0.3), at[2] - h / 2 + 0.15], [x, at[1] + side * (d * 0.3), at[2] + 0.1]], 0.05, "copper", { density: 0.8 }));
    }
    if (sides === 4) {
      const y = at[1] - ((count - 1) * pitch) / 2 + i * pitch;
      for (const side of [-1, 1]) out.push(box([at[0] + side * (w / 2 + pinLength / 2), y, at[2] - h / 2 + 0.1], [pinLength, pitch * 0.45, 0.2], "copper"));
    }
  }
  return out;
}

function smd(at, size, { material = "ceramic", ends = "solder" } = {}) {
  const [w, d, h] = size;
  return [
    box(at, [w, d, h], material),
    box([at[0] - w / 2 + w * 0.12, at[1], at[2]], [w * 0.24, d, h], ends, { density: 0.5 }),
    box([at[0] + w / 2 - w * 0.12, at[1], at[2]], [w * 0.24, d, h], ends, { density: 0.5 }),
  ];
}

function capacitor(at, axis, r, length, { material = "aluminium" } = {}) {
  const a = axisVector(axis);
  const out = [tube(at, axis, r, r - 0.25, length, material)];
  for (let i = 0; i < 4; i++) out.push(tube(at, axis, r * (0.28 + i * 0.16), r * (0.28 + i * 0.16) - 0.12, length * 0.86, "aluminium", { density: 1.4 }));
  out.push(cyl(add(at, mul(a, -length / 2 + 0.3)), axis, r * 0.9, 0.6, "rubber"));
  return out;
}

function crystal(at, size) {
  const [w, d, h] = size;
  return [box(at, [w, d, h], "steel", { r: d / 2, hollow: 0.15 }), box(at, [w * 0.7, d * 0.5, 0.15], "glass")];
}

function inductor(at, axis, r, length, turns = 9, wireR = 0.18) {
  return [cyl(at, axis, r * 0.55, length, "ferrite"), coil(at, axis, r * 0.8, length * 0.82, turns, wireR, "copper")];
}

function connector(at, size, { pins = 4, pitch = 1.25, axis = "y", pinR = 0.22, pinLength } = {}) {
  const [w, d, h] = size;
  const out = [box(at, [w, d, h], "plastic", { hollow: 0.5 })];
  const length = pinLength ?? d * 0.9;
  for (let i = 0; i < pins; i++) {
    const x = at[0] - ((pins - 1) * pitch) / 2 + i * pitch;
    out.push(cyl([x, at[1], at[2] - h * 0.1], axis, pinR, length, "brass"));
  }
  return out;
}

function tactSwitch(at, { size = 6, height = 3.5 } = {}) {
  const [x, y, z] = at;
  return [
    box(at, [size, size, height * 0.6], "plastic"),
    box([x, y, z - height * 0.3 + 0.15], [size * 0.92, size * 0.92, 0.3], "steel", { density: 0.5 }),
    cyl([x, y, z + height * 0.1], "z", size * 0.3, 0.2, "steel", { density: 0.7 }),
    cyl([x, y, z + height * 0.35], "z", size * 0.2, height * 0.5, "plastic"),
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy]) => wire([[x + dx * size * 0.42, y + dy * size * 0.42, z - height * 0.3], [x + dx * size * 0.42, y + dy * size * 0.42, z - height * 0.3 - 2.2]], 0.25, "steel")),
  ];
}

function microswitch(at, size = [6.5, 6, 6]) {
  const [w, d, h] = size;
  const [x, y, z] = at;
  return [
    box(at, [w, d, h], "plastic", { hollow: 0.6 }),
    wire([[x - w * 0.4, y, z + h * 0.1], [x + w * 0.35, y, z - h * 0.2]], 0.18, "steel"),
    wire([[x - w * 0.42, y, z + h * 0.1], [x - w * 0.1, y, z + h * 0.3]], 0.15, "copper"),
    cyl([x + w * 0.2, y, z + h * 0.45], "z", 0.9, h * 0.4, "plastic"),
    ...[-0.32, 0, 0.32].map((f) => wire([[x + f * w, y, z - h / 2], [x + f * w, y, z - h / 2 - 2.4]], 0.3, "brass")),
  ];
}

function led(at, { r = 1.5, axis = "z" } = {}) {
  const a = axisVector(axis);
  return [
    cyl(at, axis, r, r * 1.6, "plastic", { density: 1.3 }),
    cyl(add(at, mul(a, -r * 0.3)), axis, r * 0.35, r * 0.6, "copper", { density: 0.8 }),
    wire([add(at, mul(a, -r * 0.6)), add(at, mul(a, -r * 2.4))], 0.25, "steel"),
    wire([add(add(at, mul(a, -r * 0.6)), mul(perp(axis)[0], r * 0.5)), add(add(at, mul(a, -r * 2.4)), mul(perp(axis)[0], r * 0.5))], 0.25, "steel"),
  ];
}

function battery(at, size, { tabs = 2, layers = 14 } = {}) {
  const [w, d, h] = size;
  const [x, y, z] = at;
  const out = [box(at, [w, d, h], "cell", { r: 1.2 }), box(at, [w, d, h], "aluminium", { hollow: 0.12, r: 1.2, density: 0.8 })];
  for (let i = 0; i < layers; i++) {
    const yy = y - d / 2 + 1.5 + ((d - 3) * (i + 0.5)) / layers;
    out.push(box([x, yy, z], [w - 3, 0.12, h - 0.6], i % 2 ? "copper" : "aluminium", { density: 0.9 }));
  }
  for (let t = 0; t < tabs; t++) {
    const xx = x - w / 2 + w * 0.28 + t * w * 0.16;
    out.push(box([xx, y + d / 2 + 2, z], [3.5, 5, 0.15], t ? "aluminium" : "copper"));
  }
  return out;
}

function motor(at, axis, { r = 6, length = 15, shaftR = 1, shaftOut = 6, magnets = true, windings = true, brushes = true } = {}) {
  const a = axisVector(axis);
  const out = [tube(at, axis, r, r - 0.4, length, "steel")];
  out.push(cyl(add(at, mul(a, -length / 2)), axis, r, 0.5, "steel"));
  out.push(cyl(add(at, mul(a, length / 2)), axis, r, 0.6, "steel", { density: 0.8 }));
  if (magnets) out.push(tube(at, axis, r - 0.5, r - 2.2, length * 0.72, "ferrite", { density: 0.5 }));
  out.push(cyl(at, axis, r * 0.62, length * 0.62, "steel", { density: 0.75 }));
  if (windings) {
    out.push(coil(add(at, mul(a, -length * 0.3)), axis, r * 0.5, length * 0.12, 5, 0.22, "copper"));
    out.push(coil(add(at, mul(a, length * 0.3)), axis, r * 0.5, length * 0.12, 5, 0.22, "copper"));
  }
  out.push(cyl(add(at, mul(a, shaftOut / 2)), axis, shaftR, length + shaftOut, "steel"));
  out.push(cyl(add(at, mul(a, -length / 2 - 0.8)), axis, shaftR, 1.6, "steel"));
  if (brushes) {
    const [p] = perp(axis);
    for (const sign of [-1, 1]) {
      out.push(box(add(add(at, mul(a, -length / 2 + 1.6)), mul(p, sign * (r - 1.6))), [1.2, 1.2, 1.2], "carbon", { density: 2 }));
      out.push(wire([add(add(at, mul(a, -length / 2 - 0.5)), mul(p, sign * (r - 1.4))), add(add(at, mul(a, -length / 2 - 3.5)), mul(p, sign * (r + 1.2)))], 0.25, "copper"));
    }
  }
  return out;
}

function speaker(at, axis, { r = 7, depth = 3 } = {}) {
  const a = axisVector(axis);
  return [
    tube(at, axis, r, r - 0.6, depth, "steel"),
    cyl(add(at, mul(a, -depth / 2 + 0.8)), axis, r * 0.55, 1.6, "magnet"),
    cyl(add(at, mul(a, -depth / 2 + 2.1)), axis, r * 0.55, 0.8, "steel"),
    coil(add(at, mul(a, 0.2)), axis, r * 0.3, 1.2, 6, 0.08, "copper"),
    cyl(add(at, mul(a, depth / 2 - 0.2)), axis, r * 0.9, 0.1, "paper"),
  ];
}

function lensElement(at, axis, { front, back, r, rim, clear = [r, r], material, density = 1 }) {
  const a = axisVector(axis), on = (s) => add(at, mul(a, s)), [near, far] = rim, dome = (s, radius, edge, rise, weight) => ({ kind: "lens", at: on(s), axis, r: radius, thick: edge, edge, rise, material, density: weight });
  const out = [dome((near + far) / 2, r, near - far, [Math.max(0, far - back), Math.max(0, front - near)], density)];
  if (near - front > 0.002) out.push(dome(near, clear[0], 0, [near - front, 0], -density));
  if (back - far > 0.002) out.push(dome(far, clear[1], 0, [0, back - far], -density));
  return out;
}

function lensGroup(at, axis, elements) {
  const a = axisVector(axis);
  const out = [];
  for (const element of elements) {
    const centre = add(at, mul(a, element.s));
    out.push(lens(centre, axis, element.r, element.thick, element.edge ?? 0.4, element.material ?? "glass"));
    if (element.ring) out.push(tube(centre, axis, element.r + element.ring, element.r, element.thick + 0.6, "aluminium"));
  }
  return out;
}

function cable(points, { cores = 2, coreR = 0.35, sheathR = 1.6, spread = 0.9, smooth = true, material = "copper", sheath = "rubber", tension = 0.5 } = {}) {
  const out = [wire(points, 0.01, "air", { sheath: { r: sheathR, material: sheath }, smooth, tension, limp: true })];
  for (let c = 0; c < cores; c++) {
    const angle = (c / cores) * Math.PI * 2;
    const offset = [Math.cos(angle) * spread * (sheathR - coreR - 0.2), Math.sin(angle) * spread * (sheathR - coreR - 0.2), 0];
    out.push(wire(points.map((p) => add(p, offset)), coreR, material, { smooth, tension, limp: true }));
  }
  return out;
}

function hookup(points, { r = 0.26, sheath = 0.55, insulation = "plastic", smooth = true, tension = 0.5 } = {}) {
  return [wire(points, r, "copper", { sheath: { r: sheath, material: insulation }, smooth, tension, limp: true })];
}

function coax(points, { r = 0.6, core = 0.1, smooth = true, tension = 0.5 } = {}) {
  return [
    wire(points, Math.max(core + 0.05, r - 0.12), "copper", { density: 0.3, sheath: { r, material: "plastic" }, smooth, tension, limp: true }),
    wire(points, core, "copper", { smooth, tension, limp: true, inside: true }),
  ];
}

function shielded(points, { r = 0.8, cores = 2, coreR = 0.12, smooth = true, tension = 0.5, normal = [0, 0, 1] } = {}) {
  const out = [wire(points, r - 0.12, "copper", { density: 0.22, sheath: { r, material: "plastic" }, smooth, tension, limp: true })];
  out.push(...bundle(points, cores, { spacing: (r - 0.3) * 2 / Math.max(1, cores), normal, make: (pts) => [wire(pts, coreR, "copper", { smooth, tension, limp: true, inside: true })] }));
  return out;
}

function bundle(points, count, { spacing = 1.0, normal = [0, 0, 1], make = (pts) => hookup(pts) } = {}) {
  const n = normal;
  const side = points.map((pt, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const c = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
    const l = Math.hypot(...c) || 1;
    return [c[0] / l, c[1] / l, c[2] / l];
  });
  const out = [];
  for (let k = 0; k < count; k++) {
    const o = (k - (count - 1) / 2) * spacing;
    out.push(...make(points.map((pt, i) => [pt[0] + side[i][0] * o, pt[1] + side[i][1] * o, pt[2] + side[i][2] * o]), k));
  }
  return out;
}

function grille(at, size, { pitch = 2, wireR = 0.25, axis = "z", material = "steel", round = false } = {}) {
  const [w, d] = size;
  const [x, y, z] = at;
  const out = [];
  const planes = axis === "z" ? [[1, 0, 0], [0, 1, 0]] : axis === "y" ? [[1, 0, 0], [0, 0, 1]] : [[0, 1, 0], [0, 0, 1]];
  const [u, v] = planes;
  const cols = Math.floor(w / pitch), rows = Math.floor(d / pitch);
  for (let i = 0; i <= cols; i++) {
    const s = -w / 2 + i * pitch;
    const half = round ? Math.sqrt(Math.max(0, (w / 2) ** 2 - s * s)) : d / 2;
    if (half < 0.3) continue;
    out.push(wire([add([x, y, z], add(mul(u, s), mul(v, -half))), add([x, y, z], add(mul(u, s), mul(v, half)))], wireR, material));
  }
  for (let j = 0; j <= rows; j++) {
    const s = -d / 2 + j * pitch;
    const half = round ? Math.sqrt(Math.max(0, (d / 2) ** 2 - s * s)) : w / 2;
    if (half < 0.3) continue;
    out.push(wire([add([x, y, z], add(mul(v, s), mul(u, -half))), add([x, y, z], add(mul(v, s), mul(u, half)))], wireR, material));
  }
  return out;
}

function heater(at, axis, { length = 60, width = 30, runs = 4, turns = 60, coilR = 1.3, wireR = 0.18, board = true, across } = {}) {
  const a = axisVector(axis);
  const p = across ? axisVector(across) : perp(axis)[0];
  const out = [];
  if (board) out.push(box(at, axis === "x" ? [length, 0.5, width] : axis === "y" ? [0.5, length, width] : [width, length, 0.5], "mica", { density: 1.2 }));
  for (let i = 0; i < runs; i++) {
    const offset = (-(runs - 1) / 2 + i) * (width / runs);
    const centre = add(at, mul(p, offset));
    out.push(coil(centre, axis, coilR, length * 0.92, turns, wireR, "nichrome", { phase: i * 1.3 }));
  }
  return out;
}

function fan(at, axis, { r = 18, hubR = 5, blades = 7, thickness = 0.7, sweep = 0.9, pitch = 2.2 } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [cyl(at, axis, hubR, hubR * 0.9, "plastic", { density: 1.4 }), tube(at, axis, hubR + 0.6, hubR, hubR * 0.9, "plastic")];
  for (let b = 0; b < blades; b++) {
    const base = (b / blades) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 6; s++) {
      const f = s / 6;
      const radius = hubR + (r - hubR) * f;
      const angle = base + sweep * f;
      pts.push(add(add(at, mul(p, Math.cos(angle) * radius)), mul(q, Math.sin(angle) * radius)));
    }
    out.push(wire(pts, thickness, "plastic", { smooth: true, density: pitch }));
    const edge = pts.map((pt, i) => add(pt, mul(a, (i / 6) * 2 - 1)));
    out.push(wire(edge, thickness * 0.6, "plastic", { smooth: true, density: pitch * 0.6 }));
  }
  return out;
}

function magnetRing(at, axis, r, inner, depth, material = "magnet") {
  return [tube(at, axis, r, inner, depth, material)];
}

function bearing(at, axis, { r = 4, inner = 1.5, width = 2, balls = 7 } = {}) {
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r, r - 0.7, width, "steel"), tube(at, axis, inner + 0.7, inner, width, "steel")];
  const ballR = (r - inner - 1.4) / 2 + 0.1;
  const ring = (r + inner) / 2;
  for (let b = 0; b < balls; b++) {
    const angle = (b / balls) * Math.PI * 2;
    out.push(sphere(add(add(at, mul(p, Math.cos(angle) * ring)), mul(q, Math.sin(angle) * ring)), ballR, "steel"));
  }
  return out;
}

function gear(at, axis, { r = 6, teeth = 18, width = 2, material = "nylon", bore = 1 } = {}) {
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r - 0.8, bore, width, material)];
  for (let t = 0; t < teeth; t++) {
    const angle = (t / teeth) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(wire([add(at, mul(dir, r - 0.9)), add(at, mul(dir, r))], 0.4, material, { density: width / 0.63 }));
  }
  return out;
}

function encoder(at, axis, { r = 5, slots = 24, width = 0.8 } = {}) {
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r, r * 0.4, width, "plastic", { density: 1.2 })];
  for (let s = 0; s < slots; s++) {
    const angle = (s / slots) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(wire([add(at, mul(dir, r * 0.62)), add(at, mul(dir, r * 0.95))], 0.22, "plastic", { density: -1.6 }));
  }
  return out;
}

function scrollWheel(at, axis, { r = 9, width = 5 } = {}) {
  return [tube(at, axis, r, r - 1.8, width, "rubber"), tube(at, axis, r - 1.8, r - 3.4, width, "plastic", { density: 1.4 }), tube(at, axis, 1.4, 0.9, width + 6, "steel"), ...encoder(add(at, mul(axisVector(axis), width / 2 + 1.4)), axis, { r: r - 3 })];
}

function usbPlug(at, axis, { w = 12, h = 4.5, length = 14 } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const size = axis === "x" ? [length, w, h] : axis === "y" ? [w, length, h] : [w, h, length];
  const out = [box(at, size, "steel", { hollow: 0.3, density: 0.9 }), box(add(at, mul(a, -length * 0.1)), axis === "x" ? [length * 0.7, w * 0.75, 1.6] : axis === "y" ? [w * 0.75, length * 0.7, 1.6] : [w * 0.75, 1.6, length * 0.7], "plastic", { density: 1.3 })];
  for (let i = 0; i < 4; i++) {
    const offset = (-1.5 + i) * (w * 0.19);
    out.push(wire([add(add(at, mul(p, offset)), mul(a, -length * 0.45)), add(add(at, mul(p, offset)), mul(a, length * 0.35))], 0.28, "brass"));
  }
  return out;
}

function mainsPlug(at, axis, { r = 13, length = 34, pinR = 2.4, pinLength = 19, spread = 19, across } = {}) {
  const a = axisVector(axis);
  const p = across ? axisVector(across) : perp(axis)[0];
  const out = [cyl(at, axis, r, length, "rubber", { round: true, density: 1.1 }), cyl(add(at, mul(a, -length / 2 + 4)), axis, r * 0.6, 8, "rubber", { density: 1.2 })];
  for (const sign of [-1, 1]) {
    const base = add(add(at, mul(a, length / 2)), mul(p, sign * spread / 2));
    out.push(cyl(add(base, mul(a, pinLength / 2 - 2)), axis, pinR, pinLength + 4, "brass"));
    out.push(cyl(add(base, mul(a, -6)), axis, pinR * 1.4, 4, "brass", { density: 0.7 }));
  }
  for (const sign of [-1, 1]) out.push(wire([add(add(at, mul(a, length / 2 - 8)), mul(p, sign * spread / 2)), add(add(at, mul(a, -length / 2 + 8)), mul(p, sign * 1.2))], 0.5, "copper"));
  return out;
}

function standoff(at, axis, { r = 2.2, length = 6, bore = 1.2, material = "plastic" } = {}) {
  return [tube(at, axis, r, bore, length, material)];
}

function rib(points, height, wall = 1.2, material = "plastic") {
  return [wire(points, wall / 2, material, { density: (height / (Math.PI * (wall / 2))) * 2 })];
}

const strip = (points, axis, width, thick, material, extra = {}) => ({ kind: "strip", points, axis, width, thick, material, ...extra });

function gearWheel(at, axis, { r = 6, teeth = 60, width = 0.3, bore = 0.5, rim = 0.8, spokes = 4, spokeWidth = 0.5, hub = 1.2, toothDepth, material = "brass" } = {}) {
  const [p, q] = perp(axis);
  const depth = toothDepth ?? Math.min(0.6, (2 * Math.PI * r) / teeth);
  const out = [tube(at, axis, r - depth, r - depth - rim, width, material), tube(at, axis, hub, bore, width * 2.2, material)];
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(strip([add(at, mul(dir, hub * 0.8)), add(at, mul(dir, r - depth - rim * 0.8))], axis, width, spokeWidth, material));
  }
  for (let t = 0; t < teeth; t++) {
    const angle = (t / teeth) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(strip([add(at, mul(dir, r - depth - 0.05)), add(at, mul(dir, r))], axis, width, Math.max(0.12, (2 * Math.PI * r) / teeth * 0.45), material));
  }
  return out;
}

function pinion(at, axis, { r = 1.2, leaves = 8, length = 2.5, bore = 0, material = "steel" } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [cyl(at, axis, r * 0.6, length, material)];
  for (let i = 0; i < leaves; i++) {
    const angle = (i / leaves) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(cyl(add(at, mul(dir, r * 0.72)), axis, r * 0.3, length, material));
  }
  return out;
}

function arbor(at, axis, { r = 0.6, length = 4, material = "steel" } = {}) {
  return [cyl(at, axis, r, length, material), cyl(add(at, mul(axisVector(axis), length / 2)), axis, r * 0.55, 0.8, material), cyl(add(at, mul(axisVector(axis), -length / 2)), axis, r * 0.55, 0.8, material)];
}

function spiralStrip(at, axis, { r0 = 1, r1 = 6, turns = 6, width = 1.2, thick = 0.12, material = "steel", phase = 0, per = 24 } = {}) {
  const [p, q] = perp(axis);
  const pts = [];
  const total = Math.max(2, Math.round(turns * per));
  for (let i = 0; i <= total; i++) {
    const t = i / total;
    const angle = phase + t * turns * Math.PI * 2;
    const radius = r0 + (r1 - r0) * t;
    pts.push(add(add(at, mul(p, Math.cos(angle) * radius)), mul(q, Math.sin(angle) * radius)));
  }
  return [strip(pts, axis, width, thick, material)];
}

function mainspringBarrel(at, axis, { r = 7, height = 2.4, wall = 0.4, teeth = 80, arborR = 1.2, turns = 7, springWidth, springThick = 0.12 } = {}) {
  const a = axisVector(axis);
  const out = [];
  out.push(tube(at, axis, r - 0.6, r - 0.6 - wall, height, "brass"));
  out.push(cyl(add(at, mul(a, -height / 2 + 0.2)), axis, r - 0.6, 0.4, "brass"));
  out.push(cyl(add(at, mul(a, height / 2 - 0.2)), axis, r - 0.6, 0.4, "brass"));
  out.push(...gearWheel(at, axis, { r, teeth, width: 0.5, bore: r - 0.7, rim: 0.05, spokes: 0, hub: 0, toothDepth: 0.55 }).slice(2));
  out.push(...spiralStrip(at, axis, { r0: arborR + 0.4, r1: r - 1.2, turns, width: springWidth ?? height - 0.9, thick: springThick }));
  out.push(cyl(at, axis, arborR, height + 2.4, "steel"));
  out.push(cyl(at, axis, arborR * 0.55, height + 4.4, "steel"));
  return out;
}

function balanceWheel(at, axis, { r = 6.5, rimWidth = 0.7, rimThick = 0.5, spokes = 2, staffR = 0.35, staffLength = 4.2, hairspring = true, coils = 12 } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r, r - rimWidth, rimThick, "brass")];
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(strip([add(at, mul(dir, -(r - rimWidth))), add(at, mul(dir, r - rimWidth))], axis, rimThick, 0.6, "brass"));
  }
  out.push(cyl(at, axis, staffR, staffLength, "steel"));
  out.push(cyl(add(at, mul(a, 1.2)), axis, 1.4, 0.5, "brass"));
  out.push(cyl(add(at, mul(a, -0.9)), axis, 1.1, 0.4, "steel"));
  if (hairspring) out.push(...spiralStrip(add(at, mul(a, 1.6)), axis, { r0: 1.0, r1: r * 0.72, turns: coils, width: 0.16, thick: 0.03, material: "steel", per: 20 }));
  return out;
}

function escapement(at, axis, { wheelR = 3.4, forkLength = 5, toward = [1, 0, 0], material = "steel" } = {}) {
  const out = gearWheel(at, axis, { r: wheelR, teeth: 15, width: 0.25, bore: 0.3, rim: 0.4, spokes: 4, spokeWidth: 0.3, toothDepth: 0.9, material });
  const dir = axisVector(toward);
  const [p] = perp(axis);
  const pivot = add(at, mul(dir, wheelR + 2.2));
  const side = axisVector([dir[1] * axisVector(axis)[2] - dir[2] * axisVector(axis)[1], dir[2] * axisVector(axis)[0] - dir[0] * axisVector(axis)[2], dir[0] * axisVector(axis)[1] - dir[1] * axisVector(axis)[0]]);
  out.push(strip([add(pivot, mul(dir, -1.6)), pivot, add(pivot, mul(dir, forkLength))], axis, 0.3, 0.5, material));
  out.push(strip([add(add(pivot, mul(dir, -1.6)), mul(side, -1.6)), add(add(pivot, mul(dir, -1.6)), mul(side, 1.6))], axis, 0.3, 0.5, material));
  out.push(cyl(pivot, axis, 0.3, 2.2, material));
  for (const sgn of [-1, 1]) out.push(box(add(add(pivot, mul(dir, -1.6)), mul(side, sgn * 1.6)), [0.5, 0.5, 0.9], "ruby"));
  return out;
}

function jewel(at, axis, { r = 0.6, thick = 0.4, setting = 0.5, material = "ruby" } = {}) {
  return [cyl(at, axis, r, thick, material), tube(at, axis, r + setting, r, thick + 0.2, "brass")];
}

function bridge(at, size, { thickness = 1.0, material = "brass", r = 1.5, screws: screwAt = [], jewels: jewelAt = [], axis = "z" } = {}) {
  const [w, d] = size;
  const out = [box(at, [w, d, thickness], material, { r })];
  const a = axisVector(axis);
  for (const [x, y] of screwAt) out.push(...screw(add([at[0] + x, at[1] + y, at[2]], mul(a, thickness / 2)), axis, { headR: 0.9, headH: 0.5, shankR: 0.45, length: 2.4, pitch: 0.3, drive: "slot" }));
  for (const [x, y] of jewelAt) out.push(...jewel([at[0] + x, at[1] + y, at[2]], axis, { r: 0.55, thick: thickness * 0.9 }));
  return out;
}

function crown(at, axis, { r = 2.6, length = 2.4, ridges = 24, stemR = 0.5, stemLength = 8, material = "steel" } = {}) {
  const a = axisVector(axis);
  const [p, q] = perp(axis);
  const out = [cyl(at, axis, r - 0.3, length, material)];
  for (let i = 0; i < ridges; i++) {
    const angle = (i / ridges) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    out.push(cyl(add(at, mul(dir, r - 0.3)), axis, 0.3, length, material));
  }
  out.push(cyl(add(at, mul(a, -(length / 2 + stemLength / 2))), axis, stemR, stemLength, material));
  out.push(tube(add(at, mul(a, -(length / 2 + 1.6))), axis, stemR + 0.6, stemR + 0.1, 2.8, material));
  return out;
}

function watchHand(at, axis, { length = 12, width = 1.0, tail = 2.5, thick = 0.25, angle = 0, material = "steel" } = {}) {
  const [p, q] = perp(axis);
  const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
  return [strip([add(at, mul(dir, -tail)), at, add(at, mul(dir, length * 0.7)), add(at, mul(dir, length))], axis, thick, width, material), tube(at, axis, width * 1.2, width * 0.35, thick * 2, material)];
}

function bladeRow(at, axis, { r0 = 6, r1 = 14, count = 24, chord = 3, thick = 0.4, stagger = 0.9, material = "steel", width } = {}) {
  const [p, q] = perp(axis);
  const a = axisVector(axis);
  const out = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(angle)), mul(q, Math.sin(angle)));
    const tangent = add(mul(p, -Math.sin(angle)), mul(q, Math.cos(angle)));
    const steps = 5, pts = [];
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const radius = r0 + (r1 - r0) * f;
      pts.push(add(add(at, mul(dir, radius)), mul(tangent, (f - 0.5) * stagger * 2)));
    }
    out.push(strip(pts, [a[0] * Math.cos(0.9) + tangent[0] * Math.sin(0.9), a[1] * Math.cos(0.9) + tangent[1] * Math.sin(0.9), a[2] * Math.cos(0.9) + tangent[2] * Math.sin(0.9)], width ?? chord, thick, material));
  }
  return out;
}

function turbineDisc(at, axis, { r = 6.5, thick = 2, bore = 1.2, material = "steel" } = {}) {
  return [tube(at, axis, r, bore, thick, material), tube(at, axis, r * 0.55, bore, thick * 1.6, material)];
}

function frame(at, axis, { w = 40, h = 30, thick = 1.5, cutout = null, ribs = [], bosses = [], material = "magnesium", ribHeight = 4, ribWall = 1.2, bossR = 2.2, bossBore = 0.7, bossHeight = 5, u, v } = {}) {
  const a = axisVector(axis);
  const [p0, q0] = perp(axis);
  const p = u ? axisVector(u) : p0;
  const q = v ? axisVector(v) : u ? axisVector([a[1] * p[2] - a[2] * p[1], a[2] * p[0] - a[0] * p[2], a[0] * p[1] - a[1] * p[0]]) : q0;
  const place = (u, v, s = 0) => add(add(add(at, mul(p, u)), mul(q, v)), mul(a, s));
  const out = [];
  const sizeOf = (du, dv, ds) => {
    const size = [0, 0, 0];
    const abs = (vec) => vec.map(Math.abs);
    const pa = abs(p), qa = abs(q), aa = abs(a);
    for (let k = 0; k < 3; k++) size[k] = pa[k] * du + qa[k] * dv + aa[k] * ds;
    return size;
  };
  if (cutout) {
    const [cw, ch] = cutout;
    const sideW = (w - cw) / 2, topH = (h - ch) / 2;
    out.push(box(place(-(w - sideW) / 2, 0), sizeOf(sideW, h, thick), material));
    out.push(box(place((w - sideW) / 2, 0), sizeOf(sideW, h, thick), material));
    out.push(box(place(0, -(h - topH) / 2), sizeOf(cw, topH, thick), material));
    out.push(box(place(0, (h - topH) / 2), sizeOf(cw, topH, thick), material));
  } else {
    out.push(box(at, sizeOf(w, h, thick), material));
  }
  for (const rib of ribs) {
    const [u0, v0, u1, v1] = rib;
    out.push(strip([place(u0, v0, thick / 2 + ribHeight / 2), place(u1, v1, thick / 2 + ribHeight / 2)], axis, ribHeight, ribWall, material));
  }
  for (const [u, v] of bosses) {
    out.push(tube(place(u, v, thick / 2 + bossHeight / 2), axis, bossR, bossBore, bossHeight, material));
  }
  return out;
}

function bracket(at, axis, { w = 10, h = 8, thick = 0.8, material = "steel", holes = [] } = {}) {
  const [p, q] = perp(axis);
  const a = axisVector(axis);
  const sizeOf = (du, dv, ds) => { const pa = p.map(Math.abs), qa = q.map(Math.abs), aa = a.map(Math.abs); return [0, 1, 2].map((k) => pa[k] * du + qa[k] * dv + aa[k] * ds); };
  const out = [box(at, sizeOf(w, thick, h), material), box(add(at, add(mul(q, h / 2), mul(a, -h / 2 + thick / 2))), sizeOf(w, h, thick), material)];
  for (const [u, v] of holes) out.push(cyl(add(add(at, mul(p, u)), mul(a, v)), q, 0.8, thick + 0.2, material, { density: -1 }));
  return out;
}

function leafSpring(at, dir, { length = 8, width = 2, thick = 0.25, bow = 1.2, material = "steel", up = "z" } = {}) {
  const d = axisVector(dir), u = axisVector(up);
  const pts = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(add(add(at, mul(d, (t - 0.5) * length)), mul(u, Math.sin(t * Math.PI) * bow))); }
  return [strip(pts, u, width, thick, material, { smooth: true })];
}

function clickRing(at, axis, { r = 10, width = 1.2, notches = 36, depth = 0.6, material = "brass" } = {}) {
  const [p, q] = perp(axis);
  const out = [tube(at, axis, r, r - 1.6, width, material)];
  for (let i = 0; i < notches; i++) {
    const a = (i / notches) * Math.PI * 2;
    const dir = add(mul(p, Math.cos(a)), mul(q, Math.sin(a)));
    out.push(strip([add(at, mul(dir, r - depth + 0.175)), add(at, mul(dir, r - 0.175))], axis, width, 0.35, material, { density: -1 }));
  }
  return out;
}

function eClip(at, axis, { r = 1.6, material = "steel" } = {}) {
  return [tube(at, axis, r, r - 0.55, 0.4, material)];
}

function gearTrain(at, axis, gears, { material = "brass", pitch = 0.9, dir } = {}) {
  const p = dir ? axisVector(dir) : perp(axis)[0];
  const out = [];
  let u = 0;
  gears.forEach((g, i) => {
    const r = g.r;
    if (i) u += gears[i - 1].r + r - pitch * 0.5;
    const centre = add(at, mul(p, u));
    out.push(...gearWheel(centre, axis, { r, teeth: g.teeth ?? Math.round(r * 5), width: g.width ?? 1.0, bore: g.bore ?? 0.6, rim: g.rim ?? Math.min(1.6, r * 0.35), spokes: g.spokes ?? 0, hub: g.hub ?? Math.min(1.6, r * 0.4), material: g.material ?? material }));
    if (g.pinion) out.push(...pinion(add(centre, mul(axisVector(axis), g.pinionOffset ?? 1.6)), axis, { r: g.pinion, leaves: g.leaves ?? 8, length: g.pinionLength ?? 2.2 }));
    out.push(cyl(centre, axis, g.shaft ?? 0.6, g.shaftLength ?? 6, "steel"));
  });
  return out;
}

function flexBoard(points, { width = 8, traces = 10, thick = 0.02, trace = 0.1, copper = 0.035, material = "copper", base = "polyimide", across = "z", normal = null, smooth = true } = {}) {
  if (normal) {
    const nrm = axisVector(normal);
    const unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return l > 1e-6 ? [v[0] / l, v[1] / l, v[2] / l] : null; };
    const crossN = (d) => { const dl = Math.hypot(d[0], d[1], d[2]) || 1; const c = [(nrm[1] * d[2] - nrm[2] * d[1]) / dl, (nrm[2] * d[0] - nrm[0] * d[2]) / dl, (nrm[0] * d[1] - nrm[1] * d[0]) / dl]; return Math.hypot(...c) > 0.5 ? unit(c) : null; };
    const segs = points.slice(1).map((q, i) => crossN([q[0] - points[i][0], q[1] - points[i][1], q[2] - points[i][2]]));
    for (let i = 0; i < segs.length; i++) if (!segs[i]) segs[i] = segs[i - 1] ?? segs.find(Boolean) ?? [1, 0, 0];
    const side = points.map((_, i) => {
      const a = segs[Math.max(0, i - 1)], b = segs[Math.min(segs.length - 1, i)];
      const m = unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]) ?? b;
      const cos = Math.max(0.35, m[0] * b[0] + m[1] * b[1] + m[2] * b[2]);
      return mul(m, 1 / cos);
    });
    const extra = smooth ? { smooth, normal } : { smooth, sides: segs, normal };
    const out = [strip(points, across, width, thick + 0.1, base, { ...extra, limp: true })];
    for (let t = 0; t < traces; t++) {
      const off = (-(traces - 1) / 2 + t) * (width / (traces + 1));
      out.push(strip(points.map((pt, i) => add(pt, mul(side[i], off))), across, trace * 2, copper, material, { ...extra, limp: true }));
    }
    return out;
  }
  const out = [strip(points, across, width, thick + 0.1, base, { smooth, limp: true })];
  const a = axisVector(across);
  for (let t = 0; t < traces; t++) {
    const off = (-(traces - 1) / 2 + t) * (width / (traces + 1));
    out.push(strip(points.map((pt) => add(pt, mul(a, off))), across, trace * 2, copper, material, { smooth, limp: true }));
  }
  return out;
}

function screwField(points, axis, options = {}) {
  const out = [];
  for (const pt of points) out.push(...screw(pt, axis, { headR: 1.3, headH: 0.7, shankR: 0.65, length: 3.5, pitch: 0.35, drive: "phillips", ...options }));
  return out;
}

function shaftWithClips(at, axis, { r = 0.8, length = 10, clips = [-0.4, 0.4] } = {}) {
  const a = axisVector(axis);
  const out = [cyl(at, axis, r, length, "steel")];
  for (const f of clips) out.push(...eClip(add(at, mul(a, f * length)), axis, { r: r + 0.9 }));
  return out;
}

function dcMotor(at, axis, { r = 4, length = 12, shaftOut = 4 } = {}) {
  return motor(at, axis, { r, length, shaftR: 0.75, shaftOut, magnets: true, windings: true, brushes: false });
}

function roundPolygon(points, r, n = 5) {
  const out = [];
  const m = points.length;
  for (let i = 0; i < m; i++) {
    const a = points[(i + m - 1) % m], b = points[i], c = points[(i + 1) % m];
    const ux = a[0] - b[0], uy = a[1] - b[1], vx = c[0] - b[0], vy = c[1] - b[1];
    const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
    const rr = Math.min(r, lu / 2, lv / 2);
    if (rr < 1e-3) { out.push(b); continue; }
    const p0 = [b[0] + (ux / lu) * rr, b[1] + (uy / lu) * rr], p1 = [b[0] + (vx / lv) * rr, b[1] + (vy / lv) * rr];
    for (let k = 0; k <= n; k++) { const t = k / n; const q0 = [p0[0] + (b[0] - p0[0]) * t, p0[1] + (b[1] - p0[1]) * t], q1 = [b[0] + (p1[0] - b[0]) * t, b[1] + (p1[1] - b[1]) * t]; out.push([q0[0] + (q1[0] - q0[0]) * t, q0[1] + (q1[1] - q0[1]) * t]); }
  }
  return out;
}

function squircle(w, h, r, cx = 0, cy = 0, { n = 5, steps = 12 } = {}) {
  const pts = [];
  const corner = (sx, sy) => {
    const ox = cx + sx * (w / 2 - r), oy = cy + sy * (h / 2 - r);
    const list = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * (Math.PI / 2);
      const c = Math.cos(t), s = Math.sin(t);
      list.push([ox + sx * r * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), oy + sy * r * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]);
    }
    return list;
  };
  pts.push(...corner(1, 1), ...corner(-1, 1).reverse(), ...corner(-1, -1), ...corner(1, -1).reverse());
  return pts;
}

const pieces = (prims) => prims.reduce((n, q) => n + (q.kind === "array" ? q.count * pieces(q.of) : 1), 0);

const BEAM_GLSL_CONE = `
uniform vec4 uCone;
uniform vec4 uFocus;
vec3 conePx(vec3 p) {
  vec3 q = uView * p;
  vec2 s = uFocus.xy + uFocus.zw;
  float k = (uCone.y - uCone.x) / max(q.z - uCone.x, uCone.z * 0.05);
  vec2 v = uFocus.xy + (s + (q.xy - s) * k - uFocus.xy) / uCone.w;
  return vec3(v * uScale + uOffset, k / uCone.w * uScale);
}
float conePad(vec3 p, float r) {
  vec3 q = uView * p;
  float span = (uCone.y - uCone.x) / uCone.w * uScale;
  float k = span / max(q.z - uCone.x, uCone.z * 0.05), n = span / max(q.z - r - uCone.x, uCone.z * 0.05);
  return r * n + length(q.xy - uFocus.xy - uFocus.zw) * (n - k);
}
void coneRay(vec2 px, out vec3 o, out vec3 d) {
  vec2 v = (px - uOffset) / uScale;
  vec2 s = uFocus.xy + uFocus.zw;
  vec3 r = normalize(vec3(uFocus.xy + (v - uFocus.xy) * uCone.w - s, uCone.y - uCone.x));
  mat3 inv = transpose(uView);
  o = inv * (vec3(s, uCone.x) + r * (uCone.z / r.z));
  d = inv * r;
}
`;
const BEAM_GLSL_RAY = `
float baseOf(float v) { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
vec2 zClass(float m) { m = abs(m); float hi = smoothstep(0.5, 0.9, m); return vec2(smoothstep(0.036, 0.056, m) * (1.0 - hi), hi); }
vec2 ivMiss() { return vec2(1.0, 0.0); }
vec2 ivAnd(vec2 a, vec2 b) { return vec2(max(a.x, b.x), min(a.y, b.y)); }
float ivLen(vec2 a) { return max(0.0, a.y - a.x); }
vec2 ivSphere(vec3 o, vec3 d, vec3 c, float r) {
  vec3 m = o - c;
  float b = dot(m, d);
  float cc = dot(m, m) - r * r;
  float disc = b * b - cc;
  if (disc < 0.0) return ivMiss();
  float s = sqrt(disc);
  return vec2(-b - s, -b + s);
}
vec2 ivSlab(vec3 o, vec3 d, vec3 c, vec3 a, float h) {
  float da = dot(d, a);
  float oa = dot(o - c, a);
  if (abs(da) < 1e-6) return abs(oa) <= h ? vec2(-1e9, 1e9) : ivMiss();
  float t0 = (-h - oa) / da, t1 = (h - oa) / da;
  return vec2(min(t0, t1), max(t0, t1));
}
vec2 ivCylInf(vec3 o, vec3 d, vec3 c, vec3 a, float r) {
  vec3 m = o - c;
  vec3 dp = d - a * dot(d, a);
  vec3 mp = m - a * dot(m, a);
  float A = dot(dp, dp);
  if (A < 1e-7) return dot(mp, mp) <= r * r ? vec2(-1e9, 1e9) : ivMiss();
  float B = dot(dp, mp);
  float C = dot(mp, mp) - r * r;
  float disc = B * B - A * C;
  if (disc < 0.0) return ivMiss();
  float s = sqrt(disc);
  return vec2((-B - s) / A, (-B + s) / A);
}
float chordCyl(vec3 o, vec3 d, vec3 c, vec3 a, float r, float h) {
  return ivLen(ivAnd(ivCylInf(o, d, c, a, r), ivSlab(o, d, c, a, h)));
}
vec2 ivCapsule(vec3 o, vec3 d, vec3 p0, vec3 p1, float r) {
  vec3 ab = p1 - p0;
  float len = length(ab);
  if (len < 1e-5) return ivSphere(o, d, p0, r);
  vec3 a = ab / len;
  vec3 c = (p0 + p1) * 0.5;
  vec2 body = ivAnd(ivCylInf(o, d, c, a, r), ivSlab(o, d, c, a, len * 0.5));
  vec2 s0 = ivSphere(o, d, p0, r);
  vec2 s1 = ivSphere(o, d, p1, r);
  float t0 = 1e9, t1 = -1e9;
  if (body.x <= body.y) { t0 = min(t0, body.x); t1 = max(t1, body.y); }
  if (s0.x <= s0.y) { t0 = min(t0, s0.x); t1 = max(t1, s0.y); }
  if (s1.x <= s1.y) { t0 = min(t0, s1.x); t1 = max(t1, s1.y); }
  return t1 < t0 ? ivMiss() : vec2(t0, t1);
}
float chordCapsule(vec3 o, vec3 d, vec3 p0, vec3 p1, float r) { return ivLen(ivCapsule(o, d, p0, p1, r)); }
float chordChain(vec3 o, vec3 d, vec3 p0, vec3 p1, vec3 p2, float hasNext, float r) {
  vec2 a = ivCapsule(o, d, p0, p1, r);
  float t = ivLen(a);
  if (hasNext > 0.5 && t > 0.0) t -= ivLen(ivAnd(a, ivCapsule(o, d, p1, p2, r)));
  return max(t, 0.0);
}
float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - (b - vec3(r));
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float chordBox(vec3 o, vec3 d, vec3 c, vec3 u, vec3 v, vec3 half_, float round_) {
  vec3 w = cross(u, v);
  vec3 lo = vec3(dot(o - c, u), dot(o - c, v), dot(o - c, w));
  vec3 ld = vec3(dot(d, u), dot(d, v), dot(d, w));
  vec2 iv = vec2(-1e9, 1e9);
  for (int i = 0; i < 3; i++) {
    float di = i == 0 ? ld.x : (i == 1 ? ld.y : ld.z);
    float oi = i == 0 ? lo.x : (i == 1 ? lo.y : lo.z);
    float hi = i == 0 ? half_.x : (i == 1 ? half_.y : half_.z);
    if (abs(di) < 1e-6) { if (abs(oi) > hi) return 0.0; }
    else { float t0 = (-hi - oi) / di, t1 = (hi - oi) / di; iv = ivAnd(iv, vec2(min(t0, t1), max(t0, t1))); }
  }
  if (iv.x > iv.y) return 0.0;
  if (round_ <= 0.001) return iv.y - iv.x;
  float ta = iv.x, tb = iv.y;
  for (int i = 0; i < 8; i++) { ta += max(sdRoundBox(lo + ld * ta, half_, round_), 0.0); }
  for (int i = 0; i < 8; i++) { tb -= max(sdRoundBox(lo + ld * tb, half_, round_), 0.0); }
  return max(0.0, tb - ta);
}
float chordLens(vec3 o, vec3 d, vec3 c, vec3 a, float r, float tc, float te) {
  vec2 iv = ivAnd(ivCylInf(o, d, c, a, r), ivSlab(o, d, c, a, tc * 0.5));
  float hc = (tc - te) * 0.5;
  if (hc > 0.002) {
    float Rs = (r * r + hc * hc) / (2.0 * hc);
    iv = ivAnd(iv, ivSphere(o, d, c - a * (Rs - tc * 0.5), Rs));
    iv = ivAnd(iv, ivSphere(o, d, c + a * (Rs - tc * 0.5), Rs));
  }
  return ivLen(iv);
}
vec2 ivFrustum(vec3 o, vec3 d, vec3 c, vec3 a, float r0, float r1, float h) {
  vec2 s = ivSlab(o, d, c, a, h);
  if (s.x >= s.y) return ivMiss();
  vec3 m = o - c;
  float da = dot(d, a), oa = dot(m, a), k = (r1 - r0) / (2.0 * h), R = (r0 + r1) * 0.5 + k * oa;
  vec3 dp = d - a * da, mp = m - a * oa;
  float A = dot(dp, dp) - k * k * da * da, B = dot(dp, mp) - k * da * R, C = dot(mp, mp) - R * R;
  if (abs(A) < 1e-6) { if (abs(B) < 1e-6) return C <= 0.0 ? s : ivMiss(); float t = -C / (2.0 * B); return ivAnd(s, B > 0.0 ? vec2(-1e9, t) : vec2(t, 1e9)); }
  float disc = B * B - A * C;
  if (disc <= 0.0) return A > 0.0 ? ivMiss() : s;
  float q = sqrt(disc), t0 = (-B - q) / A, t1 = (-B + q) / A;
  if (A > 0.0) return ivAnd(s, vec2(t0, t1));
  vec2 near = ivAnd(s, vec2(-1e9, t1)), far = ivAnd(s, vec2(t0, 1e9));
  return ivLen(near) >= ivLen(far) ? near : far;
}
vec3 arcUp(vec3 a) { vec3 s = abs(a.z) < 0.9 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0); return normalize(s - a * dot(a, s)); }
vec2 ivHalf(vec3 o, vec3 d, vec3 c, vec3 n) {
  float den = dot(d, n), num = dot(o - c, n);
  if (abs(den) < 1e-7) return num >= 0.0 ? vec2(-1e9, 1e9) : ivMiss();
  return den > 0.0 ? vec2(-num / den, 1e9) : vec2(-1e9, -num / den);
}
float chordCone(vec3 o, vec3 d, vec3 c, vec3 a, vec2 r, vec2 q, float h, float mid, float arc) {
  o -= d * dot(o - c, d);
  vec2 outer = ivFrustum(o, d, c, a, r.x, r.y, h);
  float t = ivLen(outer);
  if (t <= 0.0) return 0.0;
  vec2 inner = max(q.x, q.y) > 0.0 ? ivFrustum(o, d, c, a, q.x, q.y, h) : ivMiss();
  t -= ivLen(inner);
  if (arc > 3.1415) return t;
  vec3 p = arcUp(a), u = p * cos(mid) + cross(a, p) * sin(mid);
  float half_ = arc;
  if (arc > 1.5708) { u = -u; half_ = 3.14159265 - arc; }
  vec3 w = cross(a, u);
  vec2 cut = ivAnd(ivHalf(o, d, c, u * sin(half_) + w * cos(half_)), ivHalf(o, d, c, u * sin(half_) - w * cos(half_)));
  float part = ivLen(ivAnd(outer, cut)) - ivLen(ivAnd(inner, cut));
  return max(0.0, arc > 1.5708 ? t - part : part);
}
float chordDome(vec3 o, vec3 d, vec3 c, vec3 a, float r, float te, vec2 rise) {
  float lo = -te * 0.5 - rise.x, hi = te * 0.5 + rise.y;
  vec2 iv = ivAnd(ivCylInf(o, d, c, a, r), ivSlab(o, d, c + a * (lo + hi) * 0.5, a, (hi - lo) * 0.5));
  if (rise.x > 0.002) { float Rs = (r * r + rise.x * rise.x) / (2.0 * rise.x); iv = ivAnd(iv, ivSphere(o, d, c + a * (lo + Rs), Rs)); }
  if (rise.y > 0.002) { float Rs = (r * r + rise.y * rise.y) / (2.0 * rise.y); iv = ivAnd(iv, ivSphere(o, d, c + a * (hi - Rs), Rs)); }
  return ivLen(iv);
}
`;

const BEAM_MAX_PARTS = 160;
const BEAM_INSTANCE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 i0;
layout(location=2) in vec4 i1;
layout(location=3) in vec4 i2;
layout(location=4) in vec4 i3;
layout(location=5) in vec4 i4;
uniform mat3 uView;
uniform vec2 uCanvas;
uniform float uScale;
uniform vec2 uOffset;
uniform vec4 uState[BEAM_MAX_PARTS];
flat out vec4 f0; flat out vec4 f1; flat out vec4 f2; flat out vec4 f3; flat out vec4 f4; flat out vec4 f5;
out vec2 vPx;
${BEAM_GLSL_CONE}
void main() {
  f0 = i0; f1 = i1; f2 = i2; f3 = i3; f4 = i4;
  int pid = int(i0.z + 0.5);
  f5 = pid > 0 && pid <= BEAM_MAX_PARTS ? uState[pid - 1] : vec4(0.0);
  vec3 sh = f5.xyz;
  int type = int(i0.x + 0.5);
  vec2 px;
  float margin = 2.5;
  if (type == 1 || type == 2 || type == 5) {
    vec3 p0, p1; float r;
    if (type == 1) { p0 = i1.xyz + sh; p1 = i2.xyz + sh; r = i3.x; }
    else { p0 = i1.xyz + sh - i2.xyz * i3.z; p1 = i1.xyz + sh + i2.xyz * i3.z; r = type == 5 ? max(i3.x, i3.y) : i3.x; }
    vec2 e0 = conePx(p0).xy, e1 = conePx(p1).xy;
    vec2 dir = e1 - e0;
    float len = length(dir);
    dir = len < 1e-4 ? vec2(1.0, 0.0) : dir / len;
    vec2 perp = vec2(-dir.y, dir.x);
    float w = max(conePad(p0, r), conePad(p1, r)) + margin;
    vec2 along = mix(e0 - dir * w, e1 + dir * w, corner.x * 0.5 + 0.5);
    px = along + perp * w * corner.y;
  } else {
    vec3 c = i1.xyz + sh;
    float R = 1.0;
    if (type == 0) R = i1.w;
    else if (type == 3) R = length(i4.xyz) + i4.w;
    else if (type == 4) R = max(i3.x, i3.y);
    px = conePx(c).xy + corner * (conePad(c, R) + margin);
  }
  vPx = px;
  vec2 clip = px / uCanvas * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`.replace(/BEAM_MAX_PARTS/g, String(BEAM_MAX_PARTS));

const BEAM_INSTANCE_FS = `#version 300 es
precision highp float;
flat in vec4 f0; flat in vec4 f1; flat in vec4 f2; flat in vec4 f3; flat in vec4 f4; flat in vec4 f5;
in vec2 vPx;
uniform mat3 uView;
uniform float uScale;
uniform vec2 uOffset;
uniform vec3 uCue;
layout(location=0) out vec4 outColor;
layout(location=1) out vec4 outClass;
${BEAM_GLSL_CONE}
${BEAM_GLSL_RAY}
float alongSeg(vec3 o, vec3 d, vec3 p0, vec3 p1) {
  vec3 ab = p1 - p0, m = o - p0;
  vec3 abp = ab - d * dot(ab, d), mp = m - d * dot(m, d);
  float t = clamp(dot(mp, abp) / max(dot(abp, abp), 1e-6), 0.0, 1.0);
  return dot(p0 + ab * t - o, d);
}
float alongBox(vec3 o, vec3 d, vec3 c, vec3 u, vec3 v, vec3 h) {
  vec3 w = cross(u, v);
  vec3 n = h.x <= h.y && h.x <= h.z ? u : (h.y <= h.z ? v : w);
  float sc = dot(c - o, d), dn = dot(d, n), R = length(h);
  float s = abs(dn) > 0.15 ? dot(c - o, n) / dn : sc;
  return clamp(s, sc - R, sc + R);
}
void main() {
  vec3 o, d;
  coneRay(vPx, o, d);
  o -= f5.xyz;
  int type = int(f0.x + 0.5);
  float mu = f0.y;
  float t = 0.0;
  if (type == 0) t = ivLen(ivSphere(o, d, f1.xyz, f1.w));
  else if (type == 1) { t = chordChain(o, d, f1.xyz, f2.xyz, f4.xyz, f4.w, f3.x); if (f3.y > 0.0) t -= chordChain(o, d, f1.xyz, f2.xyz, f4.xyz, f4.w, f3.y); }
  else if (type == 2) { t = chordCyl(o, d, f1.xyz, f2.xyz, f3.x, f3.z); if (f3.y > 0.0) t -= chordCyl(o, d, f1.xyz, f2.xyz, f3.y, f3.z); }
  else if (type == 3) t = chordBox(o, d, f1.xyz, f2.xyz, f3.xyz, f4.xyz, f4.w);
  else if (type == 4) t = f3.w > 0.5 ? chordDome(o, d, f1.xyz, f2.xyz, f3.x, f3.z, f4.xy) : chordLens(o, d, f1.xyz, f2.xyz, f3.x, f3.y, f3.z);
  else if (type == 5) t = chordCone(o, d, f1.xyz, f2.xyz, f3.xy, f4.xy, f3.z, f1.w, f3.w);
  if (type == 1 ? abs(t) < 1e-6 : t <= 0.0) discard;
  if (uCue.x > 0.001) {
    float z = type == 1 ? alongSeg(o, d, f1.xyz, f2.xyz) : type == 2 || type == 5 ? alongSeg(o, d, f1.xyz - f2.xyz * f3.z, f1.xyz + f2.xyz * f3.z) : type == 3 ? alongBox(o, d, f1.xyz, f2.xyz, f3.xyz, f4.xyz) : dot(f1.xyz - o, d);
    t *= 1.0 - uCue.x * clamp((z - uCue.y) * uCue.z, -1.0, 1.0);
  }
  float dens = mu * t;
  float hot = f5.w > 0.5 ? dens : 0.0;
  float share = fract(f2.w);
  outColor = vec4(dens * share, dens * (1.0 - share), hot, 0.0);
  outClass = vec4(dens * zClass(baseOf(f2.w)), 0.0, 0.0);
}`.replace(/BEAM_MAX_PARTS/g, String(BEAM_MAX_PARTS));

const BEAM_HULL_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
uniform vec4 uQuad;
uniform vec2 uCanvas;
out vec2 vPx;
void main() {
  vec2 px = mix(uQuad.xy, uQuad.zw, corner * 0.5 + 0.5);
  vPx = px;
  vec2 clip = px / uCanvas * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

const BEAM_HULL_FS = `#version 300 es
precision highp float;
in vec2 vPx;
uniform mat3 uView;
uniform float uScale;
uniform vec2 uOffset;
uniform vec4 uHullState;
uniform vec3 uBoxMin, uBoxMax;
uniform int uFaces;
uniform int uPlaneA, uPlaneB, uPlaneC;
uniform int uKindA, uKindB, uKindC;
uniform vec4 uBoxA, uBoxB, uBoxC;
uniform vec2 uSpanA, uSpanB, uSpanC;
uniform float uFillet, uWall, uMu, uPart, uPhoto, uBase, uDither;
uniform vec4 uOpen0, uOpen1;
uniform int uHasOpen, uSteps, uSoft;
uniform vec3 uCue;
uniform sampler2D uSdfA, uSdfB, uSdfC, uInner;
uniform int uHollow;
layout(location=0) out vec4 outColor;
layout(location=1) out vec4 outClass;
${BEAM_GLSL_CONE}
float dither(vec2 p) { ivec2 q = ivec2(p) & 1; return float(q.x ^ q.y) * 0.5 + float(q.y) * 0.25; }
vec2 zClass(float m) { m = abs(m); float hi = smoothstep(0.5, 0.9, m); return vec2(smoothstep(0.036, 0.056, m) * (1.0 - hi), hi); }
float faceSdf(int plane, vec3 p, vec4 box, sampler2D tex) {
  vec2 q = plane == 0 ? p.xy : (plane == 1 ? p.xz : (plane == 2 ? p.yz : vec2(p.x, length(p.yz))));
  vec2 uv = (q - box.xy) / box.zw;
  vec2 cl = clamp(uv, 0.0, 1.0);
  float outside = length((uv - cl) * box.zw);
  return texture(tex, cl).r + outside;
}
float extrude(float d2, float z, float half_, float fillet) {
  vec2 w = vec2(d2 + fillet, abs(z) - half_ + fillet);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - fillet;
}
float smax(float a, float b, float k) {
  float h = clamp(0.5 - 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}
float axisOf(int plane, vec3 p) { return plane == 0 ? p.z : (plane == 1 ? p.y : p.x); }
float heightSdf(int kind0, vec3 p, vec4 box, sampler2D tex) {
  if (kind0 == 5) {
    vec3 q = p - box.xyz;
    float rr = max(length(q), 1e-4), flat_ = max(length(q.xy), 1e-4);
    vec2 at = vec2(0.5 + atan(q.y, q.x) * 0.149207759, 0.5 + asin(clamp(q.z / rr, -1.0, 1.0)) * 0.298415518);
    vec2 cell = 1.0 / vec2(textureSize(tex, 0));
    float R = texture(tex, at).r;
    float ga = (texture(tex, at + vec2(cell.x, 0.0)).r - texture(tex, at - vec2(cell.x, 0.0)).r) / (2.0 * cell.x) * 0.149207759 / max(R * flat_ / rr, 0.04 * R);
    float ge = (texture(tex, at + vec2(0.0, cell.y)).r - texture(tex, at - vec2(0.0, cell.y)).r) / (2.0 * cell.y) * 0.298415518 / R;
    return (rr - R) / sqrt(1.0 + ga * ga + ge * ge);
  }
  int kind = kind0 > 2 ? kind0 - 2 : kind0;
  vec2 uv = clamp((p.xy - box.xy) / box.zw, 0.0, 1.0);
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  float h = texture(tex, uv).r;
  float gx = (texture(tex, uv + vec2(texel.x, 0.0)).r - h) / (texel.x * box.z);
  float gy = (texture(tex, uv + vec2(0.0, texel.y)).r - h) / (texel.y * box.w);
  float d = kind == 1 ? p.z - h : h - p.z;
  return d / sqrt(1.0 + gx * gx + gy * gy);
}
float faceTerm(int kind, int plane, vec3 p, vec4 box, sampler2D tex, vec2 span, bool open) {
  if (kind > 2 && kind != 5 && open) return -1e4;
  if (kind > 0 && kind < 6) return heightSdf(kind, p, box, tex);
  float zr = axisOf(plane, p) - span.x, wz = abs(zr) - span.y;
  vec2 w = vec2(faceSdf(plane, p, box, tex) + uFillet, wz + uFillet);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - uFillet;
}
float hullOf(vec3 p, bool open) {
  float a = faceTerm(uKindA, uPlaneA, p, uBoxA, uSdfA, uSpanA, open);
  if (uFaces < 2) return a;
  float b = faceTerm(uKindB, uPlaneB, p, uBoxB, uSdfB, uSpanB, open);
  float ab = smax(a, b, max(uFillet, 0.5));
  if (uFaces < 3) return ab;
  float c = faceTerm(uKindC, uPlaneC, p, uBoxC, uSdfC, uSpanC, open);
  return smax(ab, c, max(uFillet, 0.5));
}
float hull(vec3 p) { return hullOf(p, false); }
void main() {
  vec3 o, d;
  coneRay(vPx, o, d);
  o -= uHullState.xyz;
  vec3 t0v = (uBoxMin - o) / d, t1v = (uBoxMax - o) / d;
  vec3 tmin = min(t0v, t1v), tmax = max(t0v, t1v);
  float ta = max(max(tmin.x, tmin.y), tmin.z);
  float tb = min(min(tmax.x, tmax.y), tmax.z);
  if (tb <= ta) discard;
  int N = uSteps;
  if (uFaces == 1 && uKindA == 0) {
    float reach = (tb - ta) * 0.5, mid = hull(o + d * (ta + reach));
    if (mid > reach) discard;
    vec3 across = d * (tb - ta);
    float slide = uPlaneA == 0 ? length(across.xy) : (uPlaneA == 1 ? length(across.xz) : (uPlaneA == 2 ? length(across.yz) : length(across)));
    float cell = max(uBoxA.z, uBoxA.w) / 256.0;
    if (uWall <= 0.0) N = mid < -reach ? 1 : int(clamp(4.0 + slide / cell, 4.0, 44.0));
  }
  float step_ = (tb - ta) / float(N);
  float edge = N == 1 ? 1e-3 : (uSoft > 0 ? step_ : min(step_ * 0.25, 1.5 / uScale)), acc = 0.0, phase = fract(dither(gl_FragCoord.xy) + uDither);
  for (int i = 0; i < N; i++) {
    vec3 p = o + d * (ta + (float(i) + phase) * step_);
    float h = hull(p);
    float outer = clamp(0.5 - h / edge, 0.0, 1.0);
    float hc = h;
    if (uWall > 0.0 && uHasOpen > 0) {
      vec3 q = p;
      for (int k = 0; k < 2; k++) {
        vec4 o = k == 0 ? uOpen0 : uOpen1;
        if (o.x < 0.0) continue;
        int ax = int(o.x + 0.5);
        float c = ax == 0 ? q.x : (ax == 1 ? q.y : q.z);
        if (o.y * (c - o.z) > -o.w) { float v = o.z - o.y * o.w; if (ax == 0) q.x = v; else if (ax == 1) q.y = v; else q.z = v; }
      }
      hc = hullOf(q, true);
    }
    float inner = uWall > 0.0 ? clamp(0.5 - (hc + uWall) / edge, 0.0, 1.0) : (uHollow > 0 ? clamp(0.5 - heightSdf(5, p, uBoxA, uInner) / edge, 0.0, 1.0) : 0.0);
    acc += max(outer - inner, 0.0) * (1.0 - uCue.x * clamp((ta + (float(i) + phase) * step_ - uCue.y) * uCue.z, -1.0, 1.0));
  }
  float t = acc * step_;
  if (t <= 0.0) discard;
  float dens = uMu * t;
  float hot = uHullState.w > 0.5 ? dens : 0.0;
  outColor = vec4(dens * uPhoto, dens * (1.0 - uPhoto), hot, 0.0);
  outClass = vec4(dens * zClass(uBase), 0.0, 0.0);
}`;

const BEAM_QUAD_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
out vec2 vUv;
void main() { vUv = corner * 0.5 + 0.5; gl_Position = vec4(corner, 0.0, 1.0); }`;

const BEAM_EXPOSE_FS = `#version 300 es
precision highp float;
uniform sampler2D uDens, uClass;
uniform vec3 uBins[5];
uniform float uLine;
out vec4 outColor;
float mass(ivec2 p) { return max(texelFetch(uDens, clamp(p, ivec2(0), textureSize(uDens, 0) - 1), 0).g, 0.0); }
float fringe(ivec2 at) {
  float here = mass(at) + mass(at + ivec2(1, 0)) + mass(at + ivec2(0, 1)) + mass(at + ivec2(1, 1));
  float around = mass(at + ivec2(3, 0)) + mass(at + ivec2(-2, 1)) + mass(at + ivec2(0, -2)) + mass(at + ivec2(1, 3));
  float v = uLine * (here - around) * 0.25;
  return v / (1.0 + abs(v) * 4.0);
}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 m = max(texelFetch(uDens, at, 0), 0.0);
  vec2 z = max(texelFetch(uClass, at, 0).rg, 0.0);
  float I = 0.0, Ih = 0.0;
  for (int i = 0; i < 5; i++) {
    I += uBins[i].z * exp(-(m.r * uBins[i].x + m.g * uBins[i].y));
    Ih += uBins[i].z * exp(-m.b * uBins[i].x);
  }
  if (uLine > 0.0) I *= exp(-fringe(at));
  vec2 Z = clamp(z / max(m.r + m.g, 1e-6), 0.0, 1.0);
  outColor = vec4(I, 1.0 - Ih, Z * (1.0 - I));
}`;

const BEAM_READ_FS = `#version 300 es
precision highp float;
uniform sampler2D uSum;
uniform float uCount;
out vec4 outColor;
void main() {
  vec4 c = texelFetch(uSum, ivec2(gl_FragCoord.xy), 0) / uCount;
  outColor = vec4(-log(max(c.r, 1e-6)) / log(10.0), c.gba);
}`;

const BEAM_SPREAD_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uPx;
out vec4 outColor;
void main() {
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 c = texture(uTex, vUv + uPx * vec2(i % 2 == 0 ? -1.0 : 1.0, i < 2 ? -1.0 : 1.0));
    float I = pow(10.0, -c.r);
    sum += vec4(c.r, I * min(c.r * 2.3026, 4.0), I, 0.0);
  }
  outColor = sum * 0.25;
}`;

const BEAM_BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
out vec4 outColor;
void main() {
  float w[7] = float[7](0.199, 0.176, 0.121, 0.065, 0.027, 0.009, 0.002);
  vec4 sum = texture(uTex, vUv) * w[0];
  for (int i = 1; i < 7; i++) {
    sum += texture(uTex, vUv + uDir * float(i)) * w[i];
    sum += texture(uTex, vUv - uDir * float(i)) * w[i];
  }
  outColor = sum;
}`;

const BEAM_FILM_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uS, uNear, uFar;
uniform vec2 uSize;
uniform float uEven, uThin, uLight, uMode, uGrain, uScatter, uDetail, uWindow, uToe, uSeed, uPixel;
uniform vec3 uRamp[5];
uniform vec3 uMat[3];
uniform vec3 uAccent;
out vec4 outColor;
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float gauss(vec2 p) { return (hash(p) + hash(p + 17.3) + hash(p + 41.7) + hash(p + 83.1) - 2.0) * 1.732; }
float quanta(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gauss(i), gauss(i + vec2(1.0, 0.0)), f.x), mix(gauss(i + vec2(0.0, 1.0)), gauss(i + 1.0), f.x), f.y);
}
float soft(float d, float k) { return d / (1.0 + abs(d) / k); }
vec3 ramp(float L) {
  float p = clamp(L, 0.0, 1.0) * 4.0;
  int i = int(min(floor(p), 3.0));
  float f = p - float(i);
  f = f * f * (3.0 - 2.0 * f) * 0.5 + f * 0.5;
  return mix(uRamp[i], uRamp[i + 1], f);
}
float expose(float x) { return (1.0 - exp(-uToe * x / uWindow)) / (1.0 - exp(-uToe)); }
void main() {
  vec2 px = 1.0 / uSize;
  vec4 c = texture(uS, vUv);
  float around = (texture(uS, vUv + px * vec2(1.5, 0.0)).r + texture(uS, vUv - px * vec2(1.5, 0.0)).r + texture(uS, vUv + px * vec2(0.0, 1.5)).r + texture(uS, vUv - px * vec2(0.0, 1.5)).r) * 0.25;
  vec4 near = texture(uNear, vUv), far = texture(uFar, vUv);
  float veil = uScatter * (0.35 * near.g + 0.65 * far.g);
  float open = 1.0 + uScatter * 0.02;
  float I = (pow(10.0, -c.r) + veil) / open;
  I = clamp(I, 1e-5, 1.0);
  float x = -log(I) / log(10.0);
  vec2 cell = gl_FragCoord.xy / max(uPixel, 1.0);
  float q = 0.62 * gauss(floor(gl_FragCoord.xy / max(1.0, floor(uPixel * 0.75))) + uSeed) + 0.78 * quanta(cell * 0.62 + uSeed);
  x += q * uGrain * 0.0062 * min(1.0, uWindow * 0.6) / sqrt(I + 0.012);
  float nearX = -log((near.b + veil) / open + 1e-5) / log(10.0), farX = -log((far.b + veil) / open + 1e-5) / log(10.0);
  float fine = soft(c.r - around, 0.12), mid = soft(x - nearX, 0.3), wide = soft(nearX - farX, 0.5);
  float held = min(1.0, x * 6.0);
  x = max(0.0, x + uDetail * held * (0.9 * fine + 0.35 * mid + 0.18 * wide));
  float L = clamp(expose(x), 0.0, 1.0);
  L += uEven * L * (1.0 - L) * (1.0 - 2.0 * L);
  float bare = -log(I) / log(10.0);
  L += uThin * (1.0 - L) * (1.0 - L) * (1.0 - exp(-bare / 0.06)) * (0.2 + 0.24 * soft((bare - nearX) / (nearX + 0.03), 0.5) + 0.16 * soft((nearX - farX) / (farX + 0.03), 0.5));
  vec2 k2 = vUv - 0.5;
  L *= uLight > 0.5 ? 1.0 : 1.0 - 0.1 * dot(k2, k2) * 4.0;
  vec3 rgb;
  if (uMode > 1.5) {
    float p = clamp(L, 0.0, 1.0) * 3.0, q2 = clamp(L, 0.0, 1.0) * 2.0;
    int i = int(min(floor(p), 2.0)), j = int(min(floor(q2), 1.0));
    float pink = smoothstep(0.04, 0.5, c.g / max(1.0 - pow(10.0, -c.r), 1e-3));
    vec3 ink = mix(mix(uRamp[i + 1], uRamp[i + 2], p - float(i)), mix(uMat[j], uMat[j + 1], q2 - float(j)), pink);
    float press = 1.0 - exp(-34.0 * c.r / uWindow);
    vec3 wash = mix(uRamp[0], mix(uRamp[3], uMat[1], pink), min(1.0, press * 1.7) * 0.82);
    outColor = vec4(mix(wash, ink, smoothstep(0.38, 1.0, press)), 1.0);
    return;
  }
  if (uMode > 0.5) {
    vec2 Z = clamp(c.ba / max(1.0 - pow(10.0, -c.r), 1e-4), 0.0, 1.0);
    vec3 w = vec3(max(1.0 - Z.x - Z.y, 0.0), Z.x, Z.y);
    w = w * sqrt(w) * vec3(1.0, 1.6, 2.6);
    w /= max(w.x + w.y + w.z, 1e-4);
    vec3 hue = uMat[0] * w.x + uMat[1] * w.y + uMat[2] * w.z;
    float k = pow(L, 0.85);
    if (uLight > 0.5) {
      rgb = mix(uRamp[0], hue, min(1.0, k * 1.5));
      rgb = mix(rgb, hue * 0.3, smoothstep(0.55, 1.0, k));
    } else {
      rgb = mix(uRamp[0], hue, min(1.0, k * 1.25));
      rgb = mix(rgb, vec3(1.0), smoothstep(0.7, 1.0, k) * 0.55);
    }
  } else {
    rgb = ramp(L);
  }
  float hotAmt = clamp(c.g * 2.2, 0.0, 1.0);
  rgb = uLight > 0.5 ? mix(rgb, uAccent, hotAmt * 0.85) : mix(rgb, uAccent * (0.35 + L), hotAmt * 0.9);
  outColor = vec4(rgb, 1.0);
}`;

function beamCompile(gl, vs, fs) {
  const make = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) + "\n" + src.split("\n").map((l, i) => `${i + 1}: ${l}`).join("\n"));
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, make(gl.VERTEX_SHADER, vs));
  gl.attachShader(program, make(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    uniforms[info.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(program, info.name);
  }
  return { program, u: uniforms };
}

const beamAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const beamScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const beamNorm = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const beamCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const beamAxis = (axis) => (Array.isArray(axis) ? beamNorm(axis) : axis === "x" ? [1, 0, 0] : axis === "y" ? [0, 1, 0] : [0, 0, 1]);
function beamPerp(a) {
  const seed = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const p = beamNorm(beamCross(a, seed));
  return [p, beamCross(a, p)];
}

function beamArcUp(a) { const s = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], k = a[0] * s[0] + a[1] * s[1] + a[2] * s[2]; return beamNorm([s[0] - a[0] * k, s[1] - a[1] * k, s[2] - a[2] * k]); }
function beamArcDir(a, angle) { const p = beamArcUp(a), q = beamCross(a, p), c = Math.cos(angle), s = Math.sin(angle); return [p[0] * c + q[0] * s, p[1] * c + q[1] * s, p[2] * c + q[2] * s]; }
function beamArcOf(a, d) { const p = beamArcUp(a), q = beamCross(a, p); return Math.atan2(d[0] * q[0] + d[1] * q[1] + d[2] * q[2], d[0] * p[0] + d[1] * p[1] + d[2] * p[2]); }
function beamSmoothPoints(points, closed, tension = 0.5, per = 6) {
  const n = points.length;
  if (n < 3) return points.slice();
  const at = (i) => points[closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))];
  const out = [];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = p1.map((c, k) => c + ((p2[k] - p0[k]) * tension) / 3);
    const c2 = p2.map((c, k) => c - ((p3[k] - p1[k]) * tension) / 3);
    for (let s = 0; s < per; s++) {
      const u = s / per, w = 1 - u;
      out.push(p1.map((c, k) => w * w * w * p1[k] + 3 * w * w * u * c1[k] + 3 * w * u * u * c2[k] + u * u * u * p2[k]));
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

function beamThread(pts, r) {
  const way = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  let out = pts;
  for (let again = 0; again < 4; again++) {
    const keep = [out[0]];
    for (let i = 1; i < out.length; i++) {
      const b = out[i], last = i === out.length - 1, d = way(keep[keep.length - 1], b), l = Math.hypot(...d);
      if (l < 0.08 * r) { if (last && keep.length > 1) keep[keep.length - 1] = b; continue; }
      if (keep.length > 1) {
        const z = keep[keep.length - 2], e = way(z, keep[keep.length - 1]), m = Math.hypot(...e);
        if (e[0] * d[0] + e[1] * d[1] + e[2] * d[2] < -0.3 * l * m && Math.min(l, m) < r) { keep.pop(); if (!last && Math.hypot(...way(z, b)) < 0.08 * r) continue; }
      }
      keep.push(b);
    }
    if (keep.length === out.length) break;
    out = keep;
  }
  return out.length > 1 ? out : [pts[0], pts[pts.length - 1]];
}
function beamFold(a, b) {
  const s = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], l = Math.hypot(...s);
  return l > 0.1 ? [s[0] / l, s[1] / l, s[2] / l] : b;
}
function beamTilt(fold, u, v) {
  const w = beamCross(u, v), on = (a) => a[0] * fold[0] + a[1] * fold[1] + a[2] * fold[2], k = on(u), t = [on(v) / k, on(w) / k];
  return k > 0.3 && Math.max(Math.abs(t[0]), Math.abs(t[1])) < 1.99 ? 1 + (Math.round(t[0] * 512) + 1024) * 2048 + Math.round(t[1] * 512) + 1024 : 0;
}
function beamLean(pts, r) {
  const out = [pts[0]], slack = Math.max(0.02, r * 0.035), off = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = Math.max(0, Math.min(1, (m[0] * d[0] + m[1] * d[1] + m[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1))); return Math.hypot(m[0] - d[0] * t, m[1] - d[1] * t, m[2] - d[2] * t); };
  for (let i = 0; i < pts.length - 1; ) {
    let j = i + 1;
    while (j + 1 < pts.length) { let ok = true; for (let k = i + 1; k <= j && ok; k++) ok = off(pts[k], pts[i], pts[j + 1]) <= slack; if (!ok) break; j++; }
    out.push(pts[j]); i = j;
  }
  return out;
}
function beamFaceSdf(loops, resolution = 256, pad = 6) {
  if (!Array.isArray(loops[0][0])) loops = [loops];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const loop of loops) for (const [x, y] of loop) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const box = [minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad];
  let made = null;
  const trace = () => {
    const n = resolution, data = new Float32Array(n * n), sx = box[2] / n, sy = box[3] / n, count = loops.reduce((sum, points) => sum + points.length, 0), e = new Float64Array(count * 5), away = new Float64Array(count), near = new Int32Array(count), STEP = 16;
    let k = 0;
    for (const points of loops) points.forEach(([ax, ay], i) => { const [bx, by] = points[(i + 1) % points.length], ex = bx - ax, ey = by - ay; e[k] = ax; e[k + 1] = ay; e[k + 2] = ex; e[k + 3] = ey; e[k + 4] = ex * ex + ey * ey || 1; k += 5; });
    const gap = (q, x, y) => { const px = x - e[q], py = y - e[q + 1], t = Math.max(0, Math.min(1, (px * e[q + 2] + py * e[q + 3]) / e[q + 4])), dx = px - e[q + 2] * t, dy = py - e[q + 3] * t; return dx * dx + dy * dy; };
    for (let j0 = 0; j0 < n; j0 += STEP) for (let i0 = 0; i0 < n; i0 += STEP) {
      const j1 = Math.min(n, j0 + STEP), i1 = Math.min(n, i0 + STEP), mx = box[0] + ((i0 + i1) / 2) * sx, my = box[1] + ((j0 + j1) / 2) * sy;
      let least = Infinity, some = 0;
      for (let q = 0; q < count; q++) { away[q] = gap(q * 5, mx, my); if (away[q] < least) least = away[q]; }
      const far = (Math.sqrt(least) + Math.hypot((i1 - i0) * sx, (j1 - j0) * sy)) ** 2 * 1.000001;
      for (let q = 0; q < count; q++) if (away[q] <= far) near[some++] = q * 5;
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const x = box[0] + (i + 0.5) * sx, y = box[1] + (j + 0.5) * sy;
        let best = Infinity;
        for (let q = 0; q < some; q++) { const d = gap(near[q], x, y); if (d < best) best = d; }
        data[j * n + i] = Math.sqrt(best);
      }
    }
    const cuts = [];
    for (let j = 0; j < n; j++) {
      const y = box[1] + (j + 0.5) * sy;
      cuts.length = 0;
      for (let q = 0; q < e.length; q += 5) { const ay = e[q + 1], by = ay + e[q + 3]; if (ay > y !== by > y) cuts.push(e[q] + ((y - ay) * e[q + 2]) / (e[q + 3] || 1e-9)); }
      if (!cuts.length) continue;
      cuts.sort((p, q) => p - q);
      for (let i = 0, passed = 0; i < n; i++) { const x = box[0] + (i + 0.5) * sx; while (passed < cuts.length && cuts[passed] <= x) passed++; if ((cuts.length - passed) & 1) data[j * n + i] = -data[j * n + i]; }
    }
    return data;
  };
  return { box, resolution, pad, loops, get data() { return (made ??= trace()); }, set data(v) { made = v; }, get traced() { return !!made; } };
}
function beamNest(loops, knots = false) {
  if (loops.length < 2 && !knots) return loops;
  const all = loops.map((points, i) => {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    return { i, points, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), area: Math.abs(points.reduce((sum, p, k) => { const q = points[(k + 1) % points.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), marks: new Map(), meets: new Set() };
  });
  const size = Math.max(...all.map((l) => Math.max(l.x1 - l.x0, l.y1 - l.y0))), tol = size * 1e-7;
  const mark = (loop, k, t, at) => { if (t > 0 && t < 1) loop.marks.set(k, [...(loop.marks.get(k) ?? []), [t, at]]); };
  const near = (loop, box) => { const out = []; loop.points.forEach((p, k) => { const q = loop.points[(k + 1) % loop.points.length]; if (Math.max(p[0], q[0]) >= box.x0 - tol && Math.min(p[0], q[0]) <= box.x1 + tol && Math.max(p[1], q[1]) >= box.y0 - tol && Math.min(p[1], q[1]) <= box.y1 + tol) out.push([k, p, q, q[0] - p[0], q[1] - p[1], Math.hypot(q[0] - p[0], q[1] - p[1])]); }); return out.filter((e) => e[5] > tol); };
  let met = false;
  for (let i = 0; i < all.length; i++) for (let j = knots ? i : i + 1; j < all.length; j++) {
    const A = all[i], B = all[j], box = { x0: Math.max(A.x0, B.x0), x1: Math.min(A.x1, B.x1), y0: Math.max(A.y0, B.y0), y1: Math.min(A.y1, B.y1) };
    if (box.x1 < box.x0 - tol || box.y1 < box.y0 - tol) continue;
    const theirs = near(B, box);
    for (const [ka, a, b, ax, ay, al] of near(A, box)) for (const [kb, c, d, cx, cy, cl] of theirs) {
      if (i === j && (kb <= ka + 1 || (ka === 0 && kb === A.points.length - 1))) continue;
      if (Math.max(a[0], b[0]) < Math.min(c[0], d[0]) - tol || Math.max(c[0], d[0]) < Math.min(a[0], b[0]) - tol || Math.max(a[1], b[1]) < Math.min(c[1], d[1]) - tol || Math.max(c[1], d[1]) < Math.min(a[1], b[1]) - tol) continue;
      const dc = (ax * (c[1] - a[1]) - ay * (c[0] - a[0])) / al, dd = (ax * (d[1] - a[1]) - ay * (d[0] - a[0])) / al, da = (cx * (a[1] - c[1]) - cy * (a[0] - c[0])) / cl, db = (cx * (b[1] - c[1]) - cy * (b[0] - c[0])) / cl;
      const on = (p, o, x, y, l) => { const t = ((p[0] - o[0]) * x + (p[1] - o[1]) * y) / (l * l); return t > -tol / l && t < 1 + tol / l ? t : null; };
      let hit = false;
      for (const [p, off, loop, k, o, x, y, l] of [[c, dc, A, ka, a, ax, ay, al], [d, dd, A, ka, a, ax, ay, al], [a, da, B, kb, c, cx, cy, cl], [b, db, B, kb, c, cx, cy, cl]]) if (Math.abs(off) <= tol) { const t = on(p, o, x, y, l); if (t !== null) { hit = true; mark(loop, k, t, p); } }
      if (!hit && dc * dd < 0 && da * db < 0) { const t = da / (da - db), at = [a[0] + ax * t, a[1] + ay * t]; hit = true; mark(A, ka, t, at); mark(B, kb, dc / (dc - dd), at); }
      if (hit) { met = true; A.meets.add(B); B.meets.add(A); }
    }
  }
  if (!met) return loops;
  const holds = ({ points, x0, x1, y0, y1 }, x, y) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    let turns = 0;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) { const [ax, ay] = points[i], [bx, by] = points[j]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) turns += by > ay ? 1 : -1; }
    return turns !== 0;
  };
  for (const loop of all) {
    loop.runs = [];
    loop.points.forEach((p, k) => { let from = p; for (const [, to] of [...(loop.marks.get(k) ?? []).sort((a, b) => a[0] - b[0]), [1, loop.points[(k + 1) % loop.points.length]]]) { const long = Math.hypot(to[0] - from[0], to[1] - from[1]); if (long > tol) { loop.runs.push([from, to, long]); from = to; } } });
  }
  const share = (small, big) => { if (!small.meets.has(big)) return holds(big, ...middle(small.runs[0])) ? 1 : 0; let sum = 0, all = 0; for (const run of small.runs) { all += run[2]; if (holds(big, ...middle(run))) sum += run[2]; } return all ? sum / all : 0; };
  const middle = ([p, q]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const order = all.filter((l) => l.runs.length).sort((a, b) => b.area - a.area), first = order.findIndex((l) => l.i === 0);
  if (first > 0 && order.slice(0, first).some((big) => { const s = share(all[0], big); return big.meets.has(all[0]) && s > 0.02 && s < 0.98; })) order.unshift(...order.splice(first, 1));
  order.forEach((loop, n) => {
    let around = 0, cuts = false;
    for (const big of order.slice(0, n)) { const s = share(loop, big), crosses = loop.meets.has(big) && s > 0.001 && s < 0.999; if (crosses && s <= 0.9 && (big.solid || s >= 0.1)) cuts = true; else if (s > 0.5) around++; }
    loop.solid = !cuts && around % 2 === 0;
  });
  const solid = (x, y) => { let is = false; for (const loop of order) if (loop.solid !== is && holds(loop, x, y)) is = loop.solid; return is; };
  const out = [], loose = [], done = new Set(), step = size * 2e-7, cell = tol * 8, cells = new Map(), spots = [];
  const key = (p) => {
    const u = Math.round(p[0] / cell), v = Math.round(p[1] / cell);
    for (let a = u - 1; a <= u + 1; a++) for (let b = v - 1; b <= v + 1; b++) for (const s of cells.get(`${a},${b}`) ?? []) if (Math.hypot(spots[s][0] - p[0], spots[s][1] - p[1]) < tol * 4) return s;
    cells.set(`${u},${v}`, [...(cells.get(`${u},${v}`) ?? []), spots.length]);
    return spots.push(p) - 1;
  };
  const sides = ([p, q, long]) => { const [x, y] = middle([p, q]), nx = (-(q[1] - p[1]) / long) * step, ny = ((q[0] - p[0]) / long) * step; return [solid(x + nx, y + ny), solid(x - nx, y - ny)]; };
  for (const loop of order) {
    if (!loop.meets.size) { const [l, r] = sides(loop.runs[0]); if (l !== r) out.push(loop.points); continue; }
    for (const run of loop.runs) { const [l, r] = sides(run); if (l === r) continue; const a = key(run[0]), b = key(run[1]), name = a < b ? `${a} ${b}` : `${b} ${a}`; if (a === b || done.has(name)) continue; done.add(name); loose.push(l ? [run[0], run[1], a, b] : [run[1], run[0], b, a]); }
  }
  const from = new Map();
  for (const run of loose) from.set(run[2], [...(from.get(run[2]) ?? []), run]);
  const used = new Set();
  for (const start of loose) {
    if (used.has(start)) continue;
    const ring = []; let run = start;
    while (run) { used.add(run); ring.push(run[0]); if (run[3] === start[2]) break; run = (from.get(run[3]) ?? []).find((next) => !used.has(next)); }
    if (!run) return knots ? loops : beamNest(loops, true);
    if (ring.length > 2) out.push(ring);
  }
  return out.length ? out : loops;
}
const beamLoops = (outline, closed, smooth, tension, per) => { const loops = (Array.isArray(outline[0][0]) ? outline : [outline]).map((loop) => (smooth ? beamSmoothPoints(loop, closed, tension, per) : loop)); return closed ? beamNest(loops) : loops; };

const BEAM_PLANES = { top: { plane: 0, axis: 2, flip: [1, 1] }, bottom: { plane: 0, axis: 2, flip: [-1, 1] }, side: { plane: 1, axis: 1, flip: [1, -1] }, front: { plane: 2, axis: 0, flip: [1, -1] } };

const beamKN = (e) => { const a = e / 511, l = Math.log(1 + 2 * a); return ((1 + a) / (a * a)) * ((2 * (1 + a)) / (1 + 2 * a) - l / a) + l / (2 * a) - (1 + 3 * a) / (1 + 2 * a) ** 2; };
const BEAM_SPECTRUM = [[0.7, 0.14], [0.93, 0.26], [1.16, 0.28], [1.45, 0.21], [1.8, 0.11]];
function beamBins(kv, flat = false) {
  if (flat) { const hard = Math.pow(60 / kv, 2.2); return BEAM_SPECTRUM.map(([e, w]) => { const h = hard * Math.pow(e / 1.1, -0.6); return [h, h, w]; }); }
  return BEAM_SPECTRUM.map(([e, w]) => [Math.pow(60 / (kv * e), 3), beamKN(kv * e) / beamKN(60), w]);
}

function beamExposure(px, bright = 1, steepest = 5, scatter = 0) {
  const xs = [];
  let around = 0, n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i] > 0.008) { around += px[i + 1]; n++; }
  around /= Math.max(1, n);
  for (let i = 0; i < px.length; i += 4) if (px[i] > 0.008) xs.push(Math.max(0, -Math.log10(Math.min(1, px[i + 2] + scatter * (0.35 * px[i + 1] + 0.65 * around)))));
  if (xs.length < 20) return { window: 2, toe: 2.6 };
  xs.sort((a, b) => a - b);
  const window = Math.max(0.12, 1.18 * xs[Math.floor((xs.length - 1) * 0.993)]);
  const u = Math.min(0.9, xs[Math.floor((xs.length - 1) * 0.6)] / window), goal = Math.min(0.7, 0.43 * bright);
  let lo = 0.2, hi = steepest;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if ((1 - Math.exp(-m * u)) / (1 - Math.exp(-m)) < goal) lo = m; else hi = m; }
  return { window, toe: (lo + hi) / 2 };
}

function beamPhoto(mu) {
  const table = [[0.02, 0.06], [0.03, 0.12], [0.055, 0.33], [0.075, 0.42], [0.12, 0.45], [0.24, 0.72], [0.33, 0.795], [0.5, 0.82], [1.05, 0.865], [1.43, 0.89], [2.6, 0.93]];
  const m = Math.abs(mu);
  if (m <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) if (m <= table[i][0]) { const [a, fa] = table[i - 1], [b, fb] = table[i]; return fa + ((fb - fa) * (m - a)) / (b - a); }
  return 0.93;
}

const beamBlend = (share, base) => Math.min(0.998, share) + Math.round(Math.max(0, Math.min(1023, ((Math.log2(Math.max(Math.abs(base), 1e-4)) + 8) / 12) * 1023)));
const beamShare = (v) => v - Math.floor(v);
function beamPrepare(prims, muOfFn, photoFn = null) {
  const shareOf = (material) => (photoFn ? photoFn(material) : null) ?? beamPhoto(muOfFn(material));
  const partIndex = new Map();
  const partOf = (prim) => {
    const key = prim.part ?? "";
    if (!key) return 0;
    if (!partIndex.has(key)) partIndex.set(key, partIndex.size + 1);
    return partIndex.get(key);
  };
  const inst = [];
  const hulls = [];
  const push = (type, mu, part, a1, a2, a3, a4) => inst.push(type, mu, part, 0, ...a1, ...a2, ...a3, ...a4);
  const sphere = (c, r, mu, part) => push(0, mu, part, [c[0], c[1], c[2], r], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]);
  const capsule = (p0, p1, r, inner, mu, part, p2, fold = [0, 0, 0]) => push(1, mu, part, [p0[0], p0[1], p0[2], fold[0]], [p1[0], p1[1], p1[2], 0], [r, inner, fold[1], fold[2]], p2 ? [p2[0], p2[1], p2[2], 1] : [0, 0, 0, 0]);
  const cylinder = (c, a, r, inner, half, mu, part) => push(2, mu, part, [c[0], c[1], c[2], 0], [a[0], a[1], a[2], 0], [r, inner, half, 0], [0, 0, 0, 0]);
  const box = (c, u, v, half, round, mu, part) => push(3, mu, part, [c[0], c[1], c[2], 0], [u[0], u[1], u[2], 0], [v[0], v[1], v[2], 0], [half[0], half[1], half[2], Math.min(round, half[0] * 0.999, half[1] * 0.999, half[2] * 0.999)]);
  const lensI = (c, a, r, tc, te, mu, part) => push(4, mu, part, [c[0], c[1], c[2], 0], [a[0], a[1], a[2], 0], [r, tc, te, 0], [0, 0, 0, 0]);
  const cone = (c, a, r0, r1, q0, q1, half, mid, arc, mu, part) => push(5, mu, part, [c[0], c[1], c[2], mid], [a[0], a[1], a[2], 0], [r0, r1, half, arc], [q0, q1, 0, 0]);
  const chain = (pts, r, inner, mu, part) => {
    let was = null;
    for (let i = 0; i + 1 < pts.length; i++) {
      const d = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]], way = Math.hypot(...d) > 1e-6 ? beamNorm(d) : was;
      capsule(pts[i], pts[i + 1], r, inner, mu, part, i + 2 < pts.length ? pts[i + 2] : null, was && way ? beamFold(was, way) : undefined);
      was = way;
    }
  };
  const bounds = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  const grow = (p, r = 0) => { for (let k = 0; k < 3; k++) { bounds.min[k] = Math.min(bounds.min[k], p[k] - r); bounds.max[k] = Math.max(bounds.max[k], p[k] + r); } };
  const lay = (prim) => {
    if (prim.skipBeam) return;
    const part = partOf(prim);
    const start = inst.length, hullStart = hulls.length;
    if (prim.kind === "array") {
      const a = beamAxis(prim.axis ?? "z"), at = prim.at ?? [0, 0, 0], sweep = prim.sweep ?? 360, step = (sweep / (Math.abs(sweep) >= 359.999 ? prim.count : Math.max(1, prim.count - 1))) * (Math.PI / 180), first = (prim.phase ?? 0) * (Math.PI / 180);
      const was = { min: bounds.min.slice(), max: bounds.max.slice() };
      for (const child of prim.of) lay({ ...child, part: prim.part, material: child.material ?? prim.material, density: (child.density ?? 1) * (prim.density ?? 1), ...(prim.limp === undefined ? {} : { limp: prim.limp }) });
      if (hulls.length > hullStart) throw new Error("an array repeats solids, not shells or outlines");
      bounds.min = was.min; bounds.max = was.max;
      const made = inst.splice(start), skip = new Set(prim.skip ?? []);
      for (let n = 0; n < prim.count; n++) {
        if (skip.has(n)) continue;
        const from = inst.length;
        for (let k = 0; k < made.length; k++) inst.push(made[k]);
        for (let k = from; k < inst.length; k += 20) { if (prim.step) beamShift(inst, k, prim.step, n); else beamTurn(inst, k, a, at, first + n * step); const b = beamInstanceBounds(inst, k); grow(b.min); grow(b.max); }
      }
      return;
    }
    const mu = muOfFn(prim.material) * (prim.density ?? 1);
    const photo = shareOf(prim.material), share = beamBlend(photo, muOfFn(prim.material)), sheathShare = prim.sheath ? beamBlend(shareOf(prim.sheath.material), muOfFn(prim.sheath.material)) : share;
    switch (prim.kind) {
      case "sphere": sphere(prim.at, prim.r, mu, part); grow(prim.at, prim.r); break;
      case "cyl": case "tube": {
        const a = beamAxis(prim.axis);
        cylinder(prim.at, a, prim.r, prim.kind === "tube" ? prim.inner : 0, prim.length / 2, mu, part);
        if (prim.snug) { for (const s of [-1, 1]) for (const t of [-1, 1]) grow(prim.at.map((c, k) => c + (s * a[k] * prim.length) / 2 + t * prim.r * Math.sqrt(Math.max(0, 1 - a[k] * a[k])))); break; }
        grow(beamAdd(prim.at, beamScale(a, prim.length / 2)), prim.r); grow(beamAdd(prim.at, beamScale(a, -prim.length / 2)), prim.r);
        break;
      }
      case "cone": {
        const a = beamAxis(prim.axis), RAD = Math.PI / 180, full = !prim.arc || Math.abs(prim.arc[1] - prim.arc[0]) >= 359.999;
        cone(prim.at, a, prim.r, prim.r2 ?? prim.r, prim.inner ?? 0, prim.inner2 ?? prim.inner ?? 0, prim.length / 2, full ? 0 : ((prim.arc[0] + prim.arc[1]) / 2) * RAD, full ? Math.PI : (Math.abs(prim.arc[1] - prim.arc[0]) / 2) * RAD, mu, part);
        const b = beamInstanceBounds(inst, inst.length - 20);
        grow(b.min); grow(b.max);
        break;
      }
      case "box": {
        const half = prim.size.map((s) => s / 2);
        const bu = prim.u ? beamNorm(prim.u) : [1, 0, 0];
        const bv = prim.v ? beamNorm(beamAdd(prim.v, beamScale(bu, -(prim.v[0] * bu[0] + prim.v[1] * bu[1] + prim.v[2] * bu[2])))) : [0, 1, 0];
        box(prim.at, bu, bv, half, prim.r ?? 0, mu, part);
        if (prim.hollow) box(prim.at, bu, bv, half.map((h) => Math.max(0.01, h - prim.hollow)), Math.max(0, (prim.r ?? 0) - prim.hollow), -mu, part);
        if (prim.snug) { const bw = beamCross(bu, bv), e = [0, 1, 2].map((k) => Math.abs(bu[k]) * half[0] + Math.abs(bv[k]) * half[1] + Math.abs(bw[k]) * half[2]); grow(prim.at.map((c, k) => c - e[k])); grow(prim.at.map((c, k) => c + e[k])); break; }
        grow(prim.at, Math.hypot(...half));
        break;
      }
      case "lens": if (prim.rise) { const a = beamAxis(prim.axis), te = prim.edge ?? 0, most = te + 2 * Math.max(...prim.rise); push(4, mu, part, [...prim.at, 0], [...a, 0], [prim.r, most, te, 1], [prim.rise[0], prim.rise[1], 0, 0]); for (const s of [-te / 2 - prim.rise[0], te / 2 + prim.rise[1]]) grow(beamAdd(prim.at, beamScale(a, s)), 0); grow(prim.at, prim.r); break; }
        lensI(prim.at, beamAxis(prim.axis), prim.r, prim.thick, prim.edge ?? 0.3, mu, part); grow(prim.at, prim.r); break;
      case "wire": {
        const fine = prim.smooth ? beamSmoothPoints(prim.points, false, prim.tension ?? 0.5, 5) : prim.points, pts = beamThread((prim.bore || prim.lean) && fine.length > 2 ? beamLean(fine, prim.sheath ? prim.sheath.r : prim.r) : fine, prim.sheath ? prim.sheath.r : prim.r);
        if (prim.sheath) { chain(pts, prim.sheath.r, prim.r, muOfFn(prim.sheath.material) * (prim.sheath.density ?? 1), part); for (let k = start; k < inst.length; k += 20) inst[k + 11] = sheathShare; }
        if (mu !== 0) chain(pts, prim.r, prim.bore ?? 0, mu, part);
        for (const p of pts) grow(p, prim.sheath ? prim.sheath.r : prim.r);
        break;
      }
      case "coil": {
        const a = beamAxis(prim.axis);
        const [p, q] = beamPerp(a);
        const per = prim.per ?? 10, total = Math.max(2, Math.round(prim.turns * per));
        const pts = [];
        for (let i = 0; i <= total; i++) {
          const t = i / total;
          const ang = t * prim.turns * Math.PI * 2 * (prim.hand ?? 1) + (prim.phase ?? 0);
          pts.push(beamAdd(beamAdd(beamAdd(prim.at, beamScale(a, (t - 0.5) * prim.length)), beamScale(p, Math.cos(ang) * prim.r)), beamScale(q, Math.sin(ang) * prim.r)));
        }
        chain(pts, prim.wire, 0, mu, part);
        grow(beamAdd(prim.at, beamScale(a, prim.length / 2)), prim.r + prim.wire); grow(beamAdd(prim.at, beamScale(a, -prim.length / 2)), prim.r + prim.wire);
        break;
      }
      case "strip": {
        const axis = beamAxis(prim.axis);
        const pts = prim.smooth ? beamSmoothPoints(prim.points, false, prim.tension ?? 0.5, 4) : prim.points;
        let last = null;
        for (let i = 0; i + 1 < pts.length; i++) {
          const a0 = pts[i], a1 = pts[i + 1];
          const seg = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]];
          const len = Math.hypot(...seg);
          if (len < 1e-4) continue;
          const u = seg.map((c) => c / len);
          let v;
          if (prim.sides && prim.sides[i]) {
            const sd = prim.sides[i];
            const along = sd[0] * u[0] + sd[1] * u[1] + sd[2] * u[2];
            const raw = [sd[0] - u[0] * along, sd[1] - u[1] * along, sd[2] - u[2] * along];
            v = Math.hypot(...raw) > 1e-3 ? beamNorm(raw) : null;
          } else if (prim.normal) {
            const nrm = beamAxis(prim.normal);
            const c = beamCross(nrm, u);
            v = Math.hypot(...c) > 0.5 ? beamNorm(c) : null;
          }
          if (!v) {
            const along = u[0] * axis[0] + u[1] * axis[1] + u[2] * axis[2];
            const raw = [axis[0] - u[0] * along, axis[1] - u[1] * along, axis[2] - u[2] * along];
            v = Math.hypot(...raw) > 1e-3 ? beamNorm(raw) : beamPerp(u)[0];
          }
          const mid = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, (a0[2] + a1[2]) / 2];
          const at = inst.length;
          box(mid, u, v, [len / 2 + prim.thick * 0.5, prim.width / 2, prim.thick / 2], 0, mu, part);
          if (last) {
            const fold = beamFold(last.u, u), out = beamTilt(fold, last.u, last.v), into = beamTilt(fold, u, v);
            if (out && into) { inst[last.at + 15] = out; inst[at + 7] = into; }
          }
          last = { at, u, v };
          grow(mid, len / 2 + prim.width);
        }
        break;
      }
      case "outline": {
        const face = prim.view ?? (prim.only && prim.only[0]) ?? "top";
        const plane = BEAM_PLANES[face];
        const pts2 = beamLoops(prim.points, prim.close !== false, prim.smooth !== false, prim.tension ?? 0.5, 6).map((loop) => loop.map(([u, v]) => [u * plane.flip[0], v * plane.flip[1]]));
        const sdf = beamFaceSdf(pts2);
        hulls.push({ faces: [{ plane: plane.plane, axis: plane.axis, sdf, centre: prim.z ?? 0, half: Math.max(0.05, (prim.thickness || 0.1) / 2) }], fillet: 0.3, wall: 0, mu, part });
        growHull(hulls[hulls.length - 1]);
        break;
      }
      case "shell": {
        const faces = [];
        let inner = null;
        for (const [name, face] of Object.entries(prim.faces)) {
          if (name === "hollow") {
            const skin = prim.faces.radial;
            if (!skin || skin.n !== face.n || skin.centre.some((c, k) => c !== face.centre[k])) throw new Error("a hollow shell needs a radial face with the same centre and the same n");
            if (prim.wall > 0) throw new Error("a hollow shell takes wall 0: its inner surface is the wall");
            const gaps = skin.r.map((r, k) => r - face.r[k]).filter((g) => g > 0.02).sort((a, b) => a - b);
            if (!gaps.length) throw new Error("a hollow shell has no wall: its inner surface lies on or outside the outer one");
            inner = { kind: 5, plane: 0, axis: -1, sdf: { box: [...face.centre, 2 * Math.max(...face.r)], resolution: face.n, data: Float32Array.from(face.r), pad: 0 }, wall: gaps[gaps.length >> 1] };
            continue;
          }
          if (name === "surface") {
            const { box: sbox, n, top, bottom } = face;
            const derive = (c) => (c && !Array.isArray(c) && !ArrayBuffer.isView(c) && c.follow ? Array.from(c.follow === "top" ? top : bottom, (v) => Math.min(c.max ?? Infinity, Math.max(c.min ?? -Infinity, v + (c.offset ?? 0)))) : c);
            const capTop = derive(face.capTop), capBottom = derive(face.capBottom);
            let lo = Infinity, hi = -Infinity;
            const above = top ?? capTop, below = bottom ?? capBottom;
            for (const data of [above, below]) if (data) for (const v of data) { if (v < lo) lo = v; if (v > hi) hi = v; }
            let solidBox = null;
            if (above && below) {
              const [bx, by, bw, bh] = sbox, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
              for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = capTop ? Math.min(above[j * n + i], capTop[j * n + i]) : above[j * n + i], b = capBottom ? Math.max(below[j * n + i], capBottom[j * n + i]) : below[j * n + i]; if (t <= b) continue; const x = bx + ((i + 0.5) / n) * bw, y = by + ((j + 0.5) / n) * bh; mn[0] = Math.min(mn[0], x); mx[0] = Math.max(mx[0], x); mn[1] = Math.min(mn[1], y); mx[1] = Math.max(mx[1], y); mn[2] = Math.min(mn[2], b); mx[2] = Math.max(mx[2], t); }
              if (isFinite(mn[0])) solidBox = { min: mn, max: mx };
            }
            for (const [kind, data] of [[1, top], [2, bottom], [3, capTop], [4, capBottom]]) {
              if (!data) continue;
              const cap = kind > 2;
              let flo = lo, fhi = hi;
              if (cap) { flo = Infinity; fhi = -Infinity; for (const v of data) { if (v < flo) flo = v; if (v > fhi) fhi = v; } if (kind === 3) flo = lo; else fhi = hi; }
              faces.push({ kind, cap, plane: 0, axis: 2, sdf: { box: sbox, resolution: n, data: Float32Array.from(data), pad: 0 }, centre: (flo + fhi) / 2, half: (fhi - flo) / 2 + 0.01, solidBox });
            }
            continue;
          }
          if (name === "radial") {
            const { centre: mid, n, r } = face;
            let rmax = 0;
            const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = beamRadialAt(n, i, j), q = r[j * n + i]; if (q > rmax) rmax = q; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], mid[k] + d[k] * q); mx[k] = Math.max(mx[k], mid[k] + d[k] * q); } }
            faces.push({ kind: 5, plane: 0, axis: -1, sdf: { box: [...mid, 2 * rmax], resolution: n, data: Float32Array.from(r), pad: 0 }, centre: 0, half: rmax, reach: { min: mn, max: mx } });
            continue;
          }
          if (name === "lathe") {
            const prof = face.profile, inner = face.inner;
            const xs = prof.map(([x]) => x), x0 = Math.min(...xs), x1 = Math.max(...xs), rmax = Math.max(...prof.map(([, r]) => r));
            const loop = inner ? [...prof, ...inner.slice().reverse()] : [...prof, [prof[prof.length - 1][0], -rmax], [prof[0][0], -rmax]];
            const sdf = beamFaceSdf(beamLoops(loop, true, face.smooth === true, face.tension ?? 0.5, 6));
            faces.push({ plane: 3, axis: 0, sdf, centre: (x0 + x1) / 2, half: (x1 - x0) / 2, rmax, thin: !!inner });
            continue;
          }
          const plane = BEAM_PLANES[name];
          if (!plane) continue;
          const pts2 = beamLoops(face.outline, true, face.smooth !== false, face.tension ?? 0.5, 6).map((loop) => loop.map(([u, v]) => [u * plane.flip[0], v * plane.flip[1]]));
          const sdf = beamFaceSdf(pts2);
          const from = face.from ?? -face.depth / 2;
          faces.push({ plane: plane.plane, axis: plane.axis, sdf, centre: from + face.depth / 2, half: face.depth / 2, ...(face.trim ? { cap: true, trim: true } : {}) });
          const inside = (q) => {
            const [bx, by, bw, bh] = sdf.box, n = sdf.resolution;
            const ix = Math.max(0, Math.min(n - 1, Math.floor(((q[0] - bx) / bw) * n))), iy = Math.max(0, Math.min(n - 1, Math.floor(((q[1] - by) / bh) * n)));
            return sdf.data[iy * n + ix] < -(prim.wall + (face.fillet ?? prim.wall * 2) * 0.5);
          };
          for (const rib of face.ribs ?? []) {
            const coarse = (rib.smooth ? beamSmoothPoints(rib.points, false, 0.5, 4) : rib.points).map(([u, v]) => [u * plane.flip[0], v * plane.flip[1]]);
            const rp = [];
            for (let i = 0; i + 1 < coarse.length; i++) {
              const a2 = coarse[i], b2 = coarse[i + 1];
              const pieces = Math.max(1, Math.ceil(Math.hypot(b2[0] - a2[0], b2[1] - a2[1]) / 2));
              for (let k = 0; k < pieces; k++) rp.push([[a2[0] + ((b2[0] - a2[0]) * k) / pieces, a2[1] + ((b2[1] - a2[1]) * k) / pieces], [a2[0] + ((b2[0] - a2[0]) * (k + 1)) / pieces, a2[1] + ((b2[1] - a2[1]) * (k + 1)) / pieces]]);
            }
            const wall = rib.wall ?? prim.wall;
            const z0 = rib.from ?? from;
            for (const [a2, b2] of rp) {
              if (!inside([(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2]) || !inside(a2) || !inside(b2)) continue;
              const mid2 = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2];
              const len = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]);
              if (len < 0.01) continue;
              const dir2 = [(b2[0] - a2[0]) / len, (b2[1] - a2[1]) / len];
              const lift = (p2, h) => (plane.plane === 0 ? [p2[0], p2[1], h] : plane.plane === 1 ? [p2[0], h, p2[1]] : [h, p2[0], p2[1]]);
              const c = lift(mid2, z0 + rib.height / 2);
              const u = beamNorm(lift(dir2, 0));
              const v = plane.plane === 0 ? [0, 0, 1] : plane.plane === 1 ? [0, 1, 0] : [1, 0, 0];
              box(c, u, v, [len / 2 + wall / 2, rib.height / 2, wall / 2], 0, mu, part);
            }
          }
        }
        if (!faces.length) break;
        if (faces.length > 3) throw new Error("a shell takes at most three faces (outlines, surfaces and parting caps together)");
        hulls.push({ faces: faces.slice(0, 3), fillet: Object.values(prim.faces)[0].fillet ?? prim.wall * 2, wall: prim.wall, mu, part, open: prim.open ?? [], ...(inner ? { inner } : {}) });
        growHull(hulls[hulls.length - 1]);
        break;
      }
    }
    for (let k = start; k < inst.length; k += 20) if (!inst[k + 11]) inst[k + 11] = share;
    for (let k = hullStart; k < hulls.length; k++) { hulls[k].photo = photo; hulls[k].base = muOfFn(prim.material); }
    if (prim.limp ?? !!prim.sheath) for (let k = start; k < inst.length; k += 20) inst[k + 3] = 1;
  };
  for (const prim of prims) lay(prim);
  function growHull(h) {
    const min = [-Infinity, -Infinity, -Infinity].map(() => -Infinity), max = [Infinity, Infinity, Infinity].map(() => Infinity);
    for (const f of h.faces) {
      const [bx, by, bw, bh] = f.sdf.box;
      if (f.kind === 5) { for (let k = 0; k < 3; k++) { min[k] = Math.max(min[k], f.reach.min[k] - 2); max[k] = Math.min(max[k], f.reach.max[k] + 2); } continue; }
      if (f.plane === 3) { min[1] = Math.max(min[1], -f.rmax); max[1] = Math.min(max[1], f.rmax); min[2] = Math.max(min[2], -f.rmax); max[2] = Math.min(max[2], f.rmax); min[0] = Math.max(min[0], f.centre - f.half - h.fillet); max[0] = Math.min(max[0], f.centre + f.half + h.fillet); continue; }
      const idx = f.plane === 0 ? [0, 1] : f.plane === 1 ? [0, 2] : [1, 2];
      min[idx[0]] = Math.max(min[idx[0]], bx); max[idx[0]] = Math.min(max[idx[0]], bx + bw);
      min[idx[1]] = Math.max(min[idx[1]], by); max[idx[1]] = Math.min(max[idx[1]], by + bh);
      min[f.axis] = Math.max(min[f.axis], f.centre - f.half - h.fillet); max[f.axis] = Math.min(max[f.axis], f.centre + f.half + h.fillet);
    }
    for (let k = 0; k < 3; k++) { if (!isFinite(min[k])) min[k] = -1; if (!isFinite(max[k])) max[k] = 1; }
    h.min = min; h.max = max;
    const tmin = [-Infinity, -Infinity, -Infinity], tmax = [Infinity, Infinity, Infinity];
    for (const f of h.faces) {
      const [bx, by, bw, bh] = f.sdf.box, pad = f.sdf.pad ?? 6;
      if (f.kind === 5) { for (let k = 0; k < 3; k++) { tmin[k] = Math.max(tmin[k], f.reach.min[k]); tmax[k] = Math.min(tmax[k], f.reach.max[k]); } continue; }
      if (f.plane === 3) { for (const k of [1, 2]) { tmin[k] = Math.max(tmin[k], -f.rmax); tmax[k] = Math.min(tmax[k], f.rmax); } tmin[0] = Math.max(tmin[0], f.centre - f.half); tmax[0] = Math.min(tmax[0], f.centre + f.half); continue; }
      const idx = f.plane === 0 ? [0, 1] : f.plane === 1 ? [0, 2] : [1, 2];
      tmin[idx[0]] = Math.max(tmin[idx[0]], bx + pad); tmax[idx[0]] = Math.min(tmax[idx[0]], bx + bw - pad);
      tmin[idx[1]] = Math.max(tmin[idx[1]], by + pad); tmax[idx[1]] = Math.min(tmax[idx[1]], by + bh - pad);
      tmin[f.axis] = Math.max(tmin[f.axis], f.centre - f.half); tmax[f.axis] = Math.min(tmax[f.axis], f.centre + f.half);
    }
    h.tight = { min: tmin.map((v, k) => (isFinite(v) ? v : min[k])), max: tmax.map((v, k) => (isFinite(v) ? v : max[k])) };
    for (const f of h.faces) if (f.solidBox) for (let k = 0; k < 3; k++) { h.tight.min[k] = Math.max(h.tight.min[k], f.solidBox.min[k]); h.tight.max[k] = Math.min(h.tight.max[k], f.solidBox.max[k]); }
    grow(min); grow(max);
  }
  if (!isFinite(bounds.min[0])) { bounds.min = [-1, -1, -1]; bounds.max = [1, 1, 1]; }
  return { instances: new Float32Array(inst), count: inst.length / 20, hulls, parts: [...partIndex.keys()], bounds };
}

function beamShift(inst, i, step, n) {
  for (const o of inst[i] === 1 ? [4, 8, ...(inst[i + 19] > 0.5 ? [16] : [])] : [4]) for (let k = 0; k < 3; k++) inst[i + o + k] += step[k] * n;
}
function beamTurn(inst, i, a, at, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const spin = (v) => { const k = (a[0] * v[0] + a[1] * v[1] + a[2] * v[2]) * (1 - c), x = beamCross(a, v); return [v[0] * c + x[0] * s + a[0] * k, v[1] * c + x[1] * s + a[1] * k, v[2] * c + x[2] * s + a[2] * k]; };
  const put = (o, v) => { inst[i + o] = v[0]; inst[i + o + 1] = v[1]; inst[i + o + 2] = v[2]; }, get = (o) => [inst[i + o], inst[i + o + 1], inst[i + o + 2]];
  const move = (o) => { const v = get(o); put(o, beamAdd(at, spin([v[0] - at[0], v[1] - at[1], v[2] - at[2]]))); }, type = inst[i];
  const mid = type === 5 && inst[i + 15] < 3.1415 ? beamArcDir(get(8), inst[i + 7]) : null;
  move(4);
  if (type === 1) { move(8); if (inst[i + 19] > 0.5) move(16); }
  else if (type > 1) put(8, spin(get(8)));
  if (type === 1) { const fold = spin([inst[i + 7], inst[i + 14], inst[i + 15]]); inst[i + 7] = fold[0]; inst[i + 14] = fold[1]; inst[i + 15] = fold[2]; }
  if (type === 3) put(12, spin(get(12)));
  if (mid) inst[i + 7] = beamArcOf(get(8), spin(mid));
}

function beamViewMatrix(name) {
  if (name === "rear" || name === "intake") { const rows = [[0, -1, 0], [0, 0, -1]]; return [...rows, beamCross(...rows)]; }
  const rows = name === "side" || name === "back" || name === "elevation" ? [[1, 0, 0], [0, 0, -1]] : (name === "front" || name === "edge" || name === "right" || name === "profile") ? [[0, 1, 0], [0, 0, -1]] : name === "bottom" ? [[-1, 0, 0], [0, 1, 0]] : name === "above" ? [[1, 0, 0], [0, -1, 0]] : [[1, 0, 0], [0, 1, 0]];
  const beam = beamCross(rows[0], rows[1]);
  return [rows[0], rows[1], beam];
}

function beamQuatFromRows(rows) {
  const [r0, r1, r2] = rows;
  const m00 = r0[0], m01 = r0[1], m02 = r0[2], m10 = r1[0], m11 = r1[1], m12 = r1[2], m20 = r2[0], m21 = r2[1], m22 = r2[2];
  const tr = m00 + m11 + m22;
  let q;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, 0.25 * s]; }
  else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s]; }
  return beamQuatNorm(q);
}

function beamLeanRows(view, lean) {
  if (!lean) return beamViewMatrix(view);
  return beamQuatToRows(beamQuatMul(beamQuatAxis([1, 0, 0], lean.pitch ?? 0), beamQuatMul(beamQuatAxis([0, 1, 0], lean.yaw ?? 0), beamQuatFromRows(beamViewMatrix(view)))));
}

const beamLeanOf = (pose, view) => pose?.[view] ?? (pose && ("yaw" in pose || "pitch" in pose) ? pose : null);
function beamQuatNorm(q) { const n = Math.hypot(...q) || 1; return q.map((c) => c / n); }
function beamQuatToRows(q) {
  const [x, y, z, w] = q;
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
  ];
}
function beamQuatMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
function beamQuatAxis(axis, angle) { const s = Math.sin(angle / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)]; }
function beamQuatSlerp(a, b, t) {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (dot < 0) { b = b.map((c) => -c); dot = -dot; }
  if (dot > 0.9995) return beamQuatNorm(a.map((c, i) => c + (b[i] - c) * t));
  const theta = Math.acos(dot) * t;
  const rel = beamQuatNorm(b.map((c, i) => c - a[i] * dot));
  return a.map((c, i) => c * Math.cos(theta) + rel[i] * Math.sin(theta));
}

const SCATTER = 1;
const beamHalton = (n, base) => { let f = 1, r = 0; for (let k = n; k > 0; k = Math.floor(k / base)) { f /= base; r += f * (k % base); } return r; };
const BEAM_TUNE = { grain: 1, scatter: 0.12, sharpen: 0.45, seed: 11, focus: 0.3, throw: 18, samples: 128, bright: 1, even: 0, thin: 0, edge: 0 };
function beamFrame(prepared, state, size, tune) {
  const rows = state.rows;
  let zLo = Infinity, zHi = -Infinity, slide = 0;
  for (const x of [prepared.bounds.min[0], prepared.bounds.max[0]]) for (const y of [prepared.bounds.min[1], prepared.bounds.max[1]]) for (const z of [prepared.bounds.min[2], prepared.bounds.max[2]]) { const zz = rows[2][0] * x + rows[2][1] * y + rows[2][2] * z; zLo = Math.min(zLo, zz); zHi = Math.max(zHi, zz); }
  for (const p of Object.values(state.shifts ?? {})) slide = Math.max(slide, Math.abs(rows[2][0] * p[0] + rows[2][1] * p[1] + rows[2][2] * p[2]));
  const tube = state.tube && rows.map((r) => r[0] * state.tube[0] + r[1] * state.tube[1] + r[2] * state.tube[2]);
  const mid = (zLo + zHi) / 2, deepHalf = (zHi - zLo) / 2 + slide, half = Math.max(size.w, size.h) / (2 * state.scale);
  const reach = tube ? (state.plane ?? mid) - tube[2] : state.flat ? half * 4000 : Math.max(tune.throw * half, 2.2 * deepHalf);
  const zs = tube ? tube[2] : mid - reach, zd = mid + deepHalf * 1.1;
  const axis = tube ? [tube[0], tube[1]] : [(size.w / 2 - state.offset[0]) / state.scale, (size.h / 2 - state.offset[1]) / state.scale];
  return { rows, zLo, zHi, half, deep: deepHalf, reach, zs, zd, mag: (zd - zs) / reach, axis, view: new Float32Array([rows[0][0], rows[1][0], rows[2][0], rows[0][1], rows[1][1], rows[2][1], rows[0][2], rows[1][2], rows[2][2]]), parts: beamPartState(prepared, state) };
}
function beamRay({ state, frame }, px, py) {
  const { rows, axis, mag, zs, zd, reach } = frame;
  const v = [(px - state.offset[0]) / state.scale, (py - state.offset[1]) / state.scale];
  const r = beamNorm([(v[0] - axis[0]) * mag, (v[1] - axis[1]) * mag, zd - zs]);
  const q = [axis[0] + (r[0] * reach) / r[2], axis[1] + (r[1] * reach) / r[2], zs + reach];
  const back = (p) => [0, 1, 2].map((k) => rows[0][k] * p[0] + rows[1][k] * p[1] + rows[2][k] * p[2]);
  return { o: back(q), d: back(r) };
}
function beamOpens(hull) {
  return (hull.open ?? []).map((spec) => {
    const sign = spec[0] === "-" ? -1 : 1, axis = "xyz".indexOf(spec[spec.length - 1]);
    const face = hull.faces.find((f) => f.axis === axis && !f.kind) ?? hull.faces.find((f) => f.axis === axis);
    if (!face) return [-1, 0, 0, 0];
    return [axis, sign, face.centre + sign * face.half, Math.min(hull.wall + (hull.fillet ?? 0) + 0.2, face.half)];
  });
}

function beamSupported() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    return !!(gl && gl.getExtension("EXT_color_buffer_float"));
  } catch { return false; }
}

function beamMount(canvas, prepared, options = {}) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: !!options.preserve });
  if (!gl) throw new Error("no webgl2");
  if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("no float colour buffers");
  const floatLinear = !!gl.getExtension("OES_texture_float_linear");
  const deep = gl.getExtension("EXT_float_blend") ? gl.RGBA32F : gl.RGBA16F;
  const progInst = beamCompile(gl, BEAM_INSTANCE_VS, BEAM_INSTANCE_FS);
  const progHull = beamCompile(gl, BEAM_HULL_VS, BEAM_HULL_FS);
  const progExpose = beamCompile(gl, BEAM_QUAD_VS, BEAM_EXPOSE_FS);
  const progRead = beamCompile(gl, BEAM_QUAD_VS, BEAM_READ_FS);
  const progSpread = beamCompile(gl, BEAM_QUAD_VS, BEAM_SPREAD_FS);
  const progBlur = beamCompile(gl, BEAM_QUAD_VS, BEAM_BLUR_FS);
  const progFilm = beamCompile(gl, BEAM_QUAD_VS, BEAM_FILM_FS);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const instBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
  gl.bufferData(gl.ARRAY_BUFFER, prepared.instances, gl.STATIC_DRAW);
  const vaoInst = gl.createVertexArray();
  gl.bindVertexArray(vaoInst);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
  for (let i = 0; i < 5; i++) {
    gl.enableVertexAttribArray(1 + i);
    gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 80, i * 16);
    gl.vertexAttribDivisor(1 + i, 1);
  }
  const vaoQuad = gl.createVertexArray();
  gl.bindVertexArray(vaoQuad);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const sdfTextures = [];
  for (const hull of prepared.hulls) {
    for (const face of hull.inner ? [...hull.faces, hull.inner] : hull.faces) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, face.sdf.resolution, face.sdf.resolution, 0, gl.RED, gl.FLOAT, face.sdf.data);
      const filter = floatLinear ? gl.LINEAR : gl.NEAREST;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      face.texture = tex;
      sdfTextures.push(tex);
    }
  }
  const makeTarget = (w, h, format, second = false) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, gl.RGBA, format === gl.RGBA16F ? gl.HALF_FLOAT : gl.FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, format === gl.RGBA16F ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, format === gl.RGBA16F ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let tex2 = null;
    if (second) {
      tex2 = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tex2, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    }
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) throw new Error("framebuffer incomplete");
    return { tex, tex2, fb, w, h };
  };
  let targets = null, size = { w: 0, h: 0 }, count = 0, held = null;
  function resize(w, h) {
    if (size.w === w && size.h === h) return;
    size = { w, h };
    canvas.width = w; canvas.height = h;
    if (targets) for (const t of Object.values(targets)) { gl.deleteTexture(t.tex); if (t.tex2) gl.deleteTexture(t.tex2); gl.deleteFramebuffer(t.fb); }
    const at = (k) => [Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k))];
    const f = gl.RGBA16F;
    targets = { dens: makeTarget(w, h, deep, true), sum: makeTarget(w, h, deep), s: makeTarget(w, h, f), n0: makeTarget(...at(4), f), n1: makeTarget(...at(4), f), f0: makeTarget(...at(16), f), f1: makeTarget(...at(16), f) };
    count = 0;
  }
  const theme = options.theme ?? "film";
  const tune = Object.assign({}, BEAM_TUNE, options.tune ?? {});
  const frameOf = (state) => beamFrame(prepared, state, size, tune);
  const rayAt = (px, py) => (held ? beamRay(held, px, py) : null);
  function expose(times) {
    const { state, frame } = held, { rows, view, parts: partState } = frame;
    const cue = [state.cue ?? 0, 0, 2 / Math.max(1e-3, frame.zHi - frame.zLo)];
    let focus = [0, 0], dither = 0;
    const cone = (prog) => { gl.uniform4f(prog.u.uCone, frame.zs, frame.zd, frame.reach, frame.mag); gl.uniform4f(prog.u.uFocus, frame.axis[0], frame.axis[1], focus[0], focus[1]); };
    const project = (x, y, z) => {
      const q = [0, 1, 2].map((k) => rows[k][0] * x + rows[k][1] * y + rows[k][2] * z);
      const k = (frame.zd - frame.zs) / Math.max(q[2] - frame.zs, frame.reach * 0.05);
      return [0, 1].map((i) => { const s = frame.axis[i] + focus[i]; return frame.axis[i] + (s + (q[i] - s) * k - frame.axis[i]) / frame.mag; });
    };
    const passInstances = (target, scale, offset) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
      gl.viewport(0, 0, target.w, target.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      if (prepared.count) {
        gl.useProgram(progInst.program);
        gl.uniformMatrix3fv(progInst.u.uView, false, view);
        gl.uniform2f(progInst.u.uCanvas, target.w, target.h);
        gl.uniform1f(progInst.u.uScale, scale);
        gl.uniform2f(progInst.u.uOffset, offset[0], offset[1]);
        gl.uniform4fv(progInst.u.uState, partState);
        cone(progInst);
        gl.uniform3f(progInst.u.uCue, cue[0], cue[1], cue[2]);
        gl.bindVertexArray(vaoInst);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, prepared.count);
      }
      if (prepared.hulls.length) {
        gl.useProgram(progHull.program);
        gl.uniformMatrix3fv(progHull.u.uView, false, view);
        gl.uniform2f(progHull.u.uCanvas, target.w, target.h);
        gl.uniform1f(progHull.u.uScale, scale);
        gl.uniform2f(progHull.u.uOffset, offset[0], offset[1]);
        gl.uniform3f(progHull.u.uCue, cue[0], cue[1], cue[2]);
        gl.uniform1f(progHull.u.uDither, dither);
        gl.uniform1i(progHull.u.uSteps, state.quick ? 20 : 44);
        gl.uniform1i(progHull.u.uSoft, state.moving ? 1 : 0);
        cone(progHull);
        gl.bindVertexArray(vaoQuad);
        for (const hull of prepared.hulls) {
          const corners = [];
          const k4 = hull.part > 0 && hull.part <= BEAM_MAX_PARTS ? (hull.part - 1) * 4 : -1;
          const hs = k4 >= 0 ? [partState[k4], partState[k4 + 1], partState[k4 + 2], partState[k4 + 3]] : [0, 0, 0, 0];
          gl.uniform4f(progHull.u.uHullState, hs[0], hs[1], hs[2], hs[3]);
          for (const x of [hull.min[0] + hs[0], hull.max[0] + hs[0]]) for (const y of [hull.min[1] + hs[1], hull.max[1] + hs[1]]) for (const z of [hull.min[2] + hs[2], hull.max[2] + hs[2]]) {
            const at = project(x, y, z);
            corners.push([at[0] * scale + offset[0], at[1] * scale + offset[1]]);
          }
          const xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]);
          gl.uniform4f(progHull.u.uQuad, Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2);
          gl.uniform3f(progHull.u.uBoxMin, hull.min[0], hull.min[1], hull.min[2]);
          gl.uniform3f(progHull.u.uBoxMax, hull.max[0], hull.max[1], hull.max[2]);
          gl.uniform1i(progHull.u.uFaces, hull.faces.length);
          gl.uniform1f(progHull.u.uFillet, hull.fillet);
          gl.uniform1f(progHull.u.uWall, hull.wall);
          gl.uniform1f(progHull.u.uMu, hull.mu);
          gl.uniform1f(progHull.u.uPhoto, hull.photo);
          gl.uniform1f(progHull.u.uBase, hull.base);
          gl.uniform1f(progHull.u.uPart, hull.part);
          const opens = beamOpens(hull);
          gl.uniform4f(progHull.u.uOpen0, ...(opens[0] ?? [-1, 0, 0, 0]));
          gl.uniform4f(progHull.u.uOpen1, ...(opens[1] ?? [-1, 0, 0, 0]));
          gl.uniform1i(progHull.u.uHasOpen, opens.length || hull.faces.some((f) => f.cap) ? 1 : 0);
          hull.faces.forEach((face, i) => {
            const b = face.sdf.box;
            const L = "ABC"[i];
            gl.uniform1i(progHull.u["uPlane" + L], face.plane);
            gl.uniform1i(progHull.u["uKind" + L], face.trim ? 6 : face.kind ?? 0);
            gl.uniform4f(progHull.u["uBox" + L], b[0], b[1], b[2], b[3]);
            gl.uniform2f(progHull.u["uSpan" + L], face.centre, face.half);
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, face.texture);
            gl.uniform1i(progHull.u["uSdf" + L], i);
          });
          gl.uniform1i(progHull.u.uHollow, hull.inner ? 1 : 0);
          gl.uniform1i(progHull.u.uInner, 3);
          gl.activeTexture(gl.TEXTURE3);
          gl.bindTexture(gl.TEXTURE_2D, (hull.inner ?? hull.faces[0]).texture);
          for (let i = hull.faces.length; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, hull.faces[0].texture); gl.uniform1i(progHull.u["uSdf" + "ABC"[i]], i); }
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      gl.disable(gl.BLEND);
    };
    const bins = beamBins(state.kv, !!state.flatSpectrum).flat();
    const spot = state.moving ? 0 : Math.min(0.03 * frame.half, (tune.focus * (state.dpr ?? 1) * frame.reach) / (state.scale * 2.1 * Math.max(1e-3, frame.deep)));
    for (let k = 0; k < times; k++) {
      const n = count + 1, r = Math.sqrt(beamHalton(n, 2)), th = beamHalton(n, 3) * Math.PI * 2;
      focus = [Math.cos(th) * r * spot, Math.sin(th) * r * spot];
      dither = (n * 0.618034) % 1;
      passInstances(targets.dens, state.scale, [state.offset[0] + (beamHalton(n, 5) - 0.5) * 1.15, state.offset[1] + (beamHalton(n, 7) - 0.5) * 1.15]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets.sum.fb);
      if (count === 0) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      fullscreen(progExpose, targets.sum, () => {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.dens.tex); gl.uniform1i(progExpose.u.uDens, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, targets.dens.tex2); gl.uniform1i(progExpose.u.uClass, 1);
        gl.uniform3fv(progExpose.u.uBins, bins);
        gl.uniform1f(progExpose.u.uLine, 40 * tune.edge);
      });
      gl.disable(gl.BLEND);
      count++;
    }
  }
  const fullscreen = (prog, target, bind) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, target ? target.w : size.w, target ? target.h : size.h);
    gl.useProgram(prog.program);
    bind();
    gl.bindVertexArray(vaoQuad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const blur = (from, to, dir) => fullscreen(progBlur, to, () => {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.tex); gl.uniform1i(progBlur.u.uTex, 0);
    gl.uniform2f(progBlur.u.uDir, dir[0] / to.w, dir[1] / to.h);
  });
  function develop() {
    const { state } = held;
    fullscreen(progRead, targets.s, () => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.sum.tex); gl.uniform1i(progRead.u.uSum, 0);
      gl.uniform1f(progRead.u.uCount, count);
    });
    fullscreen(progSpread, targets.n0, () => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.s.tex); gl.uniform1i(progSpread.u.uTex, 0);
      gl.uniform2f(progSpread.u.uPx, 1 / size.w, 1 / size.h);
    });
    blur(targets.n0, targets.n1, [1, 0]);
    blur(targets.n1, targets.n0, [0, 1]);
    blur(targets.n0, targets.f0, [1, 0]);
    blur(targets.f0, targets.f1, [0, 1]);
    blur(targets.f1, targets.f0, [1.6, 0]);
    blur(targets.f0, targets.f1, [0, 1.6]);
    const colours = state.colours;
    fullscreen(progFilm, null, () => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.s.tex); gl.uniform1i(progFilm.u.uS, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, targets.n0.tex); gl.uniform1i(progFilm.u.uNear, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, targets.f1.tex); gl.uniform1i(progFilm.u.uFar, 2);
      gl.uniform2f(progFilm.u.uSize, size.w, size.h);
      gl.uniform1f(progFilm.u.uLight, colours.light ? 1 : 0);
      gl.uniform1f(progFilm.u.uMode, colours.mode === "riso" ? 2 : colours.mode === "material" ? 1 : 0);
      gl.uniform1f(progFilm.u.uEven, tune.even);
      gl.uniform1f(progFilm.u.uThin, tune.thin);
      gl.uniform1f(progFilm.u.uGrain, tune.grain);
      gl.uniform1f(progFilm.u.uScatter, tune.scatter);
      gl.uniform1f(progFilm.u.uPixel, state.dpr ?? 1);
      gl.uniform1f(progFilm.u.uDetail, tune.sharpen);
      gl.uniform1f(progFilm.u.uWindow, state.exposure?.window ?? 2);
      gl.uniform1f(progFilm.u.uToe, state.exposure?.toe ?? 2.6);
      gl.uniform1f(progFilm.u.uSeed, tune.seed);
      gl.uniform3fv(progFilm.u.uRamp, colours.ramp.flat());
      gl.uniform3fv(progFilm.u.uMat, colours.mat.flat());
      gl.uniform3f(progFilm.u.uAccent, ...colours.accent);
    });
  }
  function render(state, times = 4) {
    if (!targets) return;
    held = { state, frame: frameOf(state) };
    count = 0;
    expose(times);
    develop();
  }
  function refine(times = 4) {
    if (!held || count >= tune.samples) return false;
    expose(Math.min(times, tune.samples - count));
    develop();
    return count < tune.samples;
  }
  function meter(state) {
    if (!targets) return null;
    held = { state, frame: frameOf(state) };
    count = 0;
    expose(3);
    develop();
    const { w, h } = targets.n0, px = new Float32Array(w * h * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.n0.fb);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return beamExposure(px, tune.bright, state.apart ? 3 : 5, tune.scatter);
  }
  function destroy() {
    for (const t of sdfTextures) gl.deleteTexture(t);
    if (targets) for (const t of Object.values(targets)) { gl.deleteTexture(t.tex); if (t.tex2) gl.deleteTexture(t.tex2); gl.deleteFramebuffer(t.fb); }
  }
  return { gl, resize, render, refine, meter, rayAt, destroy, get samples() { return count; }, get done() { return count >= tune.samples; } };
}

function beamChordJs(inst, i, o, d) {
  const type = inst[i], r = inst[i + 12];
  const c = [inst[i + 4], inst[i + 5], inst[i + 6]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const sphere = (cc, rr) => { const m = sub(o, cc); const b = dot(m, d); const disc = b * b - (dot(m, m) - rr * rr); if (disc < 0) return null; const s = Math.sqrt(disc); return [-b - s, -b + s]; };
  const slab = (cc, a, h) => { const da = dot(d, a), oa = dot(sub(o, cc), a); if (Math.abs(da) < 1e-6) return Math.abs(oa) <= h ? [-1e9, 1e9] : null; const t0 = (-h - oa) / da, t1 = (h - oa) / da; return [Math.min(t0, t1), Math.max(t0, t1)]; };
  const cylInf = (cc, a, rr) => { const m = sub(o, cc); const dp = sub(d, a.map((v) => v * dot(d, a))); const mp = sub(m, a.map((v) => v * dot(m, a))); const A = dot(dp, dp); if (A < 1e-7) return dot(mp, mp) <= rr * rr ? [-1e9, 1e9] : null; const B = dot(dp, mp), C = dot(mp, mp) - rr * rr; const disc = B * B - A * C; if (disc < 0) return null; const s = Math.sqrt(disc); return [(-B - s) / A, (-B + s) / A]; };
  const and = (a, b) => (a && b ? [Math.max(a[0], b[0]), Math.min(a[1], b[1])] : null);
  const len = (iv) => (iv ? Math.max(0, iv[1] - iv[0]) : 0);
  if (type === 0) return len(sphere(c, inst[i + 7]));
  if (type === 1) {
    const p0 = c, p1 = [inst[i + 8], inst[i + 9], inst[i + 10]];
    const cap = (rr) => { const ab = sub(p1, p0); const L = Math.hypot(...ab); if (L < 1e-5) return len(sphere(p0, rr)); const a = ab.map((v) => v / L); const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2]; let t0 = 1e9, t1 = -1e9; for (const iv of [and(cylInf(mid, a, rr), slab(mid, a, L / 2)), sphere(p0, rr), sphere(p1, rr)]) if (iv && iv[0] <= iv[1]) { t0 = Math.min(t0, iv[0]); t1 = Math.max(t1, iv[1]); } return Math.max(0, t1 - t0); };
    return cap(r) - (inst[i + 13] > 0 ? cap(inst[i + 13]) : 0);
  }
  if (type === 2) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14];
    const cyl = (rr) => len(and(cylInf(c, a, rr), slab(c, a, h)));
    return cyl(r) - (inst[i + 13] > 0 ? cyl(inst[i + 13]) : 0);
  }
  if (type === 3) {
    const u = [inst[i + 8], inst[i + 9], inst[i + 10]], v = [inst[i + 12], inst[i + 13], inst[i + 14]];
    const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const half = [inst[i + 16], inst[i + 17], inst[i + 18]];
    let iv = [-1e9, 1e9];
    for (const [axis, hh] of [[u, half[0]], [v, half[1]], [w, half[2]]]) { iv = and(iv, slab(c, axis, hh)); if (!iv) return 0; }
    return len(iv);
  }
  if (type === 4) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], tc = inst[i + 13], te = inst[i + 14];
    if (inst[i + 15] > 0.5) {
      const rise = [inst[i + 16], inst[i + 17]], lo = -te / 2 - rise[0], hi = te / 2 + rise[1], on = (s) => c.map((v, k) => v + a[k] * s);
      let iv = and(cylInf(c, a, r), slab(on((lo + hi) / 2), a, (hi - lo) / 2));
      if (rise[0] > 0.002) { const Rs = (r * r + rise[0] ** 2) / (2 * rise[0]); iv = and(iv, sphere(on(lo + Rs), Rs)); }
      if (rise[1] > 0.002) { const Rs = (r * r + rise[1] ** 2) / (2 * rise[1]); iv = and(iv, sphere(on(hi - Rs), Rs)); }
      return len(iv);
    }
    let iv = and(cylInf(c, a, r), slab(c, a, tc / 2));
    const hc = (tc - te) / 2;
    if (hc > 0.002) { const Rs = (r * r + hc * hc) / (2 * hc); iv = and(iv, sphere(sub(c, a.map((v) => v * (Rs - tc / 2))), Rs)); iv = and(iv, sphere(c.map((v, k) => v + a[k] * (Rs - tc / 2)), Rs)); }
    return len(iv);
  }
  if (type === 5) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14], arc = inst[i + 15], s = slab(c, a, h);
    if (!s || s[0] >= s[1]) return 0;
    const m = sub(o, c), da = dot(d, a), oa = dot(m, a), dp = sub(d, a.map((v) => v * da)), mp = sub(m, a.map((v) => v * oa));
    const frustum = (r0, r1) => {
      const k = (r1 - r0) / (2 * h), R = (r0 + r1) / 2 + k * oa, A = dot(dp, dp) - k * k * da * da, B = dot(dp, mp) - k * da * R, C = dot(mp, mp) - R * R;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) < 1e-9) return C <= 0 ? s : null; const t = -C / (2 * B); return and(s, B > 0 ? [-1e9, t] : [t, 1e9]); }
      const disc = B * B - A * C;
      if (disc <= 0) return A > 0 ? null : s;
      const q = Math.sqrt(disc), t0 = (-B - q) / A, t1 = (-B + q) / A;
      if (A > 0) return and(s, [t0, t1]);
      const near = and(s, [-1e9, t1]), far = and(s, [t0, 1e9]);
      return len(near) >= len(far) ? near : far;
    };
    const outer = frustum(r, inst[i + 13]), inner = Math.max(inst[i + 16], inst[i + 17]) > 0 ? frustum(inst[i + 16], inst[i + 17]) : null, all = len(outer) - len(inner);
    if (arc > 3.1415) return Math.max(0, all);
    const wide = arc > Math.PI / 2, u = beamArcDir(a, inst[i + 7] + (wide ? Math.PI : 0)), w = beamCross(a, u), f = wide ? Math.PI - arc : arc;
    const side = (n) => { const den = dot(d, n), num = dot(m, n); if (Math.abs(den) < 1e-9) return num >= 0 ? [-1e9, 1e9] : null; return den > 0 ? [-num / den, 1e9] : [-1e9, -num / den]; };
    const cut = and(side(u.map((v, k) => v * Math.sin(f) + w[k] * Math.cos(f))), side(u.map((v, k) => v * Math.sin(f) - w[k] * Math.cos(f)))), some = len(and(outer, cut)) - len(and(inner, cut));
    return Math.max(0, wide ? all - some : some);
  }
  return 0;
}

const BEAM_WRAP = 0.9375;
function beamRadialAt(n, i, j) {
  const az = (((i + 0.5) / n - 0.5) / BEAM_WRAP) * Math.PI * 2, el = (((j + 0.5) / n - 0.5) / BEAM_WRAP) * Math.PI, c = Math.cos(el);
  return [c * Math.cos(az), c * Math.sin(az), Math.sin(el)];
}
function beamRadialSdf(face, p) {
  const [cx, cy, cz] = face.sdf.box, n = face.sdf.resolution, g = face.sdf.data, q = [p[0] - cx, p[1] - cy, p[2] - cz], rr = Math.max(1e-4, Math.hypot(...q)), flat = Math.max(1e-4, Math.hypot(q[0], q[1]));
  const at = (fx, fy) => { fx = Math.max(0, Math.min(n - 1.001, fx)); fy = Math.max(0, Math.min(n - 1.001, fy)); const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0; return g[y0 * n + x0] * (1 - tx) * (1 - ty) + g[y0 * n + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * n + x0] * (1 - tx) * ty + g[(y0 + 1) * n + x0 + 1] * tx * ty; };
  const ka = BEAM_WRAP / (2 * Math.PI), ke = BEAM_WRAP / Math.PI, fx = (0.5 + Math.atan2(q[1], q[0]) * ka) * n - 0.5, fy = (0.5 + Math.asin(Math.max(-1, Math.min(1, q[2] / rr))) * ke) * n - 0.5;
  const R = at(fx, fy), ga = ((at(fx + 1, fy) - at(fx - 1, fy)) * n * ka) / (2 * Math.max((R * flat) / rr, 0.04 * R)), ge = ((at(fx, fy + 1) - at(fx, fy - 1)) * n * ke) / (2 * R);
  return (rr - R) / Math.sqrt(1 + ga * ga + ge * ge);
}

function beamHeightSdf(face, p) {
  if (face.kind === 5) return beamRadialSdf(face, p);
  const [bx, by, bw, bh] = face.sdf.box, n = face.sdf.resolution, g = face.sdf.data;
  const at = (fx, fy) => { fx = Math.max(0, Math.min(n - 1.001, fx)); fy = Math.max(0, Math.min(n - 1.001, fy)); const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0; return g[y0 * n + x0] * (1 - tx) * (1 - ty) + g[y0 * n + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * n + x0] * (1 - tx) * ty + g[(y0 + 1) * n + x0 + 1] * tx * ty; };
  const fx = ((p[0] - bx) / bw) * n - 0.5, fy = ((p[1] - by) / bh) * n - 0.5;
  const h = at(fx, fy), gx = (at(fx + 1, fy) - at(fx - 1, fy)) / (2 * bw / n), gy = (at(fx, fy + 1) - at(fx, fy - 1)) / (2 * bh / n);
  const kind = face.kind > 2 ? face.kind - 2 : face.kind;
  const d = kind === 1 ? p[2] - h : h - p[2];
  return d / Math.sqrt(1 + gx * gx + gy * gy);
}

function beamOpenSpecs(hull, spare = 0.2) {
  return (hull.open ?? []).map((spec) => {
    const sign = spec[0] === "-" ? -1 : 1, axis = "xyz".indexOf(spec[spec.length - 1]);
    const face = hull.faces.find((f) => f.axis === axis && !f.kind) ?? hull.faces.find((f) => f.axis === axis);
    return face ? { sign, axis, plane: face.centre + sign * face.half, reach: Math.min(hull.wall + (hull.fillet ?? 0) + spare, face.half) } : null;
  }).filter(Boolean);
}
function beamOpenPoint(hull, p, specs = beamOpenSpecs(hull)) {
  let q = p;
  for (const o of specs) if (o.sign * (q[o.axis] - o.plane) > -o.reach) { q = q.slice(); q[o.axis] = o.plane - o.sign * o.reach; }
  return q;
}
function beamIsOpen(hull) { return !!(hull.open?.length || hull.faces.some((f) => f.cap)); }
function beamTrimSdf(hull, face, p) { return beamHullSdf({ faces: [{ ...face, cap: false }], fillet: hull.fillet }, p); }
function beamHullSdf(hull, p, opens = null) {
  const faceSdf = (face, q3) => {
    const q = face.plane === 0 ? [q3[0], q3[1]] : face.plane === 1 ? [q3[0], q3[2]] : face.plane === 2 ? [q3[1], q3[2]] : [q3[0], Math.hypot(q3[1], q3[2])];
    const [bx, by, bw, bh] = face.sdf.box;
    const n = face.sdf.resolution;
    const fx = Math.max(0, Math.min(n - 1.001, ((q[0] - bx) / bw) * n - 0.5)), fy = Math.max(0, Math.min(n - 1.001, ((q[1] - by) / bh) * n - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const g = face.sdf.data;
    const v = g[y0 * n + x0] * (1 - tx) * (1 - ty) + g[y0 * n + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * n + x0] * (1 - tx) * ty + g[(y0 + 1) * n + x0 + 1] * tx * ty;
    const outside = Math.hypot(Math.max(0, bx - q[0], q[0] - bx - bw), Math.max(0, by - q[1], q[1] - by - bh));
    return v + outside;
  };
  const extrude = (d2, z, half, fillet) => { const wx = d2 + fillet, wz = Math.abs(z) - half + fillet; return Math.min(Math.max(wx, wz), 0) + Math.hypot(Math.max(wx, 0), Math.max(wz, 0)) - fillet; };
  let best = -Infinity;
  for (const face of hull.faces) { if (face.cap && opens) continue; best = Math.max(best, face.kind ? beamHeightSdf(face, p) : extrude(faceSdf(face, p), p[face.axis] - face.centre, face.half, hull.fillet)); }
  if (hull.inner) best = Math.max(best, -beamRadialSdf(hull.inner, p));
  return best;
}

function beamConeRim(inst, i, per = 8) {
  const c = [inst[i + 4], inst[i + 5], inst[i + 6]], a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14], arc = inst[i + 15], mid = inst[i + 7], full = arc > 3.1415, pts = [], angles = [];
  if (full) for (let k = 0; k < per; k++) angles.push((k / per) * Math.PI * 2);
  else {
    const n = Math.max(2, Math.ceil((arc / Math.PI) * per));
    for (let k = 0; k <= n; k++) angles.push(mid - arc + (2 * arc * k) / n);
    for (const e of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const k = a[0] * e[0] + a[1] * e[1] + a[2] * e[2]; if (Math.abs(k) > 0.9999) continue; const at = beamArcOf(a, e); for (const t of [at, at + Math.PI]) { const off = Math.atan2(Math.sin(t - mid), Math.cos(t - mid)); if (Math.abs(off) < arc) angles.push(mid + off); } }
  }
  for (const s of [-1, 1]) for (const r of full ? [inst[i + (s < 0 ? 12 : 13)]] : [inst[i + (s < 0 ? 12 : 13)], inst[i + (s < 0 ? 16 : 17)]]) for (const t of angles) pts.push(beamAdd(beamAdd(c, beamScale(a, s * h)), beamScale(beamArcDir(a, t), r)));
  return pts;
}

function beamInstanceBounds(inst, i) {
  const type = inst[i], c = [inst[i + 4], inst[i + 5], inst[i + 6]];
  const r = inst[i + 12];
  if (type === 0) return { min: c.map((v) => v - inst[i + 7]), max: c.map((v) => v + inst[i + 7]) };
  if (type === 1) { const p1 = [inst[i + 8], inst[i + 9], inst[i + 10]]; return { min: c.map((v, k) => Math.min(v, p1[k]) - r), max: c.map((v, k) => Math.max(v, p1[k]) + r) }; }
  if (type === 2) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14]; const e = [0, 1, 2].map((k) => Math.abs(a[k]) * h + r * Math.sqrt(Math.max(0, 1 - a[k] * a[k]))); return { min: c.map((v, k) => v - e[k]), max: c.map((v, k) => v + e[k]) }; }
  if (type === 3) { const u = [inst[i + 8], inst[i + 9], inst[i + 10]], v = [inst[i + 12], inst[i + 13], inst[i + 14]], w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const h = [inst[i + 16], inst[i + 17], inst[i + 18]]; const e = [0, 1, 2].map((k) => Math.abs(u[k]) * h[0] + Math.abs(v[k]) * h[1] + Math.abs(w[k]) * h[2]); return { min: c.map((x, k) => x - e[k]), max: c.map((x, k) => x + e[k]) }; }
  if (type === 4 && inst[i + 15] > 0.5) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14] / 2; const ends = [-h - inst[i + 16], h + inst[i + 17]].map((s) => beamAdd(c, beamScale(a, s))), rim = [-h, h].map((s) => beamAdd(c, beamScale(a, s))), e = a.map((v) => r * Math.sqrt(Math.max(0, 1 - v * v))); return { min: [0, 1, 2].map((k) => Math.min(ends[0][k], ends[1][k], rim[0][k] - e[k], rim[1][k] - e[k])), max: [0, 1, 2].map((k) => Math.max(ends[0][k], ends[1][k], rim[0][k] + e[k], rim[1][k] + e[k])) }; }
  if (type === 4) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], t = inst[i + 13] / 2; const e = [0, 1, 2].map((k) => Math.abs(a[k]) * t + r * Math.sqrt(Math.max(0, 1 - a[k] * a[k]))); return { min: c.map((v, k) => v - e[k]), max: c.map((v, k) => v + e[k]) }; }
  if (type === 5) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14];
    if (inst[i + 15] > 3.1415) { const e = a.map((v) => Math.sqrt(Math.max(0, 1 - v * v))), lo = [0, 1, 2].map((k) => c[k] - a[k] * h), hi = [0, 1, 2].map((k) => c[k] + a[k] * h), r1 = inst[i + 13]; return { min: [0, 1, 2].map((k) => Math.min(lo[k] - e[k] * r, hi[k] - e[k] * r1)), max: [0, 1, 2].map((k) => Math.max(lo[k] + e[k] * r, hi[k] + e[k] * r1)) }; }
    const pts = beamConeRim(inst, i);
    return { min: [0, 1, 2].map((k) => Math.min(...pts.map((p) => p[k]))), max: [0, 1, 2].map((k) => Math.max(...pts.map((p) => p[k]))) };
  }
  return { min: c, max: c };
}

function beamInstanceExtremes(inst, i) {
  const type = inst[i], c = [inst[i + 4], inst[i + 5], inst[i + 6]], r = inst[i + 12];
  const ring = (centre, a, radius) => {
    const seed = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const p = beamNorm(beamCross(a, seed)), q = beamCross(a, p);
    const pts = [];
    for (let k = 0; k < 8; k++) { const ang = (k / 8) * Math.PI * 2; pts.push(beamAdd(beamAdd(centre, beamScale(p, Math.cos(ang) * radius)), beamScale(q, Math.sin(ang) * radius))); }
    return pts;
  };
  if (type === 0) { const R = inst[i + 7]; return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((d) => beamAdd(c, beamScale(d, R))); }
  if (type === 1) { const p1 = [inst[i + 8], inst[i + 9], inst[i + 10]]; const a = beamNorm([p1[0] - c[0], p1[1] - c[1], p1[2] - c[2]]); return [...ring(c, a, r), ...ring(p1, a, r), beamAdd(c, beamScale(a, -r)), beamAdd(p1, beamScale(a, r))]; }
  if (type === 2) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14]; return [...ring(beamAdd(c, beamScale(a, h)), a, r), ...ring(beamAdd(c, beamScale(a, -h)), a, r)]; }
  if (type === 3) { const u = [inst[i + 8], inst[i + 9], inst[i + 10]], v = [inst[i + 12], inst[i + 13], inst[i + 14]], w = beamCross(u, v); const h = [inst[i + 16], inst[i + 17], inst[i + 18]]; const pts = []; for (const su of [-1, 1]) for (const sv of [-1, 1]) for (const sw of [-1, 1]) pts.push(beamAdd(beamAdd(beamAdd(c, beamScale(u, su * h[0])), beamScale(v, sv * h[1])), beamScale(w, sw * h[2]))); return pts; }
  if (type === 4 && inst[i + 15] > 0.5) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14] / 2; return [...ring(beamAdd(c, beamScale(a, h)), a, r), ...ring(beamAdd(c, beamScale(a, -h)), a, r), beamAdd(c, beamScale(a, h + inst[i + 17])), beamAdd(c, beamScale(a, -h - inst[i + 16]))]; }
  if (type === 4) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], t = inst[i + 13] / 2; return [...ring(c, a, r), beamAdd(c, beamScale(a, t)), beamAdd(c, beamScale(a, -t))]; }
  if (type === 5) return beamConeRim(inst, i);
  return [c];
}

function beamHullChordJs(hull, o, d) {
  const faceSdf = (face, p) => {
    const q = face.plane === 0 ? [p[0], p[1]] : face.plane === 1 ? [p[0], p[2]] : face.plane === 2 ? [p[1], p[2]] : [p[0], Math.hypot(p[1], p[2])];
    const [bx, by, bw, bh] = face.sdf.box;
    const n = face.sdf.resolution;
    const fx = Math.max(0, Math.min(n - 1.001, ((q[0] - bx) / bw) * n - 0.5)), fy = Math.max(0, Math.min(n - 1.001, ((q[1] - by) / bh) * n - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const g = face.sdf.data;
    const v = g[y0 * n + x0] * (1 - tx) * (1 - ty) + g[y0 * n + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * n + x0] * (1 - tx) * ty + g[(y0 + 1) * n + x0 + 1] * tx * ty;
    const outside = Math.hypot(Math.max(0, bx - q[0], q[0] - bx - bw), Math.max(0, by - q[1], q[1] - by - bh));
    return v + outside;
  };
  const extrude = (d2, z, half, fillet) => { const wx = d2 + fillet, wz = Math.abs(z) - half + fillet; return Math.min(Math.max(wx, wz), 0) + Math.hypot(Math.max(wx, 0), Math.max(wz, 0)) - fillet; };
  const axisOf = (face, p) => p[face.axis];
  const sdf = (p) => {
    let best = -Infinity;
    for (const face of hull.faces) best = Math.max(best, face.kind ? beamHeightSdf(face, p) : extrude(faceSdf(face, p), axisOf(face, p) - face.centre, face.half, hull.fillet));
    return best;
  };
  let ta = -Infinity, tb = Infinity;
  for (let k = 0; k < 3; k++) {
    if (Math.abs(d[k]) < 1e-9) { if (o[k] < hull.min[k] || o[k] > hull.max[k]) return 0; continue; }
    const t0 = (hull.min[k] - o[k]) / d[k], t1 = (hull.max[k] - o[k]) / d[k];
    ta = Math.max(ta, Math.min(t0, t1)); tb = Math.min(tb, Math.max(t0, t1));
  }
  if (tb <= ta) return 0;
  const trimmed = hull.wall > 0 && hull.faces.some((f) => f.trim);
  const N = 48, step = (tb - ta) / N, opened = hull.wall > 0 && beamIsOpen(hull), specs = opened ? beamOpenSpecs(hull, Math.max(0.2, step)) : [];
  if (trimmed) {
    const trims = hull.faces.filter((f) => f.trim), share = (h) => Math.max(0, Math.min(1, 0.5 - h / step));
    let sum = 0;
    for (let i = 0; i < N; i++) {
      const t = ta + (i + 0.5) * step, p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], open = beamHullSdf(hull, beamOpenPoint(hull, p, specs), []), skin = share(open) - share(open + hull.wall);
      if (skin > 0) sum += skin * trims.reduce((w, f) => Math.min(w, share(beamTrimSdf(hull, f, p))), 1);
    }
    return sum * step;
  }
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const t = ta + (i + 0.5) * step, p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    const h = sdf(p), room = opened ? beamHullSdf(hull, beamOpenPoint(hull, p, specs), []) : h;
    const outer = Math.max(0, Math.min(1, 0.5 - h / step));
    const inner = hull.wall > 0 ? Math.max(0, Math.min(1, 0.5 - (room + hull.wall) / step)) : hull.inner ? Math.max(0, Math.min(1, 0.5 - beamRadialSdf(hull.inner, p) / step)) : 0;
    acc += Math.max(0, outer - inner);
  }
  return acc * step;
}

function beamPartState(prepared, state = {}) {
  const out = new Float32Array(BEAM_MAX_PARTS * 4);
  const shifts = state.shifts ?? {};
  const hot = state.tint ?? state.hotParts ?? (state.hot > 0 ? [prepared.parts[state.hot - 1]] : []);
  prepared.parts.forEach((id, i) => {
    if (i >= BEAM_MAX_PARTS) return;
    const s = shifts[id];
    if (s) { out[i * 4] = s[0]; out[i * 4 + 1] = s[1]; out[i * 4 + 2] = s[2]; }
    out[i * 4 + 3] = hot.includes(id) ? 1 : 0;
  });
  return out;
}

function beamMeasure(prepared) {
  if (prepared.boxes) return prepared;
  const boxes = new Map(), balls = new Float32Array(prepared.count * 4);
  const grow = (part, min, max) => {
    if (!boxes.has(part)) boxes.set(part, { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });
    const b = boxes.get(part);
    for (let k = 0; k < 3; k++) { b.min[k] = Math.min(b.min[k], min[k]); b.max[k] = Math.max(b.max[k], max[k]); }
  };
  for (let n = 0; n < prepared.count; n++) {
    const { min, max } = beamInstanceBounds(prepared.instances, n * 20);
    grow(prepared.instances[n * 20 + 2], min, max);
    for (let k = 0; k < 3; k++) balls[n * 4 + k] = (min[k] + max[k]) / 2;
    balls[n * 4 + 3] = (Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2) ** 2 * 1.0001;
  }
  for (const h of prepared.hulls) grow(h.part, h.tight.min, h.tight.max);
  prepared.boxes = [...boxes].map(([index, b]) => ({ part: index ? prepared.parts[index - 1] : "", ...b }));
  prepared.balls = balls;
  return prepared;
}

function beamPack(prepared) {
  const { ready } = prepared, arrays = [prepared.instances, prepared.balls, ready.sorted, ready.motes, ready.rough, ready.edges, ready.packed, ...ready.towers.map((t) => t.data)];
  for (const h of prepared.hulls) for (const f of h.inner ? [...h.faces, h.inner] : h.faces) {
    const { box, resolution, pad } = f.sdf, data = f.kind || f.sdf.traced ? f.sdf.data : null;
    f.sdf = { box, resolution, pad, traced: !!data, data };
    if (data) arrays.push(data);
  }
  return { prepared, buffers: [...new Set(arrays.map((a) => a.buffer))] };
}

function beamPick(prepared, rows, worldPoint, shifts = {}, d = rows[2]) {
  const best = new Map();
  const inst = prepared.instances, { balls } = beamMeasure(prepared);
  const shiftOf = prepared.parts.map((id) => shifts[id] ?? [0, 0, 0]);
  const starts = shiftOf.map((s) => [worldPoint[0] - s[0], worldPoint[1] - s[1], worldPoint[2] - s[2]]), at = (part) => starts[part - 1], whole = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  for (let n = 0; n < prepared.count; n++) {
    const i = n * 20;
    const part = inst[i + 2];
    if (!part) continue;
    const o = starts[part - 1], b = n * 4, x = balls[b] - o[0], y = balls[b + 1] - o[1], z = balls[b + 2] - o[2], along = x * d[0] + y * d[1] + z * d[2];
    if (x * x + y * y + z * z - (along * along) / whole > balls[b + 3]) continue;
    const dens = inst[i + 1] * beamChordJs(inst, i, o, d);
    if (dens > 0) best.set(part, (best.get(part) ?? 0) + dens);
  }
  for (const hull of prepared.hulls) {
    if (!hull.part || hull.faces.some((f) => f.sdf.waiting)) continue;
    const dens = hull.mu * beamHullChordJs(hull, at(hull.part), d);
    if (dens > 0) best.set(hull.part, (best.get(hull.part) ?? 0) + dens);
  }
  let top = null, topDens = 0.02;
  for (const [part, dens] of best) if (dens > topDens) { top = part; topDens = dens; }
  return top ? prepared.parts[top - 1] : null;
}

/*! Includes vgpu 0.7.1
MIT License

Copyright (c) 2025 Vercel, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
var xrayGpu=(()=>{var nr=Object.defineProperty;var Al=Object.getOwnPropertyDescriptor;var Il=Object.getOwnPropertyNames;var Tl=Object.prototype.hasOwnProperty;var Rl=(n,e)=>{for(var t in e)nr(n,t,{get:e[t],enumerable:!0})},Ll=(n,e,t,a)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of Il(e))!Tl.call(n,r)&&r!==t&&nr(n,r,{get:()=>e[r],enumerable:!(a=Al(e,r))||a.enumerable});return n};var Ol=n=>Ll(nr({},"__esModule",{value:!0}),n);var zm={};Rl(zm,{mount:()=>wm,ready:()=>kl,supported:()=>vl});var In=class extends Error{code;severity;fix;where;cause;detail;constructor(e){super(e.message,{cause:e.cause}),this.name="VGPUError",this.code=e.code,this.severity=e.severity??"error",this.fix=e.fix,this.where=e.where,this.cause=e.cause,this.detail=e.detail}},oe=class extends In{constructor(e){super({...e,severity:"error"}),this.name="ValidationError"}};function Fi(n){return new In({code:"VGPU-FEATURE-UNSUPPORTED",message:`Adapter does not support requested feature(s): ${n.map(e=>`"${e}"`).join(", ")}.`,fix:"Remove the unsupported name(s) from init({ requiredFeatures: [...] }) or run on an adapter that supports them; gate optional code paths on device.features after init.",where:"init"})}function tr(n,e){if(!n)return;let t=(e??[]).filter(a=>!n.has(a));if(t.length)throw Fi(t)}var Cl={map_read:1,map_write:2,copy_src:4,copy_dst:8,index:16,vertex:32,uniform:64,storage:128,indirect:256,query_resolve:512};function pn(n){let e=globalThis.GPUBufferUsage;return n.reduce((t,a)=>t|Fl(a,e),0)}function Fl(n,e){let t=n.toUpperCase();return e?.[t]??Cl[n]}function ar(){return globalThis.GPUMapMode?.READ??1}var ql={copy_src:1,copy_dst:2,texture_binding:4,storage_binding:8,render_attachment:16};function qt(n){let e=globalThis.GPUTextureUsage;return n.reduce((t,a)=>t|Dl(a,e),0)}function Dl(n,e){let t=n.toUpperCase();return e?.[t]??ql[n]}function Dt(n){return"__vgpuMockBytes"in n}function Gt(n){return"__vgpuMockBytes"in n}var Gl=1;function yn(n){return Object.freeze({kind:n,id:Gl++})}var Xe=class{callbacks=new Set;destroyed=!1;onDestroy(e,t){return this.destroyed?(t(e),()=>{}):(this.callbacks.add(t),()=>{this.callbacks.delete(t)})}emit(e){if(this.destroyed)return!1;this.destroyed=!0;let t=[...this.callbacks];this.callbacks.clear();let a=[];for(let r of t)try{r(e)}catch(i){a.push(i)}if(a.length)throw a[0];return!0}};var Se=class{device;gpu;options;ownership;destroySignal=new Xe;identity=yn("buffer");destroyed=!1;constructor(e,t,a,r="owned"){this.device=e,this.gpu=t,this.options=a,this.ownership=r,Object.defineProperty(this,"assertUsable",{value:(i,s)=>this.#e(i,s)})}get resourceIdentity(){return this.identity}onDestroy(e){return this.destroySignal.onDestroy(this,e)}#e(e="Buffer",t){if(t&&t.gpu!==this.device.gpu)throw new oe({code:"VGPU-BUFFER-DEVICE-MISMATCH",message:"Buffer belongs to a different GPU device.",where:e});if(this.destroyed)throw new oe({code:"VGPU-BUFFER-DISPOSED",message:"Buffer is destroyed.",where:e,fix:"Wrap or create a live GPUBuffer before using it."});this.device.assertUsable(e)}write(e,t=0){this.#e("Buffer.write"),this.ownership==="external"&&this.validateExternalOperation("write",t,e.byteLength,"copy_dst");try{this.device.queue.writeBuffer(this.gpu,t,e)}catch(a){throw this.ownership!=="external"?a:Ut("Buffer.write","The external GPUBuffer rejected the write operation.",a)}}async read(e,t=0){this.#e("Buffer.read"),this.ownership==="external"&&this.validateExternalOperation("read",t,e,"copy_src");try{let a=await this.device.readback.read(this.gpu,e,t);return this.#e("Buffer.read"),a}catch(a){throw a instanceof oe||this.ownership!=="external"?a:Ut("Buffer.read","The external GPUBuffer rejected the read operation.",a)}}destroy(){this.destroyed||(this.destroyed=!0,this.destroySignal.emit(this),this.ownership==="owned"&&!Dt(this.gpu)&&this.gpu.destroy())}dispose(){this.destroy()}validateExternalOperation(e,t,a,r){if(!(Number.isSafeInteger(t)&&t>=0&&t%4===0&&Number.isSafeInteger(a)&&a>=0&&a%4===0&&t<=this.options.size&&a<=this.options.size-t))throw Ut(`Buffer.${e}`,"External buffer offsets and lengths must be non-negative, 4-byte aligned, and within the buffer size.");if((this.gpu.usage&pn([r]))===0)throw Ut(`Buffer.${e}`,`External buffer is missing ${r.toUpperCase()} usage.`)}};function Ut(n,e,t){return new oe({code:"VGPU-EXTERNAL-BUFFER-VALIDATION",message:e,where:n,cause:t,fix:"Use a buffer with the required usage flags and an aligned in-range operation."})}function rr(n){if(Hl(n))throw Kl();let e={version:1,mappings:[]},t={version:1,modules:[{path:"<runtime>",text:n}],diagnostics:[],sourceMap:e,cacheKey:Ul(n)};return{kind:"wgsl",wgsl:n,source:{text:n,path:"<runtime>",imports:[]},ast:t,sourceMap:e,diagnostics:[],cacheKey:t.cacheKey,entryPoints:Bl(n),stats:{lines:n.split(/\r?\n/).length,bytes:new TextEncoder().encode(n).byteLength,bindGroups:0}}}function Ul(n){let e=2166136261;for(let t=0;t<n.length;t++)e=Math.imul(e^n.charCodeAt(t),16777619);return{default:`vgpu-wgsl-1:${(e>>>0).toString(16).padStart(8,"0")}`}}function Bl(n){let e=[],t=Vl(n);for(let a=t();a!==void 0;a=t()){let r=!1;for(;a==="@";)if(/^(vertex|fragment|compute)$/.test(t())&&(r=!0),a=t(),a==="("){if(!jl(t))return e;a=t()}if(a==="fn"){let i=t();a=t(),r&&a==="("&&i&&Bt.test(i)&&e.push(i)}Wl(t,a)}return e}var Bt=/[_\p{XID_Start}]\p{XIDC}*/uy;function Vl(n){let e=0;return()=>{for(;e<n.length;){let t=e;if(/\p{Pat_WS}/u.test(n[t])){e++;continue}if(n.startsWith("//",t)){for(;e<n.length&&!/[\n-\r\u0085\u2028\u2029]/.test(n[e]);)e++;continue}if(n.startsWith("/*",t)){e+=2;let r=1;for(;e<n.length&&r>0;)n.startsWith("/*",e)?(r++,e+=2):n.startsWith("*/",e)?(r--,e+=2):e++;continue}Bt.lastIndex=t;let a=Bt.exec(n);return a?(e=Bt.lastIndex,a[0]):(e++,n[t])}}}function jl(n){let e=1;for(let t=n();t!==void 0;t=n())if(t==="(")e++;else if(t===")"&&--e===0)return!0;return!1}function Wl(n,e){let t=0;for(let a=e;a!==void 0;a=n())if(a==="{")t++;else{if(a==="}"&&t>0&&--t===0)return;if(a===";"&&t===0)return}}function Hl(n){let e=n.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"").trimStart();return e.startsWith("import ")||e.startsWith("import{")}function Kl(){let n=new Error("Runtime WGSL strings cannot contain import statements. Use a build-time loader or @vgpu/wgsl/runtime.");return n.name="VGPUWGSLRuntimeImportError",n.code="VGPU-WGSL-RUNTIME-IMPORT",n.severity="error",n.source="wgsl",n}function Yl(n,e){let t=2**e;return[Math.max(1,Math.floor(n.width/t)),Math.max(1,Math.floor(n.height/t)),n.dimension==="3d"?Math.max(1,Math.floor(n.depthOrArrayLayers/t)):n.depthOrArrayLayers]}function Vt(n,e,t){let a=o=>{throw new oe({code:"VGPU-CORE-TEXTURE-READ-INVALID",where:t,message:o,fix:'Select an allocated mip and an in-bounds region on a single-sample texture with usage "copy_src".'})};(!e||!Number.isSafeInteger(e.mipLevel)||e.mipLevel<0||e.mipLevel>=n.mipLevelCount)&&a("mipLevel must select an allocated mip using a nonnegative safe integer."),n.sampleCount!==1&&a("Texture readback requires sampleCount 1; resolve multisampled textures explicitly before reading."),n.usage&qt(["copy_src"])||a('Texture readback requires explicit "copy_src" usage.');let r=Yl(n,e.mipLevel),i=e.region==="all"?[0,0,0]:e.region?.origin,s=e.region==="all"?r:e.region?.size;(!Array.isArray(i)||i.length!==3||!Array.isArray(s)||s.length!==3)&&a('region must be "all" or contain origin and size triples.');for(let o=0;o<3;o++){let l=i[o],c=s[o];(!Number.isSafeInteger(l)||l<0||!Number.isSafeInteger(c)||c<=0||l>r[o]||c>r[o]-l)&&a(`Read region axis ${o} is outside mip ${e.mipLevel} extent [${r}].`)}return{mipLevel:e.mipLevel,origin:[...i],size:[...s],extent:r}}function jt(n,e,t){let a=Math.min(e??4294967295,4294967295);if(!Number.isSafeInteger(n)||n<=0||n>a)throw new oe({code:"VGPU-CORE-TEXTURE-READ-INVALID",where:t,message:`Readback allocation of ${n} bytes exceeds the supported limit (${a}).`,fix:"Read a smaller region or a higher mip level."})}var qi=pn(["copy_dst","map_read"]),Ht=class{device;constructor(e){this.device=e}async read(e,t,a){if(Dt(e))return e.__vgpuMockBytes.slice(a,a+t).buffer;let r=this.device.createBuffer({size:t,usage:qi});try{let i=this.device.createCommandEncoder();i.copyBufferToBuffer(e,a,r,0,t),this.device.queue.submit([i.finish()]),await r.mapAsync(ar());let s=r.getMappedRange().slice(0);return Di(r),s}finally{Gi(r)}}async readTexture(e,t){let a=Kt(e.format,"Readback.readTexture"),r=Vt(e,t,"Readback.readTexture"),[i,s,o]=r.size,l=a.bytesPerPixel,c=Xl(i*l,256),d=c*s*o;if(jt(d,this.device.limits?.maxBufferSize,"Readback.readTexture"),Gt(e)){let f=e.__vgpuMockMips?.[r.mipLevel]??(r.mipLevel===0?e.__vgpuMockBytes:void 0);if(!f)throw new Error("Mock texture has no storage for the selected mip.");return ed(f,r,a)}let p=this.device.createBuffer({size:d,usage:qi}),m;try{let f=this.device.createCommandEncoder();f.copyTextureToBuffer({texture:e,mipLevel:r.mipLevel,origin:r.origin},{buffer:p,bytesPerRow:c,rowsPerImage:s},{width:i,height:s,depthOrArrayLayers:o}),this.device.queue.submit([f.finish()]),await p.mapAsync(ar());let v=new Uint8Array(p.getMappedRange());m=new Uint8Array(i*s*o*l);for(let S=0;S<s*o;S++){let E=S*c,T=S*i*l;m.set(v.subarray(E,E+i*l),T)}Di(p)}finally{Gi(p)}return a.swizzle==="bgra-to-rgba"&&Vi(m),m}destroy(){}};function Di(n){try{n.unmap()}catch{}}function Gi(n){try{n.destroy()}catch{}}function Xl(n,e){return Math.ceil(n/e)*e}var Ui={r8unorm:{bytesPerPixel:1,components:1,componentType:"unorm8"},rg8unorm:{bytesPerPixel:2,components:2,componentType:"unorm8"},rgba8unorm:{bytesPerPixel:4,components:4,componentType:"unorm8"},"rgba8unorm-srgb":{bytesPerPixel:4,components:4,componentType:"unorm8"},bgra8unorm:{bytesPerPixel:4,components:4,componentType:"unorm8",swizzle:"bgra-to-rgba"},"bgra8unorm-srgb":{bytesPerPixel:4,components:4,componentType:"unorm8",swizzle:"bgra-to-rgba"},r16float:{bytesPerPixel:2,components:1,componentType:"float16"},rg16float:{bytesPerPixel:4,components:2,componentType:"float16"},rgba16float:{bytesPerPixel:8,components:4,componentType:"float16"},r32float:{bytesPerPixel:4,components:1,componentType:"float32"},rg32float:{bytesPerPixel:8,components:2,componentType:"float32"},rgba32float:{bytesPerPixel:16,components:4,componentType:"float32"}};function Kt(n,e){let t=Ui[n];if(t)return t;throw new oe({code:"VGPU-CORE-UNSUPPORTED-FORMAT",message:`Texture.read does not support format ${n}. Supported formats: ${Object.keys(Ui).join(", ")}.`,where:e})}function Bi(n,e,t="Texture.readFloats"){let a=Kt(e,t),r=a.bytesPerPixel/a.components,i=Math.floor(n.byteLength/r),s=new Float32Array(i);if(a.componentType==="unorm8"){for(let c=0;c<i;c++)s[c]=n[c]/255;return s}let o=new DataView(n.buffer,n.byteOffset,n.byteLength);if(a.componentType==="float32"){for(let c=0;c<i;c++)s[c]=o.getFloat32(c*4,!0);return s}let l=Ql();if(Jl&&n.byteOffset%2===0){let c=new Uint16Array(n.buffer,n.byteOffset,i);for(let d=0;d<i;d++)s[d]=l[c[d]]}else for(let c=0;c<i;c++)s[c]=l[o.getUint16(c*2,!0)];return s}var Jl=new Uint8Array(new Uint16Array([1]).buffer)[0]===1,Wt;function Ql(){if(!Wt){Wt=new Float32Array(65536);for(let n=0;n<65536;n++)Wt[n]=Zl(n)}return Wt}function Zl(n){let e=n&32768?-1:1,t=n>>10&31,a=n&1023;return t===0?e*a*2**-24:t===31?a===0?e*Number.POSITIVE_INFINITY:Number.NaN:e*(a+1024)*2**(t-25)}function ed(n,e,t){let{size:[a,r,i],origin:[s,o,l],extent:c}=e,d=a*t.bytesPerPixel,p=new Uint8Array(d*r*i);for(let m=0;m<i;m++)for(let f=0;f<r;f++){let v=(((l+m)*c[1]+o+f)*c[0]+s)*t.bytesPerPixel;p.set(n.subarray(v,v+d),(m*r+f)*d)}return t.swizzle==="bgra-to-rgba"&&Vi(p),p}function Vi(n){for(let e=0;e<n.length;e+=4){let t=n[e];n[e]=n[e+2],n[e+2]=t}}function ji(n){return{size:n,usage:pn(["copy_src","copy_dst"])}}var Yt=class{gpu;guard;constructor(e,t=()=>{}){this.gpu=e,this.guard=t}writeBuffer(e,t,a){this.guard("Queue.writeBuffer"),this.gpu.writeBuffer(e,t,a)}async flush(){this.guard("Queue.flush"),await this.gpu.onSubmittedWorkDone?.(),this.guard("Queue.flush")}};var Xt=class{gpu;resolved;constructor(e,t){this.gpu=e,this.resolved=t}dispose(){}get kind(){return this.resolved.kind}get source(){return this.resolved.source}get code(){return this.resolved.wgsl}get entryPoints(){return this.resolved.entryPoints}get stats(){return this.resolved.stats}};var nd=new Set(["copy_src","copy_dst","texture_binding","storage_binding","render_attachment"]),td=new Set(["rgba8unorm","rgba8snorm","rgba8uint","rgba8sint","rgba16float","rgba16uint","rgba16sint","rgba32float","rgba32uint","rgba32sint","r32float","r32uint","r32sint","rg32float","rg32uint","rg32sint"]),ad=new Set(["r8unorm","r8snorm","r8uint","r8sint","rg8unorm","rg8snorm","rg8uint","rg8sint","r16uint","r16sint","r16float","rg16uint","rg16sint","rg16float","rgb10a2uint","rgb10a2unorm","rg11b10ufloat","r16unorm","r16snorm","rg16unorm","rg16snorm","rgba16unorm","rgba16snorm"]);function Jt(n){return Object.freeze({...n,size:Object.freeze([...n.size]),usage:Object.freeze([...n.usage]),...n.viewFormats===void 0?{}:{viewFormats:Object.freeze([...n.viewFormats])}})}function sr(n){return[n.size[0],n.kind==="1d"?1:n.size[1],n.kind==="2d-array"?n.layers:n.kind==="3d"?n.size[2]:1]}function Wi(n,e){let t=(p,m,f)=>{throw new oe({code:p,message:m,fix:f,where:"Device.createTexture"})};(!n||!["1d","2d","3d","2d-array"].includes(n.kind))&&t("VGPU-TEXTURE-KIND-REQUIRED","Texture kind must be explicit.",'Pass kind: "1d", "2d", "3d", or "2d-array".'),"dimension"in n&&t("VGPU-TEXTURE-KIND-REQUIRED","Texture dimension has been replaced by kind.",'Use kind and, for "2d-array", a separate layers count.');let a=n.kind==="1d"?1:n.kind==="3d"?3:2;(!Array.isArray(n.size)||n.size.length!==a||!Array.from(n.size).every(ir))&&t("VGPU-TEXTURE-SIZE-REQUIRED",`Texture ${n.kind} needs ${a} positive integer spatial dimensions.`,"Pass size with exactly the spatial dimensions of kind; put array layers in layers."),(n.kind==="2d-array"?!ir(n.layers):n.layers!==void 0)&&t("VGPU-TEXTURE-LAYERS-INVALID","Only 2d-array textures take a positive integer layers count.",'Use kind: "2d-array", size: [width, height], layers: count.'),(!Array.isArray(n.usage)||n.usage.length===0||!Array.from(n.usage).every(p=>nd.has(p)))&&t("VGPU-TEXTURE-USAGE-REQUIRED","Texture usage must be a nonempty list of known capabilities.",'Pass explicit usage, such as ["texture_binding", "copy_dst"]. No capabilities are added automatically.'),(typeof n.format!="string"||!n.format)&&t("VGPU-TEXTURE-FORMAT-REQUIRED","Texture format is required.",'Pass an explicit GPUTextureFormat, such as "rgba16float".');let r=n.mipLevelCount??1,i=n.kind==="1d"?1:Math.floor(Math.log2(Math.max(...n.size)))+1;(!ir(r)||r>i)&&t("VGPU-TEXTURE-MIPS-INVALID",`mipLevelCount must be between 1 and ${i}.`,"Omit mipLevelCount for the base level, or request a valid allocation count. Contents are not generated automatically.");let s=n.sampleCount??1;s!==1&&s!==4&&t("VGPU-TEXTURE-SAMPLES-INVALID","sampleCount must be 1 or 4.","Omit sampleCount for single-sample storage."),s===4&&(n.kind!=="2d"||r!==1||!n.usage.includes("render_attachment")||n.usage.includes("storage_binding"))&&t("VGPU-TEXTURE-SAMPLES-INVALID","MSAA requires a 2d render attachment with one mip and no storage_binding.","Use a single-sample texture for storage, arrays or volumes; resolve MSAA into a separate texture."),n.kind==="1d"&&(n.usage.includes("render_attachment")||/^(depth|stencil|bc|etc2|eac|astc)/.test(n.format))&&t("VGPU-TEXTURE-KIND-INVALID","1d textures cannot be render attachments or use depth/stencil/compressed formats.","Use a 2d texture or a plain color format with non-attachment usage.");let o=sr(n),l=n.kind==="1d"?"maxTextureDimension1D":n.kind==="3d"?"maxTextureDimension3D":"maxTextureDimension2D",c=e.limits?.[l];(c!==void 0&&n.size.some(p=>p>c)||n.kind==="2d-array"&&e.limits?.maxTextureArrayLayers!==void 0&&o[2]>e.limits.maxTextureArrayLayers)&&t("VGPU-TEXTURE-LIMIT","Texture dimensions or layers exceed enabled device limits.","Reduce the allocation or request sufficient limits when initializing the device.");let d=p=>e.features?.has(p)??!1;n.usage.includes("storage_binding")&&!td.has(n.format)&&!(n.format==="bgra8unorm"&&d("bgra8unorm-storage"))&&!(ad.has(n.format)&&d("texture-formats-tier1"))&&t("VGPU-TEXTURE-STORAGE-FORMAT",`Format ${n.format} does not support storage_binding with the enabled features.`,"Choose a supported storage format, enable the required format feature, or explicitly omit storage_binding from usage."),n.viewFormats!==void 0&&(!Array.isArray(n.viewFormats)||!Array.from(n.viewFormats).every(p=>typeof p=="string"&&p.replace(/-srgb$/,"")===n.format.replace(/-srgb$/,"")))&&t("VGPU-TEXTURE-VIEW-FORMAT","viewFormats must list formats compatible with the texture format.","Only the same format or its compatible linear/sRGB counterpart is allowed; native device restrictions also apply.")}function ir(n){return typeof n=="number"&&Number.isSafeInteger(n)&&n>0}var rd=Symbol.for("vgpu/Texture"),$e=class{device;ownership;[rd]=!0;destroySignal=new Xe;identity=yn("texture");currentGpu;currentOptions;defaultView=null;destroyed=!1;constructor(e,t,a,r="owned"){this.device=e,this.ownership=r,this.currentGpu=t,this.currentOptions=Jt(a)}get gpu(){return this.currentGpu}get options(){return this.currentOptions}get size(){return this.options.size}get format(){return this.options.format}get usage(){return this.options.usage}get mipLevelCount(){return this.options.mipLevelCount??1}get sampleCount(){return this.options.sampleCount??1}get kind(){return this.options.kind}get layers(){return this.options.kind==="2d-array"?this.options.layers:1}get dimension(){return this.options.kind==="2d-array"?"2d":this.options.kind}get viewFormats(){return this.options.viewFormats??[]}get label(){return this.options.label}get resourceIdentity(){return this.identity}onDestroy(e){return this.destroySignal.onDestroy(this,e)}get view(){return this.assertAlive(),this.defaultView??=this.createView(),this.defaultView}createView(e){return this.assertAlive("Texture.createView"),this.gpu.createView(this.kind==="2d-array"?{...e,dimension:e?.dimension??"2d-array"}:e)}async read(e){this.assertAlive("Texture.read");let t=await this.device.readback.readTexture(this.gpu,e);return this.assertAlive("Texture.read"),t}async readFloats(e){this.assertAlive("Texture.readFloats");let t=Kt(this.options.format,"Texture.readFloats"),{size:a}=Vt(this.gpu,e,"Texture.readFloats");return jt(a[0]*a[1]*a[2]*t.components*4,this.device.gpu.limits?.maxBufferSize,"Texture.readFloats"),Bi(await this.read(e),this.options.format)}destroy(){if(!this.destroyed){this.destroyed=!0,this.defaultView=null;try{this.destroySignal.emit(this)}finally{this.ownership!=="external"&&!Gt(this.gpu)&&this.gpu.destroy()}}}dispose(){this.destroy()}assertAlive(e="Texture"){if(this.destroyed)throw new oe({code:"VGPU-CORE-TEXTURE-DESTROYED",message:"Texture is destroyed",where:e});this.device.assertUsable?.(e)}};function Hi(n){let[e,t,a]=sr(n),r={label:n.label,size:{width:e,height:t,depthOrArrayLayers:a},dimension:n.kind==="2d-array"?"2d":n.kind,format:n.format,usage:qt(n.usage)};return n.mipLevelCount!==void 0&&(r.mipLevelCount=n.mipLevelCount),n.sampleCount!==void 0&&(r.sampleCount=n.sampleCount),n.viewFormats!==void 0&&(r.viewFormats=[...n.viewFormats]),n.kind==="2d-array"&&(r.textureBindingViewDimension="2d-array"),r}var dt=class{gpu;adapterInfo;queue;readback;isCompatibilityMode;scopes=[];ownership;state="alive";lossInfo;observeLoss=!0;lossObservers=new Set;constructor(e,t=null,a="owned",r={}){this.gpu=e,this.adapterInfo=t,Object.defineProperty(this,"assertUsable",{value:o=>this.#e(o)}),Object.defineProperty(this,"onObservedLoss",{value:o=>this.state==="lost"&&this.lossInfo?(o(this.lossInfo),()=>{}):!this.observeLoss||this.state!=="alive"?()=>{}:(this.lossObservers.add(o),()=>{this.lossObservers.delete(o)})}),this.ownership=typeof a=="string"?a:"owned";let i=typeof a=="string"?r:a;this.isCompatibilityMode=i.isCompatibilityMode??!1,this.queue=new Yt(e.queue,o=>this.#e(o)),this.readback=new Ht(e);let s=e.lost;s&&typeof s.then=="function"&&Promise.resolve(s).then(o=>{if(!this.observeLoss||this.state!=="alive")return;this.lossInfo=o,this.state="lost";let l=[...this.lossObservers];this.lossObservers.clear();for(let c of l)try{c(o)}catch{}},()=>{})}get limits(){return this.#e("Device.limits"),this.gpu.limits}get features(){return this.#e("Device.features"),this.gpu.features}createShader(e){this.#e("Device.createShader");let t=typeof e=="string"?rr(e):e;return new Xt(this.gpu.createShaderModule({code:t.wgsl}),t)}createTexture(e){this.#e("Device.createTexture"),Wi(e,this.gpu);let t=Jt(e);return new $e(this,this.gpu.createTexture(Hi(t)),t)}createBuffer(e){this.#e("Device.createBuffer");let t=id(e);t&&this.captureError(t);let a=t?ji(Math.max(4,e.size||4)):sd(e);return new Se(this,this.gpu.createBuffer(a),e)}wrapBuffer(e){if(this.#e("Device.wrapBuffer"),!ld(e))throw new oe({code:"VGPU-EXTERNAL-BUFFER-INVALID",message:"Device.wrapBuffer requires a GPUBuffer with finite size and usage properties.",where:"Device.wrapBuffer",fix:"Pass a live GPUBuffer created for this GPUDevice."});let t={size:e.size,usage:cd(e.usage),...e.label?{label:e.label}:{}};return new Se(this,e,t,"external")}pushErrorScope(e){this.#e("Device.pushErrorScope"),this.scopes.push([]),this.gpu.pushErrorScope?.(e)}async popErrorScope(){this.#e("Device.popErrorScope");let e=this.scopes.pop(),t=await this.gpu.popErrorScope?.();return this.#e("Device.popErrorScope"),e?.[0]??od(t)??null}#e(e){if(this.state==="alive")return;if(this.state==="disposed")throw new oe({code:"VGPU-DEVICE-DISPOSED",message:"The GPU device wrapper has been disposed.",where:e,fix:"Create a new Gpu instance before performing more work."});let t=this.lossInfo?.reason,a=this.lossInfo?.message;throw new oe({code:"VGPU-DEVICE-LOST",message:`The GPU device was lost${t?` (${t})`:""}${a?`: ${a}`:"."}`,where:e,cause:this.lossInfo,fix:"Create a new Gpu with init(), then recreate its resources and restart the loop."})}destroy(){if(this.state==="disposed")return;let e=this.state==="lost";this.state="disposed",this.observeLoss=!1,this.lossObservers.clear(),this.scopes.length=0,this.readback.destroy(),this.ownership==="owned"&&!e&&this.gpu.destroy()}dispose(){this.destroy()}captureError(e){let t=this.scopes.at(-1);if(t)t.push(e);else throw e}};function id(n){return!Number.isFinite(n.size)||n.size<=0?Ki("Buffer size must be greater than zero."):n.usage.length===0?Ki("Buffer usage must not be empty."):null}function Ki(n){return new oe({code:"VGPU-CORE-INVALID-USAGE",message:n,where:"Device.createBuffer"})}function sd(n){return{label:n.label,size:n.size,usage:pn(n.usage)}}function od(n){return n?new oe({code:"VGPU-CORE-VALIDATION",message:n.message,where:"GPUDevice.popErrorScope",cause:n}):null}function ld(n){if(typeof n!="object"&&typeof n!="function"||n===null)return!1;let e=n;return Number.isSafeInteger(e.size)&&(e.size??-1)>=0&&Number.isSafeInteger(e.usage)&&(e.usage??-1)>=0&&typeof e.destroy=="function"}var dd=["map_read","map_write","copy_src","copy_dst","index","vertex","uniform","storage","indirect","query_resolve"];function cd(n){return dd.filter(e=>(n&pn([e]))!==0)}var Yi=new WeakMap,fd=new WeakMap;function or(n,e){return Yi.set(n,md(e)),n}function Tn(n){return Yi.get(n)}function Qt(n){return fd.get(n)}function md(n){return{entries:n.entries.map(e=>({...e}))}}var w=class extends In{};function Xi(n,e){return new w({code:"VGPU-SURFACE-NOT-BINDABLE",message:`Binding '${e.name}' (@group(${e.group}) @binding(${e.binding})) in '${n}' cannot use a Surface as an input.`,where:`${n}.${e.name}`,fix:"Render to an offscreen target and bind that target or its texture. Use Surface only as a render destination.",detail:{binding:e.binding,bindingName:e.name}})}function ct(n,e,t="resource"){return new w({code:"VGPU-R1-BINDING-DESTROYED",message:`Binding '${e.name}' (@group(${e.group}) @binding(${e.binding})) in '${n}' refers to destroyed resource '${t}'.`,where:`${n}.${e.name}`,fix:`Create a live resource and call set({ ${e.name}: replacement }). Direct attachment references do not follow target.resize(); bind the Target itself to follow replacements. Re-record bundles that captured the old resource.`,detail:{binding:e.binding,bindingName:e.name,resourceName:t}})}function Ji(n,e,t,a,r,i){let s=e==="vertex"?"Vertex":"Fragment",o=e==="vertex"?"VERTEX":"FRAGMENT",l=`maxStorageBuffersIn${s}Stage`;return new w({code:`VGPU-LIMIT-STORAGE-${o}`,message:`${s} entry '${t}' in '${n}' uses ${a} storage buffer(s), but device limit ${l} is ${r}.`,fix:e==="vertex"?`Request init({ requiredLimits: { ${l}: ${a} } }) if the adapter supports it, or move vertex data to geometry(gpu, ...) vertex streams.`:`Request init({ requiredLimits: { ${l}: ${a} } }) if the adapter supports it, or reduce fragment storage buffers.`,where:`${n}.pipelineLayout`,detail:{stage:e,entryPoint:t,count:a,limit:r,bindings:i.map(({name:c,group:d,binding:p})=>({name:c,group:d,binding:p}))}})}function Qi(n,e,t,a,r){return new w({code:"VGPU-SET-TEXTURE-FILTERABILITY",message:`${a} (${t}) cannot satisfy filtering texture '${e.name}' @group(${e.group}) @binding(${e.binding}).`,fix:"Use a filterable format; request float32-filterable for rgba32float when supported; or use textureLoad without a sampler.",where:`${n}.set`,detail:{format:t,group:e.group,binding:e.binding,bindingName:e.name,resourceName:a,samplerName:r?.name,samplerGroup:r?.group,samplerBinding:r?.binding}})}function Zi(n,e){let t=pd(n,e);return new w({code:"VGPU-R1-BINDING-NEVER-SET",message:`Unset \`${e.name}\` @group(${e.group}) @binding(${e.binding}) in '${n}'. Fix: ${t}; or ${n}.group(${e.group}, bindGroup).`,where:`${n}.draw`})}function lr(n,e){let t=e==="lib"?"lib-owned by its first JS set()":"user-owned by its first resource set()",a=e==="lib"?`Fix: pass a resource from the start: wave.set({ ${n}: new Uniform(gpu.device, { size: 4 }) }).`:`Fix: pass JS values from the first set(): wave.set({ ${n}: jsValue }).`;return new w({code:"VGPU-R1-OWNERSHIP-FLIP",message:`\`${n}\` is ${t}; ownership cannot change. ${a}`,where:"set"})}function es(n,e){return new w({code:"VGPU-R4-GROUP-CLAIMED",message:`group ${e} of '${n}' is claimed; set() cannot update it.`,fix:`Call set() first, or build from ${n}.layout(${e}); pass dynamic offsets to p.draw().`,where:`${n}.set`})}function ns(n,e,t,a){return new w({code:"VGPU-R4-GROUP-INCOMPATIBLE",message:`claimed group ${e} in '${n}' is incompatible: ${t}.`,fix:`Build from ${n}.layout(${e}, { dynamicOffsets? }) then call ${n}.group(${e}, bindGroup).`,where:`${n}.group`,cause:a})}function an(n,e,t){return new w({code:"VGPU-R4-GROUP-VALIDATION",message:`WebGPU rejected claimed group ${e} in '${n}'.`,fix:`Build from ${n}.layout(${e}); pass offsets via p.draw(draw, { offsets: { ${e}: [...] } }).`,where:`${n}.draw`,cause:t,detail:{drawLabel:n,group:e}})}function dr(n,e){return new w({code:"VGPU-BLEND-INVALID",message:`Invalid blend '${String(e)}' in '${n}'.`,fix:'Use "alpha", "additive", "premultiplied", or { color, alpha? } components.',where:"draw"})}function cr(n,e){return new w({code:"VGPU-BLEND-CONSTANT-INVALID",message:`Invalid blendConstant in '${n}': ${e}`,fix:'Use [r, g, b, a] finite numbers with a blend whose color or alpha uses "constant"/"one-minus-constant"; omit it to keep the pass default (0, 0, 0, 0).',where:"draw"})}function fr(n,e){return new w({code:"VGPU-DRAW-DISPOSED",message:`Draw '${n}' has been disposed.`,where:`${n}.${e}`,fix:"Create a new draw(gpu, ...) or effect(gpu, ...); disposed render units cannot be reused.",detail:{label:n}})}function mr(n,e){return new w({code:"VGPU-COMPUTE-DISPOSED",message:`Compute '${n}' has been disposed.`,where:`${n}.${e}`,fix:"Create a new compute(gpu, ...); disposed computes cannot be reused.",detail:{label:n}})}function ur(n,e){return new w({code:"VGPU-WRITEMASK-INVALID",message:`Invalid writeMask ${e} in '${n}'.`,fix:"Use an array of r/g/b/a; omit it for all channels.",where:"draw"})}function Zt(n,e,t="draw"){return new w({code:"VGPU-COLORS-INVALID",message:`Invalid colors in '${n}': ${e}`,fix:"Use one { blend?, writeMask? } or null entry per color attachment of the target, aligned by index; omit colors to apply the top-level blend/writeMask to every attachment.",where:t})}function ts(n,e){return new w({code:"VGPU-CULL-INVALID",message:`Invalid cull '${String(e)}' in '${n}'.`,fix:'Use "none", "front", or "back"; omit it for no culling.',where:"draw"})}function as(n,e){return new w({code:"VGPU-FRONTFACE-INVALID",message:`Invalid frontFace '${String(e)}' in '${n}'.`,fix:'Use "ccw" or "cw"; omit it for counter-clockwise.',where:"draw"})}function pr(n,e){return new w({code:"VGPU-UNCLIPPED-DEPTH-INVALID",message:`Invalid unclippedDepth in '${n}': ${e}`,fix:'Use a boolean. unclippedDepth: true needs the "depth-clip-control" device feature \u2014 request it with init({ requiredFeatures: ["depth-clip-control"] }) on an adapter that supports it. Omit the option to keep depth clipping.',where:"draw"})}function rn(n,e){return new w({code:"VGPU-DEPTH-INVALID",message:`Invalid depth in '${n}': ${e}`,fix:'Use false or { write?, compare?, bias?, biasSlopeScale?, biasClamp? }; omit it for { write: true, compare: "less-equal" }.',where:"draw"})}function Rn(n,e,t="draw"){return new w({code:"VGPU-STENCIL-INVALID",message:`Invalid stencil in '${n}': ${e}`,fix:`Use { front?, back?, readMask?, writeMask?, ref? } with GPUCompareFunction/GPUStencilOperation faces and u32 masks, against a target whose depth format has a stencil aspect (depth: "depth24plus-stencil8"); omit it for WebGPU's pass-through defaults.`,where:t})}function ft(n,e,t="draw"){return new w({code:"VGPU-MULTISAMPLE-INVALID",message:`Invalid multisample in '${n}': ${e}`,fix:"Use { alphaToCoverage?, mask? }: alphaToCoverage needs a target created with msaa: true, and mask must be an integer in [0, 0xFFFFFFFF] (bits above the target's sampleCount are ignored). Omit multisample for full-coverage defaults.",where:t})}function mt(n,e,t="draw"){return new w({code:"VGPU-CONSTANTS-INVALID",message:`Invalid constants in '${n}': ${e}`,fix:"Key WGSL `override` constants by name, or by the decimal string of N when the declaration has @id(N); values are finite numbers or booleans, converted to the override's WGSL type (bool/i32/u32/f32/f16). Every override without a default value must be provided. Omit constants to keep the WGSL defaults.",where:t})}function kn(n,e,t="draw"){return new w({code:"VGPU-ENTRY-INVALID",message:`Invalid entry in '${n}': ${e}`,fix:"Use a matching stage name: draw { vertex?, fragment? }, effect { fragment? }, compute string. Defaults prefer vs_main/fs_main/cs_main, otherwise first-in-stage.",where:t})}function sn(n,e,t){return new w({code:"VGPU-INDIRECT-INVALID",message:`Invalid indirect in '${n}': ${e}`,fix:"Pass a storage buffer created with storage(gpu, bytes, { indirect: true }) \u2014 bare, or as { buffer, offset? } with a 4-aligned byte offset \u2014 sized so the GPU-read arguments fit: 16 bytes for drawIndirect, 20 for drawIndexedIndirect, 12 for dispatchWorkgroupsIndirect. Omit indirect to use CPU-side counts.",where:t})}function rs(){return new w({code:"VGPU-PASS-PRESERVE-MSAA",message:"clear:false cannot preserve MSAA; use a non-MSAA target.",fix:"Use non-MSAA for accumulation.",where:"Frame.pass"})}function yr(n,e="expected a number in [0, 1].",t='Use 1 (default), or 0 with depth: { compare: "greater" } for reversed-Z.'){return new w({code:"VGPU-PASS-CLEARDEPTH-INVALID",message:`clearDepth received ${String(n)}; ${e}`,fix:t,where:"Frame.pass"})}function on(n){return new w({code:"VGPU-PASS-VIEWPORT-INVALID",message:`Invalid viewport: ${n}`,fix:"Use { x?, y?, width, height, minDepth?, maxDepth? } finite numbers within device limits; omit it for the full target.",where:"Frame.pass"})}function ea(n){return new w({code:"VGPU-PASS-SCISSOR-INVALID",message:`Invalid scissor: ${n}`,fix:"Use [x, y, width, height] non-negative integers with x + width and y + height within the target's current pixel size; omit it for the full target.",where:"Frame.pass"})}function is(){return new w({code:"VGPU-PASS-PRESERVE-CLEARDEPTH",message:"clear:false preserves depth; clearDepth cannot apply.",fix:"Remove clearDepth, or let the pass clear.",where:"Frame.pass"})}function gr(n){return new w({code:"VGPU-PASS-CLEARSTENCIL-INVALID",message:`clearStencil ${n}`,fix:`Use an integer in [0, 0xFFFFFFFF] on a target whose depth format has a stencil aspect, e.g. depth: "depth24plus-stencil8"; the value is masked to the stencil aspect's bit width.`,where:"Frame.pass"})}function ss(){return new w({code:"VGPU-PASS-PRESERVE-CLEARSTENCIL",message:"clear:false preserves stencil; clearStencil cannot apply.",fix:"Remove clearStencil, or let the pass clear.",where:"Frame.pass"})}function bn(n,e,t="Frame.pass"){return new w({code:"VGPU-PASS-DEPTH-READONLY",message:`depthReadOnly ${n}`,fix:e,where:t})}function os(){return new w({code:"VGPU-PASS-DEPTH-READONLY-MSAA",message:`depthReadOnly cannot read an MSAA target's depth: multisampled depth is stored with storeOp "discard", so a read-only pass tests against discarded contents.`,fix:"Use a non-MSAA target for read-only depth, or drop depthReadOnly and let the pass own its depth.",where:"Frame.pass"})}function ls(n,e,t="timer"){return new w({code:"VGPU-TIMER-INVALID",message:`Invalid timer use: ${n}`,fix:e,where:t})}function ds(n,e,t="visibility"){return new w({code:"VGPU-VIS-INVALID",message:`Invalid visibility use: ${n}`,fix:e,where:t})}function cs(){return new w({code:"VGPU-QUERY-NO-VISIBILITY",message:"occlusion() needs the pass to be opened with a visibility instance; the render pass has no occlusionQuerySet to write into.",fix:"Open the pass with f.pass({ target, visibility: vis }, ...) using the visibility(gpu) instance that created the query handle.",where:"FramePass.occlusion"})}function fs(){return new w({code:"VGPU-QUERY-NESTED",message:"occlusion() cannot nest inside an active occlusion() body; WebGPU allows one active occlusion query per pass at a time.",fix:"Encode each occlusion scope sequentially: p.occlusion(a, ...); p.occlusion(b, ...).",where:"FramePass.occlusion"})}function ut(n="Frame.pass"){return new w({code:"VGPU-TARGET-REQUIRED",message:"Target required. Fix: pass surface(gpu, canvas) or target(gpu, { size }) as { target }.",where:n})}function ud(n,e,t,a){return new w({code:n,message:`${n}: ${t}`,fix:a,where:e})}function na(n,e){return ud("VGPU-MESH-RANGE-INVALID",n,e,"Use index ranges for indexed geometries, vertex ranges otherwise, within geometry counts.")}function ms(n){return new w({code:"VGPU-PIPELINE-LAYOUT-GAP",message:`Pipeline bind group ${n} is missing.`,fix:"Use consecutive @group() indices starting at 0.",where:"pipeline layout"})}function Ln(n,e,t){return new w({code:"VGPU-COMPILE-FAILED",message:"WebGPU pipeline compilation failed.",fix:"Check WGSL, pipeline bindings, device limits, and render target/vertex layouts when applicable.",where:n,cause:e,detail:t?{signature:t}:void 0})}function hr(n){return new w({code:"VGPU-COMPILE-DISPOSED",message:"GPU disposed during pipeline compilation.",where:n})}function pt(n,e){return new w({code:"VGPU-COMPILE-SIGNATURE-INVALID",message:`Invalid TargetSignature: ${e}`,fix:"Pass { colors, depth?, sampleCount?:1|4 } or a Target.",where:n})}function us(n){return new w({code:"VGPU-TARGET-DEPTH-STENCIL-ONLY",message:`depth received '${n}'; stencil-only depth targets are not supported yet.`,fix:'Use a format with a depth aspect such as "depth24plus" or "depth24plus-stencil8".',where:"target"})}function vr(){return new w({code:"VGPU-TARGET-SIZE-REQUIRED",message:"Target size required. Fix: target(gpu, { size: [w,h] }); update surface-derived targets in onResize.",where:"target"})}function ta(n){return new w({code:"VGPU-SURFACE-NOT-IN-FRAME",message:"Surface targets are only available inside frame(gpu).",fix:"Encode surface draws inside frame(gpu, ...); compile(surface) and bundle(gpu, { target: surface }, ...) can prepare outside a frame.",where:n})}function ps(n){return new w({code:"VGPU-SURFACE-DEPTH-INVALID",message:"Surface depth must be false, true, or a depth-aspect texture format.",fix:'Use depth: true, a depth-aspect format such as "depth24plus", or omit depth.',where:"surface",detail:{actual:typeof n=="string"||typeof n=="number"?n:void 0,type:typeof n}})}function ys(n){return new w({code:"VGPU-SURFACE-MSAA-INVALID",message:"Surface msaa must be false, true, or 4.",fix:"Use msaa: false for one sample, msaa: true or msaa: 4 for four samples, or omit msaa.",where:"surface",detail:{actual:typeof n=="string"||typeof n=="number"?n:void 0,type:typeof n}})}function gs(){return new w({code:"VGPU-SURFACE-CONTEXT",message:"Canvas WebGPU context failed. Fix: check navigator.gpu and remove any existing 2d/webgl context.",where:"surface"})}function hs(n){return new w({code:"VGPU-SURFACE-DUPLICATE",message:`Canvas already has surface${n?` '${n}'`:""}. Fix: reuse or dispose it.`,where:"surface"})}function vs(n){return new w({code:"VGPU-SURFACE-DISPOSED",message:`Surface '${n??"surface"}' is disposed. Fix: call surface(gpu, canvas).`,where:"surface"})}function ks(){return new w({code:"VGPU-SURFACE-AUTORESIZE-UNSUPPORTED",message:"autoResize needs clientWidth. Fix: call surface.resize([w,h]) for OffscreenCanvas; onResize still fires.",where:"surface"})}function bs(n){return new w({code:"VGPU-SURFACE-RESIZE-REENTRANT",message:`Cannot resize this surface${n?` '${n}'`:""} in onResize. Fix: resize derived targets only.`,where:"surface.resize"})}function xs(n){return new w({code:"VGPU-CLEAR-COLOR-INVALID",message:`Invalid ${n}: expected four finite numbers.`,fix:"Assign [r, g, b, a] or a GPUColor object ({ r, g, b, a }).",where:n})}function ws(n){return new w({code:"VGPU-ASYNC-FRAME-CALLBACK",message:`${n} callbacks must be synchronous.`,where:n,fix:"Await preparation before frame()/frameLoop(); keep the frame callback synchronous."})}function aa(){return new w({code:"VGPU-FRAME-REENTRANT",message:"Nested frame(gpu) is invalid. Fix: queue work for the next frame.",where:"frame"})}function ra(n){return new w({code:"VGPU-FRAME-CANCELED",message:"the frame was canceled; its command encoder was dropped and nothing more can be encoded or submitted on it.",fix:"Open a new frame(gpu) for further work; cancel() is the last operation on a frame.",where:n})}function Hn(n){return new w({code:"VGPU-FRAME-PASS-ACTIVE",message:"the frame cannot be canceled while a pass callback is active.",fix:"Return from the frame.pass(...) callback first, then call frame.cancel(); this keeps pass descriptor resources alive until the pass is closed.",where:n})}function ia(n){return new w({code:"VGPU-FRAME-SUBMITTED",message:"the frame was already submitted; submitted GPU work cannot be canceled.",fix:"Call cancel() only on a frame you decided not to submit; the frame you did submit needs no cleanup.",where:n})}function Me(n,e,t){return new w({code:"VGPU-R1-BINDING-INCOMPATIBLE-RESOURCE",message:`binding \`${n.name}\` @group(${n.group}) @binding(${n.binding}) needs ${e}.`,fix:t,where:"set"})}function te(n,e,t){return new w({code:"VGPU-RING1-UNSUPPORTED",message:e,fix:t,where:n})}function zs(n,e){return new w({code:"VGPU-SET-VALUE-INVALID",message:`Invalid WGSL value at '${n.path}': ${e}.`,fix:"Pass the exact reflected structure, vector, matrix, and array shapes; use integral in-range values for i32/u32.",where:"set",detail:n})}function kr(){return new w({code:"VGPU-SHADER-SOURCE-UNPREPARED",message:"The renderer requires a prepared ShaderSource v2, but received raw WGSL or a v1 artifact.",fix:"Use a compatible @vgpu/wgsl loader, rebuild shader assets, or call prepareShader() from @vgpu/wgsl/prepare.",where:"shader source"})}function Ss(n,e){return new w({code:"VGPU-SHADER-SOURCE-VERSION",message:`ShaderSource version ${n} is unsupported; this runtime supports version 2${e?` (producer: ${e})`:""}.`,fix:"Align the shader producer and vgpu runtime versions, then regenerate the artifact.",where:"shader source",detail:{actual:n,expected:2,reason:e?`producer: ${e}`:void 0}})}function ln(n,e){return new w({code:"VGPU-SHADER-SOURCE-INVALID",message:`Invalid ShaderSource field '${n}': ${e}.`,fix:"Regenerate the shader artifact with a compatible @vgpu/wgsl producer.",where:"shader source",detail:{path:n,reason:e}})}function _s(n){return new w({code:"VGPU-R1-STORAGE-ALIASING",message:"`src` and writable `dst` alias. Fix: alternate them with pingPongStorage(gpu).",where:n})}function pd(n,e){switch(e.kind){case"sampler":return`${n}.set({${e.name}:sampler(gpu)})`;case"texture":return`${n}.set({${e.name}:scene.color})`;case"buffer":return e.addressSpace==="uniform"?`${n}.set({${e.name}:{ /* values */ }})`:`${n}.set({${e.name}:buffer})`;default:return`${n}.set({${e.name}:resource})`}}function Y(n,e){n.assertUsable(e)}function Ns(n){try{return Y(n,"Device"),!0}catch{return!1}}function yt(n,e,t){n.assertUsable(e,t)}function dn(n){try{return n.gpu.queue.onSubmittedWorkDone?.()??Promise.resolve()}catch(e){return Promise.reject(e)}}var Ms=["scheduler","resource","service"];function xn(n){return{name:n}}var Es=new WeakMap;function $s(n){let e=Es.get(n);if(!e)throw new w({code:"VGPU-GPU-FOREIGN",message:"This object was not created by init(); it has no vgpu kernel.",fix:"Pass the gpu returned by init() from vgpu, vgpu/node or vgpu/mock.",where:"gpu"});return e}var br=class{device;#e=new Map;#n=new Map(Ms.map(e=>[e,new Set]));#t=new Set;#a=new Set;#s=new Set;#r=new Set;#o;#d;lost;#i=!1;#l;constructor(e){this.device=e;let t;this.lost=new Promise(a=>{t=a}),this.#d=t,this.#o=gd(e,a=>{if(this.#i||this.#l)return;this.#l=a;let r=[...this.#r];this.#r.clear();for(let i of r)try{i()}catch{}this.#d(a)})}get disposed(){return this.#i}service(e,t){let a=this.#e.get(e);if(a!==void 0)return a;let r=t(this);return this.#e.set(e,r),r}peekService(e){return this.#e.get(e)}own(e,t){let a=this.#n.get(e);return a.add(t),()=>{a.delete(t)}}stopOnLoss(e){return this.#l||this.#i?(e(),()=>{}):(this.#r.add(e),()=>{this.#r.delete(e)})}addErrorListener(e){return this.#t.add(e),()=>{this.#t.delete(e)}}reportError(e){if(this.#i)return Promise.resolve();let t=Promise.resolve().then(()=>{let a=[...this.#t];if(!a.length){console.error(e);return}for(let r of a)try{r(e)}catch(i){console.error(i)}});return this.trackDelivery(t)}trackDelivery(e){let t=Promise.resolve(e).then(()=>{},a=>{console.error(a)});return this.#a.add(t),t.finally(()=>this.#a.delete(t)),t}registerSettledSource(e){return this.#s.add(e),()=>{this.#s.delete(e)}}async settled(){let e=!this.#i&&Ns(this.device)?dn(this.device):void 0,t=[...this.#s],a=[...this.#a,...t.flatMap(r=>{try{return r()}catch(i){return[Promise.reject(i)]}})];e&&a.push(e),await Promise.allSettled(a)}dispose(){if(!this.#i){this.#i=!0,this.#o();for(let e of Ms){let t=this.#n.get(e);for(let a of[...t])a();t.clear()}this.#e.clear(),this.#s.clear(),this.#r.clear(),this.#t.clear(),this.device.dispose()}}};function yd(n){let e=new br(n),t={device:n,gpu:n.gpu,lost:e.lost,get disposed(){return e.disposed},onError:a=>e.addErrorListener(a),settled:()=>e.settled(),dispose:()=>{e.dispose()}};return Es.set(t,e),t}function gd(n,e){return n.onObservedLoss(e)}async function xr(n,e={},t){return yd(await hd(n,e,t))}async function hd(n,e,t){if(e.adapter||t)return(e.adapter??t()).requestDevice(e);if(n==="browser")return vd(e);throw te("init",`init(${n}) requires adapterFactory.`)}async function vd(n){let t=await globalThis.navigator.gpu?.requestAdapter({powerPreference:n.powerPreference});if(!t)throw te("init","navigator.gpu.requestAdapter() returned null.");tr(t.features,n.requiredFeatures);let a=await t.requestDevice({requiredFeatures:n.requiredFeatures,requiredLimits:n.requiredLimits});return new dt(a,t.info??null)}var wr=Symbol("vgpu.bindingResource");function sa(n){return typeof(typeof n=="object"&&n!==null?n[wr]:void 0)=="function"?n:void 0}var zr=Symbol("vgpu.surfaceTarget");function Ps(n){return typeof n=="object"&&n!==null&&n[zr]===!0}var Sr=Symbol("vgpu.targetSignature");function oa(n){let e=typeof n=="object"&&n!==null?n[Sr]:void 0;return typeof e=="function"?e.call(n):void 0}var gt=Symbol("vgpu.geometry.layoutResolver"),_r=Symbol("vgpu.geometry.liveness");function As(n){return typeof(typeof n=="object"&&n!==null?n[_r]:void 0)=="function"?n:void 0}function ke(n,e){let t=$s(n);if(t.disposed)throw kd(e);return Y(t.device,e),t}function kd(n){return new w({code:"VGPU-GPU-DISPOSED",message:`${n}() ran after gpu.dispose(); the device and everything it owned are gone.`,fix:"Create resources before disposing the gpu, or init() a new one.",where:n})}function la(n,e,t,a){let r=n.own("resource",()=>t(e));return a?.(r),e}var Is=new WeakMap;function Ts(){let n=new WeakMap,e={records:new Map,dependencies:new Map,markerRefs:new Map,markerFinalizer:new FinalizationRegistry(a=>e.markerRefs.delete(a)),finalizer:new FinalizationRegistry(a=>ht(e,a)),nextRecord:1,nextMarker:1,maintenanceVisits:0,targetedVisits:0,disposed:!1},t={destroyEpoch:0,marker(a,r,i){let s=n.get(a);if(s)return s;t.maintain(),s={dependency:r,destroyed:!1},n.set(a,s);let o=e.nextMarker++,l=new WeakRef(s);e.markerRefs.set(o,l),e.markerFinalizer.register(s,o,l);let c=new WeakRef(t);return s.unsubscribe=bd(i,s,o,l,c),s},register(a,r){if(e.disposed||(t.maintain(),r.length===0))return;let i=e.nextRecord++,s={id:i,target:new WeakRef(a),dependencies:[...new Set(r)],token:{}};xd(e,s);for(let o of s.dependencies){let l=e.dependencies.get(o);l||e.dependencies.set(o,l=new Set),l.add(i)}return e.finalizer.register(a,i,s.token),i},unregister(a){a!==void 0&&ht(e,a)},invalidate(a,r){t.maintain();let i=e.dependencies.get(a);if(i)for(let s of[...i]){e.targetedVisits+=1;let o=e.records.get(s);if(!o)continue;let l=o.target.deref();l&&r&&!r(l)||(l&&l.invalidateLifetime(s,a),ht(e,s))}},maintain(){if(e.disposed||e.head===void 0)return;let a=e.cursor??e.head;for(let r=0;r<16&&e.head!==void 0;r+=1){let i=e.records.get(a);if(!i){a=e.head;continue}e.maintenanceVisits+=1;let s=i.next??e.head;if(i.target.deref()||ht(e,a),e.head===void 0)break;a=e.records.has(s)?s:e.head}e.cursor=e.head===void 0?void 0:a},dispose(){if(!e.disposed){e.disposed=!0,t.destroyEpoch++;for(let a of e.markerRefs.values())e.markerFinalizer.unregister(a),a.deref()?.unsubscribe?.();e.markerRefs.clear();for(let a of[...e.records.keys()])ht(e,a);e.dependencies.clear(),e.head=void 0,e.cursor=void 0}}};return Is.set(t,e),t}function bd(n,e,t,a,r){return n(()=>{if(e.destroyed)return;e.destroyed=!0;let i=r.deref(),s=i&&Is.get(i);!i||!s||(s.markerFinalizer.unregister(a),s.markerRefs.delete(t),i.destroyEpoch++,i.invalidate(e.dependency))})}function xd(n,e){if(n.head===void 0)e.previous=e.id,e.next=e.id,n.head=e.id,n.cursor=e.id;else{let t=n.records.get(n.head),a=n.records.get(t.previous);e.previous=a.id,e.next=t.id,a.next=e.id,t.previous=e.id}n.records.set(e.id,e)}function ht(n,e){let t=n.records.get(e);if(t){n.finalizer.unregister(t.token);for(let a of t.dependencies){let r=n.dependencies.get(a);r?.delete(e),r?.size===0&&n.dependencies.delete(a)}if(t.next===e)n.head=void 0,n.cursor=void 0;else{let a=n.records.get(t.previous),r=n.records.get(t.next);a&&(a.next=t.next),r&&(r.previous=t.previous),n.head===e&&(n.head=t.next),n.cursor===e&&(n.cursor=t.next)}n.records.delete(e)}}var fa="uniform-page",wd=64,zd=16,ca=class{cache;shard;group;layout;key;capture;bindGroup;record;used=++Mr;constructor(e,t,a,r,i,s,o){this.cache=e,this.shard=t,this.group=a,this.layout=r,this.key=i,this.capture=s,this.bindGroup=o}invalidateLifetime(){da(this.cache,this)}},Sd=new WeakMap,Mr=0;function Os(){return Mr}function Kn(){let n={lifetime:Ts(),shards:new WeakMap,disposed:!1},e={lifetime:n.lifetime,getOrCreate(t,a,r,i,s,o,l=Er(i)){let c=n.shards.get(t);c||(c={groups:new Map,lru:new Map,captures:new Map},n.shards.set(t,c));let d=c.groups.get(a);d||c.groups.set(a,d=new Map);let p=d.get(r);p||d.set(r,p=new Map);let m=p.get(l);if(m)return m.used=++Mr,m.bindGroup;let f=i.some(({key:S})=>Nd(S)),v=new ca(n,new WeakRef(c),a,r,l,f,o());if(p.set(l,v),c.lru.set(v,!0),v.record=n.lifetime.register(v,s.map(Nr)),f){let S=c.captures.get(a);S||c.captures.set(a,S=new Map),S.set(v,!0),S.size>zd&&da(n,Ls(S))}return c.lru.size>wd&&da(n,Ls(c.lru)),v.bindGroup},marker(t,a,r){return n.lifetime.marker(t,Nr(a),r)},evictIdentity(t,a){n.lifetime.invalidate(Nr(t),a===void 0?void 0:r=>!(r instanceof ca)||r.used<=a)},clearOwner(t,a){n.lifetime.maintain();let r=n.shards.get(t);if(r){for(let i of[...r.lru.keys()])(a===void 0||i.group===a)&&da(n,i);a===void 0&&n.shards.delete(t)}},dispose(){n.disposed||(n.disposed=!0,n.shards=new WeakMap,n.lifetime.dispose())}};return Sd.set(e,n),e}var Rs=new WeakMap,_d=0;function On(n){if(typeof n=="string"||typeof n=="number")return`${typeof n}:${String(n)}`;let e=Rs.get(n);return e===void 0&&(e=`${n.kind}:${n.id}`,"offset"in n&&(e+=`@${n.offset}+${n.size}`),Rs.set(n,e)),e}function Nr(n){return typeof n=="string"||typeof n=="number"?`${typeof n}:${String(n)}`:`${n.kind}:${n.id}`}function Ls(n){let e;for(let t of n.keys())(!e||t.used<e.used)&&(e=t);return e}function Er(n){_d++;let e=!0;for(let r=1;r<n.length;r++)n[r-1].binding>n[r].binding&&(e=!1);let t=e?n:[...n].sort((r,i)=>r.binding-i.binding),a="";for(let{binding:r,key:i}of t){let s=On(i);a+=`${r}:${s.length}:${s}`}return a}function Nd(n){return typeof n=="object"&&n.kind===fa}function da(n,e){n.lifetime.unregister(e.record),e.record=void 0;let t=e.shard.deref();if(!t)return;let a=t.groups.get(e.group),r=a?.get(e.layout);if(r?.get(e.key)!==e)return;r.delete(e.key),t.lru.delete(e);let i=e.capture?t.captures.get(e.group):void 0;i?.delete(e),i?.size===0&&t.captures.delete(e.group),r.size===0&&a.delete(e.layout),a?.size===0&&t.groups.delete(e.group)}function gn(n,e,t){let a=n[e];if(!a)throw new w({code:"VGPU-REFLECT-ENTRY-METADATA-MISSING",message:`Entry point '${n.name}' has no reflected ${e}.`,fix:"Pass the reflection from reflectSource()/resolveShader().",where:t});return a}var ma=new WeakMap;function Cn(n,e){if(!n.gpu.pushErrorScope||!n.gpu.popErrorScope)return;n.gpu.pushErrorScope("validation");let t=ma.get(n.gpu);t?t.push(e):ma.set(n.gpu,[e])}function Pe(n){let e=ma.get(n.gpu);if(!e?.length||!n.gpu.popErrorScope)return;let t=e.pop();return e.length||ma.delete(n.gpu),{context:t,error:n.gpu.popErrorScope()}}function $r(n){let e=[],t=Pe(n);for(;t;)e.push(t),t=Pe(n);return e}function Cs(n){let e=Pe(n);e&&Pr(e)}function ua(n){for(let e of $r(n))Pr(e)}function _e(n){for(let e of n)Pr(e)}function pa(n,e=[],t={}){return Ed(n,e,t.errorSink??$d)}function Yn(n,e){return{context:n.context,error:Md(n.error,e.error)}}async function Md(n,e){let t=await Promise.allSettled([n,e]);for(let r of t)if(r.status==="fulfilled"&&r.value)return r.value;let a=t.find(r=>r.status==="rejected");if(a?.status==="rejected")throw a.reason;return null}async function Ed(n,e,t){await dn(n);for(let a of e)try{let r=await a.error;r&&await t(an(a.context.label,a.context.group,r))}catch(r){await t(an(a.context.label,a.context.group,r))}}function Pr(n){n.error.catch(()=>{})}function $d(n){console.error(n)}function ya(n,e,t,a){try{e.end()}catch(r){let i=$r(n);_e(t),_e(i),t.length=0;let s=i[0]?.context??a;throw s?an(s.label,s.group,r):r}}var Ir=class{views=new Map;registered=new WeakSet;destroyed=!1;invalidateLifetime(){this.destroyed=!0,this.views.clear()}},Fs=new WeakMap;function ga(n,e,t,a){let r=Pd(n,e);if(r.defaultEquivalent)return{view:n.view,key:r.key};n.view,a.limits;let i=Fs.get(n);if(i||(i=new Ir,Fs.set(n,i)),!i.registered.has(t.lifetime)){let o=t.marker(n,n.resourceIdentity,l=>n.onDestroy(l));t.lifetime.register(i,[o.dependency]),i.registered.add(t.lifetime)}if(i.destroyed)return{view:n.createView(e),key:r.key};let s=i.views.get(r.key)?.deref();return s||(s=n.createView(e),i.views.set(r.key,new WeakRef(s))),{view:s,key:r.key}}function Pd(n,e){let t=e?.dimension??Ar(n),a=e?.baseMipLevel??0,r=e?.mipLevelCount??n.mipLevelCount-a,i=e?.baseArrayLayer??0,s=e?.arrayLayerCount??qs(n,t,i),o=e?.aspect??"all",l=e?.usage===void 0||e.usage===0?n.gpu.usage:e.usage,c=e?.swizzle??"rgba",p={format:e?.format??"@default",dimension:t,aspect:o,baseMipLevel:a,mipLevelCount:r,baseArrayLayer:i,arrayLayerCount:s,usage:l,swizzle:c},m={format:"@default",dimension:Ar(n),aspect:"all",baseMipLevel:0,mipLevelCount:n.mipLevelCount,baseArrayLayer:0,arrayLayerCount:qs(n,Ar(n),0),usage:n.gpu.usage,swizzle:"rgba"};return{key:JSON.stringify(p),defaultEquivalent:JSON.stringify(p)===JSON.stringify(m)}}function Ar(n){return n.kind==="2d-array"?"2d-array":n.kind}function qs(n,e,t){return e==="2d-array"||e==="cube"||e==="cube-array"?n.layers-t:1}var Ad=1,Ds=new WeakMap;function Vs(n){return n===null||typeof n!="object"||ArrayBuffer.isView(n)||n instanceof ArrayBuffer||Array.isArray(n)?!0:n instanceof Se||n instanceof $e||sa(n)||bt(n)||kt(n)?!1:!js(n)}function ha(n){return typeof n!="object"||n===null||Array.isArray(n)||ArrayBuffer.isView(n)||n instanceof ArrayBuffer||n instanceof Se||n instanceof $e||sa(n)||bt(n)||kt(n)?!1:!js(n)}function Rr(n,e,t){va(n,e,t.sourceHint);try{return Id(n,e,t)}catch(a){let r=a?.code;if(r==="VGPU-CORE-TEXTURE-DESTROYED"||r==="VGPU-BUFFER-DISPOSED"){let i=r==="VGPU-BUFFER-DISPOSED"?Bd(e):e instanceof $e?e.label:ka(e)?.color.label;throw ct(t.sourceHint,n,i)}throw a}}function Id(n,e,t){switch(va(n,e,t.sourceHint),n.bindingLayout?.kind){case"buffer":return Td(n,e,t);case"texture":return Od(n,e,t);case"sampler":return Dd(n,e);case"storageTexture":return Cd(n,e,t);case"externalTexture":throw Me(n,"external texture","Pass a compatible GPUExternalTexture.");default:throw Me(n,"reflected resource","Fix shader reflection bindingLayout.")}}function va(n,e,t){if(Ps(e))throw Xi(t,n)}function Td(n,e,t){let a=sa(e);if(a)return vt(n,a[wr](n,t.sourceHint),t);if(e instanceof Se)return yt(e,`${t.sourceHint}.set`),vt(n,{resourceLabel:e.options.label??e.gpu.label,resource:{buffer:e.gpu},identity:e.resourceIdentity,tracked:[Xn(e,e.resourceIdentity)]},t);if(Vd(e))return yt(e.buffer,`${t.sourceHint}.set`),vt(n,{resourceLabel:e.buffer.options.label??e.buffer.gpu.label,resource:{buffer:e.gpu,offset:0,size:e.size},identity:e.buffer.resourceIdentity,tracked:[Xn(e.buffer,e.buffer.resourceIdentity)]},t);if(kt(e))return vt(n,{resource:e,identity:wn(e.buffer)},t);if(bt(e))return vt(n,{resource:{buffer:e},identity:wn(e)},t);throw Me(n,"buffer",`Pass a compatible Buffer/Uniform: ${n.name}.set({ ${n.name}: gpu.device.createBuffer(...) }).`)}function vt(n,e,t){if(!kt(e.resource))return e;let{buffer:a}=e.resource,r=e.resource.offset===void 0?0:e.resource.offset,i=e.resource.size===void 0?a.size-r:e.resource.size;return Rd(n,a,r,i,t.device.limits,e.tracked!==void 0),{...e,resource:{buffer:a,offset:r,size:i},identity:Ld(a,r,i),underlyingBuffer:a}}function Rd(n,e,t,a,r,i){let s=n.bindingLayout?.kind==="buffer"?n.bindingLayout.buffer:void 0,o=s?.type==="storage"||s?.type==="read-only-storage",l=o?"storage":"uniform",c=globalThis.GPUBufferUsage?.[o?"STORAGE":"UNIFORM"]??(o?128:64),d=o?r.minStorageBufferOffsetAlignment:r.minUniformBufferOffsetAlignment,p=o?r.maxStorageBufferBindingSize:r.maxUniformBufferBindingSize,m=Math.max(s?.minBindingSize??0,n.layout?.size??0),f=`Create the buffer with ${l} usage and use a safe integer offset aligned to ${d} bytes plus a positive size from ${Math.max(1,m)} to ${p} bytes within buffer.size.`,v=S=>{throw Me(n,`a valid ${l} buffer range (${S})`,f)};if((e.usage&c)===0){let S=i?`Create with usage: ['${l}','copy_dst'].`:f;throw Me(n,`a valid ${l} buffer range (buffer usage is missing ${l})`,S)}(!Number.isFinite(t)||!Number.isSafeInteger(t)||t<0)&&v("offset must be a non-negative safe integer"),(!Number.isFinite(a)||!Number.isSafeInteger(a)||a<=0)&&v("size must be a positive safe integer"),t>e.size&&v("offset exceeds buffer.size"),a>e.size-t&&v("offset + size exceeds buffer.size"),t%d!==0&&v(`offset must be aligned to ${d} bytes`),a<m&&v(`size is below the reflected minimum of ${m} bytes`),a>p&&v(`size exceeds the granted maximum of ${p} bytes`),o&&a%4!==0&&v("storage size must be a multiple of 4 bytes")}function Ld(n,e,t){return`buffer-range:${JSON.stringify([On(wn(n)),e,t])}`}function Od(n,e,t){let a=n.bindingLayout?.kind==="texture"&&n.bindingLayout.texture.sampleType==="depth",r=ka(e);if(r){if(a&&!r.depth)throw Me(n,"a target with a depth attachment",`Create it with target(gpu, { size, depth: true }) or bind a Texture: set({ ${n.name}: scene.depth }).`);let i=a?r.depth:r.color;Us(n,i,t);let s=ga(i,Bs(i),t.cache,t.device);return{resourceLabel:i.label,resource:s.view,identity:i.resourceIdentity,cacheIdentity:Tr(i.resourceIdentity,s.key),tracked:[Xn(r,r.resourceIdentity),Xn(i,i.resourceIdentity)],followedTarget:{target:r,depth:a}}}if(e instanceof $e){Ud(n,e.usage),Us(n,e,t);let i=ga(e,Bs(e),t.cache,t.device);return{resourceLabel:e.label,resource:i.view,identity:e.resourceIdentity,cacheIdentity:Tr(e.resourceIdentity,i.key),tracked:[Xn(e,e.resourceIdentity)]}}if(Lr(e))return{resource:e.createView(),identity:e.resourceIdentity??wn(e)};if(typeof e=="object"&&e!==null)return{resource:e,identity:wn(e)};throw Me(n,"texture/target",`Pass a Texture or Target: ${n.name}.set({ ${n.name}: scene.color }) or set({ ${n.name}: scene }).`)}function Cd(n,e,t){let a=n.bindingLayout?.kind==="storageTexture"?n.bindingLayout.storageTexture:void 0,r={format:a?.format,viewDimension:a?.viewDimension??"2d"},i=`texture(gpu, { kind: "${r.viewDimension}", size${r.viewDimension==="2d-array"?", layers":""}, format: "${r.format??"rgba8unorm"}", usage: ["storage_binding"] })`;if(ka(e))throw Me(n,"a storage texture, not a Target",`Render targets are not storage textures. Create one with ${i} and set({ ${n.name}: texture }).`);if(e instanceof $e){Fd(n,e,r,i);let s=ga(e,Gs(r.viewDimension),t.cache,t.device);return{resourceLabel:e.label,resource:s.view,identity:e.resourceIdentity,cacheIdentity:Tr(e.resourceIdentity,s.key),tracked:[Xn(e,e.resourceIdentity)]}}if(Lr(e))return{resource:e.createView(Gs(r.viewDimension)),identity:e.resourceIdentity??wn(e)};if(typeof e=="object"&&e!==null)return{resource:e,identity:wn(e)};throw Me(n,"a storage texture",`Pass a Texture from ${i}: set({ ${n.name}: texture }).`)}function Fd(n,e,t,a){let r=e.label??"texture";if(!e.usage.includes("storage_binding"))throw Me(n,"a texture with storage_binding usage",`Create it with ${a}; include texture_binding too if you also sample it.`);if(t.format&&e.format!==t.format)throw Me(n,`format ${t.format}`,`Texture '${r}' is ${e.format}. Create it with ${a} or declare texture_storage_${t.viewDimension.replace("-","_")}<${e.format}, ...> in WGSL.`);let i=qd(t.viewDimension);if(i&&e.dimension!==i)throw Me(n,`dimension "${i}"`,`Texture '${r}' has kind "${e.kind}". Create it with ${a}.`)}function Gs(n){return{dimension:n,baseMipLevel:0,mipLevelCount:1}}function qd(n){switch(n){case"1d":return"1d";case"2d":case"2d-array":return"2d";case"3d":return"3d";default:return}}function Dd(n,e){if(Gd(e))return{resource:e,identity:wn(e)};throw Me(n,"sampler",`Use the cached sampler: set({ ${n.name}: sampler(gpu) }).`)}function Gd(n){return typeof n!="object"||n===null||n instanceof Se||n instanceof $e?!1:!bt(n)&&!kt(n)&&!Lr(n)&&!ka(n)}function Ud(n,e){if(!e.includes("texture_binding")&&!e.includes("render_attachment"))throw Me(n,"sampled texture","Use texture_binding usage or a sampleable Target.")}function Us(n,e,t){if(!(!t.filterableTexture||t.float32Filterable)&&(e.format==="r32float"||e.format==="rg32float"||e.format==="rgba32float"))throw Qi(t.sourceHint,n,e.format,e.label??"texture",t.pairedSampler)}function Bs(n){return n.format.includes("stencil")?{aspect:"depth-only"}:void 0}function Xn(n,e){return{resource:n,identity:e,subscribe:t=>n.onDestroy(t)}}function Bd(n){try{let e=n instanceof Se?n:typeof n=="object"&&n!==null&&"buffer"in n?n.buffer:void 0;return e instanceof Se?e.options.label??e.gpu.label:void 0}catch{return}}function ka(n){if(typeof n!="object"||n===null)return;let e=n;if(!(!e.resourceIdentity||!e.color||typeof e.onDestroy!="function"))return e}function js(n){let e=n;return"gpu"in e||"bindGroup"in e||"createView"in e||"resourceIdentity"in e}function wn(n){if(typeof n!="object"||n===null)return`value:${String(n)}`;let e=Ds.get(n);return e||(e={kind:"external",id:Ad++},Ds.set(n,e)),e}function Tr(n,e){return`texture-view:${JSON.stringify([On(n),e])}`}function Vd(n){return typeof n=="object"&&n!==null&&"gpu"in n&&"size"in n&&"buffer"in n&&n.buffer instanceof Se}function Lr(n){return typeof n=="object"&&n!==null&&typeof n.createView=="function"}function kt(n){return typeof n=="object"&&n!==null&&"buffer"in n&&bt(n.buffer)}function bt(n){if(typeof n!="object"||n===null)return!1;let e=n;return Number.isSafeInteger(e.size)&&e.size>=0&&typeof e.usage=="number"&&typeof e.destroy=="function"&&typeof e.mapAsync=="function"&&typeof e.getMappedRange=="function"&&typeof e.unmap=="function"}function Ws(n,e){let t=n instanceof Uint8Array?n:new Uint8Array(n),a=e instanceof Uint8Array?e:new Uint8Array(e);if(t.byteLength!==a.byteLength)return!1;for(let r=0;r<t.byteLength;r++)if(t[r]!==a[r])return!1;return!0}function Ks(n,e){jd(n),Cr(n,e,"$",0,n.size);let t=new ArrayBuffer(n.size);return Or(new DataView(t),n,0,e),t}function jd(n){if(n.size===void 0)throw te("set",`No se puede inferir byteLength para layout runtime-sized '${n.name}'.`)}function Or(n,e,t,a){if(e.members)return Wd(n,e.members,t,a);Hd(n,e,t,a)}function Wd(n,e,t,a){let r=a;for(let i of e)Or(n,i.layout,t+i.offset,r?.[i.name])}function Hd(n,e,t,a){switch(e.type.kind){case"scalar":return za(n,t,e.type.name,a);case"atomic":return Kd(n,t,e.type,a);case"vector":return Yd(n,t,e.type,a);case"matrix":return Xd(n,e,t,a);case"array":return Jd(n,e,t,a);default:throw te("set",`No hay writer para layout ${e.type.kind}.`)}}function za(n,e,t,a){t==="f32"?n.setFloat32(e,a,!0):t==="i32"?n.setInt32(e,a,!0):t==="u32"||t==="bool"?n.setUint32(e,t==="bool"?a?1:0:a,!0):n.setUint16(e,rc(a),!0)}function Kd(n,e,t,a){za(n,e,Fn(t.element),a)}function Yd(n,e,t,a){let r=a,i=xt(t.element);for(let s=0;s<t.width;s++)za(n,e+s*i,Fn(t.element),r?.[s]??0)}function Xd(n,e,t,a){let r=e.type,i=a,s=xt(r.element),o=e.stride??16;for(let l=0;l<r.columns;l++)for(let c=0;c<r.rows;c++)za(n,t+l*o+c*s,Fn(r.element),i?.[l*r.rows+c]??0)}function Jd(n,e,t,a){let r=a,i=e.stride??e.element?.size??0;if(!e.element)throw te("set","Array layout sin element layout.");for(let s=0;s<r.length;s++)Or(n,e.element,t+s*i,r[s])}function Cr(n,e,t,a,r){if(n.members){Qd(n.members,e,t,a,r);return}switch(n.type.kind){case"scalar":ba(n.type.name,e,t),xa(t,a,xt(n.type),r);return;case"atomic":ba(Fn(n.type.element),e,t),xa(t,a,4,r);return;case"vector":Zd(n.type,e,t,a,r);return;case"matrix":ec(n,e,t,a,r);return;case"array":nc(n,e,t,a,r);return;default:throw te("set",`No hay validator para layout ${n.type.kind}.`)}}function Qd(n,e,t,a,r){ac(e)||Te("type",t,"an object",wa(e));let i=new Set(n.map(o=>o.name)),s=Object.keys(e).find(o=>!i.has(o));s!==void 0&&Te("unknown-field",`${t}.${s}`,"a declared field",s);for(let o of n){let l=`${t}.${o.name}`;Object.hasOwn(e,o.name)||Te("missing-field",l,"a required field","missing"),Cr(o.layout,e[o.name],l,a+o.offset,r)}}function Zd(n,e,t,a,r){let i=Ys(e,t,n.width),s=Fn(n.element),o=xt(n.element);for(let l=0;l<n.width;l++)ba(s,i[l],`${t}[${l}]`),xa(`${t}[${l}]`,a+l*o,o,r)}function ec(n,e,t,a,r){let i=n.type,s=i.columns*i.rows,o=Ys(e,t,s),l=Fn(i.element),c=xt(i.element),d=n.stride;if(d===void 0)throw te("set",`Matrix layout '${n.name}' sin stride.`);for(let p=0;p<i.columns;p++)for(let m=0;m<i.rows;m++){let f=p*i.rows+m,v=`${t}[${p}][${m}]`;ba(l,o[f],v),xa(v,a+p*d+m*c,c,r)}}function nc(n,e,t,a,r){let i=Xs(e,t),s=n.type;s.count!==void 0&&i.length!==s.count&&Te("shape",t,s.count,i.length);let o=n.stride;if(o===void 0||!n.element)throw te("set",`Array layout '${n.name}' sin stride o element layout.`);if(n.runtimeSized){let l=tc(o,i.length,t),c=n.size??r-a;c!==l&&Te("extent",t,l,c)}for(let l=0;l<i.length;l++)Cr(n.element,i[l],`${t}[${l}]`,a+l*o,r)}function ba(n,e,t){if(n==="bool"){typeof e!="boolean"&&Te("type",t,"bool",wa(e),n);return}typeof e!="number"&&Te("type",t,n,wa(e),n),n==="i32"&&(!Number.isInteger(e)||e<-2147483648||e>2147483647)&&Te("integer-range",t,"an integer in [-2147483648, 2147483647]",String(e),n),n==="u32"&&(!Number.isInteger(e)||e<0||e>4294967295)&&Te("integer-range",t,"an integer in [0, 4294967295]",String(e),n)}function Ys(n,e,t){let a=Xs(n,e);return a.length!==t&&Te("shape",e,t,a.length),a}function Xs(n,e){if(Array.isArray(n)||ArrayBuffer.isView(n)&&!(n instanceof DataView)&&"length"in n)return n;Te("type",e,"an array or typed array",wa(n))}function xa(n,e,t,a){(!Number.isSafeInteger(e)||!Number.isSafeInteger(t)||e<0||t<0||e>a-t)&&Te("buffer-range",n,`${t} bytes inside ${a}`,e)}function tc(n,e,t){let a=n*e;return(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(a))&&Te("extent",t,"a safe byte extent",String(a)),a}function Te(n,e,t,a,r){let i=n==="shape"?`expected exactly ${t} values, received ${a}`:n==="missing-field"?"required field is missing":n==="unknown-field"?`field '${a}' is not declared by the layout`:n==="integer-range"?`${a} is outside the exact ${r} range`:n==="extent"?`runtime extent requires ${t} bytes, received ${a}`:n==="buffer-range"?`write at byte ${a} exceeds ${t}`:`expected ${t}, received ${a}`;throw zs(r===void 0?{reason:n,path:e,expected:t,actual:a}:{reason:n,path:e,expected:t,actual:a,type:r},i)}function ac(n){if(typeof n!="object"||n===null||Array.isArray(n)||ArrayBuffer.isView(n))return!1;let e=Object.getPrototypeOf(n);return e===Object.prototype||e===null}function wa(n){return n===null?"null":Array.isArray(n)?"array":ArrayBuffer.isView(n)?n.constructor.name:typeof n}function xt(n){return Fn(n)==="f16"?2:4}function Fn(n){if(n.kind!=="scalar")throw te("set",`Expected scalar, got ${n.kind}`);return n.name}function rc(n){let e=new Float32Array(1),t=new Uint32Array(e.buffer);e[0]=n;let a=t[0],r=a>>16&32768,i=a&8388607,s=a>>23&255;if(s===255)return r|(i?32256:31744);let o=s-127+15;if(o>=31)return r|31744;if(o<=0)return o<-10?r:r|Hs(i|8388608,14-o);let l=Hs(i,13);if(l===1024){let c=o+1;return c>=31?r|31744:r|c<<10}return r|o<<10|l}function Hs(n,e){let t=n>>>e,a=(1<<e)-1,r=n&a,i=1<<e-1;return r>i||r===i&&(t&1)===1?t+1:t}function wt(n,e){let t=n.gpu,a=typeof t.pushErrorScope=="function"&&typeof t.popErrorScope=="function";a&&t.pushErrorScope("validation");let r=a,i=()=>{if(!r)return Promise.resolve(null);r=!1;try{return t.popErrorScope().then(s=>s,s=>s)}catch(s){return Promise.resolve(s)}};try{return{value:e(),error:i()}}catch(s){throw i(),s}}var Fr=new WeakMap;function zt(n,e,t=[]){let a;try{a=wt(n,e)}catch(s){throw s instanceof w?s:Ln("pipeline.setup",s)}let{value:r,error:i}=a;return Fr.set(r,{error:Promise.all([Sa(t),i]).then(s=>s.find(Boolean)??null),claimed:!1}),r}function Sa(n){return Promise.all(n.map(e=>{let t=Fr.get(e);return t&&(t.claimed=!0),t?.error})).then(e=>e.find(Boolean)??null)}async function Js(n,e,t){let a=Fr.get(n),r=await a?.error;r&&!a?.claimed&&await t(Ln(e,r))}function Ue(n,e,t,a,r){try{let{value:i,error:s}=wt(n,a);return e.push({error:s,where:t,origin:r}),i}catch(i){throw i instanceof w?i:_a(t,i)}}function _a(n,e){return new w({code:"VGPU-COMPUTE-VALIDATION",message:"WebGPU compute operation failed validation.",where:n,cause:e,fix:"Check pipeline compilation, resource compatibility, dispatch counts, and device limits."})}async function Na(n,e){let t=await Promise.all(n.map(r=>r.origin?.())),a=!1;for(let[r,i]of n.entries()){let s=await i.error;if(t[r]){a=!0;continue}s&&(!a||i.origin)&&(await e(_a(i.where,s)),a=!0)}}var Qs=new WeakMap;function Ma(n,e){let t=new Map,a=new Set,r=new Set,i=new Set(n.filter(o=>o.bindingLayout?.kind==="texture"&&o.bindingLayout.texture.sampleType==="depth").map(o=>`${o.group}:${o.binding}`));for(let o of e){let l=o.stage==="vertex"?1:o.stage==="fragment"?2:4;for(let c of gn(o,"bindings","visibility")){let d=`${c.group}:${c.binding}`;t.set(d,(t.get(d)??0)|l)}for(let c of gn(o,"samplingPairs","visibility")){if(c.mode!=="filtering")continue;let d=`${c.texture.group}:${c.texture.binding}`;i.has(d)?r.add(`${c.sampler.group}:${c.sampler.binding}`):a.add(d)}}let s=o=>t.get(`${o.group}:${o.binding}`)??0;return Object.defineProperty(s,"filterable",{value:a}),Object.defineProperty(s,"nonFilteringSamplers",{value:r}),s}function Ea(n,e,t=Dr){return n.flatMap(a=>{if(a.group!==e)return[];let r=t(a),i=`${a.group}:${a.binding}`;return r===0?[]:[{binding:a.binding,visibility:r,...sc(a,t.filterable?.has(i)??!1,t.nonFilteringSamplers?.has(i)??!1)}]})}function St(n,e,t,a=Dr){let r=new Map,i=t.bindings.filter(o=>a(o)!==0).map(o=>o.group),s=Math.max(-1,...i);for(let o=0;o<=s;o++)r.set(o,ic(n,e,t,o,a));return r}function ic(n,e,t,a,r=Dr){return qr(n,`${e}.group${a}.bgl`,Ea(t.bindings,a,r))}function qr(n,e,t){let a=Qs.get(n.gpu);a||(a=new Map,Qs.set(n.gpu,a));let r=JSON.stringify(t),i=a.get(r);if(i)return i;let s=or(zt(n,()=>n.gpu.createBindGroupLayout({label:e,entries:t})),{entries:t});return a.set(r,s),s}function sc(n,e,t){let a=n.bindingLayout;if(!a)throw te("bindGroupLayout",`Binding '${n.name}' does not have a reflected bindingLayout.`);return e&&a.kind==="texture"&&a.texture.sampleType==="unfilterable-float"&&!a.texture.multisampled?{texture:{...a.texture,sampleType:"float"}}:t&&a.kind==="sampler"&&a.sampler.type==="filtering"?{sampler:{type:"non-filtering"}}:oc(a)}function oc(n){switch(n.kind){case"buffer":return{buffer:{...n.buffer}};case"sampler":return{sampler:{...n.sampler}};case"texture":return{texture:{...n.texture}};case"storageTexture":return{storageTexture:{...n.storageTexture}};case"externalTexture":return{externalTexture:{}}}}function Dr(n){let e=globalThis.GPUShaderStage,t=e?.VERTEX??1,a=e?.FRAGMENT??2,r=e?.COMPUTE??4;return n.kind==="buffer"?t|a|r:a|r}var Zs=Object.freeze([]),eo=new WeakMap,Gr=Symbol("no cleanup failure");function $a(n){let e=n,t=n.label,a=n.disposedError,r=dc(n.reflection),i=[...n.bindGroupLayouts.keys()].sort((g,x)=>g-x),s=new Map,o={},l=new Map,c={fullVerifications:0,groupPlanBuilds:0},d=-1,p=[],m=new Map;T();function f(){d=-1,m.clear()}function v(g){if(!e)throw a(g);return e}function S(g){v("set");let x=[];for(let[N,D]of Object.entries(g))x.push(...$(N,D));return x}function E(g){return l.get(g.info.group)?.active.has(g.info.binding)??!1}function T(){let g=v("layout");for(let[x,N]of g.bindGroupLayouts){let D=l.get(x);if(D?.layout===N)continue;D&&(g.cache.clearOwner(o,x),f());let de=new Set(Tn(N)?.entries.map(ve=>ve.binding)??[]),ne=g.reflection.bindings.filter(ve=>ve.group===x&&de.has(ve.binding));l.set(x,{layout:N,active:de,bindings:ne})}}function $(g,x){let N=r.get(g);if(N)return P(N,g,x);let D=cc(g,r,t);if(!D)throw te(`${t}.set`,`Binding '${g}' does not exist in '${t}'.`);return y(D,g,x)}function P(g,x,N){va(g.info,N,t),ye(g.info.group);let D=no(g.info,N);to(g,x,D);let de=_t(g.identity);return D==="lib"?k(g,pc(g.libValue,N)):I(g,N),g.ownership??=D,E(g)?io(g,de):[]}function y(g,x,N){ye(g.info.group);let D=no(g.info,N);if(to(g,x,D),fc(g,x,D),D!=="lib")throw te(`${t}.set`,`Member '${x}' needs a JS value; set resource '${g.info.name}' instead.`);let de=_t(g.identity),ne=g.libValue??Ur(me(g));return k(g,{...yc(ne),[x]:N}),g.ownership??=D,g.memberOwnership.set(x,D),E(g)?io(g,de):[]}function k(g,x){let N=me(g),D=Ks(N,x);g.libValue=x,g.buffer||fe(g,N.size),(!g.bytes||!Ws(g.bytes,D))&&(g.bytes=D,g.revision=(g.revision??0)+1,g.dirtyUniform=!0),(g.liveUniform||g.info.addressSpace!=="uniform")&&(g.dirtyUniform=!0,_(g,!1))}function _(g,x){g.prepareUniform?.(x),g.dirtyUniform&&(g.buffer.write(g.bytes,0),g.dirtyUniform=!1),x&&(g.liveUniform=!0)}function L(g){let x=v("set"),N=Tn(x.bindGroupLayouts.get(g.group))?.entries.find(ne=>ne.binding===g.binding),D=x.reflection.entryPoints.flatMap(ne=>gn(ne,"samplingPairs",t)).find(ne=>ne.mode==="filtering"&&ne.texture.group===g.group&&ne.texture.binding===g.binding),de=D&&x.reflection.bindings.find(ne=>ne.group===D.sampler.group&&ne.binding===D.sampler.binding);return{device:x.device,cache:x.cache,sourceHint:t,filterableTexture:N?.texture?.sampleType==="float",float32Filterable:x.device.features.has("float32-filterable"),pairedSampler:de}}function I(g,x){let N=Rr(g.info,x,L(g.info));O(g,x,N)}function O(g,x,N){let D=v("set");f(),g.resource=N.resource,g.uniformValue=N.uniformValue,g.prepareUniform=N.prepareUniform,g.identity=N.identity,g.cacheIdentity=N.cacheIdentity,g.resourceLabel=N.resourceLabel,g.sourceValue=x,g.followedTarget=N.followedTarget,g.markers=N.tracked?.map(({resource:de,identity:ne,subscribe:ve})=>D.cache.marker(de,ne,ve)),g.dependencies=N.tracked?.map(({identity:de})=>de)??[],g.underlyingBuffer=N.underlyingBuffer}function W(g,x,N){ie(g),mc(t,g,x,N);let D=s.has(g)?`claimed-group:${g}`:void 0;return s.set(g,x),f(),D}function C(g){let x=g.followedTarget;if(!x)return;if(g.markers?.[0]?.destroyed)throw ct(t,g.info,g.resourceLabel);let N=x.depth?x.target.depth:x.target.color;!N||On(N.resourceIdentity)===_t(g.identity)||O(g,x.target,Rr(g.info,x.target,L(g.info)))}function F(){v("bindingState");let g=[];for(let x of r.values())if(!(!E(x)||s.has(x.info.group)||!x.resource)&&(C(x),x.followedTarget&&g.push(x),x.markers?.some(N=>N.destroyed)))throw ct(t,x.info,x.resourceLabel);return g}function X(){let g=v("preflight").cache.lifetime.destroyEpoch;if(d===g){for(let x of p)C(x);if(d===g)return}c.fullVerifications++,p=F();for(let x of r.values())E(x)&&!s.has(x.info.group)&&ee(x.info);d=g}function B(){let g=v("resourceSnapshots");X();let x=[];for(let N of r.values())!E(N)||s.has(N.info.group)||(N.info.addressSpace==="uniform"&&_(N,!0),!(!N.markers?.length&&!N.followedTarget)&&x.push({lifetime:g.cache.lifetime,markers:N.markers??[],group:N.info.group,binding:N.info.binding,bindingName:N.info.name,bindingKind:N.info.kind,capturedIdentity:_t(N.identity),resourceLabel:N.resourceLabel,followedTarget:N.followedTarget}));return x}function ie(g){let N=v("layout").bindGroupLayouts.get(g);if(!N)throw te(`${t}.layout`,`@group(${g}) does not exist in '${t}'.`);return N}function H(g){return v("bindGroups"),X(),i.map(x=>K(x,g))}function K(g,x){let N=v("bindGroups"),D=s.get(g);if(D)return{group:g,bindGroup:D,offsets:Zs,claimValidation:J(D,g)};let de=m.get(g);if(de)return de();c.groupPlanBuilds++;let ne=l.get(g)?.bindings??[],ve=[],We=[],Oe=[],He=!0;for(let Ye of ne){let ae=ee(Ye),Fe=ae.uniformValue?.()??(ae.bytes&&Ye.addressSpace==="uniform"?lc(ae):void 0);He&&=!Fe&&!ae.uniformValue&&!ae.prepareUniform;let Ie=x&&Fe?x.capture(Fe,N.cache):void 0;Ie||_(ae,!1),!Ie&&ae.buffer&&(ae.mayHaveNativeConsumers=!0),ve.push(Ie?.resource??ae.resource),We.push({binding:Ye.binding,key:Ie?.identity??ae.cacheIdentity??ae.identity}),Ie?Oe.push(Ie.identity):ae.dependencies&&Oe.push(...ae.dependencies)}let fn=ie(g),Ce=()=>N.device.gpu.createBindGroup({label:`${t}.group${g}`,layout:fn,entries:ne.map((Ye,ae)=>({binding:Ye.binding,resource:ve[ae]}))}),Ke=Er(We),mn=()=>({group:g,bindGroup:N.cache.getOrCreate(o,g,fn,We,Oe,Ce,Ke),offsets:Zs});return He&&m.set(g,mn),mn()}function J(g,x){return Qt(g)?void 0:{label:t,group:x}}function ee(g){let x=r.get(g.name);if(!x?.resource||!x.identity)throw Zi(t,g);return x}function ye(g){if(s.has(g))throw es(t,g)}function fe(g,x){let N=v("set");f(),g.buffer=N.device.createBuffer({size:x,usage:["uniform","copy_dst"],label:`${t}.${g.info.name}`}),g.resource={buffer:g.buffer.gpu,offset:0,size:x},g.identity=g.buffer.resourceIdentity,g.markers=[N.cache.marker(g.buffer,g.buffer.resourceIdentity,D=>g.buffer.onDestroy(D))],g.dependencies=[g.buffer.resourceIdentity],g.underlyingBuffer=g.buffer.gpu}function me(g){if(g.info.kind!=="buffer"||!g.info.layout?.size)throw te(`${t}.set`,`Binding '${g.info.name}' needs a compatible resource, not JS.`);return g.info.layout}let he={dispose(){let g=e;if(!g)return;e=void 0,eo.set(he,{disposedError:a});let x=Gr;try{g.cache.clearOwner(o)}catch(N){x=N}for(let N of r.values())if(!(!N.buffer||N.mayHaveNativeConsumers))try{N.buffer.destroy()}catch(D){x===Gr&&(x=D)}if(r.clear(),s.clear(),l.clear(),m.clear(),p=[],x!==Gr)throw x},assertUsable:F,preflight:X,refreshLayouts:T,captureResources:B,get groups(){return v("groups"),i},set:S,claimGroup:W,layout:ie,bindGroups:H,bindingState(g){v("bindingState");let x=r.get(g);if(!(!x?.ownership||!x.resource||!x.identity))return x.buffer&&(x.mayHaveNativeConsumers=!0),{info:x.info,ownership:x.ownership,resource:x.resource,identity:x.identity,underlyingBuffer:x.underlyingBuffer}}};return eo.set(he,{cache:n.cache,owner:o,stats:c}),he}function lc(n){let e=n.ownedValue;return e&&e.revision===n.revision?e:n.ownedValue={owner:n.captureToken,revision:n.revision,bytes:new Uint8Array(n.bytes)}}function dc(n){return new Map(n.bindings.map(e=>[e.name,{info:e,memberOwnership:new Map,captureToken:{}}]))}function cc(n,e,t){let a;for(let r of e.values())if(r.info.layout?.members?.some(i=>i.name===n)){if(a)throw te(`${t}.set`,`Binding member '${n}' is ambiguous in '${t}'; set the complete binding.`);a=r}return a}function no(n,e){return n.bindingLayout?.kind==="buffer"&&Vs(e)?"lib":"user"}function to(n,e,t){if(n.ownership&&n.ownership!==t)throw lr(e,n.ownership)}function fc(n,e,t){let a=n.memberOwnership.get(e);if(a&&a!==t)throw lr(e,a)}function mc(n,e,t,a){let r=Qt(t);if(!r)return;let i=Tn(a);if(!i)return;let s=uc(i.entries,r.layout.entries);if(s)throw ns(n,e,s)}function uc(n,e){if(n.length!==e.length)return`expected ${n.length} bindings and received ${e.length}`;let t=ao(n),a=ao(e);for(let[r,i]of t){let s=a.get(r);if(!s)return`missing @binding(${r})`;if(ro(i)!==ro(s))return`@binding(${r}) does not match the reflected layout`}}function ao(n){return new Map(n.map(e=>[e.binding,e]))}function ro(n){return JSON.stringify({binding:n.binding,visibility:n.visibility,buffer:n.buffer,sampler:n.sampler,texture:n.texture,storageTexture:n.storageTexture,externalTexture:n.externalTexture?{}:void 0})}function io(n,e){let t=_t(n.identity);return!t||e===t?[]:[{group:n.info.group,binding:n.info.binding,bindingName:n.info.name,bindingKind:n.info.kind,previousIdentity:e,newIdentity:t}]}function _t(n){return n===void 0?void 0:On(n)}function pc(n,e){return ha(n)&&ha(e)?{...n,...e}:e}function yc(n){return ha(n)?n:{}}function Ur(n){if(n.members)return Object.fromEntries(n.members.map(e=>[e.name,Ur(e.layout)]));switch(n.type.kind){case"scalar":case"atomic":return 0;case"vector":return Array.from({length:n.type.width},()=>0);case"matrix":return Array.from({length:n.type.columns*n.type.rows},()=>0);case"array":{let e=n.element;return n.type.count===void 0||!e?[]:Array.from({length:n.type.count},()=>Ur(e))}default:return}}var gc="rgba8unorm",Jn=Object.freeze([0,0,0,1]);function Qn(n,e){let t=n,a=Array.isArray(n)?n:[t?.r,t?.g,t?.b,t?.a];if(a.length!==4||!a.every(r=>typeof r=="number"&&Number.isFinite(r)))throw xs(e);return Nt(n)}function Nt(n){let e=n;return Array.isArray(n)?[n[0],n[1],n[2],n[3]]:{r:e.r,g:e.g,b:e.b,a:e.a}}function Mt(n){return n.colors??[{format:n.format??gc}]}function Br(n){return n.depth===!0?"depth24plus":n.depth||void 0}function Vr(n){let e=n.msaa;if(e===!0||e===4)return 4;if(e===void 0||e===!1)return 1;let t=vr();throw t.code="VGPU-TARGET-MSAA-INVALID",t.message=`msaa received ${e}; WebGPU 1|4; use true`,t}function jr(n,e){if(!Array.isArray(n?.size)||n.size.length!==2||!Array.from(n.size).every(a=>Number.isSafeInteger(a)&&a>0))throw vr();let t=Br(n);if(t==="stencil8")throw us(t);if(Vr(n)===4)for(let a of Mt(n))hc(a.format,e)}function hc(n,e){if(e.isCompatibilityMode&&n==="rgba16float")throw te("target","Dawn compatibility mode does not support rgba16float+msaa.","Use rgba8unorm for MSAA here, or disable msaa.")}function Pa(n,e,t,a){let r={view:(e??n).createView(),resolveTarget:e?n.createView():void 0,loadOp:a?"load":"clear",storeOp:e?"discard":"store"};return a||(r.clearValue=vc(t)),r}function Aa(n,e,t,a,r){if(r){let s={view:n.createView(),depthReadOnly:!0};return qn(n.format)&&(s.stencilReadOnly=!0),s}let i={view:n.createView(),depthLoadOp:e?"load":"clear",depthStoreOp:n.sampleCount>1?"discard":"store"};return e||(i.depthClearValue=t??1),n.format&&qn(n.format)&&(i.stencilLoadOp=e?"load":"clear",i.stencilStoreOp=n.sampleCount>1?"discard":"store",e||(i.stencilClearValue=a??0)),i}function qn(n){return!!n&&n.includes("stencil")}function vc(n){return Array.isArray(n)?{r:n[0],g:n[1],b:n[2],a:n[3]}:n}function Dn(n,e){return n[0]===e[0]&&n[1]===e[1]}function zn(n){return typeof n=="object"&&n!==null&&typeof n.renderPassDescriptor=="function"}var Wr=1,co=1,Hr=new WeakMap,fo=new WeakMap;function mo(n){let e=oa(n);return e?{colors:[...e.colors],depth:e.depth,sampleCount:e.sampleCount??1}:zn(n)?{colors:n.colors.map(t=>t.format),depth:n.depth?.format,sampleCount:n.sampleCount}:typeof n!="object"||n===null?{colors:[]}:{colors:Array.isArray(n.colors)?[...n.colors]:n.colors??[],depth:n.depth,sampleCount:n.sampleCount??1}}function Xr(n){return`${n.colors.join(",")}:${n.depth??"none"}:${n.sampleCount??1}`}function uo(n,e){if(!Array.isArray(n.colors)||n.colors.length===0)throw pt(e,"colors must be a non-empty array.");let t=n.colors.find(r=>typeof r!="string"||r.length===0);if(t!==void 0)throw pt(e,`colors must contain only GPUTextureFormat strings; received ${String(t)}.`);if(n.depth!==void 0&&(typeof n.depth!="string"||n.depth.length===0))throw pt(e,"depth must be a GPUTextureFormat string.");let a=n.sampleCount??1;if(a!==1&&a!==4)throw pt(e,`sampleCount must be 1 or 4; received ${String(a)}.`)}function po(n){let e=`${Et(Hr,n.vertexModule,()=>Wr++)}|${Et(Hr,n.fragmentModule,()=>Wr++)}|${Et(fo,n.pipelineLayout,()=>co++)}|${xc(n.vertexBufferLayouts??[])}|${Xr(n.signature)}`;(n.topology||n.stripIndexFormat)&&(e+=`|${n.topology??"triangle-list"}|${n.stripIndexFormat??"none"}`),(n.cullMode||n.frontFace)&&(e+=`|${n.cullMode??"none"}|${n.frontFace??"ccw"}`),n.unclippedDepth&&(e+="|unclipped");for(let t of[n.depthKey,n.stencilKey,n.multisampleKey,n.constantsKey,n.entryKey,n.fragmentKey])t&&(e+=`|${t}`);return e}function yo(n,e,t,a=""){return`compute|${Et(Hr,n,()=>Wr++)}|${Et(fo,e,()=>co++)}|${t}|${a}`}function $t(n,e,t,a,r){if(a===void 0){let s={vertex:"vs_main",fragment:"fs_main",compute:"cs_main"}[t],o;for(let l of e)if(l.stage===t&&(o??=l,l.name===s))return l;return o}if(typeof a!="string")throw kn(n,`${t} received ${Kr(a)}; expected an entry point name string.`,r);let i=e.find(s=>s.name===a);if(!i)throw kn(n,`"${a}" matches no entry point in the shader; available entry points: ${so(e)}.`,r);if(i.stage!==t)throw kn(n,`"${a}" is a @${i.stage} entry point, not @${t}; available entry points: ${so(e)}.`,r);return i}function so(n){return n.length?n.map(e=>`"${e.name}" (@${e.stage})`).join(", "):"none"}function Ia(n,e,t,a){if(e!==void 0&&(typeof e!="object"||e===null||Array.isArray(e)))throw mt(n,`received ${Kr(e)}; expected { overrideNameOrId: number | boolean }.`,a);let r=new Map(t.map(s=>[oo(s),s])),i={};for(let[s,o]of Object.entries(e??{})){if(!r.has(s))throw mt(n,`"${s}" matches no override in the shader; available overrides: ${kc(t)}.`,a);if(typeof o=="boolean"){i[s]=o?1:0;continue}if(typeof o!="number"||!Number.isFinite(o))throw mt(n,`"${s}" received ${Kr(o)}; use a finite number or a boolean (WebGPU converts the value to the override's WGSL type, and NaN/Infinity fail that conversion).`,a);i[s]=o}for(let s of t){let o=oo(s);if(s.defaultValue===void 0&&!(o in i))throw mt(n,`override '${s.name}' has no default value and must be provided; add constants: { "${o}": value }.`,a)}return Object.keys(i).length===0?{}:{constants:i,constantsKey:bc(i)}}function oo(n){return n.id!==void 0?String(n.id):n.name}function kc(n){return n.length?n.map(e=>e.id!==void 0?`"${e.id}" (@id of ${e.name})`:`"${e.name}"`).join(", "):"none"}function bc(n){return`cn~${Object.entries(n).sort(([e],[t])=>e<t?-1:e>t?1:0).map(([e,t])=>`${e}=${t}`).join("~")}`}function Kr(n){if(typeof n=="string")return`"${n}"`;try{return JSON.stringify(n)??String(n)}catch{return String(n)}}function Zn(n,e){let t=new Map;return{get(a,r){let i=t.get(a);return i||(i=zt(n,()=>n.gpu.createShaderModule({label:r,code:a})),t.set(a,i),e?.(i,r)),i},dispose(){t.clear()}}}function et(n,e){let t=new Map;return{get(a){let r=wc(a),i=t.get(r);return i||(i=zt(n,()=>n.gpu.createPipelineLayout({bindGroupLayouts:zc(a)}),[...a.values()]),t.set(r,i),e?.(i,"pipeline.layout")),i},dispose(){t.clear()}}}function Gn(n,e={}){return new Yr(n,e)}var Yr=class{device;#e=new Map;#n=new Set;#t;#a;#s=!1;constructor(e,t){this.device=e,this.#t=t.errorSink??(()=>{}),this.#a=t.registerSettledSource?.(()=>[...this.#n])}getReady(e){return this.#e.get(e)?.pipeline}async failure(e){let t=this.#e.get(e);return await t?.validation,t?.failure??null}getSync(e,t,a){this.#r(a.where);let r=this.#e.get(e);if(r?.failure&&!a.retry)throw r.failure;if(r?.pipeline)return r.pipeline;(!r||r.failure)&&(r={generation:0},this.#e.set(e,r));let i=r,s=++i.generation;try{let{value:o,error:l}=wt(this.device,t);i.pipeline=o;let c=Promise.all([Sa(a.dependencies??[]),l]).then(async d=>{if(this.#s||i.generation!==s)return;let p=d.find(Boolean);if(p){let m=Ln(a.where,p,a.signature);i.failure=m,i.pipeline=void 0,i.pending?.reject(m),i.pending=void 0,await this.#t(m)}else i.validated=!0,i.pending?.resolve(o),i.pending=void 0});return i.validation=c,this.#o(c),o}catch(o){let l=Ln(a.where,o,a.signature);throw i.failure=l,i.pending?.reject(l),i.pending=void 0,l}}getAsync(e,t,a){this.#r(a.where);let r=this.#e.get(e);if(r?.pipeline)return r.validated?Promise.resolve(r.pipeline):(r.pending??=lo(),r.pending.promise);if(r?.pending)return r.pending.promise;r={generation:0,pending:lo()},this.#e.set(e,r);let i=r,s=i.pending,o=++i.generation,l,c;try{let p=wt(this.device,t);l=p.value,c=p.error}catch(p){l=Promise.reject(p),c=Promise.resolve(null)}let d=Promise.all([l.then(p=>({value:p}),p=>({cause:p})),Sa(a.dependencies??[]),c]).then(([p,m,f])=>{if(this.#s||i.generation!==o)return;let v=m??f??("cause"in p?p.cause:void 0);v||"cause"in p?(i.failure=Ln(a.where,v,a.signature),s.reject(i.failure)):(i.pipeline=p.value,i.validated=!0,s.resolve(i.pipeline)),i.pending=void 0});return this.#o(d),s.promise}dispose(){if(!this.#s){this.#s=!0;for(let e of this.#e.values())e.pending?.reject(hr("gpu.dispose"));this.#e.clear(),this.#n.clear(),this.#a?.()}}#r(e){if(this.#s)throw hr(e)}#o(e){this.#n.add(e),e.then(()=>this.#n.delete(e),()=>this.#n.delete(e))}};function lo(){let n,e,t=new Promise((a,r)=>{n=a,e=r});return t.catch(()=>{}),{promise:t,resolve:n,reject:e}}function Et(n,e,t){let a=n.get(e);return a||(a=t(),n.set(e,a)),a}function xc(n){return JSON.stringify(n.map(e=>({arrayStride:e.arrayStride,stepMode:e.stepMode??"vertex",attributes:[...e.attributes].map(t=>({shaderLocation:t.shaderLocation,offset:t.offset,format:t.format}))})))}function wc(n){return JSON.stringify([...n.entries()].map(([e,t])=>({group:e,entries:_c(t)})))}function zc(n){let e=Math.max(-1,...n.keys()),t=[];for(let a=0;a<=e;a++)t.push(Sc(n,a));return t}function Sc(n,e){let t=n.get(e);if(!t)throw ms(e);return t}function _c(n){return(Tn(n)?.entries??[]).map(e=>({binding:e.binding,visibility:e.visibility,buffer:e.buffer?{...e.buffer}:void 0,sampler:e.sampler?{...e.sampler}:void 0,texture:e.texture?{...e.texture}:void 0,storageTexture:e.storageTexture?{...e.storageTexture}:void 0,externalTexture:e.externalTexture?{...e.externalTexture}:void 0}))}var Nc=xn("frame-state");function Ta(n){return n.service(Nc,Mc)}function Mc(){let n=new Set,e=go(),t=!1,a=!1,r={time:0,deltaTime:0,frameCount:0,advanceBy(i){r.deltaTime=i,r.time+=i,a=!0},tick(){if(t)throw aa();t=!0;try{let i=go();a?a=!1:(r.deltaTime=Math.max(0,(i-e)/1e3),r.time+=r.deltaTime),e=i,r.frameCount+=1;for(let s of[...n])s()}finally{t=!1}},onAdvance(i){return n.add(i),()=>{n.delete(i)}}};return r}function go(){return globalThis.performance?.now?.()??Date.now()}function Zr(n,e,t={}){let a=ke(n,"surface"),r=$c(a),i=r.get(e);if(i&&!i.disposed)throw hs(i.label);let s=new Ra(a.device,e,t,c=>{r.get(c.canvas)===c&&r.delete(c.canvas),o(),l()}),o=Ta(a).onAdvance(()=>s.applyAutoResize()),l=a.own("resource",()=>s.dispose());return r.set(e,s),s}var Ec=xn("surfaces");function $c(n){return n.service(Ec,()=>new Map)}var Pt=0,ei=0;function vo(){return Pt>0}function ko(){return ei>0}function bo(){ei+=1}function xo(){ei-=1}function At(n){return n instanceof Ra}var Ra=class{device;canvas;options;unregister;[zr]=!0;resourceIdentity=yn("render-target");label;context;autoResize;layoutBacked;format;#e;#n;#t;#a=new Xe;#s=new Set;#r=new Set;#o;#d;#i;#l;#m=!1;#c=!1;constructor(e,t,a,r){this.device=e,this.canvas=t,this.options=a,this.unregister=r,this.label=a.label,this.#d=a.clearColor===void 0?Jn:Qn(a.clearColor,"surface.clearColor");let i=t.getContext("webgpu");if(!i)throw gs();if(this.context=i,this.layoutBacked=Tc(t),a.autoResize===!0&&!this.layoutBacked)throw ks();this.autoResize=a.autoResize??(a.size?!1:this.layoutBacked),this.#o=ho(a.dpr),this.format=a.format??Lc(),this.#n=Ac(a.depth),this.#t=Ic(a.msaa),this.#e=Object.freeze({colors:Object.freeze([this.format]),depth:this.#n,sampleCount:this.#t});let s=Un(t),o=Rc(t,a,this.layoutBacked,this.#o);(a.size||this.layoutBacked)&&Qr(t,o);try{i.configure({device:e.gpu,format:this.format,alphaMode:a.alphaMode??"premultiplied",colorSpace:a.colorSpace??"srgb",usage:Oc()}),this.#i=this.#p(o),this.#l=Object.freeze([...o])}catch(l){try{i.unconfigure?.()}catch{}if(a.size||this.layoutBacked)try{Qr(t,s)}catch{}throw l}}get gpu(){return this.context}get size(){return this.#f(),Un(this.canvas)}get texelSize(){let e=this.size;return[1/e[0],1/e[1]]}get color(){return this.#f(),new $e(this.device,this.context.getCurrentTexture(),{kind:"2d",size:this.size,format:this.format,usage:["render_attachment","texture_binding","copy_src"],label:this.options.label?`${this.options.label}.color`:"surface.color"},"external")}get colors(){return[this.color]}get depth(){return this.#f(),this.#i.depth}get sampleCount(){return this.#f(),this.#t}get dpr(){return this.#o}get clearColor(){return Nt(this.#d)}set clearColor(e){this.#d=Qn(e,"surface.clearColor")}get disposed(){return this.#m}[Sr](){return this.#f(),this.#e}resize(e){if(this.#f(),this.#c)throw bs(this.options.label);this.#u(nt(e),this.#o,!0)}applyAutoResize(){if(this.#m)return;if(this.autoResize&&this.layoutBacked){let t=ho(this.options.dpr),a=wo(this.canvas,t);this.#u(a,t,!0);return}let e=nt(Un(this.canvas));Dn(this.#l,e)||this.#u(e,this.#o,!1)}onResize(e){this.#f(),this.#s.add(e);let t=this.#c;this.#c=!0,Pt+=1;try{e(this.#y())}finally{Pt-=1,this.#c=t}return()=>{this.#s.delete(e)}}onDestroy(e){return this.#f(),this.#a.onDestroy(this,e)}onTexturesRecreated(e){return this.#f(),this.#r.add(e),()=>{this.#r.delete(e)}}renderPassDescriptor(e={}){let{clear:t=[0,0,0,1],preserve:a,clearDepth:r,clearStencil:i,depthReadOnly:s}=e;this.#f();let o=nt(Un(this.canvas));Dn(this.#l,o)||this.#u(o,this.#o,!1);let l=this.context.getCurrentTexture();return{colorAttachments:[Pa(l,this.#i.msaaColor,t,a)],depthStencilAttachment:this.#i.depth?Aa(this.#i.depth,a,r,i,s):void 0}}dispose(){if(this.#m)return;this.#m=!0;try{this.context.unconfigure?.()}catch{}let e=[];try{this.unregister(this)}catch(t){e.push(t)}this.#s.clear(),this.#r.clear();try{this.#a.emit(this)}catch(t){e.push(t)}try{Jr(this.#i.all)}catch(t){e.push(t)}if(e.length)throw e[0]}#u(e,t,a){let r=!Dn(this.#l,e),i=!Dn(Un(this.canvas),e);if(!r&&!i){this.#o=t;return}let s=Object.freeze([...e]),o=r?this.#p(s):this.#i,l=this.#i,c=a&&(i||r&&l.all.length>0),d=this.#c;this.#c=!0,Pt+=1;try{i&&Qr(this.canvas,s),this.#o=t,this.#l=s,this.#i=o;let p=[];try{this.#g()}catch(m){p.push(m)}if(c)try{this.#h()}catch(m){p.push(m)}if(r)try{Jr(l.all)}catch(m){p.push(m)}if(p.length)throw p[0]}finally{Pt-=1,this.#c=d}}#g(){let e=[];for(let t of[...this.#r])try{t()}catch(a){e.push(a)}if(e.length)throw e[0]}#h(){let e=this.#y(),t=[];for(let a of[...this.#s])try{a(e)}catch(r){t.push(r)}if(t.length)throw t[0]}#y(){let e=Un(this.canvas);return{width:e[0],height:e[1],dpr:this.#o,surface:this}}#f(){if(this.#m)throw vs(this.options.label)}#p(e){let t=[],a=r=>{let i=this.device.createTexture(r);return t.push(i),i};try{let r=this.#t===4?a({kind:"2d",size:e,format:this.format,usage:["render_attachment"],sampleCount:4,label:this.options.label?`${this.options.label}.color.msaa`:"surface.color.msaa"}):void 0,i=this.#n?a({kind:"2d",size:e,format:this.#n,usage:["render_attachment","texture_binding"],sampleCount:this.#t,label:this.options.label?`${this.options.label}.depth`:"surface.depth"}):void 0;return{msaaColor:r,depth:i,all:t}}catch(r){try{Jr(t)}catch{}throw r}}},Pc=new Set(["depth16unorm","depth24plus","depth24plus-stencil8","depth32float","depth32float-stencil8"]);function Ac(n){if(!(n===void 0||n===!1)){if(n===!0)return"depth24plus";if(Pc.has(n))return n;throw ps(n)}}function Ic(n){if(n===void 0||n===!1)return 1;if(n===!0||n===4)return 4;throw ys(n)}function Jr(n){let e=[];for(let t of n)try{t.destroy()}catch(a){e.push(a)}if(e.length)throw e[0]}function Tc(n){return typeof n.clientWidth=="number"}function Rc(n,e,t,a){return e.size?nt(e.size):t?wo(n,a):nt(Un(n))}function wo(n,e){let t=n;return nt([Math.round(t.clientWidth*e),Math.round(t.clientHeight*e)])}function Un(n){let e=n;return[e.width,e.height]}function Qr(n,e){let t=n;t.width=e[0],t.height=e[1]}function nt(n){return[Math.max(1,Math.floor(n[0])),Math.max(1,Math.floor(n[1]))]}function ho(n){let e=globalThis.devicePixelRatio??1;return Array.isArray(n)?Math.min(n[1],Math.max(n[0],e)):typeof n=="number"?n:e}function Lc(){return globalThis.navigator?.gpu?.getPreferredCanvasFormat?.()??"bgra8unorm"}function Oc(){let n=globalThis.GPUTextureUsage;return n?n.RENDER_ATTACHMENT|n.TEXTURE_BINDING|n.COPY_SRC:void 0}var Cc={drawIndirect:{bytes:16,args:"4 u32 values: vertexCount, instanceCount, firstVertex, firstInstance"},drawIndexedIndirect:{bytes:20,args:"5 32-bit values: indexCount, instanceCount, firstIndex, baseVertex (signed), firstInstance"},dispatchWorkgroupsIndirect:{bytes:12,args:"3 u32 values: workgroupCountX, workgroupCountY, workgroupCountZ"}};function La(n,e,t,a,r){let i=typeof t=="object"&&t!==null?t.buffer:void 0,s=zo(t)?t:zo(i)?i:void 0;if(!s)throw sn(n,`received ${So(t)}; expected a StorageBuffer or { buffer, offset? }.`,e);yt(s.buffer,e,r);let o=s===t?0:t.offset??0;if(typeof o!="number"||!Number.isInteger(o)||o<0)throw sn(n,`offset must be an integer >= 0; received ${So(o)}.`,e);if(o%4!==0)throw sn(n,`offset must be a multiple of 4 (WebGPU requires "indirectOffset is a multiple of 4"); received ${o}.`,e);if(!s.buffer.options.usage.includes("indirect"))throw sn(n,`the buffer lacks the "indirect" usage (WebGPU requires "indirectBuffer.usage contains INDIRECT"); create it with storage(gpu, ${s.size}, { indirect: true }).`,e);let{bytes:l,args:c}=Cc[a];if(o+l>s.size)throw sn(n,`${a} reads ${l} bytes (${c}) at offset ${o}, but offset + ${l} = ${o+l} exceeds the buffer size ${s.size}.`,e);return{buffer:s.gpu,offset:o}}function zo(n){return typeof n=="object"&&n!==null&&"gpu"in n&&"size"in n&&n.buffer instanceof Se}function So(n){if(typeof n=="string")return`"${n}"`;try{return JSON.stringify(n)??String(n)}catch{return String(n)}}var tt=Symbol("vgpu.frame.drawable");function _o(n){return n?.[tt]}var Fc=Symbol("vgpu.frame.bundle");function No(n){return n?.[Fc]}var ni=Symbol("vgpu.frame.passAttachment");function Mo(n){return typeof n?.[ni]=="function"?n:void 0}var ti=Symbol("vgpu.frame.compute");function Eo(n){return n?.[ti]}function ri(n,e){return Sn(ke(n,"sampler")).sampler(e)}var $o=1;function Po(n){let e=new Map,t=new WeakMap;return{sampler(a={}){let r=ai(a),i=e.get(r);return i||(i=n.gpu.createSampler(a),e.set(r,i),t.set(i,{kind:"sampler",id:$o++})),i},identity(a){let r=t.get(a);return r||(r={kind:"sampler",id:$o++},t.set(a,r)),r}}}function ai(n){if(n===null||typeof n!="object")return JSON.stringify(n);if(Array.isArray(n))return`[${n.map(ai).join(",")}]`;let e=n;return`{${Object.keys(e).sort().map(t=>`${JSON.stringify(t)}:${ai(e[t])}`).join(",")}}`}var qc=xn("render-service");function Sn(n){return n.service(qc,Dc)}function Dc(n){let e=n.device,t=Kn(),a=Gn(e,{errorSink:p=>n.reportError(p),registerSettledSource:p=>n.registerSettledSource(p)}),r=Gn(e,{errorSink:p=>n.reportError(p),registerSettledSource:p=>n.registerSettledSource(p)}),i=new Set,s=n.registerSettledSource(()=>[...i]),o=(p,m)=>{let f=Js(p,m,v=>n.reportError(v));i.add(f),f.then(()=>i.delete(f),()=>i.delete(f))},l=Zn(e,o),c=et(e,o),d=Po(e);return n.own("service",()=>{i.clear(),s(),a.dispose(),r.dispose(),l.dispose(),c.dispose(),t.dispose()}),{binds:t,pipelines:a,computePipelines:r,shaderModules:l,pipelineLayouts:c,sampler:p=>d.sampler(p)}}var ii=new WeakSet,It=!0;function Io(n){let e=It;It=!0;try{return[pe(n,"shader",a=>{let r=Z(a,"functionExports","functionExports"),i=Gc(R(a,"reflection","reflection"),"reflection");return Zc(i),{wgsl:ce(a,"wgsl","wgsl",!0),reflection:i,sourceChecksum:ce(a,"sourceChecksum","sourceChecksum"),producer:ce(a,"producer","producer"),...r.present?{functionExports:Ee(r.value,"functionExports",Xc)}:{}}}),It]}finally{It=e}}function ci(n){try{return Object.isFrozen(n)}catch{return!1}}function To(n){ci(n)||(It=!1)}function Gc(n,e){return pe(n,e,t=>({bindings:Ee(R(t,"bindings",`${e}.bindings`),`${e}.bindings`,Uc),entryPoints:Ee(R(t,"entryPoints",`${e}.entryPoints`),`${e}.entryPoints`,Bc),overrides:Ee(R(t,"overrides",`${e}.overrides`),`${e}.overrides`,Hc),featuresRequired:Ee(R(t,"featuresRequired",`${e}.featuresRequired`),`${e}.featuresRequired`,Oo),aliases:Ee(R(t,"aliases",`${e}.aliases`),`${e}.aliases`,Kc),structs:Ee(R(t,"structs",`${e}.structs`),`${e}.structs`,Ro),hostShareableLayouts:Ee(R(t,"hostShareableLayouts",`${e}.hostShareableLayouts`),`${e}.hostShareableLayouts`,qa)}))}function Uc(n,e){return pe(n,e,t=>{let a=Z(t,"addressSpace",`${e}.addressSpace`),r=Z(t,"access",`${e}.access`),i=Z(t,"struct",`${e}.struct`),s=Z(t,"layout",`${e}.layout`),o=Z(t,"bindingLayout",`${e}.bindingLayout`);return{group:Re(R(t,"group",`${e}.group`),`${e}.group`),binding:Re(R(t,"binding",`${e}.binding`),`${e}.binding`),name:ce(t,"name",`${e}.name`),mangledName:ce(t,"mangledName",`${e}.mangledName`),type:Be(R(t,"type",`${e}.type`),`${e}.type`),kind:be(R(t,"kind",`${e}.kind`),`${e}.kind`,["buffer","texture","sampler","externalTexture","unknown"]),...a.present?{addressSpace:be(a.value,`${e}.addressSpace`,["function","private","workgroup","uniform","storage","handle"])}:{},...r.present?{access:be(r.value,`${e}.access`,["read","write","read_write"])}:{},...i.present?{struct:Ro(i.value,`${e}.struct`)}:{},...s.present?{layout:qa(s.value,`${e}.layout`)}:{},...o.present?{bindingLayout:Qc(o.value,`${e}.bindingLayout`)}:{}}})}function Bc(n,e){return pe(n,e,t=>{let a=be(R(t,"stage",`${e}.stage`),`${e}.stage`,["vertex","fragment","compute"]),r=Z(t,"workgroupSize",`${e}.workgroupSize`),i=Z(t,"inputs",`${e}.inputs`);a==="vertex"&&!i.present&&z(`${e}.inputs`,"vertex entries require input metadata"),a!=="compute"&&r.present&&z(`${e}.workgroupSize`,"only compute entries may declare a workgroup size");let s=r.present?Vc(r.value,`${e}.workgroupSize`):void 0;return a==="compute"&&s===void 0&&z(`${e}.workgroupSize`,"compute entries require workgroup metadata"),{name:ce(t,"name",`${e}.name`),mangledName:ce(t,"mangledName",`${e}.mangledName`),stage:a,...s?{workgroupSize:s}:{},bindings:Ee(R(t,"bindings",`${e}.bindings`),`${e}.bindings`,li),samplingPairs:Ee(R(t,"samplingPairs",`${e}.samplingPairs`),`${e}.samplingPairs`,Wc),...i.present?{inputs:Ee(i.value,`${e}.inputs`,jc)}:{}}})}function Vc(n,e){let t=Ee(n,e,(a,r)=>a==="unresolved"?Number.NaN:af(a,r));return t.length!==3&&z(e,"expected exactly three workgroup axes"),t}function jc(n,e){return pe(n,e,t=>({name:ce(t,"name",`${e}.name`),location:Re(R(t,"location",`${e}.location`),`${e}.location`),type:Be(R(t,"type",`${e}.type`),`${e}.type`)}))}function li(n,e){return pe(n,e,t=>({group:Re(R(t,"group",`${e}.group`),`${e}.group`),binding:Re(R(t,"binding",`${e}.binding`),`${e}.binding`)}))}function Wc(n,e){return pe(n,e,t=>({texture:li(R(t,"texture",`${e}.texture`),`${e}.texture`),sampler:li(R(t,"sampler",`${e}.sampler`),`${e}.sampler`),mode:be(R(t,"mode",`${e}.mode`),`${e}.mode`,["filtering","comparison"])}))}function Hc(n,e){return pe(n,e,t=>{let a=Z(t,"id",`${e}.id`),r=Z(t,"defaultValue",`${e}.defaultValue`);return{name:ce(t,"name",`${e}.name`),mangledName:ce(t,"mangledName",`${e}.mangledName`),...a.present?{id:Re(a.value,`${e}.id`)}:{},...r.present?{defaultValue:Je(r.value,`${e}.defaultValue`)}:{}}})}function Kc(n,e){return pe(n,e,t=>({name:ce(t,"name",`${e}.name`),mangledName:ce(t,"mangledName",`${e}.mangledName`),target:Be(R(t,"target",`${e}.target`),`${e}.target`)}))}function Ro(n,e){return pe(n,e,t=>({name:ce(t,"name",`${e}.name`),mangledName:ce(t,"mangledName",`${e}.mangledName`),members:Ee(R(t,"members",`${e}.members`),`${e}.members`,Yc)}))}function Yc(n,e){return pe(n,e,t=>{let a=Z(t,"align",`${e}.align`),r=Z(t,"size",`${e}.size`);return{name:ce(t,"name",`${e}.name`),type:Be(R(t,"type",`${e}.type`),`${e}.type`),...a.present?{align:Fa(a.value,`${e}.align`)}:{},...r.present?{size:Re(r.value,`${e}.size`)}:{}}})}function Xc(n,e){return pe(n,e,t=>({name:ce(t,"name",`${e}.name`),resolvedName:ce(t,"resolvedName",`${e}.resolvedName`),parameterNames:Ee(R(t,"parameterNames",`${e}.parameterNames`),`${e}.parameterNames`,Oo)}))}function Be(n,e){return pe(n,e,t=>{let a=Je(R(t,"kind",`${e}.kind`),`${e}.kind`);switch(a){case"scalar":return{kind:a,name:be(R(t,"name",`${e}.name`),`${e}.name`,["f32","f16","i32","u32","bool"])};case"atomic":return{kind:a,element:Be(R(t,"element",`${e}.element`),`${e}.element`)};case"vector":return{kind:a,width:be(R(t,"width",`${e}.width`),`${e}.width`,[2,3,4]),element:Be(R(t,"element",`${e}.element`),`${e}.element`)};case"matrix":return{kind:a,columns:be(R(t,"columns",`${e}.columns`),`${e}.columns`,[2,3,4]),rows:be(R(t,"rows",`${e}.rows`),`${e}.rows`,[2,3,4]),element:Be(R(t,"element",`${e}.element`),`${e}.element`)};case"array":{let r=Z(t,"count",`${e}.count`),i=Z(t,"countExpression",`${e}.countExpression`);return{kind:a,element:Be(R(t,"element",`${e}.element`),`${e}.element`),...r.present?{count:mi(r.value,`${e}.count`)}:{},...i.present?{countExpression:Je(i.value,`${e}.countExpression`)}:{}}}case"ptr":{let r=Z(t,"access",`${e}.access`);return{kind:a,addressSpace:Je(R(t,"addressSpace",`${e}.addressSpace`),`${e}.addressSpace`),element:Be(R(t,"element",`${e}.element`),`${e}.element`),...r.present?{access:Je(r.value,`${e}.access`)}:{}}}case"sampler":return{kind:a,comparison:ui(R(t,"comparison",`${e}.comparison`),`${e}.comparison`)};case"texture":{let r=Z(t,"dimension",`${e}.dimension`),i=Z(t,"sampleType",`${e}.sampleType`),s=Z(t,"texelFormat",`${e}.texelFormat`),o=Z(t,"access",`${e}.access`);return{kind:a,textureKind:Je(R(t,"textureKind",`${e}.textureKind`),`${e}.textureKind`),...r.present?{dimension:be(r.value,`${e}.dimension`,["1d","2d","2d_array","3d","cube","cube_array","multisampled_2d","depth_2d","depth_2d_array","depth_cube","depth_cube_array","depth_multisampled_2d"])}:{},...i.present?{sampleType:Be(i.value,`${e}.sampleType`)}:{},...s.present?{texelFormat:Je(s.value,`${e}.texelFormat`)}:{},...o.present?{access:be(o.value,`${e}.access`,["read","write","read_write"])}:{}}}case"identifier":{let r=Z(t,"mangledName",`${e}.mangledName`);return{kind:a,name:ce(t,"name",`${e}.name`),...r.present?{mangledName:Je(r.value,`${e}.mangledName`)}:{}}}default:return z(`${e}.kind`,`unknown WGSL type '${a}'`)}})}function qa(n,e){return pe(n,e,t=>{let a=Z(t,"size",`${e}.size`),r=Z(t,"stride",`${e}.stride`),i=Z(t,"members",`${e}.members`),s=Z(t,"element",`${e}.element`),o=Z(t,"runtimeSized",`${e}.runtimeSized`),l={name:ce(t,"name",`${e}.name`),mangledName:ce(t,"mangledName",`${e}.mangledName`),layoutMode:be(R(t,"layoutMode",`${e}.layoutMode`),`${e}.layoutMode`,["wgsl-host-shareable-v1"]),type:Be(R(t,"type",`${e}.type`),`${e}.type`),align:Fa(R(t,"align",`${e}.align`),`${e}.align`),...a.present?{size:Re(a.value,`${e}.size`)}:{},...r.present?{stride:mi(r.value,`${e}.stride`)}:{},...i.present?{members:Ee(i.value,`${e}.members`,Jc)}:{},...s.present?{element:qa(s.value,`${e}.element`)}:{},...o.present?{runtimeSized:ui(o.value,`${e}.runtimeSized`)}:{}};return ef(l,e),l})}function Jc(n,e){return pe(n,e,t=>{let a=Z(t,"size",`${e}.size`),r=Z(t,"explicitAlign",`${e}.explicitAlign`),i=Z(t,"explicitSize",`${e}.explicitSize`);return{name:ce(t,"name",`${e}.name`),offset:Re(R(t,"offset",`${e}.offset`),`${e}.offset`),align:Fa(R(t,"align",`${e}.align`),`${e}.align`),...a.present?{size:Re(a.value,`${e}.size`)}:{},type:Be(R(t,"type",`${e}.type`),`${e}.type`),layout:qa(R(t,"layout",`${e}.layout`),`${e}.layout`),...r.present?{explicitAlign:Fa(r.value,`${e}.explicitAlign`)}:{},...i.present?{explicitSize:Re(i.value,`${e}.explicitSize`)}:{}}})}function Qc(n,e){return pe(n,e,t=>{let a=Je(R(t,"kind",`${e}.kind`),`${e}.kind`);switch(a){case"buffer":return{kind:a,buffer:pe(R(t,"buffer",`${e}.buffer`),`${e}.buffer`,r=>{let i=Z(r,"minBindingSize",`${e}.buffer.minBindingSize`);return R(r,"hasDynamicOffset",`${e}.buffer.hasDynamicOffset`)!==!1&&z(`${e}.buffer.hasDynamicOffset`,"prepared layouts require false"),{type:be(R(r,"type",`${e}.buffer.type`),`${e}.buffer.type`,["uniform","storage","read-only-storage"]),hasDynamicOffset:!1,...i.present?{minBindingSize:Re(i.value,`${e}.buffer.minBindingSize`)}:{}}})};case"sampler":return{kind:a,sampler:pe(R(t,"sampler",`${e}.sampler`),`${e}.sampler`,r=>({type:be(R(r,"type",`${e}.sampler.type`),`${e}.sampler.type`,["filtering","non-filtering","comparison"])}))};case"texture":return{kind:a,texture:pe(R(t,"texture",`${e}.texture`),`${e}.texture`,r=>({sampleType:be(R(r,"sampleType",`${e}.texture.sampleType`),`${e}.texture.sampleType`,["float","unfilterable-float","depth","sint","uint"]),viewDimension:be(R(r,"viewDimension",`${e}.texture.viewDimension`),`${e}.texture.viewDimension`,["1d","2d","2d-array","cube","cube-array","3d"]),multisampled:ui(R(r,"multisampled",`${e}.texture.multisampled`),`${e}.texture.multisampled`)}))};case"storageTexture":return{kind:a,storageTexture:pe(R(t,"storageTexture",`${e}.storageTexture`),`${e}.storageTexture`,r=>({access:be(R(r,"access",`${e}.storageTexture.access`),`${e}.storageTexture.access`,["write-only","read-only","read-write"]),format:ce(r,"format",`${e}.storageTexture.format`),viewDimension:be(R(r,"viewDimension",`${e}.storageTexture.viewDimension`),`${e}.storageTexture.viewDimension`,["1d","2d","2d-array","cube","cube-array","3d"])}))};case"externalTexture":return{kind:a,externalTexture:pe(R(t,"externalTexture",`${e}.externalTexture`),`${e}.externalTexture`,()=>({}))};default:return z(`${e}.kind`,`unknown binding layout '${a}'`)}})}function Zc(n){let e=new Map;for(let[i,s]of n.bindings.entries()){let o=Ca(s);if(e.has(o)&&z(`reflection.bindings[${i}]`,`duplicate binding coordinate ${o}`),e.set(o,s),s.kind==="buffer"){let l=`reflection.bindings[${i}]`,c=s.bindingLayout;c?.kind!=="buffer"&&z(`${l}.bindingLayout`,"does not match binding kind 'buffer'"),s.addressSpace!=="uniform"&&s.addressSpace!=="storage"&&z(`${l}.addressSpace`,"buffer bindings require a uniform or storage address space"),s.layout||z(`${l}.layout`,"buffer bindings require host-shareable packing metadata");let d=s.addressSpace==="uniform"?"uniform":s.access==="read"?"read-only-storage":"storage";c.buffer.type!==d&&z(`${l}.bindingLayout.buffer.type`,`does not match ${s.addressSpace}${s.access?`/${s.access}`:""} buffer metadata`)}else{let l=s.kind==="sampler"?"sampler":s.kind==="externalTexture"?"externalTexture":void 0;l&&s.bindingLayout?.kind!==l&&z(`reflection.bindings[${i}].bindingLayout`,`does not match binding kind '${s.kind}'`),s.kind==="texture"&&s.bindingLayout&&s.bindingLayout.kind!=="texture"&&s.bindingLayout.kind!=="storageTexture"&&z(`reflection.bindings[${i}].bindingLayout`,"does not describe a texture binding")}}oi(n.structs,"reflection.structs"),oi(n.aliases,"reflection.aliases"),oi(n.overrides,"reflection.overrides"),tf(n.featuresRequired,"reflection.featuresRequired");let t=new Set;for(let[i,s]of n.entryPoints.entries()){t.has(s.name)&&z(`reflection.entryPoints[${i}].name`,`duplicate entry identity '${s.name}'`),t.add(s.name);let o=new Set;for(let[d,p]of(s.bindings??[]).entries()){let m=Ca(p);e.has(m)||z(`reflection.entryPoints[${i}].bindings[${d}]`,`dangling binding reference ${m}`),o.has(m)&&z(`reflection.entryPoints[${i}].bindings[${d}]`,`duplicate binding reference ${m}`),o.add(m)}let l=new Set;for(let[d,p]of(s.inputs??[]).entries())l.has(p.location)&&z(`reflection.entryPoints[${i}].inputs[${d}].location`,`duplicate vertex input location ${p.location}`),l.add(p.location);let c=new Set;for(let[d,p]of(s.samplingPairs??[]).entries()){let m=Ca(p.texture),f=Ca(p.sampler),v=e.get(m),S=e.get(f);(!o.has(m)||!v)&&z(`reflection.entryPoints[${i}].samplingPairs[${d}].texture`,`dangling or inactive texture reference ${m}`),(!o.has(f)||!S)&&z(`reflection.entryPoints[${i}].samplingPairs[${d}].sampler`,`dangling or inactive sampler reference ${f}`),v.bindingLayout?.kind!=="texture"&&v.bindingLayout?.kind!=="externalTexture"&&z(`reflection.entryPoints[${i}].samplingPairs[${d}].texture`,"reference is not a sampled texture"),S.bindingLayout?.kind!=="sampler"&&z(`reflection.entryPoints[${i}].samplingPairs[${d}].sampler`,"reference is not a sampler"),p.mode==="comparison"!=(S.bindingLayout.sampler.type==="comparison")&&z(`reflection.entryPoints[${i}].samplingPairs[${d}].mode`,"does not match the referenced sampler type");let E=`${m}|${f}|${p.mode}`;c.has(E)&&z(`reflection.entryPoints[${i}].samplingPairs[${d}]`,"duplicate sampling relationship"),c.add(E)}}let a=new Map;for(let i of n.structs)a.set(i.name,i),a.set(i.mangledName,i);let r=new Map;for(let i of n.aliases)r.set(i.name,i),r.set(i.mangledName,i);nf(n,(i,s)=>{i.kind==="identifier"&&!a.has(i.mangledName??i.name)&&!r.has(i.mangledName??i.name)&&z(s,`unknown type reference '${i.mangledName??i.name}'`)});for(let[i,s]of n.bindings.entries()){let o=`reflection.bindings[${i}]`,l=at(s.type,a,r,new Set,`${o}.type`);if(s.struct){let c=a.get(s.struct.mangledName)??a.get(s.struct.name);(!c||!cn(c,s.struct))&&z(`${o}.struct`,"does not match a canonical reflected struct");let d=l.kind==="identifier"?a.get(l.mangledName??l.name):void 0;(!d||!cn(d,s.struct))&&z(`${o}.struct`,"does not match the alias-resolved binding type")}if(s.layout){(s.layout.name!==s.name||s.layout.mangledName!==s.mangledName)&&z(`${o}.layout`,"does not belong to the binding identity");let c=n.hostShareableLayouts.find(d=>d.name===s.layout.name&&d.mangledName===s.layout.mangledName);(!c||!cn(c,s.layout))&&z(`${o}.layout`,"does not match a canonical host-shareable layout"),cn(l,s.layout.type)||z(`${o}.layout.type`,"does not match the alias-resolved binding type"),s.bindingLayout?.kind==="buffer"&&s.bindingLayout.buffer.minBindingSize!==s.layout.size&&z(`${o}.bindingLayout.buffer.minBindingSize`,"does not match the host-shareable layout size")}}n.hostShareableLayouts.forEach((i,s)=>di(i,`reflection.hostShareableLayouts[${s}]`,a,r))}function ef(n,e){let t=n.element!==void 0||n.stride!==void 0||n.members!==void 0;switch(n.stride!==void 0&&(n.element||z(`${e}.element`,"stride requires element metadata"),n.stride%n.element.align!==0&&z(`${e}.stride`,"must be aligned to the element alignment"),n.element.size!==void 0&&n.stride<n.element.size&&z(`${e}.stride`,"must not be smaller than the element size")),n.runtimeSized&&(n.type.kind!=="array"||n.type.count!==void 0||n.size!==void 0||!n.element||n.stride===void 0)&&z(`${e}.runtimeSized`,"is inconsistent with runtime-sized array metadata"),(n.type.kind==="array"||n.type.kind==="matrix")&&((!n.element||n.stride===void 0)&&z(e,`${n.type.kind} layout requires element and stride metadata`),n.type.kind==="array"&&n.type.count!==void 0&&n.size!==n.stride*n.type.count&&z(`${e}.size`,"does not match array count and stride")),n.type.kind){case"scalar":{n.type.name==="bool"&&z(`${e}.type`,"bool is not host-shareable");let i=n.type.name==="f16"?2:4;si(n,e,i,i,t);break}case"atomic":(n.type.element.kind!=="scalar"||n.type.element.name!=="i32"&&n.type.element.name!=="u32")&&z(`${e}.type.element`,"atomic layout requires i32 or u32 scalar storage"),si(n,e,4,4,t);break;case"vector":{let i=n.type.element;(i.kind!=="scalar"||i.name==="bool")&&z(`${e}.type.element`,"vector layout requires a numeric scalar");let s=i.name==="f16"?2:4;si(n,e,n.type.width===2?s*2:s*4,s*n.type.width,t);break}case"matrix":{let i=n.type.element;(i.kind!=="scalar"||i.name!=="f32"&&i.name!=="f16")&&z(`${e}.type.element`,"matrix layout requires an f32 or f16 scalar"),(!n.element||n.element.type.kind!=="vector"||n.element.type.width!==n.type.rows||!cn(n.element.type.element,i))&&z(`${e}.element.type`,"does not match the matrix column vector");let s=Oa(n.element.align,Ao(n.element,`${e}.element`));n.align!==n.element.align&&z(`${e}.align`,"does not match the matrix column alignment"),n.stride!==s&&z(`${e}.stride`,"does not match the matrix column stride"),n.size!==s*n.type.columns&&z(`${e}.size`,"does not match matrix columns and stride"),n.members&&z(`${e}.members`,"matrix layouts cannot contain struct members");break}case"array":{(!n.element||!cn(n.element.type,n.type.element))&&z(`${e}.element.type`,"does not match the array element type");let i=Oa(n.element.align,Ao(n.element,`${e}.element`));n.align!==n.element.align&&z(`${e}.align`,"does not match the array element alignment"),n.stride!==i&&z(`${e}.stride`,"does not match the array element stride"),n.runtimeSized!==(n.type.count===void 0)&&z(`${e}.runtimeSized`,"does not match the array count"),n.members&&z(`${e}.members`,"array layouts cannot contain struct members");break}case"identifier":(!n.members||n.element||n.stride!==void 0||n.runtimeSized!==void 0)&&z(e,"struct layout shape is incomplete or contains array metadata");break;default:z(`${e}.type`,`type '${n.type.kind}' cannot have a host-shareable layout`)}if(!n.members)return;let a=0,r=1;for(let[i,s]of n.members.entries()){let o=`${e}.members[${i}]`,l=Math.max(s.layout.align,s.explicitAlign??1),c=Math.max(s.layout.size??0,s.explicitSize??0);s.align!==l&&z(`${o}.align`,"does not match intrinsic/explicit alignment"),s.size!==c&&z(`${o}.size`,"does not match intrinsic/explicit size");let d=Oa(s.align,a);s.offset!==d&&z(`${o}.offset`,"does not match the aligned preceding bound"),a=s.offset+(s.size??0),s.layout.runtimeSized&&i!==n.members.length-1&&z(o,"runtime-sized arrays must be the final member"),r=Math.max(r,s.align)}n.align!==r&&z(`${e}.align`,"does not match the maximum member alignment"),n.size!==Oa(r,a)&&z(`${e}.size`,"does not match the rounded containing bound")}function di(n,e,t,a){let r=at(n.type,t,a,new Set,`${e}.type`);if(r.kind==="identifier"){let i=t.get(r.mangledName??r.name);i||z(`${e}.type`,`unknown struct '${r.mangledName??r.name}'`),(!n.members||n.members.length!==i.members.length)&&z(`${e}.members`,"does not match the canonical struct member count");for(let s=0;s<i.members.length;s++){let o=i.members[s],l=n.members[s];(l.name!==o.name||!cn(l.type,o.type))&&z(`${e}.members[${s}]`,"does not match the canonical struct member"),l.explicitAlign!==o.align&&z(`${e}.members[${s}].explicitAlign`,"does not match the canonical struct member align attribute"),l.explicitSize!==o.size&&z(`${e}.members[${s}].explicitSize`,"does not match the canonical struct member size attribute");let c=at(o.type,t,a,new Set,`${e}.members[${s}].type`);cn(c,l.layout.type)||z(`${e}.members[${s}].layout.type`,"does not match the resolved member type")}}n.members?.forEach((i,s)=>di(i.layout,`${e}.members[${s}].layout`,t,a)),n.element&&di(n.element,`${e}.element`,t,a)}function at(n,e,t,a,r){switch(n.kind){case"identifier":{let i=n.mangledName??n.name;if(e.has(i))return n;let s=t.get(i);s||z(r,`unknown type reference '${i}'`),a.has(i)&&z(r,`cyclic alias reference '${i}'`),a.add(i);try{return at(s.target,e,t,a,r)}finally{a.delete(i)}}case"array":case"atomic":case"vector":case"matrix":case"ptr":return{...n,element:at(n.element,e,t,a,`${r}.element`)};case"texture":return{...n,...n.sampleType?{sampleType:at(n.sampleType,e,t,a,`${r}.sampleType`)}:{}};default:return n}}function si(n,e,t,a,r){n.align!==t&&z(`${e}.align`,`expected intrinsic alignment ${t}`),n.size!==a&&z(`${e}.size`,`expected intrinsic size ${a}`),(r||n.runtimeSized!==void 0)&&z(e,"leaf layout contains composite metadata")}function Ao(n,e){return n.size===void 0&&z(`${e}.size`,"element layout must have a fixed size"),n.size}function Oa(n,e){return Math.ceil(e/n)*n}function nf(n,e){let t=(r,i)=>{e(r,i),"element"in r&&t(r.element,`${i}.element`),r.kind==="texture"&&r.sampleType&&t(r.sampleType,`${i}.sampleType`)};n.bindings.forEach((r,i)=>t(r.type,`reflection.bindings[${i}].type`)),n.entryPoints.forEach((r,i)=>r.inputs?.forEach((s,o)=>t(s.type,`reflection.entryPoints[${i}].inputs[${o}].type`))),n.aliases.forEach((r,i)=>t(r.target,`reflection.aliases[${i}].target`)),n.structs.forEach((r,i)=>r.members.forEach((s,o)=>t(s.type,`reflection.structs[${i}].members[${o}].type`)));let a=(r,i)=>{t(r.type,`${i}.type`),r.members?.forEach((s,o)=>{t(s.type,`${i}.members[${o}].type`),a(s.layout,`${i}.members[${o}].layout`)}),r.element&&a(r.element,`${i}.element`)};n.hostShareableLayouts.forEach((r,i)=>a(r,`reflection.hostShareableLayouts[${i}]`))}function oi(n,e){let t=new Set,a=new Set;for(let[r,i]of n.entries())t.has(i.name)&&z(`${e}[${r}].name`,`duplicate identity '${i.name}'`),a.has(i.mangledName)&&z(`${e}[${r}].mangledName`,`duplicate identity '${i.mangledName}'`),t.add(i.name),a.add(i.mangledName)}function tf(n,e){let t=new Set;for(let[a,r]of n.entries())t.has(r)&&z(`${e}[${a}]`,`duplicate value '${r}'`),t.add(r)}function Ca(n){return`${n.group}:${n.binding}`}function cn(n,e){if(Object.is(n,e))return!0;if(typeof n!="object"||n===null||typeof e!="object"||e===null)return!1;if(Array.isArray(n)||Array.isArray(e))return Array.isArray(n)&&Array.isArray(e)&&n.length===e.length&&n.every((r,i)=>cn(r,e[i]));let t=Object.entries(n),a=Object.entries(e);return t.length===a.length&&t.every(([r,i])=>Object.hasOwn(e,r)&&cn(i,e[r]))}function Ee(n,e,t){return Array.isArray(n)||z(e,"expected an array"),To(n),Lo(n,e,()=>{let a=[];for(let r=0;r<n.length;r++){let i=fi(n,String(r),`${e}[${r}]`);i||z(`${e}[${r}]`,"sparse arrays are not allowed"),"value"in i||z(`${e}[${r}]`,"accessor array elements are not allowed"),a.push(t(i.value,`${e}[${r}]`))}return a})}function pe(n,e,t){(typeof n!="object"||n===null||Array.isArray(n))&&z(e,"expected a plain data object"),To(n);let a;try{a=Object.getPrototypeOf(n)}catch{return z(e,"could not inspect object prototype")}return a!==Object.prototype&&a!==null&&z(e,"expected a plain data object"),Lo(n,e,()=>t(n))}function Lo(n,e,t){ii.has(n)&&z(e,"cyclic metadata is not allowed"),ii.add(n);try{return t()}finally{ii.delete(n)}}function R(n,e,t){let a=fi(n,e,t);return a||z(t,"missing required own data property"),"value"in a||z(t,"accessor properties are not allowed"),a.value===void 0&&z(t,"undefined is not JSON-compatible"),a.value}function Z(n,e,t){let a=fi(n,e,t);return a?("value"in a||z(t,"accessor properties are not allowed"),a.value===void 0&&z(t,"optional undefined properties must be omitted"),{present:!0,value:a.value}):{present:!1}}function fi(n,e,t){try{return Object.getOwnPropertyDescriptor(n,e)}catch{return z(t,"could not read its own property descriptor")}}function ce(n,e,t,a=!1){let r=R(n,e,t);return a&&typeof r=="string"?r:Je(r,t)}function Oo(n,e){return Je(n,e)}function Je(n,e){return(typeof n!="string"||n.length===0)&&z(e,"expected a nonempty string"),n}function af(n,e){return(typeof n!="number"||!Number.isFinite(n))&&z(e,"expected a finite number or 'unresolved'"),n}function Re(n,e){return(typeof n!="number"||!Number.isSafeInteger(n)||n<0)&&z(e,"expected a non-negative safe integer"),n}function mi(n,e){let t=Re(n,e);return t===0&&z(e,"expected a positive integer"),t}function Fa(n,e){let t=mi(n,e);return Number.isInteger(Math.log2(t))||z(e,"expected a positive power of two"),t}function ui(n,e){return typeof n!="boolean"&&z(e,"expected a boolean"),n}function be(n,e,t){return t.includes(n)||z(e,`expected one of ${t.map(String).join(", ")}`),n}function z(n,e){throw ln(n,e)}var rf=0xcbf29ce484222325n,sf=0x100000001b3n,of=0xffffffffffffffffn;function Fo(n){let e=rf;for(let t=0;t<n.length;t++){let a=n.charCodeAt(t);e=Co(e,a&255),e=Co(e,a>>>8)}return`fnv1a64-utf16le-v1:${e.toString(16).padStart(16,"0")}`}function Co(n,e){return(n^BigInt(e))*sf&of}var qo=new WeakMap;function rt(n){if(typeof n=="string")throw kr();if(typeof n!="object"||n===null||Array.isArray(n))throw ln("shader","expected a prepared ShaderSource object");let e=qo.get(n);if(e?.snapshot)return e.snapshot;let t=ci(n),a=lf(n,"version");if(a===1)throw kr();if(typeof a=="number"&&Number.isInteger(a)&&a!==2)throw Ss(a,df(n,"producer"));if(a!==2)throw ln("version","expected integer artifact version 2");let[r,i]=Io(n);if(!/^fnv1a64-utf16le-v1:[0-9a-f]{16}$/.test(r.sourceChecksum))throw ln("sourceChecksum","expected fnv1a64-utf16le-v1 followed by 16 lowercase hexadecimal digits");if(e?.wgsl!==r.wgsl&&qo.set(n,e={wgsl:r.wgsl,checksum:Fo(r.wgsl)}),r.sourceChecksum!==e.checksum)throw ln("sourceChecksum","checksum does not match wgsl");let s=Do({wgsl:r.wgsl,reflection:r.reflection,...r.functionExports!==void 0?{functionExports:r.functionExports}:{}});return t&&i&&(e.snapshot=s),s}function lf(n,e){let t;try{t=Object.getOwnPropertyDescriptor(n,e)}catch{throw ln(e,"could not read its own property descriptor")}if(!t)throw ln(e,"missing required own data property");if(!("value"in t))throw ln(e,"accessor properties are not allowed");return t.value}function df(n,e){let t;try{t=Object.getOwnPropertyDescriptor(n,e)}catch{return}return t&&"value"in t&&typeof t.value=="string"&&t.value.length>0?t.value:void 0}function Do(n){if(typeof n!="object"||n===null||Object.isFrozen(n))return n;for(let e of Object.values(n))Do(e);return Object.freeze(n)}function Ua(n,e){let t=ke(n,"draw"),a=Sn(t),r=rt(e.shader),{shader:i,...s}=e;return new Tt(t.device,r,s,a.binds,void 0,a.pipelines,a.shaderModules,a.pipelineLayouts,o=>t.reportError(o),o=>{t.trackDelivery(o)})}var cf=1,yi=new WeakMap,it=Symbol("no cleanup failure"),Tt=class{label;#e=new Map;constructor(e,t,a,r=Kn(),i,s=Gn(e),o=Zn(e),l=et(e),c,d,p){Y(e,"Draw.constructor"),this.label=a.label??"draw";let m=cf++,f=t.reflection,v=wf(this.label,a.entry),S=p?.entry??$t(this.label,f.entryPoints,"vertex",v.vertex,"draw"),E=$t(this.label,f.entryPoints,"fragment",v.fragment,"draw"),T=zf(S,E),$=[S,E].filter(g=>!!g),P=Ma(f.bindings,$);ff(e,this.label,f.bindings,$,P);let y=a.geometry,k=S?gn(S,"inputs",this.label):[],_=y&&gt in y?y[gt](k,`${this.label}.geometry`):y?.vertexBufferLayouts,L=new Map(St(e,this.label,f,P)),I=l.get(L),O=o.get(t.wgsl,`${this.label}.shader`),W=p?o.get(p.source,`${this.label}.fullscreen.shader`):O,C=Gf(),F={label:this.label,recordedIn:C},X=hf(this.label,a),B=kf(this.label,a,X),ie=Sf(e,this.label,a),H=$f(e,this.label,a),K=Tf(this.label,a),J=Of(this.label,a),ee=Ia(this.label,a.constants,f.overrides,"draw"),ye=this.label,fe=$a({device:e,label:this.label,reflection:f,bindGroupLayouts:L,cache:r,disposedError:g=>fr(ye,g)}),{set:me,...he}=a;yi.set(this,{id:m,device:e,opts:he,vertexBufferLayouts:_,cache:r,defaultTarget:i,reflection:f,visibility:P,vertexEntry:S?.name??"vs_main",fragmentEntry:E?.name??"fs_main",entryKey:T,setCore:fe,bindGroupLayouts:L,pipelineLayout:I,vertexShaderModule:W,fragmentShaderModule:O,pipelineStore:s,pipelineLayouts:l,errorSink:c,trackSettled:d,resolvedPipelineKeys:new Set,pipelineKeys:!_||gt in y?new WeakMap:void 0,pipelineKeyDerivations:0,lifecycle:F,...X,...B,...ie,...H,...K,...J,...ee}),me&&this.set(me);for(let g of a.targets??[])this.compileSync(g)}get gpu(){let e=xe(this,"gpu");for(let t of e.resolvedPipelineKeys){let a=e.pipelineStore.getReady(t);if(a)return a}}get targets(){return xe(this,"targets").opts.targets}dispose(){let e=al(this);if("disposed"in e)return;yi.set(this,{disposed:!0,label:this.label});let t=it;try{e.lifecycle.recordedIn.markStale({kind:"draw-disposed",drawLabel:e.lifecycle.label})}catch(a){t=a}this.#e.clear();try{e.setCore.dispose()}catch(a){t===it&&(t=a)}if(t!==it)throw t}assertUsable(e){xe(this,e)}get[tt](){return xe(this,"drawable"),this}writesDepth(){return qf(this)}stencilWritingOps(){return Df(this)}set(e){let t=xe(this,"set");Y(t.device,`${this.label}.set`);for(let a of t.setCore.set(e))t.lifecycle.recordedIn.markStale({kind:"binding-identity",drawLabel:t.lifecycle.label,...a});return this}group(e,t){let a=xe(this,"group");Y(a.device,`${this.label}.group`);let r=this.#e.get(e)??this.layout(e),i=a.setCore.claimGroup(e,t,r);return a.lifecycle.recordedIn.markStale({kind:"group-claim",drawLabel:a.lifecycle.label,group:e,previousIdentity:i,newIdentity:`claimed-group:${e}`}),this}layout(e,t={}){let a=xe(this,"layout");return Y(a.device,`${this.label}.layout`),t.dynamicOffsets?this.#n(e):a.setCore.layout(e)}#n(e){let t=xe(this);t.setCore.layout(e);let a=this.#e.get(e);if(a)return a;let r=Bf(this,e),i=qr(t.device,`${this.label}.group${e}.dynamic.bgl`,r);return this.#e.set(e,i),t.bindGroupLayouts.set(e,i),t.setCore.refreshLayouts(),t.pipelineLayout=t.pipelineLayouts.get(t.bindGroupLayouts),i}draw(e={}){let t=xe(this,"draw");Y(t.device,`${this.label}.draw`);let a=zn(e)?{target:e}:e,r=xe(this,"draw"),i=a.target??r.defaultTarget;if(!i)throw ut(`${this.label}.draw`);jf(i,`${this.label}.draw`),r.setCore.preflight();let s=r.device.gpu.createCommandEncoder(),o=s.beginRenderPass(i.renderPassDescriptor()),l=[];try{this.encode(o,i,a,m=>l.push(m))}catch(m){_e(l),ua(r.device);try{o.end()}catch{}throw m}ya(r.device,o,l,l[0]?.context);let c,d=l[0]?.context;d&&Cn(r.device,d);try{c=s.finish()}catch(m){let f=d?Pe(r.device):void 0;_e(l),f&&_e([f]);let v=f?.context??d;if(v){Xo(r,v.label,v.group,m);return}throw m}if(d){let m=Pe(r.device);m&&(l[0]=l[0]?Yn(m,l[0]):m)}let p=l[0]?.context;p&&Cn(r.device,p);try{r.device.gpu.queue.submit([c])}catch(m){let f=p?Pe(r.device):void 0;_e(l),f&&_e([f]);let v=f?.context??p;if(v){Xo(r,v.label,v.group,m);return}throw m}if(p){let m=Pe(r.device);m&&(l[0]=l[0]?Yn(m,l[0]):m)}if(l.length){let m=pa(r.device,l,{errorSink:r.errorSink});r.trackSettled?.(m)}}encode(e,t,a={},r,i){let s=xe(this,"encode");Y(s.device,`${this.label}.encode`),s.setCore.preflight();let o=this.pipelineFor(t);if(o){e.setPipeline(o),s.blendConstant&&e.setBlendConstant(s.blendConstant),s.stencilRef!==void 0&&e.setStencilReference(s.stencilRef);for(let l of s.setCore.bindGroups(i))this.#t(s,e,l,a,r);this.#i(s,e,a)}}#t(e,t,a,r,i){let s=Uf(r.offsets,a.group,a.offsets);if(!a.claimValidation||!i){t.setBindGroup(a.group,a.bindGroup,s);return}Cn(e.device,a.claimValidation);try{t.setBindGroup(a.group,a.bindGroup,s)}catch(l){throw Cs(e.device),an(a.claimValidation.label,a.claimValidation.group,l)}let o=Pe(e.device);o&&i(o)}compile(e){return this.#a("compile",e,()=>this)}#a(e,t,a){let r=xe(this,e);Y(r.device,`${this.label}.${e}`);let{key:i,signature:s,signatureKey:o}=this.#r(r,t,e);return r.pipelineStore.getAsync(i,()=>r.device.gpu.createRenderPipelineAsync(this.#m(r,s)),{where:`${this.label}.${e}`,signature:o,dependencies:Vo(r)}).then(c=>{let d=xe(this,e);return Y(d.device,`${this.label}.${e}`),d.resolvedPipelineKeys.add(i),a(c)},c=>{throw xe(this,e),c})}compileSync(e){return this.#s("compileSync",e,!0),this}pipelineFor(e){return this.#s("pipelineFor",e)}#s(e,t,a){let r=xe(this,e);Y(r.device,`${this.label}.${e}`);let{key:i,create:s,ctx:o}=this.#r(r,t,e),l=r.pipelineStore.getSync(i,s,a?{...o,where:`${this.label}.${e}`,retry:a}:o);return l&&r.resolvedPipelineKeys.add(i),l}pipelineForAsync(e){return this.#a("pipelineForAsync",e,t=>t)}#r(e,t,a){let r=t??e.defaultTarget,i=e.opts.geometry,s=r&&e.pipelineKeys?.get(r);if(s&&s.pipelineLayout===e.pipelineLayout&&s.topology===i?.topology&&s.stripIndexFormat===Ga(i)&&yf(r,s.signature))return s;e.pipelineKeyDerivations++;let o=this.#o(e,t,`${this.label}.${a}`),l=Xr(o),c={signature:o,signatureKey:l,key:this.#d(e,o),pipelineLayout:e.pipelineLayout,topology:i?.topology,stripIndexFormat:Ga(i),create:()=>e.device.gpu.createRenderPipeline(this.#m(e,o)),ctx:{where:`${this.label}.pipelineFor`,signature:l,dependencies:Vo(e)}};return e.pipelineKeys?.set(r,c),c}#o(e,t,a){let r=t??e.defaultTarget;if(!r)throw ut(a);let i=mo(r);if(uo(i,a),e.colorStates&&e.colorStates.length!==i.colors.length)throw Zt(this.label,`expected one entry per color attachment; colors has ${e.colorStates.length}, but the target signature has ${i.colors.length}.`,a);if(e.multisampleState?.alphaToCoverageEnabled&&(i.sampleCount??1)<=1)throw ft(this.label,`alphaToCoverage requires a multisampled target, but the target signature has sampleCount ${i.sampleCount??1}; create the target with msaa: true.`,a);if((e.stencilState||e.stencilRef!==void 0)&&!qn(i.depth))throw Rn(this.label,`stencil requires a depth format with a stencil aspect, but the target signature has ${i.depth?`"${i.depth}"`:"no depth"}; create the target with depth: "depth24plus-stencil8".`,a);return i}#d(e,t){let a=e.opts.geometry;return po({vertexModule:e.vertexShaderModule,fragmentModule:e.fragmentShaderModule,pipelineLayout:e.pipelineLayout,vertexBufferLayouts:e.vertexBufferLayouts,signature:t,fragmentKey:e.fragmentKey,topology:a?.topology,stripIndexFormat:Ga(a),cullMode:e.cullMode,frontFace:e.frontFace,unclippedDepth:e.unclippedDepth,depthKey:e.depthKey,stencilKey:e.stencilKey,multisampleKey:e.multisampleKey,constantsKey:e.constantsKey,entryKey:e.entryKey})}#i(e,t,a){let r=e.opts.geometry;if(As(r)?.[_r](`${this.label}.geometry`),r?.vertexBuffers&&r.vertexBuffers.forEach((s,o)=>t.setVertexBuffer(o,s)),a.indirect!==void 0)return this.#l(t,r,a);let i=pf(this.label,r,e.opts,a);if(!r?.indexBuffer)return t.draw(i.vertexCount,i.instanceCount,i.firstVertex,i.firstInstance);t.setIndexBuffer(r.indexBuffer,r.indexFormat??"uint32"),t.drawIndexed(i.indexCount,i.instanceCount,i.firstIndex,i.baseVertex,i.firstInstance)}#l(e,t,a){let r=`${this.label}.draw`,i=mf.find(c=>a[c]!==void 0);if(i!==void 0)throw sn(this.label,`indirect cannot be combined with ${i} in the same call; the GPU reads the draw arguments from the buffer, so the CPU-side value would be ignored.`,r);let s=!!t?.indexBuffer,{buffer:o,offset:l}=La(this.label,r,a.indirect,s?"drawIndexedIndirect":"drawIndirect");if(!s)return e.drawIndirect(o,l);e.setIndexBuffer(t.indexBuffer,t.indexFormat??"uint32"),e.drawIndexedIndirect(o,l)}#m(e,t){return{label:`${this.label}.pipeline`,layout:e.pipelineLayout,vertex:{module:e.vertexShaderModule,entryPoint:e.vertexEntry,buffers:[...e.vertexBufferLayouts??[]],...e.vertexShaderModule===e.fragmentShaderModule&&e.constants?{constants:e.constants}:{}},fragment:{module:e.fragmentShaderModule,entryPoint:e.fragmentEntry,targets:uf(t,e),...e.constants?{constants:e.constants}:{}},primitive:gf(e.opts.geometry,e.cullMode,e.frontFace,e.unclippedDepth),depthStencil:Ef(t,e),multisample:Lf(t,e)}}};function ff(n,e,t,a,r){let i=n.limits;for(let[s,o,l]of[["vertex",1,"maxStorageBuffersInVertexStage"],["fragment",2,"maxStorageBuffersInFragmentStage"]]){let c=a.find(m=>m.stage===s);if(!c)continue;let d=t.filter(m=>m.bindingLayout?.kind==="buffer"&&m.bindingLayout.buffer.type!=="uniform"&&r(m)&o),p=i[l]??i.maxStorageBuffersPerShaderStage;if(p!==void 0&&d.length>p)throw Ji(e,s,c.name,d.length,p,d)}}var mf=["vertices","indices","instances","firstVertex","firstIndex","baseVertex","firstInstance"];function uf(n,e){return n.colors.map((t,a)=>{let r=e.colorStates?.[a],i=r?.blendState??e.blendState,s=r?.writeMask??e.writeMask,o={format:t};return i&&(o.blend=i),s!==void 0&&(o.writeMask=s),o})}function pf(n,e,t,a){Nn(n,"DrawOptions.instances",t.instances),Nn(n,"DrawOptions.vertices",t.vertices),Nn(n,"DrawOptions.firstInstance",t.firstInstance),Nn(n,"DrawCallOptions.instances",a.instances),_n(n,"DrawCallOptions.vertices",a.vertices),_n(n,"DrawCallOptions.indices",a.indices),_n(n,"DrawCallOptions.firstVertex",a.firstVertex),_n(n,"DrawCallOptions.firstIndex",a.firstIndex),_n(n,"DrawCallOptions.baseVertex",a.baseVertex),Nn(n,"DrawCallOptions.firstInstance",a.firstInstance),Nn(n,"GeometryLike.vertexCount",e?.vertexCount),Nn(n,"GeometryLike.indexCount",e?.indexCount),Nn(n,"GeometryLike.instanceCount",e?.instanceCount),_n(n,"GeometryLike.firstVertex",e?.firstVertex),_n(n,"GeometryLike.firstIndex",e?.firstIndex),_n(n,"GeometryLike.baseVertex",e?.baseVertex);let r=!!e?.indexBuffer,s=e?.geometry??(e&&gt in e?e:void 0),o=a.firstVertex??e?.firstVertex??0,l=a.vertices??e?.vertexCount??t.vertices??3,c=a.firstIndex??e?.firstIndex??0,d=a.indices??e?.indexCount??0,p=a.baseVertex??e?.baseVertex??0;if(r)Go(n,"index",c,d,s?.indexCount);else if(a.indices!==void 0||a.firstIndex!==void 0||a.baseVertex!==void 0)throw na(`${n}.draw`,"Index range needs an indexed geometry.");return r||Go(n,"vertex",o,l,s?.vertexCount),{instanceCount:a.instances??t.instances??e?.instanceCount??1,firstInstance:a.firstInstance??t.firstInstance??0,vertexCount:l,firstVertex:o,indexCount:d,firstIndex:c,baseVertex:p}}function yf(n,e){let t=oa(n),a=t??n,r=!t&&zn(n),i=a.colors;if(!Array.isArray(i)||i.length!==e.colors.length)return!1;for(let s=0;s<i.length;s++)if((r?i[s]?.format:i[s])!==e.colors[s])return!1;return(r?a.depth?.format:a.depth)===e.depth&&(r?a.sampleCount:a.sampleCount??1)===e.sampleCount}function Ga(n){let e=n?.topology??"triangle-list";return n?.stripIndexFormat??(e.endsWith("strip")?n?.indexFormat:void 0)}function gf(n,e,t,a){let r=n?.topology??"triangle-list",i=Ga(n),s=i?{topology:r,stripIndexFormat:i}:{topology:r};return e!==void 0&&(s.cullMode=e),t!==void 0&&(s.frontFace=t),a&&(s.unclippedDepth=!0),s}function Go(n,e,t,a,r){if(!(r===void 0||t+a<=r))throw na(`${n}.draw`,`${e} range [${t}, ${t+a}) exceeds parent geometry ${e} count ${r}.`)}function _n(n,e,t){if(!(t===void 0||Number.isInteger(t)&&t>=0))throw na(`${n}.draw`,`${e} must be an integer >= 0; received ${String(t)}.`)}function Nn(n,e,t){if(t!==void 0&&!(Number.isInteger(t)&&t>=0))throw new w({code:"VGPU-R1-DRAW-COUNT",message:`${e} of '${n}' must be an integer >= 0; received ${String(t)}. Use 0 only when you want to issue a valid draw with no vertices/instances.`,where:`${n}.draw`})}function hf(n,e){let t=e.blend===void 0?void 0:Jo(n,e.blend),a=e.writeMask===void 0?void 0:el(n,e.writeMask),r=e.colors===void 0?void 0:vf(n,e.colors),i=r?`${Yo(t,a)}@${r.map(Ff).join("@")}`:t||a!==void 0?Yo(t,a):void 0;return{blendState:t,writeMask:a,colorStates:r,fragmentKey:i}}function vf(n,e){if(!Array.isArray(e))throw Zt(n,`colors must be an array; received ${le(e)}.`);return e.map((t,a)=>{if(t==null)return null;if(typeof t!="object"||Array.isArray(t))throw Zt(n,`colors[${a}] must be null or { blend?, writeMask? }; received ${le(t)}.`);let r=t.blend===void 0?void 0:Jo(`${n}.colors[${a}]`,t.blend),i=t.writeMask===void 0?void 0:el(`${n}.colors[${a}]`,t.writeMask);return!r&&i===void 0?null:{blendState:r,writeMask:i}})}function Jo(n,e){if(e==="alpha")return Da({src:"src-alpha",dst:"one-minus-src-alpha"},{src:"one",dst:"one-minus-src-alpha"});if(e==="premultiplied")return Da({src:"one",dst:"one-minus-src-alpha"},{src:"one",dst:"one-minus-src-alpha"});if(e==="additive")return Da({src:"one",dst:"one"},{src:"one",dst:"one"});if(typeof e!="object"||e===null||!Uo(e.color))throw dr(n,e);let t=e.color,a=e.alpha;if(a!==void 0&&!Uo(a))throw dr(n,e);return Da(t,a??t)}function Uo(n){return typeof n=="object"&&n!==null&&typeof n.src=="string"&&typeof n.dst=="string"}function Da(n,e){return{color:Bo(n),alpha:Bo(e)}}function Bo(n){return{srcFactor:n.src,dstFactor:n.dst,operation:n.op??"add"}}function kf(n,e,t){if(e.blendConstant===void 0)return{};let a=e.blendConstant;if(!Array.isArray(a)||a.length!==4||a.some(r=>typeof r!="number"||!Number.isFinite(r)))throw cr(n,`received ${le(a)}; expected [r, g, b, a] finite numbers.`);if(!bf(t).some(r=>r&&xf(r)))throw cr(n,`no color target's effective blend uses a "constant"/"one-minus-constant" factor (colors[i].blend replaces the top-level blend for that target), so blendConstant would have no effect.`);return{blendConstant:{r:a[0],g:a[1],b:a[2],a:a[3]}}}function bf(n){return n.colorStates?n.colorStates.map(e=>e?.blendState??n.blendState):[n.blendState]}function xf(n){return[n.color.srcFactor,n.color.dstFactor,n.alpha.srcFactor,n.alpha.dstFactor].some(e=>e==="constant"||e==="one-minus-constant")}function wf(n,e){if(e===void 0)return{};if(typeof e!="object"||e===null||Array.isArray(e))throw kn(n,`received ${le(e)}; expected { vertex?, fragment? } entry point names.`);return e}function zf(n,e){return`en~${n?.name??""}~${e?.name??""}`}function Vo(n){return n.vertexShaderModule===n.fragmentShaderModule?[n.vertexShaderModule,n.pipelineLayout]:[n.vertexShaderModule,n.fragmentShaderModule,n.pipelineLayout]}function Sf(n,e,t){let a=t.cull===void 0?void 0:Nf(e,t.cull),r=t.frontFace===void 0?void 0:Mf(e,t.frontFace),i=t.unclippedDepth===void 0?void 0:_f(n,e,t.unclippedDepth);return{cullMode:a,frontFace:r,unclippedDepth:i}}function _f(n,e,t){if(typeof t!="boolean")throw pr(e,`received ${le(t)}; expected a boolean.`);if(t){if(!n.features.has("depth-clip-control"))throw pr(e,'the device lacks the "depth-clip-control" feature; request it at init: init({ requiredFeatures: ["depth-clip-control"] }) on an adapter that supports it.');return!0}}function Nf(n,e){if(e==="none"||e==="front"||e==="back")return e;throw ts(n,e)}function Mf(n,e){if(e==="ccw"||e==="cw")return e;throw as(n,e)}var Qo={depthWriteEnabled:!0,depthCompare:"less-equal"},Zo=["never","less","equal","less-equal","greater","not-equal","greater-equal","always"],jo=-2147483648,Wo=2147483647;function Ef(n,e){if(n.depth)return{format:n.depth,...e.depthState??Qo,...e.stencilState??{}}}function $f(n,e,t){if(t.depth===void 0)return{};let a=Pf(n,e,t.depth,t.geometry?.topology??"triangle-list");return{depthState:a,depthKey:Af(a)}}function Pf(n,e,t,a){if(t===!1)return{depthWriteEnabled:!1,depthCompare:"always"};if(typeof t!="object"||t===null)throw rn(e,`received ${le(t)}.`);if(t.write!==void 0&&typeof t.write!="boolean")throw rn(e,`write must be a boolean; received ${le(t.write)}.`);if(t.compare!==void 0&&!Zo.includes(t.compare))throw rn(e,`compare must be a GPUCompareFunction; received ${le(t.compare)}.`);if(t.bias!==void 0&&!Number.isInteger(t.bias))throw rn(e,`bias must be an integer (WebGPU depthBias is i32); received ${le(t.bias)}.`);if(t.bias!==void 0&&(t.bias<jo||t.bias>Wo))throw rn(e,`bias must fit in the i32 range [${jo}, ${Wo}] (WebGPU depthBias is i32); received ${le(t.bias)}.`);if(t.biasSlopeScale!==void 0&&!Number.isFinite(t.biasSlopeScale))throw rn(e,`biasSlopeScale must be a finite number; received ${le(t.biasSlopeScale)}.`);if(t.biasClamp!==void 0&&!Number.isFinite(t.biasClamp))throw rn(e,`biasClamp must be a finite number; received ${le(t.biasClamp)}.`);let r=t.bias??0,i=t.biasSlopeScale??0,s=t.biasClamp??0;if((r!==0||i!==0||s!==0)&&!a.startsWith("triangle"))throw rn(e,`bias, biasSlopeScale, and biasClamp must be 0 for "${a}" topology.`);if(s!==0&&n.isCompatibilityMode)throw rn(e,`biasClamp must be 0 on a compatibility-mode device; received ${le(t.biasClamp)}.`);return{depthWriteEnabled:t.write??!0,depthCompare:t.compare??"less-equal",...r!==0?{depthBias:r}:{},...i!==0?{depthBiasSlopeScale:i}:{},...s!==0?{depthBiasClamp:s}:{}}}function Af(n){return`${n.depthWriteEnabled?1:0}~${n.depthCompare}~${n.depthBias??0}~${n.depthBiasSlopeScale??0}~${n.depthBiasClamp??0}`}var If=["keep","zero","replace","invert","increment-clamp","decrement-clamp","increment-wrap","decrement-wrap"];function Tf(n,e){if(e.stencil===void 0)return{};let t=e.stencil;if(typeof t!="object"||t===null||Array.isArray(t))throw Rn(n,`received ${le(t)}; expected { front?, back?, readMask?, writeMask?, ref? }.`);let a=t.front===void 0?void 0:Ho(n,"front",t.front),r=t.back===void 0?void 0:Ho(n,"back",t.back);pi(n,"readMask",t.readMask),pi(n,"writeMask",t.writeMask),pi(n,"ref",t.ref);let i={...a?{stencilFront:a}:{},...r??a?{stencilBack:r??{...a}}:{},...t.readMask!==void 0?{stencilReadMask:t.readMask}:{},...t.writeMask!==void 0?{stencilWriteMask:t.writeMask}:{}},s=i.stencilFront!==void 0||i.stencilBack!==void 0||i.stencilReadMask!==void 0||i.stencilWriteMask!==void 0;return!s&&t.ref===void 0?{}:{...s?{stencilState:i,stencilKey:Rf(i)}:{},...t.ref!==void 0?{stencilRef:t.ref}:{}}}function Ho(n,e,t){if(typeof t!="object"||t===null||Array.isArray(t))throw Rn(n,`${e} must be a { compare?, fail?, depthFail?, pass? } object; received ${le(t)}.`);if(t.compare!==void 0&&!Zo.includes(t.compare))throw Rn(n,`${e}.compare must be a GPUCompareFunction; received ${le(t.compare)}.`);for(let[a,r]of[["fail",t.fail],["depthFail",t.depthFail],["pass",t.pass]])if(r!==void 0&&!If.includes(r))throw Rn(n,`${e}.${a} must be a GPUStencilOperation; received ${le(r)}.`);return{compare:t.compare??"always",failOp:t.fail??"keep",depthFailOp:t.depthFail??"keep",passOp:t.pass??"keep"}}function pi(n,e,t){if(t!==void 0&&(typeof t!="number"||!Number.isInteger(t)||t<0||t>4294967295))throw Rn(n,`${e} must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue is u32); received ${le(t)}.`)}function Rf(n){return`st~${Ko(n.stencilFront)}~${Ko(n.stencilBack)}~${n.stencilReadMask??4294967295}~${n.stencilWriteMask??4294967295}`}function Ko(n){return n?`${n.compare},${n.failOp},${n.depthFailOp},${n.passOp}`:"default"}function Lf(n,e){return{count:n.sampleCount??1,...e.multisampleState??{}}}function Of(n,e){if(e.multisample===void 0)return{};let t=e.multisample;if(typeof t!="object"||t===null||Array.isArray(t))throw ft(n,`received ${le(t)}; expected { alphaToCoverage?, mask? }.`);if(t.alphaToCoverage!==void 0&&typeof t.alphaToCoverage!="boolean")throw ft(n,`alphaToCoverage must be a boolean; received ${le(t.alphaToCoverage)}.`);if(t.mask!==void 0&&(typeof t.mask!="number"||!Number.isInteger(t.mask)||t.mask<0||t.mask>4294967295))throw ft(n,`mask must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUSampleMask is u32); received ${le(t.mask)}.`);let a={...t.alphaToCoverage!==void 0?{alphaToCoverageEnabled:t.alphaToCoverage}:{},...t.mask!==void 0?{mask:t.mask}:{}};return a.alphaToCoverageEnabled===void 0&&a.mask===void 0?{}:{multisampleState:a,multisampleKey:Cf(a)}}function Cf(n){return`ms~${n.alphaToCoverageEnabled?1:0}~${n.mask??4294967295}`}function el(n,e){if(!Array.isArray(e))throw ur(n,le(e));let t=0;for(let a of e)if(a==="r")t|=1;else if(a==="g")t|=2;else if(a==="b")t|=4;else if(a==="a")t|=8;else throw ur(n,le(a));return t}function Yo(n,e){return`${nl(n)};${e??15}`}function nl(n){if(!n)return"none;none";let e=n.color,t=n.alpha;return`${e.srcFactor},${e.dstFactor},${e.operation};${t.srcFactor},${t.dstFactor},${t.operation}`}function Ff(n){return n?`${n.blendState?nl(n.blendState):"inherit"};${n.writeMask??"inherit"}`:"inherit"}function le(n){if(typeof n=="string")return`"${n}"`;try{return JSON.stringify(n)??String(n)}catch{return String(n)}}function qf(n){return(xe(n,"writesDepth").depthState??Qo).depthWriteEnabled}function Df(n){let e=xe(n,"stencilWritingOps"),t=e.stencilState;if(!t||t.stencilWriteMask===0)return[];let a=e.cullMode??"none",r=[],i=(s,o)=>{if(o)for(let[l,c]of[["fail",o.failOp],["depthFail",o.depthFailOp],["pass",o.passOp]])c!==void 0&&c!=="keep"&&r.push(`${s}.${l}: "${c}"`)};return a!=="front"&&i("front",t.stencilFront),a!=="back"&&i("back",t.stencilBack),r}function tl(n,e,t,a={},r,i){n.encode(e,t,a,r,i)}function al(n){let e=yi.get(n);if(!e)throw new TypeError("Invalid Draw instance");return e}function xe(n,e="access"){let t=al(n);if("disposed"in t)throw fr(t.label,e);return t}function Xo(n,e,t,a){let r=(async()=>{await dn(n.device),Y(n.device,`${e}.validation`);let i=an(e,t,a);n.errorSink?await n.errorSink(i):console.error(i)})();return n.trackSettled?.(r),r}function Gf(){let n=new Set,e=new WeakMap,t;function a(i=16){for(let s=0;s<i;s+=1){t??=n.values();let o=t.next();if(o.done&&(t=n.values(),o=t.next(),o.done))return;o.value.deref()||n.delete(o.value)}}function r(){let i=[];for(let s of n){let o=s.deref();o?i.push(o):n.delete(s)}return t=void 0,i}return{add(i){if(a(),e.has(i))return;let s=new WeakRef(i);e.set(i,s),n.add(s)},delete(i){let s=e.get(i);s&&n.delete(s),e.delete(i)},list:r,markStale(i){let s=it;for(let o of r())try{o.markStale(i)}catch(l){s===it&&(s=l)}if(s!==it)throw s}}}function Uf(n,e,t){return n?Array.isArray(n)?n:n[e]??t:t}function Bf(n,e){let t=xe(n);return Ea(t.reflection.bindings,e,t.visibility).map(Vf)}function Vf(n){return n.buffer?{...n,buffer:{...n.buffer,hasDynamicOffset:!0}}:n}function jf(n,e){if(At(n)&&!ko())throw ta(e)}var rl=`
struct VgpuFullscreenVertexOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};
@vertex fn vgpu_fullscreen_vs(@builtin(vertex_index) vi: u32) -> VgpuFullscreenVertexOut {
  var pos = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var uv = array<vec2f, 3>(vec2f(0.0, 1.0), vec2f(2.0, 1.0), vec2f(0.0, -1.0));
  var out: VgpuFullscreenVertexOut;
  out.position = vec4f(pos[vi], 0.0, 1.0);
  out.uv = uv[vi];
  return out;
}
`,il=sl({name:"vgpu_fullscreen_vs",mangledName:"vgpu_fullscreen_vs",stage:"vertex",bindings:[],samplingPairs:[],inputs:[]});function sl(n){if(typeof n!="object"||n===null||Object.isFrozen(n))return n;for(let e of Object.values(n))sl(e);return Object.freeze(n)}function Qe(n,e,t={}){if("geometry"in t)throw te("effect","effect() never accepts vertex buffers; use draw(gpu, { shader, geometry: geometry(gpu, descriptor) }).");let a=ke(n,"effect"),r=Sn(a);return new gi(a.device,rt(e),t,r.binds,void 0,r.pipelines,r.shaderModules,r.pipelineLayouts,i=>a.reportError(i),i=>{a.trackDelivery(i)})}var ol=new WeakMap,gi=class{get gpu(){return Mn(this).gpu}dispose(){Mn(this).dispose()}constructor(e,t,a={},r,i,s,o,l,c,d){let p=a.entry;if(p&&typeof p=="object"&&"vertex"in p)throw kn(a.label??"effect","effect does not support vertex entry overrides.","effect");let m=t.reflection.entryPoints.some(v=>v.stage==="vertex")?void 0:{source:rl,entry:il},f=new Tt(e,t,{entry:p,set:a.set,label:a.label??"effect",blend:a.blend,writeMask:a.writeMask},r,i,s,o,l,c,d,m);ol.set(this,f)}set(e){return Mn(this).set(e),this}draw(e={}){Mn(this).draw(e)}compile(e){return Mn(this).compile(e).then(()=>this)}compileSync(e){return Mn(this).compileSync(e),this}encode(e,t,a={},r){tl(Mn(this),e,t,a,r)}get[tt](){return Mn(this)[tt]}};function Mn(n){let e=ol.get(n);if(!e)throw new TypeError("Invalid Effect instance");return e}function Ae(n,e,t={}){let a=ke(n,"compute"),r=Sn(a);return new vi(a.device,rt(e),t,r.binds,r.computePipelines,r.shaderModules,r.pipelineLayouts,i=>a.reportError(i),i=>{a.trackDelivery(i)})}var Wf=1,hi=new WeakMap,vi=class{id=Wf++;label;constructor(e,t,a={},r=Kn(),i=Gn(e),s=Zn(e),o=et(e),l=d=>console.error(d),c){Y(e,"Compute.constructor"),this.label=a.label??"compute";let d=this.label,p=t.reflection,m=Yf(p,d,a.entry),f=m.name,{constants:v,constantsKey:S}=Ia(d,a.constants,p.overrides,"compute"),E=St(e,d,p,Ma(p.bindings,[m])),T=o.get(E),$=s.get(t.wgsl,`${d}.shader`),P={label:`${d}.pipeline`,layout:T,compute:{module:$,entryPoint:f,...v?{constants:{...v}}:{}}},y=yo($,T,f,S),k=$a({device:e,label:d,reflection:p,bindGroupLayouts:E,cache:r,disposedError:I=>mr(d,I)}),_=new Set(gn(m,"bindings",d).map(I=>`${I.group}:${I.binding}`)),L=p.bindings.filter(I=>I.kind==="buffer"&&I.addressSpace==="storage"&&_.has(`${I.group}:${I.binding}`));hi.set(this,{device:e,reflection:p,entryPoint:f,setCore:k,bindGroupLayouts:E,pipelineLayout:T,shaderModule:$,descriptor:P,key:y,entry:m,storageBindings:L,pipelines:i,errorSink:l,trackSettled:c}),a.set&&this.set(a.set)}get device(){return Ne(this,"device").device}get reflection(){return Ne(this,"reflection").reflection}get entryPoint(){return Ne(this,"entryPoint").entryPoint}get setCore(){return Ne(this,"setCore").setCore}get bindGroupLayouts(){return Ne(this,"bindGroupLayouts").bindGroupLayouts}get pipelineLayout(){return Ne(this,"pipelineLayout").pipelineLayout}get shaderModule(){return Ne(this,"shaderModule").shaderModule}dispose(){let e=dl(this);"disposed"in e||(hi.set(this,{disposed:!0,label:this.label}),e.setCore.dispose())}set(e){let t=Ne(this,"set");return Y(t.device,`${this.label}.set`),t.setCore.set(e),this}get[ti](){return Ne(this,"frame"),this}get pipeline(){let e=Ne(this,"pipeline");return e.pipelines.getReady(e.key)}compile(){let e=Ne(this,"compile");Y(e.device,`${this.label}.compile`);let t=Hf(this.label,e),{descriptor:a,device:r,key:i,pipelines:s}=e;return s.getAsync(i,()=>(Kf(t),r.gpu.createComputePipelineAsync(a)),this.#e(e,"compile")).then(()=>{let l=Ne(this,"compile");return Y(l.device,`${this.label}.compile`),this},l=>{throw Ne(this,"compile"),l})}compileSync(){let e=Ne(this,"compileSync");return Y(e.device,`${this.label}.compileSync`),ll(this.label,e),e.pipelines.getSync(e.key,()=>e.device.gpu.createComputePipeline(e.descriptor),{...this.#e(e,"compileSync"),retry:!0}),this}dispatch(e,t,a){let r=Ne(this,"dispatch");Y(r.device,`${this.label}.dispatch`),r.setCore.preflight(),this.#t(r);let i=[],s=r.device.gpu.createCommandEncoder({label:`${this.label}.encoder`}),o=Ue(r.device,i,`${this.label}.begin`,()=>s.beginComputePass({label:`${this.label}.pass`}));try{this.encode(o,e,t,a,i)}catch(f){try{Ue(r.device,[],`${this.label}.end`,()=>o.end())}catch{}throw f}Ue(r.device,i,`${this.label}.end`,()=>o.end());let l=Ue(r.device,i,`${this.label}.finish`,()=>s.finish());Ue(r.device,i,`${this.label}.submit`,()=>r.device.gpu.queue.submit([l]));let{device:c,errorSink:d,trackSettled:p}=r,m=Promise.all([dn(c),Na(i,d)]).then(()=>{},f=>d(_a(`${this.label}.completion`,f)));p?.(m),m.catch(()=>{})}encode(e,t,a,r,i,s){let o=Ne(this,"encode");Y(o.device,`${this.label}.dispatch`),o.setCore.preflight();let l=typeof t=="object"&&t!==null?this.#n(o,t,a,r):void 0;if(!l)for(let[p,m]of[["x",t],["y",a??1],["z",r??1]]){let f=o.device.limits.maxComputeWorkgroupsPerDimension;if(typeof m!="number"||!Number.isInteger(m)||m<0||m>f)throw new w({code:"VGPU-COMPUTE-DISPATCH-INVALID",message:`Dispatch ${p} must be an integer in [0, ${f}]; received ${String(m)}.`,where:`${this.label}.dispatch`,detail:{label:this.label,entry:this.entryPoint,axis:p,limit:f},fix:"Pass workgroup counts within the granted device limit."})}this.#t(o),ll(this.label,o);let c=o.pipelines.getSync(o.key,()=>o.device.gpu.createComputePipeline(o.descriptor),this.#e(o,"dispatch")),d=o.pipelines.failure(o.key);Ue(o.device,i,`${this.label}.dispatch`,()=>{let p=o.setCore.bindGroups(s);e.setPipeline(c);for(let m of p)e.setBindGroup(m.group,m.bindGroup,m.offsets);l?e.dispatchWorkgroupsIndirect(l.buffer,l.offset):e.dispatchWorkgroups(t,a??1,r??1)},()=>d)}#e(e,t){return{where:`${this.label}.${t}`,dependencies:[e.shaderModule,e.pipelineLayout]}}#n(e,t,a,r){let i=`${this.label}.dispatch`;if(a!==void 0||r!==void 0)throw sn(this.label,"indirect cannot be combined with explicit workgroup counts in the same call; the GPU reads the counts from the buffer, so the CPU-side values would be ignored.",i);return La(this.label,i,t.indirect,"dispatchWorkgroupsIndirect",e.device)}#t(e){if(!e.storageBindings.length)return;let t=new Map;for(let a of e.storageBindings){let r=e.setCore.bindingState(a.name);if(!r)continue;let i=r.underlyingBuffer;i&&(t.has(i)||t.set(i,[]),t.get(i).push({writable:a.access!=="read"}))}for(let a of t.values())if(!(a.length<2)&&a.some(r=>r.writable))throw _s(`${this.label}.dispatch`)}};function dl(n){let e=hi.get(n);if(!e)throw new TypeError("Invalid Compute instance");return e}function Ne(n,e){let t=dl(n);if("disposed"in t)throw mr(t.label,e);return t}function Hf(n,e){let t=e.device.limits;return{label:n,entryPoint:e.entryPoint,size:e.entry.workgroupSize?[...e.entry.workgroupSize]:void 0,limits:{maxComputeWorkgroupSizeX:t.maxComputeWorkgroupSizeX,maxComputeWorkgroupSizeY:t.maxComputeWorkgroupSizeY,maxComputeWorkgroupSizeZ:t.maxComputeWorkgroupSizeZ,maxComputeInvocationsPerWorkgroup:t.maxComputeInvocationsPerWorkgroup}}}function Kf(n){cl(n.label,n.entryPoint,n.size,n.limits)}function ll(n,e){cl(n,e.entryPoint,e.entry.workgroupSize,e.device.limits)}function cl(n,e,t,a){if(!t||!t.every(Number.isFinite))return;let r=[["maxComputeWorkgroupSizeX",t[0],a.maxComputeWorkgroupSizeX],["maxComputeWorkgroupSizeY",t[1],a.maxComputeWorkgroupSizeY],["maxComputeWorkgroupSizeZ",t[2],a.maxComputeWorkgroupSizeZ],["maxComputeInvocationsPerWorkgroup",t[0]*t[1]*t[2],a.maxComputeInvocationsPerWorkgroup]];for(let[i,s,o]of r)if(!Number.isInteger(s)||s<1||s>o)throw new w({code:"VGPU-COMPUTE-WORKGROUP-INVALID",message:`Compute workgroup requires ${s} for ${i}; granted limit is ${o}.`,where:`${n}.compile`,detail:{label:n,entry:e,workgroupSize:[...t],limitName:i,limit:o},fix:`Reduce @workgroup_size or request a supported ${i} using init({ requiredLimits: ... }).`})}function Yf(n,e,t){let a=$t(e,n.entryPoints,"compute",t,"compute");if(!a)throw te(`${e}.compute`,"The compute shader requires a @compute entry point.");return a}var Xf=256,Jf=16*1024*1024,Rt=new WeakMap,ki=new WeakSet,Qf=1,Ba=class{device;#e=[];#n=new Map;#t=!1;constructor(e){this.device=e}capture(e,t){let a=this.#n.get(e.owner);return a?.revision!==e.revision&&(a=this.#a(e),this.#n.set(e.owner,a)),a.page.caches.add(t),a}flush(){for(let e of this.#e)this.device.gpu.queue.writeBuffer(e.buffer,0,e.bytes.buffer,0,Math.ceil(e.used/4)*4)}release(){if(this.#t)return;this.#t=!0;let e=ki.has(this.device)?void 0:Rt.get(this.device);for(let t of this.#e)if(e&&e.pages.length<Xf&&e.bytes+t.bytes.byteLength<=Jf){for(let a of t.caches)a.evictIdentity(fl(t),t.taken);e.pages.push(t),e.bytes+=t.bytes.byteLength}else ml(t);this.#e.length=0,this.#n.clear()}#a(e){let t=this.device.limits.minUniformBufferOffsetAlignment||256,a=e.bytes.byteLength,r=this.#e.at(-1),i=Math.ceil((r?.used??0)/t)*t;(!r||i+a>r.bytes.byteLength)&&(r=this.#s(a),this.#e.push(r),i=0),r.bytes.set(e.bytes,i),r.used=i+a;let s=r.ranges.get(i);return s?.identity.size!==a&&(s={resource:{buffer:r.buffer,offset:i,size:a},identity:{kind:fa,id:r.id,offset:i,size:a}},r.ranges.set(i,s)),{revision:e.revision,page:r,resource:s.resource,identity:s.identity}}#s(e){let t=Rt.get(this.device);!t&&!ki.has(this.device)&&Rt.set(this.device,t={pages:[],bytes:0});let a=t?.pages.findIndex(i=>i.bytes.byteLength>=e)??-1,r=a>=0?t.pages.splice(a,1)[0]:this.#r(e);return a>=0&&(t.bytes-=r.bytes.byteLength),r.used=0,r.taken=Os(),r}#r(e){let t=Math.min(this.device.limits.maxBufferSize,Math.max(65536,Math.ceil(e/4)*4)),a=this.device.gpu.createBuffer({label:"vgpu.frame.uniforms",size:t,usage:72});return{id:Qf++,buffer:a,bytes:new Uint8Array(t),used:0,taken:0,caches:new Set,ranges:new Map}}};function fl(n){return{kind:fa,id:n.id}}function ml(n){for(let e of n.caches)e.evictIdentity(fl(n));n.caches.clear(),n.buffer.destroy()}function ul(n){ki.add(n);for(let e of Rt.get(n)?.pages??[])ml(e);Rt.delete(n)}function $n(n,e){return em(ke(n,"frame")).frame(e)}var pl,Zf=xn("frame-runner");function em(n){return n.service(Zf,e=>{let t=Ta(e);return e.own("service",()=>ul(e.device)),new wi(()=>{let a=()=>{},r=new bi(e.device,void 0,i=>e.reportError(i),i=>{e.trackDelivery(i)},()=>a());return a=e.own("scheduler",()=>r.cancel()),r},()=>t.tick(),a=>{let r=e.own("scheduler",()=>a.stop()),i=e.stopOnLoss(()=>a.stop());return()=>{r(),i()}},a=>Y(e.device,a))})}var bi=class{device;defaultTarget;errorSink;trackSettled;releaseLifecycle;done=Promise.resolve();#e;#n=[];#t=[];#a;#s={capture:(e,t)=>(this.#a??=new Ba(this.device)).capture(e,t)};#r=new Set;#o=new Set;#d=!1;#i=!1;#l=!1;static{pl=e=>!(#d in e)||!e.#d&&!e.#i}constructor(e,t,a,r,i){this.device=e,this.defaultTarget=t,this.errorSink=a,this.trackSettled=r,this.releaseLifecycle=i,Y(e,"Frame.constructor"),this.#e=e.gpu.createCommandEncoder({label:"vgpu.frame"})}computePass(e,t){this.#m("Frame.computePass");let a=typeof e=="function"?e:t;if(typeof a!="function")throw new w({code:"VGPU-COMPUTE-PASS-INVALID",message:"computePass requires a synchronous callback.",where:"Frame.computePass"});let r=typeof e=="function"?"vgpu.computePass":e.label??"vgpu.computePass",i=Ue(this.device,this.#t,`${r}.begin`,()=>this.#e.beginComputePass({label:r}));this.#l=!0;let s=!0,o={dispatch:(c,d,p,m)=>{if(!s)throw new w({code:"VGPU-COMPUTE-PASS-CLOSED",message:"The compute pass callback has ended.",where:`${r}.dispatch`});Y(this.device,`${r}.dispatch`);let f=Eo(c);if(!f||f.device.gpu!==this.device.gpu)throw new w({code:"VGPU-COMPUTE-DEVICE-MISMATCH",message:"Expected a compute pipeline created for this frame's GPU device.",where:`${r}.dispatch`});f.encode(i,d,p,m,this.#t,this.#s)}},l=!1;try{let c=a(o);if(c&&typeof c.then=="function")throw Promise.resolve(c).catch(()=>{}),new w({code:"VGPU-COMPUTE-PASS-ASYNC",message:"computePass callbacks must be synchronous; await preparation before opening the frame.",where:"Frame.computePass"})}catch(c){throw l=!0,c}finally{s=!1,this.#l=!1;try{Ue(this.device,this.#t,`${r}.end`,()=>i.end())}catch(c){if(!l)throw c}}}#m(e){if(this.#i)throw ra(e);if(this.#d)throw ia(e);if(Y(this.device,e),this.#l)throw Hn(e)}pass(e,t){if(this.#i)throw ra("Frame.pass");if(Y(this.device,"Frame.pass"),this.#l)throw Hn("Frame.pass");if(this.#d&&!At(zn(e)?e:e.target))throw ia("Frame.pass");let a=zn(e),r=typeof t=="function"?t:S=>S.draw(t),i=a?e:e.target??this.defaultTarget;if(!i)throw ut("Frame.pass");if(At(i)&&this.#d)throw ta("Frame.pass");let s=a?void 0:e.clear,o=s===!1;if(o&&i.sampleCount===4)throw rs();let l=a?void 0:e.clearDepth;if(l!==void 0){if(typeof l!="number"||!(l>=0&&l<=1))throw yr(l);if(o)throw is();if(!i.depth)throw yr(l,"but the target has no depth attachment, so clearDepth would have no effect.","Create the target with depth: true (or a depth format), or drop clearDepth.")}let c=a?void 0:e.clearStencil;if(c!==void 0){if(typeof c!="number"||!Number.isInteger(c)||c<0||c>4294967295)throw gr(`received ${String(c)}; expected an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue).`);if(o)throw ss();let S=i.depth?.format;if(!qn(S))throw gr(`received ${String(c)}, but the target's depth format ${S?`"${S}"`:"(none)"} has no stencil aspect, so clearStencil would have no effect.`)}let d=a?void 0:e.depthReadOnly;if(d!==void 0&&typeof d!="boolean")throw bn(`received ${En(d)}; expected a boolean.`,"Pass depthReadOnly: true to open the pass with a read-only depth attachment, or omit it.");if(d){if(!i.depth)throw bn("is set, but the target has no depth attachment, so there is nothing to make read-only.","Create the target with depth: true (or a depth format), or drop depthReadOnly.");if(i.sampleCount===4)throw os();if(l!==void 0)throw bn("cannot be combined with clearDepth; a read-only depth aspect omits its load/store ops and is never cleared.","Remove clearDepth, or drop depthReadOnly.");if(c!==void 0)throw bn("cannot be combined with clearStencil; a read-only stencil aspect omits its load/store ops and is never cleared.","Remove clearStencil, or drop depthReadOnly.")}let p=a?void 0:sm(e.viewport,this.device.gpu.limits,i.size),m=a?void 0:om(e.scissor,i.size),f=[],v;try{let S=a||e.timer===void 0?void 0:this.#y(e.timer,i,f,rm),T=(a||e.visibility===void 0?void 0:this.#y(e.visibility,i,f,im))?.occlusion,$=i.renderPassDescriptor({clear:s===void 0||s===!0||s===!1?i.clearColor??Jn:s,preserve:o,clearDepth:l,clearStencil:c,depthReadOnly:d});S?.timestampWrites&&($={...$,timestampWrites:S.timestampWrites}),T&&($={...$,occlusionQuerySet:T.querySet}),v=this.#e.beginRenderPass($),p&&v.setViewport(p.x,p.y,p.width,p.height,p.minDepth,p.maxDepth),m&&v.setScissorRect(m[0],m[1],m[2],m[3]),this.#l=!0;try{r(new xi(v,i,this.#n,d===!0,T,this,P=>{if(Y(this.device,P),this.#i)throw ra(P);if(!this.#l)throw Hn(P)},this.#s))}finally{this.#l=!1}}catch(S){this.#g(f),_e(this.#n),this.#n.length=0,ua(this.device);try{v?.end()}catch{}throw S}ya(this.device,v,this.#n)}submit(){if(this.#d||this.#i)return;if(Y(this.device,"Frame.submit"),this.#l)throw Hn("Frame.submit");this.#d=!0,this.releaseLifecycle?.();try{for(let r of this.#h())r.finalizeFrame(this,this.#e)}catch(r){throw this.#a?.release(),this.#c(this.#u()),r}try{this.#a?.flush()}catch(r){throw this.#a?.release(),this.#c(this.#u()),r}let e,t=this.#n[0]?.context;t&&Cn(this.device,t);try{e=this.#t.length?Ue(this.device,this.#t,"Frame.finish",()=>this.#e.finish()):this.#e.finish()}catch(r){this.#c(this.#u());let i=t?Pe(this.device):void 0;_e(this.#n),i&&_e([i]);let s=i?.context??t;if(!s)throw this.#a?.release(),r;this.done=this.#p(this.#f(s.label,s.group,r));return}if(t){let r=Pe(this.device);r&&(this.#n[0]=this.#n[0]?Yn(r,this.#n[0]):r)}let a=this.#n[0]?.context;a&&Cn(this.device,a);try{this.#t.length?Ue(this.device,this.#t,"Frame.submit",()=>this.device.gpu.queue.submit([e])):this.device.gpu.queue.submit([e])}catch(r){this.#c(this.#u());let i=a?Pe(this.device):void 0;_e(this.#n),i&&_e([i]);let s=i?.context??a;if(!s)throw this.#a?.release(),r;this.done=this.#p(this.#f(s.label,s.group,r));return}if(a){let r=Pe(this.device);r&&(this.#n[0]=this.#n[0]?Yn(r,this.#n[0]):r)}for(let r of this.#h())r.frameSubmitted(this);this.#c(this.#o),this.done=this.#p(Promise.all([pa(this.device,this.#n,{errorSink:this.errorSink}),Na(this.#t,this.errorSink??(r=>console.error(r)))]).then(()=>{}))}cancel(){if(!this.#i){if(this.#d)throw ia("Frame.cancel");if(this.#l)throw Hn("Frame.cancel");this.#i=!0,this.#a?.release(),this.#t.length=0,this.releaseLifecycle?.(),this.#c(this.#u()),this.#r.clear(),this.#o.clear(),_e(this.#n),this.#n.length=0}}#c(e){for(let t of[...e])t.frameAbandoned(this)}#u(){return[...this.#r,...this.#o]}#g(e){for(let t of[...e])this.#r.delete(t),this.#o.add(t)}#h(){return[...this.#r].filter(e=>!this.#o.has(e))}#y(e,t,a,r){let i=Mo(e);if(!i)throw r(e);let s;try{s=i[ni]({frame:this,device:this.device,target:t})}catch(o){throw this.#g(this.#r),o}return this.#r.add(s.owner),a.push(s.owner),s}async#f(e,t,a){await dn(this.device),Y(this.device,"Frame.validation");let r=an(e,t,a);this.errorSink?await this.errorSink(r):console.error(r)}#p(e){let t=e.catch(a=>{let r=a instanceof w?a:new w({code:"VGPU-FRAME-COMPLETION",message:"GPU frame completion failed.",where:"Frame.done",cause:a});return this.errorSink?this.errorSink(r):console.error(r)}).finally(()=>this.#a?.release());return this.trackSettled?.(t),t}},xi=class{encoder;target;validations;depthReadOnly;occlusionSource;frame;assertFrameOpen;capture;#e=!1;constructor(e,t,a,r=!1,i,s,o,l){this.encoder=e,this.target=t,this.validations=a,this.depthReadOnly=r,this.occlusionSource=i,this.frame=s,this.assertFrameOpen=o,this.capture=l}draw(e,t={}){this.assertFrameOpen?.("FramePass.draw");let a=tm(e);this.depthReadOnly&&nm(a,this.target),a.encode(this.encoder,this.target,t,r=>this.validations.push(r),this.capture)}occlusion(e,t){if(this.assertFrameOpen?.("FramePass.occlusion"),!this.occlusionSource)throw cs();if(this.#e)throw fs();let a=this.occlusionSource.beginQuery(e,this.frame);this.encoder.beginOcclusionQuery(a),this.#e=!0;try{typeof t=="function"?t():this.draw(t)}finally{this.#e=!1,this.encoder.endOcclusionQuery()}}bundles(...e){if(this.assertFrameOpen?.("FramePass.bundles"),this.depthReadOnly)throw bn("pass cannot replay bundles: bundle records bundles with writable depth/stencil, and WebGPU only executes read-only-recorded bundles in a read-only pass.","Encode the draws directly with pass.draw(...) inside the depthReadOnly pass.","FramePass.bundles");let t=e.map(a=>No(a)??am());for(let a of t)a.assertReplayable(this.target);this.encoder.executeBundles(t.map(a=>a.gpu))}};function nm(n,e){if(n.writesDepth())throw bn(`pass cannot encode draw '${n.label}': its depth state writes depth (the default is write: true). Give the draw depth: { write: false } (or depth: false to disable depth testing).`,"Use depth: { write: false } on the draw, or open the pass without depthReadOnly.","FramePass.draw");if(qn(e.depth?.format)){let t=n.stencilWritingOps();if(t.length)throw bn(`pass cannot encode draw '${n.label}': its stencil ops can write (${t.join(", ")}), and the pass's stencil aspect is read-only too.`,'Use "keep" for those ops or stencil writeMask: 0, or open the pass without depthReadOnly.',"FramePass.draw")}}function tm(n){let e=_o(n);if(!e)throw new TypeError("Invalid Effect instance: pass.draw() expects a Draw or an Effect created by this library.");return e}function am(){throw new w({code:"VGPU-R3-BUNDLE-INVALID",message:"p.bundles() expected bundles created by bundle(gpu, { target }, cb).",where:"FramePass.bundles"})}function rm(n){return ls(`FramePassOptions.timer received ${En(n)}; expected a TimerSpan from timer.span(name).`,'Create const passTimer = timer(gpu) once, then pass passTimer.span("name") per pass.',"Frame.pass")}function im(n){return ds(`FramePassOptions.visibility received ${En(n)}; expected a Visibility from visibility(gpu).`,"Create const vis = visibility(gpu) once, then pass { target, visibility: vis } per pass.","Frame.pass")}function sm(n,e,t){if(n===void 0)return;if(typeof n!="object"||n===null||Array.isArray(n))throw on(`received ${En(n)}; expected { x?, y?, width, height, minDepth?, maxDepth? }.`);let{x:a=0,y:r=0,width:i,height:s,minDepth:o=0,maxDepth:l=1}=n;for(let[m,f]of[["x",a],["y",r],["width",i],["height",s],["minDepth",o],["maxDepth",l]])if(typeof f!="number"||!Number.isFinite(f))throw on(`${m} received ${En(f)}; expected a finite number.`);let c=e.maxTextureDimension2D,d=c*2,p=`target is ${t[0]}x${t[1]}px, device maxTextureDimension2D is ${c}`;if(!(i>=0&&i<=c))throw on(`width ${i} is outside [0, ${c}] (${p}).`);if(!(s>=0&&s<=c))throw on(`height ${s} is outside [0, ${c}] (${p}).`);if(!(a>=-d&&a+i<=d-1))throw on(`x ${a} with width ${i} is outside [${-d}, ${d-1}] (${p}).`);if(!(r>=-d&&r+s<=d-1))throw on(`y ${r} with height ${s} is outside [${-d}, ${d-1}] (${p}).`);if(!(o>=0&&o<=1))throw on(`minDepth ${o} is outside [0, 1].`);if(!(l>=0&&l<=1))throw on(`maxDepth ${l} is outside [0, 1].`);if(!(o<=l))throw on(`minDepth ${o} exceeds maxDepth ${l}.`);return{x:a,y:r,width:i,height:s,minDepth:o,maxDepth:l}}function om(n,e){if(n===void 0)return;if(!Array.isArray(n)||n.length!==4)throw ea(`received ${En(n)}; expected [x, y, width, height].`);let[t,a,r,i]=n;for(let[l,c]of[["x",t],["y",a],["width",r],["height",i]])if(typeof c!="number"||!Number.isInteger(c)||c<0)throw ea(`${l} received ${En(c)}; expected a non-negative integer.`);let[s,o]=e;if(t+r>s||a+i>o)throw ea(`[${t}, ${a}, ${r}, ${i}] exceeds the target's current size ${s}x${o}px (x + width <= ${s}, y + height <= ${o}).`);return[t,a,r,i]}function En(n){return typeof n=="string"?`'${n}'`:Array.isArray(n)?`[${n.map(e=>En(e)).join(", ")}]`:typeof n=="object"&&n!==null?"an object":String(n)}function lm(n){return n!==null&&(typeof n=="object"||typeof n=="function")&&typeof n.then=="function"}var wi=class{createFrame;advance;trackLoop;assertActive;#e=!1;constructor(e,t,a,r){this.createFrame=e,this.advance=t,this.trackLoop=a,this.assertActive=r}frame(e){return this.#n(e,"frame")}#n(e,t){if(this.#e||vo())throw aa();this.assertActive?.(t),this.#e=!0,bo();try{this.advance();let a=this.createFrame();if(e){try{let r=e(a);if(lm(r))throw Promise.resolve(r).catch(()=>{}),ws(t)}catch(r){if(pl(a))try{a.cancel()}catch{}throw r}a.submit()}return a}finally{xo(),this.#e=!1}}loop(e,t={}){let a=!1,r=globalThis.requestAnimationFrame??(f=>setTimeout(()=>f(performance.now()),16)),i=globalThis.cancelAnimationFrame??(f=>clearTimeout(f)),s=t.fps&&t.fps>0?1e3/t.fps:0,o,l=0,c,d=()=>{a=!0,i(l),c?.(),c=void 0},p=f=>{if(!a){if(cm(f,o,s)){o=f;try{this.#n(e,"frameLoop")}catch(v){throw d(),v}}a||(l=r(p))}};l=r(p);let m={stop:d};return c=this.trackLoop?.(m),m}},dm=1;function cm(n,e,t){return e===void 0||t<=0?!0:n-e>=t-dm}function zi(n){let e=[];for(let t of n)try{t.destroy()}catch(a){e.push(a)}if(e.length)throw e[0]}function Le(n,e){return new Si(ke(n,"target").device,e)}var Si=class{device;resourceIdentity=yn("render-target");#e=new Xe;#n=new Set;#t;#a;#s;#r=!1;#o=!1;options;constructor(e,t){this.device=e,jr(t,e),this.options=Object.freeze({...t,size:Object.freeze([...t.size]),...t.colors?{colors:Object.freeze(t.colors.map(a=>Object.freeze({...a})))}:{}}),this.#s=t.clearColor===void 0?Jn:Qn(t.clearColor,"target.clearColor"),this.#t=this.options.size,this.#a=this.#l(this.#t)}get gpu(){return this.color.gpu}get size(){return this.#t}get texelSize(){return[1/this.#t[0],1/this.#t[1]]}get color(){return this.#a.colors[0]}get colors(){return this.#a.colors}get depth(){return this.#a.depth}get format(){return Mt(this.options)[0]?.format??"rgba8unorm"}get clearColor(){return Nt(this.#s)}set clearColor(e){this.#s=Qn(e,"target.clearColor")}get sampleCount(){return Vr(this.options)}resize(e){if(this.#d("Target.resize"),this.#o)throw new w({code:"VGPU-TARGET-RESIZE-REENTRANT",message:"Cannot resize a target from its replacement callbacks.",where:"Target.resize"});if(jr({...this.options,size:e},this.device),!Dn(this.#t,e)){this.#o=!0;try{let t=Object.freeze([...e]),a=this.#l(t),r=this.#a;this.#t=t,this.#a=a;try{this.#i()}finally{zi(r.all)}}finally{this.#o=!1}}}onDestroy(e){return this.#e.onDestroy(this,e)}onTexturesRecreated(e){return this.#d("Target.onTexturesRecreated"),this.#n.add(e),()=>{this.#n.delete(e)}}destroy(){if(!this.#r){this.#r=!0;try{this.#e.emit(this)}finally{this.#n.clear(),zi(this.#a.all)}}}renderPassDescriptor(e={}){this.#d("Target.renderPassDescriptor");let{clear:t=[0,0,0,1],preserve:a,clearDepth:r,clearStencil:i,depthReadOnly:s}=e;return{colorAttachments:this.colors.map((o,l)=>Pa(o,this.#a.msaaColors?.[l],t,a)),depthStencilAttachment:this.depth?Aa(this.depth,a,r,i,s):void 0}}#d(e){if(this.#r)throw new w({code:"VGPU-TARGET-DESTROYED",message:`Target '${this.options.label??"target"}' is destroyed.`,where:e,fix:"Create a new target; destroyed targets cannot be resized or rendered."});Y(this.device,e)}#i(){let e=[];for(let t of[...this.#n])try{t()}catch(a){e.push(a)}if(e.length)throw e[0]}#l(e){let t=[],a=r=>{let i=this.device.createTexture(r);return t.push(i),i};try{let r=this.#m(e,a),i=this.sampleCount===4?this.#c(e,a):void 0,s=this.#u(e,a);return{colors:Object.freeze(r),msaaColors:i&&Object.freeze(i),depth:s,all:t}}catch(r){try{zi(t)}catch{}throw r}}#m(e,t){return Mt(this.options).map((a,r)=>t({kind:"2d",size:e,format:a.format,usage:["render_attachment","texture_binding","copy_src"],sampleCount:1,label:this.options.label?`${this.options.label}.color${r}.resolve`:void 0}))}#c(e,t){return Mt(this.options).map((a,r)=>t({kind:"2d",size:e,format:a.format,usage:["render_attachment"],sampleCount:4,label:this.options.label?`${this.options.label}.color${r}`:void 0}))}#u(e,t){let a=Br(this.options);return a?t({kind:"2d",size:e,format:a,usage:["render_attachment","texture_binding"],sampleCount:this.sampleCount,label:this.options.label?`${this.options.label}.depth`:void 0}):void 0}};function Ve(n,e,t="read-write"){let a=ke(n,"storage"),r=typeof t=="string"?{access:t}:t,i=fm(a.device,e,r.access??"read-write",void 0,r.indirect??!1);return la(a,i,s=>s.destroy(),s=>{i.onDestroy(s)})}var _i=class n{size;access;buffer;constructor(e,t){this.buffer=e,this.access=t,this.size=e.options.size}static create(e,t,a,r,i=!1){let s=i?["storage","copy_dst","copy_src","indirect"]:["storage","copy_dst","copy_src"],o=e.createBuffer({size:t,usage:s,label:r});return new n(o,a)}read(){return this.buffer.read(this.size)}write(e,t=0){this.buffer.write(mm(e),t)}get gpu(){return this.buffer.gpu}get resourceIdentity(){return this.buffer.resourceIdentity}onDestroy(e){return this.buffer.onDestroy(e)}destroy(){this.buffer.destroy()}};function fm(n,e,t,a,r=!1){return _i.create(n,e,t,a,r)}function mm(n){if(n instanceof ArrayBuffer||ArrayBuffer.isView(n))return n;throw new TypeError("StorageBuffer.write() requires ArrayBuffer or ArrayBufferView.")}function Va(n,e){let t=ke(n,"texture"),a=t.device.createTexture(e);return la(t,a,r=>r.destroy(),r=>{a.onDestroy(r)})}function yl(n){return xr("browser",n)}var Q={trace:{version:2,wgsl:`struct Job { box: vec4f, first: u32, count: u32, at: u32, n: u32 }
@group(0) @binding(0) var<uniform> job: Job;
@group(0) @binding(1) var<storage, read> edges: array<vec4f>;
@group(0) @binding(2) var<storage, read_write> fields: array<f32>;
@compute @workgroup_size(16, 16) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= job.n || id.y >= job.n) { return; }
  let p = job.box.xy + (vec2f(id.xy) + 0.5) / f32(job.n) * job.box.zw;
  var best = 1e30;
  var inside = false;
  for (var k = job.first; k < job.first + job.count; k++) {
    let e = edges[k];
    let d = e.zw - e.xy;
    let m = p - e.xy;
    let w = m - d * clamp(dot(m, d) / max(dot(d, d), 1e-12), 0.0, 1.0);
    best = min(best, dot(w, w));
    if ((e.y > p.y) != (e.w > p.y)) {
      if (p.x < e.x + m.y * d.x / d.y) { inside = !inside; }
    }
  }
  fields[job.at + id.y * job.n + id.x] = select(1.0, -1.0, inside) * sqrt(best);
}
`,reflection:{bindings:[{group:0,binding:0,name:"job",mangledName:"job",type:{kind:"identifier",name:"Job",mangledName:"_vgsl_60350dc1__Job"},kind:"buffer",addressSpace:"uniform",struct:{name:"Job",mangledName:"_vgsl_60350dc1__Job",members:[{name:"box",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"first",type:{kind:"scalar",name:"u32"}},{name:"count",type:{kind:"scalar",name:"u32"}},{name:"at",type:{kind:"scalar",name:"u32"}},{name:"n",type:{kind:"scalar",name:"u32"}}]},layout:{name:"job",mangledName:"job",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Job",mangledName:"_vgsl_60350dc1__Job"},align:16,size:32,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"first",offset:16,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"first",mangledName:"first",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"count",offset:20,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"at",offset:24,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"at",mangledName:"at",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"n",offset:28,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"n",mangledName:"n",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:32}}},{group:0,binding:1,name:"edges",mangledName:"edges",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"edges",mangledName:"edges",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"edges[]",mangledName:"edges[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"fields",mangledName:"fields",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"cs_main",mangledName:"cs_main",stage:"compute",workgroupSize:[16,16,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Job",mangledName:"_vgsl_60350dc1__Job",members:[{name:"box",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"first",type:{kind:"scalar",name:"u32"}},{name:"count",type:{kind:"scalar",name:"u32"}},{name:"at",type:{kind:"scalar",name:"u32"}},{name:"n",type:{kind:"scalar",name:"u32"}}]}],hostShareableLayouts:[{name:"job",mangledName:"job",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Job",mangledName:"_vgsl_60350dc1__Job"},align:16,size:32,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"first",offset:16,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"first",mangledName:"first",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"count",offset:20,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"at",offset:24,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"at",mangledName:"at",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"n",offset:28,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"n",mangledName:"n",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}}]},{name:"edges",mangledName:"edges",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"edges[]",mangledName:"edges[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:4960dc7b6950dce1",producer:"@vgpu/wgsl/prepare-v2"},finer:{version:2,wgsl:`struct Job { from_: u32, n: u32, at: u32, m: u32 }
@group(0) @binding(0) var<uniform> job: Job;
@group(0) @binding(1) var<storage, read> rough: array<f32>;
@group(0) @binding(2) var<storage, read_write> fields: array<f32>;
fn weigh(t: f32) -> vec4f {
  let s = 1.0 - t;
  return vec4f(s * s * s, 3.0 * t * t * t - 6.0 * t * t + 4.0, -3.0 * t * t * t + 3.0 * t * t + 3.0 * t + 1.0, t * t * t) / 6.0;
}
@compute @workgroup_size(16, 16) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= job.m || id.y >= job.m) { return; }
  let f = (vec2f(id.xy) + 0.5) / f32(job.m) * f32(job.n) - 0.5;
  let i = floor(f);
  let wx = weigh(f.x - i.x);
  let wy = weigh(f.y - i.y);
  let most = i32(job.n) - 1;
  var sum = 0.0;
  for (var y = 0; y < 4; y++) {
    let row = clamp(i32(i.y) - 1 + y, 0, most) * i32(job.n);
    var line = 0.0;
    for (var x = 0; x < 4; x++) { line += wx[x] * rough[job.from_ + u32(row + clamp(i32(i.x) - 1 + x, 0, most))]; }
    sum += wy[y] * line;
  }
  fields[job.at + id.y * job.m + id.x] = sum;
}
`,reflection:{bindings:[{group:0,binding:0,name:"job",mangledName:"job",type:{kind:"identifier",name:"Job",mangledName:"_vgsl_a74a43ae__Job"},kind:"buffer",addressSpace:"uniform",struct:{name:"Job",mangledName:"_vgsl_a74a43ae__Job",members:[{name:"from_",type:{kind:"scalar",name:"u32"}},{name:"n",type:{kind:"scalar",name:"u32"}},{name:"at",type:{kind:"scalar",name:"u32"}},{name:"m",type:{kind:"scalar",name:"u32"}}]},layout:{name:"job",mangledName:"job",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Job",mangledName:"_vgsl_a74a43ae__Job"},align:4,size:16,members:[{name:"from_",offset:0,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"from_",mangledName:"from_",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"n",offset:4,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"n",mangledName:"n",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"at",offset:8,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"at",mangledName:"at",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"m",offset:12,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}},{group:0,binding:1,name:"rough",mangledName:"rough",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"rough",mangledName:"rough",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"rough[]",mangledName:"rough[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:2,name:"fields",mangledName:"fields",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"cs_main",mangledName:"cs_main",stage:"compute",workgroupSize:[16,16,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Job",mangledName:"_vgsl_a74a43ae__Job",members:[{name:"from_",type:{kind:"scalar",name:"u32"}},{name:"n",type:{kind:"scalar",name:"u32"}},{name:"at",type:{kind:"scalar",name:"u32"}},{name:"m",type:{kind:"scalar",name:"u32"}}]}],hostShareableLayouts:[{name:"job",mangledName:"job",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Job",mangledName:"_vgsl_a74a43ae__Job"},align:4,size:16,members:[{name:"from_",offset:0,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"from_",mangledName:"from_",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"n",offset:4,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"n",mangledName:"n",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"at",offset:8,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"at",mangledName:"at",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}},{name:"m",offset:12,align:4,size:4,type:{kind:"scalar",name:"u32"},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"u32"},align:4,size:4}}]},{name:"rough",mangledName:"rough",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"rough[]",mangledName:"rough[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:4c3058ff1e3ea3a5",producer:"@vgpu/wgsl/prepare-v2"},partFilm:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

override TYPE: u32 = 0u;
@group(0) @binding(2) var<storage, read> solids: array<vec4f>;

struct Part {
  @builtin(position) at: vec4f,
  @location(0) @interpolate(linear) px: vec2f,
  @location(1) @interpolate(flat) a: vec4f,
  @location(2) @interpolate(flat) b: vec4f,
  @location(3) @interpolate(flat) c: vec4f,
  @location(4) @interpolate(flat) e: vec4f,
  @location(5) @interpolate(flat) m: vec4f,
}

fn miss() -> vec2f { return vec2f(1.0, 0.0); }
fn both(a: vec2f, b: vec2f) -> vec2f { return vec2f(max(a.x, b.x), min(a.y, b.y)); }
fn span(a: vec2f) -> f32 { return max(0.0, a.y - a.x); }
fn ballIv(r: Ray, c: vec3f, rad: f32) -> vec2f {
  let m = r.o - c;
  let b = dot(m, r.d);
  let w = m - r.d * b;
  let disc = rad * rad - dot(w, w);
  if (disc < 0.0) { return miss(); }
  let s = sqrt(disc);
  return vec2f(-b - s, -b + s);
}
fn slabIv(r: Ray, c: vec3f, a: vec3f, h: f32) -> vec2f {
  let da = dot(r.d, a);
  let oa = dot(r.o - c, a);
  if (abs(da) < 1e-6) { return select(miss(), vec2f(-1e9, 1e9), abs(oa) <= h); }
  let t0 = (-h - oa) / da;
  let t1 = (h - oa) / da;
  return vec2f(min(t0, t1), max(t0, t1));
}
fn pipeIv(r: Ray, c: vec3f, a: vec3f, rad: f32) -> vec2f {
  let m = r.o - c;
  let dp = r.d - a * dot(r.d, a);
  let mp = m - a * dot(m, a);
  let A = dot(dp, dp);
  if (A < 1e-7) { return select(miss(), vec2f(-1e9, 1e9), dot(mp, mp) <= rad * rad); }
  let B = dot(dp, mp) / A;
  let w = mp - dp * B;
  let disc = (rad * rad - dot(w, w)) / A;
  if (disc < 0.0) { return miss(); }
  let s = sqrt(disc);
  return vec2f(-B - s, -B + s);
}
fn capsuleIv(r: Ray, p0: vec3f, p1: vec3f, rad: f32) -> vec2f {
  let ab = p1 - p0;
  let len = length(ab);
  let s0 = ballIv(r, p0, rad);
  if (len < 1e-5) { return s0; }
  let a = ab / len;
  let c = (p0 + p1) * 0.5;
  let s1 = ballIv(r, p1, rad);
  let body = both(pipeIv(r, c, a, rad), slabIv(r, c, a, len * 0.5));
  var t = vec2f(1e9, -1e9);
  if (body.x <= body.y) { t = vec2f(min(t.x, body.x), max(t.y, body.y)); }
  if (s0.x <= s0.y) { t = vec2f(min(t.x, s0.x), max(t.y, s0.y)); }
  if (s1.x <= s1.y) { t = vec2f(min(t.x, s1.x), max(t.y, s1.y)); }
  return select(t, miss(), t.y < t.x);
}
fn foldIv(o: f32, d: f32, most: f32) -> vec2f {
  if (abs(d) < 1e-6) { return select(miss(), vec2f(-1e9, 1e9), o <= most); }
  let t = (most - o) / d;
  return select(vec2f(t, 1e9), vec2f(-1e9, t), d > 0.0);
}
fn canIv(r: Ray, c: vec3f, a: vec3f, rad: f32, h: f32) -> vec2f { return both(pipeIv(r, c, a, rad), slabIv(r, c, a, h)); }
fn sdBox(p: vec3f, b: vec3f, k: f32) -> f32 {
  let q = abs(p) - (b - vec3f(k));
  return length(max(q, vec3f(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0) - k;
}
fn boxIv(r: Ray, c: vec3f, u: vec3f, v: vec3f, h: vec3f, k: f32) -> vec2f {
  let w = cross(u, v);
  let m = r.o - c;
  let lo = vec3f(dot(m, u), dot(m, v), dot(m, w));
  var ld = vec3f(dot(r.d, u), dot(r.d, v), dot(r.d, w));
  ld = select(ld, vec3f(1e-7), abs(ld) < vec3f(1e-7));
  let t0 = (-h - lo) / ld;
  let t1 = (h - lo) / ld;
  let tn = min(t0, t1);
  let tf = max(t0, t1);
  var iv = vec2f(max(tn.x, max(tn.y, tn.z)), min(tf.x, min(tf.y, tf.z)));
  if (iv.x > iv.y) { return miss(); }
  if (k > 0.001) {
    for (var i = 0; i < 6; i++) {
      iv.x += max(sdBox(lo + ld * iv.x, h, k), 0.0);
      iv.y -= max(sdBox(lo + ld * iv.y, h, k), 0.0);
    }
  }
  return iv;
}
fn domeIv(r: Ray, c: vec3f, a: vec3f, rad: f32, te: f32, rise: vec2f) -> vec2f {
  let lo = -te * 0.5 - rise.x;
  let hi = te * 0.5 + rise.y;
  var iv = both(pipeIv(r, c, a, rad), slabIv(r, c + a * (lo + hi) * 0.5, a, (hi - lo) * 0.5));
  if (rise.x > 0.002) { let R = (rad * rad + rise.x * rise.x) / (2.0 * rise.x); iv = both(iv, ballIv(r, c + a * (lo + R), R)); }
  if (rise.y > 0.002) { let R = (rad * rad + rise.y * rise.y) / (2.0 * rise.y); iv = both(iv, ballIv(r, c + a * (hi - R), R)); }
  return iv;
}
fn lensIv(r: Ray, c: vec3f, a: vec3f, rad: f32, tc: f32, te: f32) -> vec2f {
  var iv = canIv(r, c, a, rad, tc * 0.5);
  let hc = (tc - te) * 0.5;
  if (hc > 0.002) {
    let R = (rad * rad + hc * hc) / (2.0 * hc);
    iv = both(iv, both(ballIv(r, c - a * (R - tc * 0.5), R), ballIv(r, c + a * (R - tc * 0.5), R)));
  }
  return iv;
}

struct Sight { g: vec2f, m: vec2f }
struct Taper { slab: vec2f, cut: vec2f, outer: vec2f, inner: vec2f, len: f32 }
fn sightAt(px: vec2f, i: u32, c: vec3f) -> Sight {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let g = (scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s) / (scene.cone.y - scene.cone.x);
  return Sight(g, s + g * (c.z - scene.cone.x) - c.xy);
}
fn arcUp(a: vec3f) -> vec3f {
  let s = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), abs(a.z) < 0.9);
  return normalize(s - a * dot(a, s));
}
fn wallIv(da: f32, oa: f32, dd: f32, dm: f32, mm: f32, mid: f32, k: f32) -> vec2f {
  let R = mid + k * oa;
  let A0 = dd - da * da * (1.0 + k * k);
  let A = select(A0, 1e-6, abs(A0) < 1e-6);
  let B = dm - da * (oa + k * R);
  let C = mm - oa * oa - R * R;
  let disc = B * B - A * C;
  if (disc <= 0.0) { return select(miss(), vec2f(-1e9, 1e9), A < 0.0); }
  let s = sqrt(disc);
  let q = select(-(B + s), s - B, B < 0.0);
  let ta = q / A;
  let tb = C / q;
  let lo = min(ta, tb);
  let hi = max(ta, tb);
  if (A > 0.0) { return vec2f(lo, hi); }
  return select(vec2f(-1e9, lo), vec2f(hi, 1e9), k * da > 0.0);
}
fn taperOf(f: Part, w: vec3f, s: Sight) -> Taper {
  var out: Taper;
  let dd = 1.0 + dot(s.g, s.g);
  let dm = dot(s.g, s.m);
  let mm = dot(s.m, s.m);
  let oa = dot(s.m, f.b.xy);
  let da0 = dot(s.g, f.b.xy) + f.b.z;
  let da = select(da0, 1e-7, abs(da0) < 1e-7);
  let t0 = (-f.c.z - oa) / da;
  let t1 = (f.c.z - oa) / da;
  out.len = sqrt(dd);
  out.slab = vec2f(min(t0, t1), max(t0, t1));
  out.cut = vec2f(-1e9, 1e9);
  if (f.a.w < 1e8) {
    let du = (dot(s.g, f.e.xy) + f.e.z) * f.a.w;
    let mu = dot(s.m, f.e.xy) * f.a.w;
    let dw = dot(s.g, w.xy) + w.z;
    let mw = dot(s.m, w.xy);
    let d0 = vec2f(du + dw, du - dw);
    let d = select(d0, vec2f(1e-7), abs(d0) < vec2f(1e-7));
    let t = vec2f(-mu - mw, mw - mu) / d;
    let from_ = select(vec2f(-1e9), t, d > vec2f(0.0));
    let to = select(t, vec2f(1e9), d > vec2f(0.0));
    out.cut = vec2f(max(from_.x, from_.y), min(to.x, to.y));
  }
  out.outer = wallIv(da, oa, dd, dm, mm, f.c.x, f.c.y);
  out.inner = miss();
  if (f.b.w > 0.0) { out.inner = wallIv(da, oa, dd, dm, mm, f.b.w, f.c.w); }
  return out;
}
fn taperSegs(s: Taper) -> vec4f {
  let iv = both(s.slab, s.cut);
  let inner = both(iv, s.inner);
  var a = both(iv, s.outer);
  if (a.x >= a.y) { return vec4f(miss(), miss()); }
  if (inner.x >= inner.y) { return vec4f(a, miss()); }
  let b = vec2f(inner.y, a.y);
  a = vec2f(a.x, inner.x);
  if (a.x >= a.y) { return vec4f(b, miss()); }
  return vec4f(a, b);
}

fn linkIv(f: Part, r: Ray, rad: f32) -> vec2f {
  var iv = capsuleIv(r, f.a.xyz, f.b.xyz, rad);
  if (f.c.w > 0.5) { iv = both(iv, foldIv(dot(r.o - f.b.xyz, f.c.xyz), dot(r.d, f.c.xyz), 0.0)); }
  if (f.e.w > 0.5) { iv = both(iv, foldIv(dot(f.a.xyz - r.o, f.e.xyz), -dot(r.d, f.e.xyz), 0.0)); }
  return iv;
}
fn tiltOf(v: f32) -> vec2f {
  let k = v - 1.0;
  let a = floor(k / 2048.0);
  return (vec2f(a, k - a * 2048.0) - vec2f(1024.0)) / 512.0;
}
struct Bar { o: vec3f, d: vec3f, iv: vec2f, tube: vec2f, t0: vec2f, t1: vec2f, reach: f32, open: bool }
fn barOf(f: Part, r: Ray) -> Bar {
  let w = cross(f.b.xyz, f.c.xyz);
  let m = r.o - f.a.xyz;
  var b: Bar;
  b.o = vec3f(dot(m, f.b.xyz), dot(m, f.c.xyz), dot(m, w));
  let d = vec3f(dot(r.d, f.b.xyz), dot(r.d, f.c.xyz), dot(r.d, w));
  b.d = select(d, vec3f(1e-7), abs(d) < vec3f(1e-7));
  b.reach = f.e.x - f.e.z;
  var ends = vec2f(-f.e.x, f.e.x);
  var cut = vec2f(-1e9, 1e9);
  if (f.b.w > 0.5) {
    b.t0 = tiltOf(f.b.w);
    ends.x = -b.reach - dot(abs(b.t0), f.e.yz);
    cut = foldIv(-b.o.x - dot(b.t0, b.o.yz), -b.d.x - dot(b.t0, b.d.yz), b.reach);
  }
  if (f.c.w > 0.5) {
    b.t1 = tiltOf(f.c.w);
    ends.y = b.reach + dot(abs(b.t1), f.e.yz);
    cut = both(cut, foldIv(b.o.x + dot(b.t1, b.o.yz), b.d.x + dot(b.t1, b.d.yz), b.reach));
  }
  let y = vec2f(-f.e.y - b.o.y, f.e.y - b.o.y) / b.d.y;
  let z = vec2f(-f.e.z - b.o.z, f.e.z - b.o.z) / b.d.z;
  b.tube = both(vec2f(min(y.x, y.y), max(y.x, y.y)), vec2f(min(z.x, z.y), max(z.x, z.y)));
  let x = (ends - vec2f(b.o.x)) / b.d.x;
  let along = vec2f(min(x.x, x.y), max(x.x, x.y));
  b.iv = both(both(b.tube, along), cut);
  let hits = select(f.c.w, f.b.w, b.d.x > 0.0);
  b.open = hits < 0.5 && along.x >= b.tube.x && b.iv.x <= along.x + 1e-4;
  return b;
}
fn linked(f: Part) -> bool { return (TYPE == 1u && f.c.w + f.e.w > 0.5) || (TYPE == 3u && f.b.w + f.c.w > 0.5); }
fn corner(i: u32) -> vec2f {
  return vec2f(f32((0x32u >> i) & 1u), f32((0x2cu >> i) & 1u)) * 2.0 - 1.0;
}

@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Part {
  let i0 = solids[ii * 5u];
  let i1 = solids[ii * 5u + 1u];
  let i2 = solids[ii * 5u + 2u];
  let i3 = solids[ii * 5u + 3u];
  let i4 = solids[ii * 5u + 4u];
  let st = partOf(i0.z);
  let k = corner(vi);
  var out: Part;
  if (scene.more.y > 0.5 && st.w < 0.5) { out.at = vec4f(2.0, 2.0, 0.0, 1.0); return out; }
  out.m = vec4f(i0.y, fract(i2.w), st.w, baseOf(i2.w));
  let c = toView(i1.xyz + st.xyz);
  var px: vec2f;
  if (TYPE == 0u) {
    px = toPx(c) + k * (i1.w * stretch(c.z - i1.w) * scene.view.x + padPx(c, i1.w));
    out.a = vec4f(c, i1.w);
  } else if (TYPE == 1u) {
    let p1 = toView(i2.xyz + st.xyz);
    let r = i3.x;
    let e0 = toPx(c);
    let e1 = toPx(p1);
    var dir = e1 - e0;
    let len = length(dir);
    dir = select(vec2f(1.0, 0.0), dir / max(len, 1e-6), len > 1e-4);
    let w = max(r * stretch(c.z - r) * scene.view.x + padPx(c, r), r * stretch(p1.z - r) * scene.view.x + padPx(p1, r));
    px = select(e0 - dir * w, e1 + dir * w, k.x > 0.0) + vec2f(-dir.y, dir.x) * w * k.y;
    let d1 = p1 - c;
    let d2 = toView(i4.xyz + st.xyz) - p1;
    let u1 = select(vec3f(0.0, 0.0, 1.0), d1 / max(length(d1), 1e-9), length(d1) > 1e-6);
    let s = u1 + select(u1, d2 / max(length(d2), 1e-9), length(d2) > 1e-6);
    let fold = vec3f(i1.w, i3.zw);
    out.a = vec4f(c, r);
    out.b = vec4f(p1, i3.y);
    out.c = vec4f(select(u1, s / max(length(s), 1e-9), length(s) > 0.1), i4.w);
    out.e = vec4f(toView(fold), select(0.0, 1.0, dot(fold, fold) > 0.5));
  } else {
    let u = toView(i2.xyz);
    var dir = vec2f(1.0, 0.0);
    var turn = 0.0;
    var along: f32;
    var wide: f32;
    var deep: f32;
    if (TYPE == 3u) {
      let v = toView(i3.xyz);
      let w = cross(u, v);
      var h = i4.xyz;
      let bent = max(select(0.0, dot(abs(tiltOf(i1.w)), h.yz), i1.w > 0.5), select(0.0, dot(abs(tiltOf(i3.w)), h.yz), i3.w > 0.5));
      h.x += max(0.0, bent - h.z);
      let pu = u * h.x;
      let pv = v * h.y;
      let pw = w * h.z;
      let lu = length(pu.xy);
      let lv = length(pv.xy);
      let lw = length(pw.xy);
      let big = select(select(pw.xy, pv.xy, lv >= lw), pu.xy, lu >= max(lv, lw));
      let bl = max(lu, max(lv, lw));
      dir = select(dir, big / max(bl, 1e-6), bl > 1e-6);
      let perp = vec2f(-dir.y, dir.x);
      along = abs(dot(pu.xy, dir)) + abs(dot(pv.xy, dir)) + abs(dot(pw.xy, dir));
      wide = abs(dot(pu.xy, perp)) + abs(dot(pv.xy, perp)) + abs(dot(pw.xy, perp));
      deep = abs(pu.z) + abs(pv.z) + abs(pw.z);
      out.b = vec4f(u, i1.w);
      out.c = vec4f(v, i3.w);
      out.e = i4;
    } else {
      let r = select(i3.x, max(i3.x, i3.y), TYPE == 5u);
      let h = select(i3.z, i3.y * 0.5, TYPE == 4u);
      let ul = length(u.xy);
      dir = select(dir, u.xy / max(ul, 1e-6), ul > 1e-4);
      let perp = vec2f(-dir.y, dir.x);
      along = ul * h + r * sqrt(max(0.0, 1.0 - ul * ul));
      wide = r;
      deep = abs(u.z) * h + r * sqrt(max(0.0, 1.0 - u.z * u.z));
      out.b = vec4f(u, i3.y);
      out.c = vec4f(r, i3.y, i3.z, select(0.0, i3.w, TYPE == 4u));
      out.e = i4;
      if (TYPE == 5u) {
        let p = arcUp(i2.xyz);
        out.b = vec4f(u, (i4.x + i4.y) * 0.5);
        out.c = vec4f((i3.x + i3.y) * 0.5, (i3.y - i3.x) / (2.0 * i3.z), i3.z, (i4.y - i4.x) / (2.0 * i3.z));
        let e = toView(p * cos(i1.w) + cross(i2.xyz, p) * sin(i1.w));
        out.e = vec4f(e, i4.z);
        turn = select(tan(min(i3.w, 1.5707)), 1e9, i3.w > 3.1415);
        let whole = i4.w > 0.5 && along < 2.4 * (ul * h + (r - min(i4.x, i4.y)) * sqrt(max(0.0, 1.0 - ul * ul)));
        if (whole && i4.w > 1.5) { out.at = vec4f(2.0, 2.0, 2.0, 1.0); return out; }
        if (whole) { out.e.w = 0.0; turn = 1e9; }
        if (!whole && i3.w < 0.7) {
          let w3 = cross(u, e);
          let sn = sin(i3.w);
          let cs = cos(i3.w);
          var spots: array<vec2f, 10>;
          for (var j = 0u; j < 2u; j++) {
            let end = select(-1.0, 1.0, j == 1u);
            let o = c + u * (end * i3.z);
            let far = select(i3.x, i3.y, j == 1u);
            let near = select(i4.x, i4.y, j == 1u);
            spots[j * 5u] = toPx(o + (e * cs - w3 * sn) * far);
            spots[j * 5u + 1u] = toPx(o + (e * cs + w3 * sn) * far);
            spots[j * 5u + 2u] = toPx(o + e * (far / cs));
            spots[j * 5u + 3u] = toPx(o + (e * cs - w3 * sn) * near);
            spots[j * 5u + 4u] = toPx(o + (e * cs + w3 * sn) * near);
          }
          let ways = array<vec2f, 3>(spots[1] - spots[0], spots[7] - spots[2], spots[2] - (spots[3] + spots[4]) * 0.5);
          var way = ways[0];
          if (dot(ways[1], ways[1]) > dot(way, way)) { way = ways[1]; }
          if (dot(ways[2], ways[2]) > dot(way, way)) { way = ways[2]; }
          let ln = length(way);
          let d1 = select(vec2f(1.0, 0.0), way / max(ln, 1e-6), ln > 1e-4);
          let d2 = vec2f(-d1.y, d1.x);
          var lo = vec2f(1e9);
          var hi = vec2f(-1e9);
          for (var j = 0u; j < 10u; j++) { let q = vec2f(dot(spots[j], d1), dot(spots[j], d2)); lo = min(lo, q); hi = max(hi, q); }
          let mid = c.z + e.z * r;
          let reach = abs(u.z) * h + r * (sn * abs(w3.z) + (1.0 - cs) * abs(e.z)) + (r - min(i4.x, i4.y)) * abs(e.z);
          let edge = hazePx(mid, reach);
          let q = mix(lo - vec2f(edge), hi + vec2f(edge), k * 0.5 + vec2f(0.5));
          out.a = vec4f(c, turn);
          out.px = d1 * q.x + d2 * q.y;
          out.at = toClip(out.px);
          return out;
        }
      }
    }
    let grow = stretch(c.z - deep) * scene.view.x;
    let pad = padPx(c, deep);
    px = toPx(c) + dir * k.x * (along * grow + pad) + vec2f(-dir.y, dir.x) * k.y * (wide * grow + pad);
    out.a = vec4f(c, turn);
  }
  out.px = px;
  out.at = toClip(px);
  return out;
}

fn slabsOf(f: Part, r: Ray) -> vec2f {
  if (linked(f)) { return barOf(f, r).iv; }
  return boxIv(r, f.a.xyz, f.b.xyz, f.c.xyz, f.e.xyz, f.e.w);
}
fn wholeOf(f: Part, r: Ray, iv: vec2f) -> f32 {
  let got = span(iv);
  if (!linked(f)) { return got; }
  if (TYPE == 1u) { return clamp(span(pipeIv(r, f.a.xyz, normalize(f.b.xyz - f.a.xyz), f.a.w)), got, max(got, 3.0 * f.a.w)); }
  return clamp(span(barOf(f, r).tube), got, max(got, 3.0 * min(f.e.y, f.e.z)));
}
fn chord(f: Part, r: Ray) -> f32 {
  if (TYPE == 0u) { return span(ballIv(r, f.a.xyz, f.a.w)); }
  if (TYPE == 1u) {
    var t = span(linkIv(f, r, f.a.w));
    if (f.b.w > 0.0) { t -= span(linkIv(f, r, f.b.w)); }
    return t;
  }
  if (TYPE == 2u) {
    var t = span(canIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z));
    if (f.c.y > 0.0) { t -= span(canIv(r, f.a.xyz, f.b.xyz, f.c.y, f.c.z)); }
    return t;
  }
  if (TYPE == 3u) { return span(slabsOf(f, r)); }
  if (f.c.w > 0.5) { return span(domeIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z, f.e.xy)); }
  return span(lensIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.y, f.c.z));
}
fn extent(f: Part, r: Ray) -> vec2f {
  if (TYPE == 0u) { return ballIv(r, f.a.xyz, f.a.w); }
  if (TYPE == 1u) { return linkIv(f, r, f.a.w); }
  if (TYPE == 2u) { return canIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z); }
  if (TYPE == 3u) { return slabsOf(f, r); }
  if (f.c.w > 0.5) { return domeIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z, f.e.xy); }
  return lensIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.y, f.c.z);
}

struct Plate { @location(0) p: vec4f, @location(1) c: vec4f, @location(2) k: vec4f }
@fragment fn fs_main(f: Part) -> Plate {
  var t = vec4f(0.0);
  let n = u32(scene.cue.w);
  if (TYPE == 5u) {
    let w = cross(f.b.xyz, f.e.xyz);
    var deep = f.a.z;
    for (var i = 0u; i < n; i++) {
      let s = taperOf(f, w, sightAt(f.px, i, f.a.xyz));
      let iv = both(both(s.slab, s.cut), s.outer);
      t[i] = max(span(iv) - span(both(iv, s.inner)), 0.0) * s.len;
      if (iv.x < iv.y) { deep = f.a.z + (iv.x + iv.y) * 0.5; }
    }
    if (n == 2u) { t = t.xyxy; }
    if (max(max(t.x, t.y), max(t.z, t.w)) <= 0.0) { discard; }
    t *= fade(deep - scene.cone.x - scene.cone.z);
  } else {
    for (var i = 0u; i < n; i++) { t[i] = chord(f, rayAt(f.px, i)); }
    if (n == 2u) { t = t.xyxy; }
    if (TYPE == 1u) { if (all(abs(t) < vec4f(1e-6))) { discard; } } else if (max(max(t.x, t.y), max(t.z, t.w)) <= 0.0) { discard; }
    if (scene.cue.x > 0.001) {
      let iv = extent(f, rayAt(f.px, 0u));
      if (iv.x < iv.y) { t *= fade((iv.x + iv.y) * 0.5); }
    }
  }
  let dens = t * f.m.x;
  let mean = dot(dens, vec4f(0.25));
  var out: Plate;
  out.p = dens * f.m.y;
  out.c = dens * (1.0 - f.m.y);
  out.k = vec4f(mean * classOf(f.m.w), mean * f.m.z, 0.0);
  return out;
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aec2646e__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_aec2646e__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aec2646e__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:2,name:"solids",mangledName:"solids",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"solids",mangledName:"solids",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"solids[]",mangledName:"solids[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"vs_main",mangledName:"vs_main",stage:"vertex",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[],inputs:[]},{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0}],samplingPairs:[]}],overrides:[{name:"TYPE",mangledName:"TYPE",defaultValue:"0u"}],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_aec2646e__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_aec2646e__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Part",mangledName:"_vgsl_aec2646e__Part",members:[{name:"at",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"px",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"e",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Sight",mangledName:"_vgsl_aec2646e__Sight",members:[{name:"g",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"Taper",mangledName:"_vgsl_aec2646e__Taper",members:[{name:"slab",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"cut",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"outer",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"inner",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"len",type:{kind:"scalar",name:"f32"}}]},{name:"Bar",mangledName:"_vgsl_aec2646e__Bar",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"iv",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"tube",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"t0",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"t1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"reach",type:{kind:"scalar",name:"f32"}},{name:"open",type:{kind:"scalar",name:"bool"}}]},{name:"Plate",mangledName:"_vgsl_aec2646e__Plate",members:[{name:"p",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"k",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aec2646e__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"solids",mangledName:"solids",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"solids[]",mangledName:"solids[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:405ede6e32074245",producer:"@vgpu/wgsl/prepare-v2"},shellFilm:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

struct Face { box: vec4f, span: vec4f, map: vec4f }
struct Hull {
  lo: vec4f,
  hi: vec4f,
  m: vec4f,
  open0: vec4f,
  open1: vec4f,
  face: array<Face, 3>,
}
@group(0) @binding(3) var<storage, read> hulls: array<Hull>;
@group(0) @binding(4) var<storage, read> fields: array<f32>;

fn angleOf(y: f32, x: f32) -> f32 {
  let a = abs(x);
  let b = abs(y);
  let t = min(a, b) / max(max(a, b), 1e-9);
  let u = t * t;
  var r = t * (0.99997726 + u * (-0.33262347 + u * (0.19354346 + u * (-0.11643287 + u * (0.05265332 - u * 0.01172120)))));
  r = select(r, 1.57079633 - r, b > a);
  r = select(r, 3.14159265 - r, x < 0.0);
  return select(r, -r, y < 0.0);
}
fn patchField(at: f32, n: f32, uv: vec2f) -> vec3f {
  let f = clamp(uv * n - 0.5, vec2f(0.0), vec2f(n - 1.001));
  let i = floor(f);
  let t = f - i;
  let w = u32(n);
  let k = u32(at) + u32(i.y) * w + u32(i.x);
  let a = fields[k];
  let b = fields[k + 1u];
  let c = fields[k + w];
  let d = fields[k + w + 1u];
  return vec3f(mix(mix(a, b, t.x), mix(c, d, t.x), t.y), mix(b - a, d - c, t.y) * n, mix(c - a, d - b, t.x) * n);
}
fn flatOf(plane: f32, p: vec3f) -> vec2f {
  if (plane < 0.5) { return p.xy; }
  if (plane < 1.5) { return p.xz; }
  if (plane < 2.5) { return p.yz; }
  return vec2f(p.x, length(p.yz));
}
fn axisOf(plane: f32, p: vec3f) -> f32 {
  if (plane < 0.5) { return p.z; }
  if (plane < 1.5) { return p.y; }
  return p.x;
}
fn outlinePatch(f: Face, q: vec2f) -> vec3f {
  let uv = (q - f.box.xy) / f.box.zw;
  let cl = clamp(uv, vec2f(0.0), vec2f(1.0));
  let s = patchField(f.map.x, f.map.y, cl);
  return vec3f(s.x + length((uv - cl) * f.box.zw), s.yz / f.box.zw);
}
fn outlineAt(f: Face, q: vec2f) -> f32 { return outlinePatch(f, q).x; }
fn smax(a: f32, b: f32, k: f32) -> f32 {
  let h = clamp(0.5 - 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}
fn isCap(f: Face) -> bool { return f.span.w > 2.5 && f.span.w != 5.0; }
fn faceAt(f: Face, p: vec3f, fillet: f32, open: bool) -> f32 {
  let kind = f.span.w;
  if (open && isCap(f)) { return -1e4; }
  if (kind == 5.0) {
    let q = p - f.box.xyz;
    let r = max(length(q), 1e-4);
    let up = clamp(q.z / r, -1.0, 1.0);
    let s = patchField(f.map.x, f.map.y, vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, length(q.xy)) * 0.298415518));
    let slope = vec2f(s.y * 0.149207759 / max(sqrt(1.0 - up * up), 0.04), s.z * 0.298415518) / s.x;
    return (r - s.x) * inverseSqrt(1.0 + dot(slope, slope));
  }
  if (kind > 0.5 && kind < 5.5) {
    let s = patchField(f.map.x, f.map.y, clamp((p.xy - f.box.xy) / f.box.zw, vec2f(0.0), vec2f(1.0)));
    let slope = s.yz / f.box.zw;
    let top = kind < 1.5 || (kind > 2.5 && kind < 3.5);
    return select(s.x - p.z, p.z - s.x, top) * inverseSqrt(1.0 + dot(slope, slope));
  }
  let w = vec2f(outlineAt(f, flatOf(f.span.z, p)) + fillet, abs(axisOf(f.span.z, p) - f.span.x) - f.span.y + fillet);
  return min(max(w.x, w.y), 0.0) + length(max(w, vec2f(0.0))) - fillet;
}
fn bodyAt(k: u32, p: vec3f, open: bool) -> f32 {
  let fillet = hulls[k].hi.w;
  let n = hulls[k].m.w;
  var d = faceAt(hulls[k].face[0], p, fillet, open);
  if (n > 1.5) { d = smax(d, faceAt(hulls[k].face[1], p, fillet, open), max(fillet, 0.5)); }
  if (n > 2.5) { d = smax(d, faceAt(hulls[k].face[2], p, fillet, open), max(fillet, 0.5)); }
  return d;
}
fn openAt(o: vec4f, p: vec3f) -> vec3f {
  if (o.x < -0.5) { return p; }
  let ax = u32(o.x + 0.5);
  var q = p;
  if (o.y * (q[ax] - o.z) > -o.w) { q[ax] = o.z - o.y * o.w; }
  return q;
}
fn isHollow(k: u32) -> bool { return hulls[k].face[0].map.z > 0.5 && hulls[k].face[0].span.w == 5.0; }
fn cavityAt(face: Face, p: vec3f) -> f32 {
  var f = face;
  f.map.x = f.map.z;
  return faceAt(f, p, 0.0, false);
}
fn skins(k: u32, p: vec3f) -> vec2f {
  let wall = hulls[k].lo.w;
  if (isHollow(k)) { return vec2f(bodyAt(k, p, false), cavityAt(hulls[k].face[0], p)); }
  if (wall <= 0.0) { return vec2f(bodyAt(k, p, false), 1e6); }
  if (hulls[k].open0.x > -0.5 || hulls[k].open1.x > -0.5) { return vec2f(bodyAt(k, p, false), bodyAt(k, openAt(hulls[k].open1, openAt(hulls[k].open0, p)), true) + wall); }
  let fillet = hulls[k].hi.w;
  let n = hulls[k].m.w;
  let soft = max(fillet, 0.5);
  let first = faceAt(hulls[k].face[0], p, fillet, false);
  var all = first;
  var skin = select(first, -1e4, isCap(hulls[k].face[0]));
  if (n > 1.5) { let d = faceAt(hulls[k].face[1], p, fillet, false); all = smax(all, d, soft); if (!isCap(hulls[k].face[1])) { skin = smax(skin, d, soft); } }
  if (n > 2.5) { let d = faceAt(hulls[k].face[2], p, fillet, false); all = smax(all, d, soft); if (!isCap(hulls[k].face[2])) { skin = smax(skin, d, soft); } }
  return vec2f(all, skin + wall);
}
fn wallAt(k: u32, p: vec3f) -> f32 {
  let s = skins(k, p);
  return max(s.x, -s.y);
}

struct Shell {
  @builtin(position) at: vec4f,
  @location(0) @interpolate(linear) px: vec2f,
  @location(1) @interpolate(flat) id: u32,
}
@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Shell {
  let lo = hulls[ii].lo.xyz;
  let hi = hulls[ii].hi.xyz;
  let own = partOf(hulls[ii].m.z);
  let st = own.xyz;
  if (scene.more.y > 0.5 && own.w < 0.5) { var none: Shell; none.at = vec4f(2.0, 2.0, 0.0, 1.0); return none; }
  var a = vec2f(1e9);
  var b = vec2f(-1e9);
  for (var i = 0u; i < 8u; i++) {
    let q = toView(select(lo, hi, vec3<bool>((i & 1u) > 0u, (i & 2u) > 0u, (i & 4u) > 0u)) + st);
    let p = toPx(q);
    let e = padPx(q, 0.0);
    a = min(a, p - e);
    b = max(b, p + e);
  }
  var out: Shell;
  out.id = ii;
  out.px = mix(a, b, vec2f(f32((0x32u >> vi) & 1u), f32((0x2cu >> vi) & 1u)));
  out.at = toClip(out.px);
  return out;
}
fn local(k: u32, r: Ray) -> Ray { return Ray(toWorld(r.o) - partOf(hulls[k].m.z).xyz, toWorld(r.d)); }
fn boxOf(k: u32, r: Ray) -> vec2f {
  let d = select(r.d, vec3f(1e-7), abs(r.d) < vec3f(1e-7));
  let t0 = (hulls[k].lo.xyz - r.o) / d;
  let t1 = (hulls[k].hi.xyz - r.o) / d;
  let a = min(t0, t1);
  let b = max(t0, t1);
  return vec2f(max(a.x, max(a.y, a.z)), min(b.x, min(b.y, b.z)));
}
fn isPrism(k: u32) -> bool { return hulls[k].m.w < 1.5 && hulls[k].lo.w <= 0.0 && hulls[k].face[0].span.w < 0.5 && hulls[k].face[0].span.z < 2.5; }
struct Crossing { ta: f32, tb: f32, q: vec2f, dq: vec2f }
fn crossing(k: u32, r: Ray) -> Crossing {
  let f = hulls[k].face[0];
  let oz = axisOf(f.span.z, r.o) - f.span.x;
  var dz = axisOf(f.span.z, r.d);
  dz = select(dz, 1e-7, abs(dz) < 1e-7);
  let box = boxOf(k, r);
  let e0 = (-f.span.y - oz) / dz;
  let e1 = (f.span.y - oz) / dz;
  return Crossing(max(box.x, min(e0, e1)), min(box.y, max(e0, e1)), flatOf(f.span.z, r.o), flatOf(f.span.z, r.d));
}
fn prism(k: u32, r: Ray) -> vec3f {
  let f = hulls[k].face[0];
  let oz = axisOf(f.span.z, r.o) - f.span.x;
  var dz = axisOf(f.span.z, r.d);
  dz = select(dz, 1e-7, abs(dz) < 1e-7);
  let box = boxOf(k, r);
  let e0 = (-f.span.y - oz) / dz;
  let e1 = (f.span.y - oz) / dz;
  let ta = max(box.x, min(e0, e1));
  let tb = min(box.y, max(e0, e1));
  if (tb <= ta) { return vec3f(0.0); }
  let dq = flatOf(f.span.z, r.d);
  let slide = length(dq);
  let far = slide * (tb - ta);
  let start = flatOf(f.span.z, r.o) + dq * ta;
  let go = dq / max(slide, 1e-6);
  var d = outlineAt(f, start);
  if (far < 1e-4) { return select(vec3f(0.0), vec3f(tb - ta, ta, tb), d < 0.0); }
  let least = max(f.box.z, f.box.w) / f.map.y;
  var s = 0.0;
  var inside = 0.0;
  var first = 1e9;
  for (var i = 0; i < 40; i++) {
    let step = min(max(abs(d) * 0.98, max(least, select(0.0, (far - s) / f32(40 - i), i > 23))), far - s);
    let e = outlineAt(f, start + go * (s + step));
    if (min(d, e) < 0.0) {
      let part = clamp(d / (d - e + select(1e-9, -1e-9, d < e)), 0.0, 1.0);
      let into = select(0.0, part, d >= 0.0);
      inside += step * (select(1.0, part, e >= 0.0) - into);
      first = min(first, s + step * into);
    }
    s += step;
    d = e;
    if (s >= far - 1e-5) { break; }
  }
  if (inside <= 0.0) { return vec3f(0.0); }
  return vec3f(inside / slide, ta + first / slide, tb);
}
fn cut(a: vec2f, b: vec2f) -> vec2f {
  if ((a.x >= 0.0 && b.x >= 0.0) || (a.y <= 0.0 && b.y <= 0.0)) { return vec2f(1.0, 0.0); }
  var t = vec2f(0.0, 1.0);
  if (a.x >= 0.0) { t.x = a.x / (a.x - b.x); } else if (b.x >= 0.0) { t.y = a.x / (a.x - b.x); }
  if (a.y <= 0.0) { t.x = max(t.x, a.y / (a.y - b.y)); } else if (b.y <= 0.0) { t.y = min(t.y, a.y / (a.y - b.y)); }
  return t;
}
fn orbOf(k: u32, r: Ray, rad: f32) -> vec2f {
  let m = r.o - hulls[k].face[0].box.xyz;
  let b = dot(m, r.d);
  let w = m - r.d * b;
  let disc = rad * rad - dot(w, w);
  if (rad <= 0.0 || disc < 0.0) { return vec2f(1e9, -1e9); }
  let s = sqrt(disc);
  return vec2f(-b - s, -b + s);
}
struct March { t: f32, end: f32, at: vec2f, begin: f32, on: bool, more: bool, far: f32, level: vec3f }
override RELIEF: bool = false;
fn isRelief(k: u32) -> bool { return RELIEF; }
fn reach(f: Face, p: vec3f, d: vec3f, above: bool, level: f32) -> vec2f {
  let s = select(-1.0, 1.0, f.span.w < 1.5 || (f.span.w > 2.5 && f.span.w < 3.5));
  let z = p.z * s;
  let v = select(d.z * s, -d.z * s, above);
  let uv = clamp((p.xy - f.box.xy) / f.box.zw, vec2f(0.0), vec2f(0.9999));
  let at = u32(f.map.z) + select(21840u, 0u, above);
  for (var i = u32(max(level, 1.0)) - 1u; i < 6u; i++) {
    let m = 4u << i;
    let c = vec2u(uv * f32(m));
    let h = fields[at + (m * m - 16u) / 3u + c.y * m + c.x];
    let gap = select(h - z, z - h, above);
    if (gap > 0.0) { return vec2f(min(min(f.box.z, f.box.w) / (max(length(d.xy), 1e-4) * f32(m)), select(1e9, gap / v, v > 1e-6)), f32(i)); }
  }
  return vec2f(0.0, 6.0);
}
fn ahead(f: Face, p: vec3f, d: vec3f, v: f32, level: f32) -> vec2f {
  if (v <= 0.0) { return vec2f(0.0, level); }
  if (f.map.z > 0.5) { return reach(f, p, d, true, level); }
  return vec2f(v * 0.98, level);
}
fn within(f: Face, p: vec3f, q: vec3f, d: vec3f, v: f32, w: f32, wall: f32, level: f32) -> vec2f {
  if (f.map.z > 0.5) { return reach(f, select(q, p, isCap(f)), d, false, level); }
  return vec2f(select(max(-w - wall, 0.0), -v, isCap(f) || wall <= 0.0), level);
}
fn relief(k: u32, p: vec3f, d: vec3f, level: vec3f) -> array<vec3f, 2> {
  let wall = hulls[k].lo.w;
  let fillet = hulls[k].hi.w;
  let soft = max(fillet, 0.5);
  let n = hulls[k].m.w;
  let a = hulls[k].face[0];
  let b = hulls[k].face[1];
  let c = hulls[k].face[2];
  var v = vec3f(faceAt(a, p, fillet, false), -1e4, -1e4);
  var all = v.x;
  if (n > 1.5) { v.y = faceAt(b, p, fillet, false); all = smax(all, v.y, soft); }
  if (n > 2.5) { v.z = faceAt(c, p, fillet, false); all = smax(all, v.z, soft); }
  let cell = max(select(0.0, min(a.box.z, a.box.w), a.map.z > 0.5), select(0.0, min(b.box.z, b.box.w), n > 1.5 && b.map.z > 0.5)) * 0.0078125 / max(length(d.xy), 1e-4);
  if (all > 0.0) {
    let x = ahead(a, p, d, v.x, level.x);
    let y = ahead(b, p, d, v.y, level.y);
    let z = ahead(c, p, d, v.z, level.z);
    return array<vec3f, 2>(vec3f(all, select(1e6, all + wall, wall > 0.0), max(max(x.x, max(y.x, z.x)), min(all * 0.9, cell))), vec3f(x.y, y.y, z.y));
  }
  var w = v;
  var q = p;
  if (hulls[k].open0.x > -0.5 || hulls[k].open1.x > -0.5) {
    q = openAt(hulls[k].open1, openAt(hulls[k].open0, p));
    w = vec3f(faceAt(a, q, fillet, true), -1e4, -1e4);
    if (n > 1.5) { w.y = faceAt(b, q, fillet, true); }
    if (n > 2.5) { w.z = faceAt(c, q, fillet, true); }
  }
  if (isCap(a)) { w.x = -1e4; }
  if (isCap(b)) { w.y = -1e4; }
  if (isCap(c)) { w.z = -1e4; }
  var skin = w.x;
  if (n > 1.5) { skin = smax(skin, w.y, soft); }
  if (n > 2.5) { skin = smax(skin, w.z, soft); }
  let inner = select(1e6, skin + wall, wall > 0.0);
  if (wall > 0.0 && inner > 0.0) { return array<vec3f, 2>(vec3f(all, inner, min(-all, inner) * 0.96), level); }
  let x = within(a, p, q, d, v.x, w.x, wall, level.x);
  var y = vec2f(1e9, level.y);
  var z = vec2f(1e9, level.z);
  if (n > 1.5) { y = within(b, p, q, d, v.y, w.y, wall, level.y); }
  if (n > 2.5) { z = within(c, p, q, d, v.z, w.z, wall, level.z); }
  return array<vec3f, 2>(vec3f(all, inner, max(min(x.x, min(y.x, z.x)), min(select(-all, -inner, wall > 0.0) * 0.9, cell))), vec3f(x.y, y.y, z.y));
}
fn setOff(k: u32, r: Ray) -> March {
  let box = boxOf(k, r);
  let p = r.o + r.d * box.x;
  if (isRelief(k)) { let at = relief(k, p, r.d, vec3f(0.0)); return March(box.x, box.y, at[0].xy, 0.0, false, box.y > box.x, at[0].z, at[1]); }
  return March(box.x, box.y, skins(k, p), 0.0, false, box.y > box.x, 0.0, vec3f(0.0));
}
fn advance(m: ptr<function, March>, k: u32, r: Ray, least: f32) -> vec2f {
  var done = vec2f(1.0, 0.0);
  let wary = hulls[k].face[0].map.w > 1.5;
  let high = isRelief(k);
  let step = min(max(select(select(abs(max((*m).at.x, -(*m).at.y)) * 0.96, min(abs((*m).at.x), abs((*m).at.y)) * 0.7, wary), (*m).far, high), least), (*m).end - (*m).t);
  let next = (*m).t + step;
  let p = r.o + r.d * next;
  var b = vec2f(0.0);
  if (high) { let q = relief(k, p, r.d, (*m).level); b = q[0].xy; (*m).far = q[0].z; (*m).level = q[1]; } else { b = skins(k, p); }
  let c = cut((*m).at, b);
  if (c.y > c.x) {
    let lo = (*m).t + step * c.x;
    if ((*m).on && c.x > 0.0) { done = vec2f((*m).begin, (*m).t); (*m).on = false; }
    if (!(*m).on) { (*m).begin = lo; (*m).on = true; }
    if (c.y < 1.0) { done = vec2f((*m).begin, (*m).t + step * c.y); (*m).on = false; }
  } else if ((*m).on) { done = vec2f((*m).begin, (*m).t); (*m).on = false; }
  (*m).t = next;
  (*m).at = b;
  if (next >= (*m).end - 1e-5 - 1e-6 * abs((*m).end)) {
    (*m).more = false;
    if ((*m).on) { done = vec2f((*m).begin, next); (*m).on = false; }
  }
  return done;
}
fn stride(k: u32, px: vec2f, i: u32) -> f32 {
  let most = scene.look.w / scene.view.x;
  let wall = hulls[k].lo.w;
  let at = vec2u(px);
  let four = f32((at.x ^ at.y) & 1u) * 0.5 + f32(at.y & 1u) * 0.25;
  return select(most, min(most, select(0.4, wall * 0.6, wall > 0.0)), abs(hulls[k].face[0].map.w - 1.0) < 0.5) * (0.55 + 0.9 * fract(four + (scene.rays[i].z + 2.0 * scene.rays[i].w) * 91.7));
}
struct Bulge { f: f32, k: f32, w: f32 }
fn bulge(k: u32, q: vec3f, d: vec3f) -> Bulge {
  let f = hulls[k].face[0];
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let s = patchField(f.map.x, f.map.y, vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518));
  let turn = s.yz * vec2f(0.149207759, 0.298415518);
  let at = q.xy / max(flat, 1e-4);
  let az = (at.x * d.y - at.y * d.x) / (r * co);
  let el = (co * d.z - up * dot(at, d.xy)) / r;
  return Bulge(r - s.x, dot(q, d) / r - turn.x * az - turn.y * el, hulls[k].lo.w * sqrt(1.0 + (turn.x * turn.x / (co * co) + turn.y * turn.y) / (s.x * s.x)));
}
fn isOrb(k: u32) -> bool { return hulls[k].face[0].map.w > 2.5; }
override LIST: bool = true;
struct Segs { n: u32, sum: vec2f, s: array<vec3f, 6> }
fn kept(k: u32, r: Ray, a: f32, b: f32) -> f32 {
  let n = hulls[k].m.w;
  if (n < 1.5) { return 1.0; }
  let fine = 0.7 / scene.view.x;
  let parts = clamp(ceil((b - a) / max(hulls[k].face[0].box.w * 0.01, fine)), 1.0, 4.0);
  let w = (b - a) / parts;
  var sum = 0.0;
  for (var i = 0.0; i < parts; i += 1.0) {
    let p = r.o + r.d * (a + w * (i + 0.5));
    var d = faceAt(hulls[k].face[1], p, 0.0, false);
    if (n > 2.5) { d = max(d, faceAt(hulls[k].face[2], p, 0.0, false)); }
    sum += clamp(0.5 - d / max(fine, w), 0.0, 1.0);
  }
  return sum / parts;
}
fn keep(o: ptr<function, Segs>, k: u32, r: Ray, a: f32, b: f32) {
  if (b <= a) { return; }
  let c = kept(k, r, a, b);
  if (!LIST) { (*o).sum += (b - a) * c * vec2f(1.0, (a + b) * 0.5); return; }
  if ((*o).n > 5u || c <= 0.0) { return; }
  (*o).s[(*o).n] = vec3f(a, b, c);
  (*o).n++;
}
fn orbit(k: u32, r: Ray) -> Segs {
  var out: Segs;
  out.n = 0u;
  let f = hulls[k].face[0];
  var box = boxOf(k, r);
  let full = orbOf(k, r, f.span.y);
  box = vec2f(max(box.x, full.x), min(box.y, full.y));
  if (box.y <= box.x) { return out; }
  let small = f.box.w * 0.027;
  let o = r.o - f.box.xyz;
  var t = box.x;
  var a = bulge(k, o + r.d * t, r.d);
  var open = vec2f(0.0);
  var on = false;
  for (var i = 0; i < 26 && t < box.y; i++) {
    let step = min(max(select(max(-a.f - a.w, 0.0), a.f, a.f > 0.0) * 0.95, small), box.y - t);
    let b = bulge(k, o + r.d * (t + step), r.d);
    let far = 1.25 * step;
    if (a.f + b.f > far || (a.f + b.f + far) * 0.5 < -max(a.w, b.w)) {
      if (on) { keep(&out, k, r, open.x, open.y); on = false; }
    } else {
      var v0 = vec2f(a.f, a.f + a.w);
      for (var j = 1; j < 6; j++) {
        let e = f32(j) * 0.2;
        let g = 1.0 - e;
        let v = g * g * (1.0 + 2.0 * e) * a.f + g * g * e * step * a.k + e * e * (3.0 - 2.0 * e) * b.f - e * e * g * step * b.k;
        let v1 = vec2f(v, v + mix(a.w, b.w, e));
        let c = cut(v0, v1);
        let from_ = t + step * (e - 0.2);
        if (c.y > c.x) {
          if (on && c.x > 0.0) { keep(&out, k, r, open.x, open.y); on = false; }
          if (!on) { open.x = from_ + step * 0.2 * c.x; on = true; }
          open.y = from_ + step * 0.2 * c.y;
          if (c.y < 1.0) { keep(&out, k, r, open.x, open.y); on = false; }
        } else if (on) { keep(&out, k, r, open.x, open.y); on = false; }
        v0 = v1;
      }
    }
    t += step;
    a = b;
    if (t >= box.y - 1e-5 * abs(box.y)) { break; }
  }
  if (on) { keep(&out, k, r, open.x, open.y); }
  return out;
}
const SMALL = 0.5;
const REACH = 1.2;
const FINE_ENOUGH = 2.5;
struct Skins { f: vec2f, k: vec2f }
fn skinsAt(k: u32, p: vec3f, d: vec3f) -> Skins {
  let f = hulls[k].face[0];
  let q = p - f.box.xyz;
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let at = q.xy / max(flat, 1e-4);
  let uv = vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518);
  let turn = vec2f((at.x * d.y - at.y * d.x) / co * 0.149207759, (co * d.z - up * dot(at, d.xy)) * 0.298415518) / r;
  let s = patchField(f.map.x, f.map.y, uv);
  let c = patchField(f.map.z, f.map.y, uv);
  let along = dot(q, d) / r;
  return Skins(vec2f(r - s.x, r - c.x), vec2f(along - dot(s.yz, turn), along - dot(c.yz, turn)));
}
fn trimAt(k: u32, p: vec3f) -> f32 {
  let d = faceAt(hulls[k].face[1], p, 0.0, false);
  if (hulls[k].m.w < 2.5) { return d; }
  return max(d, faceAt(hulls[k].face[2], p, 0.0, false));
}
fn piece(o: ptr<function, Segs>, k: u32, r: Ray, a: f32, b: f32) {
  if (b <= a) { return; }
  var c = 1.0;
  var from_ = a;
  var to = b;
  if (hulls[k].m.w > 1.5) {
    let fine = 0.7 / scene.view.x;
    let parts = clamp(ceil((b - a) / max(hulls[k].face[0].box.w * 0.01, fine)), 1.0, 4.0);
    let w = (b - a) / parts;
    var d = trimAt(k, r.o + r.d * a);
    var fresh = d > 0.0;
    c = 0.0;
    for (var i = 1.0; i <= parts; i += 1.0) {
      let e = trimAt(k, r.o + r.d * (a + w * i));
      c += clamp(0.5 - 0.5 * (d + e) / max(abs(e - d), fine), 0.0, 1.0);
      if (d > 0.0 && e < 0.0 && fresh) { from_ = a + w * (i - e / (e - d)); fresh = false; }
      if (d < 0.0 && e > 0.0) { to = a + w * (i - e / (e - d)); }
      d = e;
    }
    c /= parts;
  }
  if (!LIST) { (*o).sum += (b - a) * c * vec2f(1.0, (a + b) * 0.5); return; }
  if ((*o).n > 5u || c <= 0.0) { return; }
  (*o).s[(*o).n] = vec3f(from_, to, (b - a) * c / max(to - from_, 1e-4));
  (*o).n++;
}
fn hollow(k: u32, r: Ray, least: f32) -> Segs {
  var out: Segs;
  out.n = 0u;
  var box = boxOf(k, r);
  let full = orbOf(k, r, hulls[k].face[0].span.y);
  box = vec2f(max(box.x, full.x), min(box.y, full.y));
  if (box.y <= box.x) { return out; }
  let small = max(least, hulls[k].lo.w * SMALL);
  var t = box.x;
  var a = skinsAt(k, r.o + r.d * t, r.d);
  var open = 0.0;
  var on = false;
  var most = 1e9;
  for (var i = 0; i < 40; i++) {
    let hurry = select(0.0, (box.y - t) / f32(40 - i), i > 27);
    let meet = select(vec2f(1e9), -a.f / a.k, a.f * a.k < vec2f(0.0));
    let room = small + REACH * min(abs(a.f.x), abs(a.f.y));
    let go = min(max(min(clamp(min(meet.x, meet.y) * 1.08, small, room), most), hurry), box.y - t);
    let b = skinsAt(k, r.o + r.d * (t + go), r.d);
    if (go > FINE_ENOUGH * small && i < 28 && min(a.f.x * b.f.x, a.f.y * b.f.y) < 0.0) { most = go * 0.4; continue; }
    most = 1e9;
    var v = a.f;
    for (var j = 1; j < 5; j++) {
      let e = f32(j) * 0.25;
      let g = 1.0 - e;
      let w = g * g * (1.0 + 2.0 * e) * a.f + g * g * e * go * a.k + e * e * (3.0 - 2.0 * e) * b.f - e * e * g * go * b.k;
      let c = cut(v, w);
      let from_ = t + go * (e - 0.25);
      if (c.y > c.x) {
        if (on && c.x > 0.0) { piece(&out, k, r, open, from_); on = false; }
        if (!on) { open = from_ + go * 0.25 * c.x; on = true; }
        if (c.y < 1.0) { piece(&out, k, r, open, from_ + go * 0.25 * c.y); on = false; }
      } else if (on) { piece(&out, k, r, open, from_); on = false; }
      v = w;
    }
    t += go;
    a = b;
    if (t >= box.y - 1e-5 * max(1.0, abs(box.y))) { break; }
  }
  if (on) { piece(&out, k, r, open, t); }
  return out;
}
fn paces(k: u32) -> i32 { return select(56, 96, isRelief(k)); }
fn pace(m: March, least: f32, i: i32, most: i32) -> f32 {
  if (most > 56) { return max(least, select(0.0, (m.end - m.t) / f32(most - i), i > 57)); }
  return max(least * exp2(f32(i) * 0.12), (m.end - m.t) / f32(56 - i));
}
fn walls(k: u32, r: Ray, least: f32) -> vec2f {
  if (isOrb(k)) { return orbit(k, r).sum; }
  if (isHollow(k)) { return hollow(k, r, least).sum; }
  var m = setOff(k, r);
  var sum = vec2f(0.0);
  let most = paces(k);
  for (var i = 0; i < most && m.more; i++) {
    let s = advance(&m, k, r, pace(m, least, i, most));
    if (s.y > s.x) { sum += vec2f(s.y - s.x, (s.y * s.y - s.x * s.x) * 0.5); }
  }
  if (m.on) { sum += vec2f(m.t - m.begin, (m.t * m.t - m.begin * m.begin) * 0.5); }
  return sum;
}
fn segsOf(k: u32, r: Ray, least: f32) -> Segs {
  if (isOrb(k)) { return orbit(k, r); }
  if (isHollow(k)) { return hollow(k, r, least); }
  var out: Segs;
  out.n = 0u;
  var walk = setOff(k, r);
  let most = paces(k);
  for (var i = 0; i < most && walk.more && out.n < 5u; i++) {
    let w = advance(&walk, k, r, pace(walk, least, i, most));
    if (w.y > w.x) { out.s[out.n] = vec3f(w, 1.0); out.n++; }
  }
  if (walk.on && walk.t > walk.begin) { out.s[out.n] = vec3f(walk.begin, walk.t, 1.0); out.n++; }
  return out;
}

override PRISM: bool = false;
struct Plate { @location(0) p: vec4f, @location(1) c: vec4f, @location(2) k: vec4f }
@fragment fn fs_main(f: Shell) -> Plate {
  var t: vec4f;
  var z = 0.0;
  if (PRISM) {
    let first = local(f.id, rayAt(f.px, 0u));
    let a = crossing(f.id, first);
    if (a.tb > a.ta && length(a.dq) * (a.tb - a.ta) * scene.view.x < 1.2) {
      let mid = (a.ta + a.tb) * 0.5;
      let at = a.q + a.dq * mid;
      let edge = outlinePatch(hulls[f.id].face[0], at);
      if (edge.x * scene.view.x > 3.0) { discard; }
      z = mid;
      t[0] = (a.tb - a.ta) * clamp(0.5 - edge.x * scene.view.x * 1.6, 0.0, 1.0);
      for (var i = 1u; i < 4u; i++) {
        let b = crossing(f.id, local(f.id, rayAt(f.px, i)));
        t[i] = max(b.tb - b.ta, 0.0) * clamp(0.5 - (edge.x + dot(edge.yz, b.q + b.dq * (b.ta + b.tb) * 0.5 - at)) * scene.view.x * 1.6, 0.0, 1.0);
      }
    } else {
      for (var i = 0u; i < 4u; i++) {
        let q = prism(f.id, local(f.id, rayAt(f.px, i)));
        t[i] = q.x;
        z = max(z, (q.y + q.z) * 0.5);
      }
    }
  } else {
    let n = select(u32(scene.view.w), 1u, RELIEF);
    for (var i = 0u; i < n; i++) {
      let q = walls(f.id, local(f.id, rayAt(f.px, i)), stride(f.id, f.px, i));
      t[i] = q.x;
      z = q.y / max(q.x, 1e-6);
    }
    if (n == 1u) { t = t.xxxx; } else if (n == 2u) { t = t.xyxy; }
  }
  if (max(max(t.x, t.y), max(t.z, t.w)) <= 0.0) { discard; }
  let m = vec4f(hulls[f.id].m.x, fract(hulls[f.id].m.y), hulls[f.id].m.z, baseOf(hulls[f.id].m.y));
  let dens = t * m.x * fade(z);
  let mean = dot(dens, vec4f(0.25));
  var out: Plate;
  out.p = dens * m.y;
  out.c = dens * (1.0 - m.y);
  out.k = vec4f(mean * classOf(m.w), mean * partOf(m.z).w, 0.0);
  return out;
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_a9455343__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_a9455343__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_a9455343__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:3,name:"hulls",mangledName:"hulls",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_a9455343__Hull"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"hulls",mangledName:"hulls",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_a9455343__Hull"}},align:16,stride:224,element:{name:"hulls[]",mangledName:"hulls[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Hull",mangledName:"_vgsl_a9455343__Hull"},align:16,size:224,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"hi",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"hi",mangledName:"hi",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"m",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open0",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open0",mangledName:"open0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open1",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open1",mangledName:"open1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"face",offset:80,align:16,size:144,type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_a9455343__Face"},count:3,countExpression:"3"},layout:{name:"face",mangledName:"face",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_a9455343__Face"},count:3,countExpression:"3"},align:16,size:144,stride:48,element:{name:"face[]",mangledName:"face[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Face",mangledName:"_vgsl_a9455343__Face"},align:16,size:48,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"span",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"span",mangledName:"span",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"map",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"map",mangledName:"map",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},runtimeSized:!1}}]},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:4,name:"fields",mangledName:"fields",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"vs_main",mangledName:"vs_main",stage:"vertex",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:3}],samplingPairs:[],inputs:[]},{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:3},{group:0,binding:4}],samplingPairs:[]}],overrides:[{name:"RELIEF",mangledName:"RELIEF",defaultValue:"false"},{name:"LIST",mangledName:"LIST",defaultValue:"true"},{name:"PRISM",mangledName:"PRISM",defaultValue:"false"}],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_a9455343__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_a9455343__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Face",mangledName:"_vgsl_a9455343__Face",members:[{name:"box",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"span",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"map",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Hull",mangledName:"_vgsl_a9455343__Hull",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"hi",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"open0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"open1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"face",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_a9455343__Face"},count:3,countExpression:"3"}}]},{name:"Shell",mangledName:"_vgsl_a9455343__Shell",members:[{name:"at",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"px",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"id",type:{kind:"scalar",name:"u32"}}]},{name:"Crossing",mangledName:"_vgsl_a9455343__Crossing",members:[{name:"ta",type:{kind:"scalar",name:"f32"}},{name:"tb",type:{kind:"scalar",name:"f32"}},{name:"q",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"dq",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"March",mangledName:"_vgsl_a9455343__March",members:[{name:"t",type:{kind:"scalar",name:"f32"}},{name:"end",type:{kind:"scalar",name:"f32"}},{name:"at",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"begin",type:{kind:"scalar",name:"f32"}},{name:"on",type:{kind:"scalar",name:"bool"}},{name:"more",type:{kind:"scalar",name:"bool"}},{name:"far",type:{kind:"scalar",name:"f32"}},{name:"level",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Bulge",mangledName:"_vgsl_a9455343__Bulge",members:[{name:"f",type:{kind:"scalar",name:"f32"}},{name:"k",type:{kind:"scalar",name:"f32"}},{name:"w",type:{kind:"scalar",name:"f32"}}]},{name:"Segs",mangledName:"_vgsl_a9455343__Segs",members:[{name:"n",type:{kind:"scalar",name:"u32"}},{name:"sum",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"s",type:{kind:"array",element:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}},count:6,countExpression:"6"}}]},{name:"Skins",mangledName:"_vgsl_a9455343__Skins",members:[{name:"f",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"k",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"Plate",mangledName:"_vgsl_a9455343__Plate",members:[{name:"p",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"k",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_a9455343__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"hulls",mangledName:"hulls",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_a9455343__Hull"}},align:16,stride:224,element:{name:"hulls[]",mangledName:"hulls[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Hull",mangledName:"_vgsl_a9455343__Hull"},align:16,size:224,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"hi",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"hi",mangledName:"hi",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"m",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open0",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open0",mangledName:"open0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open1",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open1",mangledName:"open1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"face",offset:80,align:16,size:144,type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_a9455343__Face"},count:3,countExpression:"3"},layout:{name:"face",mangledName:"face",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_a9455343__Face"},count:3,countExpression:"3"},align:16,size:144,stride:48,element:{name:"face[]",mangledName:"face[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Face",mangledName:"_vgsl_a9455343__Face"},align:16,size:48,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"span",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"span",mangledName:"span",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"map",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"map",mangledName:"map",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},runtimeSized:!1}}]},runtimeSized:!0},{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:112892606c35e904",producer:"@vgpu/wgsl/prepare-v2"},partSlabs:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

override TYPE: u32 = 0u;
@group(0) @binding(2) var<storage, read> solids: array<vec4f>;

struct Part {
  @builtin(position) at: vec4f,
  @location(0) @interpolate(linear) px: vec2f,
  @location(1) @interpolate(flat) a: vec4f,
  @location(2) @interpolate(flat) b: vec4f,
  @location(3) @interpolate(flat) c: vec4f,
  @location(4) @interpolate(flat) e: vec4f,
  @location(5) @interpolate(flat) m: vec4f,
}

fn miss() -> vec2f { return vec2f(1.0, 0.0); }
fn both(a: vec2f, b: vec2f) -> vec2f { return vec2f(max(a.x, b.x), min(a.y, b.y)); }
fn span(a: vec2f) -> f32 { return max(0.0, a.y - a.x); }
fn ballIv(r: Ray, c: vec3f, rad: f32) -> vec2f {
  let m = r.o - c;
  let b = dot(m, r.d);
  let w = m - r.d * b;
  let disc = rad * rad - dot(w, w);
  if (disc < 0.0) { return miss(); }
  let s = sqrt(disc);
  return vec2f(-b - s, -b + s);
}
fn slabIv(r: Ray, c: vec3f, a: vec3f, h: f32) -> vec2f {
  let da = dot(r.d, a);
  let oa = dot(r.o - c, a);
  if (abs(da) < 1e-6) { return select(miss(), vec2f(-1e9, 1e9), abs(oa) <= h); }
  let t0 = (-h - oa) / da;
  let t1 = (h - oa) / da;
  return vec2f(min(t0, t1), max(t0, t1));
}
fn pipeIv(r: Ray, c: vec3f, a: vec3f, rad: f32) -> vec2f {
  let m = r.o - c;
  let dp = r.d - a * dot(r.d, a);
  let mp = m - a * dot(m, a);
  let A = dot(dp, dp);
  if (A < 1e-7) { return select(miss(), vec2f(-1e9, 1e9), dot(mp, mp) <= rad * rad); }
  let B = dot(dp, mp) / A;
  let w = mp - dp * B;
  let disc = (rad * rad - dot(w, w)) / A;
  if (disc < 0.0) { return miss(); }
  let s = sqrt(disc);
  return vec2f(-B - s, -B + s);
}
fn capsuleIv(r: Ray, p0: vec3f, p1: vec3f, rad: f32) -> vec2f {
  let ab = p1 - p0;
  let len = length(ab);
  let s0 = ballIv(r, p0, rad);
  if (len < 1e-5) { return s0; }
  let a = ab / len;
  let c = (p0 + p1) * 0.5;
  let s1 = ballIv(r, p1, rad);
  let body = both(pipeIv(r, c, a, rad), slabIv(r, c, a, len * 0.5));
  var t = vec2f(1e9, -1e9);
  if (body.x <= body.y) { t = vec2f(min(t.x, body.x), max(t.y, body.y)); }
  if (s0.x <= s0.y) { t = vec2f(min(t.x, s0.x), max(t.y, s0.y)); }
  if (s1.x <= s1.y) { t = vec2f(min(t.x, s1.x), max(t.y, s1.y)); }
  return select(t, miss(), t.y < t.x);
}
fn foldIv(o: f32, d: f32, most: f32) -> vec2f {
  if (abs(d) < 1e-6) { return select(miss(), vec2f(-1e9, 1e9), o <= most); }
  let t = (most - o) / d;
  return select(vec2f(t, 1e9), vec2f(-1e9, t), d > 0.0);
}
fn canIv(r: Ray, c: vec3f, a: vec3f, rad: f32, h: f32) -> vec2f { return both(pipeIv(r, c, a, rad), slabIv(r, c, a, h)); }
fn sdBox(p: vec3f, b: vec3f, k: f32) -> f32 {
  let q = abs(p) - (b - vec3f(k));
  return length(max(q, vec3f(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0) - k;
}
fn boxIv(r: Ray, c: vec3f, u: vec3f, v: vec3f, h: vec3f, k: f32) -> vec2f {
  let w = cross(u, v);
  let m = r.o - c;
  let lo = vec3f(dot(m, u), dot(m, v), dot(m, w));
  var ld = vec3f(dot(r.d, u), dot(r.d, v), dot(r.d, w));
  ld = select(ld, vec3f(1e-7), abs(ld) < vec3f(1e-7));
  let t0 = (-h - lo) / ld;
  let t1 = (h - lo) / ld;
  let tn = min(t0, t1);
  let tf = max(t0, t1);
  var iv = vec2f(max(tn.x, max(tn.y, tn.z)), min(tf.x, min(tf.y, tf.z)));
  if (iv.x > iv.y) { return miss(); }
  if (k > 0.001) {
    for (var i = 0; i < 6; i++) {
      iv.x += max(sdBox(lo + ld * iv.x, h, k), 0.0);
      iv.y -= max(sdBox(lo + ld * iv.y, h, k), 0.0);
    }
  }
  return iv;
}
fn domeIv(r: Ray, c: vec3f, a: vec3f, rad: f32, te: f32, rise: vec2f) -> vec2f {
  let lo = -te * 0.5 - rise.x;
  let hi = te * 0.5 + rise.y;
  var iv = both(pipeIv(r, c, a, rad), slabIv(r, c + a * (lo + hi) * 0.5, a, (hi - lo) * 0.5));
  if (rise.x > 0.002) { let R = (rad * rad + rise.x * rise.x) / (2.0 * rise.x); iv = both(iv, ballIv(r, c + a * (lo + R), R)); }
  if (rise.y > 0.002) { let R = (rad * rad + rise.y * rise.y) / (2.0 * rise.y); iv = both(iv, ballIv(r, c + a * (hi - R), R)); }
  return iv;
}
fn lensIv(r: Ray, c: vec3f, a: vec3f, rad: f32, tc: f32, te: f32) -> vec2f {
  var iv = canIv(r, c, a, rad, tc * 0.5);
  let hc = (tc - te) * 0.5;
  if (hc > 0.002) {
    let R = (rad * rad + hc * hc) / (2.0 * hc);
    iv = both(iv, both(ballIv(r, c - a * (R - tc * 0.5), R), ballIv(r, c + a * (R - tc * 0.5), R)));
  }
  return iv;
}

struct Sight { g: vec2f, m: vec2f }
struct Taper { slab: vec2f, cut: vec2f, outer: vec2f, inner: vec2f, len: f32 }
fn sightAt(px: vec2f, i: u32, c: vec3f) -> Sight {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let g = (scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s) / (scene.cone.y - scene.cone.x);
  return Sight(g, s + g * (c.z - scene.cone.x) - c.xy);
}
fn arcUp(a: vec3f) -> vec3f {
  let s = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), abs(a.z) < 0.9);
  return normalize(s - a * dot(a, s));
}
fn wallIv(da: f32, oa: f32, dd: f32, dm: f32, mm: f32, mid: f32, k: f32) -> vec2f {
  let R = mid + k * oa;
  let A0 = dd - da * da * (1.0 + k * k);
  let A = select(A0, 1e-6, abs(A0) < 1e-6);
  let B = dm - da * (oa + k * R);
  let C = mm - oa * oa - R * R;
  let disc = B * B - A * C;
  if (disc <= 0.0) { return select(miss(), vec2f(-1e9, 1e9), A < 0.0); }
  let s = sqrt(disc);
  let q = select(-(B + s), s - B, B < 0.0);
  let ta = q / A;
  let tb = C / q;
  let lo = min(ta, tb);
  let hi = max(ta, tb);
  if (A > 0.0) { return vec2f(lo, hi); }
  return select(vec2f(-1e9, lo), vec2f(hi, 1e9), k * da > 0.0);
}
fn taperOf(f: Part, w: vec3f, s: Sight) -> Taper {
  var out: Taper;
  let dd = 1.0 + dot(s.g, s.g);
  let dm = dot(s.g, s.m);
  let mm = dot(s.m, s.m);
  let oa = dot(s.m, f.b.xy);
  let da0 = dot(s.g, f.b.xy) + f.b.z;
  let da = select(da0, 1e-7, abs(da0) < 1e-7);
  let t0 = (-f.c.z - oa) / da;
  let t1 = (f.c.z - oa) / da;
  out.len = sqrt(dd);
  out.slab = vec2f(min(t0, t1), max(t0, t1));
  out.cut = vec2f(-1e9, 1e9);
  if (f.a.w < 1e8) {
    let du = (dot(s.g, f.e.xy) + f.e.z) * f.a.w;
    let mu = dot(s.m, f.e.xy) * f.a.w;
    let dw = dot(s.g, w.xy) + w.z;
    let mw = dot(s.m, w.xy);
    let d0 = vec2f(du + dw, du - dw);
    let d = select(d0, vec2f(1e-7), abs(d0) < vec2f(1e-7));
    let t = vec2f(-mu - mw, mw - mu) / d;
    let from_ = select(vec2f(-1e9), t, d > vec2f(0.0));
    let to = select(t, vec2f(1e9), d > vec2f(0.0));
    out.cut = vec2f(max(from_.x, from_.y), min(to.x, to.y));
  }
  out.outer = wallIv(da, oa, dd, dm, mm, f.c.x, f.c.y);
  out.inner = miss();
  if (f.b.w > 0.0) { out.inner = wallIv(da, oa, dd, dm, mm, f.b.w, f.c.w); }
  return out;
}
fn taperSegs(s: Taper) -> vec4f {
  let iv = both(s.slab, s.cut);
  let inner = both(iv, s.inner);
  var a = both(iv, s.outer);
  if (a.x >= a.y) { return vec4f(miss(), miss()); }
  if (inner.x >= inner.y) { return vec4f(a, miss()); }
  let b = vec2f(inner.y, a.y);
  a = vec2f(a.x, inner.x);
  if (a.x >= a.y) { return vec4f(b, miss()); }
  return vec4f(a, b);
}

fn linkIv(f: Part, r: Ray, rad: f32) -> vec2f {
  var iv = capsuleIv(r, f.a.xyz, f.b.xyz, rad);
  if (f.c.w > 0.5) { iv = both(iv, foldIv(dot(r.o - f.b.xyz, f.c.xyz), dot(r.d, f.c.xyz), 0.0)); }
  if (f.e.w > 0.5) { iv = both(iv, foldIv(dot(f.a.xyz - r.o, f.e.xyz), -dot(r.d, f.e.xyz), 0.0)); }
  return iv;
}
fn tiltOf(v: f32) -> vec2f {
  let k = v - 1.0;
  let a = floor(k / 2048.0);
  return (vec2f(a, k - a * 2048.0) - vec2f(1024.0)) / 512.0;
}
struct Bar { o: vec3f, d: vec3f, iv: vec2f, tube: vec2f, t0: vec2f, t1: vec2f, reach: f32, open: bool }
fn barOf(f: Part, r: Ray) -> Bar {
  let w = cross(f.b.xyz, f.c.xyz);
  let m = r.o - f.a.xyz;
  var b: Bar;
  b.o = vec3f(dot(m, f.b.xyz), dot(m, f.c.xyz), dot(m, w));
  let d = vec3f(dot(r.d, f.b.xyz), dot(r.d, f.c.xyz), dot(r.d, w));
  b.d = select(d, vec3f(1e-7), abs(d) < vec3f(1e-7));
  b.reach = f.e.x - f.e.z;
  var ends = vec2f(-f.e.x, f.e.x);
  var cut = vec2f(-1e9, 1e9);
  if (f.b.w > 0.5) {
    b.t0 = tiltOf(f.b.w);
    ends.x = -b.reach - dot(abs(b.t0), f.e.yz);
    cut = foldIv(-b.o.x - dot(b.t0, b.o.yz), -b.d.x - dot(b.t0, b.d.yz), b.reach);
  }
  if (f.c.w > 0.5) {
    b.t1 = tiltOf(f.c.w);
    ends.y = b.reach + dot(abs(b.t1), f.e.yz);
    cut = both(cut, foldIv(b.o.x + dot(b.t1, b.o.yz), b.d.x + dot(b.t1, b.d.yz), b.reach));
  }
  let y = vec2f(-f.e.y - b.o.y, f.e.y - b.o.y) / b.d.y;
  let z = vec2f(-f.e.z - b.o.z, f.e.z - b.o.z) / b.d.z;
  b.tube = both(vec2f(min(y.x, y.y), max(y.x, y.y)), vec2f(min(z.x, z.y), max(z.x, z.y)));
  let x = (ends - vec2f(b.o.x)) / b.d.x;
  let along = vec2f(min(x.x, x.y), max(x.x, x.y));
  b.iv = both(both(b.tube, along), cut);
  let hits = select(f.c.w, f.b.w, b.d.x > 0.0);
  b.open = hits < 0.5 && along.x >= b.tube.x && b.iv.x <= along.x + 1e-4;
  return b;
}
fn linked(f: Part) -> bool { return (TYPE == 1u && f.c.w + f.e.w > 0.5) || (TYPE == 3u && f.b.w + f.c.w > 0.5); }
fn corner(i: u32) -> vec2f {
  return vec2f(f32((0x32u >> i) & 1u), f32((0x2cu >> i) & 1u)) * 2.0 - 1.0;
}

@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Part {
  let i0 = solids[ii * 5u];
  let i1 = solids[ii * 5u + 1u];
  let i2 = solids[ii * 5u + 2u];
  let i3 = solids[ii * 5u + 3u];
  let i4 = solids[ii * 5u + 4u];
  let st = partOf(i0.z);
  let k = corner(vi);
  var out: Part;
  if (scene.more.y > 0.5 && st.w < 0.5) { out.at = vec4f(2.0, 2.0, 0.0, 1.0); return out; }
  out.m = vec4f(i0.y, fract(i2.w), st.w, baseOf(i2.w));
  let c = toView(i1.xyz + st.xyz);
  var px: vec2f;
  if (TYPE == 0u) {
    px = toPx(c) + k * (i1.w * stretch(c.z - i1.w) * scene.view.x + padPx(c, i1.w));
    out.a = vec4f(c, i1.w);
  } else if (TYPE == 1u) {
    let p1 = toView(i2.xyz + st.xyz);
    let r = i3.x;
    let e0 = toPx(c);
    let e1 = toPx(p1);
    var dir = e1 - e0;
    let len = length(dir);
    dir = select(vec2f(1.0, 0.0), dir / max(len, 1e-6), len > 1e-4);
    let w = max(r * stretch(c.z - r) * scene.view.x + padPx(c, r), r * stretch(p1.z - r) * scene.view.x + padPx(p1, r));
    px = select(e0 - dir * w, e1 + dir * w, k.x > 0.0) + vec2f(-dir.y, dir.x) * w * k.y;
    let d1 = p1 - c;
    let d2 = toView(i4.xyz + st.xyz) - p1;
    let u1 = select(vec3f(0.0, 0.0, 1.0), d1 / max(length(d1), 1e-9), length(d1) > 1e-6);
    let s = u1 + select(u1, d2 / max(length(d2), 1e-9), length(d2) > 1e-6);
    let fold = vec3f(i1.w, i3.zw);
    out.a = vec4f(c, r);
    out.b = vec4f(p1, i3.y);
    out.c = vec4f(select(u1, s / max(length(s), 1e-9), length(s) > 0.1), i4.w);
    out.e = vec4f(toView(fold), select(0.0, 1.0, dot(fold, fold) > 0.5));
  } else {
    let u = toView(i2.xyz);
    var dir = vec2f(1.0, 0.0);
    var turn = 0.0;
    var along: f32;
    var wide: f32;
    var deep: f32;
    if (TYPE == 3u) {
      let v = toView(i3.xyz);
      let w = cross(u, v);
      var h = i4.xyz;
      let bent = max(select(0.0, dot(abs(tiltOf(i1.w)), h.yz), i1.w > 0.5), select(0.0, dot(abs(tiltOf(i3.w)), h.yz), i3.w > 0.5));
      h.x += max(0.0, bent - h.z);
      let pu = u * h.x;
      let pv = v * h.y;
      let pw = w * h.z;
      let lu = length(pu.xy);
      let lv = length(pv.xy);
      let lw = length(pw.xy);
      let big = select(select(pw.xy, pv.xy, lv >= lw), pu.xy, lu >= max(lv, lw));
      let bl = max(lu, max(lv, lw));
      dir = select(dir, big / max(bl, 1e-6), bl > 1e-6);
      let perp = vec2f(-dir.y, dir.x);
      along = abs(dot(pu.xy, dir)) + abs(dot(pv.xy, dir)) + abs(dot(pw.xy, dir));
      wide = abs(dot(pu.xy, perp)) + abs(dot(pv.xy, perp)) + abs(dot(pw.xy, perp));
      deep = abs(pu.z) + abs(pv.z) + abs(pw.z);
      out.b = vec4f(u, i1.w);
      out.c = vec4f(v, i3.w);
      out.e = i4;
    } else {
      let r = select(i3.x, max(i3.x, i3.y), TYPE == 5u);
      let h = select(i3.z, i3.y * 0.5, TYPE == 4u);
      let ul = length(u.xy);
      dir = select(dir, u.xy / max(ul, 1e-6), ul > 1e-4);
      let perp = vec2f(-dir.y, dir.x);
      along = ul * h + r * sqrt(max(0.0, 1.0 - ul * ul));
      wide = r;
      deep = abs(u.z) * h + r * sqrt(max(0.0, 1.0 - u.z * u.z));
      out.b = vec4f(u, i3.y);
      out.c = vec4f(r, i3.y, i3.z, select(0.0, i3.w, TYPE == 4u));
      out.e = i4;
      if (TYPE == 5u) {
        let p = arcUp(i2.xyz);
        out.b = vec4f(u, (i4.x + i4.y) * 0.5);
        out.c = vec4f((i3.x + i3.y) * 0.5, (i3.y - i3.x) / (2.0 * i3.z), i3.z, (i4.y - i4.x) / (2.0 * i3.z));
        let e = toView(p * cos(i1.w) + cross(i2.xyz, p) * sin(i1.w));
        out.e = vec4f(e, i4.z);
        turn = select(tan(min(i3.w, 1.5707)), 1e9, i3.w > 3.1415);
        let whole = i4.w > 0.5 && along < 2.4 * (ul * h + (r - min(i4.x, i4.y)) * sqrt(max(0.0, 1.0 - ul * ul)));
        if (whole && i4.w > 1.5) { out.at = vec4f(2.0, 2.0, 2.0, 1.0); return out; }
        if (whole) { out.e.w = 0.0; turn = 1e9; }
        if (!whole && i3.w < 0.7) {
          let w3 = cross(u, e);
          let sn = sin(i3.w);
          let cs = cos(i3.w);
          var spots: array<vec2f, 10>;
          for (var j = 0u; j < 2u; j++) {
            let end = select(-1.0, 1.0, j == 1u);
            let o = c + u * (end * i3.z);
            let far = select(i3.x, i3.y, j == 1u);
            let near = select(i4.x, i4.y, j == 1u);
            spots[j * 5u] = toPx(o + (e * cs - w3 * sn) * far);
            spots[j * 5u + 1u] = toPx(o + (e * cs + w3 * sn) * far);
            spots[j * 5u + 2u] = toPx(o + e * (far / cs));
            spots[j * 5u + 3u] = toPx(o + (e * cs - w3 * sn) * near);
            spots[j * 5u + 4u] = toPx(o + (e * cs + w3 * sn) * near);
          }
          let ways = array<vec2f, 3>(spots[1] - spots[0], spots[7] - spots[2], spots[2] - (spots[3] + spots[4]) * 0.5);
          var way = ways[0];
          if (dot(ways[1], ways[1]) > dot(way, way)) { way = ways[1]; }
          if (dot(ways[2], ways[2]) > dot(way, way)) { way = ways[2]; }
          let ln = length(way);
          let d1 = select(vec2f(1.0, 0.0), way / max(ln, 1e-6), ln > 1e-4);
          let d2 = vec2f(-d1.y, d1.x);
          var lo = vec2f(1e9);
          var hi = vec2f(-1e9);
          for (var j = 0u; j < 10u; j++) { let q = vec2f(dot(spots[j], d1), dot(spots[j], d2)); lo = min(lo, q); hi = max(hi, q); }
          let mid = c.z + e.z * r;
          let reach = abs(u.z) * h + r * (sn * abs(w3.z) + (1.0 - cs) * abs(e.z)) + (r - min(i4.x, i4.y)) * abs(e.z);
          let edge = hazePx(mid, reach);
          let q = mix(lo - vec2f(edge), hi + vec2f(edge), k * 0.5 + vec2f(0.5));
          out.a = vec4f(c, turn);
          out.px = d1 * q.x + d2 * q.y;
          out.at = toClip(out.px);
          return out;
        }
      }
    }
    let grow = stretch(c.z - deep) * scene.view.x;
    let pad = padPx(c, deep);
    px = toPx(c) + dir * k.x * (along * grow + pad) + vec2f(-dir.y, dir.x) * k.y * (wide * grow + pad);
    out.a = vec4f(c, turn);
  }
  out.px = px;
  out.at = toClip(px);
  return out;
}

fn slabsOf(f: Part, r: Ray) -> vec2f {
  if (linked(f)) { return barOf(f, r).iv; }
  return boxIv(r, f.a.xyz, f.b.xyz, f.c.xyz, f.e.xyz, f.e.w);
}
fn wholeOf(f: Part, r: Ray, iv: vec2f) -> f32 {
  let got = span(iv);
  if (!linked(f)) { return got; }
  if (TYPE == 1u) { return clamp(span(pipeIv(r, f.a.xyz, normalize(f.b.xyz - f.a.xyz), f.a.w)), got, max(got, 3.0 * f.a.w)); }
  return clamp(span(barOf(f, r).tube), got, max(got, 3.0 * min(f.e.y, f.e.z)));
}
fn chord(f: Part, r: Ray) -> f32 {
  if (TYPE == 0u) { return span(ballIv(r, f.a.xyz, f.a.w)); }
  if (TYPE == 1u) {
    var t = span(linkIv(f, r, f.a.w));
    if (f.b.w > 0.0) { t -= span(linkIv(f, r, f.b.w)); }
    return t;
  }
  if (TYPE == 2u) {
    var t = span(canIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z));
    if (f.c.y > 0.0) { t -= span(canIv(r, f.a.xyz, f.b.xyz, f.c.y, f.c.z)); }
    return t;
  }
  if (TYPE == 3u) { return span(slabsOf(f, r)); }
  if (f.c.w > 0.5) { return span(domeIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z, f.e.xy)); }
  return span(lensIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.y, f.c.z));
}
fn extent(f: Part, r: Ray) -> vec2f {
  if (TYPE == 0u) { return ballIv(r, f.a.xyz, f.a.w); }
  if (TYPE == 1u) { return linkIv(f, r, f.a.w); }
  if (TYPE == 2u) { return canIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z); }
  if (TYPE == 3u) { return slabsOf(f, r); }
  if (f.c.w > 0.5) { return domeIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z, f.e.xy); }
  return lensIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.y, f.c.z);
}

struct Slabs { @location(0) a: vec4f, @location(1) b: vec4f, @location(2) c: vec4f, @location(3) d: vec4f }
fn slabAt(z: f32) -> f32 { return clamp((z - scene.size.z) / (scene.size.w - scene.size.z), 0.0, 1.0) * 16.0; }
fn lay(z0: f32, z1: f32, tau: f32) -> Slabs {
  let s0 = slabAt(z0);
  let s1 = max(slabAt(z1), s0 + 1e-3);
  let k = vec4f(0.0, 1.0, 2.0, 3.0);
  let g = tau / (s1 - s0);
  let o = vec4f(1.0);
  let z = vec4f(0.0);
  return Slabs(clamp(min(vec4f(s1), k + 1.0) - max(vec4f(s0), k), z, o) * g, clamp(min(vec4f(s1), k + 5.0) - max(vec4f(s0), k + 4.0), z, o) * g, clamp(min(vec4f(s1), k + 9.0) - max(vec4f(s0), k + 8.0), z, o) * g, clamp(min(vec4f(s1), k + 13.0) - max(vec4f(s0), k + 12.0), z, o) * g);
}
fn opacity(m: vec2f, t: f32) -> f32 {
  let q = max(t * dot(m, scene.look.xy) * scene.look.z, 0.0);
  return 1.7 * pow(q, 0.72) * (1.0 + scene.more.x * exp(-33.0 * q));
}
fn round2(half: f32) -> f32 { return min(3.2 * scene.axis.w / scene.view.x, 0.4 * half); }

@fragment fn fs_main(f: Part) -> Slabs {
  if (TYPE == 5u) {
    let v = taperOf(f, cross(f.b.xyz, f.e.xyz), sightAt(f.px, 0u, f.a.xyz));
    let s = taperSegs(v);
    if (s.x >= s.y) { discard; }
    let mix2 = vec2f(f.m.y, 1.0 - f.m.y) * f.m.x * v.len;
    var one = lay(f.a.z + s.x, f.a.z + s.y, opacity(mix2, s.y - s.x));
    if (s.z < s.w) { let two = lay(f.a.z + s.z, f.a.z + s.w, opacity(mix2, s.w - s.z)); one.a += two.a; one.b += two.b; one.c += two.c; one.d += two.d; }
    return one;
  }
  let r = rayAt(f.px, 0u);
  let t = chord(f, r);
  if (t <= 0.0) { discard; }
  let iv = extent(f, r);
  let k = wholeOf(f, r, iv) / max(span(iv), 1e-6);
  return lay(r.o.z + r.d.z * iv.x, r.o.z + r.d.z * iv.y, opacity(vec2f(f.m.y, 1.0 - f.m.y) * f.m.x, t * k) / k);
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aa2b6015__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_aa2b6015__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aa2b6015__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:2,name:"solids",mangledName:"solids",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"solids",mangledName:"solids",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"solids[]",mangledName:"solids[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"vs_main",mangledName:"vs_main",stage:"vertex",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[],inputs:[]},{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0}],samplingPairs:[]}],overrides:[{name:"TYPE",mangledName:"TYPE",defaultValue:"0u"}],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_aa2b6015__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_aa2b6015__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Part",mangledName:"_vgsl_aa2b6015__Part",members:[{name:"at",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"px",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"e",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Sight",mangledName:"_vgsl_aa2b6015__Sight",members:[{name:"g",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"Taper",mangledName:"_vgsl_aa2b6015__Taper",members:[{name:"slab",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"cut",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"outer",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"inner",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"len",type:{kind:"scalar",name:"f32"}}]},{name:"Bar",mangledName:"_vgsl_aa2b6015__Bar",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"iv",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"tube",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"t0",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"t1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"reach",type:{kind:"scalar",name:"f32"}},{name:"open",type:{kind:"scalar",name:"bool"}}]},{name:"Slabs",mangledName:"_vgsl_aa2b6015__Slabs",members:[{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aa2b6015__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"solids",mangledName:"solids",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"solids[]",mangledName:"solids[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:4d5e55ed750e0abf",producer:"@vgpu/wgsl/prepare-v2"},shellSlabs:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

struct Face { box: vec4f, span: vec4f, map: vec4f }
struct Hull {
  lo: vec4f,
  hi: vec4f,
  m: vec4f,
  open0: vec4f,
  open1: vec4f,
  face: array<Face, 3>,
}
@group(0) @binding(3) var<storage, read> hulls: array<Hull>;
@group(0) @binding(4) var<storage, read> fields: array<f32>;

fn angleOf(y: f32, x: f32) -> f32 {
  let a = abs(x);
  let b = abs(y);
  let t = min(a, b) / max(max(a, b), 1e-9);
  let u = t * t;
  var r = t * (0.99997726 + u * (-0.33262347 + u * (0.19354346 + u * (-0.11643287 + u * (0.05265332 - u * 0.01172120)))));
  r = select(r, 1.57079633 - r, b > a);
  r = select(r, 3.14159265 - r, x < 0.0);
  return select(r, -r, y < 0.0);
}
fn patchField(at: f32, n: f32, uv: vec2f) -> vec3f {
  let f = clamp(uv * n - 0.5, vec2f(0.0), vec2f(n - 1.001));
  let i = floor(f);
  let t = f - i;
  let w = u32(n);
  let k = u32(at) + u32(i.y) * w + u32(i.x);
  let a = fields[k];
  let b = fields[k + 1u];
  let c = fields[k + w];
  let d = fields[k + w + 1u];
  return vec3f(mix(mix(a, b, t.x), mix(c, d, t.x), t.y), mix(b - a, d - c, t.y) * n, mix(c - a, d - b, t.x) * n);
}
fn flatOf(plane: f32, p: vec3f) -> vec2f {
  if (plane < 0.5) { return p.xy; }
  if (plane < 1.5) { return p.xz; }
  if (plane < 2.5) { return p.yz; }
  return vec2f(p.x, length(p.yz));
}
fn axisOf(plane: f32, p: vec3f) -> f32 {
  if (plane < 0.5) { return p.z; }
  if (plane < 1.5) { return p.y; }
  return p.x;
}
fn outlinePatch(f: Face, q: vec2f) -> vec3f {
  let uv = (q - f.box.xy) / f.box.zw;
  let cl = clamp(uv, vec2f(0.0), vec2f(1.0));
  let s = patchField(f.map.x, f.map.y, cl);
  return vec3f(s.x + length((uv - cl) * f.box.zw), s.yz / f.box.zw);
}
fn outlineAt(f: Face, q: vec2f) -> f32 { return outlinePatch(f, q).x; }
fn smax(a: f32, b: f32, k: f32) -> f32 {
  let h = clamp(0.5 - 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}
fn isCap(f: Face) -> bool { return f.span.w > 2.5 && f.span.w != 5.0; }
fn faceAt(f: Face, p: vec3f, fillet: f32, open: bool) -> f32 {
  let kind = f.span.w;
  if (open && isCap(f)) { return -1e4; }
  if (kind == 5.0) {
    let q = p - f.box.xyz;
    let r = max(length(q), 1e-4);
    let up = clamp(q.z / r, -1.0, 1.0);
    let s = patchField(f.map.x, f.map.y, vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, length(q.xy)) * 0.298415518));
    let slope = vec2f(s.y * 0.149207759 / max(sqrt(1.0 - up * up), 0.04), s.z * 0.298415518) / s.x;
    return (r - s.x) * inverseSqrt(1.0 + dot(slope, slope));
  }
  if (kind > 0.5 && kind < 5.5) {
    let s = patchField(f.map.x, f.map.y, clamp((p.xy - f.box.xy) / f.box.zw, vec2f(0.0), vec2f(1.0)));
    let slope = s.yz / f.box.zw;
    let top = kind < 1.5 || (kind > 2.5 && kind < 3.5);
    return select(s.x - p.z, p.z - s.x, top) * inverseSqrt(1.0 + dot(slope, slope));
  }
  let w = vec2f(outlineAt(f, flatOf(f.span.z, p)) + fillet, abs(axisOf(f.span.z, p) - f.span.x) - f.span.y + fillet);
  return min(max(w.x, w.y), 0.0) + length(max(w, vec2f(0.0))) - fillet;
}
fn bodyAt(k: u32, p: vec3f, open: bool) -> f32 {
  let fillet = hulls[k].hi.w;
  let n = hulls[k].m.w;
  var d = faceAt(hulls[k].face[0], p, fillet, open);
  if (n > 1.5) { d = smax(d, faceAt(hulls[k].face[1], p, fillet, open), max(fillet, 0.5)); }
  if (n > 2.5) { d = smax(d, faceAt(hulls[k].face[2], p, fillet, open), max(fillet, 0.5)); }
  return d;
}
fn openAt(o: vec4f, p: vec3f) -> vec3f {
  if (o.x < -0.5) { return p; }
  let ax = u32(o.x + 0.5);
  var q = p;
  if (o.y * (q[ax] - o.z) > -o.w) { q[ax] = o.z - o.y * o.w; }
  return q;
}
fn isHollow(k: u32) -> bool { return hulls[k].face[0].map.z > 0.5 && hulls[k].face[0].span.w == 5.0; }
fn cavityAt(face: Face, p: vec3f) -> f32 {
  var f = face;
  f.map.x = f.map.z;
  return faceAt(f, p, 0.0, false);
}
fn skins(k: u32, p: vec3f) -> vec2f {
  let wall = hulls[k].lo.w;
  if (isHollow(k)) { return vec2f(bodyAt(k, p, false), cavityAt(hulls[k].face[0], p)); }
  if (wall <= 0.0) { return vec2f(bodyAt(k, p, false), 1e6); }
  if (hulls[k].open0.x > -0.5 || hulls[k].open1.x > -0.5) { return vec2f(bodyAt(k, p, false), bodyAt(k, openAt(hulls[k].open1, openAt(hulls[k].open0, p)), true) + wall); }
  let fillet = hulls[k].hi.w;
  let n = hulls[k].m.w;
  let soft = max(fillet, 0.5);
  let first = faceAt(hulls[k].face[0], p, fillet, false);
  var all = first;
  var skin = select(first, -1e4, isCap(hulls[k].face[0]));
  if (n > 1.5) { let d = faceAt(hulls[k].face[1], p, fillet, false); all = smax(all, d, soft); if (!isCap(hulls[k].face[1])) { skin = smax(skin, d, soft); } }
  if (n > 2.5) { let d = faceAt(hulls[k].face[2], p, fillet, false); all = smax(all, d, soft); if (!isCap(hulls[k].face[2])) { skin = smax(skin, d, soft); } }
  return vec2f(all, skin + wall);
}
fn wallAt(k: u32, p: vec3f) -> f32 {
  let s = skins(k, p);
  return max(s.x, -s.y);
}

struct Shell {
  @builtin(position) at: vec4f,
  @location(0) @interpolate(linear) px: vec2f,
  @location(1) @interpolate(flat) id: u32,
}
@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Shell {
  let lo = hulls[ii].lo.xyz;
  let hi = hulls[ii].hi.xyz;
  let own = partOf(hulls[ii].m.z);
  let st = own.xyz;
  if (scene.more.y > 0.5 && own.w < 0.5) { var none: Shell; none.at = vec4f(2.0, 2.0, 0.0, 1.0); return none; }
  var a = vec2f(1e9);
  var b = vec2f(-1e9);
  for (var i = 0u; i < 8u; i++) {
    let q = toView(select(lo, hi, vec3<bool>((i & 1u) > 0u, (i & 2u) > 0u, (i & 4u) > 0u)) + st);
    let p = toPx(q);
    let e = padPx(q, 0.0);
    a = min(a, p - e);
    b = max(b, p + e);
  }
  var out: Shell;
  out.id = ii;
  out.px = mix(a, b, vec2f(f32((0x32u >> vi) & 1u), f32((0x2cu >> vi) & 1u)));
  out.at = toClip(out.px);
  return out;
}
fn local(k: u32, r: Ray) -> Ray { return Ray(toWorld(r.o) - partOf(hulls[k].m.z).xyz, toWorld(r.d)); }
fn boxOf(k: u32, r: Ray) -> vec2f {
  let d = select(r.d, vec3f(1e-7), abs(r.d) < vec3f(1e-7));
  let t0 = (hulls[k].lo.xyz - r.o) / d;
  let t1 = (hulls[k].hi.xyz - r.o) / d;
  let a = min(t0, t1);
  let b = max(t0, t1);
  return vec2f(max(a.x, max(a.y, a.z)), min(b.x, min(b.y, b.z)));
}
fn isPrism(k: u32) -> bool { return hulls[k].m.w < 1.5 && hulls[k].lo.w <= 0.0 && hulls[k].face[0].span.w < 0.5 && hulls[k].face[0].span.z < 2.5; }
struct Crossing { ta: f32, tb: f32, q: vec2f, dq: vec2f }
fn crossing(k: u32, r: Ray) -> Crossing {
  let f = hulls[k].face[0];
  let oz = axisOf(f.span.z, r.o) - f.span.x;
  var dz = axisOf(f.span.z, r.d);
  dz = select(dz, 1e-7, abs(dz) < 1e-7);
  let box = boxOf(k, r);
  let e0 = (-f.span.y - oz) / dz;
  let e1 = (f.span.y - oz) / dz;
  return Crossing(max(box.x, min(e0, e1)), min(box.y, max(e0, e1)), flatOf(f.span.z, r.o), flatOf(f.span.z, r.d));
}
fn prism(k: u32, r: Ray) -> vec3f {
  let f = hulls[k].face[0];
  let oz = axisOf(f.span.z, r.o) - f.span.x;
  var dz = axisOf(f.span.z, r.d);
  dz = select(dz, 1e-7, abs(dz) < 1e-7);
  let box = boxOf(k, r);
  let e0 = (-f.span.y - oz) / dz;
  let e1 = (f.span.y - oz) / dz;
  let ta = max(box.x, min(e0, e1));
  let tb = min(box.y, max(e0, e1));
  if (tb <= ta) { return vec3f(0.0); }
  let dq = flatOf(f.span.z, r.d);
  let slide = length(dq);
  let far = slide * (tb - ta);
  let start = flatOf(f.span.z, r.o) + dq * ta;
  let go = dq / max(slide, 1e-6);
  var d = outlineAt(f, start);
  if (far < 1e-4) { return select(vec3f(0.0), vec3f(tb - ta, ta, tb), d < 0.0); }
  let least = max(f.box.z, f.box.w) / f.map.y;
  var s = 0.0;
  var inside = 0.0;
  var first = 1e9;
  for (var i = 0; i < 40; i++) {
    let step = min(max(abs(d) * 0.98, max(least, select(0.0, (far - s) / f32(40 - i), i > 23))), far - s);
    let e = outlineAt(f, start + go * (s + step));
    if (min(d, e) < 0.0) {
      let part = clamp(d / (d - e + select(1e-9, -1e-9, d < e)), 0.0, 1.0);
      let into = select(0.0, part, d >= 0.0);
      inside += step * (select(1.0, part, e >= 0.0) - into);
      first = min(first, s + step * into);
    }
    s += step;
    d = e;
    if (s >= far - 1e-5) { break; }
  }
  if (inside <= 0.0) { return vec3f(0.0); }
  return vec3f(inside / slide, ta + first / slide, tb);
}
fn cut(a: vec2f, b: vec2f) -> vec2f {
  if ((a.x >= 0.0 && b.x >= 0.0) || (a.y <= 0.0 && b.y <= 0.0)) { return vec2f(1.0, 0.0); }
  var t = vec2f(0.0, 1.0);
  if (a.x >= 0.0) { t.x = a.x / (a.x - b.x); } else if (b.x >= 0.0) { t.y = a.x / (a.x - b.x); }
  if (a.y <= 0.0) { t.x = max(t.x, a.y / (a.y - b.y)); } else if (b.y <= 0.0) { t.y = min(t.y, a.y / (a.y - b.y)); }
  return t;
}
fn orbOf(k: u32, r: Ray, rad: f32) -> vec2f {
  let m = r.o - hulls[k].face[0].box.xyz;
  let b = dot(m, r.d);
  let w = m - r.d * b;
  let disc = rad * rad - dot(w, w);
  if (rad <= 0.0 || disc < 0.0) { return vec2f(1e9, -1e9); }
  let s = sqrt(disc);
  return vec2f(-b - s, -b + s);
}
struct March { t: f32, end: f32, at: vec2f, begin: f32, on: bool, more: bool, far: f32, level: vec3f }
override RELIEF: bool = false;
fn isRelief(k: u32) -> bool { return RELIEF; }
fn reach(f: Face, p: vec3f, d: vec3f, above: bool, level: f32) -> vec2f {
  let s = select(-1.0, 1.0, f.span.w < 1.5 || (f.span.w > 2.5 && f.span.w < 3.5));
  let z = p.z * s;
  let v = select(d.z * s, -d.z * s, above);
  let uv = clamp((p.xy - f.box.xy) / f.box.zw, vec2f(0.0), vec2f(0.9999));
  let at = u32(f.map.z) + select(21840u, 0u, above);
  for (var i = u32(max(level, 1.0)) - 1u; i < 6u; i++) {
    let m = 4u << i;
    let c = vec2u(uv * f32(m));
    let h = fields[at + (m * m - 16u) / 3u + c.y * m + c.x];
    let gap = select(h - z, z - h, above);
    if (gap > 0.0) { return vec2f(min(min(f.box.z, f.box.w) / (max(length(d.xy), 1e-4) * f32(m)), select(1e9, gap / v, v > 1e-6)), f32(i)); }
  }
  return vec2f(0.0, 6.0);
}
fn ahead(f: Face, p: vec3f, d: vec3f, v: f32, level: f32) -> vec2f {
  if (v <= 0.0) { return vec2f(0.0, level); }
  if (f.map.z > 0.5) { return reach(f, p, d, true, level); }
  return vec2f(v * 0.98, level);
}
fn within(f: Face, p: vec3f, q: vec3f, d: vec3f, v: f32, w: f32, wall: f32, level: f32) -> vec2f {
  if (f.map.z > 0.5) { return reach(f, select(q, p, isCap(f)), d, false, level); }
  return vec2f(select(max(-w - wall, 0.0), -v, isCap(f) || wall <= 0.0), level);
}
fn relief(k: u32, p: vec3f, d: vec3f, level: vec3f) -> array<vec3f, 2> {
  let wall = hulls[k].lo.w;
  let fillet = hulls[k].hi.w;
  let soft = max(fillet, 0.5);
  let n = hulls[k].m.w;
  let a = hulls[k].face[0];
  let b = hulls[k].face[1];
  let c = hulls[k].face[2];
  var v = vec3f(faceAt(a, p, fillet, false), -1e4, -1e4);
  var all = v.x;
  if (n > 1.5) { v.y = faceAt(b, p, fillet, false); all = smax(all, v.y, soft); }
  if (n > 2.5) { v.z = faceAt(c, p, fillet, false); all = smax(all, v.z, soft); }
  let cell = max(select(0.0, min(a.box.z, a.box.w), a.map.z > 0.5), select(0.0, min(b.box.z, b.box.w), n > 1.5 && b.map.z > 0.5)) * 0.0078125 / max(length(d.xy), 1e-4);
  if (all > 0.0) {
    let x = ahead(a, p, d, v.x, level.x);
    let y = ahead(b, p, d, v.y, level.y);
    let z = ahead(c, p, d, v.z, level.z);
    return array<vec3f, 2>(vec3f(all, select(1e6, all + wall, wall > 0.0), max(max(x.x, max(y.x, z.x)), min(all * 0.9, cell))), vec3f(x.y, y.y, z.y));
  }
  var w = v;
  var q = p;
  if (hulls[k].open0.x > -0.5 || hulls[k].open1.x > -0.5) {
    q = openAt(hulls[k].open1, openAt(hulls[k].open0, p));
    w = vec3f(faceAt(a, q, fillet, true), -1e4, -1e4);
    if (n > 1.5) { w.y = faceAt(b, q, fillet, true); }
    if (n > 2.5) { w.z = faceAt(c, q, fillet, true); }
  }
  if (isCap(a)) { w.x = -1e4; }
  if (isCap(b)) { w.y = -1e4; }
  if (isCap(c)) { w.z = -1e4; }
  var skin = w.x;
  if (n > 1.5) { skin = smax(skin, w.y, soft); }
  if (n > 2.5) { skin = smax(skin, w.z, soft); }
  let inner = select(1e6, skin + wall, wall > 0.0);
  if (wall > 0.0 && inner > 0.0) { return array<vec3f, 2>(vec3f(all, inner, min(-all, inner) * 0.96), level); }
  let x = within(a, p, q, d, v.x, w.x, wall, level.x);
  var y = vec2f(1e9, level.y);
  var z = vec2f(1e9, level.z);
  if (n > 1.5) { y = within(b, p, q, d, v.y, w.y, wall, level.y); }
  if (n > 2.5) { z = within(c, p, q, d, v.z, w.z, wall, level.z); }
  return array<vec3f, 2>(vec3f(all, inner, max(min(x.x, min(y.x, z.x)), min(select(-all, -inner, wall > 0.0) * 0.9, cell))), vec3f(x.y, y.y, z.y));
}
fn setOff(k: u32, r: Ray) -> March {
  let box = boxOf(k, r);
  let p = r.o + r.d * box.x;
  if (isRelief(k)) { let at = relief(k, p, r.d, vec3f(0.0)); return March(box.x, box.y, at[0].xy, 0.0, false, box.y > box.x, at[0].z, at[1]); }
  return March(box.x, box.y, skins(k, p), 0.0, false, box.y > box.x, 0.0, vec3f(0.0));
}
fn advance(m: ptr<function, March>, k: u32, r: Ray, least: f32) -> vec2f {
  var done = vec2f(1.0, 0.0);
  let wary = hulls[k].face[0].map.w > 1.5;
  let high = isRelief(k);
  let step = min(max(select(select(abs(max((*m).at.x, -(*m).at.y)) * 0.96, min(abs((*m).at.x), abs((*m).at.y)) * 0.7, wary), (*m).far, high), least), (*m).end - (*m).t);
  let next = (*m).t + step;
  let p = r.o + r.d * next;
  var b = vec2f(0.0);
  if (high) { let q = relief(k, p, r.d, (*m).level); b = q[0].xy; (*m).far = q[0].z; (*m).level = q[1]; } else { b = skins(k, p); }
  let c = cut((*m).at, b);
  if (c.y > c.x) {
    let lo = (*m).t + step * c.x;
    if ((*m).on && c.x > 0.0) { done = vec2f((*m).begin, (*m).t); (*m).on = false; }
    if (!(*m).on) { (*m).begin = lo; (*m).on = true; }
    if (c.y < 1.0) { done = vec2f((*m).begin, (*m).t + step * c.y); (*m).on = false; }
  } else if ((*m).on) { done = vec2f((*m).begin, (*m).t); (*m).on = false; }
  (*m).t = next;
  (*m).at = b;
  if (next >= (*m).end - 1e-5 - 1e-6 * abs((*m).end)) {
    (*m).more = false;
    if ((*m).on) { done = vec2f((*m).begin, next); (*m).on = false; }
  }
  return done;
}
fn stride(k: u32, px: vec2f, i: u32) -> f32 {
  let most = scene.look.w / scene.view.x;
  let wall = hulls[k].lo.w;
  let at = vec2u(px);
  let four = f32((at.x ^ at.y) & 1u) * 0.5 + f32(at.y & 1u) * 0.25;
  return select(most, min(most, select(0.4, wall * 0.6, wall > 0.0)), abs(hulls[k].face[0].map.w - 1.0) < 0.5) * (0.55 + 0.9 * fract(four + (scene.rays[i].z + 2.0 * scene.rays[i].w) * 91.7));
}
struct Bulge { f: f32, k: f32, w: f32 }
fn bulge(k: u32, q: vec3f, d: vec3f) -> Bulge {
  let f = hulls[k].face[0];
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let s = patchField(f.map.x, f.map.y, vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518));
  let turn = s.yz * vec2f(0.149207759, 0.298415518);
  let at = q.xy / max(flat, 1e-4);
  let az = (at.x * d.y - at.y * d.x) / (r * co);
  let el = (co * d.z - up * dot(at, d.xy)) / r;
  return Bulge(r - s.x, dot(q, d) / r - turn.x * az - turn.y * el, hulls[k].lo.w * sqrt(1.0 + (turn.x * turn.x / (co * co) + turn.y * turn.y) / (s.x * s.x)));
}
fn isOrb(k: u32) -> bool { return hulls[k].face[0].map.w > 2.5; }
override LIST: bool = true;
struct Segs { n: u32, sum: vec2f, s: array<vec3f, 6> }
fn kept(k: u32, r: Ray, a: f32, b: f32) -> f32 {
  let n = hulls[k].m.w;
  if (n < 1.5) { return 1.0; }
  let fine = 0.7 / scene.view.x;
  let parts = clamp(ceil((b - a) / max(hulls[k].face[0].box.w * 0.01, fine)), 1.0, 4.0);
  let w = (b - a) / parts;
  var sum = 0.0;
  for (var i = 0.0; i < parts; i += 1.0) {
    let p = r.o + r.d * (a + w * (i + 0.5));
    var d = faceAt(hulls[k].face[1], p, 0.0, false);
    if (n > 2.5) { d = max(d, faceAt(hulls[k].face[2], p, 0.0, false)); }
    sum += clamp(0.5 - d / max(fine, w), 0.0, 1.0);
  }
  return sum / parts;
}
fn keep(o: ptr<function, Segs>, k: u32, r: Ray, a: f32, b: f32) {
  if (b <= a) { return; }
  let c = kept(k, r, a, b);
  if (!LIST) { (*o).sum += (b - a) * c * vec2f(1.0, (a + b) * 0.5); return; }
  if ((*o).n > 5u || c <= 0.0) { return; }
  (*o).s[(*o).n] = vec3f(a, b, c);
  (*o).n++;
}
fn orbit(k: u32, r: Ray) -> Segs {
  var out: Segs;
  out.n = 0u;
  let f = hulls[k].face[0];
  var box = boxOf(k, r);
  let full = orbOf(k, r, f.span.y);
  box = vec2f(max(box.x, full.x), min(box.y, full.y));
  if (box.y <= box.x) { return out; }
  let small = f.box.w * 0.027;
  let o = r.o - f.box.xyz;
  var t = box.x;
  var a = bulge(k, o + r.d * t, r.d);
  var open = vec2f(0.0);
  var on = false;
  for (var i = 0; i < 26 && t < box.y; i++) {
    let step = min(max(select(max(-a.f - a.w, 0.0), a.f, a.f > 0.0) * 0.95, small), box.y - t);
    let b = bulge(k, o + r.d * (t + step), r.d);
    let far = 1.25 * step;
    if (a.f + b.f > far || (a.f + b.f + far) * 0.5 < -max(a.w, b.w)) {
      if (on) { keep(&out, k, r, open.x, open.y); on = false; }
    } else {
      var v0 = vec2f(a.f, a.f + a.w);
      for (var j = 1; j < 6; j++) {
        let e = f32(j) * 0.2;
        let g = 1.0 - e;
        let v = g * g * (1.0 + 2.0 * e) * a.f + g * g * e * step * a.k + e * e * (3.0 - 2.0 * e) * b.f - e * e * g * step * b.k;
        let v1 = vec2f(v, v + mix(a.w, b.w, e));
        let c = cut(v0, v1);
        let from_ = t + step * (e - 0.2);
        if (c.y > c.x) {
          if (on && c.x > 0.0) { keep(&out, k, r, open.x, open.y); on = false; }
          if (!on) { open.x = from_ + step * 0.2 * c.x; on = true; }
          open.y = from_ + step * 0.2 * c.y;
          if (c.y < 1.0) { keep(&out, k, r, open.x, open.y); on = false; }
        } else if (on) { keep(&out, k, r, open.x, open.y); on = false; }
        v0 = v1;
      }
    }
    t += step;
    a = b;
    if (t >= box.y - 1e-5 * abs(box.y)) { break; }
  }
  if (on) { keep(&out, k, r, open.x, open.y); }
  return out;
}
const SMALL = 0.5;
const REACH = 1.2;
const FINE_ENOUGH = 2.5;
struct Skins { f: vec2f, k: vec2f }
fn skinsAt(k: u32, p: vec3f, d: vec3f) -> Skins {
  let f = hulls[k].face[0];
  let q = p - f.box.xyz;
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let at = q.xy / max(flat, 1e-4);
  let uv = vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518);
  let turn = vec2f((at.x * d.y - at.y * d.x) / co * 0.149207759, (co * d.z - up * dot(at, d.xy)) * 0.298415518) / r;
  let s = patchField(f.map.x, f.map.y, uv);
  let c = patchField(f.map.z, f.map.y, uv);
  let along = dot(q, d) / r;
  return Skins(vec2f(r - s.x, r - c.x), vec2f(along - dot(s.yz, turn), along - dot(c.yz, turn)));
}
fn trimAt(k: u32, p: vec3f) -> f32 {
  let d = faceAt(hulls[k].face[1], p, 0.0, false);
  if (hulls[k].m.w < 2.5) { return d; }
  return max(d, faceAt(hulls[k].face[2], p, 0.0, false));
}
fn piece(o: ptr<function, Segs>, k: u32, r: Ray, a: f32, b: f32) {
  if (b <= a) { return; }
  var c = 1.0;
  var from_ = a;
  var to = b;
  if (hulls[k].m.w > 1.5) {
    let fine = 0.7 / scene.view.x;
    let parts = clamp(ceil((b - a) / max(hulls[k].face[0].box.w * 0.01, fine)), 1.0, 4.0);
    let w = (b - a) / parts;
    var d = trimAt(k, r.o + r.d * a);
    var fresh = d > 0.0;
    c = 0.0;
    for (var i = 1.0; i <= parts; i += 1.0) {
      let e = trimAt(k, r.o + r.d * (a + w * i));
      c += clamp(0.5 - 0.5 * (d + e) / max(abs(e - d), fine), 0.0, 1.0);
      if (d > 0.0 && e < 0.0 && fresh) { from_ = a + w * (i - e / (e - d)); fresh = false; }
      if (d < 0.0 && e > 0.0) { to = a + w * (i - e / (e - d)); }
      d = e;
    }
    c /= parts;
  }
  if (!LIST) { (*o).sum += (b - a) * c * vec2f(1.0, (a + b) * 0.5); return; }
  if ((*o).n > 5u || c <= 0.0) { return; }
  (*o).s[(*o).n] = vec3f(from_, to, (b - a) * c / max(to - from_, 1e-4));
  (*o).n++;
}
fn hollow(k: u32, r: Ray, least: f32) -> Segs {
  var out: Segs;
  out.n = 0u;
  var box = boxOf(k, r);
  let full = orbOf(k, r, hulls[k].face[0].span.y);
  box = vec2f(max(box.x, full.x), min(box.y, full.y));
  if (box.y <= box.x) { return out; }
  let small = max(least, hulls[k].lo.w * SMALL);
  var t = box.x;
  var a = skinsAt(k, r.o + r.d * t, r.d);
  var open = 0.0;
  var on = false;
  var most = 1e9;
  for (var i = 0; i < 40; i++) {
    let hurry = select(0.0, (box.y - t) / f32(40 - i), i > 27);
    let meet = select(vec2f(1e9), -a.f / a.k, a.f * a.k < vec2f(0.0));
    let room = small + REACH * min(abs(a.f.x), abs(a.f.y));
    let go = min(max(min(clamp(min(meet.x, meet.y) * 1.08, small, room), most), hurry), box.y - t);
    let b = skinsAt(k, r.o + r.d * (t + go), r.d);
    if (go > FINE_ENOUGH * small && i < 28 && min(a.f.x * b.f.x, a.f.y * b.f.y) < 0.0) { most = go * 0.4; continue; }
    most = 1e9;
    var v = a.f;
    for (var j = 1; j < 5; j++) {
      let e = f32(j) * 0.25;
      let g = 1.0 - e;
      let w = g * g * (1.0 + 2.0 * e) * a.f + g * g * e * go * a.k + e * e * (3.0 - 2.0 * e) * b.f - e * e * g * go * b.k;
      let c = cut(v, w);
      let from_ = t + go * (e - 0.25);
      if (c.y > c.x) {
        if (on && c.x > 0.0) { piece(&out, k, r, open, from_); on = false; }
        if (!on) { open = from_ + go * 0.25 * c.x; on = true; }
        if (c.y < 1.0) { piece(&out, k, r, open, from_ + go * 0.25 * c.y); on = false; }
      } else if (on) { piece(&out, k, r, open, from_); on = false; }
      v = w;
    }
    t += go;
    a = b;
    if (t >= box.y - 1e-5 * max(1.0, abs(box.y))) { break; }
  }
  if (on) { piece(&out, k, r, open, t); }
  return out;
}
fn paces(k: u32) -> i32 { return select(56, 96, isRelief(k)); }
fn pace(m: March, least: f32, i: i32, most: i32) -> f32 {
  if (most > 56) { return max(least, select(0.0, (m.end - m.t) / f32(most - i), i > 57)); }
  return max(least * exp2(f32(i) * 0.12), (m.end - m.t) / f32(56 - i));
}
fn walls(k: u32, r: Ray, least: f32) -> vec2f {
  if (isOrb(k)) { return orbit(k, r).sum; }
  if (isHollow(k)) { return hollow(k, r, least).sum; }
  var m = setOff(k, r);
  var sum = vec2f(0.0);
  let most = paces(k);
  for (var i = 0; i < most && m.more; i++) {
    let s = advance(&m, k, r, pace(m, least, i, most));
    if (s.y > s.x) { sum += vec2f(s.y - s.x, (s.y * s.y - s.x * s.x) * 0.5); }
  }
  if (m.on) { sum += vec2f(m.t - m.begin, (m.t * m.t - m.begin * m.begin) * 0.5); }
  return sum;
}
fn segsOf(k: u32, r: Ray, least: f32) -> Segs {
  if (isOrb(k)) { return orbit(k, r); }
  if (isHollow(k)) { return hollow(k, r, least); }
  var out: Segs;
  out.n = 0u;
  var walk = setOff(k, r);
  let most = paces(k);
  for (var i = 0; i < most && walk.more && out.n < 5u; i++) {
    let w = advance(&walk, k, r, pace(walk, least, i, most));
    if (w.y > w.x) { out.s[out.n] = vec3f(w, 1.0); out.n++; }
  }
  if (walk.on && walk.t > walk.begin) { out.s[out.n] = vec3f(walk.begin, walk.t, 1.0); out.n++; }
  return out;
}

struct Slabs { @location(0) a: vec4f, @location(1) b: vec4f, @location(2) c: vec4f, @location(3) d: vec4f }
fn slabAt(z: f32) -> f32 { return clamp((z - scene.size.z) / (scene.size.w - scene.size.z), 0.0, 1.0) * 16.0; }
fn lay(z0: f32, z1: f32, tau: f32) -> Slabs {
  let s0 = slabAt(z0);
  let s1 = max(slabAt(z1), s0 + 1e-3);
  let k = vec4f(0.0, 1.0, 2.0, 3.0);
  let g = tau / (s1 - s0);
  let o = vec4f(1.0);
  let z = vec4f(0.0);
  return Slabs(clamp(min(vec4f(s1), k + 1.0) - max(vec4f(s0), k), z, o) * g, clamp(min(vec4f(s1), k + 5.0) - max(vec4f(s0), k + 4.0), z, o) * g, clamp(min(vec4f(s1), k + 9.0) - max(vec4f(s0), k + 8.0), z, o) * g, clamp(min(vec4f(s1), k + 13.0) - max(vec4f(s0), k + 12.0), z, o) * g);
}
fn opacity(m: vec2f, t: f32) -> f32 {
  let q = max(t * dot(m, scene.look.xy) * scene.look.z, 0.0);
  return 1.7 * pow(q, 0.72) * (1.0 + scene.more.x * exp(-33.0 * q));
}
fn round2(half: f32) -> f32 { return min(3.2 * scene.axis.w / scene.view.x, 0.4 * half); }

@fragment fn fs_main(f: Shell) -> Slabs {
  let v = rayAt(f.px, 0u);
  let r = local(f.id, v);
  let share = fract(hulls[f.id].m.y);
  let m = vec2f(share, 1.0 - share) * hulls[f.id].m.x;
  if (isPrism(f.id)) {
    let q = prism(f.id, r);
    if (q.x <= 0.0) { discard; }
    return lay(v.o.z + v.d.z * q.y, v.o.z + v.d.z * q.z, opacity(m, q.x));
  }
  let found = segsOf(f.id, r, stride(f.id, f.px, 0u));
  let n = i32(found.n);
  if (n == 0) { discard; }
  var s = Slabs(vec4f(0.0), vec4f(0.0), vec4f(0.0), vec4f(0.0));
  for (var i = 0; i < n; i++) {
    let w = found.s[i];
    let l = lay(v.o.z + v.d.z * w.x, v.o.z + v.d.z * w.y, opacity(m, (w.y - w.x) * w.z));
    s.a += l.a;
    s.b += l.b;
    s.c += l.c;
    s.d += l.d;
  }
  return s;
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_e884432c__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_e884432c__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_e884432c__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:3,name:"hulls",mangledName:"hulls",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_e884432c__Hull"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"hulls",mangledName:"hulls",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_e884432c__Hull"}},align:16,stride:224,element:{name:"hulls[]",mangledName:"hulls[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Hull",mangledName:"_vgsl_e884432c__Hull"},align:16,size:224,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"hi",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"hi",mangledName:"hi",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"m",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open0",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open0",mangledName:"open0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open1",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open1",mangledName:"open1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"face",offset:80,align:16,size:144,type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_e884432c__Face"},count:3,countExpression:"3"},layout:{name:"face",mangledName:"face",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_e884432c__Face"},count:3,countExpression:"3"},align:16,size:144,stride:48,element:{name:"face[]",mangledName:"face[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Face",mangledName:"_vgsl_e884432c__Face"},align:16,size:48,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"span",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"span",mangledName:"span",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"map",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"map",mangledName:"map",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},runtimeSized:!1}}]},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:4,name:"fields",mangledName:"fields",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"vs_main",mangledName:"vs_main",stage:"vertex",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:3}],samplingPairs:[],inputs:[]},{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:3},{group:0,binding:4}],samplingPairs:[]}],overrides:[{name:"RELIEF",mangledName:"RELIEF",defaultValue:"false"},{name:"LIST",mangledName:"LIST",defaultValue:"true"}],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_e884432c__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_e884432c__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Face",mangledName:"_vgsl_e884432c__Face",members:[{name:"box",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"span",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"map",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Hull",mangledName:"_vgsl_e884432c__Hull",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"hi",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"open0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"open1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"face",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_e884432c__Face"},count:3,countExpression:"3"}}]},{name:"Shell",mangledName:"_vgsl_e884432c__Shell",members:[{name:"at",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"px",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"id",type:{kind:"scalar",name:"u32"}}]},{name:"Crossing",mangledName:"_vgsl_e884432c__Crossing",members:[{name:"ta",type:{kind:"scalar",name:"f32"}},{name:"tb",type:{kind:"scalar",name:"f32"}},{name:"q",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"dq",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"March",mangledName:"_vgsl_e884432c__March",members:[{name:"t",type:{kind:"scalar",name:"f32"}},{name:"end",type:{kind:"scalar",name:"f32"}},{name:"at",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"begin",type:{kind:"scalar",name:"f32"}},{name:"on",type:{kind:"scalar",name:"bool"}},{name:"more",type:{kind:"scalar",name:"bool"}},{name:"far",type:{kind:"scalar",name:"f32"}},{name:"level",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Bulge",mangledName:"_vgsl_e884432c__Bulge",members:[{name:"f",type:{kind:"scalar",name:"f32"}},{name:"k",type:{kind:"scalar",name:"f32"}},{name:"w",type:{kind:"scalar",name:"f32"}}]},{name:"Segs",mangledName:"_vgsl_e884432c__Segs",members:[{name:"n",type:{kind:"scalar",name:"u32"}},{name:"sum",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"s",type:{kind:"array",element:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}},count:6,countExpression:"6"}}]},{name:"Skins",mangledName:"_vgsl_e884432c__Skins",members:[{name:"f",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"k",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"Slabs",mangledName:"_vgsl_e884432c__Slabs",members:[{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_e884432c__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"hulls",mangledName:"hulls",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_e884432c__Hull"}},align:16,stride:224,element:{name:"hulls[]",mangledName:"hulls[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Hull",mangledName:"_vgsl_e884432c__Hull"},align:16,size:224,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"hi",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"hi",mangledName:"hi",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"m",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open0",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open0",mangledName:"open0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open1",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open1",mangledName:"open1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"face",offset:80,align:16,size:144,type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_e884432c__Face"},count:3,countExpression:"3"},layout:{name:"face",mangledName:"face",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_e884432c__Face"},count:3,countExpression:"3"},align:16,size:144,stride:48,element:{name:"face[]",mangledName:"face[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Face",mangledName:"_vgsl_e884432c__Face"},align:16,size:48,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"span",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"span",mangledName:"span",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"map",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"map",mangledName:"map",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},runtimeSized:!1}}]},runtimeSized:!0},{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:e6ee04a78ca5ae32",producer:"@vgpu/wgsl/prepare-v2"},partShade:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

override TYPE: u32 = 0u;
@group(0) @binding(2) var<storage, read> solids: array<vec4f>;

struct Part {
  @builtin(position) at: vec4f,
  @location(0) @interpolate(linear) px: vec2f,
  @location(1) @interpolate(flat) a: vec4f,
  @location(2) @interpolate(flat) b: vec4f,
  @location(3) @interpolate(flat) c: vec4f,
  @location(4) @interpolate(flat) e: vec4f,
  @location(5) @interpolate(flat) m: vec4f,
}

fn miss() -> vec2f { return vec2f(1.0, 0.0); }
fn both(a: vec2f, b: vec2f) -> vec2f { return vec2f(max(a.x, b.x), min(a.y, b.y)); }
fn span(a: vec2f) -> f32 { return max(0.0, a.y - a.x); }
fn ballIv(r: Ray, c: vec3f, rad: f32) -> vec2f {
  let m = r.o - c;
  let b = dot(m, r.d);
  let w = m - r.d * b;
  let disc = rad * rad - dot(w, w);
  if (disc < 0.0) { return miss(); }
  let s = sqrt(disc);
  return vec2f(-b - s, -b + s);
}
fn slabIv(r: Ray, c: vec3f, a: vec3f, h: f32) -> vec2f {
  let da = dot(r.d, a);
  let oa = dot(r.o - c, a);
  if (abs(da) < 1e-6) { return select(miss(), vec2f(-1e9, 1e9), abs(oa) <= h); }
  let t0 = (-h - oa) / da;
  let t1 = (h - oa) / da;
  return vec2f(min(t0, t1), max(t0, t1));
}
fn pipeIv(r: Ray, c: vec3f, a: vec3f, rad: f32) -> vec2f {
  let m = r.o - c;
  let dp = r.d - a * dot(r.d, a);
  let mp = m - a * dot(m, a);
  let A = dot(dp, dp);
  if (A < 1e-7) { return select(miss(), vec2f(-1e9, 1e9), dot(mp, mp) <= rad * rad); }
  let B = dot(dp, mp) / A;
  let w = mp - dp * B;
  let disc = (rad * rad - dot(w, w)) / A;
  if (disc < 0.0) { return miss(); }
  let s = sqrt(disc);
  return vec2f(-B - s, -B + s);
}
fn capsuleIv(r: Ray, p0: vec3f, p1: vec3f, rad: f32) -> vec2f {
  let ab = p1 - p0;
  let len = length(ab);
  let s0 = ballIv(r, p0, rad);
  if (len < 1e-5) { return s0; }
  let a = ab / len;
  let c = (p0 + p1) * 0.5;
  let s1 = ballIv(r, p1, rad);
  let body = both(pipeIv(r, c, a, rad), slabIv(r, c, a, len * 0.5));
  var t = vec2f(1e9, -1e9);
  if (body.x <= body.y) { t = vec2f(min(t.x, body.x), max(t.y, body.y)); }
  if (s0.x <= s0.y) { t = vec2f(min(t.x, s0.x), max(t.y, s0.y)); }
  if (s1.x <= s1.y) { t = vec2f(min(t.x, s1.x), max(t.y, s1.y)); }
  return select(t, miss(), t.y < t.x);
}
fn foldIv(o: f32, d: f32, most: f32) -> vec2f {
  if (abs(d) < 1e-6) { return select(miss(), vec2f(-1e9, 1e9), o <= most); }
  let t = (most - o) / d;
  return select(vec2f(t, 1e9), vec2f(-1e9, t), d > 0.0);
}
fn canIv(r: Ray, c: vec3f, a: vec3f, rad: f32, h: f32) -> vec2f { return both(pipeIv(r, c, a, rad), slabIv(r, c, a, h)); }
fn sdBox(p: vec3f, b: vec3f, k: f32) -> f32 {
  let q = abs(p) - (b - vec3f(k));
  return length(max(q, vec3f(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0) - k;
}
fn boxIv(r: Ray, c: vec3f, u: vec3f, v: vec3f, h: vec3f, k: f32) -> vec2f {
  let w = cross(u, v);
  let m = r.o - c;
  let lo = vec3f(dot(m, u), dot(m, v), dot(m, w));
  var ld = vec3f(dot(r.d, u), dot(r.d, v), dot(r.d, w));
  ld = select(ld, vec3f(1e-7), abs(ld) < vec3f(1e-7));
  let t0 = (-h - lo) / ld;
  let t1 = (h - lo) / ld;
  let tn = min(t0, t1);
  let tf = max(t0, t1);
  var iv = vec2f(max(tn.x, max(tn.y, tn.z)), min(tf.x, min(tf.y, tf.z)));
  if (iv.x > iv.y) { return miss(); }
  if (k > 0.001) {
    for (var i = 0; i < 6; i++) {
      iv.x += max(sdBox(lo + ld * iv.x, h, k), 0.0);
      iv.y -= max(sdBox(lo + ld * iv.y, h, k), 0.0);
    }
  }
  return iv;
}
fn domeIv(r: Ray, c: vec3f, a: vec3f, rad: f32, te: f32, rise: vec2f) -> vec2f {
  let lo = -te * 0.5 - rise.x;
  let hi = te * 0.5 + rise.y;
  var iv = both(pipeIv(r, c, a, rad), slabIv(r, c + a * (lo + hi) * 0.5, a, (hi - lo) * 0.5));
  if (rise.x > 0.002) { let R = (rad * rad + rise.x * rise.x) / (2.0 * rise.x); iv = both(iv, ballIv(r, c + a * (lo + R), R)); }
  if (rise.y > 0.002) { let R = (rad * rad + rise.y * rise.y) / (2.0 * rise.y); iv = both(iv, ballIv(r, c + a * (hi - R), R)); }
  return iv;
}
fn lensIv(r: Ray, c: vec3f, a: vec3f, rad: f32, tc: f32, te: f32) -> vec2f {
  var iv = canIv(r, c, a, rad, tc * 0.5);
  let hc = (tc - te) * 0.5;
  if (hc > 0.002) {
    let R = (rad * rad + hc * hc) / (2.0 * hc);
    iv = both(iv, both(ballIv(r, c - a * (R - tc * 0.5), R), ballIv(r, c + a * (R - tc * 0.5), R)));
  }
  return iv;
}

struct Sight { g: vec2f, m: vec2f }
struct Taper { slab: vec2f, cut: vec2f, outer: vec2f, inner: vec2f, len: f32 }
fn sightAt(px: vec2f, i: u32, c: vec3f) -> Sight {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let g = (scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s) / (scene.cone.y - scene.cone.x);
  return Sight(g, s + g * (c.z - scene.cone.x) - c.xy);
}
fn arcUp(a: vec3f) -> vec3f {
  let s = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), abs(a.z) < 0.9);
  return normalize(s - a * dot(a, s));
}
fn wallIv(da: f32, oa: f32, dd: f32, dm: f32, mm: f32, mid: f32, k: f32) -> vec2f {
  let R = mid + k * oa;
  let A0 = dd - da * da * (1.0 + k * k);
  let A = select(A0, 1e-6, abs(A0) < 1e-6);
  let B = dm - da * (oa + k * R);
  let C = mm - oa * oa - R * R;
  let disc = B * B - A * C;
  if (disc <= 0.0) { return select(miss(), vec2f(-1e9, 1e9), A < 0.0); }
  let s = sqrt(disc);
  let q = select(-(B + s), s - B, B < 0.0);
  let ta = q / A;
  let tb = C / q;
  let lo = min(ta, tb);
  let hi = max(ta, tb);
  if (A > 0.0) { return vec2f(lo, hi); }
  return select(vec2f(-1e9, lo), vec2f(hi, 1e9), k * da > 0.0);
}
fn taperOf(f: Part, w: vec3f, s: Sight) -> Taper {
  var out: Taper;
  let dd = 1.0 + dot(s.g, s.g);
  let dm = dot(s.g, s.m);
  let mm = dot(s.m, s.m);
  let oa = dot(s.m, f.b.xy);
  let da0 = dot(s.g, f.b.xy) + f.b.z;
  let da = select(da0, 1e-7, abs(da0) < 1e-7);
  let t0 = (-f.c.z - oa) / da;
  let t1 = (f.c.z - oa) / da;
  out.len = sqrt(dd);
  out.slab = vec2f(min(t0, t1), max(t0, t1));
  out.cut = vec2f(-1e9, 1e9);
  if (f.a.w < 1e8) {
    let du = (dot(s.g, f.e.xy) + f.e.z) * f.a.w;
    let mu = dot(s.m, f.e.xy) * f.a.w;
    let dw = dot(s.g, w.xy) + w.z;
    let mw = dot(s.m, w.xy);
    let d0 = vec2f(du + dw, du - dw);
    let d = select(d0, vec2f(1e-7), abs(d0) < vec2f(1e-7));
    let t = vec2f(-mu - mw, mw - mu) / d;
    let from_ = select(vec2f(-1e9), t, d > vec2f(0.0));
    let to = select(t, vec2f(1e9), d > vec2f(0.0));
    out.cut = vec2f(max(from_.x, from_.y), min(to.x, to.y));
  }
  out.outer = wallIv(da, oa, dd, dm, mm, f.c.x, f.c.y);
  out.inner = miss();
  if (f.b.w > 0.0) { out.inner = wallIv(da, oa, dd, dm, mm, f.b.w, f.c.w); }
  return out;
}
fn taperSegs(s: Taper) -> vec4f {
  let iv = both(s.slab, s.cut);
  let inner = both(iv, s.inner);
  var a = both(iv, s.outer);
  if (a.x >= a.y) { return vec4f(miss(), miss()); }
  if (inner.x >= inner.y) { return vec4f(a, miss()); }
  let b = vec2f(inner.y, a.y);
  a = vec2f(a.x, inner.x);
  if (a.x >= a.y) { return vec4f(b, miss()); }
  return vec4f(a, b);
}

fn linkIv(f: Part, r: Ray, rad: f32) -> vec2f {
  var iv = capsuleIv(r, f.a.xyz, f.b.xyz, rad);
  if (f.c.w > 0.5) { iv = both(iv, foldIv(dot(r.o - f.b.xyz, f.c.xyz), dot(r.d, f.c.xyz), 0.0)); }
  if (f.e.w > 0.5) { iv = both(iv, foldIv(dot(f.a.xyz - r.o, f.e.xyz), -dot(r.d, f.e.xyz), 0.0)); }
  return iv;
}
fn tiltOf(v: f32) -> vec2f {
  let k = v - 1.0;
  let a = floor(k / 2048.0);
  return (vec2f(a, k - a * 2048.0) - vec2f(1024.0)) / 512.0;
}
struct Bar { o: vec3f, d: vec3f, iv: vec2f, tube: vec2f, t0: vec2f, t1: vec2f, reach: f32, open: bool }
fn barOf(f: Part, r: Ray) -> Bar {
  let w = cross(f.b.xyz, f.c.xyz);
  let m = r.o - f.a.xyz;
  var b: Bar;
  b.o = vec3f(dot(m, f.b.xyz), dot(m, f.c.xyz), dot(m, w));
  let d = vec3f(dot(r.d, f.b.xyz), dot(r.d, f.c.xyz), dot(r.d, w));
  b.d = select(d, vec3f(1e-7), abs(d) < vec3f(1e-7));
  b.reach = f.e.x - f.e.z;
  var ends = vec2f(-f.e.x, f.e.x);
  var cut = vec2f(-1e9, 1e9);
  if (f.b.w > 0.5) {
    b.t0 = tiltOf(f.b.w);
    ends.x = -b.reach - dot(abs(b.t0), f.e.yz);
    cut = foldIv(-b.o.x - dot(b.t0, b.o.yz), -b.d.x - dot(b.t0, b.d.yz), b.reach);
  }
  if (f.c.w > 0.5) {
    b.t1 = tiltOf(f.c.w);
    ends.y = b.reach + dot(abs(b.t1), f.e.yz);
    cut = both(cut, foldIv(b.o.x + dot(b.t1, b.o.yz), b.d.x + dot(b.t1, b.d.yz), b.reach));
  }
  let y = vec2f(-f.e.y - b.o.y, f.e.y - b.o.y) / b.d.y;
  let z = vec2f(-f.e.z - b.o.z, f.e.z - b.o.z) / b.d.z;
  b.tube = both(vec2f(min(y.x, y.y), max(y.x, y.y)), vec2f(min(z.x, z.y), max(z.x, z.y)));
  let x = (ends - vec2f(b.o.x)) / b.d.x;
  let along = vec2f(min(x.x, x.y), max(x.x, x.y));
  b.iv = both(both(b.tube, along), cut);
  let hits = select(f.c.w, f.b.w, b.d.x > 0.0);
  b.open = hits < 0.5 && along.x >= b.tube.x && b.iv.x <= along.x + 1e-4;
  return b;
}
fn linked(f: Part) -> bool { return (TYPE == 1u && f.c.w + f.e.w > 0.5) || (TYPE == 3u && f.b.w + f.c.w > 0.5); }
fn corner(i: u32) -> vec2f {
  return vec2f(f32((0x32u >> i) & 1u), f32((0x2cu >> i) & 1u)) * 2.0 - 1.0;
}

@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Part {
  let i0 = solids[ii * 5u];
  let i1 = solids[ii * 5u + 1u];
  let i2 = solids[ii * 5u + 2u];
  let i3 = solids[ii * 5u + 3u];
  let i4 = solids[ii * 5u + 4u];
  let st = partOf(i0.z);
  let k = corner(vi);
  var out: Part;
  if (scene.more.y > 0.5 && st.w < 0.5) { out.at = vec4f(2.0, 2.0, 0.0, 1.0); return out; }
  out.m = vec4f(i0.y, fract(i2.w), st.w, baseOf(i2.w));
  let c = toView(i1.xyz + st.xyz);
  var px: vec2f;
  if (TYPE == 0u) {
    px = toPx(c) + k * (i1.w * stretch(c.z - i1.w) * scene.view.x + padPx(c, i1.w));
    out.a = vec4f(c, i1.w);
  } else if (TYPE == 1u) {
    let p1 = toView(i2.xyz + st.xyz);
    let r = i3.x;
    let e0 = toPx(c);
    let e1 = toPx(p1);
    var dir = e1 - e0;
    let len = length(dir);
    dir = select(vec2f(1.0, 0.0), dir / max(len, 1e-6), len > 1e-4);
    let w = max(r * stretch(c.z - r) * scene.view.x + padPx(c, r), r * stretch(p1.z - r) * scene.view.x + padPx(p1, r));
    px = select(e0 - dir * w, e1 + dir * w, k.x > 0.0) + vec2f(-dir.y, dir.x) * w * k.y;
    let d1 = p1 - c;
    let d2 = toView(i4.xyz + st.xyz) - p1;
    let u1 = select(vec3f(0.0, 0.0, 1.0), d1 / max(length(d1), 1e-9), length(d1) > 1e-6);
    let s = u1 + select(u1, d2 / max(length(d2), 1e-9), length(d2) > 1e-6);
    let fold = vec3f(i1.w, i3.zw);
    out.a = vec4f(c, r);
    out.b = vec4f(p1, i3.y);
    out.c = vec4f(select(u1, s / max(length(s), 1e-9), length(s) > 0.1), i4.w);
    out.e = vec4f(toView(fold), select(0.0, 1.0, dot(fold, fold) > 0.5));
  } else {
    let u = toView(i2.xyz);
    var dir = vec2f(1.0, 0.0);
    var turn = 0.0;
    var along: f32;
    var wide: f32;
    var deep: f32;
    if (TYPE == 3u) {
      let v = toView(i3.xyz);
      let w = cross(u, v);
      var h = i4.xyz;
      let bent = max(select(0.0, dot(abs(tiltOf(i1.w)), h.yz), i1.w > 0.5), select(0.0, dot(abs(tiltOf(i3.w)), h.yz), i3.w > 0.5));
      h.x += max(0.0, bent - h.z);
      let pu = u * h.x;
      let pv = v * h.y;
      let pw = w * h.z;
      let lu = length(pu.xy);
      let lv = length(pv.xy);
      let lw = length(pw.xy);
      let big = select(select(pw.xy, pv.xy, lv >= lw), pu.xy, lu >= max(lv, lw));
      let bl = max(lu, max(lv, lw));
      dir = select(dir, big / max(bl, 1e-6), bl > 1e-6);
      let perp = vec2f(-dir.y, dir.x);
      along = abs(dot(pu.xy, dir)) + abs(dot(pv.xy, dir)) + abs(dot(pw.xy, dir));
      wide = abs(dot(pu.xy, perp)) + abs(dot(pv.xy, perp)) + abs(dot(pw.xy, perp));
      deep = abs(pu.z) + abs(pv.z) + abs(pw.z);
      out.b = vec4f(u, i1.w);
      out.c = vec4f(v, i3.w);
      out.e = i4;
    } else {
      let r = select(i3.x, max(i3.x, i3.y), TYPE == 5u);
      let h = select(i3.z, i3.y * 0.5, TYPE == 4u);
      let ul = length(u.xy);
      dir = select(dir, u.xy / max(ul, 1e-6), ul > 1e-4);
      let perp = vec2f(-dir.y, dir.x);
      along = ul * h + r * sqrt(max(0.0, 1.0 - ul * ul));
      wide = r;
      deep = abs(u.z) * h + r * sqrt(max(0.0, 1.0 - u.z * u.z));
      out.b = vec4f(u, i3.y);
      out.c = vec4f(r, i3.y, i3.z, select(0.0, i3.w, TYPE == 4u));
      out.e = i4;
      if (TYPE == 5u) {
        let p = arcUp(i2.xyz);
        out.b = vec4f(u, (i4.x + i4.y) * 0.5);
        out.c = vec4f((i3.x + i3.y) * 0.5, (i3.y - i3.x) / (2.0 * i3.z), i3.z, (i4.y - i4.x) / (2.0 * i3.z));
        let e = toView(p * cos(i1.w) + cross(i2.xyz, p) * sin(i1.w));
        out.e = vec4f(e, i4.z);
        turn = select(tan(min(i3.w, 1.5707)), 1e9, i3.w > 3.1415);
        let whole = i4.w > 0.5 && along < 2.4 * (ul * h + (r - min(i4.x, i4.y)) * sqrt(max(0.0, 1.0 - ul * ul)));
        if (whole && i4.w > 1.5) { out.at = vec4f(2.0, 2.0, 2.0, 1.0); return out; }
        if (whole) { out.e.w = 0.0; turn = 1e9; }
        if (!whole && i3.w < 0.7) {
          let w3 = cross(u, e);
          let sn = sin(i3.w);
          let cs = cos(i3.w);
          var spots: array<vec2f, 10>;
          for (var j = 0u; j < 2u; j++) {
            let end = select(-1.0, 1.0, j == 1u);
            let o = c + u * (end * i3.z);
            let far = select(i3.x, i3.y, j == 1u);
            let near = select(i4.x, i4.y, j == 1u);
            spots[j * 5u] = toPx(o + (e * cs - w3 * sn) * far);
            spots[j * 5u + 1u] = toPx(o + (e * cs + w3 * sn) * far);
            spots[j * 5u + 2u] = toPx(o + e * (far / cs));
            spots[j * 5u + 3u] = toPx(o + (e * cs - w3 * sn) * near);
            spots[j * 5u + 4u] = toPx(o + (e * cs + w3 * sn) * near);
          }
          let ways = array<vec2f, 3>(spots[1] - spots[0], spots[7] - spots[2], spots[2] - (spots[3] + spots[4]) * 0.5);
          var way = ways[0];
          if (dot(ways[1], ways[1]) > dot(way, way)) { way = ways[1]; }
          if (dot(ways[2], ways[2]) > dot(way, way)) { way = ways[2]; }
          let ln = length(way);
          let d1 = select(vec2f(1.0, 0.0), way / max(ln, 1e-6), ln > 1e-4);
          let d2 = vec2f(-d1.y, d1.x);
          var lo = vec2f(1e9);
          var hi = vec2f(-1e9);
          for (var j = 0u; j < 10u; j++) { let q = vec2f(dot(spots[j], d1), dot(spots[j], d2)); lo = min(lo, q); hi = max(hi, q); }
          let mid = c.z + e.z * r;
          let reach = abs(u.z) * h + r * (sn * abs(w3.z) + (1.0 - cs) * abs(e.z)) + (r - min(i4.x, i4.y)) * abs(e.z);
          let edge = hazePx(mid, reach);
          let q = mix(lo - vec2f(edge), hi + vec2f(edge), k * 0.5 + vec2f(0.5));
          out.a = vec4f(c, turn);
          out.px = d1 * q.x + d2 * q.y;
          out.at = toClip(out.px);
          return out;
        }
      }
    }
    let grow = stretch(c.z - deep) * scene.view.x;
    let pad = padPx(c, deep);
    px = toPx(c) + dir * k.x * (along * grow + pad) + vec2f(-dir.y, dir.x) * k.y * (wide * grow + pad);
    out.a = vec4f(c, turn);
  }
  out.px = px;
  out.at = toClip(px);
  return out;
}

fn slabsOf(f: Part, r: Ray) -> vec2f {
  if (linked(f)) { return barOf(f, r).iv; }
  return boxIv(r, f.a.xyz, f.b.xyz, f.c.xyz, f.e.xyz, f.e.w);
}
fn wholeOf(f: Part, r: Ray, iv: vec2f) -> f32 {
  let got = span(iv);
  if (!linked(f)) { return got; }
  if (TYPE == 1u) { return clamp(span(pipeIv(r, f.a.xyz, normalize(f.b.xyz - f.a.xyz), f.a.w)), got, max(got, 3.0 * f.a.w)); }
  return clamp(span(barOf(f, r).tube), got, max(got, 3.0 * min(f.e.y, f.e.z)));
}
fn chord(f: Part, r: Ray) -> f32 {
  if (TYPE == 0u) { return span(ballIv(r, f.a.xyz, f.a.w)); }
  if (TYPE == 1u) {
    var t = span(linkIv(f, r, f.a.w));
    if (f.b.w > 0.0) { t -= span(linkIv(f, r, f.b.w)); }
    return t;
  }
  if (TYPE == 2u) {
    var t = span(canIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z));
    if (f.c.y > 0.0) { t -= span(canIv(r, f.a.xyz, f.b.xyz, f.c.y, f.c.z)); }
    return t;
  }
  if (TYPE == 3u) { return span(slabsOf(f, r)); }
  if (f.c.w > 0.5) { return span(domeIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z, f.e.xy)); }
  return span(lensIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.y, f.c.z));
}
fn extent(f: Part, r: Ray) -> vec2f {
  if (TYPE == 0u) { return ballIv(r, f.a.xyz, f.a.w); }
  if (TYPE == 1u) { return linkIv(f, r, f.a.w); }
  if (TYPE == 2u) { return canIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z); }
  if (TYPE == 3u) { return slabsOf(f, r); }
  if (f.c.w > 0.5) { return domeIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z, f.e.xy); }
  return lensIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.y, f.c.z);
}

struct Slabs { @location(0) a: vec4f, @location(1) b: vec4f, @location(2) c: vec4f, @location(3) d: vec4f }
fn slabAt(z: f32) -> f32 { return clamp((z - scene.size.z) / (scene.size.w - scene.size.z), 0.0, 1.0) * 16.0; }
fn lay(z0: f32, z1: f32, tau: f32) -> Slabs {
  let s0 = slabAt(z0);
  let s1 = max(slabAt(z1), s0 + 1e-3);
  let k = vec4f(0.0, 1.0, 2.0, 3.0);
  let g = tau / (s1 - s0);
  let o = vec4f(1.0);
  let z = vec4f(0.0);
  return Slabs(clamp(min(vec4f(s1), k + 1.0) - max(vec4f(s0), k), z, o) * g, clamp(min(vec4f(s1), k + 5.0) - max(vec4f(s0), k + 4.0), z, o) * g, clamp(min(vec4f(s1), k + 9.0) - max(vec4f(s0), k + 8.0), z, o) * g, clamp(min(vec4f(s1), k + 13.0) - max(vec4f(s0), k + 12.0), z, o) * g);
}
fn opacity(m: vec2f, t: f32) -> f32 {
  let q = max(t * dot(m, scene.look.xy) * scene.look.z, 0.0);
  return 1.7 * pow(q, 0.72) * (1.0 + scene.more.x * exp(-33.0 * q));
}
fn round2(half: f32) -> f32 { return min(3.2 * scene.axis.w / scene.view.x, 0.4 * half); }

@group(0) @binding(5) var<uniform> grid: Grid;
struct Grid { lo: vec4f, cell: vec4f, energy: vec4f, key: vec4f }
@group(0) @binding(6) var lit: texture_3d<f32>;
@group(0) @binding(7) var linear: sampler;
@group(0) @binding(8) var sa: texture_2d<f32>;
@group(0) @binding(9) var sb: texture_2d<f32>;
@group(0) @binding(10) var sc: texture_2d<f32>;
@group(0) @binding(11) var sd: texture_2d<f32>;
struct Lit { @location(0) a: vec4f, @location(1) b: vec4f }
struct Veil { a: vec4f, b: vec4f, c: vec4f, d: vec4f }
const FAINT = 0.001;
fn veilAt(at: vec2f) -> Veil {
  let i = vec2i(at);
  return Veil(textureLoad(sa, i, 0), textureLoad(sb, i, 0), textureLoad(sc, i, 0), textureLoad(sd, i, 0));
}
fn before(v: Veil, z0: f32, z1: f32, tau: f32) -> f32 {
  let own = lay(z0, z1, tau);
  let s = slabAt(z0);
  let k = vec4f(0.0, 1.0, 2.0, 3.0);
  let o = vec4f(1.0);
  let z = vec4f(0.0);
  return max(0.0, dot(v.a - own.a, clamp(vec4f(s) - k, z, o)) + dot(v.b - own.b, clamp(vec4f(s - 4.0) - k, z, o)) + dot(v.c - own.c, clamp(vec4f(s - 8.0) - k, z, o)) + dot(v.d - own.d, clamp(vec4f(s - 12.0) - k, z, o)));
}
fn seen(v: Veil, z0: f32, z1: f32, tau: f32) -> f32 { return (1.0 - exp(-tau)) * exp(-before(v, z0, z1, tau)); }
fn shine(v: Ray, t0: f32, n0: vec3f, a: f32, mu: f32, hot: f32) -> Lit {
  let p = v.o + v.d * t0;
  let n = select(n0, -n0, dot(n0, v.d) > 0.0);
  let c = (toWorld(p + n * grid.key.w * 1.5) - grid.lo.xyz) / grid.cell.xyz / 64.0;
  let shade = exp(-2.4 * textureSampleLevel(lit, linear, c, 0.0).g * scene.look.z);
  let ndl = max(dot(n, grid.key.xyz), 0.0);
  let ndv = clamp(-dot(n, v.d), 0.0, 1.0);
  let h = normalize(grid.key.xyz - v.d);
  let metal = smoothstep(0.03, 0.9, mu);
  let alb = mix(0.42, 0.95, sqrt(metal));
  let sky = 0.5 - 0.5 * n.y;
  let gloss = pow(max(dot(n, h), 0.0), mix(24.0, 60.0, metal)) * mix(0.35, 0.8, metal);
  let rim = pow(1.0 - ndv, 3.0);
  let near = 1.0 - clamp((p.z - scene.size.z) / (scene.size.w - scene.size.z), 0.0, 1.0);
  let lum = (alb * (0.1 + 0.16 * sky + 1.35 * ndl * ndl * (0.2 + 0.8 * shade)) + gloss * shade + rim * mix(0.9, 0.35, metal)) * mix(0.55, 1.15, near);
  var out: Lit;
  out.a = vec4f(lum * a, a, hot * a, a * (1.0 - near));
  out.b = vec4f(classOf(mu) * a, 0.0, 0.0);
  return out;
}

fn normalAt(f: Part, r: Ray, t: f32) -> vec3f {
  let p = r.o + r.d * t;
  if (TYPE == 0u) { return normalize(p - f.a.xyz); }
  if (TYPE == 1u) {
    let ab = f.b.xyz - f.a.xyz;
    let long = max(length(ab), 1e-6);
    let a = ab / long;
    let s = dot(p - f.a.xyz, a);
    let pipe = pipeIv(r, f.a.xyz, a, f.a.w);
    if ((s < 0.0 && f.e.w < 0.5) || (s > long && f.c.w < 0.5) || pipe.x > pipe.y || !linked(f)) { return normalize(p - f.a.xyz - a * clamp(s, 0.0, long)); }
    let ahead = t - pipe.x;
    let q = r.o + r.d * select(t, pipe.x, pipe.x > -1e8) - f.a.xyz;
    let on = dot(q, a);
    let g0 = select(a, f.e.xyz, f.e.w > 0.5 && dot(f.e.xyz, a) > 0.9);
    let g1 = select(a, f.c.xyz, f.c.w > 0.5 && dot(f.c.xyz, a) > 0.9);
    let way = normalize(mix(g0, g1, clamp(on / long, 0.0, 1.0)));
    let n = q - a * on;
    let round = normalize(n - way * dot(n, way) - r.d * (1e-5 * f.a.w));
    let ends = smoothstep(1.0, 2.5, ahead / max(long, 4.0 * f.a.w));
    if (ends <= 0.0) { return round; }
    let c = select(f.b.xyz, f.a.xyz, dot(r.d, a) > 0.0);
    let ball = ballIv(r, c, f.a.w);
    return normalize(mix(round, select(-r.d, normalize(r.o + r.d * ball.x - c), ball.x <= ball.y), ends));
  }
  let m = p - f.a.xyz;
  var side3 = vec3f(0.0);
  var ends3 = 1.0;
  if (TYPE == 3u && linked(f)) {
    let b = barOf(f, r);
    if (!b.open) {
      let q = b.o + b.d * b.tube.x;
      let half = f.e.yz;
      let k = min(vec2f(round2(min(half.x, half.y) * 2.0)), half);
      let e = max(abs(q.yz) - (half - k), vec2f(0.0)) / k;
      var side = e * e;
      if (dot(side, side) < 1e-10) { side = select(vec2f(0.0, 1.0), vec2f(1.0, 0.0), abs(q.y) - half.x > abs(q.z) - half.y); }
      let n = vec3f(0.0, normalize(side) * sign(q.yz));
      let n0 = normalize(vec3f(1.0, b.t0));
      let n1 = normalize(vec3f(1.0, b.t1));
      let way = normalize(mix(select(vec3f(1.0, 0.0, 0.0), n0, n0.x > 0.9), select(vec3f(1.0, 0.0, 0.0), n1, n1.x > 0.9), clamp((q.x + b.reach) / max(2.0 * b.reach, 1e-6), 0.0, 1.0)));
      let s = normalize(n - way * dot(n, way));
      side3 = normalize(f.b.xyz * s.x + f.c.xyz * s.y + cross(f.b.xyz, f.c.xyz) * s.z);
      ends3 = smoothstep(1.0, 2.5, (t - b.tube.x) / max(2.0 * b.reach, 4.0 * min(half.x, half.y)));
      if (ends3 <= 0.0) { return side3; }
    }
  }
  if (TYPE == 3u) {
    let w = cross(f.b.xyz, f.c.xyz);
    let q = vec3f(dot(m, f.b.xyz), dot(m, f.c.xyz), dot(m, w));
    let size = vec3f(select(f.e.x, max(abs(q.x), 1e-6), linked(f)), f.e.yz);
    let k = max(f.e.w, round2(min(size.x, min(size.y, size.z)) * 2.0));
    let k3 = min(vec3f(k), size);
    let e = max(abs(q) - (size - k3), vec3f(0.0)) / k3;
    var n = e * e;
    if (dot(n, n) < 1e-10) {
      let g = abs(q) - size;
      let j = max(g.x, max(g.y, g.z));
      n = vec3f(f32(g.x >= j - 1e-6), f32(g.y >= j - 1e-6), f32(g.z >= j - 1e-6));
    }
    n = normalize(n) * sign(q);
    return normalize(mix(side3, normalize(f.b.xyz * n.x + f.c.xyz * n.y + w * n.z), ends3));
  }
  let along = dot(m, f.b.xyz);
  let out = m - f.b.xyz * along;
  if (TYPE == 5u) {
    let far = length(out);
    let gaps = vec3f(abs(far - f.c.x - f.c.y * along), abs(far - f.b.w - f.c.w * along), abs(abs(along) - f.c.z));
    let side = out / max(far, 1e-6);
    var n = normalize(side - f.b.xyz * f.c.y);
    var least = gaps.x;
    if (gaps.y < least && f.b.w > 0.0) { n = -normalize(side - f.b.xyz * f.c.w); least = gaps.y; }
    if (gaps.z < least) { n = f.b.xyz * sign(along); least = gaps.z; }
    if (f.a.w < 1e8) {
      let w = cross(f.b.xyz, f.e.xyz);
      let k = inverseSqrt(1.0 + f.a.w * f.a.w);
      let n1 = (f.e.xyz * f.a.w + w) * k;
      let n2 = (f.e.xyz * f.a.w - w) * k;
      let bits = u32(f.e.w);
      if ((bits & 1u) == 0u && abs(dot(m, n2)) < least) { n = -n2; least = abs(dot(m, n2)); }
      if ((bits & 2u) == 0u && abs(dot(m, n1)) < least) { n = -n1; }
    }
    return n;
  }
  let h = select(f.c.z, f.c.y * 0.5, TYPE == 4u);
  let capped = abs(along) - h > length(out) - f.c.x;
  if (TYPE == 4u && f.c.w > 0.5) {
    let end = f.c.z * 0.5;
    if (abs(along) < end + 1e-3 && length(out) > f.c.x - 0.02) { return normalize(out); }
    let rise = select(f.e.x, f.e.y, along > 0.0);
    if (rise < 0.002) { return f.b.xyz * sign(along); }
    let R = (f.c.x * f.c.x + rise * rise) / (2.0 * rise);
    return normalize(m - f.b.xyz * sign(along) * (end + rise - R));
  }
  if (TYPE == 4u) { return normalize(f.b.xyz * sign(along) + out / max(f.c.x, 1e-6) * 0.7); }
  let k = round2(min(f.c.x, h));
  let side = normalize(out + vec3f(1e-9));
  let cap = f.b.xyz * sign(along);
  if (capped) {
    let edge = clamp(1.0 - (f.c.x - length(out)) / k, 0.0, 1.0);
    let well = select(0.0, clamp(1.0 - (length(out) - f.c.y) / k, 0.0, 1.0), f.c.y > 0.0);
    return normalize(cap + side * (edge * edge - well * well));
  }
  let edge = clamp(1.0 - (h - abs(along)) / k, 0.0, 1.0);
  return normalize(side + cap * edge * edge);
}
fn entry(f: Part, s: Taper, t: f32) -> f32 {
  if (f.e.w < 0.5) { return t; }
  let outer = both(s.slab, s.outer);
  let inner = both(s.slab, s.inner);
  return select(outer.x, inner.y, inner.x < inner.y && t > (inner.x + inner.y) * 0.5);
}
@fragment fn fs_main(f: Part) -> Lit {
  if (f.m.x <= 0.0) { discard; }
  let mix2 = vec2f(f.m.y, 1.0 - f.m.y) * f.m.x;
  if (TYPE == 5u) {
    let v = sightAt(f.px, 0u, f.a.xyz);
    let s = taperOf(f, cross(f.b.xyz, f.e.xyz), v);
    let g = taperSegs(s);
    if (g.x >= g.y) { discard; }
    let veil = veilAt(f.at.xy);
    let a0 = seen(veil, f.a.z + g.x, f.a.z + g.y, opacity(mix2 * s.len, g.y - g.x));
    var a1 = 0.0;
    if (g.z < g.w) { a1 = seen(veil, f.a.z + g.z, f.a.z + g.w, opacity(mix2 * s.len, g.w - g.z)); }
    if (max(a0, a1) < FAINT) { discard; }
    let r = Ray(vec3f(f.a.xy + v.m, f.a.z), vec3f(v.g, 1.0) / s.len);
    var out = Lit(vec4f(0.0), vec4f(0.0));
    if (a0 >= FAINT) { out = shine(r, g.x * s.len, normalAt(f, r, entry(f, s, g.x) * s.len), a0, f.m.w, f.m.z); }
    if (a1 >= FAINT) { let two = shine(r, g.z * s.len, normalAt(f, r, entry(f, s, g.z) * s.len), a1, f.m.w, f.m.z); out.a += two.a; out.b += two.b; }
    return out;
  }
  let r = rayAt(f.px, 0u);
  let t = chord(f, r);
  if (t <= 0.0) { discard; }
  let iv = extent(f, r);
  let k = wholeOf(f, r, iv) / max(span(iv), 1e-6);
  let a = seen(veilAt(f.at.xy), r.o.z + r.d.z * iv.x, r.o.z + r.d.z * iv.y, opacity(mix2, t * k) / k);
  if (a < FAINT) { discard; }
  return shine(r, iv.x, normalAt(f, r, iv.x), a, f.m.w, f.m.z);
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_76fffbc0__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_76fffbc0__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_76fffbc0__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:2,name:"solids",mangledName:"solids",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"solids",mangledName:"solids",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"solids[]",mangledName:"solids[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:5,name:"grid",mangledName:"grid",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_76fffbc0__Grid"},kind:"buffer",addressSpace:"uniform",struct:{name:"Grid",mangledName:"_vgsl_76fffbc0__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},layout:{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_76fffbc0__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:64}}},{group:0,binding:6,name:"lit",mangledName:"lit",type:{kind:"texture",textureKind:"texture_3d",dimension:"3d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"3d",multisampled:!1}}},{group:0,binding:7,name:"linear",mangledName:"linear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}},{group:0,binding:8,name:"sa",mangledName:"sa",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:9,name:"sb",mangledName:"sb",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:10,name:"sc",mangledName:"sc",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:11,name:"sd",mangledName:"sd",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}}],entryPoints:[{name:"vs_main",mangledName:"vs_main",stage:"vertex",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[],inputs:[]},{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:5},{group:0,binding:6},{group:0,binding:7},{group:0,binding:8},{group:0,binding:9},{group:0,binding:10},{group:0,binding:11}],samplingPairs:[{texture:{group:0,binding:6},sampler:{group:0,binding:7},mode:"filtering"}]}],overrides:[{name:"TYPE",mangledName:"TYPE",defaultValue:"0u"}],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_76fffbc0__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_76fffbc0__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Part",mangledName:"_vgsl_76fffbc0__Part",members:[{name:"at",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"px",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"e",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Sight",mangledName:"_vgsl_76fffbc0__Sight",members:[{name:"g",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"Taper",mangledName:"_vgsl_76fffbc0__Taper",members:[{name:"slab",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"cut",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"outer",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"inner",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"len",type:{kind:"scalar",name:"f32"}}]},{name:"Bar",mangledName:"_vgsl_76fffbc0__Bar",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"iv",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"tube",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"t0",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"t1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"reach",type:{kind:"scalar",name:"f32"}},{name:"open",type:{kind:"scalar",name:"bool"}}]},{name:"Slabs",mangledName:"_vgsl_76fffbc0__Slabs",members:[{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Grid",mangledName:"_vgsl_76fffbc0__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Lit",mangledName:"_vgsl_76fffbc0__Lit",members:[{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Veil",mangledName:"_vgsl_76fffbc0__Veil",members:[{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_76fffbc0__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"solids",mangledName:"solids",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"solids[]",mangledName:"solids[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_76fffbc0__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]}]},sourceChecksum:"fnv1a64-utf16le-v1:b36957422a685ce9",producer:"@vgpu/wgsl/prepare-v2"},shellShade:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

struct Face { box: vec4f, span: vec4f, map: vec4f }
struct Hull {
  lo: vec4f,
  hi: vec4f,
  m: vec4f,
  open0: vec4f,
  open1: vec4f,
  face: array<Face, 3>,
}
@group(0) @binding(3) var<storage, read> hulls: array<Hull>;
@group(0) @binding(4) var<storage, read> fields: array<f32>;

fn angleOf(y: f32, x: f32) -> f32 {
  let a = abs(x);
  let b = abs(y);
  let t = min(a, b) / max(max(a, b), 1e-9);
  let u = t * t;
  var r = t * (0.99997726 + u * (-0.33262347 + u * (0.19354346 + u * (-0.11643287 + u * (0.05265332 - u * 0.01172120)))));
  r = select(r, 1.57079633 - r, b > a);
  r = select(r, 3.14159265 - r, x < 0.0);
  return select(r, -r, y < 0.0);
}
fn patchField(at: f32, n: f32, uv: vec2f) -> vec3f {
  let f = clamp(uv * n - 0.5, vec2f(0.0), vec2f(n - 1.001));
  let i = floor(f);
  let t = f - i;
  let w = u32(n);
  let k = u32(at) + u32(i.y) * w + u32(i.x);
  let a = fields[k];
  let b = fields[k + 1u];
  let c = fields[k + w];
  let d = fields[k + w + 1u];
  return vec3f(mix(mix(a, b, t.x), mix(c, d, t.x), t.y), mix(b - a, d - c, t.y) * n, mix(c - a, d - b, t.x) * n);
}
fn flatOf(plane: f32, p: vec3f) -> vec2f {
  if (plane < 0.5) { return p.xy; }
  if (plane < 1.5) { return p.xz; }
  if (plane < 2.5) { return p.yz; }
  return vec2f(p.x, length(p.yz));
}
fn axisOf(plane: f32, p: vec3f) -> f32 {
  if (plane < 0.5) { return p.z; }
  if (plane < 1.5) { return p.y; }
  return p.x;
}
fn outlinePatch(f: Face, q: vec2f) -> vec3f {
  let uv = (q - f.box.xy) / f.box.zw;
  let cl = clamp(uv, vec2f(0.0), vec2f(1.0));
  let s = patchField(f.map.x, f.map.y, cl);
  return vec3f(s.x + length((uv - cl) * f.box.zw), s.yz / f.box.zw);
}
fn outlineAt(f: Face, q: vec2f) -> f32 { return outlinePatch(f, q).x; }
fn smax(a: f32, b: f32, k: f32) -> f32 {
  let h = clamp(0.5 - 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}
fn isCap(f: Face) -> bool { return f.span.w > 2.5 && f.span.w != 5.0; }
fn faceAt(f: Face, p: vec3f, fillet: f32, open: bool) -> f32 {
  let kind = f.span.w;
  if (open && isCap(f)) { return -1e4; }
  if (kind == 5.0) {
    let q = p - f.box.xyz;
    let r = max(length(q), 1e-4);
    let up = clamp(q.z / r, -1.0, 1.0);
    let s = patchField(f.map.x, f.map.y, vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, length(q.xy)) * 0.298415518));
    let slope = vec2f(s.y * 0.149207759 / max(sqrt(1.0 - up * up), 0.04), s.z * 0.298415518) / s.x;
    return (r - s.x) * inverseSqrt(1.0 + dot(slope, slope));
  }
  if (kind > 0.5 && kind < 5.5) {
    let s = patchField(f.map.x, f.map.y, clamp((p.xy - f.box.xy) / f.box.zw, vec2f(0.0), vec2f(1.0)));
    let slope = s.yz / f.box.zw;
    let top = kind < 1.5 || (kind > 2.5 && kind < 3.5);
    return select(s.x - p.z, p.z - s.x, top) * inverseSqrt(1.0 + dot(slope, slope));
  }
  let w = vec2f(outlineAt(f, flatOf(f.span.z, p)) + fillet, abs(axisOf(f.span.z, p) - f.span.x) - f.span.y + fillet);
  return min(max(w.x, w.y), 0.0) + length(max(w, vec2f(0.0))) - fillet;
}
fn bodyAt(k: u32, p: vec3f, open: bool) -> f32 {
  let fillet = hulls[k].hi.w;
  let n = hulls[k].m.w;
  var d = faceAt(hulls[k].face[0], p, fillet, open);
  if (n > 1.5) { d = smax(d, faceAt(hulls[k].face[1], p, fillet, open), max(fillet, 0.5)); }
  if (n > 2.5) { d = smax(d, faceAt(hulls[k].face[2], p, fillet, open), max(fillet, 0.5)); }
  return d;
}
fn openAt(o: vec4f, p: vec3f) -> vec3f {
  if (o.x < -0.5) { return p; }
  let ax = u32(o.x + 0.5);
  var q = p;
  if (o.y * (q[ax] - o.z) > -o.w) { q[ax] = o.z - o.y * o.w; }
  return q;
}
fn isHollow(k: u32) -> bool { return hulls[k].face[0].map.z > 0.5 && hulls[k].face[0].span.w == 5.0; }
fn cavityAt(face: Face, p: vec3f) -> f32 {
  var f = face;
  f.map.x = f.map.z;
  return faceAt(f, p, 0.0, false);
}
fn skins(k: u32, p: vec3f) -> vec2f {
  let wall = hulls[k].lo.w;
  if (isHollow(k)) { return vec2f(bodyAt(k, p, false), cavityAt(hulls[k].face[0], p)); }
  if (wall <= 0.0) { return vec2f(bodyAt(k, p, false), 1e6); }
  if (hulls[k].open0.x > -0.5 || hulls[k].open1.x > -0.5) { return vec2f(bodyAt(k, p, false), bodyAt(k, openAt(hulls[k].open1, openAt(hulls[k].open0, p)), true) + wall); }
  let fillet = hulls[k].hi.w;
  let n = hulls[k].m.w;
  let soft = max(fillet, 0.5);
  let first = faceAt(hulls[k].face[0], p, fillet, false);
  var all = first;
  var skin = select(first, -1e4, isCap(hulls[k].face[0]));
  if (n > 1.5) { let d = faceAt(hulls[k].face[1], p, fillet, false); all = smax(all, d, soft); if (!isCap(hulls[k].face[1])) { skin = smax(skin, d, soft); } }
  if (n > 2.5) { let d = faceAt(hulls[k].face[2], p, fillet, false); all = smax(all, d, soft); if (!isCap(hulls[k].face[2])) { skin = smax(skin, d, soft); } }
  return vec2f(all, skin + wall);
}
fn wallAt(k: u32, p: vec3f) -> f32 {
  let s = skins(k, p);
  return max(s.x, -s.y);
}

struct Shell {
  @builtin(position) at: vec4f,
  @location(0) @interpolate(linear) px: vec2f,
  @location(1) @interpolate(flat) id: u32,
}
@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Shell {
  let lo = hulls[ii].lo.xyz;
  let hi = hulls[ii].hi.xyz;
  let own = partOf(hulls[ii].m.z);
  let st = own.xyz;
  if (scene.more.y > 0.5 && own.w < 0.5) { var none: Shell; none.at = vec4f(2.0, 2.0, 0.0, 1.0); return none; }
  var a = vec2f(1e9);
  var b = vec2f(-1e9);
  for (var i = 0u; i < 8u; i++) {
    let q = toView(select(lo, hi, vec3<bool>((i & 1u) > 0u, (i & 2u) > 0u, (i & 4u) > 0u)) + st);
    let p = toPx(q);
    let e = padPx(q, 0.0);
    a = min(a, p - e);
    b = max(b, p + e);
  }
  var out: Shell;
  out.id = ii;
  out.px = mix(a, b, vec2f(f32((0x32u >> vi) & 1u), f32((0x2cu >> vi) & 1u)));
  out.at = toClip(out.px);
  return out;
}
fn local(k: u32, r: Ray) -> Ray { return Ray(toWorld(r.o) - partOf(hulls[k].m.z).xyz, toWorld(r.d)); }
fn boxOf(k: u32, r: Ray) -> vec2f {
  let d = select(r.d, vec3f(1e-7), abs(r.d) < vec3f(1e-7));
  let t0 = (hulls[k].lo.xyz - r.o) / d;
  let t1 = (hulls[k].hi.xyz - r.o) / d;
  let a = min(t0, t1);
  let b = max(t0, t1);
  return vec2f(max(a.x, max(a.y, a.z)), min(b.x, min(b.y, b.z)));
}
fn isPrism(k: u32) -> bool { return hulls[k].m.w < 1.5 && hulls[k].lo.w <= 0.0 && hulls[k].face[0].span.w < 0.5 && hulls[k].face[0].span.z < 2.5; }
struct Crossing { ta: f32, tb: f32, q: vec2f, dq: vec2f }
fn crossing(k: u32, r: Ray) -> Crossing {
  let f = hulls[k].face[0];
  let oz = axisOf(f.span.z, r.o) - f.span.x;
  var dz = axisOf(f.span.z, r.d);
  dz = select(dz, 1e-7, abs(dz) < 1e-7);
  let box = boxOf(k, r);
  let e0 = (-f.span.y - oz) / dz;
  let e1 = (f.span.y - oz) / dz;
  return Crossing(max(box.x, min(e0, e1)), min(box.y, max(e0, e1)), flatOf(f.span.z, r.o), flatOf(f.span.z, r.d));
}
fn prism(k: u32, r: Ray) -> vec3f {
  let f = hulls[k].face[0];
  let oz = axisOf(f.span.z, r.o) - f.span.x;
  var dz = axisOf(f.span.z, r.d);
  dz = select(dz, 1e-7, abs(dz) < 1e-7);
  let box = boxOf(k, r);
  let e0 = (-f.span.y - oz) / dz;
  let e1 = (f.span.y - oz) / dz;
  let ta = max(box.x, min(e0, e1));
  let tb = min(box.y, max(e0, e1));
  if (tb <= ta) { return vec3f(0.0); }
  let dq = flatOf(f.span.z, r.d);
  let slide = length(dq);
  let far = slide * (tb - ta);
  let start = flatOf(f.span.z, r.o) + dq * ta;
  let go = dq / max(slide, 1e-6);
  var d = outlineAt(f, start);
  if (far < 1e-4) { return select(vec3f(0.0), vec3f(tb - ta, ta, tb), d < 0.0); }
  let least = max(f.box.z, f.box.w) / f.map.y;
  var s = 0.0;
  var inside = 0.0;
  var first = 1e9;
  for (var i = 0; i < 40; i++) {
    let step = min(max(abs(d) * 0.98, max(least, select(0.0, (far - s) / f32(40 - i), i > 23))), far - s);
    let e = outlineAt(f, start + go * (s + step));
    if (min(d, e) < 0.0) {
      let part = clamp(d / (d - e + select(1e-9, -1e-9, d < e)), 0.0, 1.0);
      let into = select(0.0, part, d >= 0.0);
      inside += step * (select(1.0, part, e >= 0.0) - into);
      first = min(first, s + step * into);
    }
    s += step;
    d = e;
    if (s >= far - 1e-5) { break; }
  }
  if (inside <= 0.0) { return vec3f(0.0); }
  return vec3f(inside / slide, ta + first / slide, tb);
}
fn cut(a: vec2f, b: vec2f) -> vec2f {
  if ((a.x >= 0.0 && b.x >= 0.0) || (a.y <= 0.0 && b.y <= 0.0)) { return vec2f(1.0, 0.0); }
  var t = vec2f(0.0, 1.0);
  if (a.x >= 0.0) { t.x = a.x / (a.x - b.x); } else if (b.x >= 0.0) { t.y = a.x / (a.x - b.x); }
  if (a.y <= 0.0) { t.x = max(t.x, a.y / (a.y - b.y)); } else if (b.y <= 0.0) { t.y = min(t.y, a.y / (a.y - b.y)); }
  return t;
}
fn orbOf(k: u32, r: Ray, rad: f32) -> vec2f {
  let m = r.o - hulls[k].face[0].box.xyz;
  let b = dot(m, r.d);
  let w = m - r.d * b;
  let disc = rad * rad - dot(w, w);
  if (rad <= 0.0 || disc < 0.0) { return vec2f(1e9, -1e9); }
  let s = sqrt(disc);
  return vec2f(-b - s, -b + s);
}
struct March { t: f32, end: f32, at: vec2f, begin: f32, on: bool, more: bool, far: f32, level: vec3f }
override RELIEF: bool = false;
fn isRelief(k: u32) -> bool { return RELIEF; }
fn reach(f: Face, p: vec3f, d: vec3f, above: bool, level: f32) -> vec2f {
  let s = select(-1.0, 1.0, f.span.w < 1.5 || (f.span.w > 2.5 && f.span.w < 3.5));
  let z = p.z * s;
  let v = select(d.z * s, -d.z * s, above);
  let uv = clamp((p.xy - f.box.xy) / f.box.zw, vec2f(0.0), vec2f(0.9999));
  let at = u32(f.map.z) + select(21840u, 0u, above);
  for (var i = u32(max(level, 1.0)) - 1u; i < 6u; i++) {
    let m = 4u << i;
    let c = vec2u(uv * f32(m));
    let h = fields[at + (m * m - 16u) / 3u + c.y * m + c.x];
    let gap = select(h - z, z - h, above);
    if (gap > 0.0) { return vec2f(min(min(f.box.z, f.box.w) / (max(length(d.xy), 1e-4) * f32(m)), select(1e9, gap / v, v > 1e-6)), f32(i)); }
  }
  return vec2f(0.0, 6.0);
}
fn ahead(f: Face, p: vec3f, d: vec3f, v: f32, level: f32) -> vec2f {
  if (v <= 0.0) { return vec2f(0.0, level); }
  if (f.map.z > 0.5) { return reach(f, p, d, true, level); }
  return vec2f(v * 0.98, level);
}
fn within(f: Face, p: vec3f, q: vec3f, d: vec3f, v: f32, w: f32, wall: f32, level: f32) -> vec2f {
  if (f.map.z > 0.5) { return reach(f, select(q, p, isCap(f)), d, false, level); }
  return vec2f(select(max(-w - wall, 0.0), -v, isCap(f) || wall <= 0.0), level);
}
fn relief(k: u32, p: vec3f, d: vec3f, level: vec3f) -> array<vec3f, 2> {
  let wall = hulls[k].lo.w;
  let fillet = hulls[k].hi.w;
  let soft = max(fillet, 0.5);
  let n = hulls[k].m.w;
  let a = hulls[k].face[0];
  let b = hulls[k].face[1];
  let c = hulls[k].face[2];
  var v = vec3f(faceAt(a, p, fillet, false), -1e4, -1e4);
  var all = v.x;
  if (n > 1.5) { v.y = faceAt(b, p, fillet, false); all = smax(all, v.y, soft); }
  if (n > 2.5) { v.z = faceAt(c, p, fillet, false); all = smax(all, v.z, soft); }
  let cell = max(select(0.0, min(a.box.z, a.box.w), a.map.z > 0.5), select(0.0, min(b.box.z, b.box.w), n > 1.5 && b.map.z > 0.5)) * 0.0078125 / max(length(d.xy), 1e-4);
  if (all > 0.0) {
    let x = ahead(a, p, d, v.x, level.x);
    let y = ahead(b, p, d, v.y, level.y);
    let z = ahead(c, p, d, v.z, level.z);
    return array<vec3f, 2>(vec3f(all, select(1e6, all + wall, wall > 0.0), max(max(x.x, max(y.x, z.x)), min(all * 0.9, cell))), vec3f(x.y, y.y, z.y));
  }
  var w = v;
  var q = p;
  if (hulls[k].open0.x > -0.5 || hulls[k].open1.x > -0.5) {
    q = openAt(hulls[k].open1, openAt(hulls[k].open0, p));
    w = vec3f(faceAt(a, q, fillet, true), -1e4, -1e4);
    if (n > 1.5) { w.y = faceAt(b, q, fillet, true); }
    if (n > 2.5) { w.z = faceAt(c, q, fillet, true); }
  }
  if (isCap(a)) { w.x = -1e4; }
  if (isCap(b)) { w.y = -1e4; }
  if (isCap(c)) { w.z = -1e4; }
  var skin = w.x;
  if (n > 1.5) { skin = smax(skin, w.y, soft); }
  if (n > 2.5) { skin = smax(skin, w.z, soft); }
  let inner = select(1e6, skin + wall, wall > 0.0);
  if (wall > 0.0 && inner > 0.0) { return array<vec3f, 2>(vec3f(all, inner, min(-all, inner) * 0.96), level); }
  let x = within(a, p, q, d, v.x, w.x, wall, level.x);
  var y = vec2f(1e9, level.y);
  var z = vec2f(1e9, level.z);
  if (n > 1.5) { y = within(b, p, q, d, v.y, w.y, wall, level.y); }
  if (n > 2.5) { z = within(c, p, q, d, v.z, w.z, wall, level.z); }
  return array<vec3f, 2>(vec3f(all, inner, max(min(x.x, min(y.x, z.x)), min(select(-all, -inner, wall > 0.0) * 0.9, cell))), vec3f(x.y, y.y, z.y));
}
fn setOff(k: u32, r: Ray) -> March {
  let box = boxOf(k, r);
  let p = r.o + r.d * box.x;
  if (isRelief(k)) { let at = relief(k, p, r.d, vec3f(0.0)); return March(box.x, box.y, at[0].xy, 0.0, false, box.y > box.x, at[0].z, at[1]); }
  return March(box.x, box.y, skins(k, p), 0.0, false, box.y > box.x, 0.0, vec3f(0.0));
}
fn advance(m: ptr<function, March>, k: u32, r: Ray, least: f32) -> vec2f {
  var done = vec2f(1.0, 0.0);
  let wary = hulls[k].face[0].map.w > 1.5;
  let high = isRelief(k);
  let step = min(max(select(select(abs(max((*m).at.x, -(*m).at.y)) * 0.96, min(abs((*m).at.x), abs((*m).at.y)) * 0.7, wary), (*m).far, high), least), (*m).end - (*m).t);
  let next = (*m).t + step;
  let p = r.o + r.d * next;
  var b = vec2f(0.0);
  if (high) { let q = relief(k, p, r.d, (*m).level); b = q[0].xy; (*m).far = q[0].z; (*m).level = q[1]; } else { b = skins(k, p); }
  let c = cut((*m).at, b);
  if (c.y > c.x) {
    let lo = (*m).t + step * c.x;
    if ((*m).on && c.x > 0.0) { done = vec2f((*m).begin, (*m).t); (*m).on = false; }
    if (!(*m).on) { (*m).begin = lo; (*m).on = true; }
    if (c.y < 1.0) { done = vec2f((*m).begin, (*m).t + step * c.y); (*m).on = false; }
  } else if ((*m).on) { done = vec2f((*m).begin, (*m).t); (*m).on = false; }
  (*m).t = next;
  (*m).at = b;
  if (next >= (*m).end - 1e-5 - 1e-6 * abs((*m).end)) {
    (*m).more = false;
    if ((*m).on) { done = vec2f((*m).begin, next); (*m).on = false; }
  }
  return done;
}
fn stride(k: u32, px: vec2f, i: u32) -> f32 {
  let most = scene.look.w / scene.view.x;
  let wall = hulls[k].lo.w;
  let at = vec2u(px);
  let four = f32((at.x ^ at.y) & 1u) * 0.5 + f32(at.y & 1u) * 0.25;
  return select(most, min(most, select(0.4, wall * 0.6, wall > 0.0)), abs(hulls[k].face[0].map.w - 1.0) < 0.5) * (0.55 + 0.9 * fract(four + (scene.rays[i].z + 2.0 * scene.rays[i].w) * 91.7));
}
struct Bulge { f: f32, k: f32, w: f32 }
fn bulge(k: u32, q: vec3f, d: vec3f) -> Bulge {
  let f = hulls[k].face[0];
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let s = patchField(f.map.x, f.map.y, vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518));
  let turn = s.yz * vec2f(0.149207759, 0.298415518);
  let at = q.xy / max(flat, 1e-4);
  let az = (at.x * d.y - at.y * d.x) / (r * co);
  let el = (co * d.z - up * dot(at, d.xy)) / r;
  return Bulge(r - s.x, dot(q, d) / r - turn.x * az - turn.y * el, hulls[k].lo.w * sqrt(1.0 + (turn.x * turn.x / (co * co) + turn.y * turn.y) / (s.x * s.x)));
}
fn isOrb(k: u32) -> bool { return hulls[k].face[0].map.w > 2.5; }
override LIST: bool = true;
struct Segs { n: u32, sum: vec2f, s: array<vec3f, 6> }
fn kept(k: u32, r: Ray, a: f32, b: f32) -> f32 {
  let n = hulls[k].m.w;
  if (n < 1.5) { return 1.0; }
  let fine = 0.7 / scene.view.x;
  let parts = clamp(ceil((b - a) / max(hulls[k].face[0].box.w * 0.01, fine)), 1.0, 4.0);
  let w = (b - a) / parts;
  var sum = 0.0;
  for (var i = 0.0; i < parts; i += 1.0) {
    let p = r.o + r.d * (a + w * (i + 0.5));
    var d = faceAt(hulls[k].face[1], p, 0.0, false);
    if (n > 2.5) { d = max(d, faceAt(hulls[k].face[2], p, 0.0, false)); }
    sum += clamp(0.5 - d / max(fine, w), 0.0, 1.0);
  }
  return sum / parts;
}
fn keep(o: ptr<function, Segs>, k: u32, r: Ray, a: f32, b: f32) {
  if (b <= a) { return; }
  let c = kept(k, r, a, b);
  if (!LIST) { (*o).sum += (b - a) * c * vec2f(1.0, (a + b) * 0.5); return; }
  if ((*o).n > 5u || c <= 0.0) { return; }
  (*o).s[(*o).n] = vec3f(a, b, c);
  (*o).n++;
}
fn orbit(k: u32, r: Ray) -> Segs {
  var out: Segs;
  out.n = 0u;
  let f = hulls[k].face[0];
  var box = boxOf(k, r);
  let full = orbOf(k, r, f.span.y);
  box = vec2f(max(box.x, full.x), min(box.y, full.y));
  if (box.y <= box.x) { return out; }
  let small = f.box.w * 0.027;
  let o = r.o - f.box.xyz;
  var t = box.x;
  var a = bulge(k, o + r.d * t, r.d);
  var open = vec2f(0.0);
  var on = false;
  for (var i = 0; i < 26 && t < box.y; i++) {
    let step = min(max(select(max(-a.f - a.w, 0.0), a.f, a.f > 0.0) * 0.95, small), box.y - t);
    let b = bulge(k, o + r.d * (t + step), r.d);
    let far = 1.25 * step;
    if (a.f + b.f > far || (a.f + b.f + far) * 0.5 < -max(a.w, b.w)) {
      if (on) { keep(&out, k, r, open.x, open.y); on = false; }
    } else {
      var v0 = vec2f(a.f, a.f + a.w);
      for (var j = 1; j < 6; j++) {
        let e = f32(j) * 0.2;
        let g = 1.0 - e;
        let v = g * g * (1.0 + 2.0 * e) * a.f + g * g * e * step * a.k + e * e * (3.0 - 2.0 * e) * b.f - e * e * g * step * b.k;
        let v1 = vec2f(v, v + mix(a.w, b.w, e));
        let c = cut(v0, v1);
        let from_ = t + step * (e - 0.2);
        if (c.y > c.x) {
          if (on && c.x > 0.0) { keep(&out, k, r, open.x, open.y); on = false; }
          if (!on) { open.x = from_ + step * 0.2 * c.x; on = true; }
          open.y = from_ + step * 0.2 * c.y;
          if (c.y < 1.0) { keep(&out, k, r, open.x, open.y); on = false; }
        } else if (on) { keep(&out, k, r, open.x, open.y); on = false; }
        v0 = v1;
      }
    }
    t += step;
    a = b;
    if (t >= box.y - 1e-5 * abs(box.y)) { break; }
  }
  if (on) { keep(&out, k, r, open.x, open.y); }
  return out;
}
const SMALL = 0.5;
const REACH = 1.2;
const FINE_ENOUGH = 2.5;
struct Skins { f: vec2f, k: vec2f }
fn skinsAt(k: u32, p: vec3f, d: vec3f) -> Skins {
  let f = hulls[k].face[0];
  let q = p - f.box.xyz;
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let at = q.xy / max(flat, 1e-4);
  let uv = vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518);
  let turn = vec2f((at.x * d.y - at.y * d.x) / co * 0.149207759, (co * d.z - up * dot(at, d.xy)) * 0.298415518) / r;
  let s = patchField(f.map.x, f.map.y, uv);
  let c = patchField(f.map.z, f.map.y, uv);
  let along = dot(q, d) / r;
  return Skins(vec2f(r - s.x, r - c.x), vec2f(along - dot(s.yz, turn), along - dot(c.yz, turn)));
}
fn trimAt(k: u32, p: vec3f) -> f32 {
  let d = faceAt(hulls[k].face[1], p, 0.0, false);
  if (hulls[k].m.w < 2.5) { return d; }
  return max(d, faceAt(hulls[k].face[2], p, 0.0, false));
}
fn piece(o: ptr<function, Segs>, k: u32, r: Ray, a: f32, b: f32) {
  if (b <= a) { return; }
  var c = 1.0;
  var from_ = a;
  var to = b;
  if (hulls[k].m.w > 1.5) {
    let fine = 0.7 / scene.view.x;
    let parts = clamp(ceil((b - a) / max(hulls[k].face[0].box.w * 0.01, fine)), 1.0, 4.0);
    let w = (b - a) / parts;
    var d = trimAt(k, r.o + r.d * a);
    var fresh = d > 0.0;
    c = 0.0;
    for (var i = 1.0; i <= parts; i += 1.0) {
      let e = trimAt(k, r.o + r.d * (a + w * i));
      c += clamp(0.5 - 0.5 * (d + e) / max(abs(e - d), fine), 0.0, 1.0);
      if (d > 0.0 && e < 0.0 && fresh) { from_ = a + w * (i - e / (e - d)); fresh = false; }
      if (d < 0.0 && e > 0.0) { to = a + w * (i - e / (e - d)); }
      d = e;
    }
    c /= parts;
  }
  if (!LIST) { (*o).sum += (b - a) * c * vec2f(1.0, (a + b) * 0.5); return; }
  if ((*o).n > 5u || c <= 0.0) { return; }
  (*o).s[(*o).n] = vec3f(from_, to, (b - a) * c / max(to - from_, 1e-4));
  (*o).n++;
}
fn hollow(k: u32, r: Ray, least: f32) -> Segs {
  var out: Segs;
  out.n = 0u;
  var box = boxOf(k, r);
  let full = orbOf(k, r, hulls[k].face[0].span.y);
  box = vec2f(max(box.x, full.x), min(box.y, full.y));
  if (box.y <= box.x) { return out; }
  let small = max(least, hulls[k].lo.w * SMALL);
  var t = box.x;
  var a = skinsAt(k, r.o + r.d * t, r.d);
  var open = 0.0;
  var on = false;
  var most = 1e9;
  for (var i = 0; i < 40; i++) {
    let hurry = select(0.0, (box.y - t) / f32(40 - i), i > 27);
    let meet = select(vec2f(1e9), -a.f / a.k, a.f * a.k < vec2f(0.0));
    let room = small + REACH * min(abs(a.f.x), abs(a.f.y));
    let go = min(max(min(clamp(min(meet.x, meet.y) * 1.08, small, room), most), hurry), box.y - t);
    let b = skinsAt(k, r.o + r.d * (t + go), r.d);
    if (go > FINE_ENOUGH * small && i < 28 && min(a.f.x * b.f.x, a.f.y * b.f.y) < 0.0) { most = go * 0.4; continue; }
    most = 1e9;
    var v = a.f;
    for (var j = 1; j < 5; j++) {
      let e = f32(j) * 0.25;
      let g = 1.0 - e;
      let w = g * g * (1.0 + 2.0 * e) * a.f + g * g * e * go * a.k + e * e * (3.0 - 2.0 * e) * b.f - e * e * g * go * b.k;
      let c = cut(v, w);
      let from_ = t + go * (e - 0.25);
      if (c.y > c.x) {
        if (on && c.x > 0.0) { piece(&out, k, r, open, from_); on = false; }
        if (!on) { open = from_ + go * 0.25 * c.x; on = true; }
        if (c.y < 1.0) { piece(&out, k, r, open, from_ + go * 0.25 * c.y); on = false; }
      } else if (on) { piece(&out, k, r, open, from_); on = false; }
      v = w;
    }
    t += go;
    a = b;
    if (t >= box.y - 1e-5 * max(1.0, abs(box.y))) { break; }
  }
  if (on) { piece(&out, k, r, open, t); }
  return out;
}
fn paces(k: u32) -> i32 { return select(56, 96, isRelief(k)); }
fn pace(m: March, least: f32, i: i32, most: i32) -> f32 {
  if (most > 56) { return max(least, select(0.0, (m.end - m.t) / f32(most - i), i > 57)); }
  return max(least * exp2(f32(i) * 0.12), (m.end - m.t) / f32(56 - i));
}
fn walls(k: u32, r: Ray, least: f32) -> vec2f {
  if (isOrb(k)) { return orbit(k, r).sum; }
  if (isHollow(k)) { return hollow(k, r, least).sum; }
  var m = setOff(k, r);
  var sum = vec2f(0.0);
  let most = paces(k);
  for (var i = 0; i < most && m.more; i++) {
    let s = advance(&m, k, r, pace(m, least, i, most));
    if (s.y > s.x) { sum += vec2f(s.y - s.x, (s.y * s.y - s.x * s.x) * 0.5); }
  }
  if (m.on) { sum += vec2f(m.t - m.begin, (m.t * m.t - m.begin * m.begin) * 0.5); }
  return sum;
}
fn segsOf(k: u32, r: Ray, least: f32) -> Segs {
  if (isOrb(k)) { return orbit(k, r); }
  if (isHollow(k)) { return hollow(k, r, least); }
  var out: Segs;
  out.n = 0u;
  var walk = setOff(k, r);
  let most = paces(k);
  for (var i = 0; i < most && walk.more && out.n < 5u; i++) {
    let w = advance(&walk, k, r, pace(walk, least, i, most));
    if (w.y > w.x) { out.s[out.n] = vec3f(w, 1.0); out.n++; }
  }
  if (walk.on && walk.t > walk.begin) { out.s[out.n] = vec3f(walk.begin, walk.t, 1.0); out.n++; }
  return out;
}

struct Slabs { @location(0) a: vec4f, @location(1) b: vec4f, @location(2) c: vec4f, @location(3) d: vec4f }
fn slabAt(z: f32) -> f32 { return clamp((z - scene.size.z) / (scene.size.w - scene.size.z), 0.0, 1.0) * 16.0; }
fn lay(z0: f32, z1: f32, tau: f32) -> Slabs {
  let s0 = slabAt(z0);
  let s1 = max(slabAt(z1), s0 + 1e-3);
  let k = vec4f(0.0, 1.0, 2.0, 3.0);
  let g = tau / (s1 - s0);
  let o = vec4f(1.0);
  let z = vec4f(0.0);
  return Slabs(clamp(min(vec4f(s1), k + 1.0) - max(vec4f(s0), k), z, o) * g, clamp(min(vec4f(s1), k + 5.0) - max(vec4f(s0), k + 4.0), z, o) * g, clamp(min(vec4f(s1), k + 9.0) - max(vec4f(s0), k + 8.0), z, o) * g, clamp(min(vec4f(s1), k + 13.0) - max(vec4f(s0), k + 12.0), z, o) * g);
}
fn opacity(m: vec2f, t: f32) -> f32 {
  let q = max(t * dot(m, scene.look.xy) * scene.look.z, 0.0);
  return 1.7 * pow(q, 0.72) * (1.0 + scene.more.x * exp(-33.0 * q));
}
fn round2(half: f32) -> f32 { return min(3.2 * scene.axis.w / scene.view.x, 0.4 * half); }

@group(0) @binding(5) var<uniform> grid: Grid;
struct Grid { lo: vec4f, cell: vec4f, energy: vec4f, key: vec4f }
@group(0) @binding(6) var lit: texture_3d<f32>;
@group(0) @binding(7) var linear: sampler;
@group(0) @binding(8) var sa: texture_2d<f32>;
@group(0) @binding(9) var sb: texture_2d<f32>;
@group(0) @binding(10) var sc: texture_2d<f32>;
@group(0) @binding(11) var sd: texture_2d<f32>;
struct Lit { @location(0) a: vec4f, @location(1) b: vec4f }
struct Veil { a: vec4f, b: vec4f, c: vec4f, d: vec4f }
const FAINT = 0.001;
fn veilAt(at: vec2f) -> Veil {
  let i = vec2i(at);
  return Veil(textureLoad(sa, i, 0), textureLoad(sb, i, 0), textureLoad(sc, i, 0), textureLoad(sd, i, 0));
}
fn before(v: Veil, z0: f32, z1: f32, tau: f32) -> f32 {
  let own = lay(z0, z1, tau);
  let s = slabAt(z0);
  let k = vec4f(0.0, 1.0, 2.0, 3.0);
  let o = vec4f(1.0);
  let z = vec4f(0.0);
  return max(0.0, dot(v.a - own.a, clamp(vec4f(s) - k, z, o)) + dot(v.b - own.b, clamp(vec4f(s - 4.0) - k, z, o)) + dot(v.c - own.c, clamp(vec4f(s - 8.0) - k, z, o)) + dot(v.d - own.d, clamp(vec4f(s - 12.0) - k, z, o)));
}
fn seen(v: Veil, z0: f32, z1: f32, tau: f32) -> f32 { return (1.0 - exp(-tau)) * exp(-before(v, z0, z1, tau)); }
fn shine(v: Ray, t0: f32, n0: vec3f, a: f32, mu: f32, hot: f32) -> Lit {
  let p = v.o + v.d * t0;
  let n = select(n0, -n0, dot(n0, v.d) > 0.0);
  let c = (toWorld(p + n * grid.key.w * 1.5) - grid.lo.xyz) / grid.cell.xyz / 64.0;
  let shade = exp(-2.4 * textureSampleLevel(lit, linear, c, 0.0).g * scene.look.z);
  let ndl = max(dot(n, grid.key.xyz), 0.0);
  let ndv = clamp(-dot(n, v.d), 0.0, 1.0);
  let h = normalize(grid.key.xyz - v.d);
  let metal = smoothstep(0.03, 0.9, mu);
  let alb = mix(0.42, 0.95, sqrt(metal));
  let sky = 0.5 - 0.5 * n.y;
  let gloss = pow(max(dot(n, h), 0.0), mix(24.0, 60.0, metal)) * mix(0.35, 0.8, metal);
  let rim = pow(1.0 - ndv, 3.0);
  let near = 1.0 - clamp((p.z - scene.size.z) / (scene.size.w - scene.size.z), 0.0, 1.0);
  let lum = (alb * (0.1 + 0.16 * sky + 1.35 * ndl * ndl * (0.2 + 0.8 * shade)) + gloss * shade + rim * mix(0.9, 0.35, metal)) * mix(0.55, 1.15, near);
  var out: Lit;
  out.a = vec4f(lum * a, a, hot * a, a * (1.0 - near));
  out.b = vec4f(classOf(mu) * a, 0.0, 0.0);
  return out;
}

fn slope(k: u32, p: vec3f, e: f32) -> vec3f {
  let h = vec2f(e, -e);
  let g = h.xyy * bodyAt(k, p + h.xyy, false) + h.yyx * bodyAt(k, p + h.yyx, false) + h.yxy * bodyAt(k, p + h.yxy, false) + h.xxx * bodyAt(k, p + h.xxx, false);
  return normalize(toView(g) + vec3f(0.0, 0.0, -1e-7));
}
fn skinNormal(k: u32, p: vec3f) -> vec3f {
  let f = hulls[k].face[0];
  let q = p - f.box.xyz;
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let at = q.xy / max(flat, 1e-4);
  let uv = vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518);
  let s = patchField(f.map.x, f.map.y, uv);
  let c = patchField(f.map.z, f.map.y, uv);
  if (hulls[k].m.w > 1.5 && abs(trimAt(k, p)) < 0.5 * min(abs(r - s.x), abs(r - c.x))) {
    let h = vec2f(0.2, -0.2);
    return normalize(toView(h.xyy * trimAt(k, p + h.xyy) + h.yyx * trimAt(k, p + h.yyx) + h.yxy * trimAt(k, p + h.yxy) + h.xxx * trimAt(k, p + h.xxx)) + vec3f(0.0, 0.0, -1e-7));
  }
  let g = select(s, c, abs(r - c.x) < abs(r - s.x)).yz * vec2f(0.149207759 / co, 0.298415518) / r;
  let n = q / r - g.x * vec3f(-at.y, at.x, 0.0) - g.y * vec3f(-up * at.x, -up * at.y, co);
  return normalize(toView(n) + vec3f(0.0, 0.0, -1e-7));
}
@fragment fn fs_main(f: Shell) -> Lit {
  let v = rayAt(f.px, 0u);
  let r = local(f.id, v);
  let m = vec4f(hulls[f.id].m.x, fract(hulls[f.id].m.y), hulls[f.id].m.z, baseOf(hulls[f.id].m.y));
  let mix2 = vec2f(m.y, 1.0 - m.y) * m.x;
  let hot = partOf(m.z).w;
  if (isPrism(f.id)) {
    let q = prism(f.id, r);
    if (q.x <= 0.0) { discard; }
    let face = hulls[f.id].face[0];
    let p = r.o + r.d * q.y;
    let a = seen(veilAt(f.at.xy), v.o.z + v.d.z * q.y, v.o.z + v.d.z * q.z, opacity(mix2, q.x));
    if (a < FAINT) { discard; }
    var n = vec3f(0.0);
    let cap = abs(axisOf(face.span.z, p) - face.span.x) - face.span.y;
    let c = flatOf(face.span.z, p);
    let e = max(face.box.z, face.box.w) / face.map.y;
    let up = select(select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 1.0, 0.0), face.span.z < 1.5), vec3f(0.0, 0.0, 1.0), face.span.z < 0.5) * sign(axisOf(face.span.z, p) - face.span.x);
    let flat = cap > -max(1e-3, 0.02 * face.span.y);
    let edge = select(1.0, clamp(1.0 + outlineAt(face, c) / round2(1e9), 0.0, 1.0), flat);
    if (flat && edge <= 0.0) { n = up; }
    else {
      let g = vec2f(outlineAt(face, c + vec2f(e, 0.0)) - outlineAt(face, c - vec2f(e, 0.0)), outlineAt(face, c + vec2f(0.0, e)) - outlineAt(face, c - vec2f(0.0, e)));
      n = select(select(vec3f(0.0, g), vec3f(g.x, 0.0, g.y), face.span.z < 1.5), vec3f(g, 0.0), face.span.z < 0.5);
      n = normalize(n + vec3f(0.0, 0.0, 1e-9)) * edge * edge + select(vec3f(0.0), up, flat);
    }
    return shine(v, q.y, normalize(toView(n) + vec3f(0.0, 0.0, -1e-6)), a, m.w, hot);
  }
  let found = segsOf(f.id, r, stride(f.id, f.px, 0u));
  let n = i32(found.n);
  if (n == 0) { discard; }
  var out = Lit(vec4f(0.0), vec4f(0.0));
  let face = hulls[f.id].face[0];
  let e = max(face.box.z, face.box.w) / face.map.y * 2.0;
  let veil = veilAt(f.at.xy);
  for (var i = 0; i < n; i++) {
    let w = found.s[i];
    let a = seen(veil, v.o.z + v.d.z * w.x, v.o.z + v.d.z * w.y, opacity(mix2, (w.y - w.x) * w.z));
    if (a < FAINT) { continue; }
    var up = vec3f(0.0);
    if (isHollow(f.id)) { up = skinNormal(f.id, r.o + r.d * w.x); } else { up = slope(f.id, r.o + r.d * w.x, e); }
    let l = shine(v, w.x, up, a, m.w, hot);
    out.a += l.a;
    out.b += l.b;
  }
  if (out.a.y <= 0.0) { discard; }
  return out;
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_0abfc8e7__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_0abfc8e7__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_0abfc8e7__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:3,name:"hulls",mangledName:"hulls",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_0abfc8e7__Hull"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"hulls",mangledName:"hulls",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_0abfc8e7__Hull"}},align:16,stride:224,element:{name:"hulls[]",mangledName:"hulls[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Hull",mangledName:"_vgsl_0abfc8e7__Hull"},align:16,size:224,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"hi",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"hi",mangledName:"hi",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"m",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open0",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open0",mangledName:"open0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open1",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open1",mangledName:"open1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"face",offset:80,align:16,size:144,type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_0abfc8e7__Face"},count:3,countExpression:"3"},layout:{name:"face",mangledName:"face",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_0abfc8e7__Face"},count:3,countExpression:"3"},align:16,size:144,stride:48,element:{name:"face[]",mangledName:"face[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Face",mangledName:"_vgsl_0abfc8e7__Face"},align:16,size:48,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"span",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"span",mangledName:"span",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"map",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"map",mangledName:"map",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},runtimeSized:!1}}]},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:4,name:"fields",mangledName:"fields",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:5,name:"grid",mangledName:"grid",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_0abfc8e7__Grid"},kind:"buffer",addressSpace:"uniform",struct:{name:"Grid",mangledName:"_vgsl_0abfc8e7__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},layout:{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_0abfc8e7__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:64}}},{group:0,binding:6,name:"lit",mangledName:"lit",type:{kind:"texture",textureKind:"texture_3d",dimension:"3d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"3d",multisampled:!1}}},{group:0,binding:7,name:"linear",mangledName:"linear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}},{group:0,binding:8,name:"sa",mangledName:"sa",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:9,name:"sb",mangledName:"sb",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:10,name:"sc",mangledName:"sc",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:11,name:"sd",mangledName:"sd",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}}],entryPoints:[{name:"vs_main",mangledName:"vs_main",stage:"vertex",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:3}],samplingPairs:[],inputs:[]},{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:3},{group:0,binding:4},{group:0,binding:5},{group:0,binding:6},{group:0,binding:7},{group:0,binding:8},{group:0,binding:9},{group:0,binding:10},{group:0,binding:11}],samplingPairs:[{texture:{group:0,binding:6},sampler:{group:0,binding:7},mode:"filtering"}]}],overrides:[{name:"RELIEF",mangledName:"RELIEF",defaultValue:"false"},{name:"LIST",mangledName:"LIST",defaultValue:"true"}],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_0abfc8e7__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_0abfc8e7__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Face",mangledName:"_vgsl_0abfc8e7__Face",members:[{name:"box",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"span",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"map",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Hull",mangledName:"_vgsl_0abfc8e7__Hull",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"hi",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"open0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"open1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"face",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_0abfc8e7__Face"},count:3,countExpression:"3"}}]},{name:"Shell",mangledName:"_vgsl_0abfc8e7__Shell",members:[{name:"at",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"px",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"id",type:{kind:"scalar",name:"u32"}}]},{name:"Crossing",mangledName:"_vgsl_0abfc8e7__Crossing",members:[{name:"ta",type:{kind:"scalar",name:"f32"}},{name:"tb",type:{kind:"scalar",name:"f32"}},{name:"q",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"dq",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"March",mangledName:"_vgsl_0abfc8e7__March",members:[{name:"t",type:{kind:"scalar",name:"f32"}},{name:"end",type:{kind:"scalar",name:"f32"}},{name:"at",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"begin",type:{kind:"scalar",name:"f32"}},{name:"on",type:{kind:"scalar",name:"bool"}},{name:"more",type:{kind:"scalar",name:"bool"}},{name:"far",type:{kind:"scalar",name:"f32"}},{name:"level",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Bulge",mangledName:"_vgsl_0abfc8e7__Bulge",members:[{name:"f",type:{kind:"scalar",name:"f32"}},{name:"k",type:{kind:"scalar",name:"f32"}},{name:"w",type:{kind:"scalar",name:"f32"}}]},{name:"Segs",mangledName:"_vgsl_0abfc8e7__Segs",members:[{name:"n",type:{kind:"scalar",name:"u32"}},{name:"sum",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"s",type:{kind:"array",element:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}},count:6,countExpression:"6"}}]},{name:"Skins",mangledName:"_vgsl_0abfc8e7__Skins",members:[{name:"f",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},{name:"k",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}}]},{name:"Slabs",mangledName:"_vgsl_0abfc8e7__Slabs",members:[{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Grid",mangledName:"_vgsl_0abfc8e7__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Lit",mangledName:"_vgsl_0abfc8e7__Lit",members:[{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Veil",mangledName:"_vgsl_0abfc8e7__Veil",members:[{name:"a",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"b",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"c",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_0abfc8e7__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"hulls",mangledName:"hulls",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_0abfc8e7__Hull"}},align:16,stride:224,element:{name:"hulls[]",mangledName:"hulls[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Hull",mangledName:"_vgsl_0abfc8e7__Hull"},align:16,size:224,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"hi",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"hi",mangledName:"hi",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"m",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open0",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open0",mangledName:"open0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open1",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open1",mangledName:"open1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"face",offset:80,align:16,size:144,type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_0abfc8e7__Face"},count:3,countExpression:"3"},layout:{name:"face",mangledName:"face",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_0abfc8e7__Face"},count:3,countExpression:"3"},align:16,size:144,stride:48,element:{name:"face[]",mangledName:"face[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Face",mangledName:"_vgsl_0abfc8e7__Face"},align:16,size:48,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"span",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"span",mangledName:"span",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"map",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"map",mangledName:"map",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},runtimeSized:!1}}]},runtimeSized:!0},{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_0abfc8e7__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]}]},sourceChecksum:"fnv1a64-utf16le-v1:649927012efcfcf1",producer:"@vgpu/wgsl/prepare-v2"},splat:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

struct Face { box: vec4f, span: vec4f, map: vec4f }
struct Hull {
  lo: vec4f,
  hi: vec4f,
  m: vec4f,
  open0: vec4f,
  open1: vec4f,
  face: array<Face, 3>,
}
@group(0) @binding(3) var<storage, read> hulls: array<Hull>;
@group(0) @binding(4) var<storage, read> fields: array<f32>;

fn angleOf(y: f32, x: f32) -> f32 {
  let a = abs(x);
  let b = abs(y);
  let t = min(a, b) / max(max(a, b), 1e-9);
  let u = t * t;
  var r = t * (0.99997726 + u * (-0.33262347 + u * (0.19354346 + u * (-0.11643287 + u * (0.05265332 - u * 0.01172120)))));
  r = select(r, 1.57079633 - r, b > a);
  r = select(r, 3.14159265 - r, x < 0.0);
  return select(r, -r, y < 0.0);
}
fn patchField(at: f32, n: f32, uv: vec2f) -> vec3f {
  let f = clamp(uv * n - 0.5, vec2f(0.0), vec2f(n - 1.001));
  let i = floor(f);
  let t = f - i;
  let w = u32(n);
  let k = u32(at) + u32(i.y) * w + u32(i.x);
  let a = fields[k];
  let b = fields[k + 1u];
  let c = fields[k + w];
  let d = fields[k + w + 1u];
  return vec3f(mix(mix(a, b, t.x), mix(c, d, t.x), t.y), mix(b - a, d - c, t.y) * n, mix(c - a, d - b, t.x) * n);
}
fn flatOf(plane: f32, p: vec3f) -> vec2f {
  if (plane < 0.5) { return p.xy; }
  if (plane < 1.5) { return p.xz; }
  if (plane < 2.5) { return p.yz; }
  return vec2f(p.x, length(p.yz));
}
fn axisOf(plane: f32, p: vec3f) -> f32 {
  if (plane < 0.5) { return p.z; }
  if (plane < 1.5) { return p.y; }
  return p.x;
}
fn outlinePatch(f: Face, q: vec2f) -> vec3f {
  let uv = (q - f.box.xy) / f.box.zw;
  let cl = clamp(uv, vec2f(0.0), vec2f(1.0));
  let s = patchField(f.map.x, f.map.y, cl);
  return vec3f(s.x + length((uv - cl) * f.box.zw), s.yz / f.box.zw);
}
fn outlineAt(f: Face, q: vec2f) -> f32 { return outlinePatch(f, q).x; }
fn smax(a: f32, b: f32, k: f32) -> f32 {
  let h = clamp(0.5 - 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}
fn isCap(f: Face) -> bool { return f.span.w > 2.5 && f.span.w != 5.0; }
fn faceAt(f: Face, p: vec3f, fillet: f32, open: bool) -> f32 {
  let kind = f.span.w;
  if (open && isCap(f)) { return -1e4; }
  if (kind == 5.0) {
    let q = p - f.box.xyz;
    let r = max(length(q), 1e-4);
    let up = clamp(q.z / r, -1.0, 1.0);
    let s = patchField(f.map.x, f.map.y, vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, length(q.xy)) * 0.298415518));
    let slope = vec2f(s.y * 0.149207759 / max(sqrt(1.0 - up * up), 0.04), s.z * 0.298415518) / s.x;
    return (r - s.x) * inverseSqrt(1.0 + dot(slope, slope));
  }
  if (kind > 0.5 && kind < 5.5) {
    let s = patchField(f.map.x, f.map.y, clamp((p.xy - f.box.xy) / f.box.zw, vec2f(0.0), vec2f(1.0)));
    let slope = s.yz / f.box.zw;
    let top = kind < 1.5 || (kind > 2.5 && kind < 3.5);
    return select(s.x - p.z, p.z - s.x, top) * inverseSqrt(1.0 + dot(slope, slope));
  }
  let w = vec2f(outlineAt(f, flatOf(f.span.z, p)) + fillet, abs(axisOf(f.span.z, p) - f.span.x) - f.span.y + fillet);
  return min(max(w.x, w.y), 0.0) + length(max(w, vec2f(0.0))) - fillet;
}
fn bodyAt(k: u32, p: vec3f, open: bool) -> f32 {
  let fillet = hulls[k].hi.w;
  let n = hulls[k].m.w;
  var d = faceAt(hulls[k].face[0], p, fillet, open);
  if (n > 1.5) { d = smax(d, faceAt(hulls[k].face[1], p, fillet, open), max(fillet, 0.5)); }
  if (n > 2.5) { d = smax(d, faceAt(hulls[k].face[2], p, fillet, open), max(fillet, 0.5)); }
  return d;
}
fn openAt(o: vec4f, p: vec3f) -> vec3f {
  if (o.x < -0.5) { return p; }
  let ax = u32(o.x + 0.5);
  var q = p;
  if (o.y * (q[ax] - o.z) > -o.w) { q[ax] = o.z - o.y * o.w; }
  return q;
}
fn isHollow(k: u32) -> bool { return hulls[k].face[0].map.z > 0.5 && hulls[k].face[0].span.w == 5.0; }
fn cavityAt(face: Face, p: vec3f) -> f32 {
  var f = face;
  f.map.x = f.map.z;
  return faceAt(f, p, 0.0, false);
}
fn skins(k: u32, p: vec3f) -> vec2f {
  let wall = hulls[k].lo.w;
  if (isHollow(k)) { return vec2f(bodyAt(k, p, false), cavityAt(hulls[k].face[0], p)); }
  if (wall <= 0.0) { return vec2f(bodyAt(k, p, false), 1e6); }
  if (hulls[k].open0.x > -0.5 || hulls[k].open1.x > -0.5) { return vec2f(bodyAt(k, p, false), bodyAt(k, openAt(hulls[k].open1, openAt(hulls[k].open0, p)), true) + wall); }
  let fillet = hulls[k].hi.w;
  let n = hulls[k].m.w;
  let soft = max(fillet, 0.5);
  let first = faceAt(hulls[k].face[0], p, fillet, false);
  var all = first;
  var skin = select(first, -1e4, isCap(hulls[k].face[0]));
  if (n > 1.5) { let d = faceAt(hulls[k].face[1], p, fillet, false); all = smax(all, d, soft); if (!isCap(hulls[k].face[1])) { skin = smax(skin, d, soft); } }
  if (n > 2.5) { let d = faceAt(hulls[k].face[2], p, fillet, false); all = smax(all, d, soft); if (!isCap(hulls[k].face[2])) { skin = smax(skin, d, soft); } }
  return vec2f(all, skin + wall);
}
fn wallAt(k: u32, p: vec3f) -> f32 {
  let s = skins(k, p);
  return max(s.x, -s.y);
}

struct Grid { lo: vec4f, cell: vec4f, energy: vec4f, key: vec4f }
@group(0) @binding(5) var<uniform> grid: Grid;
const N: u32 = 64u;
fn cellOf(p: vec3f) -> vec3f { return (p - grid.lo.xyz) / grid.cell.xyz; }

@group(0) @binding(6) var<storage, read> motes: array<vec4f>;
@group(0) @binding(7) var<storage, read_write> cells: array<atomic<i32>>;
fn drop(p: vec3f, m: vec2f) {
  let c = vec3i(floor(cellOf(p)));
  if (any(c < vec3i(0)) || any(c >= vec3i(i32(N)))) { return; }
  let k = (u32(c.z) * N + u32(c.y)) * N + u32(c.x);
  let v = m * 16384.0 / grid.cell.w;
  atomicAdd(&cells[k * 2u], i32(round(v.x)));
  atomicAdd(&cells[k * 2u + 1u], i32(round(v.y)));
}
fn rnd(s: ptr<function, u32>) -> f32 {
  *s = *s * 747796405u + 2891336453u;
  let w = ((*s >> ((*s >> 28u) + 4u)) ^ *s) * 277803737u;
  return f32((w >> 22u) ^ w) / 4294967296.0;
}
@compute @workgroup_size(256) fn cs_clear(@builtin(global_invocation_id) id: vec3u) {
  if (id.x < N * N * N * 2u) { atomicStore(&cells[id.x], 0); }
}
@compute @workgroup_size(256) fn cs_motes(@builtin(global_invocation_id) id: vec3u) {
  if (id.x * 2u + 1u >= arrayLength(&motes)) { return; }
  let a = motes[id.x * 2u];
  let b = motes[id.x * 2u + 1u];
  drop(a.xyz + partOf(a.w).xyz, b.xy);
}
@compute @workgroup_size(128) fn cs_shells(@builtin(global_invocation_id) id: vec3u) {
  let k = id.y;
  let lo = hulls[k].lo.xyz;
  let hi = hulls[k].hi.xyz;
  var s = id.x * 7919u + k * 104729u + 17u;
  let p = mix(lo, hi, vec3f(rnd(&s), rnd(&s), rnd(&s)));
  if (wallAt(k, p) > 0.0) { return; }
  let e = hi - lo;
  let m = vec3f(hulls[k].m.x, fract(hulls[k].m.y), hulls[k].m.z);
  drop(p + partOf(m.z).xyz, vec2f(m.y, 1.0 - m.y) * m.x * e.x * e.y * e.z / 8192.0);
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_7ca98ffa__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_7ca98ffa__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_7ca98ffa__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:3,name:"hulls",mangledName:"hulls",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_7ca98ffa__Hull"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"hulls",mangledName:"hulls",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_7ca98ffa__Hull"}},align:16,stride:224,element:{name:"hulls[]",mangledName:"hulls[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Hull",mangledName:"_vgsl_7ca98ffa__Hull"},align:16,size:224,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"hi",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"hi",mangledName:"hi",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"m",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open0",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open0",mangledName:"open0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open1",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open1",mangledName:"open1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"face",offset:80,align:16,size:144,type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_7ca98ffa__Face"},count:3,countExpression:"3"},layout:{name:"face",mangledName:"face",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_7ca98ffa__Face"},count:3,countExpression:"3"},align:16,size:144,stride:48,element:{name:"face[]",mangledName:"face[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Face",mangledName:"_vgsl_7ca98ffa__Face"},align:16,size:48,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"span",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"span",mangledName:"span",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"map",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"map",mangledName:"map",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},runtimeSized:!1}}]},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:4,name:"fields",mangledName:"fields",type:{kind:"array",element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:5,name:"grid",mangledName:"grid",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_7ca98ffa__Grid"},kind:"buffer",addressSpace:"uniform",struct:{name:"Grid",mangledName:"_vgsl_7ca98ffa__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},layout:{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_7ca98ffa__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:64}}},{group:0,binding:6,name:"motes",mangledName:"motes",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"motes",mangledName:"motes",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"motes[]",mangledName:"motes[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:7,name:"cells",mangledName:"cells",type:{kind:"array",element:{kind:"atomic",element:{kind:"scalar",name:"i32"}}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"cells",mangledName:"cells",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"atomic",element:{kind:"scalar",name:"i32"}}},align:4,stride:4,element:{name:"cells[]",mangledName:"cells[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"atomic",element:{kind:"scalar",name:"i32"}},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"cs_clear",mangledName:"cs_clear",stage:"compute",workgroupSize:[256,1,1],bindings:[{group:0,binding:7}],samplingPairs:[]},{name:"cs_motes",mangledName:"cs_motes",stage:"compute",workgroupSize:[256,1,1],bindings:[{group:0,binding:1},{group:0,binding:5},{group:0,binding:6},{group:0,binding:7}],samplingPairs:[]},{name:"cs_shells",mangledName:"cs_shells",stage:"compute",workgroupSize:[128,1,1],bindings:[{group:0,binding:1},{group:0,binding:3},{group:0,binding:4},{group:0,binding:5},{group:0,binding:7}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_7ca98ffa__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_7ca98ffa__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Face",mangledName:"_vgsl_7ca98ffa__Face",members:[{name:"box",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"span",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"map",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},{name:"Hull",mangledName:"_vgsl_7ca98ffa__Hull",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"hi",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"m",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"open0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"open1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"face",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_7ca98ffa__Face"},count:3,countExpression:"3"}}]},{name:"Grid",mangledName:"_vgsl_7ca98ffa__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_7ca98ffa__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"hulls",mangledName:"hulls",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Hull",mangledName:"_vgsl_7ca98ffa__Hull"}},align:16,stride:224,element:{name:"hulls[]",mangledName:"hulls[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Hull",mangledName:"_vgsl_7ca98ffa__Hull"},align:16,size:224,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"hi",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"hi",mangledName:"hi",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"m",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"m",mangledName:"m",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open0",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open0",mangledName:"open0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"open1",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"open1",mangledName:"open1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"face",offset:80,align:16,size:144,type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_7ca98ffa__Face"},count:3,countExpression:"3"},layout:{name:"face",mangledName:"face",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"identifier",name:"Face",mangledName:"_vgsl_7ca98ffa__Face"},count:3,countExpression:"3"},align:16,size:144,stride:48,element:{name:"face[]",mangledName:"face[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Face",mangledName:"_vgsl_7ca98ffa__Face"},align:16,size:48,members:[{name:"box",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"box",mangledName:"box",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"span",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"span",mangledName:"span",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"map",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"map",mangledName:"map",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},runtimeSized:!1}}]},runtimeSized:!0},{name:"fields",mangledName:"fields",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"f32"}},align:4,stride:4,element:{name:"fields[]",mangledName:"fields[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"f32"},align:4,size:4},runtimeSized:!0},{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_7ca98ffa__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},{name:"motes",mangledName:"motes",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"motes[]",mangledName:"motes[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},{name:"cells",mangledName:"cells",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"atomic",element:{kind:"scalar",name:"i32"}}},align:4,stride:4,element:{name:"cells[]",mangledName:"cells[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"atomic",element:{kind:"scalar",name:"i32"}},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:a20c40c0c58d7953",producer:"@vgpu/wgsl/prepare-v2"},settle:{version:2,wgsl:`struct Grid { lo: vec4f, cell: vec4f, energy: vec4f, key: vec4f }
@group(0) @binding(5) var<uniform> grid: Grid;
const N: u32 = 64u;
fn cellOf(p: vec3f) -> vec3f { return (p - grid.lo.xyz) / grid.cell.xyz; }

@group(0) @binding(6) var<storage, read> cells: array<i32>;
@group(0) @binding(7) var out: texture_storage_3d<rgba16float, write>;
fn at(p: vec3i) -> vec2f {
  if (any(p < vec3i(0)) || any(p >= vec3i(i32(N)))) { return vec2f(0.0); }
  let k = (u32(p.z) * N + u32(p.y)) * N + u32(p.x);
  return vec2f(f32(cells[k * 2u]), f32(cells[k * 2u + 1u]));
}
@compute @workgroup_size(4, 4, 4) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec3i(id);
  let s = at(p) * 0.4 + 0.1 * (at(p + vec3i(1, 0, 0)) + at(p - vec3i(1, 0, 0)) + at(p + vec3i(0, 1, 0)) + at(p - vec3i(0, 1, 0)) + at(p + vec3i(0, 0, 1)) + at(p - vec3i(0, 0, 1)));
  textureStore(out, p, vec4f(max(s, vec2f(0.0)) / 16384.0, 0.0, 0.0));
}
`,reflection:{bindings:[{group:0,binding:5,name:"grid",mangledName:"grid",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_228c66bc__Grid"},kind:"buffer",addressSpace:"uniform",struct:{name:"Grid",mangledName:"_vgsl_228c66bc__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},layout:{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_228c66bc__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:64}}},{group:0,binding:6,name:"cells",mangledName:"cells",type:{kind:"array",element:{kind:"scalar",name:"i32"}},kind:"buffer",addressSpace:"storage",access:"read",layout:{name:"cells",mangledName:"cells",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"i32"}},align:4,stride:4,element:{name:"cells[]",mangledName:"cells[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"i32"},align:4,size:4},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"read-only-storage",hasDynamicOffset:!1}}},{group:0,binding:7,name:"out",mangledName:"out",type:{kind:"texture",textureKind:"texture_storage_3d",dimension:"3d",texelFormat:"rgba16float",access:"write"},kind:"texture",bindingLayout:{kind:"storageTexture",storageTexture:{access:"write-only",format:"rgba16float",viewDimension:"3d"}}}],entryPoints:[{name:"cs_main",mangledName:"cs_main",stage:"compute",workgroupSize:[4,4,4],bindings:[{group:0,binding:6},{group:0,binding:7}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Grid",mangledName:"_vgsl_228c66bc__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_228c66bc__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},{name:"cells",mangledName:"cells",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"scalar",name:"i32"}},align:4,stride:4,element:{name:"cells[]",mangledName:"cells[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"scalar",name:"i32"},align:4,size:4},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:41eff8a136aa964b",producer:"@vgpu/wgsl/prepare-v2"},march:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

struct Grid { lo: vec4f, cell: vec4f, energy: vec4f, key: vec4f }
@group(0) @binding(5) var<uniform> grid: Grid;
const N: u32 = 64u;
fn cellOf(p: vec3f) -> vec3f { return (p - grid.lo.xyz) / grid.cell.xyz; }

@group(0) @binding(6) var mass: texture_3d<f32>;
@group(0) @binding(7) var linear: sampler;
@group(0) @binding(8) var out: texture_storage_3d<rgba16float, write>;
fn depth(c: vec3f, dir: vec3f) -> f32 {
  let d = dir / grid.cell.xyz;
  let safe = select(d, vec3f(1e-6), abs(d) < vec3f(1e-6));
  let t = max((vec3f(0.0) - c) / safe, (vec3f(f32(N)) - c) / safe);
  let far = min(t.x, min(t.y, t.z));
  let n = 32.0;
  let step = far / n;
  var sum = 0.0;
  for (var i = 0.0; i < n; i += 1.0) {
    let m = textureSampleLevel(mass, linear, (c + d * step * (i + 0.7)) / f32(N), 0.0).xy;
    sum += dot(m, grid.energy.xy);
  }
  return sum * step;
}
@compute @workgroup_size(4, 4, 4) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec3f(id) + 0.5;
  textureStore(out, vec3i(id), vec4f(exp(-depth(c, -scene.r2.xyz)), depth(c, toWorld(grid.key.xyz)), 0.0, 0.0));
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_f1055956__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_f1055956__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_f1055956__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:5,name:"grid",mangledName:"grid",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_f1055956__Grid"},kind:"buffer",addressSpace:"uniform",struct:{name:"Grid",mangledName:"_vgsl_f1055956__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},layout:{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_f1055956__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:64}}},{group:0,binding:6,name:"mass",mangledName:"mass",type:{kind:"texture",textureKind:"texture_3d",dimension:"3d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"3d",multisampled:!1}}},{group:0,binding:7,name:"linear",mangledName:"linear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}},{group:0,binding:8,name:"out",mangledName:"out",type:{kind:"texture",textureKind:"texture_storage_3d",dimension:"3d",texelFormat:"rgba16float",access:"write"},kind:"texture",bindingLayout:{kind:"storageTexture",storageTexture:{access:"write-only",format:"rgba16float",viewDimension:"3d"}}}],entryPoints:[{name:"cs_main",mangledName:"cs_main",stage:"compute",workgroupSize:[4,4,4],bindings:[{group:0,binding:0},{group:0,binding:5},{group:0,binding:6},{group:0,binding:7},{group:0,binding:8}],samplingPairs:[{texture:{group:0,binding:6},sampler:{group:0,binding:7},mode:"filtering"}]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_f1055956__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_f1055956__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Grid",mangledName:"_vgsl_f1055956__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_f1055956__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_f1055956__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]}]},sourceChecksum:"fnv1a64-utf16le-v1:cbdeb2ade56de6a0",producer:"@vgpu/wgsl/prepare-v2"},scatter:{version:2,wgsl:`struct Scene {
  r0: vec4f,
  r1: vec4f,
  r2: vec4f,
  cone: vec4f,
  view: vec4f,
  axis: vec4f,
  size: vec4f,
  cue: vec4f,
  look: vec4f,
  more: vec4f,
  rays: array<vec4f, 4>,
}
struct Ray { o: vec3f, d: vec3f }
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var<uniform> parts: array<vec4f, 160>;

fn toView(p: vec3f) -> vec3f { return vec3f(dot(scene.r0.xyz, p), dot(scene.r1.xyz, p), dot(scene.r2.xyz, p)); }
fn toWorld(q: vec3f) -> vec3f { return scene.r0.xyz * q.x + scene.r1.xyz * q.y + scene.r2.xyz * q.z; }
fn stretch(z: f32) -> f32 { return (scene.cone.y - scene.cone.x) / max(z - scene.cone.x, scene.cone.z * 0.05) / scene.cone.w; }
fn toPx(q: vec3f) -> vec2f { return (scene.axis.xy + (q.xy - scene.axis.xy) * stretch(q.z)) * scene.view.x + scene.view.yz; }
fn hazePx(z: f32, r: f32) -> f32 {
  return scene.axis.z * max(abs(stretch(z - r) - 1.0 / scene.cone.w), abs(stretch(z + r) - 1.0 / scene.cone.w)) * scene.view.x + 1.6;
}
fn padPx(q: vec3f, r: f32) -> f32 {
  return length(q.xy - scene.axis.xy) * (stretch(q.z - r) - stretch(q.z)) * scene.view.x + hazePx(q.z, r);
}
fn rayAt(px: vec2f, i: u32) -> Ray {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let d = normalize(vec3f(scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s, scene.cone.y - scene.cone.x));
  return Ray(vec3f(s, scene.cone.x) + d * (scene.cone.z / d.z), d);
}
fn toClip(px: vec2f) -> vec4f { return vec4f(px.x / scene.size.x * 2.0 - 1.0, 1.0 - px.y / scene.size.y * 2.0, 0.0, 1.0); }
fn baseOf(v: f32) -> f32 { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
fn classOf(m: f32) -> vec2f {
  let hi = smoothstep(0.5, 0.9, abs(m));
  return vec2f(smoothstep(0.036, 0.056, abs(m)) * (1.0 - hi), hi);
}
fn partOf(id: f32) -> vec4f {
  let k = u32(id + 0.5);
  if (k == 0u || k > 160u) { return vec4f(0.0); }
  return parts[k - 1u];
}
fn fade(z: f32) -> f32 { return 1.0 - scene.cue.x * clamp((z - scene.cue.y) * scene.cue.z, -1.0, 1.0); }

struct Grid { lo: vec4f, cell: vec4f, energy: vec4f, key: vec4f }
@group(0) @binding(5) var<uniform> grid: Grid;
const N: u32 = 64u;
fn cellOf(p: vec3f) -> vec3f { return (p - grid.lo.xyz) / grid.cell.xyz; }

@group(0) @binding(6) var mass: texture_3d<f32>;
@group(0) @binding(7) var lit: texture_3d<f32>;
@group(0) @binding(8) var linear: sampler;
@group(0) @binding(9) var<storage, read_write> tally: array<vec2f>;
@group(0) @binding(10) var out: texture_storage_2d<rgba16float, write>;
@group(0) @binding(11) var<uniform> turn: vec4f;
fn rnd(s: ptr<function, u32>) -> f32 {
  *s = *s * 747796405u + 2891336453u;
  let w = ((*s >> ((*s >> 28u) + 4u)) ^ *s) * 277803737u;
  return f32((w >> 22u) ^ w) / 4294967296.0;
}
@compute @workgroup_size(8, 8) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let n = textureDimensions(out);
  if (id.x >= n.x || id.y >= n.y) { return; }
  var s = id.x * 1973u + id.y * 9277u + u32(turn.x) * 26699u;
  let half = scene.size.xy / scene.view.x * 0.5;
  let v = (vec2f(id.xy) + 0.5) / vec2f(n) * scene.size.xy;
  let spot = vec3f((v - scene.view.yz) / scene.view.x, scene.cone.y);
  let span = scene.size.w - scene.size.z;
  let least = length(grid.cell.xyz) * 0.7;
  let reach = max(half.x, half.y) * 1.2;
  var sum = 0.0;
  const M = 48;
  for (var i = 0; i < M; i++) {
    let a = rnd(&s) * 6.2831853;
    let u = rnd(&s);
    let z = scene.size.z + span * (f32(i) + rnd(&s)) / f32(M);
    let gap = max(scene.cone.y - z, least);
    let r = gap * (pow(1.0 + reach * reach / (gap * gap), u * 0.5));
    let rho = sqrt(max(r * r - gap * gap, 0.0));
    let q = vec3f(spot.xy + vec2f(cos(a), sin(a)) * rho, z);
    let c = cellOf(toWorld(q)) / f32(N);
    if (any(c < vec3f(0.0)) || any(c > vec3f(1.0))) { continue; }
    let m = textureSampleLevel(mass, linear, c, 0.0).xy;
    if (m.y <= 0.0) { continue; }
    let to = vec3f(spot.xy, spot.z) - q;
    let len = max(length(to), least);
    let cs = clamp(gap / len, 0.0, 1.0);
    var tau = 0.0;
    for (var j = 0; j < 8; j++) {
      let b = (cellOf(toWorld(q + to * (f32(j) + 0.5) / 8.0))) / f32(N);
      if (all(b >= vec3f(0.0)) && all(b <= vec3f(1.0))) { tau += dot(textureSampleLevel(mass, linear, b, 0.0).xy, grid.energy.xy); }
    }
    tau *= len / 8.0;
    let e = 1.0 / (1.0 + 0.14 * (1.0 - cs));
    let kn = 0.0597 * e * e * (e + 1.0 / e - 1.0 + cs * cs) * 1.1;
    let area = 6.2831853 * log(sqrt(1.0 + reach * reach / (gap * gap)));
    sum += m.y * grid.energy.y * textureSampleLevel(lit, linear, c, 0.0).r * exp(-tau) * kn * cs * area;
  }
  let k = id.y * n.x + id.x;
  let old = select(tally[k], vec2f(0.0), turn.x < 0.5);
  let now = old + vec2f(sum * span / f32(M), 1.0);
  tally[k] = now;
}
@compute @workgroup_size(8, 8) fn cs_show(@builtin(global_invocation_id) id: vec3u) {
  let n = vec2i(textureDimensions(out));
  let p = vec2i(id.xy);
  if (p.x >= n.x || p.y >= n.y) { return; }
  var sum = 0.0;
  var w = 0.0;
  for (var y = -2; y <= 2; y++) {
    for (var x = -2; x <= 2; x++) {
      let q = clamp(p + vec2i(x, y), vec2i(0), n - 1);
      let g = exp(-f32(x * x + y * y) * 0.32);
      let t = tally[u32(q.y * n.x + q.x)];
      sum += g * t.x / max(t.y, 1.0);
      w += g;
    }
  }
  textureStore(out, p, vec4f(sum / w * turn.y, 0.0, 0.0, 1.0));
}
`,reflection:{bindings:[{group:0,binding:0,name:"scene",mangledName:"scene",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aed2b004__Scene"},kind:"buffer",addressSpace:"uniform",struct:{name:"Scene",mangledName:"_vgsl_aed2b004__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},layout:{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aed2b004__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:224}}},{group:0,binding:1,name:"parts",mangledName:"parts",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},kind:"buffer",addressSpace:"uniform",layout:{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:2560}}},{group:0,binding:5,name:"grid",mangledName:"grid",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_aed2b004__Grid"},kind:"buffer",addressSpace:"uniform",struct:{name:"Grid",mangledName:"_vgsl_aed2b004__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},layout:{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_aed2b004__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:64}}},{group:0,binding:6,name:"mass",mangledName:"mass",type:{kind:"texture",textureKind:"texture_3d",dimension:"3d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"3d",multisampled:!1}}},{group:0,binding:7,name:"lit",mangledName:"lit",type:{kind:"texture",textureKind:"texture_3d",dimension:"3d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"3d",multisampled:!1}}},{group:0,binding:8,name:"linear",mangledName:"linear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}},{group:0,binding:9,name:"tally",mangledName:"tally",type:{kind:"array",element:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"tally",mangledName:"tally",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},align:8,stride:8,element:{name:"tally[]",mangledName:"tally[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}},{group:0,binding:10,name:"out",mangledName:"out",type:{kind:"texture",textureKind:"texture_storage_2d",dimension:"2d",texelFormat:"rgba16float",access:"write"},kind:"texture",bindingLayout:{kind:"storageTexture",storageTexture:{access:"write-only",format:"rgba16float",viewDimension:"2d"}}},{group:0,binding:11,name:"turn",mangledName:"turn",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"uniform",layout:{name:"turn",mangledName:"turn",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}}],entryPoints:[{name:"cs_main",mangledName:"cs_main",stage:"compute",workgroupSize:[8,8,1],bindings:[{group:0,binding:0},{group:0,binding:5},{group:0,binding:6},{group:0,binding:7},{group:0,binding:8},{group:0,binding:9},{group:0,binding:10},{group:0,binding:11}],samplingPairs:[{texture:{group:0,binding:6},sampler:{group:0,binding:8},mode:"filtering"},{texture:{group:0,binding:7},sampler:{group:0,binding:8},mode:"filtering"}]},{name:"cs_show",mangledName:"cs_show",stage:"compute",workgroupSize:[8,8,1],bindings:[{group:0,binding:9},{group:0,binding:10},{group:0,binding:11}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Scene",mangledName:"_vgsl_aed2b004__Scene",members:[{name:"r0",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"r2",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"view",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"axis",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cue",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"look",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"rays",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"}}]},{name:"Ray",mangledName:"_vgsl_aed2b004__Ray",members:[{name:"o",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}},{name:"d",type:{kind:"vector",width:3,element:{kind:"scalar",name:"f32"}}}]},{name:"Grid",mangledName:"_vgsl_aed2b004__Grid",members:[{name:"lo",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"cell",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"energy",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"key",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"scene",mangledName:"scene",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Scene",mangledName:"_vgsl_aed2b004__Scene"},align:16,size:224,members:[{name:"r0",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r0",mangledName:"r0",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r1",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r1",mangledName:"r1",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"r2",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"r2",mangledName:"r2",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cone",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cone",mangledName:"cone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"view",offset:64,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"view",mangledName:"view",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"axis",offset:80,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"axis",mangledName:"axis",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"size",offset:96,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cue",offset:112,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cue",mangledName:"cue",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"look",offset:128,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"look",mangledName:"look",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:144,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"rays",offset:160,align:16,size:64,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},layout:{name:"rays",mangledName:"rays",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:4,countExpression:"4"},align:16,size:64,stride:16,element:{name:"rays[]",mangledName:"rays[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},{name:"parts",mangledName:"parts",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:160,countExpression:"160"},align:16,size:2560,stride:16,element:{name:"parts[]",mangledName:"parts[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1},{name:"grid",mangledName:"grid",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Grid",mangledName:"_vgsl_aed2b004__Grid"},align:16,size:64,members:[{name:"lo",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"lo",mangledName:"lo",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"cell",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"cell",mangledName:"cell",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"energy",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"energy",mangledName:"energy",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"key",offset:48,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"key",mangledName:"key",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},{name:"tally",mangledName:"tally",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}}},align:8,stride:8,element:{name:"tally[]",mangledName:"tally[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:2,element:{kind:"scalar",name:"f32"}},align:8,size:8},runtimeSized:!0},{name:"turn",mangledName:"turn",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}]},sourceChecksum:"fnv1a64-utf16le-v1:7e652cdf519f3761",producer:"@vgpu/wgsl/prepare-v2"},expose:{version:2,wgsl:`struct Beam { bins: array<vec4f, 5> }
@group(0) @binding(0) var<uniform> beam: Beam;
@group(0) @binding(1) var tp: texture_2d<f32>;
@group(0) @binding(2) var tc: texture_2d<f32>;
@group(0) @binding(3) var tk: texture_2d<f32>;
fn mass(i: vec2i) -> f32 { return dot(textureLoad(tc, clamp(i, vec2i(0), vec2i(textureDimensions(tc)) - 1), 0), vec4f(0.25)); }
fn fringe(i: vec2i) -> f32 {
  let here = mass(i) + mass(i + vec2i(1, 0)) + mass(i + vec2i(0, 1)) + mass(i + vec2i(1, 1));
  let around = mass(i + vec2i(3, 0)) + mass(i + vec2i(-2, 1)) + mass(i + vec2i(0, -2)) + mass(i + vec2i(1, 3));
  let v = beam.bins[0].w * (here - around) * 0.25;
  return v / (1.0 + abs(v) * 4.0);
}
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let i = vec2i(at.xy);
  let p = textureLoad(tp, i, 0);
  let c = textureLoad(tc, i, 0);
  let k = max(textureLoad(tk, i, 0), vec4f(0.0));
  var I = 0.0;
  var Ih = 0.0;
  for (var b = 0; b < 5; b++) {
    let e = beam.bins[b];
    I += e.z * dot(exp(-max(p * e.x + c * e.y, vec4f(0.0))), vec4f(0.25));
    Ih += e.z * exp(-k.z * e.x);
  }
  if (beam.bins[0].w > 0.0) { I *= exp(-fringe(i)); }
  let mean = max(dot(p + c, vec4f(0.25)), 1e-6);
  return vec4f(I, 1.0 - Ih, clamp(k.xy / mean, vec2f(0.0), vec2f(1.0)) * (1.0 - I));
}
`,reflection:{bindings:[{group:0,binding:0,name:"beam",mangledName:"beam",type:{kind:"identifier",name:"Beam",mangledName:"_vgsl_274d69c4__Beam"},kind:"buffer",addressSpace:"uniform",struct:{name:"Beam",mangledName:"_vgsl_274d69c4__Beam",members:[{name:"bins",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"}}]},layout:{name:"beam",mangledName:"beam",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Beam",mangledName:"_vgsl_274d69c4__Beam"},align:16,size:80,members:[{name:"bins",offset:0,align:16,size:80,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},layout:{name:"bins",mangledName:"bins",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},align:16,size:80,stride:16,element:{name:"bins[]",mangledName:"bins[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:80}}},{group:0,binding:1,name:"tp",mangledName:"tp",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:2,name:"tc",mangledName:"tc",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:3,name:"tk",mangledName:"tk",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Beam",mangledName:"_vgsl_274d69c4__Beam",members:[{name:"bins",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"}}]}],hostShareableLayouts:[{name:"beam",mangledName:"beam",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Beam",mangledName:"_vgsl_274d69c4__Beam"},align:16,size:80,members:[{name:"bins",offset:0,align:16,size:80,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},layout:{name:"bins",mangledName:"bins",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},align:16,size:80,stride:16,element:{name:"bins[]",mangledName:"bins[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]}]},sourceChecksum:"fnv1a64-utf16le-v1:d3dfd9b80585d699",producer:"@vgpu/wgsl/prepare-v2"},stack:{version:2,wgsl:`@group(0) @binding(0) var sa: texture_2d<f32>;
@group(0) @binding(1) var sb: texture_2d<f32>;
@group(0) @binding(2) var sc: texture_2d<f32>;
@group(0) @binding(3) var sd: texture_2d<f32>;
@group(0) @binding(4) var ta: texture_2d<f32>;
@group(0) @binding(5) var tb: texture_2d<f32>;
@group(0) @binding(6) var<uniform> turn: vec4f;
fn far(i: vec2i) -> vec2f {
  let a = textureLoad(ta, clamp(i, vec2i(0), vec2i(textureDimensions(ta)) - 1), 0);
  return vec2f(a.w / max(a.y, 1e-4), a.y);
}
fn slab(t: texture_2d<f32>, i: vec2i) -> vec4f { return textureLoad(t, clamp(i, vec2i(0), vec2i(textureDimensions(t)) - 1), 0); }
fn ahead(v: vec4f) -> vec4f { return vec4f(0.0, v.x, v.x + v.y, v.x + v.y + v.z); }
fn glint(i: vec2i) -> f32 {
  let o = vec4f(1.0);
  let a = slab(sa, i);
  let b = slab(sb, i);
  let c = slab(sc, i);
  let d = slab(sd, i);
  let ab = dot(a, o);
  let bc = ab + dot(b, o);
  let cd = bc + dot(c, o);
  let wa = exp(-ahead(a) - 2.0 * a);
  let wb = exp(-ahead(b) - ab - 2.0 * b);
  let wc = exp(-ahead(c) - bc - 2.0 * c);
  let wd = exp(-ahead(d) - cd - 2.0 * d);
  var rise = vec2f(dot(a, wa) + dot(b, wb) + dot(c, wc) + dot(d, wd), cd + dot(d, o));
  let near = array<vec2i, 7>(vec2i(1, 0), vec2i(0, 1), vec2i(1, 1), vec2i(3, 0), vec2i(-2, 1), vec2i(0, -2), vec2i(1, 3));
  for (var k = 0; k < 7; k++) {
    let q = i + near[k];
    let na = slab(sa, q);
    let nb = slab(sb, q);
    let nc = slab(sc, q);
    let nd = slab(sd, q);
    rise += vec2f(dot(na, wa) + dot(nb, wb) + dot(nc, wc) + dot(nd, wd), dot(na + nb + nc + nd, o)) * select(-1.0, 1.0, k < 3);
  }
  let v = turn.w * sign(rise.x) * min(abs(rise.x), abs(rise.y)) * 0.25;
  return v * select(0.3, 1.0, v > 0.0) / (1.0 + abs(v) * 2.5);
}
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let i = vec2i(at.xy);
  let o = vec4f(1.0);
  let tau = max(0.0, dot(textureLoad(sa, i, 0) + textureLoad(sb, i, 0) + textureLoad(sc, i, 0) + textureLoad(sd, i, 0), o));
  let whole = 1.0 - exp(-tau);
  let a = textureLoad(ta, i, 0);
  let k = whole / max(a.y, 1e-4);
  let here = far(i).x;
  var dark = 0.0;
  for (var j = 0; j < 8; j++) {
    let t = fract((f32(j) + turn.x * 0.618034) / 8.0 + turn.x * 0.381966);
    let th = (f32(j) + fract(turn.x * 0.754878)) * 0.785398;
    let r = turn.y * (0.12 + 0.88 * t);
    let q = far(i + vec2i(vec2f(cos(th), sin(th)) * r - vec2f(0.32, 0.42) * r));
    dark += clamp((here - q.x) * 14.0, 0.0, 1.0) * q.y * (1.0 - 0.6 * t);
  }
  let shade = 1.0 - 0.8 * clamp(dark / 5.0, 0.0, 1.0);
  var line = 0.0;
  if (turn.w > 0.0) { line = glint(i); }
  if (turn.z > 0.5) { return vec4f(a.x * shade * min(k, 4.0) + line, whole, a.z * min(k, 4.0), 0.0); }
  return vec4f((a.x * shade + a.z) * min(k, 4.0) + line, whole, textureLoad(tb, i, 0).xy * min(k, 4.0));
}
`,reflection:{bindings:[{group:0,binding:0,name:"sa",mangledName:"sa",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:1,name:"sb",mangledName:"sb",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:2,name:"sc",mangledName:"sc",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:3,name:"sd",mangledName:"sd",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:4,name:"ta",mangledName:"ta",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:5,name:"tb",mangledName:"tb",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:6,name:"turn",mangledName:"turn",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"uniform",layout:{name:"turn",mangledName:"turn",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3},{group:0,binding:4},{group:0,binding:5},{group:0,binding:6}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[],hostShareableLayouts:[{name:"turn",mangledName:"turn",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}]},sourceChecksum:"fnv1a64-utf16le-v1:4d746b4f706bb326",producer:"@vgpu/wgsl/prepare-v2"},glow:{version:2,wgsl:`struct Beam { bins: array<vec4f, 5> }
@group(0) @binding(0) var<uniform> beam: Beam;
@group(0) @binding(1) var hot: texture_2d<f32>;
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let m = max(textureLoad(hot, vec2i(at.xy), 0).z, 0.0);
  if (beam.bins[0].w > 0.5) { return vec4f(m, 0.0, 0.0, 0.0); }
  var through = 0.0;
  for (var b = 0; b < 5; b++) { through += beam.bins[b].z * exp(-m * beam.bins[b].x); }
  return vec4f(1.0 - through, 0.0, 0.0, 0.0);
}
`,reflection:{bindings:[{group:0,binding:0,name:"beam",mangledName:"beam",type:{kind:"identifier",name:"Beam",mangledName:"_vgsl_24881d3a__Beam"},kind:"buffer",addressSpace:"uniform",struct:{name:"Beam",mangledName:"_vgsl_24881d3a__Beam",members:[{name:"bins",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"}}]},layout:{name:"beam",mangledName:"beam",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Beam",mangledName:"_vgsl_24881d3a__Beam"},align:16,size:80,members:[{name:"bins",offset:0,align:16,size:80,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},layout:{name:"bins",mangledName:"bins",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},align:16,size:80,stride:16,element:{name:"bins[]",mangledName:"bins[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:80}}},{group:0,binding:1,name:"hot",mangledName:"hot",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Beam",mangledName:"_vgsl_24881d3a__Beam",members:[{name:"bins",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"}}]}],hostShareableLayouts:[{name:"beam",mangledName:"beam",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Beam",mangledName:"_vgsl_24881d3a__Beam"},align:16,size:80,members:[{name:"bins",offset:0,align:16,size:80,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},layout:{name:"bins",mangledName:"bins",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},align:16,size:80,stride:16,element:{name:"bins[]",mangledName:"bins[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}}]}]},sourceChecksum:"fnv1a64-utf16le-v1:16cfb66ac77d3489",producer:"@vgpu/wgsl/prepare-v2"},read:{version:2,wgsl:`@group(0) @binding(0) var sum: texture_2d<f32>;
@group(0) @binding(1) var<uniform> count: vec4f;
@group(0) @binding(2) var glow: texture_2d<f32>;
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let i = vec2i(at.xy);
  var c = textureLoad(sum, i, 0) / count.x;
  if (count.y > 0.0) { c.g = textureLoad(glow, i, 0).r / count.y; }
  return vec4f(-log(max(c.r, 1e-6)) / log(10.0), c.gba);
}
`,reflection:{bindings:[{group:0,binding:0,name:"sum",mangledName:"sum",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:1,name:"count",mangledName:"count",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"uniform",layout:{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}},{group:0,binding:2,name:"glow",mangledName:"glow",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[],hostShareableLayouts:[{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}]},sourceChecksum:"fnv1a64-utf16le-v1:8fbd298919c651ba",producer:"@vgpu/wgsl/prepare-v2"},mean:{version:2,wgsl:`@group(0) @binding(0) var sum: texture_2d<f32>;
@group(0) @binding(1) var<uniform> count: vec4f;
@group(0) @binding(2) var glow: texture_2d<f32>;
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let i = vec2i(at.xy);
  var c = textureLoad(sum, i, 0) / count.x;
  if (count.y > 0.0) {
    let hot = textureLoad(glow, i, 0).r / count.y;
    if (count.z > 0.5) { c.b = hot; } else { c.r += hot; }
  }
  return c;
}
`,reflection:{bindings:[{group:0,binding:0,name:"sum",mangledName:"sum",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:1,name:"count",mangledName:"count",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"uniform",layout:{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}},{group:0,binding:2,name:"glow",mangledName:"glow",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[],hostShareableLayouts:[{name:"count",mangledName:"count",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}]},sourceChecksum:"fnv1a64-utf16le-v1:033f154c027a73a5",producer:"@vgpu/wgsl/prepare-v2"},spread:{version:2,wgsl:`@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var linear: sampler;
@group(0) @binding(2) var<uniform> size: vec4f;
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let uv = at.xy / size.zw;
  var sum = vec4f(0.0);
  for (var i = 0; i < 4; i++) {
    let c = textureSampleLevel(src, linear, uv + vec2f(f32(i % 2) * 2.0 - 1.0, f32(i / 2) * 2.0 - 1.0) / size.xy, 0.0);
    sum += vec4f(c.r, 0.0, pow(10.0, -c.r), 0.0);
  }
  return sum * 0.25;
}
`,reflection:{bindings:[{group:0,binding:0,name:"src",mangledName:"src",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:1,name:"linear",mangledName:"linear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}},{group:0,binding:2,name:"size",mangledName:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"uniform",layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[{texture:{group:0,binding:0},sampler:{group:0,binding:1},mode:"filtering"}]}],overrides:[],featuresRequired:[],aliases:[],structs:[],hostShareableLayouts:[{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}]},sourceChecksum:"fnv1a64-utf16le-v1:fd6c89a5b49eb75b",producer:"@vgpu/wgsl/prepare-v2"},blur:{version:2,wgsl:`@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var linear: sampler;
@group(0) @binding(2) var<uniform> step: vec4f;
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  var w = array<f32, 7>(0.199, 0.176, 0.121, 0.065, 0.027, 0.009, 0.002);
  let uv = at.xy / step.zw;
  var sum = textureSampleLevel(src, linear, uv, 0.0) * w[0];
  for (var i = 1; i < 7; i++) {
    let d = step.xy * f32(i) / step.zw;
    sum += (textureSampleLevel(src, linear, uv + d, 0.0) + textureSampleLevel(src, linear, uv - d, 0.0)) * w[i];
  }
  return sum;
}
`,reflection:{bindings:[{group:0,binding:0,name:"src",mangledName:"src",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:1,name:"linear",mangledName:"linear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}},{group:0,binding:2,name:"step",mangledName:"step",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},kind:"buffer",addressSpace:"uniform",layout:{name:"step",mangledName:"step",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:16}}}],entryPoints:[{name:"fs_main",mangledName:"fs_main",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2}],samplingPairs:[{texture:{group:0,binding:0},sampler:{group:0,binding:1},mode:"filtering"}]}],overrides:[],featuresRequired:[],aliases:[],structs:[],hostShareableLayouts:[{name:"step",mangledName:"step",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}]},sourceChecksum:"fnv1a64-utf16le-v1:00f5127e771076ee",producer:"@vgpu/wgsl/prepare-v2"},film:{version:2,wgsl:`struct Film {
  size: vec4f,
  tone: vec4f,
  mix: vec4f,
  ramp: array<vec4f, 5>,
  mat: array<vec4f, 3>,
  accent: vec4f,
  more: vec4f,
}
@group(0) @binding(0) var<uniform> film: Film;
@group(0) @binding(1) var sharp: texture_2d<f32>;
@group(0) @binding(2) var near: texture_2d<f32>;
@group(0) @binding(3) var far: texture_2d<f32>;
@group(0) @binding(4) var haze: texture_2d<f32>;
@group(0) @binding(5) var linear: sampler;
fn hash(p: vec2f) -> f32 {
  var q = fract(vec3f(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
fn gauss(p: vec2f) -> f32 { return (hash(p) + hash(p + 17.3) + hash(p + 41.7) + hash(p + 83.1) - 2.0) * 1.732; }
fn quanta(p: vec2f) -> f32 {
  let i = floor(p);
  var f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gauss(i), gauss(i + vec2f(1.0, 0.0)), f.x), mix(gauss(i + vec2f(0.0, 1.0)), gauss(i + 1.0), f.x), f.y);
}
fn soft(d: f32, k: f32) -> f32 { return d / (1.0 + abs(d) / k); }
fn ramp(l: f32) -> vec3f {
  let p = clamp(l, 0.0, 1.0) * 4.0;
  let i = u32(min(floor(p), 3.0));
  var f = p - f32(i);
  f = f * f * (3.0 - 2.0 * f) * 0.5 + f * 0.5;
  return mix(film.ramp[i].rgb, film.ramp[i + 1u].rgb, f);
}
fn lg(v: f32) -> f32 { return log(v) / log(10.0); }
fn plain(t: texture_2d<f32>, uv: vec2f) -> vec4f { return textureSampleLevel(t, linear, uv * film.more.yz, 0.0); }
fn crisp(uv: vec2f) -> vec4f {
  if (film.more.w < 0.5) { return plain(sharp, uv); }
  let n = vec2f(textureDimensions(sharp));
  let p = uv * film.more.yz * n;
  let c = floor(p - 0.5) + 0.5;
  let f = p - c;
  let w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  let w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  let w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  let w3 = f * f * (-0.5 + 0.5 * f);
  let mid = w1 + w2;
  let a = (c - 1.0) / n;
  let b = (c + w2 / mid) / n;
  let d = (c + 2.0) / n;
  let sum = textureSampleLevel(sharp, linear, vec2f(b.x, a.y), 0.0) * mid.x * w0.y + textureSampleLevel(sharp, linear, vec2f(a.x, b.y), 0.0) * w0.x * mid.y + textureSampleLevel(sharp, linear, b, 0.0) * mid.x * mid.y + textureSampleLevel(sharp, linear, vec2f(d.x, b.y), 0.0) * w3.x * mid.y + textureSampleLevel(sharp, linear, vec2f(b.x, d.y), 0.0) * mid.x * w3.y;
  let all = mid.x * w0.y + w0.x * mid.y + mid.x * mid.y + w3.x * mid.y + mid.x * w3.y;
  return max(sum / all, vec4f(0.0));
}
fn tint(l: f32, z: vec2f) -> vec3f {
  var w = vec3f(max(1.0 - z.x - z.y, 0.0), z.x, z.y);
  w = w * sqrt(w) * vec3f(1.0, 1.6, 2.6);
  w /= max(w.x + w.y + w.z, 1e-4);
  let hue = film.mat[0].rgb * w.x + film.mat[1].rgb * w.y + film.mat[2].rgb * w.z;
  let k = pow(l, 0.85);
  if (film.mix.x > 0.5) { return mix(mix(film.ramp[0].rgb, hue, min(1.0, k * 1.5)), hue * 0.3, smoothstep(0.55, 1.0, k)); }
  return mix(mix(film.ramp[0].rgb, hue, min(1.0, k * 1.25)), vec3f(1.0), smoothstep(0.7, 1.0, k) * 0.55);
}
fn blueInk(l: f32) -> vec3f {
  let p = clamp(l, 0.0, 1.0) * 3.0;
  let i = u32(min(floor(p), 2.0));
  return mix(film.ramp[i + 1u].rgb, film.ramp[i + 2u].rgb, p - f32(i));
}
fn pinkInk(l: f32) -> vec3f {
  let p = clamp(l, 0.0, 1.0) * 2.0;
  let i = u32(min(floor(p), 1.0));
  return mix(film.mat[i].rgb, film.mat[i + 1u].rgb, p - f32(i));
}
fn riso(l: f32, cover: f32, pink: f32, at: vec2f) -> vec4f {
  let p = at / max(film.size.z, 1.0);
  let fibre = quanta(p * vec2f(0.31, 0.52) + 5.0) + 0.7 * quanta(vec2f(p.x + p.y, p.y - p.x) * vec2f(0.17, 0.4) + 71.0);
  let paper = film.ramp[0].rgb * (1.0 + 0.0042 * fibre + 0.0062 * gauss(floor(p * 1.3)));
  let press = clamp(cover * (1.0 - 0.05 * clamp(quanta(p * 1.1 + 3.0) + 0.4, 0.0, 2.0)), 0.0, 1.0);
  let tone = clamp(pink, 0.0, 1.0);
  let wash = mix(paper, mix(film.ramp[3].rgb, film.mat[1].rgb, tone), min(1.0, press * 1.7) * 0.82);
  return vec4f(mix(wash, mix(blueInk(l), pinkInk(l), tone), smoothstep(0.38, 1.0, press)), 1.0);
}
fn finish(l: f32, z: vec2f, hot: f32) -> vec4f {
  let rgb = select(ramp(l), tint(l, z), film.mix.y > 0.5);
  let k = clamp(hot * 2.2, 0.0, 1.0);
  return vec4f(select(mix(rgb, film.accent.rgb * (0.35 + l), k * 0.9), mix(rgb, film.accent.rgb, k * 0.85), film.mix.x > 0.5), 1.0);
}
@fragment fn fs_film(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let uv = at.xy / film.size.xy;
  let px = 1.5 / film.size.xy;
  let c = crisp(uv);
  let around = (plain(sharp, uv + vec2f(px.x, 0.0)).r + plain(sharp, uv - vec2f(px.x, 0.0)).r + plain(sharp, uv + vec2f(0.0, px.y)).r + plain(sharp, uv - vec2f(0.0, px.y)).r) * 0.25;
  let veil = textureSampleLevel(haze, linear, uv, 0.0).r;
  let I = clamp(pow(10.0, -c.r) + veil, 1e-5, 1.0);
  var x = -lg(I);
  let dpr = max(film.size.z, 1.0);
  let q = 0.62 * gauss(floor(at.xy / max(1.0, floor(dpr * 0.75))) + film.size.w) + 0.78 * quanta(at.xy / dpr * 0.62 + film.size.w);
  x += q * film.mix.z * 0.0062 * min(1.0, film.tone.x * 0.6) / sqrt(I + 0.012);
  let nearX = -lg(plain(near, uv).b + veil + 1e-5);
  let farX = -lg(plain(far, uv).b + veil + 1e-5);
  let held = min(1.0, x * 6.0);
  let bare = -lg(I);
  x = max(0.0, x + film.tone.z * held * (0.9 * soft(c.r - around, 0.12) + 0.35 * soft(x - nearX, 0.3) + 0.18 * soft(nearX - farX, 0.5)));
  var l = clamp((1.0 - exp(-film.tone.y * x / film.tone.x)) / (1.0 - exp(-film.tone.y)), 0.0, 1.0);
  l += film.mix.w * l * (1.0 - l) * (1.0 - 2.0 * l);
  l += film.more.x * (1.0 - l) * (1.0 - l) * (1.0 - exp(-bare / 0.06)) * (0.2 + 0.24 * soft((bare - nearX) / (nearX + 0.03), 0.5) + 0.16 * soft((nearX - farX) / (farX + 0.03), 0.5));
  let v = uv - 0.5;
  l *= select(1.0 - 0.4 * dot(v, v), 1.0, film.mix.x > 0.5);
  if (film.mix.y > 1.5) {
    let solid = 1.0 - pow(10.0, -c.r);
    return riso(l, 1.0 - exp(-34.0 * c.r / film.tone.x), smoothstep(0.04, 0.5, c.g / max(solid, 1e-3)), at.xy);
  }
  return finish(l, clamp(c.ba / max(1.0 - pow(10.0, -c.r), 1e-4), vec2f(0.0), vec2f(1.0)), c.g);
}
@fragment fn fs_depth(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let uv = at.xy / film.size.xy;
  let px = 1.0 / film.size.xy;
  let c = crisp(uv);
  let around = (plain(sharp, uv + vec2f(px.x, 0.0)).r + plain(sharp, uv - vec2f(px.x, 0.0)).r + plain(sharp, uv + vec2f(0.0, px.y)).r + plain(sharp, uv - vec2f(0.0, px.y)).r) * 0.25;
  var l = max(0.0, c.r + 0.5 * (c.r - around)) * film.tone.w;
  let n = plain(near, uv).r * film.tone.w;
  let w = plain(far, uv).r * film.tone.w;
  l = max(0.0, l + 0.55 * soft(c.r * film.tone.w - n, 0.5) + 0.4 * soft(n - w, 0.5));
  l = 1.0 - exp(-1.3 * l);
  let g = gauss(floor(at.xy) + film.size.w) * film.mix.z * 0.008;
  if (film.mix.y > 1.5) { return riso(l + g, 1.0 - pow(1.0 - clamp(c.g, 0.0, 1.0), 3.0), smoothstep(0.05, 0.5, c.b / max(c.g, 1e-3)), at.xy); }
  if (film.mix.x > 0.5) { l = clamp(c.g * (1.0 - 0.72 * l) + g, 0.0, 1.0); }
  else { l = clamp(l + g * sqrt(l + 0.02), 0.0, 1.0); }
  return finish(l, clamp(c.ba / max(c.g, 1e-3), vec2f(0.0), vec2f(1.0)), 0.0);
}
`,reflection:{bindings:[{group:0,binding:0,name:"film",mangledName:"film",type:{kind:"identifier",name:"Film",mangledName:"_vgsl_1e154534__Film"},kind:"buffer",addressSpace:"uniform",struct:{name:"Film",mangledName:"_vgsl_1e154534__Film",members:[{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"tone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"mix",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"ramp",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"}},{name:"mat",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:3,countExpression:"3"}},{name:"accent",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]},layout:{name:"film",mangledName:"film",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Film",mangledName:"_vgsl_1e154534__Film"},align:16,size:208,members:[{name:"size",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"tone",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"tone",mangledName:"tone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"mix",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"mix",mangledName:"mix",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"ramp",offset:48,align:16,size:80,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},layout:{name:"ramp",mangledName:"ramp",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},align:16,size:80,stride:16,element:{name:"ramp[]",mangledName:"ramp[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}},{name:"mat",offset:128,align:16,size:48,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:3,countExpression:"3"},layout:{name:"mat",mangledName:"mat",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:3,countExpression:"3"},align:16,size:48,stride:16,element:{name:"mat[]",mangledName:"mat[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}},{name:"accent",offset:176,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"accent",mangledName:"accent",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:192,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]},bindingLayout:{kind:"buffer",buffer:{type:"uniform",hasDynamicOffset:!1,minBindingSize:208}}},{group:0,binding:1,name:"sharp",mangledName:"sharp",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:2,name:"near",mangledName:"near",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:3,name:"far",mangledName:"far",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:4,name:"haze",mangledName:"haze",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:5,name:"linear",mangledName:"linear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}}],entryPoints:[{name:"fs_film",mangledName:"fs_film",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3},{group:0,binding:4},{group:0,binding:5}],samplingPairs:[{texture:{group:0,binding:1},sampler:{group:0,binding:5},mode:"filtering"},{texture:{group:0,binding:4},sampler:{group:0,binding:5},mode:"filtering"},{texture:{group:0,binding:2},sampler:{group:0,binding:5},mode:"filtering"},{texture:{group:0,binding:3},sampler:{group:0,binding:5},mode:"filtering"}]},{name:"fs_depth",mangledName:"fs_depth",stage:"fragment",bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3},{group:0,binding:5}],samplingPairs:[{texture:{group:0,binding:1},sampler:{group:0,binding:5},mode:"filtering"},{texture:{group:0,binding:2},sampler:{group:0,binding:5},mode:"filtering"},{texture:{group:0,binding:3},sampler:{group:0,binding:5},mode:"filtering"}]}],overrides:[],featuresRequired:[],aliases:[],structs:[{name:"Film",mangledName:"_vgsl_1e154534__Film",members:[{name:"size",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"tone",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"mix",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"ramp",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"}},{name:"mat",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:3,countExpression:"3"}},{name:"accent",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},{name:"more",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}}]}],hostShareableLayouts:[{name:"film",mangledName:"film",layoutMode:"wgsl-host-shareable-v1",type:{kind:"identifier",name:"Film",mangledName:"_vgsl_1e154534__Film"},align:16,size:208,members:[{name:"size",offset:0,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"size",mangledName:"size",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"tone",offset:16,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"tone",mangledName:"tone",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"mix",offset:32,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"mix",mangledName:"mix",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"ramp",offset:48,align:16,size:80,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},layout:{name:"ramp",mangledName:"ramp",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:5,countExpression:"5"},align:16,size:80,stride:16,element:{name:"ramp[]",mangledName:"ramp[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}},{name:"mat",offset:128,align:16,size:48,type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:3,countExpression:"3"},layout:{name:"mat",mangledName:"mat",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},count:3,countExpression:"3"},align:16,size:48,stride:16,element:{name:"mat[]",mangledName:"mat[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!1}},{name:"accent",offset:176,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"accent",mangledName:"accent",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}},{name:"more",offset:192,align:16,size:16,type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},layout:{name:"more",mangledName:"more",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16}}]}]},sourceChecksum:"fnv1a64-utf16le-v1:55c0ed5d18f818b1",producer:"@vgpu/wgsl/prepare-v2"},gauge:{version:2,wgsl:`@group(0) @binding(0) var sharp: texture_2d<f32>;
@group(0) @binding(1) var haze: texture_2d<f32>;
@group(0) @binding(2) var linear: sampler;
@group(0) @binding(3) var<storage, read_write> cells: array<vec4f>;
@compute @workgroup_size(8, 8) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let n = textureDimensions(sharp);
  if (id.x >= n.x || id.y >= n.y) { return; }
  let c = textureLoad(sharp, vec2i(id.xy), 0);
  let veil = textureSampleLevel(haze, linear, (vec2f(id.xy) + 0.5) / vec2f(n), 0.0).r;
  cells[id.y * n.x + id.x] = vec4f(c.r, 0.0, min(1.0, pow(10.0, -c.r) + veil), 0.0);
}
@compute @workgroup_size(8, 8) fn cs_depth(@builtin(global_invocation_id) id: vec3u) {
  let n = textureDimensions(sharp);
  if (id.x >= n.x || id.y >= n.y) { return; }
  cells[id.y * n.x + id.x] = textureLoad(sharp, vec2i(id.xy), 0);
}
`,reflection:{bindings:[{group:0,binding:0,name:"sharp",mangledName:"sharp",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:1,name:"haze",mangledName:"haze",type:{kind:"texture",textureKind:"texture_2d",dimension:"2d",sampleType:{kind:"scalar",name:"f32"}},kind:"texture",bindingLayout:{kind:"texture",texture:{sampleType:"unfilterable-float",viewDimension:"2d",multisampled:!1}}},{group:0,binding:2,name:"linear",mangledName:"linear",type:{kind:"sampler",comparison:!1},kind:"sampler",bindingLayout:{kind:"sampler",sampler:{type:"filtering"}}},{group:0,binding:3,name:"cells",mangledName:"cells",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},kind:"buffer",addressSpace:"storage",access:"read_write",layout:{name:"cells",mangledName:"cells",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"cells[]",mangledName:"cells[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0},bindingLayout:{kind:"buffer",buffer:{type:"storage",hasDynamicOffset:!1}}}],entryPoints:[{name:"cs_main",mangledName:"cs_main",stage:"compute",workgroupSize:[8,8,1],bindings:[{group:0,binding:0},{group:0,binding:1},{group:0,binding:2},{group:0,binding:3}],samplingPairs:[{texture:{group:0,binding:1},sampler:{group:0,binding:2},mode:"filtering"}]},{name:"cs_depth",mangledName:"cs_depth",stage:"compute",workgroupSize:[8,8,1],bindings:[{group:0,binding:0},{group:0,binding:3}],samplingPairs:[]}],overrides:[],featuresRequired:[],aliases:[],structs:[],hostShareableLayouts:[{name:"cells",mangledName:"cells",layoutMode:"wgsl-host-shareable-v1",type:{kind:"array",element:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}}},align:16,stride:16,element:{name:"cells[]",mangledName:"cells[]",layoutMode:"wgsl-host-shareable-v1",type:{kind:"vector",width:4,element:{kind:"scalar",name:"f32"}},align:16,size:16},runtimeSized:!0}]},sourceChecksum:"fnv1a64-utf16le-v1:c03b4511dcf5336e",producer:"@vgpu/wgsl/prepare-v2"}};var Bn=4,je=64,um=8192,gl={film:4,depth:8},Ot=512,Pn=96,Lt={color:{src:"one",dst:"one"},alpha:{src:"one",dst:"one"}},hl=[-.52,-.7,-.44];async function vl(){try{if(!globalThis.navigator?.gpu)return null;let n=await navigator.gpu.requestAdapter({powerPreference:"high-performance"});if(!n||n.info?.isFallbackAdapter)return null;let e=n.limits;return e.maxStorageBuffersPerShaderStage<6||(e.maxStorageBuffersInVertexStage??4)<2?null:n}catch{return null}}function pm(n,e){let t=n.sdf.resolution,a=n.sdf.data,[,,r,i]=n.sdf.box,s=n.kind===1||n.kind===3?1:-1,o=n.kind<3?e:0,l=new Float32Array(43680),c=128,d=new Float32Array(c*c).fill(-1e9),p=new Float32Array(c*c).fill(1e9);for(let m=0;m<t;m++)for(let f=0;f<t;f++){let v=m*t+f,S=a[v]*s,E=S;if(o){let k=f?a[v]-a[v-1]:0,_=f<t-1?a[v+1]-a[v]:0,L=m?a[v]-a[v-t]:0,I=m<t-1?a[v+t]-a[v]:0;E=S-o*Math.hypot(1,Math.max(Math.abs(k),Math.abs(_))*t/r,Math.max(Math.abs(L),Math.abs(I))*t/i)}let T=Math.max(0,Math.floor((f-1.5)/t*c)),$=Math.min(c-1,Math.floor((f+2.5)/t*c)),P=Math.max(0,Math.floor((m-1.5)/t*c)),y=Math.min(c-1,Math.floor((m+2.5)/t*c));for(let k=P;k<=y;k++)for(let _=T;_<=$;_++){let L=k*c+_;S>d[L]&&(d[L]=S),E<p[L]&&(p[L]=E)}}for(let m=c;m>=4;m/=2){let f=(m*m-16)/3;for(let T=0;T<m;T++)for(let $=0;$<m;$++){let P=-1e9,y=1e9;for(let k=Math.max(0,T-1);k<=Math.min(m-1,T+1);k++)for(let _=Math.max(0,$-1);_<=Math.min(m-1,$+1);_++){let L=k*m+_;d[L]>P&&(P=d[L]),p[L]<y&&(y=p[L])}l[f+T*m+$]=P,l[21840+f+T*m+$]=y}let v=m/2,S=new Float32Array(v*v),E=new Float32Array(v*v);for(let T=0;T<v;T++)for(let $=0;$<v;$++){let P=2*T*m+2*$;S[T*v+$]=Math.max(d[P],d[P+1],d[P+m],d[P+m+1]),E[T*v+$]=Math.min(p[P],p[P+1],p[P+m],p[P+m+1])}d=S,p=E}return l}function ym(n,e,t=9e4){let a=n.instances,r=n.count,i=new Float64Array(r),s=0;for(let m=0;m<r;m++){let f=m*20,v=a[f],S=a[f+12],E=0;if(v===0)E=4/3*Math.PI*a[f+7]**3;else if(v===1)E=Math.PI*(S*S-a[f+13]**2)*Math.hypot(a[f+8]-a[f+4],a[f+9]-a[f+5],a[f+10]-a[f+6]);else if(v===2)E=Math.PI*(S*S-a[f+13]**2)*2*a[f+14];else if(v===3)E=8*a[f+16]*a[f+17]*a[f+18];else if(v===5){let T=a[f+13],$=a[f+16],P=a[f+17];E=a[f+15]*2*a[f+14]*(S*S+S*T+T*T-$*$-$*P-P*P)/3}else E=Math.PI*S*S*(a[f+13]+a[f+14])*.5;i[m]=Math.max(E,1e-9),s+=Math.sqrt(i[m])}let o=Float64Array.from(i,m=>1+Math.round(t*Math.sqrt(m)/Math.max(s,1e-9))),l=new Float32Array(Math.max(1,o.reduce((m,f)=>m+f,0))*8),c=9,d=0,p=()=>(c=Math.imul(c,1664525)+1013904223>>>0,c/4294967296);for(let m=0;m<r;m++){let f=m*20,v=a[f],S=a[f+1],E=a[f+11]%1,T=S*i[m]/o[m],$=a[f+12],P=[a[f+4],a[f+5],a[f+6]],y=[a[f+8],a[f+9],a[f+10]],k=y,_=a[f+14],L=P,I=null,O=null;if(v===1){let F=[y[0]-P[0],y[1]-P[1],y[2]-P[2]],X=Math.hypot(...F)||1;k=F.map(B=>B/X),_=X/2,L=[0,1,2].map(B=>(y[B]+P[B])/2)}else v===4&&(_=(a[f+13]+a[f+14])/4);if(v===5&&(I=e.beamArcDir(k,0),O=e.beamArcDir(k,Math.PI/2)),v===1||v===2||v===4){let F=Math.abs(k[2])<.9?[k[1],-k[0],0]:[0,k[2],-k[1]],X=Math.hypot(...F)||1;I=F.map(B=>B/X),O=[k[1]*I[2]-k[2]*I[1],k[2]*I[0]-k[0]*I[2],k[0]*I[1]-k[1]*I[0]]}let W=[a[f+12],a[f+13],a[f+14]],C=v===3?[y[1]*W[2]-y[2]*W[1],y[2]*W[0]-y[0]*W[2],y[0]*W[1]-y[1]*W[0]]:null;for(let F=0;F<o[m];F++){let X,B,ie;if(v===0){let H=2*p()-1,K=p()*6.283185,J=a[f+7]*Math.cbrt(p()),ee=Math.sqrt(1-H*H);X=P[0]+J*ee*Math.cos(K),B=P[1]+J*ee*Math.sin(K),ie=P[2]+J*H}else if(v===3){let H=(2*p()-1)*a[f+16],K=(2*p()-1)*a[f+17],J=(2*p()-1)*a[f+18];X=P[0]+y[0]*H+W[0]*K+C[0]*J,B=P[1]+y[1]*H+W[1]*K+C[1]*J,ie=P[2]+y[2]*H+W[2]*K+C[2]*J}else if(v===5){let H=p(),K=$+(a[f+13]-$)*H,J=a[f+16]+(a[f+17]-a[f+16])*H,ee=Math.sqrt(J*J+p()*(K*K-J*J)),ye=a[f+7]+(2*p()-1)*a[f+15],fe=(2*H-1)*_,me=ee*Math.cos(ye),he=ee*Math.sin(ye);X=P[0]+k[0]*fe+I[0]*me+O[0]*he,B=P[1]+k[1]*fe+I[1]*me+O[1]*he,ie=P[2]+k[2]*fe+I[2]*me+O[2]*he}else{let H=v===4?0:a[f+13],K=Math.sqrt(H*H+p()*($*$-H*H)),J=p()*6.283185,ee=(2*p()-1)*_,ye=K*Math.cos(J),fe=K*Math.sin(J);X=L[0]+k[0]*ee+I[0]*ye+O[0]*fe,B=L[1]+k[1]*ee+I[1]*ye+O[1]*fe,ie=L[2]+k[2]*ee+I[2]*ye+O[2]*fe}l[d++]=X,l[d++]=B,l[d++]=ie,l[d++]=a[f+2],l[d++]=T*E,l[d++]=T*(1-E),d+=2}}return l}function gm(n,e,t,{beamFold:a,beamTilt:r}){let i=(y,k)=>y[0]*k[0]+y[1]*k[1]+y[2]*k[2],s=(y,k)=>[y[1]*k[2]-y[2]*k[1],y[2]*k[0]-y[0]*k[2],y[0]*k[1]-y[1]*k[0]],o=(y,k,_)=>[y[0]+k[0]*_,y[1]+k[1]*_,y[2]+k[2]*_],l=(y,k)=>[y[0]-k[0],y[1]-k[1],y[2]-k[2]],c=new Array(t),d=y=>{if(c[y])return c[y];let k=(e+y)*20,_=O=>[n[k+O],n[k+O+1],n[k+O+2]],L=_(8),I=_(12);return c[y]={i:k,c:_(4),axes:[L,I,s(L,I)],half:_(16),run:-1,ends:[null,null]}},p=(y,k,_=.03)=>Math.abs(y-k)<=_*Math.max(y,k),m=(y,k,_)=>{let L=l(k.c,y.c),I=Math.hypot(...L);if(I<1e-6||I>(Math.hypot(...y.half)+Math.hypot(...k.half))*1.05)return!1;for(let O=0;O<3;O++){if(y.run>=0&&y.run!==O)continue;let W=i(L,y.axes[O]),C=W>0?1:0,F=y.half[O];if(y.ends[C]||Math.abs(W)<F*.5||F<1.01*Math.min(y.half[(O+1)%3],y.half[(O+2)%3]))continue;let X=y.axes[O],B=C?F:-F,ie=3.5*Math.max(y.half[(O+1)%3],y.half[(O+2)%3]),H=null;for(let K=0;K<3;K++){if(k.run>=0&&k.run!==K)continue;let J=k.axes[K],ee=i(J,X)*(C?1:-1);if(Math.abs(ee)>.9999995===_)continue;let fe=ee>0?0:1,me=k.half[K],he=fe?me:-me,g=L[0]+J[0]*he-X[0]*B,x=L[1]+J[1]*he-X[1]*B,N=L[2]+J[2]*he-X[2]*B;if(g*g+x*x+N*N>ie*ie&&(_||g*g+x*x+N*N>4*F*F)||Math.abs(ee)<.55||k.ends[fe]||me<1.01*Math.min(k.half[(K+1)%3],k.half[(K+2)%3]))continue;H??=X.map(j=>C?j:-j);let D=J.map(j=>ee>0?j:-j),de=s(H,D),ne=Math.hypot(...de),ve=[(O+1)%3,(O+2)%3],We=[(K+1)%3,(K+2)%3],Oe=0,He=1/0,fn=0;if(_){let j=de.map(q=>q/ne),ue=ve.find(q=>Math.abs(i(y.axes[q],j))>.998),re=We.find(q=>Math.abs(i(k.axes[q],j))>.998);if(ue===void 0||re===void 0||!p(y.half[ue],k.half[re],.3))continue;let Ze=ve.find(q=>q!==ue),en=We.find(q=>q!==re);if(!p(y.half[Ze],k.half[en]))continue;Oe=y.half[Ze],He=Math.min(y.half[ue],Oe),fn=.25*Math.min(y.half[ue],k.half[re])}else{let j=ve[0],ue=We.find(re=>Math.abs(i(k.axes[re],y.axes[j]))>.998);if(ue===void 0||!p(y.half[j],k.half[ue])||!p(y.half[ve[1]],k.half[We.find(re=>re!==ue)]))continue;Oe=He=Math.min(y.half[ve[0]],y.half[ve[1]]),fn=He*.15}let Ce,Ke;if(_){let j=i(H,D),ue=i(L,H),re=i(L,D),Ze=1-j*j;Ce=(ue-j*re)/Ze,Ke=(j*ue-re)/Ze}else{let j=i(L,H);Ce=(F+j-me)/2,Ke=Ce-j}let mn=o(y.c,H,Ce),Ye=o(k.c,D,Ke);if(Math.hypot(...l(mn,Ye))>fn+1e-5)continue;let ae=F-Ce,Fe=me+Ke,Ie=_?Oe*1.7:Math.min(F,me)*.9,Vn=_?-Oe*Math.min(1,ne)*.6-He*.05:-He*.05;if(ae>Ie||Fe>Ie||ae<Vn||Fe<Vn||Ce<F*.2||Ke>-me*.2)continue;let An=a(H,D),jn=mn.map((j,ue)=>(j+Ye[ue])/2),st=(j,ue)=>{let re=j.axes[ue],Ze=i(An,re)>0?An:An.map(en=>-en);return r(Ze,re,j.axes[(ue+1)%3])},ot=st(y,O),hn=st(k,K);if(!(!ot||!hn))return y.run=O,y.ends[C]={at:jn,tilt:ot},k.run=K,k.ends[fe]={at:jn,tilt:hn},!0}}return!1},f=y=>{let k=(e+y)*20;return n[k+1]>0&&n[k+19]<=.001&&n[k+7]===0&&n[k+15]===0},v=new Float32Array(t*6),S=new Int32Array(t),E=new Map;for(let y=0,k=-1;y<t;y++){let _=(e+y)*20,L=n[_+16],I=n[_+17],O=n[_+18],W=Math.min(L,I,O),C=y*6;if(f(y)){if(k>=0&&n[k+2]===n[_+2]&&n[k+1]===n[_+1]&&n[k+11]===n[_+11])S[y]=S[k/20-e];else{let F=`${n[_+2]} ${n[_+1]} ${n[_+11]}`;E.has(F)||E.set(F,E.size+1),S[y]=E.get(F)}k=_}v[C]=n[_+4],v[C+1]=n[_+5],v[C+2]=n[_+6],v[C+3]=Math.sqrt(L*L+I*I+O*O)*1.05,v[C+4]=W,v[C+5]=L+I+O-W-Math.max(L,I,O)}let T=0,$=new Int32Array(4096),P=0;for(let y=0;y<t;y++){if(!S[y])continue;let k=y*6,_=v[k],L=v[k+1],I=v[k+2],O=v[k+3],W=v[k+4],C=v[k+5];for(let F=y+1,X=Math.min(t,y+97);F<X;F++){if(S[F]!==S[y])continue;let B=F*6,ie=v[B]-_,H=v[B+1]-L,K=v[B+2]-I,J=O+v[B+3];if(ie*ie+H*H+K*K>J*J)continue;let ee=v[B+4]/W,ye=v[B+5]/C;if(!(ee<.69||ee>1.45||(ee<.96||ee>1.04)&&(ye<.96||ye>1.04)&&Math.abs(v[B+4]-C)>.04*C&&Math.abs(v[B+5]-W)>.04*W)){if(P+2>$.length){let fe=new Int32Array($.length*2);fe.set($),$=fe}$[P++]=y,$[P++]=F}}}for(let y of[!0,!1])for(let k=0;k<P;k+=2){let _=d($[k]);!(_.ends[0]&&_.ends[1])&&m(_,d($[k+1]),y)&&T++}for(let y of c){if(!y||y.run<0)continue;let k=y.run,_=y.axes[k],L=y.axes[(k+1)%3],I=[y.half[k],y.half[(k+1)%3],y.half[(k+2)%3]],[O,W]=y.ends,C=O?i(l(O.at,y.c),_):-I[0],F=W?i(l(W.at,y.c),_):I[0],X=O&&W?(C+F)/2:W?(F+C+I[2])/2:(C+F-I[2])/2,B=O&&W?(F-C)/2+I[2]:(F-C+I[2])/2,ie=o(y.c,_,X);n.set([ie[0],ie[1],ie[2],O?O.tilt:0,_[0],_[1],_[2]],y.i+4),n.set([L[0],L[1],L[2],W?W.tilt:0,B,I[1],I[2]],y.i+12)}return T}function hm(n,e,t,{beamFold:a}){let r=new Map,i=(c,d)=>Math.round(c/(d*.3)),s=(c,d)=>[n[c+d],n[c+d+1],n[c+d+2]],o=(c,d)=>{let p=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],m=Math.hypot(...p);return m>1e-6?[p[0]/m,p[1]/m,p[2]/m]:null};for(let c=0;c<t;c++){let d=(e+c)*20,p=n[d+12];if(!(!(n[d+1]>0)||!(p>0)))for(let m of[!1,!0]){if(m?n[d+19]>.5:n[d+7]||n[d+14]||n[d+15])continue;let f=s(d,m?8:4),v=`${n[d+2]} ${n[d+1]} ${p} ${n[d+13]} ${i(f[0],p)},${i(f[1],p)},${i(f[2],p)}`,S=r.get(v);S?S.push([d,m,f]):r.set(v,[[d,m,f]])}}let l=0;for(let c of r.values()){if(c.length!==2||c[0][0]===c[1][0])continue;let d=c.map(([m,f])=>s(m,f?4:8)),p=c.map(([,,m],f)=>o(m,d[f]));!p[0]||!p[1]||p[0][0]*p[1][0]+p[0][1]*p[1][1]+p[0][2]*p[1][2]>.3||Math.hypot(...[0,1,2].map(m=>c[0][2][m]-c[1][2][m]))>c.map(([m])=>n[m+12])[0]*.2||(c.forEach(([m,f,v],S)=>{let E=d[1-S];if(f)n[m+16]=E[0],n[m+17]=E[1],n[m+18]=E[2],n[m+19]=1;else{let T=a(o(E,v),p[S]);n[m+7]=T[0],n[m+14]=T[1],n[m+15]=T[2]}}),l++)}return l}function vm({instances:n,count:e,bounds:t},a){let r=Math.max(1e-6,...[0,1,2].map(f=>t.max[f]-t.min[f])),i=new Uint8Array(e).fill(1),s=[0,0,0,0,0,0];for(let f=0;f<e;f++){let v=f*20,S=n[v];if(S===5){let E=Math.max(n[v+12],n[v+13]),T=Math.min(Math.PI,n[v+15]),$=n[v+15]>3.1415;if(E>r*.006){let P=Math.max(2*n[v+14],E-Math.min(n[v+16],n[v+17]),r*.0016),y=Math.round(Math.min(40,Math.PI*.75*Math.sqrt(E/P))*T/Math.PI);y>($?2:1)&&(i[f]=y)}!$&&T>1.57&&i[f]<2&&(i[f]=2)}s[S]+=i[f]}let o=new Float32Array(Math.max(1,s.reduce((f,v)=>f+v,0))*20),l=[],c=[],d=0;for(let f=0;f<6;f++)c.push(d),s[f]&&l.push({type:f,first:d,count:s[f]}),d+=s[f];for(let f=0;f<e;f++){let v=f*20,S=i[f],E=n.subarray(v,v+20);for(let T=0;T<S;T++){let $=c[n[v]]++*20;if(o.set(E,$),S===1)continue;let P=E[15]>3.1415,y=P?Math.PI:E[15],k=y/S;o[$+7]=E[7]-y+(2*T+1)*k,o[$+15]=k,o[$+18]=(P||T<S-1?1:0)+(P||T>0?2:0),o[$+19]=P?T?2:1:0}}let p=l.find(f=>f.type===3);p&&gm(o,p.first,p.count,a);let m=l.find(f=>f.type===1);return m&&hm(o,m.first,m.count,a),{sorted:o,runs:l}}function km(n,e,t){let a=[.199,.176,.121,.065,.027,.009,.002],r=new Float32Array(n.length),i=new Float32Array(n.length),s=(o,l,c,d,p,m)=>{for(let f=0;f<d;f++)for(let v=0;v<c;v++)for(let S of[0,2]){let E=$=>o[(f*m+Math.max(0,Math.min(c-1,$))*p)*4+S],T=E(v)*a[0];for(let $=1;$<7;$++)T+=(E(v+$)+E(v-$))*a[$];l[(f*m+v*p)*4+S]=T}};return s(n,r,e,t,1,e),s(r,i,t,e,e,1),i}var bm=(n,e)=>n.length===e.length&&n.every((t,a)=>t.length===e[a].length&&t.every((r,i)=>r[0]===e[a][i][0]&&r[1]===e[a][i][1]));function xm(n,e){let[,,t,a]=n.sdf.box,r=n.thin?1024:Math.max(t,a)>e*.3?512:256,i=[1/0,1/0],s=[-1/0,-1/0];for(let d of n.sdf.loops)for(let p of d)for(let m of[0,1])p[m]<i[m]&&(i[m]=p[m]),p[m]>s[m]&&(s[m]=p[m]);let o=[s[0]-i[0],s[1]-i[1]],l=Math.min(n.sdf.pad,Math.max(...o)*.02+.06+2*Math.max(t,a)/r),c=[i[0]-l,i[1]-l,o[0]+2*l,o[1]+2*l];n.sdf.box=c,n.sdf.resolution=Math.min(r,Math.max(32,Math.ceil(r*Math.max(c[2]/t,c[3]/a)/16)*16))}function kl(n,e){let{sorted:t,runs:a}=vm(n,e),r=y=>y.faces.length===1&&!(y.wall>0)&&!y.faces[0].kind&&y.faces[0].plane<3,i=y=>y.faces.some(k=>k.kind&&k.kind<5),s=n.hulls.filter(i),o=[...n.hulls.filter(r),...n.hulls.filter(y=>!r(y)&&!i(y)),...s],l=Math.max(...[0,1,2].map(y=>n.bounds.max[y]-n.bounds.min[y])),c=[],d=[],p=[],m=[],f=[],v=[],S=new Map,E=0,T=0;for(let y of o)for(let k of y.inner?[...y.faces,y.inner]:y.faces)k.kind&&(k.fine={box:k.sdf.box,resolution:Ot},k.slot=E,E+=Ot**2,c.push(k));for(let y of o)for(let k of y.faces)if(!k.kind){k.sdf.traced||xm(k,l);let _=`${k.sdf.resolution} ${k.sdf.box}`,L=S.get(_)?.find(I=>bm(I.sdf.loops,k.sdf.loops));L?(k.slot=L.slot,k.twin=L):(k.slot=E,E+=k.sdf.resolution**2,S.set(_,[...S.get(_)??[],k])),d.push(k)}for(let y of o)for(let k of y.faces)if(k.kind&&k.kind<5){let _=pm(k,y.wall);p.push({at:E,data:_}),k.towerAt=E,E+=_.length}let $=new Float32Array(c.reduce((y,k)=>y+k.sdf.resolution**2,0));for(let y of c)$.set(y.sdf.data,T),m.push({from_:T,n:y.sdf.resolution,at:y.slot,m:Ot}),T+=y.sdf.resolution**2;for(let y of d){if(y.twin)continue;let k=f.length/4;for(let _ of y.sdf.loops)_.forEach((L,I)=>{let O=_[(I+1)%_.length];f.push(L[0],L[1],O[0],O[1])});v.push({box:y.sdf.box,first:k,count:f.length/4-k,at:y.slot,n:y.sdf.resolution})}let P=new Float32Array(Math.max(1,o.length)*56);return o.forEach((y,k)=>{let _=e.beamOpens(y),L=_.length||y.faces.some(C=>C.cap)?-1:-2,I=k*56,O=y.min.map((C,F)=>Math.max(C,y.tight.min[F]-.02*(y.tight.max[F]-y.tight.min[F])-.05)),W=y.max.map((C,F)=>Math.min(C,y.tight.max[F]+.02*(y.tight.max[F]-y.tight.min[F])+.05));P.set([...O,y.inner?.wall??y.wall,...W,y.fillet,y.mu,e.beamBlend(y.photo,y.base),y.part,y.faces.length,..._[0]??[L,0,0,0],..._[1]??[-1,0,0,0]],I),_[0]?.[0]<0&&(P[I+12]=-1),y.faces.forEach((C,F)=>P.set([...C.sdf.box,C.centre,C.kind===5?C.half*1.0005+.01:C.half,C.plane,C.trim?6:C.kind??0,C.slot,(C.fine??C.sdf).resolution,!F&&y.inner?y.inner.slot:C.towerAt??0,C.kind===5?y.wall>0&&F===0&&y.faces.every((X,B)=>!B||X.trim)&&_.length===0?3:2:C.thin?1:0],I+20+F*12))}),{sorted:t,runs:a,motes:ym(n,e),scans:s.length,plain:o.length-s.length,flats:n.hulls.filter(r).length,total:o.length,size32:E,outlines:d,towers:p,rough:$,finer:m,edges:new Float32Array(f),traces:v,packed:P}}async function wm(n,e,t,a){let r=await vl();if(!r)throw new Error("no WebGPU");let i=["float32-blendable"].filter(h=>r.features.has(h)),s=r.limits.maxColorAttachmentBytesPerSample>=40,o=i.includes("float32-blendable")&&s?"rgba32float":"rgba16float",l=Math.min(r.limits.maxStorageBufferBindingSize,1<<30),c=Math.min(r.limits.maxBufferSize,1<<30),d=await yl({powerPreference:"high-performance",requiredFeatures:i,requiredLimits:{maxStorageBufferBindingSize:l,maxBufferSize:c,...o==="rgba32float"?{maxColorAttachmentBytesPerSample:40}:{}}}),p=[];d.onError(h=>{p.push(h),console.error("x-ray gpu:",h.code??"",h.where??"",h.message??h,h.cause?.message??"",JSON.stringify(h.detail??{}))});let m=ri(d,{minFilter:"linear",magFilter:"linear",addressModeU:"clamp-to-edge",addressModeV:"clamp-to-edge",addressModeW:"clamp-to-edge"}),f=Object.assign({},a.BEAM_TUNE,{samples:96},t.tune??{}),{sorted:v,runs:S,motes:E,scans:T,plain:$,flats:P,total:y,size32:k,outlines:_,towers:L,rough:I,finer:O,edges:W,traces:C,packed:F}=e.ready??kl(e,a),X=Ve(d,v.byteLength,"read");X.write(v);let B=Ve(d,Math.max(16,k*4),"read-write");for(let h of L)B.write(h.data,h.at*4);if(O.length){let h=Ve(d,I.byteLength,"read");h.write(I);let u=Ae(d,Q.finer,{label:"finer",set:{rough:h,fields:B}});$n(d,A=>A.computePass(M=>{for(let b of O)u.set({job:b}),M.dispatch(u,Ot/16,Ot/16)}))}let ie=null,H=_.filter(h=>!h.sdf.traced);for(let h of H)h.sdf.waiting=!0;let K=()=>ie??=(async()=>{if(!H.length)return!1;let h=H.filter(b=>!b.twin),u=Ve(d,h.length*Pn**2*4,"read-write"),A=Ae(d,Q.finer,{label:"hand",set:{rough:B,fields:u}});$n(d,b=>b.computePass(G=>h.forEach((V,ze)=>{A.set({job:{from_:V.slot,n:V.sdf.resolution,at:ze*Pn**2,m:Pn}}),G.dispatch(A,Pn/16,Pn/16)})));let M=new Float32Array(await u.read());u.destroy?.(),A.dispose?.(),h.forEach((b,G)=>Object.assign(b.sdf,{data:M.subarray(G*Pn**2,(G+1)*Pn**2),resolution:Pn,waiting:!1}));for(let b of H)b.twin&&Object.assign(b.sdf,{data:b.twin.sdf.data,resolution:b.twin.sdf.resolution,waiting:!1});return!0})().catch(()=>!1);if(C.length){let h=Ve(d,W.byteLength,"read");h.write(W);let u=Ae(d,Q.trace,{label:"trace",set:{edges:h,fields:B}});$n(d,A=>A.computePass(M=>{for(let b of C)u.set({job:b}),M.dispatch(u,Math.ceil(b.n/16),Math.ceil(b.n/16))}))}let J=Ve(d,F.byteLength,"read");J.write(F);let ee=Ve(d,E.byteLength,"read");ee.write(E);let ye=Ve(d,je**3*8,"read-write"),fe=h=>Va(d,{kind:"3d",size:[je,je,je],format:"rgba16float",usage:["storage_binding","texture_binding"],label:h}),me=fe("mass"),he=fe("lit"),g=(h,u,A={})=>S.map(M=>({d:Ua(d,{label:`${h}-${M.type}`,shader:u,vertices:6,instances:M.count,firstInstance:M.first,blend:Lt,depth:!1,constants:{TYPE:M.type},set:{solids:X,...A}})})),x=(h,u,A,M,b,G={})=>M?[{d:Ua(d,{label:h,shader:u,vertices:6,instances:M,firstInstance:A,blend:Lt,depth:!1,...b?{constants:b}:{},set:{hulls:J,fields:B,...G}})}]:[],N=(h,u,A,M)=>[!1,!0].flatMap(b=>x(b?`${h}-fine`:h,u,$,T,{...A,RELIEF:b},M).map(G=>({...G,fine:b}))),D=[...g("part",Q.partFilm),...x("plates",Q.shellFilm,0,P,{PRISM:!0,LIST:!1}),...x("shells",Q.shellFilm,P,$-P,{PRISM:!1,LIST:!1}),...N("scans",Q.shellFilm,{PRISM:!1,LIST:!1})],de=[...g("part-slabs",Q.partSlabs),...x("shell-slabs",Q.shellSlabs,0,$),...N("scan-slabs",Q.shellSlabs,{})],ne=[...g("part-shade",Q.partShade,{lit:he,linear:m}),...x("shell-shade",Q.shellShade,0,$,null,{lit:he,linear:m}),...N("scan-shade",Q.shellShade,{},{lit:he,linear:m})],ve=Ae(d,Q.splat,{label:"clear",entry:"cs_clear",set:{cells:ye}}),We=Ae(d,Q.splat,{label:"motes",entry:"cs_motes",set:{cells:ye,motes:ee}}),Oe=Ae(d,Q.splat,{label:"shell-motes",entry:"cs_shells",set:{cells:ye,hulls:J,fields:B}}),He=Ae(d,Q.settle,{label:"settle",set:{cells:ye,out:me}}),fn=Ae(d,Q.march,{label:"march",set:{mass:me,linear:m,out:he}}),Ce=Qe(d,Q.expose,{label:"expose",blend:Lt}),Ke=Qe(d,Q.stack,{label:"stack",blend:Lt}),mn=Qe(d,Q.glow,{label:"glow",blend:Lt}),Ye=Le(d,{size:[1,1],format:"r16float"}),ae=Qe(d,Q.read,{label:"read"}),Fe=Qe(d,Q.mean,{label:"mean"}),Ie=Qe(d,Q.spread,{label:"spread",set:{linear:m}}),Vn=Qe(d,Q.blur,{label:"blur",set:{linear:m}}),An=Qe(d,Q.film,{label:"film",entry:{fragment:"fs_film"},set:{linear:m}}),jn=Qe(d,Q.film,{label:"depth",entry:{fragment:"fs_depth"},set:{linear:m}}),st=Ae(d,Q.gauge,{label:"gauge",entry:"cs_main",set:{linear:m}}),ot=Ae(d,Q.gauge,{label:"gauge-depth",entry:"cs_depth"}),hn=Zr(d,n,{autoResize:!1,dpr:1,size:[Math.max(1,n.width),Math.max(1,n.height)],alphaMode:"opaque"}),j="rgba16float",ue=(h,u)=>{let A=b=>[Math.max(1,Math.round(h/b)),Math.max(1,Math.round(u/b))],M=[Math.max(8,Math.round(h/Math.max(h,u)*112)),Math.max(8,Math.round(u/Math.max(h,u)*112))];return{w:h,h:u,vw:h,vh:u,hazeSize:M,dens:Le(d,{size:[h,u],colors:[{format:o},{format:o},{format:j}]}),sum:Le(d,{size:[h,u],format:o}),s:Le(d,{size:[h,u],format:j}),n0:Le(d,{size:A(4),format:j}),n1:Le(d,{size:A(4),format:j}),f0:Le(d,{size:A(16),format:j}),f1:Le(d,{size:A(16),format:j}),tally:Ve(d,M[0]*M[1]*8,"read-write"),haze:Va(d,{kind:"2d",size:M,format:j,usage:["storage_binding","texture_binding"],label:"haze"}),scatter:Ae(d,Q.scatter,{label:"scatter",entry:"cs_main",set:{mass:me,lit:he,linear:m}}),show:Ae(d,Q.scatter,{label:"haze",entry:"cs_show"}),slabs:null,shade:null,glow:null,count:0,puffs:0,glows:0}},re=(h,u,A)=>({target:u,...A===void 0?{}:{clear:A},...h.vw===h.w&&h.vh===h.h?{}:{viewport:{width:u.size[0]*h.vw/h.w,height:u.size[1]*h.vh/h.h}}}),Ze=h=>{h.slabs??=Le(d,{size:[h.w,h.h],colors:[{format:j},{format:j},{format:j},{format:j}]}),h.shade??=Le(d,{size:[h.w,h.h],colors:[{format:j},{format:j}]})},en=h=>{if(h){for(let u of[h.dens,h.sum,h.s,h.n0,h.n1,h.f0,h.f1,h.slabs,h.shade,h.glow])u?.destroy?.();h.tally.destroy?.(),h.haze.destroy?.(),h.scatter.dispose(),h.show.dispose()}},q=null,nn=null,tn={w:0,h:0},U=null,Ni="",Mi=null;function bl(h,u){tn.w===h&&tn.h===u||(tn={w:h,h:u},n.width!==h&&(n.width=h),n.height!==u&&(n.height=u),hn.resize([h,u]),en(q),q=ue(h,u))}function xl(){en(q),en(nn),q=nn=null,tn={w:0,h:0}}let vn={lo:[0,0,0],cell:[1,1,1]};function ja(h){let u=e.bounds.min.slice(),A=e.bounds.max.slice();for(let M of Object.values(h.shifts??{}))for(let b=0;b<3;b++)M[b]<0?u[b]=Math.min(u[b],e.bounds.min[b]+M[b]):A[b]=Math.max(A[b],e.bounds.max[b]+M[b]);vn.cell=u.map((M,b)=>(A[b]-M)*1.04/je+1e-6),vn.lo=u.map((M,b)=>M-(A[b]-M)*.02)}function Wn(h,u,A,M,b){let{state:G,frame:V}=u,ze=G.scale*(h.vw/tn.w),se=G.offset[0]*(h.vw/tn.w),De=G.offset[1]*(h.vh/tn.h),ge=Math.min(.03*V.half,f.focus*(G.dpr??1)*V.reach/(G.scale*2.1*Math.max(.001,V.deep))),un=[];for(let Ge=0;Ge<Bn;Ge++){let we=A*Bn+Ge+1,Oi=M?0:Math.sqrt(a.beamHalton(we,2))*ge,Ci=a.beamHalton(we,3)*Math.PI*2;un.push([Math.cos(Ci)*Oi,Math.sin(Ci)*Oi,(a.beamHalton(we,5)-.5)*1.15,(a.beamHalton(we,7)-.5)*1.15])}let lt=a.beamBins(G.kv,!!G.flatSpectrum),Ri=lt.reduce((Ge,we)=>Ge+we[0]*we[2],0),Li=lt.reduce((Ge,we)=>Ge+we[1]*we[2],0),Za=(V.zLo+V.zHi)/2,er=V.rows,$l={r0:[...er[0],0],r1:[...er[1],0],r2:[...er[2],0],cone:[V.zs,V.zd,V.reach,V.mag],view:[ze,se,De,M?1:2],axis:[V.axis[0],V.axis[1],ge,(G.dpr??1)*h.vw/h.w],size:[h.vw,h.vh,Za-V.deep,Za+V.deep],cue:[G.cue??0,Za,2/Math.max(.001,V.zHi-V.zLo),M&&G.thin?2:Bn],look:[Ri,Li,1/Math.max(.05,(G.exposure?.window??2)*2.3),M?3:1.6],more:[2*f.thin,0,0,0],rays:un},Pl=Math.hypot(...hl);return b.scene=$l,b.parts=Array.from({length:160},(Ge,we)=>[V.parts[we*4],V.parts[we*4+1],V.parts[we*4+2],V.parts[we*4+3]]),b.grid={lo:[...vn.lo,0],cell:[...vn.cell,vn.cell[0]*vn.cell[1]*vn.cell[2]],energy:[Ri,Li,0,0],key:[...hl.map(Ge=>Ge/Pl),Math.max(...vn.cell)]},b.bins=lt.map((Ge,we)=>[...Ge,we?0:40*f.edge]),b}let Ct=(h,u)=>{for(let A of h)A.d.set(u)},Ft=h=>({sum:h.sum.color,count:[h.count,U?.glow?h.glows:0,U?.state.colours.mode==="riso"?1:0,0],glow:(h.glow??Ye).color});function Wa(h,u){let A=JSON.stringify(U.state.shifts??{})+U.frame.rows.flat().map(b=>b.toFixed(4)).join()+U.state.kv;if(A===Ni)return;let M=JSON.stringify(U.state.shifts??{});h.computePass(b=>{if(Mi!==M){Mi=M;let G=E.length/8;ve.set({grid:u.grid}),b.dispatch(ve,Math.ceil(je**3*2/256)),We.set({parts:u.parts,grid:u.grid}),b.dispatch(We,Math.ceil(G/256)),y&&(Oe.set({parts:u.parts,grid:u.grid}),b.dispatch(Oe,um/128,y)),He.set({}),b.dispatch(He,je/4,je/4,je/4)}fn.set({scene:u.scene,grid:u.grid}),b.dispatch(fn,je/4,je/4,je/4)}),Ni=A}function Ei(h,u,A,M){h.computePass(b=>{for(let G=0;G<M;G++)u.scatter.set({scene:A.scene,grid:A.grid,tally:u.tally,out:u.haze,turn:[u.puffs,f.scatter*a.SCATTER,0,0]}),b.dispatch(u.scatter,Math.ceil(u.hazeSize[0]/8),Math.ceil(u.hazeSize[1]/8)),u.puffs++;u.show.set({tally:u.tally,out:u.haze,turn:[u.puffs,f.scatter*a.SCATTER,0,0]}),b.dispatch(u.show,Math.ceil(u.hazeSize[0]/8),Math.ceil(u.hazeSize[1]/8))})}let $i=()=>Math.abs(U.frame.rows[2][2])<.94;function Pi(h,u,A,M){let b={},G=!M&&$i();for(let V=0;V<A;V++)Wn(u,U,u.count,M,b),Ct(D,{scene:b.scene,parts:b.parts}),h.pass(re(u,u.dens,[0,0,0,0]),ze=>{for(let se of D)(se.fine===void 0||se.fine===G)&&ze.draw(se.d)}),Ce.set({beam:{bins:b.bins},tp:u.dens.colors[0],tc:u.dens.colors[1],tk:u.dens.colors[2]}),h.pass(re(u,u.sum,u.count===0?[0,0,0,0]:!1),Ce),u.count++}function Ai(h,u,A,M){Ze(u);let b={},G=!M&&T<5&&$i();for(let V=0;V<A;V++)Wn(u,U,u.count,M,b),b.scene.rays=b.scene.rays.map(()=>b.scene.rays[u.count%Bn]),Ct(de,{scene:b.scene,parts:b.parts}),h.pass(re(u,u.slabs,[0,0,0,0]),ze=>{for(let se of de)(se.fine===void 0||se.fine===G)&&ze.draw(se.d)}),Ct(ne,{scene:b.scene,parts:b.parts,grid:b.grid,sa:u.slabs.colors[0],sb:u.slabs.colors[1],sc:u.slabs.colors[2],sd:u.slabs.colors[3]}),h.pass(re(u,u.shade,[0,0,0,0]),ze=>{for(let se of ne)(se.fine===void 0||se.fine===G)&&ze.draw(se.d)}),Ke.set({sa:u.slabs.colors[0],sb:u.slabs.colors[1],sc:u.slabs.colors[2],sd:u.slabs.colors[3],ta:u.shade.colors[0],tb:u.shade.colors[1],turn:[u.count,22*(U.state.dpr??1)*u.vw/u.w,U.state.colours.mode==="riso"?1:0,12*f.edge]}),h.pass(re(u,u.sum,u.count===0?[0,0,0,0]:!1),Ke),u.count++}function wl(h,u,A){u.glow??=Le(d,{size:[u.w,u.h],format:"r16float"});let M={},b=U.state.look==="depth",G=b?ne:D,V=b?u.shade:u.dens;for(let ze=0;ze<A;ze++)Wn(u,U,u.glows,!1,M),M.scene.more=[2*f.thin,1,0,0],b&&(M.scene.rays=M.scene.rays.map(()=>M.scene.rays[u.glows%Bn])),Ct(G,{scene:M.scene,parts:U.glow,...b?{grid:M.grid,sa:u.slabs.colors[0],sb:u.slabs.colors[1],sc:u.slabs.colors[2],sd:u.slabs.colors[3]}:{}}),h.pass({target:V,clear:[0,0,0,0]},se=>{for(let De of G)De.fine||se.draw(De.d)}),mn.set({beam:{bins:M.bins.map(se=>[se[0],se[1],se[2],b?1:0])},hot:V.colors[b?0:2]}),h.pass({target:u.glow,clear:u.glows===0?[0,0,0,0]:!1},mn),u.glows++}let qe=(h,u,A,M,b,G)=>{Vn.set({src:A.color,step:[b,G,M.size[0],M.size[1]]}),h.pass(re(u,M),Vn)};function zl(h,u,A){ae.set(Ft(u)),h.pass(re(u,u.s),ae),A&&(Ie.set({src:u.s.color,size:[u.w,u.h,u.n0.size[0],u.n0.size[1]]}),h.pass(re(u,u.n0),Ie),qe(h,u,u.n0,u.n1,1,0),qe(h,u,u.n1,u.n0,0,1),qe(h,u,u.n0,u.f0,1,0),qe(h,u,u.f0,u.f1,0,1),qe(h,u,u.f1,u.f0,1.6,0),qe(h,u,u.f0,u.f1,0,1.6))}function Sl(h,u,A=!0){let{state:M}=U,b=M.colours,G=ze=>[...ze,0],V={size:[u.w,u.h,M.dpr??1,f.seed],tone:[M.exposure?.window??2,M.exposure?.toe??2.6,f.sharpen,M.exposure?.gain??1],mix:[b.light?1:0,b.mode==="riso"?2:b.mode==="material"?1:0,f.grain,f.even],ramp:b.ramp.map(G),mat:b.mat.map(G),accent:G(b.accent),more:[f.thin,u.vw/u.w,u.vh/u.h,u.vw<u.w?1:0]};if(M.look==="depth"){Fe.set(Ft(u)),h.pass(re(u,u.s),Fe),qe(h,u,u.s,u.n1,1,0),qe(h,u,u.n1,u.n0,0,1),qe(h,u,u.n0,u.f0,1,0),qe(h,u,u.f0,u.f1,0,1),qe(h,u,u.f1,u.f0,1.6,0),qe(h,u,u.f0,u.f1,0,1.6),jn.set({film:V,sharp:u.s.color,near:u.n0.color,far:u.f1.color}),h.pass(hn,jn);return}zl(h,u,A),An.set({film:V,sharp:u.s.color,near:u.n0.color,far:u.f1.color,haze:u.haze}),h.pass(hn,An)}function Ha(h,u){let A=Ti()?1:0;$n(d,M=>{if(h>0){let b=Wn(q,U,q.count,u,{});Wa(M,b),U.state.look==="depth"?Ai(M,q,h,u):(q.puffs<160&&Ei(M,q,b,u?1:2),Pi(M,q,h,u))}A>0&&wl(M,q,A),Sl(M,q,h>0)})}let Ii=({moving:h,tint:u},{parts:A})=>h||!u?.length?null:Array.from({length:160},(M,b)=>[A[b*4],A[b*4+1],A[b*4+2],u.includes(e.parts[b])?1:0]),Ka=h=>{let u=a.beamFrame(e,h.moving?h:{...h,tint:null},tn,f);U={state:h,frame:u,glow:Ii(h,u)},ja(h)},Ya=()=>Math.ceil(f.samples/(U?.state.look==="depth"?2:Bn));function _l(h,u=1){if(!q)return;Ka(h);let A=h.moving?Math.min(1,h.ease??1):1;q.vw=Math.max(1,Math.round(q.w*A)),q.vh=Math.max(1,Math.round(q.h*A)),q.count=q.puffs=q.glows=0,Ha(u,!!h.moving)}function Nl(h){return!q?.count||!U||U.state.moving?!1:(U.state={...U.state,tint:h},U.glow=Ii(U.state,U.frame),q.glows=0,Ha(0,!1),!0)}let Ti=()=>!!U?.glow&&q.glows<(U.state.look==="depth"?gl.depth:gl.film),Xa=()=>!q||q.count>=Ya()&&!Ti();function Ml(h=1){return!U||Xa()?!1:(Ha(Math.min(h,Ya()-q.count),!1),!Xa())}async function El(h){if(!q)return null;let u=Math.max(1,Math.round(tn.w/4)),A=Math.max(1,Math.round(tn.h/4)),M=U;(!nn||nn.w!==u||nn.h!==A)&&(en(nn),nn=ue(u,A));let b=nn,G=Ve(d,u*A*16,"read-write");Ka(h),b.count=0,b.puffs=0,$n(d,ge=>{let un=Wn(b,U,0,!1,{});Wa(ge,un),Ei(ge,b,un,6),Pi(ge,b,4,!1),ae.set(Ft(b)),ge.pass(b.s,ae),st.set({sharp:b.s.color,haze:b.haze,cells:G}),ge.computePass(lt=>lt.dispatch(st,Math.ceil(u/8),Math.ceil(A/8)))}),U=M,U&&ja(U.state);let V=a.beamExposure(km(new Float32Array(await G.read()),u,A),f.bright,h.apart?3:5,0);if(h.look!=="depth")return G.destroy?.(),{...V,gain:1};if(await Qa,nn!==b)return G.destroy?.(),{...V,gain:1};let ze=U;Ka({...h,exposure:V}),b.count=0,$n(d,ge=>{Wa(ge,Wn(b,U,0,!1,{})),Ai(ge,b,4,!1),Fe.set(Ft(b)),ge.pass(b.s,Fe),ot.set({sharp:b.s.color,cells:G}),ge.computePass(un=>un.dispatch(ot,Math.ceil(u/8),Math.ceil(A/8)))}),U=ze,U&&ja(U.state);let se=new Float32Array(await G.read()),De=[];G.destroy?.();for(let ge=0;ge<se.length;ge+=4)se[ge+1]>.03&&De.push(se[ge]);return De.sort((ge,un)=>ge-un),{...V,gain:De.length<20?1:Math.min(5,Math.max(.6,Math.min(1.3/Math.max(.05,De[Math.floor(De.length*.96)]),.36/Math.max(.02,De[Math.floor(De.length*.5)]))))}}let Ja=[];q=ue(8,8),Ze(q);for(let h of D)Ja.push(h.d.compile(q.dens));Ja.push(Ce.compile(q.sum),ae.compile(q.s),Ie.compile(q.n0),Vn.compile(q.n0),An.compile(hn)),await Promise.all(Ja);let Qa=Promise.all([...de.map(h=>h.d.compile(q.slabs)),...ne.map(h=>h.d.compile(q.shade)),Ke.compile(q.sum),Fe.compile(q.s),jn.compile(hn),mn.compile(Ye)]);return Qa.catch(()=>{}),{kind:"webgpu",gpu:d,resize:bl,render:_l,refine:Ml,tint:Nl,meter:El,learn:K,doze:xl,warm:Qa,faults:p,rayAt:(h,u)=>U?a.beamRay(U,h,u):null,settled:()=>d.device.queue.gpu?.onSubmittedWorkDone?.()??d.settled(),destroy(){en(q),en(nn),d.dispose()},lost:d.lost,get samples(){return(q?.count??0)*(U?.state.look==="depth"?1:Bn)},get share(){return(q?.count??0)/Ya()},get done(){return Xa()}}}return Ol(zm);})();

const SPRING = { stagger: 0.035, stiffness: 64, damping: 14.2, substeps: 4 };

function explodeInit(order) {
  return { clock: 0, open: false, springs: Object.fromEntries(order.map((id) => [id, { share: 0, speed: 0, goal: 0, leaves: Infinity }])) };
}

function explodeToggle(state, order, spring, open) {
  const goal = Number(open);
  let turn = 0;
  state.open = open;
  for (const id of open ? order : order.toReversed()) {
    const s = state.springs[id], late = s.leaves < Infinity;
    if (late) s.leaves = Infinity;
    if (s.goal !== goal) s.leaves = state.clock + spring.stagger * turn++;
  }
  return state;
}

function explodeStep(state, dt, spring, calm = false) {
  const steps = Math.max(spring.substeps, Math.ceil(dt * 60 * spring.substeps - 1e-6)), h = dt / steps;
  let busy = false;
  state.clock += dt;
  for (const s of Object.values(state.springs)) {
    if (state.clock >= s.leaves - 1e-9) { s.goal = 1 - s.goal; s.leaves = Infinity; }
    for (let i = calm ? steps : 0; i < steps; i++) { s.speed += h * (spring.stiffness * (s.goal - s.share) - spring.damping * s.speed); s.share += h * s.speed; }
    if (calm || (Math.abs(s.goal - s.share) < 1e-3 && Math.abs(s.speed) < 1e-3)) { s.share = s.goal; s.speed = 0; }
    busy ||= s.leaves < Infinity || s.share !== s.goal || s.speed !== 0;
  }
  return busy;
}

const explodeShares = (state) => Object.fromEntries(Object.entries(state.springs).map(([id, s]) => [id, s.share]));

const explodeMix = (a, b, t) => a.map((c, k) => c + (b[k] - c) * t);

function explodeAt({ move, via }, x) {
  if (!via) return [move[0] * x, move[1] * x, move[2] * x];
  const out = Math.hypot(...via), round = Math.min(40, 0.3 * out, 0.3 * Math.hypot(...move.map((c, k) => c - via[k]))), corner = via.map((c) => c * (1 + round / out)), on = Math.hypot(...move.map((c, k) => c - corner[k])), leave = explodeMix(corner, move, round / on);
  const far = x * (out + on + round);
  if (far <= out) return via.map((c) => (c * far) / out);
  if (far >= out + 2 * round) return explodeMix(leave, move, (far - out - 2 * round) / (on - round));
  const t = (far - out) / (2 * round);
  return explodeMix(explodeMix(via, corner, t), explodeMix(corner, leave, t), t);
}

function explodeShifts(explode, shares) {
  const shifts = {};
  for (const a of explode.assemblies) {
    const at = explodeAt(a, shares[a.id] ?? 0);
    for (const part of a.parts) shifts[part] = at;
  }
  return shifts;
}

function explodeReplay(explode, { fps = 60, reversals = [], limit = 4 } = {}) {
  const { order, spring } = explode;
  const dt = 1 / fps;
  const frames = [];
  const run = (label, startOpen, plan) => {
    const state = explodeInit(order);
    if (startOpen) for (const id of order) Object.assign(state.springs[id], { share: 1, goal: 1 });
    explodeToggle(state, order, spring, !startOpen);
    let flipped = plan == null;
    for (let f = 1; f <= limit * fps; f++) {
      if (!flipped && state.clock >= plan - 1e-9) { explodeToggle(state, order, spring, startOpen); flipped = true; }
      const moving = explodeStep(state, dt, spring);
      frames.push({ label: `${label} ${state.clock.toFixed(3)} s`, shares: explodeShares(state) });
      if (!moving && flipped) break;
    }
  };
  run("opening", false, null);
  run("closing", true, null);
  for (const t of reversals) { run(`open, reverse at ${t.toFixed(3)} s,`, false, t); run(`close, reverse at ${t.toFixed(3)} s,`, true, t); }
  return frames;
}

function explodeReversals(explode) {
  const { order, spring } = explode;
  const out = [];
  for (let i = 1; i < order.length; i++) { const t = i * spring.stagger; out.push(t - 0.008, t + 0.008); }
  return out.filter((t) => t > 0);
}

function explodePrefixStates(explode, shares = [0.25, 0.5, 0.75, 1]) {
  const { order } = explode;
  const states = [];
  for (const dir of ["out", "in"]) {
    const seq = dir === "out" ? order : [...order].reverse();
    seq.forEach((id, k) => {
      for (const share of shares) {
        const sh = {};
        seq.forEach((other, j) => { const leaving = dir === "out" ? 1 : 0; sh[other] = j < k ? leaving : j === k ? (dir === "out" ? share : 1 - share) : 1 - leaving; });
        states.push({ label: `prefix ${dir}: ${id} at ${dir === "out" ? share : 1 - share}`, shares: sh });
      }
    });
  }
  return states;
}

const GPU_KIT = () => ({ BEAM_TUNE, SCATTER, beamHalton, beamBins, beamFrame, beamRay, beamOpens, beamExposure, beamArcDir, beamBlend, beamFold, beamTilt });
function prepareXray(prims) {
  const prepared = beamMeasure(beamPrepare(prims, muOf, photoOf));
  prepared.ready = xrayGpu.ready(prepared, GPU_KIT());
  return beamPack(prepared);
}
async function mountXray({ stage, prims, prepared: given = null, views, kv: kv0 = 60, fits, viewBox, parts = [], tune = {}, preferSvg = false, explode = null, energy = null, root = document, look: firstLook = null, remember = true, viewNames = {}, pose = null, overlay = null, density = 2, foot = 0, fill = false, tours = Infinity, riso = null }) {
  const host = root === document ? document.body : root;
  const svg = stage.querySelector("svg");
  let canvas = stage.querySelector("canvas");
  const readout = root.querySelector("[data-readout]");
  const slider = root.querySelector("[data-kv]");
  const kvValue = root.querySelector("[data-kv-value]");
  const buttons = [...root.querySelectorAll(".xr-view")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const theme = host.dataset.theme === "print" ? "print" : "film";
  const labelOf = Object.fromEntries(parts.map((p) => [p.part, p.label]));
  const apartButton = root.querySelector("[data-apart]");
  const assemblyKeys = [...root.querySelectorAll(".xr-assembly-key")];
  const assemblyOf = {};
  if (explode) for (const a of explode.assemblies) for (const part of a.parts) assemblyOf[part] = a;
  const blast = explode ? explodeInit(explode.order) : null;
  let shifts = {}, hotAssembly = null, fitScale = null, fitCentre = null;
  const toKv = (v) => (energy ? 60 * Math.pow(v / energy.ref, energy.exponent / 2.2) : v);
  const fromKv = (v) => (energy ? energy.ref * Math.pow(v / 60, 2.2 / energy.exponent) : v);
  const lo = toKv(energy ? energy.min : 35), hi = toKv(energy ? energy.max : 110);
  const amount = (v) => (energy ? fromKv(v).toFixed(1) : String(Math.round(v)));
  const unit = energy ? energy.unit : "kV";
  let view = views[0], kv = kv0, soft = kv0, target = kv0, hot = null;
  const swing = energy ? Math.min(kv0 - lo, hi - kv0) * 0.8 : Math.max(6, Math.min(22, kv0 - 35, 110 - kv0));
  const HOLD = tours < Infinity ? 1 : 5, SWAY = tours < Infinity ? 8 : 14, CREEP = 0.03;
  const cost = [8, 8], gaps = [];
  let every = 1, seen = 0, late = false, strain = 0, retry = 0, flight = 0, raised = false, skip = 0, gone = false, paused = false, held = false, burst = 4, ease = 1, floor = 0.8, roof = 1, rate = 0, rated = "film", thin = false, moving = false, pace = 1 / 60, smooth = 0, frame = 0, last = 0, clock = 0, touring = !still.matches && tours > 0, visible = false, lull = 0, dirty = true, fresh = false;
  const engine = new URLSearchParams(location.search).get("engine");
  const wants = preferSvg || !canvas || engine === "svg" ? [] : ["webgpu", "webgl"].filter((e) => !engine || e === engine);
  let shapes = typeof prims === "function" ? null : prims, beam = null, prepared = null, quat = null, quatTarget = null, rock = 0, partBoxes = [];
  const scaleBase = Math.min(...views.map((v) => fits[v].scale));
  const centre = [0, 0, 0];
  const homeRows = (name) => beamLeanRows(name, beamLeanOf(pose, name));
  const covered = () => !!overlay?.covers();
  const hideStill = () => { svg.setAttribute("aria-hidden", "true"); svg.style.visibility = "hidden"; svg.style.position = "absolute"; };
  const showStill = () => { svg.removeAttribute("aria-hidden"); svg.style.visibility = ""; svg.style.position = ""; };
  const gpuReady = wants.includes("webgpu") && typeof xrayGpu !== "undefined" && (await xrayGpu.supported());
  const glReady = wants.includes("webgl") && typeof beamSupported === "function" && beamSupported();
  if (gpuReady || glReady) {
    const own = async () => beamMeasure(beamPrepare((shapes ??= await prims()), muOf, photoOf));
    prepared = gpuReady && given ? given : await own();
    quat = beamQuatFromRows(homeRows(view));
    quatTarget = quat.slice();
    partBoxes = prepared.boxes;
    for (let k = 0; k < 3; k++) centre[k] = (Math.min(...partBoxes.map((b) => b.min[k])) + Math.max(...partBoxes.map((b) => b.max[k]))) / 2;
    hideStill();
    if (gpuReady) {
      try { beam = await xrayGpu.mount(canvas, prepared, { tune }, GPU_KIT()); }
      catch (error) { console.warn("x-ray: vgpu beam unavailable, trying WebGL", error); if (glReady) prepared = await own(); const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; }
    }
    if (!beam && glReady) {
      try { beam = beamMount(canvas, prepared, { theme, tune, preserve: true }); }
      catch (error) { console.warn("x-ray: WebGL beam unavailable, using SVG", error); }
    }
    if (beam) {
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", svg.getAttribute("aria-label") || "");
      stage.setAttribute("data-beam", beam.kind ?? "webgl");
    } else showStill();
  }
  if (!beam) {
    shapes ??= await prims();
    if (canvas) canvas.remove();
    stage.setAttribute("data-beam", "svg");
  }
  const beamGroup = svg.querySelector(".xr-beam");
  const defs = svg.querySelector("defs");
  const fixedDefs = [...defs.querySelectorAll("filter")].map((n) => n.outerHTML).join("");
  let drawn = { kv: NaN, view: "" };
  const lookButtons = [...root.querySelectorAll(".xr-look")];
  const hasDepth = !!beam && beam.kind === "webgpu";
  const kept = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  let look = hasDepth && (firstLook ?? kept("xray-look")) === "depth" ? "depth" : "film";
  function setLook(id, keep = remember) {
    look = hasDepth && id === "depth" ? "depth" : "film";
    host.dataset.look = look;
    for (const b of lookButtons) b.setAttribute("aria-pressed", String(b.dataset.look === look));
    if (keep) { try { localStorage.setItem("xray-look", look); } catch {} }
    if (rate) setPace({ w: canvas.width, h: canvas.height });
    dirty = true;
  }
  if (!hasDepth) for (const g of root.querySelectorAll(".xr-looks")) g.hidden = true;
  const palButtons = [...root.querySelectorAll(".xr-pal")];
  const stored = () => { try { return localStorage.getItem("xray-palette"); } catch { return null; } };
  const duo = riso ?? JSON.parse(root.querySelector("[data-riso]")?.dataset.riso ?? "null") ?? {};
  let palette = paletteColours(PALETTES.some((p) => p.id === stored()) ? stored() : "film", theme, duo.paper);
  const inked = () => (palette.mode === "riso" ? duo.parts ?? [] : []);
  function setPalette(id, keep = remember) {
    palette = paletteColours(id, theme, duo.paper);
    host.dataset.palette = palette.id;
    stage.style.setProperty("--xray-film", palette.css.film);
    stage.style.setProperty("--xray-ink", palette.css.ink);
    stage.style.setProperty("--xray-accent", palette.css.accent);
    for (const b of palButtons) b.setAttribute("aria-pressed", String(b.dataset.palette === palette.id));
    if (keep) { try { localStorage.setItem("xray-palette", palette.id); } catch {} }
    dirty = true;
  }
  stage.style.setProperty("--xr-ar", String(viewBox[0] / viewBox[1]));
  const asked = (v) => (typeof v === "function" ? v() : v);
  const reachOf = (rows, moved = {}) => {
    const b = [Infinity, -Infinity, Infinity, -Infinity];
    for (const box of partBoxes) {
      const s = moved[box.part] ?? [0, 0, 0];
      for (const x of [box.min[0], box.max[0]]) for (const y of [box.min[1], box.max[1]]) for (const z of [box.min[2], box.max[2]]) {
        const p = [x + s[0], y + s[1], z + s[2]], u = rows[0][0] * p[0] + rows[0][1] * p[1] + rows[0][2] * p[2], v = rows[1][0] * p[0] + rows[1][1] * p[1] + rows[1][2] * p[2];
        b[0] = Math.min(b[0], u); b[1] = Math.max(b[1], u); b[2] = Math.min(b[2], v); b[3] = Math.max(b[3], v);
      }
    }
    return b;
  };
  const inside = (l, [x0, x1, y0, y1]) => Math.min((l.w * 0.88) / Math.max(1e-3, x1 - x0), (l.tall * 0.86) / Math.max(1e-3, y1 - y0));
  const homes = {};
  let room = 0;
  const roomFor = () => (room ||= Math.min(1, ...views.filter((v) => pose?.[v]).map((v) => (inside({ w: viewBox[0], tall: viewBox[1] }, reachOf(homeRows(v))) * 1.08) / scaleBase)));
  let zoom = 0, zooming = false, beat = 1 / 60;
  function layout() {
    if (!beam) return null;
    const box = stage.getBoundingClientRect();
    const most = Math.min(asked(density), devicePixelRatio || 1), dpr = most * (moving && !hasDepth ? ease : 1);
    const cssW = Math.max(1, Math.round(box.width));
    const cssH = Math.max(1, Math.round((cssW * viewBox[1]) / viewBox[0]));
    floor = Math.min(hasDepth ? 0.75 : 0.8, Math.max(0.5, Math.sqrt(1.9e6 / (cssW * cssH)) / most));
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    const w = Math.round(cssW * dpr), h = Math.round(cssH * dpr);
    beam.resize(w, h);
    const l = { w, h, dpr, tall: h - asked(foot) * dpr, scale: scaleBase * roomFor() * (w / viewBox[0]) };
    if (asked(fill)) {
      const goal = inside(l, (homes[view] ??= reachOf(homeRows(view)))) / dpr;
      zoom = zoom && !still.matches ? zoom + (goal - zoom) * (1 - Math.exp(-beat / 0.22)) : goal;
      zooming = Math.abs(zoom / goal - 1) > 0.002;
      l.scale = zoom * dpr;
    } else { zoom = 0; zooming = false; }
    return l;
  }
  const metered = new Map();
  let exposure = null, reading = 0;
  const aim = () => (stage.__camera ? { tube: stage.__camera.tube, plane: stage.__camera.plane } : { flat: !!stage.__parallel });
  function meterFor(l) {
    const open = !!(blast && blast.open), key = view + (open ? "+" : "") + (look === "depth" ? "*" : "") + (stage.__camera ? "@" : "");
    if (metered.has(key)) return metered.get(key);
    const last = [...metered.values()].pop() ?? { window: 2, toe: 2.6 };
    const rows = stage.__camera ? stage.__camera.rows : open ? beamQuatToRows(apartView()) : homeRows(view);
    const moved = open ? explodeShifts(explode, Object.fromEntries(Object.keys(blast.springs).map((id) => [id, 1]))) : {};
    const f = frameBox(rows, moved, open ? 1 : 0, l);
    const found = beam.meter({ apart: open, look, rows, scale: f.scale, offset: f.offset, kv: kv0, shifts: moved, colours: palette, dpr: l.dpr, flatSpectrum: !!energy, ...aim() });
    if (found && typeof found.then === "function") {
      metered.set(key, last);
      reading++;
      found.then((value) => { reading--; if (value) metered.set(key, value); dirty = true; run(); }, () => { reading--; });
      return last;
    }
    metered.set(key, found);
    return found;
  }
  function frameBox(rows, moved, share, l) {
    if (stage.__camera) {
      const [x0, y0, x1, y1] = stage.__camera.box, scale = Math.min(l.w / (x1 - x0), l.tall / (y1 - y0));
      return { scale, offset: [l.w / 2 - ((x0 + x1) / 2) * scale, l.tall / 2 - ((y0 + y1) / 2) * scale] };
    }
    let cx = rows[0][0] * centre[0] + rows[0][1] * centre[1] + rows[0][2] * centre[2];
    let cy = rows[1][0] * centre[0] + rows[1][1] * centre[1] + rows[1][2] * centre[2];
    let scale = l.scale;
    if (share > 1e-4) {
      const [x0, x1, y0, y1] = reachOf(rows, moved), fit = inside(l, [x0, x1, y0, y1]);
      const blend = Math.min(1, share);
      scale = Math.min(l.scale, fit) * blend + l.scale * (1 - blend);
      cx = cx * (1 - blend) + ((x0 + x1) / 2) * blend;
      cy = cy * (1 - blend) + ((y0 + y1) / 2) * blend;
    }
    return { scale, offset: [l.w / 2 - cx * scale, l.tall / 2 - cy * scale] };
  }
  function setPace(l) {
    const took = rate * l.w * l.h * (look === rated ? 1 : look === "depth" ? 2 : 0.5), most = look === "depth" ? 13 : 22;
    roof = 1;
    late = false;
    burst = took < 4.5 ? 3 : took < 7 ? 2 : 1;
    thin = took > 8;
    ease = took > most ? Math.max(floor, Math.sqrt(most / took)) : 1;
  }
  async function gauge() {
    const l = layout(), rows = homeRows(view), f = frameBox(rows, {}, 0, l), time = async () => {
      await beam.settled();
      const from = performance.now();
      beam.render({ rows, scale: f.scale, offset: f.offset, kv, hotParts: inked(), shifts: {}, colours: palette, cue: 0, exposure: meterFor(l), moving: true, quick: false, look, dpr: l.dpr, flatSpectrum: !!energy, flat: !!stage.__parallel }, 1);
      await beam.settled();
      return performance.now() - from;
    };
    rate = Math.min(await time(), await time()) / (l.w * l.h);
    rated = look;
    setPace(l);
  }
  function paintGl() {
    const l = layout();
    if (!l) return;
    const rows = stage.__camera ? stage.__camera.rows : beamQuatToRows(quat);
    const share = blast ? Math.max(0, ...Object.values(blast.springs).map((s) => Math.abs(s.share))) : 0;
    const { scale, offset } = frameBox(rows, shifts, share, l);
    const goal = meterFor(l);
    exposure = exposure && !still.matches ? { window: exposure.window + (goal.window - exposure.window) * 0.12, toe: exposure.toe + (goal.toe - exposure.toe) * 0.12, gain: (exposure.gain ?? 1) + ((goal.gain ?? 1) - (exposure.gain ?? 1)) * 0.12 } : { ...goal };
    unmetered = Math.abs(exposure.window / goal.window - 1) + Math.abs(exposure.toe - goal.toe) + Math.abs((exposure.gain ?? 1) - (goal.gain ?? 1)) > 0.01;
    const home = homeRows(view)[2];
    const off = 1 - (rows[2][0] * home[0] + rows[2][1] * home[1] + rows[2][2] * home[2]);
    const cue = 0.6 * Math.min(1, Math.max(0, (off - 0.03) / 0.25));
    if (!covered()) beam.render({ rows, scale, offset, kv, tint: tinted(), hotParts: inked(), shifts, colours: palette, cue, exposure, moving, ease, quick: moving && burst < 4, thin, look, dpr: l.dpr, flatSpectrum: !!energy, ...aim() }, burst);
    stage.__beamState = { rows, scale, offset, w: l.w, h: l.h, shifts, apart: blast ? blast.open : false, share };
    if (overlay) overlay.paint({ ...stage.__beamState, frame: beamFrame(prepared, { rows, scale, offset, shifts }, l, { ...BEAM_TUNE, ...tune }) });
  }
  function paintSvg() {
    if (drawn.kv === kv && drawn.view === view) return;
    const out = render(shapes, { view, kv, fit: fits[view] });
    defs.innerHTML = fixedDefs + out.defs;
    beamGroup.innerHTML = out.body;
    drawn = { kv, view };
    if (hot) mark(hot);
  }
  let unmetered = false;
  const tinted = () => hotAssembly?.parts ?? (hot ? [hot] : null);
  const recolour = () => { if (beam?.tint) fresh = true; else dirty = true; };
  function paint() { fresh = false; if (beam) { paintGl(); dirty = unmetered || zooming; } else { paintSvg(); dirty = false; } }
  const OPPOSITE = { above: "below", below: "above", top: "bottom", bottom: "top", back: "the front", front: "the back", right: "the left", left: "the right", rear: "the front", side: "the far side", edge: "the far edge" };
  function facing() {
    if (!beam || (blast && blast.open)) return "rest";
    const now = beamQuatToRows(touring ? quat : quatTarget)[2], home = homeRows(view)[2];
    const d = now[0] * home[0] + now[1] * home[1] + now[2] * home[2];
    return d > 0.9 ? "rest" : d < -0.9 ? "flipped" : "turned";
  }
  let faced = "rest";
  function say() {
    const f = facing();
    if (f !== faced) { faced = f; for (const b of buttons) b.setAttribute("aria-pressed", String(f === "rest" && b.dataset.view === view)); }
    const where = f === "rest" ? (viewNames[view] ?? view) + " view" : f === "flipped" ? "seen from " + (OPPOSITE[view] ?? "the far side") : "turned";
    const state = blast ? (blast.open ? "apart · " : "") + explode.assemblies.length + " assemblies · " : "";
    const head = amount(kv) + " " + unit + " · ";
    const text = hotAssembly ? head + hotAssembly.label : hot && labelOf[hot] ? head + labelOf[hot] : head + state + (views.length > 1 || f !== "rest" ? where + " · " : "") + parts.length + " parts";
    if (readout && readout.textContent !== text) readout.textContent = text;
    if (kvValue) kvValue.textContent = amount(kv);
  }
  function mark(id) {
    for (const el of root.querySelectorAll("[data-hot]")) el.removeAttribute("data-hot");
    if (!id) return;
    for (const el of root.querySelectorAll('.xr-part[data-part="' + id + '"], .xr-key[data-for="' + id + '"]')) el.setAttribute("data-hot", "");
  }
  function setHot(id) { if (hot === id && !hotAssembly) return; hot = id; hotAssembly = null; for (const k of assemblyKeys) k.removeAttribute("data-hot"); mark(id); recolour(); say(); run(); }
  function setAssembly(a) {
    hotAssembly = a; hot = null; mark(null);
    for (const k of assemblyKeys) { if (a && k.dataset.assembly === a.id) k.setAttribute("data-hot", ""); else k.removeAttribute("data-hot"); }
    if (a) for (const part of a.parts) for (const el of root.querySelectorAll('.xr-key[data-for="' + part + '"]')) el.setAttribute("data-hot", "");
    recolour(); say(); run();
  }
  function apartView() {
    const base = beamQuatFromRows(pose?.[view] ? beamViewMatrix(view) : homeRows(view));
    const v = explode.view ?? { yaw: 0.62, pitch: -0.42 };
    return beamQuatNorm(beamQuatMul(beamQuatAxis([0, 1, 0], v.yaw), beamQuatMul(beamQuatAxis([1, 0, 0], v.pitch), base)));
  }
  function takeApart(open) {
    if (!blast) return;
    held = false;
    explodeToggle(blast, explode.order, explode.spring, open);
    if (apartButton) { apartButton.setAttribute("aria-pressed", String(open)); apartButton.textContent = open ? "Put together" : "Take apart"; }
    if (beam) quatTarget = open ? apartView() : beamQuatFromRows(homeRows(view));
    touring = false; dirty = true; describe(); say(); rest(); run();
  }
  function describe() {
    stage.setAttribute("aria-valuenow", amount(target));
    stage.setAttribute("aria-valuetext", (blast && blast.open ? "taken apart, " : "") + (views.length > 1 ? view + " view at " : "") + amount(target) + " " + unit);
  }
  const sent = () => {
    if (!hasDepth) return;
    const from = performance.now(), alone = !flight, kind = +moving;
    flight++;
    beam.settled().then(() => { flight--; if (alone) cost[kind] += (performance.now() - from - cost[kind]) * 0.4; }, () => { flight--; });
  };
  const early = (now) => {
    const gap = now - seen;
    if (seen && gap > 2 && gap < 40) { gaps.push(gap); if (gaps.length > 9) gaps.shift(); }
    seen = now;
    const period = [...gaps].sort((a, b) => a - b)[gaps.length >> 1] ?? 16.7;
    every = period > 12 ? 1 : moving && late ? 3 : cost[+moving] < (every > 1 ? 4.5 : 6) ? 1 : 2;
    return last > 0 && now - last < (every - 0.5) * period;
  };
  function tick(now) {
    if (early(now) || flight > 1) { frame = visible && !paused ? requestAnimationFrame(tick) : 0; return; }
    const span = last ? (now - last) / 1000 : 0;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    beat = dt;
    last = now;
    const calm = still.matches;
    if (late && now > retry) { late = false; strain = 0; }
    if (beam && moving && span) {
      pace += (Math.min(span, 0.1) - pace) * 0.25;
      if (pace > 0.0225) { if (burst > 1) burst--; else if (!thin && look !== "depth") thin = true; else if (ease > floor) { roof = ease - 0.02; ease = Math.max(floor, ease - 0.1); } else if (!late && ++strain > 3) { late = true; retry = now + 6000; } pace = 1 / 60; smooth = 0; }
      else if (pace < 0.019) { strain = 0; smooth += span; if (smooth > 1.2 && ease < roof) { ease = Math.min(roof, ease + 0.1); smooth = 0; } else if (smooth > 8) { roof = 1; smooth = 0; } }
    }
    if (touring) {
      held = false;
      clock += dt;
      if (clock > (HOLD + SWAY) * tours) { touring = false; target = kv0; quatTarget = beamQuatFromRows(homeRows(view)); }
      const turn = Math.max(0, (clock % (HOLD + SWAY)) - HOLD) / SWAY;
      target = kv0 + swing * Math.sin(turn * Math.PI * 2);
      if (beam) rock = Math.sin(turn * Math.PI * 2) * 0.14;
    }
    const before = kv;
    soft = calm ? target : soft + (target - soft) * (1 - Math.exp(-dt / (touring ? 0.6 : 0.22)));
    if (Math.abs(target - soft) < 0.05) soft = target;
    kv = Math.round(soft * 2) / 2;
    if (kv !== before) dirty = true;
    let turning = false, flying = false;
    if (blast) {
      flying = explodeStep(blast, dt, explode.spring, calm);
      shifts = explodeShifts(explode, explodeShares(blast));
      if (flying) dirty = true;
    }
    if (beam) {
      const base = blast && blast.open ? apartView() : beamQuatFromRows(homeRows(view));
      const goal = touring && !calm ? beamQuatMul(beamQuatAxis([0, 1, 0], rock), beamQuatMul(beamQuatAxis([1, 0, 0], rock * 0.4), base)) : quatTarget;
      const away = 2 * Math.acos(Math.min(1, Math.abs(goal[0] * quat[0] + goal[1] * quat[1] + goal[2] * quat[2] + goal[3] * quat[3]))), share = Math.max(1 - Math.exp(-dt / (held ? 0.045 : 0.3)), (CREEP * dt) / Math.max(away, 1e-9));
      const next = calm || share >= 1 ? goal : beamQuatSlerp(quat, goal, share);
      const diff = Math.abs(1 - Math.abs(next[0] * quat[0] + next[1] * quat[1] + next[2] * quat[2] + next[3] * quat[3]));
      if (diff > 1e-9) { quat = beamQuatNorm(next); dirty = true; }
      const left = Math.abs(1 - Math.abs(goal[0] * quat[0] + goal[1] * quat[1] + goal[2] * quat[2] + goal[3] * quat[3]));
      turning = left > 1e-9;
      if (!turning && !touring) quat = goal.slice();
    }
    const was = moving;
    moving = dirty;
    if (was && !dirty && beam) dirty = true;
    if (fresh && !dirty) { fresh = false; if (!covered()) { if (beam.tint(tinted())) sent(); else dirty = true; } }
    if (dirty) { paint(); sent(); stage.__moved?.push(now); }
    else if (beam && !beam.done && !covered() && !flight) {
      if (skip > 0) skip--;
      else { beam.refine(hasDepth ? (cost[0] > 6 ? 1 : 2) : burst); sent(); skip = !hasDepth ? (cost[0] > 22 ? 1 : 0) : beam.share < 0.34 ? 0 : Math.min(2, Math.floor(cost[0] / 10)); }
    }
    say();
    const settled = !touring && kv === Math.round(target * 2) / 2 && !turning && !flying && !dirty && !fresh && !reading && (!beam || beam.done || covered());
    if (settled) stage.setAttribute("data-settled", "");
    frame = visible && !paused && !settled ? requestAnimationFrame(tick) : 0;
  }
  const pause = (on) => { paused = on; if (!on) run(); };
  const run = () => { if (raised && !gone && !paused && !frame && visible) { last = 0; seen = 0; late = false; strain = 0; stage.removeAttribute("data-settled"); frame = requestAnimationFrame(tick); } };
  const wander = () => { clock = 0; touring = !still.matches; run(); }, rest = () => { clearTimeout(lull); if (tours === Infinity) lull = setTimeout(wander, 5200); };
  const steer = (next) => { touring = false; target = Math.max(lo, Math.min(hi, next)); if (slider) slider.value = amount(target); describe(); rest(); run(); };
  const flip = (name) => {
    held = false;
    view = name;
    faced = "";
    if (beam) quatTarget = beamQuatFromRows(homeRows(name));
    touring = false; dirty = true; describe(); rest(); run();
  };
  let nap = 0, dozed = false;
  const watcher = new IntersectionObserver((seen) => {
    visible = seen.at(-1).isIntersecting;
    clearTimeout(nap);
    if (!visible) nap = beam?.doze ? setTimeout(() => { beam.doze(); dozed = true; }, 2500) : 0;
    else { if (dozed) { dozed = false; dirty = true; } run(); }
  }, { rootMargin: "120px 0px" });
  watcher.observe(stage);
  if (slider) slider.addEventListener("input", () => steer(toKv(Number(slider.value))));
  for (const b of buttons) b.addEventListener("click", () => flip(b.dataset.view));
  for (const b of palButtons) b.addEventListener("click", () => { setPalette(b.dataset.palette); touring = false; rest(); run(); });
  let over = null, learnt = false;
  const pickAt = (event) => {
    if (!beam || !stage.__beamState || covered()) return;
    const s = stage.__beamState;
    const box = canvas.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * s.w, py = ((event.clientY - box.top) / box.height) * s.h;
    const ray = beam.rayAt(px, py);
    if (ray) setHot(beamPick(prepared, s.rows, ray.o, s.shifts, ray.d));
    over = event;
    if (!learnt) { learnt = true; beam.learn?.().then((more) => { if (more && over && !drag) pickAt(over); }); }
  };
  let drag = null;
  stage.addEventListener("pointerdown", (event) => {
    if (!beam || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, moved: false };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (drag && beam) {
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
      drag.x = event.clientX; drag.y = event.clientY;
      if (drag.moved) {
        held = true;
        const gain = 2.2 / Math.max(240, canvas.getBoundingClientRect().width);
        quatTarget = beamQuatNorm(beamQuatMul(beamQuatAxis([0, 1, 0], -dx * gain), beamQuatMul(beamQuatAxis([1, 0, 0], dy * gain), quatTarget)));
        touring = false; rest(); run();
        return;
      }
    }
    if (beam) { touring = false; rest(); pickAt(event); }
    else { const part = event.target.closest(".xr-part"); setHot(part ? part.dataset.part : null); touring = false; rest(); }
  });
  stage.addEventListener("pointerup", (event) => {
    if (!drag) return;
    stage.releasePointerCapture(event.pointerId);
    const tapped = !drag.moved;
    drag = null;
    if (tapped && blast) takeApart(!blast.open);
  });
  stage.addEventListener("pointercancel", () => { drag = null; });
  stage.addEventListener("pointerleave", () => { over = null; if (!drag) setHot(null); });
  for (const key of root.querySelectorAll(".xr-key")) {
    key.addEventListener("pointerenter", () => setHot(key.dataset.for));
    key.addEventListener("pointerleave", () => setHot(null));
  }
  for (const key of assemblyKeys) {
    const a = explode ? explode.assemblies.find((x) => x.id === key.dataset.assembly) : null;
    if (!a) continue;
    key.addEventListener("pointerenter", () => setAssembly(a));
    key.addEventListener("pointerleave", () => setAssembly(null));
    key.addEventListener("focus", () => setAssembly(a));
    key.addEventListener("blur", () => setAssembly(null));
    key.addEventListener("click", () => { if (blast && !blast.open) takeApart(true); setAssembly(a); });
  }
  for (const b of lookButtons) b.addEventListener("click", () => { setLook(b.dataset.look); touring = false; rest(); run(); });
  if (apartButton) apartButton.addEventListener("click", () => takeApart(!blast.open));
  stage.addEventListener("keydown", (event) => {
    const step = energy ? (hi - lo) / (event.shiftKey ? 4 : 14) : event.shiftKey ? 10 : 2;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") steer(target + step);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") steer(target - step);
    else if (event.key === "Home") steer(lo);
    else if (event.key === "End") steer(hi);
    else if ((event.key === "v" || event.key === "V") && views.length > 1) { const i = views.indexOf(view); flip(views[(i + 1) % views.length]); }
    else if (event.key === "c" || event.key === "C") { const i = PALETTES.findIndex((p) => p.id === palette.id); setPalette(PALETTES[(i + 1) % PALETTES.length].id); run(); }
    else if ((event.key === "d" || event.key === "D") && hasDepth) { setLook(look === "depth" ? "film" : "depth"); run(); }
    else if ((event.key === " " || event.key === "Enter") && blast) takeApart(!blast.open);
    else if (event.key === "Escape") { held = false; if (blast && blast.open) takeApart(false); else if (beam) quatTarget = beamQuatFromRows(homeRows(view)); touring = false; rest(); run(); }
    else return;
    event.preventDefault();
  });
  let wide = 0;
  const shapeOf = () => { const box = stage.getBoundingClientRect(); return [box.width, box.height, Math.min(asked(density), devicePixelRatio || 1), asked(foot), asked(fill), !!stage.__parallel, !!stage.__camera].join(); };
  let shape = shapeOf();
  const onResize = () => {
    const next = shapeOf();
    if (next === shape) return;
    shape = next;
    dirty = true;
    if (dozed) return;
    if (rate) { const l = layout(), now = l.w * l.h; if (Math.max(now, wide) > Math.min(now, wide) * 1.4) { wide = now; setPace(l); } }
    run();
  };
  addEventListener("resize", onResize);
  if (still.matches) touring = false;
  setPalette(palette.id, false);
  setLook(look, false);
  if (hasDepth) {
    const l = layout();
    const f = frameBox(homeRows(view), {}, 0, l);
    metered.set(view + (look === "depth" ? "*" : ""), await beam.meter({ look, rows: homeRows(view), scale: f.scale, offset: f.offset, kv: kv0, shifts: {}, colours: palette, dpr: l.dpr, flatSpectrum: !!energy, flat: !!stage.__parallel }));
    beam.lost.then((why) => {
      if (why?.reason === "destroyed") return;
      let recent = true;
      try { recent = Date.now() - Number(sessionStorage.getItem("xray-lost") ?? 0) < 60000; sessionStorage.setItem("xray-lost", String(Date.now())); } catch {}
      if (!recent) location.reload();
    });
  }
  if (hasDepth) { await gauge(); wide = canvas.width * canvas.height; }
  raised = true;
  describe();
  say();
  paint();
  run();
  stage.setAttribute("data-ready", "");
  const destroy = () => { gone = true; visible = false; cancelAnimationFrame(frame); clearTimeout(lull); clearTimeout(nap); watcher.disconnect(); removeEventListener("resize", onResize); try { beam?.destroy(); } catch {} };
  const redraw = () => { dirty = true; run(); };
  return { pause, redraw, flip, steer, setHot, takeApart, setPalette, setLook, destroy, get beam() { return beam; } };
}

window.XrayKit={mountXray,prepareXray,unpackPrims,figureSvg,PALETTES};})();