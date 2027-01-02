# Kit

The API of `kit/xray-kit.mjs`, `kit/beam.mjs`, `kit/live.mjs` and `kit/parts.mjs`, with signatures and examples. All are plain ESM with no dependencies; `scripts/inline-kit.mjs` bundles them into one string for a page (`pageScript()` is all of them).

## 1. Materials and the beam
| Function | What it does |
|---|---|
| `MATERIALS` | `{ name: { mu, label } }`, `mu` per mm at 60 kV. `references/physics.md` has the table. |
| `REFERENCE_KV` | 60. |
| `hardness(kv)` | `(60 / kv) ^ 2.2`, the factor on every `mu`. |
| `muOf(material)` | `mu` for a name, or a number passed through. Throws on an unknown name. |
| `alphaOf(mu, thickness, kv)` | `1 − exp(−mu · t · hardness(kv))`, floored to 0 under 0.002 and capped at 0.999. The whole rendering model. |

## 2. Views and fitting
| Function | What it does |
|---|---|
| `VIEWS`, `viewOf(name)` | `top`, `bottom`, `side`, `front`, `above`, `below`, `back`, `right`, `rear`, `edge`, `elevation`, `profile`: which world axes map to screen `u` and `v`, their signs, and which axis is the beam (`d`). In a right-handed z-up model, `top` and `below` (the same mapping) look up from below with +y down; `above` looks down with +y up; `side`, `back` and `elevation` look along +y (`elevation` is a standing figure seen from the front when it faces -y); `front`, `right`, `rear`, `edge` and `profile` look along -x with +y right. Views that share a mapping share a shell's faces (`faces` names the one they use). The `handed` gate checks each against a picture. |
| `project(point, view)` | `[u, v]` in world units. |
| `axisVector(axis)` | `"x" \| "y" \| "z"` or a vector → a unit vector. |
| `fitView(prims, view, width, height, pad)` | `{ scale, ox, oy, bounds }` that fits every visible primitive's bounds into the viewBox. |
| `fitViews(prims, [names], width, height, pad)` | One fit per view, all at the smallest scale, each centred. Use it whenever a figure has more than one view. |
| `screen(point, fit, view)` | World point → viewBox coordinates. |

## 3. Primitives
Each is a plain object (`kit/parts.mjs` has constructors). Common fields: `material` (a name from `MATERIALS` or a number), `density` (a factor on `mu`; negative means bleach, painting toward the film), `only: ["top"]` (views it appears in), `part` and `label` (set by `Model.add`).

