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

/** Extras drawn around the picture. */
export const AVATAR_DECOR = {
  none: "None", glow: "Glow", double: "Second ring", dashed: "Dashed ring", orbit: "Orbiting dots", rays: "Sun rays", shadow: "Offset shadow", code: "Code brackets",
} as const;
export type AvatarDecor = keyof typeof AVATAR_DECOR;

export const AVATAR_DEFAULTS: Required<AvatarConfig> = {
  shape: "circle", size: 126, opacity: 100, background: "page", color: "#7c3aed", background_opacity: 100, ring: true, zoom: 100, shift: 0, shift_x: 0, fit: "inside", decor: "none",
};

/** One-click looks. Each starts from the normal look and changes only what it names. */
export const AVATAR_TEMPLATES: { name: string; look: AvatarConfig }[] = [
  { name: "Classic", look: {} },
  { name: "Pop-out", look: { fit: "popout", zoom: 122, size: 190, background: "gradient" } },
  { name: "Orbit", look: { fit: "popout", zoom: 118, size: 180, background: "gradient", ring: false, decor: "orbit" } },
  { name: "Sunburst", look: { fit: "popout", zoom: 125, size: 180, background: "gradient", decor: "rays" } },
  { name: "Neon", look: { size: 170, decor: "glow" } },
  { name: "Double ring", look: { size: 170, decor: "double" } },
  { name: "Developer", look: { shape: "rounded", size: 170, background: "gradient", ring: false, decor: "code" } },
  { name: "Cyber shield", look: { shape: "shield", fit: "popout", zoom: 115, size: 180, background: "gradient", decor: "dashed" } },
  { name: "Hexagon", look: { shape: "hexagon", fit: "popout", zoom: 115, size: 200, background: "gradient" } },
  { name: "Portrait", look: { shape: "arch", size: 190, background: "gradient", ring: false, decor: "shadow" } },
  { name: "Blob pop", look: { shape: "blob", fit: "popout", zoom: 122, size: 190, background: "gradient", ring: false, decor: "shadow" } },
  { name: "Flower pop", look: { shape: "flower", fit: "popout", zoom: 112, size: 200, background: "gradient", ring: false, decor: "glow" } },
];

const num = (v: unknown, min: number, max: number, fallback: number) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Math.min(max, Math.max(min, Number(v))) : fallback);

/** Fills in and limits every setting, so odd values can never break the page. */
export function avatarConfig(c: AvatarConfig | undefined): Required<AvatarConfig> & { shape: AvatarShape; decor: AvatarDecor } {
  const d = AVATAR_DEFAULTS, a = { ...d, ...c };
  return {
    shape: (a.shape in AVATAR_SHAPES ? a.shape : "circle") as AvatarShape,
    size: num(a.size, 64, 360, d.size), opacity: num(a.opacity, 10, 100, 100), background_opacity: num(a.background_opacity, 0, 100, 100),
    background: ["page", "none", "gradient", "color"].includes(a.background) ? a.background : "page",
    color: /^#[0-9a-f]{6}$/i.test(a.color) ? a.color : d.color,
    ring: a.ring !== false, zoom: num(a.zoom, 50, 250, 100), shift: num(a.shift, -50, 50, 0), shift_x: num(a.shift_x, -50, 50, 0),
    fit: a.fit === "popout" || a.fit === "free" ? a.fit : "inside",
    decor: (a.decor in AVATAR_DECOR ? a.decor : "none") as AvatarDecor,
  };
}

/** Extra room above and below for decorations that reach outside the shape. */
const SPACE: Record<AvatarDecor, number> = { none: 0, glow: 0.06, double: 0.08, dashed: 0.1, orbit: 0.16, rays: 0.16, shadow: 0.06, code: 0 };

