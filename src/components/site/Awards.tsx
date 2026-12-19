import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Award as AwardIcon, ChevronLeft, ChevronRight, ExternalLink, GraduationCap, Star, Trophy } from "lucide-react";
import { awardsLayout, awardsQuery, settingsQuery, type Award } from "@/lib/site-data";
import { DocumentLinks, firstImage } from "./Documents";
import { Card, Reveal, Section, btn } from "./primitives";

const isCert = (a: Award) => /certif|course|licen/i.test(a.category);

/** "Award" → "Awards", used as the small heading when types are shown separately. */
const plural = (c: string) => (/(s|sh|ch)$/i.test(c) ? c : /[^aeiou]y$/i.test(c) ? `${c.slice(0, -1)}ies` : `${c}s`);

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

function AwardCard({ a }: { a: Award }) {
  return (
    <Card className="group flex h-full snap-start flex-col p-2">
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
  );
}

const ROWS = { 1: "grid-rows-1", 2: "grid-rows-2", 3: "grid-rows-3" };
const COLUMNS = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

/** Sliding rows. Moves by itself while on screen; stops for good once the visitor takes over. */
function AwardSlider({ list, rows, label, head }: { list: Award[]; rows: 1 | 2 | 3; label: string; head: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [touched, setTouched] = useState(false);
  const stop = () => setTouched(true);
  // Never more rows than there are cards to fill them
  const shown = Math.min(rows, Math.max(1, list.length)) as 1 | 2 | 3;

  const measure = useCallback(() => {
    const el = track.current; if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, list]);

  const move = useCallback((dir: 1 | -1) => {
    const el = track.current; if (!el) return;
    const step = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 320;
    const atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    el.scrollTo({ left: dir === 1 && atEnd ? 0 : el.scrollLeft + dir * (step + 20), behavior: "smooth" });
  }, []);
  useEffect(() => {
    const el = track.current;
    if (!el || touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    const id = setInterval(() => { if (visible && !document.hidden && !el.matches(":hover")) move(1); }, 5000);
    return () => { io.disconnect(); clearInterval(id); };
  }, [touched, move, list]);

  return (
    <div onClickCapture={stop}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        {head}
        {!(edge.start && edge.end) && (
          <div className="ml-auto flex gap-2 max-sm:hidden">
            <button onClick={() => move(-1)} disabled={edge.start} className={`${btn.icon} disabled:opacity-35`} aria-label={`Previous: ${label}`}><ChevronLeft className="h-5 w-5" /></button>
            <button onClick={() => move(1)} className={btn.icon} aria-label={`Next: ${label}`}><ChevronRight className="h-5 w-5" /></button>
          </div>
        )}
      </div>
      <div ref={track} onScroll={measure} onPointerDown={stop} onWheel={(e) => Math.abs(e.deltaX) > 4 && stop()} onFocus={stop}
        tabIndex={0} role="region" aria-label={label}
        className={`no-scrollbar award-track -mx-4 -mb-8 grid snap-x snap-mandatory grid-flow-col ${ROWS[shown]} auto-cols-[min(82vw,340px)] gap-5 overflow-x-auto scroll-px-4 px-4 pb-14 pt-1 focus-visible:outline-none lg:-mx-10 lg:scroll-px-10 lg:px-10 ${edge.start ? "at-start" : ""} ${edge.end ? "at-end" : ""}`}>
        {list.map((a) => <AwardCard key={a.id} a={a} />)}
      </div>
    </div>
  );
}

export function Awards() {
  const { data: awards = [] } = useQuery(awardsQuery);
  const { data: s } = useQuery(settingsQuery);
  const { style, rows, columns, split } = awardsLayout(s);
  const categories = useMemo(() => Array.from(new Set(awards.map((a) => a.category))), [awards]);
  const [filter, setFilter] = useState<string | null>(null);
  const filtered = useMemo(() => (filter ? awards.filter((a) => a.category === filter) : awards), [awards, filter]);
  const groups = useMemo(() => categories.map((c) => ({ c, list: awards.filter((a) => a.category === c) })), [awards, categories]);
  if (!awards.length) return null;

  const block = (list: Award[], label: string, head: ReactNode) => style === "grid" ? (
    <>
      {head && <div className="mb-6">{head}</div>}
      <div className={`grid gap-5 ${COLUMNS[columns]}`}>{list.map((a) => <AwardCard key={a.id} a={a} />)}</div>
    </>
  ) : <AwardSlider list={list} rows={rows} label={label} head={head} />;

  const chips = categories.length > 1 && (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter awards">
      {[null, ...categories].map((c) => (
        <button key={c ?? "all"} aria-pressed={filter === c} onClick={() => setFilter(c)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition ${filter === c ? "bg-foreground text-background" : "glass text-muted-foreground hover:text-foreground"}`}>
          {c ?? "All"} <span className="opacity-60">{c ? awards.filter((a) => a.category === c).length : awards.length}</span>
        </button>
      ))}
    </div>
  );

  return (
    <Section id="awards" eyebrow="Recognition" title="Awards &" highlight="certifications">
      {split && categories.length > 1 ? (
        <div className="space-y-14">
          {groups.map(({ c, list }) => (
            <Reveal key={c}>{block(list, plural(c), <h3 className="text-2xl font-semibold tracking-tight">{plural(c)}</h3>)}</Reveal>
          ))}
        </div>
      ) : <Reveal>{block(filtered, "Awards and certifications", chips)}</Reveal>}
    </Section>
  );
}
