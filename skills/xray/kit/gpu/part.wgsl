override TYPE: u32 = 0u;
@group(0) @binding(2) var<storage, read> solids: array<vec4f>;

struct Part {
  @builtin(position) at: vec4f,
  @location(0) @interpolate(linear) px: vec2f,
  @location(1) @interpolate(flat) a: vec4f,
  @location(2) @interpolate(flat) b: vec4f,
  @location(3) @interpolate(flat) c: vec4f,
  @location(4) @interpolate(flat) e: vec4f,
  @location(5) @interpolate(flat) m: vec4f,
}

fn miss() -> vec2f { return vec2f(1.0, 0.0); }
fn both(a: vec2f, b: vec2f) -> vec2f { return vec2f(max(a.x, b.x), min(a.y, b.y)); }
fn span(a: vec2f) -> f32 { return max(0.0, a.y - a.x); }
fn ballIv(r: Ray, c: vec3f, rad: f32) -> vec2f {
  let m = r.o - c;
  let b = dot(m, r.d);
  let w = m - r.d * b;
  let disc = rad * rad - dot(w, w);
  if (disc < 0.0) { return miss(); }
  let s = sqrt(disc);
  return vec2f(-b - s, -b + s);
}
fn slabIv(r: Ray, c: vec3f, a: vec3f, h: f32) -> vec2f {
  let da = dot(r.d, a);
  let oa = dot(r.o - c, a);
  if (abs(da) < 1e-6) { return select(miss(), vec2f(-1e9, 1e9), abs(oa) <= h); }
  let t0 = (-h - oa) / da;
  let t1 = (h - oa) / da;
  return vec2f(min(t0, t1), max(t0, t1));
}
fn pipeIv(r: Ray, c: vec3f, a: vec3f, rad: f32) -> vec2f {
  let m = r.o - c;
  let dp = r.d - a * dot(r.d, a);
  let mp = m - a * dot(m, a);
  let A = dot(dp, dp);
  if (A < 1e-7) { return select(miss(), vec2f(-1e9, 1e9), dot(mp, mp) <= rad * rad); }
  let B = dot(dp, mp) / A;
  let w = mp - dp * B;
  let disc = (rad * rad - dot(w, w)) / A;
  if (disc < 0.0) { return miss(); }
  let s = sqrt(disc);
  return vec2f(-B - s, -B + s);
}
fn capsuleIv(r: Ray, p0: vec3f, p1: vec3f, rad: f32) -> vec2f {
  let ab = p1 - p0;
  let len = length(ab);
  let s0 = ballIv(r, p0, rad);
  if (len < 1e-5) { return s0; }
  let a = ab / len;
  let c = (p0 + p1) * 0.5;
  let s1 = ballIv(r, p1, rad);
  let body = both(pipeIv(r, c, a, rad), slabIv(r, c, a, len * 0.5));
  var t = vec2f(1e9, -1e9);
  if (body.x <= body.y) { t = vec2f(min(t.x, body.x), max(t.y, body.y)); }
  if (s0.x <= s0.y) { t = vec2f(min(t.x, s0.x), max(t.y, s0.y)); }
  if (s1.x <= s1.y) { t = vec2f(min(t.x, s1.x), max(t.y, s1.y)); }
  return select(t, miss(), t.y < t.x);
}
fn foldIv(o: f32, d: f32, most: f32) -> vec2f {
  if (abs(d) < 1e-6) { return select(miss(), vec2f(-1e9, 1e9), o <= most); }
  let t = (most - o) / d;
  return select(vec2f(t, 1e9), vec2f(-1e9, t), d > 0.0);
}
fn canIv(r: Ray, c: vec3f, a: vec3f, rad: f32, h: f32) -> vec2f { return both(pipeIv(r, c, a, rad), slabIv(r, c, a, h)); }
fn sdBox(p: vec3f, b: vec3f, k: f32) -> f32 {
  let q = abs(p) - (b - vec3f(k));
  return length(max(q, vec3f(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0) - k;
}
fn boxIv(r: Ray, c: vec3f, u: vec3f, v: vec3f, h: vec3f, k: f32) -> vec2f {
  let w = cross(u, v);
  let m = r.o - c;
  let lo = vec3f(dot(m, u), dot(m, v), dot(m, w));
  var ld = vec3f(dot(r.d, u), dot(r.d, v), dot(r.d, w));
  ld = select(ld, vec3f(1e-7), abs(ld) < vec3f(1e-7));
  let t0 = (-h - lo) / ld;
  let t1 = (h - lo) / ld;
  let tn = min(t0, t1);
  let tf = max(t0, t1);
  var iv = vec2f(max(tn.x, max(tn.y, tn.z)), min(tf.x, min(tf.y, tf.z)));
  if (iv.x > iv.y) { return miss(); }
  if (k > 0.001) {
    for (var i = 0; i < 6; i++) {
      iv.x += max(sdBox(lo + ld * iv.x, h, k), 0.0);
      iv.y -= max(sdBox(lo + ld * iv.y, h, k), 0.0);
    }
  }
  return iv;
}
fn domeIv(r: Ray, c: vec3f, a: vec3f, rad: f32, te: f32, rise: vec2f) -> vec2f {
  let lo = -te * 0.5 - rise.x;
  let hi = te * 0.5 + rise.y;
  var iv = both(pipeIv(r, c, a, rad), slabIv(r, c + a * (lo + hi) * 0.5, a, (hi - lo) * 0.5));
  if (rise.x > 0.002) { let R = (rad * rad + rise.x * rise.x) / (2.0 * rise.x); iv = both(iv, ballIv(r, c + a * (lo + R), R)); }
  if (rise.y > 0.002) { let R = (rad * rad + rise.y * rise.y) / (2.0 * rise.y); iv = both(iv, ballIv(r, c + a * (hi - R), R)); }
  return iv;
}
fn lensIv(r: Ray, c: vec3f, a: vec3f, rad: f32, tc: f32, te: f32) -> vec2f {
  var iv = canIv(r, c, a, rad, tc * 0.5);
  let hc = (tc - te) * 0.5;
  if (hc > 0.002) {
    let R = (rad * rad + hc * hc) / (2.0 * hc);
    iv = both(iv, both(ballIv(r, c - a * (R - tc * 0.5), R), ballIv(r, c + a * (R - tc * 0.5), R)));
  }
  return iv;
}

struct Sight { g: vec2f, m: vec2f }
struct Taper { slab: vec2f, cut: vec2f, outer: vec2f, inner: vec2f, len: f32 }
fn sightAt(px: vec2f, i: u32, c: vec3f) -> Sight {
  let v = (px - scene.view.yz - scene.rays[i].zw) / scene.view.x;
  let s = scene.axis.xy + scene.rays[i].xy;
  let g = (scene.axis.xy + (v - scene.axis.xy) * scene.cone.w - s) / (scene.cone.y - scene.cone.x);
  return Sight(g, s + g * (c.z - scene.cone.x) - c.xy);
}
fn arcUp(a: vec3f) -> vec3f {
  let s = select(vec3f(1.0, 0.0, 0.0), vec3f(0.0, 0.0, 1.0), abs(a.z) < 0.9);
  return normalize(s - a * dot(a, s));
}
fn wallIv(da: f32, oa: f32, dd: f32, dm: f32, mm: f32, mid: f32, k: f32) -> vec2f {
  let R = mid + k * oa;
  let A0 = dd - da * da * (1.0 + k * k);
  let A = select(A0, 1e-6, abs(A0) < 1e-6);
  let B = dm - da * (oa + k * R);
  let C = mm - oa * oa - R * R;
  let disc = B * B - A * C;
  if (disc <= 0.0) { return select(miss(), vec2f(-1e9, 1e9), A < 0.0); }
  let s = sqrt(disc);
  let q = select(-(B + s), s - B, B < 0.0);
  let ta = q / A;
  let tb = C / q;
  let lo = min(ta, tb);
  let hi = max(ta, tb);
  if (A > 0.0) { return vec2f(lo, hi); }
  return select(vec2f(-1e9, lo), vec2f(hi, 1e9), k * da > 0.0);
}
fn taperOf(f: Part, w: vec3f, s: Sight) -> Taper {
  var out: Taper;
  let dd = 1.0 + dot(s.g, s.g);
  let dm = dot(s.g, s.m);
  let mm = dot(s.m, s.m);
  let oa = dot(s.m, f.b.xy);
  let da0 = dot(s.g, f.b.xy) + f.b.z;
  let da = select(da0, 1e-7, abs(da0) < 1e-7);
  let t0 = (-f.c.z - oa) / da;
  let t1 = (f.c.z - oa) / da;
  out.len = sqrt(dd);
  out.slab = vec2f(min(t0, t1), max(t0, t1));
  out.cut = vec2f(-1e9, 1e9);
  if (f.a.w < 1e8) {
    let du = (dot(s.g, f.e.xy) + f.e.z) * f.a.w;
    let mu = dot(s.m, f.e.xy) * f.a.w;
    let dw = dot(s.g, w.xy) + w.z;
    let mw = dot(s.m, w.xy);
    let d0 = vec2f(du + dw, du - dw);
    let d = select(d0, vec2f(1e-7), abs(d0) < vec2f(1e-7));
    let t = vec2f(-mu - mw, mw - mu) / d;
    let from_ = select(vec2f(-1e9), t, d > vec2f(0.0));
    let to = select(t, vec2f(1e9), d > vec2f(0.0));
    out.cut = vec2f(max(from_.x, from_.y), min(to.x, to.y));
  }
  out.outer = wallIv(da, oa, dd, dm, mm, f.c.x, f.c.y);
  out.inner = miss();
  if (f.b.w > 0.0) { out.inner = wallIv(da, oa, dd, dm, mm, f.b.w, f.c.w); }
  return out;
}
fn taperSegs(s: Taper) -> vec4f {
  let iv = both(s.slab, s.cut);
  let inner = both(iv, s.inner);
  var a = both(iv, s.outer);
  if (a.x >= a.y) { return vec4f(miss(), miss()); }
  if (inner.x >= inner.y) { return vec4f(a, miss()); }
  let b = vec2f(inner.y, a.y);
  a = vec2f(a.x, inner.x);
  if (a.x >= a.y) { return vec4f(b, miss()); }
  return vec4f(a, b);
}

fn linkIv(f: Part, r: Ray, rad: f32) -> vec2f {
  var iv = capsuleIv(r, f.a.xyz, f.b.xyz, rad);
  if (f.c.w > 0.5) { iv = both(iv, foldIv(dot(r.o - f.b.xyz, f.c.xyz), dot(r.d, f.c.xyz), 0.0)); }
  if (f.e.w > 0.5) { iv = both(iv, foldIv(dot(f.a.xyz - r.o, f.e.xyz), -dot(r.d, f.e.xyz), 0.0)); }
  return iv;
}
fn tiltOf(v: f32) -> vec2f {
  let k = v - 1.0;
  let a = floor(k / 2048.0);
  return (vec2f(a, k - a * 2048.0) - vec2f(1024.0)) / 512.0;
}
struct Bar { o: vec3f, d: vec3f, iv: vec2f, tube: vec2f, t0: vec2f, t1: vec2f, reach: f32, open: bool }
fn barOf(f: Part, r: Ray) -> Bar {
  let w = cross(f.b.xyz, f.c.xyz);
  let m = r.o - f.a.xyz;
  var b: Bar;
  b.o = vec3f(dot(m, f.b.xyz), dot(m, f.c.xyz), dot(m, w));
  let d = vec3f(dot(r.d, f.b.xyz), dot(r.d, f.c.xyz), dot(r.d, w));
  b.d = select(d, vec3f(1e-7), abs(d) < vec3f(1e-7));
  b.reach = f.e.x - f.e.z;
  var ends = vec2f(-f.e.x, f.e.x);
  var cut = vec2f(-1e9, 1e9);
  if (f.b.w > 0.5) {
    b.t0 = tiltOf(f.b.w);
    ends.x = -b.reach - dot(abs(b.t0), f.e.yz);
    cut = foldIv(-b.o.x - dot(b.t0, b.o.yz), -b.d.x - dot(b.t0, b.d.yz), b.reach);
  }
  if (f.c.w > 0.5) {
    b.t1 = tiltOf(f.c.w);
    ends.y = b.reach + dot(abs(b.t1), f.e.yz);
    cut = both(cut, foldIv(b.o.x + dot(b.t1, b.o.yz), b.d.x + dot(b.t1, b.d.yz), b.reach));
  }
  let y = vec2f(-f.e.y - b.o.y, f.e.y - b.o.y) / b.d.y;
  let z = vec2f(-f.e.z - b.o.z, f.e.z - b.o.z) / b.d.z;
  b.tube = both(vec2f(min(y.x, y.y), max(y.x, y.y)), vec2f(min(z.x, z.y), max(z.x, z.y)));
  let x = (ends - vec2f(b.o.x)) / b.d.x;
  let along = vec2f(min(x.x, x.y), max(x.x, x.y));
  b.iv = both(both(b.tube, along), cut);
  let hits = select(f.c.w, f.b.w, b.d.x > 0.0);
  b.open = hits < 0.5 && along.x >= b.tube.x && b.iv.x <= along.x + 1e-4;
  return b;
}
fn linked(f: Part) -> bool { return (TYPE == 1u && f.c.w + f.e.w > 0.5) || (TYPE == 3u && f.b.w + f.c.w > 0.5); }
fn corner(i: u32) -> vec2f {
  return vec2f(f32((0x32u >> i) & 1u), f32((0x2cu >> i) & 1u)) * 2.0 - 1.0;
}

@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Part {
  let i0 = solids[ii * 5u];
  let i1 = solids[ii * 5u + 1u];
  let i2 = solids[ii * 5u + 2u];
  let i3 = solids[ii * 5u + 3u];
  let i4 = solids[ii * 5u + 4u];
  let st = partOf(i0.z);
  let k = corner(vi);
  var out: Part;
  if (scene.more.y > 0.5 && st.w < 0.5) { out.at = vec4f(2.0, 2.0, 0.0, 1.0); return out; }
  out.m = vec4f(i0.y, fract(i2.w), st.w, baseOf(i2.w));
  let c = toView(i1.xyz + st.xyz);
  var px: vec2f;
  if (TYPE == 0u) {
    px = toPx(c) + k * (i1.w * stretch(c.z - i1.w) * scene.view.x + padPx(c, i1.w));
    out.a = vec4f(c, i1.w);
  } else if (TYPE == 1u) {
    let p1 = toView(i2.xyz + st.xyz);
    let r = i3.x;
    let e0 = toPx(c);
    let e1 = toPx(p1);
    var dir = e1 - e0;
    let len = length(dir);
    dir = select(vec2f(1.0, 0.0), dir / max(len, 1e-6), len > 1e-4);
    let w = max(r * stretch(c.z - r) * scene.view.x + padPx(c, r), r * stretch(p1.z - r) * scene.view.x + padPx(p1, r));
    px = select(e0 - dir * w, e1 + dir * w, k.x > 0.0) + vec2f(-dir.y, dir.x) * w * k.y;
    let d1 = p1 - c;
    let d2 = toView(i4.xyz + st.xyz) - p1;
    let u1 = select(vec3f(0.0, 0.0, 1.0), d1 / max(length(d1), 1e-9), length(d1) > 1e-6);
    let s = u1 + select(u1, d2 / max(length(d2), 1e-9), length(d2) > 1e-6);
    let fold = vec3f(i1.w, i3.zw);
    out.a = vec4f(c, r);
    out.b = vec4f(p1, i3.y);
    out.c = vec4f(select(u1, s / max(length(s), 1e-9), length(s) > 0.1), i4.w);
    out.e = vec4f(toView(fold), select(0.0, 1.0, dot(fold, fold) > 0.5));
  } else {
    let u = toView(i2.xyz);
    var dir = vec2f(1.0, 0.0);
    var turn = 0.0;
    var along: f32;
    var wide: f32;
    var deep: f32;
    if (TYPE == 3u) {
      let v = toView(i3.xyz);
      let w = cross(u, v);
      var h = i4.xyz;
      let bent = max(select(0.0, dot(abs(tiltOf(i1.w)), h.yz), i1.w > 0.5), select(0.0, dot(abs(tiltOf(i3.w)), h.yz), i3.w > 0.5));
      h.x += max(0.0, bent - h.z);
      let pu = u * h.x;
      let pv = v * h.y;
      let pw = w * h.z;
      let lu = length(pu.xy);
      let lv = length(pv.xy);
      let lw = length(pw.xy);
      let big = select(select(pw.xy, pv.xy, lv >= lw), pu.xy, lu >= max(lv, lw));
      let bl = max(lu, max(lv, lw));
      dir = select(dir, big / max(bl, 1e-6), bl > 1e-6);
      let perp = vec2f(-dir.y, dir.x);
      along = abs(dot(pu.xy, dir)) + abs(dot(pv.xy, dir)) + abs(dot(pw.xy, dir));
      wide = abs(dot(pu.xy, perp)) + abs(dot(pv.xy, perp)) + abs(dot(pw.xy, perp));
      deep = abs(pu.z) + abs(pv.z) + abs(pw.z);
      out.b = vec4f(u, i1.w);
      out.c = vec4f(v, i3.w);
      out.e = i4;
    } else {
      let r = select(i3.x, max(i3.x, i3.y), TYPE == 5u);
      let h = select(i3.z, i3.y * 0.5, TYPE == 4u);
      let ul = length(u.xy);
      dir = select(dir, u.xy / max(ul, 1e-6), ul > 1e-4);
      let perp = vec2f(-dir.y, dir.x);
      along = ul * h + r * sqrt(max(0.0, 1.0 - ul * ul));
      wide = r;
      deep = abs(u.z) * h + r * sqrt(max(0.0, 1.0 - u.z * u.z));
      out.b = vec4f(u, i3.y);
      out.c = vec4f(r, i3.y, i3.z, select(0.0, i3.w, TYPE == 4u));
      out.e = i4;
      if (TYPE == 5u) {
        let p = arcUp(i2.xyz);
        out.b = vec4f(u, (i4.x + i4.y) * 0.5);
        out.c = vec4f((i3.x + i3.y) * 0.5, (i3.y - i3.x) / (2.0 * i3.z), i3.z, (i4.y - i4.x) / (2.0 * i3.z));
        let e = toView(p * cos(i1.w) + cross(i2.xyz, p) * sin(i1.w));
        out.e = vec4f(e, i4.z);
        turn = select(tan(min(i3.w, 1.5707)), 1e9, i3.w > 3.1415);
        let whole = i4.w > 0.5 && along < 2.4 * (ul * h + (r - min(i4.x, i4.y)) * sqrt(max(0.0, 1.0 - ul * ul)));
        if (whole && i4.w > 1.5) { out.at = vec4f(2.0, 2.0, 2.0, 1.0); return out; }
        if (whole) { out.e.w = 0.0; turn = 1e9; }
        if (!whole && i3.w < 0.7) {
          let w3 = cross(u, e);
          let sn = sin(i3.w);
          let cs = cos(i3.w);
          var spots: array<vec2f, 10>;
          for (var j = 0u; j < 2u; j++) {
            let end = select(-1.0, 1.0, j == 1u);
            let o = c + u * (end * i3.z);
            let far = select(i3.x, i3.y, j == 1u);
            let near = select(i4.x, i4.y, j == 1u);
            spots[j * 5u] = toPx(o + (e * cs - w3 * sn) * far);
            spots[j * 5u + 1u] = toPx(o + (e * cs + w3 * sn) * far);
            spots[j * 5u + 2u] = toPx(o + e * (far / cs));
            spots[j * 5u + 3u] = toPx(o + (e * cs - w3 * sn) * near);
            spots[j * 5u + 4u] = toPx(o + (e * cs + w3 * sn) * near);
          }
          let ways = array<vec2f, 3>(spots[1] - spots[0], spots[7] - spots[2], spots[2] - (spots[3] + spots[4]) * 0.5);
          var way = ways[0];
          if (dot(ways[1], ways[1]) > dot(way, way)) { way = ways[1]; }
          if (dot(ways[2], ways[2]) > dot(way, way)) { way = ways[2]; }
          let ln = length(way);
          let d1 = select(vec2f(1.0, 0.0), way / max(ln, 1e-6), ln > 1e-4);
          let d2 = vec2f(-d1.y, d1.x);
          var lo = vec2f(1e9);
          var hi = vec2f(-1e9);
          for (var j = 0u; j < 10u; j++) { let q = vec2f(dot(spots[j], d1), dot(spots[j], d2)); lo = min(lo, q); hi = max(hi, q); }
          let mid = c.z + e.z * r;
          let reach = abs(u.z) * h + r * (sn * abs(w3.z) + (1.0 - cs) * abs(e.z)) + (r - min(i4.x, i4.y)) * abs(e.z);
          let edge = hazePx(mid, reach);
          let q = mix(lo - vec2f(edge), hi + vec2f(edge), k * 0.5 + vec2f(0.5));
          out.a = vec4f(c, turn);
          out.px = d1 * q.x + d2 * q.y;
          out.at = toClip(out.px);
          return out;
        }
      }
    }
    let grow = stretch(c.z - deep) * scene.view.x;
    let pad = padPx(c, deep);
    px = toPx(c) + dir * k.x * (along * grow + pad) + vec2f(-dir.y, dir.x) * k.y * (wide * grow + pad);
    out.a = vec4f(c, turn);
  }
  out.px = px;
  out.at = toClip(px);
  return out;
}

fn slabsOf(f: Part, r: Ray) -> vec2f {
  if (linked(f)) { return barOf(f, r).iv; }
  return boxIv(r, f.a.xyz, f.b.xyz, f.c.xyz, f.e.xyz, f.e.w);
}
fn wholeOf(f: Part, r: Ray, iv: vec2f) -> f32 {
  let got = span(iv);
  if (!linked(f)) { return got; }
  if (TYPE == 1u) { return clamp(span(pipeIv(r, f.a.xyz, normalize(f.b.xyz - f.a.xyz), f.a.w)), got, max(got, 3.0 * f.a.w)); }
  return clamp(span(barOf(f, r).tube), got, max(got, 3.0 * min(f.e.y, f.e.z)));
}
fn chord(f: Part, r: Ray) -> f32 {
  if (TYPE == 0u) { return span(ballIv(r, f.a.xyz, f.a.w)); }
  if (TYPE == 1u) {
    var t = span(linkIv(f, r, f.a.w));
    if (f.b.w > 0.0) { t -= span(linkIv(f, r, f.b.w)); }
    return t;
  }
  if (TYPE == 2u) {
    var t = span(canIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z));
    if (f.c.y > 0.0) { t -= span(canIv(r, f.a.xyz, f.b.xyz, f.c.y, f.c.z)); }
    return t;
  }
  if (TYPE == 3u) { return span(slabsOf(f, r)); }
  if (f.c.w > 0.5) { return span(domeIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z, f.e.xy)); }
  return span(lensIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.y, f.c.z));
}
fn extent(f: Part, r: Ray) -> vec2f {
  if (TYPE == 0u) { return ballIv(r, f.a.xyz, f.a.w); }
  if (TYPE == 1u) { return linkIv(f, r, f.a.w); }
  if (TYPE == 2u) { return canIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z); }
  if (TYPE == 3u) { return slabsOf(f, r); }
  if (f.c.w > 0.5) { return domeIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.z, f.e.xy); }
  return lensIv(r, f.a.xyz, f.b.xyz, f.c.x, f.c.y, f.c.z);
}
