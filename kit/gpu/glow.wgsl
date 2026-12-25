struct Beam { bins: array<vec4f, 5> }
@group(0) @binding(0) var<uniform> beam: Beam;
@group(0) @binding(1) var hot: texture_2d<f32>;
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let m = max(textureLoad(hot, vec2i(at.xy), 0).z, 0.0);
  if (beam.bins[0].w > 0.5) { return vec4f(m, 0.0, 0.0, 0.0); }
  var through = 0.0;
  for (var b = 0; b < 5; b++) { through += beam.bins[b].z * exp(-m * beam.bins[b].x); }
  return vec4f(1.0 - through, 0.0, 0.0, 0.0);
}
