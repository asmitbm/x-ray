import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";

const SETS = ["film", "bone", "negative", "heat", "material", "riso"] as const;
type Props = { name: string; alt: string; sizes: string; className?: string; priority?: boolean };

const sealed = (file: string) => `/stills/${file}?v=${createHash("sha1").update(readFileSync(join(process.cwd(), "public", "stills", file))).digest("hex").slice(0, 10)}`;

export function Still({ name, alt, sizes, className = "", priority = false }: Props) {
  return SETS.map((set) => <Image key={set} className={`still still-${set} ${className}`} src={sealed(`${name}-${set}.webp`)} alt={alt} fill sizes={sizes} loading={priority ? "eager" : "lazy"} />);
}
