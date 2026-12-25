fn dress(pattern: u32, base: Stuff, in: Out) -> Stuff {
  var s = base;
  let q = in.q; let r = length(q.yz);
  switch (pattern) {
    case 1u: { let b = noise(vec2f(q.x * 0.6 + q.y * 9.0, q.z * 9.0)); s.rough += 0.10 * (b - 0.5); s.base *= 0.95 + 0.1 * b; }
    case 2u: { let a = atan2(q.y, q.x); s.rough += 0.10 * (noise(vec2f(a * 160.0, 1.0)) - 0.5); s.base *= 0.94 + 0.12 * noise(vec2f(a * 90.0, 3.0)); }
    case 20u: {
      let d = q.xy; let far = length(d); let turn = atan2(d.x, d.y) / (2.0 * PI);
      var ink = 0.0;
      for (var k = 0; k < 3; k++) {
        let c = d - select(select(vec2f(0.0, -7.6), vec2f(7.6, 0.0), k == 1), vec2f(-7.6, 0.0), k == 2); let rr = length(c); let a = atan2(c.x, c.y) / (2.0 * PI);
        s.base = mix(s.base, vec3f(0.014, 0.014, 0.016), 1.0 - smoothstep(4.1, 4.25, rr));
        ink = max(ink, slab(rr - 3.75, 0.3, 0.04) * line((fract(a * 12.0) - 0.5) / 12.0 * 2.0 * PI * rr, 0.07));
      }
      let clear = step(4.4, min(length(d - vec2f(7.6, 0.0)), min(length(d + vec2f(7.6, 0.0)), length(d + vec2f(0.0, 7.6)))));
      ink = max(ink, clear * slab(far - 12.2, 1.45, 0.05) * line((fract(turn * 12.0 + 0.5) - 0.5) / 12.0 * 2.0 * PI * far, 0.36));
      ink = max(ink, slab(far - 14.6, 0.42, 0.04) * line((fract(turn * 60.0 + 0.5) - 0.5) / 60.0 * 2.0 * PI * far, 0.06));
      s.base = mix(s.base, vec3f(0.86, 0.85, 0.80), ink);
    }
    case 21u: { let far = length(q.xy); let turn = atan2(q.x, q.y) / (2.0 * PI); s.base = mix(s.base, vec3f(0.72), slab(far - 18.9, 0.42, 0.05) * line((fract(turn * 60.0 + 0.5) - 0.5) / 60.0 * 2.0 * PI * far, 0.08)); }
    case 22u: {
      let top = max(smoothstep(20.4, 20.7, q.z), 1.0 - smoothstep(-26.0, -25.7, q.z)) * (1.0 - smoothstep(-47.0, -48.0, q.y) * step(-6.0, q.x) * step(q.z, 20.4));
      let hide = noise(q.yz * 2.6) * 0.6 + noise(q.yz * 6.1 + 9.0) * 0.4;
      s.base = mix(vec3f(0.017, 0.017, 0.018) * (0.7 + 0.7 * hide), s.base, top); s.metal *= top; s.rough = mix(0.72 - 0.2 * hide, s.rough, top);
    }
    case 23u: { let hide = noise(q.yz * 2.6) * 0.6 + noise(q.yz * 6.1 + 9.0) * 0.4; s.base *= 0.7 + 0.8 * hide; }
    case 24u: { let grip = 0.5 + 0.5 * sin(atan2(q.y, q.z) * 90.0); s.base *= 0.75 + 0.5 * grip * step(fract(q.x * 0.09), 0.62); }
    case 26u: { let c = vec2f(q.z * 0.8, atan2(q.y, q.x) * 14.0); s.base *= 1.0 - 0.85 * (1.0 - smoothstep(0.22, 0.34, length(fract(c) - 0.5))) * (1.0 - smoothstep(0.3, 0.9, fwidth(c.x) + fwidth(c.y))); }
    case 25u: { let g = 0.5 + 0.5 * sin(atan2(in.uv.y, in.uv.x) * 72.0); s.base *= 0.45 + 0.75 * g; }
    case 27u: {
      let n = normalize(in.n);
      let roof = smoothstep(42.6, 43.0, q.z) * (1.0 - smoothstep(16.0, 16.3, abs(q.y))) * smoothstep(8.0, 8.4, q.x) * (1.0 - smoothstep(46.0, 46.4, q.x));
      let side = smoothstep(33.4, 33.7, q.z - 0.035 * abs(q.x - 30.0));
      let glass = side * smoothstep(-16.0, -15.6, q.x) * (1.0 - smoothstep(80.0, 80.4, q.x)) * (1.0 - smoothstep(26.6, 27.0, abs(q.y))) * (1.0 - roof) + 0.0 * n.z;
      let post = 1.0 - 0.0 * glass;
      s.base = mix(s.base, vec3f(0.004, 0.004, 0.006), glass * post); s.metal = mix(s.metal, 0.0, glass); s.rough = mix(s.rough, 0.08, glass);
      let shut = max(line(q.x - 14.0, 0.16), line(q.x - 66.0, 0.16)) * step(9.0, q.z) * step(24.0, abs(q.y)) * (1.0 - glass);
      s.base *= 1.0 - 0.8 * shut;
    }
    case 31u: {
      let d = abs(vec2f(q.x, q.y - 22.4)) - vec2f(31.1, 48.2) + 9.5; let pane = length(max(d, vec2f(0.0))) + min(max(d.x, d.y), 0.0) - 9.5;
      let k = (1.0 - smoothstep(-0.05, 0.05, pane)) * smoothstep(4.0, 4.2, q.z);
      s.base = mix(s.base * (0.97 + 0.06 * noise(q.xy * 7.0)), vec3f(0.60, 0.098, 0.012), k); s.metal = mix(s.metal, 0.0, k); s.rough = mix(s.rough, 0.46, k); s.coat = mix(s.coat, 0.3, k);
      let band = max(line(q.y + 62.0, 0.35), line(q.y - 62.0, 0.35)) * step(34.6, abs(q.x)); s.base = mix(s.base, vec3f(0.62, 0.20, 0.07), band); s.metal *= 1.0 - band;
    }
    case 32u: {
      let l = length(in.uv); let a = atan2(in.uv.y, in.uv.x);
      let ring = max(max(line(l - 0.93, 0.012), 0.7 * line(l - 0.74, 0.010)), max(0.55 * line(l - 0.60, 0.012), 0.8 * line(l - 0.40, 0.014)));
      s.base = mix(vec3f(0.0025, 0.0025, 0.004), vec3f(0.05, 0.052, 0.06), ring);
      let flare = smoothstep(0.40, 0.10, length(in.uv - vec2f(-0.10, 0.12))) ; s.base += vec3f(0.030, 0.010, 0.060) * flare + vec3f(0.004, 0.040, 0.030) * smoothstep(0.26, 0.05, length(in.uv - vec2f(0.12, -0.10)));
      s.base *= 1.0 - 0.9 * smoothstep(0.13, 0.11, l) ; s.rough = 0.2 + 0.0 * a; s.metal = 1.0; s.coat = 0.35;
    }
    case 33u: { let c = fract(in.uv * 2.6) - 0.5; let l = length(in.uv); s.base = mix(vec3f(0.62, 0.56, 0.40), vec3f(0.95, 0.93, 0.86), smoothstep(0.30, 0.24, max(abs(c.x), abs(c.y)))) * (1.0 - 0.5 * smoothstep(0.84, 0.92, l)); }
    case 34u: {
      let b = noise(vec2f(q.x * 0.5 + q.z * 0.02, q.z * 26.0)) * 0.6 + noise(vec2f(q.x * 1.6, q.z * 60.0)) * 0.4;
      let silver = max(step(27.7, q.x), max(smoothstep(13.0, 13.2, abs(q.y)) * 0.0, max(step(66.0, abs(q.z)), step(-12.6, q.y) * step(q.y, 12.6))));
      s.base = mix(s.base, vec3f(0.70, 0.71, 0.73), silver) * (0.90 + 0.2 * b); s.metal = mix(s.metal, 1.0, silver); s.rough += 0.12 * (b - 0.5); s.coat *= 1.0 - silver;
    }
    case 35u: {
      let c = vec2f(q.x + 13.5, q.z + 10.3);
      let strip = slab(c.x, 4.2, 0.1) * slab(c.y, 9.6, 0.1);
      s.base = mix(s.base, vec3f(0.42, 0.43, 0.42) * (0.9 + 0.1 * noise(c * 2.0)), strip);
      for (var side = -1.0; side < 2.0; side += 2.0) {
        let h = c - vec2f(0.0, side * 21.2); let l = length(h); let a = atan2(h.y, h.x);
        s.base = mix(s.base, vec3f(0.018), 1.0 - smoothstep(10.4, 10.6, l));
        s.base = mix(s.base, vec3f(0.62, 0.62, 0.60), slab(l - 4.6, 0.55, 0.06) + (1.0 - smoothstep(4.4, 4.6, l)) * step(2.6, l) * smoothstep(0.80, 0.86, cos(a * 6.0)));
      }
    }
    case 36u: {
      let e = min(min(64.95 + q.x, -0.85 - q.x), 77.2 - abs(q.y)); let pane = smoothstep(1.15, 1.25, e) * smoothstep(2.55, 2.75, q.z);
      s.base = mix(vec3f(0.50, 0.56, 0.62), s.base, pane); s.metal = 1.0 - pane; s.rough = mix(0.22, s.rough, pane); s.coat *= pane;
      let plate = abs(q.xy - vec2f(-50.4, 47.5)) - vec2f(8.2, 22.6) + 8.2; let isle = length(max(plate, vec2f(0.0))) + min(max(plate.x, plate.y), 0.0) - 8.2;
      s.base *= 1.0 - 0.25 * line(isle, 0.12) * pane;
    }
    case 37u: {
      let e = min(min(q.x - 0.85, 64.95 - q.x), 77.2 - abs(q.y)); let pane = smoothstep(1.15, 1.25, e) * smoothstep(2.55, 2.75, q.z);
      s.base = mix(vec3f(0.50, 0.56, 0.62), s.base, pane); s.metal = 1.0 - pane; s.rough = mix(0.22, s.rough, pane); s.coat *= pane;
      let lit = smoothstep(2.6, 2.75, e) * pane; let p = (q.xy - vec2f(32.8, -8.0)) / 60.0;
      let bend = p.x * 1.7 + 0.55 * sin(p.y * 2.4 + 0.6); let fold = 1.0 - abs(fract(bend * 0.9 + 0.25) * 2.0 - 1.0); let glowing = pow(fold, 2.6);
      let sky = mix(vec3f(0.010, 0.012, 0.050), vec3f(0.16, 0.20, 0.62), smoothstep(-1.2, 0.9, p.y)) + vec3f(0.36, 0.42, 0.95) * glowing * exp(-dot(p, p) * 1.2);
      s.base = mix(s.base, sky * 0.72, lit); s.glow = lit;
    }
    case 38u: {
      let ring = max(1.0 - smoothstep(34.3, 34.6, r), 0.0) * step(41.0, abs(q.x)) + (1.0 - smoothstep(24.0, 24.4, r)) * step(-40.0, q.z);
      let pink = clamp(ring, 0.0, 1.0) * step(-41.0, q.z);
      s.base = mix(s.base, vec3f(0.60, 0.012, 0.165), pink); s.metal = mix(s.metal, 0.7, pink); s.rough = mix(s.rough, 0.28, pink);
      s.base *= 0.96 + 0.08 * noise(vec2f(q.x * 3.0, atan2(q.y, q.z) * 200.0));
    }
    case 39u: {
      let wing = smoothstep(-17.0, -21.0, q.x) * (1.0 - smoothstep(24.0, 27.0, q.z)); let rib = 0.5 + 0.5 * sin((q.y * 0.42 + q.x * 0.55 + q.z * 0.5) * 2.4);
      s.base *= 1.0 - 0.5 * wing * smoothstep(0.55, 0.9, rib); s.rough += 0.1 * noise(q.xy * 9.0) - 0.05;
      let e = vec2f(q.x - 12.0, q.y - 26.0); let plate = abs(e) - vec2f(25.0, 31.0) + 9.0; let seam = length(max(plate, vec2f(0.0))) + min(max(plate.x, plate.y), 0.0) - 9.0;
      s.base *= 1.0 - 0.85 * line(seam, 0.22) * step(18.0, q.z) * step(q.y, 54.0);
    }
    default: {}
  }
  if (pattern >= 40u) { s = engine(pattern - 40u, s, in, r); }
  return s;
}
fn engine(finish: u32, base: Stuff, in: Out, r: f32) -> Stuff {
  var s = base;
  let q = in.q;
  let deg = atan2(q.y, q.z) * 180.0 / PI;
  let round = select(deg, deg + 360.0, deg < 0.0);
  let mirror = min(round, 360.0 - round);
  let arc = mirror * PI / 180.0 * r;
  let low = (180.0 - mirror) * PI / 180.0 * r;
  switch (finish) {
    case 0u: {
      let grime = noise(vec2f(q.x * 0.004, mirror * 0.11)) * 0.6 + noise(vec2f(q.x * 0.019, mirror * 0.4)) * 0.4;
      s.base = vec3f(0.735, 0.745, 0.74) * (0.965 + 0.05 * grime); s.rough = 0.27 + 0.07 * grime;
      var ink = max(max(line(q.x + 1250.0, 5.0), line(q.x, 6.0)), max(line(q.x - 2180.0, 6.0), line(low, 7.0) * step(0.0, q.x)));
      ink = max(ink, 0.55 * frameOf(vec2f(q.x - 1130.0, arc - 2010.0), vec2f(250.0, 300.0), 40.0, 3.5));
      ink = max(ink, 0.5 * frameOf(vec2f(q.x - 700.0, arc - 3900.0), vec2f(170.0, 120.0), 30.0, 3.5));
      ink = max(ink, 0.45 * line(length(vec2f(q.x - 2900.0, arc - 2450.0)) - 120.0, 3.5));
      s.base = mix(s.base, vec3f(0.035), clamp(ink, 0.0, 1.0) * 0.85);
      let red = line(q.x + 190.0, 9.0) * slab(arc - 3000.0, 1250.0, 10.0);
      let stamp = slab(q.x + 330.0, 46.0, 3.0) * slab(arc - 3560.0, 16.0, 3.0) + line(length(vec2f(q.x + 470.0, arc - 3560.0)) - 52.0, 7.0);
      s.base = mix(s.base, vec3f(0.46, 0.028, 0.03), clamp(red + stamp, 0.0, 1.0));
    }
    case 1u: {
      let brush = noise(vec2f(q.x * 0.5, round * 0.25));
      s.base *= 0.95 + 0.07 * brush;
      let seam = abs(fract(round / 90.0) - 0.5) * 90.0 * PI / 180.0 * r;
      s.base *= 1.0 - 0.8 * line(seam, 4.0);
    }
    case 2u: {
      let cell = vec2f(q.x, round * PI / 180.0 * r) / 26.0;
      let hole = 1.0 - smoothstep(0.18, 0.30, length(fract(cell) - 0.5));
      let near = 1.0 - smoothstep(0.25, 0.8, fwidth(cell.x) + fwidth(cell.y));
      s.base *= 1.0 - 0.55 * mix(0.2, hole, near);
    }
    case 3u: { s.base = mix(s.base, vec3f(0.62, 0.61, 0.60), 1.0 - smoothstep(0.012, 0.04, in.uv.x)); }
    case 4u: {
      let f = (r - 10.0) / 262.0;
      let lead = abs(fract(round / 360.0 - f * 1.35 + 0.1) - 0.5) * 6.28318 * r * 30.9 / sqrt(30.9 * 30.9 + r * r);
      let width = mix(9.0, 15.0, smoothstep(0.0, 0.3, f)) * smoothstep(-0.02, 0.05, f) * (1.0 - smoothstep(0.80, 1.0, f));
      let w = fwidth(r) + 1.0;
      s.base = mix(s.base, vec3f(0.80, 0.60, 0.33), (1.0 - smoothstep(width - w, width + w, lead)) * step(0.0, f) * step(f, 1.0) * step(0.5, width));
    }
    case 5u: { s.base *= 0.85 + 0.35 * noise(vec2f(q.x * 0.003, round * 0.07)); s.base *= 1.0 - 0.7 * max(line(q.x - 3100.0, 5.0), line(q.x - 4100.0, 5.0)); }
    default: {}
  }
  return s;
}
