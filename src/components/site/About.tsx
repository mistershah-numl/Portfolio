import { useQuery } from "@tanstack/react-query";
import {
  Code2, Coins, Shield, Cloud, Cpu, Database, Globe, Lock, Rocket, Server, Smartphone, Sparkles, Wrench,
  type LucideIcon,
} from "lucide-react";
import { settingsQuery, aboutHighlightsQuery } from "@/lib/site-data";
import { Card, Reveal, Section } from "./primitives";

const ICON_MAP: Record<string, LucideIcon> = {
  code: Code2, code2: Code2, coins: Coins, shield: Shield, cloud: Cloud,
  cpu: Cpu, database: Database, globe: Globe, lock: Lock, rocket: Rocket,
  server: Server, smartphone: Smartphone, sparkles: Sparkles, wrench: Wrench,
};

/** Splits a heading so its last two words get the gradient. */
function splitHeading(h: string) {
  const words = h.trim().split(/\s+/);
  if (words.length < 3) return { lead: "", tail: h };
  return { lead: words.slice(0, -2).join(" "), tail: words.slice(-2).join(" ") };
}

export function About() {
  const { data: s } = useQuery(settingsQuery);
  const { data: highlights = [] } = useQuery(aboutHighlightsQuery);
  const paragraphs = (s?.about_body ?? "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const { lead, tail } = splitHeading(s?.about_heading ?? "Building Tomorrow's Digital Infrastructure");

  return (
    <Section id="about" eyebrow="About me" title={lead} highlight={tail}>
      <div className="grid gap-4 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <Card className="h-full p-7 sm:p-10">
            <div className="space-y-5">
              {paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? "text-lg leading-relaxed text-foreground sm:text-xl" : "text-base leading-relaxed text-muted-foreground sm:text-[17px]"}>{p}</p>
              ))}
            </div>
          </Card>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {highlights.map((h, i) => {
            const Icon = ICON_MAP[h.icon?.toLowerCase()] ?? Code2;
            return (
              <Reveal key={h.id} delay={i * 0.06}>
                <Card className="h-full p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-g1 to-g2 text-white shadow-lg shadow-g1/25">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-semibold">{h.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{h.description}</p>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
