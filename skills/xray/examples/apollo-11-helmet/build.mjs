import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/xray-kit.mjs";
import * as p from "../../kit/parts.mjs";
import * as A from "../../kit/audit.mjs";
import { pageFile, pageScript } from "../../scripts/inline-kit.mjs";
import * as S from "./shape.mjs";
import { neck, RING, SUIT, SLOT, DOGS } from "./neck.mjs";
import { helmet, bySide } from "./helmet.mjs";
import { visors, tabAt, NECKLINE } from "./visors.mjs";
import { cap } from "./cap.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--print") ? "print" : "film";
const WIDTH = 600, HEIGHT = 520, KV = 50;

const SOURCES = [
  { label: "space1.com, radiographs of two flown Apollo headsets, assembly 16536G, the number sewn into Armstrong's own cap: every part inside both ear cups", url: "https://space1.com/Artifacts/Apollo_Artifacts/FLOWN_Headset/flown_headset.html" },
  { label: "Smithsonian radiograph of Alan Shepard's Apollo 14 suit (Mark Avino and Roland Cunningham): the neck ring's locking pins, return spring, screws and vent connector", url: "https://airandspace.si.edu/multimedia-gallery/web11568-2010hjpg" },
  { label: "Smithsonian radiograph of an Apollo Phase I bubble helmet: how the dome, port and neck ring look on film, used for tone and not for layout", url: "https://airandspace.si.edu/multimedia-gallery/4856hjpg" },
  { label: "Smithsonian, Armstrong's pressure helmet, A19730040006", url: "https://airandspace.si.edu/collection-objects/helmet-pressure-bubble-armstrong-apollo-11-flown/nasm_A19730040006" },
  { label: "Smithsonian, John Young's Apollo 10 pressure helmet, A19731287001, the same type as Armstrong's: six turntable views solved together for the shape of the bubble", url: "https://airandspace.si.edu/collection-objects/helmet-pressure-bubble-young-apollo-10/nasm_A19731287001" },
  { label: "Smithsonian, Armstrong's lunar extravehicular visor assembly, A19730040001: five turntable views for the cover, seams, visors and shades", url: "https://airandspace.si.edu/collection-objects/visor-extravehicular-apollo-a7-l-apollo-11-armstrong-flown/nasm_A19730040001" },
  { label: "Smithsonian 3D, Neil Armstrong's space suit (© Smithsonian Institution): a few dozen measurements of the visor's arc, the cover and the suit ring; the curves here are our own and no scan data is included", url: "https://3d.si.edu/object/3d/armstrong-space-suit:d8c63ba6-4ebc-11ea-b77f-2e728ce88125" },
  { label: "Smithsonian, Armstrong's communications carrier, A19791774000 (CC0): cap panels, webbing, harness, booms, pigtail and connector", url: "https://airandspace.si.edu/collection-objects/headset-communications-carrier-armstrong-apollo-11/nasm_A19791774000" },
  { label: "Apollo Lunar Surface Journal, photographs of Armstrong's flown suit by Ulrich Lotzmann, Amy Young and Ron Ayrey: hinge, latch, base ring, neck ring, feed port, valsalva device, pad, vent duct and tabs", url: "https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/A11NAAFlownSuit.html" },
  { label: "NASA photograph of Armstrong walking out to the van on launch day, 16 July 1969: where his head and the ear cups sat inside the bubble", url: "https://commons.wikimedia.org/wiki/File:Neil_waves_to_well_wishers_on_the_way_out_to_the_transfer_van.jpg" },
  { label: "NASA photograph of Armstrong at the van on 3 July 1969, seen from his right: the second view that fixes the head and the boom root", url: "https://commons.wikimedia.org/wiki/File:Armstrong_(leading),_Collins,_and_Aldrin_make_their_way_to_the_transfer_van,_probably_for_a_Countdown_Demonstration_Test.jpg" },
  { label: "NASA, Apollo Operations Handbook, Extravehicular Mobility Unit, CSD-A-789: parts, materials, layers of the cover, latching sequence", url: "https://www.lpi.usra.edu/lunar/documents/NASA%20TM-X-69516.pdf" },
  { label: "David Clark Company for NASA, Apollo communications carrier final report, 1970: two microphones and six earphones a cup, amplifiers, splice block, drawings", url: "https://ntrs.nasa.gov/citations/19710001788" },
  { label: "NASA, Optical properties of the Apollo helmet and visors, 1969: bubble wall 1.78 mm on average, gold coating", url: "https://ntrs.nasa.gov/api/citations/19690013625/downloads/19690013625.pdf" },
  { label: "collectSPACE, Mounting the A7L neck ring: owners' measurements of a suit ring (27.9 mm high) and of a bubble with its ring (830 g)", url: "http://www.collectspace.com/ubb/Forum14/HTML/001947.html" },
];

