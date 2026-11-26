import { NavLink, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  Crown,
  Download,
  Heart,
  Home,
  LayoutGrid,
  LogIn,
  Sparkles,
  Gamepad2,
  UploadCloud,
  User,
} from "lucide-react";
import { useAsync } from "../lib/hooks";
import { api } from "../lib/api";
import { useStore } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { Logo } from "./Logo";
import { CategoryIcon } from "./CategoryIcon";
import { cn } from "../lib/utils";

const primary = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/category/games", label: "Games", icon: Gamepad2 },
  { to: "/search", label: "Browse all", icon: LayoutGrid },
  { to: "/publish", label: "Publish", icon: UploadCloud },
  { to: "/library", label: "My apps", icon: Download },
  { to: "/wishlist", label: "Wishlist", icon: Heart },
];

export function Sidebar() {
  const { data: categories } = useAsync(api.categories);
  const { notify, installed, revision } = useStore();
  const { user, isAuthenticated } = useAuth();
  const { data: library } = useAsync(api.library, [revision]);
  const installedCount =
    library?.length ?? Object.values(installed).filter(Boolean).length;

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col border-r border-line/70 bg-surface/60 backdrop-blur-2xl lg:flex">
      <div className="px-6 py-6">
        <Logo />
      </div>

      <nav className="flex-1 overflow-y-auto px-3.5 pb-4 scrollbar-thin">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-faint">Menu</p>
        <div className="space-y-1">
          {primary.map((item, index) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition",
                  isActive ? "text-ink" : "text-muted hover:text-ink",
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl border border-brand/25 bg-brand/10"
                    />
                  )}
                  <item.icon
                    size={17}
                    strokeWidth={1.9}
                    className={cn("relative z-10", isActive ? "text-brand-soft" : "text-faint group-hover:text-ink")}
                  />
                  <span className="relative z-10 flex-1">{item.label}</span>
                  {item.to === "/library" && installedCount > 0 && (
                    <span className="relative z-10 rounded-full bg-brand/20 px-2 py-0.5 text-[10px] font-bold text-brand-soft">
                      {installedCount}
                    </span>
                  )}
                  {index === 0 && isActive && (
                    <span className="relative z-10 h-1.5 w-1.5 rounded-full bg-brand-soft" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {isAuthenticated && (
          <>
            <div className="mb-2 mt-5 flex items-center justify-between px-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-faint">Account</p>
              <User size={11} className="text-faint" />
            </div>
            <div className="space-y-0.5">
              <Link
                to="/profile"
                className="group flex items-center gap-3 rounded-xl px-3 py-2 text-[12.5px] text-muted transition hover:bg-raised hover:text-ink"
              >
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-brand/10 text-brand-soft">
                  <User size={12} />
                </span>
                <span className="flex-1 truncate">Profile</span>
              </Link>
              {(user?.role === "developer" || user?.role === "admin") && (
                <Link
                  to="/developer"
                  className="group flex items-center gap-3 rounded-xl px-3 py-2 text-[12.5px] text-muted transition hover:bg-raised hover:text-ink"
                >
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-aqua/10 text-aqua">
                    <Code2 size={12} />
                  </span>
                  <span className="flex-1 truncate">Developer</span>
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  className="group flex items-center gap-3 rounded-xl px-3 py-2 text-[12.5px] text-muted transition hover:bg-raised hover:text-ink"
                >
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-amber-400/10 text-amber-500">
                    <Crown size={12} />
                  </span>
                  <span className="flex-1 truncate">Admin</span>
                </Link>
              )}
            </div>
          </>
        )}

        {!isAuthenticated && (
          <div className="mb-2 mt-5 px-3">
            <Link
              to="/login"
              className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-brand to-brand-soft px-3 py-2.5 text-[12.5px] font-semibold text-white shadow-glow transition hover:brightness-110"
            >
              <LogIn size={15} /> Sign in
            </Link>
          </div>
        )}

        <div className="mb-2 mt-7 flex items-center justify-between px-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-faint">Browse</p>
          <Sparkles size={11} className="text-faint" />
        </div>
        <div className="space-y-0.5">
          {categories?.map((category) => (
            <Link
              key={category.slug}
              to={`/category/${category.slug}`}
              className="group flex items-center gap-3 rounded-xl px-3 py-2 text-[12.5px] text-muted transition hover:bg-raised hover:text-ink"
            >
              <span
                className="grid h-6 w-6 place-items-center rounded-lg text-white/95 transition group-hover:scale-105"
                style={{ background: `linear-gradient(140deg, ${category.from}, ${category.to})` }}
              >
                <CategoryIcon name={category.icon} size={12} />
              </span>
              <span className="flex-1 truncate">{category.label}</span>
              <span className="text-[10px] tabular-nums text-faint opacity-0 transition group-hover:opacity-100">
                {category.count}
              </span>
            </Link>
          ))}
        </div>
      </nav>

      <div className="p-3.5">
        <Link
          to="/publish"
          className="mb-3.5 flex items-center gap-3 rounded-2xl border border-line/80 px-3.5 py-2.5 text-[12.5px] font-medium text-muted transition hover:border-brand/40 hover:text-ink"
        >
          <span className="grid h-7 w-7 place-items-center rounded-xl border border-line text-brand-soft">
            <UploadCloud size={14} />
          </span>
          Ship a Windows app
          <span className="ml-auto text-faint">→</span>
        </Link>
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand/90 via-brand-deep/90 to-[#1a1040] p-4 text-white shadow-glow">
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-aqua/40 blur-2xl" />
          <div className="absolute -bottom-10 -left-6 h-24 w-24 rounded-full bg-coral/30 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/20">
                <Sparkles size={13} />
              </span>
              <p className="text-[12.5px] font-bold">Nebula Pro</p>
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-white/75">
              Early access to drops, ad-free browsing, and a shiny badge.
            </p>
            <button
              onClick={() =>
                notify({
                  title: "Nebula Pro is coming soon",
                  description: "You're on the early-access list. 🌌",
                  icon: "✨",
                  tone: "info",
                })
              }
              className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[11.5px] font-bold text-slate-900 transition hover:shadow-lg active:scale-[0.98]"
            >
              Join the waitlist
              <ArrowUpRight size={13} />
            </button>
          </div>
        </div>
        <p className="mt-3 px-2 text-[9.5px] leading-relaxed text-faint">
          Nebula is a design demo. Catalog apps are fictional — yours are real.
        </p>
      </div>
    </aside>
  );
}
