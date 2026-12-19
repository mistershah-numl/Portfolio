import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { heroSlidesQuery, settingsQuery, type HeroSlide } from "@/lib/site-data";
import { btn } from "./primitives";

/** Original artwork shown until you add your own pictures in Admin → Hero carousel. */
export const BUILT_IN_SLIDES: HeroSlide[] = ["ribbons", "blocks", "horizon"].map((n, i) => ({
  id: `built-in-${n}`, image_url: `/hero/${n}-dark.webp`, light_image_url: `/hero/${n}-light.webp`,
  caption: null, focus: "center", enabled: true, sort_order: i,
}));

/** Slide state shared by the pictures (behind the text) and the controls (in front of it). */
export function useHeroSlides() {
  const { data: own = [] } = useQuery(heroSlidesQuery);
  const { data: s } = useQuery(settingsQuery);
  const cfg = s?.hero_config ?? {};
  const on = cfg.slideshow !== false;
  const slides = on ? (own.length ? own : BUILT_IN_SLIDES) : [];
  const seconds = Math.min(30, Math.max(3, cfg.interval_s ?? 7));
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);
  const count = slides.length;
  const current = count ? index % count : 0;
  const playing = canAnimate && !paused && count > 1;

  // Autoplay starts only in the browser, and never for visitors who prefer reduced motion.
  useEffect(() => {
    setCanAnimate(cfg.autoplay !== false && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [cfg.autoplay]);

  const go = useCallback((to: number) => setIndex(count ? (to + count) % count : 0), [count]);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => { if (!document.hidden) go(current + 1); else setIndex(current); }, seconds * 1000);
    const onVisible = () => { if (!document.hidden) go(current + 1); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearTimeout(id); document.removeEventListener("visibilitychange", onVisible); };
  }, [playing, current, seconds, go]);

  return {
    slides, current, count, seconds, playing, go,
    canAutoplay: canAnimate, toggle: () => setPaused((p) => !p),
    showControls: cfg.controls !== false && count > 1,
    overlay: Math.min(90, Math.max(0, cfg.overlay ?? 45)),
  };
}
type Slides = ReturnType<typeof useHeroSlides>;

export function HeroPictures({ h }: { h: Slides }) {
  // Only the visible picture is downloaded first; the next one is fetched once the page is idle.
  // At most three are kept on the page (leaving, showing, coming), so any number of pictures stays fast.
  const [seen, setSeen] = useState<number[]>([0]);
  useEffect(() => {
    const next = h.count ? (h.current + 1) % h.count : 0;
    setSeen((p) => [...p.filter((i) => i !== h.current).slice(-1), h.current]);
    const id = setTimeout(() => setSeen([h.current, next]), 2000);
    return () => clearTimeout(id);
  }, [h.current, h.count]);

  if (!h.count) return null;
  // Photos without a light version are often dark, so light mode washes them out more to keep text readable
  const lightCover = h.slides[h.current].light_image_url ? h.overlay : Math.max(h.overlay, 76);
  return (
    <div className="hero-pictures" aria-hidden style={{ "--cover-dark": `${h.overlay}%`, "--cover-light": `${lightCover}%` } as CSSProperties}>
      {h.slides.map((sl, i) => {
        if (!seen.includes(i) && i !== h.current) return null;
        const pos = { objectPosition: sl.focus || "center" };
        return (
          <div key={sl.id} className={`hero-slide ${i === h.current ? "is-on" : ""}`}>
            {sl.light_image_url ? (
              <>
                <img src={sl.image_url} alt="" loading="lazy" decoding="async" style={pos} className="hidden dark:block" />
                <img src={sl.light_image_url} alt="" loading="lazy" decoding="async" style={pos} className="dark:hidden" />
              </>
            ) : (
              <img src={sl.image_url} alt="" loading={i ? "lazy" : "eager"} decoding="async" style={pos} />
            )}
          </div>
        );
      })}
      <div className="hero-scrim" />
    </div>
  );
}

export function HeroArrows({ h }: { h: Slides }) {
  if (!h.showControls) return null;
  const cls = `${btn.icon} absolute top-[46vh] z-10 h-12 w-12 max-lg:hidden`;
  return (
    <>
      <button onClick={() => h.go(h.current - 1)} className={`${cls} left-6`} aria-label="Previous background"><ChevronLeft className="h-5 w-5" /></button>
      <button onClick={() => h.go(h.current + 1)} className={`${cls} right-6`} aria-label="Next background"><ChevronRight className="h-5 w-5" /></button>
    </>
  );
}

/** With more pictures than this, a "3 / 24" counter replaces the dots. */
const MAX_DOTS = 8;
const step = "grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition hover:text-foreground";

export function HeroControls({ h }: { h: Slides }) {
  const caption = h.slides[h.current]?.caption;
  if (!h.showControls && !caption) return null;
  return (
    <div className="mt-8 flex flex-col items-center gap-3">
      {caption && <p key={h.current} className="title-in text-sm font-medium text-foreground/80">{caption}</p>}
      {h.showControls && (
        <div className="glass flex items-center gap-1 rounded-full p-1" role="group" aria-label="Background slideshow">
          {h.count > MAX_DOTS ? (
            <>
              <button onClick={() => h.go(h.current - 1)} className={step} aria-label="Previous picture"><ChevronLeft className="h-4 w-4" /></button>
              <span className="min-w-16 text-center text-xs font-medium tabular-nums">
                {h.current + 1} / {h.count}
                <span className="mt-1 block h-1 overflow-hidden rounded-full bg-foreground/20"><span key={`${h.current}-${h.playing}`} className={`block h-full rounded-full bg-gradient-to-r from-g1 to-g2 ${h.playing ? "slide-progress" : ""}`} style={{ animationDuration: `${h.seconds}s` }} /></span>
              </span>
              <button onClick={() => h.go(h.current + 1)} className={step} aria-label="Next picture"><ChevronRight className="h-4 w-4" /></button>
            </>
          ) : h.slides.map((sl, i) => (
            <button key={sl.id} onClick={() => h.go(i)} aria-label={`Show background ${i + 1} of ${h.count}`} aria-current={i === h.current}
              className="grid h-8 place-items-center px-1.5">
              <span className={`block h-1.5 overflow-hidden rounded-full bg-foreground/20 transition-all duration-500 ${i === h.current ? "w-9" : "w-1.5"}`}>
                {i === h.current && (
                  <span key={`${h.current}-${h.playing}`} className={`block h-full rounded-full bg-gradient-to-r from-g1 to-g2 ${h.playing ? "slide-progress" : ""}`} style={{ animationDuration: `${h.seconds}s` }} />
                )}
              </span>
            </button>
          ))}
          {h.canAutoplay && (
            <button onClick={h.toggle} className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition hover:text-foreground" aria-label={h.playing ? "Pause slideshow" : "Play slideshow"}>
              {h.playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
