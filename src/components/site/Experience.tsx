import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowUpRight, Building2, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { experiencesQuery, type Experience as Exp } from "@/lib/site-data";
import { Container, Em, Reveal, SectionHeader } from "./primitives";

function formatPeriod(e: Exp) {
  const start = e.start_date || "";
  const end = e.current ? "Present" : e.end_date || "";
  return [start, end].filter(Boolean).join(" — ");
}

function Logo({ e, size = "h-12 w-12" }: { e: Exp; size?: string }) {
  const [failed, setFailed] = useState(false);
  if (e.logo_url && !failed) {
    return <img src={e.logo_url} alt={e.organization} onError={() => setFailed(true)} className={`${size} shrink-0 rounded-xl border border-line bg-white object-contain p-1.5`} />;
  }
  return (
    <div className={`${size} grid shrink-0 place-items-center rounded-xl border border-line bg-surface text-muted-foreground`}>
      <Building2 className="h-5 w-5" />
    </div>
  );
}

function NowBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-text/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-text">
      <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse-dot" /> Now
    </span>
  );
}

function Chips({ items, max }: { items: string[]; max?: number }) {
  const shown = max ? items.slice(0, max) : items;
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((t) => (
        <span key={t} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{t}</span>
      ))}
      {max && items.length > max && <span className="px-1 py-0.5 font-mono text-[11px] text-muted-foreground">+{items.length - max}</span>}
    </div>
  );
}

function ExperienceDialog({ e, onClose }: { e: Exp | null; onClose: () => void }) {
  return (
    <Dialog open={!!e} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl border-line bg-background p-7 sm:p-9">
        {e && (
          <>
            <DialogHeader className="text-left">
              <div className="flex items-start gap-4">
                <Logo e={e} size="h-14 w-14" />
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    {formatPeriod(e)} {e.current && <NowBadge />}
                  </div>
                  <DialogTitle className="text-2xl font-medium tracking-[-0.03em] sm:text-3xl">{e.title}</DialogTitle>
                  <DialogDescription className="mt-1 text-base">
                    {e.organization}{e.employment_type && <> · {e.employment_type}</>}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            {e.location && (
              <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{e.location}</p>
            )}
            {e.description && <p className="text-[17px] leading-relaxed">{e.description}</p>}
            {e.long_description && (
              <div className="whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">{e.long_description}</div>
            )}
            {e.tech_stack.length > 0 && (
              <div className="border-t border-line pt-5">
                <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Stack</div>
                <Chips items={e.tech_stack} />
              </div>
            )}
            {e.url && (
              <a href={e.url} target="_blank" rel="noreferrer" className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-brand-ink">
                Visit <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Experience({ n }: { n?: number }) {
  const { data: items = [] } = useQuery(experiencesQuery);
  const [active, setActive] = useState<Exp | null>(null);
  if (items.length === 0) return null;

  return (
    <section id="experience" className="py-24 sm:py-32">
      <Container>
        <SectionHeader n={n} label="Experience" title={<>Where I've <Em>made an impact</Em></>} />

        <div className="border-t border-line">
          {items.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.05}>
              <div>
                <button
                  onClick={() => setActive(e)}
                  className="group grid w-full grid-cols-1 gap-5 border-b border-line py-8 text-left transition-colors md:grid-cols-12 md:gap-8 md:py-10"
                >
                  <div className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.12em] text-muted-foreground md:col-span-3 md:flex-col md:items-start md:gap-3">
                    <span>{formatPeriod(e)}</span>
                    {e.current && <NowBadge />}
                  </div>

                  <div className="flex gap-4 md:col-span-6">
                    <Logo e={e} />
                    <div className="min-w-0">
                      <h3 className="text-[clamp(1.3rem,2.2vw,1.75rem)] font-medium leading-tight tracking-[-0.03em] transition-colors group-hover:text-brand-text">
                        {e.title}
                      </h3>
                      <p className="mt-1 text-[15px] text-muted-foreground">
                        {e.organization}{e.employment_type && <> · {e.employment_type}</>}
                      </p>
                      {e.description && <p className="mt-4 line-clamp-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{e.description}</p>}
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-4 md:col-span-3">
                    <div className="space-y-3">
                      {e.location && (
                        <p className="inline-flex items-start gap-1.5 text-[13px] text-muted-foreground"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />{e.location}</p>
                      )}
                      {e.tech_stack.length > 0 && <Chips items={e.tech_stack} max={3} />}
                    </div>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line transition-all duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-brand-ink">
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
                    </span>
                  </div>
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>

      <ExperienceDialog e={active} onClose={() => setActive(null)} />
    </section>
  );
}
