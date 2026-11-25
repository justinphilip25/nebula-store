import { Link } from "react-router-dom";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="Nebula Store home">
      <span className="relative grid h-9 w-9 place-items-center">
        <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-brand via-aqua to-coral opacity-90 blur-[6px] transition group-hover:opacity-100" />
        <svg viewBox="0 0 64 64" className="relative h-9 w-9">
          <rect width="64" height="64" rx="18" fill="#0B0D16" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="url(#logo-g)" strokeWidth="4.5" />
          <circle cx="32" cy="17" r="5.5" fill="url(#logo-g)" />
          <circle cx="32" cy="32" r="3" fill="#fff" opacity="0.92" />
          <defs>
            <linearGradient id="logo-g" x1="8" y1="8" x2="56" y2="56">
              <stop stopColor="#7C5CFF" />
              <stop offset="0.55" stopColor="#22D3EE" />
              <stop offset="1" stopColor="#FF5C8A" />
            </linearGradient>
          </defs>
        </svg>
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
