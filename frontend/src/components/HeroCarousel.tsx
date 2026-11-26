import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { App } from "../lib/types";
import { AppIcon } from "./AppIcon";
import { InstallButton } from "./InstallButton";
import { formatCompact, formatDownloads } from "../lib/utils";

export function HeroCarousel({ apps }: { apps: App[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (paused || apps.length < 2) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((current) => (current + 1) % apps.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [paused, apps.length]);

  if (!apps.length) return null;
  const app = apps[index];

  const go = (next: number) => {
    setDirection(next > index ? 1 : -1);
    setIndex((next + apps.length) % apps.length);
  };

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative isolate overflow-hidden rounded-[30px] border border-line/80 dark:border-white/10 dark:shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)] sm:rounded-[36px]"
      aria-label="Featured apps"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={app.slug}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
          style={{ background: `linear-gradient(118deg, ${app.colorFrom} 0%, ${app.colorTo} 100%)` }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(0,0,0,0.04),rgba(0,0,0,0.18))] dark:bg-[radial-gradient(120%_120%_at_0%_0%,rgba(0,0,0,0.12),rgba(0,0,0,0.55))]" />
      <div
        className="absolute inset-0 opacity-[0.08] dark:opacity-[0.13]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
          backgroundSize: "54px 54px",
          maskImage: "radial-gradient(80% 80% at 70% 20%, black, transparent)",
          WebkitMaskImage: "radial-gradient(80% 80% at 70% 20%, black, transparent)",
        }}
      />

      <div className="relative grid min-h-[410px] grid-cols-1 items-center gap-4 px-6 py-8 sm:min-h-[420px] sm:px-10 sm:py-10 lg:grid-cols-[1.15fr_0.85fr] lg:px-12">
        <div className="absolute right-5 top-5 z-10 lg:hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={app.slug}
              initial={{ opacity: 0, scale: 0.7, rotate: -10 }}
              animate={{ opacity: 1, scale: 1, rotate: 6 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
            >
              <AppIcon app={app} size={58} radius="rounded-[18px]" glow />
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={app.slug}
            custom={direction}
            initial={{ opacity: 0, x: 26 * direction }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 * direction }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-xl text-ink dark:text-white"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-ink/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur-md dark:border-white/25 dark:bg-white/15">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" />
                Featured
              </span>
              {app.editorsChoice && (
                <span className="rounded-full border border-ink/10 bg-ink/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/90 backdrop-blur-md dark:border-white/20 dark:bg-black/20 dark:text-white/90">
                  Editors&apos; choice
                </span>
              )}
            </div>

            <h1 className="mt-5 text-balance font-display text-[38px] font-bold leading-[0.98] tracking-tight drop-shadow-sm sm:text-[52px]">
              {app.name}
            </h1>
            <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-ink/90 dark:text-white/85 sm:text-[15px]">
              {app.tagline}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] font-medium text-ink/90 dark:text-white/85">
              <span className="flex items-center gap-1.5 rounded-lg bg-ink/10 px-2.5 py-1 backdrop-blur dark:bg-black/20">
                <Star size={13} className="fill-amber-300 text-amber-300" />
                {app.rating.toFixed(1)}
                <span className="text-ink/50 dark:text-white/50">({formatCompact(app.ratingsCount)})</span>
              </span>
              <span>{formatDownloads(app.downloads)} downloads</span>
              <span className="text-ink/40 dark:text-white/40">•</span>
              <span>{app.ageRating}</span>
              <span className="text-ink/40 dark:text-white/40">•</span>
              <span>{app.sizeMb} MB</span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <InstallButton app={app} variant="hero" />
              <Link
                to={`/app/${app.slug}`}
                className="group inline-flex h-12 items-center gap-2 rounded-2xl border border-ink/10 bg-ink/5 px-6 text-[13px] font-semibold text-ink backdrop-blur-md transition hover:bg-ink/10 dark:border-white/30 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
              >
                Details
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="relative hidden h-full min-h-[300px] items-center justify-center lg:flex">
          <div className="absolute h-[320px] w-[320px] rounded-full border border-ink/10 dark:border-white/20" />
          <div className="absolute h-[230px] w-[230px] rounded-full border border-ink/10 bg-ink/5 backdrop-blur-sm dark:border-white/15 dark:bg-white/5" />
          <div className="absolute h-[140px] w-[140px] animate-pulseRing rounded-full border border-ink/10 dark:border-white/30" />

          <AnimatePresence mode="wait">
            <motion.div
              key={app.slug}
              initial={{ opacity: 0, scale: 0.82, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.85, rotate: 6 }}
              transition={{ type: "spring", stiffness: 140, damping: 16 }}
              className="relative z-10"
            >
              <div className="animate-float rounded-[58px] border border-ink/10 bg-ink/5 p-3 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.1)] backdrop-blur-sm dark:border-white/25 dark:bg-white/10 dark:shadow-[0_30px_70px_-20px_rgba(0,0,0,0.6)]">
                <AppIcon app={app} size={168} radius="rounded-[44px]" glow />
              </div>
            </motion.div>
          </AnimatePresence>

          <motion.div
            key={`${app.slug}-rating`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="absolute -right-2 top-8 rounded-2xl border border-ink/10 bg-ink/10 px-3.5 py-2.5 backdrop-blur-xl dark:border-white/25 dark:bg-black/25"
          >
            <p className="flex items-center gap-1.5 text-sm font-bold text-ink dark:text-white">
              {app.rating.toFixed(1)} <Star size={12} className="fill-amber-300 text-amber-300" />
            </p>
            <p className="mt-0.5 text-[10px] text-ink/70 dark:text-white/70">{formatCompact(app.ratingsCount)} ratings</p>
          </motion.div>

          <motion.div
            key={`${app.slug}-cat`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="absolute bottom-10 left-0 rounded-2xl border border-ink/10 bg-ink/10 px-3.5 py-2.5 backdrop-blur-xl dark:border-white/25 dark:bg-black/25"
          >
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/60 dark:text-white/60">
              {app.category}
            </p>
            <p className="mt-0.5 text-[11.5px] font-semibold text-ink dark:text-white">{app.developer}</p>
          </motion.div>
        </div>
      </div>

      <div className="relative z-20 flex items-center justify-between gap-4 px-6 pb-6 sm:px-10 lg:px-12">
        <div className="flex items-center gap-2">
          {apps.map((item, dot) => (
            <button
              key={item.slug}
              onClick={() => go(dot)}
              aria-label={`Show ${item.name}`}
              className="group/dot py-2"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-500 ${
                  dot === index ? "w-7 bg-ink" : "w-1.5 bg-ink/40 group-hover/dot:bg-ink/70"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-[10px] font-medium tabular-nums text-ink/60 dark:text-white/60">
            {String(index + 1).padStart(2, "0")} / {String(apps.length).padStart(2, "0")}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => go(index - 1)}
            aria-label="Previous featured app"
            className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-ink/5 text-ink backdrop-blur transition hover:bg-ink/10 dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/25"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Next featured app"
            className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-ink/5 text-ink backdrop-blur transition hover:bg-ink/10 dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:bg-white/25"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {!paused && (
        <motion.div
          key={`progress-${index}-${app.slug}`}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 7, ease: "linear" }}
          className="absolute bottom-0 left-0 z-20 h-[2px] bg-ink/50 dark:bg-white/70"
        />
      )}
    </section>
  );
}
