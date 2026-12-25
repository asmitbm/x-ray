@fragment fn fs_main(f: Shell) -> Slabs {
  let v = rayAt(f.px, 0u);
  let r = local(f.id, v);
  let share = fract(hulls[f.id].m.y);
  let m = vec2f(share, 1.0 - share) * hulls[f.id].m.x;
  if (isPrism(f.id)) {
    let q = prism(f.id, r);
    if (q.x <= 0.0) { discard; }
    return lay(v.o.z + v.d.z * q.y, v.o.z + v.d.z * q.z, opacity(m, q.x));
  }
  let found = segsOf(f.id, r, stride(f.id, f.px, 0u));
  let n = i32(found.n);
  if (n == 0) { discard; }
  var s = Slabs(vec4f(0.0), vec4f(0.0), vec4f(0.0), vec4f(0.0));
  for (var i = 0; i < n; i++) {
    let w = found.s[i];
    let l = lay(v.o.z + v.d.z * w.x, v.o.z + v.d.z * w.y, opacity(m, (w.y - w.x) * w.z));
    s.a += l.a;
    s.b += l.b;
    s.c += l.c;
    s.d += l.d;
  }
  return s;
}
