"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { currentFilm, onFilm } from "@/lib/film";
import { loadGallery, loadModel, loadPrints, type Gallery, type Thing } from "@/lib/viewer";

const SLUG = "rolls-royce-trent-970", FULL = Math.PI * 2, FIELD = [0.21, 0.155];
const RINGS = [[-1630, 1640], [-1500, 1783], [-1200, 1878], [0, 1934], [1400, 1940], [2700, 1896], [3700, 1678], [4570, 1215], [4690, 1078], [5300, 838], [6000, 332], [6500, 150], [6760, 10]];
const ROUND = Array.from({ length: 28 }, (_, i) => [Math.cos((i / 28) * Math.PI * 2), Math.sin((i / 28) * Math.PI * 2)]);
type Spot = [number, number];
function hullOf(spots: Spot[]): Spot[] {
  const list = [...spots].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o: Spot, a: Spot, b: Spot) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (from: Spot[]) => from.reduce<Spot[]>((line, s) => { while (line.length > 1 && turn(line[line.length - 2], line[line.length - 1], s) <= 0) line.pop(); line.push(s); return line; }, []).slice(0, -1);
  return [...half(list), ...half(list.reverse())];
}
const hex = (c: string): [number, number, number] => { const s = c.trim().replace("#", ""), v = s.length < 6 ? [...s].map((d) => d + d).join("") : s; return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) as [number, number, number]; };
const lap = (r: number) => r - Math.round(r / FULL) * FULL;
const degrees = (r: number) => `${Math.round((lap(r) * 180) / Math.PI)}°`.replace("-", "−");
// One canvas has one WebGPU context, and destroying a gallery switches that context off.
// Mounts wait their turn so one that was dropped cannot switch off the canvas of the next.
let queue: Promise<void> = Promise.resolve();

function Flip({ solid, ray }: { solid: string; ray: string }) {
  return <span className="flip"><span data-ink="solid">{solid}</span><span data-ink="ray">{ray}</span></span>;
}

