import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Download,
  Flame,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/hooks";
import { useStore } from "../context/StoreContext";
import { HeroCarousel } from "../components/HeroCarousel";
import { SectionHeading } from "../components/SectionHeading";
import { Shelf } from "../components/Shelf";
import { AppCard } from "../components/AppCard";
import { TopChartRow } from "../components/TopChartRow";
import { CategoryChip } from "../components/CategoryChip";
import { AppIcon } from "../components/AppIcon";
import { PageSkeleton } from "../components/Skeletons";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";
import { formatCompact, formatDate } from "../lib/utils";

export function Home() {
  const { data, loading, error, reload } = useAsync(api.bootstrap, []);
  const { syncApps } = useStore();

  useEffect(() => {
    if (!data) return;
    syncApps([
      ...data.hero,
      ...data.trending,
      ...data.newReleases,
      ...data.editorsChoice,
      ...data.hiddenGems,
      ...data.topCharts,
    ]);
  }, [data, syncApps]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (loading) return <PageSkeleton />;

  if (error || !data) {
    return (
      <EmptyState
        icon={<RefreshCw size={24} />}
        title="The store is offline"
        description={
          error ??
          "We couldn't reach the Nebula API. Start the FastAPI server on port 8000 and try again."
        }
        action={
          <button
            onClick={reload}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-soft px-6 text-[12.5px] font-semibold text-white shadow-glow"
          >
            <RefreshCw size={14} /> Retry connection
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-11">
      <section className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[11.5px] font-medium text-muted">{today}</p>
          <h1 className="mt-1.5 font-display text-[28px] font-bold leading-tight tracking-tight sm:text-[36px]">
            {greeting}, Justin.{" "}
            <span className="bg-gradient-to-r from-brand-soft via-aqua to-coral bg-clip-text text-transparent">
              Find your next obsession.
            </span>
          </h1>
          <p className="mt-2 max-w-lg text-[12.5px] leading-relaxed text-muted">
            Hand-picked apps, indie gems and the games everyone is talking about — refreshed every
            morning.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { icon: Sparkles, value: `${data.stats.apps}`, label: "curated apps" },
            { icon: Download, value: formatCompact(data.stats.downloads), label: "downloads" },
            { icon: Users, value: `${data.stats.developers}`, label: "creators" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="hidden items-center gap-2.5 rounded-2xl border border-line/70 bg-card/70 px-3.5 py-2.5 backdrop-blur sm:flex"
            >
              <stat.icon size={14} className="text-brand-soft" />
              <div>
                <p className="text-[13px] font-bold leading-none">{stat.value}</p>
                <p className="mt-1 text-[9.5px] uppercase tracking-wider text-faint">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <HeroCarousel apps={data.hero} />

      <section>
        <SectionHeading
          title="Browse by category"
          eyebrow="Where to start"
          seeAllTo="/search"
        />
        <div className="no-scrollbar mask-fade-r -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1">
          {data.categories.map((category) => (
            <div key={category.slug} className="shrink-0">
              <CategoryChip category={category} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionHeading
          title="Trending now"
          eyebrow={
            <>
              <Flame size={11} className="mr-1 inline" />
              What people are installing
            </>
          }
          seeAllTo="/search?sort=downloads"
        />
        <Shelf>
          {data.trending.map((app) => (
            <AppCard key={app.slug} app={app} />
          ))}
        </Shelf>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <div className="panel p-4 sm:p-5">
          <SectionHeading title="Top charts" eyebrow="Most installed" seeAllTo="/search?sort=downloads" />
          <div className="space-y-0.5">
            {data.topCharts.map((app, index) => (
              <TopChartRow key={app.slug} app={app} rank={index + 1} />
            ))}
          </div>
          <Link
            to="/search?sort=downloads"
            className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-line/70 py-2.5 text-[11.5px] font-semibold text-muted transition hover:border-brand/30 hover:text-ink"
          >
            Explore the full chart <ArrowRight size={13} />
          </Link>
        </div>

        <div className="panel flex flex-col p-4 sm:p-5">
          <SectionHeading
            title="New & refreshed"
            eyebrow="Fresh updates"
            seeAllTo="/search?sort=newest"
            right={<TrendingUp size={15} className="text-emerald-400" />}
          />
          <div className="flex-1 space-y-0.5">
            {data.newReleases.slice(0, 5).map((app) => (
              <Link
                key={app.slug}
                to={`/app/${app.slug}`}
                className="group flex items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-raised"
              >
                <AppIcon app={app} size={42} radius="rounded-[13px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold">{app.name}</p>
                  <p className="truncate text-[10.5px] text-muted">
                    v{app.version} · {formatDate(app.updated)}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-500">
                  New
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-3 rounded-2xl border border-line/70 bg-gradient-to-br from-brand/10 via-transparent to-aqua/10 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold">
              <RefreshCw size={12} className="text-brand-soft" /> Auto-updates are on
            </p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
              {data.stats.apps} apps checked just now. You&apos;re running the latest of everything.
            </p>
          </div>
        </div>
      </section>

      <section>
        <SectionHeading
          title="Editors' choice"
          eyebrow="The ones we can't stop using"
          seeAllTo="/search?sort=rating"
        />
        <Shelf>
          {data.editorsChoice.map((app, index) => (
            <AppCard key={app.slug} app={app} rank={index + 1} />
          ))}
        </Shelf>
      </section>

      <section>
        <SectionHeading
          title="Hidden gems"
          eyebrow="Small teams, big ideas"
          seeAllTo="/search?sort=rating"
        />
        <Shelf>
          {data.hiddenGems.map((app) => (
            <AppCard key={app.slug} app={app} />
          ))}
        </Shelf>
      </section>

      {data.nativeApps.length > 0 && (
        <section>
          <SectionHeading
            title="Native Windows apps"
            eyebrow="Installers you can run on this laptop"
            seeAllTo="/search?native=true"
          />
          <Shelf>
            {data.nativeApps.map((app) => (
              <AppCard key={app.slug} app={app} />
            ))}
          </Shelf>
        </section>
      )}

      <section className="relative overflow-hidden rounded-4xl border border-line/70 bg-surface p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-aqua/15 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-brand-soft">
              <Sparkles size={12} /> The weekly drop
            </p>
            <h2 className="mt-3 max-w-md text-balance font-display text-[26px] font-bold leading-tight tracking-tight sm:text-[32px]">
              One thoughtful email. Five apps worth your time.
            </h2>
            <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-muted">
              Every Friday we send the best new releases and under-the-radar finds, chosen by humans.
              No noise, no growth hacks.
            </p>
            <div className="mt-5 flex max-w-md flex-col gap-2 sm:flex-row">
              <input
                placeholder="you@example.com"
                className="h-11 flex-1 rounded-xl border border-line bg-card px-4 text-[12.5px] text-ink placeholder:text-faint focus:border-brand/50 focus:outline-none"
                aria-label="Email address"
              />
              <BrandButton to="/search">
                Browse the drop <ArrowRight size={14} />
              </BrandButton>
            </div>
          </div>
          <div className="hidden justify-end gap-3 md:flex">
            {data.editorsChoice.slice(0, 3).map((app, index) => (
              <Link
                key={app.slug}
                to={`/app/${app.slug}`}
                className="transition duration-300 hover:-translate-y-2"
                style={{ marginTop: index === 1 ? 24 : index === 2 ? 48 : 0 }}
              >
                <AppIcon app={app} size={92} radius="rounded-[26px]" glow />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
