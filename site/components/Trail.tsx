"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { visit } from "@/lib/trail";

export function Trail() {
  const path = usePathname();
  useEffect(() => visit(path), [path]);
  return null;
}
