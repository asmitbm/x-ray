struct Ray { @builtin(position) at: vec4f, @location(0) reach: f32, @location(1) @interpolate(flat) bins: vec4f }
fn tax(mu: vec2f, kind: u32, mark: u32) -> vec4f { if (item.bins[0].z > 0.5) { let all = dot(mu, item.bins[0].xy); return vec4f(all, select(0.0, all, kind == 1u), select(0.0, all, kind == 2u), select(0.0, all, (mark & 4u) != 0u)); } return vec4f(dot(mu, item.bins[0].xy), dot(mu, item.bins[1].xy), dot(mu, item.bins[2].xy), dot(mu, item.bins[3].xy)); }
@vertex fn vs_unit(i: Unit) -> Ray {
  let g = place(i); let s = see(g.p);
  var out: Ray;
  out.at = vec4f(s.at.xy, 0.5, 1.0); out.reach = s.v.z - dot(item.r2.xyz, i.mid - item.mid.xyz); out.bins = tax(i.mu, i.label.y, i.label.w);
  return out;
}
@vertex fn vs_ring(i: Ring) -> Ray {
  let g = placeRing(i); let s = see(g.p);
  var out: Ray;
  out.at = vec4f(s.at.xy, 0.5, 1.0); out.reach = s.v.z - dot(item.r2.xyz, i.mid - item.mid.xyz); out.bins = tax(i.mu, i.label.y, i.label.w) + vec4f(i.face.x) * 0.0;
  return out;
}
@vertex fn vs_skin(i: Bare) -> Ray {
  let s = see(item.low.xyz + i.spot.xyz * item.span.xyz);
  var out: Ray;
  out.at = vec4f(s.at.xy, 0.5, 1.0); out.reach = s.v.z; out.bins = tax(i.mu, i.label.y, i.label.w) + vec4f(i.fold.x + i.skin.x) * 0.0;
  return out;
}
@fragment fn fs_main(in: Ray, @builtin(front_facing) near: bool) -> @location(0) vec4f { return in.bins * in.reach * select(1.0, -1.0, near); }
