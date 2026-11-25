import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, RefreshCw, Star, Trash2 } from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/hooks";
import { useStore } from "../context/StoreContext";
import { AppIcon } from "../components/AppIcon";
import { InstallButton } from "../components/InstallButton";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";
import { formatDownloads } from "../lib/utils";

export function WishlistPage() {
  const { revision, syncApps, toggleWishlist } = useStore();
  const { data: apps, loading, error, reload } = useAsync(api.wishlist, [revision]);

  useEffect(() => {
    if (apps) syncApps(apps);
  }, [apps, syncApps]);

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[30px] border border-line/60 bg-gradient-to-br from-coral/12 via-surface to-brand/10 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-coral/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-coral to-brand text-white shadow-glow">
              <Heart size={22} className="fill-current" />
            </span>
            <h1 className="mt-3.5 font-display text-[28px] font-bold tracking-tight sm:text-[34px]">
              Wishlist
            </h1>
            <p className="mt-1 max-w-md text-[12px] leading-relaxed text-muted">
              Apps you&apos;ve saved for later. They&apos;ll be here when you&apos;re ready — no rush.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-line/70 bg-card/70 px-4 py-3 backdrop-blur">
            <div>
              <p className="font-display text-[24px] font-bold leading-none">{apps?.length ?? 0}</p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">saved apps</p>
            </div>
            <span className="h-8 w-px bg-line" />
            <p className="max-w-[110px] text-[10px] leading-relaxed text-muted">
              Install anytime, your list stays put.
            </p>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-44 animate-pulse rounded-3xl bg-line/40" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<RefreshCw size={22} />}
          title="Couldn't load your wishlist"
          description={error}
          action={
            <button
              onClick={reload}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[11.5px] font-semibold hover:border-brand/40"
            >
              <RefreshCw size={13} /> Retry
            </button>
          }
        />
      ) : (apps ?? []).length === 0 ? (
        <EmptyState
          icon={<Heart size={24} />}
          title="Nothing saved yet"
          description="Tap the heart on any app and it will wait for you here. A little shelf of someday."
          action={<BrandButton to="/search">Find something lovely</BrandButton>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(apps ?? []).map((app) => (
            <div
              key={app.slug}
              className="group relative overflow-hidden rounded-3xl border border-line/70 bg-card p-4 transition hover:-translate-y-0.5 hover:border-coral/30 hover:shadow-card"
            >
              <div
                className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition group-hover:opacity-30"
                style={{ background: app.colorFrom }}
              />
              <button
                onClick={() => toggleWishlist(app)}
                aria-label={`Remove ${app.name} from wishlist`}
                className="absolute right-3.5 top-3.5 z-10 grid h-8 w-8 place-items-center rounded-full border border-line bg-card/80 text-coral transition hover:border-coral/40 hover:bg-coral/10"
              >
                <Heart size={13} className="fill-current" />
              </button>

              <div className="relative flex items-start gap-3">
                <Link to={`/app/${app.slug}`}>
                  <AppIcon app={app} size={62} radius="rounded-[18px]" glow />
                </Link>
                <div className="min-w-0 flex-1 pr-8">
                  <Link
                    to={`/app/${app.slug}`}
                    className="block truncate text-[13.5px] font-semibold hover:underline"
                  >
                    {app.name}
                  </Link>
                  <p className="truncate text-[10.5px] text-muted">{app.developer}</p>
                  <p className="mt-1 flex items-center gap-1 text-[10px] text-muted">
                    <Star size={9} className="fill-amber-400 text-amber-400" />
                    {app.rating.toFixed(1)}
                    <span className="text-faint">·</span>
                    {formatDownloads(app.downloads)}
                  </p>
                </div>
              </div>

              <p className="relative mt-2.5 line-clamp-2 text-[11px] leading-relaxed text-muted">
                {app.tagline}
              </p>

              <div className="relative mt-3.5 flex items-center gap-2">
                <InstallButton app={app} variant="default" className="h-9 flex-1 text-[11px]" />
                <button
                  onClick={() => toggleWishlist(app)}
                  aria-label={`Remove ${app.name}`}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-line text-faint transition hover:border-red-400/40 hover:text-red-400"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
