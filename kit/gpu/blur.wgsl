@group(0) @binding(0) var src: texture_2d<f32>;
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
