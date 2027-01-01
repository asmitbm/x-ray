# What the beam sees

Read this before modelling any object, alongside `research.md`. A radiograph shows the sum of attenuation along each ray (brightness ≈ Σ μ·path). So the parts that show are the parts with metal in them, or long paths through plastic, not the parts a CAD tree lists first. Values below come from NIST XCOM tables at the effective energies of 40–100 kVp tubes (about a third to a half of the kVp).

## Linear attenuation, cm⁻¹

| Material | 30 keV (≈60 kVp) | 40 keV (≈80 kVp) |
|---|---|---|
| ABS, PC, nylon, PE, paper-phenolic board | 0.25–0.41 | 0.21–0.31 |
| PVC wire insulation | 2.2 | 1.1 |
| Rubber with carbon black, silicone | 0.8–0.9 | 0.45–0.5 |
| FR-4 board (brominated) | 4.1 | 2.0 |
| Aluminium, glass, alumina | 2.6–3.3 | 1.3–1.7 |
| Ferrite | 31 | 14 |
| Alkaline cathode / zinc-gel anode | 12.7 / 25 | 5.8 / 11 |
| Steel, NdFeB (below 43 keV) | 64–71 | 29–32 |
| Zinc | 86 | 38 |
| Copper, brass, nickel | 92–98 | 41–44 |
| Solder (tin above its 29 keV edge) | 300 | 142 |
| Tungsten | 439 | 206 |

Pairs within about 20% cannot be told apart by grey level: the unfilled plastics among themselves; aluminium, glass and FR-4; copper, brass and nickel; steel and NdFeB below 43 keV. Separate those by shape. NdFeB jumps to about three times steel above 44 keV.

## Rules

1. **Model every part in 3D and let the beam decide.** Never paint grey by part type.
2. **Plastic shows at its edges.** A 2 mm ABS wall face-on gives about 5% contrast; edge-on along a 15 mm rib it gives about 30%. Model the moulded structure, because that is what draws the object: walls, ribs, gussets, bosses, posts, clips, battery-bay frames, motor cradles and gearbox walls. Overlapping plastic layers add up.
3. **Every screw sits in a boss.** End-on, a screw is a saturated dot inside the grey ring of its boss. An empty boss or locating hole is a ring with a dark centre. Side-on, a screw shows thread serrations, its head and a darker cross recess. Draw the boss and the screw, and count them off the teardown.
4. **Every hollow cylinder has bright tangent edges.** Cans, tubes, sleeves, cells and motor cans have an edge path of about 2√(2Rt) against 2t through the middle.
5. **Every copper wire shows**, even 0.05 mm, brightest on its axis. PVC insulation is a faint sleeve at about a tenth of the core; PE and PTFE jackets are invisible. Wires sag, loop and end in bright solder blobs.
6. **Ranking at 60–80 kV:** tungsten > solder ≫ copper ≈ brass ≈ nickel > zinc ≈ steel > ferrite ≫ aluminium ≈ glass ≈ FR-4 > rubber > plastics.
7. **Thick metal clips white with grain at low kV.** AA cells, motor cores and end-on axles go white. Their structure shows only at their ends, or at a higher kV.
8. **Know the inside of every bought-in part:**
   - **AA alkaline cell:** steel can with bright edges, MnO2 cathode ring, paper separator, zinc-gel anode core (brighter than the cathode), brass collector nail running about two thirds of the length from the negative end, positive pip, and a darker nylon seal band under the flat negative cap.
   - **Small DC (130) motor:** steel can with bright edges, two ferrite arc magnets, a 3-pole laminated armature with windings in its slots, a copper commutator with three gaps, leaf brushes (carbon is invisible, the springs are not), a plastic end bell, terminals with solder, sintered-bronze bushings, and the shaft through everything out to its pinion or worm.
   - **PCB:** a grey slab, traces as mid-grey lines, vias and through-holes as rings, solder as the brightest thing on the board, IC lead frames bright, mould compound faint, the die barely visible.
   - **Electrolytic capacitor:** a can with bright edges round a coiled foil roll.
   - **Switch:** a steel frame, contacts, springs and its fixing rivets or screws.
   - **Tyres:** about twice as bright as plastic, with tread texture.
9. **One display convention throughout:** film, dense = white.

## Checklist before shipping

- The shell's silhouette has a bright rim, and its face-on panels are faint.
- Internal walls, ribs, the battery-bay frame and gearbox walls read as lines.
- Every fastener the teardown shows is present, each in its boss; empty bosses are present too.
- Shafts, axles, pins, springs, clips, brackets and washers are present.
- Each motor shows can edges, magnets, armature poles, windings, commutator, brush springs, terminals and a shaft to its gear.
- Cells are clipped bright, with springs, pips and seal bands at their ends and alternating polarity.
- Wires run with slack, end in solder, and connect what the sources say they connect.
- The board shows its slab, traces, lead rows and solder joints.
- Every part sits on a visible mount.
