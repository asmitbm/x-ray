const BASE = {
  plastic: [0.055, 0.056, 0.060, 0, 0.42, 0.3, 0.02], nylon: [0.06, 0.06, 0.063, 0, 0.5, 0.2, 0.02], rubber: [0.018, 0.018, 0.019, 0, 0.75, 0, 0.05], glass: [0.010, 0.011, 0.013, 0, 0.12, 1, 0.12], opticalglass: [0.012, 0.010, 0.022, 0, 0.06, 1, 0.2],
  pcb: [0.012, 0.075, 0.045, 0, 0.42, 0.5, 0.14], aluminium: [0.72, 0.725, 0.735, 1, 0.36, 0, 0.18], magnesium: [0.30, 0.30, 0.31, 1, 0.5, 0, 0.14], titanium: [0.52, 0.505, 0.49, 1, 0.38, 0, 0.42], steel: [0.62, 0.62, 0.63, 1, 0.27, 0, 0.5], nickel: [0.60, 0.555, 0.50, 1, 0.36, 0, 0.55],
  brass: [0.83, 0.62, 0.30, 1, 0.30, 0, 0.56], copper: [0.86, 0.50, 0.33, 1, 0.32, 0, 0.58], solder: [0.70, 0.71, 0.73, 1, 0.38, 0, 0.6], magnet: [0.44, 0.44, 0.46, 1, 0.32, 0, 0.55], cell: [0.09, 0.09, 0.095, 0, 0.35, 0.4, 0.3], silicon: [0.03, 0.03, 0.035, 0, 0.3, 0.6, 0.2],
  ceramic: [0.30, 0.22, 0.14, 0, 0.5, 0.2, 0.25], ferrite: [0.05, 0.05, 0.055, 0, 0.55, 0, 0.45], carbon: [0.030, 0.031, 0.034, 0, 0.42, 0.35, 0.03], polyimide: [0.42, 0.17, 0.04, 0, 0.4, 0.4, 0.06], pvc: [0.05, 0.05, 0.055, 0, 0.5, 0.2, 0.08], fr1: [0.36, 0.21, 0.09, 0, 0.55, 0.1, 0.1], leather: [0.05, 0.03, 0.02, 0, 0.7, 0, 0.04],
  ruby: [0.45, 0.01, 0.06, 0, 0.1, 1, 0.3], sapphire: [0.01, 0.01, 0.015, 0, 0.05, 1, 0.3], mica: [0.45, 0.36, 0.22, 0, 0.45, 0.4, 0.1], paper: [0.7, 0.68, 0.62, 0, 0.7, 0, 0.02], foam: [0.05, 0.05, 0.05, 0, 0.9, 0, 0.02], zinc: [0.6, 0.6, 0.62, 1, 0.4, 0, 0.5], cathode: [0.05, 0.05, 0.05, 0, 0.6, 0, 0.35], anode: [0.3, 0.3, 0.32, 1, 0.5, 0, 0.45], nichrome: [0.5, 0.48, 0.45, 1, 0.35, 0, 0.5], tungsten: [0.4, 0.4, 0.42, 1, 0.4, 0, 0.6], lead: [0.35, 0.36, 0.4, 1, 0.5, 0, 0.6],
};
const ENGINE = {
  paint: [0.735, 0.745, 0.74, 0, 0.27, 1, 0, 40], lip: [0.90, 0.905, 0.91, 1, 0.36, 0, 0.22, 41], liner: [0.118, 0.121, 0.128, 0, 0.62, 0, 0.12, 42], blade: [0.36, 0.352, 0.348, 1, 0.34, 0, 0.42, 43], spinner: [0.013, 0.013, 0.015, 0, 0.30, 0.7, 0.16, 44], coreCowl: [0.18, 0.152, 0.128, 0.75, 0.46, 0, 0.3, 45],
  nozzle: [0.32, 0.26, 0.22, 1, 0.36, 0, 0.5, 0], plug: [0.21, 0.20, 0.197, 1, 0.44, 0, 0.4, 0], hot: [0.47, 0.40, 0.355, 1, 0.40, 0, 0.6, 0],
};
const lin = (hex) => [1, 3, 5].map((k) => { const v = parseInt(hex.slice(k, k + 2), 16) / 255; return +(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).toFixed(4); });
const matt = (hex, rough = 0.5, hard = 0.02, pattern = 0) => [...lin(hex), 0, rough, 0.15, hard, pattern];
const shine = (hex, rough = 0.25, hard = 0.03, pattern = 0) => [...lin(hex), 0, rough, 1, hard, pattern];
const metal = (hex, rough = 0.34, hard = 0.2, pattern = 0) => [...lin(hex), 1, rough, 0, hard, pattern];

