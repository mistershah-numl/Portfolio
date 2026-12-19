import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, DatabaseZap, FileText, Image as ImageIcon, Link2, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { type Doc } from "@/lib/site-data";
import { docKind } from "@/components/site/Documents";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Untyped handle for tables the generated types don't know about yet. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = supabase as any;

/* ---------------------- Storage helpers ---------------------- */
export const BUCKET = "portfolio";
const SIGNED_TTL = 60 * 60 * 24 * 365 * 10; // 10 years

export async function signedUrlFor(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, SIGNED_TTL);
  if (error) throw error;
  return data.signedUrl;
}

/** Shrinks big photos before upload so the site stays fast. Small files, SVGs and PDFs are left alone. */
async function shrinkImage(file: File, maxSide: number): Promise<File> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 400_000) return file;
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.85));
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch { return file; }
}

/** Counts running uploads so Save buttons can wait for them. */
let uploads = 0;
const watchers = new Set<() => void>();
const countUpload = (n: 1 | -1) => { uploads += n; watchers.forEach((f) => f()); };
export function useUploading(): boolean {
  return useSyncExternalStore((f) => { watchers.add(f); return () => watchers.delete(f); }, () => uploads > 0, () => false);
}

export async function uploadTo(folder: string, original: File, maxSide?: number): Promise<{ path: string; url: string }> {
  countUpload(1);
  try { return await sendFile(folder, original, maxSide); } finally { countUpload(-1); }
}

