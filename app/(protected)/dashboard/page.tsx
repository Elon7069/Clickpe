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
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Welcome back, {displayName}!
        </h1>
        <p className="text-sm text-muted-foreground">
          Here are your top personalized loan matches
        </p>
      </div>

      {/* Best Match Card - Full Width */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-6">Best Match</h2>
        <ProductCard 
          product={bestMatch} 
          isBestMatch 
          source="dashboard"
          userAnnualIncome={user.annual_income}
        />
      </div>

      {/* Other Recommendations - 3 Column Grid */}
      {otherProducts.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">
            More Recommendations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                source="dashboard"
                userAnnualIncome={user.annual_income}
              />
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
      <div className="mb-8">
        <div className="h-9 bg-muted rounded w-3/4 max-w-md mb-2 animate-pulse" />
        <div className="h-4 bg-muted rounded w-1/2 max-w-sm animate-pulse" />
      </div>

      {/* Best Match Skeleton */}
      <div className="mb-8">
        <div className="h-7 bg-muted rounded w-32 mb-6 animate-pulse" />
        <ProductCardSkeleton isBestMatch />
      </div>

      {/* Other Products Skeleton */}
      <div className="space-y-6">
        <div className="h-7 bg-muted rounded w-48 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
    <div className="max-w-7xl mx-auto px-6 py-8">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}

