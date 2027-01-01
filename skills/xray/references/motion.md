# Motion and interaction

An X-ray figure has two physical controls, the tube voltage and the object's orientation, and one question the reader asks of every bright thing: what is that? `mountXray` (`kit/live.mjs`) answers all three; every example is one call to it. This page says what it does and why, so a custom page can keep the same feel.

## Principles
- **The beam is re-rendered, not animated.** The page embeds the primitive list (`PRIMS`), the rest-view fits (`FITS`) and the kit (`pageScript()`). With vgpu or WebGL the beam renders every frame something changes (kV, orientation, the hot part) in a few milliseconds. On the SVG fallback `render(PRIMS, { view, kv, fit })` replaces the `.xr-beam` group and the gradients, keeping the filter definitions in front.
- **Turning.** The orientation is a quaternion; a drag pre-multiplies the target by rotations about the screen's axes (0.008 rad per px), the current one slerps toward it (τ = 0.3 s), the rest-view buttons set it to a named view and Escape returns to it. Under reduced motion it cuts.
- **Quantise before you paint.** Round the kV to the nearest 0.5 and re-render only when the rounded value changes, so an eased slide doesn't paint sixty identical frames.
- **Time-based easing.** `soft += (target − soft) · (1 − e^(−dt/0.22))`, `dt` clamped to 1/30 s, and the beam is drawn at `soft` rounded to half a kilovolt. Round only what you draw: rounding the eased value itself throws away every step under a quarter, and the kV then stops short of its target. Under reduced motion jump straight to the target.
- **Sixty pictures a second, slow motion included.** Redraw whenever the object has moved a tenth of a pixel. Waiting for a bigger step makes every slow movement stutter, and slow movements are most of what a figure does by itself. End a turn at a small steady speed (0.03 rad/s) so it arrives exactly on the view and the figure can come to rest. `node scripts/pace.mjs page.html` counts the moved pictures in each motion (`references/verify.md`).
- **One scale across views.** `fitViews` gives every view the same scale, so flipping between top and side changes the picture without changing its size.
- **Idle tour.** After load, and (unless `tours` counts them) again once the reader has left it alone for 5.2 s, the kV breathes `kv0 + swing·sin(0.45·t)` around the figure's default (`swing` up to 22 kV, less near the slider's ends), a 14 s cycle that shows the plastic fading in and out, and the beam rocks the object about 8° on two axes. Resume from the phase that matches the current kV so it doesn't jump. No tour under reduced motion.
- **Sleep.** The loop runs only near the viewport (an `IntersectionObserver` with 120 px of margin; trust the newest entry) and ends by itself when the kV has arrived and no tour is on.

## Identification
- **Hover a part.** With the beam, `beamPick` casts the pointer's ray through the model and names the part with the most density under it; the shader then tints that part's own density toward `--xray-accent`, so the highlight keeps the radiograph's look. On the SVG fallback every part is a `<g class="xr-part">` and CSS tints it through the `#xr-accent` filter. Either way the part's legend line gets `data-hot` and the readout says `76 kV · Main board, 78 × 44 × 1.2 mm FR4`.
- **Hover the legend.** The same the other way: `pointerenter` on an `.xr-key` lights its part.
- **Touch.** A finger cannot hover, but a tap fires `pointerover` once, and that names the part. The stage sets `touch-action: pan-y`, leaving vertical swipes to the page.
- **Hover pauses the tour** for 5.2 s like any other interaction, so the part you are looking at doesn't fade away under you.

## Keyboard and accessibility
- The stage takes focus and presents itself as a slider (`role="slider"`), `aria-valuemin` 35, `aria-valuemax` 110, `aria-valuenow` the target kV and `aria-valuetext` in words (`side view at 72 kV`). Write the value text on key presses and view flips, not from the loop, so a screen reader isn't read a stream of numbers during the tour.
- Keys: `←`/`→` (and `↓`/`↑`) step 2 kV, with Shift 10; `Home` and `End` go to 35 and 110; `V` flips to the next rest view; Escape returns the object to the rest view. The range input under the film is a second, native control for the same target, so it works with a screen reader and on touch.
- Keyboard focus is drawn as a thin ring 6 px outside the stage, in the muted ink (`XRAY_CSS` has it).
- The picture itself is labelled as an image, in a sentence that says what the object is and what can be seen inside it.

