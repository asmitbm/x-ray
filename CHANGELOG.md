# Changelog

What changed, newest first. There are no version numbers yet; each cut has a date.

## 2027-01-02, twenty-ninth cut

First tries were sometimes thin, and two agents gave two different figures of one object. One reason was that the audit passed a figure that had skipped the work; another, that nothing told an agent the object was already finished.

### Added

- `scripts/start.mjs`, the first command of every job. If the object is one of the fifteen finished figures, the agent hands that one over. If not, it checks Node, the web, Chrome, WebGPU, and whether the agent can read a picture. `scripts/finished.json` lists the names.
- The `declared` gate: `sources`, `ledger`, `size`, `shows`, `tone` and `judged` must be given, or refused with a reason. Before, a build that named none of them still ended `audit passed`.
- The `judged` gate: the score against a real picture is now part of the audit. `scripts/match.mjs` and `scripts/photo.mjs` write it with `--record`, and it goes out of date when parts are added or removed.
- `scripts/page.mjs`: fails a page that isn't the kit's own.
- Builds take `--to <folder>`, so a figure can be written outside the skill.

### Changed

- `scripts/audit.mjs` takes the folder of any build, not only the names of the examples, and checks the page too.
- `SKILL.md` lists the choices that are already made: page, version, title, opening view, colours, and which source wins when two disagree.
- All fifteen figures declare the six. Their pages are the same as before.
- When Chrome can't start, the tools say so instead of crashing or waiting for ever.

### Fixed

- Braun TP 1: the record player ran on four C cells (*Funk-Technik* no. 18 of 1959, and the Pertrix 235 in the trade catalogue), not four AA. They are drawn at their real size, with a new holder, contacts and wiring, in places that clear the mechanism. The exposure is lifted a little so the thin shells still show beside them.

### Known

- Braun TP 1 is the only figure without a score against a real picture, and where its record player's cells lie is an estimate.

## 2027-01-01, twenty-eighth cut

The skill is for any agent that reads Agent Skills, not only Claude Code.

### Changed

- The skill moved into `skills/xray`, with its kit, references, tools and the scripts of its examples. Installing it copies that folder, 12 MB, where it used to copy the whole repository, 276 MB. The finished pages stay in `examples/`, and what only builds the website stays in `scripts/`.
- The install command no longer names one agent: `npx skills add asmitbm/xray -g` puts the skill in `~/.agents/skills` and links it for agents that look elsewhere.
- The instructions name what to do instead of one agent's tools, and say what to do when the agent can't start others. `SKILL.md` states what the skill needs in `compatibility`.

### Fixed

- The download left out `scripts/angle.mjs`, which the instructions call for.

## 2026-12-30, twenty-seventh cut

### Fixed

- iPhone 17 Pro: the traced outline of the camera plateau had one stray point, which ran 9 mm in towards the LiDAR window and back. It drew a thin sliver through the back of the enclosure there. The point is gone from `scan.json`; nothing else in the figure moved.

## 2026-12-26, twenty-sixth cut

Sixty pictures a second is now a rule with a check, and three faults that made every figure stutter in slow motion are gone. The finished pictures are the same.

### Added

- `scripts/pace.mjs`: counts the pictures in which a built page really moved, in each motion and both looks, and fails under 57 a second, with more than 4% late, with the film under 2×, or if the figure is still working 10 s after it stopped. `scripts/audit.mjs` runs it last, one figure at a time (`--pace 0` leaves it out; it is skipped where `CI` is set). On a Mac it says so when another program had the graphics card.
- `SKILL.md` has the **pace** gate and the rule that speed is never bought with the model. `references/verify.md` has a Pace section.

### Fixed

- A figure that turned slowly by itself was drawn in steps. Movements under about 1.6 pixels were skipped, so the tour near the end of each swing and the last half second of a change of view came at 12 to 35 pictures a second. Every movement of a tenth of a pixel is drawn now.
- After a change of view the object stopped about 2° short of the view. It now arrives exactly.
- The kV was rounded after every step, so the picture stopped up to 3.4 kV from the kV asked for, and 9 kV from the default after a tour. The figure then never came to rest and kept its loop running.

### Known

- Five of the fifteen figures pass the pace check on an Apple M4: the Braun TP 1, the Supersonic, the Speedmaster, the Walkman and the toy car. The other ten are under 60 in Depth (the MX switch at 55, the iPhone at 52, the MX Master at 37, the helmet, the Mac mini and the Macintosh at 26), and seven of them somewhere in the X-ray look too (the Mac mini at 42, the Macintosh at 49, the rest at 54 to 56). Nothing was taken out of them to change that; they need work on the renderer.

## 2026-12-25, twenty-fifth cut

### Added

- `examples/braun-tp1/`: Braun's TP 1 of 1959, the T 4 pocket radio and the P 1 record player in their aluminium carrier. 100 parts in 11 assemblies at 62 kV. No X-ray and no teardown of the set could be found. The outside is fitted to photographs taken straight on, the radio's board follows Braun's own layout plan and circuit diagram, and the record player follows the eight figures of its patent. It comes apart in the real order: the cord unplugs, the carrier slides off its whole length, and only then do the units open. Its ledger says what is estimated: the inside of the motor, the loudspeaker's magnet, the tuning capacitor and the record player's cells. The radio is 19% lighter than the museum's weight, and one resistor of Braun's plan found no room on the board.
- `references/examples.md` has its entry: an object known only from documents, and a take-apart with a fixed order under springs that start a fixed time apart.
- The site shows it as its fifteenth object.

## 2026-12-25, twenty-fourth cut

The figures and the site ask much less of the computer. The finished pictures are the same.

### Changed

- Pointing at a part draws only that part instead of the whole picture, and finding the part takes under half a millisecond instead of up to ten.
- A figure stops working when it is finished. On the site the opening sway runs once and doesn't come back, and refinement needs 24 passes instead of 40 (48 instead of 80 in Depth) and leaves room for the rest of the page.
- On 120 Hz screens moving pictures come at an even 60 a second instead of an uneven 60 to 120. The heaviest figures still turn at 35 to 45 in Depth.
- Dragging no longer builds new buffers at every start and stop, and moving pictures are enlarged with a sharper filter.
- On the site, figures and the home page's engine are prepared in a worker, so the page doesn't stop while they load: up to 0.36 s each before, nothing now. A figure starts when you stop near it, one at a time.
- Outline maps no longer store the empty margin round a part, and figures out of sight give their memory back. The home page used 2.9 GB of graphics memory after its three figures and now uses 1.6.

### Fixed

- A picture could count as finished before its exposure had been measured, and was then a shade too dark or too light in a capture.

## 2026-12-25, twenty-third cut

### Added

