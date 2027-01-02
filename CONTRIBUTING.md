# Working on X-ray

You need Node 20.10 or newer and a Chrome (or Chromium) that can do WebGPU. The skill itself installs nothing. Point `CHROME_PATH` at your browser if `scripts/shoot.mjs` cannot find it.

The skill is `skills/xray`, and everything in there is installed on people's machines, so keep it small: no built pages, no pictures. Run the commands below from that folder.

Link your checkout into the skills folder most agents share and it is live in your next session. Claude Code reads its own folder, so link it there too if you use it:

```sh
mkdir -p ~/.agents/skills ~/.claude/skills
ln -s "$PWD/skills/xray" ~/.agents/skills/xray
ln -s "$PWD/skills/xray" ~/.claude/skills/xray
```

## Rebuilding figures

Every folder in the skill's `examples/` has one `build.mjs`:

```sh
node examples/cherry-mx-brown/build.mjs           # film
node examples/cherry-mx-brown/build.mjs --print   # print
node examples/cherry-mx-brown/build.mjs --audit   # the gates; writes nothing
```

In this repository the pages go to the `examples/` at the top, which is kept in git. If you touched `kit/`, rebuild all of them. A page that changed when you did not intend it to is a bug in your change, and CI fails on it.

The Trent is slow to audit in one go. Split it with `--only`, for example `--only=sunk` in one terminal and `--only=explode` in another.

If you edit a shader in `kit/gpu/`, run `npm install && npm run build` in that folder first; the pages carry the bundled result.

## Looking at figures

The gates measure. They cannot tell you a picture looks wrong, so take some:

```sh
F=../../examples/omega-speedmaster/omega-speedmaster.html
node scripts/shoot.mjs $F --out shots/rest.png
node scripts/shoot.mjs $F --out shots/turned.png --drag 0.5,0.5,0.62,0.44
node scripts/shoot.mjs $F --out shots/apart.png --apart
node scripts/shoot.mjs $F --out shots/close.png --zoom 150,90,300,300 --zoom-scale 4
node scripts/shoot.mjs $F --out shots/small.png --width 390
```

`references/verify.md` lists what to look for. To see a fallback renderer, open the page with `?engine=webgl` or `?engine=svg`.

## What a change has to respect

- Tone is physics. A part is as bright as its material and thickness make it. Nobody picks a grey, draws an edge or colours a part by hand.
- Numbers have sources. A dimension comes from a drawing, a photograph or a datasheet, and the ledger says which. If you had to estimate, mark it `unmeasured`.
- Figures only gain parts. Don't thin one out to make it build faster.
- A new primitive needs four things: its chord in the shaders, the same chord in `beamChordJs`, a case in the SVG renderer, and one in `peakThickness`.
- New kit behaviour is off until a figure asks for it.
- Code carries no comments. Rename things until it doesn't need them.

## Sending it

Keep a pull request to one subject. Put before and after pictures in it, film and print, for anything that shows. If you relaxed a gate with `allow`, say what you saw that made it all right. A new figure also needs its names in `scripts/finished.json`, so that agents hand it over instead of building it again, and its score in `judged.json`. Add a line to `CHANGELOG.md`.
