import Link from "next/link";
import { Article, Beside, Section } from "@/components/Article";
import { Code } from "@/components/Code";
import { Terminal } from "@/components/noora/Terminal";
import { Button } from "@/components/noora/Button";
import { Table } from "@/components/noora/Table";
import { Icon } from "@/components/noora/Icon";
import { Hero } from "@/components/Hero";
import { Plate } from "@/components/Plate";
import { Still } from "@/components/Still";
import { Wedge } from "@/components/Wedge";
import { ENTRIES, KIT, figure, paperOf } from "@/lib/objects";
import { REPO, ZIP } from "@/lib/skill";

const PARTS = [
  { id: "idea", label: "The idea" },
  { id: "prompt", label: "Asking for one" },
  { id: "steps", label: "From name to model" },
  { id: "sum", label: "One sum per pixel" },
  { id: "depth", label: "X-ray and Depth" },
  { id: "apart", label: "Taking it apart" },
  { id: "sources", label: "Where parts come from" },
  { id: "checks", label: "Checks that fail the build" },
  { id: "result", label: "The files" },
  { id: "install", label: "Install" },
  { id: "limits", label: "Where it falls short" },
  { id: "questions", label: "Questions" },
];

const STEPS = [
  ["Estimate.", "Your agent tells you how big a job this is and how many hours it needs."],
  ["Look it up.", "Maker’s drawings for the outside, parts lists for the components, teardown photographs and CT scans for the inside. Every picture is downloaded, looked at and measured."],
  ["Choose the film.", "How the object lies, and which views it rests in."],
  ["List the parts.", "Structure first: the frames, castings and bosses that carry everything else."],
  ["Model it in millimetres.", "Every piece at its real place, with its real material."],
  ["Run the checks.", "The build fails until every check passes."],
  ["Set the exposure.", "A tube voltage that suits the object."],
  ["Frame it.", "A title, a numbered parts list, a caption that says what is approximate, and the sources."],
  ["Make it live.", "It turns, names what you point at, and comes apart the way the real one does."],
  ["Look at it.", "References laid over the picture, close-ups at four times the size, each layer on its own."],
  ["Hand it over.", "One page with everything in it, and the script that made it."],
];

const GATES = [
  ["containment", "a part outside its housing", "a battery drawn across a camera body"],
  ["support", "a part with no chain of contact to the housing", "21 floating pieces in the same camera"],
  ["sunk", "two parts pushed into each other", "79 pairs in the first X-T5"],
  ["wiring", "wires the teardown shows but the model lacks", "a Walkman with four leads where the real one has more than twenty"],
  ["mechanics", "a drive that does not touch from end to end", "a watch crown wheel too small to reach its pinion"],
  ["handed", "a model that is its own mirror image", "an iPhone with its lenses on the wrong side"],
  ["ledger", "a measurement outside its tolerance", "a MagSafe ring 18 mm off"],
  ["explode", "parts that pass through each other coming apart", "the iPhone, in flight"],
];

const PROMPTS = [
  ["Name the object", "/xray a single Cherry MX Brown switch with its keycap"],
  ["Ask for one part in particular", "/xray a mechanical wristwatch, I want to see every gear"],
  ["Say how it lies", "/xray a DSLR with a 50 mm lens, from the side, I want to see the lens elements"],
  ["Say where it goes", "/xray a hair dryer with its cord, side view. I only need an SVG"],
];

