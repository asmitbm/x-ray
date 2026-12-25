"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FilmSwitch } from "@/components/FilmSwitch";
import { GhostButton } from "@/components/noora/Button";
import { IconSwap } from "@/components/noora/Icon";
import { currentFilm, onFilm } from "@/lib/film";
import { useFullScreen } from "@/lib/fullscreen";
import { inTurn, loadFigure, loadKit, prepareFigure, spread, whenStill, type Viewer } from "@/lib/viewer";

type Props = {
  slug: string;
  title: string;
  version: string;
  viewNames: Record<string, string>;
  look?: "film" | "depth";
  open?: boolean;
  tours?: number;
  paper: CSSProperties;
  lead?: ReactNode;
  children: ReactNode;
};

export function Stage({ slug, title, version, viewNames, look = "film", open = false, tours = 0, paper, lead, children }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");
  const { full, toggle } = useFullScreen(frameRef);

  useEffect(() => {
    const stage = stageRef.current, plate = frameRef.current, root = stage?.closest<HTMLElement>("[data-viewer]");
    if (!stage || !plate || !root) return;
    let round = 0, viewer: Viewer | null = null, host: HTMLElement | null = null, opened = false, seen = false, asked = false, close = false, called = () => {}, stopWaiting = () => {}, resume = 0;
    const reveal = () => { if (open && seen && viewer && !opened) { opened = true; viewer.takeApart(true); } };
    const box: [number, number] = [1, 1];
    let own: [number, number] = [1, 1];
    const panel = plate.closest<HTMLElement>("[data-full-host]"), fill = () => !!panel?.hasAttribute("data-full");
    const foot = () => { const text = fill() && panel!.querySelector(".readout"); return text ? Math.max(0, plate.getBoundingClientRect().bottom - text.getBoundingClientRect().top) : 0; };
    const density = () => Math.min(2, Math.sqrt((fill() ? 4.6e6 : 2.1e6) / Math.max(1, plate.clientWidth * plate.clientHeight)));
    const fit = () => { const r = plate.getBoundingClientRect(); [box[0], box[1]] = spread(own, r.width, r.height); };
    const quiet = () => new Promise<void>((go) => { stopWaiting = whenStill(go, 120); }), within = () => new Promise<void>((go) => { called = go; if (close) go(); });
    const raise = async () => {
      const mine = ++round;
      try {
        const [kit, made] = await Promise.all([loadKit(version), prepareFigure(slug, version)]), whole = made ? null : await loadFigure(slug, version), data = made?.figure ?? whole!;
        const prims = async () => { const { packed, table } = whole ?? (await loadFigure(slug, version)); return kit.unpackPrims(packed, table); };
        do { await within(); await quiet(); if (mine !== round) return; } while (!close);
        own = data.viewBox;
        fit();
        host = document.createElement("div");
        host.className = "stage-host";
        host.innerHTML = `<canvas class="xr-canvas"></canvas>${kit.figureSvg({ width: own[0], height: own[1], label: `X-ray of ${title}`, body: "", defs: "" })}`;
        stage.append(host);
        const up = await inTurn(async () => (mine !== round ? null : kit.mountXray({ stage, root, prims, prepared: made?.prepared ?? null, views: data.views, kv: data.kv, energy: data.energy, fits: data.fits, pose: data.pose ?? null, riso: data.riso ?? null, viewBox: box, parts: data.legend, explode: data.explode, tune: data.tune ?? {}, tours: open || look === "depth" ? 0 : tours, density, foot, fill, look, remember: false, viewNames })));
        if (!up) return;
        if (mine !== round) { up.destroy(); return; }
        viewer = up;
        viewer.setPalette(currentFilm(), false);
        setState("ready");
        reveal();
      } catch (error) {
        console.error(error);
        if (mine === round) setState("failed");
      }
    };
    const near = new IntersectionObserver(([e]) => { close = e.isIntersecting; if (!close) return; called(); if (!asked) { asked = true; raise(); } }, { rootMargin: "300px 0px" });
    const inView = new IntersectionObserver(([e]) => { seen = e.isIntersecting; reveal(); }, { threshold: 0.6 });
    near.observe(plate); inView.observe(plate);
    const onScroll = () => { viewer?.pause(true); clearTimeout(resume); resume = window.setTimeout(() => viewer?.pause(false), 140); };
    addEventListener("scroll", onScroll, { passive: true });
    const size = new ResizeObserver(() => { fit(); if (viewer) dispatchEvent(new Event("resize")); });
    size.observe(plate);
    const stop = onFilm(() => { viewer?.setPalette(currentFilm(), false); viewer?.redraw(); });
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "c") event.stopPropagation();
      else if (key === "f" && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) toggle();
    };
    root.addEventListener("keydown", onKey, true);
    return () => { stop(); stopWaiting(); clearTimeout(resume); removeEventListener("scroll", onScroll); near.disconnect(); inView.disconnect(); size.disconnect(); root.removeEventListener("keydown", onKey, true); round++; viewer?.destroy(); host?.remove(); };
  }, [slug, title, version, viewNames, look, open, tours, toggle]);

  return (
    <div ref={frameRef} className="stage-frame papered" style={paper} data-state={state}>
      <div className="stage-poster">{children}</div>
      <div ref={stageRef} className="stage" tabIndex={0} role="slider" aria-label={`X-ray of ${title}. Drag to turn it. Left and right arrows change the beam.`} aria-valuenow={0} />
      {lead && <div className="stage-lead">{lead}</div>}
      <div className="stage-corner">
        {full && <FilmSwitch />}
        <GhostButton variant="outline" iconOnly onClick={toggle} aria-label={full ? "Leave full screen" : "Full screen"} title={full ? "Leave full screen (F)" : "Full screen (F)"}><IconSwap from="maximize" to="minimize" active={full} /></GhostButton>
      </div>
      {state === "failed" && <p className="stage-note">The live view could not start, so this is a still picture. Reload to try again.</p>}
    </div>
  );
}
