import * as p from "../../kit/parts.mjs";
import { body } from "./body.mjs";
import { tub } from "./tub.mjs";
import { power } from "./power.mjs";
import { receiver } from "./receiver.mjs";
import { pod } from "./pod.mjs";
import { steering } from "./steer.mjs";
import { wiring } from "./wires.mjs";
import { marks } from "./marks.mjs";

const LIST = [
  ["underside", "Bumper plates and the screws under them", [0, 0, -56], [
    ["bumpers", "Bumper plates: black plates under the tail and the nose that hide the body's screws", "plastic"],
    ["plateScrews", "Bumper plate screws: four", "steel"],
    ["bodyScrews", "Body screws: four, up through the chassis into the posts of the shell", "steel"],
    ["clampScrew", "Pod screw: one, holds the clamp plate over the rear pod", "steel"],
  ]],
  ["shell", "Body shell", [0, 0, 92], [
    ["shell", "Body shell: red plastic, about 1.5 mm, with its screw posts and hooks", "plastic"],
    ["sides", "Body sides: the lower edge of the same shell, which springs over the rails of the chassis", "plastic"],
    ["moulding", "Window moulding: one black part for the windscreen and both rear windows, with ribs under it", "plastic"],
    ["mouldScrews", "Moulding screws: four, three in the roof and hood and one at the tail", "steel"],
    ["lamps", "Lamp lenses: clear plastic, each on two melted pins", "polycarbonate"],
    ["grille", "Grille: black strip behind the nose, two rows of cells, on two eyelets and two tabs", "plastic"],
    ["rearTrim", "Tail trim: black strip behind the tail openings, with the badge panel", "plastic"],
    ["trimmings", "Fuel cap and nose badge: raised details of the shell", "plastic"],
    ["mirrors", "Door mirrors: two, black plastic", "plastic"],
    ["antenna", "Antenna: thin black wire from the board round the inside of the shell, held by hot glue", "copper"],
  ]],
  ["receiver", "Receiver board and wires", [0, 0, 54], [
    ["board", "Receiver board: XZ-J9005R Rev 02, 2013, paper-phenolic, 39.8 × 31.6 mm, parts side up", "fr1"],
    ["copper", "Board copper: tracks on the underside only", "copper"],
    ["solder", "Board solder: one joint on every lead and pad", "solder"],
    ["chips", "Chips: 16-pin decoder U1, two 8-pin motor drivers U2 and U3, transistor Q2", "plastic"],
    ["passives", "Small parts: 26 resistors, capacitors and a diode under the board", "ceramic"],
    ["electrolytics", "Electrolytic capacitors: three, lying down", "aluminium"],
    ["coil", "Tuning coil T1: red former with four and a half turns and a screw core", "nylon"],
    ["choke", "Antenna choke L1: green, standing, with the antenna soldered to its top lead", "ferrite"],
    ["boardScrew", "Board screw: one, into the post on the battery box", "steel"],
    ["wires", "Wires: two red, one black, one white and one teal", "copper"],
  ]],
  ["pod", "Rear drive pod", [0, 0, 34], [
    ["podCase", "Pod housing: black, gear case on the car's right, motor box above the axle", "plastic"],
    ["podArms", "Pod arms: two, hooked under the back of the battery box", "plastic"],
    ["clampPlate", "Clamp plate: black, between the pod and its screw", "plastic"],
    ["podLid", "Motor cover: black, with a D-shaped hole and three lugs", "plastic"],
    ["driveCan", "Drive motor: K130SA-19110-38 of 2014, a flattened steel can across the car", "steel"],
    ["driveMagnets", "Drive motor magnets: two ferrite arcs", "ferrite"],
    ["driveRotor", "Drive motor armature: three iron poles, copper windings, commutator and shaft", "copper"],
    ["driveEnds", "Drive motor end cap: white plastic with bushes, brushes and terminals", "nylon"],
    ["driveGears", "Drive gears: 10 teeth on the motor, 24 and 10 between, 24 on the axle", "nylon"],
    ["gearPin", "Gear pin: steel, carries the middle gear", "steel"],
    ["rearAxle", "Rear axle: steel, with two chromed sleeves and a white spacer", "steel"],
    ["rearTyres", "Rear tyres: rubber, 31.1 mm, with an arrow tread", "rubber"],
    ["rearRims", "Rear rims: chromed plastic with five forked spokes, pressed on the axle", "plastic"],
    ["driveParts", "Drive motor filter: two green chokes, a 104 disc capacitor and solder", "ferrite"],
    ["driveLeads", "Drive wires: yellow and blue, from the board to the chokes", "copper"],
  ]],
  ["steering", "Steering module and front wheels", [0, 0, 30], [
    ["steerCover", "Steering cover: black, with a bar over both pivots and a tongue to its screw", "plastic"],
    ["steerScrew", "Steering screw: one, at the end of the tongue", "steel"],
    ["steerCan", "Steering motor: FRK130RA-12270-36, along the car, shaft to the rear", "steel"],
    ["steerMagnets", "Steering motor magnets: two ferrite arcs", "ferrite"],
    ["steerRotor", "Steering motor armature: three iron poles, copper windings, commutator and shaft", "copper"],
    ["steerEnds", "Steering motor end cap: white plastic with bushes, brushes and terminals", "nylon"],
    ["steerGears", "Steering gears: 10 teeth on the motor, 24 and 10 on the middle gear", "nylon"],
    ["steerPin", "Middle gear pin: steel", "steel"],
    ["tieBar", "Tie bar: white, with the rack that the small gear drives", "nylon"],
    ["knuckles", "Steering knuckles: two white arms on cross-shaped pivots", "nylon"],
    ["kingSpring", "Pivot spring: a coil spring round the right-hand pivot", "steel"],
    ["stubs", "Front axles: steel pins in chromed sleeves", "steel"],
    ["frontTyres", "Front tyres: rubber, 30.7 mm, with an arrow tread", "rubber"],
    ["frontRims", "Front rims: chromed plastic with five forked spokes, free on their pins", "plastic"],
    ["steerParts", "Steering motor filter: a 104 disc capacitor, its leads and solder", "copper"],
  ]],
  ["cover", "Battery cover", [0, 0, -36], [
    ["cover", "Battery cover: 60.7 × 53 mm, with a grid of ribs and two hinge tabs", "plastic"],
    ["coverTabs", "Hinge tabs: two, at the front edge of the battery cover", "plastic"],
    ["coverScrew", "Cover screw: one, stays in the cover", "steel"],
  ]],
  ["cells", "Three AA cells", [0, 0, -17], [
    ["cans", "Cell cans: steel, 14.1 × 50.5 mm", "steel"],
    ["cathodes", "Cell cathodes: rings of manganese dioxide", "cathode"],
    ["anodes", "Cell anodes: zinc gel round a brass pin", "anode"],
  ]],
  ["chassis", "Chassis", [0, 0, 0], [
    ["tub", "Chassis tub: black plastic floor with its rails, posts, slots and lettering", "plastic"],
    ["box", "Battery box: top and walls over the cells, with the post for the board", "plastic"],
    ["nut", "Brass nut: takes the cover screw", "brass"],
    ["contacts", "Battery contacts: four plated steel plates with three springs", "nickel"],
    ["switch", "Power switch: a slide switch with three tags and a red knob", "brass"],
    ["switchScrews", "Switch screws: two, 15 mm apart", "steel"],
    ["trim", "Trim lever: white, under the floor, sets the wheels straight", "nylon"],
    ["hairpin", "Centring spring: a hairpin round the trim lever's hub", "steel"],
  ]],
];
const id = (key) => key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

export function car() {
  const M = new p.Model(), part = {};
  for (const [name, label, move, parts] of LIST) { const assembly = M.assembly(name, label, move); for (const [key, text, material] of parts) part[key] = M.part(id(key), text, material, assembly); }
  part.rearWheels = { tyre: part.rearTyres, rim: part.rearRims }; part.frontWheels = { tyre: part.frontTyres, rim: part.frontRims };
  const add = (prim, to) => { if (!to) throw new Error("a shape without a part"); M.add(prim, to); }, many = (prims, to) => prims.forEach((q) => add(q, to));
  body(add, many, part); tub(add, many, part); power(add, many, part); receiver(add, many, part); pod(add, many, part); steering(add, many, part); wiring(add, many, part);
  marks(M);
  return { M, part };
}
