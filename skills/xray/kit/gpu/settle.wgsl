@group(0) @binding(6) var<storage, read> cells: array<i32>;
@group(0) @binding(7) var out: texture_storage_3d<rgba16float, write>;
fn at(p: vec3i) -> vec2f {
  if (any(p < vec3i(0)) || any(p >= vec3i(i32(N)))) { return vec2f(0.0); }
  let k = (u32(p.z) * N + u32(p.y)) * N + u32(p.x);
  return vec2f(f32(cells[k * 2u]), f32(cells[k * 2u + 1u]));
}
@compute @workgroup_size(4, 4, 4) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let p = vec3i(id);
  let s = at(p) * 0.4 + 0.1 * (at(p + vec3i(1, 0, 0)) + at(p - vec3i(1, 0, 0)) + at(p + vec3i(0, 1, 0)) + at(p - vec3i(0, 1, 0)) + at(p + vec3i(0, 0, 1)) + at(p - vec3i(0, 0, 1)));
  textureStore(out, p, vec4f(max(s, vec2f(0.0)) / 16384.0, 0.0, 0.0));
}
