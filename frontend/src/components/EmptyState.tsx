import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-4xl border border-dashed border-line bg-surface/60 px-6 py-16 text-center",
        className,
      )}
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />
      <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-3xl border border-line bg-card text-brand shadow-card">
        {icon}
      </div>
      <h3 className="relative mt-5 text-lg font-semibold">{title}</h3>
      <p className="relative mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>
      {action && <div className="relative mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
