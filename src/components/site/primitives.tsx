import { useEffect, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { pageSectionsQuery } from "@/lib/site-data";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

/** Fades in once scrolled into view (see useReveal). */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <div className={cn("reveal", className)} style={{ "--d": `${delay}s` } as CSSProperties}>{children}</div>;
}

/** Glass card with a mouse-following spotlight + glowing border. */
export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("spot glass rounded-3xl text-card-foreground", className)} {...rest}>
      {children}
    </div>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground", className)}>
      {children}
    </span>
  );
}

/** Headings typed in Admin → Page sections replace the built-in ones. */
export function useSectionCopy(key: string) {
  const { data = [] } = useQuery(pageSectionsQuery);
  return data.find((s) => s.key === key);
}

export function Section({
  id, children, className, ...defaults
}: { id: string; eyebrow: string; title: ReactNode; highlight?: string; subtitle?: ReactNode; children: ReactNode; className?: string }) {
  const own = useSectionCopy(id);
  const eyebrow = own?.eyebrow || defaults.eyebrow;
  const subtitle = own?.subtitle || defaults.subtitle;
  const custom = !!(own?.title || own?.highlight);
  const title = custom ? own?.title : defaults.title;
  const highlight = custom ? own?.highlight : defaults.highlight;
  return (
    <section id={id} className={cn("relative py-16 sm:py-24", className)}>
      <Container>
        <Reveal className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <Badge><span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-g1 to-g2" />{eyebrow}</Badge>
          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">
            {title}{highlight && <>{title ? " " : ""}<span className="text-gradient">{highlight}</span></>}
          </h2>
          {subtitle && <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{subtitle}</p>}
        </Reveal>
        {children}
      </Container>
    </section>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border bg-background/50 px-2.5 py-1 text-xs font-medium text-muted-foreground", className)}>
      {children}
    </span>
  );
}

export const btn = {
  glow: "btn-glow inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  ghost: "glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition hover:bg-foreground/[0.06] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  icon: "glass inline-grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
};

/**
 * One lightweight page-level script: reveals `.reveal` elements on scroll and
 * feeds the mouse position to `.spot` cards. No animation library needed.
 */
export function usePageEffects() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.in)"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));

    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.(".spot") as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - r.left}px`);
      card.style.setProperty("--y", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => { io.disconnect(); document.removeEventListener("pointermove", onMove); };
  });
}