export default function Home() {
  const count = (slug: string) => figure(slug).pieces, all = ENTRIES.map((e) => figure(e.slug)), total = all.length;
  const apart = all.filter((f) => f.assemblies.length > 0).length, entries = all.reduce((sum, f) => sum + f.ledger, 0);
  return (
    <>
      <Hero version={KIT.models} pieces={count("rolls-royce-trent-970")} objects={ENTRIES.length} />
      <Article items={PARTS}>
        <div className="intro">
          <p>Most pictures of how something is built are drawings. They show the parts somebody chose to show. A radiograph shows all of them at once, because the beam does not choose.</p>
          <p>This skill teaches your coding agent to make them. The engine above was modelled from Rolls-Royce’s own section drawing and photographs of three bare engines. The solid version and the X-ray are the same {count("rolls-royce-trent-970").toLocaleString("en")} pieces, seen two ways. There are {total - 1} more objects in the <Link href="/collection">collection</Link>, down to a 20 mm keyboard switch.</p>
        </div>

        <Section id="idea" title="The idea" no={1}>
          <p>Everything here follows from a line in the skill’s instructions:</p>
          <blockquote>
            <p>Nothing hides anything. Opacity is attenuation.</p>
            <cite className="mark">SKILL.md</cite>
          </blockquote>
          <p>There are no outlines, no labels in the picture, and no order of what sits in front. Each part dims the beam by its material and by how far the beam travels through it. Plastic is almost nothing, so a housing becomes a ghost with a bright rim. Steel and copper carry the picture.</p>
          <Beside note="A real radiograph is dense everywhere, because a real object is. The skill’s cure for an empty picture is always more of the real thing, never decoration.">
            <p>Outline the parts and shade them grey, and you have a <b>schematic</b>. Float three shapes in a shell, and you have a <b>guess</b>. What convinces people is the real thing, modelled part by part, with the beam left to do the drawing.</p>
          </Beside>
          <ul className="cells minis bleed">
            {ENTRIES.map((e) => <li key={e.slug} className="papered" style={paperOf(figure(e.slug))}><Link href={`/${e.slug}`}><span><Still name={`${e.slug}-xray`} alt="" sizes="150px" /></span><b>{e.title}</b><span className="mark">{e.size}</span></Link></li>)}
            <li className="cells-more" style={{ ["--w4" as string]: 4 - (ENTRIES.length % 4), ["--w3" as string]: 3 - (ENTRIES.length % 3) }}><Link href="/collection">See them all</Link></li>
          </ul>
        </Section>

        <Section id="prompt" title="Asking for one" no={2}>
          <p>The name of the thing is enough. An exact model is better, because the agent looks for the drawings and teardowns of that one. You don’t have to know what is inside.</p>
          <dl className="prompts bleed">
            {PROMPTS.map(([what, line]) => <div key={line}><dt>{what}</dt><dd><Code wrap bare>{line}</Code></dd></div>)}
          </dl>
          <p>Plain questions work too. Ask what is inside a hair dryer and your agent will offer to show you.</p>
        </Section>

        <Section id="steps" title="From name to model" no={3}>
          <p>There are eleven steps. The first four happen before anything is modelled, and they matter most: a part nobody found can’t be drawn.</p>
          <ol className="steps">{STEPS.map(([name, what]) => <li key={name}><p><b>{name}</b> {what}</p></li>)}</ol>
          <p>How long depends on what you name:</p>
          <Table className="bleed">
            <thead><tr><th scope="col">Size</th><th scope="col">For example</th><th scope="col">Time</th></tr></thead>
            <tbody>
              <tr><th scope="row">Figure</th><td>A switch, a hair dryer, a mouse</td><td>1 to 2 hours</td></tr>
              <tr><th scope="row">Hero</th><td>A phone, a camera, a watch movement</td><td>3 to 6 hours</td></tr>
              <tr><th scope="row">Epic</th><td>A washing machine, a car</td><td>6 hours or more</td></tr>
            </tbody>
          </Table>
          <p>The agent asks before it takes on the largest kind. For the others it starts right away, shows you an early version in under an hour, and keeps adding to it.</p>
        </Section>

        <Section id="sum" title="One sum per pixel" no={4}>
          <p>Every pixel is one sum: how much of each material the ray crossed, and how strongly that material absorbs. This is the share of the beam each one stops. Raise the beam and metal starts to let it through, while plastic hardly changes.</p>
          <Wedge />
          <Beside note="The beam has five energies, because a real tube is not one colour. Soft rays are stopped first, so thick metal keeps its structure instead of turning into a flat white shape.">
            <p>The numbers come from NIST’s attenuation tables. The same sum draws this keyboard switch. At 40 kV its plastic is a ghost; the steel spring and the copper contacts are what you see.</p>
          </Beside>
          <Plate slug="cherry-mx-brown" />
        </Section>

        <Section id="depth" title="X-ray and Depth" no={5}>
          <p>An X-ray has one blind spot. It can’t show which part is in front, because the sum is the same from both sides. So each object has a second look, called Depth, that lights the same model and lets nearer parts shade what is behind them.</p>
          <Plate slug="sony-walkman-tps-l2" look="depth" />
          <Beside note="Depth needs WebGPU. Without it the page falls back to WebGL, which has the X-ray look only.">
            <p>This is the first Walkman, from 1979, with a tape loaded. Switch it to X-ray and the metal takes over: the motor, the flywheel and the battery cells. Switch back and you can see which parts sit in front. Depth is an illustration, not a radiograph, and it is labelled as one.</p>
          </Beside>
        </Section>

        <Section id="apart" title="Taking it apart" no={6}>
          <p>{apart} of the {total} objects come apart, assembly by assembly, in the order you would take the real one apart. Tap the picture, or press the button.</p>
          <Plate slug="iphone-17-pro" open />
          <p>The iPhone comes apart into seven assemblies, in the order Apple’s repair manual gives: display, battery, cameras, logic board, flash, back glass, enclosure. The build replays every frame of that movement and fails if any two parts touch on the way.</p>
        </Section>

        <Section id="sources" title="Where parts come from" no={7}>
          <p>A picture like this is worth nothing if the insides are invented. So each object has a ledger: a list of measurements, each with its source and a tolerance. The build measures the model and compares. These lines are from the iPhone’s:</p>
          <Table className="bleed ledger">
            <thead><tr><th scope="col">Measurement</th><th scope="col">Source says</th><th scope="col">Model has</th><th scope="col">Allowed</th></tr></thead>
            <tbody>
              <tr><th scope="row">Width</th><td>71.85 mm</td><td>71.9 mm</td><td>±0.3</td></tr>
              <tr><th scope="row">Main lens centre</th><td>21.6, −41.4</td><td>21.6, −41.4</td><td>±0.3</td></tr>
              <tr><th scope="row">Telephoto lens centre</th><td>3.6, −51</td><td>3.6, −51</td><td>±0.3</td></tr>
              <tr><th scope="row">Action button length</th><td>6.9 mm</td><td>6.9 mm</td><td>±0.3</td></tr>
            </tbody>
          </Table>
          <Beside note="All four are from Apple’s dimensional drawing for accessory makers. The inside comes from a CT scan and from Apple’s own repair manual.">
            <p>The {total} objects have {entries} ledger entries between them. Where no source gives a number, the caption says it was inferred, and from what.</p>
          </Beside>
        </Section>

        <Section id="checks" title="Checks that fail the build" no={8}>
          <p>An agent can’t always see its own mistakes. So whenever one slipped through, it was turned into a check. There are twenty-one now, and a figure is not finished until all of them pass. Some of them, and what taught them:</p>
          <Table className="bleed gates">
            <thead><tr><th scope="col">Check</th><th scope="col">Fails on</th><th scope="col">Because of</th></tr></thead>
            <tbody>{GATES.map(([name, on, from]) => <tr key={name}><th scope="row">{name}</th><td>{on}</td><td>{from}</td></tr>)}</tbody>
          </Table>
        </Section>

        <Section id="result" title="The files" no={9}>
          <p>One HTML file that opens anywhere, and the script that made it. Both are yours. There is nothing to install and no server to run: the renderer is inside the page.</p>
          <Terminal command={`node build.mjs            # writes the page
node build.mjs --print    # the same, on white
node build.mjs --audit    # runs every check`} />
          <p>To put it in a site, use an iframe, or mount the model yourself. This site does the second, with one call:</p>
          <Terminal title="figure.ts" command={`const figure = await mountXray({
  stage, prims, views: ["side", "above"], kv: 60,
  fits, viewBox: [600, 420], parts, explode,
});

figure.setLook("depth");
figure.takeApart(true);`} />
        </Section>

        <Section id="install" title="Install" no={10}>
          {REPO && (<><p>It works in Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode and any other agent that reads <a href="https://agentskills.io">Agent Skills</a>. One command adds it to the ones you have:</p><Terminal command={`npx skills add ${REPO} -g`} /></>)}
          <p>{REPO ? "Or download it" : "Download the skill"} and put it in the folder most agents share. Claude Code looks in <code>~/.claude/skills</code> instead.</p>
          <p><Button variant="secondary" href={ZIP} download iconLeft={<Icon name="download" />}>Download xray.zip</Button></p>
          <Terminal command={`mkdir -p ~/.agents/skills
unzip ~/Downloads/xray.zip -d ~/.agents/skills`} />
          <Beside note={`All ${total} objects ship with the skill as build scripts. The agent opens the closest one before it starts.`}>
            <p>That is all. It runs on Node 20.10 or newer, with nothing else to set up. Start a session and name something.</p>
          </Beside>
          <Terminal title="Your agent" command="/xray a Logitech Harmony 650 remote, so I can see what is inside mine" />
          <p>In Codex, type <code>$xray</code> instead of <code>/xray</code>. Plain words work in all of them.</p>
        </Section>

        <Section id="limits" title="Where it falls short" no={11}>
          <p><b>It takes hours.</b> Most of that is reading and measuring. You can ask for a quick one, and it will have fewer parts.</p>
          <p><b>It can only draw what it can find.</b> If nobody has ever opened the thing and photographed it, the inside will be thin, and the caption will say so.</p>
          <p><b>It is physically shaped, not calibrated.</b> The materials and the maths are real, and the picture is consistent. It is not a measuring instrument.</p>
          <p><b>It gets things wrong.</b> The first mouse was left-handed. Turn the object, compare it with the one on your desk, and tell your agent what is off.</p>
        </Section>

        <Section id="questions" title="Questions" no={12}>
          <div className="questions bleed">
            <details><summary>Are these real X-rays?<Icon name="chevron-down" /></summary><p>No. They are computed from 3D models. Where a real radiograph or CT scan exists, it was used to check the model.</p></details>
            <details><summary>What does it run on?<Icon name="chevron-down" /></summary><p>WebGPU, through <a href="https://vgpu.sh">vgpu</a>, in current Chrome, Edge and Safari. Browsers without it get a WebGL version with the X-ray look, and those without either get a still drawing.</p></details>
            <details><summary>Can I edit one later?<Icon name="chevron-down" /></summary><p>Yes. The build script is a list of parts in millimetres. Change a number, or ask your agent to.</p></details>
            <details><summary>How heavy is it?<Icon name="chevron-down" /></summary><p>It draws only while it is on screen and moving, then stops. The renderer adds about 650 KB, and an object adds between 25 KB and 5.5 MB before compression.</p></details>
            <details><summary>Is it accessible?<Icon name="chevron-down" /></summary><p>Every figure works from the keyboard, holds still when reduced motion is on, and has its parts listed as text beside it.</p></details>
            <details><summary>Who owns what?<Icon name="chevron-down" /></summary><p>The skill is MIT licensed. The products, their names and their logos belong to the companies that make them.</p></details>
          </div>
        </Section>
      </Article>
    </>
  );
}
