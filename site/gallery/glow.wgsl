struct Glow { size: vec4f, field: vec4f }
@group(0) @binding(0) var<uniform> glow: Glow;
@group(0) @binding(1) var before: texture_2d<f32>;
@group(0) @binding(2) var smooth_: sampler;
fn old(uv: vec2f) -> f32 { return textureSampleLevel(before, smooth_, uv, 0.0).r; }
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let size = glow.size.xy; let dt = glow.size.z; let uv = at.xy / size; let one = 1.0 / size;
  let p = (uv - 0.5) * vec2f(size.x / size.y, 1.0);
  let e = min(p - glow.field.xy, glow.field.zw - p);
  let lit = smoothstep(-0.012, 0.012, min(e.x, e.y));
  let around = 0.25 * (old(uv + vec2f(one.x, 0.0)) + old(uv - vec2f(one.x, 0.0)) + old(uv + vec2f(0.0, one.y)) + old(uv - vec2f(0.0, one.y)));
  let was = mix(old(uv), around, 0.10);
  let now = select(was * exp(-dt * 2.1), was + (lit - was) * (1.0 - exp(-dt * 14.0)), lit > was);
  return vec4f(max(0.0, now - dt * 0.012), 0.0, 0.0, 0.0);
}