- `examples/macintosh-plus/`: a US Macintosh Plus of 1986 with a disk in its drive. 127 parts: the picture tube with its deflection coil and electron gun, the logic and power boards, the 800K drive, the steel chassis, the housing and every cable. Measured on sixteen photographs solved together; the outline lies 0.15 to 0.39 mm from seven of them on average.
- `references/craft.md` has a section on splitting a big object between several workers, and `references/verify.md` has five more lessons from working with photographs.
- `mass` weighs a shape by its own `grams` when its density stands for something heavier in the mix, such as lead glass.
- A `radial` shell can take its own inner skin, `hollow`, for glass and plastic whose thickness varies. Such bodies used to be a solid minus a negative solid, which the X-ray look subtracts but Depth does not, so in Depth a picture tube was a white block with its coil and gun hidden. The X-ray picture stays the same, and the Macintosh Plus, whose tube fills half the frame, draws about a third faster. The WebGL and plain drawings and every gate know it too.
- `tune.thin` and `tune.edge`, for big hollow machines. `thin` lifts plastic that glass and steel in the same picture would crush to black; `edge` draws the fine lines that a fine-focus tube shows along the edges of plastic. In the Macintosh, up to 26% of a view was near black; now it is 2%. Neither costs time, and both are off unless a figure asks.
- A `shows` gate: name what people look for first on an object, and the audit measures whether it stands out from what lies behind it, in the opening view and taken apart. `scripts/angle.mjs` finds the opening angle where it stands clearest.
- An assembly may take one bend on its way out: `M.assembly(id, label, move, { via })`.
- `pose` can turn a single view, and the `tone` gate measures the picture as it is turned.

### Changed

- `examples/macintosh-plus/`: the apple logo sits in a recess of its own shape beside the disk slot, traced from three photographs. It had been a flat blob where the older 512K has its badge. The keyboard socket is a funnel. The machine opens 14 degrees from the left instead of straight on, and taken apart no piece covers another.
- One moving image is about as clean as a resting one. Neighbouring pixels now take evenly spaced steps through curved and leaning walls instead of random ones, so their errors cancel instead of flickering.
- On the site, the line under the navigation bar always shows, except on the home page before you scroll.

## 2026-12-24, twenty-second cut

Every example except the Trent was rebuilt against pictures of the real thing: X-rays and CT scans where they exist, solved photographs where they don't.

### Rebuilt

- `examples/iphone-17-pro/`: traced from a CT scan of a real one. 85% of the tiles agree with each of its two layers; it was 7% and 29%. The camera plateau lies within 0.05 mm of Apple's section drawings. 24 parts, 20,100 pieces.
- `examples/omega-speedmaster/`: every lever, bridge and spring traced from Omega's technical guide, which is a vector drawing. 90 parts, up from 37, a bracelet with real links, and a view from the back.
- `examples/dyson-supersonic/`: placed from Lumafield's CT, worked out from a film of the scan turning. 73% of the tiles agree from the side and 81% from the front; it was 14% and 35%. 56 parts, up from 28. The cord and the safety plug are the American ones, after Dyson's US guide; a filter box and a plug had been borrowed from a Japanese machine.
- `examples/mx-master-3s/`: measured in a CT volume of the MX Master 3, rebuilt out of a one-minute video of its slices. 93% of the tiles agree from above, 94% from the right and 76% from behind; it was 7%, 20% and 6%. 72 parts, up from 20, with every rib, boss and screw.
- `examples/galaxy-z-fold5/`: traced from a CT volume rebuilt out of 93 frames of iFixit's film. All 148 tiles agree straight on and 93% on 15 tilted frames; it was 27% and 15%. 53 parts, up from 37, with the hinge's real rails, cams and springs.
- `examples/mac-mini/`: measured in Lumafield's CT scan and judged by a real X-ray of the machine, seen through its solved camera: 96% of the tiles agree; it was 22%. From straight above 99%. It is shown from above, with the lid and its logo nearest, instead of from below. 2,046 board parts traced one by one instead of 1,500 at random.
- `examples/sony-walkman-tps-l2/`: no X-ray of one exists, so nine teardown photographs were solved together and the figure compared with each, drawn solid through its camera. 96 parts, up from 35. Joints, gears and screws lie 0.2 to 0.3 mm from their place; reels, capstan and pins were 2.3 to 2.6 mm out, the gears had invented tooth counts, and the solder dots were random.
- `examples/nvidia-rtx-5090/`: traced from an open CT scan and scored on 129 of its raw radiographs, all round the card: 95.6% of the tiles agree; it was 43.8%. The vapour chamber has 81 posts, not 108; the heat pipes are pressed from 8 mm to 10 by 6.6; the GPU sits on 5,803 solder balls, not 1,436.
- `examples/fujifilm-x-t5/`: judged by a real X-ray of one on film, with the tube placed where it really stood. 81% of the tiles agree; it was 29%. The outline lies 0.06 to 0.12 mm from seven product photographs; it was 0.17 to 0.42. The main board was 6 mm too narrow, the shutter 1.9 mm too far back, and the rim round the mount is a cone, not a cylinder. 51 parts.
- `examples/toy-rc-car/`: measured on six teardown photographs solved together, and on ten frames of a video for the body. 68 parts. The wheelbase is 111.2 mm, not 105; the steering pivots sat 8 mm too far back; the board's tracks, the steering rack, the pod's arms and the forked spokes are the real ones. Checked points inside lie within 0.5 mm, the body's edges 0.3 to 0.8 mm off on average.
- `examples/cherry-mx-brown/`: no X-ray of one exists, so Cherry's drawings, its patents and eleven photographs of opened switches decided. Half of the outline lies within 0.02 to 0.04 mm of the photographs; it was 0.07 to 0.77. The moving contact is one folded sheet, not two strips, the latches hook inward, and the housings have their real walls, posts and holes. 1,020 primitives.
- `examples/apollo-11-helmet/`: ear cups traced from radiographs of two flown headsets, 72% of the tiles agree; it was 3%. 92 parts, up from 81. The visor assembly had been copied from a scan that is 4.6% small, and the suit's ring was too narrow for the helmet to go in.

### Added

- `scripts/photo.mjs`, for objects nobody has X-rayed. Name a few points in a teardown photograph; it finds where the camera stood, draws the figure solid through it and compares part by part, in a few seconds.
- A `names` gate: a part's label is a short name, a colon, then the detail.
- A figure may have 160 parts that move; it was 96, and the ones after that stayed put without a warning. `names` fails a figure with more.
- `match.mjs --marks` scores a figure against an X-ray taken at any angle or from close by. Name ten or more points in the picture and it works out where the tube stood, whether the film is mirrored or a little stretched, and draws the figure from there. `--mask` leaves out things that are not the object, and tiles where the real film is solid black or white are listed as burnt.
- `match.mjs --spots` lists every small bright spot of a real radiograph and says whether the figure has a part under it. `--without` leaves out parts the scan does not show.
- A `shell` side can be closed by `capTop` or `capBottom` alone.
- `band()`, a flat strip with mitred corners.
- The **Riso** film: blue ink on cream, sky or rose paper, with one part in pink. `plateHtml({ riso: { paper, parts } })` chooses both; pointing at a part moves the pink to it. It works in the X-ray and Depth looks, in WebGPU and WebGL.

