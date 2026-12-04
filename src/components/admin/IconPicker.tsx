import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, X } from "lucide-react";

export type IconChoice = { library: "lucide" | "simple"; name: string };

type IconMap = Record<string, React.ComponentType<{ size?: number; className?: string }>>;

/** Preview a single icon by (library, name). Used both in picker and elsewhere. */
export function IconPreview({ library, name, className = "w-4 h-4" }: { library: "lucide" | "simple"; name: string | null; className?: string }) {
  const [Cmp, setCmp] = useState<React.ComponentType<{ className?: string; size?: number }> | null>(null);
  useEffect(() => {
    let alive = true;
    if (!name) { setCmp(null); return; }
    if (library === "lucide") {
      import("lucide-react").then((m) => {
        if (!alive) return;
        const map = m as unknown as { icons?: IconMap };
        const C = map.icons?.[name] ?? (m as unknown as IconMap)[name];
        setCmp(() => C ?? null);
      });
    } else {
      import("react-icons/si").then((m) => {
        if (!alive) return;
        const C = (m as unknown as IconMap)[name];
        setCmp(() => C ?? null);
      });
    }
    return () => { alive = false; };
  }, [library, name]);
  if (!Cmp) return <span className={`${className} inline-block bg-muted rounded`} />;
  return <Cmp className={className} />;
}

export function IconPickerButton({ value, onChange, label = "Icon" }: { value: IconChoice | null; onChange: (v: IconChoice | null) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setOpen(true)}
          className="h-9 w-9 grid place-items-center rounded-md border border-border hover:border-primary transition">
          {value ? <IconPreview library={value.library} name={value.name} className="w-4 h-4" /> : <Search className="w-3.5 h-3.5 text-muted-foreground" />}
        </button>
        <div className="flex flex-col text-xs">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-mono">{value ? `${value.library}:${value.name}` : "none"}</span>
        </div>
        {value && (
          <Button type="button" variant="ghost" size="sm" className="ml-auto h-7 w-7 p-0" onClick={() => onChange(null)}>
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
      <IconPickerDialog open={open} onClose={() => setOpen(false)} onPick={(v) => { onChange(v); setOpen(false); }} />
    </>
  );
}

function IconPickerDialog({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (c: IconChoice) => void }) {
  const [lib, setLib] = useState<"lucide" | "simple">("lucide");
  const [q, setQ] = useState("");
  const [lucideNames, setLucideNames] = useState<string[] | null>(null);
  const [simpleNames, setSimpleNames] = useState<string[] | null>(null);
  const [lucideMap, setLucideMap] = useState<IconMap | null>(null);
  const [simpleMap, setSimpleMap] = useState<IconMap | null>(null);

  useEffect(() => {
    if (!open) return;
    if (lib === "lucide" && !lucideNames) {
      import("lucide-react").then((m) => {
        const map = ((m as unknown as { icons?: IconMap }).icons ?? {}) as IconMap;
        setLucideMap(map);
        setLucideNames(Object.keys(map).sort());
      });
    }
    if (lib === "simple" && !simpleNames) {
      import("react-icons/si").then((m) => {
        const map: IconMap = {};
        for (const k of Object.keys(m)) {
          const v = (m as unknown as Record<string, unknown>)[k];
          if (typeof v === "function") map[k] = v as IconMap[string];
        }
        setSimpleMap(map);
        setSimpleNames(Object.keys(map).sort());
      });
    }
  }, [open, lib, lucideNames, simpleNames]);

  const names = lib === "lucide" ? lucideNames : simpleNames;
  const map = lib === "lucide" ? lucideMap : simpleMap;

  const filtered = useMemo(() => {
    if (!names) return [];
    if (!q.trim()) return names.slice(0, 400);
    const needle = q.toLowerCase().replace(/[-_\s]/g, "");
    return names.filter(n => n.toLowerCase().replace(/[-_\s]/g, "").includes(needle)).slice(0, 400);
  }, [names, q]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader><DialogTitle>Pick an icon</DialogTitle></DialogHeader>
        <div className="flex gap-2 items-center">
          <Button size="sm" variant={lib === "lucide" ? "default" : "outline"} onClick={() => setLib("lucide")}>Lucide (line)</Button>
          <Button size="sm" variant={lib === "simple" ? "default" : "outline"} onClick={() => setLib("simple")}>Simple Icons (brands)</Button>
          <Badge variant="secondary">{names?.length ?? "…"} available</Badge>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder={lib === "lucide" ? "Search: react, code, briefcase…" : "Search: react, python, docker…"} className="pl-8" />
        </div>
        <div className="flex-1 overflow-auto rounded border border-border p-2">
          {!names ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground p-4"><Loader2 className="w-4 h-4 animate-spin" /> Loading icons…</div>
          ) : (
            <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2">
              {filtered.map(name => {
                const C = map?.[name];
                return (
                  <button key={name} type="button"
                    onClick={() => onPick({ library: lib, name })}
                    title={name}
                    className="aspect-square grid place-items-center rounded border border-border hover:border-primary hover:bg-primary/5 transition"
                  >
                    {C ? <C className="w-5 h-5" /> : null}
                  </button>
                );
              })}
              {filtered.length === 0 && <div className="col-span-full text-sm text-muted-foreground text-center py-8">No matches</div>}
            </div>
          )}
        </div>
        <div className="text-[11px] text-muted-foreground">Showing up to 400 results. Refine your search to see more.</div>
      </DialogContent>
    </Dialog>
  );
}
