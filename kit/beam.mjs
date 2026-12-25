const BEAM_GLSL_CONE = `
uniform vec4 uCone;
uniform vec4 uFocus;
vec3 conePx(vec3 p) {
  vec3 q = uView * p;
  vec2 s = uFocus.xy + uFocus.zw;
  float k = (uCone.y - uCone.x) / max(q.z - uCone.x, uCone.z * 0.05);
  vec2 v = uFocus.xy + (s + (q.xy - s) * k - uFocus.xy) / uCone.w;
  return vec3(v * uScale + uOffset, k / uCone.w * uScale);
}
float conePad(vec3 p, float r) {
  vec3 q = uView * p;
  float span = (uCone.y - uCone.x) / uCone.w * uScale;
  float k = span / max(q.z - uCone.x, uCone.z * 0.05), n = span / max(q.z - r - uCone.x, uCone.z * 0.05);
  return r * n + length(q.xy - uFocus.xy - uFocus.zw) * (n - k);
}
void coneRay(vec2 px, out vec3 o, out vec3 d) {
  vec2 v = (px - uOffset) / uScale;
  vec2 s = uFocus.xy + uFocus.zw;
  vec3 r = normalize(vec3(uFocus.xy + (v - uFocus.xy) * uCone.w - s, uCone.y - uCone.x));
  mat3 inv = transpose(uView);
  o = inv * (vec3(s, uCone.x) + r * (uCone.z / r.z));
  d = inv * r;
}
`;
const BEAM_GLSL_RAY = `
float baseOf(float v) { return exp2(floor(v) / 1023.0 * 12.0 - 8.0); }
vec2 zClass(float m) { m = abs(m); float hi = smoothstep(0.5, 0.9, m); return vec2(smoothstep(0.036, 0.056, m) * (1.0 - hi), hi); }
vec2 ivMiss() { return vec2(1.0, 0.0); }
vec2 ivAnd(vec2 a, vec2 b) { return vec2(max(a.x, b.x), min(a.y, b.y)); }
float ivLen(vec2 a) { return max(0.0, a.y - a.x); }
vec2 ivSphere(vec3 o, vec3 d, vec3 c, float r) {
  vec3 m = o - c;
  float b = dot(m, d);
  float cc = dot(m, m) - r * r;
  float disc = b * b - cc;
  if (disc < 0.0) return ivMiss();
  float s = sqrt(disc);
  return vec2(-b - s, -b + s);
}
vec2 ivSlab(vec3 o, vec3 d, vec3 c, vec3 a, float h) {
  float da = dot(d, a);
  float oa = dot(o - c, a);
  if (abs(da) < 1e-6) return abs(oa) <= h ? vec2(-1e9, 1e9) : ivMiss();
  float t0 = (-h - oa) / da, t1 = (h - oa) / da;
  return vec2(min(t0, t1), max(t0, t1));
}
vec2 ivCylInf(vec3 o, vec3 d, vec3 c, vec3 a, float r) {
  vec3 m = o - c;
  vec3 dp = d - a * dot(d, a);
  vec3 mp = m - a * dot(m, a);
  float A = dot(dp, dp);
  if (A < 1e-7) return dot(mp, mp) <= r * r ? vec2(-1e9, 1e9) : ivMiss();
  float B = dot(dp, mp);
  float C = dot(mp, mp) - r * r;
  float disc = B * B - A * C;
  if (disc < 0.0) return ivMiss();
  float s = sqrt(disc);
  return vec2((-B - s) / A, (-B + s) / A);
}
float chordCyl(vec3 o, vec3 d, vec3 c, vec3 a, float r, float h) {
  return ivLen(ivAnd(ivCylInf(o, d, c, a, r), ivSlab(o, d, c, a, h)));
}
vec2 ivCapsule(vec3 o, vec3 d, vec3 p0, vec3 p1, float r) {
  vec3 ab = p1 - p0;
  float len = length(ab);
  if (len < 1e-5) return ivSphere(o, d, p0, r);
  vec3 a = ab / len;
  vec3 c = (p0 + p1) * 0.5;
  vec2 body = ivAnd(ivCylInf(o, d, c, a, r), ivSlab(o, d, c, a, len * 0.5));
  vec2 s0 = ivSphere(o, d, p0, r);
  vec2 s1 = ivSphere(o, d, p1, r);
  float t0 = 1e9, t1 = -1e9;
  if (body.x <= body.y) { t0 = min(t0, body.x); t1 = max(t1, body.y); }
  if (s0.x <= s0.y) { t0 = min(t0, s0.x); t1 = max(t1, s0.y); }
  if (s1.x <= s1.y) { t0 = min(t0, s1.x); t1 = max(t1, s1.y); }
  return t1 < t0 ? ivMiss() : vec2(t0, t1);
}
float chordCapsule(vec3 o, vec3 d, vec3 p0, vec3 p1, float r) { return ivLen(ivCapsule(o, d, p0, p1, r)); }
float chordChain(vec3 o, vec3 d, vec3 p0, vec3 p1, vec3 p2, float hasNext, float r) {
  vec2 a = ivCapsule(o, d, p0, p1, r);
  float t = ivLen(a);
  if (hasNext > 0.5 && t > 0.0) t -= ivLen(ivAnd(a, ivCapsule(o, d, p1, p2, r)));
  return max(t, 0.0);
}
float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - (b - vec3(r));
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float chordBox(vec3 o, vec3 d, vec3 c, vec3 u, vec3 v, vec3 half_, float round_) {
  vec3 w = cross(u, v);
  vec3 lo = vec3(dot(o - c, u), dot(o - c, v), dot(o - c, w));
  vec3 ld = vec3(dot(d, u), dot(d, v), dot(d, w));
  vec2 iv = vec2(-1e9, 1e9);
  for (int i = 0; i < 3; i++) {
    float di = i == 0 ? ld.x : (i == 1 ? ld.y : ld.z);
    float oi = i == 0 ? lo.x : (i == 1 ? lo.y : lo.z);
    float hi = i == 0 ? half_.x : (i == 1 ? half_.y : half_.z);
    if (abs(di) < 1e-6) { if (abs(oi) > hi) return 0.0; }
    else { float t0 = (-hi - oi) / di, t1 = (hi - oi) / di; iv = ivAnd(iv, vec2(min(t0, t1), max(t0, t1))); }
  }
  if (iv.x > iv.y) return 0.0;
  if (round_ <= 0.001) return iv.y - iv.x;
  float ta = iv.x, tb = iv.y;
  for (int i = 0; i < 8; i++) { ta += max(sdRoundBox(lo + ld * ta, half_, round_), 0.0); }
  for (int i = 0; i < 8; i++) { tb -= max(sdRoundBox(lo + ld * tb, half_, round_), 0.0); }
  return max(0.0, tb - ta);
}
float chordLens(vec3 o, vec3 d, vec3 c, vec3 a, float r, float tc, float te) {
  vec2 iv = ivAnd(ivCylInf(o, d, c, a, r), ivSlab(o, d, c, a, tc * 0.5));
  float hc = (tc - te) * 0.5;
  if (hc > 0.002) {
    float Rs = (r * r + hc * hc) / (2.0 * hc);
    iv = ivAnd(iv, ivSphere(o, d, c - a * (Rs - tc * 0.5), Rs));
    iv = ivAnd(iv, ivSphere(o, d, c + a * (Rs - tc * 0.5), Rs));
  }
  return ivLen(iv);
}
vec2 ivFrustum(vec3 o, vec3 d, vec3 c, vec3 a, float r0, float r1, float h) {
  vec2 s = ivSlab(o, d, c, a, h);
  if (s.x >= s.y) return ivMiss();
  vec3 m = o - c;
  float da = dot(d, a), oa = dot(m, a), k = (r1 - r0) / (2.0 * h), R = (r0 + r1) * 0.5 + k * oa;
  vec3 dp = d - a * da, mp = m - a * oa;
  float A = dot(dp, dp) - k * k * da * da, B = dot(dp, mp) - k * da * R, C = dot(mp, mp) - R * R;
  if (abs(A) < 1e-6) { if (abs(B) < 1e-6) return C <= 0.0 ? s : ivMiss(); float t = -C / (2.0 * B); return ivAnd(s, B > 0.0 ? vec2(-1e9, t) : vec2(t, 1e9)); }
  float disc = B * B - A * C;
  if (disc <= 0.0) return A > 0.0 ? ivMiss() : s;
  float q = sqrt(disc), t0 = (-B - q) / A, t1 = (-B + q) / A;
  if (A > 0.0) return ivAnd(s, vec2(t0, t1));
  vec2 near = ivAnd(s, vec2(-1e9, t1)), far = ivAnd(s, vec2(t0, 1e9));
  return ivLen(near) >= ivLen(far) ? near : far;
}
vec3 arcUp(vec3 a) { vec3 s = abs(a.z) < 0.9 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0); return normalize(s - a * dot(a, s)); }
vec2 ivHalf(vec3 o, vec3 d, vec3 c, vec3 n) {
  float den = dot(d, n), num = dot(o - c, n);
  if (abs(den) < 1e-7) return num >= 0.0 ? vec2(-1e9, 1e9) : ivMiss();
  return den > 0.0 ? vec2(-num / den, 1e9) : vec2(-1e9, -num / den);
}
float chordCone(vec3 o, vec3 d, vec3 c, vec3 a, vec2 r, vec2 q, float h, float mid, float arc) {
  o -= d * dot(o - c, d);
  vec2 outer = ivFrustum(o, d, c, a, r.x, r.y, h);
  float t = ivLen(outer);
  if (t <= 0.0) return 0.0;
  vec2 inner = max(q.x, q.y) > 0.0 ? ivFrustum(o, d, c, a, q.x, q.y, h) : ivMiss();
  t -= ivLen(inner);
  if (arc > 3.1415) return t;
  vec3 p = arcUp(a), u = p * cos(mid) + cross(a, p) * sin(mid);
  float half_ = arc;
  if (arc > 1.5708) { u = -u; half_ = 3.14159265 - arc; }
  vec3 w = cross(a, u);
  vec2 cut = ivAnd(ivHalf(o, d, c, u * sin(half_) + w * cos(half_)), ivHalf(o, d, c, u * sin(half_) - w * cos(half_)));
  float part = ivLen(ivAnd(outer, cut)) - ivLen(ivAnd(inner, cut));
  return max(0.0, arc > 1.5708 ? t - part : part);
}
float chordDome(vec3 o, vec3 d, vec3 c, vec3 a, float r, float te, vec2 rise) {
  float lo = -te * 0.5 - rise.x, hi = te * 0.5 + rise.y;
  vec2 iv = ivAnd(ivCylInf(o, d, c, a, r), ivSlab(o, d, c + a * (lo + hi) * 0.5, a, (hi - lo) * 0.5));
  if (rise.x > 0.002) { float Rs = (r * r + rise.x * rise.x) / (2.0 * rise.x); iv = ivAnd(iv, ivSphere(o, d, c + a * (lo + Rs), Rs)); }
  if (rise.y > 0.002) { float Rs = (r * r + rise.y * rise.y) / (2.0 * rise.y); iv = ivAnd(iv, ivSphere(o, d, c + a * (hi - Rs), Rs)); }
  return ivLen(iv);
}
`;

