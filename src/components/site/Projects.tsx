import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink, Github, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { projectsQuery, settingsQuery, autoThumbnail, type Project } from "@/lib/site-data";
import { Card, Chip, Section, btn } from "./primitives";

function Thumb({ p, className = "" }: { p: Project; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className={`grid h-full w-full place-items-center bg-primary/10 p-6 text-center text-xl font-bold text-primary ${className}`}>{p.title}</div>;
  }
  return (
    <img
      src={p.thumbnail_url || autoThumbnail(p.url)} alt={`${p.title} screenshot`}
      loading="lazy" decoding="async" width={640} height={400} onError={() => setFailed(true)}
      className={`h-full w-full object-cover object-top ${className}`}
    />
  );
}

export function Projects() {
  const { data: projects = [] } = useQuery(projectsQuery);
  const { data: s } = useQuery(settingsQuery);
  const [active, setActive] = useState<Project | null>(null);
  const cols = Math.min(4, Math.max(1, s?.projects_columns ?? 3));
  const grid =
    cols === 4 ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" :
    cols === 3 ? "sm:grid-cols-2 lg:grid-cols-3" :
    cols === 2 ? "sm:grid-cols-2" : "";
  if (!projects.length) return null;

  return (
    <Section id="projects" eyebrow="Portfolio" title="Featured projects">
      <div className={`grid gap-4 ${grid}`}>
        {projects.map((p) => (
          <Card key={p.id} className="group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
            <button onClick={() => setActive(p)} className="relative block aspect-[16/10] overflow-hidden border-b bg-muted" aria-label={`View ${p.title} details`}>
              <Thumb p={p} className="transition duration-500 group-hover:scale-[1.03]" />
              {p.featured && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1 text-xs font-semibold shadow-soft backdrop-blur">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> Featured
                </span>
              )}
            </button>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <button onClick={() => setActive(p)} className="text-left">
                <h3 className="text-lg font-bold transition group-hover:text-primary">{p.title}</h3>
              </button>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              {p.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.tags.slice(0, 4).map((t) => <Chip key={t}>{t}</Chip>)}
                  {p.tags.length > 4 && <Chip>+{p.tags.length - 4}</Chip>}
                </div>
              )}
              <div className="mt-auto flex items-center gap-2 pt-5">
                <a href={p.url} target="_blank" rel="noreferrer" className={`${btn.primary} flex-1 py-2.5`}>
                  Live demo <ExternalLink className="h-4 w-4" />
                </a>
                {p.github_url && (
                  <a href={p.github_url} target="_blank" rel="noreferrer" className={btn.icon} aria-label={`${p.title} source code`}>
                    <Github className="h-[18px] w-[18px]" />
                  </a>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={!!active} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-3xl p-0">
          {active && (
            <>
              <div className="aspect-video w-full overflow-hidden border-b bg-muted"><Thumb p={active} /></div>
              <div className="space-y-5 p-6 sm:p-8">
                <DialogHeader className="text-left">
                  <DialogTitle className="text-2xl font-bold">{active.title}</DialogTitle>
                  <DialogDescription className="text-base leading-relaxed">{active.description}</DialogDescription>
                </DialogHeader>
                {active.long_description && <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">{active.long_description}</p>}
                {active.tags.length > 0 && <div className="flex flex-wrap gap-1.5">{active.tags.map((t) => <Chip key={t}>{t}</Chip>)}</div>}
                <div className="flex flex-wrap gap-3 border-t pt-5">
                  <a href={active.url} target="_blank" rel="noreferrer" className={btn.primary}>Live demo <ExternalLink className="h-4 w-4" /></a>
                  {active.github_url && <a href={active.github_url} target="_blank" rel="noreferrer" className={btn.secondary}><Github className="h-4 w-4" /> Source code</a>}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
