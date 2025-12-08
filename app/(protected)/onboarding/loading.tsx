import { Loader2 } from 'lucide-react';

export default function OnboardingLoading() {
  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 lg:p-8 animate-pulse">
          {/* Header Skeleton */}
          <div className="mb-6 sm:mb-8">
            <div className="h-8 bg-gray-200 rounded w-2/3 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
          </div>

          {/* Form Skeleton */}
          <div className="space-y-6">
            {[...Array(6)].map((_, i) => (
              <div key={i}>
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
                <div className="h-10 bg-gray-200 rounded w-full" />
              </div>
            ))}
            
            {/* Button Skeleton */}
            <div className="flex justify-end pt-4">
              <div className="h-10 bg-gray-200 rounded w-32" />
            </div>
          </div>
        </div>
        
        {/* Centered Loading Indicator */}
        <div className="flex items-center justify-center mt-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    </div>
  );
}

