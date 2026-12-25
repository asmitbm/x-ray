import { block, clamp, flat, heights, join, less, lift, mix, rise, rod, soft } from "./carve.mjs";
import { mark } from "./prints.mjs";

const lin = (hex) => [1, 3, 5].map((k) => { const v = parseInt(hex.slice(k, k + 2), 16) / 255; return +(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).toFixed(4); });
const look = (hex, { metal = 0, rough = 0.45, coat = 0.15, hard = 0.03, pattern = 0 } = {}) => [...lin(hex), metal, rough, coat, hard, pattern];
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], neg = (v) => v.map((q) => -q);
const SILVER = "#cfd1d4", INK = "#101012";
const wheel = (cx, cy, cz, r, half) => ({ look: look("#0b0b0c", { rough: 0.7, hard: 0.05 }), box: [[cx - r - 1, cy - half - 1, cz - r - 1], [cx + r + 1, cy + half + 1, cz + r + 1]], step: 0.45, target: 5000, field: ([x, y, z]) => { const a = Math.hypot(x - cx, z - cz); return less(rod(a, y - cy, r, half, 2.6), rod(a, Math.abs(y - cy) - half, r - 3, 1.4, 0.3)); } });

export const BODIES = {
  "iphone-17-pro": () => {
    const pane = (x, y) => flat(x, y - 22.4, 31.1, 48.2, 9.5);
    return {
      keep: (p) => p.part === "enclosure" && ["cyl", "tube"].includes(p.prim) && p.mid[2] > 5 && !p.cut,
      dress: (p) => (p.kind === "sapphire" || p.kind === "ruby" ? look("#040406", { rough: 0.06, coat: 1, hard: 0.2, pattern: 32 }) : p.kind === "glass" ? (p.mid[1] < -50 ? look("#e9dfc8", { rough: 0.3, coat: 1, hard: 0.2, pattern: 33 }) : look("#0a0a0e", { rough: 0.1, coat: 1, hard: 0.2 })) : p.kind === "steel" ? look("#121214", { metal: 1, rough: 0.3, hard: 0.35 }) : look("#c2571f", { metal: 1, rough: 0.28, hard: 0.16 })),
      meshes: [
        { look: look("#e56a24", { metal: 0.92, rough: 0.4, coat: 0, hard: 0.12, pattern: 31 }), box: [[-37, -76.5, -5], [37, 76.5, 8]], step: 0.36, target: 36000, field: ([x, y, z]) => {
          const slab = rise(soft(x, y, 35.93, 75, 13, 2.5), z - 0.02, 4.36, 2.5), hump = rise(soft(x, y + 50.1, 34.3, 23.3, 11.5, 2.5), z - 3.3, 3.65, 1.7);
          let d = join(slab, hump, 1.1);
          if (z > 3.4) d = less(d, Math.max(Math.abs(pane(x, y)) - 0.2, 4.05 - z));
          return d;
        } },
        ...[[-12.4, 11.2], [-26.6, 11.2], [-40.7, 6.9]].map(([y, l]) => ({ look: look("#d9621f", { metal: 0.92, rough: 0.36, coat: 0, hard: 0.14 }), box: [[-37.4, y - l / 2 - 1, -3], [-34, y + l / 2 + 1, 3]], step: 0.2, target: 700, field: (p) => block(p, [-35.6, y, 0], [0.75, l / 2, 1.5], 0.6) })),
        { look: look("#d9621f", { metal: 0.92, rough: 0.36, coat: 0, hard: 0.14 }), box: [[34, -30, -3], [37.4, -10, 3]], step: 0.2, target: 700, field: (p) => block(p, [35.6, -19.5, 0], [0.75, 8.8, 1.5], 0.6) },
      ],
      marks: [
        mark("apple", [0, 20, 4.4], neg(X), Y, 13.6, { ink: "#c65718", kind: 1, rough: 0.22, deep: 0.8 }), mark("dot", [-22.1, -61.2, 6.95], neg(X), Y, 7.6, { ink: "#f1e7cd", kind: 2, rough: 0.25, deep: 0.8 }), mark("ring", [-22.1, -61.2, 6.95], neg(X), Y, 9, { ink: "#8a4a22", kind: 1, rough: 0.3, deep: 0.8 }), mark("dot", [-22.1, -40.8, 6.95], neg(X), Y, 7.6, { ink: "#08080a", rough: 0.35, deep: 0.8 }), mark("dot", [-22.1, -51, 6.9], neg(X), Y, 1.3, { ink: "#060606", deep: 0.8 }),
        mark("slot", [0, 75, 0], X, Z, 9, { ink: "#050505", high: 3.1, deep: 1.2 }), ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((k) => mark("dot", [s * (11 + k * 2.6), 75, 0], X, Z, 1.6, { ink: "#050505", deep: 1.2 }))),
      ],
    };
  },
  "sony-walkman-tps-l2": () => ({
    keep: (p) => ["keys", "volume", "dc-jack"].includes(p.part) && p.mid[0] > 40,
    dress: () => look("#d9dbde", { metal: 1, rough: 0.24, coat: 0, hard: 0.35 }),
    meshes: [
      { look: look("#2f5790", { metal: 0.75, rough: 0.36, coat: 0.25, hard: 0.1, pattern: 34 }), box: [[-47, -16, -68.5], [46, 16, 68.5]], step: 0.42, target: 34000, field: (p) => {
        const [x, y, z] = p;
        let d = block(p, [-0.7, 0, 0], [44.5, 14.4, 66.7], 1.9);
        if (y < -12) {
          d = less(d, Math.max(Math.abs(x - 27.7) - 0.32, y + 13.6)); d = less(d, Math.max(Math.abs(z - 44.4) - 0.22, x - 27.7, y + 13.8));
          d = less(d, Math.max(flat(x + 13.5, z + 10.3, 13.4, 32.8, 3.6), y + 12.9));
        }
        if (x > 40) d = less(d, Math.max(flat(y - 2, z - 34, 10.6, 30.5, 1.4), 42.2 - x), 0.5);
        if (z > 64) d = less(d, Math.max(flat(x + 26, y + 1, 9.6, 4.8, 1.2), 65.4 - z), 0.3);
        return d;
      } },
      { look: look("#07080a", { rough: 0.12, coat: 1, hard: 0.05, pattern: 35 }), box: [[-28, -14.4, -44], [1, -11.8, 23.5]], step: 0.3, target: 1500, field: (p) => rise(flat(p[0] + 13.5, p[2] + 10.3, 13.5, 32.9, 3.6), p[1] + 12.9, 0.4, 0.1) },
      { look: look("#f0651a", { rough: 0.42, coat: 0.35, hard: 0.02 }), box: [[-36.5, -7, 63.5], [-15.5, 5, 71.5]], step: 0.35, target: 1400, field: (p) => block(p, [-26, -1, 67.2], [8.9, 4.1, 2.9], 0.9) },
      ...[52, 41, 24, 11].map((z, i) => ({ look: look("#dcdee1", { metal: 1, rough: 0.26, coat: 0, hard: 0.3 }), box: [[41, -8.4, z - 9.5], [48.4, 12, z + 9.5]], step: 0.35, target: 1200, field: (p) => { const d = block(p, [44.4, 2, z], [2.3, 8.2, i === 1 || i === 2 ? 7.4 : 4.7], 0.7); return less(d, Math.hypot(p[0] - 48.6, (p[2] - z) * 0.8) - 2.4, 0.4); } })),
    ],
    marks: [
      mark("sony", [-13.5, -14.4, 53.2], X, neg(Z), 23, { ink: "#eef0f2" }), mark("stereo", [-13.5, -14.4, 33], X, neg(Z), 27, { ink: "#c9d2dd", kind: 1, rough: 0.3 }), mark("walkman", [-13.5, -14.4, -55.2], X, neg(Z), 31, { ink: "#e6e9ec", kind: 1, rough: 0.3 }), mark("arrow", [13.4, -14.4, -8], X, neg(Z), 7, { ink: "#dfe4ea" }),
      mark("tps", [35.8, -14.4, 0], neg(Z), neg(X), 56, { ink: "#2b2d31" }), ...[-4, 8].flatMap((x) => [mark("dot", [x, -4, 66.7], X, Y, 7.6, { ink: "#9fb39a", kind: 1, rough: 0.3 }), mark("dot", [x, -4, 66.7], X, Y, 3.8, { ink: "#050505" })]), mark("dot", [35.8, -14.4, -32], X, neg(Z), 2.4, { ink: "#c22a1c", kind: 2, rough: 0.2 }),
      mark("dot", [31.5, -14.4, 60.5], X, neg(Z), 2, { ink: "#6b6e74", kind: 1, rough: 0.4 }), mark("dot", [40, -14.4, -61], X, neg(Z), 2, { ink: "#6b6e74", kind: 1, rough: 0.4 }),
    ],
  }),
  "mac-mini": () => ({
    keep: () => false,
    meshes: [
      { look: look("#e3e4e6", { metal: 1, rough: 0.42, coat: 0, hard: 0.14 }), box: [[-65, -65, 4], [65, 65, 51.5]], step: 0.75, target: 26000, field: ([x, y, z]) => { let d = rise(soft(x, y, 63.5, 63.5, 27, 2.45), z - 27.9, 22.1, 2.6); if (y < -58) for (const c of [-37.2, -23.8]) d = less(d, Math.max(flat(x - c, z - 22.4, 1.75, 4.75, 1.74), -60.8 - y + 0.0), 0.2); return d; } },
      { look: look("#141416", { rough: 0.55, hard: 0.03 }), box: [[-58, -58, -0.6], [58, 58, 8]], step: 0.8, target: 4000, field: ([x, y, z]) => rise(Math.hypot(x, y) - 55.5, z - 3.6, 3.6, 1.2) },
    ],
    marks: [
      mark("apple", [0, 1, 50], X, neg(Y), 29, { ink: "#060607", rough: 0.6 }),
      ...[-37.2, -23.8].map((x) => mark("slot", [x, -62.2, 22.4], X, neg(Z), 3.3, { ink: "#060607", high: 9.2, deep: 3 })), mark("dot", [33.4, -63.4, 22.4], X, neg(Z), 5.6, { ink: "#050506", deep: 2 }), mark("dot", [21, -63.4, 22.4], X, neg(Z), 1.7, { ink: "#ffffff", kind: 3, deep: 2 }),
    ],
  }),
  "galaxy-z-fold5": () => {
    const wing = (side) => ([x, y, z]) => rise(flat(x - side * 32.9, y, 32.1, 77.2, side < 0 ? 4.4 : 4.4), z, 2.95, 0.75);
    return {
      keep: (p) => p.part === "back-cover" && ["cyl", "tube"].includes(p.prim) && !p.cut,
      dress: (p) => (p.kind === "glass" ? (Math.abs(p.mid[0] + 35.8) < 2 ? look("#eee6cf", { rough: 0.3, coat: 1, hard: 0.1 }) : look("#040406", { rough: 0.06, coat: 1, hard: 0.16, pattern: 32 })) : look("#aebcc6", { metal: 1, rough: 0.22, coat: 0, hard: 0.2 })),
      meshes: [
        { look: look("#a8b9c9", { metal: 0, rough: 0.3, coat: 0.7, hard: 0.05, pattern: 36 }), box: [[-66, -78.5, -4], [0.5, 78.5, 4]], step: 0.42, target: 14000, field: wing(-1) },
        { look: look("#050507", { rough: 0.08, coat: 1, hard: 0.05, pattern: 37 }), box: [[-0.5, -78.5, -4], [66, 78.5, 4]], step: 0.42, target: 14000, field: wing(1) },
        { look: look("#b9c6d1", { metal: 1, rough: 0.16, coat: 0, hard: 0.18 }), box: [[-5, -78, -4], [5, 78, 4]], step: 0.3, target: 4000, field: ([x, y, z]) => rise(flat(x, z + 0.35, 3.1, 2.5, 2.2), y, 76.4, 0.6) },
        { look: look("#b4c2ce", { metal: 1, rough: 0.26, coat: 0, hard: 0.14 }), box: [[-66.6, -5, -2], [-63.6, 38, 2]], step: 0.25, target: 900, field: (p) => Math.min(block(p, [-65.1, 27.2, 0], [0.7, 9.4, 1], 0.5), block(p, [-65.1, 5, 0], [0.55, 8.1, 1.25], 0.5)) },
      ],
      marks: [mark("samsung", [-32.5, -62, 2.95], X, neg(Y), 23, { ink: "#8797a6", kind: 1, rough: 0.25 }), mark("samsung", [0, 0, 2.1], Y, X, 28, { ink: "#7d8b97", kind: 1, rough: 0.35, deep: 0.8 }), mark("clock", [32.8, 38, 2.95], X, neg(Y), 40, { ink: "#ffffff", kind: 3 }), mark("dot", [31.8, 69.8, 2.95], X, neg(Y), 4.2, { ink: "#020202" })],
    };
  },
  "cherry-mx-brown": () => ({
    keep: (p) => ["moving-leaf", "stationary-contact"].includes(p.part) && p.mid[2] < 0.5,
    dress: () => look("#d9b56a", { metal: 1, rough: 0.28, coat: 0, hard: 0.5 }),
    meshes: [
      { look: look("#e9e2d2", { rough: 0.46, coat: 0.25, hard: 0.02 }), box: [[-10, -10, 10.4], [10, 10, 20]], step: 0.1, target: 24000, field: ([x, y, z]) => { const t = clamp((z - 11.1) / 7.6, 0, 1.15), side = flat(x, y - t * 0.7, mix(9.05, 5.95, t), mix(9.05, 6.95, t), 1.3) * 0.93, top = z - (18.05 + 0.05 * y + (x * x) / 52); return Math.max(-join(-side, -top, 0.7), 11.1 - z); } },
      { look: look("#101113", { rough: 0.36, coat: 0.3, hard: 0.06 }), box: [[-9, -9, -0.6], [9, 9, 11.8]], step: 0.1, target: 26000, field: (p) => {
        const [x, y, z] = p, t = clamp((z - 5.6) / 5.4, 0, 1), lid = Math.max(flat(x, y, mix(7.15, 5.1, t), mix(7.0, 5.0, t), 0.5) * 0.94, z - 11, 5.4 - z);
        let d = Math.min(lid, block(p, [0, 0, 5.1], [7.8, 7.8, 0.45], 0.25), block(p, [0, 0, 2.4], [6.95, 6.95, 2.4], 0.4));
        d = Math.min(d, block(p, [0, -7.05, 3.6], [2.2, 0.35, 1.3], 0.15), block(p, [0, 7.05, 3.6], [2.2, 0.35, 1.3], 0.15));
        d = less(d, Math.max(Math.abs(Math.abs(x) - 5.2) - 0.55, 5.9 - Math.abs(y), Math.abs(z - 7.4) - 1.3), 0.1);
        return Math.min(d, rod(Math.hypot(x, y), z + 1.6, 1.95, 1.6, 0.2));
      } },
    ],
    marks: [mark("legend", [-2.1, 2.6, 18.2], X, neg(Y), 4.6, { ink: "#1d1d20", rough: 0.5, deep: 0.9 }), mark("cherry", [0, -6.95, 2], X, neg(Z), 6.4, { ink: "#54565c", rough: 0.4, deep: 0.5 })],
  }),
  "dyson-supersonic": () => ({
    keep: (p) => ["cord", "end", "plug", "buttons"].includes(p.part) && !p.cut,
    dress: (p) => (p.part === "plug" ? (["nickel", "brass"].includes(p.kind) || len3(p.u) < 4 ? look("#d9b56a", { metal: 1, rough: 0.25, coat: 0, hard: 0.5 }) : look("#2a2b2f", { rough: 0.5, hard: 0.05 })) : p.part === "buttons" ? look("#8d9097", { metal: 1, rough: 0.3, coat: 0, hard: 0.1 }) : look("#2c2d32", { rough: 0.55, hard: 0.04 })),
    meshes: [
      { look: look("#5a5b63", { metal: 0.85, rough: 0.34, coat: 0.2, hard: 0.05, pattern: 38 }), box: [[-49, -40, -165], [49, 40, 40]], step: 0.62, target: 40000, field: ([x, y, z]) => { const r = Math.hypot(y, z), head = less(rod(r, x, 38.5, 47.5, 6.5), r - 20.5, 5), grip = rod(Math.hypot(x + 11.5, y), z + 98, 18.9, 65, 0.8); let d = join(head, less(grip, r - 30), 2.2); if (Math.abs(x) > 44) d = less(d, Math.max(Math.abs(r - 34.6) - 0.28, 46.6 - Math.abs(x))); return d; } },
      { look: look("#6d6f77", { metal: 1, rough: 0.34, coat: 0, hard: 0.35, pattern: 26 }), box: [[-32, -21, -204], [9, 21, -161]], step: 0.6, target: 7000, field: ([x, y, z]) => rod(Math.hypot(x + 11.5, y), z + 182.6, 18.6, 19.2, 0.6) },
    ],
    marks: [mark("dyson", [-11.5, -18.9, -146], X, neg(Z), 17, { ink: "#c9ccd2", kind: 1, rough: 0.25, deep: 3 })],
  }),
  "mx-master-3s": ({ surface }) => {
    const map = heights(surface("top-shell"), { floor: 2.6, blur: 9, fill: 60 }), wheelSlot = (x, y) => flat(x - 7.9, y - 33, 4.9, 13.2, 3.6), chip = (x, y) => flat(x - 7.7, y - 6.4, 3.9, 8.6, 3.2);
    const body = ([x, y, z]) => { const top = lift(map, x, y, z), rim = map.rim(x, y) + 0.4; return -join(-top, -Math.max(rim, 1.2 - z), 2.6); };
    return {
      keep: (p) => (p.part === "magspeed-wheel" && ["cyl", "tube"].includes(p.prim)) || p.part === "thumb-wheel", dress: () => look("#a9acb2", { metal: 1, rough: 0.26, coat: 0, hard: 0.5 }),
      meshes: [
        { look: look("#303237", { rough: 0.56, coat: 0.1, hard: 0.03, pattern: 39 }), box: [[-44, -64, 0], [44, 64, 53]], step: 0.55, target: 46000, field: (p) => {
          const [x, y, z] = p; let d = body(p);
          d = less(d, Math.max(wheelSlot(x, y), 20 - z), 0.6); d = less(d, Math.max(Math.abs(chip(x, y)) - 0.28, map.up(x, y) - 1.1 - z));
          if (y > 46) d = less(d, Math.max(Math.abs(x - 7.8) - 0.3, map.up(x, y) - 1.1 - z)); if (y > 15 && y < 20) d = less(d, Math.max(Math.abs(x - 7.8) - 0.3, map.up(x, y) - 1.1 - z));
          d = less(d, block(p, [-17.4, 0.8, 35], [5.4, 13.8, 6.4], 2.4), 0.8);
          return d;
        } },
        { look: look("#b4b7bd", { metal: 1, rough: 0.24, coat: 0, hard: 0.5 }), box: [[2, 18, 7], [14, 47, 36]], step: 0.35, target: 9000, field: ([x, y, z]) => { const a = Math.atan2(z - 21.7, y - 32.8), r = Math.hypot(y - 32.8, z - 21.7); return rod(r + 0.28 * Math.abs(Math.sin(a * 36)), x - 7.9, 12.7, 3.6, 0.9); } },
        { look: look("#b4b7bd", { metal: 1, rough: 0.24, coat: 0, hard: 0.5 }), box: [[-23, -14, 26], [-9, 16, 44]], step: 0.35, target: 6000, field: ([x, y, z]) => { const a = Math.atan2(z - 34.6, x + 16.3); return rod(Math.hypot(x + 16.3, z - 34.6) + 0.22 * Math.abs(Math.sin(a * 22)), y - 0.8, 5.6, 11.6, 0.8); } },
      ],
      marks: [mark("logi", [-3.4, -4.5, map.up(-3.4, -4.5)], X, neg(Y), 8.6, { ink: "#8b8e95", kind: 1, rough: 0.35, deep: 6 }), mark("pill", [-9.6, 10.5, map.up(-9.6, 10.5)], X, neg(Y), 0.01, {})],
    };
  },
  "fujifilm-x-t5": () => {
    const hump = ([x, y, z]) => { const t = clamp((z - 33) / 24.5, -0.4, 1.1), s = flat(x + mix(12, 15, t), y - 1, mix(16.5, 11.5, t), mix(27.5, 14.8, t), 2.5) * 0.92; return -join(-s, -(z - 57.4), 1.6); };
    return {
      keep: (p) => ["dial-ss", "dial-iso", "dial-ec", "release", "lens-barrel", "aperture", "elements", "shoe", "lugs", "dial-front", "enc-front", "front-controls"].includes(p.part) && !p.cut && !(p.part === "elements" && p.kind === "mica"),
      dress: (p) => (/^dial-(ss|iso|ec)|release/.test(p.part) ? look("#d5d4d0", { metal: 1, rough: 0.3, coat: 0, hard: 0.22, pattern: p.prim === "tube" ? 25 : 2 }) : p.part === "elements" ? look("#050409", { rough: 0.05, coat: 1, hard: 0.24, pattern: 32 }) : p.part === "lens-barrel" || p.part === "aperture" ? look("#1b1c1f", { metal: 0.7, rough: 0.4, coat: 0.2, hard: 0.2, pattern: 24 }) : p.part === "shoe" ? look("#c9c9c6", { metal: 1, rough: 0.3, coat: 0, hard: 0.4 }) : look("#17181a", { metal: 0.6, rough: 0.38, hard: 0.2 })),
      meshes: [
        { look: look("#d2d1cd", { metal: 1, rough: 0.36, coat: 0, hard: 0.12, pattern: 22 }), box: [[-36, -76, -32], [15, 56, 59]], step: 0.5, target: 46000, field: (p) => {
          const [x, y, z] = p, slab = block(p, [-16.2, -9.4, 1.4], [17.6, 62.6, 31.9], 5.5), grip = rise(Math.hypot((x - 1.5) / 1.02, (y + 57.5) / 1.2) - 10.4, z + 4, 24.5, 5);
          let d = join(join(slab, hump(p), 1.6), grip, 5);
          if (x > -1.2) { d = less(d, Math.max(Math.abs(z - 20.6) - 0.22, 0.9 - x, y + 47)); d = less(d, Math.max(Math.abs(z + 25.8) - 0.22, 0.9 - x)); }
          return d;
        } },
        { look: look("#c9c9c6", { metal: 1, rough: 0.24, coat: 0, hard: 0.3 }), box: [[-1, -33, -33], [7, 33, 33]], step: 0.45, target: 5000, field: ([x, y, z]) => less(rod(Math.hypot(y, z), x - 2.4, 31.4, 2.6, 0.7), Math.hypot(y, z) - 27) },
        { look: look("#141517", { rough: 0.5, hard: 0.04 }), box: [[-54, -27, 26], [-31, 28, 58]], step: 0.5, target: 5000, field: (p) => block(p, [-42, 1, 42], [8.5, 23, 13.5], 4) },
      ],
      marks: [
        mark("fujifilm", [2.2, 1, 45.4], Y, neg(Z), 33, { ink: INK, deep: 3 }), mark("xt5", [1.4, 40.4, 27.2], Y, neg(Z), 15, { ink: INK, deep: 1.6 }), mark("barrel", [47.2, 0, 0], Y, neg(Z), 53, { ink: "#d7d8da", deep: 1.6 }),
        mark("shutter", [-16, -36.5, 52], neg(Y), neg(X), 28.4, { ink: INK, deep: 0.9 }), mark("iso", [-16, 36.5, 52], neg(Y), neg(X), 28.4, { ink: INK, deep: 2 }), mark("comp", [-24, -61.5, 50], neg(Y), neg(X), 22, { ink: INK, deep: 1.4 }),
        mark("dot", [1.4, 35.5, 12], Y, neg(Z), 6.4, { ink: "#9fd8b8", kind: 2, rough: 0.12 }),
      ],
    };
  },
  "toy-rc-car": ({ surface }) => {
    const map = heights(surface("shell"), { floor: 7, blur: 12, fill: 40 }), arches = [0, 105];
    return {
      keep: () => false,
      meshes: [
        { look: look("#a50c13", { metal: 0.35, rough: 0.3, coat: 1, hard: 0.02, pattern: 27 }), box: [[-41, -41, 6], [153, 41, 51]], step: 0.62, target: 46000, field: ([x, y, z]) => {
          const h = map.up(x, y), wing = Math.max(...arches.map((a) => 35.6 - 0.015 * (x - a) ** 2)) - Math.max(0, 23 - Math.abs(y)) * 1.1, top = Math.min(lift(map, x, y, z), (z - wing) * 0.9);
          let d = -join(-(h > 1 ? join(lift(map, x, y, z), top, 2.5) : top), -Math.max(map.rim(x, y), 7.4 - z), 3);
          for (const a of arches) d = less(d, Math.max(Math.hypot(x - a, z - 15.8) - 17.6, 25.5 - Math.abs(y)), 0.8);
          return d;
        } },
        { look: look("#0c0c0e", { rough: 0.5, hard: 0.04 }), box: [[-37, -37, 2], [146, 37, 13]], step: 0.9, target: 3000, field: (p) => block(p, [54, 0, 7.5], [88, 33, 4], 1.5) },
        ...arches.flatMap((a) => [-33.6, 33.6].map((y) => wheel(a, y, 15.8, 15.7, 5.4))),
      ],
      marks: [
        ...arches.flatMap((a) => [[-1, X], [1, neg(X)]].flatMap(([s, right]) => [mark("dot", [a, s * 38.2, 15.8], right, neg(Z), 27, { ink: "#070708", deep: 2.2 }), mark("spokes", [a, s * 38.2, 15.8], right, neg(Z), 25.6, { ink: "#dfe1e4", kind: 1, rough: 0.14, deep: 2.2 })])),
        mark("mouth", [146, 0, 13.5], Y, neg(Z), 44, { ink: "#050506", deep: 14 }), mark("bars", [146, 0, 13.5], Y, neg(Z), 44, { ink: "#d8dadd", kind: 1, rough: 0.2, deep: 14 }),
        ...[-1, 1].map((s) => mark("lamp", [128, s * 27, 27], [0, s, 0], [0.5, 0, -0.85], 17, { ink: "#dfe6ee", kind: 2, rough: 0.08, deep: 8 })), mark("flags", [141, 0, 24], Y, [0.6, 0, -0.8], 9, { ink: "#e6e8ea", kind: 1, rough: 0.2, deep: 6 }),
        ...[[-1, X], [1, neg(X)]].map(([s, right]) => mark("slash", [77, s * 37, 21], right, neg(Z), 11, { ink: "#d8dadd", kind: 1, rough: 0.25, deep: 7 })),
      ],
    };
  },
  "omega-speedmaster": () => ({ marks: [mark("omega", [0, 5.3, 0.35], X, neg(Y), 12.4, { ink: "#eceae2", deep: 1 }), mark("bezel", [0, 0, 2.2], X, neg(Y), 41.6, { ink: "#dcdcd8", deep: 1.8 })] }),
  "rolls-royce-trent-970": () => {
    const t = (79 * Math.PI) / 180, r = 1938, x = 860;
    return { marks: [[-1, X], [1, neg(X)]].flatMap(([side, right]) => [["rolls-back", "#e9ebec"], ["rolls", "#002a66"]].map(([name, ink]) => mark(name, [x, side * r * Math.sin(t), r * Math.cos(t)], right, [0, side * Math.cos(t), -Math.sin(t)], 490, { ink, kind: 0, rough: 0.55, deep: 90 }))) };
  },
};
const len3 = (v) => Math.hypot(...v);
