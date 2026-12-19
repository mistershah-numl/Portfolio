import { useQuery } from "@tanstack/react-query";
import { BookOpenText, ExternalLink, GraduationCap } from "lucide-react";
import { publicationsQuery, settingsQuery, type Publication } from "@/lib/site-data";
import { DocumentLinks } from "./Documents";
import { Card, Chip, Reveal, Section } from "./primitives";

const isThesis = (p: Publication) => /thesis|dissertation|final year/i.test(p.type);

/** Picks out the owner's own name in the author list: "Muhammad Shah" or "M. Shah". */
function Authors({ text, owner }: { text: string; owner: string }) {
  const parts = owner.trim().split(/\s+/);
  const last = parts[parts.length - 1];
  const short = `${parts[0]?.[0]}. ${last}`;
  return (
    <p className="mt-3 text-[15px] text-muted-foreground">
      {text.split(/,\s*/).map((a, i) => (
        <span key={i}>{i > 0 && ", "}<span className={a === owner || a === short ? "font-semibold text-foreground" : ""}>{a}</span></span>
      ))}
    </p>
  );
}

export function Research() {
  const { data: items = [] } = useQuery(publicationsQuery);
  const { data: s } = useQuery(settingsQuery);
  if (!items.length) return null;

  return (
    <Section id="research" eyebrow="Research" title="Publications &" highlight="thesis">
      <div className="space-y-5">
        {items.map((p) => {
          const Icon = isThesis(p) ? GraduationCap : BookOpenText;
          const link = p.url && /^https?:\/\//i.test(p.url) ? p.url : null;
          return (
            <Reveal key={p.id}>
              <Card className="grid gap-6 p-6 sm:p-9 lg:grid-cols-[13rem_1fr] lg:gap-10">
                <div className="flex items-start gap-4 lg:flex-col">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-g1 to-g2 text-white"><Icon className="h-6 w-6" /></span>
                  <div>
                    <p className="font-semibold">{p.type}</p>
                    {p.date_label && <p className="mt-0.5 text-sm text-muted-foreground">{p.date_label}</p>}
                    {p.status && <p className="mt-2 text-sm font-medium text-success">{p.status}</p>}
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-xl font-semibold leading-snug tracking-tight text-balance sm:text-2xl">{p.title}</h3>
                  {p.authors && <Authors text={p.authors} owner={s?.full_name ?? "Muhammad Shah"} />}
                  {p.venue && <p className="mt-1 text-[15px] text-muted-foreground">{p.venue}</p>}
                  {p.supervisor && <p className="mt-1 text-[15px] text-muted-foreground">Supervisor: {p.supervisor}</p>}
                  {p.abstract && <p className="mt-5 max-w-[68ch] whitespace-pre-line leading-relaxed">{p.abstract}</p>}
                  {p.keywords.length > 0 && <div className="mt-5 flex flex-wrap gap-1.5">{p.keywords.map((k) => <Chip key={k}>{k}</Chip>)}</div>}
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 empty:hidden">
                    <DocumentLinks docs={p.documents} owner={p.title} />
                    {link && (
                      <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground">
                        {isThesis(p) ? "See it online" : "Read it online"} <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
