import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { NOINDEX_META } from "@/lib/seo";
import { settingsQuery, skillsQuery, servicesQuery, projectsQuery, aboutHighlightsQuery, pageSectionsQuery, experiencesQuery, autoThumbnail,
  type SiteSettings, type NavItem, type SkillCategory, type Skill, type Service, type Project, type AboutHighlight, type FooterLink, type PageSection, type Experience } from "@/lib/site-data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
  SidebarTrigger, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Save, Upload, Plus, Trash2, LogOut, ExternalLink, Loader2, Pencil,
  User, ListChecks, Layers, FolderKanban, Briefcase, Inbox, Sparkles, Settings as SettingsIcon, Globe,
  LayoutList, ArrowUp, ArrowDown, Building2, Mail, KeyRound, Lock, Eye, EyeOff, ShieldAlert,
  Image as ImageIcon, Palette, PanelTop, ShieldCheck, RotateCcw, X, LayoutDashboard, GalleryHorizontalEnd, Trophy, FolderOpen, BookOpenText,
} from "lucide-react";
import { IconPickerButton, type IconChoice } from "@/components/admin/IconPicker";
import { useServerFn } from "@tanstack/react-start";
import { listAdmins, promoteAdminByEmail, revokeAdmin, updateAdminPassword } from "@/lib/admin.functions";
import { cleanDocs, type Doc, type ThemeTokens, type NavbarConfig } from "@/lib/site-data";
import { DocumentsEditor, F, InlineInput, MediaPicker, OrderButtons, UpgradeNotice, removeRow, useUploading } from "@/components/admin/shared";
import { OverviewTab } from "@/components/admin/OverviewTab";
import { HeroTab } from "@/components/admin/HeroTab";
import { AwardsTab } from "@/components/admin/AwardsTab";
import { ResearchTab } from "@/components/admin/ResearchTab";
import { FilesTab } from "@/components/admin/FilesTab";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — MisterShah" }, ...NOINDEX_META] }),
  component: AdminPage,
});

type Section = "overview" | "hero" | "awards" | "research" | "files" | "settings" | "branding" | "theme" | "navbar" | "seo" | "menu" | "sections" | "highlights" | "skills" | "experience" | "projects" | "services" | "footer" | "messages" | "email" | "env" | "admins";
const sections: { id: Section; label: string; icon: typeof User; group: string }[] = [
  { id: "overview",   label: "Overview",         icon: LayoutDashboard, group: "Dashboard" },
  { id: "hero",       label: "Hero carousel",    icon: GalleryHorizontalEnd, group: "Content" },
  { id: "settings",   label: "Profile & Site",   icon: User, group: "Content" },
  { id: "branding",   label: "Logo & Branding",  icon: ImageIcon, group: "Appearance" },
  { id: "theme",      label: "Theme colors",     icon: Palette, group: "Appearance" },
  { id: "navbar",     label: "Navbar",           icon: PanelTop, group: "Appearance" },
  { id: "seo",        label: "SEO & Metadata",   icon: Globe, group: "Content" },
  { id: "menu",       label: "Navigation",       icon: ListChecks, group: "Content" },
  { id: "sections",   label: "Page sections",    icon: LayoutList, group: "Layout" },
  { id: "highlights", label: "About highlights", icon: Sparkles, group: "Content" },
  { id: "skills",     label: "Skills",           icon: Layers, group: "Content" },
  { id: "experience", label: "Experience",       icon: Building2, group: "Content" },
  { id: "research",   label: "Research & thesis", icon: BookOpenText, group: "Content" },
  { id: "awards",     label: "Awards",           icon: Trophy, group: "Content" },
  { id: "projects",   label: "Projects",         icon: FolderKanban, group: "Content" },
  { id: "services",   label: "Services",         icon: Briefcase, group: "Content" },
  { id: "footer",     label: "Footer links",     icon: ExternalLink, group: "Content" },
  { id: "messages",   label: "Submissions",      icon: Inbox, group: "Inbox" },
  { id: "files",      label: "Files & backup",   icon: FolderOpen, group: "System" },
  { id: "email",      label: "Email",            icon: Mail, group: "System" },
  { id: "env",        label: "Environment",      icon: KeyRound, group: "System" },
  { id: "admins",     label: "Admins",           icon: ShieldCheck, group: "System" },
];


function AdminPage() {
  const nav = useNavigate();
  const [active, setActive] = useState<Section>(() => sections.find(s => `#${s.id}` === window.location.hash)?.id ?? "overview");
  // Remember the open tab in the address bar, so a refresh stays where you were
  useEffect(() => { window.history.replaceState(window.history.state, "", `#${active}`); window.scrollTo(0, 0); }, [active]);
  const current = sections.find(s => s.id === active)!;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AdminSidebar active={active} setActive={setActive} onSignOut={async () => { await supabase.auth.signOut(); nav({ to: "/auth", search: { mode: "signin" } }); }} onView={() => window.open("/", "_blank", "noopener,noreferrer")} />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-border bg-card/60 backdrop-blur sticky top-0 z-30 flex items-center gap-3 px-4">
            <SidebarTrigger />
            <div className="flex items-center gap-2">
              <current.icon className="h-4 w-4 text-muted-foreground" />
              <h1 className="text-sm font-semibold">{current.label}</h1>
            </div>
            <div className="ml-auto flex gap-2">
              <Button variant="outline" size="sm" onClick={() => nav({ to: "/" })}><ExternalLink className="h-4 w-4 mr-2" />View site</Button>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
              {active === "overview"   && <OverviewTab goTo={(t) => setActive(t as Section)} />}
              {active === "hero"       && <HeroTab />}
              {active === "research"   && <ResearchTab />}
              {active === "awards"     && <AwardsTab />}
              {active === "files"      && <FilesTab />}
              {active === "settings"   && <SettingsTab />}
              {active === "branding"   && <BrandingTab />}
              {active === "theme"      && <ThemeTab />}
              {active === "navbar"     && <NavbarTab />}
              {active === "seo"        && <SeoTab />}
              {active === "menu"       && <MenuTab />}
              {active === "sections"   && <SectionsTab />}
              {active === "highlights" && <HighlightsTab />}
              {active === "skills"     && <SkillsTab />}
              {active === "experience" && <ExperienceTab />}
              {active === "projects"   && <ProjectsTab />}
              {active === "services"   && <ServicesTab />}
              {active === "footer"     && <FooterLinksTab />}
              {active === "messages"   && <MessagesTab />}
              {active === "email"      && <EmailTab />}
              {active === "env"        && <EnvTab />}
              {active === "admins"     && <AdminsTab />}
            </div>
          </main>

        </div>
      </div>
    </SidebarProvider>
  );
}

