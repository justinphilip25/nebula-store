import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Download,
  FolderOpen,
  HardDrive,
  Heart,
  Info,
  MonitorDown,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  ThumbsUp,
  Users,
} from "lucide-react";
import { api } from "../lib/api";
import { useAsync } from "../lib/hooks";
import { useStore } from "../context/StoreContext";
import type { App } from "../lib/types";
import { AppIcon } from "../components/AppIcon";
import { InstallButton } from "../components/InstallButton";
import { Stars } from "../components/Stars";
import { PhoneShot } from "../components/PhoneShot";
import { SectionHeading } from "../components/SectionHeading";
import { Shelf } from "../components/Shelf";
import { AppCard } from "../components/AppCard";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";
import { categoryTheme, cn, formatCount, formatDate, formatDownloads, formatSize } from "../lib/utils";

type Tab = "overview" | "reviews" | "whatsnew";

const TABS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "reviews", label: "Ratings & reviews" },
  { key: "whatsnew", label: "What's new" },
];

function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-4 w-20 rounded bg-line/60" />
      <div className="h-[260px] rounded-[30px] bg-line/50" />
      <div className="h-10 w-64 rounded-xl bg-line/50" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 rounded-3xl bg-line/40" />
        ))}
      </div>
    </div>
  );
}

