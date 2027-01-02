import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { XRAY_CSS } from "../kit/xray-kit.mjs";
import { pageScript } from "./inline-kit.mjs";

const argv = process.argv.slice(2), own = argv.indexOf("--own"), reason = own < 0 ? null : argv.splice(own, 2)[1], file = argv[0];
if (!file) { console.log('node scripts/page.mjs <page.html> [--own "the user asked for a page of their own design"]\n\nChecks that the page is the one the kit lays out, so that a figure looks and works the same whoever builds it.'); process.exit(1); }

const html = readFileSync(resolve(file), "utf8"), escaped = pageScript().replace(/<\/script/gi, (tag) => `<\\/${tag.slice(2)}`), bad = [];
const bare = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, ""), body = bare.slice(bare.search(/<body/i)), figure = body.match(/<figure class="xr-figure"[\s\S]*<\/figure>/)?.[0] ?? "";
const wants = [
  [figure, "the kit's figure is not on the page: lay it out with plateHtml and pageHtml"],
  [html.includes(XRAY_CSS), "the kit's styles are missing or changed: write the page with pageHtml, and change a look only in kit/xray.css"],
  [html.includes(escaped), "the renderer on the page is not this kit's: put pageScript() in the page as it is, and build again after changing the kit"],
  [/\nmountXray\(\{/.test(html), "the figure is not mounted with one mountXray call"],
  [figure.includes('class="xr-controls"'), "the controls are not the kit's: use controlsHtml"],
  [figure.includes('class="xr-parts"'), "there is no numbered parts list: pass legend to plateHtml"],
  [figure.includes('class="xr-sources"'), "there are no sources on the page: pass sources to plateHtml"],
  [figure.includes('class="xr-caption"'), "there is no caption that says which version this is and what is estimated"],
  [!figure || !body.replace(figure, "").replace(/<[^>]+>/g, "").trim(), "there is writing outside the figure: the page is the figure and nothing else"],
];
for (const [ok, says] of wants) if (!ok) bad.push(`  ${says}`);
console.log(`page · ${basename(file)}`);
if (bad.length) console.log(bad.join("\n"));
if (bad.length && reason && reason.trim().length >= 20) { console.log(`page passed: a page of its own, ${reason.trim()}`); process.exit(0); }
console.log(bad.length ? "page failed: a page designed afresh is why the same object looks different from two agents. Use the kit's page unless the user asked for another" : "page passed");
process.exit(bad.length ? 1 : 0);
