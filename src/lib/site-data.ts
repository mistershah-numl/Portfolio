import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type ThemeTokens = Partial<Record<
  | "background" | "foreground" | "card" | "card-foreground" | "popover" | "popover-foreground"
  | "primary" | "primary-foreground" | "secondary" | "secondary-foreground"
  | "muted" | "muted-foreground" | "accent" | "accent-foreground"
  | "destructive" | "destructive-foreground" | "border" | "input" | "ring",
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
};

export type NavItem = { id: string; label: string; target: string; sort_order: number; enabled: boolean };
export type SkillCategory = { id: string; name: string; icon: string; sort_order: number };
export type Skill = { id: string; category_id: string; name: string; level: number; sort_order: number; icon_library: "lucide" | "simple"; icon_name: string | null };
export type Service = { id: string; title: string; description: string; icon: string; starting_price: string | null; features: string[]; sort_order: number };
export type Project = { id: string; title: string; description: string; long_description: string | null; url: string; github_url: string | null; thumbnail_url: string | null; tags: string[]; featured: boolean; sort_order: number };
export type AboutHighlight = { id: string; title: string; description: string; icon: string; sort_order: number };
export type FooterLink = { id: string; label: string; url: string; icon: string; color: string; sort_order: number; enabled: boolean };
export type PageSection = { id: string; key: string; label: string; enabled: boolean; sort_order: number };
export type Experience = {
  id: string; title: string; organization: string; logo_url: string | null;
  location: string | null; employment_type: string | null;
  start_date: string | null; end_date: string | null; current: boolean;
  description: string; long_description: string | null;
  tech_stack: string[]; url: string | null; sort_order: number;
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
