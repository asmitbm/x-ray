"use client";

import { useState } from "react";
import { Slider } from "@/components/noora/Slider";

const SPECTRUM = [[0.7, 0.14], [0.93, 0.26], [1.16, 0.28], [1.45, 0.21], [1.8, 0.11]];
const STEPS = [1, 2, 4, 8, 16];
const MATERIALS = [
  { name: "Plastic", mu: 0.022, photo: 0.05 },
  { name: "Circuit board", mu: 0.055, photo: 0.34 },
  { name: "Aluminium", mu: 0.075, photo: 0.425 },
  { name: "Titanium", mu: 0.33, photo: 0.795 },
  { name: "Steel", mu: 1.05, photo: 0.865 },
  { name: "Copper", mu: 1.43, photo: 0.89 },
];
const compton = (e: number) => { const a = e / 511, l = Math.log(1 + 2 * a); return ((1 + a) / (a * a)) * ((2 * (1 + a)) / (1 + 2 * a) - l / a) + l / (2 * a) - (1 + 3 * a) / (1 + 2 * a) ** 2; };
const through = (mu: number, photo: number, mm: number, kv: number) => SPECTRUM.reduce((sum, [e, share]) => sum + share * Math.exp(-mu * mm * (photo * (60 / (kv * e)) ** 3 + (1 - photo) * (compton(kv * e) / compton(60)))), 0);
const percent = (v: number) => (v > 99.5 && v < 100 ? ">99" : String(Math.round(v)));

export function Wedge() {
  const [kv, setKv] = useState(60);
  return (
    <div className="wedge bleed">
      <table>
        <caption className="unseen">Share of the beam stopped at {kv} kV, by material and thickness</caption>
        <thead><tr><th scope="col"><span className="unseen">Material</span></th>{STEPS.map((mm) => <th key={mm} scope="col" className="mark">{mm} mm</th>)}</tr></thead>
        <tbody>
          {MATERIALS.map((m) => (
            <tr key={m.name}>
              <th scope="row">{m.name}</th>
              {STEPS.map((mm) => { const stop = 1 - through(m.mu, m.photo, mm, kv); return <td key={mm} className="mark" data-bright={stop > 0.52 || undefined} style={{ ["--stop" as string]: `${(stop * 100).toFixed(1)}%` }}>{percent(stop * 100)}</td>; })}
            </tr>
          ))}
        </tbody>
      </table>
      <Slider label="Beam" min={35} max={110} value={kv} onChange={(event) => setKv(Number(event.target.value))} aria-label="Beam energy in kilovolts" output={`${kv} kV`} />
    </div>
  );
}
