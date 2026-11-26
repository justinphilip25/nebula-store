import { AnimatePresence, motion } from "framer-motion";
import { Download, Loader2, Play } from "lucide-react";import type { MouseEvent } from "react";
import type { App } from "../lib/types";
import { useStore } from "../context/StoreContext";
import { cn } from "../lib/utils";

type Variant = "compact" | "default" | "large" | "hero";

export function InstallButton({
  app,
  variant = "default",
  className,
}: {
  app: App;
  variant?: Variant;
  className?: string;
}) {
  const { getInstall, startInstall, openApp } = useStore();
  const state = getInstall(app);
  const installing = state.status === "installing";
  const installed = state.status === "installed";
  const native = app.native;

  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (installing) return;
    if (installed) {
      openApp(app);
      return;
    }
    startInstall(app);
  };

  const base =
    "relative isolate inline-flex items-center justify-center gap-2 overflow-hidden font-semibold transition-colors duration-200 active:scale-[0.97] disabled:opacity-60";

  if (variant === "compact") {
    return (
      <motion.button
        layout
        onClick={handleClick}
        className={cn(
          base,
          "h-8 min-w-[62px] rounded-full px-3.5 text-[11px] tracking-wide",
          installed
            ? "border border-line bg-raised text-ink hover:border-brand/50"
            : "bg-ink text-bg hover:opacity-90",
          className,
        )}
        aria-label={
          installed
            ? `${native ? "Run" : "Open"} ${app.name}`
            : `${native ? "Download" : "Install"} ${app.name}`
        }
      >
        {installing ? (
          <>
            <span
              className="absolute inset-y-0 left-0 bg-brand/25"
              style={{ width: `${state.progress}%` }}
            />
            <span className="relative tabular-nums">{Math.round(state.progress)}%</span>
          </>
        ) : installed ? (
          <span className="flex items-center gap-1">
            <Play size={10} strokeWidth={2.5} /> {native ? "RUN" : "OPEN"}
          </span>
        ) : (
          "GET"
        )}
      </motion.button>
    );
  }

  const hero = variant === "hero";

  return (
    <motion.button
      layout
      onClick={handleClick}
      className={cn(
        base,
        hero
          ? "h-12 rounded-2xl bg-white px-7 text-sm text-slate-900 shadow-[0_16px_30px_-12px_rgba(0,0,0,0.6)] hover:bg-white/95"
          : "rounded-2xl",
        !hero && variant === "large" && "h-14 min-w-[180px] px-8 text-sm",
        !hero && variant === "default" && "h-11 min-w-[132px] px-6 text-[13px]",
        !hero && installed && "border border-line bg-raised text-ink hover:border-brand/50",
        !hero && !installed && "bg-gradient-to-r from-[#34D399] via-brand to-[#059669] text-white shadow-glow hover:brightness-110",
        className,
      )}
      aria-label={
        installed
          ? `${native ? "Run" : "Open"} ${app.name}`
          : `${native ? "Download" : "Install"} ${app.name}`
      }
    >
      {installing && !hero && (
        <span
          className="absolute inset-y-0 left-0 bg-white/20 transition-[width] duration-150"
          style={{ width: `${state.progress}%` }}
        />
      )}
      <AnimatePresence mode="wait" initial={false}>
        {installing ? (
          <motion.span
            key="installing"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="relative flex items-center gap-2.5"
          >
            <Loader2 size={16} className="animate-spin" />
            <span className="tabular-nums">
              {native ? "Downloading" : "Installing"} {Math.round(state.progress)}%
            </span>
          </motion.span>
        ) : installed ? (
          <motion.span
            key="open"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2"
          >
            <Play size={14} className="fill-current" />
            {native ? "Run" : "Open"}
          </motion.span>
        ) : (
          <motion.span
            key="install"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-center gap-2"
          >
            <Download size={15} strokeWidth={2.5} />
            {native ? (hero ? "Download for Windows" : "Download") : hero ? "Install now" : "Install"}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
