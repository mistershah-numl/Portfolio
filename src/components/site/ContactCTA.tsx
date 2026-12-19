import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { settingsQuery } from "@/lib/site-data";
import { Container, Em, Reveal } from "./primitives";

export function ContactCTA({ onContact }: { onContact: () => void }) {
  const { data: s } = useQuery(settingsQuery);
  const [copied, setCopied] = useState(false);
  const email = s?.email;

  async function copy() {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      toast.success("Email copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked — ignore */ }
  }

  return (
    <section id="contact" className="relative overflow-hidden border-t border-line py-28 sm:py-40">
      <div className="hero-bg pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <Container>
        <Reveal className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse-dot" />
            {s?.availability || "Available for new projects"}
          </span>
        </Reveal>

        <Reveal delay={0.06}>
          <h2 className="mt-8 text-[clamp(3rem,10vw,9rem)] font-medium leading-[0.9] tracking-[-0.055em]">
            Have a project<br />in <Em>mind?</Em>
          </h2>
        </Reveal>

        <Reveal delay={0.12} className="mt-14 flex flex-col gap-8 border-t border-line pt-10 lg:flex-row lg:items-center lg:justify-between">
          <button
            onClick={onContact}
            className="group inline-flex h-14 w-fit items-center gap-3 rounded-full bg-brand pl-7 pr-6 text-base font-medium text-brand-ink transition-transform active:scale-[0.97]"
          >
            Start a project
            <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          {email && (
            <div className="flex items-center gap-3">
              <a href={`mailto:${email}`} className="link-underline text-[clamp(1.15rem,2.4vw,1.9rem)] tracking-[-0.02em]">
                {email}
              </a>
              <button onClick={copy} aria-label="Copy email address"
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted-foreground transition-colors hover:text-foreground">
                {copied ? <Check className="h-4 w-4 text-brand-text" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          )}
        </Reveal>
      </Container>
    </section>
  );
}