export function Hero({ version, pieces, objects }: { version: string; pieces: number; objects: number }) {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef<HTMLSpanElement>(null);
  const beamRef = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<"waiting" | "ready" | "still">("waiting");

  useEffect(() => {
    const root = rootRef.current!, canvas = canvasRef.current!, scan = scanRef.current!, page = document.createElement("canvas"), pen = page.getContext("2d")!;
    let gone = false, gallery: Gallery | null = null, engine: Thing | null = null, aim: NonNullable<typeof window.XrayGallery>["aim"] | null = null;
    let t = 0, stir = 0, cross = 0, open = 0, awake = 0, frame = 0, last = 0, pace = 8, quality = 1, lit = 1, dirty = true, sharp = false, wrote = 0, ink: [number, number, number] = [1, 1, 1];
    const turn = { yaw: 0, pitch: 0, vy: 0, vp: 0 }, hand = { x: 0, y: 0, far: [0, 0], on: false, met: false }, tip = { x: 0, y: 0 }, tube = { x: 0, y: 0 };
    let field = [0, 0, 0, 0], edge: Spot[] = [], bounds = [-0.5, -0.4, 0.5, 0.4], home = false, stance: ReturnType<typeof stand> | null = null, rest: ReturnType<typeof stand> | null = null;
    const aimed = () => { const pose = engine!.head.pose; return aim!(engine!.head.rows, pose.yaw + turn.yaw - tube.x * 0.24, pose.pitch + turn.pitch + tube.y * 0.2, pose.roll); };
    const stand = (rows: number[][]) => {
      const { mid, size } = engine!.head, spots: Spot[] = [], low = [Infinity, Infinity], top = [-Infinity, -Infinity];
      for (const [x, radius] of RINGS) for (const [c, s] of ROUND) {
        const q = [x - mid[0], c * radius - mid[1], s * radius - mid[2]], v = rows.map((row) => row[0] * q[0] + row[1] * q[1] + row[2] * q[2]), k = 1 / (1 + v[2] / (7 * size)), spot: Spot = [v[0] * k, v[1] * k];
        spots.push(spot);
        for (const a of [0, 1]) { low[a] = Math.min(low[a], spot[a]); top[a] = Math.max(top[a], spot[a]); }
      }
      return { spots, mid: [(low[0] + top[0]) / 2, (low[1] + top[1]) / 2], wide: top[0] - low[0], high: top[1] - low[1] };
    };
    const trace = (r: DOMRect) => {
      stance = stand(aimed());
      const at = place(r.width, r.height);
      edge = hullOf(stance.spots.map(([x, y]): Spot => [(at.x + x * at.scale - r.width / 2) / r.height, (at.y + y * at.scale - r.height / 2) / r.height]));
      const xs = edge.map((s) => s[0]), ys = edge.map((s) => s[1]), rim = 0.014;
      bounds = [Math.min(...xs) - rim, Math.min(...ys) - rim, Math.max(...xs) + rim, Math.max(...ys) + rim];
    };
    const onEngine = (x: number, y: number) => edge.length > 2 && edge.every(([ax, ay], i) => { const [bx, by] = edge[(i + 1) % edge.length]; return (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= 0; });
    let drag: { id: number; x: number; y: number; yaw: number; pitch: number; over: number; at: number } | null = null;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const asked = () => Math.min(1, Math.max(0, scrollY / (innerHeight * 0.7)));
    const place = (w: number, h: number) => {
      const { reach, rows, pose } = engine!.head, tall = h > w, whole = Math.min((w * (tall ? 0.94 : 0.66)) / (reach.max[0] - reach.min[0]), (h * (tall ? 0.52 : 0.7)) / (reach.max[1] - reach.min[1]));
      rest ??= stand(aim!(rows, pose.yaw, pose.pitch, pose.roll)); stance ??= rest;
      const scale = Math.min(whole, Math.max(rest.wide * whole, w * (tall ? 0.94 : 0.68)) / stance.wide, Math.max(rest.high * whole, h * (tall ? 0.5 : 0.78)) / stance.high), mid = [0, 1].map((a) => (reach.min[a] + reach.max[a]) / 2 + stance!.mid[a] - rest!.mid[a]);
      return { scale, x: w / 2 - mid[0] * scale, y: h / 2 - mid[1] * scale };
    };
    const write = (r: DOMRect, k: number) => {
      page.width = Math.round(r.width * k); page.height = Math.round(r.height * k);
      pen.setTransform(k, 0, 0, k, 0, 0); pen.globalCompositeOperation = "lighter";
      for (const el of scan.querySelectorAll<HTMLElement>("[data-ink]")) {
        const b = el.getBoundingClientRect(), css = getComputedStyle(el), text = el.textContent ?? "";
        if (!b.width) continue;
        pen.font = `${css.fontSize} ${css.fontFamily}`; pen.fillStyle = el.dataset.ink === "solid" ? "#f00" : el.dataset.ink === "ray" ? "#0f0" : "#ff0";
        const m = pen.measureText(text);
        pen.fillText(text, b.left - r.left, b.top - r.top + (b.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
      }
      gallery!.write(page);
    };
    let said = "";
    const words = () => `${degrees(turn.yaw)}${degrees(turn.pitch)}${field.map((v) => v.toFixed(2)).join()}`;
    const script = (r: DOMRect, k: number, now: number) => {
      const metre = place(r.width, r.height).scale * 1000;
      if (turnRef.current) turnRef.current.textContent = `Turn: ${degrees(turn.yaw)}  Tilt: ${degrees(turn.pitch)}`;
      if (beamRef.current) beamRef.current.textContent = `Field: ${(((field[2] - field[0]) * r.height) / metre).toFixed(1)} × ${(((field[3] - field[1]) * r.height) / metre).toFixed(1)} m`;
      ink = hex(getComputedStyle(document.documentElement).getPropertyValue("--ink")); write(r, k); wrote = now; said = words();
    };
    const paint = (moving: boolean, now: number) => {
      if (!gallery || !engine || !aim) return;
      const r = canvas.getBoundingClientRect(), rest = Math.min(2, devicePixelRatio || 1, Math.sqrt(6.5e6 / Math.max(1, r.width * r.height))), k = moving ? Math.max(0.8, Math.min(rest, 1.5) * quality) : rest;
      const film = currentFilm();
      if (dirty || k !== lit) {
        const resized = k !== lit || page.width !== Math.round(r.width * k) || page.height !== Math.round(r.height * k);
        gallery.fit(Math.max(1, Math.round(r.width * k)), Math.max(1, Math.round(r.height * k)));
        const at = place(r.width, r.height);
        gallery.stage([{ thing: engine, rows: aimed(), x: at.x * k, y: at.y * k, scale: at.scale * k }], { day: film === "negative" || film === "riso" ? 1 : 0, rays: true });
        lit = k;
        if (resized || !moving || now - wrote > 90) script(r, k, now);
        sharp = !moving; dirty = false;
      }
      if (now - wrote > 90 && said !== words()) script(r, k, now);
      const metre = (place(r.width, r.height).scale * 1000) / r.height;
      gallery.reveal({ field, open, face: Math.max(0, Math.min(1, (t - 0.45) * 10)), seed: now % 1000, noise: 0.05 + stir * 0.16, cross: [tip.x, tip.y, cross * (1 - 0.62 * t)], tick: metre / 4, line: lit, film, ink });
    };
    const tick = (now: number) => {
      if (last && now - last < 11) { frame = requestAnimationFrame(tick); return; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60, want = asked(), quiet = calm.matches;
      if (last) pace += (Math.min(60, now - last) - pace) * 0.08;
      last = now;
      t = quiet || Math.abs(want - t) < 0.0008 ? want : t + (want - t) * (1 - Math.exp(-dt * 8));
      if (!drag) {
        if (quiet) turn.vy = turn.vp = 0;
        turn.yaw += turn.vy * dt; turn.pitch += turn.vp * dt; turn.vy *= Math.exp(-dt * 2.6); turn.vp *= Math.exp(-dt * 2.6);
        if (Math.hypot(turn.vy, turn.vp) < 0.02) turn.vy = turn.vp = 0;
        if (home) { const left = quiet ? 0 : Math.exp(-dt * 6); turn.yaw *= left; turn.pitch *= left; if (Math.hypot(turn.yaw, turn.pitch) < 0.001) { turn.yaw = turn.pitch = 0; home = false; dirty = true; } }
      }
      const moving = !!drag || !!turn.vy || !!turn.vp || home;
      const fx = tip.x, fy = tip.y, near = 1 - Math.exp(-dt * 20), slow = 1 - Math.exp(-dt * 5), ox = tube.x, oy = tube.y;
      tip.x += (hand.x - tip.x) * near; tip.y += (hand.y - tip.y) * near;
      const lean = quiet ? 0 : Math.max(0, t - 0.4) / 0.6, r = canvas.getBoundingClientRect();
      tube.x += (hand.far[0] * lean - tube.x) * slow; tube.y += (hand.far[1] * lean - tube.y) * slow;
      if (Math.hypot(tube.x - ox, tube.y - oy) < 0.00004) { tube.x = ox; tube.y = oy; }
      const leaning = tube.x !== ox || tube.y !== oy;
      trace(r);
      cross += ((hand.on ? 1 : 0) - cross) * (1 - Math.exp(-dt * 9)); if (cross < 0.004) cross = 0;
      const lit = hand.on || t > 0.01 ? 1 : 0;
      open += (lit - open) * (1 - Math.exp(-dt * 10)); if (Math.abs(lit - open) < 0.003) open = lit;
      stir += (Math.min(1, Math.hypot(tip.x - fx, tip.y - fy) / dt / 0.8) - stir) * (1 - Math.exp(-dt * 6));
      const blade = t * t * (3 - 2 * t), grow = 0.55 + 0.45 * open, near4 = [tip.x - FIELD[0] * grow, tip.y - FIELD[1] * grow, tip.x + FIELD[0] * grow, tip.y + FIELD[1] * grow];
      field = near4.map((v, i) => { const inside = i < 2 ? Math.max(v, bounds[i]) : Math.min(v, bounds[i]); return inside + (bounds[i] - inside) * blade; });
      gallery!.glow({ field: open > 0.5 ? field : [9, 9, 9, 9], dt });
      if (moving || leaning || t !== want) awake = now;
      if (moving || leaning || !sharp) dirty = true;
      if (pace > 20 && quality > 0.6 && moving) { quality -= 0.08; pace = 12; }
      paint(moving || leaning, now);
      root.dataset.film = t > 0.5 ? "ray" : "solid";
      frame = now - awake < 4200 || !sharp ? requestAnimationFrame(tick) : 0;
      if (!frame) last = 0;
    };
    const wake = () => { awake = performance.now(); if (!gone && !dozing && gallery && !frame) frame = requestAnimationFrame(tick); };
    const again = () => { dirty = true; sharp = false; wake(); };
    const onScroll = () => { if (!gallery) root.dataset.film = asked() > 0.5 ? "ray" : "solid"; if (scrollY < root.offsetHeight || t !== asked()) wake(); };
    const point = (e: PointerEvent, on: boolean) => {
      const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / r.height, y = (e.clientY - r.top - r.height / 2) / r.height;
      if (!edge.length && engine) trace(r);
      hand.far = [x, y]; hand.on = on && onEngine(x, y);
      if (!drag) canvas.style.cursor = hand.on ? "grab" : "default";
      if (!hand.on) return;
      hand.x = x; hand.y = y;
      if (!hand.met || !cross) { if (t < 0.02) { tip.x = hand.x; tip.y = hand.y; } hand.met = true; }
    };
    const down = (e: PointerEvent) => { if (e.button) return; point(e, true); home = false; if (engine) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: turn.yaw, pitch: turn.pitch, over: Math.cos(engine.head.pose.pitch + turn.pitch) < 0 ? -1 : 1, at: e.timeStamp }; turn.vy = turn.vp = 0; canvas.style.cursor = "grabbing"; canvas.setPointerCapture(e.pointerId); wake(); };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (e.pointerType === "mouse" || drag) point(e, true);
      if (drag && e.pointerId === drag.id) {
        const per = 3.8 / Math.min(r.width, 1100), dt = Math.max(4, e.timeStamp - drag.at) / 1000, yaw = drag.yaw - (e.clientX - drag.x) * per * drag.over, pitch = drag.pitch + (e.clientY - drag.y) * per, pull = (v: number, by: number) => Math.max(-9, Math.min(9, v * 0.6 + (by / dt) * 0.4));
        turn.vy = pull(turn.vy, yaw - turn.yaw); turn.vp = pull(turn.vp, pitch - turn.pitch);
        turn.yaw = yaw; turn.pitch = pitch; drag.at = e.timeStamp;
      }
      wake();
    };
    const up = (e: PointerEvent) => { if (e.pointerType !== "mouse") hand.on = false; if (!drag) return; if (e.timeStamp - drag.at > 80) turn.vy = turn.vp = 0; drag = null; wake(); };
    const leave = () => { hand.on = false; wake(); };
    const key = (e: KeyboardEvent) => { const by = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key]; if (!by) return; e.preventDefault(); home = false; turn.yaw += by[0]; turn.pitch += by[1]; again(); };
    const reset = () => { turn.yaw = lap(turn.yaw); turn.pitch = lap(turn.pitch); turn.vy = turn.vp = 0; home = true; again(); };
    let nap = 0, dozing = false;
    const size = new ResizeObserver(again), stop = onFilm(again), sight = new IntersectionObserver(([e]) => {
      clearTimeout(nap);
      if (e.isIntersecting) { if (dozing) { dozing = false; again(); } }
      else nap = window.setTimeout(() => { if (!gallery) return; cancelAnimationFrame(frame); frame = 0; last = 0; dozing = true; gallery.doze(); }, 2500);
    }, { rootMargin: "400px 0px" });
    canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up); canvas.addEventListener("pointerleave", leave); canvas.addEventListener("keydown", key); canvas.addEventListener("dblclick", reset);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const loaded = Promise.all([loadGallery(version), loadModel(SLUG, version), loadPrints(version), document.fonts.ready]);
    loaded.catch(() => {});
    queue = queue.then(async () => {
      try {
        if (gone) return;
        const [kit, file, prints] = await loaded;
        if (gone) return;
        const made = await kit.mount(canvas, prints);
        if (gone) { made.destroy(); return; }
        aim = kit.aim; engine = await made.add(file);
        if (gone) { made.destroy(); return; }
        gallery = made; t = asked();
        size.observe(canvas); sight.observe(canvas); wake(); setState("ready");
      } catch (error) {
        if (gone) return;
        console.warn("hero: showing stills", error);
        setState("still");
      }
    });
    return () => { gone = true; cancelAnimationFrame(frame); removeEventListener("scroll", onScroll); clearTimeout(nap); size.disconnect(); sight.disconnect(); stop(); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up); canvas.removeEventListener("pointerleave", leave); canvas.removeEventListener("keydown", key); canvas.removeEventListener("dblclick", reset); gallery?.destroy(); };
  }, [version]);

  return (
    <section ref={rootRef} className="hero" data-state={state} data-film="solid" aria-labelledby="hero-title">
      <div className="hero-pin">
        <h1 id="hero-title" className="unseen">X-ray, a Claude Code skill that shows what is inside real objects</h1>
        <div className="hero-posters" aria-hidden="true">
          <img className="poster-solid poster-dark" src="/stills/hero-solid.webp" alt="" width={1600} height={1057} fetchPriority="high" />
          <img className="poster-solid poster-light" src="/stills/hero-solid-day.webp" alt="" width={1600} height={1057} loading="lazy" />
          <img className="poster-ray poster-dark poster-blue" src="/stills/hero-ray-film.webp" alt="" width={1600} height={1057} loading="lazy" />
          {["bone", "heat", "material", "riso"].map((film) => <img key={film} className={`poster-ray poster-${film}`} src={`/stills/hero-ray-${film}.webp`} alt="" width={1600} height={1057} loading="lazy" />)}
          <img className="poster-ray poster-day" src="/stills/hero-ray-negative.webp" alt="" width={1600} height={1057} loading="lazy" />
        </div>
        <canvas ref={canvasRef} className="hero-stage" tabIndex={0} role="img" aria-label="A Rolls-Royce Trent 970 jet engine. Arrow keys turn it. Scrolling down turns it into its X-ray." />
        <div ref={scanRef} className="scan">
          <p className="scan-tl"><span data-ink="">Rolls-Royce Trent 970</span><span data-ink="">Airbus A380, inboard</span><span data-ink="">Fan: 2.95 m, 24 blades</span><span data-ink="">Length: 8.4 m in nacelle</span><span data-ink="">Engine: 6246 kg</span></p>
          <p className="scan-tr"><span data-ink="">X-ray</span><span data-ink="">Skill for Claude Code</span><span data-ink="">{objects} objects</span></p>
          <p className="scan-ml"><span data-ink="">Compressor</span><span data-ink="">IP 8</span><span data-ink="">HP 6</span></p>
          <p className="scan-mr"><span data-ink="">Turbine</span><span data-ink="">HP 1</span><span data-ink="">IP 1</span><span data-ink="">LP 5</span></p>
          <p className="scan-bl"><Flip solid="Solid" ray="X-ray, 6 MV" /><span data-ink="">Shafts: 3  Bearings: 8</span><span data-ink="">Fuel nozzles: 20</span><span data-ink="">Pieces: {pieces.toLocaleString("en")}</span><span data-ink="">Pipe and wire: 431 m</span><span data-ink="" ref={turnRef}>Turn: 0°  Tilt: 0°</span><span data-ink="" ref={beamRef}>Field: 0.0 × 0.0 m</span></p>
          <p className="scan-bc"><span data-ink="">/xray rolls-royce trent 970</span></p>
          <p className="scan-br"><Flip solid="Move to aim, scroll to open" ray="Move to shift the tube" /><span data-ink="">Drag to turn</span><Link href={`/${SLUG}`}><span data-ink="">Open the engine</span></Link><a href="#install"><span data-ink="">Get the skill</span></a></p>
        </div>
      </div>
    </section>
  );
}
