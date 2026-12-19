import { useQuery } from "@tanstack/react-query";
import { Globe, Server, Coins, Shield, Database, Wrench, Code2, Link2, type LucideIcon } from "lucide-react";
import { skillsQuery } from "@/lib/site-data";
import { SkillIcon } from "./SkillIcon";
import { Card, Reveal, Section } from "./primitives";

const CAT_ICON: Record<string, LucideIcon> = {
  frontend: Globe, globe: Globe, backend: Server, server: Server, blockchain: Coins, coins: Coins, link: Link2,
  cybersecurity: Shield, shield: Shield, database: Database, tools: Wrench, wrench: Wrench,
};

export function Skills() {
  const { data } = useQuery(skillsQuery);
  const categories = data?.categories ?? [];
  const skills = data?.skills ?? [];
  if (!categories.length) return null;

  return (
    <Section id="skills" eyebrow="Skills" title="My tech" highlight="stack">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat, ci) => {
          const Icon = CAT_ICON[(cat.icon || "").toLowerCase()] ?? CAT_ICON[cat.name.toLowerCase()] ?? Code2;
          const list = skills.filter((sk) => sk.category_id === cat.id);
          return (
            <Reveal key={cat.id} delay={(ci % 3) * 0.06}>
              <Card className="h-full p-6 sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-g1 to-g2 text-white shadow-lg shadow-g1/20"><Icon className="h-5 w-5" /></span>
                  <h3 className="text-lg font-semibold">{cat.name.charAt(0).toUpperCase() + cat.name.slice(1)}</h3>
                </div>
                <ul className="space-y-4">
                  {list.map((sk) => (
                    <li key={sk.id}>
                      <div className="mb-2 flex items-center gap-2.5 text-sm">
                        <SkillIcon library={sk.icon_library} name={sk.icon_name} className="h-4 w-4 text-muted-foreground" />
                        <span className="flex-1 font-medium">{sk.name}</span>
                        <span className="text-xs font-semibold text-muted-foreground">{sk.level}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                        <div className="h-full rounded-full bg-gradient-to-r from-g1 via-g2 to-g3" style={{ width: `${Math.max(0, Math.min(100, sk.level))}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
