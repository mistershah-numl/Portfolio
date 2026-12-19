import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ArrowDown, Check, Loader2, RotateCcw, Save } from "lucide-react";
import { DEFAULT_GAP, awardsLayout, pageSectionsQuery, settingsQuery, type AwardsLayout, type LayoutConfig } from "@/lib/site-data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { LivePreview } from "./OverviewTab";
import { TabIntro, UpgradeNotice, db } from "./shared";

/** A picture-button: shows what you'd get, with a tick on the chosen one. */
function Choice({ on, onClick, title, text, children }: { on: boolean; onClick: () => void; title: string; text: string; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`relative rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? "border-primary ring-1 ring-primary" : "hover:border-primary/50"}`}>
      {on && <span className="absolute right-3 top-3 z-10 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3.5 w-3.5" /></span>}
      <div className="mb-4 h-28 overflow-hidden rounded-xl bg-muted p-3" aria-hidden>{children}</div>
      <p className="font-semibold">{title}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
    </button>
  );
}

function Numbers<T extends number>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (n: T) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex gap-1" role="group" aria-label={label}>
        {options.map((n) => <Button key={n} type="button" size="sm" variant={n === value ? "default" : "outline"} aria-pressed={n === value} onClick={() => onChange(n)} className="w-10">{n}</Button>)}
      </div>
    </div>
  );
}

const tile = "rounded-md bg-primary/45";

