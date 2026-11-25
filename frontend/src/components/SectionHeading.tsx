import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export function SectionHeading({
  title,
  eyebrow,
  seeAllTo,
  right,
  className,
}: {
  title: string;
  eyebrow?: ReactNode;
  seeAllTo?: string;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-end justify-between gap-4", className)}>
      <div>
        {eyebrow && (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand">
            {eyebrow}
          </p>
        )}
        <h2 className="text-xl font-semibold sm:text-[22px]">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        {right}
        {seeAllTo && (
          <Link
            to={seeAllTo}
            className="group flex items-center gap-1 text-[12px] font-semibold text-muted transition hover:text-ink"
          >
            See all
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
