import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { projectsQuery, settingsQuery, autoThumbnail, type Project } from "@/lib/site-data";
import { Container, Em, Reveal, SectionHeader, pad2 } from "./primitives";

function Thumb({ project, className }: { project: Project; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`grid h-full w-full place-items-center bg-surface p-6 text-center font-serif text-3xl italic text-muted-foreground ${className ?? ""}`}>
        {project.title}
      </div>
    );
  }
  return (
    <img
      src={project.thumbnail_url || autoThumbnail(project.url)}
      alt={project.title} loading="lazy" onError={() => setFailed(true)}
      className={`h-full w-full object-cover object-top ${className ?? ""}`}
    />
  );
}

function ProjectCard({ project, index, onView }: { project: Project; index: number; onView: () => void }) {
  return (
    <article className="group cursor-pointer" onClick={onView}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-surface">
        <Thumb project={project} className="transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        {project.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-background/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur">
            Featured
          </span>
        )}
        <span className="absolute bottom-3 right-3 grid h-11 w-11 translate-y-2 place-items-center rounded-full bg-brand text-brand-ink opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="truncate font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {pad2(index + 1)}{project.tags[0] && <> — {project.tags[0]}</>}
          </span>
          <div className="-mr-2 flex shrink-0">
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`} onClick={(e) => e.stopPropagation()}
                className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground">
                <Github className="h-4 w-4" />
              </a>
            )}
            <a href={project.url} target="_blank" rel="noreferrer" aria-label={`Open ${project.title}`} onClick={(e) => e.stopPropagation()}
              className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground">
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
        <h3 className="text-[clamp(1.3rem,2vw,1.6rem)] font-medium leading-tight tracking-[-0.03em] transition-colors group-hover:text-brand-text">{project.title}</h3>
        <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted-foreground">{project.description}</p>
      </div>
    </article>
  );
}

function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  return (
    <Dialog open={!!project} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto rounded-2xl border-line bg-background p-0">
        {project && (
          <>
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-line bg-surface">
              <Thumb project={project} />
            </div>
            <div className="space-y-6 p-7 sm:p-9">
              <DialogHeader className="text-left">
                {project.featured && <span className="mb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-brand-text">Featured project</span>}
                <DialogTitle className="text-3xl font-medium tracking-[-0.03em]">{project.title}</DialogTitle>
                <DialogDescription className="text-base leading-relaxed">{project.description}</DialogDescription>
              </DialogHeader>
              {project.long_description && (
                <div className="whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">{project.long_description}</div>
              )}
              {project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((t) => (
                    <span key={t} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{t}</span>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-3 border-t border-line pt-6">
                <a href={project.url} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-brand-ink">
                  Visit live site <ArrowUpRight className="h-4 w-4" />
                </a>
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm">
                    <Github className="h-4 w-4" /> Source code
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Projects({ n }: { n?: number }) {
  const { data: projects = [] } = useQuery(projectsQuery);
  const { data: s } = useQuery(settingsQuery);
  const [active, setActive] = useState<Project | null>(null);
  const cols = Math.min(4, Math.max(1, s?.projects_columns ?? 2));
  const grid =
    cols === 4 ? "md:grid-cols-2 xl:grid-cols-4" :
    cols === 3 ? "md:grid-cols-2 lg:grid-cols-3" :
    cols === 2 ? "md:grid-cols-2" : "grid-cols-1";

  return (
    <section id="projects" className="py-24 sm:py-32">
      <Container>
        <SectionHeader
          n={n} label="Selected work"
          title={<>Things I've <Em>designed &amp; built</Em></>}
          aside={<span>{pad2(projects.length)} projects</span>}
        />
        <div className={`grid grid-cols-1 gap-x-8 gap-y-14 ${grid}`}>
          {projects.map((p, i) => (
            <Reveal key={p.id} delay={(i % cols) * 0.07}>
              <ProjectCard project={p} index={i} onView={() => setActive(p)} />
            </Reveal>
          ))}
        </div>
      </Container>
      <ProjectDialog project={active} onClose={() => setActive(null)} />
    </section>
  );
}
