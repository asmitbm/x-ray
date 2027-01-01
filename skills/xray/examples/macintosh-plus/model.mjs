import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";
import * as shape from "./shape.mjs";
import * as house from "./case.mjs";
import * as chassis from "./chassis.mjs";
import * as crt from "./crt.mjs";
import * as logic from "./logic.mjs";
import * as analog from "./analog.mjs";
import * as drive from "./drive.mjs";
import * as wiring from "./wiring.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));
export const PLACE = read("place.json");
export const M = new p.Model();

const along = (axis, far) => axis.map((c) => Math.round(c * far * 10) / 10);
const assembly = Object.fromEntries([
  ["rear", "Rear housing", [-523, 65, 101], [-262, 0, -22.4]],
  ["shroud", "Port shroud", [-175, -122, -224], [-190, 0, -70]],
  ["analog", "Power and video board", [0, -372, 0]],
  ["neck", "Tube socket and its cable", [-143, 218, 67], [-154.2, 0, -15.4]],
  ["tube", "Picture tube with its coil", [0, 0, 397]],
  ["logic", "Logic board", [-223, 77, -67], [-232, 0, 0]],
  ["bolts", "Drive screws", shape.plus(along(shape.UPWARD, -270), [0, -16, 0])],
  ["drive", "Disk drive", [-266, 67, 33], [-264, 0, -13.6]],
  ["chassis", "Chassis", along(shape.UPWARD, -205)],
  ["bezel", "Front bezel", along(shape.OUTWARD, 132)],
].map(([id, label, move, via]) => [id, M.assembly(id, label, move, { via })]));

const frameOf = (unit) => { const c = PLACE[unit], { back: b, across: a, up: h } = PLACE.axes[unit]; return (u, v, w) => c.map((q, i) => q + u * b[i] + v * a[i] + w * h[i]); };
const part = {}, plugs = {}, MODULES = [house, analog, crt, logic, drive, chassis, wiring];
for (const id of Object.keys(assembly)) for (const m of MODULES) for (const q of m.PARTS) if (q.assembly === id) part[q.id] = M.part(q.id, q.label, q.material, assembly[id]);
const add = (prims, id) => { if (!part[id]) throw new Error(`no part called ${id}`); for (const q of [prims].flat(9)) if (q.kind !== "array" || q.of.length) M.add(q, part[id]); };
const tools = { p, at: frameOf };
for (const m of MODULES) if (m.PLUGS) Object.assign(plugs, m.PLUGS(PLACE));
export const PLUGS = plugs;
for (const m of MODULES) for (const [key, value] of Object.entries((m === wiring ? wiring.build(add, plugs) : m.build(add, PLACE, tools))?.marks ?? {})) M.mark(key, value);
M.mark("drive slot plane", shape.onFace(46, 43.9, -4));
read("analog.json").outline.forEach(([a, b], k) => { if ([0, 1, 2, 3].includes(k)) M.mark(`power board corner ${["top front", "top rear", "rear", "bottom rear"][k]}`, frameOf("analog")(a, 0, b)); });

export const EXPLODE = M.explode(["rear", "bezel", "shroud", "logic", "analog", "bolts", "neck", "drive", "tube", "chassis"], { stagger: 0.17, stiffness: 196, damping: 28 }, { yaw: -0.67, pitch: 0.44 });
export const ENVELOPE = house.envelope();