export function Avatar({ url, name, config, eager }: { url: string | null | undefined; name: string; config: AvatarConfig | undefined; eager?: boolean }) {
  const c = avatarConfig(config);
  const { d, h } = AVATAR_SHAPES[c.shape];
  const mask = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${h}" preserveAspectRatio="none">${d}</svg>`)}")`;
  const cut: CSSProperties = { WebkitMask: `${mask} center / 100% 100% no-repeat`, mask: `${mask} center / 100% 100% no-repeat` };
  // The ring is the outline with a slightly smaller copy cut out of its middle
  const two = `${mask} center / calc(100% - 6px) calc(100% - 6px) no-repeat, ${mask} center / 100% 100% no-repeat`;
  const hollow: CSSProperties = { WebkitMask: two, WebkitMaskComposite: "xor", mask: two, maskComposite: "exclude" };
  const fill = { page: "var(--background)", none: "transparent", gradient: "linear-gradient(135deg, var(--g1), var(--g2) 60%, var(--g3))", color: c.color }[c.background];

  const out = c.fit !== "inside";
  // Room above for the part that rises out, as a share of the picture's width
  const rise = out ? Math.max(0, (c.zoom / 100 - 1 - c.shift / 100) * (h / 100)) : 0;

  // A tall window standing on the shape: below the middle it is the shape, above it everything shows
  const TALL = 3;
  const window_ = `${mask} bottom / 100% ${100 / TALL}% no-repeat, linear-gradient(#000 0 0) top / 100% ${100 - 50 / TALL}% no-repeat`;

  const photo = (
    <div className="absolute inset-x-0 bottom-0" style={{ height: c.fit === "popout" ? `${100 / TALL}%` : "100%", opacity: c.opacity / 100, transformOrigin: out ? "50% 100%" : "50% 50%", transform: `translate(${c.shift_x}%, ${c.shift}%) scale(${c.zoom / 100})` }}>
      {url ? (
        <img src={url} alt={name} width={400} height={400} fetchPriority={eager ? "high" : undefined} decoding="async" className="h-full w-full object-cover object-top" />
      ) : (
        <div className="grid h-full w-full place-items-center bg-muted text-3xl font-bold">{name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2)}</div>
      )}
    </div>
  );

  return (
    <div className="avatar relative isolate mx-auto" style={{ "--avatar": `${c.size}px`, aspectRatio: `100 / ${h}`, marginTop: rise + SPACE[c.decor] ? `calc(var(--w) * ${(Math.max(rise, SPACE[c.decor])).toFixed(3)})` : undefined,
      marginBottom: SPACE[c.decor] ? `calc(var(--w) * ${SPACE[c.decor]})` : undefined } as CSSProperties}>
      <Decor kind={c.decor} cut={cut} hollow={hollow} />
      <div className="absolute inset-0" style={{ ...cut, background: fill, opacity: c.background_opacity / 100 }} />
      {c.ring && <div className="ring-spin absolute inset-0" style={hollow} aria-hidden />}
      <div className={`absolute ${c.ring ? "inset-[7px]" : "inset-0"} ${out ? "" : "overflow-hidden"}`} style={out ? undefined : cut}>
        {c.fit === "popout" ? <div className="absolute inset-x-0 bottom-0" style={{ height: `${TALL * 100}%`, WebkitMask: window_, mask: window_ }}>{photo}</div> : photo}
      </div>
    </div>
  );
}

function Decor({ kind, cut, hollow }: { kind: AvatarDecor; cut: CSSProperties; hollow: CSSProperties }) {
  const rainbow = "conic-gradient(var(--g1), var(--g2), var(--g3), var(--g1))";
  switch (kind) {
    case "glow": return <div aria-hidden className="absolute -inset-[4%] -z-10 opacity-80 [filter:blur(calc(var(--w)*0.13))]"><div className="h-full w-full" style={{ ...cut, background: rainbow }} /></div>;
    case "double": return <div aria-hidden className="absolute -inset-3 -z-10" style={{ ...hollow, background: rainbow, opacity: 0.6 }} />;
    case "dashed": return <div aria-hidden className="absolute -inset-3.5 -z-10" style={{ ...hollow, background: "repeating-conic-gradient(var(--g1) 0 5deg, transparent 5deg 10deg)" }} />;
    case "shadow": return <div aria-hidden className="absolute inset-0 -z-10 translate-x-[7%] translate-y-[6%]" style={{ ...cut, background: "linear-gradient(135deg, var(--g3), var(--g1))", opacity: 0.75 }} />;
    case "rays": return (
      <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[165%] -translate-x-1/2 -translate-y-1/2">
        <div className="avatar-turn h-full w-full rounded-full" style={{ background: "repeating-conic-gradient(color-mix(in oklch, var(--g1) 55%, transparent) 0 9deg, transparent 9deg 18deg)", WebkitMaskImage: "radial-gradient(closest-side, #000 55%, transparent)", maskImage: "radial-gradient(closest-side, #000 55%, transparent)" }} />
      </div>
    );
    case "orbit": return (
      <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[124%] -translate-x-1/2 -translate-y-1/2">
        <div className="avatar-turn relative h-full w-full rounded-full border border-foreground/25">
          {[["50%", "0%", "var(--g1)", 14], ["93.3%", "75%", "var(--g2)", 10], ["6.7%", "75%", "var(--g3)", 12]].map(([left, top, color, size]) => (
            <span key={String(color)} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left, top, width: size, height: size, background: String(color), boxShadow: `0 0 14px ${color}` }} />
          ))}
        </div>
      </div>
    );
    case "code": return (
      <div aria-hidden className="absolute inset-0 -z-10 flex items-center justify-between font-mono text-[length:calc(var(--w)*0.4)] font-bold leading-none">
        <span className="text-gradient -translate-x-[125%]">&lt;</span><span className="text-gradient translate-x-[112%] whitespace-nowrap">/&gt;</span>
      </div>
    );
    default: return null;
  }
}
