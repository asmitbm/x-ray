import type { ReactNode } from "react";

export function Table({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`noora-table ${className}`}><table>{children}</table></div>;
}
