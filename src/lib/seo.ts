// SEO helpers: default metadata, absolute URLs and JSON-LD structured data.
// The live site URL comes from VITE_SITE_URL (e.g. https://mistershah.com).
import type { SiteSettings, Project, Experience, FooterLink, Award, Publication } from "./site-data";

export const SITE_URL = String(import.meta.env.VITE_SITE_URL ?? "").trim().replace(/\/+$/, "");

export const DEFAULT_TITLE = "Muhammad Shah — Blockchain Expert & Full-Stack Developer";
export const DEFAULT_DESCRIPTION =
  "Portfolio of Muhammad Shah — building secure, scalable digital solutions across blockchain, full-stack, and cybersecurity.";
export const DEFAULT_OG_IMAGE = "/og-image.webp";
export const SITE_NAME = "MisterShah";
export const KEYWORDS = [
  "Muhammad Shah",
  "MisterShah",
  "Blockchain Developer",
  "Blockchain Expert",
  "Full-Stack Developer",
  "Software Engineer",
  "Cybersecurity Analyst",
  "Smart Contracts",
  "Web3 Developer",
  "React Developer",
  "Freelance Developer",
  "Islamabad",
  "Pakistan",
  "Portfolio",
].join(", ");

/** Turn a path ("/og-image.webp") into an absolute URL when the site URL is known. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return SITE_URL ? `${SITE_URL}${path}` : path;
}

/** Safely serialise JSON for a <script type="application/ld+json"> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const clean = (v: string | null | undefined) => (v ?? "").trim();
const isUsefulUrl = (u: string) =>
  /^https?:\/\//i.test(u) && !/^https?:\/\/(www\.)?(github|linkedin)\.com\/?$/i.test(u);

type HomeSeoData = {
  settings: SiteSettings | null;
  projects: Project[];
  experiences: Experience[];
  footerLinks: FooterLink[];
  skillNames: string[];
  awards: Award[];
  publications: Publication[];
};

/** Build title/description/image for the home page, honouring Admin → SEO fields. */
export function homeMeta(settings: SiteSettings | null) {
  const title = clean(settings?.seo_title) || DEFAULT_TITLE;
  const description = clean(settings?.seo_description) || DEFAULT_DESCRIPTION;
  const image = absoluteUrl(clean(settings?.seo_og_image) || DEFAULT_OG_IMAGE);
  return { title, description, image };
}

/** schema.org structured data so Google understands who the site is about. */
export function buildHomeJsonLd(d: HomeSeoData) {
  const s = d.settings;
  const url = SITE_URL ? `${SITE_URL}/` : undefined;
  const name = clean(s?.full_name) || "Muhammad Shah";
  const { description, image } = homeMeta(s);

  const sameAs = Array.from(
    new Set(
      [clean(s?.github_url), clean(s?.linkedin_url), ...d.footerLinks.map((l) => clean(l.url))].filter(isUsefulUrl),
    ),
  );

  const currentJob = d.experiences.find((e) => e.current);

  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": url ? `${url}#person` : "#person",
    name,
    alternateName: SITE_NAME,
    description: clean(s?.hero_bio) || description,
    jobTitle: s?.titles?.length ? s.titles.join(", ") : "Blockchain Expert & Full-Stack Developer",
    image: clean(s?.avatar_url) || image,
    ...(url ? { url } : {}),
    ...(s?.email ? { email: `mailto:${s.email}` } : {}),
    ...(s?.phone ? { telephone: s.phone } : {}),
    ...(s?.location
      ? { address: { "@type": "PostalAddress", addressLocality: s.location } }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(d.skillNames.length ? { knowsAbout: d.skillNames.slice(0, 40) } : {}),
    ...(d.awards.length ? { award: d.awards.map((a) => [a.title, a.issuer, a.date_label].filter(Boolean).join(", ")) } : {}),
    ...(currentJob
      ? { worksFor: { "@type": "Organization", name: currentJob.organization, ...(currentJob.url ? { url: currentJob.url } : {}) } }
      : {}),
  };

  const website: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": url ? `${url}#website` : "#website",
    name: SITE_NAME,
    alternateName: name,
    description,
    inLanguage: "en",
    ...(url ? { url } : {}),
    publisher: { "@id": person["@id"] },
  };

  const profilePage: Record<string, unknown> = {
    "@type": "ProfilePage",
    "@id": url ? `${url}#profile` : "#profile",
    name: homeMeta(s).title,
    description,
    inLanguage: "en",
    ...(url ? { url } : {}),
    isPartOf: { "@id": website["@id"] },
    mainEntity: { "@id": person["@id"] },
  };

  const graph: Record<string, unknown>[] = [person, website, profilePage];

  if (d.projects.length) {
    graph.push({
      "@type": "ItemList",
      name: `Projects by ${name}`,
      itemListElement: d.projects.slice(0, 30).map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CreativeWork",
          name: p.title,
          description: p.description || undefined,
          url: p.url,
          ...(p.tags?.length ? { keywords: p.tags.join(", ") } : {}),
          creator: { "@id": person["@id"] },
        },
      })),
    });
  }

  for (const p of d.publications) {
    graph.push({
      "@type": /thesis/i.test(p.type) ? "Thesis" : "ScholarlyArticle",
      name: p.title, headline: p.title,
      author: p.authors.split(/,\s*/).filter(Boolean).map((a) => ({ "@type": "Person", name: a })),
      ...(p.abstract ? { abstract: p.abstract } : {}),
      ...(p.keywords.length ? { keywords: p.keywords.join(", ") } : {}),
      ...(p.status ? { creativeWorkStatus: p.status } : {}),
      ...(p.url ? { url: p.url } : {}),
      about: { "@id": person["@id"] },
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

/** Meta tags that tell search engines NOT to index a page (admin, login). */
export const NOINDEX_META = [{ name: "robots", content: "noindex, nofollow" }];
