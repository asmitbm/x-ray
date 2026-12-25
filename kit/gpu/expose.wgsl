struct Beam { bins: array<vec4f, 5> }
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
