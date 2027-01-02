# Verify

A build that runs is not a figure that is right, and neither is one that passes every gate. The gates compare the model with itself and with its ledger. Only a real picture of the object can say whether it looks like the object, so the real picture is the judge: score against it first (next section), then run the gates, then look.

## Score it against a real X-ray
```sh
node scripts/match.mjs page.html --view top --picture refs/ct.png \
  --ref-box 0,0,1206,2622 --world-box -33.40,-72.13,33.16,72.91 --axes x,y --out shots/match.png
```
The figure and the real picture are brought to one scale, their local contrast is evened out, and every tile is compared. The tool prints how alike the whole is, the share of tiles that agree, and four lists with places in millimetres: **missing** (there in the real one only), **extra** (in the figure only), **wrong** (something else is there) and **moved** (the same thing, off by so much). The sheet it writes shows both pictures and the two over each other: figure green, real magenta, so agreement is white.

This tool exists because of the iPhone 17 Pro. That figure had passed every gate, and its author thought it done. Laid over a CT scan of the phone, 10% of its tiles agreed. The speaker, flash, LiDAR and telephoto were the wrong shapes and dozens of screws, spring contacts and flexes weren't there. None of the gates could know.

- Find the scale from two known dimensions on each axis and check it with a third. A CT render is often tilted by a degree or two and slightly in perspective: features at different depths then disagree by a few tenths of a millimetre, so register each depth layer by itself, on parts at that depth (on the iPhone the two layers drifted apart by 0.063 mm for every mm of height). Check a CT's scale bar against a known size too: one was 10% out.
- Use every X-ray, CT and straight-on inside photograph you have, one view each. A photograph works too, because the tool falls back to comparing edges.
- Put the score on record: `--record judged.json --kind xray --what "iFixit's X-ray of the phone"` adds it to the file the `judged` gate reads, beside the build script (`--kind ct` or `photograph`; a photograph also needs `--of inside` or `outside`). Scoring the same picture again replaces its entry. The entry remembers which parts the model had, so the gate knows when it is out of date.
- Work the list from the top: missing, wrong, extra, then moved. Score again after each round and keep the sheets.
- Aim for 70% of tiles or better, and be able to say why each of the others differs.
- If the scan leaves something out (a cord, a cut-away cover), pass `--without` with those parts, and report the score both ways.
- If the picture shows things that are not part of the object (a holder, a strap ring, another lens), pass `--mask` with their boxes in the picture's pixels.
- Where the real picture is solid black or burnt white there is nothing to compare. The tool counts those tiles against the figure, lists them as **burnt**, and prints the score without them too. Quote both.

### From an angle, or from close by
```sh
node scripts/match.mjs page.html --picture refs/film.png --marks refs/film.json \
  --mask 130,398,470,853 --out shots/film.png
```
Most real X-rays are not flat plans. The tube stands half a metre or a metre away, so whatever is nearer to it comes out larger, tall walls smear, and many pictures are taken at an angle. Two boxes can't describe that. Name points instead, as for a photograph: `{ "marks": [{ "name": "left lug", "at": [-12, -79, 27.6], "px": [30.8, 339.4] }, …] }`. The tool works out where the tube stood and whether the film is mirrored, takes up a scan that is a little stretched or slanted, and draws the figure from that place. Places in its lists are x, y, z on the level through the middle of the marks.

- **Give it ten to sixteen marks at different heights**, and leave three out with `"check": true`. With 12 marks half a pixel off, places nobody had marked came out within 0.13 mm for half of them and 0.3 mm for nine in ten. With 8 marks it was 0.3 and 0.6 mm.
- **Solve the tube before you move a part.** The Fujifilm passed every gate while 47% of its tiles agreed with a film taken 0.9 m away. Seen from the right place, its shutter stood 1.9 mm too far back.
- **One solved picture from every side beats ten from above.** The RTX 5090 was scored on 129 raw radiographs all round the card.
- `flat: true`, together with `--view`, holds the picture straight. Use it only when you have fewer than eight marks and know that the film lay flat under the object.

**Then ask about the small parts.** Tiles hide a missing screw. `--spots` lists every small bright spot of a radiograph or CT (screws, magnets, contacts, capacitors) and says whether the figure has a part under it, close by, or nothing; the sheet rings the empty ones. The old iPhone had a part under 246 of 1,093 spots and nothing under 328. The new one has 870 and 19, and those 19 are edges and smudges. Work the "nothing at" list to the end.

**Then ask the other way round:** which parts of the figure have nothing in the scan? Those are inventions. The Dyson had five: a nose cone, a second fuse, a motor plug, a bar at the outlet and a terminal block for the cord.

