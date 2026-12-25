struct Scene {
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
