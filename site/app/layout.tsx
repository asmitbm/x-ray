import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { FilmSwitch } from "@/components/FilmSwitch";
import { Trail } from "@/components/Trail";
import { FILM_BOOT } from "@/lib/film";
import "@/components/noora/noora.css";
import "./globals.css";

const text = localFont({ src: "../fonts/Allo.woff2", weight: "100 900", variable: "--font-text" });
const mono = localFont({ src: "../fonts/PaperMono-Regular.woff2", weight: "400", variable: "--font-mono", adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "X-ray, a skill for AI agents", template: "%s, X-ray" },
  description: "Name an object. Your agent finds out how it is built, models every part, and X-rays it live in your browser.",
  openGraph: { images: ["/stills/share.jpg"] },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f3f1ec" }, { color: "#05070b" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${mono.variable}`} data-film="film" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: FILM_BOOT }} /></head>
      <body>
        <Trail />
        <a className="skip" href="#main">Skip to content</a>
        <header className="top"><div className="top-in">
          <Link className="word" href="/">X-ray</Link>
          <nav aria-label="Main">
            <Link href="/collection">Collection</Link>
            <Link href="/#install">Get the skill</Link>
          </nav>
          <FilmSwitch />
        </div></header>
        <main id="main">{children}</main>
        <footer className="foot"><div className="foot-in">
          <div className="foot-say">
            <p><b>X-ray</b></p>
            <p>Made by Asmit. Every object modelled by Claude with Claude Code. The pictures are computed, not photographed.</p>
            <p>Product names and logos belong to their makers, who are not involved.</p>
          </div>
          <nav aria-label="Pages"><p>Pages</p><ul><li><Link href="/">Guide</Link></li><li><Link href="/collection">Collection</Link></li><li><Link href="/#install">Get the skill</Link></li></ul></nav>
          <nav aria-label="Made with"><p>Made with</p><ul><li><a href="https://vgpu.sh">vgpu</a></li><li><a href="https://allo.joshpuckett.me">Allo, by Josh Puckett</a></li><li><a href="https://paper.design/mono">Paper Mono, by Paper</a></li><li><a href="https://tuist.dev/noora">Noora, by Tuist</a></li><li><a href="https://tabler.io/icons">Tabler Icons</a></li></ul></nav>
        </div>
        </footer>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
