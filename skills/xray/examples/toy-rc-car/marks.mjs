import { C, DX } from "./shapes.mjs";
import { BOX, CELL, CLAMP, COVER, EARS, LUGS, PIN, POST, SWITCH, TONGUE, TRIM } from "./tub.mjs";
import { TABS, tabHole } from "./power.mjs";
import { FRONTSCREWS, PLAN, ROOFSCREW, sillAt, topAt } from "./body.mjs";
import { ANT, BOARD, PADS } from "./receiver.mjs";
import { WHEELS } from "./wheels.mjs";
import { CAN } from "./motor.mjs";

export function marks(M) {
  const at = (name, [x, y]) => M.mark(name, C.at([x, y, 0]).slice(0, 2)), sides = [["left", 0], ["right", 1]];
  for (const [side, i] of sides) {
    const s = i ? -1 : 1;
    at(`rear ear, ${side}`, EARS[i]);
    at(`front lug, ${side}`, LUGS[i]);
    at(`steering pivot, ${side}`, [PIN[0], s * PIN[1]]);
    at(`switch screw, ${side}`, SWITCH.screws[i]);
    at(`battery box corner, rear ${side}`, [BOX.x0, s * BOX.y]);
    at(`battery box corner, front ${side}`, [BOX.x1, s * BOX.y]);
    M.mark(`rear plate post, ${side}`, [-39.6 + DX, s * 18.6]);
    M.mark(`front plate post, ${side}`, [123.2 + DX, s * 6.9]);
    M.mark(`lamp corner, ${side}`, [115.8, s * 31.2]);
  }
  at("board post", POST); at("pod screw", CLAMP); at("steering tongue screw", TONGUE); at("trim lever", TRIM); at("cover screw", COVER.screw);
  for (const key of Object.keys(TABS)) at(`contact tab ${key}`, tabHole(key));
  M.mark("roof screw", ROOFSCREW); M.mark("moulding screw, left", FRONTSCREWS[0]); M.mark("moulding screw, right", FRONTSCREWS[1]);
  M.mark("antenna joint", C.at(ANT).slice(0, 2)); M.mark("board pad F", C.at([...PADS.F, 0]).slice(0, 2)); M.mark("board pad R", C.at([...PADS.R, 0]).slice(0, 2));
  M.mark("board size", [BOARD.x1 - BOARD.x0, BOARD.y1 - BOARD.y0, BOARD.z1 - BOARD.z0]);
  M.mark("rear axle", [WHEELS.rear.x, WHEELS.rear.r]); M.mark("front axle", [WHEELS.front.x, WHEELS.front.r]);
  M.mark("windscreen notch", [81.7, 11.7]); M.mark("rear window, rear corner", [-19.7, 13.9]);
  for (const [name, x, y] of [["roof top", 38, 0], ["hood in front of the glass", 82, 0], ["hood over the front axle", 111.2, 0], ["left front fender crest", 117, 32], ["rear deck", -30, 0], ["left rear fender crest", -20, 32]]) M.mark(name, [topAt(x, y)]);
  const xs = PLAN.map((q) => q[0]), ys = PLAN.map((q) => q[1]);
  M.mark("body size", { min: [Math.min(...xs), Math.min(...ys), 0], max: [Math.max(...xs), Math.max(...ys), 1] });
  M.mark("sill middle", { min: [54, 0, sillAt(54, 37)], max: [54, 0, 50] });
  M.mark("cell size", { min: [0, 0, 0], max: [2 * CELL.r, CELL.length, 1] });
  M.mark("drive can size", CAN); M.mark("steering can size", CAN);
}
