import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function BrandButton({
  to,
  children,
  variant = "solid",
}: {
  to: string;
  children: ReactNode;
  variant?: "solid" | "ghost";
}) {
  return (
    <Link
      to={to}
      className={
        variant === "solid"
          ? "inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-soft px-6 text-[12.5px] font-semibold text-white shadow-glow transition hover:brightness-110 active:scale-[0.98]"
          : "inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-card px-6 text-[12.5px] font-semibold text-ink transition hover:border-brand/40 hover:bg-raised active:scale-[0.98]"
      }
    >
      {children}
    </Link>
  );
}
