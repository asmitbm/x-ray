struct Look { size: vec4f, tone: vec4f, spot: vec4f, ramp: array<vec4f, 5>, mat: array<vec4f, 3>, shows: array<vec4f, 16> }
@group(0) @binding(0) var<uniform> look: Look;
@group(0) @binding(1) var solid: texture_2d<f32>;
@group(0) @binding(2) var note: texture_2d<f32>;
@group(0) @binding(3) var rays: texture_2d<f32>;
fn hash(p: vec2f) -> f32 { var q = fract(vec3f(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
fn gauss(p: vec2f) -> f32 { return (hash(p) + hash(p + 17.3) + hash(p + 41.7) + hash(p + 83.1) - 2.0) * 1.732; }
const SHARE = vec4f(0.20, 0.30, 0.29, 0.21);
fn dark(i: vec2i) -> f32 { if (look.tone.w > 0.5) { return exp(-max(textureLoad(rays, i, 0).x, 0.0)); } return dot(SHARE, exp(-max(textureLoad(rays, i, 0), vec4f(0.0)))); }
fn ramp(l: f32) -> vec3f { let p = clamp(l, 0.0, 1.0) * 4.0; let i = u32(min(floor(p), 3.0)); var f = p - f32(i); f = f * f * (3.0 - 2.0 * f) * 0.5 + f * 0.5; return mix(look.ramp[i].rgb, look.ramp[i + 1u].rgb, f); }
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let i = vec2i(at.xy);
  let c = textureLoad(solid, i, 0); let m = textureLoad(note, i, 0);
  let far = distance(at.xy, look.spot.xy);
  let beam = look.spot.w * (1.0 - smoothstep(look.spot.z * 0.42, look.spot.z, far));
  let k = max(look.tone.x, beam);
  let hard = select(0.0, m.r / max(m.a, 1e-3), m.a > 0.004);
  let keep = 1.0 - smoothstep(hard, hard + 0.4, k);
  var out = vec4f(0.0);
  if (k > 0.0) {
    let I = max(dark(i), 1e-6);
    var x = -log(I) / 2.302585;
    if (x > 0.0004) {
      let around = -log(max(0.25 * (dark(i + vec2i(2, 0)) + dark(i - vec2i(2, 0)) + dark(i + vec2i(0, 2)) + dark(i - vec2i(0, 2))), 1e-6)) / 2.302585;
      let show = look.shows[u32(clamp(m.g / max(m.a, 1e-3) * 255.0 + 0.5, 0.0, 15.0))];
      x = max(0.0, x + 0.42 * min(1.0, x * 6.0) * (x - around) / (1.0 + abs(x - around) / 0.12) + gauss(at.xy) * 0.006 * look.tone.y / sqrt(I + 0.012));
      let l = clamp((1.0 - exp(-show.y * x / show.x)) / (1.0 - exp(-show.y)), 0.0, 1.0);
      var a = clamp(l * 5.0, 0.0, 1.0);
      var rgb = ramp(l);
      if (look.tone.z > 1.5) {
        let press = 1.0 - exp(-34.0 * x / show.x);
        let p = l * 3.0; let j = u32(min(floor(p), 2.0));
        let wash = mix(look.ramp[0].rgb, look.ramp[3].rgb, min(1.0, press * 1.7) * 0.82);
        let hot = select(0.0, max(textureLoad(rays, i, 0).w, 0.0), look.tone.w > 0.5);
        let pink = smoothstep(0.04, 0.5, (1.0 - exp(-hot)) / max(1.0 - I, 1e-3));
        let q = l * 2.0; let n = u32(min(floor(q), 1.0));
        let ink = mix(mix(look.ramp[j + 1u].rgb, look.ramp[j + 2u].rgb, p - f32(j)), mix(look.mat[n].rgb, look.mat[n + 1u].rgb, q - f32(n)), pink);
        rgb = mix(mix(wash, look.mat[1].rgb, pink * 0.6), ink, smoothstep(0.38, 1.0, press));
        a = min(1.0, press * 6.0);
      } else if (look.tone.z > 0.5) {
        let t = max(textureLoad(rays, i, 0), vec4f(0.0)); let steep = clamp((t.x / max(t.w, 1e-4) - 1.3) / 3.4, 0.0, 1.0);
        var hue = mix(mix(look.mat[0].rgb, look.mat[1].rgb, clamp(steep * 2.4, 0.0, 1.0)), look.mat[2].rgb, clamp(steep * 2.4 - 1.0, 0.0, 1.0));
        if (look.tone.w > 0.5) {
          let share = clamp(t.yz / max(t.x, 1e-4), vec2f(0.0), vec2f(1.0));
          var w = vec3f(max(1.0 - share.x - share.y, 0.0), share);
          w = w * sqrt(w) * vec3f(1.0, 1.6, 2.6);
          hue = (look.mat[0].rgb * w.x + look.mat[1].rgb * w.y + look.mat[2].rgb * w.z) / max(w.x + w.y + w.z, 1e-4);
        }
        rgb = mix(mix(look.ramp[0].rgb, hue, min(1.0, l * 1.4)), vec3f(1.0), smoothstep(0.7, 1.0, l) * 0.55);
      }
      out = vec4f(rgb * a, a) * smoothstep(0.0, 0.12, k);
    }
  }
  return vec4f(c.rgb * keep, c.a * keep) + out * (1.0 - c.a * keep);
}
