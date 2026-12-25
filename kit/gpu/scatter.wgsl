@group(0) @binding(6) var mass: texture_3d<f32>;
@group(0) @binding(7) var lit: texture_3d<f32>;
@group(0) @binding(8) var linear: sampler;
@group(0) @binding(9) var<storage, read_write> tally: array<vec2f>;
@group(0) @binding(10) var out: texture_storage_2d<rgba16float, write>;
@group(0) @binding(11) var<uniform> turn: vec4f;
fn rnd(s: ptr<function, u32>) -> f32 {
  *s = *s * 747796405u + 2891336453u;
  let w = ((*s >> ((*s >> 28u) + 4u)) ^ *s) * 277803737u;
  return f32((w >> 22u) ^ w) / 4294967296.0;
}
@compute @workgroup_size(8, 8) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let n = textureDimensions(out);
  if (id.x >= n.x || id.y >= n.y) { return; }
  var s = id.x * 1973u + id.y * 9277u + u32(turn.x) * 26699u;
  let half = scene.size.xy / scene.view.x * 0.5;
  let v = (vec2f(id.xy) + 0.5) / vec2f(n) * scene.size.xy;
  let spot = vec3f((v - scene.view.yz) / scene.view.x, scene.cone.y);
  let span = scene.size.w - scene.size.z;
  let least = length(grid.cell.xyz) * 0.7;
  let reach = max(half.x, half.y) * 1.2;
  var sum = 0.0;
  const M = 48;
  for (var i = 0; i < M; i++) {
    let a = rnd(&s) * 6.2831853;
    let u = rnd(&s);
    let z = scene.size.z + span * (f32(i) + rnd(&s)) / f32(M);
    let gap = max(scene.cone.y - z, least);
    let r = gap * (pow(1.0 + reach * reach / (gap * gap), u * 0.5));
    let rho = sqrt(max(r * r - gap * gap, 0.0));
    let q = vec3f(spot.xy + vec2f(cos(a), sin(a)) * rho, z);
    let c = cellOf(toWorld(q)) / f32(N);
    if (any(c < vec3f(0.0)) || any(c > vec3f(1.0))) { continue; }
    let m = textureSampleLevel(mass, linear, c, 0.0).xy;
    if (m.y <= 0.0) { continue; }
    let to = vec3f(spot.xy, spot.z) - q;
    let len = max(length(to), least);
    let cs = clamp(gap / len, 0.0, 1.0);
    var tau = 0.0;
    for (var j = 0; j < 8; j++) {
      let b = (cellOf(toWorld(q + to * (f32(j) + 0.5) / 8.0))) / f32(N);
      if (all(b >= vec3f(0.0)) && all(b <= vec3f(1.0))) { tau += dot(textureSampleLevel(mass, linear, b, 0.0).xy, grid.energy.xy); }
    }
    tau *= len / 8.0;
    let e = 1.0 / (1.0 + 0.14 * (1.0 - cs));
    let kn = 0.0597 * e * e * (e + 1.0 / e - 1.0 + cs * cs) * 1.1;
    let area = 6.2831853 * log(sqrt(1.0 + reach * reach / (gap * gap)));
    sum += m.y * grid.energy.y * textureSampleLevel(lit, linear, c, 0.0).r * exp(-tau) * kn * cs * area;
  }
  let k = id.y * n.x + id.x;
  let old = select(tally[k], vec2f(0.0), turn.x < 0.5);
  let now = old + vec2f(sum * span / f32(M), 1.0);
  tally[k] = now;
}
@compute @workgroup_size(8, 8) fn cs_show(@builtin(global_invocation_id) id: vec3u) {
  let n = vec2i(textureDimensions(out));
  let p = vec2i(id.xy);
  if (p.x >= n.x || p.y >= n.y) { return; }
  var sum = 0.0;
  var w = 0.0;
  for (var y = -2; y <= 2; y++) {
    for (var x = -2; x <= 2; x++) {
      let q = clamp(p + vec2i(x, y), vec2i(0), n - 1);
      let g = exp(-f32(x * x + y * y) * 0.32);
      let t = tally[u32(q.y * n.x + q.x)];
      sum += g * t.x / max(t.y, 1.0);
      w += g;
    }
  }
  textureStore(out, p, vec4f(sum / w * turn.y, 0.0, 0.0, 1.0));
}
