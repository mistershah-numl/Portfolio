import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { footerLinksQuery, settingsQuery, type FooterLink } from "@/lib/site-data";
import { Logo } from "./Header";
import { Container } from "./primitives";

/** Accepts "+92 320 970 0229", "wa.me/+92...", "https://wa.me/92...", raw phone, etc. */
function normalizeWhatsapp(input: string): string {
  const digits = input.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : input;
}

function normalizeFooterUrl(link: FooterLink): string {
  const icon = link.icon.toLowerCase();
  const raw = link.url.trim();
  if (icon === "whatsapp") return normalizeWhatsapp(raw);
  if (icon === "mail" || icon === "email") return raw.includes(":") ? raw : `mailto:${raw}`;
  if (icon === "phone") return raw.includes(":") ? raw : `tel:${raw.replace(/\s/g, "")}`;
  if (/^(https?:|mailto:|tel:)/i.test(raw)) return raw;
  return `https://${raw}`;
}

/** Live clock for the owner's timezone (rendered after mount to avoid SSR mismatch). */
function LocalTime({ location }: { location?: string | null }) {
  const [now, setNow] = useState<string | null>(null);
  const tz = /pakistan|islamabad|lahore|karachi/i.test(location ?? "") ? "Asia/Karachi" : undefined;
  useEffect(() => {
    const fmt = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz, timeZoneName: "short" }).format(new Date());
    setNow(fmt());
    const id = setInterval(() => setNow(fmt()), 30_000);
    return () => clearInterval(id);
  }, [tz]);
  return <span>{now ?? "—"}</span>;
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{children}</div>
);

export function Footer() {
  const { data: s } = useQuery(settingsQuery);
  const { data: links = [] } = useQuery(footerLinksQuery);
  const name = s?.full_name ?? "Muhammad Shah";

  return (
    <footer className="relative overflow-hidden border-t border-line">
      <Container className="pt-16 sm:pt-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-muted-foreground">
              {s?.footer_tagline ?? "Building the future of web with cutting-edge technology."}
            </p>
          </div>

          <div className="md:col-span-3">
            <Label>Elsewhere</Label>
            <ul className="space-y-3">
              {links.map((l) => {
                const external = !["mail", "email", "phone"].includes(l.icon.toLowerCase());
                return (
                  <li key={l.id}>
                    <a href={normalizeFooterUrl(l)} target={external ? "_blank" : undefined} rel="noreferrer"
                      className="group inline-flex items-center gap-1.5 text-[15px] transition-colors hover:text-brand-text">
                      {l.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-text" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="md:col-span-4">
            <Label>Contact</Label>
            <ul className="space-y-3 text-[15px]">
              {s?.email && <li><a href={`mailto:${s.email}`} className="link-underline">{s.email}</a></li>}
              {s?.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="link-underline">{s.phone}</a></li>}
              {s?.location && <li className="text-muted-foreground">{s.location}</li>}
              <li className="font-mono text-[12px] uppercase tracking-[0.12em] text-muted-foreground">Local time · <LocalTime location={s?.location} /></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col-reverse items-start justify-between gap-4 border-t border-line py-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} {name}. All rights reserved.</span>
          <a href="#top" className="group inline-flex items-center gap-1.5 transition-colors hover:text-foreground">
            Back to top <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>
      </Container>

      <div aria-hidden className="pointer-events-none select-none overflow-hidden px-2">
        <div className="translate-y-[22%] text-center text-[19vw] font-medium leading-[0.8] tracking-[-0.07em] text-foreground/[0.045]">
          {s?.logo_text || "MisterShah"}
        </div>
      </div>
    </footer>
  );
}
