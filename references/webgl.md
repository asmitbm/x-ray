# The beam in WebGL

This is the fallback renderer and the shared model; figures normally run on `vgpu.md`.

How `kit/beam.mjs` turns the primitive list into a radiograph, what each stage of the image pipeline is for, and how to extend it. The SVG renderer in `xray-kit.mjs` draws the same primitives with the same materials; it is the fallback when WebGL 2 with float colour buffers is missing, and the export path for a lone `.svg`.

## Contents
1. Why a GPU
2. The stages
3. Primitives and their chords
4. The housing as a visual hull
5. The image pipeline
6. Picking and the accent
7. Turning the object
8. Adding a primitive
9. Performance and limits

## 1. Why a GPU

The SVG renderer composites each part at `1 − exp(−μ·t)` with an analytic thickness profile per shape, viewed along one of three axes. That is physically right but it is still a picture made of shapes with edges, and it can only look along x, y or z. A radiograph is a line integral: at every pixel the beam's path through every part is summed, and the detector's physics (penumbra, scatter, noise, the film's curve) acts on that sum. The GPU does exactly that:

- Every primitive is drawn as a small quad, and its fragment shader computes the **exact chord** of the beam through the 3D shape (sphere, capsule, cylinder, box, lens) by ray–shape intersection, in any orientation. The chord times `μ` is added into a float buffer with additive blending. Order is irrelevant; nothing clips anything.
- The housing is drawn as a **visual hull** from its outlines, integrated along the ray through a baked distance field, so its rim brightens exactly where the beam runs along a wall, from any angle.
- A **post pipeline** turns the summed density into what a film or a digital plate shows.

Because the geometry is true 3D, the object can be dragged to turn, and the named views are just rest positions.

## 2. The stages

```
one sample: a point on the focal spot + a sub-pixel shift
  parts + shells ─→ dens (P, C, hot | class) ─→ expose: 5 energies ─→ + sum
repeat to 128 samples, then develop:
  sum / n ─→ read (−log10 I) ─→ spread ─→ blur ¼ ─→ blur 1/16 ─→ film ─→ canvas
```

| Stage | Program | What it does |
|---|---|---|
| parts | `BEAM_INSTANCE_VS/FS` | One instanced draw of all primitives. Rays leave a point source (`BEAM_GLSL_CONE`), so near parts are magnified and walls show their sides. Each part adds its photoelectric share `P` and its Compton share `C` separately. |
| shells | `BEAM_HULL_VS/FS` | One draw per hull, marched through its signed distance from a start that differs between the four pixels of each 2 × 2 block and between passes, so samples average to a clean wall instead of bands. A flat plate takes 1 to 44 steps by how far the ray slides across it, and a ray the distance field proves clear is dropped. |
| expose | `BEAM_EXPOSE_FS` | Turns path lengths into detector signal at five energies and adds it to the running sum. Averaging happens in intensity, as on a real detector, never in density. |
| read, spread, blur | `BEAM_READ_FS`, `BEAM_SPREAD_FS`, `BEAM_BLUR_FS` | Log signal, plus the scatter source `I · −ln I` blurred at two sizes. |
| film | `BEAM_FILM_FS` | Scatter, quantum noise, detail, exposure curve, palette, accent. |

`dens` and `sum` are `RGBA32F` where `EXT_float_blend` exists, else `RGBA16F`. `render(state, n)` starts a new picture with `n` samples; `refine(n)` adds more until `done`.

## 3. Primitives and their chords

All in world millimetres. The ray is `o + t·d` with `d` the beam; a chord is the length of the interval where the ray is inside the shape.

| Type | Instance data | Chord |
|---|---|---|
| sphere | centre, r | `ivSphere`: the quadratic |
| capsule | p0, p1, r, inner, p2, hasNext | union of the finite cylinder and the two end spheres (one interval, the shape is convex), minus the same for `inner`. A chain of capsules would double-count the overlap at every joint and read as beads, so each capsule also subtracts its intersection with the **next** capsule (`chordChain`): inclusion–exclusion, exact when only consecutive links overlap. The vgpu renderer cuts each link at the plane that halves the bend instead, which gives the same length and no seam. |
| cylinder | centre, axis, r, inner, half-length | infinite cylinder ∩ slab, minus the inner one. Handles the beam parallel to the axis (a disc). |
| box | centre, u, v, half sizes, rounding | three slabs in the box's frame; with rounding, the slab interval bounds a short sphere-trace from each end on the rounded-box distance field. |
| lens | centre, axis, r, thick, edge | cylinder ∩ slab ∩ two spheres whose radius comes from the sag `(thick − edge)/2` |

Converted from the model by `beamPrepare`: `wire` and `coil` become capsule chains (smooth wires sampled along their Catmull-Rom curve, coils at 10 links per turn), a `sheath` is a hollow chain around them, `strip` becomes a chain of oriented boxes (width along its axis, thickness across), a hollow `box` is an outer box plus an inner box with negative `μ`, and `outline` and `shell` become hulls. A negative `density` gives a negative `μ`: an exact subtraction in the float buffer, which is how recesses, drive slots and the mainplate's sinks are cut.

## 4. The housing as a visual hull

A `shell` gives an outline per view. Each outline is sampled along its smooth curve, rasterised to a 256² signed distance field over its padded box, and uploaded as a texture. In the shader the hull's distance at a 3D point is:

- one face: the 2D distance in that face's plane, extruded along the face's axis over `[from, from + depth]` with a fillet (`opExtrusion` with rounding);
- two faces: the smooth maximum of both extrusions. The intersection of the top plan and the side profile is the object's **visual hull**: the dome of a mouse comes from its profile, its sides from its plan, with no 3D modelling.

An outline may hold several loops; inner loops are holes (even-odd, after `beamNest` has turned holes that cross an edge into notches and joined holes that overlap), so a loop-shaped head is an annulus on its front face and its bore runs through the hull. Each face's outline must be the silhouette seen along that face's beam (a vertical handle is a circle on `top`, not on `front`).

The shell is the set of points where the hull distance lies in `[−wall, 0]`. The fragment integrates coverage of that band along the ray through the hull's bounding box. `wall: 0` makes a solid (the `outline` primitive: a base plate, a keycap).

Ribs are the only part of a shell that is not integrated: they become oriented boxes along their polyline, cut to pieces and kept only where the piece lies inside the outline, so they end on the wall.

## 5. The image pipeline

1. **Spectrum.** A tube emits a spread of energies, so soft rays are absorbed first and thick metal never goes fully flat (beam hardening). `beamBins(kv)` gives five energies around the set kV. Each material's attenuation is `P·(60/E)³ + C·KN(E)`; the split is the `photo` field in `MATERIALS`, fitted to NIST's tables. Plastic barely changes with kV and metal changes a lot. A megavolt figure passes `energy` and gets a flat spectrum, because at MV nearly everything is Compton.
2. **Cone beam and focal spot.** The source stands `throw` (18) half-widths away. `focus` (0.9) is the blur in CSS px at the part nearest the source; parts at the detector stay sharp.
3. **Scatter.** `scatter` (0.12) of the scattered light comes back as a wide veil. It replaces the old glow, which put halos round screws that no radiograph has.
4. **Quantum noise.** `grain` (1) scales noise that follows photon count: more behind dense parts, none in empty film.
5. **Detail.** `sharpen` (0.45) lifts fine and medium contrast in the log image, with a soft limit so edges get no dark outline.
6. **Automatic exposure.** `meter` reads a quick exposure of each rest view and of the taken-apart view, and sets the display window and curve from it (`beamExposure`). It is metered at the default kV, so moving the slider still brightens and darkens the picture. `bright` (1) shifts the mid tones. There is no `window` or `toe` to set.
7. **Palette and accent**, as before.

`tune` on `mountXray` overrides any of these. Leave it `{}` unless a capture shows a fault the model cannot explain.

## 6. Picking and the accent

Hover is answered on the CPU: `beamPick` casts the pointer's ray (`rayAt`, from the same point source) through every instance (the same chord maths in JavaScript) and every hull (a 48-step integration through the baked SDF in memory) and names the part with the largest `μ·chord` under the pointer, which is the part the reader sees there. The live code passes that part's index as `uHot`; the next render tints it. The legend's rows light the same way.

## 7. Turning the object

The view is a rotation `R` (rows: screen right, screen down, beam). Named views are fixed matrices (`beamViewMatrix`). The live code keeps a current and a target quaternion, slerps toward the target each frame (τ = 0.3 s), and a drag pre-multiplies the target by rotations about the screen's axes (`beamQuatAxis`, scaled to the canvas width). View buttons set the target to a named view; Escape returns to it. The idle tour holds still for 5 s, so the picture develops fully, then rocks the object a few degrees while the kV breathes. Under reduced motion the object cuts to the target.

Scale is the smallest fit across the named views (`fitViews`), so the object keeps one size while it turns; the rotation centre is the model's bounding-box centre.

## 8. Adding a primitive

1. Give it a `kind` and fields in the model (`kit/parts.mjs` constructor).
2. `beamPrepare`: convert it to instances (`push(type, mu, part, a1, a2, a3, a4)`) and grow the bounds. Prefer composing existing types (a gear is a tube plus strips) to a new shader type.
3. For a new shader type: add its chord to `BEAM_GLSL_RAY`, its bound to `BEAM_INSTANCE_VS`, its case to `BEAM_INSTANCE_FS`, and the same chord to `beamChordJs` for picking.
4. `xray-kit.mjs`: a `renderPrim` case for the SVG fallback and a `peakThickness` case for the audit.

## 9. Performance and limits

- The mouse (about 1,100 instances, 2 hulls) and the watch (about 2,400 instances) are light; hulls dominate. While the object moves, `mountXray` drops samples, then march steps, then resolution to hold the frame rate, and returns to full quality when it stops. On an M4 the Fold5 (about 11,000 primitives) moves at about 48 fps. The canvas caps the device ratio at 2.
- A very thin wall needs all 128 samples to come clean, so while the object moves the wall is drawn with a wider, softer filter and sharpens when it stops. Make a very thin shell an `outline` solid or a `box` instead.
- Capsule inclusion–exclusion is exact for consecutive links only; a chain whose links are shorter than the wire's radius double-counts a little. `beamSmoothPoints` samples 5 per segment, which keeps links longer than that for any real cable.
- A tilted rounded box uses 8 sphere-trace steps per end: fine for corner radii, not for a box that is mostly fillet.
- The display is a windowed log of a sum in sRGB-encoded space: consistent and realistic, not dosimetric. The K-edges of tungsten, lead and neodymium are not modelled, and scatter is a blur, not a particle simulation.
- The audit's exposure gate still uses the single-energy model, so it is a conservative check on visibility, not a prediction of the picture.
- WebGPU would run the same maths. It was considered in December 2026 and left out: the picture would not change, and it would add a second set of shaders to keep in step with this one.
- Without WebGL 2 float buffers the page falls back to the SVG renderer: named views only, the SVG's thickness profiles, no turning.
