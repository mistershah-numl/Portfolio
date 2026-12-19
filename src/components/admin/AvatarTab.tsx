import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, RotateCcw, Save } from "lucide-react";
import { settingsQuery, type AvatarConfig } from "@/lib/site-data";
import { AVATAR_DECOR, AVATAR_DEFAULTS, AVATAR_SHAPES, AVATAR_TEMPLATES, Avatar, avatarConfig, type AvatarDecor, type AvatarShape } from "@/components/site/Avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { F, MediaPicker, TabIntro, UpgradeNotice, db } from "./shared";

const BACKGROUNDS: { value: Required<AvatarConfig>["background"]; label: string }[] = [
  { value: "page", label: "Same as page" }, { value: "none", label: "See-through" }, { value: "gradient", label: "Colourful" }, { value: "color", label: "My colour" },
];

const FITS: { value: Required<AvatarConfig>["fit"]; label: string; help: string }[] = [
  { value: "inside", label: "Stay inside", help: "The photo is cut to the shape." },
  { value: "popout", label: "Pop out", help: "Your head rises out of the top; the rest stays inside. Raise the zoom to pop out more." },
  { value: "free", label: "No cutting", help: "The whole photo shows, even outside the shape." },
];
const pickCls = (on: boolean) => `flex flex-col items-center justify-between gap-2 rounded-xl border p-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? "border-primary ring-1 ring-primary" : "hover:border-primary/50"}`;

function Slider({ label, unit, value, min, max, step = 1, onChange }: { label: string; unit: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm"><span className="font-medium">{label}</span><span className="text-muted-foreground">{value}{unit}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[var(--primary)]" />
    </label>
  );
}

