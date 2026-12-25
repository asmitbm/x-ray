@group(0) @binding(6) var mass: texture_3d<f32>;
@group(0) @binding(7) var linear: sampler;
@group(0) @binding(8) var out: texture_storage_3d<rgba16float, write>;
fn depth(c: vec3f, dir: vec3f) -> f32 {
  let d = dir / grid.cell.xyz;
  let safe = select(d, vec3f(1e-6), abs(d) < vec3f(1e-6));
  let t = max((vec3f(0.0) - c) / safe, (vec3f(f32(N)) - c) / safe);
  let far = min(t.x, min(t.y, t.z));
  let n = 32.0;
  let step = far / n;
  var sum = 0.0;
  for (var i = 0.0; i < n; i += 1.0) {
    let m = textureSampleLevel(mass, linear, (c + d * step * (i + 0.7)) / f32(N), 0.0).xy;
    sum += dot(m, grid.energy.xy);
  }
  return sum * step;
}
@compute @workgroup_size(4, 4, 4) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec3f(id) + 0.5;
  textureStore(out, vec3i(id), vec4f(exp(-depth(c, -scene.r2.xyz)), depth(c, toWorld(grid.key.xyz)), 0.0, 0.0));
}