**A high tile score is not the end.** Metal decides the tiles, and a view from straight above hides height. When you have the scan as a volume or as tilted frames, go on:

- **Check the height of each small piece by itself.** The Galaxy Fold had 99% of its tiles, with whole boards still 0.35 to 0.6 mm too high or too low.
- **List where the scan is brighter than the figure at the same height.** On the Fold that gave 97 places, some of them missing chips.
- **Compare plastic separately, in 3D.** At 92% of its tiles the MX Master's plate under the buttons was still wrong. Say what share of the real plastic lies within 0.75 mm of the figure's; the finished mouse has 95.8%.
- **List shared space level by level**: draw each level with every part in its own colour. The Fold had 72 pairs of parts in the same place, and the gate named 4.
- **Keep an outside check.** Tracing from a scan and scoring against the same scan proves only that you traced well. The maker's size and weight, service photographs or a second scan say whether the scan was read rightly.

## No X-ray? Then photographs are the judge
```sh
node scripts/photo.mjs page.html --picture refs/back-off.jpg --marks refs/back-off.json \
  --without lid,window,cells --out shots/back-off.png
```
Name six or more points you can recognise in the photograph (screw heads, shaft ends, board corners), each with its place in the model and its pixel: `{ "marks": [{ "name": "flywheel screw", "at": [18.2, 13.2, 15.6], "px": [2140, 1388] }, …] }`. The tool works out where the camera stood, draws the figure solid through that camera in the photograph's own colours, and compares the two part by part. It takes a few seconds, so run it after every change, on every photograph you have.

This is the best check there is without an X-ray. The Walkman had passed every gate with a strap that shorted both battery springs; beside the photograph it was plain at once.

- **Never assume where the camera stood.** The Apollo helmet passed every gate with a camera taken to be 2.14 m away. It was at 1.25 m, and the neck pad was 35 mm out.
- **Take marks at different depths.** With nine marks on one circuit board the solver put a camera at 187 mm that stood at 332 mm, and every mark still fitted within 0.1 mm. The tool warns when this can happen. If you know the lens's focal length in pixels, give it as `focal`.
- **Leave two or three marks out** with `"check": true`. They tell you how good the camera is; the ones it was fitted to always look fine.
- **Find a ruler in the picture**: a part made to a standard. A cassette's hubs are 42.5 mm apart, an AA cell is 50.5 mm long, a key switch 14 mm wide.
- **Solve all the cameras together, with marks inside the object as well as on its edge.** An outline can hide a bad camera: one frame of the toy car, traced along one side only, stood 5% too far away. Never reuse a focal length either; one photograph turned out to be a shrunken copy.
- **For glossy black parts, check named points, not tiles.** The toy car's screws and posts lie within 0.5 mm while its tiles agree 6 to 36%.
- **A loose part has a pose of its own.** A board lifted for the photograph shows as many small moves in the same direction. Don't move the model to fit it.
- **Use a second specimen.** One teardown lacks an arm, another has a battery in the way.
- **A reflection can pass for an edge.** One doubled the thickness of the helmet's seal. Look for the same edge in two photographs.
- **Trace the outline before you look at the model.** The Cherry switch's first traces were searched for close to the model's own edge. They passed the gate and hid errors of 0.6 mm.
- **An average hides the worst place.** The camera's outline was 0.12 to 0.43 mm off on average, and 1.4 mm off round the mount. Walk the whole edge at 50 pixels to the millimetre, and quote the worst point as well.
- **Solve the camera again once the outline is right.** One side picture turned out to be 0.65 degrees from square, and a single wrong strip had turned another so far that every dial looked 0.35 mm out of place.
- **One feature seen by two cameras gives its height.** That is how the ribs under the switch's cover were placed.
- **Ask what the tracer did not find.** The Macintosh's handle sat 6 mm too far back while the average outline error read 0.27 mm: the tracer had found no edge there, dropped the points and said nothing. List every stretch of the outline without a measured point.
- **A rounded corner has no edge to trace.** Its outline is wherever the line of sight grazes the curve, so give the corner its radius before you fit. Drawn sharp, the Macintosh's rear corners tilted the whole machine by 0.35 degrees.
- **Choose which edge is the outline.** At the sides take the outermost one, at the bottom, where there is a shadow, the strongest. A ridge 1.3 mm inside passed as the outline of the Macintosh.
- **When two measurements disagree, draw the part at both.** The Macintosh's drive could lie on the chassis or line up with its slot, 0.9 mm apart. Laid over three photographs at both heights, it was plain that floor and slot were right and the drive's own carrier was wrong.
- **Two views of an open machine place its cables to about 1 mm**, except along the line both cameras share. Say so for those.

More about scoring against photographs:

