import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type CSSProperties } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { settingsQuery, navQuery, type NavbarConfig } from "@/lib/site-data";
import { btn } from "./primitives";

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
    return <img src={s.logo_url} alt={name} width={s.logo_width_px ?? 40} style={{ width: s.logo_width_px ?? 40, height: "auto", maxHeight: 36 }} className="object-contain" />;
  }
  const brackets = s?.logo_show_brackets ?? true;
  return (
    <span className="text-[15px] font-bold tracking-tight">
      {brackets && <span className="text-gradient">&lt;</span>}
      {name}
      {brackets && <span className="text-gradient"> /&gt;</span>}
    </span>
  );
}

export function Header({ onContact }: { onContact: () => void }) {
  const { data: settings } = useQuery(settingsQuery);
  const { data: nav = [] } = useQuery(navQuery);
  const { resolved, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const nb: NavbarConfig = settings?.navbar ?? {};
  const bp = BP[nb.mobile_breakpoint ?? "lg"] ?? BP.lg;
  const isDark = resolved === "dark";
  const bg = isDark ? nb.bg_dark : nb.bg_light;
  const text = isDark ? nb.text_dark : nb.text_light;
  const mobileBg = isDark ? nb.mobile_bg_dark : nb.mobile_bg_light;
  const linkStyle: CSSProperties = text ? { color: text } : {};

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", onKey); };
  }, []);

  const linkCls = "rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted-foreground transition hover:bg-foreground/[0.06] hover:text-foreground";

  return (
    <header className={`${nb.sticky === false ? "absolute" : "fixed"} inset-x-0 top-0 z-50 px-3 pt-3 sm:pt-4`}>
      <div
        className={`glass menu-glass mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full py-1.5 pl-4 pr-1.5 transition-shadow duration-300 sm:pl-5 ${scrolled ? "shadow-[0_10px_40px_-15px_rgba(0,0,0,0.35)]" : ""}`}
        style={bg ? { background: bg } : undefined}
      >
        <Link to="/" aria-label="Home" onClick={() => setOpen(false)}><Logo /></Link>

        <nav className={`${bp.desktop} items-center`} aria-label="Primary">
          {nav.map((item) =>
            item.target === "contact" ? (
              <button key={item.id} onClick={onContact} style={linkStyle} className={linkCls}>{item.label}</button>
            ) : (
              <a key={item.id} href={`#${item.target}`} style={linkStyle} className={linkCls}>{item.label}</a>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1.5">
          <button onClick={() => setTheme(isDark ? "light" : "dark")} className="grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition hover:bg-foreground/[0.06] hover:text-foreground" aria-label="Toggle dark mode">
            <Sun className="h-[18px] w-[18px] dark:hidden" />
            <Moon className="hidden h-[18px] w-[18px] dark:block" />
          </button>
          <button onClick={onContact} className={`${btn.glow} px-4 py-2 text-[13px]`}>Hire me</button>
          <button onClick={() => setOpen((v) => !v)} className={`${bp.mobile} grid h-9 w-9 place-items-center rounded-full text-muted-foreground`} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className={`${bp.mobile} glass mx-auto mt-2 max-w-5xl rounded-3xl p-2 shadow-xl animate-fade-up`} style={mobileBg ? { background: mobileBg } : undefined}>
          {nav.map((item) =>
            item.target === "contact" ? (
              <button key={item.id} style={linkStyle} onClick={() => { setOpen(false); onContact(); }} className="block w-full rounded-2xl px-4 py-3 text-left font-medium hover:bg-foreground/[0.06]">{item.label}</button>
            ) : (
              <a key={item.id} href={`#${item.target}`} style={linkStyle} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 font-medium hover:bg-foreground/[0.06]">{item.label}</a>
            ),
          )}
          {settings?.resume_url && (
            <a href={settings.resume_url} target="_blank" rel="noreferrer" className="block rounded-2xl px-4 py-3 font-medium hover:bg-foreground/[0.06]">Download CV</a>
          )}
        </div>
      )}
    </header>
  );
}
