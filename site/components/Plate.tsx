import Link from "next/link";
import { Controls } from "@/components/Controls";
import { Stage } from "@/components/Stage";
import { Still } from "@/components/Still";
import { KIT, entryOf, figure, paperOf } from "@/lib/objects";

type Props = { slug: string; look?: "film" | "depth"; open?: boolean };

export function Plate({ slug, look = "film", open = false }: Props) {
  const entry = entryOf(slug), data = figure(slug), [w, h] = data.viewBox;
  return (
    <figure className="plate bleed" data-viewer data-full-host>
      <div className="plate-stage" style={{ ["--w" as string]: w, ["--h" as string]: h }}>
        <Stage slug={slug} title={entry.title} version={KIT.version} viewNames={entry.views} look={look} open={open} paper={paperOf(data)}>
          <Still name={`${slug}-${look === "depth" ? "depth" : "xray"}`} alt="" sizes="(max-width: 900px) 100vw, 860px" />
        </Stage>
      </div>
      <p className="readout mark"><span data-readout>{data.parts.length} parts</span></p>
      <figcaption className="plate-bar">
        <Link className="plate-name" href={`/${slug}`}>{entry.title}</Link>
        <Controls views={data.views} viewNames={entry.views} apart={data.assemblies.length > 0} depth={look === "depth"} kv={data.kv} energy={data.energy} />
      </figcaption>
    </figure>
  );
}
