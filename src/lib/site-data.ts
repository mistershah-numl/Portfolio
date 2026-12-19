import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type ThemeTokens = Partial<Record<
  | "background" | "foreground" | "card" | "card-foreground" | "popover" | "popover-foreground"
  | "primary" | "primary-foreground" | "secondary" | "secondary-foreground"
  | "muted" | "muted-foreground" | "accent" | "accent-foreground"
  | "destructive" | "destructive-foreground" | "border" | "input" | "ring"
  | "g1" | "g2" | "g3",
  string
>>;

export type NavbarConfig = {
  height_px?: number;
  max_width_px?: number | null;
  padding_x_px?: number;
  sticky?: boolean;
  blur?: boolean;
  show_border?: boolean;
  mobile_breakpoint?: "sm" | "md" | "lg" | "xl";
  bg_light?: string; bg_dark?: string;
  text_light?: string; text_dark?: string;
  hover_light?: string; hover_dark?: string;
  mobile_bg_light?: string; mobile_bg_dark?: string;
};

/** A file or link visitors can open (certificate, letter, report…). Stored as JSON on the row. */
export type Doc = { title: string; url: string };

/** The picture above the name, edited in Admin → Profile picture. */
export type AvatarConfig = {
  shape?: string;
  /** Width in pixels on a computer */
  size?: number;
  opacity?: number;
  background?: "page" | "none" | "gradient" | "color";
  color?: string;
  background_opacity?: number;
  ring?: boolean;
  zoom?: number;
  /** Up/down and left/right, in percent */
  shift?: number;
  shift_x?: number;
  /** inside: cut to the shape. popout: the top may rise out of it. free: not cut at all */
  fit?: "inside" | "popout" | "free";
  decor?: string;
};

/** Hero carousel + hero text options, edited in Admin → Hero carousel. */
export type HeroConfig = {
  slideshow?: boolean;
  autoplay?: boolean;
  interval_s?: number;
  /** 0–90: how strongly the photos are covered so text stays readable */
  overlay?: number;
  controls?: boolean;
  greeting?: string;
  primary_cta?: string;
  secondary_cta?: string;
  avatar?: AvatarConfig;
};

export type AwardsLayout = { style: "carousel" | "grid"; rows: 1 | 2 | 3; columns: 2 | 3 | 4; split: boolean };
/** Edited in Admin → Layout & spacing. Gaps are pixels on a computer. */
export type LayoutConfig = {
  awards?: Partial<AwardsLayout>;
  /** Space between sections */
  gap?: number;
  /** Own space below a section, by section key */
  gaps?: Record<string, number>;
};
export const DEFAULT_GAP = 192;

export type SiteSettings = {
  id: string;
  brand_name: string;
  full_name: string;
  titles: string[];
  hero_bio: string;
  about_heading: string;
  about_body: string;
  avatar_url: string | null;
  resume_url: string | null;
  email: string;
  phone: string | null;
  location: string | null;
  availability: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  whatsapp_url: string | null;
  footer_tagline: string;
  years_experience: number;
  projects_count: number;
  clients_count: number;
  support: string | null;
  projects_columns: number;
  seo_title: string | null;
  seo_description: string | null;
  seo_og_image: string | null;
  favicon_url: string | null;
  logo_url: string | null;
  logo_text: string;
  logo_width_px: number;
  logo_show_brackets: boolean;
  theme_light: ThemeTokens;
  theme_dark: ThemeTokens;
  navbar: NavbarConfig;
  hero_config?: HeroConfig;
  layout?: LayoutConfig;
};

