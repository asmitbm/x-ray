struct Job { box: vec4f, first: u32, count: u32, at: u32, n: u32 }
@group(0) @binding(0) var<uniform> job: Job;
@group(0) @binding(1) var<storage, read> edges: array<vec4f>;
@group(0) @binding(2) var<storage, read_write> fields: array<f32>;
@compute @workgroup_size(16, 16) fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= job.n || id.y >= job.n) { return; }
  let p = job.box.xy + (vec2f(id.xy) + 0.5) / f32(job.n) * job.box.zw;
  var best = 1e30;
  var inside = false;
  for (var k = job.first; k < job.first + job.count; k++) {
    let e = edges[k];
    let d = e.zw - e.xy;
    let m = p - e.xy;
    let w = m - d * clamp(dot(m, d) / max(dot(d, d), 1e-12), 0.0, 1.0);
    best = min(best, dot(w, w));
    if ((e.y > p.y) != (e.w > p.y)) {
      if (p.x < e.x + m.y * d.x / d.y) { inside = !inside; }
    }
  }
  fields[job.at + id.y * job.n + id.x] = select(1.0, -1.0, inside) * sqrt(best);
}
