import { Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { App } from "../lib/types";
import { AppIcon } from "./AppIcon";
import { InstallButton } from "./InstallButton";
import { formatDownloads } from "../lib/utils";

export function TopChartRow({ app, rank }: { app: App; rank: number }) {
  return (
    <Link
      to={`/app/${app.slug}`}
      className="group flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition hover:bg-raised"
    >
      <span className="w-5 shrink-0 text-center font-display text-base font-bold text-faint">
        {rank}
      </span>
      <AppIcon app={app} size={48} radius="rounded-[15px]" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{app.name}</p>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
          <Star size={10} className="fill-amber-400 text-amber-400" />
          {app.rating.toFixed(1)}
          <span className="text-faint">·</span>
          <span className="truncate">{formatDownloads(app.downloads)} downloads</span>
        </div>
      </div>
      <InstallButton app={app} variant="compact" />
    </Link>
  );
}
