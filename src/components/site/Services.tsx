import { useQuery } from "@tanstack/react-query";
import { Check, Globe, Coins, Shield, FileCode, Link2, MessageSquare, type LucideIcon } from "lucide-react";
import { servicesQuery } from "@/lib/site-data";
import { Card, Section, btn } from "./primitives";

const ICONS: Record<string, LucideIcon> = { globe: Globe, coins: Coins, shield: Shield, file: FileCode, link: Link2 };

export function Services({ onQuote }: { onQuote: (title?: string) => void }) {
  const { data: services = [] } = useQuery(servicesQuery);
  if (!services.length) return null;

  return (
    <Section id="services" eyebrow="Services" title="How I can help you">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((sv) => {
          const Icon = ICONS[sv.icon] ?? Globe;
          return (
            <Card key={sv.id} className="flex flex-col p-6 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="h-6 w-6" /></span>
              <h3 className="mt-5 text-lg font-bold">{sv.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{sv.description}</p>
              {sv.features.length > 0 && (
                <ul className="mt-5 space-y-2.5">
                  {sv.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-success/15 text-success"><Check className="h-3 w-3" strokeWidth={3} /></span>
                      {f}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto pt-6">
                {sv.starting_price && (
                  <p className="mb-4 text-sm text-muted-foreground">Starting at <span className="text-2xl font-extrabold text-foreground">{sv.starting_price}</span></p>
                )}
                <button onClick={() => onQuote(sv.title)} className={`${btn.secondary} w-full hover:border-primary hover:bg-primary hover:text-primary-foreground`}>
                  <MessageSquare className="h-4 w-4" /> Get a quote
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </Section>
  );
}
