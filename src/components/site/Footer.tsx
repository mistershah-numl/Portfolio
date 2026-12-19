import { useQuery } from "@tanstack/react-query";
import { ArrowUp, ExternalLink, Github, Instagram, Linkedin, Mail, MessageCircle, Phone, Twitter } from "lucide-react";
import { footerLinksQuery, settingsQuery } from "@/lib/site-data";
import { Logo } from "./Header";
import { socialHref } from "./Hero";
import { Container } from "./primitives";

const ICONS = { github: Github, linkedin: Linkedin, mail: Mail, email: Mail, whatsapp: MessageCircle, phone: Phone, twitter: Twitter, x: Twitter, instagram: Instagram };

export function Footer() {
  const { data: s } = useQuery(settingsQuery);
  const { data: links = [] } = useQuery(footerLinksQuery);

  return (
    <footer className="border-t bg-card">
      <Container className="py-10 sm:py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {s?.footer_tagline ?? "Building the future of web with cutting-edge technology."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:gap-16">
            <div>
              <p className="text-sm font-bold">Contact</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {s?.email && <li><a href={`mailto:${s.email}`} className="transition hover:text-primary">{s.email}</a></li>}
                {s?.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="transition hover:text-primary">{s.phone}</a></li>}
                {s?.location && <li>{s.location}</li>}
              </ul>
            </div>
            {links.length > 0 && (
              <div>
                <p className="text-sm font-bold">Follow</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {links.map((l) => {
                    const Icon = ICONS[l.icon.toLowerCase() as keyof typeof ICONS] ?? ExternalLink;
                    const external = !["mail", "email", "phone"].includes(l.icon.toLowerCase());
                    return (
                      <a key={l.id} href={socialHref(l.icon, l.url)} target={external ? "_blank" : undefined} rel="noreferrer" aria-label={l.label} title={l.label}
                        className="grid h-10 w-10 place-items-center rounded-xl border bg-background text-muted-foreground transition hover:border-primary/40 hover:text-primary">
                        <Icon className="h-[18px] w-[18px]" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col-reverse gap-4 border-t pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {s?.full_name ?? "Muhammad Shah"}. All rights reserved.</p>
          <a href="#top" className="inline-flex items-center gap-1.5 font-medium transition hover:text-primary">Back to top <ArrowUp className="h-4 w-4" /></a>
        </div>
      </Container>
    </footer>
  );
}
