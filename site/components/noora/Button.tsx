import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Shared = { [data: `data-${string}`]: string | undefined; variant?: "primary" | "secondary" | "outline"; size?: "small" | "medium" | "large"; iconLeft?: ReactNode; iconRight?: ReactNode; iconOnly?: boolean; plain?: boolean; children?: ReactNode };
type AsButton = Shared & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;
type AsLink = Shared & { href: string } & AnchorHTMLAttributes<HTMLAnchorElement>;

function make(name: "noora-button" | "noora-ghost-button", fallback: "primary" | "secondary") {
  return function NooraButton({ variant = fallback, size = "large", iconLeft, iconRight, iconOnly = false, plain = false, children, ...rest }: AsButton | AsLink) {
    const look = { className: `${name}${rest.className ? ` ${rest.className}` : ""}`, "data-variant": variant, "data-size": size, "data-icon-only": iconOnly || undefined, "data-plain": plain || undefined };
    const inside = iconOnly || plain ? children : <>{iconLeft}<span data-part="label">{children}</span>{iconRight}</>;
    if (rest.href === undefined) return <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} {...look}>{inside}</button>;
    const link = rest as AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
    return link.download !== undefined || /^(https?:|#)/.test(link.href) ? <a {...link} {...look}>{inside}</a> : <Link {...link} {...look}>{inside}</Link>;
  };
}

export const Button = make("noora-button", "primary");
export const GhostButton = make("noora-ghost-button", "secondary");
