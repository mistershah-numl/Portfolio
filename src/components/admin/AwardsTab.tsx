import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { FileText, Loader2, Pencil, Plus, Save, Trash2, Trophy } from "lucide-react";
import { cleanDocs, isMissingTable, type Award } from "@/lib/site-data";
import { firstImage } from "@/components/site/Documents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DocumentsEditor, F, MediaPicker, OrderButtons, TabIntro, UpgradeNotice, db, removeRow, useUploading } from "./shared";

const EMPTY = {
  title: "", issuer: "", category: "Award", date_label: "", description: "", url: "",
  image_url: null as string | null, documents: [] as Award["documents"], featured: false,
};

export function AwardsTab() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["awards", "all"],
    queryFn: async (): Promise<Award[] | null> => {
      const { data, error } = await db.from("awards").select("*").order("sort_order");
      if (isMissingTable(error)) return null;
      if (error) throw error;
      return data as Award[];
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["awards"] });
  const [editing, setEditing] = useState<Award | "new" | null>(null);

  if (isLoading) return <Loader2 className="animate-spin" />;
  if (error) return <p className="text-sm text-destructive">{(error as Error).message}</p>;
  if (data === null) return <UpgradeNotice feature="Awards" />;
  const items = data ?? [];

  return (
    <div className="space-y-6">
      <TabIntro title="Awards & certifications"
        action={<Button onClick={() => setEditing("new")}><Plus className="mr-2 h-4 w-4" />Add award</Button>}>
        Each award can carry its certificate. If the first attached file is a picture, it also becomes the card's cover.
      </TabIntro>

      {items.length === 0 && (
        <Card className="grid place-items-center gap-3 p-12 text-center text-muted-foreground"><Trophy className="h-10 w-10 opacity-40" />No awards yet. Add your first one.</Card>
      )}

      <div className="space-y-3">
        {items.map((a, i) => {
          const cover = a.image_url || firstImage(a.documents);
          const docs = cleanDocs(a.documents).length;
          return (
            <Card key={a.id} className={`flex flex-wrap items-center gap-4 p-4 ${a.enabled ? "" : "opacity-60"}`}>
              {cover ? <img src={cover} alt="" className="h-14 w-20 rounded-lg border border-border object-cover object-top" />
                : <span className="grid h-14 w-20 place-items-center rounded-lg bg-muted text-primary"><Trophy className="h-5 w-5" /></span>}
              <div className="min-w-[12rem] flex-1">
                <p className="font-semibold">{a.title}</p>
                <p className="text-sm text-muted-foreground">{[a.issuer, a.date_label].filter(Boolean).join(" · ")}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Badge variant="secondary">{a.category}</Badge>
                  {a.featured && <Badge>Highlight</Badge>}
                  <Badge variant="outline" className={docs ? "" : "text-muted-foreground"}><FileText className="mr-1 h-3 w-3" />{docs ? `${docs} attached` : "No certificate"}</Badge>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Switch checked={a.enabled} aria-label={a.enabled ? "Hide from site" : "Show on site"}
                  onCheckedChange={async (enabled) => {
                    const { error } = await db.from("awards").update({ enabled }).eq("id", a.id);
                    if (error) toast.error(error.message); else refresh();
                  }} />
                <OrderButtons table="awards" items={items} index={i} onDone={refresh} />
                <Button size="icon" variant="ghost" aria-label={`Edit ${a.title}`} onClick={() => setEditing(a)}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`Delete ${a.title}`} onClick={() => removeRow("awards", a.id, `“${a.title}”`, refresh)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </Card>
          );
        })}
      </div>

      {editing && (
        <AwardDialog key={editing === "new" ? "new" : editing.id} award={editing === "new" ? null : editing}
          nextOrder={Math.max(0, ...items.map((x) => x.sort_order)) + 10}
          categories={Array.from(new Set(["Award", "Certification", "Scholarship", "Competition", "Publication", ...items.map((x) => x.category)]))}
          onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />
      )}
    </div>
  );
}

function AwardDialog({ award, nextOrder, categories, onClose, onSaved }: {
  award: Award | null; nextOrder: number; categories: string[]; onClose: () => void; onSaved: () => void;
}) {
  const [f, setF] = useState(() => award ? {
    title: award.title, issuer: award.issuer, category: award.category, date_label: award.date_label ?? "",
    description: award.description, url: award.url ?? "", image_url: award.image_url,
    documents: cleanDocs(award.documents), featured: award.featured,
  } : EMPTY);
  const [folder] = useState(() => award?.id ?? crypto.randomUUID());
  const [saving, setSaving] = useState(false);
  const uploading = useUploading();

  async function save() {
    setSaving(true);
    const link = f.url.trim();
    const row = {
      ...f, title: f.title.trim(), category: f.category.trim() || "Award", date_label: f.date_label.trim() || null,
      url: link ? (/^https?:\/\//i.test(link) ? link : `https://${link}`) : null,
    };
    const { error } = award
      ? await db.from("awards").update(row).eq("id", award.id)
      : await db.from("awards").insert({ id: folder, ...row, sort_order: nextOrder });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(award ? "Award saved" : "Award added"); onSaved();
  }

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{award ? "Edit award" : "Add award"}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Title"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Mitacs Globalink Research Internship" autoFocus /></F>
            <F label="Given by"><Input value={f.issuer} onChange={(e) => setF({ ...f, issuer: e.target.value })} placeholder="Mitacs, Canada" /></F>
            <F label="Type (pick one or type your own)">
              <Input list="award-types" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} />
              <datalist id="award-types">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </F>
            <F label="Date"><Input value={f.date_label} onChange={(e) => setF({ ...f, date_label: e.target.value })} placeholder="Nov 2025" /></F>
          </div>
          <F label="Description"><Textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></F>
          <F label="Certificates & documents (visitors can open these)">
            <DocumentsEditor value={f.documents} onChange={(documents) => setF({ ...f, documents })} folder={`awards/${folder}`} />
          </F>
          <F label="Verification link (optional)"><Input value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://www.credly.com/…" /></F>
          <F label="Cover picture (optional)">
            <MediaPicker folder={`awards/${folder}`} accept="image/*" kind="image" currentUrl={f.image_url} onSelect={(image_url) => setF({ ...f, image_url })} />
            {f.image_url && <Button type="button" size="sm" variant="outline" onClick={() => setF({ ...f, image_url: null })}>Remove cover</Button>}
          </F>
          <label className="flex items-center gap-2 text-sm"><Switch checked={f.featured} onCheckedChange={(featured) => setF({ ...f, featured })} />Mark as a highlight</label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={saving || uploading || !f.title.trim()}>{saving || uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}{award ? "Save" : "Add award"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
