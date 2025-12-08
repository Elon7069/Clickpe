import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/data/user';
import { getTopProductsForUser } from '@/lib/data/products';
import { ProductCard } from '@/components/products/ProductCard';
import { ProductCardSkeleton } from '@/components/products/ProductCardSkeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Sparkles } from 'lucide-react';

export const metadata = {
  title: 'Dashboard | ClickPe',
  description: 'View your personalized loan recommendations',
};

// Revalidate every 5 minutes
export const revalidate = 300;

async function DashboardContent() {
  // Get current user
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  // Check if user has completed profile
  const profileIncomplete = !user.annual_income || !user.credit_score;
  
  if (profileIncomplete) {
    redirect('/onboarding');
  }

  // Fetch top 5 personalized products
  let products;
  try {
    products = await getTopProductsForUser(user.id, 5);
  } catch (error) {
    console.error('Error fetching personalized products:', error);
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error loading products</AlertTitle>
        <AlertDescription>
          Failed to load your personalized loan matches. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <Sparkles className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          No matching products found
        </h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          We couldn&apos;t find any loan products that match your profile. Try updating your information or check back later.
        </p>
      </div>
    );
  }

  const [bestMatch, ...otherProducts] = products;
  const displayName = user.display_name || user.email?.split('@')[0] || 'User';

  return (
    <>
      {/* Hero Section */}
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Welcome back, {displayName}!
        </h1>
        <p className="text-sm text-muted-foreground">
          Here are your top personalized loan matches
        </p>
      </div>

      {/* Best Match Card */}
      <div className="space-y-4 sm:space-y-6">
        <h2 className="text-lg sm:text-xl font-semibold">Best Match</h2>
        <ProductCard product={bestMatch} isBestMatch source="dashboard" />
      </div>

      {/* Other Recommendations */}
      {otherProducts.length > 0 && (
        <div className="space-y-6 sm:space-y-8">
          <h2 className="text-lg sm:text-xl font-semibold">
            More Recommendations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {otherProducts.map((product) => (
              <ProductCard key={product.id} product={product} source="dashboard" />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function DashboardSkeleton() {
  return (
    <>
      {/* Hero Skeleton */}
      <div className="space-y-2">
        <div className="h-9 bg-muted rounded w-3/4 max-w-md animate-pulse" />
        <div className="h-4 bg-muted rounded w-1/2 max-w-sm animate-pulse" />
      </div>

      {/* Best Match Skeleton */}
      <div className="space-y-6">
        <div className="h-7 bg-muted rounded w-32 animate-pulse" />
        <ProductCardSkeleton isBestMatch />
      </div>

      {/* Other Products Skeleton */}
      <div className="space-y-8">
        <div className="h-7 bg-muted rounded w-48 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {[...Array(3)].map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <div className="space-y-6 sm:space-y-10">
          <DashboardContent />
        </div>
      </Suspense>
    </div>
  );
}