export type NavItem = { id: string; label: string; target: string; sort_order: number; enabled: boolean };
export type SkillCategory = { id: string; name: string; icon: string; sort_order: number };
export type Skill = { id: string; category_id: string; name: string; level: number; sort_order: number; icon_library: "lucide" | "simple"; icon_name: string | null };
export type Service = { id: string; title: string; description: string; icon: string; starting_price: string | null; features: string[]; sort_order: number };
export type Project = { id: string; title: string; description: string; long_description: string | null; url: string; github_url: string | null; thumbnail_url: string | null; tags: string[]; featured: boolean; sort_order: number; documents?: Doc[] };
export type AboutHighlight = { id: string; title: string; description: string; icon: string; sort_order: number };
export type FooterLink = { id: string; label: string; url: string; icon: string; color: string; sort_order: number; enabled: boolean };
export type PageSection = {
  id: string; key: string; label: string; enabled: boolean; sort_order: number;
  eyebrow?: string | null; title?: string | null; highlight?: string | null; subtitle?: string | null;
};
export type Award = {
  id: string; title: string; issuer: string; category: string; date_label: string | null;
  description: string; image_url: string | null; url: string | null; documents: Doc[];
  featured: boolean; enabled: boolean; sort_order: number;
};
export type Publication = {
  id: string; type: string; title: string; authors: string; venue: string; date_label: string | null;
  status: string | null; supervisor: string | null; abstract: string; keywords: string[];
  url: string | null; documents: Doc[]; enabled: boolean; sort_order: number;
};
export type HeroSlide = {
  id: string; image_url: string; light_image_url: string | null; caption: string | null;
  focus: string; enabled: boolean; sort_order: number;
};
export type Experience = {
  id: string; title: string; organization: string; logo_url: string | null;
  location: string | null; employment_type: string | null;
  start_date: string | null; end_date: string | null; current: boolean;
  description: string; long_description: string | null;
  tech_stack: string[]; url: string | null; sort_order: number; documents?: Doc[];
};

export const pageSectionsQuery = queryOptions({
  queryKey: ["page_sections"],
  queryFn: async (): Promise<PageSection[]> => {
    const { data, error } = await supabase.from("page_sections" as any).select("*").order("sort_order");
    if (error) throw error;
    return (data ?? []) as unknown as PageSection[];
  },
});

export const experiencesQuery = queryOptions({
  queryKey: ["experiences"],
  queryFn: async (): Promise<Experience[]> => {
    const { data, error } = await supabase.from("experiences" as any).select("*").order("sort_order");
    if (error) throw error;
    return (data ?? []) as unknown as Experience[];
  },
});

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async (): Promise<SiteSettings> => {
    const { data, error } = await supabase.from("site_settings").select("*").limit(1).maybeSingle();
    if (error) throw error;
    return data as SiteSettings;
  },
});
export const navQuery = queryOptions({
  queryKey: ["nav"],
  queryFn: async (): Promise<NavItem[]> => {
    const { data, error } = await supabase.from("nav_items").select("*").eq("enabled", true).order("sort_order");
    if (error) throw error;
    return data as NavItem[];
  },
});
export const skillsQuery = queryOptions({
  queryKey: ["skills"],
  queryFn: async () => {
    const [{ data: cats, error: e1 }, { data: skills, error: e2 }] = await Promise.all([
      supabase.from("skill_categories").select("*").order("sort_order"),
      supabase.from("skills").select("*").order("sort_order"),
    ]);
    if (e1) throw e1; if (e2) throw e2;
    return { categories: (cats ?? []) as SkillCategory[], skills: (skills ?? []) as Skill[] };
  },
});
export const servicesQuery = queryOptions({
  queryKey: ["services"],
  queryFn: async (): Promise<Service[]> => {
    const { data, error } = await supabase.from("services").select("*").order("sort_order");
    if (error) throw error;
    return (data ?? []) as Service[];
  },
});
export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: async (): Promise<Project[]> => {
    const { data, error } = await supabase.from("projects").select("*").order("sort_order");
    if (error) throw error;
    return (data ?? []) as Project[];
  },
});
export const aboutHighlightsQuery = queryOptions({
  queryKey: ["about_highlights"],
  queryFn: async (): Promise<AboutHighlight[]> => {
    const { data, error } = await supabase.from("about_highlights" as any).select("*").order("sort_order");
    if (error) throw error;
    return (data ?? []) as unknown as AboutHighlight[];
  },
});
export const footerLinksQuery = queryOptions({
  queryKey: ["footer_links"],
  queryFn: async (): Promise<FooterLink[]> => {
    const { data, error } = await supabase.from("footer_links" as any).select("*").eq("enabled", true).order("sort_order");
    if (error) throw error;
    return (data ?? []) as unknown as FooterLink[];
  },
});

