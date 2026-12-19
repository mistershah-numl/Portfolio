import { useQuery } from "@tanstack/react-query";
import {
  Code2, Coins, Shield, Cloud, Cpu, Database, Globe, Lock, Rocket, Server, Smartphone, Sparkles, Wrench,
  type LucideIcon,
} from "lucide-react";
import { settingsQuery, aboutHighlightsQuery } from "@/lib/site-data";
import { Card, Section } from "./primitives";

const ICON_MAP: Record<string, LucideIcon> = {
  code: Code2, code2: Code2, coins: Coins, shield: Shield, cloud: Cloud,
  cpu: Cpu, database: Database, globe: Globe, lock: Lock, rocket: Rocket,
  server: Server, smartphone: Smartphone, sparkles: Sparkles, wrench: Wrench,
};

export function About() {
  const { data: s } = useQuery(settingsQuery);
  const { data: highlights = [] } = useQuery(aboutHighlightsQuery);
  const paragraphs = (s?.about_body ?? "").split(/\n+/).map((p) => p.trim()).filter(Boolean);

  return (
    <Section id="about" eyebrow="About me" title={s?.about_heading ?? "Building Tomorrow's Digital Infrastructure"}>
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="p-6 sm:p-10 lg:col-span-3">
          <div className="space-y-5">
            {paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? "text-lg font-medium leading-relaxed sm:text-xl" : "text-base leading-relaxed text-muted-foreground sm:text-[17px]"}>
                {p}
              </p>
            ))}
          </div>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {highlights.map((h) => {
            const Icon = ICON_MAP[h.icon?.toLowerCase()] ?? Code2;
            return (
              <Card key={h.id} className="p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-bold">{h.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{h.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
