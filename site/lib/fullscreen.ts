import { useCallback, useEffect, useState, type RefObject } from "react";

const hostOf = (inside: RefObject<HTMLElement | null>) => inside.current?.closest<HTMLElement>("[data-full-host]") ?? null;

export function useFullScreen(inside: RefObject<HTMLElement | null>) {
  const [full, setFull] = useState(false);

  const toggle = useCallback(() => {
    const host = hostOf(inside);
    if (!host) return;
    if (host.hasAttribute("data-full")) {
      if (document.fullscreenElement === host) document.exitFullscreen().catch(() => setFull(false));
      else setFull(false);
      return;
    }
    setFull(true);
    host.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
  }, [inside]);

  useEffect(() => {
    if (!full) return;
    const host = hostOf(inside);
    if (!host) return;
    const page = document.documentElement, top = scrollY, quiet: Element[] = [];
    let native = document.fullscreenElement === host;
    host.setAttribute("data-full", "");
    page.style.overflow = "hidden";
    for (let el: HTMLElement = host; el.parentElement && el !== document.body; el = el.parentElement) {
      for (const other of el.parentElement.children) if (other !== el && !other.hasAttribute("inert")) { other.setAttribute("inert", ""); quiet.push(other); }
    }
    const onChange = () => { if (document.fullscreenElement === host) native = true; else if (native) setFull(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !document.fullscreenElement) setFull(false); };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("keydown", onKey);
      host.removeAttribute("data-full");
      page.style.overflow = "";
      for (const other of quiet) other.removeAttribute("inert");
      scrollTo({ top, behavior: "instant" });
    };
  }, [full, inside]);

  return { full, toggle };
}
