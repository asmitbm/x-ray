# Physics

What a radiograph really shows, and how the kit reproduces it with nothing but alpha compositing. Read this once; it explains every choice the craft rules make.

## 1. Attenuation

A beam of intensity `I₀` that passes through a thickness `t` of a material with linear attenuation coefficient `μ` comes out at

```
I = I₀ · exp(−μ · t)
```

Through several materials in a row the exponents add, so the transmissions multiply:

```
I = I₀ · exp(−Σ μᵢ · tᵢ) = I₀ · Π exp(−μᵢ · tᵢ)
```

The film (or detector) records `I`. On a classic film, more beam means darker, so dense parts are bright and empty film is black: that is the **film** theme. A printed or inverted scan shows dense parts dark on white: the **print** theme.

## 2. Why alpha compositing is the beam

Draw a part as ink of the film's "dense" colour with opacity `α = 1 − exp(−μ·t)`. Normal compositing of that ink over the film gives, per channel, `film · (1 − α) + ink · α`. On the print theme (ink black, film white) that is `1 − α = exp(−μ·t)`: the transmission. Stacking parts gives `Π (1 − αᵢ) = exp(−Σ μᵢ tᵢ)`: exactly the beam, in any order. On the film theme (ink white, film black) the result is `1 − Π(1 − αᵢ)`, the absorbed fraction, which is what bright-on-dark film shows.

So the kit never sorts, never clips one part against another, and never strokes an outline. `alphaOf(mu, thickness, kv)` is the whole rendering model, and `render` only has to work out `t` for each shape.

Two honest caveats. Browsers composite in the sRGB-encoded space, not in linear light, so the product is applied to encoded values; the picture is consistent and reads right, but it is a gamma-shifted radiograph, not a calibrated one. And 8-bit alpha floors at about 0.004, so `alphaOf` returns 0 below 0.002 and the audit calls anything under 0.04 a ghost.

## 3. Materials

`MATERIALS` in `kit/xray-kit.mjs` gives `μ` per millimetre at about 60 kV (the reference voltage), taken from mass attenuation tables times density and rounded. The ratios are what matter.

| Material | μ (1/mm) | What 2 mm looks like at 60 kV |
|---|---|---|
| air | 0 | nothing |
| foam | 0.004 | nothing |
| paper | 0.012 | nothing |
| plastic (ABS, PC, nylon) | 0.020–0.022 | 4 %: a ghost |
| rubber | 0.03 | 6 % |
| carbon (brushes) | 0.03 | 6 % |
| FR4 board | 0.055 | 10 % |
| mica | 0.06 | 11 % |
| glass | 0.07 | 13 % |
| crown glass (`crownglass`) | 0.062 | 12 % |
| light flint (`titaniumflint`) | 0.084 | 15 % |
| aluminium | 0.075 | 14 % |
| silicon | 0.08 | 15 % |
| ceramic (alumina) | 0.11 | 20 % |
| lithium cell (averaged stack) | 0.16 | 27 % |
| ferrite | 0.5 | 63 % |
| nichrome | 1.0 | 86 % |
| steel | 1.05 | 88 % |
| neodymium magnet | 1.1 | 89 % |
| phosphate crown (`phosphatecrown`) | 0.63 | 72 % |
| niobium flint (`niobiumflint`) | 0.74 | 77 % |
| lanthanum crown (`lanthanumcrown`) | 1.63 | 96 % |
| neodymium-iron-boron (`neodymium`) | 3.0 | 100 % |
| dense lanthanum glass (`lanthanumflint`) | 3.05 | 100 % |
| brass | 1.3 | 93 % |
| copper | 1.43 | 94 % |
| solder (SnPb) | 2.6 | 99 % |
| lead | 5.7 | 100 % |
| tungsten | 6.2 | 100 % |

Use the material the real part is made of. A screw is steel, a contact is brass, a trace is copper 35 µm thick, a cell is the averaged stack, a chip body is plastic with a silicon die and a copper lead frame inside. When a part is a mix, use `density` to scale `μ` (a laminated stator at 0.75, a plastic hub with glass fill at 1.3) rather than inventing a material.

**One heavy element decides the number.** At these energies attenuation climbs steeply with atomic number, so a dense lanthanum glass stops about 50 times more than a crown glass that looks the same. Whenever a material may hold something above about zinc (optical glass, magnets, solder, ceramic capacitors, phosphors, plated contacts), find its composition and work the number out from published mass attenuation tables at 60 keV: `μ = ρ · Σ wᵢ (μ/ρ)ᵢ`. `opticalglass` and `magnet` are averages kept for the older figures; use the named glasses and `neodymium` in new ones.

