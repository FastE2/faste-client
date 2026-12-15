'use client';

import { Skeleton } from '@/components/ui/skeleton';

const OrderCardSkeleton = () => {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-border/60 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>

      {/* Product */}
      <div className="px-4 sm:px-5 py-4">
        <div className="flex gap-4">
          <Skeleton className="w-20 h-20 rounded-xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3.5 w-1/3" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-3.5 w-12" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-muted/30 px-4 sm:px-5 py-3.5 border-t border-border/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Skeleton className="h-3.5 w-36" />
        <div className="flex flex-col sm:items-end gap-2.5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-6 w-28" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-8 w-24 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderCardSkeleton;
