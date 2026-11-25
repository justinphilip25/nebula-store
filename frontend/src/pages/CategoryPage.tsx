import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Download, LayoutGrid, Sparkles, Star } from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/hooks";
import { useStore } from "../context/StoreContext";
import type { App, Category, SortKey } from "../lib/types";
import { AppCard } from "../components/AppCard";
import { AppIcon } from "../components/AppIcon";
import { CategoryIcon } from "../components/CategoryIcon";
import { Shelf } from "../components/Shelf";
import { SectionHeading } from "../components/SectionHeading";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";
import { GridSkeleton } from "../components/Skeletons";
import { InstallButton } from "../components/InstallButton";
import { cn, formatCompact, formatDownloads } from "../lib/utils";

const descriptions: Record<string, string> = {
  games: "Adrenaline, strategy, and cozy worlds — find the games worth your next hundred hours.",
  social: "Places to talk, share and belong. Communities that feel smaller than the internet.",
  productivity: "Calmer tools for focused work. Notes, tasks and timers that get out of the way.",
  photography: "Editors, cameras and shared rolls for people who see the world in frames.",
  music: "Lossless players, pocket studios and podcasts for every kind of listening.",
  finance: "Money tools with clear language: budgets, investing and splitting the bill.",
  health: "Small habits, better days. Meditation, movement and everything in between.",
  education: "Learn a language, name a star, or teach a kid to code — at your own pace.",
  entertainment: "Watchlists, long-form video and stories worth staying in for.",
  tools: "Quiet utilities that do one job perfectly, from passwords to file transfers.",
};

const sorts: { key: SortKey; label: string }[] = [
  { key: "downloads", label: "Most installed" },
  { key: "rating", label: "Top rated" },
  { key: "newest", label: "Newest" },
  { key: "name", label: "A–Z" },
];

