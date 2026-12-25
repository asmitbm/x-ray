@group(0) @binding(0) var sum: texture_2d<f32>;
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