export const BEAM_MAX_PARTS = 160;
const BEAM_INSTANCE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
layout(location=1) in vec4 i0;
layout(location=2) in vec4 i1;
layout(location=3) in vec4 i2;
layout(location=4) in vec4 i3;
layout(location=5) in vec4 i4;
uniform mat3 uView;
uniform vec2 uCanvas;
uniform float uScale;
uniform vec2 uOffset;
uniform vec4 uState[BEAM_MAX_PARTS];
flat out vec4 f0; flat out vec4 f1; flat out vec4 f2; flat out vec4 f3; flat out vec4 f4; flat out vec4 f5;
out vec2 vPx;
${BEAM_GLSL_CONE}
void main() {
  f0 = i0; f1 = i1; f2 = i2; f3 = i3; f4 = i4;
  int pid = int(i0.z + 0.5);
  f5 = pid > 0 && pid <= BEAM_MAX_PARTS ? uState[pid - 1] : vec4(0.0);
  vec3 sh = f5.xyz;
  int type = int(i0.x + 0.5);
  vec2 px;
  float margin = 2.5;
  if (type == 1 || type == 2 || type == 5) {
    vec3 p0, p1; float r;
    if (type == 1) { p0 = i1.xyz + sh; p1 = i2.xyz + sh; r = i3.x; }
    else { p0 = i1.xyz + sh - i2.xyz * i3.z; p1 = i1.xyz + sh + i2.xyz * i3.z; r = type == 5 ? max(i3.x, i3.y) : i3.x; }
    vec2 e0 = conePx(p0).xy, e1 = conePx(p1).xy;
    vec2 dir = e1 - e0;
    float len = length(dir);
    dir = len < 1e-4 ? vec2(1.0, 0.0) : dir / len;
    vec2 perp = vec2(-dir.y, dir.x);
    float w = max(conePad(p0, r), conePad(p1, r)) + margin;
    vec2 along = mix(e0 - dir * w, e1 + dir * w, corner.x * 0.5 + 0.5);
    px = along + perp * w * corner.y;
  } else {
    vec3 c = i1.xyz + sh;
    float R = 1.0;
    if (type == 0) R = i1.w;
    else if (type == 3) R = length(i4.xyz) + i4.w;
    else if (type == 4) R = max(i3.x, i3.y);
    px = conePx(c).xy + corner * (conePad(c, R) + margin);
  }
  vPx = px;
  vec2 clip = px / uCanvas * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`.replace(/BEAM_MAX_PARTS/g, String(BEAM_MAX_PARTS));

const BEAM_INSTANCE_FS = `#version 300 es
precision highp float;
flat in vec4 f0; flat in vec4 f1; flat in vec4 f2; flat in vec4 f3; flat in vec4 f4; flat in vec4 f5;
in vec2 vPx;
uniform mat3 uView;
uniform float uScale;
uniform vec2 uOffset;
uniform vec3 uCue;
layout(location=0) out vec4 outColor;
layout(location=1) out vec4 outClass;
${BEAM_GLSL_CONE}
${BEAM_GLSL_RAY}
float alongSeg(vec3 o, vec3 d, vec3 p0, vec3 p1) {
  vec3 ab = p1 - p0, m = o - p0;
  vec3 abp = ab - d * dot(ab, d), mp = m - d * dot(m, d);
  float t = clamp(dot(mp, abp) / max(dot(abp, abp), 1e-6), 0.0, 1.0);
  return dot(p0 + ab * t - o, d);
}
float alongBox(vec3 o, vec3 d, vec3 c, vec3 u, vec3 v, vec3 h) {
  vec3 w = cross(u, v);
  vec3 n = h.x <= h.y && h.x <= h.z ? u : (h.y <= h.z ? v : w);
  float sc = dot(c - o, d), dn = dot(d, n), R = length(h);
  float s = abs(dn) > 0.15 ? dot(c - o, n) / dn : sc;
  return clamp(s, sc - R, sc + R);
}
void main() {
  vec3 o, d;
  coneRay(vPx, o, d);
  o -= f5.xyz;
  int type = int(f0.x + 0.5);
  float mu = f0.y;
  float t = 0.0;
  if (type == 0) t = ivLen(ivSphere(o, d, f1.xyz, f1.w));
  else if (type == 1) { t = chordChain(o, d, f1.xyz, f2.xyz, f4.xyz, f4.w, f3.x); if (f3.y > 0.0) t -= chordChain(o, d, f1.xyz, f2.xyz, f4.xyz, f4.w, f3.y); }
  else if (type == 2) { t = chordCyl(o, d, f1.xyz, f2.xyz, f3.x, f3.z); if (f3.y > 0.0) t -= chordCyl(o, d, f1.xyz, f2.xyz, f3.y, f3.z); }
  else if (type == 3) t = chordBox(o, d, f1.xyz, f2.xyz, f3.xyz, f4.xyz, f4.w);
  else if (type == 4) t = f3.w > 0.5 ? chordDome(o, d, f1.xyz, f2.xyz, f3.x, f3.z, f4.xy) : chordLens(o, d, f1.xyz, f2.xyz, f3.x, f3.y, f3.z);
  else if (type == 5) t = chordCone(o, d, f1.xyz, f2.xyz, f3.xy, f4.xy, f3.z, f1.w, f3.w);
  if (type == 1 ? abs(t) < 1e-6 : t <= 0.0) discard;
  if (uCue.x > 0.001) {
    float z = type == 1 ? alongSeg(o, d, f1.xyz, f2.xyz) : type == 2 || type == 5 ? alongSeg(o, d, f1.xyz - f2.xyz * f3.z, f1.xyz + f2.xyz * f3.z) : type == 3 ? alongBox(o, d, f1.xyz, f2.xyz, f3.xyz, f4.xyz) : dot(f1.xyz - o, d);
    t *= 1.0 - uCue.x * clamp((z - uCue.y) * uCue.z, -1.0, 1.0);
  }
  float dens = mu * t;
  float hot = f5.w > 0.5 ? dens : 0.0;
  float share = fract(f2.w);
  outColor = vec4(dens * share, dens * (1.0 - share), hot, 0.0);
  outClass = vec4(dens * zClass(baseOf(f2.w)), 0.0, 0.0);
}`.replace(/BEAM_MAX_PARTS/g, String(BEAM_MAX_PARTS));

const BEAM_HULL_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
uniform vec4 uQuad;
uniform vec2 uCanvas;
out vec2 vPx;
void main() {
  vec2 px = mix(uQuad.xy, uQuad.zw, corner * 0.5 + 0.5);
  vPx = px;
  vec2 clip = px / uCanvas * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`;

const BEAM_HULL_FS = `#version 300 es
precision highp float;
in vec2 vPx;
uniform mat3 uView;
uniform float uScale;
uniform vec2 uOffset;
uniform vec4 uHullState;
uniform vec3 uBoxMin, uBoxMax;
uniform int uFaces;
uniform int uPlaneA, uPlaneB, uPlaneC;
uniform int uKindA, uKindB, uKindC;
uniform vec4 uBoxA, uBoxB, uBoxC;
uniform vec2 uSpanA, uSpanB, uSpanC;
uniform float uFillet, uWall, uMu, uPart, uPhoto, uBase, uDither;
uniform vec4 uOpen0, uOpen1;
uniform int uHasOpen, uSteps, uSoft;
uniform vec3 uCue;
uniform sampler2D uSdfA, uSdfB, uSdfC, uInner;
uniform int uHollow;
layout(location=0) out vec4 outColor;
layout(location=1) out vec4 outClass;
${BEAM_GLSL_CONE}
float dither(vec2 p) { ivec2 q = ivec2(p) & 1; return float(q.x ^ q.y) * 0.5 + float(q.y) * 0.25; }
vec2 zClass(float m) { m = abs(m); float hi = smoothstep(0.5, 0.9, m); return vec2(smoothstep(0.036, 0.056, m) * (1.0 - hi), hi); }
float faceSdf(int plane, vec3 p, vec4 box, sampler2D tex) {
  vec2 q = plane == 0 ? p.xy : (plane == 1 ? p.xz : (plane == 2 ? p.yz : vec2(p.x, length(p.yz))));
  vec2 uv = (q - box.xy) / box.zw;
  vec2 cl = clamp(uv, 0.0, 1.0);
  float outside = length((uv - cl) * box.zw);
  return texture(tex, cl).r + outside;
}
float extrude(float d2, float z, float half_, float fillet) {
  vec2 w = vec2(d2 + fillet, abs(z) - half_ + fillet);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - fillet;
}
float smax(float a, float b, float k) {
  float h = clamp(0.5 - 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}
float axisOf(int plane, vec3 p) { return plane == 0 ? p.z : (plane == 1 ? p.y : p.x); }
float heightSdf(int kind0, vec3 p, vec4 box, sampler2D tex) {
  if (kind0 == 5) {
    vec3 q = p - box.xyz;
    float rr = max(length(q), 1e-4), flat_ = max(length(q.xy), 1e-4);
    vec2 at = vec2(0.5 + atan(q.y, q.x) * 0.149207759, 0.5 + asin(clamp(q.z / rr, -1.0, 1.0)) * 0.298415518);
    vec2 cell = 1.0 / vec2(textureSize(tex, 0));
    float R = texture(tex, at).r;
    float ga = (texture(tex, at + vec2(cell.x, 0.0)).r - texture(tex, at - vec2(cell.x, 0.0)).r) / (2.0 * cell.x) * 0.149207759 / max(R * flat_ / rr, 0.04 * R);
    float ge = (texture(tex, at + vec2(0.0, cell.y)).r - texture(tex, at - vec2(0.0, cell.y)).r) / (2.0 * cell.y) * 0.298415518 / R;
    return (rr - R) / sqrt(1.0 + ga * ga + ge * ge);
  }
  int kind = kind0 > 2 ? kind0 - 2 : kind0;
  vec2 uv = clamp((p.xy - box.xy) / box.zw, 0.0, 1.0);
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  float h = texture(tex, uv).r;
  float gx = (texture(tex, uv + vec2(texel.x, 0.0)).r - h) / (texel.x * box.z);
  float gy = (texture(tex, uv + vec2(0.0, texel.y)).r - h) / (texel.y * box.w);
  float d = kind == 1 ? p.z - h : h - p.z;
  return d / sqrt(1.0 + gx * gx + gy * gy);
}
float faceTerm(int kind, int plane, vec3 p, vec4 box, sampler2D tex, vec2 span, bool open) {
  if (kind > 2 && kind != 5 && open) return -1e4;
  if (kind > 0 && kind < 6) return heightSdf(kind, p, box, tex);
  float zr = axisOf(plane, p) - span.x, wz = abs(zr) - span.y;
  vec2 w = vec2(faceSdf(plane, p, box, tex) + uFillet, wz + uFillet);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - uFillet;
}
float hullOf(vec3 p, bool open) {
  float a = faceTerm(uKindA, uPlaneA, p, uBoxA, uSdfA, uSpanA, open);
  if (uFaces < 2) return a;
  float b = faceTerm(uKindB, uPlaneB, p, uBoxB, uSdfB, uSpanB, open);
  float ab = smax(a, b, max(uFillet, 0.5));
  if (uFaces < 3) return ab;
  float c = faceTerm(uKindC, uPlaneC, p, uBoxC, uSdfC, uSpanC, open);
  return smax(ab, c, max(uFillet, 0.5));
}
float hull(vec3 p) { return hullOf(p, false); }
void main() {
  vec3 o, d;
  coneRay(vPx, o, d);
  o -= uHullState.xyz;
  vec3 t0v = (uBoxMin - o) / d, t1v = (uBoxMax - o) / d;
  vec3 tmin = min(t0v, t1v), tmax = max(t0v, t1v);
  float ta = max(max(tmin.x, tmin.y), tmin.z);
  float tb = min(min(tmax.x, tmax.y), tmax.z);
  if (tb <= ta) discard;
  int N = uSteps;
  if (uFaces == 1 && uKindA == 0) {
    float reach = (tb - ta) * 0.5, mid = hull(o + d * (ta + reach));
    if (mid > reach) discard;
    vec3 across = d * (tb - ta);
    float slide = uPlaneA == 0 ? length(across.xy) : (uPlaneA == 1 ? length(across.xz) : (uPlaneA == 2 ? length(across.yz) : length(across)));
    float cell = max(uBoxA.z, uBoxA.w) / 256.0;
    if (uWall <= 0.0) N = mid < -reach ? 1 : int(clamp(4.0 + slide / cell, 4.0, 44.0));
  }
  float step_ = (tb - ta) / float(N);
  float edge = N == 1 ? 1e-3 : (uSoft > 0 ? step_ : min(step_ * 0.25, 1.5 / uScale)), acc = 0.0, phase = fract(dither(gl_FragCoord.xy) + uDither);
  for (int i = 0; i < N; i++) {
    vec3 p = o + d * (ta + (float(i) + phase) * step_);
    float h = hull(p);
    float outer = clamp(0.5 - h / edge, 0.0, 1.0);
    float hc = h;
    if (uWall > 0.0 && uHasOpen > 0) {
      vec3 q = p;
      for (int k = 0; k < 2; k++) {
        vec4 o = k == 0 ? uOpen0 : uOpen1;
        if (o.x < 0.0) continue;
        int ax = int(o.x + 0.5);
        float c = ax == 0 ? q.x : (ax == 1 ? q.y : q.z);
        if (o.y * (c - o.z) > -o.w) { float v = o.z - o.y * o.w; if (ax == 0) q.x = v; else if (ax == 1) q.y = v; else q.z = v; }
      }
      hc = hullOf(q, true);
    }
    float inner = uWall > 0.0 ? clamp(0.5 - (hc + uWall) / edge, 0.0, 1.0) : (uHollow > 0 ? clamp(0.5 - heightSdf(5, p, uBoxA, uInner) / edge, 0.0, 1.0) : 0.0);
    acc += max(outer - inner, 0.0) * (1.0 - uCue.x * clamp((ta + (float(i) + phase) * step_ - uCue.y) * uCue.z, -1.0, 1.0));
  }
  float t = acc * step_;
  if (t <= 0.0) discard;
  float dens = uMu * t;
  float hot = uHullState.w > 0.5 ? dens : 0.0;
  outColor = vec4(dens * uPhoto, dens * (1.0 - uPhoto), hot, 0.0);
  outClass = vec4(dens * zClass(uBase), 0.0, 0.0);
}`;

const BEAM_QUAD_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
out vec2 vUv;
void main() { vUv = corner * 0.5 + 0.5; gl_Position = vec4(corner, 0.0, 1.0); }`;

const BEAM_EXPOSE_FS = `#version 300 es
precision highp float;
uniform sampler2D uDens, uClass;
uniform vec3 uBins[5];
uniform float uLine;
out vec4 outColor;
float mass(ivec2 p) { return max(texelFetch(uDens, clamp(p, ivec2(0), textureSize(uDens, 0) - 1), 0).g, 0.0); }
float fringe(ivec2 at) {
  float here = mass(at) + mass(at + ivec2(1, 0)) + mass(at + ivec2(0, 1)) + mass(at + ivec2(1, 1));
  float around = mass(at + ivec2(3, 0)) + mass(at + ivec2(-2, 1)) + mass(at + ivec2(0, -2)) + mass(at + ivec2(1, 3));
  float v = uLine * (here - around) * 0.25;
  return v / (1.0 + abs(v) * 4.0);
}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 m = max(texelFetch(uDens, at, 0), 0.0);
  vec2 z = max(texelFetch(uClass, at, 0).rg, 0.0);
  float I = 0.0, Ih = 0.0;
  for (int i = 0; i < 5; i++) {
    I += uBins[i].z * exp(-(m.r * uBins[i].x + m.g * uBins[i].y));
    Ih += uBins[i].z * exp(-m.b * uBins[i].x);
  }
  if (uLine > 0.0) I *= exp(-fringe(at));
  vec2 Z = clamp(z / max(m.r + m.g, 1e-6), 0.0, 1.0);
  outColor = vec4(I, 1.0 - Ih, Z * (1.0 - I));
}`;

const BEAM_READ_FS = `#version 300 es
precision highp float;
uniform sampler2D uSum;
uniform float uCount;
out vec4 outColor;
void main() {
  vec4 c = texelFetch(uSum, ivec2(gl_FragCoord.xy), 0) / uCount;
  outColor = vec4(-log(max(c.r, 1e-6)) / log(10.0), c.gba);
}`;

const BEAM_SPREAD_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uPx;
out vec4 outColor;
void main() {
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 c = texture(uTex, vUv + uPx * vec2(i % 2 == 0 ? -1.0 : 1.0, i < 2 ? -1.0 : 1.0));
    float I = pow(10.0, -c.r);
    sum += vec4(c.r, I * min(c.r * 2.3026, 4.0), I, 0.0);
  }
  outColor = sum * 0.25;
}`;

const BEAM_BLUR_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
out vec4 outColor;
void main() {
  float w[7] = float[7](0.199, 0.176, 0.121, 0.065, 0.027, 0.009, 0.002);
  vec4 sum = texture(uTex, vUv) * w[0];
  for (int i = 1; i < 7; i++) {
    sum += texture(uTex, vUv + uDir * float(i)) * w[i];
    sum += texture(uTex, vUv - uDir * float(i)) * w[i];
  }
  outColor = sum;
}`;

const BEAM_FILM_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uS, uNear, uFar;
uniform vec2 uSize;
uniform float uEven, uThin, uLight, uMode, uGrain, uScatter, uDetail, uWindow, uToe, uSeed, uPixel;
uniform vec3 uRamp[5];
uniform vec3 uMat[3];
uniform vec3 uAccent;
out vec4 outColor;
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float gauss(vec2 p) { return (hash(p) + hash(p + 17.3) + hash(p + 41.7) + hash(p + 83.1) - 2.0) * 1.732; }
float quanta(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gauss(i), gauss(i + vec2(1.0, 0.0)), f.x), mix(gauss(i + vec2(0.0, 1.0)), gauss(i + 1.0), f.x), f.y);
}
float soft(float d, float k) { return d / (1.0 + abs(d) / k); }
vec3 ramp(float L) {
  float p = clamp(L, 0.0, 1.0) * 4.0;
  int i = int(min(floor(p), 3.0));
  float f = p - float(i);
  f = f * f * (3.0 - 2.0 * f) * 0.5 + f * 0.5;
  return mix(uRamp[i], uRamp[i + 1], f);
}
float expose(float x) { return (1.0 - exp(-uToe * x / uWindow)) / (1.0 - exp(-uToe)); }
void main() {
  vec2 px = 1.0 / uSize;
  vec4 c = texture(uS, vUv);
  float around = (texture(uS, vUv + px * vec2(1.5, 0.0)).r + texture(uS, vUv - px * vec2(1.5, 0.0)).r + texture(uS, vUv + px * vec2(0.0, 1.5)).r + texture(uS, vUv - px * vec2(0.0, 1.5)).r) * 0.25;
  vec4 near = texture(uNear, vUv), far = texture(uFar, vUv);
  float veil = uScatter * (0.35 * near.g + 0.65 * far.g);
  float open = 1.0 + uScatter * 0.02;
  float I = (pow(10.0, -c.r) + veil) / open;
  I = clamp(I, 1e-5, 1.0);
  float x = -log(I) / log(10.0);
  vec2 cell = gl_FragCoord.xy / max(uPixel, 1.0);
  float q = 0.62 * gauss(floor(gl_FragCoord.xy / max(1.0, floor(uPixel * 0.75))) + uSeed) + 0.78 * quanta(cell * 0.62 + uSeed);
  x += q * uGrain * 0.0062 * min(1.0, uWindow * 0.6) / sqrt(I + 0.012);
  float nearX = -log((near.b + veil) / open + 1e-5) / log(10.0), farX = -log((far.b + veil) / open + 1e-5) / log(10.0);
  float fine = soft(c.r - around, 0.12), mid = soft(x - nearX, 0.3), wide = soft(nearX - farX, 0.5);
  float held = min(1.0, x * 6.0);
  x = max(0.0, x + uDetail * held * (0.9 * fine + 0.35 * mid + 0.18 * wide));
  float L = clamp(expose(x), 0.0, 1.0);
  L += uEven * L * (1.0 - L) * (1.0 - 2.0 * L);
  float bare = -log(I) / log(10.0);
  L += uThin * (1.0 - L) * (1.0 - L) * (1.0 - exp(-bare / 0.06)) * (0.2 + 0.24 * soft((bare - nearX) / (nearX + 0.03), 0.5) + 0.16 * soft((nearX - farX) / (farX + 0.03), 0.5));
  vec2 k2 = vUv - 0.5;
  L *= uLight > 0.5 ? 1.0 : 1.0 - 0.1 * dot(k2, k2) * 4.0;
  vec3 rgb;
  if (uMode > 1.5) {
    float p = clamp(L, 0.0, 1.0) * 3.0, q2 = clamp(L, 0.0, 1.0) * 2.0;
    int i = int(min(floor(p), 2.0)), j = int(min(floor(q2), 1.0));
    float pink = smoothstep(0.04, 0.5, c.g / max(1.0 - pow(10.0, -c.r), 1e-3));
    vec3 ink = mix(mix(uRamp[i + 1], uRamp[i + 2], p - float(i)), mix(uMat[j], uMat[j + 1], q2 - float(j)), pink);
    float press = 1.0 - exp(-34.0 * c.r / uWindow);
    vec3 wash = mix(uRamp[0], mix(uRamp[3], uMat[1], pink), min(1.0, press * 1.7) * 0.82);
    outColor = vec4(mix(wash, ink, smoothstep(0.38, 1.0, press)), 1.0);
    return;
  }
  if (uMode > 0.5) {
    vec2 Z = clamp(c.ba / max(1.0 - pow(10.0, -c.r), 1e-4), 0.0, 1.0);
    vec3 w = vec3(max(1.0 - Z.x - Z.y, 0.0), Z.x, Z.y);
    w = w * sqrt(w) * vec3(1.0, 1.6, 2.6);
    w /= max(w.x + w.y + w.z, 1e-4);
    vec3 hue = uMat[0] * w.x + uMat[1] * w.y + uMat[2] * w.z;
    float k = pow(L, 0.85);
    if (uLight > 0.5) {
      rgb = mix(uRamp[0], hue, min(1.0, k * 1.5));
      rgb = mix(rgb, hue * 0.3, smoothstep(0.55, 1.0, k));
    } else {
      rgb = mix(uRamp[0], hue, min(1.0, k * 1.25));
      rgb = mix(rgb, vec3(1.0), smoothstep(0.7, 1.0, k) * 0.55);
    }
  } else {
    rgb = ramp(L);
  }
  float hotAmt = clamp(c.g * 2.2, 0.0, 1.0);
  rgb = uLight > 0.5 ? mix(rgb, uAccent, hotAmt * 0.85) : mix(rgb, uAccent * (0.35 + L), hotAmt * 0.9);
  outColor = vec4(rgb, 1.0);
}`;

