# The X-ray website

Next.js, static pages, no server code.

```sh
npm install
npm run dev
```

## What is drawn where

The front page has two renderers on it.

**The engine at the top** is drawn by `gallery/`. `components/Hero.tsx` places it, reads the scan text off the page, and follows the pointer and the scroll. It works like the collimator on an X-ray machine. `gallery/reveal.wgsl` shows the X-ray inside a rectangle round the pointer, with its crosshair, corner marks and lamp light; scrolling opens the four edges. Dragging turns the engine any way and as far as you like, a flick keeps it going, and a double-click brings it back; `place()` keeps it centred and whole at every angle. `gallery/glow.wgsl` keeps the afterglow where the field has just been. Once the field is fully open, the pointer shifts the tube and the engine tilts with it. Without WebGPU the page shows two stills and fades between them.

**Everything else** is the skill's own viewer, the same one the figures ship with, bundled as `public/xray-kit.js`.

## Rebuilding things

| You changed | Run |
|---|---|
| a figure, or `kit/` | `npm run figures`, then `npm run stills -- "$PWD/public/stills" <slug>` |
| the Trent's shape, or its finishes in `gallery/` | `npm run models -- rolls-royce-trent-970`, then `npm run gallery` |
| a shader or `gallery/gallery.mjs` | `npm run gallery` |
| a logo or marking in `gallery/prints.mjs` | `npm run prints`, then `npm run gallery` |
| how the hero looks | `npm run stills -- "$PWD/public/stills" hero` |
| anything in the skill | `npm run pack` |

`components/Still.tsx` puts a fingerprint of each picture in its address, so a retaken still shows as soon as the site is built again. Without it the image cache keeps the old one for hours.

`gallery/` can make a solid of eleven of the objects, with their finishes and markings. Only the engine is on the site today. The Fujifilm X-T5's solid was made for its old figure and needs new part names in `finishes.mjs` and `bodies.mjs` before it can be packed again.

## Settings

- `lib/skill.ts`: `REPO` is the skill's `owner/name` on GitHub, for the install command. Set it to `null` and the command disappears.
- `NEXT_PUBLIC_SITE_URL`: the address, needed at build time for link previews.
- `lib/objects.ts`: names, sizes and view labels.

## Components

`components/noora/` is a React port of the parts of [Noora](https://tuist.dev/noora), Tuist's design system, that this site needs: Button, GhostButton, ButtonGroup with its sliding tile, vertical TabMenu, Table and the icon swap. It follows Noora 0.101.2 for sizes, layers of shadow, states and timing. `Slider` is ours, since Noora has none; it borrows the track of its progress bar. The colours come from the chosen film through the tokens at the top of `noora.css`; `--noora-accent` is the one to change for a coloured primary. Noora is MIT, copyright Tuist; the notice is in the folder.

Page layout follows Vercel's: one 1,400 px column that everything lines up with, hairlines between regions, cells that share their borders. In the guide, anything that isn't running text gets the class `bleed` and runs from edge to edge. Nothing sits in a box inside another box. Titles and headings are set in regular weight.

## Borrowed

[Allo](https://allo.joshpuckett.me) by Josh Puckett for the text and [Paper Mono](https://paper.design/mono) by Paper for the scan readouts, code and commands, both under the SIL Open Font License. Icons from [Tabler](https://tabler.io/icons) (MIT). The makers' names on the solid models are set in type, and the double R on the engine is drawn by hand; the marks belong to their owners.
