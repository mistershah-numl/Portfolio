import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Shared easing: fast start, long soft landing. */
export const EASE = [0.22, 1, 0.36, 1] as const;

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10", className)}>{children}</div>;
}

/** Fades content up once when it scrolls into view. */
export function Reveal({
  children, className, delay = 0, y = 18,
}: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Italic serif accent used inside headings. */
export function Em({ children }: { children: ReactNode }) {
  return <em className="font-serif font-normal italic tracking-[-0.01em]">{children}</em>;
}

export function SectionHeader({
  n, label, title, aside,
}: { n?: number; label: string; title?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-12 sm:mb-16">
      <Reveal className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        {n != null && <span className="text-brand-text">({String(n).padStart(2, "0")})</span>}
        <span>{label}</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
        {aside}
      </Reveal>
      {title && (
        <Reveal delay={0.06}>
          <h2 className="mt-7 max-w-4xl text-[clamp(2.4rem,5.6vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.04em] text-balance">
            {title}
          </h2>
        </Reveal>
      )}
    </div>
  );
}

/** Counts up from 0 the first time it scrolls into view (shows the final value before JS loads). */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(value);
  useEffect(() => {
    if (!inView || reduce) { setN(value); return; }
    const controls = animate(0, value, { duration: 1.6, ease: EASE, onUpdate: (v) => setN(Math.round(v)) });
    return () => controls.stop();
  }, [inView, value, reduce]);
  return <span ref={ref} className={className}>{n}</span>;
}

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}
