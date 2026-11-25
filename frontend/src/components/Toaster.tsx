import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { cn } from "../lib/utils";

export function Toaster() {
  const { toasts, dismissToast } = useStore();

  return (
    <div className="pointer-events-none fixed bottom-24 right-4 z-[90] flex w-[min(92vw,360px)] flex-col gap-2.5 lg:bottom-6 lg:right-6">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="pointer-events-auto relative overflow-hidden rounded-2xl border border-line/80 bg-card/95 p-3.5 pr-10 shadow-card backdrop-blur-2xl"
          >
            <div
              className={cn(
                "absolute inset-x-0 top-0 h-0.5",
                toast.tone === "error"
                  ? "bg-red-500"
                  : toast.tone === "success"
                    ? "bg-gradient-to-r from-emerald-400 to-aqua"
                    : "bg-gradient-to-r from-brand to-aqua",
              )}
            />
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-raised text-xl">
                {toast.icon ?? "✨"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 truncate text-[11.5px] text-muted">{toast.description}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="absolute right-2.5 top-2.5 rounded-lg p-1 text-faint transition hover:bg-raised hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
            <motion.span
              initial={{ width: "100%" }}
              animate={{ width: 0 }}
              transition={{ duration: 4.2, ease: "linear" }}
              className="absolute bottom-0 left-0 h-0.5 bg-ink/10"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