const M = new p.Model(), P = {};
const def = (asm, rows) => { for (const [key, id, label, material] of rows) P[key] = M.part(id, label, material, asm); };
def(M.assembly("front", "Collar flap, latch and front arms, opened first", [0, -230, -60]), [
  ["flap", "collar-flap", "Collar flap: closes the collar from the wearer's left across to the right", "betacloth"],
  ["roll", "neck-roll", "Neck roll: two foam rolls in white twill under the visor, split at the centre", "betacloth"],
  ["arms", "front-arms", "Front arms: the red shell's base ring, lapped at the front so it springs apart to pass the bubble", "polycarbonate"],
  ["strap", "latch-strap", "Latch strap: 12 mm stainless band with two rivets and a hook at its end", "steel"],
  ["latch", "latch", "Latch: over-centre lever on a base plate with three rivets, on the wearer's right", "steel"],
  ["lanyard", "lanyard", "Lanyard: blue 4 mm braid from the lever to the flap", "nylon"],
  ["boots", "side-boots", "Side boots: black rubber over the joint between arm and shell", "rubber"],
]);
def(M.assembly("cover", "Thermal cover and collar", [0, 420, 200]), [
  ["cover", "cover", "Cover: Teflon-coated beta cloth over the crown, sides and back", "betacloth"],
  ["insulation", "cover-insulation", "Insulation: seven aluminised films and six Dacron spacers (1.2 mm in all, estimated)", "polyester"],
  ["liner", "cover-liner", "Liner: thin white cloth against the shell", "betacloth"],
  ["binding", "binding", "Binding: twill roll round the face opening", "betacloth"],
  ["seams", "cover-seams", "Seams: doubled cloth, 8 to 10 mm wide", "betacloth"],
  ["stitching", "stitching", "Stitching: coated glass thread, one or two rows to a seam", "ptfe"],
  ["collar", "collar", "Collar: cloth and insulation hanging over the neck ring, open at the front", "betacloth"],
  ["velcro", "velcro", "Velcro: patch that holds the flap", "polyester"],
  ["label", "cover-label", "Cover label: sewn inside the collar at the back", "betacloth"],
]);
def(M.assembly("shell", "Visor shell and hinges", [0, 215, 142]), [
  ["shell", "leva-shell", "Shell: red polycarbonate over crown, sides and back, with a floor that steps in to the base ring (2.8 mm wall estimated)", "polycarbonate"],
  ["pads", "rim-pads", "Rim pads: three black rubber blocks between the base ring and the bubble", "rubber"],
  ["flange", "hub-flange", "Hinge flanges: 45 mm discs with six notches, against the shell", "aluminium"],
  ["sleeve", "hub-sleeve", "Hinge sleeves: bushings the visors turn on, dished for the bolt", "aluminium"],
  ["friction", "friction-washers", "Friction washers: five cork rings a side, one pair split by a metal shim", "cork"],
  ["slip", "slip-washers", "Slip washers: five white PTFE rings a side", "ptfe"],
  ["ears", "visor-ears", "Ears: the shade, sun visor and protective visor, in that order from outside", "fibreglass"],
  ["bolt", "hub-bolts", "Hinge bolts: knurled socket heads in the sleeve's dish", "steel"],
  ["lockwire", "lock-wire", "Lock wire: twisted pair from each bolt head to the dish", "steel"],
  ["bracket", "hinge-brackets", "Hinge brackets: pear-shaped plates that carry the hinges", "aluminium"],
  ["bracketPad", "bracket-pads", "Bracket pads: 4 mm black foam rubber facing the bubble", "foam"],
  ["angle", "angle-brackets", "Angle brackets: folded plates from the hinge out to the shell; the left one is short, to clear the feed port", "aluminium"],
  ["bracketScrews", "bracket-screws", "Bracket screws: four screws and two brass eyelets a side", "steel"],
]);
def(M.assembly("visors", "Visors and side shades", [0, -270, 90]), [
  ["sun", "sun-visor", "Sun visor: 1.6 mm polysulfone; its gold is a tenth of a micron thick and does not show", "polysulfone"],
  ["sunShelf", "sun-visor-lip", "Sun visor lip: white fibreglass under the lower edge, with a wide tab in front", "fibreglass"],
  ["protective", "protective-visor", "Protective visor: 1.7 mm clear polycarbonate between the gold visor and the bubble", "polycarbonate"],
  ["stiffener", "stiffener", "Protective visor lip: fibreglass, with a tab each side", "fibreglass"],
  ["border", "visor-border", "Black border: enamel along the protective visor's lower edge", "plastic"],
  ["seal", "light-seal", "Light seal: black strip between the two lips", "silicone"],
  ["shades", "side-shades", "Side shades: two fibreglass quarter panels, stowed back under the shell (how far back is estimated)", "fibreglass"],
  ["shadeTabs", "shade-tabs", "Shade tabs: finger tabs that stand out past the binding", "fibreglass"],
]);
def(M.assembly("helmet", "Pressure helmet", [0, 0, 0]), [
  ["bubble", "bubble", "Pressure bubble: one piece of 2 mm polycarbonate, 324 mm deep and 257 mm wide", "polycarbonate"],
  ["foot", "bubble-foot", "Bubble foot: thickened base, bonded into the ring", "polycarbonate"],
  ["bead", "sealant-bead", "Sealant bead: white silicone round the foot", "silicone"],
  ["ring", "helmet-ring", "Helmet ring: red aluminium, grooved for the locking pins, with the vent slot at the back left", "aluminium"],
  ["portSeals", "feed-gaskets", "Feed port gaskets: silicone outside and inside the wall, and the orange lip seal", "silicone"],
  ["portOuter", "feed-port", "Feed port: outer body with three bayonet slots and the drink probe's cone", "aluminium"],
  ["portPlate", "feed-plate", "Feed port plate: steel ring under the screws (0.8 mm thickness estimated)", "steel"],
  ["portInner", "feed-dome", "Feed port dome: blue inner cover, 30 mm across", "aluminium"],
  ["portValve", "feed-valve", "Feed port flap: sprung door that closes behind the probe", "steel"],
  ["portScrews", "feed-screws", "Feed port screws: six slotted screws and three locating pins", "steel"],
  ["capBody", "port-cap", "Feed port cover: 48 mm, with three ribbed finger grips and a plug for the hole", "aluminium"],
  ["capPins", "cap-pins", "Cover pins: three steel pins for the bayonet", "steel"],
  ["capDisc", "cap-velcro", "Cover disc: Velcro pile", "polyester"],
  ["valsalva", "valsalva", "Valsalva slide: curved aluminium rail on the ring, 39 degrees left of centre", "aluminium"],
  ["lobes", "nose-block", "Nose block: two silicone lobes he pressed his nose against to clear his ears", "silicone"],
  ["valsalvaScrews", "valsalva-screws", "Valsalva screws: four, slotted", "steel"],
  ["release", "valsalva-release", "Valsalva release: ribbed red button", "aluminium"],
  ["duct", "vent-duct", "Vent duct: pressed blue horseshoe glued to the bubble; carries oxygen from the ring up over the head", "aluminium"],
  ["glue", "duct-glue", "Duct glue: silicone bead round the window and the right foot", "silicone"],
  ["tabs", "vent-tabs", "Vent tabs: 13 riveted spacers that hold the slot open where oxygen leaves", "aluminium"],
  ["inlet", "duct-inlet", "Duct inlet: funnel over the vent slot (its walls estimated)", "aluminium"],
  ["foam", "vent-foam", "Pad foam: polyurethane behind the head", "foam"],
  ["padCloth", "pad-cloth", "Pad cover: white beta cloth folded over a thin rim", "betacloth"],
  ["padThread", "pad-thread", "Pad stitching: a tall arched panel and a row along the edge", "polyester"],
]);
def(M.assembly("carrier", "Communications carrier", [0, -56, -330]), [
  ["capSides", "cap-sides", "Cap sides: brown nylon with a pocket over each ear cup", "nylon"],
  ["capCentre", "cap-centre", "Cap centre: cream mesh from forehead to nape", "polyester"],
  ["bands", "cap-bands", "Cross bands: three of 16 mm brown webbing", "polyester"],
  ["capSeams", "cap-seams", "Cap seams: bound edges and their thread", "nylon"],
  ["zips", "zips", "Zips: one behind each ear cup, coil teeth and a brass slider", "brass"],
  ["earcups", "earcups", "Ear cups: silicone, hollowed for the ear, with a port at the bottom of the hollow", "silicone"],
  ["earphones", "earphones", "Earphones: six 8 mm drivers in each cup, in two rows either side of a sound channel", "steel"],
  ["mics", "microphones", "Microphones: two in each cup, at the root of the boom", "steel"],
  ["amps", "amplifiers", "Amplifiers: transformer, capacitors, transistors and terminal strip in each cup", "copper"],
  ["roots", "boom-roots", "Boom roots: silicone blocks with a sound passage to each microphone", "silicone"],
  ["booms", "booms", "Booms: hollow tubes that carry sound, with a wire inside that holds the bend", "nylon"],
  ["tips", "boom-tips", "Boom tips: metal caps with 19 holes, in Velcro sleeves", "aluminium"],
  ["splice", "splice-block", "Splice block: metal-walled box in the right cup where every wire meets", "aluminium"],
  ["resistors", "resistors", "Resistors: bridging resistors and the 8 dB attenuator", "plastic"],
  ["boot", "strain-relief", "Strain relief: steel cable loop in a black rubber boot", "rubber"],
  ["wiring", "carrier-wiring", "Carrier wiring: eight shielded cables in the right cup, three across the nape to the left, 14 wires down", "copper"],
  ["harness", "nape-harness", "Nape harness: brown cloth sleeve with the three cables to the left cup", "nylon"],
  ["pigtail", "pigtail", "Pigtail: brown cloth sleeve down to the connector", "nylon"],
  ["connector", "connector", "Connector: 21 contacts in two rows, aluminium shell; it mates with the suit's harness", "aluminium"],
  ["chin", "chin-strap", "Chin strap: twin cords, padded cup, two snaps and a cam buckle", "steel"],
]);
def(M.assembly("suit-ring", "Suit locking ring", [0, 0, -62]), [
  ["locking", "locking-ring", "Locking ring: red aluminium, turns to draw the pins (its slots estimated)", "aluminium"],
  ["housing", "suit-ring", "Suit ring: blue aluminium, the fixed half of the joint", "aluminium"],
  ["latches", "locking-pins", "Locking pins: eight steel pins, 45 degrees apart, with bevelled tips", "steel"],
  ["returnSpring", "return-spring", "Return spring: 46 turns at the right rear, held by two screws", "steel"],
  ["lockBlock", "lock-block", "Lock block: stands on the front of the ring, with a stop beside it", "aluminium"],
  ["lock", "lock", "Lock: gold ribbed button, its spring and catch (inside estimated)", "steel"],
  ["neckSeal", "neck-seal", "Neck seal: silicone lip the helmet presses into", "silicone"],
  ["vent", "vent-connector", "Vent connector: block with a kidney-shaped port, four screws and a flat tube", "aluminium"],
  ["gasket", "vent-gasket", "Vent gasket: double silicone lip round the port", "silicone"],
  ["bladder", "bladder-edge", "Bladder edge: the suit's rubber layer, clamped to the ring", "rubber"],
  ["clamp", "clamp", "Clamp: stainless band with its screw", "steel"],
]);

