import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, LogIn, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { SectionHeading } from "../components/SectionHeading";
import { AppMark } from "../components/AppMark";

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(username.trim(), password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="flex items-center gap-4">
        <AppMark className="h-12 w-12 shrink-0" />
        <SectionHeading
          className="mb-0"
          title="Welcome back"
          eyebrow="Sign in to your Nebula account"
        />
      </div>
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={submit}
        className="panel space-y-4 p-6 sm:p-8"
      >
        {error && (
          <div className="rounded-2xl border border-red-400/40 bg-red-400/10 p-3 text-[12px] text-red-500">
            {error}
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
            required
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-soft text-[12.5px] font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
        >
          {busy ? <Loader2 size={14} className="animate-spin" /> : <LogIn size={14} />}
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-[11px] text-muted">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-brand-soft hover:underline">
            Create one
          </Link>
        </p>
      </motion.form>
      <div className="panel p-4">
        <p className="flex items-center gap-2 text-[11px] font-semibold text-muted">
          <ShieldCheck size={13} className="text-brand-soft" /> Demo accounts
        </p>
        <div className="mt-2 grid gap-2 text-[10.5px] text-muted">
          <p><span className="font-semibold text-ink">admin</span> / admin123 — Administrator</p>
          <p><span className="font-semibold text-ink">developer</span> / dev123 — Developer</p>
          <p><span className="font-semibold text-ink">user</span> / user123 — Regular user</p>
        </div>
      </div>
    </div>
  );
}
