import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { settingsQuery } from "@/lib/site-data";
import type { ThemeTokens } from "@/lib/site-data";

/**
 * Applies admin-configured SEO metadata and theme color overrides to the live
 * document at runtime. Runs client-side so admins see changes immediately.
 */
export function MetadataSync() {
  const { data } = useQuery(settingsQuery);

  useEffect(() => {
    if (!data || typeof document === "undefined") return;

    const title = data.seo_title?.trim();
    const description = data.seo_description?.trim();
    const ogImage = data.seo_og_image?.trim();
    const favicon = data.favicon_url?.trim();

    if (title) document.title = title;

    const setMeta = (selector: string, attr: string, key: string, value: string | undefined) => {
      if (!value) return;
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };

    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[property="og:image"]', "property", "og:image", ogImage);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", ogImage);

    if (favicon) {
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = favicon;
    }

    // Theme overrides
    const light = (data.theme_light ?? {}) as ThemeTokens;
    const dark = (data.theme_dark ?? {}) as ThemeTokens;
    const build = (tokens: ThemeTokens) =>
      Object.entries(tokens).filter(([, v]) => !!v && String(v).trim())
        .map(([k, v]) => `  --${k}: ${v};`).join("\n");

    const lightCss = build(light);
    const darkCss = build(dark);
    const css = `${darkCss ? `.dark{\n${darkCss}\n}` : ""}\n${lightCss ? `:root.light{\n${lightCss}\n}` : ""}`;

    let styleEl = document.head.querySelector<HTMLStyleElement>('style[data-theme-overrides="1"]');
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.setAttribute("data-theme-overrides", "1");
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = css;
  }, [data]);

  return null;
}
