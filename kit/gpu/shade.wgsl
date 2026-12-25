@group(0) @binding(5) var<uniform> grid: Grid;
struct Grid { lo: vec4f, cell: vec4f, energy: vec4f, key: vec4f }
@group(0) @binding(6) var lit: texture_3d<f32>;
@group(0) @binding(7) var linear: sampler;
@group(0) @binding(8) var sa: texture_2d<f32>;
@group(0) @binding(9) var sb: texture_2d<f32>;
@group(0) @binding(10) var sc: texture_2d<f32>;
@group(0) @binding(11) var sd: texture_2d<f32>;
struct Lit { @location(0) a: vec4f, @location(1) b: vec4f }
struct Veil { a: vec4f, b: vec4f, c: vec4f, d: vec4f }
const FAINT = 0.001;
fn veilAt(at: vec2f) -> Veil {
  let i = vec2i(at);
  return Veil(textureLoad(sa, i, 0), textureLoad(sb, i, 0), textureLoad(sc, i, 0), textureLoad(sd, i, 0));
}
fn before(v: Veil, z0: f32, z1: f32, tau: f32) -> f32 {
  let own = lay(z0, z1, tau);
  let s = slabAt(z0);
  let k = vec4f(0.0, 1.0, 2.0, 3.0);
  let o = vec4f(1.0);
  let z = vec4f(0.0);
  return max(0.0, dot(v.a - own.a, clamp(vec4f(s) - k, z, o)) + dot(v.b - own.b, clamp(vec4f(s - 4.0) - k, z, o)) + dot(v.c - own.c, clamp(vec4f(s - 8.0) - k, z, o)) + dot(v.d - own.d, clamp(vec4f(s - 12.0) - k, z, o)));
}
fn seen(v: Veil, z0: f32, z1: f32, tau: f32) -> f32 { return (1.0 - exp(-tau)) * exp(-before(v, z0, z1, tau)); }
fn shine(v: Ray, t0: f32, n0: vec3f, a: f32, mu: f32, hot: f32) -> Lit {
  let p = v.o + v.d * t0;
  let n = select(n0, -n0, dot(n0, v.d) > 0.0);
  let c = (toWorld(p + n * grid.key.w * 1.5) - grid.lo.xyz) / grid.cell.xyz / 64.0;
  let shade = exp(-2.4 * textureSampleLevel(lit, linear, c, 0.0).g * scene.look.z);
  let ndl = max(dot(n, grid.key.xyz), 0.0);
  let ndv = clamp(-dot(n, v.d), 0.0, 1.0);
  let h = normalize(grid.key.xyz - v.d);
  let metal = smoothstep(0.03, 0.9, mu);
  let alb = mix(0.42, 0.95, sqrt(metal));
  let sky = 0.5 - 0.5 * n.y;
  let gloss = pow(max(dot(n, h), 0.0), mix(24.0, 60.0, metal)) * mix(0.35, 0.8, metal);
  let rim = pow(1.0 - ndv, 3.0);
  let near = 1.0 - clamp((p.z - scene.size.z) / (scene.size.w - scene.size.z), 0.0, 1.0);
  let lum = (alb * (0.1 + 0.16 * sky + 1.35 * ndl * ndl * (0.2 + 0.8 * shade)) + gloss * shade + rim * mix(0.9, 0.35, metal)) * mix(0.55, 1.15, near);
  var out: Lit;
  out.a = vec4f(lum * a, a, hot * a, a * (1.0 - near));
  out.b = vec4f(classOf(mu) * a, 0.0, 0.0);
  return out;
}