export function CategoryPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { syncApps } = useStore();
  const [sort, setSort] = useState<SortKey>("downloads");

  const { data, loading, error } = useAsync(async () => {
    const [categories, list] = await Promise.all([
      api.categories(),
      api.apps({ category: slug, limit: 100 }),
    ]);
    const category = categories.find((item) => item.slug === slug) as Category | undefined;
    return { category, categories, apps: list.apps };
  }, [slug]);

  useEffect(() => {
    if (data) syncApps(data.apps);
  }, [data, syncApps]);

  const sorted = useMemo(() => {
    if (!data) return [];
    const list = [...data.apps];
    switch (sort) {
      case "rating":
        return list.sort((a, b) => b.rating - a.rating || b.ratingsCount - a.ratingsCount);
      case "newest":
        return list.sort((a, b) => b.updated.localeCompare(a.updated));
      case "name":
        return list.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return list.sort((a, b) => b.downloads - a.downloads);
    }
  }, [data, sort]);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-[220px] animate-pulse rounded-[32px] bg-line/40" />
        <GridSkeleton count={12} />
      </div>
    );
  }

  if (error || !data?.category) {
    return (
      <EmptyState
        icon={<LayoutGrid size={24} />}
        title="Category not found"
        description="That shelf doesn't exist — but there are plenty of others to explore."
        action={<BrandButton to="/">Back to home</BrandButton>}
      />
    );
  }

  const { category, apps, categories } = data;
  const average = apps.length
    ? (apps.reduce((sum, item) => sum + item.rating, 0) / apps.length).toFixed(2)
    : "—";
  const totalDownloads = apps.reduce((sum, item) => sum + item.downloads, 0);
  const top = [...apps].sort((a, b) => b.rating - a.rating)[0];
  const editors = apps.filter((app) => app.editorsChoice);
  const siblings = categories.filter((item) => item.slug !== category.slug).slice(0, 6);

  return (
    <div className="space-y-9">
      <Link
        to="/"
        className="group inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" /> Back to home
      </Link>

      <section className="relative overflow-hidden rounded-[32px] border border-line/60">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(120deg, ${category.from}2e, ${category.to}1f 55%, transparent)`,
          }}
        />
        <div
          className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full opacity-40 blur-3xl"
          style={{ background: category.from }}
        />
        <div
          className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: category.to }}
        />

        <div className="relative flex flex-col gap-8 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-lg">
            <span
              className="inline-grid h-14 w-14 place-items-center rounded-2xl text-white shadow-tile"
              style={{ background: `linear-gradient(140deg, ${category.from}, ${category.to})` }}
            >
              <CategoryIcon name={category.icon} size={26} />
            </span>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-soft">
              Browse category
            </p>
            <h1 className="mt-1.5 font-display text-[32px] font-bold leading-tight tracking-tight sm:text-[42px]">
              {category.label}
            </h1>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
              {descriptions[category.slug] ?? category.label}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {[
                { icon: LayoutGrid, value: `${apps.length} apps`, label: "" },
                { icon: Star, value: average, label: "avg rating" },
                { icon: Download, value: formatCompact(totalDownloads), label: "installs" },
              ].map((stat) => (
                <span
                  key={stat.label + stat.value}
                  className="flex items-center gap-1.5 rounded-full border border-line/70 bg-card/60 px-3 py-1.5 text-[11px] font-medium text-muted backdrop-blur"
                >
                  <stat.icon size={11} className="text-brand-soft" />
                  <span className="font-bold text-ink">{stat.value}</span>
                  {stat.label}
                </span>
              ))}
            </div>
          </div>

          {top && (
            <Link
              to={`/app/${top.slug}`}
              className="group relative w-full overflow-hidden rounded-3xl border border-white/10 bg-card/60 p-4 backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-card lg:w-[340px]"
            >
              <div className="absolute -right-10 -top-12 h-32 w-32 rounded-full bg-brand/25 blur-2xl transition group-hover:bg-brand/40" />
              <p className="relative flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-brand-soft">
                <Sparkles size={10} /> Top rated right now
              </p>
              <div className="relative mt-3 flex items-center gap-3.5">
                <AppIcon app={top} size={64} radius="rounded-[20px]" glow />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold">{top.name}</p>
                  <p className="truncate text-[11px] text-muted">{top.developer}</p>
                  <p className="mt-1 flex items-center gap-1 text-[10.5px] text-muted">
                    <Star size={9} className="fill-amber-400 text-amber-400" />
                    {top.rating.toFixed(1)} · {formatDownloads(top.downloads)}
                  </p>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-faint transition group-hover:text-ink"
                />
              </div>
              <div className="relative mt-3.5 flex items-center justify-between">
                <p className="line-clamp-1 pr-3 text-[10.5px] text-muted">{top.tagline}</p>
                <InstallButton app={top} variant="compact" />
              </div>
            </Link>
          )}
        </div>
      </section>

      {editors.length > 0 && (
        <section>
          <SectionHeading title={`Editors' picks in ${category.label}`} eyebrow="Curated" />
          <Shelf>
            {editors.map((app) => (
              <AppCard key={app.slug} app={app} />
            ))}
          </Shelf>
        </section>
      )}

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">All {category.label.toLowerCase()}</h2>
            <p className="mt-0.5 text-[11.5px] text-muted">{sorted.length} apps available</p>
          </div>
          <div className="flex flex-wrap gap-1">
            {sorts.map((option) => (
              <button
                key={option.key}
                onClick={() => setSort(option.key)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[10.5px] font-semibold transition",
                  sort === option.key
                    ? "border-brand/40 bg-brand/10 text-brand-soft"
                    : "border-line text-muted hover:border-brand/30 hover:text-ink",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {sorted.map((app: App) => (
            <AppCard key={app.slug} app={app} fluid />
          ))}
        </div>
      </section>

      <section>
        <SectionHeading title="Keep exploring" eyebrow="Other categories" />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {siblings.map((item) => (
            <Link
              key={item.slug}
              to={`/category/${item.slug}`}
              className="group rounded-2xl border border-line/70 bg-card p-3 transition hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-card"
            >
              <span
                className="grid h-8 w-8 place-items-center rounded-lg text-white"
                style={{ background: `linear-gradient(140deg, ${item.from}, ${item.to})` }}
              >
                <CategoryIcon name={item.icon} size={14} />
              </span>
              <p className="mt-2 truncate text-[11.5px] font-semibold">{item.label}</p>
              <p className="text-[10px] text-faint">{item.count} apps</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