export function AvatarTab() {
  const qc = useQueryClient();
  const { data: s } = useQuery(settingsQuery);
  const [c, setC] = useState<Required<AvatarConfig> | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (s && !c) setC(avatarConfig(s.hero_config?.avatar)); }, [s, c]);

  if (!s || !c) return <Loader2 className="animate-spin" />;
  if (s.hero_config === undefined) return <UpgradeNotice feature="Profile picture options" />;
  const set = (p: Partial<AvatarConfig>) => setC({ ...c, ...p });

  async function update(row: Record<string, unknown>, message: string) {
    const { error } = await db.from("site_settings").update(row).eq("id", s!.id);
    if (error) { toast.error(error.message); return; }
    toast.success(message);
    await qc.invalidateQueries({ queryKey: ["settings"] });
  }
  async function save() {
    setSaving(true);
    await update({ hero_config: { ...s!.hero_config, avatar: c } }, "Profile picture saved");
    setSaving(false);
  }

  return (
    <div className="space-y-6">
      <TabIntro title="Profile picture" action={<Button onClick={save} disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}Save picture</Button>}>
        The picture above your name. Try things out here; visitors only see it after you save.
      </TabIntro>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Card className="relative isolate overflow-hidden p-6 text-center lg:sticky lg:top-20">
          <div className="aurora inset-0 h-full" aria-hidden />
          <div className="grid min-h-[18rem] place-items-center py-4"><Avatar url={s.avatar_url} name={s.full_name} config={c} /></div>
          <p className="text-2xl font-bold tracking-tight">{s.hero_config.greeting || "Hi, I'm"} <span className="text-gradient">{s.full_name}</span></p>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-4 p-6">
            <div><h3 className="font-semibold">Templates</h3><p className="mt-1 text-sm text-muted-foreground">Start from a ready-made look, then change anything below.</p></div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AVATAR_TEMPLATES.map(({ name, look }) => {
                const full = avatarConfig(look);
                const on = JSON.stringify(full) === JSON.stringify(avatarConfig(c));
                return (
                  <button key={name} type="button" aria-pressed={on} onClick={() => setC(full)} className={pickCls(on)}>
                    <span className="grid h-32 w-full place-items-center overflow-hidden" aria-hidden><div className={full.decor === "code" ? "scale-[0.6]" : "scale-90"}><Avatar url={s.avatar_url} name={s.full_name} config={{ ...full, size: full.shape === "arch" ? 64 : 72 }} /></div></span>
                    {name}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="space-y-4 p-6">
            <h3 className="font-semibold">How the photo sits in the shape</h3>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Photo fit">
              {FITS.map((f) => <Button key={f.value} type="button" size="sm" variant={c.fit === f.value ? "default" : "outline"} aria-pressed={c.fit === f.value} onClick={() => set({ fit: f.value, ...(f.value !== "inside" && c.zoom <= 100 ? { zoom: 120 } : {}) })}>{f.label}</Button>)}
            </div>
            <p className="text-sm text-muted-foreground">{FITS.find((f) => f.value === c.fit)!.help}</p>
            <Slider label="Zoom" unit="%" min={50} max={250} value={c.zoom} onChange={(zoom) => set({ zoom })} />
            <Slider label="Move up or down" unit="%" min={-50} max={50} value={c.shift} onChange={(shift) => set({ shift })} />
            <Slider label="Move left or right" unit="%" min={-50} max={50} value={c.shift_x} onChange={(shift_x) => set({ shift_x })} />
          </Card>

          <Card className="space-y-4 p-6">
            <h3 className="font-semibold">Shape</h3>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {(Object.keys(AVATAR_SHAPES) as AvatarShape[]).map((shape) => (
                <button key={shape} type="button" aria-pressed={c.shape === shape} onClick={() => set({ shape })}
                  className={pickCls(c.shape === shape)}>
                  <span className="grid h-24 place-items-center" aria-hidden><Avatar url={s.avatar_url} name={s.full_name} config={{ shape, size: 64, ring: false, background: "gradient" }} /></span>
                  {AVATAR_SHAPES[shape].label}
                </button>
              ))}
            </div>
          </Card>

          <Card className="space-y-5 p-6">
            <div className="flex items-center justify-between"><h3 className="font-semibold">Look</h3>
              <Button type="button" size="sm" variant="outline" onClick={() => setC({ ...AVATAR_DEFAULTS })}><RotateCcw className="mr-2 h-4 w-4" />Back to normal</Button></div>
            <Slider label="Size" unit="px" min={64} max={360} step={2} value={c.size} onChange={(size) => set({ size })} />
            <Slider label="Picture opacity" unit="%" min={10} max={100} value={c.opacity} onChange={(opacity) => set({ opacity })} />
            <label className="flex items-center gap-3 text-sm"><Switch checked={c.ring} onCheckedChange={(ring) => set({ ring })} />Spinning colour ring</label>
            <div className="space-y-2"><p className="text-sm font-medium">Decoration around it</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Decoration">
                {(Object.keys(AVATAR_DECOR) as AvatarDecor[]).map((k) => <Button key={k} type="button" size="sm" variant={c.decor === k ? "default" : "outline"} aria-pressed={c.decor === k} onClick={() => set({ decor: k })}>{AVATAR_DECOR[k]}</Button>)}
              </div>
            </div>
          </Card>

          <Card className="space-y-5 p-6">
            <h3 className="font-semibold">Background behind the picture</h3>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Background">
              {BACKGROUNDS.map((b) => <Button key={b.value} type="button" size="sm" variant={c.background === b.value ? "default" : "outline"} aria-pressed={c.background === b.value} onClick={() => set({ background: b.value })}>{b.label}</Button>)}
              {c.background === "color" && <input type="color" aria-label="Pick a colour" value={c.color} onChange={(e) => set({ color: e.target.value })} className="h-9 w-12 cursor-pointer rounded-md border bg-transparent" />}
            </div>
            {c.background !== "none" && <Slider label="Background opacity" unit="%" min={0} max={100} value={c.background_opacity} onChange={(background_opacity) => set({ background_opacity })} />}
            <p className="text-sm text-muted-foreground">You'll see the background if your photo is a cut-out (a PNG without its own background).</p>
          </Card>

          <Card className="p-6">
            <F label="Change the photo (saves right away)">
              <MediaPicker folder="avatars" accept="image/*" kind="image" currentUrl={s.avatar_url} onSelect={(avatar_url) => update({ avatar_url }, "Photo changed")} />
            </F>
          </Card>
        </div>
      </div>
    </div>
  );
}
