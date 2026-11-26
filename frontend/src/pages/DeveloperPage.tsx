import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Code2, Loader2, Rocket, ShieldCheck, Upload } from "lucide-react";
import { authApi } from "../lib/auth";
import { useAuth } from "../context/AuthContext";
import { SectionHeading } from "../components/SectionHeading";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";

export function DeveloperPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<{ apps: number; downloads: number } | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, sub] = await Promise.all([authApi.developerStats(), authApi.developerSubmissions()]);
      setStats(s);
      setSubmissions(sub.submissions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (!user) {
    return (
      <EmptyState
        icon={<Code2 size={24} />}
        title="Sign in required"
        description="You need an account to access the developer portal."
        action={<BrandButton to="/login">Sign in</BrandButton>}
      />
    );
  }

  if (user.role !== "developer" && user.role !== "admin") {
    return (
      <EmptyState
        icon={<ShieldCheck size={24} />}
        title="Developer access required"
        description="Your account doesn't have developer permissions. Contact an admin to upgrade."
        action={<BrandButton to="/profile">View profile</BrandButton>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeading title="Developer portal" eyebrow="Build and ship apps" />

      {error && (
        <div className="rounded-2xl border border-red-400/40 bg-red-400/10 p-3 text-[12px] text-red-500">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin text-brand-soft" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="panel p-5">
              <BarChart3 size={20} className="text-brand-soft" />
              <p className="mt-3 font-display text-[28px] font-bold">{stats?.apps ?? 0}</p>
              <p className="text-[11px] text-muted">Apps published</p>
            </div>
            <div className="panel p-5">
              <Rocket size={20} className="text-aqua" />
              <p className="mt-3 font-display text-[28px] font-bold">{(stats?.downloads ?? 0).toLocaleString()}</p>
              <p className="text-[11px] text-muted">Total downloads</p>
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-semibold">Your submissions</h3>
              <Link
                to="/publish"
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand to-brand-soft px-4 py-2 text-[11px] font-semibold text-white shadow-glow"
              >
                <Upload size={13} /> Publish new app
              </Link>
            </div>
            {submissions.length === 0 ? (
              <p className="mt-4 text-[12px] text-muted">No submissions yet. Publish your first app!</p>
            ) : (
              <div className="mt-4 space-y-2">
                {submissions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-xl border border-line/60 p-3">
                    <div>
                      <p className="text-[12px] font-semibold">{s.app_name ?? "Pending app"}</p>
                      <p className="text-[10px] text-muted">{s.submitted_at}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        s.status === "approved"
                          ? "bg-emerald-400/10 text-emerald-500"
                          : s.status === "rejected"
                          ? "bg-red-400/10 text-red-500"
                          : "bg-amber-400/10 text-amber-500"
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel p-5">
            <h3 className="text-[13px] font-semibold">Developer resources</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                { title: "Upload guidelines", desc: "Supported formats: .exe, .msi, .msix, .appx, .zip" },
                { title: "Review process", desc: "Apps are reviewed by admins before going live" },
                { title: "Analytics", desc: "Track downloads and user engagement" },
                { title: "Support", desc: "Contact admin@nebula.app for help" },
              ].map((r) => (
                <div key={r.title} className="rounded-xl border border-line/60 p-3">
                  <p className="text-[11.5px] font-semibold">{r.title}</p>
                  <p className="mt-0.5 text-[10px] text-muted">{r.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
