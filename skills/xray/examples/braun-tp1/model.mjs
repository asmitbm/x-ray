import * as p from "../../kit/parts.mjs";
import { carrier, cord } from "./carrier.mjs";
import { radioWires, playerWires } from "./wires.mjs";
import { radioCase, speaker, boards, tuning, aerial, controls, radioPower } from "./radio.mjs";
import { coils, smallParts } from "./radio-parts.mjs";
import { playerCase, playerPower } from "./player.mjs";
import { turntable, cup } from "./turntable.mjs";
import { drive } from "./drive.mjs";
import { arm, shutter, contact } from "./arm.mjs";

const LIST = [
  ["carrier", "Carrier", [0, 0, -240], null, [
    ["tray", "Carrier: anodised aluminium sheet with two folded tabs", "aluminium"],
    ["liner", "Lining: black leathercloth on the floor of the carrier", "pvc"],
    ["strap", "Strap: unfinished leather", "leather"],
    ["eyelets", "Eyelets: two, they fix the strap to the side walls", "brass"],
  ]],
  ["cord", "Connecting cord", [-95, -60, 0], [-16, 0, 0], [
    ["plugs", "Plugs: two angled plugs with brass pins", "pvc"],
    ["cable", "Cord: a screened lead, 5 cm long", "copper"],
  ]],
  ["lock", "Radio back screw", [0, 16, 0], null, [
    ["lockScrew", "Back screw: coin slot, into a brass bush on the board", "nickel"],
  ]],
  ["radioBack", "Radio back", [0, 0, 0], null, [
    ["rear", "Radio back shell: polystyrene, with 33 holes and two cell pockets", "plastic"],
    ["cloth", "Cloth: a strip behind the holes", "polyester"],
    ["lugs", "Contact lugs: two brass leaves that press on the small board", "brass"],
    ["timerJack", "Clock socket: lets a timer switch the radio on", "brass"],
    ["cellContacts", "Cell contacts: springs, bridges and tags", "brass"],
    ["backLeads", "Battery leads: from the cells to the lugs and the clock socket", "copper"],
  ]],
  ["radioCells", "Radio cells", [0, -36, 85], [0, -36, 0], [
    ["cellCans", "Mignon cells: four, zinc cans in paper jackets", "zinc"],
    ["cellMix", "Cell filling: manganese dioxide and carbon", "cathode"],
    ["cellRods", "Carbon rods: one in each cell, with a brass cap", "carbon"],
  ]],
  ["chassis", "Radio chassis", [272, -66, 0], [0, -66, 0], [
    ["mainBoard", "Main board: paper-phenolic, T-shaped", "fr1"],
    ["boardScrews", "Board screws: four", "steel"],
    ["solder", "Solder joints: one on every lead", "solder"],
    ["subBoard", "Battery board: copper side out, over the speaker magnet", "fr1"],
    ["subScrews", "Battery board screws: two, one into the magnet yoke", "brass"],
    ["pads", "Contact pads: tinned lands for the two lugs", "solder"],
    ["gang", "Tuning capacitor: two gangs in a moulded grey case", "plastic"],
    ["gangVanes", "Capacitor vanes: fixed and moving plates", "aluminium"],
    ["scale", "Scale disc: 49 mm, numbered 1 to 7", "plastic"],
    ["drum", "Cord drum: behind the scale disc, with its spring", "plastic"],
    ["tuneWheel", "Tuning wheel: marked Sender, on the top edge", "plastic"],
    ["rod", "Ferrite rod: 8 by 140 mm, the aerial", "ferrite"],
    ["rodCoils", "Aerial coils: medium, short and long wave", "copper"],
    ["rodHolders", "Rod holders: two nylon clips", "nylon"],
    ["ifCans", "IF cans: three aluminium screens, the third double", "aluminium"],
    ["ifCores", "IF cores: ferrite pots and screw cores", "ferrite"],
    ["oscCoils", "Oscillator coils: one for medium and long, one for short wave", "plastic"],
    ["windings", "Windings: copper in the coils and transformers", "copper"],
    ["trimmers", "Trimmers: ceramic discs with brass screws", "ceramic"],
    ["transformers", "Transformers: driver and output, iron cores", "steel"],
    ["transistors", "Transistors: OC 170, two OC 45, two OC 602 and the output pair", "glass"],
    ["diodes", "Diodes: two OA 70 in glass", "glass"],
    ["resistors", "Resistors: carbon, most of them standing", "ceramic"],
    ["capacitors", "Ceramic capacitors: tubes", "ceramic"],
    ["electrolytics", "Electrolytic capacitors: aluminium cans", "aluminium"],
    ["leads", "Component leads: tinned copper wire", "copper"],
    ["volume", "Volume control: 10 kΩ with the on-off switch", "steel"],
    ["volumeWheel", "Volume wheel: on the top edge", "plastic"],
    ["bandSwitch", "Waveband switch: slide with 18 contacts", "fr1"],
    ["switchTags", "Switch tags: brass", "brass"],
    ["bandKnob", "Waveband knob: MW, KW, LW", "plastic"],
    ["earSocket", "Earphone socket: two pins", "fr1"],
    ["aerialLeads", "Aerial leads: fine wires from the rod coils to the switch", "copper"],
    ["cord", "Dial cord: from the tuning wheel round the drum", "nylon"],
  ]],
  ["radioFront", "Radio front and loudspeaker", [-112, -112, 0], [0, -112, 0], [
    ["front", "Radio front shell: polystyrene, 131 holes for the speaker", "plastic"],
    ["lens", "Scale window: clear plastic with a red hairline", "polycarbonate"],
    ["basket", "Loudspeaker basket: 7 cm, a pressed steel dish with four windows", "steel"],
    ["cone", "Loudspeaker cone: paper", "paper"],
    ["voiceCoil", "Voice coil: 10 Ω", "copper"],
    ["yoke", "Magnet yoke: steel, through a window in the board", "steel"],
    ["magnet", "Speaker magnet: an alloy slug", "steel"],
    ["pickupJack", "Pickup socket: plugging in switches from radio to record", "brass"],
    ["radioLeads", "Hookup wires: loudspeaker, socket and battery board", "copper"],
  ]],
  ["platter", "Turntable", [-104, -124, 0], [0, -124, 0], [
    ["platter", "Turntable: cast aluminium, the size of a record label", "aluminium"],
    ["lining", "Friction lining: rubber ring on the lower rim", "rubber"],
    ["ring", "Record ring: elastic ring with a sharp edge", "rubber"],
    ["balls", "Catch balls: four, each on a spring", "steel"],
    ["bush", "Bearing sleeve: pressed into the hub", "brass"],
    ["keeper", "Keeper: bent plate that holds the turntable down", "steel"],
  ]],
  ["deck", "Record player deck", [272, -70, 0], [0, -70, 0], [
    ["deck", "Deck: the upper shell with the cup for the turntable", "plastic"],
    ["spindle", "Spindle: steel pin with a ball on top and two nuts", "steel"],
    ["keeperScrew", "Keeper screw: from below, through a slot in the cup", "steel"],
    ["slide", "Shutter: the sliding plate with its four cams", "plastic"],
    ["knob", "Shutter knob: the grey grip on the deck", "plastic"],
    ["camSprings", "Cam springs: two leaves that steer the arm", "steel"],
    ["upperLever", "Tone arm, upper lever: sheet steel, on its sleeve", "steel"],
    ["pivot", "Arm bolt: the arm turns on it", "steel"],
    ["lowerLever", "Tone arm, lower lever: carries the head and the spring well", "steel"],
    ["armSpring", "Arm spring: sets the stylus pressure", "steel"],
    ["headPin", "Head pin and hairpin spring", "steel"],
    ["head", "Tone head: the tilting carrier with its feeler and stop", "plastic"],
    ["cartridge", "Pickup: Elac KST 11 crystal cartridge", "plastic"],
    ["stylus", "Stylus: sapphire on a steel arm", "steel"],
    ["switchBody", "Motor switch: the block that holds two leaves", "fr1"],
    ["switchLeaves", "Switch leaves: two brass springs that latch", "brass"],
    ["outlet", "Output socket: for the cord to the radio", "brass"],
    ["clock", "Clock socket: lets a timer start the record", "brass"],
    ["pickupLead", "Pickup lead: screened, along the arm to the output socket", "copper"],
  ]],
  ["motor", "Motor", [0, -40, 0], null, [
    ["motor", "Motor: screening can and bearings", "steel"],
    ["magnets", "Motor magnets: two ferrite arcs", "ferrite"],
    ["armature", "Armature: iron core, windings, commutator and shaft", "copper"],
    ["governor", "Governor: brushes and the centrifugal contact", "brass"],
    ["cradle", "Motor brackets: two angles and the lifting arm", "steel"],
    ["feeler", "Lifting screw: set against the shutter's ramp", "steel"],
    ["plate", "Bearing plate: sheet steel with two ears", "steel"],
    ["mounts", "Spring bolts: four, with eight springs", "steel"],
  ]],
  ["tub", "Record player base", [0, 0, 0], null, [
    ["tub", "Base: the lower shell", "plastic"],
    ["playerScrew", "Base screw: coin slot, into a brass insert", "nickel"],
    ["cellBox", "Cell holder: walls on the floor of the base", "plastic"],
    ["playerCans", "Baby cells: four, size C, zinc cans in paper jackets", "zinc"],
    ["playerMix", "Cell filling: manganese dioxide and carbon", "cathode"],
    ["playerRods", "Carbon rods: one in each cell, with a brass cap", "carbon"],
    ["playerContacts", "Holder contacts: springs, plates and bridges", "brass"],
    ["playerLeads", "Motor leads: cells, clock socket, switch and motor in one loop", "copper"],
  ]],
];

export function tp1({ only = null } = {}) {
  const M = new p.Model(), part = {};
  for (const [id, label, move, via, parts] of LIST) {
    const assembly = M.assembly(id, label, move, via ? { via } : {});
    for (const [key, text, material] of parts) part[key] = M.part(key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), text, material, assembly);
  }
  const made = { M, part };
  for (const [name, build] of Object.entries({ carrier, cord, radioCase, speaker, boards, tuning, aerial, coils, smallParts, controls, radioPower, radioWires, playerCase, playerPower, cup, turntable, drive, arm, shutter, contact, playerWires })) if (!only || only.includes(name)) build(made);
  return made;
}
