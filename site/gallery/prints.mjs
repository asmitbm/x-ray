import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), need = createRequire(join(HERE, "..", "package.json"));
const tabler = (name) => [...readFileSync(join(dirname(need.resolve("@tabler/icons/package.json")), "icons", "filled", `${name}.svg`), "utf8").matchAll(/ d="([^"]+)"/g)].slice(1).map(([, d]) => `<path d="${d}"/>`).join("");
const badge = readFileSync(join(HERE, "rolls-royce.svg"), "utf8").replace(/^<svg[^>]*>|<\/svg>\s*$/g, ""), paint = (blue, white) => `<g transform="translate(.481 .503)">${badge.replaceAll("#004990", blue).replaceAll("#ffffff", white)}</g>`;
const type = (text, size, x, y, font, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${font} ${extra}>${text}</text>`;
const HELV = 'font-family="Helvetica Neue" font-weight="700"', SLIM = 'font-family="Helvetica Neue" font-weight="500"', TIMES = 'font-family="Times New Roman" font-weight="700"', ALLO = 'font-family="Allo" font-weight="700"', SCRIPT = 'font-family="Snell Roundhand" font-weight="700"';
const around = (list, r, size, font, c = 256, turn = 0) => list.map(([text, deg]) => `<g transform="rotate(${deg + turn} ${c} ${c})">${type(text, size, c, c - r, font)}</g>`).join("");
const ticks = (n, r0, r1, w, c = 256, skip = () => false) => Array.from({ length: n }, (_, i) => (skip(i) ? "" : `<rect x="${c - w / 2}" y="${c - r1}" width="${w}" height="${r1 - r0}" transform="rotate(${(i / n) * 360} ${c} ${c})"/>`)).join("");
const dial = (words, size = 40, dots = 0) => around(words.map((t, i) => [t, (i / words.length) * 360]), 196, size, SLIM) + (dots ? ticks(dots, 236, 250, 4) : "");
const TACHY = [500, 400, 300, 250, 225, 200, 180, 160, 150, 140, 130, 120, 110, 100, 90, 80, 75, 70, 65, 60];

export const CELLS = {
  apple: [220, 220, `<g transform="translate(-4 0) scale(9.4)">${tabler("brand-apple")}</g>`],
  sony: [500, 100, type("SONY", 112, 250, 90, 'font-family="Rockwell" font-weight="700"', 'textLength="480" lengthAdjust="spacingAndGlyphs"')],
  samsung: [560, 100, type("SAMSUNG", 104, 280, 88, 'font-family="Helvetica Neue" font-weight="800"', 'textLength="540" lengthAdjust="spacingAndGlyphs"')],
  fujifilm: [560, 110, type("FUJIFILM", 116, 280, 97, 'font-family="Helvetica Neue" font-weight="800"', 'textLength="540" lengthAdjust="spacingAndGlyphs"')],
  rolls: [217, 354, paint("#fff", "#000")],
  "rolls-back": [217, 354, paint("#fff", "#fff")],
  walkman: [560, 120, type("WALKMAN", 118, 280, 100, 'font-family="Arial Rounded MT Bold" font-weight="900"', 'textLength="540" lengthAdjust="spacingAndGlyphs"')],
  stereo: [360, 80, type("STEREO", 74, 180, 66, 'font-family="Arial Rounded MT Bold"', 'textLength="340" lengthAdjust="spacingAndGlyphs" fill="none" stroke="#fff" stroke-width="4"')],
  tps: [560, 60, type("STEREO CASSETTE PLAYER  TPS-L2", 32, 280, 42, HELV)],
  arrow: [90, 190, `<path d="M45 6 82 58H62V184H28V58H8Z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`],
  xt5: [260, 70, type("X-T5", 62, 130, 56, 'font-family="Helvetica Neue" font-weight="400"', 'letter-spacing="5"')],
  barrel: [512, 512, (() => { const text = "FUJINON ASPHERICAL LENS   SUPER EBC   XF 35mm f/2 R WR   ø43   MADE IN JAPAN   "; return [...text].map((c, i) => `<g transform="rotate(${(i / text.length) * 360 - 120} 256 256)">${type(c === " " ? "" : c, 25, 256, 34, SLIM)}</g>`).join(""); })()],
  shutter: [512, 512, dial(["B", "T", "8000", "4000", "2000", "1000", "500", "250", "180x", "125", "60", "30", "15", "8", "4", "2", "1", "A"], 29)],
  iso: [512, 512, dial(["A", "12800", "6400", "3200", "1600", "1000", "800", "640", "500", "400", "320", "250", "200", "125", "C"], 29)],
  comp: [512, 512, dial(["C", "+3", "•", "+2", "•", "+1", "•", "0", "•", "−1", "•", "−2", "•", "−3"], 46)],
  omega: [420, 250, `${type("Ω", 88, 210, 72, TIMES)}${type("OMEGA", 52, 210, 118, TIMES, 'letter-spacing="5"')}${type("Speedmaster", 54, 210, 172, SCRIPT)}${type("PROFESSIONAL", 27, 210, 214, SLIM, 'letter-spacing="3"')}`],
  bezel: [1024, 1024, around(TACHY.map((v) => [String(v), 3600 / v * 6]), 452, 40, HELV, 512) + [..."TACHYMÈTRE"].map((c, i) => `<g transform="rotate(${4 + i * 3.9} 512 512)">${type(c, 34, 512, 60, HELV)}</g>`).join("") + ticks(60, 486, 502, 4, 512)],
  logi: [300, 150, type("logi", 128, 150, 108, ALLO, 'letter-spacing="-3"')],
  dyson: [420, 150, type("dyson", 128, 210, 108, 'font-family="Futura" font-weight="500"', 'letter-spacing="-2"')],
  cherry: [420, 90, type("CHERRY", 84, 210, 76, 'font-family="Helvetica Neue" font-weight="800"', 'letter-spacing="2"')],
  legend: [200, 200, type("X", 180, 100, 164, 'font-family="Helvetica Neue" font-weight="500"')],
  slot: [60, 160, `<rect x="4" y="4" width="52" height="152" rx="26"/>`],
  ring: [160, 160, `<circle cx="80" cy="80" r="66" fill="none" stroke="#fff" stroke-width="22"/>`],
  dot: [96, 96, `<circle cx="48" cy="48" r="42"/>`],
  clock: [420, 300, `${type("12:45", 150, 210, 160, 'font-family="Helvetica Neue" font-weight="300"')}${type("Wed, December 23", 34, 210, 214, SLIM)}`],
  pill: [120, 260, `<rect x="6" y="6" width="108" height="248" rx="54" fill="none" stroke="#fff" stroke-width="9"/>`],
  seam: [512, 512, `<path d="M70 0C60 170 66 300 96 392 108 432 140 448 190 448H470C500 448 508 420 508 380V0" fill="none" stroke="#fff" stroke-width="5"/><path d="M296 0V92M296 330V448" fill="none" stroke="#fff" stroke-width="5"/>`],
  spokes: [512, 512, `<circle cx="256" cy="256" r="236" fill="none" stroke="#fff" stroke-width="26"/>${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36} 256 256)" d="M242 226 214 40H236L256 120 276 40H298L270 226Z"/>`).join("")}<circle cx="256" cy="256" r="46"/>`],
  lamp: [260, 120, `<path d="M6 92C60 30 150 6 254 14 244 70 200 108 120 114 70 116 30 110 6 92Z"/>`],
  mouth: [512, 150, `<path d="M20 20H492L452 124H60Z"/>`],
  bars: [512, 150, `<g fill="none" stroke="#fff" stroke-width="7">${[34, 58, 82, 106].map((y) => `<path d="M${22 + (y - 20) * 0.38} ${y}H${490 - (y - 20) * 0.38}"/>`).join("")}<path d="M20 20H492L452 124H60Z"/></g>`],
  flags: [220, 120, `<path d="M8 26 98 96 112 84 40 14ZM212 26 122 96 108 84 180 14Z"/>`],
  slash: [160, 200, `<path d="M58 6H92L42 194H8ZM118 6H152L102 194H68Z"/>`],
  mesh: [512, 512, Array.from({ length: 15 }, (_, y) => Array.from({ length: 16 }, (_, x) => `<circle cx="${16 + x * 32 + (y % 2) * 16}" cy="${16 + y * 34}" r="9.5"/>`).join("")).join("")],
};
export const SIDE = 4096;
export const LAYOUT = (() => {
  const out = {}, gap = 14; let x = gap, y = gap, tall = 0;
  for (const [name, [w0, h0]] of Object.entries(CELLS).sort((a, b) => b[1][1] - a[1][1])) { const k = 1.6, w = w0 * k, h = h0 * k; if (x + w + gap > SIDE) { x = gap; y += tall + gap; tall = 0; } out[name] = { x, y, w, h, k }; x += w + gap; tall = Math.max(tall, h); }
  if (y + tall > SIDE) throw new Error("the print sheet is full");
  return out;
})();
export const sheet = (font) => `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Allo;src:url(${font});font-weight:100 900}body{margin:0;background:#000}svg{display:block}</style><svg id="sheet" width="${SIDE / 2}" height="${SIDE / 2}" viewBox="0 0 ${SIDE} ${SIDE}" fill="#fff"><rect width="${SIDE}" height="${SIDE}" fill="#000"/>${Object.entries(LAYOUT).map(([name, { x, y, w, h, k }]) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${CELLS[name][0]} ${CELLS[name][1]}"><g>${CELLS[name][2]}</g></svg>`).join("")}</svg>`;
const lin = (hex) => [1, 3, 5].map((k) => { const v = parseInt(hex.slice(k, k + 2), 16) / 255; return +(v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).toFixed(4); });
export function mark(name, at, right, down, wide, { ink = "#ffffff", kind = 0, rough = 0.5, deep = 1.2, high } = {}) {
  const c = LAYOUT[name], unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); }, tall = high ?? (wide * CELLS[name][1]) / CELLS[name][0];
  return [[...at, deep], [...unit(right), 2 / wide], [...unit(down), 2 / tall], [c.x / SIDE, c.y / SIDE, c.w / SIDE, c.h / SIDE], [...lin(ink), kind + Math.min(0.99, rough)]];
}
