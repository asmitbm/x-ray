struct Look { size: vec4f, now: vec4f, field: vec4f, cross: vec4f, ink: vec4f }
@group(0) @binding(0) var<uniform> look: Look;
@group(0) @binding(1) var solid: texture_2d<f32>;
@group(0) @binding(2) var plate: texture_2d<f32>;
@group(0) @binding(3) var words: texture_2d<f32>;
@group(0) @binding(4) var glow: texture_2d<f32>;
@group(0) @binding(5) var smooth_: sampler;
fn hash(p: vec2f) -> f32 { var q = fract(vec3f(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
fn stroke(d: f32) -> f32 { return 1.0 - smoothstep(0.35, 0.8, d * look.size.y / look.size.z); }
@fragment fn fs_main(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let i = vec2i(at.xy); let uv = at.xy / look.size.xy; let p = (at.xy - look.size.xy * 0.5) / look.size.y;
  let e = min(p - look.field.xy, look.field.zw - p); let deep = min(e.x, e.y);
  let open = look.now.y;
  let lit = smoothstep(-0.0045, 0.0045, deep) * open;
  let left = textureSampleLevel(glow, smooth_, uv, 0.0).r;
  let after = smoothstep(0.02, 1.0, left) * (1.0 - lit);
  let shown = lit + after * 0.86;
  let body = textureLoad(solid, i, 0); var ray = textureLoad(plate, i, 0);
  let count = (hash(at.xy + look.now.zz * 91.7) - 0.5) * look.now.w;
  ray = vec4f(max(vec3f(0.0), ray.rgb * (1.0 + after * 0.30 + count)), ray.a);
  let out = max(vec2f(0.0), -e); let spill = exp(-length(out) / 0.030) * step(deep, 0.0) * open;
  let lamp = vec4f(body.rgb * (1.0 + spill * vec3f(0.42, 0.36, 0.24)), body.a);
  var c = mix(lamp, ray, shown);
  let mid = abs(p - look.cross.xy); let inside = step(0.0, deep);
  let tick = 0.0085; let step_ = look.cross.w; let near = abs(fract(p / step_ - look.cross.xy / step_ + 0.5) - 0.5) * step_;
  let gap = step(0.013, max(mid.x, mid.y));
  let hair = max(stroke(mid.x), stroke(mid.y)) * gap;
  let marks = max(stroke(near.y) * step(mid.x, tick), stroke(near.x) * step(mid.y, tick)) * gap;
  let edge = abs(e); let arm = 0.030;
  let corner = max(stroke(edge.x) * step(-0.0008, e.y) * step(e.y, arm), stroke(edge.y) * step(-0.0008, e.x) * step(e.x, arm));
  let rim = max(stroke(edge.x) * step(0.0, e.y), stroke(edge.y) * step(0.0, e.x));
  let line = clamp(max(max(hair * 0.26, marks * 0.5) * inside * look.cross.z, max(corner * 0.95, rim * 0.24) * open), 0.0, 1.0);
  c = vec4f(look.ink.rgb, 1.0) * line + c * (1.0 - line);
  let w = textureLoad(words, i, 0).rg; let text = mix(w.r, w.g, look.now.x) * 0.92;
  return vec4f(look.ink.rgb, 1.0) * text + c * (1.0 - text);
}
