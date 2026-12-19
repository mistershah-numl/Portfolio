import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";
import { Skills } from "@/components/site/Skills";
import { Projects } from "@/components/site/Projects";
import { Services } from "@/components/site/Services";
import { Experience } from "@/components/site/Experience";
import { Footer } from "@/components/site/Footer";
import { ContactDialog } from "@/components/site/ContactDialog";
import { ContactCTA } from "@/components/site/ContactCTA";
import {
  pageSectionsQuery, settingsQuery, navQuery, skillsQuery, servicesQuery, projectsQuery,
  aboutHighlightsQuery, footerLinksQuery, experiencesQuery,
} from "@/lib/site-data";
import { SITE_URL, buildHomeJsonLd, homeMeta, jsonLd } from "@/lib/seo";

export const Route = createFileRoute("/")({
  // Prefetch all section data on the server so the page HTML that search
  // engines receive already contains the full portfolio content.
  loader: async ({ context: { queryClient } }) => {
    const settle = <T,>(p: Promise<T>) => p.then((v) => v, () => undefined);
    const [settings, skills, projects, experiences, footerLinks] = await Promise.all([
      settle(queryClient.ensureQueryData(settingsQuery)),
      settle(queryClient.ensureQueryData(skillsQuery)),
      settle(queryClient.ensureQueryData(projectsQuery)),
      settle(queryClient.ensureQueryData(experiencesQuery)),
      settle(queryClient.ensureQueryData(footerLinksQuery)),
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
      skillNames: (skills?.skills ?? []).map((s) => s.name),
    };
  },
  head: ({ loaderData }) => {
    const data = loaderData ?? { settings: null, projects: [], experiences: [], footerLinks: [], skillNames: [] };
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
  const openWith = (s?: string) => { setSubject(s); setOpen(true); };
  const { data: sections = [] } = useQuery(pageSectionsQuery);

  const enabled = new Map(sections.map(s => [s.key, s]));
  const isOn = (key: string) => {
    const s = enabled.get(key);
    // if section not in DB, default to visible
    return s ? s.enabled : true;
  };
  // Order sections; unknown keys fall back to a stable default order
  const defaultOrder: Record<string, number> = { hero: 10, about: 20, skills: 30, experience: 40, projects: 50, services: 60 };
  const ordered = ["hero","about","skills","experience","projects","services"]
    .filter(isOn)
    .sort((a, b) => (enabled.get(a)?.sort_order ?? defaultOrder[a]) - (enabled.get(b)?.sort_order ?? defaultOrder[b]));

  // Section numbers follow the on-page order (hero is unnumbered)
  const numberOf = (key: string) => ordered.filter((k) => k !== "hero").indexOf(key) + 1;
  const render = (key: string) => {
    const n = numberOf(key);
    switch (key) {
      case "hero":       return <Hero key="hero" onContact={() => openWith()} />;
      case "about":      return <About key="about" n={n} />;
      case "skills":     return <Skills key="skills" n={n} />;
      case "experience": return <Experience key="experience" n={n} />;
      case "projects":   return <Projects key="projects" n={n} />;
      case "services":   return <Services key="services" n={n} onQuote={openWith} />;
      default: return null;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="grain min-h-screen bg-background text-foreground">
      <Header onContact={() => openWith()} />
      <main>
        {ordered.map(render)}
        <ContactCTA onContact={() => openWith()} />
      </main>
      <Footer />
      <ContactDialog open={open} onOpenChange={setOpen} initialSubject={subject} />
    </div>
    </MotionConfig>
  );
}
