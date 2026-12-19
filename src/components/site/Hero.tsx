import { useQuery } from "@tanstack/react-query";
import type { CSSProperties } from "react";
import { ArrowRight, Download, Github, Linkedin, Mail, MapPin, MessageCircle } from "lucide-react";
import { settingsQuery, footerLinksQuery } from "@/lib/site-data";
import { Card, Container, btn } from "./primitives";

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

function socialIcon(icon: string) {
  const k = icon.toLowerCase();
  if (k === "github") return Github;
  if (k === "linkedin") return Linkedin;
  if (k === "whatsapp") return MessageCircle;
  return Mail;
}

export function socialHref(icon: string, url: string) {
  const k = icon.toLowerCase(), raw = url.trim();
  if (k === "whatsapp") { const digits = raw.replace(/\D/g, ""); return digits ? `https://wa.me/${digits}` : raw; }
  if (k === "mail" || k === "email") return raw.includes(":") ? raw : `mailto:${raw}`;
  if (k === "phone") return raw.includes(":") ? raw : `tel:${raw.replace(/\s/g, "")}`;
  return /^(https?:|mailto:|tel:)/i.test(raw) ? raw : `https://${raw}`;
}

export function Hero({ onContact }: { onContact: () => void }) {
  const { data: s } = useQuery(settingsQuery);
  const { data: links = [] } = useQuery(footerLinksQuery);

  const name = (s?.full_name ?? "Muhammad Shah").trim();
  const titles = s?.titles?.length ? s.titles : ["Full-Stack Developer"];
  const supportMatch = (s?.support ?? "24/7 Support").trim().match(/^(\S+)\s+(.+)$/);

  const stats = [
    { value: `${s?.years_experience ?? 3}+`, label: "Years experience" },
    { value: `${s?.projects_count ?? 10}+`, label: "Projects completed" },
    { value: `${s?.clients_count ?? 5}+`, label: "Happy clients" },
    { value: supportMatch ? supportMatch[1] : "24/7", label: supportMatch ? supportMatch[2] : "Support" },
  ];

  return (
    <section id="top" className="pb-8 pt-6 sm:pt-10">
      <Container>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-6 lg:grid-cols-12">
          {/* Intro */}
          <Card className="rise col-span-2 flex flex-col justify-between gap-10 p-6 sm:p-10 md:col-span-4 lg:col-span-8 lg:row-span-2 lg:p-12" style={d(0)}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                </span>
                {s?.availability || "Available for work"}
              </span>
              {s?.location && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" /> {s.location}
                </span>
              )}
            </div>

            <div>
              <p className="text-base font-semibold text-primary sm:text-lg">Hi, I'm</p>
              <h1 className="mt-1 text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">{name}</h1>
              <div className="mt-5 flex flex-wrap gap-2">
                {titles.map((t) => (
                  <span key={t} className="rounded-lg border bg-background px-3 py-1.5 text-sm font-medium">{t}</span>
                ))}
              </div>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {s?.hero_bio ?? "Crafting secure, scalable, and innovative digital solutions."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button onClick={onContact} className={btn.primary}>
                Let's work together <ArrowRight className="h-4 w-4" />
              </button>
              {s?.resume_url ? (
                <a href={s.resume_url} target="_blank" rel="noreferrer" className={btn.secondary}>
                  <Download className="h-4 w-4" /> Download CV
                </a>
              ) : (
                <a href="#projects" className={btn.secondary}>View projects</a>
              )}
            </div>
          </Card>

          {/* Photo */}
          <Card className="rise relative col-span-2 aspect-[4/5] overflow-hidden p-0 sm:aspect-[16/11] md:col-span-2 md:aspect-auto lg:col-span-4 lg:row-span-2" style={d(0.08)}>
            {s?.avatar_url ? (
              <img
                src={s.avatar_url} alt={name} width={480} height={600} fetchPriority="high" decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-primary/10 text-7xl font-extrabold text-primary">
                {name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2)}
              </div>
            )}
            <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/15 bg-black/45 p-3 text-white backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-4">
              <p className="text-sm font-bold">{name}</p>
              <p className="text-xs text-white/80">{titles[0]}</p>
            </div>
          </Card>

          {/* Stats */}
          {stats.map((st, i) => (
            <Card key={st.label} className="rise col-span-1 p-5 sm:p-6 md:col-span-3 lg:col-span-3" style={d(0.14 + i * 0.05)}>
              <p className="text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">{st.value}</p>
              <p className="mt-1 text-sm font-medium text-muted-foreground">{st.label}</p>
            </Card>
          ))}

          {/* Social links */}
          {links.length > 0 && (
            <Card className="rise col-span-2 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 md:col-span-6 lg:col-span-12" style={d(0.35)}>
              <p className="text-sm font-semibold">Let's connect</p>
              <div className="flex flex-wrap gap-2">
                {links.map((l) => {
                  const Icon = socialIcon(l.icon);
                  const external = !["mail", "email", "phone"].includes(l.icon.toLowerCase());
                  return (
                    <a key={l.id} href={socialHref(l.icon, l.url)} target={external ? "_blank" : undefined} rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border bg-background px-4 py-2.5 text-sm font-medium transition hover:border-primary/40 hover:text-primary">
                      <Icon className="h-4 w-4" /> {l.label}
                    </a>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      </Container>
    </section>
  );
}
