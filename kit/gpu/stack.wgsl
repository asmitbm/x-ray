@group(0) @binding(0) var sa: texture_2d<f32>;
@group(0) @binding(1) var sb: texture_2d<f32>;
@group(0) @binding(2) var sc: texture_2d<f32>;
@group(0) @binding(3) var sd: texture_2d<f32>;
@group(0) @binding(4) var ta: texture_2d<f32>;
@group(0) @binding(5) var tb: texture_2d<f32>;
@group(0) @binding(6) var<uniform> turn: vec4f;
fn far(i: vec2i) -> vec2f {
  let a = textureLoad(ta, clamp(i, vec2i(0), vec2i(textureDimensions(ta)) - 1), 0);
  return vec2f(a.w / max(a.y, 1e-4), a.y);
}
fn slab(t: texture_2d<f32>, i: vec2i) -> vec4f { return textureLoad(t, clamp(i, vec2i(0), vec2i(textureDimensions(t)) - 1), 0); }
fn ahead(v: vec4f) -> vec4f { return vec4f(0.0, v.x, v.x + v.y, v.x + v.y + v.z); }
fn glint(i: vec2i) -> f32 {
  let o = vec4f(1.0);
  let a = slab(sa, i);
  let b = slab(sb, i);
  let c = slab(sc, i);
  let d = slab(sd, i);
  let ab = dot(a, o);
  let bc = ab + dot(b, o);
  let cd = bc + dot(c, o);
  let wa = exp(-ahead(a) - 2.0 * a);
  let wb = exp(-ahead(b) - ab - 2.0 * b);
  let wc = exp(-ahead(c) - bc - 2.0 * c);
  let wd = exp(-ahead(d) - cd - 2.0 * d);
  var rise = vec2f(dot(a, wa) + dot(b, wb) + dot(c, wc) + dot(d, wd), cd + dot(d, o));
  let near = array<vec2i, 7>(vec2i(1, 0), vec2i(0, 1), vec2i(1, 1), vec2i(3, 0), vec2i(-2, 1), vec2i(0, -2), vec2i(1, 3));
  for (var k = 0; k < 7; k++) {
    let q = i + near[k];
    let na = slab(sa, q);
    let nb = slab(sb, q);
    let nc = slab(sc, q);
    let nd = slab(sd, q);
    rise += vec2f(dot(na, wa) + dot(nb, wb) + dot(nc, wc) + dot(nd, wd), dot(na + nb + nc + nd, o)) * select(-1.0, 1.0, k < 3);
  }
  let v = turn.w * sign(rise.x) * min(abs(rise.x), abs(rise.y)) * 0.25;
  return v * select(0.3, 1.0, v > 0.0) / (1.0 + abs(v) * 2.5);
}
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let i = vec2i(at.xy);
  let o = vec4f(1.0);
  let tau = max(0.0, dot(textureLoad(sa, i, 0) + textureLoad(sb, i, 0) + textureLoad(sc, i, 0) + textureLoad(sd, i, 0), o));
  let whole = 1.0 - exp(-tau);
  let a = textureLoad(ta, i, 0);
  let k = whole / max(a.y, 1e-4);
  let here = far(i).x;
  var dark = 0.0;
  for (var j = 0; j < 8; j++) {
    let t = fract((f32(j) + turn.x * 0.618034) / 8.0 + turn.x * 0.381966);
    let th = (f32(j) + fract(turn.x * 0.754878)) * 0.785398;
    let r = turn.y * (0.12 + 0.88 * t);
    let q = far(i + vec2i(vec2f(cos(th), sin(th)) * r - vec2f(0.32, 0.42) * r));
    dark += clamp((here - q.x) * 14.0, 0.0, 1.0) * q.y * (1.0 - 0.6 * t);
  }
  let shade = 1.0 - 0.8 * clamp(dark / 5.0, 0.0, 1.0);
  var line = 0.0;
  if (turn.w > 0.0) { line = glint(i); }
  if (turn.z > 0.5) { return vec4f(a.x * shade * min(k, 4.0) + line, whole, a.z * min(k, 4.0), 0.0); }
  return vec4f((a.x * shade + a.z) * min(k, 4.0) + line, whole, textureLoad(tb, i, 0).xy * min(k, 4.0));
}
