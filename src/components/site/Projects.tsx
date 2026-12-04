import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardHeader, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ExternalLink, Github, Star, Eye } from "lucide-react";
import { projectsQuery, settingsQuery, autoThumbnail, type Project } from "@/lib/site-data";

function HoverAction({ icon: Icon, label, onClick, href, colorClass }: {
  icon: typeof Eye; label: string; onClick?: () => void; href?: string;
  colorClass: string;
}) {
  const inner = (
    <div className="flex flex-col items-center gap-1.5 text-white">
      <div className={`w-11 h-11 rounded-full grid place-items-center transition-transform group-hover/act:scale-110 shadow-lg ${colorClass}`}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-xs font-medium drop-shadow">{label}</span>
    </div>
  );
  const cls = "group/act cursor-pointer";
  return href
    ? <a href={href} target="_blank" rel="noreferrer" className={cls} onClick={(e) => e.stopPropagation()}>{inner}</a>
    : <button type="button" onClick={onClick} className={cls}>{inner}</button>;
}

function ProjectCardView({ project, onView }: { project: Project; onView: () => void }) {
  return (
    <Card className="h-full flex flex-col overflow-hidden bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700 hover:shadow-2xl transition-all duration-500 group-hover:border-blue-300 dark:group-hover:border-cyan-400">
      <div className="relative overflow-hidden shrink-0">
        <img
          src={project.thumbnail_url || autoThumbnail(project.url)}
          alt={project.title}
          className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://placehold.co/500x300/1e293b/22d3ee?text=${encodeURIComponent(project.title)}`; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {project.tags[0] && (
          <Badge className="absolute top-4 left-4 bg-blue-600 dark:bg-cyan-500 text-white">{project.tags[0]}</Badge>
        )}
        {project.featured && (
          <Badge className="absolute top-4 right-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
            <Star className="w-3 h-3 mr-1" /> Featured
          </Badge>
        )}
        <div className="absolute inset-0 flex items-center justify-center gap-5 sm:gap-7 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <HoverAction icon={Eye} label="View" onClick={onView} colorClass="bg-white text-slate-900 hover:bg-slate-100" />
          <HoverAction icon={ExternalLink} label="Live Demo" href={project.url} colorClass="bg-blue-600 text-white hover:bg-blue-500 dark:bg-cyan-500 dark:hover:bg-cyan-400" />
          {project.github_url && (
            <HoverAction icon={Github} label="GitHub" href={project.github_url} colorClass="bg-slate-900 text-white hover:bg-slate-800 border border-white/20" />
          )}
        </div>
      </div>

      <CardHeader className="shrink-0">
        <CardTitle className="text-slate-800 dark:text-white line-clamp-1">{project.title}</CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-300 line-clamp-2 min-h-[2.5rem]">{project.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <div className="flex flex-wrap gap-2 max-h-16 overflow-hidden">
          {project.tags.map(tech => (
            <Badge key={tech} variant="outline" className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white border-slate-300 dark:border-slate-600">{tech}</Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectDetailsDialog({ project, open, onOpenChange }: { project: Project | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-0">
        {project && (
          <>
            <div className="relative">
              <img
                src={project.thumbnail_url || autoThumbnail(project.url)}
                alt={project.title}
                className="w-full h-56 sm:h-72 object-cover"
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://placehold.co/1280x600/1e293b/22d3ee?text=${encodeURIComponent(project.title)}`; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              {project.featured && (
                <Badge className="absolute top-4 left-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                  <Star className="w-3 h-3 mr-1" /> Featured
                </Badge>
              )}
            </div>

            <div className="p-6 space-y-5">
              <DialogHeader>
                <DialogTitle className="text-2xl">{project.title}</DialogTitle>
                <DialogDescription className="text-base text-slate-600 dark:text-slate-300">{project.description}</DialogDescription>
              </DialogHeader>

              {project.long_description && (
                <div className="prose prose-slate dark:prose-invert max-w-none text-sm sm:text-base whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
                  {project.long_description}
                </div>
              )}

              {project.tags.length > 0 && (
                <div>
                  <h4 className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Tech Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map(t => (
                      <Badge key={t} variant="outline" className="text-xs bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600">{t}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2 border-t border-border">
                <Button asChild className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-500 dark:to-purple-500 text-white">
                  <a href={project.url} target="_blank" rel="noreferrer"><ExternalLink className="w-4 h-4 mr-2" /> Live Demo</a>
                </Button>
                {project.github_url && (
                  <Button asChild variant="outline">
                    <a href={project.github_url} target="_blank" rel="noreferrer"><Github className="w-4 h-4 mr-2" /> View on GitHub</a>
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Projects() {
  const { data: projects = [] } = useQuery(projectsQuery);
  const { data: s } = useQuery(settingsQuery);
  const [active, setActive] = useState<Project | null>(null);
  const cols = Math.min(4, Math.max(1, s?.projects_columns ?? 3));
  const gridCols =
    cols === 4 ? "md:grid-cols-2 lg:grid-cols-4" :
    cols === 3 ? "md:grid-cols-2 lg:grid-cols-3" :
    cols === 2 ? "md:grid-cols-2" :
    "grid-cols-1";
  return (
    <motion.section id="projects" className="py-20 px-6 lg:px-4 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm"
      initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8 }} viewport={{ once: true }}
    >
      <div className="container mx-auto px-6 lg:px-8">
        <motion.h2
          className="text-4xl font-bold text-center mb-16 bg-gradient-to-r from-slate-900 to-green-900 dark:from-slate-100 dark:to-green-300 bg-clip-text text-transparent"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}
        >Featured Projects</motion.h2>

        <div className={`grid gap-8 ${gridCols}`}>
          <AnimatePresence>
            {projects.map((project, index) => (
              <motion.div key={project.id}
                initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.8 }} viewport={{ once: true }}
                whileHover={{ y: -10 }} className="group h-full"
              >
                <ProjectCardView project={project} onView={() => setActive(project)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <ProjectDetailsDialog project={active} open={!!active} onOpenChange={(v) => !v && setActive(null)} />
    </motion.section>
  );
}
