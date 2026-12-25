"use client";

import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> & { label: string; output: ReactNode; [data: `data-${string}`]: string | boolean | undefined };

export function Slider({ label, output, ...rest }: Props) {
  const rootRef = useRef<HTMLLabelElement>(null);

  useEffect(() => {
    const root = rootRef.current!, input = root.querySelector("input")!, shown = root.querySelector('[data-part="value"]')!;
    const fill = () => { const low = Number(input.min), high = Number(input.max); root.style.setProperty("--fill", String((Number(input.value) - low) / (high - low))); };
    const heard = new MutationObserver(fill);
    heard.observe(shown, { childList: true, characterData: true, subtree: true });
    input.addEventListener("input", fill);
    fill();
    return () => { heard.disconnect(); input.removeEventListener("input", fill); };
  }, []);

  return (
    <label ref={rootRef} className="noora-slider">
      <span data-part="title">{label}</span>
      <input type="range" {...rest} />
      <span data-part="value">{output}</span>
    </label>
  );
}
