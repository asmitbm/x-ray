"use client";

import { useRef, useState } from "react";
import { GhostButton } from "@/components/noora/Button";
import { IconSwap } from "@/components/noora/Icon";

type Props = { children: string; name?: string; wrap?: boolean; bare?: boolean };

export function Code({ children, name, wrap = false, bare = false }: Props) {
  const [done, setDone] = useState(false);
  const timer = useRef(0);
  const codeRef = useRef<HTMLElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children);
      setDone(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setDone(false), 1600);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(codeRef.current!);
      getSelection()?.removeAllRanges();
      getSelection()?.addRange(range);
    }
  };
  return (
    <div className={bare ? "code" : "code bleed"} data-wrap={wrap || undefined} data-named={!!name || undefined}>
      {name && <p className="code-name">{name}</p>}
      <pre tabIndex={0} translate="no"><code ref={codeRef}>{children}</code></pre>
      <GhostButton iconOnly size="medium" className="code-copy" onClick={copy} aria-label={done ? "Copied" : "Copy"}><IconSwap from="copy" to="check" active={done} /></GhostButton>
    </div>
  );
}
