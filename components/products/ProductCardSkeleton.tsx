import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface ProductCardSkeletonProps {
  isBestMatch?: boolean;
}

export function ProductCardSkeleton({ isBestMatch = false }: ProductCardSkeletonProps) {
  return (
    <Card className={`overflow-hidden ${isBestMatch ? 'border-2 border-amber-200' : ''}`}>
      {isBestMatch && <Skeleton className="h-8 w-full" />}
      
      <CardHeader className={isBestMatch ? 'pt-12' : 'pt-6'}>
        <Skeleton className="h-5 w-24 mb-2" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/3 mt-1" />
      </CardHeader>

      <CardContent className="pb-4">
        <div className="grid grid-cols-2 gap-4 mb-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="space-y-1">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>

        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3 mt-1" />
      </CardContent>

      <CardFooter className="pt-0 pb-6">
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  );
}

