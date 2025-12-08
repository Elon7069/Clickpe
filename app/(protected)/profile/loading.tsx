import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ProfileLoading() {
  return (
    <div className="min-h-screen bg-background py-6 sm:py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 sm:mb-6 transition-colors h-11"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm font-medium">Back to Dashboard</span>
        </Link>

        {/* Profile Card Skeleton */}
        <div className="bg-card rounded-lg border shadow-sm animate-pulse">
          {/* Header Skeleton */}
          <div className="border-b px-6 py-4">
            <div className="h-6 bg-muted rounded w-32 mb-2" />
            <div className="h-4 bg-muted rounded w-48" />
          </div>

          {/* Content Skeleton */}
          <div className="p-6 space-y-6">
            {/* Avatar Skeleton */}
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 bg-muted rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-32" />
                <div className="h-3 bg-muted rounded w-48" />
              </div>
            </div>

            {/* Fields Skeleton */}
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-muted rounded w-24" />
                <div className="h-10 bg-muted rounded w-full" />
              </div>
            ))}

            {/* Button Skeleton */}
            <div className="flex justify-end pt-4">
              <div className="h-10 bg-muted rounded w-24" />
            </div>
          </div>
        </div>

        {/* Loading Indicator */}
        <div className="flex items-center justify-center mt-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    </div>
  );
}