function beamCompile(gl, vs, fs) {
  const make = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) + "\n" + src.split("\n").map((l, i) => `${i + 1}: ${l}`).join("\n"));
    return shader;
  };
  const program = gl.createProgram();
  gl.attachShader(program, make(gl.VERTEX_SHADER, vs));
  gl.attachShader(program, make(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    uniforms[info.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(program, info.name);
  }
  return { program, u: uniforms };
}

const beamAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const beamScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const beamNorm = (a) => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
const beamCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const beamAxis = (axis) => (Array.isArray(axis) ? beamNorm(axis) : axis === "x" ? [1, 0, 0] : axis === "y" ? [0, 1, 0] : [0, 0, 1]);
function beamPerp(a) {
  const seed = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const p = beamNorm(beamCross(a, seed));
  return [p, beamCross(a, p)];
}

export function beamArcUp(a) { const s = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], k = a[0] * s[0] + a[1] * s[1] + a[2] * s[2]; return beamNorm([s[0] - a[0] * k, s[1] - a[1] * k, s[2] - a[2] * k]); }
export function beamArcDir(a, angle) { const p = beamArcUp(a), q = beamCross(a, p), c = Math.cos(angle), s = Math.sin(angle); return [p[0] * c + q[0] * s, p[1] * c + q[1] * s, p[2] * c + q[2] * s]; }
export function beamArcOf(a, d) { const p = beamArcUp(a), q = beamCross(a, p); return Math.atan2(d[0] * q[0] + d[1] * q[1] + d[2] * q[2], d[0] * p[0] + d[1] * p[1] + d[2] * p[2]); }
export function beamSmoothPoints(points, closed, tension = 0.5, per = 6) {
  const n = points.length;
  if (n < 3) return points.slice();
  const at = (i) => points[closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))];
  const out = [];
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = p1.map((c, k) => c + ((p2[k] - p0[k]) * tension) / 3);
    const c2 = p2.map((c, k) => c - ((p3[k] - p1[k]) * tension) / 3);
    for (let s = 0; s < per; s++) {
      const u = s / per, w = 1 - u;
      out.push(p1.map((c, k) => w * w * w * p1[k] + 3 * w * w * u * c1[k] + 3 * w * u * u * c2[k] + u * u * u * p2[k]));
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

export function beamThread(pts, r) {
  const way = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  let out = pts;
  for (let again = 0; again < 4; again++) {
    const keep = [out[0]];
    for (let i = 1; i < out.length; i++) {
      const b = out[i], last = i === out.length - 1, d = way(keep[keep.length - 1], b), l = Math.hypot(...d);
      if (l < 0.08 * r) { if (last && keep.length > 1) keep[keep.length - 1] = b; continue; }
      if (keep.length > 1) {
        const z = keep[keep.length - 2], e = way(z, keep[keep.length - 1]), m = Math.hypot(...e);
        if (e[0] * d[0] + e[1] * d[1] + e[2] * d[2] < -0.3 * l * m && Math.min(l, m) < r) { keep.pop(); if (!last && Math.hypot(...way(z, b)) < 0.08 * r) continue; }
      }
      keep.push(b);
    }
    if (keep.length === out.length) break;
    out = keep;
  }
  return out.length > 1 ? out : [pts[0], pts[pts.length - 1]];
}
export function beamFold(a, b) {
  const s = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], l = Math.hypot(...s);
  return l > 0.1 ? [s[0] / l, s[1] / l, s[2] / l] : b;
}
export function beamTilt(fold, u, v) {
  const w = beamCross(u, v), on = (a) => a[0] * fold[0] + a[1] * fold[1] + a[2] * fold[2], k = on(u), t = [on(v) / k, on(w) / k];
  return k > 0.3 && Math.max(Math.abs(t[0]), Math.abs(t[1])) < 1.99 ? 1 + (Math.round(t[0] * 512) + 1024) * 2048 + Math.round(t[1] * 512) + 1024 : 0;
}
export function beamLean(pts, r) {
  const out = [pts[0]], slack = Math.max(0.02, r * 0.035), off = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = Math.max(0, Math.min(1, (m[0] * d[0] + m[1] * d[1] + m[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1))); return Math.hypot(m[0] - d[0] * t, m[1] - d[1] * t, m[2] - d[2] * t); };
  for (let i = 0; i < pts.length - 1; ) {
    let j = i + 1;
    while (j + 1 < pts.length) { let ok = true; for (let k = i + 1; k <= j && ok; k++) ok = off(pts[k], pts[i], pts[j + 1]) <= slack; if (!ok) break; j++; }
    out.push(pts[j]); i = j;
  }
  return out;
}
function beamFaceSdf(loops, resolution = 256, pad = 6) {
  if (!Array.isArray(loops[0][0])) loops = [loops];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const loop of loops) for (const [x, y] of loop) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
  const box = [minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad];
  let made = null;
  const trace = () => {
    const n = resolution, data = new Float32Array(n * n), sx = box[2] / n, sy = box[3] / n, count = loops.reduce((sum, points) => sum + points.length, 0), e = new Float64Array(count * 5), away = new Float64Array(count), near = new Int32Array(count), STEP = 16;
    let k = 0;
    for (const points of loops) points.forEach(([ax, ay], i) => { const [bx, by] = points[(i + 1) % points.length], ex = bx - ax, ey = by - ay; e[k] = ax; e[k + 1] = ay; e[k + 2] = ex; e[k + 3] = ey; e[k + 4] = ex * ex + ey * ey || 1; k += 5; });
    const gap = (q, x, y) => { const px = x - e[q], py = y - e[q + 1], t = Math.max(0, Math.min(1, (px * e[q + 2] + py * e[q + 3]) / e[q + 4])), dx = px - e[q + 2] * t, dy = py - e[q + 3] * t; return dx * dx + dy * dy; };
    for (let j0 = 0; j0 < n; j0 += STEP) for (let i0 = 0; i0 < n; i0 += STEP) {
      const j1 = Math.min(n, j0 + STEP), i1 = Math.min(n, i0 + STEP), mx = box[0] + ((i0 + i1) / 2) * sx, my = box[1] + ((j0 + j1) / 2) * sy;
      let least = Infinity, some = 0;
      for (let q = 0; q < count; q++) { away[q] = gap(q * 5, mx, my); if (away[q] < least) least = away[q]; }
      const far = (Math.sqrt(least) + Math.hypot((i1 - i0) * sx, (j1 - j0) * sy)) ** 2 * 1.000001;
      for (let q = 0; q < count; q++) if (away[q] <= far) near[some++] = q * 5;
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
        const x = box[0] + (i + 0.5) * sx, y = box[1] + (j + 0.5) * sy;
        let best = Infinity;
        for (let q = 0; q < some; q++) { const d = gap(near[q], x, y); if (d < best) best = d; }
        data[j * n + i] = Math.sqrt(best);
      }
    }
    const cuts = [];
    for (let j = 0; j < n; j++) {
      const y = box[1] + (j + 0.5) * sy;
      cuts.length = 0;
      for (let q = 0; q < e.length; q += 5) { const ay = e[q + 1], by = ay + e[q + 3]; if (ay > y !== by > y) cuts.push(e[q] + ((y - ay) * e[q + 2]) / (e[q + 3] || 1e-9)); }
      if (!cuts.length) continue;
      cuts.sort((p, q) => p - q);
      for (let i = 0, passed = 0; i < n; i++) { const x = box[0] + (i + 0.5) * sx; while (passed < cuts.length && cuts[passed] <= x) passed++; if ((cuts.length - passed) & 1) data[j * n + i] = -data[j * n + i]; }
    }
    return data;
  };
  return { box, resolution, pad, loops, get data() { return (made ??= trace()); }, set data(v) { made = v; }, get traced() { return !!made; } };
}
export function beamNest(loops, knots = false) {
  if (loops.length < 2 && !knots) return loops;
  const all = loops.map((points, i) => {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    return { i, points, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), area: Math.abs(points.reduce((sum, p, k) => { const q = points[(k + 1) % points.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2), marks: new Map(), meets: new Set() };
  });
  const size = Math.max(...all.map((l) => Math.max(l.x1 - l.x0, l.y1 - l.y0))), tol = size * 1e-7;
  const mark = (loop, k, t, at) => { if (t > 0 && t < 1) loop.marks.set(k, [...(loop.marks.get(k) ?? []), [t, at]]); };
  const near = (loop, box) => { const out = []; loop.points.forEach((p, k) => { const q = loop.points[(k + 1) % loop.points.length]; if (Math.max(p[0], q[0]) >= box.x0 - tol && Math.min(p[0], q[0]) <= box.x1 + tol && Math.max(p[1], q[1]) >= box.y0 - tol && Math.min(p[1], q[1]) <= box.y1 + tol) out.push([k, p, q, q[0] - p[0], q[1] - p[1], Math.hypot(q[0] - p[0], q[1] - p[1])]); }); return out.filter((e) => e[5] > tol); };
  let met = false;
  for (let i = 0; i < all.length; i++) for (let j = knots ? i : i + 1; j < all.length; j++) {
    const A = all[i], B = all[j], box = { x0: Math.max(A.x0, B.x0), x1: Math.min(A.x1, B.x1), y0: Math.max(A.y0, B.y0), y1: Math.min(A.y1, B.y1) };
    if (box.x1 < box.x0 - tol || box.y1 < box.y0 - tol) continue;
    const theirs = near(B, box);
    for (const [ka, a, b, ax, ay, al] of near(A, box)) for (const [kb, c, d, cx, cy, cl] of theirs) {
      if (i === j && (kb <= ka + 1 || (ka === 0 && kb === A.points.length - 1))) continue;
      if (Math.max(a[0], b[0]) < Math.min(c[0], d[0]) - tol || Math.max(c[0], d[0]) < Math.min(a[0], b[0]) - tol || Math.max(a[1], b[1]) < Math.min(c[1], d[1]) - tol || Math.max(c[1], d[1]) < Math.min(a[1], b[1]) - tol) continue;
      const dc = (ax * (c[1] - a[1]) - ay * (c[0] - a[0])) / al, dd = (ax * (d[1] - a[1]) - ay * (d[0] - a[0])) / al, da = (cx * (a[1] - c[1]) - cy * (a[0] - c[0])) / cl, db = (cx * (b[1] - c[1]) - cy * (b[0] - c[0])) / cl;
      const on = (p, o, x, y, l) => { const t = ((p[0] - o[0]) * x + (p[1] - o[1]) * y) / (l * l); return t > -tol / l && t < 1 + tol / l ? t : null; };
      let hit = false;
      for (const [p, off, loop, k, o, x, y, l] of [[c, dc, A, ka, a, ax, ay, al], [d, dd, A, ka, a, ax, ay, al], [a, da, B, kb, c, cx, cy, cl], [b, db, B, kb, c, cx, cy, cl]]) if (Math.abs(off) <= tol) { const t = on(p, o, x, y, l); if (t !== null) { hit = true; mark(loop, k, t, p); } }
      if (!hit && dc * dd < 0 && da * db < 0) { const t = da / (da - db), at = [a[0] + ax * t, a[1] + ay * t]; hit = true; mark(A, ka, t, at); mark(B, kb, dc / (dc - dd), at); }
      if (hit) { met = true; A.meets.add(B); B.meets.add(A); }
    }
  }
  if (!met) return loops;
  const holds = ({ points, x0, x1, y0, y1 }, x, y) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    let turns = 0;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) { const [ax, ay] = points[i], [bx, by] = points[j]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) turns += by > ay ? 1 : -1; }
    return turns !== 0;
  };
  for (const loop of all) {
    loop.runs = [];
    loop.points.forEach((p, k) => { let from = p; for (const [, to] of [...(loop.marks.get(k) ?? []).sort((a, b) => a[0] - b[0]), [1, loop.points[(k + 1) % loop.points.length]]]) { const long = Math.hypot(to[0] - from[0], to[1] - from[1]); if (long > tol) { loop.runs.push([from, to, long]); from = to; } } });
  }
  const share = (small, big) => { if (!small.meets.has(big)) return holds(big, ...middle(small.runs[0])) ? 1 : 0; let sum = 0, all = 0; for (const run of small.runs) { all += run[2]; if (holds(big, ...middle(run))) sum += run[2]; } return all ? sum / all : 0; };
  const middle = ([p, q]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const order = all.filter((l) => l.runs.length).sort((a, b) => b.area - a.area), first = order.findIndex((l) => l.i === 0);
  if (first > 0 && order.slice(0, first).some((big) => { const s = share(all[0], big); return big.meets.has(all[0]) && s > 0.02 && s < 0.98; })) order.unshift(...order.splice(first, 1));
  order.forEach((loop, n) => {
    let around = 0, cuts = false;
    for (const big of order.slice(0, n)) { const s = share(loop, big), crosses = loop.meets.has(big) && s > 0.001 && s < 0.999; if (crosses && s <= 0.9 && (big.solid || s >= 0.1)) cuts = true; else if (s > 0.5) around++; }
    loop.solid = !cuts && around % 2 === 0;
  });
  const solid = (x, y) => { let is = false; for (const loop of order) if (loop.solid !== is && holds(loop, x, y)) is = loop.solid; return is; };
  const out = [], loose = [], done = new Set(), step = size * 2e-7, cell = tol * 8, cells = new Map(), spots = [];
  const key = (p) => {
    const u = Math.round(p[0] / cell), v = Math.round(p[1] / cell);
    for (let a = u - 1; a <= u + 1; a++) for (let b = v - 1; b <= v + 1; b++) for (const s of cells.get(`${a},${b}`) ?? []) if (Math.hypot(spots[s][0] - p[0], spots[s][1] - p[1]) < tol * 4) return s;
    cells.set(`${u},${v}`, [...(cells.get(`${u},${v}`) ?? []), spots.length]);
    return spots.push(p) - 1;
  };
  const sides = ([p, q, long]) => { const [x, y] = middle([p, q]), nx = (-(q[1] - p[1]) / long) * step, ny = ((q[0] - p[0]) / long) * step; return [solid(x + nx, y + ny), solid(x - nx, y - ny)]; };
  for (const loop of order) {
    if (!loop.meets.size) { const [l, r] = sides(loop.runs[0]); if (l !== r) out.push(loop.points); continue; }
    for (const run of loop.runs) { const [l, r] = sides(run); if (l === r) continue; const a = key(run[0]), b = key(run[1]), name = a < b ? `${a} ${b}` : `${b} ${a}`; if (a === b || done.has(name)) continue; done.add(name); loose.push(l ? [run[0], run[1], a, b] : [run[1], run[0], b, a]); }
  }
  const from = new Map();
  for (const run of loose) from.set(run[2], [...(from.get(run[2]) ?? []), run]);
  const used = new Set();
  for (const start of loose) {
    if (used.has(start)) continue;
    const ring = []; let run = start;
    while (run) { used.add(run); ring.push(run[0]); if (run[3] === start[2]) break; run = (from.get(run[3]) ?? []).find((next) => !used.has(next)); }
    if (!run) return knots ? loops : beamNest(loops, true);
    if (ring.length > 2) out.push(ring);
  }
  return out.length ? out : loops;
}
const beamLoops = (outline, closed, smooth, tension, per) => { const loops = (Array.isArray(outline[0][0]) ? outline : [outline]).map((loop) => (smooth ? beamSmoothPoints(loop, closed, tension, per) : loop)); return closed ? beamNest(loops) : loops; };

