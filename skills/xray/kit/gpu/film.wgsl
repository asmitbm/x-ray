struct Film {
  size: vec4f,
  tone: vec4f,
  mix: vec4f,
  ramp: array<vec4f, 5>,
  mat: array<vec4f, 3>,
  accent: vec4f,
  more: vec4f,
}
@group(0) @binding(0) var<uniform> film: Film;
@group(0) @binding(1) var sharp: texture_2d<f32>;
@group(0) @binding(2) var near: texture_2d<f32>;
@group(0) @binding(3) var far: texture_2d<f32>;
@group(0) @binding(4) var haze: texture_2d<f32>;
@group(0) @binding(5) var linear: sampler;
fn hash(p: vec2f) -> f32 {
  var q = fract(vec3f(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
fn gauss(p: vec2f) -> f32 { return (hash(p) + hash(p + 17.3) + hash(p + 41.7) + hash(p + 83.1) - 2.0) * 1.732; }
fn quanta(p: vec2f) -> f32 {
  let i = floor(p);
  var f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gauss(i), gauss(i + vec2f(1.0, 0.0)), f.x), mix(gauss(i + vec2f(0.0, 1.0)), gauss(i + 1.0), f.x), f.y);
}
fn soft(d: f32, k: f32) -> f32 { return d / (1.0 + abs(d) / k); }
fn ramp(l: f32) -> vec3f {
  let p = clamp(l, 0.0, 1.0) * 4.0;
  let i = u32(min(floor(p), 3.0));
  var f = p - f32(i);
  f = f * f * (3.0 - 2.0 * f) * 0.5 + f * 0.5;
  return mix(film.ramp[i].rgb, film.ramp[i + 1u].rgb, f);
}
fn lg(v: f32) -> f32 { return log(v) / log(10.0); }
fn plain(t: texture_2d<f32>, uv: vec2f) -> vec4f { return textureSampleLevel(t, linear, uv * film.more.yz, 0.0); }
fn crisp(uv: vec2f) -> vec4f {
  if (film.more.w < 0.5) { return plain(sharp, uv); }
  let n = vec2f(textureDimensions(sharp));
  let p = uv * film.more.yz * n;
  let c = floor(p - 0.5) + 0.5;
  let f = p - c;
  let w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  let w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  let w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  let w3 = f * f * (-0.5 + 0.5 * f);
  let mid = w1 + w2;
  let a = (c - 1.0) / n;
  let b = (c + w2 / mid) / n;
  let d = (c + 2.0) / n;
  let sum = textureSampleLevel(sharp, linear, vec2f(b.x, a.y), 0.0) * mid.x * w0.y + textureSampleLevel(sharp, linear, vec2f(a.x, b.y), 0.0) * w0.x * mid.y + textureSampleLevel(sharp, linear, b, 0.0) * mid.x * mid.y + textureSampleLevel(sharp, linear, vec2f(d.x, b.y), 0.0) * w3.x * mid.y + textureSampleLevel(sharp, linear, vec2f(b.x, d.y), 0.0) * mid.x * w3.y;
  let all = mid.x * w0.y + w0.x * mid.y + mid.x * mid.y + w3.x * mid.y + mid.x * w3.y;
  return max(sum / all, vec4f(0.0));
}
fn tint(l: f32, z: vec2f) -> vec3f {
  var w = vec3f(max(1.0 - z.x - z.y, 0.0), z.x, z.y);
  w = w * sqrt(w) * vec3f(1.0, 1.6, 2.6);
  w /= max(w.x + w.y + w.z, 1e-4);
  let hue = film.mat[0].rgb * w.x + film.mat[1].rgb * w.y + film.mat[2].rgb * w.z;
  let k = pow(l, 0.85);
  if (film.mix.x > 0.5) { return mix(mix(film.ramp[0].rgb, hue, min(1.0, k * 1.5)), hue * 0.3, smoothstep(0.55, 1.0, k)); }
  return mix(mix(film.ramp[0].rgb, hue, min(1.0, k * 1.25)), vec3f(1.0), smoothstep(0.7, 1.0, k) * 0.55);
}
fn blueInk(l: f32) -> vec3f {
  let p = clamp(l, 0.0, 1.0) * 3.0;
  let i = u32(min(floor(p), 2.0));
  return mix(film.ramp[i + 1u].rgb, film.ramp[i + 2u].rgb, p - f32(i));
}
fn pinkInk(l: f32) -> vec3f {
  let p = clamp(l, 0.0, 1.0) * 2.0;
  let i = u32(min(floor(p), 1.0));
  return mix(film.mat[i].rgb, film.mat[i + 1u].rgb, p - f32(i));
}
fn riso(l: f32, cover: f32, pink: f32, at: vec2f) -> vec4f {
  let p = at / max(film.size.z, 1.0);
  let fibre = quanta(p * vec2f(0.31, 0.52) + 5.0) + 0.7 * quanta(vec2f(p.x + p.y, p.y - p.x) * vec2f(0.17, 0.4) + 71.0);
  let paper = film.ramp[0].rgb * (1.0 + 0.0042 * fibre + 0.0062 * gauss(floor(p * 1.3)));
  let press = clamp(cover * (1.0 - 0.05 * clamp(quanta(p * 1.1 + 3.0) + 0.4, 0.0, 2.0)), 0.0, 1.0);
  let tone = clamp(pink, 0.0, 1.0);
  let wash = mix(paper, mix(film.ramp[3].rgb, film.mat[1].rgb, tone), min(1.0, press * 1.7) * 0.82);
  return vec4f(mix(wash, mix(blueInk(l), pinkInk(l), tone), smoothstep(0.38, 1.0, press)), 1.0);
}
fn finish(l: f32, z: vec2f, hot: f32) -> vec4f {
  let rgb = select(ramp(l), tint(l, z), film.mix.y > 0.5);
  let k = clamp(hot * 2.2, 0.0, 1.0);
  return vec4f(select(mix(rgb, film.accent.rgb * (0.35 + l), k * 0.9), mix(rgb, film.accent.rgb, k * 0.85), film.mix.x > 0.5), 1.0);
}
@fragment fn fs_film(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let uv = at.xy / film.size.xy;
  let px = 1.5 / film.size.xy;
  let c = crisp(uv);
  let around = (plain(sharp, uv + vec2f(px.x, 0.0)).r + plain(sharp, uv - vec2f(px.x, 0.0)).r + plain(sharp, uv + vec2f(0.0, px.y)).r + plain(sharp, uv - vec2f(0.0, px.y)).r) * 0.25;
  let veil = textureSampleLevel(haze, linear, uv, 0.0).r;
  let I = clamp(pow(10.0, -c.r) + veil, 1e-5, 1.0);
  var x = -lg(I);
  let dpr = max(film.size.z, 1.0);
  let q = 0.62 * gauss(floor(at.xy / max(1.0, floor(dpr * 0.75))) + film.size.w) + 0.78 * quanta(at.xy / dpr * 0.62 + film.size.w);
  x += q * film.mix.z * 0.0062 * min(1.0, film.tone.x * 0.6) / sqrt(I + 0.012);
  let nearX = -lg(plain(near, uv).b + veil + 1e-5);
  let farX = -lg(plain(far, uv).b + veil + 1e-5);
  let held = min(1.0, x * 6.0);
  let bare = -lg(I);
  x = max(0.0, x + film.tone.z * held * (0.9 * soft(c.r - around, 0.12) + 0.35 * soft(x - nearX, 0.3) + 0.18 * soft(nearX - farX, 0.5)));
  var l = clamp((1.0 - exp(-film.tone.y * x / film.tone.x)) / (1.0 - exp(-film.tone.y)), 0.0, 1.0);
  l += film.mix.w * l * (1.0 - l) * (1.0 - 2.0 * l);
  l += film.more.x * (1.0 - l) * (1.0 - l) * (1.0 - exp(-bare / 0.06)) * (0.2 + 0.24 * soft((bare - nearX) / (nearX + 0.03), 0.5) + 0.16 * soft((nearX - farX) / (farX + 0.03), 0.5));
  let v = uv - 0.5;
  l *= select(1.0 - 0.4 * dot(v, v), 1.0, film.mix.x > 0.5);
  if (film.mix.y > 1.5) {
    let solid = 1.0 - pow(10.0, -c.r);
    return riso(l, 1.0 - exp(-34.0 * c.r / film.tone.x), smoothstep(0.04, 0.5, c.g / max(solid, 1e-3)), at.xy);
  }
  return finish(l, clamp(c.ba / max(1.0 - pow(10.0, -c.r), 1e-4), vec2f(0.0), vec2f(1.0)), c.g);
}
@fragment fn fs_depth(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let uv = at.xy / film.size.xy;
  let px = 1.0 / film.size.xy;
  let c = crisp(uv);
  let around = (plain(sharp, uv + vec2f(px.x, 0.0)).r + plain(sharp, uv - vec2f(px.x, 0.0)).r + plain(sharp, uv + vec2f(0.0, px.y)).r + plain(sharp, uv - vec2f(0.0, px.y)).r) * 0.25;
  var l = max(0.0, c.r + 0.5 * (c.r - around)) * film.tone.w;
  let n = plain(near, uv).r * film.tone.w;
  let w = plain(far, uv).r * film.tone.w;
  l = max(0.0, l + 0.55 * soft(c.r * film.tone.w - n, 0.5) + 0.4 * soft(n - w, 0.5));
  l = 1.0 - exp(-1.3 * l);
  let g = gauss(floor(at.xy) + film.size.w) * film.mix.z * 0.008;
  if (film.mix.y > 1.5) { return riso(l + g, 1.0 - pow(1.0 - clamp(c.g, 0.0, 1.0), 3.0), smoothstep(0.05, 0.5, c.b / max(c.g, 1e-3)), at.xy); }
  if (film.mix.x > 0.5) { l = clamp(c.g * (1.0 - 0.72 * l) + g, 0.0, 1.0); }
  else { l = clamp(l + g * sqrt(l + 0.02), 0.0, 1.0); }
  return finish(l, clamp(c.ba / max(c.g, 1e-3), vec2f(0.0), vec2f(1.0)), 0.0);
}
