fn normalAt(f: Part, r: Ray, t: f32) -> vec3f {
  let p = r.o + r.d * t;
  if (TYPE == 0u) { return normalize(p - f.a.xyz); }
  if (TYPE == 1u) {
    let ab = f.b.xyz - f.a.xyz;
    let long = max(length(ab), 1e-6);
    let a = ab / long;
    let s = dot(p - f.a.xyz, a);
    let pipe = pipeIv(r, f.a.xyz, a, f.a.w);
    if ((s < 0.0 && f.e.w < 0.5) || (s > long && f.c.w < 0.5) || pipe.x > pipe.y || !linked(f)) { return normalize(p - f.a.xyz - a * clamp(s, 0.0, long)); }
    let ahead = t - pipe.x;
    let q = r.o + r.d * select(t, pipe.x, pipe.x > -1e8) - f.a.xyz;
    let on = dot(q, a);
    let g0 = select(a, f.e.xyz, f.e.w > 0.5 && dot(f.e.xyz, a) > 0.9);
    let g1 = select(a, f.c.xyz, f.c.w > 0.5 && dot(f.c.xyz, a) > 0.9);
    let way = normalize(mix(g0, g1, clamp(on / long, 0.0, 1.0)));
    let n = q - a * on;
    let round = normalize(n - way * dot(n, way) - r.d * (1e-5 * f.a.w));
    let ends = smoothstep(1.0, 2.5, ahead / max(long, 4.0 * f.a.w));
    if (ends <= 0.0) { return round; }
    let c = select(f.b.xyz, f.a.xyz, dot(r.d, a) > 0.0);
    let ball = ballIv(r, c, f.a.w);
    return normalize(mix(round, select(-r.d, normalize(r.o + r.d * ball.x - c), ball.x <= ball.y), ends));
  }
  let m = p - f.a.xyz;
  var side3 = vec3f(0.0);
  var ends3 = 1.0;
  if (TYPE == 3u && linked(f)) {
    let b = barOf(f, r);
    if (!b.open) {
      let q = b.o + b.d * b.tube.x;
      let half = f.e.yz;
      let k = min(vec2f(round2(min(half.x, half.y) * 2.0)), half);
      let e = max(abs(q.yz) - (half - k), vec2f(0.0)) / k;
      var side = e * e;
      if (dot(side, side) < 1e-10) { side = select(vec2f(0.0, 1.0), vec2f(1.0, 0.0), abs(q.y) - half.x > abs(q.z) - half.y); }
      let n = vec3f(0.0, normalize(side) * sign(q.yz));
      let n0 = normalize(vec3f(1.0, b.t0));
      let n1 = normalize(vec3f(1.0, b.t1));
      let way = normalize(mix(select(vec3f(1.0, 0.0, 0.0), n0, n0.x > 0.9), select(vec3f(1.0, 0.0, 0.0), n1, n1.x > 0.9), clamp((q.x + b.reach) / max(2.0 * b.reach, 1e-6), 0.0, 1.0)));
      let s = normalize(n - way * dot(n, way));
      side3 = normalize(f.b.xyz * s.x + f.c.xyz * s.y + cross(f.b.xyz, f.c.xyz) * s.z);
      ends3 = smoothstep(1.0, 2.5, (t - b.tube.x) / max(2.0 * b.reach, 4.0 * min(half.x, half.y)));
      if (ends3 <= 0.0) { return side3; }
    }
  }
  if (TYPE == 3u) {
    let w = cross(f.b.xyz, f.c.xyz);
    let q = vec3f(dot(m, f.b.xyz), dot(m, f.c.xyz), dot(m, w));
    let size = vec3f(select(f.e.x, max(abs(q.x), 1e-6), linked(f)), f.e.yz);
    let k = max(f.e.w, round2(min(size.x, min(size.y, size.z)) * 2.0));
    let k3 = min(vec3f(k), size);
    let e = max(abs(q) - (size - k3), vec3f(0.0)) / k3;
    var n = e * e;
    if (dot(n, n) < 1e-10) {
      let g = abs(q) - size;
      let j = max(g.x, max(g.y, g.z));
      n = vec3f(f32(g.x >= j - 1e-6), f32(g.y >= j - 1e-6), f32(g.z >= j - 1e-6));
    }
    n = normalize(n) * sign(q);
    return normalize(mix(side3, normalize(f.b.xyz * n.x + f.c.xyz * n.y + w * n.z), ends3));
  }
  let along = dot(m, f.b.xyz);
  let out = m - f.b.xyz * along;
  if (TYPE == 5u) {
    let far = length(out);
    let gaps = vec3f(abs(far - f.c.x - f.c.y * along), abs(far - f.b.w - f.c.w * along), abs(abs(along) - f.c.z));
    let side = out / max(far, 1e-6);
    var n = normalize(side - f.b.xyz * f.c.y);
    var least = gaps.x;
    if (gaps.y < least && f.b.w > 0.0) { n = -normalize(side - f.b.xyz * f.c.w); least = gaps.y; }
    if (gaps.z < least) { n = f.b.xyz * sign(along); least = gaps.z; }
    if (f.a.w < 1e8) {
      let w = cross(f.b.xyz, f.e.xyz);
      let k = inverseSqrt(1.0 + f.a.w * f.a.w);
      let n1 = (f.e.xyz * f.a.w + w) * k;
      let n2 = (f.e.xyz * f.a.w - w) * k;
      let bits = u32(f.e.w);
      if ((bits & 1u) == 0u && abs(dot(m, n2)) < least) { n = -n2; least = abs(dot(m, n2)); }
      if ((bits & 2u) == 0u && abs(dot(m, n1)) < least) { n = -n1; }
    }
    return n;
  }
  let h = select(f.c.z, f.c.y * 0.5, TYPE == 4u);
  let capped = abs(along) - h > length(out) - f.c.x;
  if (TYPE == 4u && f.c.w > 0.5) {
    let end = f.c.z * 0.5;
    if (abs(along) < end + 1e-3 && length(out) > f.c.x - 0.02) { return normalize(out); }
    let rise = select(f.e.x, f.e.y, along > 0.0);
    if (rise < 0.002) { return f.b.xyz * sign(along); }
    let R = (f.c.x * f.c.x + rise * rise) / (2.0 * rise);
    return normalize(m - f.b.xyz * sign(along) * (end + rise - R));
  }
  if (TYPE == 4u) { return normalize(f.b.xyz * sign(along) + out / max(f.c.x, 1e-6) * 0.7); }
  let k = round2(min(f.c.x, h));
  let side = normalize(out + vec3f(1e-9));
  let cap = f.b.xyz * sign(along);
  if (capped) {
    let edge = clamp(1.0 - (f.c.x - length(out)) / k, 0.0, 1.0);
    let well = select(0.0, clamp(1.0 - (length(out) - f.c.y) / k, 0.0, 1.0), f.c.y > 0.0);
    return normalize(cap + side * (edge * edge - well * well));
  }
  let edge = clamp(1.0 - (h - abs(along)) / k, 0.0, 1.0);
  return normalize(side + cap * edge * edge);
}
fn entry(f: Part, s: Taper, t: f32) -> f32 {
  if (f.e.w < 0.5) { return t; }
  let outer = both(s.slab, s.outer);
  let inner = both(s.slab, s.inner);
  return select(outer.x, inner.y, inner.x < inner.y && t > (inner.x + inner.y) * 0.5);
}
@fragment fn fs_main(f: Part) -> Lit {
  if (f.m.x <= 0.0) { discard; }
  let mix2 = vec2f(f.m.y, 1.0 - f.m.y) * f.m.x;
  if (TYPE == 5u) {
    let v = sightAt(f.px, 0u, f.a.xyz);
    let s = taperOf(f, cross(f.b.xyz, f.e.xyz), v);
    let g = taperSegs(s);
    if (g.x >= g.y) { discard; }
    let veil = veilAt(f.at.xy);
    let a0 = seen(veil, f.a.z + g.x, f.a.z + g.y, opacity(mix2 * s.len, g.y - g.x));
    var a1 = 0.0;
    if (g.z < g.w) { a1 = seen(veil, f.a.z + g.z, f.a.z + g.w, opacity(mix2 * s.len, g.w - g.z)); }
    if (max(a0, a1) < FAINT) { discard; }
    let r = Ray(vec3f(f.a.xy + v.m, f.a.z), vec3f(v.g, 1.0) / s.len);
    var out = Lit(vec4f(0.0), vec4f(0.0));
    if (a0 >= FAINT) { out = shine(r, g.x * s.len, normalAt(f, r, entry(f, s, g.x) * s.len), a0, f.m.w, f.m.z); }
    if (a1 >= FAINT) { let two = shine(r, g.z * s.len, normalAt(f, r, entry(f, s, g.z) * s.len), a1, f.m.w, f.m.z); out.a += two.a; out.b += two.b; }
    return out;
  }
  let r = rayAt(f.px, 0u);
  let t = chord(f, r);
  if (t <= 0.0) { discard; }
  let iv = extent(f, r);
  let k = wholeOf(f, r, iv) / max(span(iv), 1e-6);
  let a = seen(veilAt(f.at.xy), r.o.z + r.d.z * iv.x, r.o.z + r.d.z * iv.y, opacity(mix2, t * k) / k);
  if (a < FAINT) { discard; }
  return shine(r, iv.x, normalAt(f, r, iv.x), a, f.m.w, f.m.z);
}
