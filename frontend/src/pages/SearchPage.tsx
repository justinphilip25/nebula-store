import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ChevronDown,
  LayoutGrid,
  RefreshCw,
  Search as SearchIcon,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import { useAsync, useDebounced } from "../lib/hooks";
import { useStore } from "../context/StoreContext";
import type { SortKey } from "../lib/types";
import { AppCard } from "../components/AppCard";
import { CategoryIcon } from "../components/CategoryIcon";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";
import { GridSkeleton } from "../components/Skeletons";
import { CategoryChip } from "../components/CategoryChip";
import { cn } from "../lib/utils";

const sortOptions: { key: SortKey; label: string }[] = [
  { key: "relevance", label: "Relevance" },
  { key: "downloads", label: "Most installed" },
  { key: "rating", label: "Top rated" },
  { key: "newest", label: "Newest" },
];

const popular = ["puzzle", "photo", "meditation", "budget", "language", "racing"];

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [category, setCategory] = useState(() => params.get("category") ?? "");
  const [sort, setSort] = useState<SortKey>(() => {
    const value = params.get("sort") as SortKey | null;
    return value && sortOptions.some((option) => option.key === value) ? value : "relevance";
  });
  const debounced = useDebounced(query, 300);
  const { syncApps } = useStore();
  const lastPushed = useRef<string | null>(null);
  const urlQ = params.get("q") ?? "";
  const nativeParam = params.get("native");
  const nativeFilter = nativeParam ? nativeParam === "true" : undefined;

  const { data: categories } = useAsync(api.categories);
  const { data, loading, error, reload } = useAsync(
    () =>
      api.apps({ q: debounced, category: category || undefined, sort, limit: 80, native: nativeFilter }),
    [debounced, category, sort, nativeFilter],
  );

  useEffect(() => {
    if (data) syncApps(data.apps);
  }, [data, syncApps]);

  useEffect(() => {
    if (urlQ !== (lastPushed.current ?? "")) {
      lastPushed.current = urlQ;
      setQuery(urlQ);
    }
  }, [urlQ]);

  useEffect(() => {
    const term = debounced.trim();
    const next = new URLSearchParams();
    if (term) next.set("q", term);
    if (category) next.set("category", category);
    if (sort !== "relevance") next.set("sort", sort);
    if (nativeFilter) next.set("native", "true");
    lastPushed.current = term;
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, category, sort, nativeFilter]);

  const activeCategory = useMemo(
    () => categories?.find((item) => item.slug === category),
    [categories, category],
  );

  const heading = debounced.trim()
    ? `Results for “${debounced.trim()}”`
    : activeCategory
      ? activeCategory.label
      : "Browse everything";

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[30px] border border-line/60 bg-gradient-to-br from-brand/12 via-surface to-aqua/10 p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-aqua/15 blur-3xl" />
        <div className="relative">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-soft">
            <Sparkles size={11} /> The whole store, one search away
          </p>
          <h1 className="mt-2 font-display text-[26px] font-bold tracking-tight sm:text-[32px]">
            What are you in the mood for?
          </h1>

          <div className="relative mt-4 max-w-2xl">
            <SearchIcon
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try “meditation”, “racing”, or a developer name…"
              className="h-12 w-full rounded-2xl border border-line bg-card/90 pl-11 pr-11 text-[13px] font-medium text-ink shadow-card placeholder:text-faint focus:border-brand/50 focus:outline-none"
              aria-label="Search apps"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-lg text-faint transition hover:bg-raised hover:text-ink"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-medium text-faint">Popular:</span>
            {popular.map((term) => (
              <button
                key={term}
                onClick={() => setQuery(term)}
                className="rounded-full border border-line/70 bg-card/60 px-2.5 py-1 text-[10.5px] font-medium text-muted backdrop-blur transition hover:border-brand/40 hover:text-ink"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="no-scrollbar mask-fade-r -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
          <button
            onClick={() => setCategory("")}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-[11.5px] font-semibold transition",
              !category
                ? "border-brand/40 bg-brand/10 text-brand-soft"
                : "border-line bg-card text-muted hover:text-ink",
            )}
          >
            <LayoutGrid size={14} /> All apps
          </button>
          {categories?.map((item) => (
            <button
              key={item.slug}
              onClick={() => setCategory(category === item.slug ? "" : item.slug)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-[11.5px] font-semibold transition",
                category === item.slug
                  ? "border-brand/40 bg-brand/10 text-brand-soft"
                  : "border-line bg-card text-muted hover:text-ink",
              )}
            >
              <span
                className="grid h-5 w-5 place-items-center rounded-md text-white"
                style={{ background: `linear-gradient(140deg, ${item.from}, ${item.to})` }}
              >
                <CategoryIcon name={item.icon} size={11} />
              </span>
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold sm:text-xl">{heading}</h2>
            <p className="mt-0.5 text-[11px] text-muted">
              {loading
                ? "Searching the shelves…"
                : `${data?.total ?? 0} ${data?.total === 1 ? "app" : "apps"} found`}
              {activeCategory ? ` in ${activeCategory.label}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[10.5px] font-medium text-faint sm:flex">
              <SlidersHorizontal size={12} /> Sort
            </span>
            <div className="relative">
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                aria-label="Sort results"
                className="h-9 appearance-none rounded-xl border border-line bg-card pl-3 pr-8 text-[11px] font-semibold text-ink focus:border-brand/50 focus:outline-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <GridSkeleton count={12} />
        ) : error ? (
          <EmptyState
            icon={<RefreshCw size={22} />}
            title="Search is unavailable"
            description={error}
            action={
              <button
                onClick={reload}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[11.5px] font-semibold hover:border-brand/40"
              >
                <RefreshCw size={13} /> Try again
              </button>
            }
          />
        ) : data && data.apps.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {data.apps.map((app) => (
              <AppCard key={app.slug} app={app} fluid />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<SearchIcon size={24} />}
            title="Nothing matched that search"
            description={`We couldn't find anything for “${debounced || "this filter"}”. Try a shorter term, or browse a category instead.`}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <BrandButton
                  to="/search"
                  variant="ghost"
                >
                  Clear filters
                </BrandButton>
                {popular.slice(0, 3).map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setQuery(term);
                      setCategory("");
                    }}
                    className="h-11 rounded-2xl border border-line bg-card px-4 text-[11.5px] font-semibold text-muted transition hover:border-brand/40 hover:text-ink"
                  >
                    Try “{term}”
                  </button>
                ))}
              </div>
            }
          />
        )}
      </section>

      {!loading && (data?.apps.length ?? 0) > 0 && (
        <section className="pt-2">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-faint">
            Jump to a category
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {categories?.slice(0, 5).map((item) => (
              <CategoryChip key={item.slug} category={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