const carBody = (surface) => {
  const { box: [bx, by, bw, bh], n } = surface;
  let g = Float32Array.from(surface.top, (v) => (v > 6 ? v : 0));
  for (let round = 0; round < 3; round++) { const next = g.slice(); for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += g[(y + b) * n + x + a]; next[y * n + x] = s / 9; } g = next; }
  const at = (fx, fy) => { fx = Math.max(0, Math.min(n - 1.001, fx)); fy = Math.max(0, Math.min(n - 1.001, fy)); const a = Math.floor(fx), b = Math.floor(fy), u = fx - a, v = fy - b; return g[b * n + a] * (1 - u) * (1 - v) + g[b * n + a + 1] * u * (1 - v) + g[(b + 1) * n + a] * (1 - u) * v + g[(b + 1) * n + a + 1] * u * v; };
  return ([x, y, z]) => {
    const fx = ((x - bx) / bw) * n - 0.5, fy = ((y - by) / bh) * n - 0.5, plain = at(fx, fy), wing = Math.max(...[0, 105].map((axle) => 36.5 - 0.016 * (x - axle) ** 2)) - Math.max(0, 22 - Math.abs(y)) * 0.9, h = plain > 14 ? plain + Math.max(0, wing - plain) * Math.min(1, (plain - 14) / 8) : plain, gx = ((at(fx + 1, fy) - at(fx - 1, fy)) * n) / (2 * bw), gy = ((at(fx, fy + 1) - at(fx, fy - 1)) * n) / (2 * bh);
    let d = Math.max((z - h) / Math.sqrt(1 + gx * gx + gy * gy), 8.5 - z);
    if (Math.abs(y) > 24 && z < 33) for (const axle of [0, 105]) d = Math.max(d, 17.8 - Math.hypot(x - axle, z - 15.8));
    return d;
  };
};
const DARK = "#1b1c1f", ORANGE = "#e2662a", RED = "#c4121a", PINK = "#c81e6e", BLUE = "#2f55a4";
export const FINISHES = {
  sign: { parts: { face: [0.70, 0.052, 0.006, 0, 0.42, 0.25, 0.02, 0], can: metal("#d8d9dc", 0.34, 0.12) } },
  "cherry-mx-brown": { lift: 0.4, parts: { keycap: matt("#d5402b", 0.42), "top-housing": matt("#1d1e21", 0.4, 0.06), "bottom-housing": matt("#17181a", 0.45, 0.06), stem: matt("#6d4527", 0.4, 0.06) } },
  "omega-speedmaster": { hide: ["crystal"], parts: { dial: shine("#08080a", 0.35, 0.4, 20), bezel: { aluminium: shine("#0a0a0c", 0.3, 0.25, 21), "*": metal("#d3d4d6", 0.25, 0.5) }, bracelet: metal("#c9cacd", 0.3, 0.46, 1), case: metal("#cfd0d3", 0.24, 0.55), hands: matt("#f4f2ea", 0.4, 0.5), "chrono-hands": matt("#f4f2ea", 0.4, 0.5), pushers: metal("#d3d4d6", 0.22, 0.5), crown: metal("#d3d4d6", 0.22, 0.5) } },
  "mx-master-3s": { detail: 24000, parts: { "top-shell": matt("#2f3034", 0.58), "lower-case": matt("#27282b", 0.55), "button-caps": matt("#2a2b2f", 0.45), "magspeed-wheel": metal("#b9bbc0", 0.28, 0.5), "thumb-wheel": metal("#b9bbc0", 0.28, 0.5), "gesture-board": matt("#2a2b2f"), "wheel-bracket": matt("#1a1b1d"), "click-buttons": matt("#3a3c40"), "wheel-encoder": matt("#1a1b1d"), "main-board": matt("#1a1b1d"), switches: matt("#1a1b1d"), "side-buttons": matt("#2a2b2f") } },
  "mac-mini": { parts: { housing: metal("#dfe0e2", 0.4, 0.14), "bottom-cover": matt("#1a1b1d", 0.5, 0.04) } },
  "fujifilm-x-t5": { parts: { shell: metal("#c9c8c4", 0.42, 0.12, 22), "grip-frame": matt("#151517", 0.7, 0.04, 23), "lens-barrel": metal("#26272a", 0.38, 0.2, 24), aperture: metal("#303135", 0.4, 0.2, 24), "dial-ss": metal("#c4c3bf", 0.34, 0.22, 2), "dial-ec": metal("#c4c3bf", 0.34, 0.22, 2), "dial-iso": metal("#c4c3bf", 0.34, 0.22, 2), "dial-rear": metal("#2a2b2e", 0.4), lcd: { glass: shine("#040405", 0.12, 0.05), "*": matt(DARK, 0.45, 0.05) }, evf: { glass: shine("#050506", 0.1, 0.05), opticalglass: shine("#0a0612", 0.06, 0.1), "*": matt(DARK, 0.5, 0.05) }, buttons: matt("#222326", 0.45, 0.06), shoe: metal("#2b2c30", 0.4, 0.4), release: metal("#c4c3bf", 0.3), seals: matt("#1a1b1d", 0.7), elements: shine("#0b0a1c", 0.05, 0.24), screws: metal("#3a3b3f", 0.4, 0.5), lugs: metal("#b9bbc0", 0.3, 0.5), "front-controls": metal("#2a2b2e", 0.4) } },
  "sony-walkman-tps-l2": { parts: { lid: [...lin("#3a63b8"), 0.6, 0.42, 0.3, 0.12, 1], "upper-panel": [...lin("#3a63b8"), 0.6, 0.42, 0.3, 0.12, 1], panel: metal("#c9ccd1", 0.36, 0.14, 1), case: metal("#c3c6cb", 0.4, 0.16), "rear-cabinet": metal(BLUE, 0.44, 0.12), "battery-lid": metal(BLUE, 0.44, 0.12), keys: metal("#d4d6da", 0.26, 0.4), "jack-board": metal("#c3c6cb", 0.35, 0.3), volume: metal("#c3c6cb", 0.35, 0.3), hotline: matt("#f06a1c", 0.4) } },
  "iphone-17-pro": { detail: 26000, lift: 0.8, parts: { enclosure: { ruby: shine("#060609", 0.05, 0.2), sapphire: [...lin("#060609"), 0, 0.05, 0.35, 0.2, 0], glass: shine("#0a0a0e", 0.08, 0.2), steel: metal("#2a2b2e", 0.3, 0.4), copper: matt(DARK), "*": [...lin(ORANGE), 0.9, 0.42, 0, 0.12, 0] }, "back-glass": { glass: [...lin("#dd7440"), 0, 0.5, 0.35, 0.05, 0], "*": matt(DARK) }, camera: matt("#08080a", 0.3, 0.3), display: { glass: shine("#030304", 0.08, 0.04), "*": matt(DARK) } } },
  "galaxy-z-fold5": { lift: 0.8, parts: { "back-cover": { glass: [...lin("#a9bfca"), 0, 0.36, 0.6, 0.05, 0], aluminium: metal("#c2ccd2", 0.32, 0.16), "*": matt("#a9bfca", 0.4) }, hinge: { aluminium: metal("#b7c2c9", 0.28, 0.18), "*": metal("#8d979e", 0.3, 0.4) }, "screen-module": metal("#c2ccd2", 0.32, 0.16), "volume-button": metal("#c2ccd2", 0.3), "cover-camera": shine("#050507", 0.06, 0.2), "rear-camera-wide": matt("#060607", 0.3), "rear-camera-tele": matt("#060607", 0.3), "rear-camera-ultra-wide": matt("#060607", 0.3), "cover-screen": shine("#030304", 0.08, 0.04) } },
  "toy-rc-car": { body: { part: "shell", field: carBody, step: 0.75 }, parts: { shell: shine(RED, 0.24, 0.02, 27), insert: shine("#07070a", 0.14, 0.04), chassis: matt("#141416", 0.55), "front-wheels": matt("#141416", 0.6, 0.04, 25), "rear-axle": matt("#141416", 0.6, 0.04, 25), bumpers: matt("#111113", 0.5), trim: matt("#0e0e10", 0.4), "battery-box": matt("#141416", 0.55), "steering-module": matt("#141416", 0.55) } },
  "dyson-supersonic": { parts: { head: [...lin("#55565d"), 0.55, 0.38, 0, 0.04, 0], handle: [...lin("#55565d"), 0.55, 0.38, 0, 0.04, 0], front: [...lin(PINK), 0.6, 0.34, 0, 0.05, 0], rear: { "*": [...lin(PINK), 0.6, 0.34, 0, 0.05, 0] }, filter: metal("#9a9ca3", 0.34, 0.4, 26), end: matt("#3a3b40", 0.45), cord: matt("#26272a", 0.6), plug: { copper: metal("#c9a14e", 0.3, 0.5), nickel: metal("#c9a14e", 0.3, 0.5), "*": matt("#26272a", 0.5) }, buttons: matt("#c9cace", 0.4), carrier: matt("#1c1d20"), "rear-controls": matt("#1c1d20") } },
};
export const POSES = {
  sign: { view: "above", yaw: 0, pitch: 0 },
  "cherry-mx-brown": { view: "side", yaw: 0.6, pitch: 0.42 },
  "omega-speedmaster": { view: "above", yaw: 0.42, pitch: 0.34 },
  "mx-master-3s": { view: "above", yaw: -0.42, pitch: 0.62, roll: 0.12 },
  "mac-mini": { view: "side", yaw: 0.6, pitch: 0.4 },
  "fujifilm-x-t5": { view: "side", yaw: 1.05, pitch: 0.26 },
  "sony-walkman-tps-l2": { view: "side", yaw: 0.36, pitch: 0.16 },
  "iphone-17-pro": { view: "bottom", yaw: 0.5, pitch: 0.14 },
  "galaxy-z-fold5": { view: "above", yaw: 0.42, pitch: 0.18 },
  "toy-rc-car": { view: "side", yaw: 0.7, pitch: 0.46 },
  "dyson-supersonic": { view: "side", yaw: 0.45, pitch: 0.12 },
  "rolls-royce-trent-970": { view: "side", yaw: -0.92, pitch: -0.13, kv: 63 },
};
export function finishOf(slug, part, kind) {
  const own = FINISHES[slug]?.parts?.[part], pick = own && (Array.isArray(own) ? own : own[kind] ?? own["*"]);
  const base = kind.startsWith("engine:") ? ENGINE[kind.slice(7)] ?? BASE[kind.slice(7)] ?? BASE.steel : BASE[kind] ?? BASE.plastic;
  const out = [...(pick ?? base)];
  while (out.length < 8) out.push(out.length === 6 ? base[6] ?? 0.2 : 0);
  return out;
}
