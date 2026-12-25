export const LISTS: Record<string, string> = { "/": "Home", "/collection": "Collection" };

let list = "/collection", here = "", from = "", poppedAt = -Infinity, jumped = false;

if (typeof window !== "undefined") addEventListener("popstate", () => { poppedAt = performance.now(); });

export function visit(path: string) {
  if (path === here) return;
  from = here;
  here = path;
  jumped = performance.now() - poppedAt < 1500;
  if (path in LISTS) list = path;
}

export const lastList = () => list;
export const listIsOneBack = () => from === list && !jumped;
