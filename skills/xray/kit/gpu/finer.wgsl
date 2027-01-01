struct Job { from_: u32, n: u32, at: u32, m: u32 }
@group(0) @binding(0) var<uniform> job: Job;
@group(0) @binding(1) var<storage, read> rough: array<f32>;
@group(0) @binding(2) var<storage, read_write> fields: array<f32>;
fn weigh(t: f32) -> vec4f {
  let s = 1.0 - t;
  return vec4f(s * s * s, 3.0 * t * t * t - 6.0 * t * t + 4.0, -3.0 * t * t * t + 3.0 * t * t + 3.0 * t + 1.0, t * t * t) / 6.0;
}
@compute @workgroup_size(16, 16) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= job.m || id.y >= job.m) { return; }
  let f = (vec2f(id.xy) + 0.5) / f32(job.m) * f32(job.n) - 0.5;
  let i = floor(f);
  let wx = weigh(f.x - i.x);
  let wy = weigh(f.y - i.y);
  let most = i32(job.n) - 1;
  var sum = 0.0;
  for (var y = 0; y < 4; y++) {
    let row = clamp(i32(i.y) - 1 + y, 0, most) * i32(job.n);
    var line = 0.0;
    for (var x = 0; x < 4; x++) { line += wx[x] * rough[job.from_ + u32(row + clamp(i32(i.x) - 1 + x, 0, most))]; }
    sum += wy[y] * line;
  }
  fields[job.at + id.y * job.m + id.x] = sum;
}
