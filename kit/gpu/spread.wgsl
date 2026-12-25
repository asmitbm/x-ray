@group(0) @binding(0) var src: texture_2d<f32>;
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
