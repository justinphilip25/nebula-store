import { Link } from "react-router-dom";
import type { Category } from "../lib/types";
import { CategoryIcon } from "./CategoryIcon";

export function CategoryChip({ category, active }: { category: Category; active?: boolean }) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group flex items-center gap-3 rounded-2xl border border-line/80 bg-card px-3.5 py-3 transition hover:-translate-y-0.5 hover:border-white/20 hover:shadow-card"
      style={active ? { borderColor: `${category.from}66` } : undefined}
    >
      <span
        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white shadow-tile"
        style={{ background: `linear-gradient(140deg, ${category.from}, ${category.to})` }}
      >
        <CategoryIcon name={category.icon} size={16} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[12.5px] font-semibold">{category.label}</span>
        <span className="block text-[10.5px] text-muted">{category.count} apps</span>
      </span>
    </Link>
  );
}
