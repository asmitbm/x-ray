import * as p from "../../kit/parts.mjs";
import { casing } from "./case.mjs";
import { chassis } from "./chassis.mjs";
import { drive } from "./drive.mjs";
import { transport } from "./transport.mjs";
import { controls } from "./controls.mjs";
import { boards } from "./boards.mjs";
import { cassette } from "./cassette.mjs";
import { wiring } from "./wiring.mjs";

const LIST = [
  ["lid", "Cassette lid", [0, -132, 0], [
    ["lid", "Cassette lid: blue aluminium sheet, 0.8 mm, with rolled edges, four hinge barrels and two steel hinge pins", "aluminium"],
    ["window", "Lid window: clear plastic with a stepped rim", "polycarbonate"],
  ]],
  ["cassette", "Compact cassette", [0, -96, 0], [
    ["shell", "Cassette shell: two plastic halves, 100.4 × 63.8 mm, and the five screws that hold them", "plastic"],
    ["tape", "Tape: a C-60 half played, 3.81 mm wide, from one hub past the head to the other", "ferrite"],
    ["reels", "Tape hubs: 10 mm bore with six teeth, and the clamp that holds the tape's end", "nylon"],
    ["fittings", "Slip sheets, pressure pad and shield: two thin sheets beside the tape, a felt pad on a leaf spring and a steel plate behind it", "steel"],
    ["rollers", "Guide rollers: two nylon rollers on steel pins, and the two guide pins", "nylon"],
  ]],
  ["upper", "Top cover", [0, 0, 50], [
    ["upper", "Top cover: blue aluminium, open for the hot line button, two sockets and the lamp", "aluminium"],
  ]],
  ["side", "Silver side panel", [48, 0, 0], [
    ["grille", "Side panel: silver plastic channel with the key recess, the raised scale and 25 microphone holes, and its brushed aluminium plate", "plastic"],
    ["knobs", "Volume knobs: left and right", "plastic"],
    ["mic", "Microphone C-1004Q: an electret capsule in a rubber cushion, for the hot line", "aluminium"],
  ]],
  ["strip", "Hinge side strip", [-30, 0, 0], [
    ["strip", "Hinge side strip: ribbed aluminium with three 1.4 mm screws", "aluminium"],
    ["toneKnob", "Tone knob: the slide on the hinge side", "plastic"],
  ]],
  ["back", "Back cover", [0, 112, 0], [
    ["cabinet", "Back cover: blue aluminium with nine fine grooves and two screws", "aluminium"],
  ]],
  ["door", "Battery door", [0, 78, -40], [
    ["door", "Battery door: blue aluminium, round the bottom corner", "aluminium"],
    ["latch", "Battery latch: the ribbed slide marked OPEN", "plastic"],
  ]],
  ["armSet", "Lid arm and spring", [-47, 0, 0], [
    ["arm", "Arm and spring: slides out of its box to push the cassette lid open", "plastic"],
  ]],
  ["screw", "Bottom screw", [0, 0, -26], [
    ["bottomScrew", "Bottom screw: 1.4 mm thread, holds the back cover to the battery bay", "steel"],
  ]],
  ["cells", "Two AA cells", [0, 74, 0], [
    ["cans", "Cell cans: steel, 14.2 × 50.5 mm", "steel"],
    ["cathodes", "Cell cathodes: rings of manganese dioxide", "cathode"],
    ["anodes", "Cell anodes: zinc gel round a brass pin", "anode"],
  ]],
  ["main", "Main board", [0, 40, 0], [
    ["mainBoard", "Main board: phenolic, 78.5 mm wide, with its copper on the back", "fr1"],
    ["mainCopper", "Main board copper: every track of Sony's drawing", "copper"],
    ["mainSolder", "Main board solder: one joint on every lead", "solder"],
    ["chips", "Amplifier chips: two CX182 and two CX184 with eight pins in a row, and two 2SC1364 transistors", "plastic"],
    ["tantalums", "Tantalum capacitors: 21 dipped drops", "tantalum"],
    ["ceramics", "Ceramic capacitors: 18 discs and pillows", "bariumtitanate"],
    ["resistors", "Resistors: 35 carbon ones of 1/8 W, most of them standing", "carbon"],
    ["toneSwitch", "Tone switch S301: a two way slide switch", "steel"],
    ["volume", "Volume controls: two 20 kΩ slides, one above the other, on their own upright board", "fr1"],
    ["boardScrews", "Main board screws and nut: three", "steel"],
    ["padding", "Tape and felt pad: glass tape and black felt that hold the wires down", "polyester"],
    ["harness", "Wires: insulated leads between the boards, battery, motor and keys", "copper"],
    ["screenedLeads", "Screened leads: from the head and from the socket board", "copper"],
  ]],
  ["servo", "Motor control board", [0, 46, 0], [
    ["servoBoard", "Motor control board: phenolic, behind the keys, with two screws", "fr1"],
    ["servoCopper", "Motor control board copper: every track of Sony's drawing", "copper"],
    ["servoSolder", "Motor control board solder: one joint on every lead", "solder"],
    ["servoChip", "Motor control chip CX183: eight pins in a row", "plastic"],
    ["servoParts", "Motor control parts: three transistors, resistors, diodes and seven tantalum capacitors", "carbon"],
    ["trimmer", "Speed trimmer RV601: 5 kΩ, set through the board", "plastic"],
    ["choke", "Choke L601: 35 µH on a ferrite ring in a clear sleeve", "ferrite"],
    ["lamp", "Battery lamp D901: a red LED at the top edge", "polycarbonate"],
    ["servoPads", "Felt pads: black felt over the motor control board", "polyester"],
  ]],
  ["top", "Socket board and hot line button", [0, 0, 26], [
    ["base", "Control base: blue plastic frame across the top, with four screws", "plastic"],
    ["jackBoard", "Socket board: phenolic, with its copper", "fr1"],
    ["jackCopper", "Socket board copper: every track of Sony's drawing", "copper"],
    ["jackParts", "Socket board parts: resistors, two capacitors and solder joints", "carbon"],
    ["jacks", "Headphone sockets J801: two 3.5 mm sockets in one block", "steel"],
    ["hotline", "Hot line switch S801: orange button, spring and push switch", "plastic"],
  ]],
  ["panel", "Reel panel", [0, -62, 0], [
    ["panel", "Reel panel: black embossed sheet, the floor of the cassette well, with four screws", "steel"],
    ["ornament", "Name plate: thin aluminium between the spindles", "aluminium"],
    ["catchSpring", "Cassette spring: a brass leaf that pushes the cassette to the head", "brass"],
  ]],
  ["slide", "Head slide", [0, -32, 0], [
    ["slide", "Head slide: steel plate that brings the head to the tape, on two posts with E rings", "steel"],
    ["head", "Playback head PP181-3602E: laminated cores and coils in a metal can, on two screws", "steel"],
    ["headShield", "Head shield: folded copper sheet", "copper"],
    ["guides", "Tape guide support: black plastic with three posts, on two screws", "plastic"],
    ["pinch", "Pinch lever: steel arm, post, E ring and spring", "steel"],
    ["roller", "Pinch roller: rubber on a nylon bush", "rubber"],
  ]],
  ["mechanism", "Chassis and tape drive", [0, 0, 0], [
    ["plate", "Chassis: stamped steel plate on two levels, 3.65 mm apart", "steel"],
    ["posts", "Chassis posts: the turned posts for levers and boards", "steel"],
    ["pins", "Locating pins: two pointed pins, 28 mm apart, for the cassette", "steel"],
    ["gearPlate", "Gear plate: steel plate that carries the reel drive, on three screws", "steel"],
    ["spindles", "Reel spindles: brass bases with black caps, 42.5 mm apart", "brass"],
    ["motor", "Motor MNF-1600B: a DC motor with its own speed coil, in a steel strap", "steel"],
    ["magnets", "Motor magnets: two arcs in the can and a ring for the speed coil", "ferrite"],
    ["armature", "Motor armature: iron core, copper windings and commutator", "copper"],
    ["flywheel", "Flywheel: turned brass, 25 mm wide, on the capstan", "brass"],
    ["capstan", "Capstan: a 2 mm steel shaft that pulls the tape", "steel"],
    ["sleeve", "Capstan sleeve: brass bearing housing with three screws", "brass"],
    ["thrust", "Thrust plate: steel bridge over the flywheel, with its adjusting screw", "steel"],
    ["reverse", "Reverse wheel: brass, turns the motor belt round", "brass"],
    ["belts", "Belts: one from the motor to the flywheel, one from the flywheel to the reel drive", "rubber"],
    ["takeup", "Take-up drive: 60 tooth gear with a slipping clutch, on the upper spindle", "nylon"],
    ["middle", "Middle pulley: belt pulley with a 13 tooth gear", "nylon"],
    ["stopGears", "Tape end gears: 30 and 44 teeth, with the lever that feels the tape stop", "nylon"],
    ["idler", "Play idler: small rubber wheel on its own lever", "rubber"],
    ["fastGears", "Fast wind gears: 26, 32, 60 and 40 teeth", "nylon"],
    ["fastPulley", "Fast wind pulley: nylon wheel with a rubber tyre", "rubber"],
    ["shafts", "Gear shafts: steel, with E rings and washers", "steel"],
    ["fastLevers", "Fast wind levers: two steel levers", "steel"],
    ["keyLevers", "Key levers: black plastic, for FF, REW and FWD", "plastic"],
    ["keys", "Keys: FF, REW and FWD, silver plastic with a gripped face", "plastic"],
    ["holder", "Lead holder: black plastic frame on the two key posts", "plastic"],
    ["lock", "Key lock: plate, shaft and bracket that hold a key down", "steel"],
    ["stopLever", "Stop lever: steel plate behind the STOP bar", "steel"],
    ["stopBar", "STOP and EJECT bar: silver plastic with fine ribs", "plastic"],
    ["ejectLever", "Eject lever: sprung steel plate that opens the lid", "steel"],
    ["releaseLever", "Release lever: turns on a post beside the motor", "nylon"],
    ["springs", "Lever springs: seven coil springs", "steel"],
    ["power", "Power switch S901: a leaf switch worked by the keys", "copper"],
    ["bay", "Battery bay: black plastic, open into the chassis", "plastic"],
    ["bayMetal", "Battery contacts: two cone springs, two plus plates, a brass strip between them for charging, and the steel retainer of the lid arm", "steel"],
    ["ribbon", "Battery ribbon: cloth tape to pull the cells out", "polyester"],
    ["dcJack", "DC IN 3V socket: plastic body with a centre pin", "plastic"],
    ["dcRetainer", "DC socket bracket: folded steel with four screws", "steel"],
    ["bulk", "Capacitor C901: 220 µF, 6.3 V, beside the DC socket", "aluminium"],
  ]],
];

const WITH = { hinge: "lid", shellScrews: "shell", liners: "fittings", pad: "fittings", shield: "fittings", sidePlate: "grille", stripScrews: "strip", cabinetScrews: "cabinet", transistors: "chips", volumeBoard: "volume", servoScrews: "servoBoard", servoTantalums: "servoParts", topScrews: "base", panelScrews: "panel", headScrews: "head", guideScrews: "guides", slideClips: "slide", gearScrews: "gearPlate", motorMount: "motor", baySprings: "bayMetal" };

export function walkman({ only = null } = {}) {
  const M = new p.Model(), part = {};
  for (const [id, label, move, parts] of LIST) {
    const assembly = M.assembly(id, label, move);
    for (const [key, text, material] of parts) part[key] = M.part(key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), text, material, assembly);
  }
  for (const [key, host] of Object.entries(WITH)) part[key] = part[host];
  const made = { M, part };
  for (const [name, build] of Object.entries({ casing, chassis, drive, transport, controls, boards, cassette, wiring })) if (!only || only.includes(name)) build(made);
  return made;
}
