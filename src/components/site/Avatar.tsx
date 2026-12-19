import type { CSSProperties } from "react";
import type { AvatarConfig } from "@/lib/site-data";

/** Outlines, drawn as SVG so the ring, background and photo all follow the same edge. `h` is height for a width of 100. */
export const AVATAR_SHAPES = {
  circle: { label: "Circle", h: 100, d: '<circle cx="50" cy="50" r="50"/>' },
  square: { label: "Square", h: 100, d: '<rect width="100" height="100" rx="2"/>' },
  rounded: { label: "Rounded", h: 100, d: '<rect width="100" height="100" rx="22"/>' },
  squircle: { label: "Soft square", h: 100, d: '<path d="M50 0C90 0 100 10 100 50S90 100 50 100 0 90 0 50 10 0 50 0Z"/>' },
  arch: { label: "Arch", h: 125, d: '<path d="M0 50A50 50 0 0 1 100 50V117Q100 125 92 125H8Q0 125 0 117Z"/>' },
  pill: { label: "Pill", h: 140, d: '<rect width="100" height="140" rx="50"/>' },
  hexagon: { label: "Hexagon", h: 100, d: '<path d="M50 5 89 27.5V72.5L50 95 11 72.5V27.5Z" stroke="#000" stroke-width="10" stroke-linejoin="round"/>' },
  octagon: { label: "Octagon", h: 100, d: '<path d="M32 4H68L96 32V68L68 96H32L4 68V32Z" stroke="#000" stroke-width="8" stroke-linejoin="round"/>' },
  diamond: { label: "Diamond", h: 100, d: '<path d="M50 7 93 50 50 93 7 50Z" stroke="#000" stroke-width="10" stroke-linejoin="round"/>' },
  shield: { label: "Shield", h: 100, d: '<path d="M50 0C65 9 82 13 96 13V50C96 76 76 92 50 100 24 92 4 76 4 50V13C18 13 35 9 50 0Z"/>' },
  flower: {
    label: "Flower", h: 100,
    d: `<circle cx="50" cy="50" r="38"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${(50 + 33 * Math.cos((i * Math.PI) / 4)).toFixed(2)}" cy="${(50 + 33 * Math.sin((i * Math.PI) / 4)).toFixed(2)}" r="17"/>`).join("")}`,
  },
  blob: { label: "Blob", h: 100, d: '<path d="M52 1C72-1 92 14 97 36 102 58 94 74 80 88 64 103 38 101 21 89 4 77-3 55 3 35 9 15 32 3 52 1Z"/>' },
} as const;
export type AvatarShape = keyof typeof AVATAR_SHAPES;

export const AVATAR_DEFAULTS: Required<AvatarConfig> = {
  shape: "circle", size: 126, opacity: 100, background: "page", color: "#7c3aed", background_opacity: 100, ring: true, zoom: 100, shift: 0,
};

const num = (v: unknown, min: number, max: number, fallback: number) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Math.min(max, Math.max(min, Number(v))) : fallback);

/** Fills in and limits every setting, so odd values can never break the page. */
export function avatarConfig(c: AvatarConfig | undefined): Required<AvatarConfig> & { shape: AvatarShape } {
  const d = AVATAR_DEFAULTS, a = { ...d, ...c };
  return {
    shape: (a.shape in AVATAR_SHAPES ? a.shape : "circle") as AvatarShape,
    size: num(a.size, 64, 360, d.size), opacity: num(a.opacity, 10, 100, 100), background_opacity: num(a.background_opacity, 0, 100, 100),
    background: ["page", "none", "gradient", "color"].includes(a.background) ? a.background : "page",
    color: /^#[0-9a-f]{6}$/i.test(a.color) ? a.color : d.color,
    ring: a.ring !== false, zoom: num(a.zoom, 50, 250, 100), shift: num(a.shift, -50, 50, 0),
  };
}

export function Avatar({ url, name, config, eager }: { url: string | null | undefined; name: string; config: AvatarConfig | undefined; eager?: boolean }) {
  const c = avatarConfig(config);
  const { d, h } = AVATAR_SHAPES[c.shape];
  const mask = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${h}" preserveAspectRatio="none">${d}</svg>`)}")`;
  const cut: CSSProperties = { WebkitMask: `${mask} center / 100% 100% no-repeat`, mask: `${mask} center / 100% 100% no-repeat` };
  // The ring is the outline with a slightly smaller copy cut out of its middle
  const two = `${mask} center / calc(100% - 6px) calc(100% - 6px) no-repeat, ${mask} center / 100% 100% no-repeat`;
  const hollow: CSSProperties = { WebkitMask: two, WebkitMaskComposite: "xor", mask: two, maskComposite: "exclude" };
  const fill = { page: "var(--background)", none: "transparent", gradient: "linear-gradient(135deg, var(--g1), var(--g2) 60%, var(--g3))", color: c.color }[c.background];

  return (
    <div className="avatar relative mx-auto" style={{ "--avatar": `${c.size}px`, aspectRatio: `100 / ${h}` } as CSSProperties}>
      <div className="absolute inset-0" style={{ ...cut, background: fill, opacity: c.background_opacity / 100 }} />
      <div className={`absolute overflow-hidden ${c.ring ? "inset-[7px]" : "inset-0"}`} style={cut}>
        {url ? (
          <img src={url} alt={name} width={400} height={400} fetchPriority={eager ? "high" : undefined} decoding="async"
            className="h-full w-full object-cover object-top" style={{ opacity: c.opacity / 100, transform: `translateY(${c.shift}%) scale(${c.zoom / 100})` }} />
        ) : (
          <div className="grid h-full w-full place-items-center bg-muted text-3xl font-bold" style={{ opacity: c.opacity / 100 }}>
            {name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2)}
          </div>
        )}
      </div>
      {c.ring && <div className="ring-spin absolute inset-0" style={hollow} aria-hidden />}
    </div>
  );
}
