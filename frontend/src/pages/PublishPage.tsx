import { useEffect, useMemo, useState, type DragEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  FolderUp,
  Loader2,
  MonitorDown,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { api, type UploadPayload } from "../lib/api";
import { useAsync } from "../lib/hooks";
import { useStore } from "../context/StoreContext";
import type { Category } from "../lib/types";
import { AppIcon } from "../components/AppIcon";
import { SectionHeading } from "../components/SectionHeading";

const PALETTES: Array<{ from: string; to: string }> = [
  { from: "#10B981", to: "#059669" },
  { from: "#34D399", to: "#14B8A6" },
  { from: "#F472B6", to: "#DB2777" },
  { from: "#FBBF24", to: "#F97316" },
  { from: "#34D399", to: "#059669" },
  { from: "#FB7185", to: "#E11D48" },
];

const FILE_EXTS = [".exe", ".msi", ".msix", ".appx", ".zip"];
const EMOJIS = ["📦", "🪟", "💾", "🚀", "⚡", "🎮", "🛠", "🖥", "🧩", "📊", "📝", "🌐"];

interface PublishForm extends UploadPayload {}

const EMPTY_FORM: PublishForm = {
  name: "",
  developer: "",
  tagline: "",
  description: "",
  category: "tools",
  icon: "📦",
  version: "1.0.0",
  tags: "",
  whatsNew: "",
  colorFrom: PALETTES[0].from,
  colorTo: PALETTES[0].to,
};

export function PublishPage() {
  const { data: categories } = useAsync(api.categories);
  const { notify, syncApps, refresh } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState<PublishForm>({ ...EMPTY_FORM });
  const [file, setFile] = useState<File | null>(null);
  const [dropTarget, setDropTarget] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const catList: Category[] = categories ?? [];

  useEffect(() => {
    if (catList.length && !catList.some((c) => c.slug === form.category)) {
      setForm((f) => ({ ...f, category: catList[0]?.slug ?? "tools" }));
    }
  }, [catList, form.category]);

  const update = (patch: Partial<PublishForm>) => setForm((f) => ({ ...f, ...patch }));

  const preview = useMemo(
    () => ({ name: form.name, icon: form.icon, colorFrom: form.colorFrom, colorTo: form.colorTo }),
    [form.name, form.icon, form.colorFrom, form.colorTo],
  );

  const applyFile = (picked: File) => {
    const ext = picked.name.slice(picked.name.lastIndexOf(".")).toLowerCase();
    if (!FILE_EXTS.includes(ext)) {
      setError(`Only ${FILE_EXTS.join(", ")} installers can be uploaded.`);
      setFile(null);
      return;
    }
    setError(null);
    setFile(picked);
    setForm((f) => (f.name ? f : { ...f, name: picked.name.replace(/\.[^.]+$/, "") }));
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDropTarget(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped) applyFile(dropped);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || submitting) return;
    setError(null);
    setSubmitting(true);
    setProgress(0);
    try {
      const payload: UploadPayload = {
        name: form.name.trim(),
        developer: form.developer.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        category: form.category,
        icon: form.icon,
        version: form.version.trim(),
        tags: form.tags.trim(),
        whatsNew: form.whatsNew.trim(),
        colorFrom: form.colorFrom,
        colorTo: form.colorTo,
      };
      const app = await api.upload(file, payload, setProgress);
      syncApps([app]);
      notify({
        title: `${app.name} is live`,
        description: "It now shows up in search and the category listings.",
        icon: app.icon,
        tone: "success",
      });
      refresh();
      setForm({ ...EMPTY_FORM });
      setFile(null);
      setSubmitting(false);
      navigate(`/app/${app.slug}`);
    } catch (err) {
      setSubmitting(false);
      const message = err instanceof Error ? err.message : "Please try again.";
      setError(message);
      notify({ title: "Upload failed", description: message, tone: "error" });
    }
  };

  const requiresName = !form.name.trim();

  return (
    <form onSubmit={submit} className="space-y-6">
      <SectionHeading
        title="Publish a native Windows app"
        eyebrow="Upload your installer and list it on Nebula"
      />

      {error && (
        <div className="rounded-2xl border border-red-400/40 bg-red-400/10 p-3 text-[12px] text-red-500">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-5 sm:p-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDropTarget(true);
            }}
            onDragLeave={() => setDropTarget(false)}
            onDrop={handleDrop}
            className={`relative flex min-h-[232px] flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed transition ${
              dropTarget ? "border-brand bg-brand/5" : "border-line"
            }`}
          >
            {file ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative rounded-2xl border border-line/70 bg-surface p-4 text-center"
              >
                <MonitorDown size={28} className="mx-auto text-brand-soft" />
                <p className="mt-2 font-semibold">{file.name}</p>
                <p className="mt-0.5 text-[10px] text-muted">{Math.round(file.size / 1024)} KB</p>
              </motion.div>
            ) : (
              <>
                <FolderUp size={32} className="text-muted" />
                <div className="text-center">
                  <p className="font-medium">Drag and drop your installer here</p>
                  <label className="mt-0.5 cursor-pointer text-[10.5px] text-brand-soft hover:underline">
                    Or pick from your computer
                    <input
                      type="file"
                      accept={FILE_EXTS.join(",")}
                      className="hidden"
                      onChange={(e) => {
                        const picked = e.target.files?.[0];
                        if (picked) applyFile(picked);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </>
            )}
          </div>

          {file && (
            <div className="mt-5 space-y-4">
              <h3 className="text-[13px] font-semibold">Details</h3>

              <Field label="App name" required>
                <input
                  value={form.name}
                  onChange={(e) => update({ name: e.target.value })}
                  placeholder="Shadow Review"
                  className={inputClasses}
                />
              </Field>

              <Field label="Developer">
                <input
                  value={form.developer}
                  onChange={(e) => update({ developer: e.target.value })}
                  placeholder="Your name or studio"
                  className={inputClasses}
                />
              </Field>

              <Field label="Category">
                <select
                  value={form.category}
                  onChange={(e) => update({ category: e.target.value })}
                  className={inputClasses}
                >
                  {catList.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Tagline">
                <input
                  value={form.tagline}
                  onChange={(e) => update({ tagline: e.target.value })}
                  placeholder="One sentence people see on your listing."
                  className={inputClasses}
                />
              </Field>

              <Field label="Long description" optional>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => update({ description: e.target.value })}
                  placeholder="What does it do? Who is it for?"
                  className={`${inputClasses} resize-none`}
                />
              </Field>

              <Field label="Version">
                <input
                  value={form.version}
                  onChange={(e) => update({ version: e.target.value })}
                  placeholder="1.0.0"
                  className={inputClasses}
                />
              </Field>

              <Field label="Tags" optional>
                <input
                  value={form.tags}
                  onChange={(e) => update({ tags: e.target.value })}
                  placeholder="note-taking, night-mode, ocr"
                  className={inputClasses}
                />
              </Field>

              <Field label="What's new" optional>
                <textarea
                  rows={2}
                  value={form.whatsNew}
                  onChange={(e) => update({ whatsNew: e.target.value })}
                  placeholder="First release on Nebula."
                  className={`${inputClasses} resize-none`}
                />
              </Field>

              <div className="grid grid-cols-2 gap-2">
                {PALETTES.map((palette, index) => (
                  <button
                    key={palette.from}
                    type="button"
                    onClick={() => update({ colorFrom: palette.from, colorTo: palette.to })}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition ${
                      form.colorFrom === palette.from && form.colorTo === palette.to
                        ? "border-white/40 ring-1 ring-brand/40"
                        : "border-line"
                    }`}
                  >
                    <span
                      className="h-5 w-9 rounded-lg"
                      style={{ background: `linear-gradient(90deg, ${palette.from}, ${palette.to})` }}
                    />
                    <span className="text-[10px] font-semibold text-muted">Palette {index + 1}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-muted">
                  Listing icon
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => update({ icon: emoji })}
                      className={`rounded-lg px-2 py-1.5 text-lg transition ${
                        form.icon === emoji
                          ? "bg-brand/15 text-brand-soft"
                          : "bg-line/50 text-muted hover:bg-line"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="panel p-6 sm:p-8">
          <h3 className="flex items-center gap-2 text-[15px] font-semibold">
            Live preview <BadgeCheck size={13} className="text-aqua" />
          </h3>
          <p className="mt-1 text-[11px] text-muted">
            How the listing will look on Nebula while people browse.
          </p>

          <div className="mt-6 grid gap-5">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3.5 overflow-hidden rounded-3xl border border-line/70 bg-card p-4 sm:p-5"
            >
              <AppIcon app={preview} size={84} radius="rounded-[26px]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold">{form.name || "New app"}</p>
                <p className="mt-0.5 truncate text-[10.5px] text-muted capitalize">
                  {form.developer || "—"} · {catList.find((c) => c.slug === form.category)?.label}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[10px] text-faint">
                  <Sparkles size={10} /> Native · Windows
                </p>
                {form.tags && (
                  <p className="mt-1 truncate text-[9.5px] text-muted">{form.tags}</p>
                )}
              </div>
            </motion.div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Developer", value: form.developer || "—" },
                { label: "Category", value: catList.find((c) => c.slug === form.category)?.label ?? form.category },
                { label: "Version", value: form.version || "1.0.0" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-line/70 bg-surface/60 p-2.5">
                  <p className="text-[9.5px] uppercase tracking-wider text-faint">{item.label}</p>
                  <p className="mt-0.5 truncate text-[12.5px] font-semibold capitalize text-ink">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-line/70 bg-surface/60 p-3">
              <p className="flex items-center gap-2 text-[11px] font-semibold">
                <MonitorDown size={13} className="text-brand-soft" />
                {file ? file.name : "No installer picked yet"}
              </p>
              <p className="mt-1 text-[10px] text-muted">
                {file
                  ? `${Math.round(file.size / 1024)} KB — users will download this file`
                  : "Upload any .exe, .msi, .msix, .appx or .zip"}
              </p>
            </div>

            {submitting && (
              <div className="rounded-2xl border border-line/70 bg-surface p-3">
                <div className="mb-2 flex items-center gap-2 text-[10.5px] font-semibold text-brand-soft">
                  <Loader2 size={11} className="animate-spin" />
                  Uploading{progress > 0 ? ` · ${progress}%` : ""}
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-line/70">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-brand to-aqua"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.12 }}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!file || requiresName || submitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-soft px-5 text-[12.5px] font-semibold text-white shadow-glow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Publishing…
                  </>
                ) : (
                  <>
                    <UploadCloud size={14} /> Publish to Nebula
                    <ArrowRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

const inputClasses =
  "h-11 w-full rounded-2xl border border-line bg-card px-4 text-[13px] text-ink transition focus:border-brand/50 focus:outline-none";

function Field({
  label,
  children,
  required,
  optional,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold text-muted">
        {label} {required && <span className="text-faint">(required)</span>}
        {optional && <span className="text-faint">(optional)</span>}
      </label>
      {children}
    </div>
  );
}
