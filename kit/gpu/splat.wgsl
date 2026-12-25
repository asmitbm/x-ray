@group(0) @binding(6) var<storage, read> motes: array<vec4f>;
@group(0) @binding(7) var<storage, read_write> cells: array<atomic<i32>>;
fn drop(p: vec3f, m: vec2f) {
  let c = vec3i(floor(cellOf(p)));
  if (any(c < vec3i(0)) || any(c >= vec3i(i32(N)))) { return; }
  let k = (u32(c.z) * N + u32(c.y)) * N + u32(c.x);
  let v = m * 16384.0 / grid.cell.w;
  atomicAdd(&cells[k * 2u], i32(round(v.x)));
  atomicAdd(&cells[k * 2u + 1u], i32(round(v.y)));
}
fn rnd(s: ptr<function, u32>) -> f32 {
  *s = *s * 747796405u + 2891336453u;
  let w = ((*s >> ((*s >> 28u) + 4u)) ^ *s) * 277803737u;
  return f32((w >> 22u) ^ w) / 4294967296.0;
}
@compute @workgroup_size(256) fn cs_clear(@builtin(global_invocation_id) id: vec3u) {
  if (id.x < N * N * N * 2u) { atomicStore(&cells[id.x], 0); }
}
@compute @workgroup_size(256) fn cs_motes(@builtin(global_invocation_id) id: vec3u) {
  if (id.x * 2u + 1u >= arrayLength(&motes)) { return; }
  let a = motes[id.x * 2u];
  let b = motes[id.x * 2u + 1u];
  drop(a.xyz + partOf(a.w).xyz, b.xy);
}
@compute @workgroup_size(128) fn cs_shells(@builtin(global_invocation_id) id: vec3u) {
  let k = id.y;
  let lo = hulls[k].lo.xyz;
  let hi = hulls[k].hi.xyz;
  var s = id.x * 7919u + k * 104729u + 17u;
  let p = mix(lo, hi, vec3f(rnd(&s), rnd(&s), rnd(&s)));
  if (wallAt(k, p) > 0.0) { return; }
  let e = hi - lo;
  let m = vec3f(hulls[k].m.x, fract(hulls[k].m.y), hulls[k].m.z);
  drop(p + partOf(m.z).xyz, vec2f(m.y, 1.0 - m.y) * m.x * e.x * e.y * e.z / 8192.0);
}
