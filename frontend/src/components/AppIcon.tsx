import { cn } from "../lib/utils";

interface AppIconProps {
  app: { name: string; icon: string; colorFrom: string; colorTo: string };
  size?: number;
  radius?: string;
  className?: string;
  glow?: boolean;
  variant?: "default" | "premium" | "flat";
}

export function AppIcon({
  app,
  size = 64,
  radius = "rounded-2xl",
  className,
  glow,
  variant = "default",
}: AppIconProps) {
  const isPremium = variant === "premium";

  return (
    <div
      className={cn(
        "relative shrink-0 select-none overflow-hidden",
        radius,
        className,
        isPremium && "ring-1 ring-white/20",
      )}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(145deg, ${app.colorFrom} 0%, ${app.colorTo} 100%)`,
        boxShadow: glow
          ? `0 0 0 1px ${app.colorFrom}40, 0 8px 24px -4px ${app.colorFrom}60, 0 16px 48px -12px ${app.colorFrom}40, inset 0 1px 0 rgba(255,255,255,.4), inset 0 -1px 0 rgba(0,0,0,.2)`
          : `0 1px 2px rgba(0,0,0,.08), 0 4px 12px -2px ${app.colorFrom}30, 0 8px 24px -8px ${app.colorFrom}20, inset 0 1px 0 rgba(255,255,255,.35), inset 0 -1px 0 rgba(0,0,0,.15)`,
      }}
      role="img"
      aria-label={`${app.name} icon`}
    >
      {/* Ambient glow layer */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background: `radial-gradient(120% 100% at 30% 0%, ${app.colorFrom}40 0%, transparent 60%)`,
        }}
      />

      {/* Top highlight reflection */}
      <div
        className="absolute inset-x-0 top-0 h-[45%]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.12) 40%, transparent 100%)",
          borderRadius: "inherit",
        }}
      />

      {/* Diagonal shine sweep */}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 40%, transparent 60%, rgba(255,255,255,0.08) 100%)",
        }}
      />

      {/* Subtle texture dots */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)",
          backgroundSize: "8px 8px",
        }}
      />

      {/* Bottom depth shadow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[40%]"
        style={{
          background:
            "linear-gradient(0deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.08) 50%, transparent 100%)",
        }}
      />

      {/* Icon emoji */}
      <span
        className="relative z-10 flex h-full w-full items-center justify-center leading-none"
        style={{
          fontSize: Math.round(size * 0.42),
          textShadow: `0 2px 4px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.15), 0 1px 0 rgba(255,255,255,0.2)`,
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.25))",
        }}
      >
        {app.icon}
      </span>

      {/* Inner border ring */}
      <div
        className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/20"
        style={{ pointerEvents: "none" }}
      />

      {/* Outer edge highlight */}
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          boxShadow: "inset 0 0 0 0.5px rgba(255,255,255,0.15)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}
