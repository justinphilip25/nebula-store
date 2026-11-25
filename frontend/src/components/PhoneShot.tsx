import type { App, Screenshot } from "../lib/types";

export function PhoneShot({
  app,
  shot,
  index,
}: {
  app: App;
  shot: Screenshot;
  index: number;
}) {
  return (
    <div className="w-[208px] shrink-0 snap-start sm:w-[236px]">
      <div
        className="group relative aspect-[9/17.5] overflow-hidden rounded-[30px] border-[6px] border-[#12141d] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.6)]"
        style={{ background: `linear-gradient(150deg, ${app.colorFrom}, ${app.colorTo})` }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_0%,rgba(255,255,255,0.35),transparent_60%)]" />
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        <div className="absolute left-1/2 top-2 h-4 w-16 -translate-x-1/2 rounded-full bg-black/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <div className="relative flex h-full flex-col px-4 pb-4 pt-9 text-white">
          <div className="flex items-center justify-between text-[8px] font-semibold uppercase tracking-[0.16em] text-white/70">
            <span>{app.developer.split(" ")[0]}</span>
            <span className="flex items-center gap-1">
              <span className="h-1 w-1 rounded-full bg-white/80" /> live
            </span>
          </div>

          <div className="mt-7 flex flex-1 flex-col items-center justify-center text-center">
            <span className="grid h-16 w-16 place-items-center rounded-2xl border border-white/30 bg-white/15 text-[30px] backdrop-blur-md">
              {shot.emoji}
            </span>
            <h4 className="mt-4 font-display text-[19px] font-bold leading-tight">{shot.title}</h4>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-white/80">{shot.caption}</p>

            <div className="mt-5 w-full space-y-1.5">
              {[78, 92, 64].map((width, row) => (
                <div
                  key={row}
                  className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-1.5 backdrop-blur-sm"
                >
                  <span className="h-5 w-5 rounded-lg bg-white/30" />
                  <span className="flex-1 space-y-1">
                    <span className="block h-1 rounded-full bg-white/60" style={{ width: `${width}%` }} />
                    <span className="block h-1 w-1/3 rounded-full bg-white/30" />
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-1">
            <span className="h-1 w-4 rounded-full bg-white/90" />
            <span className="h-1 w-1 rounded-full bg-white/40" />
            <span className="h-1 w-1 rounded-full bg-white/40" />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-[24px] ring-1 ring-inset ring-white/20" />
      </div>
      <p className="mt-2.5 text-center text-[10px] font-medium tabular-nums text-faint">
        {String(index + 1).padStart(2, "0")} — {app.name}
      </p>
    </div>
  );
}