const BEAM_PLANES = { top: { plane: 0, axis: 2, flip: [1, 1] }, bottom: { plane: 0, axis: 2, flip: [-1, 1] }, side: { plane: 1, axis: 1, flip: [1, -1] }, front: { plane: 2, axis: 0, flip: [1, -1] } };

const beamKN = (e) => { const a = e / 511, l = Math.log(1 + 2 * a); return ((1 + a) / (a * a)) * ((2 * (1 + a)) / (1 + 2 * a) - l / a) + l / (2 * a) - (1 + 3 * a) / (1 + 2 * a) ** 2; };
const BEAM_SPECTRUM = [[0.7, 0.14], [0.93, 0.26], [1.16, 0.28], [1.45, 0.21], [1.8, 0.11]];
export function beamBins(kv, flat = false) {
  if (flat) { const hard = Math.pow(60 / kv, 2.2); return BEAM_SPECTRUM.map(([e, w]) => { const h = hard * Math.pow(e / 1.1, -0.6); return [h, h, w]; }); }
  return BEAM_SPECTRUM.map(([e, w]) => [Math.pow(60 / (kv * e), 3), beamKN(kv * e) / beamKN(60), w]);
}

export function beamExposure(px, bright = 1, steepest = 5, scatter = 0) {
  const xs = [];
  let around = 0, n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i] > 0.008) { around += px[i + 1]; n++; }
  around /= Math.max(1, n);
  for (let i = 0; i < px.length; i += 4) if (px[i] > 0.008) xs.push(Math.max(0, -Math.log10(Math.min(1, px[i + 2] + scatter * (0.35 * px[i + 1] + 0.65 * around)))));
  if (xs.length < 20) return { window: 2, toe: 2.6 };
  xs.sort((a, b) => a - b);
  const window = Math.max(0.12, 1.18 * xs[Math.floor((xs.length - 1) * 0.993)]);
  const u = Math.min(0.9, xs[Math.floor((xs.length - 1) * 0.6)] / window), goal = Math.min(0.7, 0.43 * bright);
  let lo = 0.2, hi = steepest;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if ((1 - Math.exp(-m * u)) / (1 - Math.exp(-m)) < goal) lo = m; else hi = m; }
  return { window, toe: (lo + hi) / 2 };
}

export function beamPhoto(mu) {
  const table = [[0.02, 0.06], [0.03, 0.12], [0.055, 0.33], [0.075, 0.42], [0.12, 0.45], [0.24, 0.72], [0.33, 0.795], [0.5, 0.82], [1.05, 0.865], [1.43, 0.89], [2.6, 0.93]];
  const m = Math.abs(mu);
  if (m <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) if (m <= table[i][0]) { const [a, fa] = table[i - 1], [b, fb] = table[i]; return fa + ((fb - fa) * (m - a)) / (b - a); }
  return 0.93;
}

