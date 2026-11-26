import { Link } from "react-router-dom";
import { AppMark } from "./AppMark";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Nebula Store home">
      <span className="relative grid h-9 w-9 place-items-center">
        <span className="absolute inset-0 rounded-[11px] bg-gradient-to-br from-brand via-aqua to-coral opacity-40 blur-[7px] transition group-hover:opacity-70" />
        <AppMark className="relative h-9 w-9 drop-shadow-[0_6px_14px_rgba(124,92,255,0.28)]" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[19px] font-bold tracking-tight">Nebula</span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-muted">
            App Store
          </span>
        </span>
      )}
    </Link>
  );
}
