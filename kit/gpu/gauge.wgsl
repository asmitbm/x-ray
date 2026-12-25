@group(0) @binding(0) var sharp: texture_2d<f32>;
@group(0) @binding(1) var haze: texture_2d<f32>;
@group(0) @binding(2) var linear: sampler;
@group(0) @binding(3) var<storage, read_write> cells: array<vec4f>;
@compute @workgroup_size(8, 8) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let n = textureDimensions(sharp);
  if (id.x >= n.x || id.y >= n.y) { return; }
  let c = textureLoad(sharp, vec2i(id.xy), 0);
  let veil = textureSampleLevel(haze, linear, (vec2f(id.xy) + 0.5) / vec2f(n), 0.0).r;
  cells[id.y * n.x + id.x] = vec4f(c.r, 0.0, min(1.0, pow(10.0, -c.r) + veil), 0.0);
}
@compute @workgroup_size(8, 8) fn cs_depth(@builtin(global_invocation_id) id: vec3u) {
  let n = textureDimensions(sharp);
  if (id.x >= n.x || id.y >= n.y) { return; }
  cells[id.y * n.x + id.x] = textureLoad(sharp, vec2i(id.xy), 0);
}
