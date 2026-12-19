import type { CSSProperties } from "react";

/**
 * Renders a skill icon (chosen in the admin panel) with ZERO JavaScript:
 * the SVG is fetched from a CDN and used as a CSS mask, so it takes the text colour.
 * Only the icons actually shown are downloaded (and cached), instead of whole icon libraries.
 */
const toKebab = (s: string) =>
  s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();

export function iconUrl(library: "lucide" | "simple", name: string) {
  return library === "simple"
    ? `https://cdn.simpleicons.org/${name.replace(/^Si/, "").toLowerCase()}`
    : `https://cdn.jsdelivr.net/npm/lucide-static@0.575.0/icons/${toKebab(name)}.svg`;
}

const FALLBACK = "https://cdn.jsdelivr.net/npm/lucide-static@0.575.0/icons/code-xml.svg";

export function SkillIcon({ library, name, className = "h-4 w-4" }: { library: "lucide" | "simple"; name: string | null; className?: string }) {
  const url = name ? iconUrl(library, name) : FALLBACK;
  const style: CSSProperties = {
    WebkitMaskImage: `url("${url}")`,
    maskImage: `url("${url}")`,
    WebkitMaskSize: "contain", maskSize: "contain",
    WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat",
    WebkitMaskPosition: "center", maskPosition: "center",
  };
  return <span aria-hidden className={`inline-block shrink-0 bg-current ${className}`} style={style} />;
}