- Compare a photograph with the figure's visible surface (`--look depth`), and a radiograph with the film.
- Look at every view in Depth too (`shoot.mjs --key d`), and once turned. A body that hides what is inside it was built as a solid minus a negative solid, and a flat box where nothing should be is the outside of such a pair. Build it with real walls.
- Polished metal fools the tone test: the Speedmaster scored 35% against a photograph its parts fit to 0.2 mm. Trace the clear edges as well, and report how many parts lie within how many tenths of a millimetre.
- A camera 200 to 400 mm away shifts whatever is higher or lower than the plane you registered on, and that looks exactly like a part in the wrong place. Solve the camera from points at known heights before moving anything. On the watch, 0.4 mm "errors" fell to 0.1.
- Hold a straight-on photograph straight when you fit it. Left free to turn, one fit drifted by 10 degrees and hid a real error.

## Reading a PDF source
When a PDF comes back as binary, save the file; without poppler, pull the text out in Python by inflating its streams and collecting the `Tj`/`TJ` strings (the ETA sheet's parts list came out this way), or look at its pages as images where your tools can render them.

## Capture
`scripts/shoot.mjs` drives a private Chrome with WebGPU on (`CHROME_PATH` points it at another binary). Give it a file or an address and it photographs the plate, then reports what the readout says, any page errors, and any sideways overflow.

```sh
node scripts/shoot.mjs page.html --out shots/wide.png                         # 1440 px wide at 2×
node scripts/shoot.mjs page.html --out shots/small.png --width 390            # a phone
node scripts/shoot.mjs page.html --out shots/point.png --hover 0.26,0.46      # pointer at 26% across, 46% down: names the part
node scripts/shoot.mjs page.html --out shots/side.png --key v                 # the next view
node scripts/shoot.mjs page.html --out shots/hard.png --key End               # 110 kV
node scripts/shoot.mjs page.html --out shots/soft.png --key Home              # 35 kV
node scripts/shoot.mjs page.html --out shots/board.png --zoom 120,110,260,130 --zoom-scale 5   # close-up, in card px
node scripts/shoot.mjs page.html --out shots/calm.png --reduced               # no tour; the readout stays at the default kV
node scripts/shoot.mjs page.html --out shots/final.png --reduced --settle 30000 --wait 300   # waits until the picture has finished developing
node scripts/shoot.mjs page.html --out shots/sweep.png --times 2000,5000       # the tour sweeping
node scripts/shoot.mjs page.html --out shots/turned.png --drag 0.5,0.5,0.62,0.44   # drag to turn the object, then shoot
node scripts/shoot.mjs page.html --out shots/back.png --key v --drag 0.5,0.5,0.62,0.44   # keys come first: turn the second view
node scripts/shoot.mjs "page.html?engine=svg" --out shots/plain.png           # the drawing readers get without a graphics card; engine=webgl for the other fallback
```
Chrome runs headless with WebGPU on, so the captures show the vgpu beam; the stage carries `data-beam="webgpu"` when it took that path, `"webgl"` on the fallback and `"svg"` when it fell back. To check the fallback itself, pass `preferSvg: true` to `mountXray` in a test build.
`shoot.mjs` photographs without resizing the window, because a resize used to restart the picture and every capture showed it after 4 passes of 128: grainy, with stepped edges. If you write your own capture, never pass `captureBeyondViewport`, and check that the stage still carries `data-settled` after the shot.
`--select` takes any CSS selector. `--zoom x,y,w,h` is a region of the card in CSS px at `--zoom-scale` (4 by default). `--wait` (2500 ms) lets the tour move before the first shot; use `--wait 1200` for a shot near the default kV. A capture nobody opened proves nothing, so view each one.

A page's live code runs as `<script type="module">`, so its variables aren't visible from outside; read state through the DOM (the readout, `aria-valuetext`, `data-hot`) or `stage.__beamState`.

### Overlay the layout picture
```sh
node scripts/shoot.mjs page.html --out shots/overlay.png --reduced --key v \
  --overlay research/apple-internal.png --ref-box 163,170,717,1331 --world-box -35.95,-75,35.95,75 --alpha 0.45
```
The reference is drawn over the beam through the beam's own projection (`stage.__beamState`), registered by the object's outline in the picture's pixels (`--ref-box`) and in world millimetres (`--world-box`). `--reduced` stops the tour's rocking so the registration holds; `--key v` flips to the view the picture was taken from. Every module, screw and board edge must land on its photographed outline; the iPhone's first overlay showed its board 2.5 mm off its screw holes.

That registration is flat, so it only suits a picture taken square to the object. For a press render or a hand-held photograph:

1. Mark 10 or more known features in the picture and fit a camera to them (position, direction, focal length). Keep the leftover error; over about 1 mm, a feature is wrong or the picture is composited.
2. Trace the outline off the picture as points in its pixels, away from straps, cables and shadows.
3. Save the camera and points for each picture in `outline.json` and pass them as `silhouette`. The gate prints mean and worst per picture and the pixel where the worst one is.
4. Draw both outlines over the picture and look. The number says how far off; the picture says which part to change.

Cover front, top, both sides, back and two three-quarter views. Leave out a view whose only evidence is weaker than the limit, and say so.

### Look at your own zoom twice

To judge a small detail, use `shoot.mjs --zoom x,y,w,h --zoom-scale 2`: that is what a reader's screen shows. Changing the scale while the picture is being taken starts the beam again, and what you get is the first noisy frame of a new exposure.

### Take it apart
```sh
node scripts/shoot.mjs page.html --out shots/apart.png --key Space                         # settled apart
node scripts/shoot.mjs page.html --out shots/fly.png --key Space --after-keys 0 --times 150,300,500,900   # mid-flight
```
Move parts the way their screws come out, and leave two steps between parts that share a passage. Read the frames as a contact sheet: every assembly leaves along its own direction in the stagger order, nothing passes through anything, the layers clear each other on screen when apart, and the figure refits without a jump.

## Auditing in parallel
```sh
node scripts/audit.mjs <folder of your build, or the name of an example> [more] [--jobs 4] [--shards 4] [--out notes/audit]
```
The same gates as `--audit`, split into groups that don't depend on each other and run side by side at low priority, then the page check (`--page <file>` if it isn't beside the build script, `--page none` when the user wants only an `.svg`, `--own "why"` when they asked for a page of their own design), then the pace check alone (`--pace 0` leaves it out), ending in one line per figure. The Trent's audit is two and a half minutes of work and takes under 40 seconds this way. While fixing one thing, use the build itself with `--only=<gate>`; `--shard=0/4` replays a quarter of the take-apart.

