import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { Moon, Sun, Download, Menu, X } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { settingsQuery, navQuery, type NavbarConfig } from "@/lib/site-data";
import { Button } from "@/components/ui/button";

export function Header({ onContact }: { onContact: () => void }) {
  const { data: settings } = useQuery(settingsQuery);
  const { data: nav = [] } = useQuery(navQuery);
  const { resolved, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (
        isMobileMenuOpen &&
        menuRef.current && !menuRef.current.contains(event.target as Node) &&
        hamburgerRef.current && !hamburgerRef.current.contains(event.target as Node)
      ) setIsMobileMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isMobileMenuOpen]);

  // Logo config
  const logoUrl = settings?.logo_url ?? null;
  const logoText = settings?.logo_text ?? "MisterShah";
  const logoWidth = settings?.logo_width_px ?? 40;
  const showBrackets = settings?.logo_show_brackets ?? true;
  // Backward compat: if legacy brand_name looked like "<X />" and no explicit logo_text, honor it
  const legacy = settings?.brand_name;
  const displayText = showBrackets ? `<${logoText} />` : logoText;
  const finalText = legacy && /^<.*\/>$/.test(legacy) && logoText === "MisterShah" ? legacy : displayText;

  // Navbar config
  const nb: NavbarConfig = settings?.navbar ?? {};
  const isDark = resolved === "dark";
  const bp = nb.mobile_breakpoint ?? "lg";
  // Literal class strings so Tailwind's JIT can detect them (interpolated variants get purged).
  const BP_MAP: Record<string, { desktop: string; mobile: string; hideOnMobile: string }> = {
    sm:  { desktop: "hidden sm:flex",  mobile: "sm:hidden",  hideOnMobile: "hidden sm:block" },
    md:  { desktop: "hidden md:flex",  mobile: "md:hidden",  hideOnMobile: "hidden md:block" },
    lg:  { desktop: "hidden lg:flex",  mobile: "lg:hidden",  hideOnMobile: "hidden lg:block" },
    xl:  { desktop: "hidden xl:flex",  mobile: "xl:hidden",  hideOnMobile: "hidden xl:block" },
    "2xl": { desktop: "hidden 2xl:flex", mobile: "2xl:hidden", hideOnMobile: "hidden 2xl:block" },
  };
  const bpCls = BP_MAP[bp] ?? BP_MAP.lg;
  const desktopHidden = bpCls.desktop;
  const mobileVisible = bpCls.mobile;
  const hideOnMobile = bpCls.hideOnMobile;


  const bg = isDark ? nb.bg_dark : nb.bg_light;
  const text = isDark ? nb.text_dark : nb.text_light;
  const hover = isDark ? nb.hover_dark : nb.hover_light;
  const mobileBg = isDark ? nb.mobile_bg_dark : nb.mobile_bg_light;
  const height = nb.height_px ?? 72;
  const px = nb.padding_x_px ?? 0;
  const maxW = nb.max_width_px ?? 0;

  const navStyle: CSSProperties = {
    minHeight: `${height}px`,
    ...(bg ? { background: bg } : {}),
  };
  const containerStyle: CSSProperties = {
    maxWidth: maxW ? `${maxW}px` : "100%",
    paddingLeft: `${px}px`,
    paddingRight: `${px}px`,
  };

  const linkStyle: CSSProperties = text ? { color: text } : {};

  return (
    <motion.nav
      initial={{ y: -100 }} animate={{ y: 0 }}
      style={navStyle}
      className={`${nb.sticky === false ? "" : "fixed top-0"} left-0 right-0 w-full ${bg ? "" : "bg-white/80 dark:bg-gray-900/90"} ${nb.blur === false ? "" : "backdrop-blur-lg"} ${nb.show_border === false ? "" : "border-b border-gray-200/50 dark:border-gray-700/50"} z-50 transition-all duration-300`}
    >
      <div className="container mx-auto" style={containerStyle}>
        <div className="flex items-center justify-between" style={{ height: `${height}px` }}>
          <motion.div
            className="font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-purple-400 bg-clip-text text-transparent flex items-center"
            whileTap={{ scale: 0.95 }}
          >
            <Link to="/" className="inline-flex items-center">
              {logoUrl ? (
                <img src={logoUrl} alt={logoText} style={{ width: `${logoWidth}px`, height: "auto", maxHeight: `${height - 16}px` }} className="object-contain" />
              ) : (
                <span style={{ fontSize: `${Math.max(14, Math.round(logoWidth * 0.55))}px`, lineHeight: 1 }}>{finalText}</span>
              )}
            </Link>
          </motion.div>

          <div className={`${desktopHidden} space-x-6 justify-center flex-grow items-center`}>
            {nav.map(item => (
              <motion.div key={item.id} className="relative text-base" style={linkStyle} whileTap={{ scale: 0.95 }}>
                {item.target === "contact" ? (
                  <button onClick={onContact} className="transition-colors duration-300 hover:opacity-80"
                    style={hover ? ({ "--hover-color": hover } as CSSProperties) : {}}
                    onMouseEnter={e => hover && (e.currentTarget.style.color = hover)}
                    onMouseLeave={e => hover && text && (e.currentTarget.style.color = text)}
                  >{item.label}</button>
                ) : (
                  <a href={`#${item.target}`} className="transition-colors duration-300 hover:opacity-80"
                    style={linkStyle}
                    onMouseEnter={e => hover && (e.currentTarget.style.color = hover)}
                    onMouseLeave={e => hover && text && (e.currentTarget.style.color = text)}
                  >{item.label}</a>
                )}
              </motion.div>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline" size="sm"
                onClick={() => setTheme(resolved === "light" ? "dark" : "light")}
                className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-cyan-400"
              >
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>
            </motion.div>

            {settings?.resume_url && (
              <motion.div whileTap={{ scale: 0.95 }} className={hideOnMobile}>
                <Button variant="outline" size="sm" className="px-4 py-2 text-base bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-gray-300 dark:border-gray-600 hover:bg-white/80 dark:hover:bg-gray-700/80" asChild>
                  <a href={settings.resume_url} target="_blank" rel="noreferrer" download>
                    <Download className="w-4 h-4 mr-2" /> Resume
                  </a>
                </Button>
              </motion.div>
            )}

            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
              <Button
                ref={hamburgerRef} variant="ghost" size="sm"
                className={`${mobileVisible} p-2 rounded-full bg-white/20 dark:bg-gray-800/20 hover:bg-blue-100 dark:hover:bg-gray-700/30`}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5 text-gray-700 dark:text-gray-300" /> : <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />}
              </Button>
            </motion.div>
          </div>
        </div>

        <motion.div
          ref={menuRef}
          style={mobileBg ? { background: mobileBg } : {}}
          className={`${mobileVisible} ${isMobileMenuOpen ? "block" : "hidden"} absolute top-full right-0 w-64 max-w-[75vw] ${mobileBg ? "" : "bg-white/95 dark:bg-gray-900/95"} backdrop-blur-lg rounded-l-2xl shadow-xl border-l border-b border-gray-200 dark:border-gray-700 z-50 overflow-hidden`}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: isMobileMenuOpen ? 1 : 0, x: isMobileMenuOpen ? 0 : 100 }}
          transition={{ duration: 0.3 }}
        >
          {nav.map((item) => (
            <div key={item.id}>
              {item.target === "contact" ? (
                <button
                  onClick={() => { onContact(); setIsMobileMenuOpen(false); }}
                  style={linkStyle}
                  className="block w-full text-left px-4 py-3 text-base hover:bg-blue-100 dark:hover:bg-gray-800/50 border-b border-gray-200/50 dark:border-gray-700/50"
                >{item.label}</button>
              ) : (
                <a href={`#${item.target}`} onClick={() => setIsMobileMenuOpen(false)}
                  style={linkStyle}
                  className="block px-4 py-3 text-base hover:bg-blue-100 dark:hover:bg-gray-800/50 border-b border-gray-200/50 dark:border-gray-700/50"
                >{item.label}</a>
              )}
            </div>
          ))}
          {settings?.resume_url && (
            <a href={settings.resume_url} target="_blank" rel="noreferrer" download
              style={linkStyle}
              className="block w-full text-left px-4 py-3 text-base hover:bg-blue-100 dark:hover:bg-gray-800/50 border-b border-gray-200/50 dark:border-gray-700/50"
            >
              <div className="flex items-center gap-2"><Download className="w-5 h-5" /> Resume</div>
            </a>
          )}
        </motion.div>
      </div>
    </motion.nav>
  );
}
