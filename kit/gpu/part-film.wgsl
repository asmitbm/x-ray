struct Plate { @location(0) p: vec4f, @location(1) c: vec4f, @location(2) k: vec4f }
@fragment fn fs_main(f: Part) -> Plate {
  var t = vec4f(0.0);
  let n = u32(scene.cue.w);
  if (TYPE == 5u) {
    let w = cross(f.b.xyz, f.e.xyz);
    var deep = f.a.z;
    for (var i = 0u; i < n; i++) {
      let s = taperOf(f, w, sightAt(f.px, i, f.a.xyz));
      let iv = both(both(s.slab, s.cut), s.outer);
      t[i] = max(span(iv) - span(both(iv, s.inner)), 0.0) * s.len;
      if (iv.x < iv.y) { deep = f.a.z + (iv.x + iv.y) * 0.5; }
    }
    if (n == 2u) { t = t.xyxy; }
    if (max(max(t.x, t.y), max(t.z, t.w)) <= 0.0) { discard; }
    t *= fade(deep - scene.cone.x - scene.cone.z);
  } else {
    for (var i = 0u; i < n; i++) { t[i] = chord(f, rayAt(f.px, i)); }
    if (n == 2u) { t = t.xyxy; }
    if (TYPE == 1u) { if (all(abs(t) < vec4f(1e-6))) { discard; } } else if (max(max(t.x, t.y), max(t.z, t.w)) <= 0.0) { discard; }
    if (scene.cue.x > 0.001) {
      let iv = extent(f, rayAt(f.px, 0u));
      if (iv.x < iv.y) { t *= fade((iv.x + iv.y) * 0.5); }
    }
  }
  let dens = t * f.m.x;
  let mean = dot(dens, vec4f(0.25));
  var out: Plate;
  out.p = dens * f.m.y;
  out.c = dens * (1.0 - f.m.y);
  out.k = vec4f(mean * classOf(f.m.w), mean * f.m.z, 0.0);
  return out;
}
