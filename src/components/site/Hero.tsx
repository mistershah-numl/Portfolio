import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, Download, Github, Linkedin, Mail, MapPin, MessageCircle } from "lucide-react";
import { settingsQuery, footerLinksQuery, skillsQuery } from "@/lib/site-data";
import { SkillIcon } from "./SkillIcon";
import { HeroArrows, HeroControls, HeroPictures, useHeroSlides } from "./HeroBackdrop";
import { Badge, Container, btn } from "./primitives";

const d = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export function socialHref(icon: string, url: string) {
  const k = icon.toLowerCase(), raw = url.trim();
  if (k === "whatsapp") { const digits = raw.replace(/\D/g, ""); return digits ? `https://wa.me/${digits}` : raw; }
  if (k === "mail" || k === "email") return raw.includes(":") ? raw : `mailto:${raw}`;
  if (k === "phone") return raw.includes(":") ? raw : `tel:${raw.replace(/\s/g, "")}`;
  return /^(https?:|mailto:|tel:)/i.test(raw) ? raw : `https://${raw}`;
}

export function socialIcon(icon: string) {
  const k = icon.toLowerCase();
  if (k === "github") return Github;
  if (k === "linkedin") return Linkedin;
  if (k === "whatsapp") return MessageCircle;
  return Mail;
}

function RotatingTitle({ titles }: { titles: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (titles.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((p) => (p + 1) % titles.length), 2600);
    return () => clearInterval(id);
  }, [titles.length]);
  return <span key={i} className="title-in text-gradient font-semibold">{titles[i]}</span>;
}

function SkillMarquee() {
  const { data } = useQuery(skillsQuery);
  const skills = data?.skills ?? [];
  if (skills.length < 4) return null;
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-3 pr-3" aria-hidden={hidden || undefined}>
      {skills.map((sk) => (
        <li key={sk.id} className="glass flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-muted-foreground">
          <SkillIcon library={sk.icon_library} name={sk.icon_name} />
          {sk.name}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee-wrap relative mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] sm:mt-12">
      <div className="marquee flex w-max">{row(false)}{row(true)}</div>
    </div>
  );
}

export function Hero({ onContact }: { onContact: () => void }) {
  const { data: s } = useQuery(settingsQuery);
  const { data: links = [] } = useQuery(footerLinksQuery);
  const slides = useHeroSlides();
  const cfg = s?.hero_config ?? {};

  const name = (s?.full_name ?? "Muhammad Shah").trim();
  const titles = s?.titles?.length ? s.titles : ["Full-Stack Developer"];
  const support = (s?.support ?? "24/7 Support").trim().match(/^(\S+)\s+(.+)$/);
  const stats = [
    { value: `${s?.years_experience ?? 3}+`, label: "Years experience" },
    { value: `${s?.projects_count ?? 10}+`, label: "Projects delivered" },
    { value: `${s?.clients_count ?? 5}+`, label: "Happy clients" },
    { value: support ? support[1] : "24/7", label: support ? support[2] : "Support" },
  ];

  return (
    <section id="top" className="relative isolate overflow-hidden pb-16 pt-28 sm:pb-20 sm:pt-36">
      <HeroPictures h={slides} />
      <div className="aurora" aria-hidden />
      <div className="dots" aria-hidden />
      <HeroArrows h={slides} />

      <Container className="text-center">
        {/* Avatar with spinning gradient ring */}
        <div className="rise mx-auto w-fit" style={d(0)}>
          <div className="ring-spin rounded-full p-[3px]">
            <div className="rounded-full bg-background p-1">
              {s?.avatar_url ? (
                <img src={s.avatar_url} alt={name} width={112} height={112} fetchPriority="high" decoding="async"
                  className="h-24 w-24 rounded-full object-cover object-top sm:h-28 sm:w-28" />
              ) : (
                <div className="grid h-24 w-24 place-items-center rounded-full bg-muted text-3xl font-bold sm:h-28 sm:w-28">
                  {name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2)}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rise mt-6 flex flex-wrap items-center justify-center gap-2" style={d(0.08)}>
          <Badge>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            <span className="text-foreground">{s?.availability || "Available for work"}</span>
          </Badge>
          {s?.location && <Badge><MapPin className="h-3.5 w-3.5" />{s.location}</Badge>}
        </div>

        <h1 className="rise mx-auto mt-7 max-w-4xl text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl" style={d(0.16)}>
          {cfg.greeting || "Hi, I'm"} <span className="text-gradient">{name}</span>
        </h1>

        <p className="rise mt-5 text-lg text-muted-foreground sm:text-2xl" style={d(0.24)}>
          <RotatingTitle titles={titles} />
        </p>

        <p className="rise mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg" style={d(0.3)}>
          {s?.hero_bio ?? "Crafting secure, scalable, and innovative digital solutions."}
        </p>

        <div className="rise mt-9 flex flex-wrap items-center justify-center gap-3" style={d(0.38)}>
          <button onClick={onContact} className={btn.glow}>{cfg.primary_cta || "Let's work together"} <ArrowRight className="h-4 w-4" /></button>
          {s?.resume_url ? (
            <a href={s.resume_url} target="_blank" rel="noreferrer" className={btn.ghost}><Download className="h-4 w-4" /> {cfg.secondary_cta || "Download CV"}</a>
          ) : (
            <a href="#projects" className={btn.ghost}>{cfg.secondary_cta || "View my work"}</a>
          )}
        </div>

        {links.length > 0 && (
          <div className="rise mt-6 flex items-center justify-center gap-2" style={d(0.44)}>
            {links.map((l) => {
              const Icon = socialIcon(l.icon);
              const external = !["mail", "email", "phone"].includes(l.icon.toLowerCase());
              return (
                <a key={l.id} href={socialHref(l.icon, l.url)} target={external ? "_blank" : undefined} rel="noreferrer" aria-label={l.label} title={l.label} className={btn.icon}>
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              );
            })}
          </div>
        )}

        {/* Stats */}
        <div className="rise mx-auto mt-14 grid max-w-4xl grid-cols-2 overflow-hidden rounded-3xl glass sm:grid-cols-4" style={d(0.5)}>
          {stats.map((st, i) => (
            <div key={st.label} className={`px-4 py-6 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}>
              <p className="text-gradient text-3xl font-bold sm:text-4xl">{st.value}</p>
              <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">{st.label}</p>
            </div>
          ))}
        </div>

        <HeroControls h={slides} />
      </Container>

      <SkillMarquee />
    </section>
  );
}
