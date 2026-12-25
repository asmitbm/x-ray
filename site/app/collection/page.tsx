import type { Metadata } from "next";
import Link from "next/link";
import { Still } from "@/components/Still";
import { ENTRIES, figure, paperOf } from "@/lib/objects";

export const metadata: Metadata = { title: "Collection", description: "Real objects, from a keyboard switch to a jet engine, each live and turnable." };

export default function Collection() {
  const figures = ENTRIES.map((entry) => ({ entry, data: figure(entry.slug) }));
  const pieces = figures.reduce((sum, f) => sum + f.data.pieces, 0);
  return (
    <div className="collection">
      <header className="page-head">
        <h1>Collection</h1>
        <p><b>{ENTRIES.length} real objects, smallest first.</b> Together they hold {pieces.toLocaleString("en")} pieces. Open one to turn it, change the beam and take it apart.</p>
      </header>
      <ul className="cells wall">
        {figures.map(({ entry, data }) => (
          <li key={entry.slug} className="papered" style={paperOf(data)}>
            <Link href={`/${entry.slug}`}>
              <span className="wall-plate"><Still name={`${entry.slug}-xray`} alt={`X-ray of ${entry.title}`} sizes="(max-width: 640px) 50vw, (max-width: 860px) 33vw, 300px" /></span>
              <span className="wall-head"><b>{entry.title}</b><span className="mark">{entry.size}</span></span>
            </Link>
          </li>
        ))}
        <li className="cells-more" style={{ ["--w4" as string]: 4 - (ENTRIES.length % 4), ["--w3" as string]: 3 - (ENTRIES.length % 3), ["--w2" as string]: 2 - (ENTRIES.length % 2) }}><Link href="/#install">Make your own</Link></li>
      </ul>
    </div>
  );
}
