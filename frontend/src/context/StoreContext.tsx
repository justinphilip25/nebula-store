import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { api } from "../lib/api";
import type { App } from "../lib/types";

type Theme = "dark" | "light";
type InstallStatus = "idle" | "installing" | "installed";

export interface InstallProgress {
  status: InstallStatus;
  progress: number;
}

export interface Toast {
  id: number;
  title: string;
  description?: string;
  icon?: string;
  tone?: "success" | "info" | "error";
}

interface StoreValue {
  theme: Theme;
  toggleTheme: () => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  installed: Record<string, boolean>;
  wishlist: Record<string, boolean>;
  installs: Record<string, InstallProgress>;
  revision: number;
  syncApps: (apps: App[]) => void;
  startInstall: (app: App) => void;
  uninstall: (app: App) => void;
  toggleWishlist: (app: App) => void;
  openApp: (app: App) => void;
  downloadInstaller: (app: App) => void;
  revealInstaller: (app: App) => void;
  refresh: () => void;
  isInstalled: (app: App) => boolean;
  isWishlisted: (app: App) => boolean;
  getInstall: (app: App) => InstallProgress;
  notify: (toast: Omit<Toast, "id">) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

let toastId = 0;

function triggerBrowserDownload(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("nebula-theme");
    return saved === "light" ? "light" : "dark";
  });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [installed, setInstalled] = useState<Record<string, boolean>>({});
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [installs, setInstalls] = useState<Record<string, InstallProgress>>({});
  const [revision, setRevision] = useState(0);
  const timers = useRef<Record<string, number>>({});

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("nebula-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#08090f" : "#f5f6fb");
  }, [theme]);

  useEffect(() => {
    return () => {
      Object.values(timers.current).forEach((timer) => window.clearInterval(timer));
    };
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<Toast, "id">) => {
      const id = ++toastId;
      setToasts((current) => [...current.slice(-2), { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const syncApps = useCallback((apps: App[]) => {
    if (!apps.length) return;
    setInstalled((current) => {
      const next = { ...current };
      let changed = false;
      for (const app of apps) {
        if (next[app.slug] !== app.installed) {
          next[app.slug] = app.installed;
          changed = true;
        }
      }
      return changed ? next : current;
    });
    setWishlist((current) => {
      const next = { ...current };
      let changed = false;
      for (const app of apps) {
        if (next[app.slug] !== app.wishlist) {
          next[app.slug] = app.wishlist;
          changed = true;
        }
      }
      return changed ? next : current;
    });
  }, []);

  const startInstall = useCallback(
    (app: App) => {
      if (installed[app.slug] || installs[app.slug]?.status === "installing") return;
      setInstalls((current) => ({
        ...current,
        [app.slug]: { status: "installing", progress: 2 },
      }));

      let progress = 2;
      const timer = window.setInterval(() => {
        progress = Math.min(100, progress + Math.random() * 11 + 4);
        setInstalls((current) => ({
          ...current,
          [app.slug]: { status: "installing", progress },
        }));
        if (progress >= 100) {
          window.clearInterval(timer);
          delete timers.current[app.slug];
          if (app.native) {
            triggerBrowserDownload(api.downloadUrl(app.slug));
          }
          void api
            .install(app.slug, true)
            .then((result) => {
              setInstalled((current) => ({ ...current, [app.slug]: result.installed }));
              setInstalls((current) => ({
                ...current,
                [app.slug]: { status: "installed", progress: 100 },
              }));
              setRevision((n) => n + 1);
              pushToast(
                app.native
                  ? {
                      title: `${app.name} is downloading`,
                      description: `Saving ${app.fileName ?? "the installer"} to your Downloads folder.`,
                      icon: "🪟",
                      tone: "success",
                    }
                  : {
                      title: `${app.name} installed`,
                      description: "Find it in My apps. Ready when you are.",
                      icon: app.icon,
                      tone: "success",
                    },
              );
            })
            .catch(() => {
              setInstalls((current) => ({
                ...current,
                [app.slug]: { status: "idle", progress: 0 },
              }));
              pushToast({
                title: "Install failed",
                description: "Check that the Nebula API is running.",
                tone: "error",
              });
            });
        }
      }, 140);
      timers.current[app.slug] = timer;
    },
    [installed, installs, pushToast],
  );

  const uninstall = useCallback(
    (app: App) => {
      void api
        .install(app.slug, false)
        .then(() => {
          setInstalled((current) => ({ ...current, [app.slug]: false }));
          setInstalls((current) => {
            const next = { ...current };
            delete next[app.slug];
            return next;
          });
          setRevision((n) => n + 1);
          pushToast({
            title: `${app.name} removed`,
            description: "Uninstalled. Your data stays in the cloud.",
            icon: "🗑️",
            tone: "info",
          });
        })
        .catch(() =>
          pushToast({ title: "Could not uninstall", description: "Try again in a moment.", tone: "error" }),
        );
    },
    [pushToast],
  );

  const toggleWishlist = useCallback(
    (app: App) => {
      const next = !(wishlist[app.slug] ?? app.wishlist);
      setWishlist((current) => ({ ...current, [app.slug]: next }));
      setRevision((n) => n + 1);
      pushToast({
        title: next ? "Added to wishlist" : "Removed from wishlist",
        description: next ? `${app.name} will be waiting for you.` : app.name,
        icon: next ? "💜" : "🤍",
        tone: "info",
      });
      void api.toggleWishlist(app.slug).catch(() => {
        setWishlist((current) => ({ ...current, [app.slug]: !next }));
      });
    },
    [pushToast, wishlist],
  );

  const isInstalled = useCallback(
    (app: App) => installed[app.slug] ?? app.installed,
    [installed],
  );

  const refresh = useCallback(() => setRevision((n) => n + 1), []);

  const downloadInstaller = useCallback(
    (app: App) => {
      if (!app.native) {
        pushToast({
          title: "Demo listing",
          description: `${app.name} is a fictional demo app, so there is no installer to download.`,
          icon: "🎭",
          tone: "info",
        });
        return;
      }
      triggerBrowserDownload(api.downloadUrl(app.slug));
      pushToast({
        title: "Download started",
        description: `${app.fileName ?? app.name} is on its way to your Downloads folder.`,
        icon: "⬇️",
        tone: "success",
      });
    },
    [pushToast],
  );

  const openApp = useCallback(
    (app: App) => {
      if (!app.native) {
        pushToast({
          title: `Opening ${app.name}`,
          description: "Have a wonderful time ✨",
          icon: app.icon,
          tone: "info",
        });
        return;
      }
      void api
        .launch(app.slug)
        .then((result) =>
          pushToast({
            title: `Launching ${app.name}`,
            description: `Windows opened ${result.file} (${result.size}).`,
            icon: "🪟",
            tone: "success",
          }),
        )
        .catch((error: unknown) => {
          pushToast({
            title: "Couldn't launch it",
            description: `${error instanceof Error ? error.message : "Unknown error"} Downloading the installer instead.`,
            tone: "error",
          });
          triggerBrowserDownload(api.downloadUrl(app.slug));
        });
    },
    [pushToast],
  );

  const revealInstaller = useCallback(
    (app: App) => {
      if (!app.native) return;
      void api
        .reveal(app.slug)
        .then(() =>
          pushToast({
            title: "Opened in Explorer",
            description: `${app.fileName ?? "Installer"} is selected in its folder.`,
            icon: "📁",
            tone: "info",
          }),
        )
        .catch((error: unknown) =>
          pushToast({
            title: "Couldn't find the file",
            description: error instanceof Error ? error.message : "The installer may have been moved.",
            tone: "error",
          }),
        );
    },
    [pushToast],
  );

  const isWishlisted = useCallback(
    (app: App) => wishlist[app.slug] ?? app.wishlist,
    [wishlist],
  );

  const getInstall = useCallback(
    (app: App): InstallProgress => {
      const live = installs[app.slug];
      if (live && live.status !== "idle") return live;
      return { status: isInstalled(app) ? "installed" : "idle", progress: isInstalled(app) ? 100 : 0 };
    },
    [installs, isInstalled],
  );

  const value = useMemo<StoreValue>(
    () => ({
      theme,
      toggleTheme,
      toasts,
      dismissToast,
      installed,
      wishlist,
      installs,
      revision,
      syncApps,
      startInstall,
      uninstall,
      toggleWishlist,
      openApp,
      downloadInstaller,
      revealInstaller,
      refresh,
      isInstalled,
      isWishlisted,
      getInstall,
      notify: pushToast,
    }),
    [
      theme,
      toggleTheme,
      toasts,
      dismissToast,
      installed,
      wishlist,
      installs,
      revision,
      syncApps,
      startInstall,
      uninstall,
      toggleWishlist,
      openApp,
      downloadInstaller,
      revealInstaller,
      refresh,
      isInstalled,
      isWishlisted,
      getInstall,
      pushToast,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