export function AppDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: app, loading, error, reload } = useAsync(() => api.app(slug ?? ""), [slug]);
  const { syncApps, isWishlisted, toggleWishlist, notify, downloadInstaller, revealInstaller } =
    useStore();
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    setTab("overview");
  }, [slug]);

  useEffect(() => {
    if (app) syncApps([app, ...(app.similar ?? [])]);
  }, [app, syncApps]);

  if (loading) return <DetailSkeleton />;

  if (error || !app) {
    return (
      <EmptyState
        icon={<Info size={24} />}
        title="App not found"
        description={error ?? "This listing may have been removed, or the link is wrong."}
        action={<BrandButton to="/">Back to the store</BrandButton>}
      />
    );
  }

  const wishlisted = isWishlisted(app);
  const category = app.category;
  const theme = categoryTheme[category] ?? { from: app.colorFrom, to: app.colorTo };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify({ title: "Link copied", description: `Share ${app.name} with a friend.`, icon: "🔗" });
    } catch {
      notify({ title: "Couldn't copy link", description: "Your browser blocked clipboard access.", tone: "error" });
    }
  };

  return (
    <div className="space-y-6 pb-44 lg:pb-0">
      <button
        onClick={() => navigate(-1)}
        className="group inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted transition hover:text-ink"
      >
        <ArrowLeft size={14} className="transition group-hover:-translate-x-0.5" />
        Back
      </button>

      <section className="relative overflow-hidden rounded-[30px] border border-line/60">
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(122deg, ${app.colorFrom}2e 0%, ${app.colorTo}22 55%, transparent 100%)`,
          }}
        />
        <div
          className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full opacity-40 blur-3xl"
          style={{ background: app.colorFrom }}
        />
        <div
          className="pointer-events-none absolute -bottom-32 right-10 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: app.colorTo }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative flex flex-col gap-6 p-5 sm:p-8 lg:flex-row lg:items-center">
          <AppIcon app={app} size={110} radius="rounded-[28px]" glow />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-semibold">
              <Link
                to={`/category/${category}`}
                className="rounded-full border border-line/70 bg-card/60 px-2.5 py-1 capitalize text-muted backdrop-blur transition hover:text-ink"
              >
                {category}
              </Link>
              {app.editorsChoice && (
                <span className="flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-amber-500">
                  <Sparkles size={10} /> Editors&apos; choice
                </span>
              )}
              <span className="rounded-full border border-line/70 bg-card/60 px-2.5 py-1 text-muted backdrop-blur">
                {app.ageRating}
              </span>
            </div>

            <h1 className="mt-2.5 font-display text-[30px] font-bold leading-tight tracking-tight sm:text-[40px]">
              {app.name}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold text-brand-soft">
              {app.developer}
              <BadgeCheck size={15} className="text-aqua" />
            </p>
            <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted">{app.tagline}</p>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-muted">
              {app.rating > 0 ? (
                <span className="flex items-center gap-1.5 rounded-lg border border-line/70 bg-card/60 px-2.5 py-1.5 backdrop-blur">
                  <Stars rating={app.rating} size={12} />
                  <span className="font-bold text-ink">{app.rating.toFixed(1)}</span>
                  <span className="text-faint">({formatCount(app.ratingsCount)})</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/10 px-2.5 py-1.5 font-semibold text-brand-soft backdrop-blur">
                  <Sparkles size={11} /> New on Nebula
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Download size={12} className="text-faint" /> {formatDownloads(app.downloads)}
              </span>
              <span className="flex items-center gap-1.5">
                <HardDrive size={12} className="text-faint" /> {formatSize(app.sizeMb)}
              </span>
              {app.native ? (
                <span className="flex items-center gap-1.5 font-medium text-emerald-500">
                  <MonitorDown size={12} /> Windows {app.fileKind?.toUpperCase() ?? "app"} verified
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={12} className="text-faint" /> Verified by Nebula
                </span>
              )}
            </div>

            {app.native && (
              <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-xl border border-line/70 bg-card/60 px-3 py-2 text-[10.5px] backdrop-blur">
                <MonitorDown size={13} className="shrink-0 text-brand-soft" />
                <span className="truncate font-semibold text-ink">{app.fileName}</span>
                <span className="shrink-0 text-faint">· {formatSize(app.sizeMb)}</span>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2.5 lg:flex-col lg:items-stretch">
            <InstallButton app={app} variant="large" className="flex-1 lg:w-[190px]" />
            <div className="flex gap-2">
              <button
                onClick={() => toggleWishlist(app)}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={cn(
                  "grid h-14 w-14 place-items-center rounded-2xl border transition active:scale-95",
                  wishlisted
                    ? "border-coral/40 bg-coral/10 text-coral"
                    : "border-line bg-card/70 text-muted hover:border-coral/30 hover:text-coral",
                )}
              >
                <motion.span animate={wishlisted ? { scale: [1, 1.35, 1] } : { scale: 1 }}>
                  <Heart size={19} className={wishlisted ? "fill-current" : ""} />
                </motion.span>
              </button>
              <button
                onClick={share}
                aria-label="Share app"
                className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-card/70 text-muted transition hover:border-brand/40 hover:text-ink active:scale-95"
              >
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-1 overflow-x-auto border-b border-line/70">
        {TABS.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              "relative shrink-0 px-4 py-3 text-[12px] font-semibold transition",
              tab === item.key ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {item.label}
            {item.key === "reviews" && (
              <span className="ml-1.5 rounded-full bg-raised px-1.5 py-0.5 text-[9px] text-faint">
                {app.reviewCount}
              </span>
            )}
            {tab === item.key && (
              <motion.span
                layoutId="detail-tab"
                className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-brand to-aqua"
              />
            )}
          </button>
        ))}
        <span className="ml-auto hidden shrink-0 pr-1 text-[10px] text-faint sm:block">
          Updated {formatDate(app.updated)}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
        >
          {tab === "overview" && (
            <div className="space-y-9">
              <div className="grid gap-3 sm:grid-cols-3">
                {app.highlights.map((highlight, index) => (
                  <div
                    key={highlight.title}
                    className="group relative overflow-hidden rounded-3xl border border-line/70 bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-card"
                  >
                    <div
                      className="absolute -right-6 -top-8 h-24 w-24 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40"
                      style={{ background: index % 2 ? app.colorTo : app.colorFrom }}
                    />
                    <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-raised text-lg">
                      {highlight.emoji}
                    </span>
                    <p className="relative mt-3 text-[12.5px] font-semibold">{highlight.title}</p>
                    <p className="relative mt-1 text-[11px] leading-relaxed text-muted">
                      {highlight.caption}
                    </p>
                  </div>
                ))}
              </div>

              <section>
                <SectionHeading title="Inside the app" eyebrow="Screenshots" />
                <div className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-2">
                  {(app.screenshots ?? []).map((shot, index) => (
                    <PhoneShot key={shot.title} app={app} shot={shot} index={index} />
                  ))}
                </div>
              </section>

              <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
                <div className="space-y-4">
                  <div className="panel p-5 sm:p-6">
                    <h2 className="text-[15px] font-semibold">About this app</h2>
                    <p className="mt-2.5 text-[12.5px] leading-[1.8] text-muted">{app.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {app.tags.map((tag) => (
                        <Link
                          key={tag}
                          to={`/search?q=${encodeURIComponent(tag)}`}
                          className="flex items-center gap-1 rounded-full border border-line/70 bg-surface px-2.5 py-1 text-[10.5px] font-medium text-muted transition hover:border-brand/30 hover:text-ink"
                        >
                          <Tag size={9} /> {tag}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="panel flex items-center gap-4 p-5">
                    <span
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl font-display text-lg font-bold text-white"
                      style={{ background: `linear-gradient(140deg, ${theme.from}, ${theme.to})` }}
                    >
                      {app.developer[0]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                        {app.developer} <BadgeCheck size={13} className="text-aqua" />
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        Independent studio · {app.category} · 1 app on Nebula
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        notify({
                          title: app.developer,
                          description: "Developer pages are coming in the next drop.",
                          icon: "🏗️",
                        })
                      }
                      className="hidden shrink-0 items-center gap-1 rounded-xl border border-line px-3 py-2 text-[11px] font-semibold text-muted transition hover:border-brand/30 hover:text-ink sm:flex"
                    >
                      View studio <ArrowRight size={12} />
                    </button>
                  </div>
                </div>

                <aside className="panel h-fit p-5">
                  <h2 className="text-[13px] font-semibold">App information</h2>
                  <dl className="mt-3 divide-y divide-line/60">
                    {[
                      { icon: CalendarDays, label: "Updated", value: formatDate(app.updated) },
                      { icon: HardDrive, label: "Size", value: formatSize(app.sizeMb) },
                      { icon: Tag, label: "Version", value: app.version },
                      { icon: ShieldCheck, label: "Content rating", value: app.ageRating },
                      { icon: Download, label: "Installs", value: formatDownloads(app.downloads) },
                      { icon: Users, label: "Developer", value: app.developer },
                      { icon: Star, label: "Rating", value: app.rating > 0 ? `${app.rating.toFixed(1)} / 5` : "Not rated yet" },
                      { icon: Info, label: "Category", value: app.category },
                      ...(app.native
                        ? [
                            {
                              icon: MonitorDown,
                              label: "Installer",
                              value: `${app.fileKind?.toUpperCase() ?? "APP"} · ${formatSize(app.sizeMb)}`,
                            },
                          ]
                        : []),
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="flex items-center gap-2 text-[11px] text-muted">
                          <row.icon size={12} className="text-faint" />
                          {row.label}
                        </dt>
                        <dd className="truncate text-right text-[11px] font-semibold capitalize">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {app.native ? (
                    <div className="mt-4 rounded-2xl border border-line/60 bg-surface/60 p-3">
                      <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-brand-soft">
                        <MonitorDown size={12} /> Windows installer
                      </p>
                      <p className="mt-1 truncate text-[10px] text-muted">{app.fileName}</p>
                      <div className="mt-2.5 flex gap-2">
                        <button
                          onClick={() => downloadInstaller(app)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] font-semibold text-muted transition hover:border-brand/40 hover:text-ink"
                        >
                          <Download size={11} /> Download
                        </button>
                        <button
                          onClick={() => revealInstaller(app)}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-card px-2 py-1.5 text-[10px] font-semibold text-muted transition hover:border-brand/40 hover:text-ink"
                        >
                          <FolderOpen size={11} /> Find file
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-2xl bg-emerald-400/10 p-3">
                      <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-500">
                        <ShieldCheck size={12} /> Play Protect verified
                      </p>
                      <p className="mt-1 text-[10px] leading-relaxed text-muted">
                        Scanned for malware. No trackers detected in this build.
                      </p>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          )}

          {tab === "reviews" && <ReviewsPanel app={app} onSubmitted={reload} />}

          {tab === "whatsnew" && (
            <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
              <div className="panel p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-soft">
                      Version {app.version}
                    </p>
                    <h2 className="mt-1 text-[17px] font-semibold">What&apos;s new</h2>
                  </div>
                  <span className="rounded-full bg-raised px-3 py-1.5 text-[10.5px] text-muted">
                    {formatDate(app.updated)}
                  </span>
                </div>
                <p className="mt-3 text-[12.5px] leading-[1.8] text-muted">{app.whatsNew}</p>
                <div className="mt-5 space-y-2">
                  {app.highlights.map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-2xl border border-line/60 bg-surface/60 p-3"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-raised text-sm">
                        {item.emoji}
                      </span>
                      <div>
                        <p className="text-[11.5px] font-semibold">{item.title}</p>
                        <p className="mt-0.5 text-[10.5px] text-muted">{item.caption}</p>
                      </div>
                      <RefreshCw size={12} className="ml-auto mt-1 shrink-0 text-faint" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="panel p-5">
                  <h3 className="text-[13px] font-semibold">Release notes</h3>
                  <div className="mt-3 space-y-3 border-l border-line pl-3.5">
                    {[
                      { v: app.version, d: formatDate(app.updated), t: app.whatsNew },
                      { v: "Previous", d: "Oct 2026", t: "Performance improvements and stability fixes across the board." },
                      { v: "Older", d: "Sep 2026", t: "New onboarding flow, accessibility tuning, and bug fixes." },
                    ].map((note) => (
                      <div key={note.v} className="relative">
                        <span className="absolute -left-[18px] top-1.5 h-1.5 w-1.5 rounded-full bg-brand" />
                        <p className="text-[10px] uppercase tracking-wider text-faint">
                          v{note.v} · {note.d}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-muted">{note.t}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="panel p-5">
                  <h3 className="flex items-center gap-1.5 text-[13px] font-semibold">
                    <ShieldCheck size={14} className="text-emerald-500" /> Data safety
                  </h3>
                  <p className="mt-2 text-[11px] leading-relaxed text-muted">
                    No data shared with third parties. All activity stays on your device and is
                    encrypted in transit.
                  </p>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {!!app.similar?.length && (
        <section className="pt-2">
          <SectionHeading title="You might also like" eyebrow="Similar apps" />
          <Shelf>
            {app.similar.map((item) => (
              <AppCard key={item.slug} app={item} />
            ))}
          </Shelf>
        </section>
      )}

      <div className="fixed inset-x-3 bottom-[68px] z-30 lg:hidden">
        <div className="flex items-center gap-3 rounded-3xl border border-line/80 bg-card/90 p-2.5 pl-3 shadow-card backdrop-blur-2xl">
          <AppIcon app={app} size={40} radius="rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-semibold">{app.name}</p>
            <p className="text-[10px] text-muted">
              {app.native ? `Windows · ${formatSize(app.sizeMb)}` : `Free · ${formatSize(app.sizeMb)}`}
            </p>
          </div>
          <InstallButton app={app} variant="default" className="h-10 min-w-[104px] px-4" />
        </div>
      </div>
    </div>
  );
}

function ReviewsPanel({ app, onSubmitted }: { app: App; onSubmitted: () => void }) {
  const { notify } = useStore();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("You");
  const [busy, setBusy] = useState(false);
  const [helpful, setHelpful] = useState<Record<number, boolean>>({});

  const weights = useMemo(() => {
    const delta = app.rating - 4.4;
    const raw = [66 + delta * 40, 21 + delta * 10, 7 - delta * 9, 3, 3].map((n) =>
      Math.max(1, Math.round(n)),
    );
    const total = raw.reduce((sum, n) => sum + n, 0);
    return raw.map((n) => Math.round((n / total) * 100));
  }, [app.rating]);

  const submit = async () => {
    if (text.trim().length < 2) {
      notify({ title: "Write a little more", description: "Reviews need at least a few words.", icon: "✍️", tone: "error" });
      return;
    }
    setBusy(true);
    try {
      await api.addReview(app.slug, { author: author.trim() || "You", rating, text: text.trim() });
      setText("");
      setRating(5);
      notify({ title: "Review published", description: "Thanks for helping the community.", icon: "⭐", tone: "success" });
      onSubmitted();
    } catch {
      notify({ title: "Couldn't post review", description: "Is the API running?", tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <div className="panel p-5">
          <div className="flex items-end gap-3">
            <p className="font-display text-[46px] font-bold leading-none">
              {app.rating > 0 ? app.rating.toFixed(1) : "New"}
            </p>
            <div className="pb-1">
              <Stars rating={app.rating} size={15} />
              <p className="mt-1 text-[10.5px] text-muted">
                {app.ratingsCount > 0 ? `${formatCount(app.ratingsCount)} ratings` : "No ratings yet"}
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            {weights.map((percent, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-2.5 text-right text-[9.5px] tabular-nums text-faint">{5 - index}</span>
                <Star size={9} className="fill-amber-400 text-amber-400" />
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line/70">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.8, delay: index * 0.06 }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400"
                  />
                </div>
                <span className="w-7 text-right text-[9px] tabular-nums text-faint">{percent}%</span>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-line/60 pt-3 text-[10px] leading-relaxed text-faint">
            Ratings are from verified installs in this demo store.
          </p>
        </div>

        <div className="panel p-5">
          <h3 className="text-[13px] font-semibold">Rate this app</h3>
          <div className="mt-2.5 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                onMouseEnter={() => setHover(value)}
                onMouseLeave={() => setHover(0)}
                onClick={() => setRating(value)}
                aria-label={`${value} star${value > 1 ? "s" : ""}`}
                className="p-0.5 transition hover:scale-110"
              >
                <Star
                  size={26}
                  className={cn(
                    "transition",
                    value <= (hover || rating)
                      ? "fill-amber-400 text-amber-400"
                      : "fill-transparent text-line",
                  )}
                />
              </button>
            ))}
            <span className="ml-1.5 text-[11px] font-semibold text-muted">
              {["", "Poor", "Fair", "Good", "Great", "Loved it"][hover || rating]}
            </span>
          </div>
          <input
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="Your name"
            maxLength={40}
            className="mt-3 h-9 w-full rounded-xl border border-line bg-surface px-3 text-[11.5px] text-ink placeholder:text-faint focus:border-brand/50 focus:outline-none"
          />
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="What stood out to you?"
            rows={3}
            maxLength={1000}
            className="mt-2 w-full resize-none rounded-xl border border-line bg-surface px-3 py-2.5 text-[11.5px] leading-relaxed text-ink placeholder:text-faint focus:border-brand/50 focus:outline-none"
          />
          <button
            onClick={submit}
            disabled={busy}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-brand-soft py-2.5 text-[11.5px] font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {busy ? <RefreshCw size={13} className="animate-spin" /> : <Send size={13} />}
            {busy ? "Publishing…" : "Publish review"}
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {(app.reviews ?? []).map((review) => (
          <div key={review.id} className="panel p-4">
            <div className="flex items-start gap-3">
              <span
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
                style={{
                  background: `linear-gradient(140deg, ${app.colorFrom}, ${app.colorTo})`,
                }}
              >
                {review.avatar}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-[12px] font-semibold">{review.author}</p>
                  <span className="text-[9.5px] text-faint">· {review.date}</span>
                  <Stars rating={review.rating} size={10} className="ml-auto" />
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{review.text}</p>
                <button
                  onClick={() => setHelpful((current) => ({ ...current, [review.id]: !current[review.id] }))}
                  className={cn(
                    "mt-2.5 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9.5px] font-semibold transition",
                    helpful[review.id]
                      ? "border-brand/40 bg-brand/10 text-brand-soft"
                      : "border-line text-faint hover:text-ink",
                  )}
                >
                  <ThumbsUp size={10} /> Helpful · {review.helpful + (helpful[review.id] ? 1 : 0)}
                </button>
              </div>
            </div>
          </div>
        ))}
        {(app.reviews ?? []).length === 0 && (
          <div className="panel p-10 text-center text-[12px] text-muted">
            No reviews yet. Be the first to share your thoughts.
          </div>
        )}
      </div>
    </div>
  );
}
