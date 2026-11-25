import { Star } from "lucide-react";
import { cn } from "../lib/utils";

export function Stars({
  rating,
  size = 13,
  className,
  showEmpty = true,
}: {
  rating: number;
  size?: number;
  className?: string;
  showEmpty?: boolean;
}) {
  const row = (color: string) => (
    <div className={cn("flex items-center gap-0.5", color)}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star key={index} size={size} className="fill-current" strokeWidth={0} />
      ))}
    </div>
  );

  return (
    <div className={cn("relative inline-flex leading-none", className)} aria-label={`${rating} out of 5`}>
      {showEmpty ? <div className="opacity-20">{row("text-ink")}</div> : <div className="invisible">{row("text-ink")}</div>}
      <div
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${Math.max(0, Math.min(1, rating / 5)) * 100}%` }}
      >
        {row("text-amber-400")}
      </div>
    </div>
  );
}
