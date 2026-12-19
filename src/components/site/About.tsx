import { useQuery } from "@tanstack/react-query";
import {
  Code2, Coins, Shield, Cloud, Cpu, Database, Globe, Lock, Rocket, Server, Smartphone, Sparkles, Wrench,
  type LucideIcon,
} from "lucide-react";
import { settingsQuery, aboutHighlightsQuery } from "@/lib/site-data";
import { Container, CountUp, Reveal, SectionHeader, pad2 } from "./primitives";

const ICON_MAP: Record<string, LucideIcon> = {
  code: Code2, code2: Code2, coins: Coins, shield: Shield, cloud: Cloud,
  cpu: Cpu, database: Database, globe: Globe, lock: Lock, rocket: Rocket,
  server: Server, smartphone: Smartphone, sparkles: Sparkles, wrench: Wrench,
};

/** "24/7 Support" → { value: "24/7", label: "Support" } */
function splitSupport(text: string) {
  const m = text.trim().match(/^(\S+)\s+(.+)$/);
  return m ? { value: m[1], label: m[2] } : { value: text, label: "" };
}

export function About({ n }: { n?: number }) {
  const { data: s } = useQuery(settingsQuery);
  const { data: highlights = [] } = useQuery(aboutHighlightsQuery);

  const body = s?.about_body ?? "";
  const paragraphs = body.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const support = splitSupport(s?.support ?? "24/7 Support");

  const stats = [
    { value: s?.years_experience ?? 3, suffix: "+", label: "Years of experience" },
    { value: s?.projects_count ?? 10, suffix: "+", label: "Projects shipped" },
    { value: s?.clients_count ?? 5, suffix: "+", label: "Happy clients" },
  ];

  return (
    <section id="about" className="py-24 sm:py-32">
      <Container>
        <SectionHeader n={n} label="About" />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-5">
            <h2 className="text-[clamp(2.2rem,4.6vw,3.9rem)] font-medium leading-[1] tracking-[-0.04em] text-balance lg:sticky lg:top-28">
              {s?.about_heading ?? "Building Tomorrow's Digital Infrastructure"}
            </h2>
          </Reveal>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal delay={0.08} className="space-y-6">
              {paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? "text-xl leading-relaxed tracking-[-0.01em] text-foreground sm:text-2xl sm:leading-snug" : "text-base leading-relaxed text-muted-foreground sm:text-lg"}>
                  {p}
                </p>
              ))}
            </Reveal>

            <Reveal delay={0.12} className="mt-14 grid grid-cols-2 border-t border-line sm:grid-cols-4">
              {stats.map((st, i) => (
                <div key={i} className="border-b border-line py-6 pr-4 sm:border-b-0">
                  <div className="text-[clamp(2.5rem,4.5vw,3.5rem)] font-medium leading-none tracking-[-0.05em]">
                    <CountUp value={st.value} />
                    <span className="text-brand-text">{st.suffix}</span>
                  </div>
                  <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{st.label}</div>
                </div>
              ))}
              <div className="border-b border-line py-6 pr-4 sm:border-b-0">
                <div className="text-[clamp(2.5rem,4.5vw,3.5rem)] font-medium leading-none tracking-[-0.05em]">{support.value}</div>
                <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{support.label || "Support"}</div>
              </div>
            </Reveal>
          </div>
        </div>

        {highlights.length > 0 && (
          <div className="mt-20 grid grid-cols-1 gap-x-10 sm:mt-28 md:grid-cols-2 lg:grid-cols-4">
            {highlights.map((h, i) => {
              const Icon = ICON_MAP[h.icon?.toLowerCase()] ?? Code2;
              return (
                <Reveal key={h.id} delay={i * 0.06} className="group relative border-t border-line py-8">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-lg border border-line text-muted-foreground transition-colors duration-300 group-hover:border-brand-text/50 group-hover:text-brand-text">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">/{pad2(i + 1)}</span>
                  </div>
                  <h3 className="mt-8 text-xl font-medium tracking-[-0.02em]">{h.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{h.description}</p>
                </Reveal>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