/** Auto-generate a screenshot thumbnail URL from a live project URL. */
export function autoThumbnail(url: string): string {
  const clean = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false&embed=screenshot.url&screenshot.fullPage=false&viewport.width=1280&viewport.height=800&_=${encodeURIComponent(clean)}`;
}

/** Awards layout with safe fallbacks for anything missing or odd. */
export function awardsLayout(s: SiteSettings | null | undefined): AwardsLayout {
  const a = s?.layout?.awards ?? {};
  return {
    style: a.style === "grid" ? "grid" : "carousel",
    rows: a.rows === 2 || a.rows === 3 ? a.rows : 1,
    columns: a.columns === 2 || a.columns === 4 ? a.columns : 3,
    split: a.split === true,
  };
}

/** Space below a section. */
export function gapAfter(s: SiteSettings | null | undefined, key: string): number {
  const v = Number(s?.layout?.gaps?.[key] ?? s?.layout?.gap ?? DEFAULT_GAP);
  return Number.isFinite(v) ? Math.min(400, Math.max(0, v)) : DEFAULT_GAP;
}

/** True when a table hasn't been created yet (upgrade SQL not run). */
export function isMissingTable(error: { code?: string } | null): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

/** Visible rows only. A table that doesn't exist yet counts as empty, so the site never breaks. */
async function visibleRows<T>(table: "awards" | "publications" | "hero_slides"): Promise<T[]> {
  const { data, error } = await supabase.from(table as any).select("*").eq("enabled", true).order("sort_order");
  if (isMissingTable(error)) return [];
  if (error) throw error;
  return (data ?? []) as unknown as T[];
}
export const awardsQuery = queryOptions({ queryKey: ["awards"], queryFn: () => visibleRows<Award>("awards") });
export const publicationsQuery = queryOptions({ queryKey: ["publications"], queryFn: () => visibleRows<Publication>("publications") });
export const heroSlidesQuery = queryOptions({ queryKey: ["hero_slides"], queryFn: () => visibleRows<HeroSlide>("hero_slides") });

/** Keeps only well-formed documents with a safe web link. */
export function cleanDocs(docs: unknown): Doc[] {
  if (!Array.isArray(docs)) return [];
  return docs.filter((d): d is Doc => !!d && typeof d.url === "string" && /^https?:\/\//i.test(d.url))
    .map((d) => ({ title: String(d.title || "Document"), url: d.url }));
}

/** Reads a brand name typed in any style: "Name", "<Name/>", "<Name />", "< Name >"… */
export function parseBrand(typed: string | null | undefined): { name: string; brackets: boolean } {
  const t = (typed ?? "").trim();
  const name = t.replace(/^<\s*/, "").replace(/\s*\/?\s*>$/, "").trim();
  return { name, brackets: t.startsWith("<") && t.endsWith(">") };
}

/** The text logo: Logo text if it was customised, otherwise the Brand name exactly as typed. */
export function siteLogo(s: Pick<SiteSettings, "brand_name" | "logo_text" | "logo_show_brackets" | "full_name"> | null | undefined) {
  const show = s?.logo_show_brackets ?? true;
  const logo = parseBrand(s?.logo_text);
  if (logo.name && logo.name !== "MisterShah") return { name: logo.name, brackets: show };
  const brand = parseBrand(s?.brand_name);
  if (brand.name) return { name: brand.name, brackets: show && brand.brackets };
  return { name: s?.full_name || "MisterShah", brackets: show };
}
