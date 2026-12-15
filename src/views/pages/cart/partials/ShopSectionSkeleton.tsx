import { Skeleton } from '@/components/ui/skeleton';

export const ShopSectionSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
    <div className="flex items-center justify-between gap-3 border-b border-border/60 bg-muted/30 px-4 py-3">
      <div className="flex items-center gap-3">
        <Skeleton className="h-4 w-4 rounded-sm" />
        <Skeleton className="h-4 w-40" />
      </div>
      <Skeleton className="h-6 w-28 rounded-full" />
    </div>
    <div className="divide-y divide-border/60">
      {[1, 2].map((item) => (
        <div
          key={item}
          className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:gap-4"
        >
          <div className="flex flex-1 items-start gap-3">
            <Skeleton className="mt-1.5 h-4 w-4 rounded-sm" />
            <Skeleton className="h-20 w-20 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-56 max-w-full" />
              <Skeleton className="h-5 w-32 rounded-md" />
              <Skeleton className="h-3 w-36" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 pl-7 md:justify-end md:pl-0">
            <Skeleton className="hidden h-5 w-24 md:block" />
            <Skeleton className="h-8 w-28 rounded-xl" />
            <Skeleton className="hidden h-5 w-28 md:block" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  </div>
);
