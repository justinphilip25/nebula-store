import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Download,
  Heart,
  Moon,
  Search,
  Sparkles,
  Sun,
  UploadCloud,
  User,
} from "lucide-react";
import { Logo } from "./Logo";
import { SearchPalette } from "./SearchPalette";
import { useStore } from "../context/StoreContext";
import { cn } from "../lib/utils";

export function Topbar() {
  const { theme, toggleTheme, notify } = useStore();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/60 bg-bg/75 backdrop-blur-2xl">
        <div className="mx-auto flex h-[68px] w-full max-w-[1500px] items-center gap-3 px-4 sm:px-6 lg:px-9">
          <div className="lg:hidden">
            <Logo compact />
          </div>

          <button
            onClick={() => setPaletteOpen(true)}
            className="group hidden h-10 w-full max-w-[420px] items-center gap-2.5 rounded-xl border border-line bg-surface/70 px-3.5 text-left text-[12.5px] text-faint transition hover:border-brand/40 hover:bg-surface sm:flex"
          >
            <Search size={16} className="text-muted transition group-hover:text-brand-soft" />
            <span className="flex-1">Search apps, games, creators…</span>
            <kbd className="flex items-center gap-1 rounded-md border border-line bg-raised px-1.5 py-1 text-[9.5px] font-semibold text-muted">
              Ctrl <span className="text-faint">K</span>
            </kbd>
          </button>

          <div className="flex-1 sm:hidden" />
          <div className="hidden flex-1 sm:block" />

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
              className="grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-raised hover:text-ink sm:hidden"
            >
              <Search size={18} />
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="group relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl text-muted transition hover:bg-raised hover:text-ink"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ y: 14, opacity: 0, rotate: -30 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  exit={{ y: -14, opacity: 0, rotate: 30 }}
                  transition={{ duration: 0.2 }}
                  className="absolute"
                >
                  {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              onClick={() =>
                notify({
                  title: "You're all caught up",
                  description: "No new notifications right now.",
                  icon: "🔔",
                  tone: "info",
                })
              }
              aria-label="Notifications"
              className="relative grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-raised hover:text-ink"
            >
              <Bell size={17} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-coral ring-2 ring-bg" />
            </button>

            <div className="mx-1 hidden h-5 w-px bg-line sm:block" />

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((open) => !open)}
                className={cn(
                  "flex items-center gap-2 rounded-full border p-1 pr-1 transition sm:pr-2.5",
                  menuOpen ? "border-brand/40 bg-raised" : "border-line hover:bg-raised",
                )}
                aria-label="Account menu"
              >
                <span className="relative grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand via-[#A855F7] to-aqua text-[11px] font-bold text-white">
                  J
                  <span className="absolute inset-0 bg-[radial-gradient(100%_60%_at_30%_0%,rgba(255,255,255,.5),transparent)]" />
                </span>
                <span className="hidden text-[12px] font-semibold sm:block">Justin</span>
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-11 w-60 overflow-hidden rounded-2xl border border-line bg-card p-1.5 shadow-card"
                  >
                    <div className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand to-aqua text-[12px] font-bold text-white">
                        J
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold">Justin</p>
                        <p className="truncate text-[10.5px] text-muted">justin@nebula.app</p>
                      </div>
                    </div>
                    <div className="my-1 h-px bg-line" />
                    {[
                      { to: "/publish", label: "Publish app", icon: UploadCloud },
                      { to: "/library", label: "My apps", icon: Download },
                      { to: "/wishlist", label: "Wishlist", icon: Heart },
                      { to: "/search", label: "Browse everything", icon: Sparkles },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12px] text-muted transition hover:bg-raised hover:text-ink"
                      >
                        <item.icon size={14} />
                        {item.label}
                      </Link>
                    ))}
                    <div className="my-1 h-px bg-line" />
                    <button
                      onClick={() => {
                        toggleTheme();
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12px] text-muted transition hover:bg-raised hover:text-ink"
                    >
                      {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                      Switch to {theme === "dark" ? "light" : "dark"} mode
                    </button>
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        notify({
                          title: "Profile settings",
                          description: "This demo keeps things simple.",
                          icon: "👤",
                          tone: "info",
                        });
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12px] text-muted transition hover:bg-raised hover:text-ink"
                    >
                      <User size={14} />
                      Profile settings
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <SearchPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
