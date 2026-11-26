type AppMarkProps = {
  className?: string;
  title?: string;
};

/**
 * Nebula's brand mark: a glossy planet orbiting inside a squircle tile.
 * Inline SVG so it stays crisp at any size (favicon, topbar, splash).
 */
export function AppMark({ className = "h-9 w-9", title = "Nebula Store" }: AppMarkProps) {
  return (
    <svg viewBox="0 0 512 512" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id="nm-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0D1F17" />
          <stop offset="0.52" stopColor="#08120E" />
          <stop offset="1" stopColor="#040A07" />
        </linearGradient>
        <radialGradient id="nm-violet" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#10B981" stopOpacity="0.8" />
          <stop offset="0.55" stopColor="#059669" stopOpacity="0.25" />
          <stop offset="1" stopColor="#059669" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nm-cyan" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#34D399" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#0D9488" stopOpacity="0.14" />
          <stop offset="1" stopColor="#0D9488" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nm-pink" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#34D399" stopOpacity="0.5" />
          <stop offset="0.65" stopColor="#059669" stopOpacity="0.12" />
          <stop offset="1" stopColor="#059669" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nm-planet" cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#D1FAE5" />
          <stop offset="0.3" stopColor="#6EE7B7" />
          <stop offset="0.66" stopColor="#10B981" />
          <stop offset="1" stopColor="#064E3B" />
        </radialGradient>
        <linearGradient id="nm-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D1FAE5" />
          <stop offset="0.34" stopColor="#34D399" />
          <stop offset="0.63" stopColor="#34D399" />
          <stop offset="0.86" stopColor="#34D399" />
          <stop offset="1" stopColor="#064E3B" />
        </linearGradient>
        <radialGradient id="nm-specular" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nm-gloss" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="nm-rim" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="1" stopColor="#34D399" stopOpacity="0.35" />
        </linearGradient>
        <filter id="nm-soft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id="nm-tiny" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <clipPath id="nm-tile-clip">
          <rect width="512" height="512" rx="112" />
        </clipPath>
        <clipPath id="nm-front">
          <rect x="0" y="258" width="512" height="254" />
        </clipPath>
        <clipPath id="nm-planet-clip">
          <circle cx="256" cy="256" r="103" />
        </clipPath>
      </defs>

      <g clipPath="url(#nm-tile-clip)">
        <rect width="512" height="512" fill="url(#nm-tile)" />
        <circle cx="150" cy="104" r="250" fill="url(#nm-violet)" />
        <circle cx="430" cy="430" r="235" fill="url(#nm-cyan)" />
        <circle cx="452" cy="96" r="190" fill="url(#nm-pink)" />
        <g fill="#FFFFFF">
          <circle cx="92" cy="196" r="2.6" opacity="0.75" />
          <circle cx="140" cy="330" r="1.8" opacity="0.5" />
          <circle cx="72" cy="402" r="2.2" opacity="0.35" />
          <circle cx="404" cy="168" r="2.4" opacity="0.7" />
          <circle cx="438" cy="322" r="1.7" opacity="0.45" />
          <circle cx="356" cy="86" r="1.9" opacity="0.55" />
          <circle cx="188" cy="86" r="2" opacity="0.6" />
          <circle cx="356" cy="438" r="2.1" opacity="0.4" />
        </g>
        <rect width="512" height="512" fill="url(#nm-gloss)" />
        <path d="M-40 300 L300 -40 L392 -40 L-40 392 Z" fill="#FFFFFF" opacity="0.035" />
      </g>

      <g transform="rotate(-20 256 258)">
        <ellipse cx="256" cy="258" rx="188" ry="62" fill="none" stroke="url(#nm-ring)" strokeWidth="15" opacity="0.5" filter="url(#nm-soft)" />
        <ellipse cx="256" cy="258" rx="188" ry="62" fill="none" stroke="url(#nm-ring)" strokeWidth="13" />
      </g>

      <circle cx="256" cy="256" r="104" fill="url(#nm-planet)" />
      <g clipPath="url(#nm-planet-clip)">
        <ellipse cx="256" cy="196" rx="150" ry="24" fill="#FFFFFF" opacity="0.05" transform="rotate(-14 256 196)" />
        <ellipse cx="256" cy="302" rx="165" ry="36" fill="#FFFFFF" opacity="0.055" transform="rotate(-14 256 302)" />
        <ellipse cx="256" cy="362" rx="180" ry="54" fill="#0B0620" opacity="0.3" transform="rotate(-14 256 362)" />
      </g>
      <circle cx="256" cy="256" r="104" fill="none" stroke="url(#nm-rim)" strokeWidth="2.5" />
      <ellipse cx="222" cy="218" rx="52" ry="38" fill="url(#nm-specular)" transform="rotate(-28 222 218)" />

      <g transform="rotate(-20 256 258)">
        <g clipPath="url(#nm-front)">
          <ellipse cx="256" cy="258" rx="188" ry="62" fill="none" stroke="url(#nm-ring)" strokeWidth="13" />
        </g>
      </g>

      <circle cx="404" cy="318" r="12" fill="#D1FAE5" filter="url(#nm-tiny)" opacity="0.85" />
      <circle cx="404" cy="318" r="7" fill="#FFFFFF" />

      <g fill="#FFFFFF">
        <path d="M118 120 l5 14 14 5 -14 5 -5 14 -5 -14 -14 -5 14 -5 Z" opacity="0.85" />
        <circle cx="158" cy="166" r="3.2" opacity="0.7" />
        <circle cx="96" cy="150" r="2" opacity="0.45" />
      </g>

      <rect x="2" y="2" width="508" height="508" rx="110" fill="none" stroke="#FFFFFF" strokeOpacity="0.10" strokeWidth="2.5" />
    </svg>
  );
}
