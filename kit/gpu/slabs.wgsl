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
