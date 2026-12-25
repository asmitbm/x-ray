# Walkthrough: the Logitech MX Master 3S

How `examples/mx-master-3s/build.mjs` was built, step by step, from the request to the passing audit. Use it as the pattern for any object, especially one whose shape is sculpted rather than boxy.

## 1. The request
"Using this skill, do Logitech MX Master 3S." A Hero figure: one object, three rest views, every part the real mouse has, taken apart in the order a repairer would.

## 2. Three research streams, in parallel
One agent per stream, each writing to the scratchpad (`references/research.md`, section 1d):

| Stream | Found | Used for |
|---|---|---|
| Exterior | Logitech's spec (124.9 × 84.3 × 51 mm, 141 g), Logitech's straight-on top and bottom renders, and a 0.1 mm 3D scan of the shell (Printables), rotated into the renders' frame and scaled ×1.0037; IoU 0.990 against both renders | the housing's real surfaces, every feature's place (wheel, slot, mode button, thumb wheel, side buttons, USB-C, sensor window, power switch, Easy-Switch, feet) |
| Components | iFixit's 3S guides and the MX Master 3 teardown, Bolt's full-resolution teardown via the Wayback Machine | the battery (Synergy AHB572535PJT-04, 500 mAh, 5.7 × 25 × 35), the nRF52832, the six boards, the flexes and harnesses, about thirty screws with their lengths |
| Inside | the same photographs, scaled by the millimetre ruler printed on the main board itself, and an overlay of the result back on the photograph | the board outline, every chip and connector, the battery tray, the wheel module, the screws under the feet |

No real radiograph of this mouse exists; the photographs and the scan are the truth.

## 3. A housing from the scan, not from outlines
A mouse is sculpted: an outline shell (the intersection of a plan and a profile) sat 3.5 mm above the real surface on average and 29 mm off at the thumb rest. So the shell takes the scan's own **top and bottom surfaces as height fields** (`surface: { box, n, top, bottom }`): over every point of the plan, the solid runs from the bottom surface to the top one, and the wall is the band 1.8 mm inside it, measured square to the surface.

Two things a height field cannot hold are rebuilt in the export: the scroll wheel and the mode-shift button stand in the scanned top (both are replaced by the shell round them), and the thumb wheel pokes out past the side wall (those columns stop 0.6 mm under the drum, the window's sill).

## 4. A parting that follows the shell
The mouse comes apart into a shallow lower case (the board and battery lift out of it) and a top shell (the buttons, the thumb wheel, the side and gesture boards hang from it). A flat parting at 6 mm sliced the thumb rest's thin top skin into the lower case, under the top shell's bosses, which could then never lift off; a lower one put the top shell's walls under the board's edge. So the parting is a **surface**: 6 mm round the board, dipping to 1.9 mm under the thumb rest's skin, given to both shells as a cap (`capTop` on the lower case, `capBottom` on the top shell, here `{ follow: "top", offset: -1.9, max: 6 }`). A cap bounds the solid but not its cavity, so neither shell draws a skin along the parting.

## 5. Openings cut through the real wall
Every opening is cut by marching rays from inside the cavity through the scanned wall (`band`, `wallCut` in the build): the wheel slot and the mode button from below, the thumb-wheel window and the side buttons from inside the side wall, the USB-C mouth, the sensor window and the switch openings in the floor, and a channel through the bridge between the thumb rest and the palm for the gesture board's cable. Each cutter is exactly as deep as the wall it meets (the `cutters` gate), and a cell whose corners are not all in the wall is split in four, down to an eighth of its size, so cutters stay inside sloped and thin walls.

## 6. The inside, registered and placed by construction
The board's photograph is scaled by its own ruler; the whole internal layout is then registered on the scan by one feature both share, the sensor lens over the sensor window (a 2.1 mm shift in y). Every height is built from what a part rests on: the floor is the bottom surface plus the wall, bosses stand on it, the board sits on its bosses, the battery's tray stands on the board and is screwed to bosses through the board's notches, the cell sits in the tray, the mode board hangs under the shell at the highest level the shell allows along its length. Where a measured position and the scanned wall disagree (the left-click strip, 4 mm too far left for the front-left wall; the board's rear corners over a rising floor), the build moves the part to fit (`nudgeIn`, the trimmed outline) and the ledger records it.

## 7. Connections
Cables and flexes are limp: the support gate never lets them carry anything, and every end must land on a connector, pad, terminal or the part it serves. The gesture board's three wires run through the cut channel; the coil's four wires leave the wheel bracket through a hole in its cheek, pass a ferrite bead (limp, carried by its cable) and land on J6; the encoder flex runs round behind the bracket to J4; the mode board's wide flex comes down past the battery to J5.

## 8. The gates, to zero
`node build.mjs --audit` failed about forty times on the way. A few representative failures:

| Gate | Failure | Fix |
|---|---|---|
| handed | the thumb wheel drawn right of the scroll wheel in `top` | the `above` view |
| containment | the side board's switches in the wall | the board set back until every corner clears the wall |
| sunk | the mode cap through a sliver of the shell | the scan's raised button flattened into the shell, the opening cut from rays started below the skin |
| cutters | slot cells overreaching on the sloped skin | finer cells, split where a corner leaves the wall |
| together | the top shell, a moving housing, left out of the graph | the gate counts housings whose assembly moves |
| explode | the top shell's walls sweeping through the board edge when the parting was flat | the parting surface |
| explode | spring overshoot (about 0.3% of the move) pressing a seated screw head into the nose | shorter moves, the head seated within the touch distance |

## 9. Look
`node scripts/layers.mjs examples/mx-master-3s/mx-master-3s.html --out shots/mx` and read every shot; `shoot.mjs --overlay` with Logitech's top render (ref box 671,208,1838,1940 at 13.86 px/mm) over the `above` view: the outline, the wheel, the mode button and the thumb wheel land on it, and the lettering reads the right way round. The first draft used `top`, which looks up from below a z-up model: the figure was a left-handed mouse, and nothing failed. That is now the `handed` gate: each rest view states one fact from a picture taken from that side (here, the thumb wheel left of the scroll wheel), and the audit checks the drawn figure against it.