Keep loosened tolerances and seated pairs in `ledger.json`, each with its reason, and let the build pass them on. A full-size engine needs `touch` 4 mm and `sunk` 12 mm because its pipes were read off photographs that are only that good; a phone doesn't.

## Pace
```sh
node scripts/pace.mjs page.html [more pages] [--least 57] [--late 0.04] [--rest 10]
```
Opens the page in headless Chrome on this machine's graphics card and counts the pictures in which the figure moved (`stage.__moved`), not the screen's refreshes and not the passes that sharpen a still picture. It times each motion in both looks: the rocking as it slows towards the end of a swing, a turn by hand, a change of view, coming apart, a turn while apart, going together. A motion passes with at least 57 pictures a second and at most 4% of them more than 1.3 refreshes after the one before. The film must be drawn at 2×, and after each motion the figure must come to rest (`data-settled`) within 10 s. A page that fails is timed once more and keeps its better result.

`scripts/audit.mjs` runs it last, one figure at a time, because two figures timed together slow each other. It is not run where `CI` is set: a machine without a graphics card says nothing about pace. On a Mac it also looks at who else used the card meanwhile, and if another program took more than 12% and the page failed, it reports `pace not measured` instead of a failure.

When a motion fails, find the pass that costs it before changing anything (`references/vgpu.md`, section 5): large shells first, then parts whose rectangle covers the film. Slow motion that fails while a fast turn passes is not cost at all; something is rounding or thresholding the value being eased. The model is never the fix: no part is dropped, no outline simplified, no `density`, `samples` or resolution lowered, and the picture at rest is the same before and after.

## Exposure audit
Wire `k.auditOrExit(prims, { view: views, kv: KV, allow })` behind `--audit` in the build and run it until it prints `exposure passed` for every view:

```sh
node examples/mx-master-3s/build.mjs --audit
```
```
exposure · top view · 60 kV · 19 parts · 300 primitives
  shell-top         2 prims  peak 0.34  burnt 0/1
  screws           42 prims  peak 1.00  burnt 3/36
  …
ghost parts (peak alpha under 0.04): 0
burnt parts (every primitive saturated): 0
exposure passed
```
| Line | Meaning | Fix |
|---|---|---|
| `GHOST` | The part's thickest point attenuates under 4% at the default kV: the reader can't see it. | Give it its real material (a "plastic" bracket that is really glass-filled nylon at `density` 1.3; a "paper" that is really a steel shim) or its real thickness. If it truly is invisible (a foam pad), that is fine: list it in `allow` after looking, or leave it out of the legend. |
| `BURNT` | Every non-bleach primitive of the part saturates at its bulk thickness: a blob with no structure. | Give it its structure: holes, a recess, laminations, a thinner section, the real wall of a can instead of a solid cylinder. Excuse it (`allow: { part: ["view"] }`) only where the saturation is physically right, as the steel ballast seen edge-on. |
| `burnt n/m` | How many primitives saturate. Screws' heads and shanks saturate on purpose; a part is only flagged when all of them do. | None, unless the figure looks wrong. |