const add = (q, into) => { if (!into) throw new Error(`a ${q.kind} has no part`); M.add(q, into); }, many = (list, into) => { for (const q of list) add(q, into); }, tools = { add, many, P };
neck(tools);
const { portOn, seat, faceAt, tab, crest, capRim } = helmet(tools);
visors(tools);
const { frames } = cap(tools);

const at = (fn, az, el, c = S.CENTRE) => S.at(fn, S.dirOf(az, el), c), lug = (side, q, w = 0) => frames[side].at(q, w);
for (const [name, v] of Object.entries({
  "bubble.front": at(S.bubble, 0, 0), "bubble.back": at(S.bubble, 180, 2), "bubble.top": at(S.bubble, 0, 90), "bubble.brow": at(S.bubble, 0, 30),
  "visor.nose": at(S.sunVisor, 0, 0, S.ARC), "visor.top": at(S.sunVisor, 0, 90, S.ARC), "protective.nose": at(S.visor, 0, 0, S.ARC),
  "cover.back": S.at(S.cover, S.dirOf(180, 5), S.HOOD), "cover.top": S.at(S.cover, S.dirOf(0, 90), S.HOOD), hinge: [S.HINGE.x, S.HINGE.y, S.HINGE.z],
  "port.face": S.PORT.face, "port.wall": seat, "valsalva.slide": S.polar(114.4, 38.8, -5), "ear.right": lug("right", [445, 270]), "ear.left": lug("left", [219, 273]),
  "root.right": lug("right", [212, 271]), "root.left": lug("left", [449, 294]), "boom.right": frames.right.tip, "boom.left": frames.left.tip, crown: at(S.head, 0, 90),
  "bore.a": [SUIT.bore, 0, 0], "bore.b": [-SUIT.bore, 0, 0], "skirt.a": [RING.lip, 0, -12], "skirt.b": [-RING.lip, 0, -12], "open.a": [RING.open, 0, -16], "open.b": [-RING.open, 0, -16],
  "pin.front": S.polar(128.9, DOGS[0], -6.4), "pin.rear": S.polar(128.9, DOGS[4], -6.4), "pad.edge": [0, S.padEdge(94), 94], "pad.nest": [0, faceAt(0, 102), 102], "pad.panel": [40, faceAt(40, 105), 105], "tab.crown": tab(0), "tab.wide": tab(4), "duct.crest": crest, "cap.a": capRim[0], "cap.b": capRim[1], "hood.edge": [0, -S.openAt(299), 299],
  "skirt.low": [0, S.CENTRE[1], RING.foot], "ring.top": [0, 0, 0], "ring.low": [0, 0, -SUIT.height], "slot.a": S.polar(SLOT.r, SLOT.az - SLOT.half, 0), "slot.b": S.polar(SLOT.r, SLOT.az + SLOT.half, 0), "visor.low": [0, -168, S.line(S.SUNLOW, -168)], "tab.right": tabAt(-103), "tab.left": tabAt(81.5),
  "can.a": lug("right", [427.5, 88.5]), "can.b": lug("right", [474.5, 167]), "mic.a": lug("right", [292, 245.5]), "mic.b": lug("right", [293, 295.2]),
})) M.mark(name, v);

