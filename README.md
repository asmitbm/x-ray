# X-ray

Ask your coding agent to X-ray something. It finds out what is inside, models every part in millimetres, and exposes the model to a simulated beam. You get a web page with a radiograph you can turn in your hands.

![The engine under the beam](site/public/stills/share.jpg)

The beam is the whole trick. Nothing is drawn with outlines or shaded to look right: each ray is followed through the model, the metal and plastic it crosses is added up, and the total is developed like film. Thin plastic nearly vanishes. Copper, steel and solder burn through it.

## Get it

It is an [Agent Skill](https://agentskills.io), so it works in any agent that reads them: Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode and others. The skills CLI puts it where your agents look:

```sh
npx skills add asmitbm/xray -g
```

By hand, copy `skills/xray` to `~/.agents/skills/xray`, which most agents read. Claude Code reads `~/.claude/skills/xray`.

Then name an object:

```text
/xray a cordless drill, from the side
```

In Codex, type `$xray` instead of `/xray`. Plain words work everywhere: "X-ray a cordless drill, from the side".

A maker and a model number help more than anything else you can add, because the agent goes looking for drawings, repair guides and teardown photographs of exactly that thing. Mention the view if you care which way it lies, and whether the page around it is dark or light.

An afternoon is normal for something dense. A phone or a camera has thousands of pieces, and each one is measured off a source.

## What comes back

A self-contained HTML file and the script that built it. On the page you can:

- drag to turn the object
- change the tube voltage: low shows the plastic, high goes through the metal
- point at anything to learn what it is
- take the object apart along the lines a repairer would
- switch between the plain radiograph and one with depth
- choose a film

If all you want is a still, ask for an SVG.

## What is in the box

| | | Worth looking at |
|---|---|---|
| [Rolls-Royce Trent 970](examples/rolls-royce-trent-970) | The A380's engine, full size, with its cowls | 87,500 pieces: three shafts, every disc off Rolls-Royce's own section, and 431 m of pipe and wire round the outside |
| [Fujifilm X-T5](examples/fujifilm-x-t5) | With the 35 mm f/2 | Nine elements in their real glasses, the stabiliser's coils and magnets, and how little room is left behind them |
| [iPhone 17 Pro](examples/iphone-17-pro) | From the back | Traced from a CT scan of a real one: the magnets in every camera, 81 screws, and two boards stacked as one |
| [Galaxy Z Fold5](examples/galaxy-z-fold5) | Unfolded | The hinge: three units of rails, cams and springs |
| [Apollo 11 helmet](examples/apollo-11-helmet) | Neil Armstrong’s, from his left | The headset inside, with its microphones in the ear cups, traced from X-rays of two flown ones |
| [NVIDIA RTX 5090](examples/nvidia-rtx-5090) | Founders Edition, from the fan side | Ten pressed heat pipes, 81 posts inside the vapour chamber, and a very small board behind it |
| [Macintosh Plus](examples/macintosh-plus) | The US model of 1986, from the front | A picture tube with its coil and electron gun, the power board beside it, and a disk in the drive |
| [Mac mini](examples/mac-mini) | 2024, from above | A power supply on four posts above the blower |
| [Omega Speedmaster](examples/omega-speedmaster) | From the dial and from the back | The going train under the chronograph's cams, every lever in its true outline |
| [Sony Walkman TPS-L2](examples/sony-walkman-tps-l2) | The first one, 1979 | 290 solder joints, belts, gears and a flywheel behind a cassette with tape on it |
| [Dyson Supersonic](examples/dyson-supersonic) | Side and front | The motor in the handle, and two heating wires in waves round mica fins |
| [Logitech MX Master 3S](examples/mx-master-3s) | From above | A steel wheel round an electromagnet |
| [Toy RC car](examples/toy-rc-car) | A 1:24 Corvette | Two motors, three AA cells and all the wires |
| [Braun TP 1](examples/braun-tp1) | Dieter Rams’s radio and record player, 1959 | A turntable the size of a record’s label, driven on its rim from below, under a radio laid out from Braun’s own plan |
| [Cherry MX Brown](examples/cherry-mx-brown) | One switch and its cap | The bump on the stem that you feel |

Ask for one of these and your agent hands you the finished one, the same in every agent. Anything else it builds from scratch, so two agents will not draw it alike, but both have to pass the same checks.

Open any folder's `.html` file. To build one again:

```sh
node skills/xray/examples/cherry-mx-brown/build.mjs
```

Each script lists where its numbers came from: Apple's and Omega's own documents, patents, an accident report, CT scans, and a great many photographs of things with their lids off.

## How it stays honest

`--audit` runs a set of gates over a model. They fail it when a wire ends in mid-air, a screw has nothing to screw into, a board passes through a battery, a part is missing from the maker's list, the housing is emptier than a real one, or a dimension disagrees with its source. Two parts that cross while the object is coming apart fail it too. All of them pass.

After that the agent photographs the page from many sides and looks.

## Finding your way around

```text
skills/xray/    the skill, all an agent needs
  SKILL.md      what the agent reads first
  references/   physics, research, modelling, motion, checking
  kit/          the model, the parts, the gates and the page
  kit/gpu/      the beam, in WGSL on vgpu
  examples/     the script and the measurements behind each figure
  scripts/      shoot.mjs takes pictures; the rest measure and bundle
  evals/        prompts to try it on
examples/       the finished pages
scripts/        what builds the website from the skill
site/           the website
```

The kit needs Node 20.10 and no packages. Pages use WebGPU; older browsers get a WebGL version, and failing that a drawing.

## What it isn't

It is not a measuring instrument. The attenuation figures are NIST's and the geometry is careful, but scatter is approximated and nothing has been calibrated against a real tube. It makes projections, never slices. And it knows only what can be found out: an object nobody has ever opened in public will come out emptier than it is.

## Credits

[MIT](LICENSE). Product names and marks belong to their owners, none of whom had anything to do with this.
