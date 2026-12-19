import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Loader2, Save, Trash2, Upload, X } from "lucide-react";
import { isMissingTable, settingsQuery, type HeroConfig, type HeroSlide } from "@/lib/site-data";
import { BUILT_IN_SLIDES } from "@/components/site/HeroBackdrop";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { F, OrderButtons, TabIntro, UpgradeNotice, db, removeRow, uploadTo } from "./shared";

const FOCUS = [["center", "Middle"], ["top", "Top"], ["bottom", "Bottom"], ["left", "Left"], ["right", "Right"]];

export function HeroTab() {
  const qc = useQueryClient();
  const { data: slides, isLoading, error } = useQuery({
    queryKey: ["hero_slides", "all"],
    queryFn: async (): Promise<HeroSlide[] | null> => {
      const { data, error } = await db.from("hero_slides").select("*").order("sort_order");
      if (isMissingTable(error)) return null;
      if (error) throw error;
      return data as HeroSlide[];
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["hero_slides"] });
  const [busy, setBusy] = useState<string | null>(null);

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    let order = Math.max(0, ...(slides ?? []).map((s) => s.sort_order));
    let ok = 0;
    for (const [i, file] of files.entries()) {
      setBusy(files.length > 1 ? `Adding ${i + 1} of ${files.length}…` : "Adding…");
      try {
        const { url } = await uploadTo("hero", file, 2000);
        const { error } = await db.from("hero_slides").insert({ image_url: url, sort_order: (order += 10) });
        if (error) throw error;
        ok++;
      } catch (err) { toast.error(`${file.name}: ${(err as Error).message}`); }
    }
    setBusy(null);
    if (ok) { toast.success(ok === 1 ? "Picture added" : `${ok} pictures added`); refresh(); }
  }

  if (isLoading) return <Loader2 className="animate-spin" />;
  if (error) return <p className="text-sm text-destructive">{(error as Error).message}</p>;
  if (!slides) return <UpgradeNotice feature="The hero carousel" />;

  return (
    <div className="space-y-6">
      <TabIntro title="Hero carousel" action={
        <label className="cursor-pointer">
          <input type="file" accept="image/*" multiple className="hidden" onChange={upload} disabled={!!busy} />
          <Button asChild><span>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}{busy ?? "Add pictures"}</span></Button>
        </label>
      }>
        Add as many pictures as you like; you can choose several at once. Wide photos (landscape) work best; big files are shrunk for you.
      </TabIntro>

      {slides.length === 0 && (
        <Card className="space-y-3 p-5">
          <p className="text-sm text-muted-foreground">You haven't added pictures yet, so visitors see this built-in artwork. It disappears as soon as you add your first picture.</p>
          <div className="grid grid-cols-3 gap-3">{BUILT_IN_SLIDES.map((s) => <img key={s.id} src={s.image_url} alt="" className="aspect-video w-full rounded-lg object-cover" />)}</div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {slides.map((s, i) => (
          <SlideCard key={s.id} s={s} onDone={refresh} order={<OrderButtons table="hero_slides" items={slides} index={i} onDone={refresh} />} />
        ))}
      </div>

      <HeroOptions />
    </div>
  );
}

function SlideCard({ s, onDone, order }: { s: HeroSlide; onDone: () => void; order: React.ReactNode }) {
  const [caption, setCaption] = useState(s.caption ?? "");
  const [busy, setBusy] = useState(false);
  async function update(row: Partial<HeroSlide>, message?: string) {
    const { error } = await db.from("hero_slides").update(row).eq("id", s.id);
    if (error) { toast.error(error.message); return; }
    if (message) toast.success(message);
    onDone();
  }
  async function lightVersion(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try { const { url } = await uploadTo("hero", file, 2000); await update({ light_image_url: url }, "Light-mode picture set"); }
    catch (err) { toast.error((err as Error).message); }
    setBusy(false);
  }
  return (
    <Card className={`space-y-3 p-4 ${s.enabled ? "" : "opacity-60"}`}>
      <div className="relative">
        <img src={s.image_url} alt="" className="aspect-video w-full rounded-lg object-cover" style={{ objectPosition: s.focus }} />
        {s.light_image_url && (
          <div className="absolute bottom-2 right-2 w-1/3">
            <img src={s.light_image_url} alt="" className="aspect-video w-full rounded-md border-2 border-white object-cover shadow-lg" />
            <button type="button" aria-label="Remove light-mode picture" onClick={() => update({ light_image_url: null })} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-black/80 text-white"><X className="h-3.5 w-3.5" /></button>
          </div>
        )}
      </div>
      <Input aria-label="Caption" placeholder="Caption (optional)" value={caption} onChange={(e) => setCaption(e.target.value)}
        onBlur={() => caption !== (s.caption ?? "") && update({ caption: caption.trim() || null }, "Caption saved")} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
      <div className="flex flex-wrap items-center gap-2">
        <Select value={s.focus} onValueChange={(focus) => update({ focus })}>
          <SelectTrigger className="h-9 w-32" aria-label="Part of the picture to keep in view"><SelectValue /></SelectTrigger>
          <SelectContent>{FOCUS.map(([v, l]) => <SelectItem key={v} value={v}>Keep {l.toLowerCase()}</SelectItem>)}</SelectContent>
        </Select>
        <label className="cursor-pointer">
          <input type="file" accept="image/*" className="hidden" onChange={lightVersion} disabled={busy} />
          <Button asChild variant="outline" size="sm"><span>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{s.light_image_url ? "Change" : "Add"} light version</span></Button>
        </label>
        <div className="ml-auto flex items-center gap-1">
          <Switch checked={s.enabled} aria-label="Show this picture" onCheckedChange={(enabled) => update({ enabled })} />
          {order}
          <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Delete picture" onClick={() => removeRow("hero_slides", s.id, "this picture", onDone)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
    </Card>
  );
}

type Options = Required<Omit<HeroConfig, "avatar">>;
const DEFAULTS: Options = {
  slideshow: true, autoplay: true, interval_s: 7, overlay: 45, controls: true, greeting: "Hi, I'm", primary_cta: "Let's work together", secondary_cta: "Download CV",
};

function HeroOptions() {
  const qc = useQueryClient();
  const { data } = useQuery(settingsQuery);
  const [f, setF] = useState<Options | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (data && !f) setF({ ...DEFAULTS, ...data.hero_config }); }, [data, f]);
  if (!f || !data) return null;

  async function save() {
    setSaving(true);
    const { error } = await db.from("site_settings").update({ hero_config: { ...f, avatar: data!.hero_config?.avatar } }).eq("id", data!.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Hero saved"); qc.invalidateQueries({ queryKey: ["settings"] });
  }
  const toggle = (k: "slideshow" | "autoplay" | "controls", text: string) => (
    <label className="flex items-center gap-2 text-sm"><Switch checked={f[k]} onCheckedChange={(v) => setF({ ...f, [k]: v })} />{text}</label>
  );
  return (
    <Card className="space-y-5 p-6">
      <h3 className="font-semibold">Hero options</h3>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        {toggle("slideshow", "Show pictures behind my name")}
        {toggle("autoplay", "Change automatically")}
        {toggle("controls", "Show arrows and dots")}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <F label={`Seconds per picture: ${f.interval_s}`}><input type="range" min={3} max={30} value={f.interval_s} onChange={(e) => setF({ ...f, interval_s: Number(e.target.value) })} className="w-full accent-[var(--primary)]" /></F>
        <F label={`Dim pictures behind the text: ${f.overlay}%`}><input type="range" min={0} max={90} step={5} value={f.overlay} onChange={(e) => setF({ ...f, overlay: Number(e.target.value) })} className="w-full accent-[var(--primary)]" /></F>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <F label="Greeting before your name"><Input value={f.greeting} onChange={(e) => setF({ ...f, greeting: e.target.value })} /></F>
        <F label="Main button"><Input value={f.primary_cta} onChange={(e) => setF({ ...f, primary_cta: e.target.value })} /></F>
        <F label="Second button"><Input value={f.secondary_cta} onChange={(e) => setF({ ...f, secondary_cta: e.target.value })} /></F>
      </div>
      <Button onClick={save} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save hero options</Button>
    </Card>
  );
}
