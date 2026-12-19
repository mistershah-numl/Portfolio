import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowUpRight, Building2, Calendar, ExternalLink, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { experiencesQuery, type Experience as Exp } from "@/lib/site-data";
import { DocumentLinks } from "./Documents";
import { Card, Chip, Reveal, Section, btn } from "./primitives";

function period(e: Exp) {
  return [e.start_date, e.current ? "Present" : e.end_date].filter(Boolean).join(" – ");
}

function Logo({ e, className = "h-12 w-12" }: { e: Exp; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (e.logo_url && !failed) {
    return <img src={e.logo_url} alt={e.organization} loading="lazy" width={48} height={48} onError={() => setFailed(true)} className={`${className} shrink-0 rounded-2xl border bg-white object-contain p-1.5`} />;
  }
  return <span className={`${className} grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-g1 to-g2 text-white`}><Building2 className="h-5 w-5" /></span>;
}

const Current = () => (
  <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
    <span className="h-1.5 w-1.5 rounded-full bg-success" /> Current
  </span>
);

export function Experience() {
  const { data: items = [] } = useQuery(experiencesQuery);
  const [active, setActive] = useState<Exp | null>(null);
  if (!items.length) return null;

  return (
    <Section id="experience" eyebrow="Experience" title="My professional" highlight="journey">
      <div className="relative mx-auto max-w-4xl">
        {/* glowing timeline line */}
        <div aria-hidden className="absolute bottom-4 left-[23px] top-4 hidden w-px bg-gradient-to-b from-g1 via-g2 to-transparent sm:block" />
        <div className="space-y-5">
          {items.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.06} className="relative sm:pl-16">
              <span aria-hidden className="absolute left-[17px] top-8 hidden h-3.5 w-3.5 rounded-full bg-gradient-to-br from-g1 to-g2 ring-4 ring-background sm:block" />
              <Card className="cursor-pointer" onClick={() => setActive(e)}>
                <div className="flex gap-4 p-5 sm:p-7">
                  <Logo e={e} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold sm:text-xl">{e.title}</h3>
                      {e.current && <Current />}
                    </div>
                    <p className="mt-0.5 text-sm font-medium"><span className="text-gradient">{e.organization}</span>{e.employment_type && <span className="text-muted-foreground"> · {e.employment_type}</span>}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground sm:text-sm">
                      {period(e) && <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{period(e)}</span>}
                      {e.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{e.location}</span>}
                    </div>
                    {e.description && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">{e.description}</p>}
                    {e.tech_stack.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {e.tech_stack.slice(0, 5).map((t) => <Chip key={t}>{t}</Chip>)}
                        {e.tech_stack.length > 5 && <Chip>+{e.tech_stack.length - 5}</Chip>}
                      </div>
                    )}
                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <DocumentLinks docs={e.documents} owner={`${e.title}, ${e.organization}`} />
                      <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground transition hover:text-foreground">
                        Read more <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>

      <Dialog open={!!active} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-3xl bg-card p-6 sm:p-8">
          {active && (
            <>
              <DialogHeader className="text-left">
                <div className="flex items-start gap-4">
                  <Logo e={active} className="h-14 w-14" />
                  <div>
                    <DialogTitle className="text-xl font-semibold sm:text-2xl">{active.title}</DialogTitle>
                    <DialogDescription className="mt-1 font-medium"><span className="text-gradient">{active.organization}</span>{active.employment_type && ` · ${active.employment_type}`}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {period(active) && <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" />{period(active)}</span>}
                {active.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{active.location}</span>}
                {active.current && <Current />}
              </div>
              {active.description && <p className="leading-relaxed">{active.description}</p>}
              {active.long_description && <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">{active.long_description}</p>}
              {active.tech_stack.length > 0 && <div className="flex flex-wrap gap-1.5">{active.tech_stack.map((t) => <Chip key={t}>{t}</Chip>)}</div>}
              <DocumentLinks docs={active.documents} owner={`${active.title}, ${active.organization}`} />
              {active.url && <a href={active.url} target="_blank" rel="noreferrer" className={`${btn.glow} w-fit`}>Visit <ExternalLink className="h-4 w-4" /></a>}
            </>
          )}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
