import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { MobileNav } from "./MobileNav";
import { Toaster } from "./Toaster";
import { ScrollToTop } from "./ScrollToTop";

export function Layout() {
  const location = useLocation();

  return (
    <div className="relative min-h-screen">
      <div className="aurora" aria-hidden>
        <span />
        <span />
        <span />
      </div>

      <Sidebar />

      <div className="relative lg:pl-[272px]">
        <Topbar />
        <main className="relative z-10 mx-auto w-full max-w-[1500px] px-4 pb-28 pt-5 sm:px-6 lg:px-9 lg:pb-14">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>

          <footer className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-line/60 pt-6 text-[10.5px] text-faint sm:flex-row">
            <p className="flex items-center gap-1.5">
              <Sparkles size={11} className="text-brand-soft" />
              Nebula Store — a fictional marketplace, crafted for discovery.
            </p>
            <p className="flex items-center gap-1.5">
              Built with React, Vite &amp; FastAPI
              <Heart size={10} className="fill-coral/60 text-coral/60" />
            </p>
          </footer>
        </main>
      </div>

      <MobileNav />
      <Toaster />
      <ScrollToTop />
    </div>
  );
}