async function sendFile(folder: string, original: File, maxSide?: number): Promise<{ path: string; url: string }> {
  const file = maxSide ? await shrinkImage(original, maxSide) : original;
  const ext = file.name.split(".").pop() || "bin";
  const path = `${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const url = await signedUrlFor(path);
  return { path, url };
}

export type MediaFile = { name: string; path: string; url: string };

async function listFolder(folder: string): Promise<MediaFile[]> {
  const { data, error } = await supabase.storage.from(BUCKET).list(folder, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
  if (error) throw error;
  const files = (data ?? []).filter(f => f.name && !f.name.startsWith("."));
  return Promise.all(files.map(async (f) => {
    const path = `${folder}/${f.name}`;
    return { name: f.name, path, url: await signedUrlFor(path) };
  }));
}

/* ---------------------- Media picker ---------------------- */
export function MediaPicker({
  folder, accept, kind, currentUrl, onSelect,
}: {
  folder: string; accept: string; kind: "image" | "pdf";
  currentUrl: string | null; onSelect: (url: string) => void;
}) {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  async function refresh() {
    setLoading(true);
    try { setFiles(await listFolder(folder)); }
    catch (e) { toast.error((e as Error).message); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, [folder]);

  const latestOnSelect = useRef(onSelect);
  latestOnSelect.current = onSelect;
  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadTo(folder, file);
      latestOnSelect.current(url);
      await refresh();
      toast.success("Uploaded & selected — click Save to publish");
    } catch (err) { toast.error((err as Error).message); }
    finally { setUploading(false); e.target.value = ""; }
  }

  async function onDelete(f: MediaFile) {
    if (!confirm(`Delete ${f.name}? This cannot be undone.`)) return;
    const { error } = await supabase.storage.from(BUCKET).remove([f.path]);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted");
    await refresh();
  }

  // match by path suffix — signed URL tokens change per generation
  const isSelected = (f: MediaFile) => !!currentUrl && currentUrl.includes(f.path);

  return (
    <div className="space-y-3 rounded-md border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs text-muted-foreground">{files.length} file{files.length === 1 ? "" : "s"}. Pick one to use on the site.</div>
        <label className="cursor-pointer">
          <input type="file" accept={accept} className="hidden" onChange={onUpload} />
          <Button asChild variant="outline" size="sm" disabled={uploading}>
            <span>{uploading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Upload className="h-4 w-4 mr-2" />}Upload new</span>
          </Button>
        </label>
      </div>

      {loading ? <Loader2 className="animate-spin h-4 w-4" /> : files.length === 0 ? (
        <div className="text-sm text-muted-foreground">No files uploaded yet.</div>
      ) : (
        <div className={kind === "image" ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3" : "space-y-2"}>
          {files.map(f => (
            <label key={f.path}
              className={`relative flex ${kind === "image" ? "flex-col" : "items-center"} gap-2 cursor-pointer rounded-md border p-2 transition ${isSelected(f) ? "border-primary ring-2 ring-primary/40 bg-primary/5" : "border-border hover:border-primary/50"}`}>
              <input type="radio" name={`media-${folder}`} className="sr-only"
                checked={isSelected(f)} onChange={() => onSelect(f.url)} />
              {kind === "image" ? (
                <img src={f.url} alt={f.name} className="w-full aspect-square object-cover rounded" />
              ) : (
                <a href={f.url} target="_blank" rel="noreferrer" className="text-sm text-primary underline truncate flex-1"
                  onClick={e => e.stopPropagation()}>{f.name}</a>
              )}
              <div className="flex items-center justify-between w-full gap-2">
                <span className="text-[11px] text-muted-foreground truncate flex-1">{isSelected(f) ? "✓ Selected" : "Select"}</span>
                <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive"
                  onClick={(e) => { e.preventDefault(); onDelete(f); }}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function F({ label, children }: { label: string; children: ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}

/** Deletes one row after asking. Every delete button in the admin goes through here. */
export async function removeRow(table: string, id: string, what: string, done: () => void) {
  if (!confirm(`Delete ${what}? This cannot be undone.`)) return;
  const { error } = await db.from(table).delete().eq("id", id);
  if (error) { toast.error(error.message); return; }
  toast.success("Deleted"); done();
}

/** Moves a row up or down and renumbers the list so the order is always clean. */
export async function moveRow(table: string, items: { id: string; sort_order: number }[], index: number, dir: -1 | 1, done: () => void) {
  const next = [...items];
  const [row] = next.splice(index, 1);
  next.splice(index + dir, 0, row);
  for (const [i, it] of next.entries()) {
    const sort_order = (i + 1) * 10;
    if (it.sort_order === sort_order) continue;
    const { error } = await db.from(table).update({ sort_order }).eq("id", it.id);
    if (error) { toast.error(error.message); break; }
  }
  done();
}

export function OrderButtons({ table, items, index, onDone }: { table: string; items: { id: string; sort_order: number }[]; index: number; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const move = async (dir: -1 | 1) => { setBusy(true); await moveRow(table, items, index, dir, onDone); setBusy(false); };
  return (
    <div className="flex shrink-0">
      <Button size="icon" variant="ghost" className="h-8 w-8" disabled={busy || index === 0} onClick={() => move(-1)} aria-label="Move earlier"><ArrowUp className="h-4 w-4" /></Button>
      <Button size="icon" variant="ghost" className="h-8 w-8" disabled={busy || index === items.length - 1} onClick={() => move(1)} aria-label="Move later"><ArrowDown className="h-4 w-4" /></Button>
    </div>
  );
}

/** Text box that saves itself when you leave it or press Enter. */
export function InlineInput({ table, id, field, value, type = "text", min, max, onDone, className = "", label }: {
  table: string; id: string; field: string; value: string | number; type?: "text" | "number"; min?: number; max?: number;
  onDone: () => void; className?: string; label: string;
}) {
  const [v, setV] = useState(String(value));
  useEffect(() => setV(String(value)), [value]);
  async function save() {
    if (v === String(value)) return;
    if (!v.trim()) { setV(String(value)); return; }
    const next = type === "number" ? Math.min(max ?? Infinity, Math.max(min ?? -Infinity, Number(v) || 0)) : v.trim();
    const { error } = await db.from(table).update({ [field]: next }).eq("id", id);
    if (error) { toast.error(error.message); setV(String(value)); return; }
    setV(String(next)); toast.success("Saved"); onDone();
  }
  return (
    <Input aria-label={label} type={type} min={min} max={max} value={v} onChange={(e) => setV(e.target.value)} onBlur={save}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} className={`h-9 ${className}`} />
  );
}

/** Shown when the database upgrade script hasn't been run yet. */
export function UpgradeNotice({ feature, file = "upgrade-awards-carousel.sql" }: { feature: string; file?: string }) {
  return (
    <Card className="flex gap-4 border-amber-500/40 bg-amber-500/10 p-5">
      <DatabaseZap className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <div className="space-y-1 text-sm">
        <p className="font-semibold">{feature} needs a one-time database upgrade</p>
        <p className="text-muted-foreground">Open Supabase → SQL Editor → New query, paste the file <code>supabase/{file}</code> and click Run. It only adds things; your data stays as it is. Then refresh this page.</p>
      </div>
    </Card>
  );
}

const KIND = { image: { icon: ImageIcon, text: "picture" }, pdf: { icon: FileText, text: "PDF" }, link: { icon: Link2, text: "link" } };

/** Attach certificates, letters or links. Visitors get a "View" link for each one. */
export function DocumentsEditor({ value, onChange, folder, defaultTitle = "View certificate" }: { value: Doc[]; onChange: (d: Doc[]) => void; folder: string; defaultTitle?: string }) {
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState({ title: "", url: "" });
  // Uploads take a while; always add to the newest list, not the one from when the upload began
  const latest = useRef(value);
  latest.current = value;
  const latestOnChange = useRef(onChange);
  latestOnChange.current = onChange;

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    const added: Doc[] = [];
    for (const f of files) {
      try {
        const { url } = await uploadTo(`documents/${folder}`, f, 2200);
        added.push({ title: defaultTitle, url });
      } catch (err) { toast.error(`${f.name}: ${(err as Error).message}`); }
    }
    setBusy(false);
    if (added.length) { latestOnChange.current([...latest.current, ...added]); toast.success("Attached. Click Save to publish."); }
  }
  function addLink() {
    const raw = link.url.trim();
    onChange([...value, { title: link.title.trim() || "View document", url: /^https?:\/\//i.test(raw) ? raw : `https://${raw}` }]);
    setLink({ title: "", url: "" });
  }

  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      {value.length === 0 && <p className="text-sm text-muted-foreground">Nothing attached. Add a certificate, an offer letter or any link visitors can open.</p>}
      {value.map((d, i) => {
        const k = KIND[docKind(d.url)];
        return (
          <div key={i} className="flex items-center gap-2">
            <a href={d.url} target="_blank" rel="noreferrer" title={`Open this ${k.text}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-muted text-primary"><k.icon className="h-4 w-4" /></a>
            <Input aria-label="Link text visitors see" value={d.title} placeholder="Link text, e.g. View certificate"
              onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <Button type="button" size="icon" variant="ghost" aria-label="Remove document" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </div>
        );
      })}
      <label className="inline-block cursor-pointer">
        <input type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={upload} disabled={busy} />
        <Button asChild variant="outline" size="sm"><span>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}Upload PDF or picture</span></Button>
      </label>
      <div className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
        <Input placeholder="Link text (optional)" value={link.title} onChange={(e) => setLink({ ...link, title: e.target.value })} />
        <Input placeholder="or paste a link (Drive, Credly…)" value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} />
        <Button type="button" variant="outline" onClick={addLink} disabled={!link.url.trim()}><Plus className="mr-1 h-4 w-4" />Add</Button>
      </div>
    </div>
  );
}

export function TabIntro({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-2xl">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {children && <p className="mt-1 text-sm text-muted-foreground">{children}</p>}
      </div>
      {action}
    </div>
  );
}
