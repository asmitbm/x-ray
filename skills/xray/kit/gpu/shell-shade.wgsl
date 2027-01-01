fn slope(k: u32, p: vec3f, e: f32) -> vec3f {
  let h = vec2f(e, -e);
  let g = h.xyy * bodyAt(k, p + h.xyy, false) + h.yyx * bodyAt(k, p + h.yyx, false) + h.yxy * bodyAt(k, p + h.yxy, false) + h.xxx * bodyAt(k, p + h.xxx, false);
  return normalize(toView(g) + vec3f(0.0, 0.0, -1e-7));
}
fn skinNormal(k: u32, p: vec3f) -> vec3f {
  let f = hulls[k].face[0];
  let q = p - f.box.xyz;
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let at = q.xy / max(flat, 1e-4);
  let uv = vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518);
  let s = patchField(f.map.x, f.map.y, uv);
  let c = patchField(f.map.z, f.map.y, uv);
  if (hulls[k].m.w > 1.5 && abs(trimAt(k, p)) < 0.5 * min(abs(r - s.x), abs(r - c.x))) {
    let h = vec2f(0.2, -0.2);
    return normalize(toView(h.xyy * trimAt(k, p + h.xyy) + h.yyx * trimAt(k, p + h.yyx) + h.yxy * trimAt(k, p + h.yxy) + h.xxx * trimAt(k, p + h.xxx)) + vec3f(0.0, 0.0, -1e-7));
  }
  let g = select(s, c, abs(r - c.x) < abs(r - s.x)).yz * vec2f(0.149207759 / co, 0.298415518) / r;
  let n = q / r - g.x * vec3f(-at.y, at.x, 0.0) - g.y * vec3f(-up * at.x, -up * at.y, co);
  return normalize(toView(n) + vec3f(0.0, 0.0, -1e-7));
}
@fragment fn fs_main(f: Shell) -> Lit {
  let v = rayAt(f.px, 0u);
  let r = local(f.id, v);
  let m = vec4f(hulls[f.id].m.x, fract(hulls[f.id].m.y), hulls[f.id].m.z, baseOf(hulls[f.id].m.y));
  let mix2 = vec2f(m.y, 1.0 - m.y) * m.x;
  let hot = partOf(m.z).w;
  if (isPrism(f.id)) {
    let q = prism(f.id, r);
    if (q.x <= 0.0) { discard; }
    let face = hulls[f.id].face[0];
    let p = r.o + r.d * q.y;
    let a = seen(veilAt(f.at.xy), v.o.z + v.d.z * q.y, v.o.z + v.d.z * q.z, opacity(mix2, q.x));
    if (a < FAINT) { discard; }
    var n = vec3f(0.0);
    let cap = abs(axisOf(face.span.z, p) - face.span.x) - face.span.y;
    let c = flatOf(face.span.z, p);
    let e = max(face.box.z, face.box.w) / face.map.y;
    let up = select(select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 1.0, 0.0), face.span.z < 1.5), vec3f(0.0, 0.0, 1.0), face.span.z < 0.5) * sign(axisOf(face.span.z, p) - face.span.x);
    let flat = cap > -max(1e-3, 0.02 * face.span.y);
    let edge = select(1.0, clamp(1.0 + outlineAt(face, c) / round2(1e9), 0.0, 1.0), flat);
    if (flat && edge <= 0.0) { n = up; }
    else {
      let g = vec2f(outlineAt(face, c + vec2f(e, 0.0)) - outlineAt(face, c - vec2f(e, 0.0)), outlineAt(face, c + vec2f(0.0, e)) - outlineAt(face, c - vec2f(0.0, e)));
      n = select(select(vec3f(0.0, g), vec3f(g.x, 0.0, g.y), face.span.z < 1.5), vec3f(g, 0.0), face.span.z < 0.5);
      n = normalize(n + vec3f(0.0, 0.0, 1e-9)) * edge * edge + select(vec3f(0.0), up, flat);
    }
    return shine(v, q.y, normalize(toView(n) + vec3f(0.0, 0.0, -1e-6)), a, m.w, hot);
  }
  let found = segsOf(f.id, r, stride(f.id, f.px, 0u));
  let n = i32(found.n);
  if (n == 0) { discard; }
  var out = Lit(vec4f(0.0), vec4f(0.0));
  let face = hulls[f.id].face[0];
  let e = max(face.box.z, face.box.w) / face.map.y * 2.0;
  let veil = veilAt(f.at.xy);
  for (var i = 0; i < n; i++) {
    let w = found.s[i];
    let a = seen(veil, v.o.z + v.d.z * w.x, v.o.z + v.d.z * w.y, opacity(mix2, (w.y - w.x) * w.z));
    if (a < FAINT) { continue; }
    var up = vec3f(0.0);
    if (isHollow(f.id)) { up = skinNormal(f.id, r.o + r.d * w.x); } else { up = slope(f.id, r.o + r.d * w.x, e); }
    let l = shine(v, w.x, up, a, m.w, hot);
    out.a += l.a;
    out.b += l.b;
  }
  if (out.a.y <= 0.0) { discard; }
  return out;
}