**Picture tubes are lead glass.** The front of a black-and-white tube holds about 5% lead oxide and its cone at least 10%; a colour tube has strontium and barium in front instead, and over 20% lead oxide in the cone ([US patent 6,820,443](https://patents.google.com/patent/US6820443B2/en)). So a tube is among the brightest things in the picture, and its wall must be right: no photograph shows it, but a data book's weight for a tube of that size does. The Macintosh Plus uses `glass` at density 4.6 with `grams: 2.9` for the cone and `opticalglass` at 0.75 in front.

## 4. Tube voltage

A harder beam (higher kV) is attenuated less by everything, and much less by light elements. The kit models it as one factor on every `μ`:

```
hardness(kv) = (60 / kv) ^ 2.2
α = 1 − exp(−μ · t · hardness(kv))
```

At 40 kV plastic walls come back and steel saturates; at 100 kV plastic vanishes and the structure inside a motor shows. The figure's slider runs 35–110 kV and the idle tour sweeps 38–82. The audit runs at the default 60.

The number on the slider is the beam's **average energy**. A tube set to 80 kV gives photons up to 80 keV with an average near 45, so a film shot at 80 to 100 kV matches 42 to 45 here. Keep that in mind when you compare with a real plate whose voltage is known. Choosing a higher value than the real plate is a legibility choice; say so in the caption.

## 5. Path length through each shape

`t` is the length of the beam's chord through the part, at the pixel being drawn. For each primitive, along the view's depth axis:

| Shape | Seen | `t` |
|---|---|---|
| `box` | any axis | the box's size along the beam, uniform; `hollow` makes a rim band at the full depth and a face at `2 · wall` |
| `cyl` | along its axis | its length, uniform, over a disc |
| `cyl` | across its axis | `2 · √(r² − x²)` across the width: brightest on the axis, zero at the edges |
| `tube` | along its axis | its length over an annulus |
| `tube` | across its axis | `2(√(R² − x²) − √(r² − x²))`: two bright rails at the walls, dim between |
| `sphere` | any | `2 · √(r² − ρ²)` radially |
| `lens` | along its axis | `t_edge + (t_centre − t_edge)(1 − ρ²/r²)`: a soft disc brightest at the centre |
| `lens` | across | a lenticular silhouette with the disc's chord across it |
| `wire` | any | the round wire's chord, as four concentric strokes whose widths and opacities follow the chord (`bandProfile`); a `sheath` adds the tube's chord around it |
| `coil` | across its axis | a sinusoid of the wire's chord, front and back turns both drawn, thickened by the helix's tilt |
| `coil` | along its axis | a ring, `turns` wires deep |
| `outline` | one view | a 2D area at a stated thickness, or a stroked band |
| `shell` | one view | the two faces at `2 · wall`, plus a rim: `wall` wide at `depth · draft`, then two softer bands at `depth · 0.1` and `depth · 0.035` out to the fillet |

A tilted cylinder (its axis not along or across the beam) is drawn with its projected length and the cross-chord divided by the foreshortening, plus elliptical end caps. That is exact for the body and approximate at the caps, which is fine for screws and pins at 30°; for a long body at a steep angle build it as a `wire`.

## 6. What the profiles buy you

- **The ghost shell with a bright rim** comes from the shell's `depth · draft` rim band: a 2 mm wall seen along 38 mm of housing is 19 mm of plastic, `α ≈ 0.34`. The two faces are 3.6 mm, `α ≈ 0.08`: a tint.
- **Two rails on every tube** (a motor can, a ferrite bead, a cable jacket, a battery can): the tube chord peaks at the inner wall.
- **A bright core inside a dim can**: the rotor is a solid cylinder and the can is a tube, and the sum has the rails and the core.
- **Threads**: thin rings of extra radius at the pitch, at half density, give the periodic bright notches along a shank.
- **A coil's zigzag**: a sinusoid drawn with the wire's chord profile, so every turn is a small bright bar where it runs across the beam.
- **A cell's layers**: `battery` lays alternating copper and aluminium foils 0.12 mm thick through the pouch, which read as fine parallel lines at the cell's own density.
- **Bleached recesses**: a part with a negative `density` paints with the film's colour at `α`, pulling the composite toward the film: a screw's cross, an encoder's slots, a board's holes. It is an approximation (a linear pull, not a division), close enough for small recesses inside a dense part.

## 7. The plate

What a film or a digital plate does to the summed transmission `T`, as the beam models it (`references/webgl.md`, section 5; `references/vgpu.md` for the traced haze):

- **Penumbra.** The focal spot has a size, so parts nearer the source blur more than parts on the detector.
- **Beam hardening.** A tube's soft rays are absorbed first. Thick metal compresses instead of clipping, so a battery shows its windings.
- **Scatter.** Compton-scattered rays land everywhere as a faint veil and lower contrast behind dense parts.
- **Edge enhancement.** Digital plates lift fine contrast in the log image.
- **Phase contrast.** Where plastic ends, rays bend by a few millionths of a degree. A fine focus and some distance to the plate turn that into a thin line beside the edge, and it shows plastic that absorbs next to nothing. `tune.edge` (`references/vgpu.md`).
- **Quantum mottle.** Photon noise grows as fewer photons arrive: `σ ∝ 1/√I` in the log image.
- **Automatic exposure.** The display spans the range of log transmission the object actually has, `L = (1 − e^(−toe·x))/(1 − e^(−toe))` with `x = −log10 I / window`, both metered from the picture.

The SVG fallback has only a Gaussian blur and a grain overlay and composites linearly, so it is flatter; it is the export path and the no-GPU path, not the look.
