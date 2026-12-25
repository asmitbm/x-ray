override PRISM: bool = false;
struct Plate { @location(0) p: vec4f, @location(1) c: vec4f, @location(2) k: vec4f }
@fragment fn fs_main(f: Shell) -> Plate {
  var t: vec4f;
  var z = 0.0;
  if (PRISM) {
    let first = local(f.id, rayAt(f.px, 0u));
    let a = crossing(f.id, first);
    if (a.tb > a.ta && length(a.dq) * (a.tb - a.ta) * scene.view.x < 1.2) {
      let mid = (a.ta + a.tb) * 0.5;
      let at = a.q + a.dq * mid;
      let edge = outlinePatch(hulls[f.id].face[0], at);
      if (edge.x * scene.view.x > 3.0) { discard; }
      z = mid;
      t[0] = (a.tb - a.ta) * clamp(0.5 - edge.x * scene.view.x * 1.6, 0.0, 1.0);
      for (var i = 1u; i < 4u; i++) {
        let b = crossing(f.id, local(f.id, rayAt(f.px, i)));
        t[i] = max(b.tb - b.ta, 0.0) * clamp(0.5 - (edge.x + dot(edge.yz, b.q + b.dq * (b.ta + b.tb) * 0.5 - at)) * scene.view.x * 1.6, 0.0, 1.0);
      }
    } else {
      for (var i = 0u; i < 4u; i++) {
        let q = prism(f.id, local(f.id, rayAt(f.px, i)));
        t[i] = q.x;
        z = max(z, (q.y + q.z) * 0.5);
      }
    }
  } else {
    let n = select(u32(scene.view.w), 1u, RELIEF);
    for (var i = 0u; i < n; i++) {
      let q = walls(f.id, local(f.id, rayAt(f.px, i)), stride(f.id, f.px, i));
      t[i] = q.x;
      z = q.y / max(q.x, 1e-6);
    }
    if (n == 1u) { t = t.xxxx; } else if (n == 2u) { t = t.xyxy; }
  }
  if (max(max(t.x, t.y), max(t.z, t.w)) <= 0.0) { discard; }
  let m = vec4f(hulls[f.id].m.x, fract(hulls[f.id].m.y), hulls[f.id].m.z, baseOf(hulls[f.id].m.y));
  let dens = t * m.x * fade(z);
  let mean = dot(dens, vec4f(0.25));
  var out: Plate;
  out.p = dens * m.y;
  out.c = dens * (1.0 - m.y);
  out.k = vec4f(mean * classOf(m.w), mean * partOf(m.z).w, 0.0);
  return out;
}