const prims = M.prims, views = ["profile", "elevation"], NAMES = { profile: "left side", elevation: "front" };
const EXPLODE = M.explode(["cover", "visors", "shell", "carrier", "suit-ring", "front", "helmet"], { stagger: 0.035 }, { yaw: -0.5, pitch: 0.2 });
const reach = (d) => {
  let r = 0;
  const out = (fn, c, by) => { let lo = 20, hi = 300; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (S.depthIn(fn, S.plus(S.CENTRE, d, m), c) > by) hi = m; else lo = m; } return lo; };
  const c = out(S.cover, S.HOOD, 1), v = out(S.sunVisor, S.ARC, 3), n = out(S.collar, S.LOW, 1 + 7.5 * S.smooth((Math.abs(S.azOf(d)) - 34) / 10) * S.smooth((76 - Math.abs(S.azOf(d))) / 10)), on = (t) => S.plus(S.CENTRE, d, t);
  const hem = on(c)[1] > 150 ? 22 : Math.min(33, S.line(NECKLINE, on(c)[1]));
  if (-on(c)[1] < S.openAt(Math.max(30, on(c)[2])) + 9) r = Math.max(r, on(c)[2] > hem ? c : (hem - S.CENTRE[2]) / d[2]);
  if (-on(v)[1] > 0 && on(v)[2] > S.line(S.SUNLOW, on(v)[1]) - 13) r = Math.max(r, v);
  if (on(n)[2] < 30) r = Math.max(r, on(n)[2] > LOWEST ? n : (LOWEST - S.CENTRE[2]) / d[2]);
  return Math.max(r, S.layer(6)(d));
};
const LOWEST = -33.5, envelope = () => [{ ...p.shell({ radial: { ...p.radial(S.CENTRE, reach, 160), fillet: 0.2 }, front: bySide([[-300, LOWEST + 2], [300, LOWEST + 2], [300, 400], [-300, 400]]) }, 0.3, "plastic"), part: "envelope", label: "envelope" }];
const HANDED = [
  { view: "profile", what: "the visor", a: [0, -170, 120], b: [0, 205, 140], side: "left", near: { what: "the feed port on the wearer's left", at: portOn(10), than: lug("right", [340, 380]), behind: "the splice block in the right ear cup" }, source: "Smithsonian photograph SI-2006-11303 of his pressure helmet and turntable view 03 of his visor assembly: seen from the wearer's left the face points left, with the feed port on this side" },
  { view: "elevation", what: "the feed port", a: portOn(10), b: lug("right", [340, 380]), side: "right", near: { what: "the gold visor", at: [0, -170, 120], than: [0, 205, 140], behind: "the back of the cover" }, source: "Smithsonian photograph SI-2006-11303: facing the helmet, the blue feed port is on the viewer's right; the CC0 views of his cap show the pigtail on the right ear cup, the viewer's left" },
];
const MECHANICS = { chains: [
  { name: "sun visor hinge", parts: ["sun-visor", "visor-ears", "slip-washers", "friction-washers", "slip-washers"] },
  { name: "protective visor hinge", parts: ["protective-visor", "visor-ears", "slip-washers", "friction-washers", "hinge-brackets"] },
  { name: "side shades hinge", parts: ["side-shades", "visor-ears", "hub-sleeve"] },
  { name: "hinge stack", parts: ["hinge-brackets", "friction-washers", "slip-washers", "visor-ears", "slip-washers", "friction-washers", "hub-flange", "leva-shell"] },
  { name: "hinge bolt", parts: ["lock-wire", "hub-bolts", "hub-sleeve", "hinge-brackets"] },
  { name: "hinge to shell", parts: ["hinge-brackets", "bracket-screws", "angle-brackets", "bracket-screws", "leva-shell"] },
  { name: "visor shell on the helmet", parts: ["leva-shell", "rim-pads", "bubble"] },
  { name: "latch", parts: ["front-arms", "latch-strap", "latch", "lanyard", "collar-flap"] },
  { name: "cover on the shell", parts: ["cover", "cover-insulation", "cover-liner", "leva-shell"] },
  { name: "feed port cover", parts: ["cap-velcro", "port-cap", "cap-pins", "feed-port"] },
  { name: "feed port", parts: ["feed-plate", "feed-port", "feed-gaskets", "bubble", "feed-gaskets", "feed-dome", "feed-valve"] },
  { name: "neck joint", parts: ["bubble", "bubble-foot", "helmet-ring", "suit-ring"] },
  { name: "locking pins", parts: ["locking-ring", "locking-pins", "suit-ring"] },
  { name: "neck seal", parts: ["helmet-ring", "neck-seal", "suit-ring"] },
  { name: "return spring", parts: ["locking-ring", "return-spring", "suit-ring"] },
  { name: "lock", parts: ["lock-block", "locking-ring"] },
  { name: "vent flow", parts: ["vent-connector", "vent-gasket", "helmet-ring", "duct-inlet", "vent-duct", "vent-tabs", "bubble"] },
  { name: "vent pad", parts: ["bubble", "vent-tabs", "vent-duct", "pad-cloth", "vent-foam"] },
  { name: "cap", parts: ["cap-centre", "cap-sides", "earcups"] },
  { name: "valsalva device", parts: ["helmet-ring", "valsalva", "nose-block"] },
  { name: "microphone boom", parts: ["boom-tips", "booms", "boom-roots", "microphones"] },
  { name: "headset wiring", parts: ["connector", "pigtail", "strain-relief", "splice-block"] },
] };
const OUTSIDE = ["collar", "cover-label", "binding", "shade-tabs", "sun-visor-lip", "stiffener", "light-seal", "visor-border", "cover-seams", "stitching", "collar-flap", "velcro", "lock", "lock-block", "connector", "pigtail", "carrier-wiring", "port-cap", "cap-velcro", "latch", "latch-strap", "neck-roll", "lanyard", "clamp", "vent-connector", "chin-strap"];
const SEATED = [["pad-cloth", "vent-foam"], ["binding", "cover"], ["binding", "cover-insulation"], ["binding", "cover-liner"], ["binding", "leva-shell"], ["light-seal", "sun-visor-lip"], ["cover-seams", "binding"], ["cover-seams", "collar"], ["velcro", "collar"], ["velcro", "collar-flap"], ["lanyard", "velcro"], ["lanyard", "latch"], ["carrier-wiring", "earcups"], ["carrier-wiring", "splice-block"], ["carrier-wiring", "amplifiers"], ["carrier-wiring", "microphones"], ["carrier-wiring", "connector"], ["carrier-wiring", "strain-relief"], ["resistors", "splice-block"], ["strain-relief", "splice-block"], ["strain-relief", "earcups"], ["valsalva-screws", "nose-block"], ["valsalva-release", "nose-block"], ["valsalva", "nose-block"], ["duct-glue", "bubble"], ["duct-glue", "vent-duct"], ["duct-glue", "pad-cloth"], ["feed-gaskets", "bubble"], ["booms", "boom-roots"], ["carrier-wiring", "pigtail"], ["carrier-wiring", "nape-harness"], ["strain-relief", "pigtail"], ["valsalva", "valsalva-release"], ["shade-tabs", "binding"], ["side-shades", "binding"], ["chin-strap", "earcups"], ["chin-strap", "cap-sides"], ["shade-tabs", "side-shades"], ["latch-strap", "latch"], ["earcups", "cap-sides"]];
const DETAIL_REASON = "seen from the side the face is only the bubble and two visors, and a shell the ray crosses twice is counted once, so six counted parts are about a dozen walls";
const TUNE = { sharpen: 0.3, even: 0.35 }, ALLOW = { "hub-bolts": ["profile"], "feed-plate": ["elevation"], "hinge-brackets": ["elevation"], "cap-velcro": ["profile"], "pad-thread": true, stitching: true, "cover-label": true, "cap-bands": true, "cap-seams": true, "visor-border": true };
const QUICK = process.argv.some((a) => a.startsWith("--only="));
const read = (name) => (existsSync(join(HERE, name)) ? JSON.parse(readFileSync(join(HERE, name), "utf8")) : null), LEDGER = read("ledger.json"), OUTLINE = read("outline.json");
if (process.argv.includes("--audit")) A.auditOrExit(prims, {
  shows: [{ what: "the ear cups of the headset", part: "earcups", of: ["earcups", "earphones", "microphones", "amplifiers"], view: "profile" }, { what: "the neck ring", part: "helmet-ring", of: ["helmet-ring", "locking-ring", "suit-ring"], view: "profile" }],
  judged: JSON.parse(readFileSync(join(HERE, "judged.json"), "utf8")),
  view: views, kv: KV, sources: SOURCES, envelope: envelope(), handed: HANDED, mechanics: MECHANICS, wiring: { min: 20, to: ["connector", "earphones", "amplifiers", "splice-block"] },
  outside: OUTSIDE, ground: [], housings: [], explode: EXPLODE, solidScale: { cell: 5, hullStep: 3.5 }, parts: M.parts, marks: M.marks, ledger: LEDGER, size: [356, 400, 405],
  cell: 5, countShells: true, coverage: QUICK ? false : undefined, maxEmpty: 0.1, detail: QUICK ? false : { cell: 5, profile: { cell: 5, minMedian: 6, maxPlain: 0.15, reason: DETAIL_REASON }, elevation: { cell: 5, minMedian: 8, maxPlain: 0.15 }, views: ["elevation"] },
  tone: { views, even: TUNE.even, emptiest: 0.055, reason: "on the Smithsonian's plate of a bubble helmet the plain dome reads 0.05 to 0.08; the emptiest patch here is the same two walls beside the feed port, and the cloth collar that hangs below the rings is left out of the count" },
  mass: { groups: [{ name: "bubble with its neck ring, as one owner weighed it", parts: ["bubble", "bubble-foot", "sealant-bead", "helmet-ring"], grams: 830 }], within: 0.15 },
  allow: ALLOW, seated: SEATED, free: ["side-shades", "shade-tabs"], freeBecause: "the two shades turn on hinges that stay with the shell", silhouette: OUTLINE,
  soft: { parts: ["cover", "cover-insulation", "cover-liner", "cover-seams", "stitching", "collar", "binding", "velcro", "cover-label", "collar-flap", "neck-roll", "lanyard", "side-boots", "vent-foam", "pad-cloth", "pad-thread", "nose-block", "cap-centre", "cap-sides", "cap-bands", "cap-seams", "nape-harness", "carrier-wiring", "pigtail", "booms", "boom-tips", "leva-shell", "front-arms", "locking-pins"], reason: "sewn cloth, cord, rubber, foam and the microphone booms are pushed aside by hand; the red shell and its arms are 3 mm plastic, open at the front, that spring apart to pass the bubble; the eight pins draw back when the ring is turned" },
});