export const beamBlend = (share, base) => Math.min(0.998, share) + Math.round(Math.max(0, Math.min(1023, ((Math.log2(Math.max(Math.abs(base), 1e-4)) + 8) / 12) * 1023)));
export const beamShare = (v) => v - Math.floor(v);
export function beamPrepare(prims, muOfFn, photoFn = null) {
  const shareOf = (material) => (photoFn ? photoFn(material) : null) ?? beamPhoto(muOfFn(material));
  const partIndex = new Map();
  const partOf = (prim) => {
    const key = prim.part ?? "";
    if (!key) return 0;
    if (!partIndex.has(key)) partIndex.set(key, partIndex.size + 1);
    return partIndex.get(key);
  };
  const inst = [];
  const hulls = [];
  const push = (type, mu, part, a1, a2, a3, a4) => inst.push(type, mu, part, 0, ...a1, ...a2, ...a3, ...a4);
  const sphere = (c, r, mu, part) => push(0, mu, part, [c[0], c[1], c[2], r], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]);
  const capsule = (p0, p1, r, inner, mu, part, p2, fold = [0, 0, 0]) => push(1, mu, part, [p0[0], p0[1], p0[2], fold[0]], [p1[0], p1[1], p1[2], 0], [r, inner, fold[1], fold[2]], p2 ? [p2[0], p2[1], p2[2], 1] : [0, 0, 0, 0]);
  const cylinder = (c, a, r, inner, half, mu, part) => push(2, mu, part, [c[0], c[1], c[2], 0], [a[0], a[1], a[2], 0], [r, inner, half, 0], [0, 0, 0, 0]);
  const box = (c, u, v, half, round, mu, part) => push(3, mu, part, [c[0], c[1], c[2], 0], [u[0], u[1], u[2], 0], [v[0], v[1], v[2], 0], [half[0], half[1], half[2], Math.min(round, half[0] * 0.999, half[1] * 0.999, half[2] * 0.999)]);
  const lensI = (c, a, r, tc, te, mu, part) => push(4, mu, part, [c[0], c[1], c[2], 0], [a[0], a[1], a[2], 0], [r, tc, te, 0], [0, 0, 0, 0]);
  const cone = (c, a, r0, r1, q0, q1, half, mid, arc, mu, part) => push(5, mu, part, [c[0], c[1], c[2], mid], [a[0], a[1], a[2], 0], [r0, r1, half, arc], [q0, q1, 0, 0]);
  const chain = (pts, r, inner, mu, part) => {
    let was = null;
    for (let i = 0; i + 1 < pts.length; i++) {
      const d = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]], way = Math.hypot(...d) > 1e-6 ? beamNorm(d) : was;
      capsule(pts[i], pts[i + 1], r, inner, mu, part, i + 2 < pts.length ? pts[i + 2] : null, was && way ? beamFold(was, way) : undefined);
      was = way;
    }
  };
  const bounds = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  const grow = (p, r = 0) => { for (let k = 0; k < 3; k++) { bounds.min[k] = Math.min(bounds.min[k], p[k] - r); bounds.max[k] = Math.max(bounds.max[k], p[k] + r); } };
  const lay = (prim) => {
    if (prim.skipBeam) return;
    const part = partOf(prim);
    const start = inst.length, hullStart = hulls.length;
    if (prim.kind === "array") {
      const a = beamAxis(prim.axis ?? "z"), at = prim.at ?? [0, 0, 0], sweep = prim.sweep ?? 360, step = (sweep / (Math.abs(sweep) >= 359.999 ? prim.count : Math.max(1, prim.count - 1))) * (Math.PI / 180), first = (prim.phase ?? 0) * (Math.PI / 180);
      const was = { min: bounds.min.slice(), max: bounds.max.slice() };
      for (const child of prim.of) lay({ ...child, part: prim.part, material: child.material ?? prim.material, density: (child.density ?? 1) * (prim.density ?? 1), ...(prim.limp === undefined ? {} : { limp: prim.limp }) });
      if (hulls.length > hullStart) throw new Error("an array repeats solids, not shells or outlines");
      bounds.min = was.min; bounds.max = was.max;
      const made = inst.splice(start), skip = new Set(prim.skip ?? []);
      for (let n = 0; n < prim.count; n++) {
        if (skip.has(n)) continue;
        const from = inst.length;
        for (let k = 0; k < made.length; k++) inst.push(made[k]);
        for (let k = from; k < inst.length; k += 20) { if (prim.step) beamShift(inst, k, prim.step, n); else beamTurn(inst, k, a, at, first + n * step); const b = beamInstanceBounds(inst, k); grow(b.min); grow(b.max); }
      }
      return;
    }
    const mu = muOfFn(prim.material) * (prim.density ?? 1);
    const photo = shareOf(prim.material), share = beamBlend(photo, muOfFn(prim.material)), sheathShare = prim.sheath ? beamBlend(shareOf(prim.sheath.material), muOfFn(prim.sheath.material)) : share;
    switch (prim.kind) {
      case "sphere": sphere(prim.at, prim.r, mu, part); grow(prim.at, prim.r); break;
      case "cyl": case "tube": {
        const a = beamAxis(prim.axis);
        cylinder(prim.at, a, prim.r, prim.kind === "tube" ? prim.inner : 0, prim.length / 2, mu, part);
        if (prim.snug) { for (const s of [-1, 1]) for (const t of [-1, 1]) grow(prim.at.map((c, k) => c + (s * a[k] * prim.length) / 2 + t * prim.r * Math.sqrt(Math.max(0, 1 - a[k] * a[k])))); break; }
        grow(beamAdd(prim.at, beamScale(a, prim.length / 2)), prim.r); grow(beamAdd(prim.at, beamScale(a, -prim.length / 2)), prim.r);
        break;
      }
      case "cone": {
        const a = beamAxis(prim.axis), RAD = Math.PI / 180, full = !prim.arc || Math.abs(prim.arc[1] - prim.arc[0]) >= 359.999;
        cone(prim.at, a, prim.r, prim.r2 ?? prim.r, prim.inner ?? 0, prim.inner2 ?? prim.inner ?? 0, prim.length / 2, full ? 0 : ((prim.arc[0] + prim.arc[1]) / 2) * RAD, full ? Math.PI : (Math.abs(prim.arc[1] - prim.arc[0]) / 2) * RAD, mu, part);
        const b = beamInstanceBounds(inst, inst.length - 20);
        grow(b.min); grow(b.max);
        break;
      }
      case "box": {
        const half = prim.size.map((s) => s / 2);
        const bu = prim.u ? beamNorm(prim.u) : [1, 0, 0];
        const bv = prim.v ? beamNorm(beamAdd(prim.v, beamScale(bu, -(prim.v[0] * bu[0] + prim.v[1] * bu[1] + prim.v[2] * bu[2])))) : [0, 1, 0];
        box(prim.at, bu, bv, half, prim.r ?? 0, mu, part);
        if (prim.hollow) box(prim.at, bu, bv, half.map((h) => Math.max(0.01, h - prim.hollow)), Math.max(0, (prim.r ?? 0) - prim.hollow), -mu, part);
        if (prim.snug) { const bw = beamCross(bu, bv), e = [0, 1, 2].map((k) => Math.abs(bu[k]) * half[0] + Math.abs(bv[k]) * half[1] + Math.abs(bw[k]) * half[2]); grow(prim.at.map((c, k) => c - e[k])); grow(prim.at.map((c, k) => c + e[k])); break; }
        grow(prim.at, Math.hypot(...half));
        break;
      }
      case "lens": if (prim.rise) { const a = beamAxis(prim.axis), te = prim.edge ?? 0, most = te + 2 * Math.max(...prim.rise); push(4, mu, part, [...prim.at, 0], [...a, 0], [prim.r, most, te, 1], [prim.rise[0], prim.rise[1], 0, 0]); for (const s of [-te / 2 - prim.rise[0], te / 2 + prim.rise[1]]) grow(beamAdd(prim.at, beamScale(a, s)), 0); grow(prim.at, prim.r); break; }
        lensI(prim.at, beamAxis(prim.axis), prim.r, prim.thick, prim.edge ?? 0.3, mu, part); grow(prim.at, prim.r); break;
      case "wire": {
        const fine = prim.smooth ? beamSmoothPoints(prim.points, false, prim.tension ?? 0.5, 5) : prim.points, pts = beamThread((prim.bore || prim.lean) && fine.length > 2 ? beamLean(fine, prim.sheath ? prim.sheath.r : prim.r) : fine, prim.sheath ? prim.sheath.r : prim.r);
        if (prim.sheath) { chain(pts, prim.sheath.r, prim.r, muOfFn(prim.sheath.material) * (prim.sheath.density ?? 1), part); for (let k = start; k < inst.length; k += 20) inst[k + 11] = sheathShare; }
        if (mu !== 0) chain(pts, prim.r, prim.bore ?? 0, mu, part);
        for (const p of pts) grow(p, prim.sheath ? prim.sheath.r : prim.r);
        break;
      }
      case "coil": {
        const a = beamAxis(prim.axis);
        const [p, q] = beamPerp(a);
        const per = prim.per ?? 10, total = Math.max(2, Math.round(prim.turns * per));
        const pts = [];
        for (let i = 0; i <= total; i++) {
          const t = i / total;
          const ang = t * prim.turns * Math.PI * 2 * (prim.hand ?? 1) + (prim.phase ?? 0);
          pts.push(beamAdd(beamAdd(beamAdd(prim.at, beamScale(a, (t - 0.5) * prim.length)), beamScale(p, Math.cos(ang) * prim.r)), beamScale(q, Math.sin(ang) * prim.r)));
        }
        chain(pts, prim.wire, 0, mu, part);
        grow(beamAdd(prim.at, beamScale(a, prim.length / 2)), prim.r + prim.wire); grow(beamAdd(prim.at, beamScale(a, -prim.length / 2)), prim.r + prim.wire);
        break;
      }
      case "strip": {
        const axis = beamAxis(prim.axis);
        const pts = prim.smooth ? beamSmoothPoints(prim.points, false, prim.tension ?? 0.5, 4) : prim.points;
        let last = null;
        for (let i = 0; i + 1 < pts.length; i++) {
          const a0 = pts[i], a1 = pts[i + 1];
          const seg = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]];
          const len = Math.hypot(...seg);
          if (len < 1e-4) continue;
          const u = seg.map((c) => c / len);
          let v;
          if (prim.sides && prim.sides[i]) {
            const sd = prim.sides[i];
            const along = sd[0] * u[0] + sd[1] * u[1] + sd[2] * u[2];
            const raw = [sd[0] - u[0] * along, sd[1] - u[1] * along, sd[2] - u[2] * along];
            v = Math.hypot(...raw) > 1e-3 ? beamNorm(raw) : null;
          } else if (prim.normal) {
            const nrm = beamAxis(prim.normal);
            const c = beamCross(nrm, u);
            v = Math.hypot(...c) > 0.5 ? beamNorm(c) : null;
          }
          if (!v) {
            const along = u[0] * axis[0] + u[1] * axis[1] + u[2] * axis[2];
            const raw = [axis[0] - u[0] * along, axis[1] - u[1] * along, axis[2] - u[2] * along];
            v = Math.hypot(...raw) > 1e-3 ? beamNorm(raw) : beamPerp(u)[0];
          }
          const mid = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, (a0[2] + a1[2]) / 2];
          const at = inst.length;
          box(mid, u, v, [len / 2 + prim.thick * 0.5, prim.width / 2, prim.thick / 2], 0, mu, part);
          if (last) {
            const fold = beamFold(last.u, u), out = beamTilt(fold, last.u, last.v), into = beamTilt(fold, u, v);
            if (out && into) { inst[last.at + 15] = out; inst[at + 7] = into; }
          }
          last = { at, u, v };
          grow(mid, len / 2 + prim.width);
        }
        break;
      }
      case "outline": {
        const face = prim.view ?? (prim.only && prim.only[0]) ?? "top";
        const plane = BEAM_PLANES[face];
        const pts2 = beamLoops(prim.points, prim.close !== false, prim.smooth !== false, prim.tension ?? 0.5, 6).map((loop) => loop.map(([u, v]) => [u * plane.flip[0], v * plane.flip[1]]));
        const sdf = beamFaceSdf(pts2);
        hulls.push({ faces: [{ plane: plane.plane, axis: plane.axis, sdf, centre: prim.z ?? 0, half: Math.max(0.05, (prim.thickness || 0.1) / 2) }], fillet: 0.3, wall: 0, mu, part });
        growHull(hulls[hulls.length - 1]);
        break;
      }
      case "shell": {
        const faces = [];
        let inner = null;
        for (const [name, face] of Object.entries(prim.faces)) {
          if (name === "hollow") {
            const skin = prim.faces.radial;
            if (!skin || skin.n !== face.n || skin.centre.some((c, k) => c !== face.centre[k])) throw new Error("a hollow shell needs a radial face with the same centre and the same n");
            if (prim.wall > 0) throw new Error("a hollow shell takes wall 0: its inner surface is the wall");
            const gaps = skin.r.map((r, k) => r - face.r[k]).filter((g) => g > 0.02).sort((a, b) => a - b);
            if (!gaps.length) throw new Error("a hollow shell has no wall: its inner surface lies on or outside the outer one");
            inner = { kind: 5, plane: 0, axis: -1, sdf: { box: [...face.centre, 2 * Math.max(...face.r)], resolution: face.n, data: Float32Array.from(face.r), pad: 0 }, wall: gaps[gaps.length >> 1] };
            continue;
          }
          if (name === "surface") {
            const { box: sbox, n, top, bottom } = face;
            const derive = (c) => (c && !Array.isArray(c) && !ArrayBuffer.isView(c) && c.follow ? Array.from(c.follow === "top" ? top : bottom, (v) => Math.min(c.max ?? Infinity, Math.max(c.min ?? -Infinity, v + (c.offset ?? 0)))) : c);
            const capTop = derive(face.capTop), capBottom = derive(face.capBottom);
            let lo = Infinity, hi = -Infinity;
            const above = top ?? capTop, below = bottom ?? capBottom;
            for (const data of [above, below]) if (data) for (const v of data) { if (v < lo) lo = v; if (v > hi) hi = v; }
            let solidBox = null;
            if (above && below) {
              const [bx, by, bw, bh] = sbox, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
              for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = capTop ? Math.min(above[j * n + i], capTop[j * n + i]) : above[j * n + i], b = capBottom ? Math.max(below[j * n + i], capBottom[j * n + i]) : below[j * n + i]; if (t <= b) continue; const x = bx + ((i + 0.5) / n) * bw, y = by + ((j + 0.5) / n) * bh; mn[0] = Math.min(mn[0], x); mx[0] = Math.max(mx[0], x); mn[1] = Math.min(mn[1], y); mx[1] = Math.max(mx[1], y); mn[2] = Math.min(mn[2], b); mx[2] = Math.max(mx[2], t); }
              if (isFinite(mn[0])) solidBox = { min: mn, max: mx };
            }
            for (const [kind, data] of [[1, top], [2, bottom], [3, capTop], [4, capBottom]]) {
              if (!data) continue;
              const cap = kind > 2;
              let flo = lo, fhi = hi;
              if (cap) { flo = Infinity; fhi = -Infinity; for (const v of data) { if (v < flo) flo = v; if (v > fhi) fhi = v; } if (kind === 3) flo = lo; else fhi = hi; }
              faces.push({ kind, cap, plane: 0, axis: 2, sdf: { box: sbox, resolution: n, data: Float32Array.from(data), pad: 0 }, centre: (flo + fhi) / 2, half: (fhi - flo) / 2 + 0.01, solidBox });
            }
            continue;
          }
          if (name === "radial") {
            const { centre: mid, n, r } = face;
            let rmax = 0;
            const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = beamRadialAt(n, i, j), q = r[j * n + i]; if (q > rmax) rmax = q; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], mid[k] + d[k] * q); mx[k] = Math.max(mx[k], mid[k] + d[k] * q); } }
            faces.push({ kind: 5, plane: 0, axis: -1, sdf: { box: [...mid, 2 * rmax], resolution: n, data: Float32Array.from(r), pad: 0 }, centre: 0, half: rmax, reach: { min: mn, max: mx } });
            continue;
          }
          if (name === "lathe") {
            const prof = face.profile, inner = face.inner;
            const xs = prof.map(([x]) => x), x0 = Math.min(...xs), x1 = Math.max(...xs), rmax = Math.max(...prof.map(([, r]) => r));
            const loop = inner ? [...prof, ...inner.slice().reverse()] : [...prof, [prof[prof.length - 1][0], -rmax], [prof[0][0], -rmax]];
            const sdf = beamFaceSdf(beamLoops(loop, true, face.smooth === true, face.tension ?? 0.5, 6));
            faces.push({ plane: 3, axis: 0, sdf, centre: (x0 + x1) / 2, half: (x1 - x0) / 2, rmax, thin: !!inner });
            continue;
          }
          const plane = BEAM_PLANES[name];
          if (!plane) continue;
          const pts2 = beamLoops(face.outline, true, face.smooth !== false, face.tension ?? 0.5, 6).map((loop) => loop.map(([u, v]) => [u * plane.flip[0], v * plane.flip[1]]));
          const sdf = beamFaceSdf(pts2);
          const from = face.from ?? -face.depth / 2;
          faces.push({ plane: plane.plane, axis: plane.axis, sdf, centre: from + face.depth / 2, half: face.depth / 2, ...(face.trim ? { cap: true, trim: true } : {}) });
          const inside = (q) => {
            const [bx, by, bw, bh] = sdf.box, n = sdf.resolution;
            const ix = Math.max(0, Math.min(n - 1, Math.floor(((q[0] - bx) / bw) * n))), iy = Math.max(0, Math.min(n - 1, Math.floor(((q[1] - by) / bh) * n)));
            return sdf.data[iy * n + ix] < -(prim.wall + (face.fillet ?? prim.wall * 2) * 0.5);
          };
          for (const rib of face.ribs ?? []) {
            const coarse = (rib.smooth ? beamSmoothPoints(rib.points, false, 0.5, 4) : rib.points).map(([u, v]) => [u * plane.flip[0], v * plane.flip[1]]);
            const rp = [];
            for (let i = 0; i + 1 < coarse.length; i++) {
              const a2 = coarse[i], b2 = coarse[i + 1];
              const pieces = Math.max(1, Math.ceil(Math.hypot(b2[0] - a2[0], b2[1] - a2[1]) / 2));
              for (let k = 0; k < pieces; k++) rp.push([[a2[0] + ((b2[0] - a2[0]) * k) / pieces, a2[1] + ((b2[1] - a2[1]) * k) / pieces], [a2[0] + ((b2[0] - a2[0]) * (k + 1)) / pieces, a2[1] + ((b2[1] - a2[1]) * (k + 1)) / pieces]]);
            }
            const wall = rib.wall ?? prim.wall;
            const z0 = rib.from ?? from;
            for (const [a2, b2] of rp) {
              if (!inside([(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2]) || !inside(a2) || !inside(b2)) continue;
              const mid2 = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2];
              const len = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]);
              if (len < 0.01) continue;
              const dir2 = [(b2[0] - a2[0]) / len, (b2[1] - a2[1]) / len];
              const lift = (p2, h) => (plane.plane === 0 ? [p2[0], p2[1], h] : plane.plane === 1 ? [p2[0], h, p2[1]] : [h, p2[0], p2[1]]);
              const c = lift(mid2, z0 + rib.height / 2);
              const u = beamNorm(lift(dir2, 0));
              const v = plane.plane === 0 ? [0, 0, 1] : plane.plane === 1 ? [0, 1, 0] : [1, 0, 0];
              box(c, u, v, [len / 2 + wall / 2, rib.height / 2, wall / 2], 0, mu, part);
            }
          }
        }
        if (!faces.length) break;
        if (faces.length > 3) throw new Error("a shell takes at most three faces (outlines, surfaces and parting caps together)");
        hulls.push({ faces: faces.slice(0, 3), fillet: Object.values(prim.faces)[0].fillet ?? prim.wall * 2, wall: prim.wall, mu, part, open: prim.open ?? [], ...(inner ? { inner } : {}) });
        growHull(hulls[hulls.length - 1]);
        break;
      }
    }
    for (let k = start; k < inst.length; k += 20) if (!inst[k + 11]) inst[k + 11] = share;
    for (let k = hullStart; k < hulls.length; k++) { hulls[k].photo = photo; hulls[k].base = muOfFn(prim.material); }
    if (prim.limp ?? !!prim.sheath) for (let k = start; k < inst.length; k += 20) inst[k + 3] = 1;
  };
  for (const prim of prims) lay(prim);
  function growHull(h) {
    const min = [-Infinity, -Infinity, -Infinity].map(() => -Infinity), max = [Infinity, Infinity, Infinity].map(() => Infinity);
    for (const f of h.faces) {
      const [bx, by, bw, bh] = f.sdf.box;
      if (f.kind === 5) { for (let k = 0; k < 3; k++) { min[k] = Math.max(min[k], f.reach.min[k] - 2); max[k] = Math.min(max[k], f.reach.max[k] + 2); } continue; }
      if (f.plane === 3) { min[1] = Math.max(min[1], -f.rmax); max[1] = Math.min(max[1], f.rmax); min[2] = Math.max(min[2], -f.rmax); max[2] = Math.min(max[2], f.rmax); min[0] = Math.max(min[0], f.centre - f.half - h.fillet); max[0] = Math.min(max[0], f.centre + f.half + h.fillet); continue; }
      const idx = f.plane === 0 ? [0, 1] : f.plane === 1 ? [0, 2] : [1, 2];
      min[idx[0]] = Math.max(min[idx[0]], bx); max[idx[0]] = Math.min(max[idx[0]], bx + bw);
      min[idx[1]] = Math.max(min[idx[1]], by); max[idx[1]] = Math.min(max[idx[1]], by + bh);
      min[f.axis] = Math.max(min[f.axis], f.centre - f.half - h.fillet); max[f.axis] = Math.min(max[f.axis], f.centre + f.half + h.fillet);
    }
    for (let k = 0; k < 3; k++) { if (!isFinite(min[k])) min[k] = -1; if (!isFinite(max[k])) max[k] = 1; }
    h.min = min; h.max = max;
    const tmin = [-Infinity, -Infinity, -Infinity], tmax = [Infinity, Infinity, Infinity];
    for (const f of h.faces) {
      const [bx, by, bw, bh] = f.sdf.box, pad = f.sdf.pad ?? 6;
      if (f.kind === 5) { for (let k = 0; k < 3; k++) { tmin[k] = Math.max(tmin[k], f.reach.min[k]); tmax[k] = Math.min(tmax[k], f.reach.max[k]); } continue; }
      if (f.plane === 3) { for (const k of [1, 2]) { tmin[k] = Math.max(tmin[k], -f.rmax); tmax[k] = Math.min(tmax[k], f.rmax); } tmin[0] = Math.max(tmin[0], f.centre - f.half); tmax[0] = Math.min(tmax[0], f.centre + f.half); continue; }
      const idx = f.plane === 0 ? [0, 1] : f.plane === 1 ? [0, 2] : [1, 2];
      tmin[idx[0]] = Math.max(tmin[idx[0]], bx + pad); tmax[idx[0]] = Math.min(tmax[idx[0]], bx + bw - pad);
      tmin[idx[1]] = Math.max(tmin[idx[1]], by + pad); tmax[idx[1]] = Math.min(tmax[idx[1]], by + bh - pad);
      tmin[f.axis] = Math.max(tmin[f.axis], f.centre - f.half); tmax[f.axis] = Math.min(tmax[f.axis], f.centre + f.half);
    }
    h.tight = { min: tmin.map((v, k) => (isFinite(v) ? v : min[k])), max: tmax.map((v, k) => (isFinite(v) ? v : max[k])) };
    for (const f of h.faces) if (f.solidBox) for (let k = 0; k < 3; k++) { h.tight.min[k] = Math.max(h.tight.min[k], f.solidBox.min[k]); h.tight.max[k] = Math.min(h.tight.max[k], f.solidBox.max[k]); }
    grow(min); grow(max);
  }
  if (!isFinite(bounds.min[0])) { bounds.min = [-1, -1, -1]; bounds.max = [1, 1, 1]; }
  return { instances: new Float32Array(inst), count: inst.length / 20, hulls, parts: [...partIndex.keys()], bounds };
}

export function beamShift(inst, i, step, n) {
  for (const o of inst[i] === 1 ? [4, 8, ...(inst[i + 19] > 0.5 ? [16] : [])] : [4]) for (let k = 0; k < 3; k++) inst[i + o + k] += step[k] * n;
}
export function beamTurn(inst, i, a, at, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const spin = (v) => { const k = (a[0] * v[0] + a[1] * v[1] + a[2] * v[2]) * (1 - c), x = beamCross(a, v); return [v[0] * c + x[0] * s + a[0] * k, v[1] * c + x[1] * s + a[1] * k, v[2] * c + x[2] * s + a[2] * k]; };
  const put = (o, v) => { inst[i + o] = v[0]; inst[i + o + 1] = v[1]; inst[i + o + 2] = v[2]; }, get = (o) => [inst[i + o], inst[i + o + 1], inst[i + o + 2]];
  const move = (o) => { const v = get(o); put(o, beamAdd(at, spin([v[0] - at[0], v[1] - at[1], v[2] - at[2]]))); }, type = inst[i];
  const mid = type === 5 && inst[i + 15] < 3.1415 ? beamArcDir(get(8), inst[i + 7]) : null;
  move(4);
  if (type === 1) { move(8); if (inst[i + 19] > 0.5) move(16); }
  else if (type > 1) put(8, spin(get(8)));
  if (type === 1) { const fold = spin([inst[i + 7], inst[i + 14], inst[i + 15]]); inst[i + 7] = fold[0]; inst[i + 14] = fold[1]; inst[i + 15] = fold[2]; }
  if (type === 3) put(12, spin(get(12)));
  if (mid) inst[i + 7] = beamArcOf(get(8), spin(mid));
}