## Coverage audit
The same `--audit` (through `kit/audit.mjs`) then casts the beam through every 2.5 mm cell of the housing's silhouette and sums every part's density except the shell's. A cell under 4% attenuation is empty. It prints the empty fraction and the largest empty regions in screen millimetres, and fails over `maxEmpty` (25–30%). An empty region is a place where the real object has structure you have not modelled: a casting's web, a bracket, a flex, a spring, a boss. Add that, never decoration. The X-T5's first draft was 28 parts in a void; its castings took the empty fraction to 6%.

## The geometry gates
Holes for the `sunk` gate: a negative primitive removes material only where a point is strictly inside it, so cut every hole a little larger than what passes through it (a screw hole to the thread's outside radius plus 0.05 mm, a jewel hole 0.02 mm over its setting) and run it 0.1 mm past both faces of the wall. A screw's thread rings sunk into its boss up to 0.4 mm read as a self-tapping fit and pass; a deeper one is a hole cut too small. Each primitive's centre is sampled as well as its surface, so a part buried whole inside another (a screw head inside a plate) is measured at its true depth.

The same `--audit` ends with gates that need no looking, each born from a real mistake (`silhouette`, `mass`, `inventory` and `prescription` run when the build declares them; `sources`, `ledger`, `size`, `shows`, `tone` and `judged` must be declared, or given as `{ none: "why" }`):

| Gate | Fails when | Born from |
|---|---|---|
| `detail` | in the first rest view (and any listed), fewer than a median of 8 parts per ray through the housing's interior, or more than 15% of interior rays crossing fewer than 3 parts; relaxed per view only with a reason | the Fujifilm X-T5 drawn with its main blocks and little between them (median 3 parts per ray from the top), next to real camera radiographs dense with boards, flexes, screws and barrels |
| `handed` | a rest view has no fact fixing which way round it is (`handed: [{ view, what, a, b, side, source }]`, a feature `a` that a picture of the real object taken from that side shows left of, right of, above or below feature `b`; or `{ view, symmetric }` with the reason it cannot be mirrored), has no `near` fact saying which feature faces the reader, or shows that feature behind, or the beam or the fallback draws `a` on the other side | an MX Master 3S drawn left-handed: the kit's `top` view looks up from below, mirroring a z-up model; the Mac mini's caption said "from above" over the same view |
| `faces` | a shell's two outlines disagree on their shared axis, a smoothed outline overshoots its control points by over 1.5 mm, an `open` face has no face extruded along its axis (so it silently stays closed), or a flat outline crosses itself and leaves over 0.1% of its area hanging by one point | a handle given a circle on its front face (the silhouette of a vertical cylinder is a rectangle there), a rectangular handle whose spline bulged 23 mm, and limb shells declared open at both ends with no plan face, which closed them over the joints |
| `names` | a legend label has more than 48 letters before its first colon. Write a short name, a colon, then the detail ("Capacitors: four electrolytic ones, 10 × 20 mm, over the top of the duct"): lists show the name large and the rest small | the Dyson, whose parts list was 31 sentences |
| `inventory` | a part in the declared manufacturer's list (`inventory: { of, parts, extras }`, matched by part id or the legend label before its colon) is not modelled, or a modelled part is neither listed nor declared an extra | a legend that did not follow Apple's 21-part exploded view |
| `wiring` | the figure declares no `wiring`, has fewer wire runs (`hookup`, `coax`, `shielded`, `cable`, any sheathed `wire`) than its declared `min`, has more than 40% straight two-point runs, or a part in `wiring.to` has no wire landing on it; `wiring: { none: "why" }` for an object with none | the Walkman, drawn with four straight leads where the teardown photograph showed grey shielded cables over the flywheel and coloured jumpers looping across the board |
| `mechanics` | the figure declares no `mechanics`, declares fewer chains than its `min`, or two consecutive parts of a chain do not touch (within 0.5 mm, measured on the true solids); the failure names what the first part does touch; `mechanics: { none: "why" }` for an object with no drive or load path | the Speedmaster, whose crown wheel was half its real size and could not reach the winding pinion, and whose setting wheels stopped short of the minute wheel; the Mac mini's fan, held by the logic board and not the housing |
| `containment` | any primitive of a part not declared `outside` has a surface point more than 0.3 mm inside the housing's wall band or beyond it (the hull's surface minus its `wall`); a face declared `open` on the shell (`{ open: ["+z"] }`, the side a separate part closes) is tested only at its plane | a battery laid across the body, screws placed 30 mm behind a camera, a card cage through the top plate, bosses pointing outward on one side, a phone's screws and speaker grille in its rim |
| `sunk` | two parts are sunk into each other at rest by more than 0.4% of the object's longest side (0.5 mm at most, 0.06 mm at least: 0.19 mm in a watch), measured on their true solids (primitives minus negative holes, shells as wall bands) | ribs through a mouse's board, jewels sunk into a watch's barrel, cords through solid walls with no hole, a back-wall sample on the face of the plateau cut-out |
| `cutters` | more than 10% of the samples inside a negative primitive lie outside its own part's material (the beam subtracts a cutter's attenuation along every ray, host or not) | 108 foot slots cut 8.4 mm deep through a 2.2 mm wall, which erased the Mac mini's foot and the plate under it from the side view; port cutters past a curving wall |
| `support` | a connected piece of a part reaches the housing through no chain of rigid contacts within 0.3 mm; cables, sheathed wires and flex (`limp`, set by `sheath`, `cable` and `flexBoard`) are carried but never carry. Its `ends` half fails a limp run whose end is not on something rigid within its radius plus 0.3 mm | dial shafts, a gear and microphone blocks hanging in a void; a mouse's scroll wheel off its axle; an audio board held only by its flex; five flexes that stopped half a millimetre short of any connector |
| `together` | taken apart, a rigid piece of a part is joined to the rest of that part only through other assemblies or not at all (contacts inside the assembly, cables included) | the Mac mini's audio codec drawn at the logic board's height: it rested on the wrong board, passed support, and would have hung in the air apart |
| `explode` | in any replayed frame of the take-apart (opening, closing, reversals either side of every stagger boundary, prefix states, apart), two parts of different assemblies pass more than 0.5 mm into each other (or deeper than they sit at rest) | the iPhone's back-glass cowling on the board's top leaving through the back, a camera bracket reaching under the board, a flex diving into the board |
| `size` | the model's extents (housings plus parts not declared outside) differ from the declared product size by more than 8% | a figure whose outline smoothing had grown it 12 mm |
| `shows` | something people look for first, named in `shows: [{ what, part, of, view }]`, does not stand out at least 1.5 times from whatever lies behind it in that view; `view: "apart"` asks the same of the figure taken apart | a Macintosh whose apple logo was modelled, measured and in its place, and could not be seen: it lay in front of the power transformer |
| `tone` | per rest view, under 40% of the picture is mid grey (0.3 to 0.7), over 12% is near black, over 3% is clipped, or the darkest 6 mm patch inside the housing is under 0.2; a limit moves only with a `reason`. Declare it for every figure: a hollow machine left it out, and nobody measured that a quarter of its side view was black | an X-T5 that passed every other gate and looked like bright parts scattered on black. The limits come from histograms of real camera radiographs |
| `silhouette` | in any declared picture, the model's outline seen through that picture's fitted camera is on average more than 0.5 mm, or anywhere more than 2.5 mm, from the traced outline | the same camera's body, right in width, height and depth and wrong in shape |
| `mass` | a declared group's volume times density is more than 20% off the maker's weight. It prints a second weight, every shape at its material's full density. `density` factors fitted to a scan's brightness lighten the first number; the second says whether the shapes are right (the iPhone: 175 g as drawn, 208 g at full density, 206 g on Apple's page). Where a wound battery is one block of copper at 5%, only the first counts. A shape drawn denser than its material, because the real mix holds something heavier (lead glass), takes `grams`, its true weight in g/cm³ | a body that looked complete and was missing castings; it also catches walls drawn too thick |
| `prescription` | a lens surface is off its sourced station on the axis | nine elements spaced by eye |

`outside` lists the parts that really leave the housing: a lens, a cord and its plug, strap lugs, dials, a scroll wheel, a crown. Everything else must be inside. `size` is the maker's spec-sheet figure. Declare both in every build.

**Compare tone with a real plate.** Put your figure beside a real radiograph of the same kind of object, at the same size, and look at both in grey. Then compare histograms. Judge the darkest patch inside the outline, the brightest part, and whether the middle greys are there. Do this before polishing details, because fixing it usually means adding structure or correcting a material.

**A thin stack needs its own look.** In a watch, 0.3 mm is a whole wheel. Draw each level as a picture, every part in its own colour, and look for two parts on one spot: about 60 clashes turned up in the Speedmaster that no gate had reported, because each was shallower than the limit the gate had then.

The audits see thicknesses, not the picture. They can't tell that a trace runs off the board or that a part sits a millimetre above where the photograph puts it. Look, one layer at a time:

```bash
node scripts/layers.mjs examples/<name>/<name>.html --out shots/<name>            # each assembly lit, at rest and apart
node scripts/layers.mjs examples/<name>/<name>.html --out shots/<name>-side --view side
```

Montage the PNGs and read them. Then probe the stack through three or four columns (through the battery, the board, the thickest module) and name every gap: real air, or a missing layer you must source.

## Close-ups
Build film and print, and list the dense regions: the board, each chip, each switch, the motor, the wheel, every screw, the cable entry, the strain relief, the plug, the heater, every lens. Shoot each at 4–5× in both themes:

```sh
node scripts/shoot.mjs page.html --out shots/board-film.png --zoom 120,110,260,130 --zoom-scale 5 --wait 1200
node scripts/shoot.mjs page-print.html --out shots/board-print.png --zoom 120,110,260,130 --zoom-scale 5 --wait 1200
```
Go through each picture for, most common first: a part drawn with an outline; a part that is one flat grey; a housing that reads solid; a screw with no thread, a chip with no pins, a cable with no cores, a coil with no turns; a bright blob with no structure; a rib or wire that stops in the open; a part floating off what should hold it; a texture that belongs to no part; a cable that leaves the frame or ends in the air; text on the film.

**Turned.** Drag the object about 30° and shoot again: a wheel stack reads as a stack, a coil as a helix, the housing as a volume, and nothing that should be flat is a bar. A part that looks wrong only when turned is at the wrong height or on the wrong axis.

**Detail pass.** Last, tile the whole object with close-ups at 4× and hunt for any region of the housing with nothing true in it, and compare with the teardown: any part the real object has and the figure doesn't is a fault. Model what is really there (a rib, a boss, a clip, a passive, a crimp, a pinion, a jewel), never decoration.

## The review checklist
**It matches the picture**
- [ ] Captured in the same view as the researched layout picture (the maker's internal view, a teardown photo or a real radiograph) and compared side by side: every module in the same place and size.
- [ ] It is the right way round in every rest view: the maker's render taken from that side, overlaid with `shoot.mjs --overlay`, lands unflipped (its lettering reads), the caption names the side it is seen from (from above, from below, from behind), and `handed passed`. A right-handed product is never drawn left-handed.
- [ ] What people know the object by is right for this exact version and can be seen in the first picture: logo, slot, buttons, lens. Compare each with a photograph of the same version, in place and in shape, then name it in `shows`. The Macintosh had its logo where the 512K has it, as a flat blob; on the Plus it sits level with the disk slot, in a recess of its own shape.
- [ ] The exterior counts match the spec sheet: lens barrels, buttons, ports, microphones, dials, visible screws.

**It is true**
- [ ] Every part and every number traces to a source in the parts ledger (`references/research.md`): a teardown, a patent, a manual, a datasheet or a specification. Inferred parts are marked, the caption says what is approximate, and the sources are on the card.
- [ ] No source you read describes a part the figure lacks.

**It is a radiograph of a real object**
- [ ] At a glance it reads as an X-ray of one thing you can name, lying on the film the way the real one would.
- [ ] The housing is a ghost with a bright rim; nothing is outlined by hand (`tune.edge` draws the fringe a real tube shows, for hollow plastic machines); nothing in the picture is text.
- [ ] The metal skeleton is where the real metal is: screws in bosses, switches under buttons, chips on the board, a motor in its mount.

**Parts and density**
- [ ] Every part the real thing has is modelled, from the teardown, at its real size, height, axis and material; at least 25 named parts (40 or more for a hero object).
- [ ] The structure is there: the castings, frames, plates, cage, brackets and bosses with their ribs and screws, and every mechanism sits on one of them. Nothing floats in the housing.
- [ ] `coverage passed` in every rest view, and the largest empty region it lists has been looked at.
- [ ] Every tube shows its rails, every rod its bright axis, every coil its turns, every screw its thread, every cable its cores, every cell its layers, every chip its pins.
- [ ] Recesses bleach (screw drives, encoder slots, board holes).
- [ ] `scripts/audit.mjs` says `every gate passed` for the folder of your build, and every `allow` entry, `none` and `reason` has been looked at.
- [ ] The score against the real picture is on record, and the message to the user gives it.

**Lines**
- [ ] Every wire ends on a pad, contact or pin; every cable ends in a plug or connector shell inside the frame; every rib reaches a wall or a boss.
- [ ] Nothing floats: every part sits on or in another.

**The plate**
- [ ] It develops like a real radiograph: soft penumbra on the parts nearest the source, structure inside thick metal, fine grain behind dense parts, no halo round screws, an exposure that keeps the housing a ghost and the metal structured. The kV was chosen for this object.
- [ ] Dragged 30°, the picture still reads as the object and nothing jumps or aliases.

**Tone and colour**
- [ ] Monochrome ink on film; the accent only on the hovered part; grain, scatter and sharpen within the ranges in `webgl.md`.
- [ ] Both themes built and looked at.

**Card and words**
- [ ] `Fig n`, title, hint and readout in the corners; the kV slider (and view buttons) under the film; a numbered legend with a material per part; a true caption.
- [ ] The readout names the hovered part and says the kV and the view; its numbers come from the model.

**Motion and access**
- [ ] The tour breathes the kV calmly; hover, keys and the slider pause it; it resumes from the current value.
- [ ] The loop sleeps out of view, holds still with `--reduced`, and the page reports no errors.
- [ ] Keyboard works (arrows, Home, End, V), focus is visible, and a screen reader hears the view and voltage from `aria-valuetext`.

**Composition**
- [ ] The object fills about 60–70% of the film; one scale across views; it still reads on a 390 px phone, nothing overflows sideways, and the hint and readout don't collide.

## Symptoms and causes
| Symptom | What to do |
|---|---|
| A right-handed object reads left-handed (the thumb rest, the grip or the crown on the wrong side) | The view is mirrored. If the figure is in fact the view from the other side (`top` is from below; `rear` is from behind), name the view and the caption so; otherwise use the mirrored view (`above` instead of `top`). Add the `handed` fact from the maker's picture so the audit fails it next time. |
| A part is a solid white (or black) block | It is a `box` where a `cyl`/`tube` belongs, or it really saturates, or the kV is too low for this object. Use the round primitive, give it its structure, raise the kV, or excuse it in the audit. |
| The whole inside is washed out | The kV is too low for the stack of material (a steel case, brass plates). Raise the default kV (the watch uses 96). |
| Beads along a cable | Consecutive capsules double-counting their overlap: the chain lost its `p2`/`hasNext` (a custom conversion), or the links are shorter than the wire's radius. |
| Ribs poke outside the housing | The rib's points reach past the outline; the beam clips rib pieces by the outline's distance field, so check the face's `flip` and `from`. |
| The picture is black on the canvas | `beamSupported()` passed but a program failed to compile: the console has the shader log. The stage falls back to the SVG when `mountXray` catches it. |
| The housing is a grey slab | `shell` with the real `wall`, not a `box`; check `density` is 1. |
| The housing's rim is missing or hairline | `depth` is wrong for that view (the height for `top`, the width for `side`), or `draft` is too low. |
| Ribs end in the open | Run their points to the outline (they are clipped to it) or to a boss. |
| A cable looks like one grey line | `cable` with `cores`, not a single `wire`; check `sheathR` against `coreR` and `spread`. |
| A cable ends in the air | Route it to `usbPlug`, `mainsPlug` or a `connector` inside the frame. |
| The picture jumps when the view flips | Pass the fits from `fitViews` to `render`, not a fresh `fitView` per view. |
| The kV slide stutters | Round the kV to 0.5 before `paint()` and skip paints that don't change it. |
| Hover tints nothing | The `#xr-accent` filter must be in the figure's `<defs>` and the part must be a `.xr-part` group (set `part` through `Model.add`). |
| The hint and readout overlap | Shorten the hint; the corners clamp at 62% width and ellipsise. |
| Nothing shows at high kV | Expected for plastic; the metal stays. If a metal part vanishes too, its `material` is wrong. |
| Threads don't show on a screw | The screw is seen along its axis (a disc with a cross): right. Across, they show as notches at 4×. |
| The side view of a coil is a smooth bar | Too many turns for its length at this scale: lower `turns` or raise `wire`. |
| A tilted cylinder's caps look wrong | The cap approximation is for small tilts. Build a long tilted body as a `wire`. |


Run one gate alone with `node examples/<x>/build.mjs --audit --only=mechanics` (comma-separate several).

## Traps from the graphics card
- A repeating structure (fins, blades, a perforated plate) can beat against the tone gate's samples and report black that isn't there. Set `tone.cell` to something that isn't a multiple of the pitch.
- When the silhouette gate fails in one spot, look at the traced picture before the model. The outline may have followed a shadow or a reflection.
- Raising the voltage to see through copper makes thin plastic vanish and fails the exposure gate. Set the voltage for the thin parts, then lift the middle with `tune.even` and `tune.bright`.
- A shell honours two open sides in the vgpu renderer. Close the third with a real part, or split the shell.
- Judge every change to the beam on one moving pass as well as on the settled picture. At rest 128 passes average the errors away; during a drag the reader sees one. Lines that looked perfect at rest came out as grain in motion.
