"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { FILMS, chooseFilm, currentFilm, onFilm, type FilmId } from "@/lib/film";

const Sheet = ({ id }: { id: FilmId }) => <img src={`/stills/sheet-${id}.webp`} width={168} height={168} alt="" draggable={false} />;

export function FilmSwitch() {
  const film = useSyncExternalStore(onFilm, currentFilm, () => null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    const paper = getComputedStyle(document.documentElement).getPropertyValue("--film").trim();
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((tag) => { tag.content = paper; });
  }, [film]);

  const items = () => [...rootRef.current!.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')];
  const close = useCallback((refocus: boolean) => { setOpen(false); if (refocus) triggerRef.current?.focus(); }, []);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => { if (!rootRef.current?.contains(event.target as Node)) close(false); };
    const scrolled = () => close(false);
    document.addEventListener("pointerdown", away);
    addEventListener("scroll", scrolled, { passive: true });
    if (instant) items().find((item) => item.getAttribute("aria-checked") === "true")?.focus();
    return () => { document.removeEventListener("pointerdown", away); removeEventListener("scroll", scrolled); };
  }, [open, instant, close]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return;
    const list = items(), at = list.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowDown: (at + 1) % list.length, ArrowUp: (at - 1 + list.length) % list.length, Home: 0, End: list.length - 1 }[event.key];
    if (event.key === "Escape") { event.stopPropagation(); setInstant(true); close(true); }
    else if (event.key === "Tab") close(false);
    else if (to !== undefined) { event.preventDefault(); list[to].focus(); }
  };

  return (
    <div ref={rootRef} className="fan" data-open={open || undefined} data-instant={instant || undefined} onKeyDown={onKeyDown}>
      <div className="fan-shade" aria-hidden="true" />
      <button ref={triggerRef} type="button" className="noora-ghost-button fan-trigger" aria-haspopup="menu" aria-expanded={open} aria-label="Choose a film" title="Film" onClick={(event) => { setInstant(event.detail === 0); setOpen(!open); }}>
        {FILMS.map((f) => <span key={f.id} data-sheet={f.id}><Sheet id={f.id} /></span>)}
      </button>
      <div role="menu" aria-label="Film" className="fan-items" inert={!open}>
        {FILMS.map((f, i) => (
          <button key={f.id} type="button" role="menuitemradio" aria-checked={film === f.id} tabIndex={-1} style={{ ["--i" as string]: i + 1 }} onClick={(event) => { setInstant(event.detail === 0); chooseFilm(f.id); close(event.detail === 0); }}>
            <span className="fan-label">{f.label}</span>
            <span className="fan-sheet"><Sheet id={f.id} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}
