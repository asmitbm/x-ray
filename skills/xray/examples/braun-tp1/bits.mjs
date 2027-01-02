import * as p from "../../kit/parts.mjs";
import { axisVector } from "../../kit/xray-kit.mjs";

const add = (a, b, s = 1) => a.map((c, i) => c + b[i] * s);

export function dryCell(foot, axis, { r = 7.1, long = 50.5, rod: core = 2 } = {}) {
  const a = axisVector(axis), k = long / 50.5, at = (s) => add(foot, a, s * k), ring = (s0, s1, r1, r0, material, extra) => p.tube(at((s0 + s1) / 2), a, r1, r0, (s1 - s0) * k, material, extra), rod = (s0, s1, r1, material, extra) => p.cyl(at((s0 + s1) / 2), a, r1, (s1 - s0) * k, material, extra);
  return {
    can: [ring(0.5, 46.5, r - 0.35, r - 0.85, "zinc"), rod(0.1, 0.5, r - 0.35, "zinc"), ring(0.1, 48.6, r, r - 0.32, "paper", { density: 2 }), rod(0, 0.1, r - 1.2, "steel"), ring(46.5, 48.6, r - 0.4, core + 0.8, "paper", { density: 2 }), ring(48.6, 49.0, r - 0.3, core + 0.8, "steel", { density: 0.5 })],
    mix: [ring(2.0, 40.5, r - 1.1, core + 0.02, "cathode", { density: 0.45, grams: 1.9 }), ring(40.5, 44.0, r - 0.8, core + 0.02, "rubber", { density: 0.7 })],
    rod: [rod(2.6, 48.0, core, "carbon"), ring(47.2, 49.6, core + 0.75, core, "brass"), rod(49.6, 50.5, core + 0.75, "brass")],
  };
}

export function resistor(foot, up, lean, { r = 1.6, long = 8.6, drop = 2.6, pitch = 3.4 } = {}) {
  const u = axisVector(up), s = axisVector(lean), at = (h, k = 0) => add(add(foot, u, h), s, k), body = at(0.9 + long / 2);
  return {
    body: [p.cyl(body, u, r, long, "ceramic", { density: 0.6 })],
    caps: [p.tube(at(0.9 + 0.7), u, r + 0.12, r - 0.05, 1.4, "brass"), p.tube(at(0.9 + long - 0.7), u, r + 0.12, r - 0.05, 1.4, "brass")],
    leads: [p.wire([at(-drop), at(0.9)], 0.3, "copper"), p.wire([at(0.9 + long), at(long + 2.3, pitch * 0.25), at(long + 2.3, pitch * 0.75), at(long, pitch), at(-drop, pitch)], 0.3, "copper", { smooth: true, tension: 0.4 })],
    joints: [at(-1.5), at(-1.5, pitch)],
  };
}

export function lying(a, b, lift, { r = 1.6, drop = 2.6 } = {}) {
  const d = b.map((c, i) => c - a[i]), length = Math.hypot(...d), u = d.map((c) => c / length), up = lift, body = length - 4.4, mid = a.map((c, i) => (c + b[i]) / 2 + up[i] * (r + 0.4)), top = (q) => add(q, up, r + 0.4);
  return {
    body: [p.cyl(mid, u, r, body, "ceramic", { density: 0.6 })],
    caps: [p.tube(add(mid, u, -body / 2 + 0.7), u, r + 0.12, r - 0.05, 1.4, "brass"), p.tube(add(mid, u, body / 2 - 0.7), u, r + 0.12, r - 0.05, 1.4, "brass")],
    leads: [p.wire([add(a, up, -drop), top(a), add(mid, u, -body / 2)], 0.3, "copper"), p.wire([add(mid, u, body / 2), top(b), add(b, up, -drop)], 0.3, "copper")],
    joints: [add(a, up, -1.5), add(b, up, -1.5)],
  };
}

export function electrolytic(foot, up, lean, { r = 3.0, long = 12.5, drop = 2.6, pitch = 2.6 } = {}) {
  const u = axisVector(up), s = axisVector(lean), at = (h, k = 0) => add(add(foot, u, h), s, k);
  return {
    can: [p.tube(at(0.6 + long / 2), u, r, r - 0.25, long, "aluminium"), p.cyl(at(0.6 + long - 0.15), u, r - 0.25, 0.3, "aluminium"), p.cyl(at(0.6 + 0.7), u, r - 0.25, 1.4, "rubber")],
    foil: [0.34, 0.52, 0.7, 0.86].map((f) => p.tube(at(0.6 + 1.6 + (long - 2.4) / 2), u, (r - 0.3) * f, (r - 0.3) * f - 0.11, long - 2.4, "aluminium", { density: 1.3 })),
    leads: [p.wire([at(-drop, -pitch / 2), at(1.4, -pitch / 2)], 0.3, "copper"), p.wire([at(-drop, pitch / 2), at(1.4, pitch / 2)], 0.3, "copper")],
    joints: [at(-1.5, -pitch / 2), at(-1.5, pitch / 2)],
  };
}

export function glassTransistor(foot, up, lean, { r = 2.6, long = 15, drop = 2.6, pitch = 1.05, sink = false } = {}) {
  const u = axisVector(up), s = axisVector(lean), at = (h, k = 0) => add(add(foot, u, h), s, k), base = 2.4;
  const out = {
    glass: [p.tube(at(base + long / 2), u, r, r - 0.45, long, "glass", { density: 1.5 }), p.cyl(at(base + long - 0.25), u, r - 0.45, 0.5, "glass", { density: 1.5 }), p.cyl(at(base + 1.1), u, r - 0.45, 2.2, "glass", { density: 1.5 })],
    inside: [p.box(at(base + 6.2), [1.5, 2.9, 0.22], "nickel", { u: s, v: u }), p.cyl(at(base + 6.2), [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]], 0.72, 0.3, "silicon", { density: 14 })],
    leads: [-1, 0, 1].map((k) => p.wire([at(-drop, k * pitch), at(base + (k ? 4.6 : 5.0), k * pitch * 0.8)], 0.22, "copper")),
    joints: [-1, 0, 1].map((k) => at(-1.5, k * pitch)),
  };
  if (sink) out.inside.push(p.tube(at(base + 9.5), u, r - 0.5, r - 1.3, 8.0, "copper", { density: 0.6 }));
  return out;
}

export const joint = (at, axis, r = 0.95) => { const a = axisVector(axis); return p.cone(add(at, a, 0.55), a, [r, 0.42], 1.1, "solder"); };
