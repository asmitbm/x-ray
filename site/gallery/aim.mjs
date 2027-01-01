import { beamQuatAxis, beamQuatFromRows, beamQuatMul, beamQuatToRows } from "../../skills/xray/kit/beam.mjs";

export function aim(rows, yaw, pitch, roll = 0) {
  return beamQuatToRows(beamQuatMul(beamQuatAxis([0, 0, 1], roll), beamQuatMul(beamQuatAxis([1, 0, 0], pitch), beamQuatMul(beamQuatAxis([0, 1, 0], yaw), beamQuatFromRows(rows)))));
}
export function itemOf(head, { rows, x, y, scale, w, h, near = 0, deep = 1, slot = 0, lens = 7 }) {
  return {
    r0: [...rows[0], slot / 255], r1: [...rows[1], 0], r2: [...rows[2], 0],
    mid: [...head.mid, lens * head.size], spot: [x, y, scale, 0.62 / head.size], deep: [w, h, near, deep], bins: head.bins.map((b) => [...b.map((v) => (v * 2) / (head.window ?? 2)), head.flat ? 1 : 0, 0]), low: [...(head.low ?? [0, 0, 0]), 0], span: [...(head.span ?? [1, 1, 1]), 0],
  };
}
