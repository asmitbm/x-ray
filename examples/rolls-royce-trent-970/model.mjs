import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import { dressCore } from "./dress-core.mjs";
import { dressFan, tuck } from "./dress-fan.mjs";
import { inside } from "./inside.mjs";
import { nacelle } from "./nacelle.mjs";
import { C } from "./hardware.mjs";
import { ASSEMBLIES, PARTS } from "./parts.mjs";
import { existsSync, readFileSync } from "node:fs";

const ROUTES = new URL("./routes.json", import.meta.url), settled = existsSync(ROUTES) ? JSON.parse(readFileSync(ROUTES, "utf8")) : { core: {}, fan: {} };

export const X0 = 790;
const MV6 = { titanium: 0.0154, nickel: 0.031, steel: 0.0284, aluminium: 0.0096, carbon: 0.0057, copper: 0.0322, plastic: 0.0088, rubber: 0.0055, silicone: 0.0085, ceramic: 0.016, pcb: 0.0075, magnet: 0.035, tungsten: 0.07, brass: 0.0315, glass: 0.0089, paper: 0.0028, silicon: 0.0083, ferrite: 0.0172, solder: 0.032 };
const at6 = (q, of) => { const mu = MV6[q.material]; if (mu === undefined) throw new Error("no 6 MV value for " + q.material); return (q.density ?? 1) * (of ? 1 : mu / k.MATERIALS[q.material].mu); };
export function harden(q) {
  const o = { ...q, density: at6(q, q.of) };
  if (q.sheath) o.sheath = { ...q.sheath, density: at6(q.sheath) };
  if (q.of) o.of = q.of.map((c) => harden({ ...c, material: c.material ?? q.material }));
  return o;
}
const FINE = new Set(["u", "v", "axis", "normal"]), to = (n) => { const s = 10 ** n, walk = (v) => (typeof v === "number" ? Math.round(v * s) / s : Array.isArray(v) ? v.map(walk) : v); return walk; };
const tenth = to(1), hundredth = to(2), direction = to(4), trim = (q) => { const o = {}; for (const [key, v] of Object.entries(q)) { if (key === "label" || key === "comb") continue; o[key] = key === "of" ? v.map(trim) : FINE.has(key) ? direction(v) : key === "at" || key === "points" ? tenth(v) : key === "density" ? direction(v) : key === "sheath" ? { ...v, r: hundredth(v.r), density: direction(v.density) } : typeof v === "number" || Array.isArray(v) ? hundredth(v) : v; } return o; };

export function trent({ bare = false } = {}) {
  const M = new p.Model(), asm = {}, P = {};
  for (const [id, label, move] of ASSEMBLIES) asm[id] = M.assembly(id, label, move);
  for (const [key, [id, home, material, label]] of Object.entries(PARTS)) P[key] = M.part(id, label, material, asm[home]);
  const parts = new Proxy(P, { get: (t, key) => { if (!(key in t)) throw new Error("no part called " + String(key)); return t[key]; } });
  const facts = { ...nacelle(M, parts), core: dressCore(M, parts, bare ? null : settled.core), fan: dressFan(M, parts, bare ? null : settled.fan), inside: inside(M, parts) };
  if (bare) return { M };
  for (const [i, q] of M.prims.entries()) M.prims[i] = trim(harden(q));
  M.marks["length.tip"] = [0 - X0, 0, 0]; M.marks["length.flange"] = [5477.5 - X0, 0, 0];
  M.marks["fan.tipTop"] = [1080 - X0, 0, 1475]; M.marks["fan.tipBottom"] = [1080 - X0, 0, -1475];
  M.marks["nacelle.lip"] = [-1630, 0, 0]; M.marks["nacelle.plug"] = [6760, 0, 0];
  M.marks["nacelle.top"] = [1100, 0, 1940]; M.marks["nacelle.bottom"] = [1100, 0, -1940];
  M.marks["inlet.top"] = [-1630, 0, 1640]; M.marks["inlet.bottom"] = [-1630, 0, -1640];
  return { M, facts, eec: C(2010 - X0, tuck(1730), 289.8), tank: C(1990 - X0, tuck(1800), 103), gearbox: C(2018 - X0, tuck(1800), 178) };
}
