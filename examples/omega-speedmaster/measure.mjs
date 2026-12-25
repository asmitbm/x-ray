import * as A from "../../kit/audit.mjs";
import { CASE } from "./case.mjs";

const boxOf = (points, z) => ({ min: [Math.min(...points.map((q) => q[0])), Math.min(...points.map((q) => q[1])), z[0]], max: [Math.max(...points.map((q) => q[0])), Math.max(...points.map((q) => q[1])), z[1]] });

export function measure(M, traced) {
  const of = (id) => M.prims.filter((q) => q.part === id), rings = (id) => of(id).filter((q) => q.kind === "array" && !q.step), flats = (id) => of(id).filter((q) => q.kind === "outline" && q.view === "top");
  const loop = (q) => (Array.isArray(q.points[0][0]) ? q.points[0] : q.points), span = (q) => [q.z - q.thickness / 2, q.z + q.thickness / 2], last = (list) => list[list.length - 1], mark = (key, value) => M.mark(key, value);
  for (const [id, at] of Object.entries(traced)) { const q = flats(id)[at]; mark(`trace.${id}`, boxOf(loop(q), span(q))); }
  const reach = (q) => Math.max(...q.of.map((c) => Math.hypot(Math.abs(c.at[0] - q.at[0]) + c.size[0] / 2, c.size[1] / 2))), disc = ([x, y], r, z) => ({ min: [x - r, y - r, z], max: [x + r, y + r, z] });
  for (const id of ["barrel-1200", "centre-wheel-1224", "third-wheel-1240", "fourth-wheel-1243", "ratchet-1100", "crown-wheel-1101", "driving-wheel-1710", "coupling-wheel-1712", "runner-1705", "intermediate-1714", "hour-wheel-1231", "minute-wheel-1246", "hour-runner-1788", "cannon-pinion-1218"]) { const q = rings(id).sort((a, b) => reach(b) - reach(a))[0]; mark(`wheel.${id}`, disc(q.at, reach(q), q.of[0].at[2])); mark(`teeth.${id}`, q.count); }
  for (const id of ["escape-wheel-1305", "minute-runner-1708"]) { const q = flats(id).sort((a, b) => loop(b).length - loop(a).length)[0]; mark(`wheel.${id}`, boxOf(loop(q), span(q))); }
  mark("teeth.minute-runner-1708", loop(flats("minute-runner-1708").sort((a, b) => loop(b).length - loop(a).length)[0]).length / 8);
  { const q = flats("escape-wheel-1305")[0], pts = loop(q), c = [-6.56, 3.24], r = pts.map(([x, y]) => Math.hypot(x - c[0], y - c[1])), top = Math.max(...r) * 0.93; mark("teeth.escape-wheel-1305", r.filter((v, i) => v >= top && r[(i + r.length - 1) % r.length] < top).length); }
  { const rim = of("balance-1327").filter((q) => q.kind === "tube").sort((a, b) => b.r - a.r)[0]; mark("wheel.balance-1327", disc(rim.at, rim.r, rim.at[2])); }
  { const q = rings("setting-wheels-1113")[0]; mark("wheel.setting", disc(q.at, reach(q), q.of[0].at[2])); }
  { const q = rings("winding-pinion-1108")[0].of[0]; mark("pinion.winding", { min: q.at.map((v, i) => v - q.size[i] / 2), max: q.at.map((v, i) => v + q.size[i] / 2) }); }
  for (const id of ["bridge-screws", "chronograph-screws", "dial-side-screws"]) mark(`count.${id}`, flats(id).reduce((n, q) => n + q.points.length / 2, 0));
  mark("count.jewels", M.prims.filter((q) => q.material === "ruby").length);
  mark("count.crown", rings("crown")[0].count);
  const caps = of("push-buttons").filter((q) => q.kind === "cone"), far = (q) => Math.hypot(q.at[0], q.at[1]), ends = caps.slice(0, caps.length / 2).flatMap((q) => [far(q) - q.length / 2, far(q) + q.length / 2]), to = Math.max(...ends), a = (CASE.push * Math.PI) / 180;
  mark("push.cap", to - Math.min(...ends)); mark("push.end", [Math.cos(a) * to, Math.sin(a) * to, -2.55]); mark("push.tube", 2 * Math.max(...of("case-tubes").filter((q) => q.kind === "cone").map((q) => q.r)));
  const reset = of("push-pieces").filter((q) => q.kind === "cone" && q.at[1] < 0).flatMap((q) => [far(q) - q.length / 2, far(q) + q.length / 2]); mark("push.reset", Math.max(...reset) - Math.min(...reset));
  const feet = of("dial").filter((q) => q.material === "copper").map((q) => (Math.atan2(q.at[1], q.at[0]) * 180) / Math.PI), gap = Math.abs(feet[0] - feet[1]); mark("feet.apart", Math.min(gap, 360 - gap));
  const tip = (id) => loop(flats(id)[0]).reduce((best, q) => (Math.hypot(...q) > Math.hypot(...best) ? q : best), [0, 0]);
  mark("hand.hour", [...tip("hour-hand"), 1.4]); mark("hand.minute", [...tip("minute-hand"), 1.9]); mark("hand.chronograph", [...tip("chronograph-hand"), 2.4]);
  mark("axis", [0, 0, 0]); mark("register.seconds", [-6.58, 0, 0.42]); mark("register.minutes", [6.58, 0, 0.42]);
  mark("thick.front", [0, 0, CASE.apex]); mark("thick.back", [0, 0, CASE.back]); mark("move.front", [0, 0, 0]); mark("move.back", [0, 0, last([...flats("chronograph-bridge-1037")].sort((q, w) => w.z - q.z)).z - 0.305]);
  mark("lug.left", [-CASE.gap / 2, 20, -3]); mark("lug.right", [CASE.gap / 2, 20, -3]); mark("case.left", [-CASE.left, 0, -2.8]); mark("crown.tip", [23, 0, -2.8]);
  { const q = of("case-middle").find((c) => c.kind === "cyl" && c.density < 0 && c.at[1] > 0); mark("lug.hole", { min: q.at, max: q.at }); }
}

export function weigh(prims, bracelet, grams) {
  const cone = (a, b, l) => (l / 3) * (a * a + a * b + b * b), solid = prims.map((q) => (q.kind === "cone" ? { ...q, kind: "cyl", arc: undefined, r: Math.sqrt(((cone(q.r, q.r2 ?? q.r, q.length) - cone(q.inner ?? 0, q.inner2 ?? q.inner ?? 0, q.length)) * (q.arc ? (q.arc[1] - q.arc[0]) / 360 : 1)) / q.length) } : q));
  return A.massReport(solid, { mass: { groups: [{ name: "the watch without its bracelet, against Omega's 83 g on a leather strap less 20 g for the strap and its steel clasp", not: bracelet, grams }], within: 0.15 } });
}
