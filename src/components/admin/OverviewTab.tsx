import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2, CircleAlert, Info, Loader2, Monitor, RefreshCw, Smartphone } from "lucide-react";
import type { Award, Experience, NavItem, PageSection, SiteSettings } from "@/lib/site-data";
import { cleanDocs } from "@/lib/site-data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { readAllContent } from "./FilesTab";
import { UpgradeNotice, db, uploadTo } from "./shared";

type Message = { id: string; full_name: string; email: string; subject: string | null; status: string | null; created_at: string };
type Check = { level: "fix" | "tip"; text: string; tab?: string; action?: { label: string; run: () => Promise<void> } };

/** Files that still live in another Supabase project (the old Lovable one). */
function findOldFiles(all: Record<string, Record<string, unknown>[]>) {
  const mine = new URL(import.meta.env.VITE_SUPABASE_URL as string).host;
  const found: { table: string; id: string; field: string; url: string }[] = [];
  for (const [table, rows] of Object.entries(all)) for (const row of rows) for (const [field, v] of Object.entries(row)) {
    if (typeof v !== "string" || !/^https:\/\/[^/]+\.supabase\.co\/storage\//.test(v)) continue;
    if (new URL(v).host !== mine) found.push({ table, id: String(row.id), field, url: v });
  }
  return found;
}

export function OverviewTab({ goTo }: { goTo: (tab: string) => void }) {
  const qc = useQueryClient();
  const { data: all, isLoading, error } = useQuery({ queryKey: ["admin-content"], queryFn: readAllContent, staleTime: 0 });
  const [working, setWorking] = useState(false);

  if (isLoading) return <Loader2 className="animate-spin" />;
  if (error || !all) return <p className="text-sm text-destructive">{(error as Error)?.message ?? "Could not load your content."}</p>;

  const rows = <T,>(t: string) => (all[t] ?? []) as unknown as T[];
  const settings = rows<SiteSettings>("site_settings")[0];
  const sections = rows<PageSection>("page_sections").sort((a, b) => a.sort_order - b.sort_order);
  const nav = rows<NavItem>("nav_items");
  const experiences = rows<Experience>("experiences");
  const awards = rows<Award>("awards");
  const messages = rows<Message>("contact_submissions").sort((a, b) => b.created_at.localeCompare(a.created_at));
  const unread = messages.filter((m) => (m.status ?? "new") === "new");
  const needsUpgrade = !all.awards || !all.publications || !all.hero_slides;
  const oldFiles = findOldFiles(all);

  async function moveOldFiles() {
    let moved = 0;
    for (const f of oldFiles) {
      try {
        const res = await fetch(f.url);
        if (!res.ok) throw new Error(`old file answered ${res.status}`);
        const blob = await res.blob();
        const name = new URL(f.url).pathname.split("/").pop() ?? "file";
        const { url } = await uploadTo(f.table === "experiences" ? `experience-logos/${f.id}` : f.field === "avatar_url" ? "avatars" : "imported", new File([blob], name, { type: blob.type }));
        const { error } = await db.from(f.table).update({ [f.field]: url }).eq("id", f.id);
        if (error) throw error;
        moved++;
      } catch (e) { toast.error(`${f.field}: ${(e as Error).message}`); }
    }
    if (moved) toast.success(`${moved} file${moved === 1 ? "" : "s"} moved to your own storage`);
    await qc.invalidateQueries();
  }

  const checks: Check[] = [];
  if (unread.length) checks.push({ level: "fix", text: `${unread.length} new message${unread.length === 1 ? "" : "s"} waiting for a reply`, tab: "messages" });
  if (oldFiles.length) checks.push({ level: "fix", text: `${oldFiles.length} picture${oldFiles.length === 1 ? " is" : "s are"} still stored in your old Lovable project and could disappear`, action: { label: "Move to my storage", run: moveOldFiles } });
  for (const n of nav.filter((n) => !n.enabled)) checks.push({ level: "tip", text: `“${n.label}” is hidden from the top menu`, tab: "menu" });
  const bare = awards.filter((a) => a.enabled && !cleanDocs(a.documents).length).length;
  if (bare) checks.push({ level: "tip", text: `${bare} award${bare === 1 ? " has" : "s have"} no certificate attached`, tab: "awards" });
  const bareExp = needsUpgrade ? 0 : experiences.filter((e) => !cleanDocs(e.documents).length).length;
  if (bareExp) checks.push({ level: "tip", text: `${bareExp} experience${bareExp === 1 ? " has" : "s have"} no document attached`, tab: "experience" });
  const bareResearch = rows<Award>("publications").filter((p) => p.enabled && !cleanDocs(p.documents).length).length;
  if (bareResearch) checks.push({ level: "tip", text: `${bareResearch} research item${bareResearch === 1 ? " has" : "s have"} no PDF attached`, tab: "research" });
  if (all.hero_slides?.length === 0) checks.push({ level: "tip", text: "The hero shows built-in artwork. Add your own pictures", tab: "hero" });
  if (settings && !settings.seo_title) checks.push({ level: "tip", text: "No custom Google title yet", tab: "seo" });
  if (settings && !settings.resume_url) checks.push({ level: "fix", text: "No résumé uploaded", tab: "settings" });

  const tiles: [string, number, string][] = [
    ["New messages", unread.length, "messages"], ["Research", rows("publications").length, "research"], ["Awards", awards.length, "awards"], ["Experience", experiences.length, "experience"],
    ["Projects", rows("projects").length, "projects"], ["Skills", rows("skills").length, "skills"], ["Services", rows("services").length, "services"],
  ];

  return (
    <div className="space-y-6">
      {!needsUpgrade && settings && settings.layout === undefined && <UpgradeNotice feature="Layout options and the admin lock" file="upgrade-layout-admin-lock.sql" />}
      {needsUpgrade && <UpgradeNotice feature="Awards, research, the hero carousel and documents" />}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {tiles.map(([label, n, tab]) => (
          <button key={label} onClick={() => goTo(tab)} className="rounded-xl border bg-card p-4 text-left transition hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="block text-3xl font-semibold tracking-tight">{n}</span>
            <span className="text-sm text-muted-foreground">{label}</span>
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-semibold">To do</h2>
          {checks.length === 0 ? <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 text-success" />All good. Nothing needs you right now.</p> : (
            <ul className="mt-2 divide-y">
              {checks.map((c, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5 text-sm">
                  {c.level === "fix" ? <CircleAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" /> : <Info className="h-4 w-4 shrink-0 text-muted-foreground" />}
                  <span className="flex-1">{c.text}</span>
                  {c.action ? (
                    <Button size="sm" disabled={working} onClick={async () => { setWorking(true); await c.action!.run(); setWorking(false); }}>{working && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{c.action.label}</Button>
                  ) : c.tab && <Button size="sm" variant="ghost" onClick={() => goTo(c.tab!)}>Open <ArrowRight className="ml-1 h-3.5 w-3.5" /></Button>}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold">Sections on your site</h2>
          <ul className="mt-2 divide-y">
            {sections.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2 text-sm">
                <span className={s.enabled ? "" : "text-muted-foreground"}>{s.label}</span>
                <Switch checked={s.enabled} aria-label={`Show ${s.label}`} onCheckedChange={async (enabled) => {
                  const { error } = await db.from("page_sections").update({ enabled }).eq("id", s.id);
                  if (error) { toast.error(error.message); return; }
                  qc.invalidateQueries({ queryKey: ["admin-content"] }); qc.invalidateQueries({ queryKey: ["page_sections"] });
                }} />
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => goTo("sections")}>Reorder and rename</Button>
        </Card>
      </div>

      {messages.length > 0 && (
        <Card className="p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Latest messages</h2><Button size="sm" variant="ghost" onClick={() => goTo("messages")}>See all {messages.length}</Button></div>
          <ul className="mt-2 divide-y">
            {messages.slice(0, 4).map((m) => (
              <li key={m.id} className="flex flex-wrap items-baseline gap-x-3 py-2.5 text-sm">
                <span className="font-medium">{m.full_name}</span>
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{m.subject}</span>
                <time className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</time>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <LivePreview />
    </div>
  );
}

/** `version` changes after a save, which reloads the preview. */
export function LivePreview({ version = 0 }: { version?: number }) {
  const [phone, setPhone] = useState(false);
  const [n, setN] = useState(0);
  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-semibold">Your site right now</h2>
        <Button size="sm" variant={phone ? "outline" : "default"} aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor className="mr-2 h-4 w-4" />Computer</Button>
        <Button size="sm" variant={phone ? "default" : "outline"} aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone className="mr-2 h-4 w-4" />Phone</Button>
        <Button size="sm" variant="outline" onClick={() => setN((x) => x + 1)}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button>
      </div>
      <iframe key={`${n}-${version}`} src="/" title="Live preview of your site" className={`mx-auto block h-[680px] rounded-xl border bg-background transition-[width] ${phone ? "w-[390px] max-w-full" : "w-full"}`} />
    </Card>
  );
}
