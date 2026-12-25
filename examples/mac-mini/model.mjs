import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as p from "../../kit/parts.mjs";
import { kit } from "./tools.mjs";
import { BODY, PORTS, housing } from "./housing.mjs";
import * as low from "./lower.mjs";
import * as air from "./air.mjs";
import { heatsink } from "./thermal.mjs";
import { rearPorts } from "./ports.mjs";
import { logicBoard } from "./board.mjs";
import * as io from "./io.mjs";
import { supply } from "./power.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(HERE, name), "utf8"));
export const L = read("layout.json"), SMALL = existsSync(join(HERE, "small.json")) ? read("small.json") : { wifi: [], top: [], bot: [], psutop: [], psubot: [], ssdlow: [], ssdhigh: [] };
export const M = new p.Model();
const asmCover = M.assembly("bottom-cover", "Bottom cover with its round foot, 108 louvres and the power button", [0, 0, -262]);
const asmPlate = M.assembly("antenna-plate", "Antenna plate with the antennas, the Wi-Fi board and the battery", [0, 0, -230]);
const asmFan = M.assembly("fan-speaker", "Fan and speaker", [0, 0, -192]);
const asmIo = M.assembly("ssd-io", "SSD, front USB-C ports and the audio board", [0, 0, -152]);
const asmBoard = M.assembly("logic-board", "Logic board with its heat sink and the rear ports", [0, 0, -110]);
const asmPsu = M.assembly("power-supply", "Power supply with the power inlet", [0, 0, -62]);
const asmHousing = M.assembly("housing", "Housing", [0, 0, 0]);
export const P = {
  cover: M.part("bottom-cover", "Bottom cover: black plastic with a round foot and 108 slots for the air", "plastic", asmCover),
  button: M.part("power-button", "Power button: a cap under the rear corner, with its switch and a small board", "steel", asmCover),
  plate: M.part("antenna-plate", "Antenna plate: thin steel full of holes for the air, with the cable of the power button", "steel", asmPlate),
  antennas: M.part("wi-fi-antennas", "Wi-Fi antennas: three steel trays, each with a copper strip and its own cable", "steel", asmPlate),
  battery: M.part("battery-cover", "Battery cover: a round steel lid over the 16 mm clock battery", "steel", asmPlate),
  audio: M.part("audio-board", "Audio board: the headphone jack in its steel box, and the status light on a ribbon", "pcb", asmIo),
  usb: M.part("front-usb-c-ports", "Front USB-C ports: two sockets on small boards, with ribbons to the logic board", "steel", asmIo),
  flex: M.part("antenna-connector-board-flex-cable", "Antenna connector board flex cable: a ribbon that folds up past the fan", "copper", asmPlate),
  fan: M.part("fan", "Fan: 67 blades round a motor with nine coils, on a steel plate", "plastic", asmFan),
  speaker: M.part("speaker", "Speaker: a round magnet, a coil and a cone in a long plastic box", "neodymium", asmFan),
  ssd: M.part("ssd", "SSD: the 256 GB storage card with two memory chips", "pcb", asmIo),
  board: M.part("logic-board", "Logic board: the M4 chip, steel covers, and small parts on both faces", "pcb", asmBoard),
  psu: M.part("power-supply", "Power supply: two transformers, two long capacitors, eight round ones and the coils that filter the mains", "ferrite", asmPsu),
  housing: M.part("housing", "Housing: one piece of aluminium, 1.6 mm thick at the sides", "aluminium", asmHousing),
  posts: M.part("screw-posts", "Screw posts: five threaded posts inside the housing", "aluminium", asmHousing),
  wifi: M.part("antenna-connector-board", "Antenna connector board: a round board with the Wi-Fi chip, on four posts", "pcb", asmPlate),
  heatsink: M.part("heat-sink", "Heat sink: 36 aluminium fins and a flat copper heat pipe that ends over the M4", "copper", asmBoard),
  ports: M.part("rear-ports", "Rear ports: three USB-C sockets, HDMI and Ethernet", "steel", asmBoard),
  clips: M.part("cover-clips", "Cover clips: four wire springs that hold the bottom cover", "steel", asmPlate),
  portFronts: M.part("rear-port-fronts", "Rear port fronts: the tongues of the three rear USB-C sockets", "copper", asmBoard),
  usbFronts: M.part("front-port-fronts", "Front port fronts: the tongues of the two front USB-C sockets, with their screws", "copper", asmIo),
  audioFronts: M.part("audio-front", "Light and jack fronts: the window of the status light and the mouth of the jack", "steel", asmIo),
  fingers: M.part("ssd-edge", "SSD edge: the contacts of the storage card, inside the socket", "copper", asmIo),
  inlet: M.part("power-inlet", "Power inlet: the mains socket with its two pins", "brass", asmPsu),
};
export const k = kit(M);
housing(k, L, P.housing, P.posts);
low.cover(k, L, P.cover);
low.button(k, L, P.button);
low.antennaPlate(k, L, P.plate);
low.buttonCable(k, P.plate);
low.clips(k, P.clips);
low.antennas(k, L, P.antennas);
low.battery(k, P.battery);
low.wifi(k, L, P.wifi, SMALL.wifi);
low.flex(k, P.flex);
air.fan(k, L, P.fan);
air.speaker(k, L, P.speaker);
heatsink(k, L, P.heatsink);
rearPorts(k, L, P.ports, P.portFronts);
logicBoard(k, L, SMALL, P.board);
io.ssd(k, L, SMALL, P.ssd, P.board, P.fingers);
io.frontUsb(k, L, P.usb, P.board, P.usbFronts);
io.audio(k, L, P.audio, P.board, P.audioFronts);
supply(k, L, SMALL, P.psu, P.inlet, P.board);
const WEIGHT = existsSync(join(HERE, "weight.json")) ? read("weight.json") : {}, heft = (q, part, material) => { const f = WEIGHT[`${part}|${material}`]; if (f) q.density = Math.round((q.density ?? 1) * f * 1e4) / 1e4; };
for (const q of M.prims) q.kind === "array" ? q.of.forEach((c) => heft(c, q.part, c.material ?? q.material)) : heft(q, q.part, q.material);
const count = (part, test) => M.prims.filter((q) => q.part === part && test(q)).reduce((s, q) => s + (q.kind === "array" ? q.count : 1), 0), of = (q, kind, material) => q.kind === "array" && q.of[0].kind === kind && (q.of[0].material ?? q.material) === material;
const U = PORTS, marks = {
  "rear.usb.1": [U.usbBack[0], 63.5, U.usbZ], "rear.usb.2": [U.usbBack[1], 63.5, U.usbZ], "rear.usb.3": [U.usbBack[2], 63.5, U.usbZ], "front.usb.1": [U.usbFront[0], -63.5, U.usbZ], "front.usb.2": [U.usbFront[1], -63.5, U.usbZ], "usb.opening": [U.usbW, U.usbH],
  "hdmi.opening": [U.hdmi[1] - U.hdmi[0], U.hdmi[3] - U.hdmi[2]], "hdmi.centre": [(U.hdmi[0] + U.hdmi[1]) / 2, 63.5, (U.hdmi[2] + U.hdmi[3]) / 2], "ethernet.opening": [U.rj45[1] - U.rj45[0], U.rj45[3] - U.rj45[2]], "ethernet.centre": [(U.rj45[0] + U.rj45[1]) / 2, 63.5, (U.rj45[2] + U.rj45[3]) / 2],
  "inlet.opening": [U.ac.x[1] - U.ac.x[0], U.ac.z[1] - U.ac.z[0]], "inlet.centre": [(U.ac.x[0] + U.ac.x[1]) / 2, 63.5, (U.ac.z[0] + U.ac.z[1]) / 2], "light.centre": [U.led[0], -63.5, U.led[1]], "jack.centre": [U.jack[0], -63.5, U.jack[1]],
  "louvres.count": count("bottom-cover", (q) => q.kind === "array"), "blades.count": M.prims.filter((q) => q.part === "fan" && q.blade).length, "teeth.count": count("fan", (q) => of(q, "box", "steel")), "fins.count": count("heat-sink", (q) => of(q, "cone", "aluminium") && q.of.length > 6),
  "board.small": count("logic-board", (q) => q.kind === "box" && q.material === "bariumtitanate"),
};
for (const [key, value] of Object.entries(marks)) M.mark(key, value);
export const EXPLODE = M.explode(["bottom-cover", "antenna-plate", "fan-speaker", "ssd-io", "logic-board", "power-supply", "housing"], {}, { yaw: 0.3, pitch: -1.2 });
export const SOFT = { parts: ["screw-posts", "antenna-connector-board-flex-cable", "cover-clips", "rear-port-fronts", "front-port-fronts", "audio-front", "ssd-edge", "power-inlet"], reason: "the flex cable is unplugged and folded away and the wire clips spring open; the port fronts, the power inlet and the edge of the storage module sit inside openings, and the real ones are unscrewed, pushed in and tilted out, which a straight move cannot show" };
const half = BODY.w / 2, foot = [[-half, -BODY.z1], [half, -BODY.z1], [half, -BODY.z0], [55.5, -BODY.z0], [48.65, 0], [-48.65, 0], [-55.5, -BODY.z0], [-half, -BODY.z0]];
export const ENVELOPE = [p.shell({ top: { outline: L.outer, depth: BODY.z1, from: 0, fillet: 0.5, smooth: false }, side: { outline: foot, depth: BODY.w, from: -half, fillet: 0.5, smooth: false }, front: { outline: foot, depth: BODY.w, from: -half, fillet: 0.5, smooth: false } }, 1.3, "aluminium")];
