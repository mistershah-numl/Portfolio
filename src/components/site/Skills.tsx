import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Globe, Server, Coins, Shield, Database, Wrench, Code2, Link2, type LucideIcon } from "lucide-react";
import { skillsQuery } from "@/lib/site-data";
import { IconPreview } from "@/components/admin/IconPicker";
import { Container, EASE, Em, Reveal, SectionHeader, pad2 } from "./primitives";

const CAT_ICON: Record<string, LucideIcon> = {
  frontend: Globe, globe: Globe, backend: Server, server: Server, blockchain: Coins, coins: Coins, link: Link2,
  cybersecurity: Shield, shield: Shield, database: Database, tools: Wrench, wrench: Wrench,
};

function Meter({ level, delay }: { level: number; delay: number }) {
  return (
    <div className="relative h-px w-full bg-line">
      <motion.div
        className="absolute inset-y-0 left-0 origin-left bg-brand-text"
        style={{ width: `${Math.max(0, Math.min(100, level))}%` }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: EASE, delay }}
      />
    </div>
  );
}

export function Skills({ n }: { n?: number }) {
  const { data } = useQuery(skillsQuery);
  const categories = data?.categories ?? [];
  const skills = data?.skills ?? [];
  if (!categories.length) return null;

  return (
    <section id="skills" className="py-24 sm:py-32">
      <Container>
        <SectionHeader
          n={n} label="Skills"
          title={<>The <Em>toolkit</Em> behind the work</>}
          aside={<span>{pad2(skills.length)} tools</span>}
        />

        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-line sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat, ci) => {
            const Icon = CAT_ICON[(cat.icon || "").toLowerCase()] ?? CAT_ICON[cat.name.toLowerCase()] ?? Code2;
            const list = skills.filter((sk) => sk.category_id === cat.id);
            return (
              <Reveal key={cat.id} delay={(ci % 3) * 0.06} className="-mb-px -mr-px border-b border-r border-line p-7 sm:p-8">
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-foreground/[0.05] text-brand-text">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <h3 className="text-lg font-medium tracking-[-0.02em]">{cat.name.charAt(0).toUpperCase() + cat.name.slice(1)}</h3>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">{pad2(list.length)}</span>
                </div>

                <ul className="space-y-5">
                  {list.map((sk, i) => (
                    <li key={sk.id} className="group">
                      <div className="mb-2.5 flex items-center gap-2.5">
                        <span className="text-muted-foreground transition-colors group-hover:text-foreground">
                          {sk.icon_name ? <IconPreview library={sk.icon_library} name={sk.icon_name} className="h-4 w-4" /> : <Code2 className="h-4 w-4" />}
                        </span>
                        <span className="flex-1 text-[15px]">{sk.name}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">{sk.level}</span>
                      </div>
                      <Meter level={sk.level} delay={0.15 + i * 0.06} />
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
