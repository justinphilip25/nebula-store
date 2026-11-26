export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function formatCompact(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(value);
}

export function formatDownloads(value: number): string {
  if (value >= 1_000_000_000) return `${Math.floor(value / 100_000_000) / 10}B+`;
  if (value >= 1_000_000) return `${Math.floor(value / 1_000_000)}M+`;
  if (value >= 1_000) return `${Math.floor(value / 1_000)}K+`;
  return `${value}+`;
}

export function formatSize(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb} MB`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ratingLabel(rating: number): string {
  if (rating >= 4.7) return "Exceptional";
  if (rating >= 4.4) return "Excellent";
  if (rating >= 4) return "Great";
  if (rating >= 3.5) return "Good";
  return "Mixed";
}

export const categoryTheme: Record<string, { from: string; to: string }> = {
  games: { from: "#34D399", to: "#10B981" },
  social: { from: "#22D3EE", to: "#3B82F6" },
  productivity: { from: "#FBBF24", to: "#F97316" },
  photography: { from: "#F472B6", to: "#8B5CF6" },
  music: { from: "#34D399", to: "#0EA5E9" },
  finance: { from: "#4ADE80", to: "#059669" },
  health: { from: "#FB7185", to: "#F43F5E" },
  education: { from: "#818CF8", to: "#6366F1" },
  entertainment: { from: "#F59E0B", to: "#EF4444" },
  tools: { from: "#94A3B8", to: "#475569" },
};
