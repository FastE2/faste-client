import { Skeleton } from '@/components/ui/skeleton';
import { ShopSectionSkeleton } from './ShopSectionSkeleton';

export default function CartPageSkeleton() {
  return (
    <main
      className="min-h-[calc(100vh-140px)] bg-muted/25"
      aria-busy="true"
      aria-label="Loading cart"
    >
      <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-44 rounded-lg" />
              <Skeleton className="h-4 w-64 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-9 w-36 rounded-xl" />
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-12 w-full rounded-2xl" />
            <ShopSectionSkeleton />
            <ShopSectionSkeleton />
          </div>
          <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton className="h-20 w-full rounded-xl" />
              <div className="space-y-2.5 pt-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
              <Skeleton className="h-8 w-full pt-2" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
