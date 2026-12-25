struct Shell {
  @builtin(position) at: vec4f,
  @location(0) @interpolate(linear) px: vec2f,
  @location(1) @interpolate(flat) id: u32,
}
@vertex fn vs_main(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> Shell {
  let lo = hulls[ii].lo.xyz;
  let hi = hulls[ii].hi.xyz;
  let own = partOf(hulls[ii].m.z);
  let st = own.xyz;
  if (scene.more.y > 0.5 && own.w < 0.5) { var none: Shell; none.at = vec4f(2.0, 2.0, 0.0, 1.0); return none; }
  var a = vec2f(1e9);
  var b = vec2f(-1e9);
  for (var i = 0u; i < 8u; i++) {
    let q = toView(select(lo, hi, vec3<bool>((i & 1u) > 0u, (i & 2u) > 0u, (i & 4u) > 0u)) + st);
    let p = toPx(q);
    let e = padPx(q, 0.0);
    a = min(a, p - e);
    b = max(b, p + e);
  }
  var out: Shell;
  out.id = ii;
  out.px = mix(a, b, vec2f(f32((0x32u >> vi) & 1u), f32((0x2cu >> vi) & 1u)));
  out.at = toClip(out.px);
  return out;
}
fn local(k: u32, r: Ray) -> Ray { return Ray(toWorld(r.o) - partOf(hulls[k].m.z).xyz, toWorld(r.d)); }
fn boxOf(k: u32, r: Ray) -> vec2f {
  let d = select(r.d, vec3f(1e-7), abs(r.d) < vec3f(1e-7));
  let t0 = (hulls[k].lo.xyz - r.o) / d;
  let t1 = (hulls[k].hi.xyz - r.o) / d;
  let a = min(t0, t1);
  let b = max(t0, t1);
  return vec2f(max(a.x, max(a.y, a.z)), min(b.x, min(b.y, b.z)));
}
fn isPrism(k: u32) -> bool { return hulls[k].m.w < 1.5 && hulls[k].lo.w <= 0.0 && hulls[k].face[0].span.w < 0.5 && hulls[k].face[0].span.z < 2.5; }
struct Crossing { ta: f32, tb: f32, q: vec2f, dq: vec2f }
fn crossing(k: u32, r: Ray) -> Crossing {
  let f = hulls[k].face[0];
  let oz = axisOf(f.span.z, r.o) - f.span.x;
  var dz = axisOf(f.span.z, r.d);
  dz = select(dz, 1e-7, abs(dz) < 1e-7);
  let box = boxOf(k, r);
  let e0 = (-f.span.y - oz) / dz;
  let e1 = (f.span.y - oz) / dz;
  return Crossing(max(box.x, min(e0, e1)), min(box.y, max(e0, e1)), flatOf(f.span.z, r.o), flatOf(f.span.z, r.d));
}
fn prism(k: u32, r: Ray) -> vec3f {
  let f = hulls[k].face[0];
  let oz = axisOf(f.span.z, r.o) - f.span.x;
  var dz = axisOf(f.span.z, r.d);
  dz = select(dz, 1e-7, abs(dz) < 1e-7);
  let box = boxOf(k, r);
  let e0 = (-f.span.y - oz) / dz;
  let e1 = (f.span.y - oz) / dz;
  let ta = max(box.x, min(e0, e1));
  let tb = min(box.y, max(e0, e1));
  if (tb <= ta) { return vec3f(0.0); }
  let dq = flatOf(f.span.z, r.d);
  let slide = length(dq);
  let far = slide * (tb - ta);
  let start = flatOf(f.span.z, r.o) + dq * ta;
  let go = dq / max(slide, 1e-6);
  var d = outlineAt(f, start);
  if (far < 1e-4) { return select(vec3f(0.0), vec3f(tb - ta, ta, tb), d < 0.0); }
  let least = max(f.box.z, f.box.w) / f.map.y;
  var s = 0.0;
  var inside = 0.0;
  var first = 1e9;
  for (var i = 0; i < 40; i++) {
    let step = min(max(abs(d) * 0.98, max(least, select(0.0, (far - s) / f32(40 - i), i > 23))), far - s);
    let e = outlineAt(f, start + go * (s + step));
    if (min(d, e) < 0.0) {
      let part = clamp(d / (d - e + select(1e-9, -1e-9, d < e)), 0.0, 1.0);
      let into = select(0.0, part, d >= 0.0);
      inside += step * (select(1.0, part, e >= 0.0) - into);
      first = min(first, s + step * into);
    }
    s += step;
    d = e;
    if (s >= far - 1e-5) { break; }
  }
  if (inside <= 0.0) { return vec3f(0.0); }
  return vec3f(inside / slide, ta + first / slide, tb);
}
fn cut(a: vec2f, b: vec2f) -> vec2f {
  if ((a.x >= 0.0 && b.x >= 0.0) || (a.y <= 0.0 && b.y <= 0.0)) { return vec2f(1.0, 0.0); }
  var t = vec2f(0.0, 1.0);
  if (a.x >= 0.0) { t.x = a.x / (a.x - b.x); } else if (b.x >= 0.0) { t.y = a.x / (a.x - b.x); }
  if (a.y <= 0.0) { t.x = max(t.x, a.y / (a.y - b.y)); } else if (b.y <= 0.0) { t.y = min(t.y, a.y / (a.y - b.y)); }
  return t;
}
fn orbOf(k: u32, r: Ray, rad: f32) -> vec2f {
  let m = r.o - hulls[k].face[0].box.xyz;
  let b = dot(m, r.d);
  let w = m - r.d * b;
  let disc = rad * rad - dot(w, w);
  if (rad <= 0.0 || disc < 0.0) { return vec2f(1e9, -1e9); }
  let s = sqrt(disc);
  return vec2f(-b - s, -b + s);
}
struct March { t: f32, end: f32, at: vec2f, begin: f32, on: bool, more: bool, far: f32, level: vec3f }
override RELIEF: bool = false;
fn isRelief(k: u32) -> bool { return RELIEF; }
fn reach(f: Face, p: vec3f, d: vec3f, above: bool, level: f32) -> vec2f {
  let s = select(-1.0, 1.0, f.span.w < 1.5 || (f.span.w > 2.5 && f.span.w < 3.5));
  let z = p.z * s;
  let v = select(d.z * s, -d.z * s, above);
  let uv = clamp((p.xy - f.box.xy) / f.box.zw, vec2f(0.0), vec2f(0.9999));
  let at = u32(f.map.z) + select(21840u, 0u, above);
  for (var i = u32(max(level, 1.0)) - 1u; i < 6u; i++) {
    let m = 4u << i;
    let c = vec2u(uv * f32(m));
    let h = fields[at + (m * m - 16u) / 3u + c.y * m + c.x];
    let gap = select(h - z, z - h, above);
    if (gap > 0.0) { return vec2f(min(min(f.box.z, f.box.w) / (max(length(d.xy), 1e-4) * f32(m)), select(1e9, gap / v, v > 1e-6)), f32(i)); }
  }
  return vec2f(0.0, 6.0);
}
fn ahead(f: Face, p: vec3f, d: vec3f, v: f32, level: f32) -> vec2f {
  if (v <= 0.0) { return vec2f(0.0, level); }
  if (f.map.z > 0.5) { return reach(f, p, d, true, level); }
  return vec2f(v * 0.98, level);
}
fn within(f: Face, p: vec3f, q: vec3f, d: vec3f, v: f32, w: f32, wall: f32, level: f32) -> vec2f {
  if (f.map.z > 0.5) { return reach(f, select(q, p, isCap(f)), d, false, level); }
  return vec2f(select(max(-w - wall, 0.0), -v, isCap(f) || wall <= 0.0), level);
}
fn relief(k: u32, p: vec3f, d: vec3f, level: vec3f) -> array<vec3f, 2> {
  let wall = hulls[k].lo.w;
  let fillet = hulls[k].hi.w;
  let soft = max(fillet, 0.5);
  let n = hulls[k].m.w;
  let a = hulls[k].face[0];
  let b = hulls[k].face[1];
  let c = hulls[k].face[2];
  var v = vec3f(faceAt(a, p, fillet, false), -1e4, -1e4);
  var all = v.x;
  if (n > 1.5) { v.y = faceAt(b, p, fillet, false); all = smax(all, v.y, soft); }
  if (n > 2.5) { v.z = faceAt(c, p, fillet, false); all = smax(all, v.z, soft); }
  let cell = max(select(0.0, min(a.box.z, a.box.w), a.map.z > 0.5), select(0.0, min(b.box.z, b.box.w), n > 1.5 && b.map.z > 0.5)) * 0.0078125 / max(length(d.xy), 1e-4);
  if (all > 0.0) {
    let x = ahead(a, p, d, v.x, level.x);
    let y = ahead(b, p, d, v.y, level.y);
    let z = ahead(c, p, d, v.z, level.z);
    return array<vec3f, 2>(vec3f(all, select(1e6, all + wall, wall > 0.0), max(max(x.x, max(y.x, z.x)), min(all * 0.9, cell))), vec3f(x.y, y.y, z.y));
  }
  var w = v;
  var q = p;
  if (hulls[k].open0.x > -0.5 || hulls[k].open1.x > -0.5) {
    q = openAt(hulls[k].open1, openAt(hulls[k].open0, p));
    w = vec3f(faceAt(a, q, fillet, true), -1e4, -1e4);
    if (n > 1.5) { w.y = faceAt(b, q, fillet, true); }
    if (n > 2.5) { w.z = faceAt(c, q, fillet, true); }
  }
  if (isCap(a)) { w.x = -1e4; }
  if (isCap(b)) { w.y = -1e4; }
  if (isCap(c)) { w.z = -1e4; }
  var skin = w.x;
  if (n > 1.5) { skin = smax(skin, w.y, soft); }
  if (n > 2.5) { skin = smax(skin, w.z, soft); }
  let inner = select(1e6, skin + wall, wall > 0.0);
  if (wall > 0.0 && inner > 0.0) { return array<vec3f, 2>(vec3f(all, inner, min(-all, inner) * 0.96), level); }
  let x = within(a, p, q, d, v.x, w.x, wall, level.x);
  var y = vec2f(1e9, level.y);
  var z = vec2f(1e9, level.z);
  if (n > 1.5) { y = within(b, p, q, d, v.y, w.y, wall, level.y); }
  if (n > 2.5) { z = within(c, p, q, d, v.z, w.z, wall, level.z); }
  return array<vec3f, 2>(vec3f(all, inner, max(min(x.x, min(y.x, z.x)), min(select(-all, -inner, wall > 0.0) * 0.9, cell))), vec3f(x.y, y.y, z.y));
}
fn setOff(k: u32, r: Ray) -> March {
  let box = boxOf(k, r);
  let p = r.o + r.d * box.x;
  if (isRelief(k)) { let at = relief(k, p, r.d, vec3f(0.0)); return March(box.x, box.y, at[0].xy, 0.0, false, box.y > box.x, at[0].z, at[1]); }
  return March(box.x, box.y, skins(k, p), 0.0, false, box.y > box.x, 0.0, vec3f(0.0));
}
fn advance(m: ptr<function, March>, k: u32, r: Ray, least: f32) -> vec2f {
  var done = vec2f(1.0, 0.0);
  let wary = hulls[k].face[0].map.w > 1.5;
  let high = isRelief(k);
  let step = min(max(select(select(abs(max((*m).at.x, -(*m).at.y)) * 0.96, min(abs((*m).at.x), abs((*m).at.y)) * 0.7, wary), (*m).far, high), least), (*m).end - (*m).t);
  let next = (*m).t + step;
  let p = r.o + r.d * next;
  var b = vec2f(0.0);
  if (high) { let q = relief(k, p, r.d, (*m).level); b = q[0].xy; (*m).far = q[0].z; (*m).level = q[1]; } else { b = skins(k, p); }
  let c = cut((*m).at, b);
  if (c.y > c.x) {
    let lo = (*m).t + step * c.x;
    if ((*m).on && c.x > 0.0) { done = vec2f((*m).begin, (*m).t); (*m).on = false; }
    if (!(*m).on) { (*m).begin = lo; (*m).on = true; }
    if (c.y < 1.0) { done = vec2f((*m).begin, (*m).t + step * c.y); (*m).on = false; }
  } else if ((*m).on) { done = vec2f((*m).begin, (*m).t); (*m).on = false; }
  (*m).t = next;
  (*m).at = b;
  if (next >= (*m).end - 1e-5 - 1e-6 * abs((*m).end)) {
    (*m).more = false;
    if ((*m).on) { done = vec2f((*m).begin, next); (*m).on = false; }
  }
  return done;
}
fn stride(k: u32, px: vec2f, i: u32) -> f32 {
  let most = scene.look.w / scene.view.x;
  let wall = hulls[k].lo.w;
  let at = vec2u(px);
  let four = f32((at.x ^ at.y) & 1u) * 0.5 + f32(at.y & 1u) * 0.25;
  return select(most, min(most, select(0.4, wall * 0.6, wall > 0.0)), abs(hulls[k].face[0].map.w - 1.0) < 0.5) * (0.55 + 0.9 * fract(four + (scene.rays[i].z + 2.0 * scene.rays[i].w) * 91.7));
}
struct Bulge { f: f32, k: f32, w: f32 }
fn bulge(k: u32, q: vec3f, d: vec3f) -> Bulge {
  let f = hulls[k].face[0];
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let s = patchField(f.map.x, f.map.y, vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518));
  let turn = s.yz * vec2f(0.149207759, 0.298415518);
  let at = q.xy / max(flat, 1e-4);
  let az = (at.x * d.y - at.y * d.x) / (r * co);
  let el = (co * d.z - up * dot(at, d.xy)) / r;
  return Bulge(r - s.x, dot(q, d) / r - turn.x * az - turn.y * el, hulls[k].lo.w * sqrt(1.0 + (turn.x * turn.x / (co * co) + turn.y * turn.y) / (s.x * s.x)));
}
fn isOrb(k: u32) -> bool { return hulls[k].face[0].map.w > 2.5; }
override LIST: bool = true;
struct Segs { n: u32, sum: vec2f, s: array<vec3f, 6> }
fn kept(k: u32, r: Ray, a: f32, b: f32) -> f32 {
  let n = hulls[k].m.w;
  if (n < 1.5) { return 1.0; }
  let fine = 0.7 / scene.view.x;
  let parts = clamp(ceil((b - a) / max(hulls[k].face[0].box.w * 0.01, fine)), 1.0, 4.0);
  let w = (b - a) / parts;
  var sum = 0.0;
  for (var i = 0.0; i < parts; i += 1.0) {
    let p = r.o + r.d * (a + w * (i + 0.5));
    var d = faceAt(hulls[k].face[1], p, 0.0, false);
    if (n > 2.5) { d = max(d, faceAt(hulls[k].face[2], p, 0.0, false)); }
    sum += clamp(0.5 - d / max(fine, w), 0.0, 1.0);
  }
  return sum / parts;
}
fn keep(o: ptr<function, Segs>, k: u32, r: Ray, a: f32, b: f32) {
  if (b <= a) { return; }
  let c = kept(k, r, a, b);
  if (!LIST) { (*o).sum += (b - a) * c * vec2f(1.0, (a + b) * 0.5); return; }
  if ((*o).n > 5u || c <= 0.0) { return; }
  (*o).s[(*o).n] = vec3f(a, b, c);
  (*o).n++;
}
fn orbit(k: u32, r: Ray) -> Segs {
  var out: Segs;
  out.n = 0u;
  let f = hulls[k].face[0];
  var box = boxOf(k, r);
  let full = orbOf(k, r, f.span.y);
  box = vec2f(max(box.x, full.x), min(box.y, full.y));
  if (box.y <= box.x) { return out; }
  let small = f.box.w * 0.027;
  let o = r.o - f.box.xyz;
  var t = box.x;
  var a = bulge(k, o + r.d * t, r.d);
  var open = vec2f(0.0);
  var on = false;
  for (var i = 0; i < 26 && t < box.y; i++) {
    let step = min(max(select(max(-a.f - a.w, 0.0), a.f, a.f > 0.0) * 0.95, small), box.y - t);
    let b = bulge(k, o + r.d * (t + step), r.d);
    let far = 1.25 * step;
    if (a.f + b.f > far || (a.f + b.f + far) * 0.5 < -max(a.w, b.w)) {
      if (on) { keep(&out, k, r, open.x, open.y); on = false; }
    } else {
      var v0 = vec2f(a.f, a.f + a.w);
      for (var j = 1; j < 6; j++) {
        let e = f32(j) * 0.2;
        let g = 1.0 - e;
        let v = g * g * (1.0 + 2.0 * e) * a.f + g * g * e * step * a.k + e * e * (3.0 - 2.0 * e) * b.f - e * e * g * step * b.k;
        let v1 = vec2f(v, v + mix(a.w, b.w, e));
        let c = cut(v0, v1);
        let from_ = t + step * (e - 0.2);
        if (c.y > c.x) {
          if (on && c.x > 0.0) { keep(&out, k, r, open.x, open.y); on = false; }
          if (!on) { open.x = from_ + step * 0.2 * c.x; on = true; }
          open.y = from_ + step * 0.2 * c.y;
          if (c.y < 1.0) { keep(&out, k, r, open.x, open.y); on = false; }
        } else if (on) { keep(&out, k, r, open.x, open.y); on = false; }
        v0 = v1;
      }
    }
    t += step;
    a = b;
    if (t >= box.y - 1e-5 * abs(box.y)) { break; }
  }
  if (on) { keep(&out, k, r, open.x, open.y); }
  return out;
}
const SMALL = 0.5;
const REACH = 1.2;
const FINE_ENOUGH = 2.5;
struct Skins { f: vec2f, k: vec2f }
fn skinsAt(k: u32, p: vec3f, d: vec3f) -> Skins {
  let f = hulls[k].face[0];
  let q = p - f.box.xyz;
  let r = max(length(q), 1e-4);
  let up = clamp(q.z / r, -1.0, 1.0);
  let co = max(sqrt(1.0 - up * up), 0.04);
  let flat = length(q.xy);
  let at = q.xy / max(flat, 1e-4);
  let uv = vec2f(0.5 + angleOf(q.y, q.x) * 0.149207759, 0.5 + angleOf(q.z, flat) * 0.298415518);
  let turn = vec2f((at.x * d.y - at.y * d.x) / co * 0.149207759, (co * d.z - up * dot(at, d.xy)) * 0.298415518) / r;
  let s = patchField(f.map.x, f.map.y, uv);
  let c = patchField(f.map.z, f.map.y, uv);
  let along = dot(q, d) / r;
  return Skins(vec2f(r - s.x, r - c.x), vec2f(along - dot(s.yz, turn), along - dot(c.yz, turn)));
}
fn trimAt(k: u32, p: vec3f) -> f32 {
  let d = faceAt(hulls[k].face[1], p, 0.0, false);
  if (hulls[k].m.w < 2.5) { return d; }
  return max(d, faceAt(hulls[k].face[2], p, 0.0, false));
}
fn piece(o: ptr<function, Segs>, k: u32, r: Ray, a: f32, b: f32) {
  if (b <= a) { return; }
  var c = 1.0;
  var from_ = a;
  var to = b;
  if (hulls[k].m.w > 1.5) {
    let fine = 0.7 / scene.view.x;
    let parts = clamp(ceil((b - a) / max(hulls[k].face[0].box.w * 0.01, fine)), 1.0, 4.0);
    let w = (b - a) / parts;
    var d = trimAt(k, r.o + r.d * a);
    var fresh = d > 0.0;
    c = 0.0;
    for (var i = 1.0; i <= parts; i += 1.0) {
      let e = trimAt(k, r.o + r.d * (a + w * i));
      c += clamp(0.5 - 0.5 * (d + e) / max(abs(e - d), fine), 0.0, 1.0);
      if (d > 0.0 && e < 0.0 && fresh) { from_ = a + w * (i - e / (e - d)); fresh = false; }
      if (d < 0.0 && e > 0.0) { to = a + w * (i - e / (e - d)); }
      d = e;
    }
    c /= parts;
  }
  if (!LIST) { (*o).sum += (b - a) * c * vec2f(1.0, (a + b) * 0.5); return; }
  if ((*o).n > 5u || c <= 0.0) { return; }
  (*o).s[(*o).n] = vec3f(from_, to, (b - a) * c / max(to - from_, 1e-4));
  (*o).n++;
}
fn hollow(k: u32, r: Ray, least: f32) -> Segs {
  var out: Segs;
  out.n = 0u;
  var box = boxOf(k, r);
  let full = orbOf(k, r, hulls[k].face[0].span.y);
  box = vec2f(max(box.x, full.x), min(box.y, full.y));
  if (box.y <= box.x) { return out; }
  let small = max(least, hulls[k].lo.w * SMALL);
  var t = box.x;
  var a = skinsAt(k, r.o + r.d * t, r.d);
  var open = 0.0;
  var on = false;
  var most = 1e9;
  for (var i = 0; i < 40; i++) {
    let hurry = select(0.0, (box.y - t) / f32(40 - i), i > 27);
    let meet = select(vec2f(1e9), -a.f / a.k, a.f * a.k < vec2f(0.0));
    let room = small + REACH * min(abs(a.f.x), abs(a.f.y));
    let go = min(max(min(clamp(min(meet.x, meet.y) * 1.08, small, room), most), hurry), box.y - t);
    let b = skinsAt(k, r.o + r.d * (t + go), r.d);
    if (go > FINE_ENOUGH * small && i < 28 && min(a.f.x * b.f.x, a.f.y * b.f.y) < 0.0) { most = go * 0.4; continue; }
    most = 1e9;
    var v = a.f;
    for (var j = 1; j < 5; j++) {
      let e = f32(j) * 0.25;
      let g = 1.0 - e;
      let w = g * g * (1.0 + 2.0 * e) * a.f + g * g * e * go * a.k + e * e * (3.0 - 2.0 * e) * b.f - e * e * g * go * b.k;
      let c = cut(v, w);
      let from_ = t + go * (e - 0.25);
      if (c.y > c.x) {
        if (on && c.x > 0.0) { piece(&out, k, r, open, from_); on = false; }
        if (!on) { open = from_ + go * 0.25 * c.x; on = true; }
        if (c.y < 1.0) { piece(&out, k, r, open, from_ + go * 0.25 * c.y); on = false; }
      } else if (on) { piece(&out, k, r, open, from_); on = false; }
      v = w;
    }
    t += go;
    a = b;
    if (t >= box.y - 1e-5 * max(1.0, abs(box.y))) { break; }
  }
  if (on) { piece(&out, k, r, open, t); }
  return out;
}
fn paces(k: u32) -> i32 { return select(56, 96, isRelief(k)); }
fn pace(m: March, least: f32, i: i32, most: i32) -> f32 {
  if (most > 56) { return max(least, select(0.0, (m.end - m.t) / f32(most - i), i > 57)); }
  return max(least * exp2(f32(i) * 0.12), (m.end - m.t) / f32(56 - i));
}
fn walls(k: u32, r: Ray, least: f32) -> vec2f {
  if (isOrb(k)) { return orbit(k, r).sum; }
  if (isHollow(k)) { return hollow(k, r, least).sum; }
  var m = setOff(k, r);
  var sum = vec2f(0.0);
  let most = paces(k);
  for (var i = 0; i < most && m.more; i++) {
    let s = advance(&m, k, r, pace(m, least, i, most));
    if (s.y > s.x) { sum += vec2f(s.y - s.x, (s.y * s.y - s.x * s.x) * 0.5); }
  }
  if (m.on) { sum += vec2f(m.t - m.begin, (m.t * m.t - m.begin * m.begin) * 0.5); }
  return sum;
}
fn segsOf(k: u32, r: Ray, least: f32) -> Segs {
  if (isOrb(k)) { return orbit(k, r); }
  if (isHollow(k)) { return hollow(k, r, least); }
  var out: Segs;
  out.n = 0u;
  var walk = setOff(k, r);
  let most = paces(k);
  for (var i = 0; i < most && walk.more && out.n < 5u; i++) {
    let w = advance(&walk, k, r, pace(walk, least, i, most));
    if (w.y > w.x) { out.s[out.n] = vec3f(w, 1.0); out.n++; }
  }
  if (walk.on && walk.t > walk.begin) { out.s[out.n] = vec3f(walk.begin, walk.t, 1.0); out.n++; }
  return out;
}
