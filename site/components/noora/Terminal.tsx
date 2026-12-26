"use client";

import { useRef, useState } from "react";
import { GhostButton } from "@/components/noora/Button";
import { IconSwap } from "@/components/noora/Icon";

export function Terminal({ command, title = "Terminal" }: { command: string; title?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const labelRef = useRef<HTMLElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(labelRef.current!);
      getSelection()?.removeAllRanges();
      getSelection()?.addRange(range);
    }
  };
  return (
    <div className="noora-terminal" data-copied={copied || undefined}>
      <div data-part="header">
        <span data-part="title">{title}</span>
        <GhostButton iconOnly size="small" onClick={copy} aria-label={copied ? "Copied" : title === "Terminal" ? "Copy command" : "Copy"}><IconSwap from="copy" to="check" active={copied} /></GhostButton>
      </div>
      <pre data-part="body" tabIndex={0} translate="no"><code ref={labelRef} data-part="label">{command.split("\n").map((line, i) => { const at = line.search(/\s+#/), rest = at < 0 ? "" : line.slice(at); return <span key={i}>{i ? "\n" : ""}{at < 0 ? line : line.slice(0, at)}{rest && <span data-part="note">{rest}</span>}</span>; })}</code></pre>
    </div>
  );
}