export function LayoutTab() {
  const qc = useQueryClient();
  const { data: s } = useQuery(settingsQuery);
  const { data: sections = [] } = useQuery(pageSectionsQuery);
  const [slideshow, setSlideshow] = useState(true);
  const [awards, setAwards] = useState<AwardsLayout | null>(null);
  const [gap, setGap] = useState(DEFAULT_GAP);
  const [gaps, setGaps] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!s || awards) return;
    setSlideshow(s.hero_config?.slideshow !== false);
    setAwards(awardsLayout(s));
    setGap(s.layout?.gap ?? DEFAULT_GAP);
    setGaps(s.layout?.gaps ?? {});
  }, [s, awards]);

  if (!s || !awards) return <Loader2 className="animate-spin" />;
  if (s.layout === undefined) return <UpgradeNotice feature="Layout & spacing" file="upgrade-layout-admin-lock.sql" />;

  const visible = sections.filter((x) => x.enabled);
  const set = (p: Partial<AwardsLayout>) => setAwards({ ...awards, ...p });

  async function save() {
    setSaving(true);
    const layout: LayoutConfig = { ...s!.layout, awards: awards!, gap, gaps };
    const { error } = await db.from("site_settings").update({ layout, hero_config: { ...s!.hero_config, slideshow } }).eq("id", s!.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    await qc.invalidateQueries({ queryKey: ["settings"] });
    setVersion((v) => v + 1);
    toast.success("Layout saved. Your site is updated.");
  }

  return (
    <div className="space-y-6">
      <TabIntro title="Layout & spacing" action={<Button onClick={save} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save layout</Button>}>
        Choose which version visitors see. Nothing is lost when you switch, so you can change your mind any time.
      </TabIntro>

      <Card className="space-y-4 p-6">
        <h3 className="font-semibold">Top of the page</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice on={slideshow} onClick={() => setSlideshow(true)} title="Picture carousel" text="Pictures slide behind your name.">
            <div className="relative h-full overflow-hidden rounded-lg"><img src="/hero/ribbons-dark.webp" alt="" className="h-full w-full object-cover" /><div className="absolute inset-x-0 bottom-2 flex justify-center gap-1"><i className="h-1 w-5 rounded bg-white" /><i className="h-1 w-1 rounded bg-white/60" /><i className="h-1 w-1 rounded bg-white/60" /></div></div>
          </Choice>
          <Choice on={!slideshow} onClick={() => setSlideshow(false)} title="Classic glow" text="Only the soft colour glow, no pictures.">
            <div className="h-full rounded-lg" style={{ background: "radial-gradient(60% 80% at 15% 20%, #7c5cff99, transparent), radial-gradient(50% 70% at 90% 10%, #06b6d499, transparent), radial-gradient(50% 60% at 55% 80%, #ec489966, transparent), #07080f" }} />
          </Choice>
        </div>
      </Card>

      <Card className="space-y-5 p-6">
        <h3 className="font-semibold">Awards & certifications</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice on={awards.style === "carousel"} onClick={() => set({ style: "carousel" })} title="Sliding" text="Cards slide sideways, with arrows.">
            <div className="grid h-full grid-flow-col gap-2" style={{ gridTemplateRows: `repeat(${awards.rows}, 1fr)`, gridAutoColumns: "34%" }}>{Array.from({ length: awards.rows * 4 }, (_, i) => <i key={i} className={tile} />)}</div>
          </Choice>
          <Choice on={awards.style === "grid"} onClick={() => set({ style: "grid" })} title="All at once" text="Every card visible, in rows down the page.">
            <div className="grid h-full grid-rows-2 gap-2" style={{ gridTemplateColumns: `repeat(${awards.columns}, 1fr)` }}>{Array.from({ length: awards.columns * 2 }, (_, i) => <i key={i} className={tile} />)}</div>
          </Choice>
        </div>
        {awards.style === "carousel"
          ? <Numbers label="Sliding rows" options={[1, 2, 3] as const} value={awards.rows} onChange={(rows) => set({ rows })} />
          : <Numbers label="Cards per row (on a computer)" options={[2, 3, 4] as const} value={awards.columns} onChange={(columns) => set({ columns })} />}
        <label className="flex items-center gap-3 text-sm"><Switch checked={awards.split} onCheckedChange={(split) => set({ split })} />Show awards and certifications separately, each with its own heading</label>
      </Card>

      <Card className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold">Space between sections</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => { setGap(DEFAULT_GAP); setGaps({}); }}><RotateCcw className="mr-2 h-4 w-4" />Back to normal</Button>
        </div>
        <label className="block rounded-xl bg-muted p-4">
          <span className="flex justify-between text-sm font-medium"><span>All sections at once</span><span>{gap}px</span></span>
          <input type="range" min={0} max={400} step={8} value={gap} onChange={(e) => { setGap(Number(e.target.value)); setGaps({}); }} className="mt-2 w-full accent-[var(--primary)]" />
        </label>
        <p className="text-sm text-muted-foreground">Or set one gap on its own. On phones every gap is automatically a third smaller.</p>
        <ul className="divide-y">
          {visible.map((sec, i) => {
            const own = gaps[sec.key];
            const next = visible[i + 1]?.label ?? "Footer";
            return (
              <li key={sec.key} className="grid items-center gap-x-6 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]">
                <span className="flex items-center gap-2 text-sm"><span className="font-medium">{sec.label}</span><ArrowDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><span className="text-muted-foreground">{next}</span></span>
                <input type="range" aria-label={`Space between ${sec.label} and ${next}`} min={0} max={400} step={8} value={own ?? gap} onChange={(e) => setGaps({ ...gaps, [sec.key]: Number(e.target.value) })} className="w-full accent-[var(--primary)]" />
                <span className="flex w-32 items-center justify-end gap-1 text-sm">{own ?? gap}px
                  <Button type="button" size="icon" variant="ghost" className={`h-7 w-7 ${own === undefined ? "invisible" : ""}`} aria-label={`Use the shared gap after ${sec.label}`}
                    onClick={() => { const g = { ...gaps }; delete g[sec.key]; setGaps(g); }}><RotateCcw className="h-3.5 w-3.5" /></Button>
                </span>
              </li>
            );
          })}
        </ul>
        <Button onClick={save} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save layout</Button>
      </Card>

      <LivePreview version={version} />
    </div>
  );
}
