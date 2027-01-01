import * as p from "../../kit/parts.mjs";
import { buildMovement } from "./movement.mjs";
import { buildCase } from "./case.mjs";

export const CHRONO = -222;

export function buildWatch(data) {
  const M = new p.Model();
  const asm = {
    bracelet: M.assembly("bracelet", "Bracelet and spring bars", [0, 0, 0]),
    crown: M.assembly("crown", "Crown and winding stem", [15, 0, 0]),
    crystal: M.assembly("crystal", "Crystal", [0, 0, 50]),
    hands: M.assembly("hands", "Hands", [0, 0, 39]),
    dial: M.assembly("dial", "Dial", [0, 0, 29]),
    dialWorks: M.assembly("dial-works", "Motion works, setting works and hour counter, under the dial", [0, 0, 17]),
    back: M.assembly("caseback", "Case back and inner cover", [0, 0, -58]),
    chrono: M.assembly("chronograph", "Chronograph works, on the back of the movement", [0, 0, -47]),
    bridges: M.assembly("bridges", "Bridges, balance and escapement", [0, 0, -36]),
    train: M.assembly("going-train", "Barrel and going train", [0, 0, -25]),
    plate: M.assembly("mainplate", "Mainplate and movement ring", [0, 0, -15]),
    case: M.assembly("case", "Case, bezel and push-buttons", [0, 0, 0]),
  };
  const part = (id, label, material, home) => M.part(id, label, material, home);
  buildCase(M, part, asm, CHRONO);
  const made = buildMovement(M, part, asm, data, { chrono: CHRONO });
  const EXPLODE = M.explode(["bracelet", "crown", "crystal", "hands", "caseback", "dial", "chronograph", "dial-works", "bridges", "going-train", "mainplate", "case"], {}, { yaw: 1.02, pitch: -0.3 });
  return { M, EXPLODE, hosts: made.hosts };
}
