import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Download, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { settingsQuery, navQuery, type NavbarConfig } from "@/lib/site-data";
import { EASE, pad2 } from "./primitives";

// Literal class strings so Tailwind can see them (interpolated variants get purged).
const BP_MAP: Record<string, { desktop: string; mobile: string }> = {
  sm: { desktop: "hidden sm:flex", mobile: "sm:hidden" },
  md: { desktop: "hidden md:flex", mobile: "md:hidden" },
  lg: { desktop: "hidden lg:flex", mobile: "lg:hidden" },
  xl: { desktop: "hidden xl:flex", mobile: "xl:hidden" },
  "2xl": { desktop: "hidden 2xl:flex", mobile: "2xl:hidden" },
};

export function Logo({ className = "" }: { className?: string }) {
  const { data: s } = useQuery(settingsQuery);
  const logoUrl = s?.logo_url ?? null;
  const logoText = s?.logo_text ?? "MisterShah";
  const legacy = s?.brand_name?.match(/^<\s*(.+?)\s*\/>$/);
  const name = logoText === "MisterShah" && legacy ? legacy[1] : logoText;
  const brackets = s?.logo_show_brackets ?? true;
  const width = s?.logo_width_px ?? 40;

  if (logoUrl) {
    return <img src={logoUrl} alt={name} style={{ width, height: "auto", maxHeight: 44 }} className={`object-contain ${className}`} />;
  }
  return (
    <span className={`font-mono text-[15px] font-medium tracking-tight ${className}`}>
      {brackets && <span className="text-muted-foreground">&lt;</span>}
      {name}
      {brackets && <span className="text-brand-text"> /&gt;</span>}
    </span>
  );
}

export function Header({ onContact }: { onContact: () => void }) {
  const { data: settings } = useQuery(settingsQuery);
  const { data: nav = [] } = useQuery(navQuery);
  const { resolved, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Admin-configurable navbar options
  const nb: NavbarConfig = settings?.navbar ?? {};
  const isDark = resolved === "dark";
  const bp = BP_MAP[nb.mobile_breakpoint ?? "lg"] ?? BP_MAP.lg;
  const bg = isDark ? nb.bg_dark : nb.bg_light;
  const text = isDark ? nb.text_dark : nb.text_light;
  const hover = isDark ? nb.hover_dark : nb.hover_light;
  const mobileBg = isDark ? nb.mobile_bg_dark : nb.mobile_bg_light;
  const height = nb.height_px ?? 72;
  const sticky = nb.sticky !== false;
  const blur = nb.blur !== false;
  const border = nb.show_border !== false;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      if (window.scrollY < 300) setActive(null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the nav item for the section currently on screen
  useEffect(() => {
    const els = nav
      .filter((n) => n.target !== "contact")
      .map((n) => document.getElementById(n.target))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [nav]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; };
  }, [open]);

  const solid = scrolled || open;
  const headerStyle: CSSProperties = {
    ...(bg && solid ? { background: bg } : {}),
    ...(hover ? ({ "--nav-hover": hover } as CSSProperties) : {}),
  };
  const containerStyle: CSSProperties = {
    height,
    ...(nb.max_width_px ? { maxWidth: nb.max_width_px } : {}),
    ...(nb.padding_x_px ? { paddingLeft: nb.padding_x_px, paddingRight: nb.padding_x_px } : {}),
  };
  const linkStyle: CSSProperties = text ? { color: text } : {};

  return (
    <>
      <header
        style={headerStyle}
        className={[
          sticky ? "fixed" : "absolute", "inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          solid && !bg ? "bg-background/70" : "",
          solid && blur ? "backdrop-blur-xl backdrop-saturate-150" : "",
          border ? (solid ? "border-b border-line" : "border-b border-transparent") : "",
        ].join(" ")}
      >
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10" style={containerStyle}>
          <Link to="/" aria-label="Home" className="shrink-0" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          <nav className={`${bp.desktop} items-center gap-1`} aria-label="Primary">
            {nav.map((item, i) => {
              const isActive = active === item.target;
              const cls = `nav-link group relative rounded-full px-3.5 py-2 text-[14px] transition-colors ${isActive ? "text-foreground" : "text-muted-foreground"}`;
              const inner = (
                <>
                  <span className="mr-1.5 font-mono text-[10px] text-muted-foreground/70 transition-colors group-hover:text-brand-text">{pad2(i + 1)}</span>
                  {item.label}
                  {isActive && (
                    <motion.span layoutId="nav-active" className="absolute inset-0 -z-10 rounded-full bg-foreground/[0.06]" transition={{ duration: 0.5, ease: EASE }} />
                  )}
                </>
              );
              return item.target === "contact" ? (
                <button key={item.id} onClick={onContact} className={cls} style={linkStyle}>{inner}</button>
              ) : (
                <a key={item.id} href={`#${item.target}`} className={cls} style={linkStyle}>{inner}</a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(resolved === "light" ? "dark" : "light")}
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              aria-label="Toggle colour theme"
            >
              <Sun className="h-4 w-4 dark:hidden" />
              <Moon className="hidden h-4 w-4 dark:block" />
            </button>

            {settings?.resume_url && (
              <a
                href={settings.resume_url} target="_blank" rel="noreferrer"
                className="hidden h-9 items-center gap-1.5 rounded-full border border-line px-4 text-[13px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground sm:inline-flex"
              >
                <Download className="h-3.5 w-3.5" /> Résumé
              </a>
            )}

            <button
              onClick={onContact}
              className="group hidden h-9 items-center gap-1.5 rounded-full bg-brand pl-4 pr-3 text-[13px] font-medium text-brand-ink transition-transform active:scale-[0.97] sm:inline-flex"
            >
              Let's talk
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <button
              onClick={() => setOpen((v) => !v)}
              className={`${bp.mobile} relative grid h-9 w-9 place-items-center rounded-full border border-line`}
              aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
            >
              <span className={`absolute h-px w-4 bg-foreground transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span className={`absolute h-px w-4 bg-foreground transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            style={mobileBg ? { background: mobileBg } : {}}
            className={`${bp.mobile} fixed inset-0 z-40 flex flex-col bg-background px-5 pb-10 sm:px-8`}
          >
            <div style={{ height }} className="shrink-0" />
            <nav className="mt-8 flex flex-col" aria-label="Mobile">
              {nav.map((item, i) => {
                const cls = "flex items-baseline gap-4 border-b border-line py-4 text-left text-[2.1rem] font-medium leading-none tracking-[-0.03em]";
                const inner = (
                  <>
                    <span className="font-mono text-xs text-brand-text">{pad2(i + 1)}</span>
                    {item.label}
                  </>
                );
                return (
                  <motion.div key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04, duration: 0.5, ease: EASE }}>
                    {item.target === "contact" ? (
                      <button className={`${cls} w-full`} style={linkStyle} onClick={() => { setOpen(false); onContact(); }}>{inner}</button>
                    ) : (
                      <a className={cls} style={linkStyle} href={`#${item.target}`} onClick={() => setOpen(false)}>{inner}</a>
                    )}
                  </motion.div>
                );
              })}
            </nav>
            <div className="mt-auto flex flex-wrap gap-3 pt-10">
              <button onClick={() => { setOpen(false); onContact(); }} className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-brand-ink">
                Start a project <ArrowUpRight className="h-4 w-4" />
              </button>
              {settings?.resume_url && (
                <a href={settings.resume_url} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm">
                  <Download className="h-4 w-4" /> Résumé
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
