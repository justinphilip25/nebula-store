import { NavLink } from "react-router-dom";
import { Download, Gamepad2, Home, Search, UploadCloud } from "lucide-react";
import { cn } from "../lib/utils";

const items = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/category/games", label: "Games", icon: Gamepad2 },
  { to: "/search", label: "Search", icon: Search },
  { to: "/publish", label: "Publish", icon: UploadCloud },
  { to: "/library", label: "My apps", icon: Download },
];

export function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-bg/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden">
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[9.5px] font-semibold transition",
                isActive ? "text-ink" : "text-faint",
              )
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={cn(
                    "grid h-8 w-11 place-items-center rounded-full transition",
                    isActive && "bg-brand/15 text-brand-soft",
                  )}
                >
                  <item.icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                </span>
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -top-px mx-auto h-0.5 w-8 rounded-full bg-gradient-to-r from-brand to-aqua" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
