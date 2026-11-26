import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Loader2,
  Shield,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { authApi } from "../lib/auth";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { SectionHeading } from "../components/SectionHeading";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";
import type { App } from "../lib/types";

interface AdminUser {
  id: number;
  username: string;
  email: string;
  display_name: string;
  role: string;
  avatar: string;
  created_at: string;
}

interface Submission {
  id: number;
  user_id: number;
  username: string;
  display_name: string;
  app_id: number | null;
  app_name: string | null;
  status: string;
  submitted_at: string;
  reviewed_at: string | null;
  notes: string | null;
}

export function AdminPage() {
  const { user } = useAuth();
  const { notify } = useStore();
  const [tab, setTab] = useState<"overview" | "users" | "apps" | "submissions">("overview");
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [apps, setApps] = useState<App[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, u, a, sub] = await Promise.all([
        authApi.adminStats(),
        authApi.adminUsers(100),
        authApi.adminApps(100),
        authApi.adminSubmissions(),
      ]);
      setStats(s);
      setUsers(u.users as AdminUser[]);
      setApps(a.apps);
      setSubmissions(sub.submissions as Submission[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (!user || user.role !== "admin") {
    return (
      <EmptyState
        icon={<Shield size={24} />}
        title="Admin access required"
        description="You need an administrator account to view this page."
        action={<BrandButton to="/login">Sign in</BrandButton>}
      />
    );
  }

  const handleRoleChange = async (userId: number, role: string) => {
    try {
      await authApi.adminSetRole(userId, role);
      notify({ title: "Role updated", description: `User role set to ${role}`, tone: "success" });
      await load();
    } catch (err) {
      notify({ title: "Failed", description: err instanceof Error ? err.message : "Error", tone: "error" });
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Delete this user?")) return;
    try {
      await authApi.adminDeleteUser(userId);
      notify({ title: "User deleted", tone: "success" });
      await load();
    } catch (err) {
      notify({ title: "Failed", description: err instanceof Error ? err.message : "Error", tone: "error" });
    }
  };

  const handleDeleteApp = async (slug: string) => {
    if (!confirm(`Delete ${slug}?`)) return;
    try {
      await authApi.adminDeleteApp(slug);
      notify({ title: "App deleted", tone: "success" });
      await load();
    } catch (err) {
      notify({ title: "Failed", description: err instanceof Error ? err.message : "Error", tone: "error" });
    }
  };

  const handleReview = async (id: number, status: string) => {
    try {
      await authApi.adminReviewSubmission(id, status);
      notify({ title: `Submission ${status}`, tone: "success" });
      await load();
    } catch (err) {
      notify({ title: "Failed", description: err instanceof Error ? err.message : "Error", tone: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading title="Admin dashboard" eyebrow="Manage the store" />

      {error && (
        <div className="rounded-2xl border border-red-400/40 bg-red-400/10 p-3 text-[12px] text-red-500">{error}</div>
      )}

      <div className="flex flex-wrap gap-2">
        {(["overview", "users", "apps", "submissions"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-[12px] font-semibold capitalize transition ${
              tab === t ? "bg-brand text-white" : "border border-line bg-card text-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin text-brand-soft" />
        </div>
      ) : (
        <>
          {tab === "overview" && stats && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Users", value: stats.users, icon: Users, color: "text-brand-soft" },
                { label: "Apps", value: stats.apps, icon: BarChart3, color: "text-aqua" },
                { label: "Native apps", value: stats.native_apps, icon: CheckCircle2, color: "text-emerald-500" },
                { label: "Reviews", value: stats.reviews, icon: Clock, color: "text-amber-500" },
              ].map((s) => (
                <div key={s.label} className="panel p-5">
                  <s.icon size={20} className={s.color} />
                  <p className="mt-3 font-display text-[28px] font-bold">{s.value}</p>
                  <p className="text-[11px] text-muted">{s.label}</p>
                </div>
              ))}
              <div className="panel col-span-full p-5">
                <p className="text-[12px] font-semibold">Pending submissions: {stats.pending_submissions}</p>
              </div>
            </div>
          )}

          {tab === "users" && (
            <div className="panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-line/60 text-left text-muted">
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-line/40">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="grid h-7 w-7 place-items-center rounded-full bg-brand/20 text-[10px] font-bold text-brand-soft">
                              {u.avatar}
                            </span>
                            <div>
                              <p className="font-semibold">{u.display_name}</p>
                              <p className="text-[10px] text-faint">@{u.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted">{u.email}</td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="rounded-lg border border-line bg-card px-2 py-1 text-[11px]"
                          >
                            <option value="user">user</option>
                            <option value="developer">developer</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-muted">{u.created_at}</td>
                        <td className="px-4 py-3">
                          {u.username !== "admin" && (
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="text-red-400 hover:text-red-500"
                              title="Delete user"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "apps" && (
            <div className="panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b border-line/60 text-left text-muted">
                      <th className="px-4 py-3">App</th>
                      <th className="px-4 py-3">Developer</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Downloads</th>
                      <th className="px-4 py-3">Native</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {apps.map((app) => (
                      <tr key={app.slug} className="border-b border-line/40">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{app.icon}</span>
                            <div>
                              <p className="font-semibold">{app.name}</p>
                              <p className="text-[10px] text-faint">{app.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted">{app.developer}</td>
                        <td className="px-4 py-3 text-muted capitalize">{app.category}</td>
                        <td className="px-4 py-3 text-muted">{app.downloads.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          {app.native ? (
                            <span className="text-emerald-500">Yes</span>
                          ) : (
                            <span className="text-faint">No</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Link to={`/app/${app.slug}`} className="text-brand-soft hover:underline">
                              View
                            </Link>
                            <button
                              onClick={() => handleDeleteApp(app.slug)}
                              className="text-red-400 hover:text-red-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "submissions" && (
            <div className="panel p-5">
              {submissions.length === 0 ? (
                <p className="text-[12px] text-muted">No submissions yet.</p>
              ) : (
                <div className="space-y-3">
                  {submissions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-2xl border border-line/60 p-4">
                      <div>
                        <p className="text-[12px] font-semibold">{s.app_name ?? "Unknown app"}</p>
                        <p className="text-[10px] text-muted">
                          by {s.display_name} (@{s.username}) · {s.submitted_at}
                        </p>
                        {s.notes && <p className="mt-1 text-[10px] text-faint">{s.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2">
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
                        {s.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleReview(s.id, "approved")}
                              className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400/10 text-emerald-500 hover:bg-emerald-400/20"
                            >
                              <CheckCircle2 size={14} />
                            </button>
                            <button
                              onClick={() => handleReview(s.id, "rejected")}
                              className="grid h-8 w-8 place-items-center rounded-lg bg-red-400/10 text-red-500 hover:bg-red-400/20"
                            >
                              <XCircle size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
