import { readFileSync } from "node:fs";
import { join } from "node:path";
import kit from "@/content/kit.json";
import gallery from "@/content/gallery.json";

export type Part = { id: string; name: string; detail: string; material: string; assembly: string | null };
export type Figure = {
  slug: string;
  title: string;
  caption: string;
  sources: { label: string; url?: string; note?: string }[];
  assemblies: { id: string; label: string }[];
  parts: Part[];
  views: string[];
  kv: number;
  energy: { unit: string; ref: number; min: number; max: number } | null;
  viewBox: [number, number];
  pieces: number;
  ledger: number;
  riso: { paper: keyof typeof kit.papers; parts: string[] } | null;
};
export type Entry = { slug: string; title: string; size: string; blurb: string; views: Record<string, string> };

export const ENTRIES: Entry[] = [
  { slug: "cherry-mx-brown", title: "Cherry MX Brown", size: "20 mm", blurb: "One keyboard switch under its keycap: the spring round its tube, and the folded leaf that makes the bump you feel. Traced from Cherry’s drawings and photographs of opened ones.", views: { right: "End", side: "Side", above: "Top" } },
  { slug: "omega-speedmaster", title: "Omega Speedmaster", size: "42 mm", blurb: "The hand-wound Moonwatch, seen through its dial. Every wheel and lever of the calibre 1861 is traced from Omega’s own technical guide and photographs of an open one.", views: { above: "Dial", below: "Back" } },
  { slug: "mx-master-3s", title: "Logitech MX Master 3S", size: "125 mm", blurb: "A steel scroll wheel braked by a magnet, 40 screws and about 100 plastic ribs, measured in a CT scan of its twin, the MX Master 3.", views: { above: "Top", back: "Back", right: "Right" } },
  { slug: "mac-mini", title: "Mac mini", size: "127 mm", blurb: "Apple’s M4 desktop from above: a whole power supply under the lid, then the logic board, and a fan with 67 blades at the bottom. Placed from a CT scan of a real one.", views: { above: "Top", side: "Front" } },
  { slug: "fujifilm-x-t5", title: "Fujifilm X-T5", size: "130 mm", blurb: "A camera packed to the walls, behind a 35 mm lens whose glass stops X-rays almost as well as metal. Held to a real X-ray of one.", views: { above: "Top", rear: "Back" } },
  { slug: "sony-walkman-tps-l2", title: "Sony Walkman TPS-L2", size: "134 mm", blurb: "The first Walkman, 1979, with a tape loaded. Its motor, belts and gears were measured on teardown photographs, its 290 solder joints read off Sony’s own wiring diagrams.", views: { side: "Front", right: "Right" } },
  { slug: "iphone-17-pro", title: "iPhone 17 Pro", size: "150 mm", blurb: "Three cameras, a stacked logic board and a metal-cased battery, traced from a CT scan of a real one.", views: { bottom: "Back", top: "Front", edge: "Edge" } },
  { slug: "galaxy-z-fold5", title: "Galaxy Z Fold5", size: "155 mm", blurb: "Two phones joined by three hinge units of rails, cams and springs. Unfolded, seen from behind, and traced from a CT scan of a real one.", views: { above: "Back" } },
  { slug: "toy-rc-car", title: "Toy RC car", size: "190 mm", blurb: "A cheap remote-control Corvette: two motors, three AA cells, one small board and every wire between them. Measured on photographs of one taken apart.", views: { above: "Top", side: "Side" } },
  { slug: "braun-tp1", title: "Braun TP 1", size: "235 mm", blurb: "Dieter Rams’s pocket radio and record player of 1959 in their aluminium carrier. The radio follows Braun’s own board plan, the player its patent: a turntable the size of a record’s label, driven on its rim from below.", views: { side: "Front", right: "Edge" } },
  { slug: "dyson-supersonic", title: "Dyson Supersonic", size: "245 mm", blurb: "A hair dryer with its motor in the handle, so the head is mostly heater and moving air. Placed from a CT scan of a real one.", views: { side: "Side", front: "Nozzle" } },
  { slug: "nvidia-rtx-5090", title: "NVIDIA RTX 5090", size: "304 mm", blurb: "The Founders Edition card: two fans, ten pressed heat pipes and a vapour chamber with 81 posts, over a very small board. Traced from a real CT scan of one.", views: { above: "Fans", side: "Edge" } },
  { slug: "macintosh-plus", title: "Macintosh Plus", size: "344 mm", blurb: "Apple’s computer of 1986 with a disk in its drive: a picture tube with its coil and electron gun, two circuit boards, and every cable between them. Measured on photographs of real ones.", views: { front: "Front", side: "Side", rear: "Back" } },
  { slug: "apollo-11-helmet", title: "Apollo 11 helmet", size: "405 mm", blurb: "Neil Armstrong’s helmet from the Moon: a clear pressure bubble, two visors over it, and the headset with its microphones in the ear cups, traced from X-rays of two flown ones.", views: { profile: "Left", elevation: "Front" } },
  { slug: "rolls-royce-trent-970", title: "Rolls-Royce Trent 970", size: "8.4 m", blurb: "One of the four engines on an A380, with 431 m of pipe and wire round it. Shot at 6 million volts, because nothing weaker gets through.", views: { side: "Side", above: "Top", intake: "Intake" } },
];

export const KIT = { ...kit, models: gallery.version };

export function figure(slug: string): Figure {
  return JSON.parse(readFileSync(join(process.cwd(), "content", `${slug}.json`), "utf8"));
}

export const paperOf = (data: Figure) => ({ ["--paper" as string]: kit.papers[data.riso?.paper ?? "cream"] });

export function entryOf(slug: string): Entry {
  const entry = ENTRIES.find((e) => e.slug === slug);
  if (!entry) throw new Error(`no object ${slug}`);
  return entry;
}

export function neighbours(slug: string) {
  const i = ENTRIES.findIndex((e) => e.slug === slug);
  return { smaller: ENTRIES[i - 1] ?? null, larger: ENTRIES[i + 1] ?? null };
}

export const tidy = (text: string) => text.replace(/(\w)'(\w|\s)/g, "$1’$2").replace(/"([^"]+)"/g, "“$1”");
