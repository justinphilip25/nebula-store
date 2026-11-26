import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { SectionHeading } from "../components/SectionHeading";
import { AppMark } from "../components/AppMark";

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    display_name: "",
    password: "",
    confirm: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setBusy(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        display_name: form.display_name.trim() || form.username.trim(),
      });
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  const update = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="flex items-center gap-4">
        <AppMark className="h-12 w-12 shrink-0" />
        <SectionHeading
          className="mb-0"
          title="Create your account"
          eyebrow="Join the Nebula community"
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
            value={form.username}
            onChange={(e) => update({ username: e.target.value })}
            placeholder="justin"
            required
            minLength={3}
            pattern="[a-zA-Z0-9_]+"
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Display name</label>
          <input
            value={form.display_name}
            onChange={(e) => update({ display_name: e.target.value })}
            placeholder="Justin"
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update({ email: e.target.value })}
            placeholder="you@example.com"
            required
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => update({ password: e.target.value })}
            placeholder="At least 6 characters"
            required
            minLength={6}
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold text-muted">Confirm password</label>
          <input
            type="password"
            value={form.confirm}
            onChange={(e) => update({ confirm: e.target.value })}
            placeholder="Repeat password"
            required
            className="h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink focus:border-brand/50 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-soft text-[12.5px] font-semibold text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
        >
          {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
          {busy ? "Creating account…" : "Create account"}
        </button>
        <p className="text-center text-[11px] text-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-soft hover:underline">
            Sign in
          </Link>
        </p>
      </motion.form>
    </div>
  );
}
