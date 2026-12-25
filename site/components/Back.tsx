"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore, type MouseEvent } from "react";
import { GhostButton } from "@/components/noora/Button";
import { Icon } from "@/components/noora/Icon";
import { LISTS, lastList, listIsOneBack } from "@/lib/trail";

const still = () => () => {};

export function Back() {
  const router = useRouter(), list = useSyncExternalStore(still, lastList, () => "/collection"), name = LISTS[list];
  const go = (event: MouseEvent) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !listIsOneBack()) return;
    event.preventDefault();
    router.back();
  };
  return <GhostButton variant="outline" href={list} onClick={go} iconLeft={<Icon name="arrow-left" />} aria-label={`Back to ${name}`}>{name}</GhostButton>;
}
