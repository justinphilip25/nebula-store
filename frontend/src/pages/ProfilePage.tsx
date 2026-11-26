import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, LogOut, Save, Shield, User as UserIcon } from "lucide-react";
import { authApi } from "../lib/auth";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { SectionHeading } from "../components/SectionHeading";
import { EmptyState } from "../components/EmptyState";
import { BrandButton } from "../components/BrandButton";

export function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const { notify } = useStore();
  const [displayName, setDisplayName] = useState(user?.display_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) {
    return (
      <EmptyState
        icon={<UserIcon size={24} />}
        title="Sign in required"
        description="You need an account to view your profile."
        action={<BrandButton to="/login">Sign in</BrandButton>}
      />
    );
  }

  const save = async () => {
    setError(null);
    setBusy(true);
    try {
      await authApi.updateProfile({ display_name: displayName, email });
      await refreshUser();
      notify({ title: "Profile updated", tone: "success" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    logout();
    notify({ title: "Signed out", tone: "info" });
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <SectionHeading title="Your profile" eyebrow="Manage your account" />

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="panel space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand to-aqua text-[22px] font-bold text-white shadow-glow">
            {user.avatar}
          </span>
          <div>
            <p className="font-display text-[20px] font-bold">{user.display_name}</p>
            <p className="text-[12px] text-muted">@{user.username}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-1 text-[10px] font-bold text-brand-soft">
              <Shield size={11} /> {user.role}
            </span>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-400/40 bg-red-400/10 p-3 text-[12px] text-red-500">{error}</div>
        )}

        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Display name</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Username</label>
          <input
            value={user.username}
            disabled
            className="h-11 w-full rounded-2xl border border-line bg-raised px-4 text-[13px] text-muted"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Member since</label>
          <input
            value={user.created_at}
            disabled
            className="h-11 w-full rounded-2xl border border-line bg-raised px-4 text-[13px] text-muted"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={save}
            disabled={busy}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-soft text-[12.5px] font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {busy ? "Saving…" : "Save changes"}
          </button>
          <button
            onClick={handleLogout}
            className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-line bg-card px-5 text-[12.5px] font-semibold text-muted transition hover:border-red-400/40 hover:text-red-400"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>

        {user.role === "admin" && (
          <Link
            to="/admin"
            className="flex items-center justify-center gap-2 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-[12px] font-semibold text-amber-500 transition hover:bg-amber-400/20"
          >
            <Shield size={14} /> Open admin dashboard
          </Link>
        )}
        {(user.role === "developer" || user.role === "admin") && (
          <Link
            to="/developer"
            className="flex items-center justify-center gap-2 rounded-2xl border border-brand/30 bg-brand/10 px-4 py-2.5 text-[12px] font-semibold text-brand-soft transition hover:bg-brand/20"
          >
            <UserIcon size={14} /> Open developer portal
          </Link>
        )}
      </motion.div>
    </div>
  );
}
