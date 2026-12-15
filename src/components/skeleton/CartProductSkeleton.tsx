'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '../ui/card';

export default function CartProductSkeleton({ className = '' }) {
  return (
    <Card
      className={`flex h-full flex-col rounded-xl border border-border/70 bg-card p-0 gap-0 overflow-hidden shadow-none ${className}`}
    >
      <CardContent className="p-0 flex flex-1 flex-col">
        <Skeleton className="aspect-square w-full rounded-none" />

        <div className="flex flex-1 flex-col justify-between gap-2.5 p-2.5 sm:p-3">
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-11/12" />
            <Skeleton className="h-3.5 w-7/12" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <div className="flex items-center justify-between pt-1 border-t border-border/50">
              <Skeleton className="h-3 w-10" />
              <Skeleton className="h-3 w-14" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