export function beamViewMatrix(name) {
  if (name === "rear" || name === "intake") { const rows = [[0, -1, 0], [0, 0, -1]]; return [...rows, beamCross(...rows)]; }
  const rows = name === "side" || name === "back" || name === "elevation" ? [[1, 0, 0], [0, 0, -1]] : (name === "front" || name === "edge" || name === "right" || name === "profile") ? [[0, 1, 0], [0, 0, -1]] : name === "bottom" ? [[-1, 0, 0], [0, 1, 0]] : name === "above" ? [[1, 0, 0], [0, -1, 0]] : [[1, 0, 0], [0, 1, 0]];
  const beam = beamCross(rows[0], rows[1]);
  return [rows[0], rows[1], beam];
}

export function beamQuatFromRows(rows) {
  const [r0, r1, r2] = rows;
  const m00 = r0[0], m01 = r0[1], m02 = r0[2], m10 = r1[0], m11 = r1[1], m12 = r1[2], m20 = r2[0], m21 = r2[1], m22 = r2[2];
  const tr = m00 + m11 + m22;
  let q;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, 0.25 * s]; }
  else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]; }
  else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]; }
  else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s]; }
  return beamQuatNorm(q);
}

export function beamLeanRows(view, lean) {
  if (!lean) return beamViewMatrix(view);
  return beamQuatToRows(beamQuatMul(beamQuatAxis([1, 0, 0], lean.pitch ?? 0), beamQuatMul(beamQuatAxis([0, 1, 0], lean.yaw ?? 0), beamQuatFromRows(beamViewMatrix(view)))));
}

export const beamLeanOf = (pose, view) => pose?.[view] ?? (pose && ("yaw" in pose || "pitch" in pose) ? pose : null);
export function beamQuatNorm(q) { const n = Math.hypot(...q) || 1; return q.map((c) => c / n); }
export function beamQuatToRows(q) {
  const [x, y, z, w] = q;
  return [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
    [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
    [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
  ];
}
export function beamQuatMul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}
export function beamQuatAxis(axis, angle) { const s = Math.sin(angle / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)]; }
export function beamQuatSlerp(a, b, t) {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (dot < 0) { b = b.map((c) => -c); dot = -dot; }
  if (dot > 0.9995) return beamQuatNorm(a.map((c, i) => c + (b[i] - c) * t));
  const theta = Math.acos(dot) * t;
  const rel = beamQuatNorm(b.map((c, i) => c - a[i] * dot));
  return a.map((c, i) => c * Math.cos(theta) + rel[i] * Math.sin(theta));
}

export const SCATTER = 1;
export const beamHalton = (n, base) => { let f = 1, r = 0; for (let k = n; k > 0; k = Math.floor(k / base)) { f /= base; r += f * (k % base); } return r; };
export const BEAM_TUNE = { grain: 1, scatter: 0.12, sharpen: 0.45, seed: 11, focus: 0.3, throw: 18, samples: 128, bright: 1, even: 0, thin: 0, edge: 0 };
export function beamFrame(prepared, state, size, tune) {
  const rows = state.rows;
  let zLo = Infinity, zHi = -Infinity, slide = 0;
  for (const x of [prepared.bounds.min[0], prepared.bounds.max[0]]) for (const y of [prepared.bounds.min[1], prepared.bounds.max[1]]) for (const z of [prepared.bounds.min[2], prepared.bounds.max[2]]) { const zz = rows[2][0] * x + rows[2][1] * y + rows[2][2] * z; zLo = Math.min(zLo, zz); zHi = Math.max(zHi, zz); }
  for (const p of Object.values(state.shifts ?? {})) slide = Math.max(slide, Math.abs(rows[2][0] * p[0] + rows[2][1] * p[1] + rows[2][2] * p[2]));
  const tube = state.tube && rows.map((r) => r[0] * state.tube[0] + r[1] * state.tube[1] + r[2] * state.tube[2]);
  const mid = (zLo + zHi) / 2, deepHalf = (zHi - zLo) / 2 + slide, half = Math.max(size.w, size.h) / (2 * state.scale);
  const reach = tube ? (state.plane ?? mid) - tube[2] : state.flat ? half * 4000 : Math.max(tune.throw * half, 2.2 * deepHalf);
  const zs = tube ? tube[2] : mid - reach, zd = mid + deepHalf * 1.1;
  const axis = tube ? [tube[0], tube[1]] : [(size.w / 2 - state.offset[0]) / state.scale, (size.h / 2 - state.offset[1]) / state.scale];
  return { rows, zLo, zHi, half, deep: deepHalf, reach, zs, zd, mag: (zd - zs) / reach, axis, view: new Float32Array([rows[0][0], rows[1][0], rows[2][0], rows[0][1], rows[1][1], rows[2][1], rows[0][2], rows[1][2], rows[2][2]]), parts: beamPartState(prepared, state) };
}
export function beamRay({ state, frame }, px, py) {
  const { rows, axis, mag, zs, zd, reach } = frame;
  const v = [(px - state.offset[0]) / state.scale, (py - state.offset[1]) / state.scale];
  const r = beamNorm([(v[0] - axis[0]) * mag, (v[1] - axis[1]) * mag, zd - zs]);
  const q = [axis[0] + (r[0] * reach) / r[2], axis[1] + (r[1] * reach) / r[2], zs + reach];
  const back = (p) => [0, 1, 2].map((k) => rows[0][k] * p[0] + rows[1][k] * p[1] + rows[2][k] * p[2]);
  return { o: back(q), d: back(r) };
}
export function beamOpens(hull) {
  return (hull.open ?? []).map((spec) => {
    const sign = spec[0] === "-" ? -1 : 1, axis = "xyz".indexOf(spec[spec.length - 1]);
    const face = hull.faces.find((f) => f.axis === axis && !f.kind) ?? hull.faces.find((f) => f.axis === axis);
    if (!face) return [-1, 0, 0, 0];
    return [axis, sign, face.centre + sign * face.half, Math.min(hull.wall + (hull.fillet ?? 0) + 0.2, face.half)];
  });
}

export function beamSupported() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    return !!(gl && gl.getExtension("EXT_color_buffer_float"));
  } catch { return false; }
}

export function beamMount(canvas, prepared, options = {}) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: !!options.preserve });
  if (!gl) throw new Error("no webgl2");
  if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("no float colour buffers");
  const floatLinear = !!gl.getExtension("OES_texture_float_linear");
  const deep = gl.getExtension("EXT_float_blend") ? gl.RGBA32F : gl.RGBA16F;
  const progInst = beamCompile(gl, BEAM_INSTANCE_VS, BEAM_INSTANCE_FS);
  const progHull = beamCompile(gl, BEAM_HULL_VS, BEAM_HULL_FS);
  const progExpose = beamCompile(gl, BEAM_QUAD_VS, BEAM_EXPOSE_FS);
  const progRead = beamCompile(gl, BEAM_QUAD_VS, BEAM_READ_FS);
  const progSpread = beamCompile(gl, BEAM_QUAD_VS, BEAM_SPREAD_FS);
  const progBlur = beamCompile(gl, BEAM_QUAD_VS, BEAM_BLUR_FS);
  const progFilm = beamCompile(gl, BEAM_QUAD_VS, BEAM_FILM_FS);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const instBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
  gl.bufferData(gl.ARRAY_BUFFER, prepared.instances, gl.STATIC_DRAW);
  const vaoInst = gl.createVertexArray();
  gl.bindVertexArray(vaoInst);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
  for (let i = 0; i < 5; i++) {
    gl.enableVertexAttribArray(1 + i);
    gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 80, i * 16);
    gl.vertexAttribDivisor(1 + i, 1);
  }
  const vaoQuad = gl.createVertexArray();
  gl.bindVertexArray(vaoQuad);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  const sdfTextures = [];
  for (const hull of prepared.hulls) {
    for (const face of hull.inner ? [...hull.faces, hull.inner] : hull.faces) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, face.sdf.resolution, face.sdf.resolution, 0, gl.RED, gl.FLOAT, face.sdf.data);
      const filter = floatLinear ? gl.LINEAR : gl.NEAREST;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      face.texture = tex;
      sdfTextures.push(tex);
    }
  }
  const makeTarget = (w, h, format, second = false) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, gl.RGBA, format === gl.RGBA16F ? gl.HALF_FLOAT : gl.FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, format === gl.RGBA16F ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, format === gl.RGBA16F ? gl.LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let tex2 = null;
    if (second) {
      tex2 = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tex2, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    }
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) throw new Error("framebuffer incomplete");
    return { tex, tex2, fb, w, h };
  };
  let targets = null, size = { w: 0, h: 0 }, count = 0, held = null;
  function resize(w, h) {
    if (size.w === w && size.h === h) return;
    size = { w, h };
    canvas.width = w; canvas.height = h;
    if (targets) for (const t of Object.values(targets)) { gl.deleteTexture(t.tex); if (t.tex2) gl.deleteTexture(t.tex2); gl.deleteFramebuffer(t.fb); }
    const at = (k) => [Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k))];
    const f = gl.RGBA16F;
    targets = { dens: makeTarget(w, h, deep, true), sum: makeTarget(w, h, deep), s: makeTarget(w, h, f), n0: makeTarget(...at(4), f), n1: makeTarget(...at(4), f), f0: makeTarget(...at(16), f), f1: makeTarget(...at(16), f) };
    count = 0;
  }
  const theme = options.theme ?? "film";
  const tune = Object.assign({}, BEAM_TUNE, options.tune ?? {});
  const frameOf = (state) => beamFrame(prepared, state, size, tune);
  const rayAt = (px, py) => (held ? beamRay(held, px, py) : null);
  function expose(times) {
    const { state, frame } = held, { rows, view, parts: partState } = frame;
    const cue = [state.cue ?? 0, 0, 2 / Math.max(1e-3, frame.zHi - frame.zLo)];
    let focus = [0, 0], dither = 0;
    const cone = (prog) => { gl.uniform4f(prog.u.uCone, frame.zs, frame.zd, frame.reach, frame.mag); gl.uniform4f(prog.u.uFocus, frame.axis[0], frame.axis[1], focus[0], focus[1]); };
    const project = (x, y, z) => {
      const q = [0, 1, 2].map((k) => rows[k][0] * x + rows[k][1] * y + rows[k][2] * z);
      const k = (frame.zd - frame.zs) / Math.max(q[2] - frame.zs, frame.reach * 0.05);
      return [0, 1].map((i) => { const s = frame.axis[i] + focus[i]; return frame.axis[i] + (s + (q[i] - s) * k - frame.axis[i]) / frame.mag; });
    };
    const passInstances = (target, scale, offset) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
      gl.viewport(0, 0, target.w, target.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      if (prepared.count) {
        gl.useProgram(progInst.program);
        gl.uniformMatrix3fv(progInst.u.uView, false, view);
        gl.uniform2f(progInst.u.uCanvas, target.w, target.h);
        gl.uniform1f(progInst.u.uScale, scale);
        gl.uniform2f(progInst.u.uOffset, offset[0], offset[1]);
        gl.uniform4fv(progInst.u.uState, partState);
        cone(progInst);
        gl.uniform3f(progInst.u.uCue, cue[0], cue[1], cue[2]);
        gl.bindVertexArray(vaoInst);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, prepared.count);
      }
      if (prepared.hulls.length) {
        gl.useProgram(progHull.program);
        gl.uniformMatrix3fv(progHull.u.uView, false, view);
        gl.uniform2f(progHull.u.uCanvas, target.w, target.h);
        gl.uniform1f(progHull.u.uScale, scale);
        gl.uniform2f(progHull.u.uOffset, offset[0], offset[1]);
        gl.uniform3f(progHull.u.uCue, cue[0], cue[1], cue[2]);
        gl.uniform1f(progHull.u.uDither, dither);
        gl.uniform1i(progHull.u.uSteps, state.quick ? 20 : 44);
        gl.uniform1i(progHull.u.uSoft, state.moving ? 1 : 0);
        cone(progHull);
        gl.bindVertexArray(vaoQuad);
        for (const hull of prepared.hulls) {
          const corners = [];
          const k4 = hull.part > 0 && hull.part <= BEAM_MAX_PARTS ? (hull.part - 1) * 4 : -1;
          const hs = k4 >= 0 ? [partState[k4], partState[k4 + 1], partState[k4 + 2], partState[k4 + 3]] : [0, 0, 0, 0];
          gl.uniform4f(progHull.u.uHullState, hs[0], hs[1], hs[2], hs[3]);
          for (const x of [hull.min[0] + hs[0], hull.max[0] + hs[0]]) for (const y of [hull.min[1] + hs[1], hull.max[1] + hs[1]]) for (const z of [hull.min[2] + hs[2], hull.max[2] + hs[2]]) {
            const at = project(x, y, z);
            corners.push([at[0] * scale + offset[0], at[1] * scale + offset[1]]);
          }
          const xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]);
          gl.uniform4f(progHull.u.uQuad, Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2);
          gl.uniform3f(progHull.u.uBoxMin, hull.min[0], hull.min[1], hull.min[2]);
          gl.uniform3f(progHull.u.uBoxMax, hull.max[0], hull.max[1], hull.max[2]);
          gl.uniform1i(progHull.u.uFaces, hull.faces.length);
          gl.uniform1f(progHull.u.uFillet, hull.fillet);
          gl.uniform1f(progHull.u.uWall, hull.wall);
          gl.uniform1f(progHull.u.uMu, hull.mu);
          gl.uniform1f(progHull.u.uPhoto, hull.photo);
          gl.uniform1f(progHull.u.uBase, hull.base);
          gl.uniform1f(progHull.u.uPart, hull.part);
          const opens = beamOpens(hull);
          gl.uniform4f(progHull.u.uOpen0, ...(opens[0] ?? [-1, 0, 0, 0]));
          gl.uniform4f(progHull.u.uOpen1, ...(opens[1] ?? [-1, 0, 0, 0]));
          gl.uniform1i(progHull.u.uHasOpen, opens.length || hull.faces.some((f) => f.cap) ? 1 : 0);
          hull.faces.forEach((face, i) => {
            const b = face.sdf.box;
            const L = "ABC"[i];
            gl.uniform1i(progHull.u["uPlane" + L], face.plane);
            gl.uniform1i(progHull.u["uKind" + L], face.trim ? 6 : face.kind ?? 0);
            gl.uniform4f(progHull.u["uBox" + L], b[0], b[1], b[2], b[3]);
            gl.uniform2f(progHull.u["uSpan" + L], face.centre, face.half);
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, face.texture);
            gl.uniform1i(progHull.u["uSdf" + L], i);
          });
          gl.uniform1i(progHull.u.uHollow, hull.inner ? 1 : 0);
          gl.uniform1i(progHull.u.uInner, 3);
          gl.activeTexture(gl.TEXTURE3);
          gl.bindTexture(gl.TEXTURE_2D, (hull.inner ?? hull.faces[0]).texture);
          for (let i = hull.faces.length; i < 3; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, hull.faces[0].texture); gl.uniform1i(progHull.u["uSdf" + "ABC"[i]], i); }
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
      gl.disable(gl.BLEND);
    };
    const bins = beamBins(state.kv, !!state.flatSpectrum).flat();
    const spot = state.moving ? 0 : Math.min(0.03 * frame.half, (tune.focus * (state.dpr ?? 1) * frame.reach) / (state.scale * 2.1 * Math.max(1e-3, frame.deep)));
    for (let k = 0; k < times; k++) {
      const n = count + 1, r = Math.sqrt(beamHalton(n, 2)), th = beamHalton(n, 3) * Math.PI * 2;
      focus = [Math.cos(th) * r * spot, Math.sin(th) * r * spot];
      dither = (n * 0.618034) % 1;
      passInstances(targets.dens, state.scale, [state.offset[0] + (beamHalton(n, 5) - 0.5) * 1.15, state.offset[1] + (beamHalton(n, 7) - 0.5) * 1.15]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets.sum.fb);
      if (count === 0) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      fullscreen(progExpose, targets.sum, () => {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.dens.tex); gl.uniform1i(progExpose.u.uDens, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, targets.dens.tex2); gl.uniform1i(progExpose.u.uClass, 1);
        gl.uniform3fv(progExpose.u.uBins, bins);
        gl.uniform1f(progExpose.u.uLine, 40 * tune.edge);
      });
      gl.disable(gl.BLEND);
      count++;
    }
  }
  const fullscreen = (prog, target, bind) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
    gl.viewport(0, 0, target ? target.w : size.w, target ? target.h : size.h);
    gl.useProgram(prog.program);
    bind();
    gl.bindVertexArray(vaoQuad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const blur = (from, to, dir) => fullscreen(progBlur, to, () => {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.tex); gl.uniform1i(progBlur.u.uTex, 0);
    gl.uniform2f(progBlur.u.uDir, dir[0] / to.w, dir[1] / to.h);
  });
  function develop() {
    const { state } = held;
    fullscreen(progRead, targets.s, () => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.sum.tex); gl.uniform1i(progRead.u.uSum, 0);
      gl.uniform1f(progRead.u.uCount, count);
    });
    fullscreen(progSpread, targets.n0, () => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.s.tex); gl.uniform1i(progSpread.u.uTex, 0);
      gl.uniform2f(progSpread.u.uPx, 1 / size.w, 1 / size.h);
    });
    blur(targets.n0, targets.n1, [1, 0]);
    blur(targets.n1, targets.n0, [0, 1]);
    blur(targets.n0, targets.f0, [1, 0]);
    blur(targets.f0, targets.f1, [0, 1]);
    blur(targets.f1, targets.f0, [1.6, 0]);
    blur(targets.f0, targets.f1, [0, 1.6]);
    const colours = state.colours;
    fullscreen(progFilm, null, () => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.s.tex); gl.uniform1i(progFilm.u.uS, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, targets.n0.tex); gl.uniform1i(progFilm.u.uNear, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, targets.f1.tex); gl.uniform1i(progFilm.u.uFar, 2);
      gl.uniform2f(progFilm.u.uSize, size.w, size.h);
      gl.uniform1f(progFilm.u.uLight, colours.light ? 1 : 0);
      gl.uniform1f(progFilm.u.uMode, colours.mode === "riso" ? 2 : colours.mode === "material" ? 1 : 0);
      gl.uniform1f(progFilm.u.uEven, tune.even);
      gl.uniform1f(progFilm.u.uThin, tune.thin);
      gl.uniform1f(progFilm.u.uGrain, tune.grain);
      gl.uniform1f(progFilm.u.uScatter, tune.scatter);
      gl.uniform1f(progFilm.u.uPixel, state.dpr ?? 1);
      gl.uniform1f(progFilm.u.uDetail, tune.sharpen);
      gl.uniform1f(progFilm.u.uWindow, state.exposure?.window ?? 2);
      gl.uniform1f(progFilm.u.uToe, state.exposure?.toe ?? 2.6);
      gl.uniform1f(progFilm.u.uSeed, tune.seed);
      gl.uniform3fv(progFilm.u.uRamp, colours.ramp.flat());
      gl.uniform3fv(progFilm.u.uMat, colours.mat.flat());
      gl.uniform3f(progFilm.u.uAccent, ...colours.accent);
    });
  }
  function render(state, times = 4) {
    if (!targets) return;
    held = { state, frame: frameOf(state) };
    count = 0;
    expose(times);
    develop();
  }
  function refine(times = 4) {
    if (!held || count >= tune.samples) return false;
    expose(Math.min(times, tune.samples - count));
    develop();
    return count < tune.samples;
  }
  function meter(state) {
    if (!targets) return null;
    held = { state, frame: frameOf(state) };
    count = 0;
    expose(3);
    develop();
    const { w, h } = targets.n0, px = new Float32Array(w * h * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.n0.fb);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return beamExposure(px, tune.bright, state.apart ? 3 : 5, tune.scatter);
  }
  function destroy() {
    for (const t of sdfTextures) gl.deleteTexture(t);
    if (targets) for (const t of Object.values(targets)) { gl.deleteTexture(t.tex); if (t.tex2) gl.deleteTexture(t.tex2); gl.deleteFramebuffer(t.fb); }
  }
  return { gl, resize, render, refine, meter, rayAt, destroy, get samples() { return count; }, get done() { return count >= tune.samples; } };
}

