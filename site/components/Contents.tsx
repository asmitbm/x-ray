"use client";

import { useEffect, useState } from "react";

type Item = { id: string; label: string };

export function Contents({ items }: { items: Item[] }) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const line = innerHeight * 0.34, atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      let now = -1;
      items.forEach((item, i) => { const el = document.getElementById(item.id); if (el && el.getBoundingClientRect().top < line) now = i; });
      setActive(atEnd ? items.length - 1 : now);
    };
    const ask = () => { frame ||= requestAnimationFrame(look); };
    look();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, [items]);

  return (
    <nav className="contents" aria-label="On this page">
      <ol>
        {items.map((item, i) => <li key={item.id}><a className="noora-tab-menu-vertical" data-selected={i === active || undefined} href={`#${item.id}`} aria-current={i === active ? "location" : undefined}>{item.label}</a></li>)}
      </ol>
    </nav>
  );
}