function AdminSidebar({ active, setActive, onSignOut, onView }: { active: Section; setActive: (s: Section) => void; onSignOut: () => void; onView: () => void }) {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const groups = Array.from(new Set(sections.map(s => s.group)));
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="px-2 py-2 flex items-center gap-2">
          <div className="h-8 w-8 rounded-md gradient-bg grid place-items-center text-primary-foreground font-bold text-xs shrink-0">MS</div>
          {!collapsed && <div className="min-w-0"><div className="text-sm font-semibold truncate">Admin</div><div className="text-[11px] text-muted-foreground truncate">Portfolio CMS</div></div>}
        </div>
      </SidebarHeader>
      <SidebarContent>
        {groups.map(g => (
          <SidebarGroup key={g}>
            <SidebarGroupLabel>{g}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {sections.filter(s => s.group === g).map(s => (
                  <SidebarMenuItem key={s.id}>
                    <SidebarMenuButton isActive={active === s.id} onClick={() => setActive(s.id)} tooltip={s.label}>
                      <s.icon className="h-4 w-4" />
                      <span>{s.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={onView} tooltip="View site"><ExternalLink className="h-4 w-4" /><span>View site</span></SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={onSignOut} tooltip="Sign out"><LogOut className="h-4 w-4" /><span>Sign out</span></SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}


/* ---------------------- Settings tab ---------------------- */
function SettingsTab() {
  const qc = useQueryClient();
  const { data } = useQuery(settingsQuery);
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [titles, setTitles] = useState("");

  useEffect(() => { if (data && !form) { setForm(data); setTitles(data.titles.join(", ")); } }, [data, form]);

  const save = useMutation({
    mutationFn: async (payload: Partial<SiteSettings>) => {
      const { error } = await supabase.from("site_settings").update(payload as never).eq("id", data!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Saved"); qc.invalidateQueries({ queryKey: ["settings"] }); },
    onError: (e) => toast.error((e as Error).message),
  });

  if (!form) return <Loader2 className="animate-spin" />;


  return (
    <Card className="p-6 space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <F label="Brand name"><Input value={form.brand_name} onChange={e=>setForm({...form, brand_name:e.target.value})} /></F>
        <F label="Full name"><Input value={form.full_name} onChange={e=>setForm({...form, full_name:e.target.value})} /></F>
      </div>
      <F label="Rotating titles (comma-separated — animate through these in the hero)">
        <Input value={titles} onChange={e=>setTitles(e.target.value)} placeholder="Blockchain Expert, Software Engineer, ..." />
      </F>
      <F label="Hero bio"><Textarea rows={3} value={form.hero_bio} onChange={e=>setForm({...form, hero_bio:e.target.value})} /></F>
      <div className="grid md:grid-cols-2 gap-4">
        <F label="About heading"><Input value={form.about_heading} onChange={e=>setForm({...form, about_heading:e.target.value})} /></F>
        <F label="Footer tagline"><Input value={form.footer_tagline} onChange={e=>setForm({...form, footer_tagline:e.target.value})} /></F>
      </div>
      <F label="About body"><Textarea rows={4} value={form.about_body} onChange={e=>setForm({...form, about_body:e.target.value})} /></F>

      <div className="grid md:grid-cols-2 gap-4">
        <F label="Profile photo — upload multiple, pick one (auto-saves)">
          <MediaPicker folder="avatars" accept="image/*" kind="image"
            currentUrl={form.avatar_url}
            onSelect={(url) => { setForm({ ...form, avatar_url: url }); save.mutate({ avatar_url: url }); }} />
        </F>
        <F label="Resume PDF — upload multiple, pick one (auto-saves)">
          <MediaPicker folder="resume" accept="application/pdf" kind="pdf"
            currentUrl={form.resume_url}
            onSelect={(url) => { setForm({ ...form, resume_url: url }); save.mutate({ resume_url: url }); }} />
        </F>
      </div>



      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <F label="Years experience"><Input type="number" value={form.years_experience} onChange={e=>setForm({...form, years_experience:Number(e.target.value)})} /></F>
        <F label="Projects"><Input type="number" value={form.projects_count} onChange={e=>setForm({...form, projects_count:Number(e.target.value)})} /></F>
        <F label="Clients"><Input type="number" value={form.clients_count} onChange={e=>setForm({...form, clients_count:Number(e.target.value)})} /></F>
        <F label="Support"><Input value={form.support ?? ""} onChange={e=>setForm({...form, support:e.target.value})} /></F>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <F label="Email"><Input value={form.email} onChange={e=>setForm({...form, email:e.target.value})} /></F>
        <F label="Phone"><Input value={form.phone ?? ""} onChange={e=>setForm({...form, phone:e.target.value})} /></F>
        <F label="Location"><Input value={form.location ?? ""} onChange={e=>setForm({...form, location:e.target.value})} /></F>
        <F label="Availability"><Input value={form.availability ?? ""} onChange={e=>setForm({...form, availability:e.target.value})} /></F>
        <F label="GitHub URL"><Input value={form.github_url ?? ""} onChange={e=>setForm({...form, github_url:e.target.value})} /></F>
        <F label="LinkedIn URL"><Input value={form.linkedin_url ?? ""} onChange={e=>setForm({...form, linkedin_url:e.target.value})} /></F>
        <F label="WhatsApp URL"><Input value={form.whatsapp_url ?? ""} onChange={e=>setForm({...form, whatsapp_url:e.target.value})} /></F>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <F label="Projects per row (2, 3, or 4)">
          <Select value={String(form.projects_columns ?? 3)} onValueChange={v=>setForm({...form, projects_columns:Number(v)})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2 columns</SelectItem>
              <SelectItem value="3">3 columns</SelectItem>
              <SelectItem value="4">4 columns</SelectItem>
            </SelectContent>
          </Select>
        </F>
      </div>

      <Button onClick={() => {
          // Leave the fields other tabs own (theme, navbar, SEO, logo, hero) untouched
          const { id: _id, theme_light: _l, theme_dark: _d, navbar: _n, hero_config: _h, seo_title: _s1, seo_description: _s2, seo_og_image: _s3,
            favicon_url: _f, logo_url: _g1, logo_text: _g2, logo_width_px: _g3, logo_show_brackets: _g4, ...mine } = form;
          save.mutate({ ...mine, titles: titles.split(",").map(s=>s.trim()).filter(Boolean) });
        }}
        disabled={save.isPending} className="gradient-bg text-primary-foreground border-0 gap-2">
        {save.isPending ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="h-4 w-4" />} Save changes
      </Button>
    </Card>
  );
}

/* ---------------------- SEO / Metadata tab ---------------------- */
function SeoTab() {
  const qc = useQueryClient();
  const { data } = useQuery(settingsQuery);
  const [form, setForm] = useState<SiteSettings | null>(null);

  useEffect(() => { if (data && !form) setForm(data); }, [data, form]);

  const save = useMutation({
    mutationFn: async (payload: Partial<SiteSettings>) => {
      const { error } = await supabase.from("site_settings").update(payload as never).eq("id", data!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Metadata saved"); qc.invalidateQueries({ queryKey: ["settings"] }); },
    onError: (e) => toast.error((e as Error).message),
  });

  if (!form) return <Loader2 className="animate-spin" />;

  return (
    <Card className="p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Website metadata</h2>
        <p className="text-sm text-muted-foreground">Controls what appears in the browser tab, Google search results, and social share previews (WhatsApp, Twitter, LinkedIn, Facebook).</p>
      </div>

      <F label="Browser tab title (also used as SEO / social title)">
        <Input value={form.seo_title ?? ""} onChange={e=>setForm({...form, seo_title:e.target.value})}
          placeholder="Muhammad Shah — Blockchain Expert & Full-Stack Developer" />
        <p className="text-xs text-muted-foreground">Recommended: under 60 characters.</p>
      </F>

      <F label="Meta description (SEO + social preview)">
        <Textarea rows={3} value={form.seo_description ?? ""} onChange={e=>setForm({...form, seo_description:e.target.value})}
          placeholder="Short summary of your site (shown under the title in Google and link previews)." />
        <p className="text-xs text-muted-foreground">Recommended: under 160 characters.</p>
      </F>

      <F label="Social share thumbnail (og:image) — upload multiple, pick one">
        <MediaPicker folder="og" accept="image/*" kind="image"
          currentUrl={form.seo_og_image}
          onSelect={(url) => setForm({ ...form, seo_og_image: url })} />
        <p className="text-xs text-muted-foreground">Recommended size: 1200×630px. Shown when your link is shared on social apps.</p>
      </F>

      <F label="Favicon (browser tab icon) — upload multiple, pick one">
        <MediaPicker folder="favicon" accept="image/*" kind="image"
          currentUrl={form.favicon_url}
          onSelect={(url) => setForm({ ...form, favicon_url: url })} />
        <p className="text-xs text-muted-foreground">Square PNG works best (e.g. 256×256).</p>
      </F>

      <Button onClick={() => save.mutate({
          seo_title: form.seo_title,
          seo_description: form.seo_description,
          seo_og_image: form.seo_og_image,
          favicon_url: form.favicon_url,
        })}
        disabled={save.isPending} className="gradient-bg text-primary-foreground border-0 gap-2">
        {save.isPending ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="h-4 w-4" />} Save metadata
      </Button>

      <p className="text-xs text-muted-foreground">
        Note: social platforms (WhatsApp, Facebook, Twitter) cache link previews. After changing the thumbnail, use their debugger tool to force a refresh, or the old image may keep showing for a while.
      </p>
    </Card>
  );
}


/* ---------------------- Menu tab ---------------------- */
function MenuTab() {
  const qc = useQueryClient();
  // All items, including hidden ones, so they can be switched back on
  const { data: items = [] } = useQuery({
    queryKey: ["nav", "all"],
    queryFn: async (): Promise<NavItem[]> => {
      const { data, error } = await supabase.from("nav_items").select("*").order("sort_order");
      if (error) throw error;
      return data as NavItem[];
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["nav"] });
  const [label, setLabel] = useState(""); const [target, setTarget] = useState("");

  const add = useMutation({ mutationFn: async () => {
    const { error } = await supabase.from("nav_items").insert({ label, target, sort_order: (items.at(-1)?.sort_order ?? 0) + 10 });
    if (error) throw error;
  }, onSuccess: () => { setLabel(""); setTarget(""); qc.invalidateQueries({ queryKey: ["nav"] }); toast.success("Added"); } });
  const toggle = useMutation({ mutationFn: async (it: NavItem) => { const { error } = await supabase.from("nav_items").update({ enabled: !it.enabled }).eq("id", it.id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["nav"] }) });

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap gap-2 items-end">
        <div><Label>Label</Label><Input value={label} onChange={e=>setLabel(e.target.value)} placeholder="About" /></div>
        <div><Label>Section id</Label><Input value={target} onChange={e=>setTarget(e.target.value)} placeholder="about" /></div>
        <Button onClick={()=>add.mutate()} disabled={!label || !target} className="gradient-bg text-primary-foreground border-0"><Plus className="h-4 w-4 mr-2" />Add</Button>
      </div>
      <Table>
        <TableHeader><TableRow><TableHead>Label</TableHead><TableHead>Target</TableHead><TableHead>Enabled</TableHead><TableHead></TableHead></TableRow></TableHeader>
        <TableBody>
          {items.map((it, i) => (
            <TableRow key={it.id}>
              <TableCell><InlineInput table="nav_items" id={it.id} field="label" value={it.label} onDone={refresh} label="Menu label" /></TableCell><TableCell><InlineInput table="nav_items" id={it.id} field="target" value={it.target} onDone={refresh} label="Section id" /></TableCell>
              <TableCell><Switch checked={it.enabled} onCheckedChange={() => toggle.mutate(it)} /></TableCell>
              <TableCell><div className="flex justify-end"><OrderButtons table="nav_items" items={items} index={i} onDone={refresh} /><Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Delete" onClick={() => removeRow("nav_items", it.id, `“${it.label}”`, refresh)}><Trash2 className="h-4 w-4" /></Button></div></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

/* ---------------------- Skills tab ---------------------- */
function SkillsTab() {
  const qc = useQueryClient();
  const { data } = useQuery(skillsQuery);
  const cats = data?.categories ?? [];
  const skills = data?.skills ?? [];
  const [newCat, setNewCat] = useState("");
  const invalidate = () => qc.invalidateQueries({ queryKey: ["skills"] });

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-3">
        <div className="flex gap-2 items-end">
          <div className="flex-1"><Label>New category</Label><Input value={newCat} onChange={e=>setNewCat(e.target.value)} placeholder="Frontend" /></div>
          <Button className="gradient-bg text-primary-foreground border-0" onClick={async ()=>{
            if (!newCat) return;
            const { error } = await supabase.from("skill_categories").insert({ name: newCat, sort_order: (cats.at(-1)?.sort_order ?? 0) + 10 });
            if (error) return toast.error(error.message);
            setNewCat(""); invalidate();
          }}><Plus className="h-4 w-4 mr-2" />Add category</Button>
        </div>
      </Card>
      {cats.map((cat, i) => (
        <CategoryCard key={cat.id} cat={cat} order={<OrderButtons table="skill_categories" items={cats} index={i} onDone={invalidate} />} skills={skills.filter(s => s.category_id === cat.id)} onChange={invalidate} />
      ))}
    </div>
  );
}

function CategoryCard({ cat, skills, onChange, order }: { cat: SkillCategory; skills: Skill[]; onChange: () => void; order: React.ReactNode }) {
  const [name, setName] = useState(""); const [level, setLevel] = useState(80);
  return (
    <Card className="p-6 space-y-3">
      <div className="flex justify-between items-center">
        <InlineInput table="skill_categories" id={cat.id} field="name" value={cat.name} onDone={onChange} label="Category name" className="max-w-xs font-semibold" />
        <div className="ml-auto">{order}</div>
        <Button variant="ghost" size="sm" aria-label="Delete" onClick={() => removeRow("skill_categories", cat.id, `“${cat.name}” and all its skills`, onChange)}><Trash2 className="h-4 w-4" /></Button>
      </div>
      <div className="flex gap-2 items-end">
        <div className="flex-1"><Label>Skill</Label><Input value={name} onChange={e=>setName(e.target.value)} placeholder="React" /></div>
        <div className="w-24"><Label>Level</Label><Input type="number" min={0} max={100} value={level} onChange={e=>setLevel(Number(e.target.value))} /></div>
        <Button className="gradient-bg text-primary-foreground border-0" onClick={async ()=>{
          if (!name) return;
          const { error } = await supabase.from("skills").insert({ category_id: cat.id, name, level, sort_order: (skills.at(-1)?.sort_order ?? 0) + 10 });
          if (error) return toast.error(error.message);
          setName(""); setLevel(80); onChange();
        }}><Plus className="h-4 w-4" /></Button>
      </div>
      <div className="grid lg:grid-cols-2 gap-2">
        {skills.map((sk, i) => (
          <SkillRow key={sk.id} sk={sk} onChange={onChange} order={<OrderButtons table="skills" items={skills} index={i} onDone={onChange} />} />
        ))}
      </div>
    </Card>
  );
}

function SkillRow({ sk, onChange, order }: { sk: Skill; onChange: () => void; order: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 border border-border rounded-md p-2">
      <IconPickerButton
        value={sk.icon_name ? { library: sk.icon_library, name: sk.icon_name } : null}
        label=""
        onChange={async (v: IconChoice | null) => {
          const { error } = await supabase.from("skills").update({
            icon_library: v?.library ?? "lucide",
            icon_name: v?.name ?? null,
          }).eq("id", sk.id);
          if (error) toast.error(error.message); else onChange();
        }}
      />
      <InlineInput table="skills" id={sk.id} field="name" value={sk.name} onDone={onChange} label="Skill name" className="min-w-0 flex-1" />
      <InlineInput table="skills" id={sk.id} field="level" type="number" min={0} max={100} value={sk.level} onDone={onChange} label="Skill level" className="w-16" />
      {order}
      <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeRow("skills", sk.id, `“${sk.name}”`, onChange)}><Trash2 className="h-3.5 w-3.5" /></Button>
    </div>
  );
}

/* ---------------------- Projects tab ---------------------- */
function ProjectsTab() {
  const qc = useQueryClient();
  const { data: projects = [] } = useQuery(projectsQuery);
  const [form, setForm] = useState({ title: "", description: "", long_description: "", url: "", github_url: "", tags: "" });

  const add = useMutation({ mutationFn: async () => {
    const { error } = await supabase.from("projects").insert({
      title: form.title, description: form.description,
      long_description: form.long_description || null,
      url: form.url,
      github_url: form.github_url || null,
      tags: form.tags.split(",").map(s=>s.trim()).filter(Boolean),
      thumbnail_url: null, // will be auto-fetched from URL at render time
      sort_order: (projects.at(-1)?.sort_order ?? 0) + 10,
    });
    if (error) throw error;
  }, onSuccess: () => { setForm({ title:"", description:"", long_description:"", url:"", github_url:"", tags:"" }); qc.invalidateQueries({ queryKey: ["projects"] }); toast.success("Added"); }});

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-3">
        <h3 className="font-semibold">Add project (thumbnail auto-fetched from live URL)</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <Input placeholder="Title" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} />
          <Input placeholder="Live URL (e.g. https://myapp.vercel.app)" value={form.url} onChange={e=>setForm({...form, url:e.target.value})} />
          <Input placeholder="GitHub URL (optional)" value={form.github_url} onChange={e=>setForm({...form, github_url:e.target.value})} />
          <Input placeholder="Tags (comma-separated)" value={form.tags} onChange={e=>setForm({...form, tags:e.target.value})} />
        </div>
        <Textarea placeholder="Short description (shown on card)" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
        <Textarea placeholder="Long description / detailed info (shown in the View popup — supports line breaks)" rows={5} value={form.long_description} onChange={e=>setForm({...form, long_description:e.target.value})} />
        <Button onClick={()=>add.mutate()} disabled={!form.title || !form.url} className="gradient-bg text-primary-foreground border-0"><Plus className="h-4 w-4 mr-2" />Add project</Button>
      </Card>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((p, i) => <ProjectCard key={p.id} p={p} onChange={()=>qc.invalidateQueries({ queryKey: ["projects"] })} order={<OrderButtons table="projects" items={projects} index={i} onDone={()=>qc.invalidateQueries({ queryKey: ["projects"] })} />} />)}
      </div>
    </div>
  );
}

function ProjectCard({ p, onChange, order }: { p: Project; onChange: () => void; order: React.ReactNode }) {
  const [featured, setFeatured] = useState(p.featured);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    title: p.title, description: p.description ?? "",
    long_description: p.long_description ?? "",
    url: p.url,
    github_url: p.github_url ?? "", tags: (p.tags ?? []).join(", "),
    thumbnail_url: p.thumbnail_url ?? "",
    documents: cleanDocs(p.documents),
  });
  const uploading = useUploading();
  const [saving, setSaving] = useState(false);
  async function save() {
    setSaving(true);
    const { error } = await supabase.from("projects").update({
      title: f.title, description: f.description,
      long_description: f.long_description || null,
      url: f.url,
      github_url: f.github_url || null, thumbnail_url: f.thumbnail_url || null,
      tags: f.tags.split(",").map(s=>s.trim()).filter(Boolean),
      ...(p.documents ? { documents: f.documents } : {}),
    } as never).eq("id", p.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Updated"); setOpen(false); onChange();
  }
  return (
    <Card className="overflow-hidden">
      <img src={p.thumbnail_url || autoThumbnail(p.url)} alt={p.title} className="w-full aspect-video object-cover" onError={(e)=>{ (e.currentTarget as HTMLImageElement).src=`https://placehold.co/1280x800/1a1a2e/64d1ff?text=${encodeURIComponent(p.title)}`; }} />
      <div className="p-4 space-y-2">
        <div className="flex justify-between items-start">
          <h4 className="font-semibold">{p.title}</h4>
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" onClick={()=>setOpen(true)}><Pencil className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeRow("projects", p.id, `“${p.title}”`, onChange)}><Trash2 className="h-4 w-4" /></Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>
        <div className="flex flex-wrap gap-1">{p.tags.map(t=><Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}</div>
        <div className="flex items-center gap-2 pt-2">
          <Switch checked={featured} onCheckedChange={async (v)=>{ setFeatured(v); await supabase.from("projects").update({ featured: v }).eq("id", p.id); onChange(); }} />
          <span className="text-xs">Featured</span>
          <div className="ml-auto">{order}</div>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit project</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Title</Label><Input value={f.title} onChange={e=>setF({...f, title:e.target.value})} /></div>
            <div><Label>Live URL</Label><Input value={f.url} onChange={e=>setF({...f, url:e.target.value})} /></div>
            <div><Label>GitHub URL</Label><Input value={f.github_url} onChange={e=>setF({...f, github_url:e.target.value})} /></div>
            <F label="Thumbnail (upload or pick; leave empty for an automatic screenshot)">
              <MediaPicker folder="project-thumbnails" accept="image/*" kind="image" currentUrl={f.thumbnail_url || null} onSelect={(url) => setF({ ...f, thumbnail_url: url })} />
              {f.thumbnail_url && <Button type="button" variant="outline" size="sm" onClick={() => setF({ ...f, thumbnail_url: "" })}>Use automatic screenshot</Button>}
            </F>
            <F label="Documents (reports, papers, slides…)">
              {p.documents ? <DocumentsEditor value={f.documents} onChange={(documents) => setF({ ...f, documents })} folder={`projects/${p.id}`} /> : <UpgradeNotice feature="Attaching documents" />}
            </F>
            <div><Label>Tags (comma-separated)</Label><Input value={f.tags} onChange={e=>setF({...f, tags:e.target.value})} /></div>
            <div><Label>Short description (card)</Label><Textarea rows={3} value={f.description} onChange={e=>setF({...f, description:e.target.value})} /></div>
            <div><Label>Long description (View popup)</Label><Textarea rows={6} value={f.long_description} onChange={e=>setF({...f, long_description:e.target.value})} placeholder="Full project details, features, tech notes… line breaks supported." /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || uploading} className="gradient-bg text-primary-foreground border-0">{saving ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : <Save className="h-4 w-4 mr-2" />}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

/* ---------------------- Services tab ---------------------- */
function ServicesTab() {
  const qc = useQueryClient();
  const { data: services = [] } = useQuery(servicesQuery);
  const [form, setForm] = useState({ title: "", description: "", starting_price: "", features: "", icon: "globe" });

  const add = useMutation({ mutationFn: async () => {
    const { error } = await supabase.from("services").insert({
      title: form.title, description: form.description, starting_price: form.starting_price || null, icon: form.icon,
      features: form.features.split(",").map(s=>s.trim()).filter(Boolean),
      sort_order: (services.at(-1)?.sort_order ?? 0) + 10,
    });
    if (error) throw error;
  }, onSuccess: () => { setForm({ title:"", description:"", starting_price:"", features:"", icon:"globe" }); qc.invalidateQueries({ queryKey: ["services"] }); toast.success("Added"); }});

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-3">
        <h3 className="font-semibold">Add service</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <Input placeholder="Title" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} />
          <Input placeholder="Starting price ($100)" value={form.starting_price} onChange={e=>setForm({...form, starting_price:e.target.value})} />
          <Input placeholder="Icon (globe|link|shield|file)" value={form.icon} onChange={e=>setForm({...form, icon:e.target.value})} />
          <Input placeholder="Features (comma-separated)" value={form.features} onChange={e=>setForm({...form, features:e.target.value})} />
        </div>
        <Textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
        <Button onClick={()=>add.mutate()} disabled={!form.title || !form.description} className="gradient-bg text-primary-foreground border-0"><Plus className="h-4 w-4 mr-2" />Add service</Button>
      </Card>
      <div className="grid md:grid-cols-2 gap-4">
        {services.map((s, i) => <ServiceCard key={s.id} s={s} onChange={()=>qc.invalidateQueries({ queryKey: ["services"] })} order={<OrderButtons table="services" items={services} index={i} onDone={()=>qc.invalidateQueries({ queryKey: ["services"] })} />} />)}
      </div>
    </div>
  );
}

function ServiceCard({ s, onChange, order }: { s: Service; onChange: () => void; order: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    title: s.title, description: s.description ?? "", starting_price: s.starting_price ?? "",
    icon: s.icon ?? "globe", features: (s.features ?? []).join(", "),
  });
  const [saving, setSaving] = useState(false);
  async function save() {
    setSaving(true);
    const { error } = await supabase.from("services").update({
      title: f.title, description: f.description, starting_price: f.starting_price || null, icon: f.icon,
      features: f.features.split(",").map(x=>x.trim()).filter(Boolean),
    }).eq("id", s.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Updated"); setOpen(false); onChange();
  }
  return (
    <Card className="p-4 space-y-2">
      <div className="flex justify-between items-start">
        <h4 className="font-semibold">{s.title}</h4>
        <div className="flex gap-1">
          {order}
          <Button size="icon" variant="ghost" onClick={()=>setOpen(true)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeRow("services", s.id, `“${s.title}”`, onChange)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{s.description}</p>
      <div className="flex flex-wrap gap-1">{s.features.map(x=><Badge key={x} variant="secondary" className="text-[10px]">{x}</Badge>)}</div>
      {s.starting_price && <p className="text-sm gradient-text font-semibold">{s.starting_price}</p>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit service</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Title</Label><Input value={f.title} onChange={e=>setF({...f, title:e.target.value})} /></div>
            <div><Label>Starting price</Label><Input value={f.starting_price} onChange={e=>setF({...f, starting_price:e.target.value})} /></div>
            <div><Label>Icon (globe|link|shield|file)</Label><Input value={f.icon} onChange={e=>setF({...f, icon:e.target.value})} /></div>
            <div><Label>Features (comma-separated)</Label><Input value={f.features} onChange={e=>setF({...f, features:e.target.value})} /></div>
            <div><Label>Description</Label><Textarea rows={3} value={f.description} onChange={e=>setF({...f, description:e.target.value})} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gradient-bg text-primary-foreground border-0">{saving ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : <Save className="h-4 w-4 mr-2" />}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

/* ---------------------- Submissions tab ---------------------- */
function MessagesTab() {
  const qc = useQueryClient();
  const { data: msgs = [], isLoading } = useQuery({
    queryKey: ["submissions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_submissions").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });

  if (isLoading) return <Loader2 className="animate-spin" />;

  const total = msgs.length;
  const last24 = msgs.filter(m => Date.now() - new Date(m.created_at).getTime() < 86400000).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4"><div className="text-xs text-muted-foreground">Total submissions</div><div className="text-2xl font-bold">{total}</div></Card>
        <Card className="p-4"><div className="text-xs text-muted-foreground">Last 24 hours</div><div className="text-2xl font-bold">{last24}</div></Card>
        <Card className="p-4"><div className="text-xs text-muted-foreground">Waiting for you</div><div className="text-2xl font-bold gradient-text">{msgs.filter(m => (m.status ?? "new") === "new").length}</div></Card>
        <Card className="p-4"><div className="text-xs text-muted-foreground">Replied</div><div className="text-2xl font-bold">{msgs.filter(m => m.status === "replied").length}</div></Card>
      </div>

      <Card className="p-4">
        <p className="text-sm text-muted-foreground">Every Get In Touch and Get Quote submission is captured below with the full details the visitor provided. Connect Gmail or Resend in the Email tab to also receive a copy in your inbox.</p>
      </Card>

      {msgs.length === 0 && (
        <Card className="p-12 text-center text-muted-foreground">
          <Inbox className="h-10 w-10 mx-auto mb-3 opacity-40" />
          No submissions yet. When someone fills the contact form, their details appear here.
        </Card>
      )}

      <div className="space-y-3">
        {msgs.map(m => <SubmissionCard key={m.id} m={m} onChange={()=>qc.invalidateQueries({ queryKey: ["submissions"] })} />)}
      </div>
    </div>
  );
}

function SubmissionCard({ m, onChange }: { m: any; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    full_name: m.full_name ?? "", email: m.email ?? "", phone: m.phone ?? "",
    company: m.company ?? "", subject: m.subject ?? "", budget: m.budget ?? "",
    timeline: m.timeline ?? "", details: m.details ?? "",
    services: (m.services ?? []).join(", "),
    status: m.status ?? "new",
  });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("contact_submissions").update({
      full_name: f.full_name, email: f.email, phone: f.phone || null,
      company: f.company || null, subject: f.subject || null, budget: f.budget || null,
      timeline: f.timeline || null, details: f.details, status: f.status,
      services: f.services.split(",").map((s: string)=>s.trim()).filter(Boolean),
    }).eq("id", m.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Updated"); setOpen(false); onChange();
  }
  async function setStatus(status: string) {
    const { error } = await supabase.from("contact_submissions").update({ status }).eq("id", m.id);
    if (error) return toast.error(error.message);
    onChange();
  }

  const status = m.status ?? "new";
  const statusColor: Record<string,string> = { new:"bg-primary/15 text-primary", "in-progress":"bg-amber-500/15 text-amber-500", replied:"bg-emerald-500/15 text-emerald-500", archived:"bg-muted text-muted-foreground" };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex justify-between items-start gap-4 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-base">{m.full_name}</h4>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${statusColor[status] ?? statusColor.new}`}>{status}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            <a href={`mailto:${m.email}`} className="underline hover:text-foreground">{m.email}</a>
            {m.phone && <> · <a href={`tel:${m.phone}`} className="hover:text-foreground">{m.phone}</a></>}
            {m.company && <> · {m.company}</>}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">{new Date(m.created_at).toLocaleString()}</p>
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-8 w-[140px] text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="in-progress">In progress</SelectItem>
              <SelectItem value="replied">Replied</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" variant="outline" onClick={()=>setOpen(true)}><Pencil className="h-4 w-4 mr-1" />Edit</Button>
          <Button asChild size="sm" variant="outline"><a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject || "Your inquiry")}`}>Reply</a></Button>
          {m.phone && <Button asChild size="sm" variant="outline"><a href={`https://wa.me/${m.phone.replace(/\D/g,"")}`} target="_blank" rel="noreferrer">WhatsApp</a></Button>}
          <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeRow("contact_submissions", m.id, `the message from ${m.full_name}`, onChange)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 text-sm">
        <Field label="Subject / Intent">{m.subject || <span className="text-muted-foreground">—</span>}</Field>
        <Field label="Budget">{m.budget || <span className="text-muted-foreground">Not specified</span>}</Field>
        <Field label="Timeline">{m.timeline || <span className="text-muted-foreground">Not specified</span>}</Field>
        <Field label="Services requested">
          {m.services?.length ? <div className="flex flex-wrap gap-1">{m.services.map((s: string) => <Badge key={s} variant="secondary">{s}</Badge>)}</div> : <span className="text-muted-foreground">None selected</span>}
        </Field>
      </div>

      <Field label="Project details / message">
        <p className="whitespace-pre-wrap text-sm bg-muted/40 rounded-md p-3 border border-border">{m.details}</p>
      </Field>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit submission</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Name</Label><Input value={f.full_name} onChange={e=>setF({...f, full_name:e.target.value})} /></div>
              <div><Label>Email</Label><Input value={f.email} onChange={e=>setF({...f, email:e.target.value})} /></div>
              <div><Label>Phone</Label><Input value={f.phone} onChange={e=>setF({...f, phone:e.target.value})} /></div>
              <div><Label>Company</Label><Input value={f.company} onChange={e=>setF({...f, company:e.target.value})} /></div>
              <div><Label>Budget</Label><Input value={f.budget} onChange={e=>setF({...f, budget:e.target.value})} /></div>
              <div><Label>Timeline</Label><Input value={f.timeline} onChange={e=>setF({...f, timeline:e.target.value})} /></div>
            </div>
            <div><Label>Subject / Intent</Label><Input value={f.subject} onChange={e=>setF({...f, subject:e.target.value})} /></div>
            <div><Label>Services (comma-separated)</Label><Input value={f.services} onChange={e=>setF({...f, services:e.target.value})} /></div>
            <div><Label>Status</Label>
              <Select value={f.status} onValueChange={v=>setF({...f, status:v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="in-progress">In progress</SelectItem>
                  <SelectItem value="replied">Replied</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Details / message</Label><Textarea rows={5} value={f.details} onChange={e=>setF({...f, details:e.target.value})} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gradient-bg text-primary-foreground border-0">{saving ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : <Save className="h-4 w-4 mr-2" />}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">{label}</div>
      <div className="text-sm">{children}</div>
    </div>
  );
}

/* ---------------------- Footer links tab ---------------------- */
const FOOTER_ICONS = ["github", "linkedin", "mail", "whatsapp", "phone", "twitter", "instagram", "link"];
const FOOTER_COLORS = ["github", "linkedin", "email", "whatsapp", "phone", "twitter", "instagram", "gray"];

function normalizeAdminFooterUrl(url: string, icon: string) {
  const raw = url.trim();
  const key = icon.toLowerCase();
  if (key === "whatsapp") {
    const digits = raw.replace(/\D/g, "");
    return digits ? `https://wa.me/${digits}` : raw;
  }
  if (key === "mail" || key === "email") return raw.includes(":") ? raw : `mailto:${raw}`;
  if (key === "phone") return raw.includes(":") ? raw : `tel:${raw.replace(/\s/g, "")}`;
  if (/^(https?:|mailto:|tel:)/i.test(raw)) return raw;
  return `https://${raw}`;
}

function FooterLinksTab() {
  const qc = useQueryClient();
  const { data: links = [], isLoading } = useQuery({
    queryKey: ["footer_links", "all"],
    queryFn: async (): Promise<FooterLink[]> => {
      const { data, error } = await supabase.from("footer_links").select("*").order("sort_order");
      if (error) throw error;
      return (data ?? []) as FooterLink[];
    },
  });
  const [form, setForm] = useState({ label: "", url: "", icon: "link", color: "gray" });
  const invalidate = () => qc.invalidateQueries({ queryKey: ["footer_links"] });

  async function add() {
    if (!form.label || !form.url) return;
    const { error } = await supabase.from("footer_links").insert({
      label: form.label,
      url: normalizeAdminFooterUrl(form.url, form.icon),
      icon: form.icon,
      color: form.color,
      sort_order: (links.at(-1)?.sort_order ?? 0) + 10,
      enabled: true,
    });
    if (error) return toast.error(error.message);
    setForm({ label: "", url: "", icon: "link", color: "gray" });
    invalidate(); toast.success("Footer link added");
  }

  if (isLoading) return <Loader2 className="animate-spin" />;

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-3">
        <h3 className="font-semibold">Add footer link</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <Input placeholder="Label (WhatsApp, GitHub, Email...)" value={form.label} onChange={e=>setForm({...form, label:e.target.value})} />
          <Input placeholder="URL / email / phone" value={form.url} onChange={e=>setForm({...form, url:e.target.value})} />
          <Select value={form.icon} onValueChange={v=>setForm({...form, icon:v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{FOOTER_ICONS.map(i=><SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={form.color} onValueChange={v=>setForm({...form, color:v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{FOOTER_COLORS.map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Button onClick={add} disabled={!form.label || !form.url} className="gradient-bg text-primary-foreground border-0"><Plus className="h-4 w-4 mr-2" />Add footer link</Button>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {links.map(link => <FooterLinkCard key={link.id} link={link} onChange={invalidate} />)}
      </div>
    </div>
  );
}

function FooterLinkCard({ link, onChange }: { link: FooterLink; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(link.enabled);
  const [f, setF] = useState({ label: link.label, url: link.url, icon: link.icon, color: link.color, sort_order: link.sort_order });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("footer_links").update({ ...f, url: normalizeAdminFooterUrl(f.url, f.icon) }).eq("id", link.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Footer link updated"); setOpen(false); onChange();
  }

  return (
    <Card className="p-4 space-y-3">
      <div className="flex justify-between items-start gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold">{link.label}</h4>
            <Badge variant={link.enabled ? "default" : "secondary"}>{link.enabled ? "Visible" : "Hidden"}</Badge>
          </div>
          <p className="text-xs text-muted-foreground truncate mt-1">{link.url}</p>
          <p className="text-[11px] text-muted-foreground mt-1">Icon: {link.icon} · Color: {link.color} · Order: {link.sort_order}</p>
        </div>
        <div className="flex gap-1 shrink-0">
          <Button size="icon" variant="ghost" onClick={()=>setOpen(true)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeRow("footer_links", link.id, `“${link.label}”`, onChange)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Switch checked={enabled} onCheckedChange={async (v)=>{ setEnabled(v); const { error } = await supabase.from("footer_links").update({ enabled: v }).eq("id", link.id); if (error) toast.error(error.message); onChange(); }} />
        <span className="text-xs">Show in footer</span>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit footer link</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Label</Label><Input value={f.label} onChange={e=>setF({...f, label:e.target.value})} /></div>
            <div><Label>URL / email / phone</Label><Input value={f.url} onChange={e=>setF({...f, url:e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Icon</Label><Select value={f.icon} onValueChange={v=>setF({...f, icon:v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{FOOTER_ICONS.map(i=><SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>Color</Label><Select value={f.color} onValueChange={v=>setF({...f, color:v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{FOOTER_COLORS.map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            </div>
            <div><Label>Display order</Label><Input type="number" value={f.sort_order} onChange={e=>setF({...f, sort_order:Number(e.target.value)})} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gradient-bg text-primary-foreground border-0">{saving ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : <Save className="h-4 w-4 mr-2" />}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

/* ---------------------- About highlights tab ---------------------- */
const HIGHLIGHT_ICONS = ["code","coins","shield","cloud","cpu","database","globe","lock","rocket","server","smartphone","sparkles","wrench"];

function HighlightsTab() {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery(aboutHighlightsQuery);
  const [form, setForm] = useState({ title: "", description: "", icon: "code" });
  const invalidate = () => qc.invalidateQueries({ queryKey: ["about_highlights"] });

  async function add() {
    if (!form.title || !form.description) return;
    const { error } = await supabase.from("about_highlights" as any).insert({
      title: form.title, description: form.description, icon: form.icon,
      sort_order: (items.at(-1)?.sort_order ?? 0) + 10,
    });
    if (error) return toast.error(error.message);
    setForm({ title:"", description:"", icon:"code" });
    invalidate(); toast.success("Added");
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-3">
        <h3 className="font-semibold">Add highlight card (shown on the right side of About Me)</h3>
        <div className="grid md:grid-cols-3 gap-3">
          <Input placeholder="Title (e.g. Full-Stack Development)" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} />
          <Select value={form.icon} onValueChange={v=>setForm({...form, icon:v})}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{HIGHLIGHT_ICONS.map(i=><SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
          </Select>
          <Button onClick={add} className="gradient-bg text-primary-foreground border-0"><Plus className="h-4 w-4 mr-2" />Add</Button>
        </div>
        <Textarea placeholder="Description" value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {items.map((h, i) => <HighlightCard key={h.id} h={h} onChange={invalidate} order={<OrderButtons table="about_highlights" items={items} index={i} onDone={invalidate} />} />)}
      </div>
    </div>
  );
}

function HighlightCard({ h, onChange, order }: { h: AboutHighlight; onChange: () => void; order: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: h.title, description: h.description, icon: h.icon });
  const [saving, setSaving] = useState(false);
  async function save() {
    setSaving(true);
    const { error } = await supabase.from("about_highlights" as any).update(f).eq("id", h.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Updated"); setOpen(false); onChange();
  }
  return (
    <Card className="p-4 space-y-2">
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{h.icon}</div>
          <h4 className="font-semibold">{h.title}</h4>
          <p className="text-xs text-muted-foreground mt-1">{h.description}</p>
        </div>
        <div className="flex gap-1 shrink-0">
          {order}
          <Button size="icon" variant="ghost" onClick={()=>setOpen(true)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeRow("about_highlights", h.id, `“${h.title}”`, onChange)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Edit highlight</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Title</Label><Input value={f.title} onChange={e=>setF({...f, title:e.target.value})} /></div>
            <div><Label>Icon</Label>
              <Select value={f.icon} onValueChange={v=>setF({...f, icon:v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{HIGHLIGHT_ICONS.map(i=><SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Description</Label><Textarea rows={3} value={f.description} onChange={e=>setF({...f, description:e.target.value})} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving} className="gradient-bg text-primary-foreground border-0">{saving ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : <Save className="h-4 w-4 mr-2" />}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

/* ---------------------- Page sections tab (visibility + order) ---------------------- */
function SectionsTab() {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery(pageSectionsQuery);
  const invalidate = () => qc.invalidateQueries({ queryKey: ["page_sections"] });

  const toggle = async (it: PageSection, enabled: boolean) => {
    const { error } = await supabase.from("page_sections" as any).update({ enabled }).eq("id", it.id);
    if (error) return toast.error(error.message);
    invalidate();
  };

  const move = async (index: number, dir: -1 | 1) => {
    const other = items[index + dir];
    const self = items[index];
    if (!other || !self) return;
    const [a, b] = [self.sort_order, other.sort_order];
    await supabase.from("page_sections" as any).update({ sort_order: b }).eq("id", self.id);
    await supabase.from("page_sections" as any).update({ sort_order: a }).eq("id", other.id);
    invalidate();
  };

  return (
    <Card className="p-6 space-y-4">
      <div>
        <h3 className="font-semibold">Page sections</h3>
        <p className="text-sm text-muted-foreground">Show, hide, reorder and retitle every section of the page. Leave a heading box empty to use the built-in text.</p>
      </div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={it.id} className="border border-border rounded-md bg-card">
          <div className="flex items-center gap-3 p-3">
            <span className="text-xs text-muted-foreground w-6">#{i + 1}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium">{it.label}</div>
              <div className="text-[11px] text-muted-foreground truncate">key: {it.key}</div>
            </div>
            <Button size="icon" variant="ghost" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></Button>
            <div className="flex items-center gap-2 pl-2 border-l border-border">
              <Switch checked={it.enabled} onCheckedChange={(v) => toggle(it, v)} />
              <span className="text-xs w-14">{it.enabled ? "Visible" : "Hidden"}</span>
            </div>
          </div>
          {it.key !== "hero" && it.title !== undefined && <SectionHeadingForm it={it} onDone={invalidate} />}
          </div>
        ))}
        {items.length === 0 && <div className="text-sm text-muted-foreground">No sections yet.</div>}
      </div>
    </Card>
  );
}

function SectionHeadingForm({ it, onDone }: { it: PageSection; onDone: () => void }) {
  const [f, setF] = useState({ eyebrow: it.eyebrow ?? "", title: it.title ?? "", highlight: it.highlight ?? "", subtitle: it.subtitle ?? "" });
  const [saving, setSaving] = useState(false);
  async function save() {
    setSaving(true);
    const row = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim() || null]));
    const { error } = await supabase.from("page_sections" as any).update(row).eq("id", it.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Heading saved"); onDone();
  }
  return (
    <details className="border-t border-border px-3 py-2">
      <summary className="cursor-pointer text-xs font-medium text-muted-foreground">Edit heading text</summary>
      <div className="grid sm:grid-cols-2 gap-3 py-3">
        <F label="Small label above"><Input value={f.eyebrow} onChange={e=>setF({...f, eyebrow:e.target.value})} /></F>
        <F label="Heading"><Input value={f.title} onChange={e=>setF({...f, title:e.target.value})} /></F>
        <F label="Colourful ending"><Input value={f.highlight} onChange={e=>setF({...f, highlight:e.target.value})} /></F>
        <F label="Text below"><Input value={f.subtitle} onChange={e=>setF({...f, subtitle:e.target.value})} /></F>
        <Button size="sm" onClick={save} disabled={saving} className="w-fit">Save heading</Button>
      </div>
    </details>
  );
}

/* ---------------------- Experience tab ---------------------- */
function ExperienceTab() {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery(experiencesQuery);
  const [form, setForm] = useState({
    title: "", organization: "", employment_type: "Internship",
    location: "", start_date: "", end_date: "", current: false,
    description: "", long_description: "", tech_stack: "", url: "", logo_url: "", documents: [] as Doc[],
  });
  // Per-session scratch folder so logos uploaded while adding a new experience
  // stay scoped to that draft and don't leak into other experience pickers.
  const [newFolderId, setNewFolderId] = useState(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now())));
  const invalidate = () => qc.invalidateQueries({ queryKey: ["experiences"] });

  const uploading = useUploading();
  async function add() {
    if (!form.title || !form.organization) return;
    const { error } = await supabase.from("experiences" as any).insert({
      title: form.title, organization: form.organization,
      employment_type: form.employment_type || null,
      location: form.location || null,
      start_date: form.start_date || null,
      end_date: form.current ? null : (form.end_date || null),
      current: form.current,
      description: form.description,
      long_description: form.long_description || null,
      tech_stack: form.tech_stack.split(",").map(s => s.trim()).filter(Boolean),
      url: form.url || null,
      logo_url: form.logo_url || null,
      ...(form.documents.length ? { documents: form.documents } : {}),
      sort_order: (items.at(-1)?.sort_order ?? 0) + 10,
    });
    if (error) return toast.error(error.message);
    setForm({ title:"", organization:"", employment_type:"Internship", location:"", start_date:"", end_date:"", current:false, description:"", long_description:"", tech_stack:"", url:"", logo_url:"", documents: [] });
    setNewFolderId((typeof crypto !== "undefined" && "randomUUID" in crypto) ? crypto.randomUUID() : String(Date.now()));
    invalidate(); toast.success("Experience added");
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-3">
        <h3 className="font-semibold">Add experience (job, internship, research…)</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <Input placeholder="Role / Title (e.g. Mitacs Research Intern)" value={form.title} onChange={e=>setForm({...form, title:e.target.value})} />
          <Input placeholder="Organization (e.g. Mitacs)" value={form.organization} onChange={e=>setForm({...form, organization:e.target.value})} />
          <Input placeholder="Employment type (Internship, Full-time…)" value={form.employment_type} onChange={e=>setForm({...form, employment_type:e.target.value})} />
          <Input placeholder="Location (Toronto, Remote…)" value={form.location} onChange={e=>setForm({...form, location:e.target.value})} />
          <Input placeholder="Start (e.g. Jun 2024)" value={form.start_date} onChange={e=>setForm({...form, start_date:e.target.value})} />
          <Input placeholder="End (e.g. Aug 2024)" value={form.end_date} onChange={e=>setForm({...form, end_date:e.target.value})} disabled={form.current} />
          <Input placeholder="Tech stack (comma-separated)" value={form.tech_stack} onChange={e=>setForm({...form, tech_stack:e.target.value})} />
          <Input placeholder="Website (optional)" value={form.url} onChange={e=>setForm({...form, url:e.target.value})} />
        </div>
        <div className="flex items-center gap-2">
          <Switch checked={form.current} onCheckedChange={(v)=>setForm({...form, current:v})} />
          <span className="text-sm">Currently working here</span>
        </div>
        <Textarea placeholder="Short description (shown on card, 1–2 lines)" rows={2} value={form.description} onChange={e=>setForm({...form, description:e.target.value})} />
        <Textarea placeholder="Long description (shown in popup — full responsibilities, achievements, projects worked on)" rows={5} value={form.long_description} onChange={e=>setForm({...form, long_description:e.target.value})} />

        <F label="Organization logo — upload multiple, pick one (scoped to this new entry)">
          <MediaPicker folder={`experience-logos/_draft-${newFolderId}`} accept="image/*" kind="image"
            currentUrl={form.logo_url}
            onSelect={(url) => setForm({ ...form, logo_url: url })} />
        </F>
        <F label="Certificates & documents (visitors can open these)">
          <DocumentsEditor value={form.documents} onChange={(documents) => setForm({ ...form, documents })} folder="experience" />
        </F>

        <Button onClick={add} disabled={uploading || !form.title || !form.organization} className="gradient-bg text-primary-foreground border-0"><Plus className="h-4 w-4 mr-2" />Add experience</Button>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {items.map((e, i) => <ExperienceEditCard key={e.id} e={e} onChange={invalidate} order={<OrderButtons table="experiences" items={items} index={i} onDone={invalidate} />} />)}
      </div>
    </div>
  );
}

function ExperienceEditCard({ e, onChange, order }: { e: Experience; onChange: () => void; order: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    title: e.title, organization: e.organization,
    employment_type: e.employment_type ?? "",
    location: e.location ?? "",
    start_date: e.start_date ?? "", end_date: e.end_date ?? "",
    current: e.current,
    description: e.description ?? "",
    long_description: e.long_description ?? "",
    tech_stack: (e.tech_stack ?? []).join(", "),
    url: e.url ?? "",
    logo_url: e.logo_url ?? "",
    documents: cleanDocs(e.documents),
  });
  const uploading = useUploading();
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("experiences" as any).update({
      title: f.title, organization: f.organization,
      employment_type: f.employment_type || null,
      location: f.location || null,
      start_date: f.start_date || null,
      end_date: f.current ? null : (f.end_date || null),
      current: f.current,
      description: f.description,
      long_description: f.long_description || null,
      tech_stack: f.tech_stack.split(",").map(s => s.trim()).filter(Boolean),
      url: f.url || null,
      logo_url: f.logo_url || null,
      ...(e.documents ? { documents: f.documents } : {}),
    }).eq("id", e.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Updated"); setOpen(false); onChange();
  }

  return (
    <Card className="p-4 space-y-2">
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-start gap-3 min-w-0">
          {e.logo_url ? (
            <img src={e.logo_url} alt={e.organization} className="w-11 h-11 rounded-lg object-contain bg-white p-1 border border-border shrink-0" />
          ) : (
            <div className="w-11 h-11 rounded-lg grid place-items-center bg-muted shrink-0"><Building2 className="w-5 h-5" /></div>
          )}
          <div className="min-w-0">
            <h4 className="font-semibold text-sm truncate">{e.title}</h4>
            <p className="text-xs text-muted-foreground truncate">{e.organization}{e.employment_type ? ` · ${e.employment_type}` : ""}</p>
            <p className="text-[11px] text-muted-foreground">{[e.start_date, e.current ? "Present" : e.end_date].filter(Boolean).join(" — ")}{e.location ? ` · ${e.location}` : ""}</p>
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          {order}
          <Button size="icon" variant="ghost" onClick={()=>setOpen(true)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => removeRow("experiences", e.id, `“${e.title}”`, onChange)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
      {e.tech_stack.length > 0 && (
        <div className="flex flex-wrap gap-1">{e.tech_stack.slice(0, 6).map(t => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}</div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[92vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit experience</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Title</Label><Input value={f.title} onChange={ev=>setF({...f, title:ev.target.value})} /></div>
              <div><Label>Organization</Label><Input value={f.organization} onChange={ev=>setF({...f, organization:ev.target.value})} /></div>
              <div><Label>Type</Label><Input value={f.employment_type} onChange={ev=>setF({...f, employment_type:ev.target.value})} /></div>
              <div><Label>Location</Label><Input value={f.location} onChange={ev=>setF({...f, location:ev.target.value})} /></div>
              <div><Label>Start</Label><Input value={f.start_date} onChange={ev=>setF({...f, start_date:ev.target.value})} /></div>
              <div><Label>End</Label><Input value={f.end_date} onChange={ev=>setF({...f, end_date:ev.target.value})} disabled={f.current} /></div>
            </div>
            <div className="flex items-center gap-2"><Switch checked={f.current} onCheckedChange={(v)=>setF({...f, current:v})} /><span className="text-sm">Currently working here</span></div>
            <div><Label>Website</Label><Input value={f.url} onChange={ev=>setF({...f, url:ev.target.value})} /></div>
            <div><Label>Tech stack (comma-separated)</Label><Input value={f.tech_stack} onChange={ev=>setF({...f, tech_stack:ev.target.value})} /></div>
            <div><Label>Short description</Label><Textarea rows={2} value={f.description} onChange={ev=>setF({...f, description:ev.target.value})} /></div>
            <div><Label>Long description (popup)</Label><Textarea rows={6} value={f.long_description} onChange={ev=>setF({...f, long_description:ev.target.value})} /></div>
            <F label="Organization logo (only pics uploaded for this entry)">
              <MediaPicker folder={`experience-logos/${e.id}`} accept="image/*" kind="image"
                currentUrl={f.logo_url}
                onSelect={(url) => setF({ ...f, logo_url: url })} />
            </F>
            <F label="Certificates & documents (visitors can open these)">
              {e.documents ? <DocumentsEditor value={f.documents} onChange={(documents) => setF({ ...f, documents })} folder={`experience/${e.id}`} /> : <UpgradeNotice feature="Attaching documents" />}
            </F>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || uploading} className="gradient-bg text-primary-foreground border-0">{saving ? <Loader2 className="animate-spin h-4 w-4 mr-2"/> : <Save className="h-4 w-4 mr-2" />}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

/* ============================================================
   Email & Environment (app_config table)
   ============================================================ */

type AppConfigRow = {
  key: string;
  value: string | null;
  is_secret: boolean;
  is_locked: boolean;
  category: string;
  description: string | null;
  updated_at: string;
};

const appConfigQuery = {
  queryKey: ["app_config"],
  queryFn: async (): Promise<AppConfigRow[]> => {
    const { data, error } = await supabase.from("app_config" as any).select("*").order("category").order("key");
    if (error) throw error;
    return (data ?? []) as unknown as AppConfigRow[];
  },
};

/** Verifies the current admin's password by re-signing in silently. */
async function verifyAdminPassword(password: string): Promise<boolean> {
  const { data: userRes } = await supabase.auth.getUser();
  const email = userRes.user?.email;
  if (!email) return false;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return !error;
}

function PasswordGateDialog({ open, title, onCancel, onVerified }: {
  open: boolean; title: string; onCancel: () => void; onVerified: () => void;
}) {
  const [pw, setPw] = useState("");
  const [checking, setChecking] = useState(false);
  useEffect(() => { if (!open) setPw(""); }, [open]);
  async function confirm() {
    setChecking(true);
    const ok = await verifyAdminPassword(pw);
    setChecking(false);
    if (!ok) { toast.error("Incorrect admin password"); return; }
    onVerified();
  }
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Lock className="h-4 w-4" /> {title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Label>Admin password</Label>
          <Input type="password" value={pw} onChange={(e) => setPw(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && pw && confirm()} autoFocus />
          <p className="text-xs text-muted-foreground">Required to modify sensitive configuration.</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={confirm} disabled={!pw || checking}>
            {checking ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Lock className="h-4 w-4 mr-2" />}Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EmailTab() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery(appConfigQuery);
  const email = rows.filter(r => r.category === "email");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [gateFor, setGateFor] = useState<null | "save">(null);

  const valueOf = (k: string) => draft[k] ?? email.find(r => r.key === k)?.value ?? "";
  const provider = (valueOf("EMAIL_PROVIDER") || "gmail").toLowerCase();
  const dirty = Object.keys(draft).some(k => (email.find(e => e.key === k)?.value ?? "") !== draft[k]);

  const KEYS_BY_PROVIDER: Record<string, string[]> = {
    gmail:  ["EMAIL_NOTIFY_TO", "GMAIL_USER_EMAIL", "GMAIL_CLIENT_ID", "GMAIL_CLIENT_SECRET", "GMAIL_REFRESH_TOKEN"],
    resend: ["EMAIL_NOTIFY_TO", "EMAIL_FROM_ADDRESS", "EMAIL_FROM_NAME", "EMAIL_REPLY_TO", "EMAIL_API_KEY"],
    none:   [],
  };
  const shownKeys = KEYS_BY_PROVIDER[provider] ?? [];
  const shown = shownKeys.map(k => email.find(r => r.key === k)).filter((r): r is NonNullable<typeof r> => !!r);

  async function doSave() {
    const updates = Object.entries(draft).map(([key, value]) =>
      supabase.from("app_config" as any).update({ value }).eq("key", key)
    );
    const results = await Promise.all(updates);
    const err = results.find(r => r.error);
    if (err?.error) { toast.error(err.error.message); return; }
    toast.success("Email settings saved");
    setDraft({});
    qc.invalidateQueries({ queryKey: ["app_config"] });
  }

  if (isLoading) return <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2"><Mail className="h-4 w-4" /> Email service</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Choose how contact-form notifications reach your inbox. Both options work on <strong>any hosting provider</strong> (Cloudflare, Vercel, Hostinger…).
          </p>
        </div>

        <div className="space-y-1.5">
          <Label>Provider</Label>
          <Select value={provider} onValueChange={(v) => setDraft(d => ({ ...d, EMAIL_PROVIDER: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="gmail">Gmail (free — sends from your Gmail address)</SelectItem>
              <SelectItem value="resend">Resend (custom domain — e.g. contact@yourdomain.com)</SelectItem>
              <SelectItem value="none">Disabled (only save submissions, no email)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {provider === "gmail" && "Uses Google OAuth. Free forever. Sender = your @gmail address."}
            {provider === "resend" && "Requires a Resend account + your domain verified. Free tier = 3,000 emails/month."}
            {provider === "none" && "Submissions still land in the Submissions tab; no email is sent."}
          </p>
        </div>

        {shown.map(row => (
          <div key={row.key} className="space-y-1.5">
            <Label className="flex items-center gap-2">
              {row.key}
              {row.is_secret && <Badge variant="outline" className="text-[10px]">secret</Badge>}
            </Label>
            {row.description && <p className="text-xs text-muted-foreground">{row.description}</p>}
            <Input
              type={row.is_secret ? "password" : "text"}
              value={valueOf(row.key)}
              placeholder={
                row.key === "EMAIL_FROM_ADDRESS" ? "contact@yourdomain.com" :
                row.key === "EMAIL_FROM_NAME" ? "Your Name" :
                row.key === "EMAIL_REPLY_TO" ? "you@yourdomain.com (optional)" :
                row.key === "EMAIL_API_KEY" ? "re_xxxxxxxxxxxxxxxx" :
                row.key === "EMAIL_NOTIFY_TO" ? "you@example.com" :
                row.key === "GMAIL_USER_EMAIL" ? "you@gmail.com" : ""
              }
              onChange={(e) => setDraft(d => ({ ...d, [row.key]: e.target.value }))}
            />
          </div>
        ))}

        <div className="flex justify-end pt-2 border-t">
          <Button onClick={() => setGateFor("save")} disabled={!dirty} className="gradient-bg text-primary-foreground border-0">
            <Save className="h-4 w-4 mr-2" /> Save changes
          </Button>
        </div>
      </Card>

      {provider === "resend" && (
        <Card className="p-4 bg-muted/30 text-sm space-y-3">
          <p className="font-medium text-foreground">📋 Setting up Resend (custom domain — 5 min)</p>
          <ol className="list-decimal ml-5 space-y-1.5 text-muted-foreground text-xs">
            <li>Sign up free at <a className="underline" href="https://resend.com" target="_blank" rel="noreferrer">resend.com</a>.</li>
            <li><strong>Domains → Add Domain</strong> → enter your domain (e.g. <code className="bg-muted px-1 rounded">yourdomain.com</code>).</li>
            <li>Add the shown DNS records (SPF, DKIM, DMARC) at your domain registrar. Wait for verification (usually a few minutes).</li>
            <li><strong>API Keys → Create API Key</strong> → copy the <code className="bg-muted px-1 rounded">re_…</code> value into <strong>EMAIL_API_KEY</strong> above.</li>
            <li>Fill <strong>EMAIL_FROM_ADDRESS</strong> with an address on your verified domain (e.g. <code className="bg-muted px-1 rounded">contact@yourdomain.com</code>).</li>
            <li>Fill <strong>EMAIL_NOTIFY_TO</strong> with the inbox that should receive notifications. Save. Done.</li>
          </ol>
          <p className="text-xs text-muted-foreground">Works identically on Cloudflare, Vercel, Hostinger, or any host — pure HTTPS.</p>
        </Card>
      )}

      {provider === "gmail" && (
        <Card className="p-4 bg-muted/30 text-sm space-y-3">
          <p className="flex items-start gap-2 text-muted-foreground">
            <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0" />
            <span>Sends notifications from your Gmail address. Free, portable, no domain needed.</span>
          </p>
          <details className="text-xs">
            <summary className="cursor-pointer font-medium text-foreground">📋 How to get GMAIL_CLIENT_ID / SECRET / REFRESH_TOKEN (5 min, one-time)</summary>
            <ol className="list-decimal ml-5 mt-2 space-y-1.5 text-muted-foreground">
              <li>Go to <a className="underline" href="https://console.cloud.google.com/" target="_blank" rel="noreferrer">console.cloud.google.com</a> → create/select a project.</li>
              <li><strong>APIs &amp; Services → Library</strong> → enable <em>Gmail API</em>.</li>
              <li><strong>OAuth consent screen</strong> → External → fill app name + your email. Then click <strong>Publish app</strong> (status "In production") — if it stays in "Testing", the refresh token <strong>expires after 7 days</strong> and emails silently stop.</li>
              <li><strong>Credentials → Create Credentials → OAuth Client ID</strong> → type <em>Web application</em>. Add authorized redirect URI: <code className="bg-muted px-1 rounded">https://developers.google.com/oauthplayground</code>. Copy the <strong>Client ID</strong> and <strong>Client Secret</strong> into the fields above.</li>
              <li>Open <a className="underline" href="https://developers.google.com/oauthplayground/" target="_blank" rel="noreferrer">OAuth Playground</a> → gear icon (top-right) → tick <em>Use your own OAuth credentials</em> → paste Client ID + Secret.</li>
              <li>In the left panel, scroll to <strong>Gmail API v1</strong> → tick <code className="bg-muted px-1 rounded">https://www.googleapis.com/auth/gmail.send</code> (send-only) → click <em>Authorize APIs</em> → sign in with the Gmail you want to send from. If Google warns "app isn't verified", click <em>Advanced → Go to (your app)</em> — it's your own app.</li>
              <li>Click <em>Exchange authorization code for tokens</em> → copy the <strong>Refresh token</strong> into the field above.</li>
              <li>Enter that same Gmail address as <code className="bg-muted px-1 rounded">GMAIL_USER_EMAIL</code>. Save. Done.</li>
            </ol>
          </details>
        </Card>
      )}

      <PasswordGateDialog
        open={gateFor === "save"}
        title="Confirm email settings change"
        onCancel={() => setGateFor(null)}
        onVerified={() => { setGateFor(null); doSave(); }}
      />
    </div>
  );
}


/** Names of platform-managed env vars we expose read-only (never editable from the app). */
const PLATFORM_ENV_KEYS = [
  "VITE_SUPABASE_URL",
  "VITE_SUPABASE_PUBLISHABLE_KEY",
] as const;

function EnvTab() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery(appConfigQuery);
  const [reveal, setReveal] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<AppConfigRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<AppConfigRow | null>(null);

  async function doDelete(row: AppConfigRow) {
    const { error } = await supabase.from("app_config" as any).delete().eq("key", row.key);
    if (error) { toast.error(error.message); return; }
    toast.success(`Deleted ${row.key}`);
    qc.invalidateQueries({ queryKey: ["app_config"] });
  }

  return (
    <div className="space-y-6">
      <Card className="p-4 border-amber-500/40 bg-amber-500/5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          <div className="text-sm space-y-1">
            <p className="font-medium">How environment values work here</p>
            <p className="text-muted-foreground">
              Values in this table are read from the database at runtime — change them here and they take effect immediately.
              <br />
              <strong>Platform secrets</strong> (Supabase URL, service role key, database URL) are set as environment variables on your hosting provider (Vercel) and cannot be edited from any app UI — that's by design, since a compromised admin account would otherwise take over your entire backend.
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2"><KeyRound className="h-4 w-4" /> App configuration</h2>
            <p className="text-sm text-muted-foreground">Editable key/value pairs stored in the database. Add anything your app needs.</p>
          </div>
          <Button size="sm" onClick={() => setCreating(true)}><Plus className="h-4 w-4 mr-1" /> New</Button>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Key</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="w-[140px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(r => {
                const shown = reveal[r.key] || !r.is_secret;
                const display = r.value == null || r.value === "" ? "—" : shown ? r.value : "•".repeat(Math.min(12, r.value.length));
                return (
                  <TableRow key={r.key}>
                    <TableCell className="font-mono text-xs">
                      <div className="flex items-center gap-1.5">
                        {r.key}
                        {r.is_locked && <Lock className="h-3 w-3 text-muted-foreground" />}
                      </div>
                      {r.description && <div className="text-[11px] text-muted-foreground font-sans mt-0.5">{r.description}</div>}
                    </TableCell>
                    <TableCell className="font-mono text-xs break-all max-w-[260px]">
                      <div className="flex items-center gap-2">
                        <span className="truncate">{display}</span>
                        {r.is_secret && r.value && (
                          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0"
                            onClick={() => setReveal(s => ({ ...s, [r.key]: !s[r.key] }))}>
                            {shown ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px]">{r.category}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" onClick={() => setEditing(r)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" disabled={r.is_locked}
                          title={r.is_locked ? "Core entry — cannot be deleted, only modified" : "Delete"}
                          onClick={() => setPendingDelete(r)}>
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-6">No entries yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      <Card className="p-6 space-y-3">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2"><Lock className="h-4 w-4" /> Platform variables (read-only)</h2>
          <p className="text-sm text-muted-foreground">Set as environment variables on your hosting provider (Vercel). Shown here for reference — cannot be edited from the app.</p>
        </div>
        <Table>
          <TableHeader><TableRow><TableHead>Key</TableHead><TableHead>Value</TableHead></TableRow></TableHeader>
          <TableBody>
            {PLATFORM_ENV_KEYS.map(k => {
              const v = (import.meta.env as Record<string, string | undefined>)[k];
              const isKey = k.includes("KEY");
              const shown = reveal[k] || !isKey;
              const display = v ? (shown ? v : v.slice(0, 8) + "…" + v.slice(-4)) : "not set";
              return (
                <TableRow key={k}>
                  <TableCell className="font-mono text-xs">{k}</TableCell>
                  <TableCell className="font-mono text-xs break-all">
                    <div className="flex items-center gap-2">
                      <span className="truncate max-w-[420px]">{display}</span>
                      {isKey && v && (
                        <Button variant="ghost" size="icon" className="h-6 w-6"
                          onClick={() => setReveal(s => ({ ...s, [k]: !s[k] }))}>
                          {shown ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            <TableRow>
              <TableCell className="font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</TableCell>
              <TableCell className="text-xs text-muted-foreground">Server-only. Never exposed to the app or admin UI.</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>

      {editing && (
        <EditEnvDialog row={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); qc.invalidateQueries({ queryKey: ["app_config"] }); }} />
      )}
      {creating && (
        <CreateEnvDialog onClose={() => setCreating(false)} onSaved={() => { setCreating(false); qc.invalidateQueries({ queryKey: ["app_config"] }); }} />
      )}
      <PasswordGateDialog
        open={!!pendingDelete}
        title={`Delete ${pendingDelete?.key ?? ""}`}
        onCancel={() => setPendingDelete(null)}
        onVerified={() => { const r = pendingDelete!; setPendingDelete(null); doDelete(r); }}
      />
    </div>
  );
}

function EditEnvDialog({ row, onClose, onSaved }: { row: AppConfigRow; onClose: () => void; onSaved: () => void }) {
  const [value, setValue] = useState(row.value ?? "");
  const [description, setDescription] = useState(row.description ?? "");
  const [gate, setGate] = useState(false);
  async function save() {
    const { error } = await supabase.from("app_config" as any).update({ value, description }).eq("key", row.key);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved");
    onSaved();
  }
  return (
    <>
      <Dialog open onOpenChange={(v) => !v && onClose()}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit {row.key}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Value</Label>
              <Input type={row.is_secret ? "password" : "text"} value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={() => setGate(true)}><Lock className="h-4 w-4 mr-2" /> Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <PasswordGateDialog open={gate} title={`Confirm change to ${row.key}`} onCancel={() => setGate(false)} onVerified={() => { setGate(false); save(); }} />
    </>
  );
}

function CreateEnvDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [category, setCategory] = useState("general");
  const [isSecret, setIsSecret] = useState(false);
  const [description, setDescription] = useState("");
  const [gate, setGate] = useState(false);
  async function create() {
    if (!/^[A-Z][A-Z0-9_]*$/.test(key)) { toast.error("Key must be UPPER_SNAKE_CASE"); return; }
    const { error } = await supabase.from("app_config" as any).insert({
      key, value, category, is_secret: isSecret, is_locked: false, description,
    } as any);
    if (error) { toast.error(error.message); return; }
    toast.success("Added");
    onSaved();
  }
  return (
    <>
      <Dialog open onOpenChange={(v) => !v && onClose()}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>New configuration entry</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Key</Label>
              <Input placeholder="MY_API_KEY" value={key} onChange={(e) => setKey(e.target.value.toUpperCase())} />
            </div>
            <div>
              <Label>Value</Label>
              <Input type={isSecret ? "password" : "text"} value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={isSecret} onCheckedChange={setIsSecret} id="isSecret" />
              <Label htmlFor="isSecret" className="cursor-pointer">Treat as secret (masked)</Label>
            </div>
            <div>
              <Label>Category</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={() => setGate(true)} disabled={!key}><Lock className="h-4 w-4 mr-2" /> Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <PasswordGateDialog open={gate} title="Confirm new configuration entry" onCancel={() => setGate(false)} onVerified={() => { setGate(false); create(); }} />
    </>
  );
}



/* ================================================================== */
/* ============  BRANDING / THEME / NAVBAR / ADMINS TABS  =========== */
/* ================================================================== */

const THEME_TOKEN_KEYS: (keyof ThemeTokens)[] = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground",
  "primary", "primary-foreground", "secondary", "secondary-foreground",
  "muted", "muted-foreground", "accent", "accent-foreground",
  "destructive", "destructive-foreground", "border", "input", "ring",
  "g1", "g2", "g3",
];

/** Hex versions of the palette in src/styles.css, shown as the starting values. */
const BUILT_IN_THEME_DEFAULTS: Record<"light" | "dark", Record<string, string>> = {
  light: {
    "background": "#f4f3fd",
    "foreground": "#13122c",
    "card": "#ffffff",
    "card-foreground": "#13122c",
    "popover": "#ffffff",
    "popover-foreground": "#13122c",
    "primary": "#6b2ae3",
    "primary-foreground": "#fcfcfc",
    "secondary": "#ecebfa",
    "secondary-foreground": "#13122c",
    "muted": "#ecebfa",
    "muted-foreground": "#4f506b",
    "accent": "#e9e7fc",
    "accent-foreground": "#13122c",
    "destructive": "#db1a2b",
    "destructive-foreground": "#fcfcfc",
    "border": "#dcd6ea",
    "input": "#cbc2e0",
    "ring": "#6b2ae3",
    "g1": "#7920f1",
    "g2": "#0079d0",
    "g3": "#d90086",
  },
  dark: {
    "background": "#06070f",
    "foreground": "#f4f5f9",
    "card": "#0d0e19",
    "card-foreground": "#f4f5f9",
    "popover": "#0d0e19",
    "popover-foreground": "#f4f5f9",
    "primary": "#9e7aff",
    "primary-foreground": "#fcfcfc",
    "secondary": "#161722",
    "secondary-foreground": "#f4f5f9",
    "muted": "#161722",
    "muted-foreground": "#a1a4b2",
    "accent": "#1a1c28",
    "accent-foreground": "#f4f5f9",
    "destructive": "#f14445",
    "destructive-foreground": "#fcfcfc",
    "border": "#23242f",
    "input": "#2a2b36",
    "ring": "#9e7aff",
    "g1": "#ab88ff",
    "g2": "#00d5ef",
    "g3": "#ff78be",
  },
};

const NAVBAR_COLOR_KEYS: (keyof NavbarConfig)[] = [
  "bg_light", "text_light", "hover_light", "mobile_bg_light",
  "bg_dark", "text_dark", "hover_dark", "mobile_bg_dark",
];

/* -------------------- Branding tab -------------------- */
function BrandingTab() {
  const qc = useQueryClient();
  const { data } = useQuery(settingsQuery);
  const [form, setForm] = useState<SiteSettings | null>(null);
  useEffect(() => { if (data && !form) setForm(data); }, [data, form]);
  const save = useMutation({
    mutationFn: async (payload: Partial<SiteSettings>) => {
      const { error } = await supabase.from("site_settings").update(payload as never).eq("id", data!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Saved"); qc.invalidateQueries({ queryKey: ["settings"] }); },
    onError: (e) => toast.error((e as Error).message),
  });
  if (!form) return <Loader2 className="animate-spin" />;
  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4">
        <h3 className="font-semibold flex items-center gap-2"><ImageIcon className="h-4 w-4" /> Logo image (optional)</h3>
        <p className="text-xs text-muted-foreground">If set, replaces the text logo in the navbar. Recommended: transparent PNG or SVG.</p>
        <MediaPicker folder="logos" accept="image/*" kind="image"
          currentUrl={form.logo_url}
          onSelect={(url) => { setForm({ ...form, logo_url: url }); save.mutate({ logo_url: url }); }} />
        {form.logo_url && (
          <Button variant="outline" size="sm" onClick={() => { setForm({ ...form, logo_url: null }); save.mutate({ logo_url: null }); }}>
            <Trash2 className="h-4 w-4 mr-2" /> Remove logo (use text)
          </Button>
        )}
      </Card>

      <Card className="p-6 space-y-4">
        <h3 className="font-semibold">Text logo (used when no image)</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <F label="Logo text"><Input value={form.logo_text} onChange={e => setForm({ ...form, logo_text: e.target.value })} placeholder="MisterShah" /></F>
          <F label={`Size (px): ${form.logo_width_px}`}>
            <input type="range" min={20} max={200} value={form.logo_width_px}
              onChange={e => setForm({ ...form, logo_width_px: Number(e.target.value) })}
              className="w-full" />
          </F>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={form.logo_show_brackets} onCheckedChange={(v) => setForm({ ...form, logo_show_brackets: v })} />
          Wrap in <code>&lt;/&gt;</code> brackets (developer style)
        </label>
        <div className="p-4 rounded border border-dashed border-border bg-muted/30">
          <div className="text-xs text-muted-foreground mb-2">Preview:</div>
          <div className="font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-purple-400 bg-clip-text text-transparent"
            style={{ fontSize: `${Math.max(14, Math.round(form.logo_width_px * 0.55))}px` }}>
            {form.logo_show_brackets ? `<${form.logo_text} />` : form.logo_text}
          </div>
        </div>
        <Button onClick={() => save.mutate({
          logo_text: form.logo_text, logo_width_px: form.logo_width_px, logo_show_brackets: form.logo_show_brackets,
        })} disabled={save.isPending} className="gradient-bg text-primary-foreground border-0 gap-2">
          {save.isPending ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="h-4 w-4" />} Save
        </Button>
      </Card>
    </div>
  );
}

/* -------------------- Theme colors tab -------------------- */
function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function toHexByte(n: number) {
  return clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
}

function normalizeHexColor(value: string): string | null {
  const v = value.trim();
  if (/^#[0-9a-f]{3}$/i.test(v)) {
    return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`.toLowerCase();
  }
  if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v)) return v.slice(0, 7).toLowerCase();
  return null;
}

function parseChannel(value: string, base = 255) {
  const v = value.trim();
  return v.endsWith("%") ? (parseFloat(v) / 100) * base : parseFloat(v);
}

function parseHue(value: string) {
  const v = value.trim();
  const n = parseFloat(v);
  if (v.endsWith("turn")) return n * 360;
  if (v.endsWith("rad")) return n * (180 / Math.PI);
  if (v.endsWith("grad")) return n * 0.9;
  return n;
}

function rgbToHex(value: string): string | null {
  const m = value.match(/rgba?\(([^)]+)\)/i);
  if (!m) return null;
  const parts = m[1].replace(/,/g, " ").split("/")[0].trim().split(/\s+/).slice(0, 3);
  if (parts.length < 3) return null;
  return `#${toHexByte(parseChannel(parts[0]))}${toHexByte(parseChannel(parts[1]))}${toHexByte(parseChannel(parts[2]))}`;
}

function hslToHex(value: string): string | null {
  const m = value.match(/hsla?\(([^)]+)\)/i);
  if (!m) return null;
  const parts = m[1].replace(/,/g, " ").split("/")[0].trim().split(/\s+/).slice(0, 3);
  if (parts.length < 3) return null;
  const h = (((parseHue(parts[0]) % 360) + 360) % 360) / 60;
  const s = clamp(parseChannel(parts[1], 1), 0, 1);
  const l = clamp(parseChannel(parts[2], 1), 0, 1);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h % 2) - 1));
  const mm = l - c / 2;
  const [r1, g1, b1] = h < 1 ? [c, x, 0] : h < 2 ? [x, c, 0] : h < 3 ? [0, c, x] : h < 4 ? [0, x, c] : h < 5 ? [x, 0, c] : [c, 0, x];
  return `#${toHexByte((r1 + mm) * 255)}${toHexByte((g1 + mm) * 255)}${toHexByte((b1 + mm) * 255)}`;
}

function oklchToHex(value: string): string | null {
  const m = value.match(/oklch\(([^)]+)\)/i);
  if (!m) return null;
  const parts = m[1].split("/")[0].trim().split(/\s+/);
  if (parts.length < 2) return null;
  const lRaw = parts[0];
  const L = lRaw.endsWith("%") ? parseFloat(lRaw) / 100 : parseFloat(lRaw);
  const C = parseFloat(parts[1]) || 0;
  const h = parseHue(parts[2] ?? "0") * (Math.PI / 180);
  if (!Number.isFinite(L) || !Number.isFinite(C)) return null;

  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const lPrime = L + 0.3963377774 * a + 0.2158037573 * b;
  const mPrime = L - 0.1055613458 * a - 0.0638541728 * b;
  const sPrime = L - 0.0894841775 * a - 1.291485548 * b;
  const l = lPrime ** 3;
  const mm = mPrime ** 3;
  const s = sPrime ** 3;
  const linearR = 4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s;
  const linearG = -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s;
  const linearB = -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s;
  const gamma = (n: number) => n <= 0.0031308 ? 12.92 * n : 1.055 * (n ** (1 / 2.4)) - 0.055;
  return `#${toHexByte(clamp(gamma(linearR), 0, 1) * 255)}${toHexByte(clamp(gamma(linearG), 0, 1) * 255)}${toHexByte(clamp(gamma(linearB), 0, 1) * 255)}`;
}

function cssColorToHex(value: string | null | undefined, fallback = "#000000"): string {
  const raw = (value ?? "").trim();
  if (!raw) return fallback;
  const direct = normalizeHexColor(raw) ?? rgbToHex(raw) ?? hslToHex(raw) ?? oklchToHex(raw);
  if (direct) return direct;

  if (typeof document !== "undefined") {
    const probe = document.createElement("span");
    probe.style.color = raw;
    if (probe.style.color) {
      document.body.appendChild(probe);
      const computed = getComputedStyle(probe).color;
      probe.remove();
      const converted = normalizeHexColor(computed) ?? rgbToHex(computed) ?? hslToHex(computed) ?? oklchToHex(computed);
      if (converted) return converted;
    }
  }
  return fallback;
}

function isExactBlackHex(value: unknown) {
  return normalizeHexColor(String(value ?? "")) === "#000000";
}

function cleanAllBlackTheme(tokens: ThemeTokens | null | undefined): ThemeTokens {
  const t = (tokens ?? {}) as ThemeTokens;
  const filledKeys = THEME_TOKEN_KEYS.filter((k) => Boolean(String(t[k] ?? "").trim()));
  if (filledKeys.length >= Math.floor(THEME_TOKEN_KEYS.length / 2) && filledKeys.every((k) => isExactBlackHex(t[k]))) {
    return {};
  }
  return t;
}

function cleanAllBlackNavbar(navbar: NavbarConfig | null | undefined): NavbarConfig {
  const n = { ...((navbar ?? {}) as NavbarConfig) };
  const filledKeys = NAVBAR_COLOR_KEYS.filter((k) => Boolean(String(n[k] ?? "").trim()));
  if (filledKeys.length >= 4 && filledKeys.every((k) => isExactBlackHex(n[k]))) {
    for (const k of NAVBAR_COLOR_KEYS) delete n[k];
  }
  return n;
}

function mergedThemeDefaults(mode: "light" | "dark", tokens: ThemeTokens | null | undefined): Record<string, string> {
  const out = { ...BUILT_IN_THEME_DEFAULTS[mode] };
  const cleaned = cleanAllBlackTheme(tokens);
  for (const k of THEME_TOKEN_KEYS) {
    const v = cleaned[k];
    if (v && String(v).trim()) out[k as string] = cssColorToHex(v, out[k as string]);
  }
  return out;
}

function readModeDefaults(mode: "light" | "dark"): Record<string, string> {
  const builtIn = BUILT_IN_THEME_DEFAULTS[mode];
  if (typeof document === "undefined") return builtIn;
  const root = document.documentElement;
  const hadLight = root.classList.contains("light");
  const hadDark = root.classList.contains("dark");
  root.classList.remove("light", "dark");
  root.classList.add(mode);

  const out: Record<string, string> = {};
  for (const k of THEME_TOKEN_KEYS) {
    const c = getComputedStyle(root).getPropertyValue(`--${k}`).trim();
    out[k as string] = cssColorToHex(c, builtIn[k as string] ?? "#000000");
  }

  root.classList.remove("light", "dark");
  if (hadLight) root.classList.add("light");
  if (hadDark) root.classList.add("dark");
  return out;
}

function ThemeTab() {
  const qc = useQueryClient();
  const { data } = useQuery(settingsQuery);
  const [light, setLight] = useState<ThemeTokens>({});
  const [dark, setDark] = useState<ThemeTokens>({});
  const [lightDefaults, setLightDefaults] = useState<Record<string, string>>(BUILT_IN_THEME_DEFAULTS.light);
  const [darkDefaults, setDarkDefaults] = useState<Record<string, string>>(BUILT_IN_THEME_DEFAULTS.dark);
  useEffect(() => {
    if (!data) return;
    setLight(cleanAllBlackTheme(data.theme_light));
    setDark(cleanAllBlackTheme(data.theme_dark));
    setLightDefaults(BUILT_IN_THEME_DEFAULTS.light);
    setDarkDefaults(BUILT_IN_THEME_DEFAULTS.dark);
  }, [data]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("site_settings").update({ theme_light: light, theme_dark: dark } as never).eq("id", data!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Theme saved. Reload if needed."); qc.invalidateQueries({ queryKey: ["settings"] }); },
    onError: (e) => toast.error((e as Error).message),
  });

  if (!data) return <Loader2 className="animate-spin" />;

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <p className="text-sm text-muted-foreground">The swatches show each mode's current theme color. Change any value to override the built-in default. Accepts <code>#3b82f6</code>, <code>oklch(...)</code>, <code>hsl(...)</code>.</p>
      </Card>
      <div className="grid lg:grid-cols-2 gap-6">
        <ThemeColumn title="Light mode" tokens={light} defaults={lightDefaults} onChange={setLight} />
        <ThemeColumn title="Dark mode" tokens={dark} defaults={darkDefaults} onChange={setDark} />
      </div>
      <div className="flex gap-2">
        <Button onClick={() => save.mutate()} disabled={save.isPending} className="gradient-bg text-primary-foreground border-0">
          {save.isPending ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />} Save theme
        </Button>
        <Button variant="outline" onClick={() => { setLight({}); setDark({}); }}>
          <RotateCcw className="h-4 w-4 mr-2" /> Reset all
        </Button>
      </div>
    </div>
  );
}

function ThemeColumn({ title, tokens, defaults, onChange }: { title: string; tokens: ThemeTokens; defaults: Record<string, string>; onChange: (t: ThemeTokens) => void }) {
  return (
    <Card className="p-4 space-y-3">
      <h3 className="font-semibold">{title}</h3>
      <div className="space-y-2">
        {THEME_TOKEN_KEYS.map(k => {
          const val = tokens[k] ?? "";
          const fallback = defaults[k as string] || "#000000";
          const displayValue = val || fallback;
          const swatch = cssColorToHex(displayValue, fallback);
          const isOverride = Boolean(val);
          return (
            <div key={k} className="flex items-center gap-2">
              <label className="w-40 text-xs font-mono text-muted-foreground shrink-0">--{k}</label>
              <input type="color" value={swatch}
                onChange={e => onChange({ ...tokens, [k]: e.target.value })}
                title={isOverride ? `Override: ${val}` : `Theme default: ${fallback}`}
                className="h-8 w-10 rounded border border-border bg-transparent cursor-pointer shrink-0" />
              <Input value={displayValue} onChange={e => onChange({ ...tokens, [k]: e.target.value })}
                placeholder={defaults[k as string] || "default"}
                className="h-8 text-xs font-mono" />
              {val && (
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" title="Clear override"
                  onClick={() => { const c = { ...tokens }; delete c[k]; onChange(c); }}>
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* -------------------- Navbar tab -------------------- */
function NavbarTab() {
  const qc = useQueryClient();
  const { data } = useQuery(settingsQuery);
  const [nb, setNb] = useState<NavbarConfig>({});
  const [lightDefaults, setLightDefaults] = useState<Record<string, string>>(BUILT_IN_THEME_DEFAULTS.light);
  const [darkDefaults, setDarkDefaults] = useState<Record<string, string>>(BUILT_IN_THEME_DEFAULTS.dark);
  useEffect(() => {
    if (!data) return;
    setNb(cleanAllBlackNavbar(data.navbar));
    setLightDefaults(mergedThemeDefaults("light", data.theme_light));
    setDarkDefaults(mergedThemeDefaults("dark", data.theme_dark));
  }, [data]);

  async function addExperienceNavItem() {
    const { data: existing } = await supabase.from("nav_items").select("*").eq("target", "experience").maybeSingle();
    if (existing) { toast.info("Experience nav item already exists"); return; }
    const { data: all } = await supabase.from("nav_items").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const next = ((all?.[0]?.sort_order as number | undefined) ?? 0) + 10;
    const { error } = await supabase.from("nav_items").insert({ label: "Experience", target: "experience", sort_order: next, enabled: true });
    if (error) toast.error(error.message);
    else { toast.success("Added Experience to nav"); qc.invalidateQueries({ queryKey: ["nav"] }); }
  }

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("site_settings").update({ navbar: nb } as never).eq("id", data!.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Navbar saved"); qc.invalidateQueries({ queryKey: ["settings"] }); },
    onError: (e) => toast.error((e as Error).message),
  });

  if (!data) return <Loader2 className="animate-spin" />;

  const N = (k: keyof NavbarConfig, v: NavbarConfig[keyof NavbarConfig]) => setNb({ ...nb, [k]: v });

  return (
    <div className="space-y-6">
      <Card className="p-4 flex flex-wrap gap-2 items-center">
        <p className="text-sm text-muted-foreground flex-1 min-w-[200px]">Add or remove nav links (including Experience) in the <b>Navigation</b> tab. Style them here.</p>
        <Button variant="outline" size="sm" onClick={addExperienceNavItem}><Plus className="h-4 w-4 mr-1" /> Add Experience to nav</Button>
      </Card>

      <Card className="p-6 space-y-4">
        <h3 className="font-semibold">Layout</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <F label={`Height: ${nb.height_px ?? 72}px`}>
            <input type="range" min={48} max={120} value={nb.height_px ?? 72} onChange={e => N("height_px", Number(e.target.value))} className="w-full" />
          </F>
          <F label={`Max width: ${nb.max_width_px ?? 1280}px`}>
            <input type="range" min={960} max={1920} step={20} value={nb.max_width_px ?? 1280} onChange={e => N("max_width_px", Number(e.target.value))} className="w-full" />
          </F>
          <F label={`Horizontal padding: ${nb.padding_x_px ?? 24}px`}>
            <input type="range" min={0} max={64} value={nb.padding_x_px ?? 24} onChange={e => N("padding_x_px", Number(e.target.value))} className="w-full" />
          </F>
          <F label="Mobile breakpoint (where hamburger appears)">
            <Select value={nb.mobile_breakpoint ?? "lg"} onValueChange={(v) => N("mobile_breakpoint", v as NavbarConfig["mobile_breakpoint"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sm">Small (&lt;640px)</SelectItem>
                <SelectItem value="md">Medium (&lt;768px)</SelectItem>
                <SelectItem value="lg">Large (&lt;1024px, default)</SelectItem>
                <SelectItem value="xl">XL (&lt;1280px)</SelectItem>
              </SelectContent>
            </Select>
          </F>
        </div>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm"><Switch checked={nb.sticky !== false} onCheckedChange={(v) => N("sticky", v)} /> Sticky on scroll</label>
          <label className="flex items-center gap-2 text-sm"><Switch checked={nb.blur !== false} onCheckedChange={(v) => N("blur", v)} /> Backdrop blur</label>
          <label className="flex items-center gap-2 text-sm"><Switch checked={nb.show_border !== false} onCheckedChange={(v) => N("show_border", v)} /> Bottom border</label>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        <NavbarColors title="Light mode" nb={nb} setNb={setNb} mode="light" themeDefaults={lightDefaults} />
        <NavbarColors title="Dark mode" nb={nb} setNb={setNb} mode="dark" themeDefaults={darkDefaults} />
      </div>

      <Button onClick={() => save.mutate()} disabled={save.isPending} className="gradient-bg text-primary-foreground border-0">
        {save.isPending ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />} Save navbar
      </Button>
    </div>
  );
}

function NavbarColors({ title, nb, setNb, mode, themeDefaults }: { title: string; nb: NavbarConfig; setNb: (n: NavbarConfig) => void; mode: "light" | "dark"; themeDefaults: Record<string, string> }) {
  const defaultBg = mode === "light" ? (themeDefaults.background ?? "#fdfdff") : (themeDefaults.card ?? themeDefaults.background ?? "#111827");
  const defaultMobileBg = mode === "light" ? (themeDefaults.card ?? defaultBg) : (themeDefaults.card ?? defaultBg);
  const keys: { key: keyof NavbarConfig; label: string; fallback: string }[] = mode === "light"
    ? [
        { key: "bg_light", label: "Background", fallback: defaultBg },
        { key: "text_light", label: "Text", fallback: themeDefaults.foreground ?? "#263045" },
        { key: "hover_light", label: "Hover text", fallback: themeDefaults.primary ?? "#0070bd" },
        { key: "mobile_bg_light", label: "Mobile drawer bg", fallback: defaultMobileBg },
      ]
    : [
        { key: "bg_dark", label: "Background", fallback: defaultBg },
        { key: "text_dark", label: "Text", fallback: themeDefaults.foreground ?? "#f5f7fb" },
        { key: "hover_dark", label: "Hover text", fallback: themeDefaults.primary ?? "#79d2f2" },
        { key: "mobile_bg_dark", label: "Mobile drawer bg", fallback: defaultMobileBg },
      ];
  return (
    <Card className="p-4 space-y-3">
      <h3 className="font-semibold">{title}</h3>
      {keys.map(({ key, label, fallback }) => {
        const val = (nb[key] as string | undefined) ?? "";
        const displayValue = val || fallback;
        const swatch = cssColorToHex(displayValue, fallback);
        return (
          <div key={key} className="flex items-center gap-2">
            <label className="w-36 text-xs text-muted-foreground shrink-0">{label}</label>
            <input type="color" value={swatch} onChange={e => setNb({ ...nb, [key]: e.target.value })}
              title={val ? `Override: ${val}` : `Theme default: ${fallback}`}
              className="h-8 w-10 rounded border border-border bg-transparent cursor-pointer shrink-0" />
            <Input value={displayValue} onChange={e => setNb({ ...nb, [key]: e.target.value })} placeholder={fallback} className="h-8 text-xs font-mono" />
            {val && (
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => { const c = { ...nb }; delete c[key]; setNb(c); }}>
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        );
      })}
    </Card>
  );
}

/* -------------------- Admins tab -------------------- */
function AdminsTab() {
  const list = useServerFn(listAdmins);
  const promote = useServerFn(promoteAdminByEmail);
  const revoke = useServerFn(revokeAdmin);
  const updatePw = useServerFn(updateAdminPassword);

  const { data: admins = [], refetch, isLoading } = useQuery({
    queryKey: ["admins"],
    queryFn: () => list(),
  });

  const [email, setEmail] = useState("");
  const [gate, setGate] = useState<null | { action: "promote" } | { action: "revoke"; id: string; email: string } | { action: "pw"; id: string; email: string }>(null);
  const [newPw, setNewPw] = useState("");
  const [myPw, setMyPw] = useState("");

  async function selfChangePw() {
    if (newPw.length < 8) { toast.error("Min 8 chars"); return; }
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) return;
    const { error } = await supabase.auth.updateUser({ password: newPw });
    if (error) toast.error(error.message);
    else { toast.success("Your password was changed"); setNewPw(""); }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-3">
        <h3 className="font-semibold flex items-center gap-2"><KeyRound className="h-4 w-4" /> Change my password</h3>
        <div className="flex gap-2 items-end max-w-md">
          <F label="New password (8+ chars)"><Input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} /></F>
          <Button onClick={selfChangePw} className="gradient-bg text-primary-foreground border-0">Update</Button>
        </div>
      </Card>

      <Card className="p-6 space-y-3">
        <h3 className="font-semibold flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Admin members</h3>
        <p className="text-xs text-muted-foreground">Any admin can promote other users or reset their password. The user must sign up first via <code>/auth</code>.</p>

        <div className="flex gap-2 items-end">
          <F label="Promote user by email"><Input value={email} onChange={e => setEmail(e.target.value)} placeholder="user@example.com" /></F>
          <Button onClick={() => { if (email) setGate({ action: "promote" }); }} className="gradient-bg text-primary-foreground border-0">
            <Plus className="h-4 w-4 mr-1" /> Promote
          </Button>
        </div>

        {isLoading ? <Loader2 className="animate-spin h-4 w-4" /> : (
          <Table>
            <TableHeader><TableRow><TableHead>Email</TableHead><TableHead>Since</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {admins.map(a => (
                <TableRow key={a.user_id}>
                  <TableCell className="font-mono text-xs">{a.email}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="outline" size="sm" onClick={() => setGate({ action: "pw", id: a.user_id, email: a.email })}><KeyRound className="h-3.5 w-3.5 mr-1" />Change password</Button>
                    <Button variant="outline" size="sm" className="text-destructive" onClick={() => setGate({ action: "revoke", id: a.user_id, email: a.email })}><Trash2 className="h-3.5 w-3.5 mr-1" />Revoke</Button>
                  </TableCell>
                </TableRow>
              ))}
              {admins.length === 0 && <TableRow><TableCell colSpan={3} className="text-sm text-muted-foreground">No admins yet.</TableCell></TableRow>}
            </TableBody>
          </Table>
        )}
      </Card>

      <PasswordGateDialog
        open={gate?.action === "promote"}
        title={`Confirm promoting ${email} to admin`}
        onCancel={() => setGate(null)}
        onVerified={async () => {
          setGate(null);
          try { await promote({ data: { email } }); toast.success("Promoted"); setEmail(""); refetch(); }
          catch (e) { toast.error((e as Error).message); }
        }}
      />
      <PasswordGateDialog
        open={gate?.action === "revoke"}
        title={gate?.action === "revoke" ? `Revoke admin from ${gate.email}?` : ""}
        onCancel={() => setGate(null)}
        onVerified={async () => {
          if (gate?.action !== "revoke") return;
          const id = gate.id; setGate(null);
          try { await revoke({ data: { user_id: id } }); toast.success("Revoked"); refetch(); }
          catch (e) { toast.error((e as Error).message); }
        }}
      />
      <ChangePasswordDialog
        open={gate?.action === "pw"}
        email={gate?.action === "pw" ? gate.email : ""}
        onCancel={() => setGate(null)}
        onSubmit={async (pw) => {
          if (gate?.action !== "pw") return;
          const id = gate.id;
          const ok = await verifyAdminPassword(myPw);
          if (!ok) { toast.error("Your password is incorrect"); return; }
          try { await updatePw({ data: { user_id: id, new_password: pw } }); toast.success("Password updated"); setGate(null); setMyPw(""); }
          catch (e) { toast.error((e as Error).message); }
        }}
        myPassword={myPw}
        setMyPassword={setMyPw}
      />
    </div>
  );
}

function ChangePasswordDialog({ open, email, onCancel, onSubmit, myPassword, setMyPassword }: {
  open: boolean; email: string; onCancel: () => void; onSubmit: (newPw: string) => void;
  myPassword: string; setMyPassword: (v: string) => void;
}) {
  const [pw, setPw] = useState("");
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onCancel()}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Change password for {email}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <F label="Your admin password (to authorize)"><Input type="password" value={myPassword} onChange={e => setMyPassword(e.target.value)} /></F>
          <F label="New password for this user (8+ chars)"><Input type="password" value={pw} onChange={e => setPw(e.target.value)} /></F>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button onClick={() => { if (pw.length >= 8) { onSubmit(pw); setPw(""); } else toast.error("Min 8 chars"); }} className="gradient-bg text-primary-foreground border-0">Update</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
