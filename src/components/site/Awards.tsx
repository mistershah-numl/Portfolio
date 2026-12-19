import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Award as AwardIcon, ChevronLeft, ChevronRight, ExternalLink, GraduationCap, Star, Trophy } from "lucide-react";
import { awardsQuery, type Award } from "@/lib/site-data";
import { DocumentLinks, firstImage } from "./Documents";
import { Card, Reveal, Section, btn } from "./primitives";

const isCert = (a: Award) => /certif|course|licen/i.test(a.category);

function Cover({ a }: { a: Award }) {
  const src = a.image_url || firstImage(a.documents);
  const [failed, setFailed] = useState(false);
  const Icon = isCert(a) ? GraduationCap : Trophy;
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
      {src && !failed ? (
        <img src={src} alt={`${a.title} from ${a.issuer}`} loading="lazy" decoding="async" onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top transition duration-700 ease-out group-hover:scale-105" />
      ) : (
        <div className="award-cover flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white" aria-hidden>
          <Icon className="h-10 w-10" strokeWidth={1.5} />
          <span className="text-xl font-semibold leading-tight tracking-tight text-balance">{a.issuer || a.title}</span>
        </div>
      )}
      {a.featured && (
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur"><Star className="h-3 w-3 fill-current" /> Highlight</span>
      )}
    </div>
  );
}

export function Awards() {
  const { data: awards = [] } = useQuery(awardsQuery);
  const categories = useMemo(() => Array.from(new Set(awards.map((a) => a.category))), [awards]);
  const [filter, setFilter] = useState<string | null>(null);
  const list = filter ? awards.filter((a) => a.category === filter) : awards;

  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const el = track.current; if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, list.length]);

  const move = useCallback((dir: 1 | -1) => {
    const el = track.current; if (!el) return;
    const step = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 320;
    const atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    el.scrollTo({ left: dir === 1 && atEnd ? 0 : el.scrollLeft + dir * (step + 20), behavior: "smooth" });
  }, []);

  // Advances by itself while on screen; stops for good once the visitor takes over.
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    const el = track.current;
    if (!el || touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    const id = setInterval(() => { if (visible && !document.hidden && !el.matches(":hover")) move(1); }, 5000);
    return () => { io.disconnect(); clearInterval(id); };
  }, [touched, move, list.length]);

  if (!awards.length) return null;
  const stop = () => setTouched(true);
  const overflow = !(edge.start && edge.end);

  return (
    <Section id="awards" eyebrow="Recognition" title="Awards &" highlight="certifications">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter awards">
          {categories.length > 1 && [null, ...categories].map((c) => (
            <button key={c ?? "all"} aria-pressed={filter === c}
              onClick={() => { stop(); setFilter(c); track.current?.scrollTo({ left: 0 }); }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === c ? "bg-foreground text-background" : "glass text-muted-foreground hover:text-foreground"}`}>
              {c ?? "All"} <span className="opacity-60">{c ? awards.filter((a) => a.category === c).length : awards.length}</span>
            </button>
          ))}
        </div>
        {overflow && (
          <div className="flex gap-2 max-sm:hidden">
            <button onClick={() => { stop(); move(-1); }} disabled={edge.start} className={`${btn.icon} disabled:opacity-35`} aria-label="Previous awards"><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => { stop(); move(1); }} className={btn.icon} aria-label="Next awards"><ChevronRight className="h-5 w-5" /></button>
          </div>
        )}
      </div>

      <Reveal>
        <div ref={track} onScroll={measure} onPointerDown={stop} onWheel={(e) => Math.abs(e.deltaX) > 4 && stop()} onFocus={stop}
          tabIndex={0} role="region" aria-label="Awards and certifications"
          className={`no-scrollbar award-track -mx-4 -mb-8 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-4 px-4 pb-14 pt-1 focus-visible:outline-none lg:-mx-10 lg:scroll-px-10 lg:px-10 ${edge.start ? "at-start" : ""} ${edge.end ? "at-end" : ""}`}>
          {list.map((a) => (
            <Card key={a.id} className="group flex w-[82vw] max-w-[340px] shrink-0 snap-start flex-col p-2">
              <Cover a={a} />
              <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
                <div className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><AwardIcon className="h-3.5 w-3.5 text-primary" />{a.category}</span>
                  {a.date_label && <span>{a.date_label}</span>}
                </div>
                <h3 className="mt-3 text-lg font-semibold leading-snug">{a.title}</h3>
                {a.issuer && <p className="mt-1 text-sm font-medium text-primary">{a.issuer}</p>}
                {a.description && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a.description}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 empty:hidden [&:not(:empty)]:pt-5">
                  <DocumentLinks docs={a.documents} owner={[a.title, a.issuer].filter(Boolean).join(", ")} />
                  {a.url && /^https?:\/\//i.test(a.url) && (
                    <a href={a.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition hover:text-foreground">Verify <ExternalLink className="h-3.5 w-3.5" /></a>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
