import { useEffect, useState } from "react";
import { Download, ExternalLink, FileText, Image as ImageIcon, Link2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cleanDocs, type Doc } from "@/lib/site-data";
import { btn } from "./primitives";

export type DocKind = "image" | "pdf" | "link";

export function docKind(url: string): DocKind {
  let path = url;
  try { path = new URL(url).pathname; } catch { /* keep as is */ }
  if (/\.(png|jpe?g|webp|gif|avif)$/i.test(path)) return "image";
  if (/\.pdf$/i.test(path)) return "pdf";
  return "link";
}

/** First attached picture, used as the cover when no image was chosen. */
export function firstImage(docs: unknown): string | null {
  return cleanDocs(docs).find((d) => docKind(d.url) === "image")?.url ?? null;
}

const ICON = { image: ImageIcon, pdf: FileText, link: Link2 };

/** Supabase files download when ?download= is present; other hosts just open. */
function downloadHref(d: Doc) {
  if (!/\/storage\/v1\/object\//.test(d.url)) return null;
  return `${d.url}${d.url.includes("?") ? "&" : "?"}download=${encodeURIComponent(d.title)}`;
}

/**
 * "View certificate" links for awards, experience and projects.
 * Pictures and PDFs open in a viewer on the page; other links open in a new tab.
 */
export function DocumentLinks({ docs, owner, className = "" }: { docs: unknown; owner: string; className?: string }) {
  const list = cleanDocs(docs);
  const [open, setOpen] = useState<number | null>(null);
  if (!list.length) return null;
  const linkCls = "group/doc inline-flex items-center gap-1.5 text-left text-sm font-semibold text-primary underline decoration-primary/40 decoration-dotted underline-offset-4 transition hover:decoration-solid";
  return (
    // Keeps clicks inside the viewer from also triggering the card behind it
    <div className={`flex flex-wrap gap-x-4 gap-y-2 ${className}`} onClick={(e) => e.stopPropagation()}>
      {list.map((d, i) => {
        const kind = docKind(d.url);
        const Icon = ICON[kind];
        return kind === "link" ? (
          <a key={i} href={d.url} target="_blank" rel="noreferrer" className={linkCls}><Icon className="h-4 w-4 shrink-0" />{d.title}<ExternalLink className="h-3 w-3 shrink-0 opacity-60" /></a>
        ) : (
          <button key={i} type="button" onClick={() => setOpen(i)} className={linkCls}><Icon className="h-4 w-4 shrink-0" />{d.title}</button>
        );
      })}
      <DocumentViewer doc={open === null ? null : list[open]} owner={owner} onClose={() => setOpen(null)} />
    </div>
  );
}

function DocumentViewer({ doc, owner, onClose }: { doc: Doc | null; owner: string; onClose: () => void }) {
  // Phone browsers can't show a PDF inside a page, so they get a clear button instead.
  const [phone, setPhone] = useState(false);
  useEffect(() => { setPhone(window.matchMedia("(max-width: 767px), (pointer: coarse)").matches); }, []);
  const kind = doc ? docKind(doc.url) : "link";
  const dl = doc ? downloadHref(doc) : null;
  return (
    <Dialog open={!!doc} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="flex max-h-[94vh] w-[calc(100vw-1.5rem)] max-w-4xl flex-col gap-4 rounded-3xl sm:rounded-3xl bg-card p-4 sm:p-6">
        {doc && (
          <>
            <DialogHeader className="pr-8 text-left">
              <DialogTitle className="text-lg font-semibold">{doc.title}</DialogTitle>
              <DialogDescription>{owner}</DialogDescription>
            </DialogHeader>
            <div className="min-h-0 flex-1 overflow-auto rounded-2xl border bg-muted">
              {kind === "image" ? (
                <img src={doc.url} alt={`${doc.title}, ${owner}`} className="mx-auto h-auto max-w-full" />
              ) : phone ? (
                <div className="grid place-items-center gap-4 px-6 py-16 text-center">
                  <FileText className="h-12 w-12 text-primary" />
                  <p className="text-sm text-muted-foreground">This is a PDF document.</p>
                  <a href={doc.url} target="_blank" rel="noreferrer" className={btn.glow}>Open PDF <ExternalLink className="h-4 w-4" /></a>
                </div>
              ) : (
                <iframe src={doc.url} title={doc.title} className="h-[70vh] w-full" />
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {!(phone && kind === "pdf") && <a href={doc.url} target="_blank" rel="noreferrer" className={`${btn.ghost} py-2.5`}><ExternalLink className="h-4 w-4" /> Open in new tab</a>}
              {dl && <a href={dl} className={`${btn.ghost} py-2.5`}><Download className="h-4 w-4" /> Download</a>}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
