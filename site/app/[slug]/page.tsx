import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Back } from "@/components/Back";
import { Controls } from "@/components/Controls";
import { Icon } from "@/components/noora/Icon";
import { Stage } from "@/components/Stage";
import { Still } from "@/components/Still";
import { ENTRIES, KIT, figure, neighbours, paperOf, tidy, type Part } from "@/lib/objects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return ENTRIES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = ENTRIES.find((e) => e.slug === slug);
  if (!entry) return {};
  return { title: entry.title, description: entry.blurb, openGraph: { images: [`/stills/${slug}-depth-film.webp`] } };
}

function PartRow({ part }: { part: Part }) {
  return (
    <li className="xr-key" data-for={part.id}>
      <span className="part-name">{tidy(part.name)}</span>
      <span className="mark">{part.material}</span>
      {part.detail && <span className="part-detail">{tidy(part.detail.charAt(0).toUpperCase() + part.detail.slice(1))}</span>}
    </li>
  );
}

export default async function FigurePage({ params }: Props) {
  const { slug } = await params;
  const entry = ENTRIES.find((e) => e.slug === slug);
  if (!entry) notFound();
  const data = figure(slug), { smaller, larger } = neighbours(slug);
  return (
    <article className="figure" data-viewer>
      <div className="figure-view" data-full-host>
        <Stage slug={slug} title={entry.title} version={KIT.version} viewNames={entry.views} tours={1} paper={paperOf(data)} lead={<Back />}>
          <Still name={`${slug}-xray`} alt="" sizes="(max-width: 900px) 100vw, 65vw" priority />
        </Stage>
        <p className="readout mark"><span data-readout>{data.parts.length} parts</span></p>
        <Controls views={data.views} viewNames={entry.views} apart={data.assemblies.length > 0} kv={data.kv} energy={data.energy} />
      </div>
      <div className="figure-words">
        <div className="page-head">
          <h1>{entry.title}</h1>
          <p>{entry.blurb}</p>
        </div>
        <dl className="facts">
          <div><dt>Size</dt><dd>{entry.size}</dd></div>
          <div><dt>Parts</dt><dd>{data.parts.length}</dd></div>
          <div><dt>Pieces</dt><dd>{data.pieces.toLocaleString("en")}</dd></div>
        </dl>
        <section aria-labelledby="parts-title">
          <h2 id="parts-title">Parts</h2>
          <p className="hint">Point at a part, or tap it, to light it up in the picture.</p>
          {data.assemblies.length > 0
            ? data.assemblies.map((a) => (
              <section key={a.id} className="assembly">
                <h3><button type="button" className="xr-assembly-key" data-assembly={a.id}>{tidy(a.label)}</button></h3>
                <ul>{data.parts.filter((p) => p.assembly === a.id).map((p) => <PartRow key={p.id} part={p} />)}</ul>
              </section>
            ))
            : <ul>{data.parts.map((p) => <PartRow key={p.id} part={p} />)}</ul>}
        </section>
        <section aria-labelledby="about-title">
          <h2 id="about-title">How this one was built</h2>
          <p className="caption">{tidy(data.caption)}</p>
          <details>
            <summary>{data.sources.length} sources<Icon name="chevron-down" /></summary>
            <ol>{data.sources.map((s) => <li key={s.label}>{s.url ? <a href={s.url} rel="noopener">{tidy(s.label)}</a> : tidy(s.label)}{s.note ? ` ${s.note}` : ""}</li>)}</ol>
          </details>
        </section>
        <nav className="next" aria-label="Other objects">
          {smaller && <Link href={`/${smaller.slug}`}><span className="mark">Smaller, {smaller.size}</span>{smaller.title}</Link>}
          {larger && <Link href={`/${larger.slug}`}><span className="mark">Larger, {larger.size}</span>{larger.title}</Link>}
        </nav>
      </div>
    </article>
  );
}
