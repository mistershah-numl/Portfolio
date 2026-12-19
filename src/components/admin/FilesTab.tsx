import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Copy, DatabaseBackup, ExternalLink, FileText, Loader2, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { isMissingTable } from "@/lib/site-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BUCKET, TabIntro, db, signedUrlFor } from "./shared";

type StoredFile = { path: string; size: number; type: string; created: string };

const CONTENT_TABLES = [
  "site_settings", "page_sections", "nav_items", "about_highlights", "experiences", "publications", "awards", "hero_slides",
  "skill_categories", "skills", "projects", "services", "footer_links", "contact_submissions",
];

/** Reads every content table. Tables that don't exist yet are skipped. */
export async function readAllContent(): Promise<Record<string, Record<string, unknown>[]>> {
  const out: Record<string, Record<string, unknown>[]> = {};
  await Promise.all(CONTENT_TABLES.map(async (t) => {
    const { data, error } = await db.from(t).select("*");
    if (isMissingTable(error)) return;
    if (error) throw new Error(`${t}: ${error.message}`);
    out[t] = data;
  }));
  return out;
}

async function listAll(folder = ""): Promise<StoredFile[]> {
  const out: StoredFile[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await supabase.storage.from(BUCKET).list(folder, { limit: 100, offset });
    if (error) throw error;
    const nested = await Promise.all((data ?? []).map(async (f) => {
      const path = folder ? `${folder}/${f.name}` : f.name;
      if (!f.id) return listAll(path); // a folder
      if (f.name.startsWith(".")) return [];
      return [{ path, size: Number(f.metadata?.size ?? 0), type: String(f.metadata?.mimetype ?? ""), created: f.created_at ?? "" }];
    }));
    out.push(...nested.flat());
    if ((data?.length ?? 0) < 100) return out;
  }
}

export const formatBytes = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

export function FilesTab() {
  const qc = useQueryClient();
  const files = useQuery({ queryKey: ["admin-files"], queryFn: () => listAll(), staleTime: 0 });
  const content = useQuery({ queryKey: ["admin-content"], queryFn: readAllContent, staleTime: 0 });
  const usedIn = useMemo(() => JSON.stringify(content.data ?? {}), [content.data]);
  const [search, setSearch] = useState("");
  const [onlyUnused, setOnlyUnused] = useState(false);

  const all = [...(files.data ?? [])].sort((a, b) => b.created.localeCompare(a.created));
  const isUsed = (f: StoredFile) => usedIn.includes(f.path);
  const shown = all.filter((f) => f.path.toLowerCase().includes(search.toLowerCase()) && (!onlyUnused || !isUsed(f)));
  const total = all.reduce((n, f) => n + f.size, 0);

  async function remove(f: StoredFile) {
    const warn = isUsed(f) ? "This file is in use on your site and will show as broken there.\n\n" : "";
    if (!confirm(`${warn}Delete ${f.path.split("/").pop()}? This cannot be undone.`)) return;
    const { error } = await supabase.storage.from(BUCKET).remove([f.path]);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin-files"] });
  }

  async function backup() {
    try {
      const json = JSON.stringify({ exported_at: new Date().toISOString(), tables: await readAllContent() }, null, 2);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast.success("Backup downloaded");
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="space-y-6">
      <TabIntro title="Files & backup" action={<Button onClick={backup}><DatabaseBackup className="mr-2 h-4 w-4" />Download backup</Button>}>
        Every picture and document you've uploaded. The backup saves all your text and messages to one file on your computer; it doesn't include the files below, passwords or email keys.
      </TabIntro>

      <div className="flex flex-wrap items-center gap-3">
        <Input placeholder="Search files" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
        <Button variant={onlyUnused ? "default" : "outline"} onClick={() => setOnlyUnused((v) => !v)}>Not in use</Button>
        <span className="text-sm text-muted-foreground">{all.length} files, {formatBytes(total)}</span>
      </div>

      {(files.isLoading || content.isLoading) && <Loader2 className="animate-spin" />}
      {(files.error || content.error) && <p className="text-sm text-destructive">{((files.error ?? content.error) as Error).message}</p>}
      {files.data && content.data && shown.length === 0 && <p className="text-sm text-muted-foreground">No files match.</p>}

      {files.data && content.data && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((f) => <FileCard key={f.path} f={f} used={isUsed(f)} onRemove={() => remove(f)} />)}
        </div>
      )}
    </div>
  );
}

function FileCard({ f, used, onRemove }: { f: StoredFile; used: boolean; onRemove: () => void }) {
  const { data: url } = useQuery({ queryKey: ["admin-file-url", f.path], queryFn: () => signedUrlFor(f.path), staleTime: Infinity });
  return (
    <Card className="space-y-2 p-3">
      <div className="grid aspect-video place-items-center overflow-hidden rounded-md bg-muted">
        {f.type.startsWith("image/") && url ? <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <FileText className="h-8 w-8 text-muted-foreground" />}
      </div>
      <p className="truncate text-xs" title={f.path}>{f.path.split("/")[0]} · {formatBytes(f.size)}</p>
      <div className="flex items-center justify-between">
        <Badge variant={used ? "default" : "secondary"}>{used ? "In use" : "Not in use"}</Badge>
        <div className="flex">
          <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Copy link" disabled={!url} onClick={async () => { await navigator.clipboard.writeText(url!); toast.success("Link copied"); }}><Copy className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Open file" disabled={!url} onClick={() => window.open(url, "_blank", "noopener")}><ExternalLink className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Delete file" onClick={onRemove}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      </div>
    </Card>
  );
}
