@group(0) @binding(0) var sum: texture_2d<f32>;
@group(0) @binding(1) var<uniform> count: vec4f;
@group(0) @binding(2) var glow: texture_2d<f32>;
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let i = vec2i(at.xy);
  var c = textureLoad(sum, i, 0) / count.x;
  if (count.y > 0.0) { c.g = textureLoad(glow, i, 0).r / count.y; }
  return vec4f(-log(max(c.r, 1e-6)) / log(10.0), c.gba);
}
