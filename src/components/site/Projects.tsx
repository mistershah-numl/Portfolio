import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowUpRight, ExternalLink, Github, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { projectsQuery, settingsQuery, autoThumbnail, type Project } from "@/lib/site-data";
import { DocumentLinks } from "./Documents";
import { Card, Chip, Reveal, Section, btn } from "./primitives";

function Thumb({ p, className = "" }: { p: Project; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className={`grid h-full w-full place-items-center bg-gradient-to-br from-g1/20 via-g2/10 to-g3/20 p-6 text-center text-xl font-semibold ${className}`}>{p.title}</div>;
  }
  return (
    <img src={p.thumbnail_url || autoThumbnail(p.url)} alt={`${p.title} preview`} loading="lazy" decoding="async"
      width={640} height={400} onError={() => setFailed(true)} className={`h-full w-full object-cover object-top ${className}`} />
  );
}

export function Projects() {
  const { data: projects = [] } = useQuery(projectsQuery);
  const { data: s } = useQuery(settingsQuery);
  const [active, setActive] = useState<Project | null>(null);
  const cols = Math.min(4, Math.max(1, s?.projects_columns ?? 3));
  const grid = cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : cols === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : cols === 2 ? "sm:grid-cols-2" : "";
  if (!projects.length) return null;

  return (
    <Section id="projects" eyebrow="Portfolio" title="Featured" highlight="projects">
      <div className={`grid gap-5 ${grid}`}>
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={(i % 3) * 0.06}>
            <Card className="group flex h-full flex-col overflow-hidden p-2">
              <button onClick={() => setActive(p)} className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-muted" aria-label={`View ${p.title} details`}>
                <Thumb p={p} className="transition duration-700 ease-out group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                {p.featured && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                    <Sparkles className="h-3 w-3" /> Featured
                  </span>
                )}
                <span className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-3 place-items-center rounded-full bg-white text-black opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </button>
              <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
                <h3 className="text-lg font-semibold transition group-hover:text-primary">{p.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                {p.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.tags.slice(0, 4).map((t) => <Chip key={t}>{t}</Chip>)}
                    {p.tags.length > 4 && <Chip>+{p.tags.length - 4}</Chip>}
                  </div>
                )}
                <DocumentLinks docs={p.documents} owner={p.title} className="mt-4" />
                <div className="mt-auto flex gap-2 pt-5">
                  <a href={p.url} target="_blank" rel="noreferrer" className={`${btn.ghost} flex-1 py-2.5`}>Live demo <ExternalLink className="h-4 w-4" /></a>
                  {p.github_url && (
                    <a href={p.github_url} target="_blank" rel="noreferrer" aria-label={`${p.title} source code`} className={`${btn.icon} h-[42px] w-[42px]`}><Github className="h-[18px] w-[18px]" /></a>
                  )}
                </div>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>

      <Dialog open={!!active} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-3xl bg-card p-0">
          {active && (
            <>
              <div className="aspect-video w-full overflow-hidden bg-muted"><Thumb p={active} /></div>
              <div className="space-y-5 p-6 sm:p-8">
                <DialogHeader className="text-left">
                  <DialogTitle className="text-2xl font-semibold">{active.title}</DialogTitle>
                  <DialogDescription className="text-base leading-relaxed">{active.description}</DialogDescription>
                </DialogHeader>
                {active.long_description && <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">{active.long_description}</p>}
                {active.tags.length > 0 && <div className="flex flex-wrap gap-1.5">{active.tags.map((t) => <Chip key={t}>{t}</Chip>)}</div>}
                <DocumentLinks docs={active.documents} owner={active.title} />
                <div className="flex flex-wrap gap-3 border-t pt-5">
                  <a href={active.url} target="_blank" rel="noreferrer" className={btn.glow}>Live demo <ExternalLink className="h-4 w-4" /></a>
                  {active.github_url && <a href={active.github_url} target="_blank" rel="noreferrer" className={btn.ghost}><Github className="h-4 w-4" /> Source code</a>}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
