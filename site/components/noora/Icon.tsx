import { IconArrowLeft, IconCheck, IconChevronDown, IconCopy, IconDownload, IconMaximize, IconMinimize } from "@tabler/icons-react";

const ICONS = { "arrow-left": IconArrowLeft, check: IconCheck, "chevron-down": IconChevronDown, copy: IconCopy, download: IconDownload, maximize: IconMaximize, minimize: IconMinimize };

export type IconName = keyof typeof ICONS;

export function Icon({ name }: { name: IconName }) {
  const Drawn = ICONS[name];
  return <Drawn size={16} stroke={1.75} aria-hidden="true" />;
}

export function IconSwap({ from, to, active }: { from: IconName; to: IconName; active: boolean }) {
  return (
    <span className="noora-icon-swap" data-active={active || undefined} aria-hidden="true">
      <span data-part="icon-from"><Icon name={from} /></span>
      <span data-part="icon-to"><Icon name={to} /></span>
    </span>
  );
}
