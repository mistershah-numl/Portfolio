import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Globe, Coins, Shield, FileCode, Link2, type LucideIcon } from "lucide-react";
import { servicesQuery } from "@/lib/site-data";
import { Card, Reveal, Section } from "./primitives";

const ICONS: Record<string, LucideIcon> = { globe: Globe, coins: Coins, shield: Shield, file: FileCode, link: Link2 };

export function Services({ onQuote }: { onQuote: (title?: string) => void }) {
  const { data: services = [] } = useQuery(servicesQuery);
  if (!services.length) return null;

  return (
    <Section id="services" eyebrow="Services" title="How I can" highlight="help you">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((sv, i) => {
          const Icon = ICONS[sv.icon] ?? Globe;
          return (
            <Reveal key={sv.id} delay={(i % 4) * 0.06}>
              <Card className="group flex h-full flex-col p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-g1 to-g2 text-white shadow-lg shadow-g1/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{sv.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{sv.description}</p>
                {sv.features.length > 0 && (
                  <ul className="mt-5 space-y-2.5">
                    {sv.features.map((f, k) => (
                      <li key={k} className="flex items-start gap-2.5 text-sm">
                        <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gradient-to-br from-g1 to-g2 text-white"><Check className="h-2.5 w-2.5" strokeWidth={3.5} /></span>
                        {f}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto pt-6">
                  {sv.starting_price && (
                    <p className="mb-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Starting at <span className="text-gradient block text-3xl font-bold normal-case tracking-tight">{sv.starting_price}</span>
                    </p>
                  )}
                  <button onClick={() => onQuote(sv.title)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition hover:border-transparent hover:bg-foreground hover:text-background">
                    Get a quote <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
