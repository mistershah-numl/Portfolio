import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type CSSProperties } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { settingsQuery, navQuery, type NavbarConfig } from "@/lib/site-data";
import { btn } from "./primitives";

// Literal class strings so Tailwind can see them.
const BP: Record<string, { desktop: string; mobile: string }> = {
  sm: { desktop: "hidden sm:flex", mobile: "sm:hidden" },
  md: { desktop: "hidden md:flex", mobile: "md:hidden" },
  lg: { desktop: "hidden lg:flex", mobile: "lg:hidden" },
  xl: { desktop: "hidden xl:flex", mobile: "xl:hidden" },
  "2xl": { desktop: "hidden 2xl:flex", mobile: "2xl:hidden" },
};

export function Logo() {
  const { data: s } = useQuery(settingsQuery);
  const text = s?.logo_text ?? "MisterShah";
  const legacy = s?.brand_name?.match(/^<\s*(.+?)\s*\/>$/);
  const name = text === "MisterShah" && legacy ? legacy[1] : text;
  if (s?.logo_url) {
    return <img src={s.logo_url} alt={name} width={s.logo_width_px ?? 40} style={{ width: s.logo_width_px ?? 40, height: "auto", maxHeight: 40 }} className="object-contain" />;
  }
  const brackets = s?.logo_show_brackets ?? true;
  return (
    <span className="text-[17px] font-extrabold tracking-tight">
      {brackets && <span className="text-primary">&lt;</span>}
      {name}
      {brackets && <span className="text-primary"> /&gt;</span>}
    </span>
  );
}

export function Header({ onContact }: { onContact: () => void }) {
  const { data: settings } = useQuery(settingsQuery);
  const { data: nav = [] } = useQuery(navQuery);
  const { resolved, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const nb: NavbarConfig = settings?.navbar ?? {};
  const bp = BP[nb.mobile_breakpoint ?? "lg"] ?? BP.lg;
  const isDark = resolved === "dark";
  const bg = isDark ? nb.bg_dark : nb.bg_light;
  const text = isDark ? nb.text_dark : nb.text_light;
  const mobileBg = isDark ? nb.mobile_bg_dark : nb.mobile_bg_light;
  const linkStyle: CSSProperties = text ? { color: text } : {};

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (target: string) => {
    setOpen(false);
    if (target === "contact") onContact();
  };

  return (
    <header className={`${nb.sticky === false ? "relative" : "sticky"} top-0 z-50 mx-auto max-w-7xl px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8`}>
      <div
        className={`flex items-center justify-between gap-3 rounded-2xl border bg-card/85 px-3 py-2 shadow-soft ${nb.blur === false ? "" : "backdrop-blur-md"}`}
        style={bg ? { background: bg } : undefined}
      >
        <Link to="/" className="flex items-center rounded-lg px-2 py-1" aria-label="Home"><Logo /></Link>

        <nav className={`${bp.desktop} items-center gap-1`} aria-label="Primary">
          {nav.map((item) =>
            item.target === "contact" ? (
              <button key={item.id} onClick={onContact} style={linkStyle}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground">
                {item.label}
              </button>
            ) : (
              <a key={item.id} href={`#${item.target}`} style={linkStyle}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground">
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => setTheme(isDark ? "light" : "dark")} className={btn.icon} aria-label="Toggle dark mode">
            <Sun className="h-[18px] w-[18px] dark:hidden" />
            <Moon className="hidden h-[18px] w-[18px] dark:block" />
          </button>
          <button onClick={onContact} className={`${btn.primary} px-4 py-2.5`}>Hire me</button>
          <button onClick={() => setOpen((v) => !v)} className={`${btn.icon} ${bp.mobile}`} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className={`${bp.mobile} mt-2 rounded-2xl border bg-card p-2 shadow-lift animate-fade-up`} style={mobileBg ? { background: mobileBg } : undefined}>
          {nav.map((item) =>
            item.target === "contact" ? (
              <button key={item.id} onClick={() => go("contact")} style={linkStyle} className="block w-full rounded-xl px-4 py-3 text-left text-base font-medium hover:bg-muted">{item.label}</button>
            ) : (
              <a key={item.id} href={`#${item.target}`} onClick={() => go(item.target)} style={linkStyle} className="block rounded-xl px-4 py-3 text-base font-medium hover:bg-muted">{item.label}</a>
            ),
          )}
          <div className="grid grid-cols-2 gap-2 p-2">
            <button onClick={() => go("contact")} className={btn.primary}>Hire me</button>
            {settings?.resume_url ? (
              <a href={settings.resume_url} target="_blank" rel="noreferrer" className={btn.secondary}>Résumé</a>
            ) : (
              <a href="#projects" onClick={() => setOpen(false)} className={btn.secondary}>Projects</a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
