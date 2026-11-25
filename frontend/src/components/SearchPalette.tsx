import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Loader2, Search, Sparkles, Star, TrendingUp } from "lucide-react";
import { api } from "../lib/api";
import { useDebounced } from "../lib/hooks";
import type { App, Category } from "../lib/types";
import { AppIcon } from "./AppIcon";
import { CategoryIcon } from "./CategoryIcon";
import { formatCompact } from "../lib/utils";

const TRENDING = ["Racing games", "Meditation", "Photo editing", "Budgeting", "Language learning"];

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query, 220);
  const [results, setResults] = useState<App[]>([]);
  const [suggested, setSuggested] = useState<App[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    if (!categories.length) {
      void api.categories().then(setCategories).catch(() => undefined);
    }
    if (!suggested.length) {
      void api
        .apps({ sort: "downloads", limit: 4 })
        .then((data) => setSuggested(data.apps))
        .catch(() => undefined);
    }
    return () => window.clearTimeout(timer);
  }, [open, categories.length, suggested.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const term = debounced.trim();
    if (term.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    void api
      .apps({ q: term, limit: 6 })
      .then((data) => {
        if (alive) setResults(data.apps);
      })
      .catch(() => {
        if (alive) setResults([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [debounced, open]);

  const go = (path: string) => {
    onClose();
    navigate(path);
  };

  const submit = () => {
    if (!query.trim()) return;
    go(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const overlay = (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/55 px-4 pb-10 pt-[9vh] backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="w-full max-w-[620px] overflow-hidden rounded-3xl border border-line bg-card shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center gap-3 border-b border-line/80 px-5 py-4">
              <Search size={18} className="shrink-0 text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submit();
                }}
                placeholder="Search apps, games, creators…"
                className="w-full bg-transparent text-[15px] font-medium text-ink placeholder:text-faint focus:outline-none"
              />
              {loading && <Loader2 size={16} className="animate-spin text-faint" />}
              <button
                onClick={onClose}
                className="rounded-lg border border-line px-2 py-1 text-[10px] font-semibold text-muted transition hover:bg-raised hover:text-ink"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[62vh] overflow-y-auto p-2.5 scrollbar-thin">
              {query.trim().length >= 2 ? (
                <div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">Results</p>
                    <p className="text-[10px] text-faint">{results.length} found</p>
                  </div>
                  {results.length === 0 && !loading ? (
                    <div className="px-3 py-10 text-center">
                      <p className="text-[13px] font-semibold">No matches for “{query}”</p>
                      <p className="mt-1 text-[11.5px] text-muted">
                        Try a genre, a developer, or something simpler.
                      </p>
                    </div>
                  ) : (
                    results.map((app) => (
                      <button
                        key={app.slug}
                        onClick={() => go(`/app/${app.slug}`)}
                        className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-raised"
                      >
                        <AppIcon app={app} size={40} radius="rounded-xl" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold">{app.name}</span>
                          <span className="block truncate text-[11px] text-muted">{app.developer}</span>
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-muted">
                          <Star size={10} className="fill-amber-400 text-amber-400" />
                          {app.rating.toFixed(1)}
                        </span>
                        <ArrowUpRight
                          size={14}
                          className="text-faint transition group-hover:text-ink"
                        />
                      </button>
                    ))
                  )}
                  {query.trim() && (
                    <button
                      onClick={submit}
                      className="mt-1 flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-[12px] font-semibold text-brand-soft transition hover:bg-brand/10"
                    >
                      See all results for “{query.trim()}”
                      <span className="text-[10px] font-medium text-faint">Press Enter ↵</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="px-3 py-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">
                      Trending searches
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {TRENDING.map((term) => (
                        <button
                          key={term}
                          onClick={() => setQuery(term.split(" ")[0])}
                          className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-medium text-muted transition hover:border-brand/40 hover:text-ink"
                        >
                          <TrendingUp size={10} className="text-brand-soft" />
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-2 px-3 py-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">
                      Jump into a category
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {categories.slice(0, 6).map((category) => (
                        <button
                          key={category.slug}
                          onClick={() => go(`/category/${category.slug}`)}
                          className="flex items-center gap-2 rounded-xl border border-line/70 bg-surface/60 px-2.5 py-2 text-left text-[11.5px] font-medium transition hover:border-brand/30 hover:bg-raised"
                        >
                          <span
                            className="grid h-6 w-6 place-items-center rounded-lg text-white"
                            style={{
                              background: `linear-gradient(140deg, ${category.from}, ${category.to})`,
                            }}
                          >
                            <CategoryIcon name={category.icon} size={12} />
                          </span>
                          <span className="truncate">{category.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-2 px-3 py-2">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-faint">
                      <Sparkles size={11} className="text-brand-soft" /> Top picks today
                    </p>
                    <div className="mt-1.5 grid gap-0.5 sm:grid-cols-2">
                      {suggested.map((app) => (
                        <button
                          key={app.slug}
                          onClick={() => go(`/app/${app.slug}`)}
                          className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-left transition hover:bg-raised"
                        >
                          <AppIcon app={app} size={32} radius="rounded-[10px]" />
                          <span className="min-w-0">
                            <span className="block truncate text-[12px] font-semibold">{app.name}</span>
                            <span className="block text-[10px] text-faint">
                              {formatCompact(app.downloads)} downloads
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line/80 px-5 py-2.5 text-[10px] text-faint">
              <span className="flex items-center gap-1.5">
                <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 font-sans">Enter</kbd>
                to search
              </span>
              <span className="flex items-center gap-1">
                Powered by <span className="font-semibold text-muted">Nebula</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(overlay, document.body);
}
