import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Github, Linkedin } from "lucide-react";
import { settingsQuery, skillsQuery } from "@/lib/site-data";
import { Container, EASE } from "./primitives";

function MaskLine({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <span className="anim-mask" style={{ "--d": `${delay}s` } as React.CSSProperties}>{children}</span>
    </span>
  );
}

function RotatingTitle({ titles }: { titles: string[] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (titles.length < 2 || reduce) return;
    const id = setInterval(() => setI((p) => (p + 1) % titles.length), 2800);
    return () => clearInterval(id);
  }, [titles.length, reduce]);
  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={i}
          className="col-start-1 row-start-1 whitespace-nowrap text-foreground"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {titles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function SkillMarquee() {
  const { data } = useQuery(skillsQuery);
  const names = (data?.skills ?? []).map((s) => s.name);
  if (names.length < 4) return null;
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {names.map((n, i) => (
        <li key={`${n}-${i}`} className="flex items-center whitespace-nowrap px-6 text-[clamp(1.25rem,2.4vw,1.9rem)] font-medium tracking-[-0.02em] text-muted-foreground">
          {n}
          <span className="ml-12 text-[0.6em] text-brand-text" aria-hidden>✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="group relative mt-20 overflow-hidden border-y border-line py-6 sm:mt-28 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

export function Hero({ onContact }: { onContact: () => void }) {
  const { data: s } = useQuery(settingsQuery);

  const fullName = (s?.full_name ?? "Muhammad Shah").trim();
  const parts = fullName.split(/\s+/);
  const first = parts.length > 1 ? parts.slice(0, -1).join(" ") : fullName;
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  const titles = s?.titles?.length ? s.titles : ["Full-Stack Developer"];

  return (
    <section id="top" className="relative overflow-hidden pt-32 sm:pt-40 lg:pt-44">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-70" aria-hidden />

      <Container>
        <div className="anim-rise flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground" style={{ "--d": "0.05s" } as React.CSSProperties}>
          <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse-dot" />
            {s?.availability || "Available for work"}
          </span>
          {s?.location && <span>Based in {s.location}</span>}
        </div>

        <div className="mt-10 grid grid-cols-1 items-end gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <h1 className="text-[clamp(3.4rem,10.5vw,9.5rem)] font-medium leading-[0.88] tracking-[-0.055em]">
              <MaskLine delay={0.1}>{first}</MaskLine>
              {last && (
                <MaskLine delay={0.22}>
                  <span className="font-serif font-normal italic tracking-[-0.02em]">{last}</span>
                  <span className="text-brand-text">.</span>
                </MaskLine>
              )}
            </h1>

            <p className="anim-rise mt-8 text-[clamp(1.25rem,2.2vw,1.75rem)] leading-tight tracking-[-0.02em] text-muted-foreground" style={{ "--d": "0.45s" } as React.CSSProperties}>
              <RotatingTitle titles={titles} />
            </p>

            <p className="anim-rise mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg" style={{ "--d": "0.55s" } as React.CSSProperties}>
              {s?.hero_bio ?? "Crafting secure, scalable, and innovative digital solutions."}
            </p>

            <div className="anim-rise mt-10 flex flex-wrap items-center gap-3" style={{ "--d": "0.65s" } as React.CSSProperties}>
              <button
                onClick={onContact}
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand pl-6 pr-5 text-[15px] font-medium text-brand-ink transition-transform active:scale-[0.97]"
              >
                Start a project
                <ArrowUpRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <a href="#projects" className="group inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-[15px] transition-colors hover:border-foreground/30">
                See my work
                <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </a>
              <div className="ml-1 flex items-center gap-1">
                {s?.github_url && (
                  <a href={s.github_url} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid h-12 w-12 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground">
                    <Github className="h-5 w-5" />
                  </a>
                )}
                {s?.linkedin_url && (
                  <a href={s.linkedin_url} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-12 w-12 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground">
                    <Linkedin className="h-5 w-5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <figure
            style={{ "--d": "0.3s" } as React.CSSProperties}
            className="anim-settle mx-auto w-full max-w-[360px] lg:col-span-4 lg:mx-0 lg:ml-auto"
          >
            <div className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-surface">
              {s?.avatar_url ? (
                <img
                  src={s.avatar_url} alt={fullName} loading="eager" fetchPriority="high"
                  className="h-full w-full object-cover grayscale-[40%] transition-[filter,transform] duration-700 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
                />
              ) : (
                <div className="grid h-full w-full place-items-center font-serif text-8xl italic text-muted-foreground">
                  {parts.map((p) => p[0]).join("").slice(0, 2)}
                </div>
              )}
              {/* corner ticks */}
              <span className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-white/70" />
              <span className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-white/70" />
              <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/70" />
              <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/70" />
            </div>
            <figcaption className="mt-3 flex justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <span>Fig. 01 — {fullName}</span>
              <span>{new Date().getFullYear()}</span>
            </figcaption>
          </figure>
        </div>
      </Container>

      <SkillMarquee />
    </section>
  );
}
