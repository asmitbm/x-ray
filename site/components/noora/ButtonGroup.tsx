"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type GroupProps = { label: string; size?: "small" | "medium" | "large"; className?: string; children: ReactNode };

export function ButtonGroup({ label, size = "large", className = "", children }: GroupProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const tileRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const group = groupRef.current!, tile = tileRef.current!, calm = matchMedia("(prefers-reduced-motion: reduce)");
    let placed: Element | null = null, motion: Animation | null = null, keyboard = false;
    const boxOf = (el: Element) => { const g = group.getBoundingClientRect(), b = el.getBoundingClientRect(); return { transform: `translate(${b.left - g.left}px, ${b.top - g.top}px)`, width: `${b.width}px`, height: `${b.height}px` }; };
    const sync = (slide: boolean) => {
      const item = group.querySelector('.noora-button-group-item[aria-pressed="true"]');
      if (!item || !group.offsetWidth) { group.removeAttribute("data-placed"); placed = null; return; }
      const moving = slide && !!placed && placed !== item && !keyboard && !calm.matches, to = boxOf(item), from = moving ? boxOf(tile) : to;
      motion?.cancel();
      motion = tile.animate([from, to], { duration: moving ? 200 : 0, easing: "ease-out", fill: "forwards" });
      placed = item;
      group.setAttribute("data-placed", "");
    };
    const picks = new MutationObserver(() => sync(true)), sizes = new ResizeObserver(() => sync(false));
    picks.observe(group, { attributes: true, attributeFilter: ["aria-pressed"], subtree: true });
    sizes.observe(group);
    const onKey = () => { keyboard = true; }, onPointer = () => { keyboard = false; };
    group.addEventListener("keydown", onKey); group.addEventListener("pointerdown", onPointer);
    sync(false);
    return () => { picks.disconnect(); sizes.disconnect(); motion?.cancel(); group.removeEventListener("keydown", onKey); group.removeEventListener("pointerdown", onPointer); };
  }, []);

  return (
    <div ref={groupRef} className={`noora-button-group ${className}`} data-size={size} role="group" aria-label={label}>
      <span ref={tileRef} data-part="indicator" aria-hidden="true" />
      {children}
    </div>
  );
}

type ItemProps = ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean | undefined; iconOnly?: boolean; [data: `data-${string}`]: string | undefined };

export function ButtonGroupItem({ selected, iconOnly = false, className = "", children, ...rest }: ItemProps) {
  return <button type="button" className={`noora-button-group-item ${className}`} aria-pressed={selected} data-icon-only={iconOnly ? "" : undefined} {...rest}>{iconOnly ? children : <span data-part="label">{children}</span>}</button>;
}
