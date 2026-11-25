import { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Download,
  FolderOpen,
  HardDrive,
  Play,
  RefreshCw,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/hooks";
import { useStore } from "../context/StoreContext";
import type { App } from "../lib/types";
import { AppIcon } from "../components/AppIcon";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";
import { formatDate, formatSize, formatDownloads } from "../lib/utils";

export function LibraryPage() {
  const { revision, syncApps, uninstall, notify, openApp } = useStore();
  const { data: apps, loading, error, reload } = useAsync(api.library, [revision]);

  useEffect(() => {
    if (apps) syncApps(apps);
  }, [apps, syncApps]);

  const totalSize = (apps ?? []).reduce((sum, app) => sum + app.sizeMb, 0);
  const deviceSize = 128_000;
  const usedPercent = Math.min(100, Math.max(2, (totalSize / deviceSize) * 100));
  const updates = (apps ?? []).slice(0, 3);

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-soft">
            <Download size={11} /> On this device
          </p>
          <h1 className="mt-1.5 font-display text-[28px] font-bold tracking-tight sm:text-[34px]">
            My apps
          </h1>
          <p className="mt-1 text-[12px] text-muted">
            Everything you&apos;ve installed, ready to open.
          </p>
        </div>
        <button
          onClick={() =>
            notify({
              title: "Everything is up to date",
              description: updates.length
                ? `${updates.length} apps checked. All fresh.`
                : "No apps installed yet.",
              icon: "✅",
              tone: "success",
            })
          }
          className="flex items-center gap-2 rounded-xl border border-line bg-card px-4 py-2.5 text-[11.5px] font-semibold text-muted transition hover:border-brand/40 hover:text-ink"
        >
          <RefreshCw size={13} /> Check for updates
        </button>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="relative col-span-2 overflow-hidden rounded-3xl border border-line/70 bg-gradient-to-br from-brand/15 via-surface to-aqua/10 p-5 md:col-span-1">
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-brand/25 blur-3xl" />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-[10.5px] font-medium text-muted">Storage used</p>
              <p className="mt-1 font-display text-[26px] font-bold leading-none">
                {formatSize(totalSize)}
              </p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-card/70 text-brand-soft">
              <HardDrive size={17} />
            </span>
          </div>
          <div className="relative mt-4 h-2 overflow-hidden rounded-full bg-line/70">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${usedPercent}%` }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-brand to-aqua"
            />
          </div>
          <p className="relative mt-2 text-[10px] text-muted">
            {usedPercent.toFixed(1)}% of 128 GB · {formatSize(deviceSize - totalSize)} free
          </p>
        </div>

        <div className="rounded-3xl border border-line/70 bg-card p-5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand/10 text-brand-soft">
            <Download size={16} />
          </span>
          <p className="mt-3 font-display text-[24px] font-bold leading-none">{apps?.length ?? 0}</p>
          <p className="mt-1 text-[10.5px] text-muted">apps installed</p>
        </div>

        <div className="rounded-3xl border border-line/70 bg-card p-5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400/10 text-amber-500">
            <Zap size={16} />
          </span>
          <p className="mt-3 font-display text-[24px] font-bold leading-none">{updates.length}</p>
          <p className="mt-1 text-[10.5px] text-muted">ready for a refresh</p>
        </div>
      </section>

      {updates.length > 0 && (
        <section className="panel p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-1.5 text-[14px] font-semibold">
                <Sparkles size={14} className="text-brand-soft" /> Updates available
              </h2>
              <p className="mt-0.5 text-[10.5px] text-muted">
                New versions with fixes and small improvements.
              </p>
            </div>
            <button
              onClick={() => {
                notify({
                  title: "Updating apps",
                  description: `${updates.length} updates queued in the background.`,
                  icon: "🔄",
                  tone: "info",
                });
              }}
              className="rounded-xl bg-ink px-3.5 py-2 text-[10.5px] font-bold text-bg transition hover:opacity-90"
            >
              Update all
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {updates.map((app) => (
              <div
                key={app.slug}
                className="flex items-center gap-2.5 rounded-2xl border border-line/60 bg-surface/70 p-2.5"
              >
                <AppIcon app={app} size={36} radius="rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-semibold">{app.name}</p>
                  <p className="text-[9.5px] text-faint">v{app.version} · {formatSize(app.sizeMb)}</p>
                </div>
                <button
                  onClick={() =>
                    notify({
                      title: `${app.name} updated`,
                      description: "You're on the latest version.",
                      icon: "✅",
                      tone: "success",
                    })
                  }
                  className="rounded-lg border border-line px-2 py-1 text-[9.5px] font-bold text-muted transition hover:border-brand/40 hover:text-ink"
                >
                  Update
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Installed apps</h2>
          <Link
            to="/search"
            className="flex items-center gap-1 text-[11px] font-semibold text-muted transition hover:text-ink"
          >
            Find more <ArrowUpRight size={12} />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <div key={index} className="h-40 animate-pulse rounded-3xl bg-line/40" />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon={<RefreshCw size={22} />}
            title="Couldn't load your library"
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
            icon={<Download size={24} />}
            title="Your library is empty"
            description="Install something wonderful and it will show up here, ready to open."
            action={<BrandButton to="/search">Explore the store</BrandButton>}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {(apps ?? []).map((app) => (
              <InstalledCard
                key={app.slug}
                app={app}
                onRemove={() => uninstall(app)}
                onOpen={() => openApp(app)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function InstalledCard({
  app,
  onRemove,
  onOpen,
}: {
  app: App;
  onRemove: () => void;
  onOpen: () => void;
}) {
  const { downloadInstaller, revealInstaller } = useStore();
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative overflow-hidden rounded-3xl border border-line/70 bg-card p-4 transition hover:border-brand/25 hover:shadow-card"
    >
      <div
        className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition group-hover:opacity-30"
        style={{ background: app.colorFrom }}
      />
      <div className="relative flex items-start gap-3">
        <AppIcon app={app} size={56} radius="rounded-[18px]" />
        <div className="min-w-0 flex-1">
          <Link to={`/app/${app.slug}`} className="block truncate text-[13px] font-semibold hover:underline">
            {app.name}
          </Link>
          <p className="truncate text-[10.5px] text-muted">{app.developer}</p>
          {app.native && (
            <p className="mt-0.5 truncate text-[9.5px] text-faint">
              {app.fileKind?.toUpperCase()} · {app.fileName}
            </p>
          )}
          <p className="mt-1 text-[9.5px] text-faint">
            {formatSize(app.sizeMb)} · {formatDownloads(app.downloads)} · Updated {formatDate(app.updated)}
          </p>
        </div>
        <span className="rounded-full bg-emerald-400/10 px-2 py-1 text-[8.5px] font-bold uppercase tracking-wider text-emerald-500">
          Installed
        </span>
      </div>
      <div className="relative mt-4 flex flex-wrap items-center gap-2">
        {app.native ? (
          <>
            <button
              onClick={onOpen}
              className="flex-1 rounded-xl bg-gradient-to-r from-brand to-brand-soft px-4 py-2.5 text-[11px] font-bold text-white transition hover:brightness-110 active:scale-[0.98]"
            >
              <Play size={11} className="mr-1.5 inline-block fill-current" />
              Run installer
            </button>
            <button
              onClick={() => downloadInstaller(app)}
              className="rounded-xl border border-line px-3.5 py-2.5 text-[11px] font-semibold text-muted transition hover:border-brand/40 hover:text-ink active:scale-[0.98]"
              title="Download the installer again"
            >
              <Download size={12} />
            </button>
            <button
              onClick={() => revealInstaller(app)}
              className="rounded-xl border border-line p-2.5 text-[11px] font-semibold text-muted transition hover:border-brand/40 hover:text-ink active:scale-[0.98]"
              aria-label={`Show ${app.name} installer folder`}
            >
              <FolderOpen size={12} />
            </button>
          </>
        ) : (
          <button
            onClick={onOpen}
            className="flex-1 rounded-xl bg-gradient-to-r from-brand to-brand-soft px-4 py-2.5 text-[11px] font-bold text-white transition hover:brightness-110 active:scale-[0.98]"
          >
            <Play size={11} className="mr-1.5 inline-block fill-current" />
            Open
          </button>
        )}
        <button
          onClick={onRemove}
          className="rounded-xl border border-line px-3 py-2.5 text-[11px] font-semibold text-muted transition hover:border-red-400/40 hover:text-red-400 active:scale-[0.98]"
        >
          <Trash2 size={12} /> Remove
        </button>
      </div>
    </motion.div>
  );
}
