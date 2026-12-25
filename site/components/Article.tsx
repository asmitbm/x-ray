import type { ReactNode } from "react";
import { Contents } from "./Contents";

export function Article({ items, children }: { items: { id: string; label: string }[]; children: ReactNode }) {
  return (
    <div className="shell">
      <aside className="side"><Contents items={items} /></aside>
      <div className="prose">{children}</div>
    </div>
  );
}

export function Section({ id, title, no, children }: { id: string; title: string; no: number; children: ReactNode }) {
  return (
    <section className="section" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <span className="section-no" aria-hidden="true">{no}</span>
      {children}
    </section>
  );
}

export function Beside({ note, children }: { note: ReactNode; children: ReactNode }) {
  return <div className="beside"><div>{children}</div><aside className="margin note">{note}</aside></div>;
}
