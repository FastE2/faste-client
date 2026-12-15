'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { SkeletonCardCategory } from './partials/SkeletonCardCategory';
import CartProductSkeleton from '@/components/skeleton/CartProductSkeleton';
import { Card } from '@/components/ui/card';

const HomeSkeleton = () => {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-4 pb-12 space-y-6 animate-pulse">
      {/* Banner Skeleton */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-border/70 bg-card p-3 sm:p-4">
          <Skeleton className="h-[290px] w-full rounded-xl" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-card px-3.5 py-3"
            >
              <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories Skeleton */}
      <SkeletonCardCategory />

      {/* Best Sellers Section Skeleton */}
      <div className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3.5">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-20" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 items-stretch">
          <div className="col-span-2">
            <Card className="rounded-xl bg-muted/30 max-h-[300px] h-full w-full border-none overflow-hidden relative">
              <Skeleton className="w-full h-full min-h-[260px]" />
            </Card>
          </div>

          <CartProductSkeleton className="hidden md:block lg:block" />
          <CartProductSkeleton className="hidden md:block lg:block" />
          <CartProductSkeleton />
          <CartProductSkeleton />
        </div>
      </div>

      {/* Middle Banner Skeleton */}
      <div className="w-full rounded-2xl overflow-hidden border border-border/70">
        <Skeleton className="w-full h-[240px] sm:h-[340px]" />
      </div>

      {/* New Products Section Skeleton */}
      <div className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5 space-y-5">
        <div className="border-b border-border/60 pb-3.5">
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: 12 }).map((_, index) => (
            <CartProductSkeleton key={index} />
          ))}
        </div>
        <div className="flex justify-center pt-1">
          <Skeleton className="h-10 w-52 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default HomeSkeleton;
