import { existsSync, readFileSync } from "node:fs";
import * as p from "../../kit/parts.mjs";

const FILE = new URL("./wires.json", import.meta.url);

export function wiring({ M, part }) {
  if (!existsSync(FILE)) return;
  const { harness, screenedLeads } = part, W = JSON.parse(readFileSync(FILE, "utf8"));
  const run = (points, r, jacket, to) => M.add(p.wire(points, r, "copper", { sheath: { r: jacket, material: "pvc" }, limp: true }), to);
  for (const [name, points] of Object.entries(W.leads)) run(points, 0.2, 0.5, name.endsWith("Head") ? screenedLeads : harness);
  for (const points of Object.values(W.pins)) run(points, 0.13, 0.3, screenedLeads);
  for (const [name, points] of Object.entries(W.screens)) {
    run(points, 0.17, 0.93, screenedLeads);
    M.add(p.wire(points, 0.62, "copper", { bore: 0.53, density: 0.45, limp: true }), screenedLeads);
    if (name === "toMain") M.add(p.wire(points.slice(-7), 1.05, "pvc", { bore: 0.93, limp: true }), screenedLeads);
  }
}
