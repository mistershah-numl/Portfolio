import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Building2, Calendar, ChevronRight, ExternalLink, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { experiencesQuery, type Experience as Exp } from "@/lib/site-data";
import { Card, Chip, Section, btn } from "./primitives";

function period(e: Exp) {
  return [e.start_date, e.current ? "Present" : e.end_date].filter(Boolean).join(" – ");
}

function Logo({ e, className = "h-14 w-14" }: { e: Exp; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (e.logo_url && !failed) {
    return <img src={e.logo_url} alt={e.organization} loading="lazy" width={56} height={56} onError={() => setFailed(true)} className={`${className} shrink-0 rounded-2xl border bg-white object-contain p-2`} />;
  }
  return <span className={`${className} grid shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary`}><Building2 className="h-6 w-6" /></span>;
}

function CurrentBadge() {
  return <span className="rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">Current</span>;
}

export function Experience() {
  const { data: items = [] } = useQuery(experiencesQuery);
  const [active, setActive] = useState<Exp | null>(null);
  if (!items.length) return null;

  return (
    <Section id="experience" eyebrow="Experience" title="Where I've worked">
      <div className="space-y-4">
        {items.map((e) => (
          <Card key={e.id} className="transition hover:border-primary/30 hover:shadow-lift">
            <button onClick={() => setActive(e)} className="flex w-full gap-4 p-5 text-left sm:gap-6 sm:p-7">
              <Logo e={e} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold sm:text-xl">{e.title}</h3>
                  {e.current && <CurrentBadge />}
                </div>
                <p className="mt-0.5 font-medium text-primary">
                  {e.organization}{e.employment_type && <span className="text-muted-foreground"> · {e.employment_type}</span>}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  {period(e) && <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" />{period(e)}</span>}
                  {e.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{e.location}</span>}
                </div>
                {e.description && <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-muted-foreground">{e.description}</p>}
                {e.tech_stack.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {e.tech_stack.slice(0, 5).map((t) => <Chip key={t}>{t}</Chip>)}
                    {e.tech_stack.length > 5 && <Chip>+{e.tech_stack.length - 5}</Chip>}
                  </div>
                )}
              </div>
              <ChevronRight className="mt-1 hidden h-5 w-5 shrink-0 text-muted-foreground sm:block" />
            </button>
          </Card>
        ))}
      </div>

      <Dialog open={!!active} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8">
          {active && (
            <>
              <DialogHeader className="text-left">
                <div className="flex items-start gap-4">
                  <Logo e={active} />
                  <div>
                    <DialogTitle className="text-xl font-bold sm:text-2xl">{active.title}</DialogTitle>
                    <DialogDescription className="mt-1 font-medium text-primary">
                      {active.organization}{active.employment_type && ` · ${active.employment_type}`}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {period(active) && <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" />{period(active)}</span>}
                {active.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{active.location}</span>}
                {active.current && <CurrentBadge />}
              </div>
              {active.description && <p className="font-medium leading-relaxed">{active.description}</p>}
              {active.long_description && <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">{active.long_description}</p>}
              {active.tech_stack.length > 0 && (
                <div className="flex flex-wrap gap-1.5">{active.tech_stack.map((t) => <Chip key={t}>{t}</Chip>)}</div>
              )}
              {active.url && (
                <a href={active.url} target="_blank" rel="noreferrer" className={`${btn.primary} w-fit`}>
                  Visit <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
