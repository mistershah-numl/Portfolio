import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useState, type CSSProperties } from "react";

import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";
import { Skills } from "@/components/site/Skills";
import { Projects } from "@/components/site/Projects";
import { Services } from "@/components/site/Services";
import { Experience } from "@/components/site/Experience";
import { Research } from "@/components/site/Research";
import { Awards } from "@/components/site/Awards";
import { Footer } from "@/components/site/Footer";
import { ContactCTA } from "@/components/site/ContactCTA";
import { usePageEffects } from "@/components/site/primitives";
import {
  pageSectionsQuery, settingsQuery, navQuery, skillsQuery, servicesQuery, projectsQuery,
  aboutHighlightsQuery, footerLinksQuery, experiencesQuery, awardsQuery, heroSlidesQuery, publicationsQuery, gapAfter,
} from "@/lib/site-data";
import { SITE_URL, buildHomeJsonLd, homeMeta, jsonLd } from "@/lib/seo";

// The contact form (with its dropdowns) is only downloaded the first time someone opens it.
const ContactDialog = lazy(() => import("@/components/site/ContactDialog").then((m) => ({ default: m.ContactDialog })));

export const Route = createFileRoute("/")({
  // Prefetch all section data on the server so the page HTML that search
  // engines receive already contains the full portfolio content.
  loader: async ({ context: { queryClient } }) => {
    const settle = <T,>(p: Promise<T>) => p.then((v) => v, () => undefined);
    const [settings, skills, projects, experiences, footerLinks, awards, publications] = await Promise.all([
      settle(queryClient.ensureQueryData(settingsQuery)),
      settle(queryClient.ensureQueryData(skillsQuery)),
      settle(queryClient.ensureQueryData(projectsQuery)),
      settle(queryClient.ensureQueryData(experiencesQuery)),
      settle(queryClient.ensureQueryData(footerLinksQuery)),
      settle(queryClient.ensureQueryData(awardsQuery)),
      settle(queryClient.ensureQueryData(publicationsQuery)),
      settle(queryClient.ensureQueryData(heroSlidesQuery)),
      settle(queryClient.ensureQueryData(pageSectionsQuery)),
      settle(queryClient.ensureQueryData(navQuery)),
      settle(queryClient.ensureQueryData(servicesQuery)),
      settle(queryClient.ensureQueryData(aboutHighlightsQuery)),
    ]);
    return {
      settings: settings ?? null,
      projects: projects ?? [],
      experiences: experiences ?? [],
      footerLinks: footerLinks ?? [],
      awards: awards ?? [],
      publications: publications ?? [],
      skillNames: (skills?.skills ?? []).map((s) => s.name),
    };
  },
  head: ({ loaderData }) => {
    const data = loaderData ?? { settings: null, projects: [], experiences: [], footerLinks: [], skillNames: [], awards: [], publications: [] };
    const { title, description, image } = homeMeta(data.settings);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:image", content: image },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: image },
      ],
      links: SITE_URL ? [{ rel: "canonical", href: `${SITE_URL}/` }] : [],
      scripts: [{ type: "application/ld+json", children: jsonLd(buildHomeJsonLd(data)) }],
    };
  },
  component: Index,
});

function Index() {
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState<string | undefined>();
  const [loaded, setLoaded] = useState(false);
  const openWith = (s?: string) => { setSubject(s); setLoaded(true); setOpen(true); };
  const { data: sections = [] } = useQuery(pageSectionsQuery);
  const { data: settings } = useQuery(settingsQuery);
  usePageEffects();

  const enabled = new Map(sections.map(s => [s.key, s]));
  const isOn = (key: string) => {
    const s = enabled.get(key);
    // if section not in DB, default to visible
    return s ? s.enabled : true;
  };
  // Order sections; unknown keys fall back to a stable default order
  const defaultOrder: Record<string, number> = { hero: 10, about: 20, skills: 30, experience: 40, projects: 50, services: 60, research: 33, awards: 35, contact: 70 };
  const ordered = ["hero","about","experience","research","awards","skills","projects","services","contact"]
    .filter(isOn)
    .sort((a, b) => (enabled.get(a)?.sort_order ?? defaultOrder[a]) - (enabled.get(b)?.sort_order ?? defaultOrder[b]));

  const render = (key: string) => {
    switch (key) {
      case "hero":       return <Hero key="hero" onContact={() => openWith()} />;
      case "about":      return <About key="about" />;
      case "skills":     return <Skills key="skills" />;
      case "experience": return <Experience key="experience" />;
      case "projects":   return <Projects key="projects" />;
      case "services":   return <Services key="services" onQuote={openWith} />;
      case "research":   return <Research key="research" />;
      case "awards":     return <Awards key="awards" />;
      case "contact":    return <ContactCTA key="contact" onContact={() => openWith()} />;
      default: return null;
    }
  };

  return (
    <div className="relative min-h-screen isolate overflow-x-clip bg-background text-foreground">
      <div className="ambient" aria-hidden />
      <Header onContact={() => openWith()} />
      <main>
        {ordered.map((key, i) => {
          // Each gap is shared: half below one section, half above the next
          const gap = {
            "--pt": i ? `${gapAfter(settings, ordered[i - 1]) / 2}px` : undefined,
            "--pb": `${gapAfter(settings, key) / 2}px`,
          } as CSSProperties;
          return <div key={key} className="contents" style={gap}>{render(key)}</div>;
        })}
      </main>
      <Footer />
      {loaded && (
        <Suspense fallback={null}>
          <ContactDialog open={open} onOpenChange={setOpen} initialSubject={subject} />
        </Suspense>
      )}
    </div>
  );
}
