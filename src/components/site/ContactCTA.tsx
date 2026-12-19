import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Check, Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import { settingsQuery } from "@/lib/site-data";
import { Container } from "./primitives";

export function ContactCTA({ onContact }: { onContact: () => void }) {
  const { data: s } = useQuery(settingsQuery);
  const [copied, setCopied] = useState(false);
  const email = s?.email;

  async function copy() {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      toast.success("Email copied");
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  }

  return (
    <section id="contact" className="py-12 sm:py-16">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-primary-foreground sm:px-12 sm:py-16 lg:px-16">
          {/* decorative rings (pure CSS) */}
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-white/10" />
          <div aria-hidden className="pointer-events-none absolute -bottom-32 right-32 h-72 w-72 rounded-full bg-white/5" />

          <div className="relative max-w-2xl">
            <p className="text-sm font-semibold text-white/80">{s?.availability || "Available for new projects"}</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">Have a project in mind? Let's build it together.</h2>
            <p className="mt-4 text-base text-white/85 sm:text-lg">Tell me what you're working on — I usually reply within a day.</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button onClick={onContact} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-primary shadow-soft transition hover:bg-white/90 active:scale-[0.98]">
                Start a project <ArrowRight className="h-4 w-4" />
              </button>
              {email && (
                <div className="flex items-center gap-2">
                  <a href={`mailto:${email}`} className="inline-flex min-w-0 items-center gap-2 rounded-xl border border-white/30 px-5 py-3.5 text-sm font-semibold transition hover:bg-white/10">
                    <Mail className="h-4 w-4 shrink-0" /> <span className="truncate">{email}</span>
                  </a>
                  <button onClick={copy} aria-label="Copy email" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/30 transition hover:bg-white/10">
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
