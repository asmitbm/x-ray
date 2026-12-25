@fragment fn fs_main(f: Part) -> Slabs {
  if (TYPE == 5u) {
    let v = taperOf(f, cross(f.b.xyz, f.e.xyz), sightAt(f.px, 0u, f.a.xyz));
    let s = taperSegs(v);
    if (s.x >= s.y) { discard; }
    let mix2 = vec2f(f.m.y, 1.0 - f.m.y) * f.m.x * v.len;
    var one = lay(f.a.z + s.x, f.a.z + s.y, opacity(mix2, s.y - s.x));
    if (s.z < s.w) { let two = lay(f.a.z + s.z, f.a.z + s.w, opacity(mix2, s.w - s.z)); one.a += two.a; one.b += two.b; one.c += two.c; one.d += two.d; }
    return one;
  }
  let r = rayAt(f.px, 0u);
  let t = chord(f, r);
  if (t <= 0.0) { discard; }
  let iv = extent(f, r);
  let k = wholeOf(f, r, iv) / max(span(iv), 1e-6);
  return lay(r.o.z + r.d.z * iv.x, r.o.z + r.d.z * iv.y, opacity(vec2f(f.m.y, 1.0 - f.m.y) * f.m.x, t * k) / k);
}
