import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Globe, Coins, Shield, FileCode, Link2, type LucideIcon } from "lucide-react";
import { servicesQuery } from "@/lib/site-data";
import { Container, Em, Reveal, SectionHeader, pad2 } from "./primitives";

const ICONS: Record<string, LucideIcon> = { globe: Globe, coins: Coins, shield: Shield, file: FileCode, link: Link2 };

export function Services({ onQuote, n }: { onQuote: (title?: string) => void; n?: number }) {
  const { data: services = [] } = useQuery(servicesQuery);
  if (!services.length) return null;

  return (
    <section id="services" className="py-24 sm:py-32">
      <Container>
        <SectionHeader n={n} label="Services" title={<>How I can <Em>help</Em> you</>} />

        <div className="border-t border-line">
          {services.map((sv, i) => {
            const Icon = ICONS[sv.icon] ?? Globe;
            return (
              <Reveal key={sv.id} delay={i * 0.05}>
                <div className="group relative grid grid-cols-1 gap-6 border-b border-line py-10 lg:grid-cols-12 lg:gap-8 lg:py-12">
                  <div className="flex items-start gap-5 lg:col-span-5">
                    <span className="pt-2 font-mono text-[12px] text-muted-foreground">{pad2(i + 1)}</span>
                    <div>
                      <h3 className="text-[clamp(1.6rem,3vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.035em] transition-colors duration-300 group-hover:text-brand-text">
                        {sv.title}
                      </h3>
                      {sv.starting_price && (
                        <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.14em] text-muted-foreground">
                          From <span className="text-foreground">{sv.starting_price}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <p className="max-w-lg text-[16px] leading-relaxed text-muted-foreground">{sv.description}</p>
                    {sv.features.length > 0 && (
                      <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                        {sv.features.map((f, k) => (
                          <li key={k} className="flex items-center gap-2.5 text-[14px]">
                            <span className="h-1 w-1 shrink-0 rounded-full bg-brand-text" />{f}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-4 lg:col-span-2 lg:flex-col lg:items-end">
                    <span className="hidden h-10 w-10 place-items-center rounded-lg border border-line text-muted-foreground lg:grid">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <button
                      onClick={() => onQuote(sv.title)}
                      className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-line px-4 text-[13px] transition-all duration-300 hover:border-brand hover:bg-brand hover:text-brand-ink"
                    >
                      Get a quote <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
