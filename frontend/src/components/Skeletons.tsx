import { cn } from "../lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-line/60", className)}>
      <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  );
}

export function AppCardSkeleton() {
  return (
    <div className="w-[164px] shrink-0 rounded-[26px] border border-line/70 bg-card p-3.5 sm:w-[178px]">
      <Skeleton className="h-[68px] w-[68px] rounded-[20px]" />
      <Skeleton className="mt-4 h-3.5 w-24" />
      <Skeleton className="mt-2 h-2.5 w-16" />
      <div className="mt-3 flex items-center justify-between">
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-7 w-14 rounded-full" />
      </div>
    </div>
  );
}

export function ShelfSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: count }).map((_, index) => (
        <AppCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return <Skeleton className="h-[340px] w-full rounded-[32px] sm:h-[400px]" />;
}

export function GridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-[26px] border border-line/70 bg-card p-4">
          <Skeleton className="h-16 w-16 rounded-[20px]" />
          <Skeleton className="mt-4 h-3.5 w-3/4" />
          <Skeleton className="mt-2 h-2.5 w-1/2" />
          <div className="mt-4 flex items-center justify-between">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-8 w-16 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-10">
      <HeroSkeleton />
      <div className="space-y-4">
        <Skeleton className="h-5 w-40" />
        <ShelfSkeleton />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-5 w-52" />
        <ShelfSkeleton />
      </div>
    </div>
  );
}