export function beamChordJs(inst, i, o, d) {
  const type = inst[i], r = inst[i + 12];
  const c = [inst[i + 4], inst[i + 5], inst[i + 6]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const sphere = (cc, rr) => { const m = sub(o, cc); const b = dot(m, d); const disc = b * b - (dot(m, m) - rr * rr); if (disc < 0) return null; const s = Math.sqrt(disc); return [-b - s, -b + s]; };
  const slab = (cc, a, h) => { const da = dot(d, a), oa = dot(sub(o, cc), a); if (Math.abs(da) < 1e-6) return Math.abs(oa) <= h ? [-1e9, 1e9] : null; const t0 = (-h - oa) / da, t1 = (h - oa) / da; return [Math.min(t0, t1), Math.max(t0, t1)]; };
  const cylInf = (cc, a, rr) => { const m = sub(o, cc); const dp = sub(d, a.map((v) => v * dot(d, a))); const mp = sub(m, a.map((v) => v * dot(m, a))); const A = dot(dp, dp); if (A < 1e-7) return dot(mp, mp) <= rr * rr ? [-1e9, 1e9] : null; const B = dot(dp, mp), C = dot(mp, mp) - rr * rr; const disc = B * B - A * C; if (disc < 0) return null; const s = Math.sqrt(disc); return [(-B - s) / A, (-B + s) / A]; };
  const and = (a, b) => (a && b ? [Math.max(a[0], b[0]), Math.min(a[1], b[1])] : null);
  const len = (iv) => (iv ? Math.max(0, iv[1] - iv[0]) : 0);
  if (type === 0) return len(sphere(c, inst[i + 7]));
  if (type === 1) {
    const p0 = c, p1 = [inst[i + 8], inst[i + 9], inst[i + 10]];
    const cap = (rr) => { const ab = sub(p1, p0); const L = Math.hypot(...ab); if (L < 1e-5) return len(sphere(p0, rr)); const a = ab.map((v) => v / L); const mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2]; let t0 = 1e9, t1 = -1e9; for (const iv of [and(cylInf(mid, a, rr), slab(mid, a, L / 2)), sphere(p0, rr), sphere(p1, rr)]) if (iv && iv[0] <= iv[1]) { t0 = Math.min(t0, iv[0]); t1 = Math.max(t1, iv[1]); } return Math.max(0, t1 - t0); };
    return cap(r) - (inst[i + 13] > 0 ? cap(inst[i + 13]) : 0);
  }
  if (type === 2) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14];
    const cyl = (rr) => len(and(cylInf(c, a, rr), slab(c, a, h)));
    return cyl(r) - (inst[i + 13] > 0 ? cyl(inst[i + 13]) : 0);
  }
  if (type === 3) {
    const u = [inst[i + 8], inst[i + 9], inst[i + 10]], v = [inst[i + 12], inst[i + 13], inst[i + 14]];
    const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const half = [inst[i + 16], inst[i + 17], inst[i + 18]];
    let iv = [-1e9, 1e9];
    for (const [axis, hh] of [[u, half[0]], [v, half[1]], [w, half[2]]]) { iv = and(iv, slab(c, axis, hh)); if (!iv) return 0; }
    return len(iv);
  }
  if (type === 4) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], tc = inst[i + 13], te = inst[i + 14];
    if (inst[i + 15] > 0.5) {
      const rise = [inst[i + 16], inst[i + 17]], lo = -te / 2 - rise[0], hi = te / 2 + rise[1], on = (s) => c.map((v, k) => v + a[k] * s);
      let iv = and(cylInf(c, a, r), slab(on((lo + hi) / 2), a, (hi - lo) / 2));
      if (rise[0] > 0.002) { const Rs = (r * r + rise[0] ** 2) / (2 * rise[0]); iv = and(iv, sphere(on(lo + Rs), Rs)); }
      if (rise[1] > 0.002) { const Rs = (r * r + rise[1] ** 2) / (2 * rise[1]); iv = and(iv, sphere(on(hi - Rs), Rs)); }
      return len(iv);
    }
    let iv = and(cylInf(c, a, r), slab(c, a, tc / 2));
    const hc = (tc - te) / 2;
    if (hc > 0.002) { const Rs = (r * r + hc * hc) / (2 * hc); iv = and(iv, sphere(sub(c, a.map((v) => v * (Rs - tc / 2))), Rs)); iv = and(iv, sphere(c.map((v, k) => v + a[k] * (Rs - tc / 2)), Rs)); }
    return len(iv);
  }
  if (type === 5) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14], arc = inst[i + 15], s = slab(c, a, h);
    if (!s || s[0] >= s[1]) return 0;
    const m = sub(o, c), da = dot(d, a), oa = dot(m, a), dp = sub(d, a.map((v) => v * da)), mp = sub(m, a.map((v) => v * oa));
    const frustum = (r0, r1) => {
      const k = (r1 - r0) / (2 * h), R = (r0 + r1) / 2 + k * oa, A = dot(dp, dp) - k * k * da * da, B = dot(dp, mp) - k * da * R, C = dot(mp, mp) - R * R;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) < 1e-9) return C <= 0 ? s : null; const t = -C / (2 * B); return and(s, B > 0 ? [-1e9, t] : [t, 1e9]); }
      const disc = B * B - A * C;
      if (disc <= 0) return A > 0 ? null : s;
      const q = Math.sqrt(disc), t0 = (-B - q) / A, t1 = (-B + q) / A;
      if (A > 0) return and(s, [t0, t1]);
      const near = and(s, [-1e9, t1]), far = and(s, [t0, 1e9]);
      return len(near) >= len(far) ? near : far;
    };
    const outer = frustum(r, inst[i + 13]), inner = Math.max(inst[i + 16], inst[i + 17]) > 0 ? frustum(inst[i + 16], inst[i + 17]) : null, all = len(outer) - len(inner);
    if (arc > 3.1415) return Math.max(0, all);
    const wide = arc > Math.PI / 2, u = beamArcDir(a, inst[i + 7] + (wide ? Math.PI : 0)), w = beamCross(a, u), f = wide ? Math.PI - arc : arc;
    const side = (n) => { const den = dot(d, n), num = dot(m, n); if (Math.abs(den) < 1e-9) return num >= 0 ? [-1e9, 1e9] : null; return den > 0 ? [-num / den, 1e9] : [-1e9, -num / den]; };
    const cut = and(side(u.map((v, k) => v * Math.sin(f) + w[k] * Math.cos(f))), side(u.map((v, k) => v * Math.sin(f) - w[k] * Math.cos(f)))), some = len(and(outer, cut)) - len(and(inner, cut));
    return Math.max(0, wide ? all - some : some);
  }
  return 0;
}

const BEAM_WRAP = 0.9375;
export function beamRadialAt(n, i, j) {
  const az = (((i + 0.5) / n - 0.5) / BEAM_WRAP) * Math.PI * 2, el = (((j + 0.5) / n - 0.5) / BEAM_WRAP) * Math.PI, c = Math.cos(el);
  return [c * Math.cos(az), c * Math.sin(az), Math.sin(el)];
}
export function beamRadialSdf(face, p) {
  const [cx, cy, cz] = face.sdf.box, n = face.sdf.resolution, g = face.sdf.data, q = [p[0] - cx, p[1] - cy, p[2] - cz], rr = Math.max(1e-4, Math.hypot(...q)), flat = Math.max(1e-4, Math.hypot(q[0], q[1]));
  const at = (fx, fy) => { fx = Math.max(0, Math.min(n - 1.001, fx)); fy = Math.max(0, Math.min(n - 1.001, fy)); const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0; return g[y0 * n + x0] * (1 - tx) * (1 - ty) + g[y0 * n + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * n + x0] * (1 - tx) * ty + g[(y0 + 1) * n + x0 + 1] * tx * ty; };
  const ka = BEAM_WRAP / (2 * Math.PI), ke = BEAM_WRAP / Math.PI, fx = (0.5 + Math.atan2(q[1], q[0]) * ka) * n - 0.5, fy = (0.5 + Math.asin(Math.max(-1, Math.min(1, q[2] / rr))) * ke) * n - 0.5;
  const R = at(fx, fy), ga = ((at(fx + 1, fy) - at(fx - 1, fy)) * n * ka) / (2 * Math.max((R * flat) / rr, 0.04 * R)), ge = ((at(fx, fy + 1) - at(fx, fy - 1)) * n * ke) / (2 * R);
  return (rr - R) / Math.sqrt(1 + ga * ga + ge * ge);
}

export function beamHeightSdf(face, p) {
  if (face.kind === 5) return beamRadialSdf(face, p);
  const [bx, by, bw, bh] = face.sdf.box, n = face.sdf.resolution, g = face.sdf.data;
  const at = (fx, fy) => { fx = Math.max(0, Math.min(n - 1.001, fx)); fy = Math.max(0, Math.min(n - 1.001, fy)); const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0; return g[y0 * n + x0] * (1 - tx) * (1 - ty) + g[y0 * n + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * n + x0] * (1 - tx) * ty + g[(y0 + 1) * n + x0 + 1] * tx * ty; };
  const fx = ((p[0] - bx) / bw) * n - 0.5, fy = ((p[1] - by) / bh) * n - 0.5;
  const h = at(fx, fy), gx = (at(fx + 1, fy) - at(fx - 1, fy)) / (2 * bw / n), gy = (at(fx, fy + 1) - at(fx, fy - 1)) / (2 * bh / n);
  const kind = face.kind > 2 ? face.kind - 2 : face.kind;
  const d = kind === 1 ? p[2] - h : h - p[2];
  return d / Math.sqrt(1 + gx * gx + gy * gy);
}