### Changed

- `SKILL.md` is 1,600 words shorter. The long descriptions of the examples moved to `references/examples.md`; a table says which one to start from.
- The `sunk` gate scales with the object: 0.19 mm in a watch, 0.5 mm in a phone. It found four small overlaps in the new watch.
- `mass` weighs cones and the insulation on wires.
- A hole that crosses the edge of an outline is now a notch, and two holes that overlap are one opening. Before, the part of the hole outside the edge was drawn as extra material. It touched 55 outlines, among them the iPhone's battery tray and the Fold's main board.
- Wires, springs, straps and sheet metal are drawn in one piece. In Depth a cable used to look like a string of beads and a bent strap like a row of blocks, because every joint overlapped. In the X-ray, flat cables lose the bright squares where they turn. Speed is the same.
- On the site, the engine on the front page turns all the way round in any direction, and its far side is no longer trimmed away. Object pages have a button back to the list you came from.
- The plain SVG draws a ring of copies as the ring it is. A ring of `cone` slices used to come out as one solid disc, which hid the whole Mac mini and framed its front view at 59% of its size.
- `flexBoard` draws 0.035 mm of copper by default, as real flexible cables have; it was 0.1 mm.
- `faces` also fails a flat outline that crosses itself. It found two: the Fold's charging cable and a lug on the iPhone's battery tray.
- Scanned shells (`surface`) have a ray walk of their own for the resting picture. Seen from the side they used to lose 3 to 20% of their material, because a ray could jump over whatever stood behind a steep edge; now it is about 1%. Turning and dragging use the fast walk as before.

### Fixed

