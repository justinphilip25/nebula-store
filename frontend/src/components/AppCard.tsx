import { Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { App } from "../lib/types";
import { AppIcon } from "./AppIcon";
import { InstallButton } from "./InstallButton";
import { formatDownloads } from "../lib/utils";
import { cn } from "../lib/utils";

export function AppCard({ app, rank, fluid }: { app: App; rank?: number; fluid?: boolean }) {
  return (
    <Link
      to={`/app/${app.slug}`}
      className={cn(
        "group relative block outline-none",
        fluid ? "w-full" : "w-[164px] shrink-0 sm:w-[178px]",
      )}
    >
      <div className="relative overflow-hidden rounded-[26px] border border-line/80 bg-card p-3.5 transition duration-300 group-hover:-translate-y-1.5 group-hover:border-brand/30 group-hover:shadow-card">
        <div
          className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition duration-500 group-hover:opacity-40"
          style={{ background: app.colorFrom }}
        />
        <div className="relative flex items-start justify-between">
          <AppIcon app={app} size={68} radius="rounded-[20px]" glow />
          {rank !== undefined ? (
            <span className="font-display text-[26px] font-bold leading-none text-faint/50">
              {String(rank).padStart(2, "0")}
            </span>
          ) : (
            app.editorsChoice && (
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-500">
                Choice
              </span>
            )
          )}
        </div>
        <h3 className="mt-3 truncate text-[13.5px] font-semibold tracking-tight">{app.name}</h3>
        <p className="truncate text-[11px] text-muted">{app.developer}</p>
        <div className="mt-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1 text-[11px] font-medium text-muted">
            <Star size={11} className="fill-amber-400 text-amber-400" />
            {app.rating.toFixed(1)}
            <span className="text-faint">·</span>
            <span className="text-[10px] text-faint">{formatDownloads(app.downloads)}</span>
          </span>
          <InstallButton app={app} variant="compact" />
        </div>
      </div>
    </Link>
  );
}