export function beamOpenSpecs(hull, spare = 0.2) {
  return (hull.open ?? []).map((spec) => {
    const sign = spec[0] === "-" ? -1 : 1, axis = "xyz".indexOf(spec[spec.length - 1]);
    const face = hull.faces.find((f) => f.axis === axis && !f.kind) ?? hull.faces.find((f) => f.axis === axis);
    return face ? { sign, axis, plane: face.centre + sign * face.half, reach: Math.min(hull.wall + (hull.fillet ?? 0) + spare, face.half) } : null;
  }).filter(Boolean);
}
export function beamOpenPoint(hull, p, specs = beamOpenSpecs(hull)) {
  let q = p;
  for (const o of specs) if (o.sign * (q[o.axis] - o.plane) > -o.reach) { q = q.slice(); q[o.axis] = o.plane - o.sign * o.reach; }
  return q;
}
export function beamIsOpen(hull) { return !!(hull.open?.length || hull.faces.some((f) => f.cap)); }
export function beamTrimSdf(hull, face, p) { return beamHullSdf({ faces: [{ ...face, cap: false }], fillet: hull.fillet }, p); }
export function beamHullSdf(hull, p, opens = null) {
  const faceSdf = (face, q3) => {
    const q = face.plane === 0 ? [q3[0], q3[1]] : face.plane === 1 ? [q3[0], q3[2]] : face.plane === 2 ? [q3[1], q3[2]] : [q3[0], Math.hypot(q3[1], q3[2])];
    const [bx, by, bw, bh] = face.sdf.box;
    const n = face.sdf.resolution;
    const fx = Math.max(0, Math.min(n - 1.001, ((q[0] - bx) / bw) * n - 0.5)), fy = Math.max(0, Math.min(n - 1.001, ((q[1] - by) / bh) * n - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const g = face.sdf.data;
    const v = g[y0 * n + x0] * (1 - tx) * (1 - ty) + g[y0 * n + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * n + x0] * (1 - tx) * ty + g[(y0 + 1) * n + x0 + 1] * tx * ty;
    const outside = Math.hypot(Math.max(0, bx - q[0], q[0] - bx - bw), Math.max(0, by - q[1], q[1] - by - bh));
    return v + outside;
  };
  const extrude = (d2, z, half, fillet) => { const wx = d2 + fillet, wz = Math.abs(z) - half + fillet; return Math.min(Math.max(wx, wz), 0) + Math.hypot(Math.max(wx, 0), Math.max(wz, 0)) - fillet; };
  let best = -Infinity;
  for (const face of hull.faces) { if (face.cap && opens) continue; best = Math.max(best, face.kind ? beamHeightSdf(face, p) : extrude(faceSdf(face, p), p[face.axis] - face.centre, face.half, hull.fillet)); }
  if (hull.inner) best = Math.max(best, -beamRadialSdf(hull.inner, p));
  return best;
}

export function beamConeRim(inst, i, per = 8) {
  const c = [inst[i + 4], inst[i + 5], inst[i + 6]], a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14], arc = inst[i + 15], mid = inst[i + 7], full = arc > 3.1415, pts = [], angles = [];
  if (full) for (let k = 0; k < per; k++) angles.push((k / per) * Math.PI * 2);
  else {
    const n = Math.max(2, Math.ceil((arc / Math.PI) * per));
    for (let k = 0; k <= n; k++) angles.push(mid - arc + (2 * arc * k) / n);
    for (const e of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const k = a[0] * e[0] + a[1] * e[1] + a[2] * e[2]; if (Math.abs(k) > 0.9999) continue; const at = beamArcOf(a, e); for (const t of [at, at + Math.PI]) { const off = Math.atan2(Math.sin(t - mid), Math.cos(t - mid)); if (Math.abs(off) < arc) angles.push(mid + off); } }
  }
  for (const s of [-1, 1]) for (const r of full ? [inst[i + (s < 0 ? 12 : 13)]] : [inst[i + (s < 0 ? 12 : 13)], inst[i + (s < 0 ? 16 : 17)]]) for (const t of angles) pts.push(beamAdd(beamAdd(c, beamScale(a, s * h)), beamScale(beamArcDir(a, t), r)));
  return pts;
}

export function beamInstanceBounds(inst, i) {
  const type = inst[i], c = [inst[i + 4], inst[i + 5], inst[i + 6]];
  const r = inst[i + 12];
  if (type === 0) return { min: c.map((v) => v - inst[i + 7]), max: c.map((v) => v + inst[i + 7]) };
  if (type === 1) { const p1 = [inst[i + 8], inst[i + 9], inst[i + 10]]; return { min: c.map((v, k) => Math.min(v, p1[k]) - r), max: c.map((v, k) => Math.max(v, p1[k]) + r) }; }
  if (type === 2) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14]; const e = [0, 1, 2].map((k) => Math.abs(a[k]) * h + r * Math.sqrt(Math.max(0, 1 - a[k] * a[k]))); return { min: c.map((v, k) => v - e[k]), max: c.map((v, k) => v + e[k]) }; }
  if (type === 3) { const u = [inst[i + 8], inst[i + 9], inst[i + 10]], v = [inst[i + 12], inst[i + 13], inst[i + 14]], w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const h = [inst[i + 16], inst[i + 17], inst[i + 18]]; const e = [0, 1, 2].map((k) => Math.abs(u[k]) * h[0] + Math.abs(v[k]) * h[1] + Math.abs(w[k]) * h[2]); return { min: c.map((x, k) => x - e[k]), max: c.map((x, k) => x + e[k]) }; }
  if (type === 4 && inst[i + 15] > 0.5) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14] / 2; const ends = [-h - inst[i + 16], h + inst[i + 17]].map((s) => beamAdd(c, beamScale(a, s))), rim = [-h, h].map((s) => beamAdd(c, beamScale(a, s))), e = a.map((v) => r * Math.sqrt(Math.max(0, 1 - v * v))); return { min: [0, 1, 2].map((k) => Math.min(ends[0][k], ends[1][k], rim[0][k] - e[k], rim[1][k] - e[k])), max: [0, 1, 2].map((k) => Math.max(ends[0][k], ends[1][k], rim[0][k] + e[k], rim[1][k] + e[k])) }; }
  if (type === 4) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], t = inst[i + 13] / 2; const e = [0, 1, 2].map((k) => Math.abs(a[k]) * t + r * Math.sqrt(Math.max(0, 1 - a[k] * a[k]))); return { min: c.map((v, k) => v - e[k]), max: c.map((v, k) => v + e[k]) }; }
  if (type === 5) {
    const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14];
    if (inst[i + 15] > 3.1415) { const e = a.map((v) => Math.sqrt(Math.max(0, 1 - v * v))), lo = [0, 1, 2].map((k) => c[k] - a[k] * h), hi = [0, 1, 2].map((k) => c[k] + a[k] * h), r1 = inst[i + 13]; return { min: [0, 1, 2].map((k) => Math.min(lo[k] - e[k] * r, hi[k] - e[k] * r1)), max: [0, 1, 2].map((k) => Math.max(lo[k] + e[k] * r, hi[k] + e[k] * r1)) }; }
    const pts = beamConeRim(inst, i);
    return { min: [0, 1, 2].map((k) => Math.min(...pts.map((p) => p[k]))), max: [0, 1, 2].map((k) => Math.max(...pts.map((p) => p[k]))) };
  }
  return { min: c, max: c };
}

export function beamInstanceExtremes(inst, i) {
  const type = inst[i], c = [inst[i + 4], inst[i + 5], inst[i + 6]], r = inst[i + 12];
  const ring = (centre, a, radius) => {
    const seed = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const p = beamNorm(beamCross(a, seed)), q = beamCross(a, p);
    const pts = [];
    for (let k = 0; k < 8; k++) { const ang = (k / 8) * Math.PI * 2; pts.push(beamAdd(beamAdd(centre, beamScale(p, Math.cos(ang) * radius)), beamScale(q, Math.sin(ang) * radius))); }
    return pts;
  };
  if (type === 0) { const R = inst[i + 7]; return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((d) => beamAdd(c, beamScale(d, R))); }
  if (type === 1) { const p1 = [inst[i + 8], inst[i + 9], inst[i + 10]]; const a = beamNorm([p1[0] - c[0], p1[1] - c[1], p1[2] - c[2]]); return [...ring(c, a, r), ...ring(p1, a, r), beamAdd(c, beamScale(a, -r)), beamAdd(p1, beamScale(a, r))]; }
  if (type === 2) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14]; return [...ring(beamAdd(c, beamScale(a, h)), a, r), ...ring(beamAdd(c, beamScale(a, -h)), a, r)]; }
  if (type === 3) { const u = [inst[i + 8], inst[i + 9], inst[i + 10]], v = [inst[i + 12], inst[i + 13], inst[i + 14]], w = beamCross(u, v); const h = [inst[i + 16], inst[i + 17], inst[i + 18]]; const pts = []; for (const su of [-1, 1]) for (const sv of [-1, 1]) for (const sw of [-1, 1]) pts.push(beamAdd(beamAdd(beamAdd(c, beamScale(u, su * h[0])), beamScale(v, sv * h[1])), beamScale(w, sw * h[2]))); return pts; }
  if (type === 4 && inst[i + 15] > 0.5) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], h = inst[i + 14] / 2; return [...ring(beamAdd(c, beamScale(a, h)), a, r), ...ring(beamAdd(c, beamScale(a, -h)), a, r), beamAdd(c, beamScale(a, h + inst[i + 17])), beamAdd(c, beamScale(a, -h - inst[i + 16]))]; }
  if (type === 4) { const a = [inst[i + 8], inst[i + 9], inst[i + 10]], t = inst[i + 13] / 2; return [...ring(c, a, r), beamAdd(c, beamScale(a, t)), beamAdd(c, beamScale(a, -t))]; }
  if (type === 5) return beamConeRim(inst, i);
  return [c];
}

export function beamHullChordJs(hull, o, d) {
  const faceSdf = (face, p) => {
    const q = face.plane === 0 ? [p[0], p[1]] : face.plane === 1 ? [p[0], p[2]] : face.plane === 2 ? [p[1], p[2]] : [p[0], Math.hypot(p[1], p[2])];
    const [bx, by, bw, bh] = face.sdf.box;
    const n = face.sdf.resolution;
    const fx = Math.max(0, Math.min(n - 1.001, ((q[0] - bx) / bw) * n - 0.5)), fy = Math.max(0, Math.min(n - 1.001, ((q[1] - by) / bh) * n - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const g = face.sdf.data;
    const v = g[y0 * n + x0] * (1 - tx) * (1 - ty) + g[y0 * n + x0 + 1] * tx * (1 - ty) + g[(y0 + 1) * n + x0] * (1 - tx) * ty + g[(y0 + 1) * n + x0 + 1] * tx * ty;
    const outside = Math.hypot(Math.max(0, bx - q[0], q[0] - bx - bw), Math.max(0, by - q[1], q[1] - by - bh));
    return v + outside;
  };
  const extrude = (d2, z, half, fillet) => { const wx = d2 + fillet, wz = Math.abs(z) - half + fillet; return Math.min(Math.max(wx, wz), 0) + Math.hypot(Math.max(wx, 0), Math.max(wz, 0)) - fillet; };
  const axisOf = (face, p) => p[face.axis];
  const sdf = (p) => {
    let best = -Infinity;
    for (const face of hull.faces) best = Math.max(best, face.kind ? beamHeightSdf(face, p) : extrude(faceSdf(face, p), axisOf(face, p) - face.centre, face.half, hull.fillet));
    return best;
  };
  let ta = -Infinity, tb = Infinity;
  for (let k = 0; k < 3; k++) {
    if (Math.abs(d[k]) < 1e-9) { if (o[k] < hull.min[k] || o[k] > hull.max[k]) return 0; continue; }
    const t0 = (hull.min[k] - o[k]) / d[k], t1 = (hull.max[k] - o[k]) / d[k];
    ta = Math.max(ta, Math.min(t0, t1)); tb = Math.min(tb, Math.max(t0, t1));
  }
  if (tb <= ta) return 0;
  const trimmed = hull.wall > 0 && hull.faces.some((f) => f.trim);
  const N = 48, step = (tb - ta) / N, opened = hull.wall > 0 && beamIsOpen(hull), specs = opened ? beamOpenSpecs(hull, Math.max(0.2, step)) : [];
  if (trimmed) {
    const trims = hull.faces.filter((f) => f.trim), share = (h) => Math.max(0, Math.min(1, 0.5 - h / step));
    let sum = 0;
    for (let i = 0; i < N; i++) {
      const t = ta + (i + 0.5) * step, p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], open = beamHullSdf(hull, beamOpenPoint(hull, p, specs), []), skin = share(open) - share(open + hull.wall);
      if (skin > 0) sum += skin * trims.reduce((w, f) => Math.min(w, share(beamTrimSdf(hull, f, p))), 1);
    }
    return sum * step;
  }
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const t = ta + (i + 0.5) * step, p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    const h = sdf(p), room = opened ? beamHullSdf(hull, beamOpenPoint(hull, p, specs), []) : h;
    const outer = Math.max(0, Math.min(1, 0.5 - h / step));
    const inner = hull.wall > 0 ? Math.max(0, Math.min(1, 0.5 - (room + hull.wall) / step)) : hull.inner ? Math.max(0, Math.min(1, 0.5 - beamRadialSdf(hull.inner, p) / step)) : 0;
    acc += Math.max(0, outer - inner);
  }
  return acc * step;
}

export function beamPartState(prepared, state = {}) {
  const out = new Float32Array(BEAM_MAX_PARTS * 4);
  const shifts = state.shifts ?? {};
  const hot = state.tint ?? state.hotParts ?? (state.hot > 0 ? [prepared.parts[state.hot - 1]] : []);
  prepared.parts.forEach((id, i) => {
    if (i >= BEAM_MAX_PARTS) return;
    const s = shifts[id];
    if (s) { out[i * 4] = s[0]; out[i * 4 + 1] = s[1]; out[i * 4 + 2] = s[2]; }
    out[i * 4 + 3] = hot.includes(id) ? 1 : 0;
  });
  return out;
}

export function beamMeasure(prepared) {
  if (prepared.boxes) return prepared;
  const boxes = new Map(), balls = new Float32Array(prepared.count * 4);
  const grow = (part, min, max) => {
    if (!boxes.has(part)) boxes.set(part, { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });
    const b = boxes.get(part);
    for (let k = 0; k < 3; k++) { b.min[k] = Math.min(b.min[k], min[k]); b.max[k] = Math.max(b.max[k], max[k]); }
  };
  for (let n = 0; n < prepared.count; n++) {
    const { min, max } = beamInstanceBounds(prepared.instances, n * 20);
    grow(prepared.instances[n * 20 + 2], min, max);
    for (let k = 0; k < 3; k++) balls[n * 4 + k] = (min[k] + max[k]) / 2;
    balls[n * 4 + 3] = (Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2) ** 2 * 1.0001;
  }
  for (const h of prepared.hulls) grow(h.part, h.tight.min, h.tight.max);
  prepared.boxes = [...boxes].map(([index, b]) => ({ part: index ? prepared.parts[index - 1] : "", ...b }));
  prepared.balls = balls;
  return prepared;
}

export function beamPack(prepared) {
  const { ready } = prepared, arrays = [prepared.instances, prepared.balls, ready.sorted, ready.motes, ready.rough, ready.edges, ready.packed, ...ready.towers.map((t) => t.data)];
  for (const h of prepared.hulls) for (const f of h.inner ? [...h.faces, h.inner] : h.faces) {
    const { box, resolution, pad } = f.sdf, data = f.kind || f.sdf.traced ? f.sdf.data : null;
    f.sdf = { box, resolution, pad, traced: !!data, data };
    if (data) arrays.push(data);
  }
  return { prepared, buffers: [...new Set(arrays.map((a) => a.buffer))] };
}

export function beamPick(prepared, rows, worldPoint, shifts = {}, d = rows[2]) {
  const best = new Map();
  const inst = prepared.instances, { balls } = beamMeasure(prepared);
  const shiftOf = prepared.parts.map((id) => shifts[id] ?? [0, 0, 0]);
  const starts = shiftOf.map((s) => [worldPoint[0] - s[0], worldPoint[1] - s[1], worldPoint[2] - s[2]]), at = (part) => starts[part - 1], whole = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  for (let n = 0; n < prepared.count; n++) {
    const i = n * 20;
    const part = inst[i + 2];
    if (!part) continue;
    const o = starts[part - 1], b = n * 4, x = balls[b] - o[0], y = balls[b + 1] - o[1], z = balls[b + 2] - o[2], along = x * d[0] + y * d[1] + z * d[2];
    if (x * x + y * y + z * z - (along * along) / whole > balls[b + 3]) continue;
    const dens = inst[i + 1] * beamChordJs(inst, i, o, d);
    if (dens > 0) best.set(part, (best.get(part) ?? 0) + dens);
  }
  for (const hull of prepared.hulls) {
    if (!hull.part || hull.faces.some((f) => f.sdf.waiting)) continue;
    const dens = hull.mu * beamHullChordJs(hull, at(hull.part), d);
    if (dens > 0) best.set(hull.part, (best.get(hull.part) ?? 0) + dens);
  }
  let top = null, topDens = 0.02;
  for (const [part, dens] of best) if (dens > topDens) { top = part; topDens = dens; }
  return top ? prepared.parts[top - 1] : null;
}
