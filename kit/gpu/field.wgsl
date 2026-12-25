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
