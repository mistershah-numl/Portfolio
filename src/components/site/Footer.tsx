import { useQuery } from "@tanstack/react-query";
import { ArrowUp } from "lucide-react";
import { footerLinksQuery, settingsQuery, navQuery } from "@/lib/site-data";
import { Logo } from "./Header";
import { socialHref, socialIcon } from "./Hero";
import { Container, btn } from "./primitives";

export function Footer() {
  const { data: s } = useQuery(settingsQuery);
  const { data: links = [] } = useQuery(footerLinksQuery);
  const { data: nav = [] } = useQuery(navQuery);

  return (
    <footer className="relative">
      <div aria-hidden className="h-px w-full bg-gradient-to-r from-transparent via-g1/60 to-transparent" />
      <Container className="py-12">
        <div className="flex flex-col items-center gap-6 text-center">
          <Logo />
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            {s?.footer_tagline ?? "Building the future of web with cutting-edge technology."}
          </p>
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground" aria-label="Footer">
            {nav.filter((n) => n.target !== "contact").map((n) => (
              <a key={n.id} href={`#${n.target}`} className="transition hover:text-foreground">{n.label}</a>
            ))}
          </nav>
          {links.length > 0 && (
            <div className="flex gap-2">
              {links.map((l) => {
                const Icon = socialIcon(l.icon);
                const external = !["mail", "email", "phone"].includes(l.icon.toLowerCase());
                return (
                  <a key={l.id} href={socialHref(l.icon, l.url)} target={external ? "_blank" : undefined} rel="noreferrer" aria-label={l.label} title={l.label} className={btn.icon}>
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} {s?.full_name ?? "Muhammad Shah"}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {s?.email && <a href={`mailto:${s.email}`} className="transition hover:text-foreground">{s.email}</a>}
            <a href="#top" className="inline-flex items-center gap-1 transition hover:text-foreground">Top <ArrowUp className="h-3.5 w-3.5" /></a>
          </div>
        </div>
      </Container>
    </footer>
  );
}