const fits = k.fitViews(prims.filter((q) => ["cover", "collar", "collar-flap", "sun-visor", "connector", "binding"].includes(q.part)), views, WIDTH, HEIGHT, 22);
const initial = k.render(prims, { view: views[0], kv: KV, fit: fits[views[0]] });
const label = "An X-ray of Neil Armstrong's Apollo 11 helmet seen from his left, facing left: the gold visor, the clear visor and the pressure bubble as three thin arcs, the hinges with their stacked washers, the feed port with its screws, the vent duct behind the head with its 13 tabs, the communications cap with the earphones, microphones and amplifiers inside its ear cups, and the neck ring with its locking pins and return spring.";
const svg = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: initial.body, defs: initial.defs });
const live = `
const PRIMS = ${k.packPrims(prims, { digits: 2 })};
const FITS = ${JSON.stringify(fits)};
const LEGEND = ${JSON.stringify(M.parts)};
const EXPLODE = ${JSON.stringify(EXPLODE)};
mountXray({ stage: document.querySelector(".xr-stage"), prims: PRIMS, views: ${JSON.stringify(views)}, viewNames: ${JSON.stringify(NAMES)}, pose: { pitch: 0.1 }, kv: ${KV}, fits: FITS, viewBox: [${WIDTH}, ${HEIGHT}], parts: LEGEND, explode: EXPLODE, tune: ${JSON.stringify(TUNE)} });
`;
const body = k.plateHtml({
  fig: "Fig 13",
  title: "Armstrong's Apollo 11 helmet",
  hint: "Tap to take apart · drag to turn · ← → kV",
  readout: `${KV} kV · ${EXPLODE.assemblies.length} assemblies · ${M.parts.length} parts`,
  legend: M.legend((m) => k.MATERIALS[m]?.label ?? m),
  assemblies: EXPLODE.assemblies,
  riso: { paper: "cream", parts: ["earcups", "earphones", "microphones", "amplifiers", "boom-roots", "booms", "boom-tips", "splice-block", "resistors", "strain-relief", "carrier-wiring", "nape-harness", "pigtail", "connector"] },
  caption: "Neil Armstrong's Apollo 11 helmet as he wore it on the Moon: the pressure bubble, the visor assembly over it, the communications cap inside, and the suit's half of the neck ring. It is seen from his left, tipped six degrees toward you so the ring opens. The ear cups were traced from radiographs of two flown headsets with the same assembly number as his. The neck ring's pins, spring and vent connector come from a radiograph of Alan Shepard's suit, turned to the place they have on Armstrong's own ring. The bubble was measured from six views of John Young's helmet, the same type, solved together from marks they share, and its outline agrees to half a millimetre or better on average and 2.3 mm at worst. The pad behind his head, its air duct, the tabs and the feed port's place come from five photographs of Armstrong's own helmet and are good to about 4 mm. The visor assembly was measured from five views of his own. Its outline agrees to 1.6 mm or better on average and 5 at worst, because the cover is loose cloth. The collar hangs differently every time. His is the early pattern, with two visors, two side shades and no centre eyeshade. The microphones are in the ear cups: the booms are tubes that carry the voice to them. Estimated, because no picture shows them: how thick the red shell and the insulation are, the gap between the two visors, the inside of the lock, the slots that move the pins, the walls of the duct's inlet, how deep each part lies inside the ear cups, and the foam inside the pad. Tap to take it apart.",
  sources: SOURCES,
  body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="X-ray of Neil Armstrong's Apollo 11 helmet: tap to take it apart, drag to turn it, arrow keys change the tube voltage, V flips between the left side and front views" aria-valuemin="25" aria-valuemax="90" aria-valuenow="${KV}" aria-valuetext="left side view at ${KV} kV"><canvas class="xr-canvas"></canvas>${svg}</div>`,
  controls: k.controlsHtml({ kv: KV, min: 25, max: 90, views, apart: true }).replace(">profile<", ">left side<").replace(">elevation<", ">front<"),
});
const file = theme === "print" ? "apollo-11-helmet-print.html" : "apollo-11-helmet.html";
writeFileSync(pageFile(HERE, file), k.pageHtml({ title: "Armstrong's Apollo 11 helmet, X-ray", theme, body, script: pageScript() + live }));
console.log("wrote", file, `· ${prims.length} primitives · ${M.parts.length} parts · ${EXPLODE.assemblies.length} assemblies · ${SOURCES.length} sources`);
export { M };
