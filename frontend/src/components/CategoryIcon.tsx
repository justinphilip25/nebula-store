import {
  Camera,
  Clapperboard,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  MessagesSquare,
  Music2,
  Sparkles,
  Wallet,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  Gamepad2,
  MessagesSquare,
  Zap,
  Camera,
  Music2,
  Wallet,
  HeartPulse,
  GraduationCap,
  Clapperboard,
  Wrench,
};

export function CategoryIcon({
  name,
  size = 18,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const Icon = map[name] ?? Sparkles;
  return <Icon size={size} className={className} strokeWidth={1.9} />;
}
