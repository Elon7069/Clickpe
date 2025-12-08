import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface ProductCardSkeletonProps {
  isBestMatch?: boolean;
}

export function ProductCardSkeleton({ isBestMatch = false }: ProductCardSkeletonProps) {
  if (isBestMatch) {
    return (
      <Card className="border-2 border-accent bg-white rounded-lg p-10 shadow-[0_4px_12px_rgba(0,0,0,0.1)] animate-fadeIn">
        <div className="space-y-8">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-32 rounded-full" />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-lg" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-5 w-20" />
                </div>
              </div>
            ))}
          </div>

          {/* Feature Badges */}
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-28 rounded-full" />
          </div>

          {/* Match reasons */}
          <div className="p-4 bg-white rounded-lg border space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-4/6" />
          </div>

          {/* CTA */}
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
      </Card>
    );
  }

  return (
      <Card className="p-8 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] rounded-xl animate-fadeIn">
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-2">
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
          <div>
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-4 w-2/3 mt-1" />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-4 w-4" />
              <div className="space-y-1 flex-1">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          ))}
        </div>

        {/* Feature Badges */}
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>

        {/* CTA */}
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    </Card>
  );
}
