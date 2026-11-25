import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/utils";

export function Shelf({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const scroll = (direction: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(320, el.clientWidth * 0.7), behavior: "smooth" });
  };

  return (
    <div className={cn("group/shelf relative", className)}>
      <div
        ref={ref}
        onScroll={measure}
        className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 pt-1"
      >
        {children}
      </div>

      <button
        onClick={() => scroll(-1)}
        aria-label="Scroll left"
        className={cn(
          "absolute -left-3 top-[42%] z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-card/90 text-ink shadow-card backdrop-blur transition hover:bg-raised disabled:pointer-events-none disabled:opacity-0 md:flex",
          edges.start && "opacity-0",
        )}
        disabled={edges.start}
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={() => scroll(1)}
        aria-label="Scroll right"
        className={cn(
          "absolute -right-3 top-[42%] z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-card/90 text-ink shadow-card backdrop-blur transition hover:bg-raised disabled:pointer-events-none disabled:opacity-0 md:flex",
          edges.end && "opacity-0",
        )}
        disabled={edges.end}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
