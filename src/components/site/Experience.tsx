import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Briefcase, MapPin, Calendar, ExternalLink, Building2, Eye } from "lucide-react";
import { experiencesQuery, type Experience as Exp } from "@/lib/site-data";

function formatPeriod(e: Exp) {
  const start = e.start_date || "";
  const end = e.current ? "Present" : (e.end_date || "");
  if (!start && !end) return "";
  return [start, end].filter(Boolean).join(" — ");
}

function LogoBadge({ e }: { e: Exp }) {
  if (e.logo_url) {
    return (
      <img
        src={e.logo_url}
        alt={e.organization}
        className="w-14 h-14 rounded-xl object-contain bg-white p-1.5 shadow-md ring-1 ring-slate-200 dark:ring-slate-700"
        onError={(ev) => { (ev.currentTarget as HTMLImageElement).style.display = "none"; }}
      />
    );
  }
  return (
    <div className="w-14 h-14 rounded-xl grid place-items-center bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-md">
      <Building2 className="w-6 h-6" />
    </div>
  );
}

function ExperienceCard({ e, onView, index }: { e: Exp; onView: () => void; index: number }) {
  const isLeft = index % 2 === 0;
  return (
    <motion.div
      initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: index * 0.08 }}
      viewport={{ once: true }}
      className="relative md:pl-24"
    >
      {/* timeline dot */}
      <div className="hidden md:block absolute left-[3.5rem] top-6 w-4 h-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 ring-4 ring-white dark:ring-slate-900 shadow-lg" />

      <Card
        onClick={onView}
        className="cursor-pointer group p-5 sm:p-6 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-slate-200 dark:border-slate-700 hover:shadow-2xl hover:border-blue-400 dark:hover:border-cyan-400 transition-all duration-300"
      >
        <div className="flex items-start gap-4">
          <LogoBadge e={e} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">{e.title}</h3>
                <p className="text-sm font-semibold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-purple-400 bg-clip-text text-transparent">
                  {e.organization}
                  {e.employment_type && <span className="text-slate-500 dark:text-slate-400 font-normal"> · {e.employment_type}</span>}
                </p>
              </div>
              {e.current && (
                <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">Current</Badge>
              )}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-500 dark:text-slate-400">
              {formatPeriod(e) && <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatPeriod(e)}</span>}
              {e.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{e.location}</span>}
            </div>

            {e.description && (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{e.description}</p>
            )}

            {e.tech_stack.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {e.tech_stack.slice(0, 6).map(t => (
                  <Badge key={t} variant="outline" className="text-[10px] bg-slate-100 dark:bg-slate-700/70 border-slate-300 dark:border-slate-600">{t}</Badge>
                ))}
                {e.tech_stack.length > 6 && <Badge variant="outline" className="text-[10px]">+{e.tech_stack.length - 6}</Badge>}
              </div>
            )}

            <div className="flex items-center justify-end mt-3">
              <span className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="w-3.5 h-3.5" /> View details
              </span>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function ExperienceDialog({ e, open, onOpenChange }: { e: Exp | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto">
        {e && (
          <>
            <DialogHeader>
              <div className="flex items-start gap-4">
                <LogoBadge e={e} />
                <div className="min-w-0 flex-1">
                  <DialogTitle className="text-2xl">{e.title}</DialogTitle>
                  <DialogDescription className="text-base font-semibold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-purple-400 bg-clip-text text-transparent">
                    {e.organization}
                    {e.employment_type && <span className="text-slate-500 dark:text-slate-400 font-normal"> · {e.employment_type}</span>}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              {formatPeriod(e) && <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatPeriod(e)}</span>}
              {e.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{e.location}</span>}
              {e.current && <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">Current</Badge>}
            </div>

            {e.description && <p className="text-sm text-slate-700 dark:text-slate-200">{e.description}</p>}

            {e.long_description && (
              <div className="prose prose-slate dark:prose-invert max-w-none text-sm sm:text-base whitespace-pre-wrap leading-relaxed text-slate-700 dark:text-slate-200">
                {e.long_description}
              </div>
            )}

            {e.tech_stack.length > 0 && (
              <div>
                <h4 className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Tech stack</h4>
                <div className="flex flex-wrap gap-2">
                  {e.tech_stack.map(t => (
                    <Badge key={t} variant="outline" className="text-xs bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600">{t}</Badge>
                  ))}
                </div>
              </div>
            )}

            {e.url && (
              <div className="pt-2 border-t border-border">
                <Button asChild className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-500 dark:to-purple-500 text-white">
                  <a href={e.url} target="_blank" rel="noreferrer"><ExternalLink className="w-4 h-4 mr-2" /> Visit</a>
                </Button>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Experience() {
  const { data: items = [] } = useQuery(experiencesQuery);
  const [active, setActive] = useState<Exp | null>(null);

  if (items.length === 0) return null;

  return (
    <motion.section id="experience" className="py-20 px-6 lg:px-4"
      initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.8 }} viewport={{ once: true }}
    >
      <div className="container mx-auto max-w-4xl px-6 lg:px-8">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 dark:bg-cyan-500/10 text-blue-600 dark:text-cyan-400 text-xs font-medium mb-3">
            <Briefcase className="w-3.5 h-3.5" /> Career journey
          </div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-slate-900 to-blue-900 dark:from-slate-100 dark:to-cyan-300 bg-clip-text text-transparent">
            Experience
          </h2>
        </motion.div>

        <div className="relative">
          {/* vertical timeline line */}
          <div className="hidden md:block absolute left-[3.9rem] top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-500/60 via-purple-500/40 to-transparent" />

          <div className="space-y-6">
            <AnimatePresence>
              {items.map((e, i) => (
                <ExperienceCard key={e.id} e={e} index={i} onView={() => setActive(e)} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <ExperienceDialog e={active} open={!!active} onOpenChange={(v) => !v && setActive(null)} />
    </motion.section>
  );
}
