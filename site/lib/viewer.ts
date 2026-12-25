export type Explode = { assemblies: { id: string; label: string; move: [number, number, number]; via?: [number, number, number]; parts: string[] }[]; order: string[]; spring: Record<string, number>; view?: { yaw: number; pitch: number } };
type Lean = { yaw?: number; pitch?: number };
export type FigureData = {
  packed: unknown; table: unknown; fits: Record<string, { scale: number }>; legend: unknown[]; explode: Explode | null;
  views: string[]; kv: number; energy: { unit: string; ref: number; exponent: number; min: number; max: number } | null; viewBox: [number, number]; tune?: Record<string, number>; pose?: Lean | Record<string, Lean> | null; riso?: { paper: string; parts: string[] } | null;
};
export type Viewer = { pause: (on: boolean) => void; redraw: () => void; destroy: () => void; takeApart: (open: boolean) => void; setPalette: (id: string, keep?: boolean) => void; setLook: (id: string, keep?: boolean) => void; steer: (kv: number) => void; beam: { kind?: string } | null };
export type Kit = {
  mountXray: (options: Record<string, unknown>) => Promise<Viewer>;
  unpackPrims: (packed: unknown, table: unknown) => unknown[];
  figureSvg: (options: Record<string, unknown>) => string;
};
export type Thing = { slot: number; head: { slug: string; rows: number[][]; mid: number[]; size: number; pose: { yaw: number; pitch: number; roll?: number }; reach: { min: [number, number]; max: [number, number] } } };
export type Placed = { thing: Thing; rows: number[][]; x: number; y: number; scale: number };
export type Gallery = {
  fit: (w: number, h: number) => void; add: (file: ArrayBuffer) => Promise<Thing>; stage: (list: Placed[], how: { day: number; rays: boolean }) => void;
  print: (how: { mix: number; spot: { x: number; y: number; r: number; on: number } | null; film: string }) => void; glow: (how: { field: number[]; dt: number }) => void;
  reveal: (how: { field: number[]; open: number; face: number; seed: number; noise: number; cross: [number, number, number]; tick: number; line: number; film: string; ink: [number, number, number] }) => void;
  write: (page: HTMLCanvasElement) => void; settled: () => Promise<void>; destroy: () => void;
};
declare global {
  interface Window { XrayKit?: Kit; XrayGallery?: { mount: (canvas: HTMLCanvasElement, prints: string) => Promise<Gallery>; aim: (rows: number[][], yaw: number, pitch: number, roll?: number) => number[][] } }
}

const scripts = new Map<string, Promise<void>>();
function load(src: string) {
  const held = scripts.get(src);
  if (held) return held;
  const made = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => { scripts.delete(src); script.remove(); reject(new Error(`could not load ${src}`)); };
    document.head.append(script);
  });
  scripts.set(src, made);
  return made;
}

export async function loadKit(version: string) {
  await load(`/xray-kit.js?v=${version}`);
  return window.XrayKit!;
}
export async function loadGallery(version: string) {
  await load(`/gallery.js?v=${version}`);
  return window.XrayGallery!;
}
export async function loadModel(name: string, version: string) {
  const reply = await fetch(`/models/${name}.bin?v=${version}`);
  if (!reply.ok) throw new Error(`no model ${name}`);
  return reply.arrayBuffer();
}
export function whenStill(run: () => void, quiet = 220) {
  let timer = window.setTimeout(done, quiet);
  function again() { clearTimeout(timer); timer = window.setTimeout(done, quiet); }
  function stop() { clearTimeout(timer); removeEventListener("scroll", again); }
  function done() { stop(); run(); }
  addEventListener("scroll", again, { passive: true });
  return stop;
}
export async function loadFigure(slug: string, version: string): Promise<FigureData> {
  const reply = await fetch(`/figures/${slug}.json?v=${version}`);
  if (!reply.ok) throw new Error(`no figure ${slug}`);
  return reply.json();
}
export function spread([w0, h0]: [number, number], w: number, h: number): [number, number] {
  const ratio = w / Math.max(1, h);
  return ratio > w0 / h0 ? [h0 * ratio, h0] : [w0, w0 / ratio];
}