- Taking a picture resized the window, which restarted the figure, so every still was photographed after 4 passes of 128. `shoot.mjs` and `match.mjs` no longer resize, and the viewer ignores a resize that changes nothing (a phone's address bar sliding away).
- A long wall seen edge-on and enlarged came out as grey speckle: rays ran out of steps before the far end.
- A ray whose last step was rounded a hair short lost the whole stretch of wall it was in.
- The fallback drawing failed on a repeated group inside a repeated group.
- The `silhouette` gate read shells up to 1.1 mm too large, because it counted rays that only passed close by. It now asks whether a ray meets the body. Cameras that had been bent to fit the old reading were solved again.
- The `mass` and `tone` gates counted a wall across a shell's open face. The Mac mini's housing weighed 53 g too much in the check and the iPhone's enclosure 27 g; the pictures were right. `mass` now also prints the weight with every shape at its material's full density.
- Flat plates seen edge-on lost 3 to 26% of their material: a ray running close beside a long edge took such small steps that it gave up. The error is now 0.2 to 1%, at the same speed.
- `silhouette` looked straight through plates thinner than 0.25 mm. `photo.mjs` drew a skin over an opening whose cutter ends flush with the face. The plain SVG left out solid shells.
- `shoot.mjs` presses its keys before it points and drags, so a second view can be turned, and it takes an address with a query.
- Figures fill their frames. A disc seen from the side counted as wide as it is tall, and a trimming outline as a body, so the Trent and the toy car were drawn a fifth too small and the Walkman a tenth.
- A figure sits in the middle of its picture and turns about its own middle. Long thin plates used to count as balls, which pushed the camera's back view 8% up and left the RTX 5090 four pixels from the lower edge.
- Pointing at a part with a long name no longer makes the card grow by a line and push the buttons down.
- The fallback drawing, which readers see for a moment before the beam starts, put outlines upside down in the `above` view and left the housing out.
- Browsers without WebGPU opened outline-heavy figures slowly: the distance fields are worked out 12 to 38 times faster (8.7 s to 0.75 s for the watch), which also speeds up every audit.

## 2026-12-24, twenty-first cut

### Added

- `examples/rolls-royce-trent-970/`: rebuilt from nothing. 92 named parts, 87,503 pieces, 9 assemblies. The core is traced loop by loop off Rolls-Royce's section, and 330 pipes, looms and cables were read off photographs of three bare engines.
- `scripts/match.mjs` scores a figure against a real X-ray, CT scan or inside photograph and lists what is missing, extra, wrong or moved. `scripts/drawing.py` reads the curves out of a maker's PDF drawing. `scripts/audit.mjs` runs every gate in parallel.
- `kit/settle.mjs` moves pipes and wires out of each other. `pieces(prims)` counts what a figure draws.
- Full screen on the site, with the controls in a floating bar: the button in the picture's corner, or F. `mountXray` takes `foot` and `fill`, and `density` may be a function.
- The stage carries `data-settled` once a picture has finished developing, and `shoot.mjs --settle` waits for it.
- `scripts/browser.mjs`, shared by the capture and scoring scripts.

### Changed

- Large rings are drawn as arcs and the ring shader does half the arithmetic. The Trent turns, comes apart and drags at 56 to 59 pictures a second; it was 14 to 53.
- A heavy figure drops to two rays a pixel while it moves before it drops any resolution.
- The skill starts from a real X-ray of the object and ends when the figure agrees with it. The iPhone 17 Pro, which passed every gate, agreed with 10% of a CT scan.

### Fixed

- Fading with depth was skipped on thin edges, so far walls seen edge-on were too bright.
- Every page of the site was 6 px too wide on a phone.

## 2026-12-23, twentieth cut

### Added

- `examples/nvidia-rtx-5090/`: a GeForce RTX 5090 Founders Edition. 57 parts, 9,839 primitives, 15 assemblies.
- `examples/apollo-11-helmet/`: Neil Armstrong's helmet with its visor assembly and communications cap. 81 parts, 5,613 primitives, 7 assemblies.
- `radial` shell faces for closed bodies curved both ways, with `trim` and `snug`; eight materials for suits and visors; the audit options `soft`, `countShells` and `silhouette.step`.
- Materials `tantalum`, `bariumtitanate` and `liquidmetal`. `mirrorPrim` handles housings built from surfaces, and `tone` takes `cell`, the size of its samples.
- The site shows each figure with its own `tune`.

## 2026-12-23, nineteenth cut

### Added

- `examples/fujifilm-x-t5/`: rebuilt. The outside is traced from press renders and photographs solved as cameras, the inside is tied to it by the features both show, and the lens is Fujifilm's patent design with each element in its own glass. 49 parts, 10,784 primitives, 10 assemblies that leave in repair order.
- Four gates a build can turn on: `tone`, `silhouette`, `mass` and `prescription`. `envelope` gives the audit one housing when the real one is several shells.
- `lensElement` and the `rise` field of `lens`: ground elements with curved or dished faces and a flat rim.
- Materials `lanthanumflint`, `lanthanumcrown`, `niobiumflint`, `phosphatecrown`, `titaniumflint`, `crownglass` and `neodymium`, worked out from their compositions.
- `mountXray` takes `tours` (how many times the idle tour runs) and returns `pause()`. While a picture sharpens, the viewer now watches how long each pass takes and makes room for the page.
- `tune.even`, for objects that mix very heavy and very light parts.
- The references explain how to use a pitched photograph, a lens patent and a real radiograph of the same kind of object.

### Fixed

- The X-T5's lens axis was 4.8 mm too low, its corners were too square, and its glass was far too faint.
- A `lathe` shell with no wall was skipped by the vgpu renderer.

## 2026-12-23, eighteenth cut

### Added

- `site/` is now the skill's own site. The front page opens on a solid Trent 970 with its data round it like a CT film; the pointer carries a collimated X-ray field, scrolling opens its blades until the whole engine is exposed, and the light fades behind it as on a fluorescent screen. A guide and the collection follow. The page takes the colours of the chosen film.
- `site/gallery/`: a vgpu renderer that draws a figure as a finished product or as its X-ray, at 120 frames a second. Models are packed ahead of time with `site/gallery/pack.mjs`.
- `scripts/shoot.mjs` replaces the old capture script: same options, plus `--scroll`. It waits for the figure to be ready.
- `mountXray` takes `pose` (a resting angle on top of the view), `overlay` (draws over the beam with the same camera, and pauses the beam while it covers it) and `density` (the beam's highest pixel ratio), and returns `redraw()`.
- `scripts/site-stills.mjs` retakes every still in three films; `scripts/pack-skill.mjs` packs the skill as `site/public/xray.zip`.
- `examples/rolls-royce-trent-970/shape.mjs`: the nacelle's curves and the fan blade, shared by the X-ray and the solid.

### Changed

- The Trent 970's nacelle follows smooth curves instead of straight segments, its fan blades are swept and cambered in 21 strips each, and the reverser halves close along the top and bottom. 4,992 pieces.

### Fixed

- `shoot.mjs` shrank a page whose figure touched the top left corner.

## 2026-12-23, seventeenth cut

### Added

- `site/`: a Next.js site for the figures, fed by `scripts/export-site.mjs`.
- `M.mirror(axis)` turns a finished model into its mirror image; `M.seen(point)` converts a point to match. `mountXray` takes `root`, `look`, `remember` and `viewNames`, and returns `destroy()`.
- The `handed` gate needs a `near` fact for every rest view: which feature faces the reader. A radiograph looks the same from both sides, so left and right alone let a mirrored model pass.
- `shoot.mjs --drag ... --hold` takes the shot with the button still down.

### Fixed

- The iPhone 17 Pro, Fujifilm X-T5 and Trent 970 were mirror images in 3D: their named views showed the right picture from the wrong side. Depth made it visible.
- The `rear` view looked from the front. `intake` is new, for looking into an engine that faces -x.
- Figures blurred while dragged: resolution dropped and never came back, source blur stayed on in motion, and the model trailed the pointer. `focus` is now 0.3 (was 0.9).

### Removed

- The Keychron K4 Pro example.

## 2026-12-23, sixteenth cut

### Added

- The beam runs on vgpu (WebGPU), with WebGL 2 and then SVG as fallbacks. Four rays per pixel per pass instead of one, and up to 256 in a still instead of 128.
- A Depth look (X-ray / Depth buttons, or `D`): lit, bevelled surfaces, soft shadows, nearer parts in front, still transparent. It needs WebGPU.
- Scatter is traced through the object's own mass instead of blurred.
- `?engine=webgl` and `?engine=svg` force a fallback; `references/vgpu.md` documents the renderer.

### Changed

- Outline shapes are traced on the GPU: the iPhone figure is interactive in 0.3 s instead of 3.5 s.
- `mountXray` is async. Pages grow by about 465 KB.
- Sculpted shells use smoother height maps, so the toy car's nose and the mouse's edge step less.

### Fixed

- Rings and speckle on thin shells.
- Fine traces on flat plates vanished; the Fold's square charging coil is now visible.
- `shoot.mjs` scrolls the figure back into view before a shot that follows key presses, and `--overlay` works on a WebGPU canvas.

## 2026-12-23, fifteenth cut

### Changed

- The beam's image model is rebuilt on real radiography. Five energies instead of one, with each material's photoelectric and Compton shares fitted to NIST's tables, so thick metal keeps its structure. A cone beam from a point source instead of parallel rays. Focal-spot blur that grows towards the source. Scatter instead of a glow filter. Noise that follows photon count.
- The picture develops: up to 128 samples add up in 32-bit float while the object is still. While it moves, quality drops to hold the frame rate. The idle tour now rests for 5 s between sways.
- Exposure is metered per view. `tune.window`, `tune.toe` and `tune.bloom` are gone, and every example's `tune` is empty.
- The canvas renders at up to 2× device pixels (was 1.5×).
- `shoot.mjs --overlay` switches to parallel rays so drawings still register.

### Fixed

- Contour bands and stray lines on sculpted shells, caused by fixed-step marching.

## 2026-11-24, fourteenth cut

### Changed

- The page is redesigned inside `plateHtml`, `controlsHtml` and `pageHtml`, so no build changes: a real title header, the figure beside the parts list on wide screens (the plate stays in view while the list scrolls) and stacked on a phone with the figure first, parts as full-width rows (name, detail, material) grouped by assembly, sources in a collapsed block, larger touch targets.
- Colour: the film shader maps brightness through a five-stop ramp instead of a two-colour mix, and `PALETTES` adds a switcher (buttons, or `C` on the figure; remembered per browser): film (default, refined), bone, negative, heat, and material. Material mode tints by what each pixel is mostly made of (organic orange, light inorganic green, metal blue), from two new accumulation channels weighted by material class.
- The hot-part highlight colour is set per palette so it contrasts with the film.

### Fixed

- Dragging turned the object 0.008 rad per pixel, so one swipe across a phone flipped it exactly over while the view button and readout still said `above`; a mouse seen from below reads as left-handed. The drag is now scaled to the figure's width, and the buttons and readout say when the object is turned or seen from the far side.
- The drag was inverted on both axes: dragging right moved the object's near surface left, so pulling an object towards a view from above showed it from below, and with no depth in a radiograph it read as mirrored. The near surface now follows the pointer, and turned views are depth-cued (nearer brighter), off at the rest views.

## 2026-10-20, thirteenth cut

### Added

- `examples/cherry-mx-brown/`: a single Cherry MX Brown (MX1A-G1NN, plate mount, 3-pin) with a Cherry-profile row-3 PBT keycap, from Cherry's catalogue drawing and footprint, its force curve, US 4,467,160, Deskthority teardown photographs and Keychron's keycap STEP: the housings with their ribs, ledges, contact slots and latches, the stem with its cross, pocket, pole and tactile legs, the stainless spring, the folded moving leaf with its tabs and gold crosspoint, the stationary contact and both pins; 7 parts, 6 assemblies, 3 mechanics chains.

### Changed

- The sources gate now checks Apple products: a figure that cites apple.com must cite the device's PDF from Apple's dimensional-drawings index (developer.apple.com/accessories/dimensional-drawings/) or give `appleDrawing: { none: reason }` in its ledger. The Mac mini records that the index lists no Mac mini.
- `coil` primitives take an optional `per` (segments per turn, default 10), so a small spring seen end-on stays round.

## 2026-10-19, twelfth cut

### Added

- `examples/keychron-k4-pro/`: a Keychron K4 Pro from Keychron's own assembly STEP, case, plate, PCB and stabiliser drawings and its QMK firmware: 100 switches with their springs, contacts and pins in hot-swap sockets, LEDs and diodes, six stabilisers, the matrix traced net by net, the STM32L432, CKBT51 module, LED drivers and shift registers, the daughterboard, cable, battery, foam, pad, legs and every screw; 24 parts, 13 assemblies, 7 mechanics chains.

## 2026-10-13, eleventh cut

### Added

- `examples/toy-rc-car/`: a cheap toy RC car (Jada Toys 83022, 1:24 Corvette Stingray Concept), built from a bill of materials measured off iFixit's nine teardown photographs: chassis bosses and ribs, about fifteen screws, the battery box with its springs, bridge plates and tabs, the receiver board's real components, two 130 motors with their internals, the steering idler, sector, lever and tie bar, and every wire pad to pad. The body is a height-field shell from the real car's traced plan, profile and sections at 1:24.
- `examples/rolls-royce-trent-970/`: a Trent 970 at full scale in its A380 inboard nacelle, as a 6 MV radiograph, from the EASA type certificate, Rolls-Royce's half-section in the ATSB QF32 report, Avio's accessory-drive brochure, EASA airworthiness directives, Airbus's A380 documents and photographs; wiring traced run by run from a 30-entry connection list.
- `examples/fujifilm-x-t5/`: rebuilt dense from a 92-part inventory measured off IRreCams' 24 teardown photographs: the frame re-based (lens axis 30.5 mm above the base), the mid frame and the button row that are not in the camera removed, and the stabiliser, board contents, card sockets, dial encoders, viewfinder, LCD hinge, wire pairs and 93 screws added at measured points; 47 parts, 15 mechanics chains.
- Mandatory skill rules: complete wiring and mechanics in every figure, and teardown-first density (a compact object has no empty space the teardown does not show).
- `mechanics` gate: every figure declares its drive and load chains, and each link must touch; `mechanics: { none }` for an object without one. It found the Speedmaster's crown wheel too small to reach the winding pinion and its setting wheels short of the minute wheel; both were rebuilt from Omega's parts list.
- `lathe` shell face: a profile in (axial, radius) revolved about x, optionally an annulus (`inner`), open at its ends; for casings, cowls, inlets and nozzles.
- `energy` option for `mountXray` and `unit`/`step` for `controlsHtml`: an MV beam slider with a physically fitted fall-off, for linac radiographs.
- `solidScale` audit option for full-size figures; `--only=gate,gate` runs chosen gates; wire sheaths take a `density`.
- `fitViews` frames height-field (`surface`) shells by their own extent, so a figure no longer crops a body built that way.
- Materials for alkaline cells (`cathode`, `anode`, `zinc`), PVC insulation (`pvc`) and paper-phenolic board (`fr1`), and `references/beam.md` on what the beam actually sees.

## 2026-10-12, tenth cut

### Added

- `examples/omega-speedmaster/`: the Omega Speedmaster Moonwatch with calibre 1861, 37 parts in 12 assemblies, placed from Omega's technical guide. It replaces the generic `wristwatch` example.
- `examples/sony-walkman-tps-l2/`: the first Walkman (1979), built from Sony's service manual (exploded views, parts list, specifications), the ECMA-34 cassette drawings and a straight-on teardown photograph overlaid on the beam. It has 35 parts in six assemblies, an inventory of the 24 assemblies in Sony's exploded views, and a ledger with 20 entries.
- `examples/fujifilm-x-t5/`: re-laid against a real top-view radiograph of an X-T5. The lens axis now sits 54 mm from the port end and 75 mm from the grip end, the body is 37.9 mm deep (it was 46), the eyepiece housing stands 13 mm proud of the back, and the battery's two cells stand side by side across the grip. The lens's focus and diaphragm drives are can-stack stepping motors, recorded as inferred from the mechanism. A measurement ledger with 23 entries is added.
- `examples/dyson-supersonic/`: rebuilt from the to-scale section in US 10,441,050 and Dyson's specification drawing, with the parts inside taken from the iFixit guides and teardown videos, 28 parts. The bore is now 33.4 mm. The heater is two zig-zag wire bands on 22 mica spokes. The ring board is two stacked layers in a bayonet carrier, and there is a rear plate with copper foil. The impeller sits below the motor, which hangs in its studded sleeve. The switch plate, cold-shot board, inlet shroud, felt pads, mesh, perforated filter cage and cable cone are added. The buttons face the user, and a ledger with 24 entries is added.

- Research rung for undocumented parts (`references/research.md`, section 1e): borrow from an older version or a sibling model, else from how the mechanism class works. Record it in the ledger's `inferred` with its basis, what it is borrowed from and the source, and the ledger gate checks all three.

- The `detail` gate: rays through a housing's interior must each cross enough parts (median at least 8, at most 15% under 3) in the first rest view. Hollow objects and edge-on views relax it per view with a reason.
- The `faces` gate fails an `open` face that has no face extruded along its axis, which used to stay closed silently.

- Views `elevation` and `profile` for standing figures.

- `examples/galaxy-z-fold5/`: a Samsung Galaxy Z Fold5 (SM-F946B), unfolded and seen from the back, 37 parts in ten assemblies.
  - **Sources:** Samsung's repair guide (its parts list, screw counts, disassembly order and photographs) and Creative Electron's X-ray of the phone, which the layout is overlaid on.
  - **Model:** the Flex Hinge built module by module; both cells from their markings.
  - **Audit:** passes every gate, with a 40-entry ledger.

- `examples/mx-master-3s/`: a Logitech MX Master 3S, 20 parts in about 12,000 primitives, six assemblies in iFixit's order.
  - **Housing:** the top and bottom surfaces of a 0.1 mm 3D scan, registered to Logitech's renders.
  - **Inside:** measured off iFixit's and Bolt's photographs, scaled by the board's printed ruler and registered on the sensor window.
  - **Audit:** passes every gate, with a 19-entry ledger.
- Shells from measured surfaces: `surface: { box, n, top, bottom }` height fields, in the renderer, the solid model and every gate.
- Parting surfaces: `capTop` / `capBottom` bound a shell without drawing a skin along them, so a housing can split along a curved parting. They can follow a surface at an offset, computed in the page.
- Shells take three faces, not two.
- Containment accepts points inside the housing's own cut openings (a cable through a channel, a button through its window).
- Views `above`, `below`, `back`, `right` and `rear`, so a figure can say honestly which side it is seen from; views that share a mapping share a shell's faces in the fallback.
- Orientation instructions: research step 1b.7 (fix which way round from a picture per rest view), 1b.8 (only draw parts a picture shows, at its size), a review-checklist item, a common fault and two anti-patterns.
- The `handed` gate: every rest view states where one feature lies beside another in a picture of the real object taken from that side, or why the view cannot be mirrored; the gate projects both through the beam and the fallback.
- `packPrims` / `unpackPrims`: pages store rounded numbers and each shared array once (the MX page went from 11.6 MB to 5.3 MB).

### Changed

- `examples/fujifilm-x-t5/` rebuilt from the X-T5 teardown photographs, with about 9,000 primitives where there were 2,400:
  - **Main board:** 78 × 55 mm, with USB-C and HDMI on its edge, chips and passives on both faces and eight connectors.
  - **Other boards:** the 34 × 58 mm card board with two stacked SD sockets, and the audio board for the jacks.
  - **Image stabiliser:** the 57 × 61 mm frame on three shimmed screws, with the 37 × 35 mm stage and its bearings.
  - **Top plate:** the round dial encoders, the power-switch board and the flex network.
  - **Rest of the body:** the full LCD stack and eight base screws.
  - **Lens:** the nine elements placed by Fujifilm's construction diagram, with eight seals.

- The `containment` and `size` gates accept a trailing `*` in `outside`, as the other gates do.

- The `together` gate counts a housing whose assembly moves (a mouse's top shell carries what is screwed to it).
- The `support` gate lets a limp piece carry other limp pieces (a ferrite bead on its cable).
- The renderer no longer draws a skin across a shell's open face. It had been drawing a phantom 2.2 mm aluminium skin across the Mac mini's open bottom.
- `references/walkthrough.md` now walks through the MX Master 3S.
- The MX Master 3S is shown from `above`: drawn in `top` it was mirrored into a left-handed mouse. Its side-button board is rebuilt to the shape in Bolt's photograph: a small T-shaped board on the thumb wheel's spine, not a large panel.
- The Mac mini is labelled as seen from below (the view it always had, the way Lumafield's CT shows it), and the X-T5's second view as seen from behind (`rear`): drawn as `front` it put the grip on the wrong side.

### Removed

- `examples/computer-mouse/` and `examples/hair-dryer/`, replaced by the MX Master 3S as the scanned-shape reference.

## 2026-10-12, ninth cut

### Added

- The `cutters` gate: a negative primitive must lie inside its own part's material, because the beam subtracts it along every ray through it.
- Limp pieces: `cable`, `flexBoard` and any `wire` with a `sheath` (or `limp: true`) are flagged in the beam's instance data. `support` no longer lets them carry anything, and its `ends` check fails a limp run that does not end on something rigid within its radius plus 0.3 mm.
- The `together` gate: taken apart, every rigid piece of a part stays joined to the rest of the part inside its own assembly.
- `scripts/layers.mjs`: every assembly lit, at rest and apart, plus the whole figure both ways. `scripts/shoot.mjs --assembly <id>` and `--apart`.
- An `edge` view (along x, for a phone's long side).

### Changed

- `examples/mac-mini/` rebuilt from Lumafield's expanded CT and video, ChargerLAB's 170 photographs and iFixit's chip ID of both board faces:
  - **Thermal module:** one round heat pipe runs from the M4's nickel-and-copper block round the inside of a low fin ring (8 to 16 mm, through the antenna plate's cut-out). The block hangs on four screws through two spring clips; the ring hangs on two tabs from board standoffs.
  - **Mounting:** four standoff posts carry the power supply and the board. They sit at the board's gold-ring holes and steel rear tabs.
  - **Shields:** cans under the board and fences on top.
  - **Rear ports:** they hang from brackets at the board's edge. The invented port board is gone.
  - **Power supply:** eight output capacitors (not nine), with leads through the board. The transformer and PFC inductor have round bobbins and pin rows. Added the film and X2 capacitors, the resonant and filter inductors, the bridges, the MOSFETs, the controller and the signal cable to its receptacle.
  - **Cables:** fan, speaker and antenna-feed cables. The antenna and front USB-C flexes are rerouted in front of and beside the speaker chamber, which is notched round the USB-C module. The jack, front USB-C and status light are mounted on housing lugs.
  - **Foot:** a solid base disc with 108 louvres on its cone, cut to the wall and drawn at a declared 3× legibility gain.

- `examples/iphone-17-pro/`: the internal stack is rebuilt from iFixit's teardown, its guides and chip ID, REWA and Apple's repair manual. The screwed "display shield" was the battery tray, a steel plate on 14 screws over the battery, board and main camera, and it is now modelled as that. Each layer now starts where the one under it ends, from the back glass through the MagSafe recess, the floor, the welded vapour chamber, a graphite sheet, the battery, the adhesive and the tray to the panel. The bosses stand on the floor, and the 48-entry ledger marks every thickness no source gives as inferred.
- `examples/computer-mouse/`, `dyson-supersonic/`, `fujifilm-x-t5/` and `hair-dryer/` now pass the new gates:
  - Every cutter now follows the wall it cuts.
  - Every lead now ends in its crimp, connector or pad, and every board sits on screws or bosses.
  - The Dyson heater has mica cards, and the X-T5's rear flex has its connector.
  - The plugs on cords are declared `ground`, since they rest on the table.

### Fixed

- An audio codec drawn at the logic board's height on the Mac mini, and inverted switch housings on the iPhone's left buttons (a box helper that took negative sizes).
- `clickRing` notches ran 0.2 mm past the rim at 1.2× the ring's density.
- `mainsPlug` drew a bar across its pins; each pin now has its own conductor to the cord.
- The solid model's grid missed primitives just across a 3 mm cell boundary; it now registers each with a 0.6 mm margin. The `ends` check searches out to the run's radius plus the touch distance.

## 2026-10-12, eighth cut

### Added

- `examples/mac-mini/`: a Mac mini (2024, M4) built with the skill from one request: research dossier in three parallel streams, a 29-entry ledger, registration against Lumafield's CT from below and its front elevation, seven assemblies taken out of the bottom in Apple's order, every gate passing.
- `scripts/shoot.mjs --axes a,b`: overlays on side and front views (a front elevation is `x,z`).

## 2026-10-12, seventh cut

### Added

- The research dossier, for whatever the user names (`SKILL.md` step 2, `references/research.md` section 1d): three parallel research streams (the maker's dimensioned exterior drawings, parts listings and datasheets, internal photographs and real radiographs), reconciliation of every number across two sources, and `ledger.json` beside the build.
- The `ledger` gate: every sourced entry carries a `check` that measures the model's own geometry (`{ part, what, axis, within }`, `{ mark }`, `{ distance }`), and the gate fails on any entry out of tolerance, without a source, or any part neither measured nor declared unmeasured. `Model.mark(key, value)` registers points and boxes for it.

### Changed

- `examples/iphone-17-pro/` verified against Apple's dimensional drawing for accessory makers and the Lumafield CT scan published by iFixit, with a 34-entry ledger (31 checked against the geometry, all within 0.3 mm on the exterior): 71.85 × 150.01 mm; the corner curve fitted to Apple's points (19.43 mm, exponent 3.18); the side edge profile; the full-width plateau 2.55 mm high with its ramp and lens windows; lens, flash and LiDAR centres and 16.2 mm rings; every button's ends; the bottom-edge holes and screws; the antenna bands; the MagSafe magnets as two arcs with gaps at the top (an invented NFC coil removed) and the three-piece alignment bar; the battery's single notch; the vapor chamber as a strip down the middle; the flash's ring of LEDs; Apple's board outline; 4,252 mAh.

### Fixed

- The solid model probed an open, thin housing's cavity too deep and took the plateau's interior for wall.
- `sunk` samples each primitive's centre (only where the centre is inside it), so a part buried whole in another is measured; `size` ignores holes.

## 2026-10-12, sixth cut

### Added

- Taking it apart: `Model.assembly(id, label, move)`, parts in assemblies, `Model.explode(order, spring, view)`; `kit/explode.mjs` (critically damped staggered springs that reverse cleanly, shared by the page and the audit); per-part shifts and highlights in the beam's shaders, housings and picking; tap, Space, Enter or the button takes the object apart while the view turns oblique and refits; the legend groups parts under numbered assembly buttons.
- `kit/solids.mjs`: every primitive and housing as a signed distance, parts and connected pieces as surface samples and gridded fields with their negative holes and negative housings subtracted.
- Gates: `sunk` (no two parts more than 0.5 mm into each other at rest), `support` rebuilt as a contact graph of connected pieces down to the housing (or `ground`), and `explode` (no pass-through in any replayed frame: opening, closing, reversals just before and after each assembly's start time, prefix states, apart). `--only=` runs a subset.
- `scripts/shoot.mjs`: `--overlay` with `--ref-box` and `--world-box` lays a reference photograph over the beam through its own projection; `--after-keys` catches motion after a key.
- `roundPolygon`, `squircle`; rotated boxes (`u`, `v`); `flexBoard(…, { normal })` lays a flex's width across every segment.

### Changed

- `examples/iphone-17-pro/` rebuilt again: every module traced off Apple's photograph with a millimetre grid and checked by overlay; the board moved 2.5 mm onto its real screw holes; continuous-curvature corners (radius 11, not 20); thin module walls; real outlines for the octagonal ultra-wide module, the L-shaped battery and speaker housings, the tilted speaker plate; the back-glass connector and its cowling on the board's back face, as Apple's exploded view places them; seven assemblies. The third build was in the right places but drawn as boxes and read as goofy.
- The other five examples fixed for `sunk` and `support`, with no pairs excused except the Dyson's head and handle (one moulding): holes cut where cords, knobs, screws, jewels and stems really pass through, harnesses rerouted, floating pieces mounted. The watch's movement was rebuilt in layers (plate, wheels, bridges on pillars, jewels in holes, a casing ring holding it in the case); the X-T5's castings, dials, viewfinder and LCD were refitted (79 sunk pairs, 21 floating pieces); the mouse's ribs stop on the board; the dryer's harness runs in lanes through holes in the duct.
- The iPhone's corners traced off Apple's photograph and fitted (radius 14, exponent 2.4): the tighter corner read as "an Android phone". Steel lens-barrel rings make the three cameras read as in real radiographs.
- `sunk` samples each primitive's centre as well as its surface; `size` ignores holes.

### Fixed

- A flex segment running along its width axis became an infinitely long box and saturated a square of the film (the "black block").
- The solid model ignored a shell's open face and negative cut-outs.

## 2026-10-12, fifth cut

### Added

- `inventory` gate in `kit/audit.mjs`: a build declares the manufacturer's parts list (`inventory: { of, parts, extras }` with `parts: M.parts`) and the audit fails on any listed part not modelled or any modelled part neither listed nor declared an extra. The iPhone's legend now follows Apple's 21-part Exploded View in Apple's order, plus the screws.
- `open` on a `shell` (`{ open: ["+z"] }`): the side of a housing that a separate part closes (a phone's display, a mouse's base plate); the containment gate tests parts only against that face's plane there.

### Changed

- `containment` tests against the housing's inner wall (surface minus `wall`, 0.3 mm tolerance) instead of 0.8 mm outside the surface. It found parts in the rim of every example but the watch: the phone's screws, speaker grille and flexes, the mouse's base and ballast, the dryer's hinge and switches, the X-T5's chassis plates; all were moved inside.
- `examples/iphone-17-pro/` rebuilt from measured frames: every module position read off Apple's Internal View photograph at 7.75 px/mm, the lens triangle measured off a straight-on plateau photograph (19.1 mm pitch, equilateral) and confirmed from a second source (ultra-wide top left, main below it, tetraprism telephoto in the middle, seen from the back), the two boards measured off iFixit's four chip-ID photographs (outline polygon with five holes, every marked chip at its place and size on its side, lidded modules, connector rows, interposer ring, seeded passives fields, the mmWave land grid), the figure shown from the back as radiographs of phones are read (`bottom` rest view), the unibody with its inner ledge, plateau pocket and laser-welded vapor chamber, the mmWave module in the rail. 23 parts, about 8,450 primitives. The previous build had the main and telephoto modules swapped, a board of guessed boxes and parts at the rim.
- `allow: { part: true }` in `auditOrExit` works again (it threw on a non-array).
- `SKILL.md`: the WebGL beam is the look and the SVG renderer only the no-WebGL fallback and static export; step 2 counts the parts against the maker's list and reasons every part; step 3 says phones are shown from the back; the gate list has `inventory` and the inner-wall `containment`. `references/research.md` section 1c, `references/inventories.md` (phone lens positions), `references/verify.md` and `references/kit.md` updated.

## 2026-10-12, fourth cut

### Changed

- `examples/iphone-17-pro/` laid out from the Internal View in Apple's repair manual: three lens barrels on the plateau (main left of centre, ultra-wide below, telephoto top right over its tetraprism), the board strip under the block with its connector row on the left, the bottom speaker bottom-left and the Taptic Engine bottom-right. The first build had two lenses and the board in the wrong place.
- `SKILL.md` step 2 now requires looking at the layout pictures (downloaded and viewed), measuring positions off them, counting the exterior against the spec sheet, and comparing the capture with the picture before shipping; step 11 requires the first delivery to be complete. `references/research.md` has the recipe and names manufacturer repair manuals as the first source; `references/inventories.md` lists what each kind of object contains.

## 2026-10-12, third cut

### Added

- `examples/iphone-17-pro/`: 30 parts in about 3,100 primitives with six sources on the card; the first example built entirely under the geometry gates.
- Geometry gates in `kit/audit.mjs`: `containment` (every part inside a housing unless declared `outside`), `support` (nothing floats), `faces` (a shell's outlines agree on their shared axis and no smoothing overshoots its points), `size` (the model matches the declared product size), a `sources` check, burnt-region listing in `coverage`, and per-view `maxEmpty`. Every example declares `outside`, `size` and `sources` and passes.
- `frame` takes explicit `u` and `v` axes; `gearTrain` takes `dir`; `beamInstanceExtremes`, `beamInstanceBounds`, `beamHullSdf` and `beamSmoothPoints` are exported for the gates.

### Fixed

- Faults the gates found: the X-T5's battery laid across the body, its top casting above the stepped top plate, its mid frame, base and side plates beyond the covers, its card board through the top, its mic holder and antenna in the hump, side bosses pointing outward, a gear train through the mount, a hinge pin through the side; the Dyson's handle outline smoothed into a bulge and wires outside the neck; the dryer's duct past the nozzle and wires in the groove between barrel and handle; the mouse's profile smoothing, standoffs at the wall and button plates through the dome. Cylinder bounds were inflated along their axis; solid hulls reported padded bounds.

## 2026-10-12, second cut

### Added

- `kit/audit.mjs`: the coverage audit. `auditOrExit` now casts the beam through every cell of the housing's silhouette, reports the empty fraction and the largest empty regions in millimetres, and fails over `maxEmpty`.
- Structure parts in `kit/parts.mjs`: `frame` (cast plate with cutout, ribs and bosses), `bracket`, `screwField`, `shaftWithClips`, `eClip`, `leafSpring`, `clickRing`, `gearTrain`, `dcMotor`, `flexBoard`; material `opticalglass`.
- `SKILL.md`: the structure rule ("the parts that hold the parts", "nothing floats", "the chassis is the picture"), higher part minimums (25–40 for a Figure, 40–80 for a Hero), and the coverage audit in the workflow.

### Changed

- `examples/fujifilm-x-t5/` rebuilt with its structure: front casting, mid frame, top casting, base plate, end plates, sensor cage and grip frame with their ribs, bosses and screws, and every mechanism on its mounting (click rings, leaf springs, shafts with E-clips, the shutter's charge motor and gear train, flex boards with traces, door latches, the viewfinder housing). 35 parts, about 2,350 primitives; the housing is 6% empty in the top view and 4% in the front view.

## 2026-10-12

### Added

- `examples/fujifilm-x-t5/`, a Hero: an X-T5 with the XF 35 mm f/2, 28 parts in about 1,150 primitives, with eight sources on the card. Materials `magnesium` and `polyimide`.
- `references/research.md` and a mandatory research step in `SKILL.md`: scour teardowns, repair guides, patents, FCC photos, marketing cutaways, real radiographs and datasheets before modelling; keep a parts ledger with a source per part; never assume.
- `plateHtml({ sources })`: a sources block under the legend, and `SOURCES` lists on every example.

### Changed

- `examples/dyson-supersonic/` rebuilt from its sources: the control electronics are a ring-shaped board round the duct at the inlet end of the body (US 9,681,726 B2), the heater is annular round the duct with a thermal barrier upstream, the motor sits on two annular rubber seats (US 2015/0157106 A1), the screws follow the iFixit guide, and the handle's invented inverter board is gone.
- The hair dryer, mouse and watch captions now say what is generic or typical, and cite their sources.

## 2026-10-11, third cut

### Added

- Outlines with holes: a face's or an `outline` primitive's outline may be a list of loops; inner loops are holes in the hull and in the SVG fill (even-odd). Every built page gained `fill-rule`/`clip-rule` attributes on its shells from this change; the pictures are unchanged.
- `examples/dyson-supersonic/`, a loop-headed dryer with side and front rest views, 18 parts in about 350 primitives, modelled from public teardowns with approximate dimensions.

## 2026-10-11, second cut

### Added

- `kit/beam.mjs`, the WebGL beam: every primitive drawn as a quad whose fragment shader computes the beam's exact 3D chord (sphere, capsule chain with inclusion–exclusion, cylinder and tube, rounded box, lens) and sums `μ·t` into a float buffer; the housing as a visual hull from its outlines, integrated through baked distance fields with ribs clipped to the outline; a post pipeline (penumbra, unsharp mask, quantum noise, windowed characteristic curve, halation, vignette, theme colours, hover accent); picking on the CPU; view matrices and quaternion helpers for turning.
- `kit/live.mjs`, `mountXray`: the live page in one call, with drag to turn, the kV tour centred on the figure's default, rest-view buttons, hover and legend identification, keyboard, reduced motion, and the SVG fallback when WebGL 2 float buffers are missing.
- `strip`, an oriented flat primitive (width along an axis, thickness across), in both renderers and the audit.
- Mechanical parts in `kit/parts.mjs`: `gearWheel`, `pinion`, `arbor`, `spiralStrip`, `mainspringBarrel`, `balanceWheel`, `escapement`, `jewel`, `bridge`, `crown`, `watchHand`, `bladeRow`, `turbineDisc`; materials `ruby`, `sapphire`, `leather`, `titanium`, `nickel`.
- `examples/wristwatch/`, a hand-wound watch through its dial, 20 parts in about 770 primitives: the parts-first reference.
- `scripts/shoot.mjs --drag`.
- `references/webgl.md`.

### Changed

- `SKILL.md`: the beam is WebGL, the figure turns, and the standing rule is "every part the real thing has". Sizes and times updated.
- The examples are 3D-true models mounted with `mountXray`; `only` is now an SVG-fallback hint and `skipBeam` keeps an SVG-only stroke out of the beam.
- The hint and readout corners clamp to 50% and 48% so a long part label can't collide with the hint.

## 2026-10-11

### Added

- The skill: `SKILL.md` with the workflow (size it, truth first, choose the film, parts list, model in millimetres, render and audit, frame, make it live, verify) and the craft rules.
- `kit/xray-kit.mjs`: the attenuation model (`alphaOf`, `MATERIALS`, `hardness`), four axis-aligned views, the primitives `box`, `cyl`, `tube`, `sphere`, `lens`, `wire`, `coil`, `outline` and `shell` with their thickness profiles as shared gradients and banded strokes, bleach for recesses, `render`, `fitView` and `fitViews`, the exposure audit (`exposureReport`, `auditOrExit` with `allow`), and the card and page builders with `XRAY_CSS` (film and print themes, hover accent through a flood filter, grain and focus filters).
- `kit/parts.mjs`: `Model` and the compound parts: screw, spring, pcb, chip, smd, capacitor, crystal, inductor, connector, tactSwitch, microswitch, led, battery, motor, speaker, lensGroup, cable, grille, heater, fan, magnetRing, bearing, gear, encoder, scrollWheel, usbPlug, mainsPlug, standoff, rib.
- `examples/computer-mouse/`: a wired optical mouse with top and side views, 19 parts in 300 primitives.
- `examples/hair-dryer/`: a hair dryer from the side with its cord and plug, 17 parts in about 220 primitives.
- `scripts/shoot.mjs` (headless Chrome stills, phone, hover, keys, close-ups, reduced motion) and `scripts/inline-kit.mjs`.
- `references/`: physics, craft, kit, motion, verify and a walkthrough of the hair dryer.
- `evals/evals.json` with five prompts.