## Writing your own loop
`mountXray` has one; copy its shape if a page needs something it can't do. Keep a wanted voltage and a shown voltage. Each frame, move the shown one toward the wanted one by `1 − e^(−dt/0.22)` with `dt` capped at a thirtieth of a second, so a tab that was asleep doesn't jump. Keep the shown one unrounded and redraw when its rounding to half a kilovolt changes. Ask for another frame only while the two differ or the tour is running.

## Taking it apart
The object comes apart under the beam (`examples/iphone-17-pro/`):
- **Assemblies, not parts.** `M.assembly(id, label, move)` for each unit a repairer would lift out, with its real disassembly direction: a phone's display, battery, cameras and board lift off the front by different distances (outermost furthest), its back glass drops off the back, the frame stays. Every part names its assembly; a bridge part (a flex, a cowling, a screw) goes with the one it stays attached to.
- **One bend at most.** `M.assembly(id, label, move, { via })` goes straight to `via`, then round a corner of at most 40 mm to its resting place, at an even speed. `via` is the first point where the piece is clear of everything it came out of; measure it from the bounds of the two assemblies, because the gate checks every frame.
- **One spring per assembly**, value 0 home and 1 apart, stiffness 64 and damping 14.2 with four sub-steps, started 35 ms apart in the order of `M.explode(order)`; closing runs the reverse. Interrupt it and only the assemblies that have to turn round get new start times (`explodeToggle`); the last one out is the first one back.
- **The view follows.** While apart the camera eases to `explode.view` (`yaw`, `pitch` in radians from the rest view) and refits to the projected bounds of every shifted part, so the layers line up across the card. Space your move vectors so the layers clear each other on screen at that angle: a layer `w` wide seen at yaw ψ is `w cos ψ + t sin ψ` wide and moves `d sin ψ` per mm of lift.
- **The beam moves parts, not pixels.** Each part's shift is a uniform; the shaders move the part's primitives and its housings in 3D, so the radiograph of each layer stays true in every frame, and picking follows.
- **Selection.** The legend groups parts under numbered assembly buttons; hovering or focusing one lights every part of the assembly, clicking one takes the object apart and selects it, and the readout says what it is.
- **One source for the springs.** `kit/explode.mjs` is inlined into the page and imported by the audit, which replays the same springs frame by frame.
- **Reduced motion** jumps to the end state.

## Full screen
The site's preview has a button for it (`site/lib/fullscreen.ts`), and the pattern suits any page:
- Ask the browser for real full screen on the element that holds the stage, the readout and the controls, so all three come along. Style one attribute on that element, never `:fullscreen`; where the browser refuses (iPhones do), the same styles make a fixed layer over the page and nothing else changes.
- The controls become a bar floating at the bottom. Keep the readout above it at a fixed height, and pass the space both take as `foot`, so the object is centred in what is left.
- Pass `fill`. A viewBox made for a wide card leaves a phone a third of the size it could be on an upright screen.
- Raise the pixel budget (4.6 million here, 2.1 in the page) and let the viewer lower it while things move, since a full screen has three to four times the pixels of the card.
- Put the page back exactly: scroll position, focus on the same button, nothing left inert.

## Other motions worth adding
- **A part that moves.** A button pressed, a wheel turned, a lens racked out: change the primitive's position in `PRIMS`, call `beamPrepare` again and re-render. Because nothing occludes, a moving part needs no re-sorting.
- **A collimator.** A rectangular mask on the canvas that opens from the centre on load reads like a shutter and costs nothing. Keep it under 600 ms and skip it under reduced motion.
- **A turntable.** Set the rotation target each frame about the screen's vertical axis for a slow continuous turn; pause it on hover.
- **Dragging is honest about where it lands.** A radiograph has no near or far side, so an object turned over looks like its own mirror image (a right-handed mouse reads as left-handed). The drag is scaled to the figure's width (a full-width swipe is about 125°, on a phone as on a desktop), and once the object is more than 26° off its rest view the view buttons are no longer pressed and the readout says `turned`, or `seen from below` (the opposite of the rest view) when it has gone right over. Pressing a view button or Escape brings it back.
- **The near surface follows the finger.** The view frame is x right, y down, depth into the screen, so a drag to the right is a rotation by `-dx` about the screen's vertical axis and a drag down is `+dy` about its horizontal axis. The opposite signs still look like a rotation, because a transmission image has no near side, but the viewer's hand then tells them they are looking from above while the beam looks from below, and the object reads as its mirror image. Turned views also weight nearer material brighter and farther material dimmer (`cue`, up to 0.6, zero at a rest view), the depth cueing used for rotating angiograms.
