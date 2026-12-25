@group(0) @binding(1) var<uniform> looks: array<vec4f, 256>;
struct Mark { at: vec4f, u: vec4f, v: vec4f, box: vec4f, ink: vec4f }
@group(0) @binding(2) var<uniform> marks: array<Mark, 40>;
@group(0) @binding(3) var sheet: texture_2d<f32>;
@group(0) @binding(4) var fine: sampler;
fn stamp(s0: Stuff, q: vec3f, n: vec3f, dx: vec3f, dy: vec3f) -> Stuff {
  var s = s0;
  let count = i32(looks[255].y);
  for (var i = 0; i < count; i++) {
    let m = marks[i];
    let r = q - m.at.xyz;
    let a = dot(r, m.u.xyz) * m.u.w; let b = dot(r, m.v.xyz) * m.v.w;
    if (abs(a) > 1.0 || abs(b) > 1.0) { continue; }
    let face = normalize(cross(m.v.xyz, m.u.xyz));
    if (abs(dot(r, face)) > m.at.w || dot(n, face) < 0.35) { continue; }
    let span = m.box.zw * 0.5;
    let cover = textureSampleGrad(sheet, fine, m.box.xy + (vec2f(a, b) * 0.5 + 0.5) * m.box.zw, vec2f(dot(dx, m.u.xyz) * m.u.w, dot(dx, m.v.xyz) * m.v.w) * span, vec2f(dot(dy, m.u.xyz) * m.u.w, dot(dy, m.v.xyz) * m.v.w) * span).r;
    let k = cover * select(1.0, 0.0, m.ink.w < 0.0);
    let kind = floor(m.ink.w);
    s.base = mix(s.base, m.ink.rgb, k);
    s.metal = mix(s.metal, select(0.0, 1.0, kind > 0.5 && kind < 3.5), k);
    s.rough = mix(s.rough, fract(m.ink.w), k);
    s.coat = mix(s.coat, select(0.0, 1.0, kind > 1.5), k);
    s.glow += k * select(0.0, 1.0, kind > 2.5 && kind < 3.5);
  }
  return s;
}
struct Out {
  @builtin(position) at: vec4f,
  @location(0) q: vec3f,
  @location(1) n: vec3f,
  @location(2) v: vec3f,
  @location(3) uv: vec2f,
  @location(4) @interpolate(flat) label: vec4u,
}
@vertex fn vs_unit(i: Unit) -> Out {
  let g = place(i); let s = see(g.p);
  var out: Out;
  out.at = s.at; out.q = g.p; out.n = g.n; out.v = s.v; out.uv = g.k; out.label = i.label;
  if ((i.label.w & 1u) == 0u) { out.at = vec4f(2.0, 2.0, 2.0, 1.0); }
  return out;
}
@vertex fn vs_ring(i: Ring) -> Out {
  let g = placeRing(i); let s = see(g.p);
  var out: Out;
  out.at = s.at; out.q = g.p; out.n = g.n; out.v = s.v; out.uv = g.k + i.face.xy * 0.0; out.label = i.label;
  if ((i.label.w & 1u) == 0u) { out.at = vec4f(2.0, 2.0, 2.0, 1.0); }
  return out;
}
@vertex fn vs_skin(i: Bare) -> Out {
  let p = item.low.xyz + i.spot.xyz * item.span.xyz;
  let s = see(p);
  var out: Out;
  out.at = s.at; out.q = p; out.n = unfold(i.fold); out.v = s.v; out.uv = i.skin; out.label = i.label;
  return out;
}
const PI = 3.14159265;
fn hash(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn noise(p: vec2f) -> f32 { let i = floor(p); let f = p - i; let u = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2f(1, 0)), u.x), mix(hash(i + vec2f(0, 1)), hash(i + vec2f(1, 1)), u.x), u.y); }
fn slab(v: f32, half: f32, soft: f32) -> f32 { return smoothstep(-half - soft, -half + soft, v) * (1.0 - smoothstep(half - soft, half + soft, v)); }
fn panel(a: vec2f, mid: vec2f, half: vec2f, soft: f32) -> f32 { let s = half / (half + soft * 0.75); return slab(a.x - mid.x, half.x, soft) * slab(a.y - mid.y, half.y, soft) * mix(1.0, s.x * s.y, 0.65); }
fn studio(d: vec3f, rough: f32) -> vec3f {
  let soft = 0.03 + rough * rough * 1.5 + rough * 0.12;
  let day = looks[255].x;
  let rise = smoothstep(-0.5 - rough, 0.6 + rough, d.y);
  var c = mix(mix(vec3f(0.030, 0.032, 0.036), vec3f(0.13, 0.138, 0.15), rise), mix(vec3f(0.42, 0.41, 0.39), vec3f(0.80, 0.81, 0.82), rise), day);
  c += mix(0.26, 0.18, day) * pow(max(d.z, 0.0), 1.5) * vec3f(1.0, 0.99, 0.97);
  if (d.z > 0.05) { let a = d.xy / d.z; c += mix(0.62, 0.35, day) * panel(a, vec2f(-0.35, 0.28), vec2f(0.95, 0.62), soft + 0.3); }
  if (d.y > 0.02) {
    let a = d.xz / d.y;
    c += mix(4.8, 2.6, day) * panel(a, vec2f(-0.15, 0.55), vec2f(2.9, 0.42), soft) * smoothstep(0.02, 0.16, d.y) * vec3f(1.0, 0.985, 0.96);
    c += mix(1.5, 1.0, day) * panel(a, vec2f(0.1, -0.95), vec2f(2.4, 0.28), soft) * smoothstep(0.02, 0.16, d.y) * vec3f(0.94, 0.97, 1.0);
  }
  if (d.x < -0.02) { let a = d.yz / -d.x; c += mix(2.6, 1.3, day) * panel(a, vec2f(0.12, 0.35), vec2f(0.72, 0.34), soft) * vec3f(1.0, 0.98, 0.95); }
  if (d.x > 0.02) { let a = d.yz / d.x; c += mix(1.8, 0.9, day) * panel(a, vec2f(0.1, -0.5), vec2f(0.85, 0.24), soft) * vec3f(0.90, 0.95, 1.0); }
  if (d.y < -0.02) { let a = d.xz / -d.y; c += mix(0.32, 0.5, day) * panel(a, vec2f(0.0, 0.9), vec2f(3.0, 0.6), soft + 0.25) * vec3f(1.0, 0.97, 0.93); }
  return c;
}
fn line(d: f32, half: f32) -> f32 { let w = max(fwidth(d), 1e-4); return (1.0 - smoothstep(half - w * 0.5, half + w, abs(d))) * min(1.0, 2.0 * half / w + 0.25); }
fn frameOf(d: vec2f, half: vec2f, round: f32, width: f32) -> f32 { let q = abs(d) - half + round; return line(length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - round, width); }
struct Stuff { base: vec3f, metal: f32, rough: f32, coat: f32, hard: f32, glow: f32 }
fn gloss(f0: vec3f, rough: f32, nv: f32) -> vec3f {
  let r = rough * vec4f(-1.0, -0.0275, -0.572, 0.022) + vec4f(1.0, 0.0425, 1.04, -0.04);
  let a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  let ab = vec2f(-1.04, 1.04) * a + r.zw;
  return f0 * ab.x + ab.y;
}
fn develop(x: vec3f) -> vec3f { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), vec3f(0.0), vec3f(1.0)); }
struct Print { @location(0) colour: vec4f, @location(1) note: vec4f }
@fragment fn fs_main(in: Out) -> Print {
  let k = in.label.x;
  let la = looks[k * 2u]; let lb = looks[k * 2u + 1u];
  var s = Stuff(la.rgb, la.a, lb.x, lb.y, lb.z, 0.0);
  let sky = f32(in.label.z) / 255.0;
  if ((in.label.w & 2u) != 0u) { s = Stuff(vec3f(0.006), 0.0, 0.8, 0.0, s.hard, 0.0); }
  else { s = dress(u32(lb.w), s, in); s = stamp(s, in.q, normalize(in.n), dpdx(in.q), dpdy(in.q)); }
  let toEye = vec3f(-in.v.xy, -in.v.z - item.mid.w);
  let v = normalize(toEye * vec3f(1.0, -1.0, -1.0));
  let world = normalize(in.n);
  var n = vec3f(dot(item.r0.xyz, world), -dot(item.r1.xyz, world), -dot(item.r2.xyz, world));
  if (dot(n, v) < 0.0) { n = -n; }
  let nv = max(dot(n, v), 0.02);
  let bend = length(fwidth(n));
  let rough = clamp(sqrt(s.rough * s.rough + min(bend * bend * 0.35, 0.12)), 0.08, 1.0);
  let hidden = sky / (sky + (1.0 - sky) * mix(2.4, 1.0, s.base.g) + 1e-3);
  let f0 = mix(vec3f(0.04), s.base, s.metal);
  let key = normalize(vec3f(-0.42, 0.80, 0.44));
  let bounce = reflect(-v, n);
  let spot = clamp(pow(nv + sky, exp2(-16.0 * rough - 1.0)) - 1.0 + sky, 0.0, 1.0);
  let sun = smoothstep(0.25, 0.75, sky) * mix(2.2, 1.5, looks[255].x);
  var c = s.base * (1.0 - s.metal) * (studio(n, 1.0) * hidden * 0.98 + max(dot(n, key), 0.0) * sun * vec3f(1.0, 0.985, 0.96) * 0.42);
  c += gloss(f0, rough, nv) * (studio(bounce, rough) * spot + studio(n, 1.0) * 0.16 * (1.0 - spot) * sqrt(sky + 0.02));
  if (s.coat > 0.0) {
    let edge = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
    c = c * (1.0 - s.coat * edge) + s.coat * edge * studio(bounce, 0.09 + min(bend * 0.6, 0.4)) * spot;
  }
  c = mix(c, s.base * 1.5, clamp(s.glow, 0.0, 1.0));
  var out: Print;
  out.colour = vec4f(pow(develop(c), vec3f(1.0 / 2.2)) + (hash(in.at.xy + 3.7) - 0.5) / 255.0, 1.0);
  out.note = vec4f(s.hard, item.r0.w, 0.0, 1.0);
  return out;
}
