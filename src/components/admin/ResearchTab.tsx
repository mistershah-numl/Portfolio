import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { BookOpenText, FileText, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { cleanDocs, isMissingTable, type Publication } from "@/lib/site-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DocumentsEditor, F, OrderButtons, TabIntro, UpgradeNotice, db, removeRow, useUploading } from "./shared";

const TYPES = ["Publication", "Thesis", "Conference paper", "Preprint", "Poster", "Research project"];

export function ResearchTab() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["publications", "all"],
    queryFn: async (): Promise<Publication[] | null> => {
      const { data, error } = await db.from("publications").select("*").order("sort_order");
      if (isMissingTable(error)) return null;
      if (error) throw error;
      return data as Publication[];
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["publications"] });
  const [editing, setEditing] = useState<Publication | "new" | null>(null);

  if (isLoading) return <Loader2 className="animate-spin" />;
  if (error) return <p className="text-sm text-destructive">{(error as Error).message}</p>;
  if (data === null) return <UpgradeNotice feature="Research" />;
  const items = data ?? [];

  return (
    <div className="space-y-6">
      <TabIntro title="Publications & thesis" action={<Button onClick={() => setEditing("new")}><Plus className="mr-2 h-4 w-4" />Add research</Button>}>
        Papers, your thesis and other research. Attach the PDF and visitors can read it on your site.
      </TabIntro>

      {items.length === 0 && (
        <Card className="grid place-items-center gap-3 p-12 text-center text-muted-foreground"><BookOpenText className="h-10 w-10 opacity-40" />Nothing here yet. Add your first paper or thesis.</Card>
      )}

      <div className="space-y-3">
        {items.map((p, i) => {
          const docs = cleanDocs(p.documents).length;
          return (
            <Card key={p.id} className={`flex flex-wrap items-center gap-4 p-4 ${p.enabled ? "" : "opacity-60"}`}>
              <div className="min-w-[14rem] flex-1">
                <p className="font-semibold">{p.title}</p>
                <p className="text-sm text-muted-foreground">{[p.authors, p.date_label].filter(Boolean).join(" · ")}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Badge variant="secondary">{p.type}</Badge>
                  {p.status && <Badge variant="outline">{p.status}</Badge>}
                  <Badge variant="outline" className={docs ? "" : "text-muted-foreground"}><FileText className="mr-1 h-3 w-3" />{docs ? `${docs} attached` : "No PDF"}</Badge>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Switch checked={p.enabled} aria-label={p.enabled ? "Hide from site" : "Show on site"}
                  onCheckedChange={async (enabled) => {
                    const { error } = await db.from("publications").update({ enabled }).eq("id", p.id);
                    if (error) toast.error(error.message); else refresh();
                  }} />
                <OrderButtons table="publications" items={items} index={i} onDone={refresh} />
                <Button size="icon" variant="ghost" aria-label={`Edit ${p.title}`} onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`Delete ${p.title}`} onClick={() => removeRow("publications", p.id, `“${p.title}”`, refresh)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </Card>
          );
        })}
      </div>

      {editing && (
        <ResearchDialog key={editing === "new" ? "new" : editing.id} item={editing === "new" ? null : editing}
          nextOrder={Math.max(0, ...items.map((x) => x.sort_order)) + 10}
          onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      )}
    </div>
  );
}

function ResearchDialog({ item, nextOrder, onClose, onSaved }: { item: Publication | null; nextOrder: number; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState(() => ({
    type: item?.type ?? "Publication", title: item?.title ?? "", authors: item?.authors ?? "", venue: item?.venue ?? "",
    date_label: item?.date_label ?? "", status: item?.status ?? "", supervisor: item?.supervisor ?? "", abstract: item?.abstract ?? "",
    keywords: (item?.keywords ?? []).join(", "), url: item?.url ?? "", documents: cleanDocs(item?.documents),
  }));
  const [id] = useState(() => item?.id ?? crypto.randomUUID());
  const [saving, setSaving] = useState(false);
  const uploading = useUploading();

  async function save() {
    setSaving(true);
    const link = f.url.trim();
    const row = {
      type: f.type.trim() || "Publication", title: f.title.trim(), authors: f.authors.trim(), venue: f.venue.trim(), abstract: f.abstract.trim(),
      date_label: f.date_label.trim() || null, status: f.status.trim() || null, supervisor: f.supervisor.trim() || null,
      keywords: f.keywords.split(",").map((k) => k.trim()).filter(Boolean),
      url: link ? (/^https?:\/\//i.test(link) ? link : `https://${link}`) : null, documents: f.documents,
    };
    const { error } = item
      ? await db.from("publications").update(row).eq("id", item.id)
      : await db.from("publications").insert({ id, ...row, sort_order: nextOrder });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(item ? "Saved" : "Added"); onSaved();
  }
  const text = (k: "title" | "authors" | "venue" | "date_label" | "status" | "supervisor" | "keywords" | "url", label: string, placeholder = "") => (
    <F label={label}><Input value={f[k]} placeholder={placeholder} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></F>
  );

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{item ? "Edit research" : "Add research"}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          {text("title", "Title")}
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Type (pick one or type your own)">
              <Input list="research-types" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} />
              <datalist id="research-types">{TYPES.map((t) => <option key={t} value={t} />)}</datalist>
            </F>
            {text("date_label", "Date", "2026")}
            {text("authors", "Authors (comma-separated)", "M. Shah, M. Ertz")}
            {text("status", "Status", "Published, Under review, Completed…")}
            {text("venue", "Journal, conference or university")}
            {text("supervisor", "Supervisor (optional)")}
          </div>
          <F label="Abstract or summary"><Textarea rows={5} value={f.abstract} onChange={(e) => setF({ ...f, abstract: e.target.value })} /></F>
          {text("keywords", "Keywords (comma-separated)")}
          <F label="PDFs & documents (visitors can open these)">
            <DocumentsEditor value={f.documents} onChange={(documents) => setF({ ...f, documents })} folder={`research/${id}`} defaultTitle={/thesis/i.test(f.type) ? "Read the thesis" : "Read the paper"} />
          </F>
          {text("url", "Link: DOI, journal page or demo (optional)", "https://doi.org/…")}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={saving || uploading || !f.title.trim()}>{saving || uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}{item ? "Save" : "Add research"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
