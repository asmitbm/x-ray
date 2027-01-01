# Craft

What makes a picture read as an exposure of a real thing and not a see-through drawing. Each rule was learned on a figure that went wrong, or one that finally went right.

## Contents
1. What the good ones share
2. What sank the bad ones
3. The ghost shell
4. Parts vocabulary, with recipes
5. Composition and views
6. Themes
7. Exposure

## 1. What the good ones share

1. **You can name it.** Straight away it is a mouse, a hair dryer, a phone. Its silhouette is the ghost of its housing and its skeleton is the metal inside, exactly where the real metal is.
2. **Many true parts.** A good figure has 15–25 named parts in 150–350 primitives; a hero object has more. Every part is one the real thing has, at its real size and material. The eye finds threads on screws, pins on chips, cores in cables, turns in coils, layers in cells.
3. **Density from physics.** Every tone is `1 − exp(−μ·t)`: nothing is "a bit grey because it looks right". A tube has two rails, a rod a bright axis, a lens a bright centre, a shell a rim.
4. **Calm.** Monochrome ink on film, faint grain, a 0.2 px focus. One accent, only on the part under the pointer.
5. **Truth.** The legend's sizes and counts are the model's; the readout's kV is the beam's; the caption's claims are things the picture shows.

## 2. What sank the bad ones

Each of these sent a figure back:

- **Outlined parts.** A stroked silhouette around a chip, a board or the housing. A radiograph has no edges; a rim appears only where a wall runs along the beam. Model the thickness instead.
- **Flat grey boxes.** A motor as one rectangle, a cable as one stroke, a cell as one slab. Use `motor`, `cable`, `battery`: a can with rails, a rotor core, windings and brushes; a jacket with cores inside; a pouch with electrode layers and tabs.
- **A solid grey housing.** The shell's `wall` or `density` is too high, or it was drawn as a `box`. The housing is a ghost: two faces at `2 · wall` and a rim.
- **Empty regions.** A housing with three parts in it, or thirty parts floating in a void. The real thing has castings with ribs and bosses, brackets, a board full of passives, flexes, springs, clips, and a screw at every boss. Find the teardown, model the structure first, and let the coverage audit find what is still bare.
- **Floating mechanisms.** A dial's shaft with no boss, a gear beside nothing, a microphone block in the air, a motor with no bracket. Each reads as random. Every part names what it sits on.
- **Decorative texture.** Random dots or hatching to make a region look busy. Every mark is a part.
- **A cable that stops.** A cord that ends in the air, or runs off the film. Route it to a plug or a connector shell inside the frame.
- **Parts in the wrong place.** A screw outside its boss, a switch not under its button, a chip off the board. The reader knows where the switch is because the button is there.
- **Colour per material.** Copper orange, steel blue. A radiograph is monochrome; the accent is for the hovered part only.
- **Heavy grain or blur.** A filter look. Keep `grain` at or under 1.5, `scatter` under 0.25 and `sharpen` under 0.6.
- **Flat where it should be a stack.** Parts all at `z = 0` because only the top view was considered. The reader drags and the figure collapses into a plane.
- **Burnt-out blobs.** A 16 mm steel plate edge-on is white with no structure. Either it really is (then excuse it in the audit after looking), or give it its holes and its true thickness.
- **A label in the picture.** No text on the film. Names go in the legend and the readout.
- **Boxes for parts.** The third iPhone build had every module in the right place and still read as goofy: rectangles where the real parts are an octagonal ultra-wide module, an L-shaped battery, a speaker in an L-shaped housing on a tilted plate, a board of guessed chips, and module walls drawn 0.35 mm thick so every can had a heavy black outline. Trace the real outline from the photograph (`roundPolygon`, `squircle`), draw cans as 0.15 mm walls, tilt what is tilted (`u`, `v`), and model the board from its photographs.
- **The wrong silhouette.** The iPhone was read as "an Android phone" with every part in the right place, because its corners were drawn as a tight superellipse (radius 11, exponent 5) that looks square. Apple's corners are continuous-curvature curves about 14 mm across (`squircle(w, h, 14, 0, 0, { n: 2.4 })`, fitted to edge points traced off the repair photograph). Trace the outline's corner off the photograph and fit it; the silhouette is the first thing a reader identifies, before any part inside.
- **A flex whose width stands on edge.** A flex segment running along the axis its width was set to collapses into an infinitely long box that saturates a square of the film. Lay flexes with `flexBoard(…, { normal: "z" })`.
- **An outline shell for a sculpted object.** A plan and a profile intersected make a box with rounded edges; a mouse, a controller or a shaver is not that. Use the real surfaces (a scan's height fields, `surface`), split by the real parting (`capTop` / `capBottom`), and cut every opening through the real wall.
- **A layer with nothing under it.** In a side view, plates and boards hovering 0.3 to 0.8 mm apart read as unconnected even when every part has some contact somewhere. Stack by construction: each layer's z0 is the z1 of what it rests on, and a boss's foot is on the material under it (the back wall, the vapour chamber), not 0.3 mm above. A real gap is named; a missing layer is sourced.
- **A cutter deeper than its host.** The beam subtracts a negative primitive along every ray, so an 8 mm slot through a 2 mm wall blanks everything else on those rays. Size cutters to the wall, stepped along cones and curves (the `cutters` gate). A cutter also subtracts every other layer it passes through, so a floor with pockets is a holed outline plate (`outline([outer, hole, ...])`), not a slab with cutters.
- **A legibility boost without saying so.** A thin plastic part (a louvred foot) is nearly invisible in a true radiograph. If it must read, raise only that part's density, name the factor as a constant with a comment, and say it in the summary.
- **A mirrored figure.** A right-handed mouse drawn left-handed, a camera with its grip on the wrong side, a caption saying "from above" over a view from below. Every part can be right and the figure still wrong. Check each rest view against the maker's picture from that side, state which side in the caption, and give the audit a `handed` fact.
- **An invented part drawn big.** A board no photograph shows, sized to fill the space. Readers who know the object see it at once ("this doesn't exist"). Trace parts off photographs; what no picture shows stays small, plausible and marked `unmeasured`.
- **A part that passes through another.** A camera flex diving into the board, a cowling on the board's top that leaves through the back, a bracket drawn as a rectangle that reaches under the board: invisible at rest, obvious when it comes apart. The `sunk` and `explode` gates catch them; fix the geometry or the order.
- **Glass as one material.** Every element of the X-T5's lens was the same faint glass, so the lens was a grey smudge. In a real radiograph the elements are among the brightest things in the picture: modern lenses are full of lanthanum, niobium and barium, and only the light crowns and flints are faint. Give each element its own glass.
- **Black holes inside a dense object.** Look along any line through a real camera and something is on it: a casting, a board, a cover. Black belongs outside the silhouette. A black patch inside means missing structure or a metal drawn as plastic; find what the teardown shows there.
- **Repeated texture louder than the parts.** Coil turns, screw threads, heat-sink fins and passives in rows draw the eye before the thing they belong to. Draw them at true thickness with their true fill; if they still dominate, the density is wrong.
- **A sculpted body with square corners.** Front, top and side outlines all matched, and the X-T5's grip was still 1 to 2 mm too square, because three straight views cannot see a corner that is rounded in between. Check two three-quarter views.

## 3. The ghost shell

```js
M.add(p.shell({
  top:  { outline: PLAN,    depth: TALL, draft: 0.5,  fillet: 4, ribs: planRibs },
  side: { outline: PROFILE, depth: WIDE, draft: 0.45, fillet: 5 },
}, WALL, "plastic"), shellPart);
```
- `outline` is the housing's silhouette in that view, in mm, smoothed through its points (Catmull-Rom; pass `smooth: false` for a polygon, `tension` to tune).
- `depth` is how far the housing extends along the beam in that view: the height for a top view, the width for a side view.
- `draft` is the share of `depth` the beam travels inside the wall at the rim: 0.55 for near-vertical walls, 0.4–0.5 for domed or drafted housings. The rim band is `wall` wide at `depth · draft`, then two softer bands at `depth · 0.1` and `depth · 0.035` out to `fillet`.
- `ribs` are the internal walls the beam sees edge-on: each `{ points, height, wall }` draws a band `wall` wide at `height` of plastic, clipped to the outline. Ribs run wall to wall or wall to boss; a rib that stops in the open reads as a floating line.
- **Two halves.** A housing is usually two shells with a seam. Model one shell per view with the full depth; the seam itself doesn't show unless there is a lip (a `tube` or an `outline` band at the parting line).
- **Castings that part.** When the object comes apart, split the housing at its real part lines (front casting, rear cover, top cover) and give each its own shell with its joining face `open`. Then pass the audit an `envelope`, one closed shell of the whole outside, so containment and coverage still have a single housing to measure. An open edge leaves a thin lip; trim it with a negative slab.
- **Buttons and the split.** A button's gap is a slit in the shell: a bleach `wire` (`density: −1.2`) along the split in the top view. Keys and buttons that are separate parts are thin `box`es or `outline`s of plastic at their real thickness.
- **Skids, feet, grommets.** Thin plastic or rubber `box`es with `r`, at `density` 1.2–1.5 for PTFE.
- **Bosses.** `standoff` tubes along the screw axis, with the screw inside.

## 4. Parts vocabulary, with recipes

`p` is `kit/parts.mjs`. Positions are `[x, y, z]` in mm; axes are `"x" | "y" | "z"` or a unit vector.

### Screws, pins, springs
```js
p.screw([x, y, z], "z", { headR: 2.4, headH: 1.5, shankR: 1.1, length: 9, pitch: 0.8, drive: "phillips" })
p.spring([x, y, z], "x", r, length, turns, wireR)
p.cyl([x, y, z], "y", 2.4, 30, "steel")                     // a hinge pin
p.sphere([x, y, z], 1.6, "steel")                           // a detent ball
```
A screw's head is a disc, its shank a rod, its thread rings of extra radius at the pitch at half density, and its drive a bleach cross, slot or hex socket. Viewed along its axis it is a bright disc with a bleached cross; across, a bolt with notches. Give every screw its boss.

### Boards
```js
p.pcb([x, y, z], [w, d], { thickness: 1.2, traces: [[[x0, y0], [x1, y1], …], …], vias: [[x, y], …], holes: [[x, y, r], …] })
p.chip([x, y, z], [w, d, h], { pins: 8, pitch: 1.27, pinLength: 1.0, sides: 2 })   // sides: 4 for a QFP
p.smd([x, y, z], [w, d, h])                                  // a ceramic body with solder ends
p.capacitor([x, y, z], "z", r, length)                       // an aluminium can with the foil roll inside
p.crystal([x, y, z], [w, d, h])                              // a steel can
p.inductor([x, y, z], "z", r, length, turns, wireR)          // ferrite drum with a copper coil
p.connector([x, y, z], [w, d, h], { pins: 4, pitch: 1.25, axis: "y" })
p.tactSwitch([x, y, z], { size: 6, height: 3.5 })
p.microswitch([x, y, z], [6.5, 6, 6])
p.led([x, y, z], { r: 1.5, axis: [0.7, 0, -0.7] })
```
The board is FR4 at 1.2 mm (a tint), traces are copper 35 µm thick (faint lines), vias are tiny copper tubes (dots), chips have a silicon die, a copper lead frame and pins with bond wires, passives have solder ends. A board with no passives is a board nobody made. Put the real count on: a mouse has a dozen, a phone hundreds.

### Power
```js
p.battery([x, y, z], [w, d, h], { tabs: 2, layers: 14 })    // a pouch cell with its electrode stack and tabs
p.tube([x, y, z], "x", 9, 8.8, 65, "steel")                 // an 18650 can
```
A pouch cell is the averaged stack (`cell`) in an aluminium laminate, with alternating copper and aluminium foils as fine lines, and tabs at one end. A cylindrical cell is a steel can with a jelly roll: `tube`s of foil inside, as in `capacitor`.

### Motors, speakers, magnets
```js
p.motor([x, y, z], "x", { r: 12.5, length: 28, shaftR: 1.15, shaftOut: 6 })
p.speaker([x, y, z], "z", { r: 7, depth: 3 })
p.magnetRing([x, y, z], "z", r, inner, depth)
p.bearing([x, y, z], "x", { r: 4, inner: 1.5, width: 2, balls: 7 })
p.gear([x, y, z], "z", { r: 6, teeth: 18, width: 2 })
```
A motor is a steel can (two rails), end caps, a ferrite magnet ring, a laminated rotor core at 0.75 density, copper windings as coils at both ends, a shaft that runs out, carbon brushes and their leads. A speaker is a magnet (very bright), a steel pole plate, a voice coil and a paper cone (nothing). Bearings show their balls.

### Optics
```js
p.lensGroup([x, y, z], "z", [{ s: 0, r: 4, thick: 1.6, edge: 0.4, ring: 0.6 }, { s: 2.4, r: 3.4, thick: 1.0 }, …])
p.lens([x, y, z], "z", r, thick, edge, "plastic")
```
`lensGroup` is enough for a phone module or an eyepiece. For a camera lens build each element from its surfaces:
```js
p.lensElement([x, y, z], "x", { front: 0, back: -1.9, r: 9.4, rim: [-0.8, -2.6], clear: [9.4, 7.9], material: "lanthanumflint" })
```
- `front` and `back` are where the two surfaces cross the axis, `rim` where they meet the ground edge. A surface can bulge or dish. Work out each sag from the patent's radius: `s = R − sqrt(R² − h²)`.
- A real element is a solid with a ground cylindrical rim, not a lentil. From the side a concave element is a rectangle with a dark waist; from the front it is brighter at the edge than at the centre.
- Cemented elements share a surface: same station, same radius.
- The barrel is several thin stepped tubes inside each other (focus ring, outer tube, inner barrel, cells), each a `lathe` shell with its steps traced from a section. One thick tube reads as a pipe.
- Check the glass first when a lens looks wrong: section 3 of `references/physics.md`.

A sensor is a `chip` with a die; its window is `glass`.

The barrel is more than its glass: an autofocus lens has a fixed barrel, the focus group's carrier riding on two steel guide rods, a stepping motor (a steel can with two coils and a rotor) or a linear motor with its magnets and coil, a lead screw and nut, a home-position sensor, an aperture unit (blades on a ring, its own small stepper and gear), the lens board with its controller and a flex to every motor, retaining rings and spacers between the elements, screws through the barrel's flanges, and the seals. A zoom adds a cam barrel with three helical slots and their followers. Where the model's own teardown is missing, borrow these from a sibling lens or from the mechanism (`references/research.md`, section 1e).

### Wiring
```js
p.cable(points, { cores: 4, coreR: 0.16, sheathR: 1.55, spread: 0.75, tension: 0.8 })
p.wire(points, 0.55, "copper", { smooth: true, sheath: { r: 1.25, material: "plastic" } })
p.usbPlug([x, y, z], "x", { w: 12, h: 4.5, length: 14 })
p.mainsPlug([x, y, z], "x", { r: 12, length: 32, across: "z" })
p.tube([x, y, z], "x", 3.2, 1.7, 9, "ferrite")               // a ferrite bead on the cable
```
A cable is a faint jacket with its cores inside as parallel bright lines (and a drain wire if it has one). It leaves the housing through a strain relief (a rubber `tube`, ribbed with thin `tube`s), loops across the film with gentle curves (`tension` 0.8–0.9), and ends in its plug: a steel shell with brass contacts for USB, brass pins in a rubber body for mains. Inside the housing, wires run from a pad or a crimp to a contact, with a crimp terminal (`box` of brass) at each end.

**Draw the wires the teardown shows, and route them like a person did.** A real radiograph of anything with a battery or a motor is crossed by wire: battery and motor leads, speaker and switch pairs, jumpers looping over a board's solder side, shielded leads from a tape head or a microphone, thin coax to every antenna. Without them the figure looks like a clean CAD render, not a photograph of a real object. The kit has four helpers:

```js
p.hookup(points, { r: 0.26, sheath: 0.55 })                // one insulated hookup wire: a bright copper core in a faint jacket
p.coax(points, { r: 0.6, core: 0.1 })                      // antenna coax: jacket, braid (faint copper) and centre conductor
p.shielded(points, { r: 0.8, cores: 2, normal: [0, 1, 0] }) // a grey shielded pair, the kind a tape head or microphone uses
p.bundle(points, 3, { spacing: 1.1, normal: [0, 0, 1] })    // a loom of parallel wires that bend together
```

Every wire is a connection the sources name, from a real source to a real destination: a battery terminal to the board's supply pad, a pot's wiper to the amplifier it feeds, a head to its preamp, a coax from an antenna feed to its receptacle. Take the list from the schematic, the service manual's wiring or mounting diagram, or the teardown photographs, and draw nothing else. Never add lines or loops to make a figure look busy; an invented wire is as wrong as a missing one. Route each run the way the photograph shows it, or along the shortest path the structure allows. It bends only where something is in its way, or where the photograph shows slack, so it has three or more points; no wire in a real object is a straight two-point line. Route it where there is room: over a board's solder side under the back cover, along a channel in a handle, through a hole cut in a chassis (cut the hole). End it on a pad, a connector, a crimp or a terminal. The `wiring` gate makes every figure declare `wiring: { min, to: [parts the wires must reach] }`. It fails when there are fewer runs than the teardown calls for, when more than 40% of runs are straight, or when a listed part has no wire landing on it. An object with no wires says so: `wiring: { none: "hand-wound mechanical movement" }`. The Walkman's first draft had four short straight leads, while the teardown photograph showed more than twenty. Its second draft looped sixteen jumpers across the board only to look like the photograph, and they were replaced. The final wiring comes from Sony's schematic: grey shielded cables from the jack board, each volume pot's leads to the preamp and power amp ICs, and the servo board's supply pair.

Every cable, wire and flex is limp: it never holds anything up, and both its ends land on something rigid (a connector body, a terminal, a pad, a plug, a grommet). End a flex on the underside of its connector, not half a millimetre short; route it in the gaps the structure leaves (between a speaker chamber and a fan, under a board's edge), never through a chamber. Count what you draw: every cable named in a teardown is drawn, from its connector to its connector.

### Air and heat
```js
p.fan([x, y, z], "x", { r: 29, hubR: 6, blades: 7, thickness: 0.8, sweep: 1.1, pitch: 2.6 })
p.heater([x, y, z], "x", { length: 66, width: 44, runs: 3, turns: 46, coilR: 2.6, wireR: 0.19, board: false, across: "z" })
p.grille([x, y, z], [w, d], { pitch: 4.5, wireR: 0.35, axis: "x", round: true })
```
A fan is a plastic hub and curved blades (faint); the shaft through it is bright. A heater is nichrome coils wound along mica boards: run `heater` twice with `across: "z"` and `across: "y"` for a cross of boards, and add the boards themselves as a thin `box` each way (one face-on, one edge-on). A domed grille is rings and spokes of steel `wire` with the dome in their `x`.

### Wheels and encoders
```js
p.scrollWheel([x, y, z], "y", { r: 10, width: 6 })
p.encoder([x, y, z], "y", { r: 5, slots: 24 })
```
A rubber tyre, a plastic hub, a steel axle through both and an encoder disc with bleached slots.

### Watch trains and clockwork
```js
p.mainspringBarrel([x, y, z], "z", { r: 7.4, height: 2.4, teeth: 80, arborR: 1.2, turns: 7 })
p.gearWheel([x, y, z], "z", { r: 8.0, teeth: 80, width: 0.3, bore: 0.9, rim: 0.9, spokes: 5 })     // brass wheel
p.pinion([x, y, z], "z", { r: 1.3, leaves: 10, length: 2.0 })                                       // steel pinion on the same arbor
p.escapement([x, y, z], "z", { wheelR: 3.4, forkLength: 4.6, toward: [dx, dy, 0] })
p.balanceWheel([x, y, z], "z", { r: 6.6, rimWidth: 0.8, rimThick: 0.55, spokes: 2, coils: 12 })
p.bridge([x, y, z], [w, d], { thickness: 1.0, r: 3, screws: [[sx, sy], …], jewels: [[jx, jy], …] })
p.jewel([x, y, z], "z", { r: 0.55, thick: 1.2 })
p.crown([x, y, z], "x", { r: 3, length: 2.8, ridges: 28, stemLength: 9 })
p.watchHand([x, y, z], "z", { length: 14.6, width: 1.2, angle: clock(2) })
```
A train is laid out so each wheel's teeth mesh with the next pinion: centre to third-pinion distance is `r_wheel + r_pinion` (9.2 mm for an 8 mm wheel and a 1.2 mm pinion), third to fourth 6.9, fourth to escape 6.4. Give each wheel its real tooth count (80, 75, 70, 15) and put it at its real height: the barrel lowest, the wheels staggered up through the bridges, the balance on top under its cock. Every pivot gets a jewel on the mainplate and one in the bridge; every bridge gets its slotted screws. The mainplate is a brass disc with bleached sinks (`density: −0.55`) where the barrel and wheels sit. Under a hard beam (96 kV) with a wide window (3.4 decades) the steel case saturates at its rim and the brass lays a veil, and the train reads tooth by tooth through it. `examples/omega-speedmaster/` is the reference.

### Turbines, fans and rotors
```js
p.turned("x", loop, "nickel")                                       // a disc, shaft or case from its traced cross-section
p.aerofoil("x", 24, sections, "titanium", { chords: 9 })            // a row of real blades: sections = [{ r, x, stagger, chord, thick, camber }, …] root to tip
p.array("x", 102, [p.cyl([x, 0, 830], "x", 4, 40, "steel")], "steel") // a bolt circle, stored once and copied round the axis
p.bearing([x, y, z], "x", { r: 4, inner: 1.5, width: 2, balls: 7 })
```
Trace every turned part as a closed loop of `[x, r]` points off the maker's section and hand it to `turned`. A disc is a thick bore, a web that thins and a rim; drawn as plain rings it reads as a stack of washers. Give each blade row three to five sections from root to tip, so it twists and tapers, and its real count, or a count worked out from pitch and declared as an estimate. Stators sit between the rows on the casing, the shaft runs through its bearings, and every flange has its bolts. Seen from the side a blade row is a dense bar; turned, it opens into a fan. `turbineDisc` and `bladeRow` are the quick versions, for something small such as a dryer's impeller.

Where nickel and steel discs overlap they burn out white. That is right: real film of a running engine does the same. Lower `bright` a little so the shafts and cases round them keep their greys, and leave the discs alone.

### Dressing a machine
A bare engine, a pump or a motorcycle is covered in pipes, looms, valves and boxes, and that layer is most of what anyone recognises. The Trent 970 has 330 runs, 431 m of them. The same order works for thirty.

1. **Keep the runs in a table, not in code.** One row per pipe, duct, harness and cable: its ends, what it carries, diameter, wall, points, clip spacing, and what the points rest on. One row per unit. The build loops over the rows (`fan.json` and `core.json` in the example), so a better source changes data and never the drawing code.
2. **Draw every run with the same hardware.** A pipe is a hollow `wire` (`bore`), which gives it two bright walls, with a union nut or a flange at each end. A harness is a faint jacket with copper inside; fire wires and ignition leads get a metal braid. `hardware.mjs` in the example has all of it.
3. **Stand the clips up.** A clip is a band round the pipe, a cushion, a leg and a foot on the case, every 110 to 300 mm. The leg goes straight down to the case even where the pipe slopes. Where there is no room for a leg, tie the run to its neighbour.
4. **Then settle the runs round each other.** Routes read off photographs pass through one another by the photographs' own error, and nobody sees it until the figure turns. Put the finished solids in a `Field` and move one run at a time with `settleRun` (`kit/settle.mjs`), the best-sourced and thickest first. Give a traced line little room to move and a guessed line more, and print how far each one went: on the Trent 238 of 327 runs clashed, and traced lines moved 20 mm on average to clear. Racks and comb plates that pipes are meant to pass through are not obstacles; leave them out of the field.
5. **Finish the ends.** `seatEnds` cuts a run back to the face of its socket, `reachEnds` carries it out to one. A branch starts on the pipe it leaves, once that pipe has settled.
6. **Send services between zones through one plate.** Where two zones meet at a strut or a bulkhead, lay every service on one numbered grid that both halves share. Two researchers will otherwise bring back two sets of crossing points that miss each other.
7. **Count the bolts.** They are most of the sparkle. Unroll the flange in a photograph, read its brightness along the circle and take the strongest frequency: the Trent's flanges have 90, 102, 168 and 66.
8. **Check from inside the covers too.** Anything under a cowl needs a ceiling as well as a floor; pass it to `settleRun` as `lid`.

### Structure: the castings that carry everything
```js
p.frame([x, y, z], "x", { w: 76, h: 72, thick: 2, cutout: [48, 48], ribs: [[-36, -34, -26, -26], …], bosses: [[-33, -31], …], material: "magnesium", ribHeight: 5, bossR: 2.4, bossBore: 0.7 })
p.bracket([x, y, z], "z", { w: 10, h: 8, thick: 0.8, holes: [[-3, 3], [3, 3]] })
p.screwField([[x1, y1, z1], …], "z", { length: 4 })
p.shaftWithClips([x, y, z], "z", { r: 1.6, length: 14, clips: [-0.35, 0.3] })
p.leafSpring([x, y, z], "y", { length: 7, width: 2, thick: 0.25, bow: 1.0, up: "z" })
p.clickRing([x, y, z], "z", { r: 10, width: 1.4, notches: 36 })
p.gearTrain([x, y, z], "y", [{ r: 1.4 }, { r: 4, pinion: 1.2 }, { r: 3.4 }])
p.flexBoard([[…], […], […]], { width: 10, traces: 12, across: "z" })
```
A camera, a drill, a printer or a watch is mostly the structure its mechanisms bolt to: die-cast plates with windows, ribs and bosses, stamped brackets, a cage of pillars, screws everywhere. Model that layer first, from the teardown's photographs (every screw you see in them is a boss you must model), then put each mechanism on its mounting: a dial on a boss of the top casting with its click ring, leaf spring, shaft and E-clips and encoder below; a motor in a bracket with its gear train; a board on standoffs with its flexes running to the next board. The coverage audit measures what is left bare. Magnesium and aluminium castings are faint (`μ` 0.055–0.075), so they read as the grey web the references show; steel brackets and screws read bright.

### Placing parts in 3D
The beam renders the model from any angle, so every part needs its real height and axis, not only its plan position. Stack a board's components on its top face (`z = board + thickness/2 + h/2`); put a wheel at its real level; lay a cable on the floor of the housing; give a tilted LED its tilted axis. A part at the wrong height looks right from the top and wrong the moment the reader drags.

## 5. Composition and views

- **Lay the object on the film.** Flat things face down (`top`); things with a handle or a lens on their side (`side`). The view is a cone beam from a distant source, so tall parts lean slightly outward; the kit's `bottom` and `front` views are there for completeness.
- **One model, several views.** Place parts in 3D and give the shell an outline per view. `fitViews` keeps one scale across them so flipping doesn't resize the object. Parts that are only sensible in one view (a plan-only rib, the button split) take `only: ["top"]`.
- **Fill the film.** The object, with its cable, fills about 60–70% of the viewBox. Typical viewBoxes: 600 × 330 for a flat object with a trailing cable, 600 × 480 for a side view with a handle and a looped cord. The cable's loop is what balances the composition; route it so the plug lands inside the frame.
- **The opening view.** Straight on, a machine shows its boards edge-on and hides one thing behind another. Turned 10 to 25 degrees and seen from slightly above, each unit gets its own place. Which angle is best depends on what lies behind the details people look for: declare them in `shows`, then run `node scripts/angle.mjs examples/<slug>/<slug>.html --part <id> --of <ids>`, which tries every angle and lists the ones where that detail stands clearest. For the Macintosh's logo, 14 degrees to the left scored 3.9 and 20 degrees to the right 0.3.
- **The taken-apart view.** Every piece lies free, shows its best side and is as large as the frame allows. Turn to the same side as the opening view. Send each piece straight out until it is clear of the machine (`via`) and let it turn there once; with straight lines only, the Macintosh's drive could not leave the spot above its logic board. Boards show their face, the housing goes behind, the front panel faces the reader. Aim for pieces filling at least half the frame and covering each other in under 2% of it, then run the `explode` gate: a layout that looked perfect sent the logic board through the housing's back wall.
- **Phone.** At 390 px the hint and readout stack and the controls shrink; the object must still read. Check with `--width 390`.

## 6. Themes

`XRAY_CSS` defines tokens on `.xray`, film as the default and `.xray[data-theme="print"]` for print. No colour is written anywhere else.

- Colour comes from `PALETTES` in `kit/xray-kit.mjs`: each palette gives a five-stop ramp from empty film to fully attenuated, and a highlight colour, for the film and the print theme. Material mode ignores the ramp and tints by material class (organic, light inorganic, metal, split by attenuation in `materialClass`). Add a palette there, never in a build.
- The **Riso** film prints the X-ray like a two-colour risograph: blue ink on paper, thin plastic as a pale wash, the densest metal palest, and one part in pink. Give every figure `riso` in `plateHtml`. For the pink, pick the part the object is about (the hinge of a folding phone, the cord of a hair dryer, the wheel of a mouse), one that shows in the first rest view and covers less than about a fifth of it. Pointing at any part moves the pink to that part.
- `--xray-film` is the empty film; `--xray-ink` the fully attenuated colour; `--xray-accent` the hover tint; `--xray-grain` the grain overlay's opacity.
- Film: ink is a slightly blue white (`#dbe8f7`) on near-black, the look of a lightbox. Print: near-black on a warm white, the look of a scanned plate.
- A standalone SVG (`figureSvg({ standalone: "film" })`) embeds the CSS and sets the theme on the `<svg>`.
- Build both (`node build.mjs` and `--print`) and look at both. A density that is right on film is right on print by construction; what differs is the grain's blend (screen on film, multiply on print) and the accent.

## 7. Exposure

The kV is a physical control and the display window is metered from the object. Give the figure a default that shows the object best, and let the tour and the reader go either way:

- **60 kV** is the reference: plastic at 2 mm reads as a 4% tint, a 2 mm steel screw at 88%. It suits most gadgets.
- **Lower (40–50)** for things that are mostly plastic and thin (a remote, a toy): the housing comes back.
- **Higher (80–100)** for things full of metal (a camera, a drill, a watch): the inside of the motor and the lens barrel separate. Heavy glass needs 70 to 95 before anything shows inside it.
- **`even` (0 to 1)** for an object that holds both extremes, heavy glass and magnets next to thin magnesium. It draws the middle of the scale together the way a printed plate does, without moving black or white. The X-T5 uses 0.8. Correct the materials first: `even` cannot hide a wrong one.
- **The display window is automatic**, metered from the object. If the housing vanishes or the metal washes out, change the kV or fix the material or thickness, because the meter shows what the model contains.
- Run `--audit` at the default: no ghosts (a part that never reaches 4% is a part the reader can't see; give it its real material or thickness) and no burnt parts (a part every primitive of which saturates is a blob; give it its structure). `allow` excuses a part only after you have looked and the saturation is real: the mouse's steel ballast edge-on in the side view.

## Splitting a big object

A machine with several units (a computer, an engine, a camera with its lens) goes faster and comes out better as one module per unit, each built by its own worker. The Macintosh Plus was a case, two boards and a disk drive. What made the pieces fit:

- **One frame for everything**, written down before anyone starts: where zero is, which way each axis points, in millimetres.
- **One small file of places** (`place.json`): the corner and the tilt of each unit. Each module works in its unit's own coordinates and reads its place at build time, so a unit moves without anyone touching its code.
- **A list of plugs.** Every module exports where its connectors are and which way the wire leaves. Whoever does the wiring draws all cables between units from that list, and each module draws only its own wires.
- **One owner per file.** Findings for others go in a shared note with coordinates ("your socket reaches z 116.7, the opening ends at 116.6"), never as an edit.
- **Name the exact version once, for everybody**: country, voltage, year, board numbers. Layout files that hobbyists publish are often of the other country's board.
- **One worker assembles** and runs the gates on the whole. Overlaps between units only show there, so assemble early with plain boxes of the right size.

## Thin shells
A clear dome is almost invisible face-on. What draws it is its limb, where the ray runs along the wall, so the picture is only as good as the curvature and the wall thickness. Get those two right before adding anything inside.

- Nest shells by a real gap. Two limbs too close together merge into one thick line; the eye reads the spacing as construction.
- Lay the model over photographs from several sides early. On the helmet it found an edge binding 6 mm too far forward that every other check had passed.
- Choose each take-apart direction by asking what blocks it. Exempt a part from the collision check only if the real one bends.
