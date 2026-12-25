diagnostic(off, derivative_uniformity);
struct Item {
  r0: vec4f, r1: vec4f, r2: vec4f,
  mid: vec4f,
  spot: vec4f,
  deep: vec4f,
  bins: array<vec4f, 4>,
  low: vec4f, span: vec4f,
}
@group(0) @binding(0) var<uniform> item: Item;

struct Seen { at: vec4f, v: vec3f }
fn see(p: vec3f) -> Seen {
  let q = p - item.mid.xyz;
  let v = vec3f(dot(item.r0.xyz, q), dot(item.r1.xyz, q), dot(item.r2.xyz, q));
  let k = item.spot.z / (1.0 + v.z / item.mid.w);
  let px = item.spot.xy + v.xy * k;
  var out: Seen;
  out.at = vec4f(px.x / item.deep.x * 2.0 - 1.0, 1.0 - px.y / item.deep.y * 2.0, item.deep.z + item.deep.w * clamp(v.z * item.spot.w + 0.5, 0.0, 1.0), 1.0);
  out.v = v;
  return out;
}
fn unfold(e: vec2f) -> vec3f {
  var n = vec3f(e, 1.0 - abs(e.x) - abs(e.y));
  if (n.z < 0.0) { let o = n.xy; n = vec3f((1.0 - abs(o.y)) * select(1.0, -1.0, o.x < 0.0), (1.0 - abs(o.x)) * select(1.0, -1.0, o.y < 0.0), n.z); }
  return normalize(n);
}
struct Unit { @location(0) corner: vec4f, @location(1) face: vec4f, @location(2) mid: vec3f, @location(3) label: vec4u, @location(4) u: vec4f, @location(5) v: vec4f, @location(6) mu: vec2f }
struct Placed { p: vec3f, n: vec3f, k: vec2f }
fn place(i: Unit) -> Placed {
  let w = normalize(cross(i.u.xyz, i.v.xyz)) * i.v.w;
  var k = i.corner.xyz;
  if (i.corner.w > 2.5) {
    let h = vec3f(length(i.u.xyz), length(i.v.xyz), i.v.w);
    let b = min(min(h.x, h.y), h.z) * 0.28;
    k = sign(k) * (h - vec3f(b) * vec3f(select(1.0, 0.0, i.corner.w < 3.5), select(1.0, 0.0, i.corner.w > 3.5 && i.corner.w < 4.5), select(1.0, 0.0, i.corner.w > 4.5))) / h;
  } else if (i.corner.w > 1.5) { k.z = sign(k.z) * mix(1.0, i.u.w, dot(k.xy, k.xy)); }
  else { k = vec3f(k.xy * mix(i.u.w, 1.0, i.corner.w), k.z); }
  var out: Placed;
  out.p = i.mid + i.u.xyz * k.x + i.v.xyz * k.y + w * k.z;
  out.n = normalize(i.face.x * normalize(i.u.xyz) + i.face.y * normalize(i.v.xyz) + i.face.z * normalize(w));
  out.k = k.xy;
  return out;
}
struct Ring { @location(0) corner: vec4f, @location(1) face: vec4f, @location(2) mid: vec3f, @location(3) label: vec4u, @location(4) axis: vec4f, @location(5) up: vec4f, @location(6) rad: vec4f, @location(7) size: vec2f, @location(8) mu: vec2f }
fn placeRing(i: Ring) -> Placed {
  let axis = normalize(i.axis.xyz);
  let up = normalize(i.up.xyz);
  let across = cross(axis, up);
  let turn = i.corner.x * i.axis.w * 3.14159265;
  let d = up * cos(turn) + across * sin(turn);
  let outer = select(i.rad.x, i.rad.y, i.corner.y > 0.0);
  let inner = select(i.rad.z, i.rad.w, i.corner.y > 0.0);
  let closed = i.corner.w > 2.5 && i.axis.w > 0.9999;
  var out: Placed;
  out.p = i.mid + axis * i.corner.y * i.size.x + d * select(outer, inner, i.corner.z > 0.5 && !closed);
  let run = 2.0 * i.size.x;
  out.n = normalize(d - axis * (i.rad.y - i.rad.x) / run);
  if (i.corner.w > 0.5) { out.n = -normalize(d - axis * (i.rad.w - i.rad.z) / run); }
  if (i.corner.w > 1.5) { out.n = axis * i.corner.y; }
  if (i.corner.w > 2.5) { out.n = (across * cos(turn) - up * sin(turn)) * sign(i.corner.x); }
  out.k = i.corner.xy;
  return out;
}
struct Bare { @location(0) spot: vec4f, @location(1) fold: vec2f, @location(2) label: vec4u, @location(3) mu: vec2f, @location(4) skin: vec2f }
