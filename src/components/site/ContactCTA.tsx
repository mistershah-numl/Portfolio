import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { settingsQuery } from "@/lib/site-data";
import { Container, Reveal, btn, useSectionCopy } from "./primitives";

export function ContactCTA({ onContact }: { onContact: () => void }) {
  const { data: s } = useQuery(settingsQuery);
  const own = useSectionCopy("contact");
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
    <section id="contact" className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <div className="glass relative isolate overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12 sm:py-20">
            <div className="aurora !inset-0 !h-full opacity-90" aria-hidden />
            <div className="dots" aria-hidden />
            <p className="text-sm font-medium text-muted-foreground">{own?.eyebrow || s?.availability || "Available for new projects"}</p>
            <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              {own?.title || "Have an idea?"} <span className="text-gradient">{own?.highlight || "Let's build it together."}</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">{own?.subtitle || "Tell me about your project. I usually reply within a day."}</p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button onClick={onContact} className={btn.glow}>Start a project <ArrowRight className="h-4 w-4" /></button>
              {email && (
                <button onClick={copy} className={`${btn.ghost} max-w-full`}>
                  {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                  <span className="truncate">{email}</span>
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