| Primitive | Fields | Drawn as |
|---|---|---|
| `box` | `at [x,y,z]`, `size [w,d,h]`, `r` (corner radius, applied when the beam runs along `rAxis`, default `z`), `hollow` (wall) | a rounded rect at the size along the beam; hollow: a rim band at full depth and a face at `2 · wall` |
| `cyl` | `at`, `axis`, `r`, `length`, `round` | along the beam: a disc at `length`; across: a rect with the chord gradient and elliptical caps when tilted |
| `tube` | `cyl` fields plus `inner` | along: an annulus; across: the tube-chord gradient (two rails) |
| `cone` | `at`, `axis`, `r` and `r2` (outer radius at the − and + end), `inner` and `inner2`, `length`, `arc: [from, to]` in degrees | a tapered ring, or a slice of one. The beam solves it exactly, so it is as sharp and as cheap as a box. About the x axis 0° is +z and 90° is −y. Use it for every turned or curved part: casings, disc webs, cowl halves, tiles, saddle brackets, manifold segments |
| `array` | `axis`, `at`, `count`, `of: [primitives]`, `phase`, `sweep` (degrees, 360 by default), `skip: [indices]` | the listed solids repeated round an axis: a blade row, a bolt circle, a ring of nozzles. It is stored once and copied when the page loads, so 4,000 blades add a few lines to the file. Solids only, no shells or outlines |
| `sphere` | `at`, `r` | a disc with the radial chord gradient |
| `lens` | `at`, `axis`, `r`, `thick`, `edge` | along: a disc brightest at the centre; across: a lenticular silhouette with the disc's chord across it |
| `lens` with `rise` | `lens` fields plus `rise [back, front]` | a cylinder `edge` long with a spherical cap on each end, `rise` mm high; the beam renders the caps exactly. `lensElement` builds on it, with a negative cap for each dished surface |
| `wire` | `points [[x,y,z], …]`, `r`, `bore` (inner radius: a hollow pipe with two bright walls), `smooth`, `tension`, `sheath { r, material }` | four concentric strokes with the chord profile; the sheath as the tube profile around it |
| `coil` | `at`, `axis`, `r`, `length`, `turns`, `wire`, `phase` | across: a sinusoid with the wire's chord; along: a ring `turns` deep |
| `outline` | `points [[u,v], …]` in one view's screen units, `thickness`, `smooth`, `close`, `evenodd`, `stroke` (width: draws a band instead of a fill) | a 2D area at a stated thickness |
| `strip` | `points [[x,y,z], …]`, `axis`, `width` (along the axis), `thick` (across), `smooth` | a flat band: a gear tooth, a spoke, a mainspring turn, a hand, a blade. It reaches half its thickness past its first and last point, so end the points that much short where the length matters |
| `shell` | `faces { view: { outline, depth, from, draft, fillet, ribs, smooth, tension, faces } }`, `wall`, extra `open: ["+z"]` | the faces at `faces · wall` (default 2) plus the rim bands and ribs, clipped to the outline; `from` is where the extrusion starts along the face's axis (default centred); `open` names the sides (`"+z"`, `"-y"`, …) that a separate part closes (a display, a base plate), so the containment gate lets parts reach that plane |
| `shell` with `surface` | `faces { surface: { box: [x0, y0, size, size], n, top, bottom, capTop, capBottom, fillet } }`, `wall` | a housing from measured surfaces (a 3D scan's top and bottom heights over an n × n grid, `top` and `bottom` arrays, row by row from y0): the solid runs from the bottom surface to the top one, the wall is the band `wall` inside it measured square to the surface. `capTop` / `capBottom` is a parting surface (an array, or `{ follow: "top" \| "bottom", offset, min, max }`) that bounds the solid but not its cavity, so two shells split along it draw no skin there (a mouse's lower case takes `capTop`, its top shell `capBottom`). A side may have only its cap and no `top` or `bottom`: the body is cut there and stays open. At most three faces per shell, outlines and surfaces together. |
| `shell` with `lathe` | `faces { lathe: { profile: [[x, r], ...], inner } }`, `wall`, `{ open: ["-x", "+x"] }` | a body of revolution about the x axis (a casing, cowl, inlet, nozzle, spinner): `profile` is the outer radius along x; with `inner` the solid is the annulus between them, so both skins get the wall (a nacelle's double skin). Add a `top` face (a plan rectangle) to keep only one half, for cowl halves that open sideways. Put the axis on x through the origin. With `wall: 0` it is solid between `profile` and `inner`, which is the way to draw a stepped barrel or a turned ring. |
| `shell` with `radial` | `faces { radial: radial(centre, reach, n), hollow: radial(centre, reachInside, n), side: { outline, depth, trim: true } }`, `wall` | a closed body, given by how far its skin lies from a centre in each direction (`reach([dx, dy, dz])` in mm): a helmet's bubble, a light bulb, an ear cup. `wall` is the thickness, square to the skin. Faces with `trim: true` cut it open, two at most. Where the thickness varies, pass the inner skin as `hollow`, with the same centre and the same `n`, and `wall: 0`: a picture tube is 7.5 mm thick at the screen and 1.4 mm at the neck. Never build a hollow body from a solid and a negative solid: only the X-ray look subtracts negative shells, so in Depth it is a solid block that hides what is inside, and `sunk` misses parts that stand in the wall |
| `mountXray({ energy })`, `controlsHtml({ unit, min, max, step })` | `energy: { unit: "MV", ref: 6, exponent: 0.5, min: 2, max: 9 }` | a linac radiograph: the slider reads in MV and attenuation falls as (ref / E)^exponent; build the materials at their real attenuation at `ref` (densities scaled from the MATERIALS table) and audit at `kv: 60`. |
| `mountXray({ tours, density })` | `tours: 1`, `density: 1.5` | how many times the idle tour runs before the figure rests (endless by default; a counted tour is shorter and ends for good at the first touch), and the highest pixel ratio it draws at. The returned `pause(true)` stops it drawing: call it while the page scrolls, and create figures only once scrolling has stopped, or the page stutters. |
| order of calls | `M.mirror(axis)` first, then `M.explode(...)` | the take-apart directions are stored as given, so mirroring afterwards sends every assembly the wrong way. |

An `outline` (of a face or an `outline` primitive) may be a list of loops instead of one loop (`[[…outer], […inner]]`): the hull and the SVG fill then treat the inner loops as holes (even-odd), which is how a ring-shaped head gets its bore. A loop that crosses an edge or another hole only ever cuts: a screw hole over the edge of a board becomes a notch, two overlapping holes become one opening. It never adds material, so join two solid shapes with one outline or two primitives.

**Which outline goes on which face.** A face's outline is the object's *silhouette seen along that face's beam*: the `top` face sees along z, `side` along y, `front` along x. A vertical cylinder is a circle on `top` and a tall rectangle on `side`; a ring-shaped head whose bore runs along x is an annulus on `front` and a rectangle on `side`. Two faces intersect into the visual hull, so a wrong pairing collapses it.

Fields the beam reads and the SVG renderer ignores: `from` on a face, `z` and `view` on an `outline`, `skipBeam` (keep an SVG-only stroke out of the beam). Fields the SVG renderer reads and the beam ignores: `only`, `stroke` on an `outline`, `draft`.

Gradients are shared through `Defs` by a key of profile, `mu`, radii, foreshortening and kV, so a hundred identical screws cost one gradient.

## 4. Rendering
| Function | What it does |
|---|---|
| `render(prims, { view, kv, width, height, pad, fit })` | `{ body, defs, fit }`: the beam's SVG grouped by part (`<g class="xr-part" data-part data-label data-material>`), the gradients, and the fit used. Pass `fit` from `fitViews` for a stable scale. |
| `renderPrim(prim, ctx)` | One primitive's SVG. `ctx` is `{ view, fit, kv, defs, clipCount }`. |
| `figureSvg({ width, height, label, body, defs, grain, focus, standalone, className })` | The `<svg>`: filters (`#xr-focus`, `#xr-grain`, `#xr-accent`), the film rect, the beam group under the focus blur, the grain overlay. `standalone: "film" \| "print"` embeds the CSS. |
| `plateHtml({ fig, title, hint, readout, legend, caption, body, controls, sources, assemblies, riso })` | `riso: { paper: "cream" \| "sky" \| "rose", parts: [ids] }` picks the paper and the parts that print in pink in the Riso film. The page's figure: a header (`Fig n`, the title as the `h1`), the plate (the stage, a foot with the hint and the live readout, which carries `data-readout`, then the controls), and the side column (caption, parts as rows grouped by assembly, sources collapsed). Beside the plate on wide screens, stacked with the figure first on a phone. A part label is split at its first `: ` into a name and a detail. |
| `controlsHtml({ kv, min, max, views, apart, palettes })` | The kV range input (`data-kv`, `data-kv-value`), the view buttons (`.xr-view`) with more than one view, the colour switcher (`.xr-pal`, one per entry in `PALETTES`: film, bone, negative, heat, material, riso; `C` cycles them) and the take-apart button. |
| `pageHtml({ title, theme, body, script, width })` | A standalone document with `XRAY_CSS` inlined; `theme` is `"film"` or `"print"`. |
| `XRAY_CSS` | The tokens and classes; `kit/xray.css` is the same text. |

Low-level helpers, for custom shapes: `roundedRectPath`, `circlePath`, `ellipsePath`, `lensPath`, `polyPath`, `smoothPath`, `chord(r, x)`, `tubeChord(R, r, x)`, `bandProfile(thicknessAt, outer)`, `strokeProfile(d, thicknessAt, outer, mu, kv)`, `fillPath(d, alpha)`, `gradientPath(d, id)`, `attrs`, `escape`.

## 5. The beam (`kit/beam.mjs`)
| Function | What it does |
|---|---|
| `beamSupported()` | True when the browser has WebGL 2 with `EXT_color_buffer_float`. |
| `beamPrepare(prims, muOf, photoOf)` | `{ instances, count, hulls, parts, bounds }`: the primitive list as GPU instances (20 floats each), the hulls with their baked 256² distance fields, the part ids in index order, and the model's 3D bounds. |
| `beamMount(canvas, prepared, { theme, tune, preserve })` | Compiles the programs, uploads the instances and SDF textures, and returns `{ gl, resize(w, h), render(state, n), refine(n), meter(state), rayAt(px, py), done, destroy() }`. `state` is `{ rows, scale, offset, kv, hot, colours }`: the view matrix rows (right, down, beam), device px per mm, the canvas-px position of the world origin, the tube voltage, the hot part's index (1-based, −1 for none) and `{ base, tint, accent }` as RGB 0–1. |
| `tune` | `{ grain 1, scatter 0.12, sharpen 0.45, focus 0.3, throw 18, bright 1, samples 128 (256 on vgpu), seed 11, even 0, thin 0, edge 0 }`; `references/webgl.md`, section 5. `even` (0 to 1) draws the middle greys together and leaves black and white where they are. `thin` lifts thin plastic that glass or steel in the same picture would crush to black. `edge` draws the fine lines a fine-focus tube shows along the edges of plastic (`references/vgpu.md`, "Thin plastic beside heavy metal"). Both are for big hollow machines; leave them at 0 for dense objects. |
| `beamPick(prepared, rows, worldPoint, shifts, direction)` | The part id with the most density on the beam through `worldPoint`, or `null`. |
| `beamViewMatrix(name)` | Rows for `top`, `bottom`, `side`, `front`. |
| `beamQuatFromRows`, `beamQuatToRows`, `beamQuatMul`, `beamQuatAxis`, `beamQuatSlerp`, `beamQuatNorm` | Quaternion helpers for turning. |

## 6. The live page (`kit/live.mjs`)
| Function | What it does |
|---|---|
| `mountXray({ stage, prims, views, kv, fits, viewBox, parts, tune, preferSvg, explode, pose })` | Mounts the figure on `stage` (which holds a `<canvas class="xr-canvas">` and the fallback `<svg>`): is async; tries the vgpu beam, then the WebGL beam, else the SVG renderer; wires the kV slider, the view buttons, the legend, hover, drag, keyboard, the idle tour, the intersection observer and reduced motion. `views` are the rest views (the first is initial), `fits` from `fitViews`, `viewBox` `[width, height]`, `pose` how far a rest view is turned from straight on, in radians (`{ yaw, pitch }` for every view, `{ front: { yaw, pitch } }` for one), `parts` the legend rows (`Model.parts`), `explode` the object from `Model.explode` (tap, Space, Enter or the `[data-apart]` button takes it apart; Escape puts it together; `.xr-assembly-key` buttons select an assembly). Returns `{ flip(name), steer(kv), setHot(id), takeApart(open), beam }`. The stage gets `data-beam="webgl"` or `"svg"`, and `stage.__beamState` carries the projection (`rows`, `scale`, `offset`), the part `shifts` and `apart`, for captures and overlays. The SVG fallback does not come apart. |
| `prepareXray(prims)`, `mountXray({ prepared, prims })` | Does the slow half of mounting where it can't hold up the page, in a worker. Returns `{ prepared, buffers }`: post `prepared` with `buffers` as the transfer list and pass it on. `prims` may then be a function, asked only if the browser has no WebGPU. |
| `mountXray({ density, foot, fill })` | For a stage that changes size, such as one that goes full screen. Each may be a value or a function that is asked again on every resize. `density`: the highest pixel ratio. `foot`: CSS pixels at the bottom to keep clear for controls. `fill`: true fits each rest view to the stage by the object's own size instead of the viewBox, and eases between views. Dispatch a `resize` event after the stage has changed. |
| `data-settled` | An attribute the stage carries once the picture has finished developing and nothing moves. Wait for it before a capture; a fixed delay gives grainy pictures on a busy computer. |
| `kit/explode.mjs` | The springs shared by the page and the audit, so they cannot drift: `explodeInit(order)`, `explodeToggle(state, order, spring, open)` (interrupted part-way, only assemblies that must turn round get new start times), `explodeStep(state, dt, spring, calm)` (critically damped, `substeps` per frame), `explodeShares`, `explodeAt(assembly, share)` (where one assembly is: on a straight line, or straight out to `via` and then round one bend), `explodeShifts(explode, shares)`, `explodeReplay(explode, { reversals })`, `explodeReversals(explode)` (just before and just after each assembly's start time), `explodePrefixStates(explode)`. |

## 7. The audits (`kit/audit.mjs`)
| Function | What it does |
|---|---|
| `auditOrExit(prims, { view, kv, sources, ledger, size, shows, tone, judged, allow, maxEmpty, cell, threshold, coverage, outside, margin, gap, tolerance })` | The six after `kv` must be given, each as its value or as `{ none: "why" }` (`sources` has no `none`). Runs every gate in turn; prints each report and ends `audit passed` or exits 1. `maxEmpty` (0.3, or `{ view: fraction }`) is the allowed empty fraction of the housing's silhouette, `cell` (2.5 mm) the sampling grid, `threshold` (0.04) the attenuation beyond the shell that counts as "something there", `outside` the parts allowed to leave the housing, `size` the declared product size, `sources` the card's sources list, `parts` the legend rows (`Model.parts`) and `inventory` (`{ of, parts: [names], extras: [ids] }`) the manufacturer's parts list for the inventory gate, `margin` (0.3 mm) how far into the housing's wall a part may reach, `gap` (1 mm) the support tolerance, `tolerance` (0.08) the size tolerance. |
| `containmentReport`, `sunkReport`, `supportReport`, `explodeReport`, `facesReport`, `sizeReport`, `inventoryReport`, `toneReport`, `showsReport` | The individual gates, each returning `{ ok, text, … }`. `auditOrExit` also takes `seated` (pairs excused by `sunk`), `sunk` (0.5 mm), `touch` (0.3 mm), `ground` (part ids that hold everything when there is no shell), `explode` (the object from `Model.explode`). `--only=sunk,support,explode` on the command line runs only those gates while iterating (`exposure` stands for exposure, detail and coverage together), and `--shard=0/4` replays only the first quarter of the take-apart frames. |
| `ledgerReport(prims, { prepared, ledger, marks, parts })`, `ledgerQuery(prepared, marks)` | The ledger gate and its measuring function: `{ part, what: "size" \| "centre" \| "min" \| "max", axis, within }`, `{ mark, what }`, `{ mark }`, `{ distance: [a, b], dims }`. `auditOrExit` takes `ledger` (the parsed `ledger.json`) and `marks` (`M.marks`). |
| `toneReport`, `silhouetteReport`, `massReport`, `prescriptionReport` | Gates that run when `auditOrExit` is given their option. `tone: { views, even, middle, black, white, emptiest, reason }` (pass the figure's own `even`; a view's name as a key overrides limits for that view). `silhouette: { pictures: [{ name, eye, right, down, forward, focal, centre, perMm, points, mean, worst }], without: [parts], mean, worst, source }`: each picture is a fitted camera in the model's frame, `points` the traced outline in its pixels, `perMm` its pixels per millimetre at the object. `mass: { groups: [{ name, parts or not, grams }], within }`. `prescription: { part, axis, surfaces: [[name, station]], within, source }`. |
| `declaredReport(options)`, `judgedReport(prims, { judged })`, `modelMark(prims)` | `declaredReport` says which of the six are missing. `judged: { pictures: [{ what, kind, of, agree, within, model or source }], floor, reason }`: `kind` is xray, ct, photograph or drawing; `of` inside or outside; `agree` the share of tiles in percent, `within` how far parts lie off in mm; `model` is the mark `--record` writes (a hash of how many pieces each part has), and a number typed in by hand gives its `source` instead. `floor` is 70. |
| `envelope` | An option of `auditOrExit`: one closed shell that stands for the housing in the audit when the real one is several shells split at their part lines. It is never drawn. |
| `packPrims(prims, { digits, hoist })` / `unpackPrims` | Write a page's primitives compactly: numbers rounded (0.001 mm by default) and each large numeric array stored once (a scanned surface shared by two shells); `PRIMS = ${k.packPrims(prims)}` in the page script. |
| `kit/solids.mjs` | The solid model behind `sunk`, `support` and `explode`: `instanceSdf` and `hullSolidSdf` (signed distance of every primitive and housing; a shell is its wall band, open faces open), `partSolids` and `componentSolids` (each part, or each connected piece, as surface samples plus a gridded distance field with its negative primitives and negative hulls subtracted), `deepest(a, b, offset)` and `boxesOverlap`. |
| `coverageReport(prims, { view, kv, cell, threshold, maxEmpty })` | Casts the beam through every grid cell inside the housings' silhouette (hulls with a wall), sums every other part's density, and reports the empty fraction and the largest empty regions with their centres in screen millimetres. |

```
coverage · top view · 80 kV · 1086 cells of 2.5 mm inside the housing · 6.0% empty (under 4% attenuation beyond the shell)
  empty region 244 mm² at screen (-3, -52) mm
  …
coverage passed (limit 25%)
```

## 7b. The exposure audit (`xray-kit.mjs`)
| Function | What it does |
|---|---|
| `exposureReport(prims, { view, kv, ghost = 0.04, burnt = 0.985 })` | Per named part: primitive count, peak opacity (at the thickest point) and how many primitives saturate at their bulk thickness. Lists `ghosts` (peak under `ghost`) and `burnts` (every non-bleach primitive saturated). `text` is the printable report. |
| `auditOrExit(prims, { view: [names], kv, allow: { part: ["view"] \| true } })` | Prints the report for each view and exits 1 on any ghost or burnt part not in `allow`. Wire it to `--audit` in the build. |

```
exposure · side view · 60 kV · 19 parts · 300 primitives
  shell-top         1 prims  peak 0.47  burnt 0/1
  …
  weight            1 prims  peak 1.00  burnt 1/1  BURNT
ghost parts (peak alpha under 0.04): 0
burnt parts (every primitive saturated): 0
allowed after looking (not failing): weight
exposure passed
```

## 8. `kit/parts.mjs`
| Export | What it does |
|---|---|
| `Model` | `assembly(id, label, move, { via })` starts an assembly (its move vector in mm is where it comes to rest when apart; without `via` it goes there in a straight line, with it it goes straight to `via`, the point where it is clear of the machine, and then turns once); `part(id, label, material, assembly)` registers a legend entry in the current or given assembly; `add(prim, part)` and `many(prims, part)` tag primitives with the part; `prims` is the list to render; `legend(labelOf)` returns `[{ no, part, label, material, assembly }]`; `explode(order, spring, view)` returns the object the page and the audit share (`{ assemblies, order, spring: { stagger 0.035, stiffness 64, damping 14.2, substeps 4 }, view: { yaw, pitch } }`), checking that the order names every assembly. |
| `Model.mark(key, value)` | Registers a point or `{ min, max }` box under a name for the ledger to measure (`M.marks`). |
| `roundPolygon(points, r, n)`, `squircle(w, h, r, cx, cy, { n })` | A traced polygon with every corner filleted; a rounded rectangle with continuous-curvature (superellipse) corners, as phones and cameras are drawn. |
| `box, cyl, tube, sphere, lens, wire, coil, outline, shell` | Primitive constructors: `box(at, size, material, extra)`, `cyl(at, axis, r, length, material, extra)`, `tube(at, axis, r, inner, length, material, extra)`, `sphere(at, r, material, extra)`, `lens(at, axis, r, thick, edge, material, extra)`, `wire(points, r, material, extra)`, `coil(at, axis, r, length, turns, wireR, material, extra)`, `outline(points, thickness, material, extra)`, `shell(faces, wall, material, extra)`. |
| `turned(axis, loop, material, { at, arc })` | Any turned part from its cross-section: `loop` is a closed list of `[x, r]` points (or several loops, the inner ones holes), cut into exact tapered rings. Trace the section off a drawing and pass it in: a turbine disc with its rim, web, bore and drive arm is one call. |
| `aerofoil(axis, count, sections, material, { chords, phase })` | A row of real blades. Each section is `{ r, x, stagger, chord, thick, camber, lean }` from root to tip; the blade twists and bows between them. |
| `band(points, width, thickness, material, { view, z, close })` | A flat band along a line of points in one view's plane, with clean mitred corners: a bent spring plate, a bracket, a flex, a gasket (`close: true`). `strip` is for bands that stand on edge. |
| `cone(at, axis, [r, r2], length, material, { inner, inner2, arc })`, `array(axis, count, of, material, { at, phase, sweep, skip })`, `pipe(points, r, wall, material)` | Constructors for the primitives above. |
| `screw(at, axis, { headR, headH, shankR, length, pitch, drive, material })` | Head, shank, thread rings, bleached drive (`phillips`, `slot`, `hex`). |
| `spring(at, axis, r, length, turns, wireR, material)` | A coil. |
| `pcb(at, [w, d], { thickness, traces, vias, holes, copper, trace })` | Board, traces (copper at foil thickness), vias, bleached holes. |
| `chip(at, [w, d, h], { pins, pitch, die, pinLength, sides })` | Body, die, lead frame, pins, bond wires. |
| `smd(at, [w, d, h], { material, ends })` | A passive with solder ends. |
| `capacitor(at, axis, r, length)` | Can, foil roll, rubber bung. |
| `crystal(at, [w, d, h])` | A hollow steel can with the blank inside. |
| `inductor(at, axis, r, length, turns, wireR)` | Ferrite drum and coil. |
| `connector(at, [w, d, h], { pins, pitch, axis, pinR, pinLength })` | A hollow plastic body with brass pins. |
| `tactSwitch(at, { size, height })`, `microswitch(at, [w, d, h])` | Body, dome or lever, contacts, legs. |
| `led(at, { r, axis })` | Dome, cup, two leads. |
| `battery(at, [w, d, h], { tabs, layers })` | Pouch cell with electrode layers and tabs. |
| `motor(at, axis, { r, length, shaftR, shaftOut, magnets, windings, brushes })` | Can, caps, magnet ring, rotor, windings, shaft, brushes with leads. |
| `speaker(at, axis, { r, depth })` | Frame, magnet, pole plate, voice coil, cone. |
| `lensGroup(at, axis, [{ s, r, thick, edge, material, ring }])` | Elements along the axis with optional aluminium rings. |
| `lensElement(at, axis, { front, back, r, rim: [near, far], clear: [front, back], material, density })` | One ground element from its surfaces. All stations are mm along `axis` from `at`, with the front at the higher number: `front` and `back` where each surface crosses the axis, `rim` where it meets the edge, `clear` the radius of a dished surface. |
| `hookup(points, { r, sheath, insulation, smooth, tension })`, `coax(points, { r, core })`, `shielded(points, { r, cores, coreR, normal })`, `bundle(points, count, { spacing, normal, make })` | Wires as a teardown shows them: one insulated hookup wire, an antenna coax (jacket, faint braid, centre conductor), a shielded pair or trio, and a loom of parallel runs that bend together (`make(points, k)` draws each). All are limp. The inner cores of `coax` and `shielded` carry `inside: true`, so the ends check reads only the jacket. Route each with three or more points. |
| `cable(points, { cores, coreR, sheathR, spread, smooth, material, sheath, tension })` | A jacket with cores spread inside it. Limp: it never carries anything, and both ends must land on something rigid (the `support` gate's `ends`). Any `wire` with a `sheath`, or with `limp: true`, is limp too; a bare wire (a pin, a lead, a heat pipe) is rigid. |
| `grille(at, [w, d], { pitch, wireR, axis, material, round })` | A wire mesh in a plane. |
| `heater(at, axis, { length, width, runs, turns, coilR, wireR, board, across })` | Nichrome coils in parallel runs, spread along `across`. |
| `fan(at, axis, { r, hubR, blades, thickness, sweep, pitch })` | Hub and swept blades. |
| `magnetRing`, `bearing`, `gear`, `encoder`, `scrollWheel`, `usbPlug`, `mainsPlug`, `standoff`, `rib` | As named; see `craft.md`, section 4. |
| `strip(points, axis, width, thick, material, extra)` | The oriented band primitive. |
| `frame(at, axis, { w, h, thick, cutout, ribs, bosses, material, ribHeight, ribWall, bossR, bossBore, bossHeight })` | A cast plate normal to `axis` with an optional window, ribs as `[u0, v0, u1, v1]` standing on it, and bosses as `[u, v]` tubes: the chassis plates everything mounts to. |
| `bracket(at, axis, { w, h, thick, material, holes })` | An L-bracket of sheet metal. |
| `screwField(points, axis, options)` | A screw at each point, with one set of options. |
| `shaftWithClips(at, axis, { r, length, clips })`, `eClip(at, axis, { r })` | A steel shaft with E-clips at fractions of its length. |
| `leafSpring(at, dir, { length, width, thick, bow, up })` | A bowed strip. |
| `clickRing(at, axis, { r, width, notches, depth })` | A brass ring with bleached notches: a dial's or aperture ring's detent track. |
| `gearTrain(at, axis, [{ r, teeth, width, pinion, … }], { pitch })` | Gears meshing in a line from `at`, each on its shaft. |
| `dcMotor(at, axis, { r, length, shaftOut })` | A small can motor without brushes drawn. |
| `flexBoard(points, { width, traces, thick, trace, copper, across, normal, smooth })` | A polyimide strip with its copper traces, limp like a cable. By default it is 0.12 mm thick with 0.035 mm of copper, as a real one is; `trace` is half a trace's width: end it on the underside of its connector. Pass `normal: "z"` for a flex lying in a plane: its width then lies across every segment in that plane (a segment that rises along the normal keeps its neighbour's width direction), and the traces are mitred at each bend. |
| `box(at, size, material, { u, v, r, hollow })` | `u` and `v` rotate a box (the first two of its axes); `r` rounds its edges up to its smallest half-size. |
| `gearWheel(at, axis, { r, teeth, width, bore, rim, spokes, spokeWidth, hub, toothDepth, material })` | A rim, a hub, spokes and every tooth as a strip. |
| `pinion(at, axis, { r, leaves, length, material })`, `arbor(at, axis, { r, length })` | A leaved steel pinion; a pivoted arbor. |
| `spiralStrip(at, axis, { r0, r1, turns, width, thick, material, phase, per })` | An Archimedean spiral band: a mainspring, a hairspring, a clock spring. |
| `mainspringBarrel(at, axis, { r, height, wall, teeth, arborR, turns, springWidth, springThick })` | Barrel drum and lid, its teeth, the coiled spring and the arbor. |
| `balanceWheel(at, axis, { r, rimWidth, rimThick, spokes, staffR, staffLength, hairspring, coils })` | Rim, spokes, staff, roller, collet and hairspring. |
| `escapement(at, axis, { wheelR, forkLength, toward, material })` | A 15-tooth escape wheel and the pallet fork with two ruby pallets, pointing `toward` the balance. |
| `jewel(at, axis, { r, thick, setting })`, `bridge(at, [w, d], { thickness, r, screws, jewels, axis })` | A ruby in a brass setting; a brass plate with its slotted screws and jewels. |
| `crown(at, axis, { r, length, ridges, stemR, stemLength })`, `watchHand(at, axis, { length, width, tail, thick, angle })` | A ridged crown with its stem and tube; a tapered hand with its boss. |
| `bladeRow(at, axis, { r0, r1, count, chord, thick, stagger, width })`, `turbineDisc(at, axis, { r, thick, bore })` | A row of twisted blades; the disc they sit on. |

| `pieces(prims)` | How many solids the list draws once every `array` is copied round. Use it for the number on the card; `prims.length` counts an array of 4,000 blades as one. |

## 8b. `kit/settle.mjs`
Moves pipes, wires and looms out of each other. `craft.md`, "Dressing a machine", says when; `examples/rolls-royce-trent-970/settle.mjs` is a whole pass (327 runs in 45 seconds), and its result is saved to `routes.json`, so the build stays fast and repeatable.

| Export | What it does |
|---|---|
| `new Field({ cell }).solids(prims)` | Files every solid for fast distance queries; `cell` is in mm (60 for an engine, 2 for a phone). `.tube(points, r, tag)` files a run, `.gap(point, reach, skip)` gives the distance to the nearest surface and whose it is. |
| `settleRun(field, points, { r, gap, up, down, side, rise, slide, skip, lid, outward })` | Moves a run of radius `r` by the least that clears everything by `gap`. It may go `up` or `down` along `outward(point)` (away from the x axis by default) and `side` across, in steps of `rise` and `slide`, and takes the smoothest way through. `skip` is a set of tags it is allowed to touch: its own unit, the pipe it joins. `lid(point, r)` returns how far a point is past a ceiling. Returns `{ line, before, after, moved, at, hit }`: how deep it clashed before and after, the furthest it moved, and where and with what it still clashes. |
| `seatEnds(field, line, r, { fixed })`, `reachEnds(field, line, r, { fixed, skip })` | Cut both ends back to the surface they enter; carry both ends out to the nearest one. `fixed: [0]` leaves the first end alone, `[1]` the last. |
| `spaced(line, step)`, `thin(line, tol)` | Resample a line at even steps; drop points that move it less than `tol`. |

## 9. A minimal build
```js
import * as k from "./kit/xray-kit.mjs";
import * as p from "./kit/parts.mjs";
import { auditOrExit } from "./kit/audit.mjs";
import { pageScript } from "./scripts/inline-kit.mjs";

const M = new p.Model();
const shellPart = M.part("shell", "Housing, 2 mm ABS", "plastic");
const screws = M.part("screws", "Four screws", "steel");
M.add(p.shell({ top: { outline: PLAN, depth: 30, draft: 0.5, fillet: 4 } }, 2, "plastic"), shellPart);
for (const [x, y] of CORNERS) M.many(p.screw([x, y, 2], "z"), screws);

if (process.argv.includes("--audit")) auditOrExit(M.prims, {
  view: ["top"], kv: 60, parts: M.parts, sources: SOURCES, ledger: read("ledger.json"), size: [W, D, H], judged: read("judged.json"),
  shows: [{ what: "the scroll wheel", part: "wheel", of: ["wheel"], view: "top" }], tone: { views: ["top"] },
  handed: HANDED, wiring: { min: 8, to: ["board", "battery"] }, mechanics: { chains: [{ name: "wheel", parts: ["wheel", "axle", "bracket", "shell"] }] },
});

const fits = k.fitViews(M.prims, ["top"], 600, 340, 24);
const out = k.render(M.prims, { view: "top", kv: 60, fit: fits.top });
const svg = k.figureSvg({ width: 600, height: 340, label: "…", body: out.body, defs: out.defs });
const live = `mountXray({ stage: document.querySelector(".xr-stage"), prims: ${JSON.stringify(M.prims)}, views: ["top"], kv: 60, fits: ${JSON.stringify(fits)}, viewBox: [600, 340], parts: ${JSON.stringify(M.parts)} });`;
const body = k.plateHtml({ fig: "Fig 1", title: "…", hint: "Drag to turn · hover a part · ← → kV", readout: "60 kV · 2 parts", legend: M.legend((m) => k.MATERIALS[m].label), caption: "…", body: `<div class="xr-stage" tabindex="0" role="slider" aria-label="…"><canvas class="xr-canvas"></canvas>${svg}</div>`, controls: k.controlsHtml({ kv: 60, views: ["top"] }) });
writeFileSync("figure.html", k.pageHtml({ title: "…", theme: "film", body, script: pageScript() + live }));
```
`read` parses a JSON file beside the script. For a static SVG, skip the script and the canvas and write `k.figureSvg({ …, standalone: "film" })` to a `.svg` file.
