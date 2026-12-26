# The beam in vgpu

`kit/gpu/` holds the main renderer, built on [vgpu](https://vgpu.sh) (Vercel's MIT-licensed WebGPU library). It draws the same model with the same physics as the WebGL beam (`webgl.md`), adds a second look, and is what every figure uses when the browser has WebGPU. The page tries vgpu, then WebGL 2, then the SVG renderer; `data-beam` on the stage says which one ran (`webgpu`, `webgl` or `svg`), and `?engine=webgl` or `?engine=svg` forces one for testing.

## 1. Why there are two GPU renderers

The model, materials, exposure, ray geometry and picking are shared JavaScript in `kit/beam.mjs`. Only the drawing differs. WebGL stays because browsers without WebGPU would otherwise show the flat SVG. A change to the physics must be made in both, or the same figure looks different in two browsers.

Measured on an Apple M4 at 1,540 px wide:

| | WebGL | vgpu |
|---|---|---|
| iPhone 17 Pro, time until interactive | 3.5 s | 0.3 s |
| Rays per pixel in the finished still | 128 | 96 |

## 2. Building it

`kit/gpu/beam-gpu.js` is prebuilt and committed; building a figure needs no install. Rebuild it only after changing a `.wgsl` file or `beam-gpu.mjs`:

```sh
cd kit/gpu && npm install && npm run build
```

`scripts/build-gpu.mjs` joins the shader files listed in `RECIPES`, reflects them once (so pages carry no WGSL parser) and bundles everything into one script. Then rebuild the figures, because each page inlines it. WGSL reserves words GLSL does not (`from`, `target`, `mod`); a compile error appears in the capture's console output.

## 3. The X-ray look, stage by stage

1. **Trace.** `trace.wgsl` measures the outline distance maps on the GPU. This was seconds of JavaScript on a phone model. Outlines wider than a third of the object get 512 cells a side and thin double skins 1,024, because a skin thinner than one cell shows as ripples. A map covers its outline and a thin rim, and equal outlines share one: with 6 mm of empty margin round every part, a keyboard switch filled 317 MB instead of 13. The first time a reader points at the figure, a copy of 96 cells a side is read back for picking.
2. **Parts.** `part.wgsl` draws each primitive as one tight rectangle and measures its chord for four rays at once. One pipeline per primitive type, so no branching. **Bends are cut, not overlapped**: neighbouring pieces of a `wire`, `coil` or `strip` stop at the plane that halves the bend, so a cable is one smooth tube in Depth and a flat cable has no bright squares at its corners. `weld` and `splice` in `beam-gpu.mjs` do the same on the way to the graphics card for boxes of one part, material and cross-section that meet end to end (a bent sheet, a mainspring, a fan blade), and for wires that carry on from one another. The model, and so every gate, sees the pieces as you drew them. **By material** colours come from each part's own material, not from how much it absorbs: at the megavolts an engine needs, titanium and nickel absorb almost alike, and a density scale would otherwise turn metal into plastic.
3. **Shells.** `shell.wgsl` walks a ray to each wall by distance and interpolates both faces of the wall between samples, so a wall thinner than a step is still measured exactly. The step length varies from ray to ray; a fixed one draws contour lines. The four pixels of each 2 × 2 block take four evenly spaced lengths, and the set shifts with every pass, so what one pixel measures too thick its neighbour measures too thin. Random lengths also average out at rest, but a moving picture is a single pass and showed them as grain. Flat plates (`prism`) are walked in their own plane, which keeps traces finer than the fillet that WebGL rounds away.
4. **Expose.** The same five energies as WebGL, per ray, then summed.
5. **Haze.** `splat`, `settle`, `march` and `scatter` replace WebGL's blur: the object's mass is dropped into a 64³ grid, and for each patch of the plate points inside the object scatter towards it by the Klein-Nishina formula, dimmed on the way in and out. Thick parts throw more haze and it falls off with distance.
6. **Film.** Same grain, detail and exposure curve as WebGL.

## 4. The Depth look

An X-ray adds everything along a ray, so it cannot say what is in front. Depth keeps the transparency and adds the cues a radiograph lacks. It is not physically an X-ray; captions must not call it one.

- **Order.** `slabs.wgsl` records how much material sits in each of 16 slices from front to back. `shade.wgsl` then dims every surface by what lies in front of it. Nothing is sorted.
- **Light.** One key light from the upper left, soft shadows from the mass grid, and a bright rim where a surface turns away.
- **Edges.** Boxes, cylinders and plates get a bevel about 3 px wide. Without it, plates that face the reader share one brightness and merge.
- **Contact shadows.** `stack.wgsl` darkens a surface next to something nearer.
- **Opacity** is `1.7 × (density ÷ window)^0.72`: thin plastic stays visible and thick metal stays slightly transparent. Raise it and covers hide the inside.
- **Brightness** is metered separately, the first time the look is used.

Readers switch with the X-ray / Depth buttons or `D`. The buttons hide when vgpu is not running. Pass `looks: false` to `controlsHtml` to leave them out.

## 5. Performance

Measured on an Apple M4 at about 1.6 million pixels, for one pass:

| What | Time |
|---|---|
| 27,000 solids (boxes, cylinders, wires, cones) | 3 to 5 ms |
| The Trent: 87,500 solids, from the side | 13 ms |
| The Trent turned, 4 rays a pixel / 2 rays | 25 ms / 15 ms |
| 25 `lathe` shells | 15 ms |
| 28 `radial` shells | 17 ms (77 ms before they were solved directly) |
| 100 flat plates | 6 ms |

So detail is nearly free and shells are not. **Build turned parts from `cone` and `turned`, never from a `lathe` shell**, and keep shells for sculpted housings. If a figure is slow, count its large shells first.

What counts after that is area, not number. A pass costs what its rectangles cover, layer upon layer:

- **Big thin rings.** A casing 3 m across with a 2 mm wall covers its whole disc on screen and touches the beam only at the rim. `lineUp` in `beam-gpu.mjs` cuts every large ring into up to 40 arcs at upload, each in its own tight rectangle; seen edge-on it stays whole. The arcs add up to the ring exactly, and the cut faces are flagged so Depth doesn't shade them.
- **Padding.** A rectangle needs room for the blur and nothing else once its corners are projected exactly. Padding each arc by the depth of the whole ring put over a hundred empty pixels round every one, and cost more than the arcs saved.
- **Arithmetic per ray.** Do trigonometry in the vertex shader. Work from the ray's slope at the part's own depth (`sightAt`), which turns every dot product into a few additions. That halved the ring shader.
- **What nobody sees.** In Depth, find out how visible a surface is before lighting it.

`beam.render({ thin: true })` traces two rays a pixel instead of four while the object moves. Side by side at 3× you can't tell. The viewer turns it on for figures that need more than 8 ms a pass, and only lowers the resolution if that isn't enough, because a lower resolution is what readers notice as blur.

What made animations stutter, in the order it mattered:

1. **Sending frames faster than the card finishes them.** The page asked for a new pass on every screen refresh, so a heavy figure built up a queue seconds long. `live.mjs` now keeps at most two frames in flight while moving and one while refining. Do the same in any new loop: `await beam.settled()` tells you when the card is done.
2. **Starting too high.** An animation began with four passes a frame and took most of a second to notice. `gauge()` now times one pass at load and starts at what the machine can hold.
3. **Slow motion.** Time steps were capped at 1/30 s, so slow frames also played slowly. Springs now take more substeps instead.
4. **Skipping movements that looked too small.** The loop redrew only when the object had turned more than a set angle since the last picture, and that angle was 1.6 pixels at the edge of the film. Everything slow came in steps of 12 to 20 a second: the tour near the end of each swing, the last half second of a change of view. A view also stopped about 2° short of where it was going and never came to rest, because 5% of what was left was under the limit. The loop now redraws for a tenth of a pixel, and a turn ends at a small steady speed (`CREEP`, 0.03 rad/s), so it arrives. The kV had the same fault: it was rounded to half a kilovolt after every step, so any step under a quarter was rounded away. The picture stopped up to 3.4 kV short of the kV asked for, 9 kV after a tour, and the figure never came to rest. It now eases an unrounded value and rounds only what it draws. Slow motion is where stutter shows first; time it there, and never round or threshold the value you are easing.

Then come the ones that make a whole page feel slow, even where nothing stutters:

- **Working while nobody asks.** With `tours: 1` the figure rocks once, for nine seconds, and never again after the first touch. A tour that came back 5 s after every touch kept the card half busy for as long as the page was open.
- **Drawing everything again for a tint.** Pointing at a part adds light and nothing else, so `beam.tint(parts)` draws only the parts pointed at, into a small texture of its own (`glow.wgsl`), and lays it over the finished picture. The picture itself is drawn without a tint. With the pointer moving over the Macintosh, the page's own thread went from 40% busy to 15%.
- **More passes than anyone can see.** After 24 passes an X-ray differs from the long-run picture by about 0.1 of 255 on average, and 48 are enough for Depth. A third of them run at once; the rest leave pauses, because nobody sees them arrive.
- **Uneven gaps.** On a 120 Hz screen a figure that takes 10 ms alternates between one refresh and two, and that reads as stutter although it draws 90 pictures a second. The viewer draws every refresh only if a picture is cheap enough, otherwise every second one, and every third for a while if it keeps missing those: an even 60 looks smoother than an uneven 90.
- **New buffers for every movement.** A lower resolution used to mean new textures at the start and the end of each drag. Moving pictures now use a part of the same textures (`into` sets the viewport), and `film.wgsl` enlarges them with a cubic filter, so the canvas never changes size.
- **Preparing a figure on the page.** `prepareXray(prims)` does all of it that needs no graphics card, and its result can be posted from a worker: `const { prepared, buffers } = prepareXray(prims); postMessage({ prepared }, buffers)`. Pass it on as `mountXray({ prepared, prims })`, where `prims` may be a function that fetches them if the browser turns out to have no WebGPU. The page used to stop for 0.2 to 0.3 s per figure; now it doesn't stop. `site/public/figure-worker.js` shows it.
- **Holding memory out of sight.** 2.5 s after a figure leaves the screen it gives its textures back (`beam.doze()`), and draws itself again when it returns. The canvas keeps its last picture meanwhile.

Time a pass with the page's own loop stopped (replace `beam.render` and `beam.refine` with no-ops and call the originals), or its drawing is counted in yours. And count pictures drawn, not screen refreshes: a stalled figure still refreshes at 60. Hook `GPUQueue.prototype.submit` to count the real ones. Even that counts the passes that only sharpen a still picture, and they hid the steps above: `scripts/pace.mjs` sets `stage.__moved = []`, and the loop adds a time to it for each picture in which something moved.

A `radial` shell with one `wall` crosses a ray in smooth arcs, so `orbit()` in `shell.wgsl` reads the surface and its slope at about ten points and joins them with cubic curves; the walls are then found by arithmetic. It needs every other face of the shell to be a trim, or it falls back to walking.

A shell with a `hollow` skin has sharper corners than ten points can follow, so `hollow()` steps by where the slope says the next skin is, and never further than 1.2 times the distance to one. If a long step crosses a skin it goes back and takes a shorter one; between two points it joins value and slope with the same cubic curve. Walking by distance alone needed twice as many points, because it creeps away from every wall it has just passed. The trims are applied afterwards, to the walls it found: along a cut face a ray would otherwise take tiny steps and miss the wall behind it.

## 6. Limits

- vgpu needs WebGPU: current Chrome, Edge and Safari. Others get WebGL and no Depth look.
- Negative shells count in the X-ray look only. Give a hollow body real walls (`wall` or `hollow`), and cut holes with loops in an outline.
- Where the GPU cannot blend 32-bit floats, sums use 16-bit and very dense objects may band slightly.
- A WebGPU canvas cannot be copied with `drawImage` after its frame ends, and is blank in a screenshot taken while it is off screen. `shoot.mjs` scrolls it into view.
- While a heavy figure turns in Depth or in full screen, the resolution may drop by up to a quarter (up to a half on a very large canvas) to hold the frame rate, and comes back when it stops.

## Thin plastic beside heavy metal

A big hollow machine is hard to expose. The Macintosh Plus has a kilo of glass and a steel chassis in a case of 2.6 mm plastic, and one exposure for all of it leaves the case and the boards nearly black: 26% of its side view was. Two values of `tune` help, and both are 0 unless a figure asks for them:

- `thin: 1` lifts whatever is thinner than about 0.1 of optical density, and a little more where it differs from its surroundings, the way a digital plate is processed. Black stays black where there is nothing. In Depth, thin sheets become a little more opaque.
- `edge: 1` draws the fringes of phase contrast. Rays bend very slightly where the material changes, and a tube with a fine focus shows that as a thin light and dark line, strongest where plain absorption shows nothing: at the edges of plastic. The beam compares each block of four pixels with four pixels round it in the Compton part of the projection (it follows the electrons in the way, as the real effect does) and caps the difference, so steel doesn't drown the plastic. It has to be blocks of four: single pixels brought out the walk's own errors, three times the grain in a moving X-ray and eight times in Depth. In Depth each of the 16 slices is compared with its neighbours and the front ones count most; a plate crossing from one slice into the next is not an edge, so a line is drawn only where the total changes too. It costs nothing you can measure, and WebGL draws it as well in the X-ray look.

Without `edge`, the apple-shaped recess in the Macintosh's front, 1.6 mm deep, is a ghost. With it, it is an apple.

## Laying something over the beam

`mountXray({ overlay: { covers, paint } })` calls `paint(shot)` after every beam frame with the camera it used: `rows`, `scale`, `offset`, `w`, `h`, `shifts`, `share` and `frame` (from `beamFrame`). A renderer that projects with those lands on the beam exactly; `site/engine/solid.wgsl` shows the projection. While `covers()` is true the beam does not draw, so call `figure.redraw()` when it becomes false.

`pose: { yaw, pitch }` turns every rest view, `pose: { front: { yaw, pitch } }` only that one, and `density` caps the beam's pixel ratio for very large canvases.
