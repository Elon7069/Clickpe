import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { ProductsClient } from './products-client';
import { ProductCardSkeleton } from '@/components/products/ProductCardSkeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import type { Product } from '@/types/database.types';

export const metadata = {
  title: 'All Products | ClickPe',
  description: 'Browse all loan products with filters',
};

// Revalidate every 10 minutes - products don't change often
export const revalidate = 600;

async function ProductsContent() {
  const supabase = await createClient();

  // Fetch all products - select only needed columns for better performance
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, bank, type, rate_apr, min_income, min_credit_score, tenure_min_months, tenure_max_months, prepayment_allowed, disbursal_speed, docs_level')
    .order('rate_apr', { ascending: true });

  if (error) {
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error loading products</AlertTitle>
        <AlertDescription>
          {error.message || 'Failed to load loan products. Please try again later.'}
        </AlertDescription>
      </Alert>
    );
  }

  return <ProductsClient products={products || []} />;
}

function ProductsSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
      {/* Sidebar Skeleton */}
      <aside className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-24 bg-card rounded-lg border p-6 animate-pulse">
          <div className="h-6 bg-muted rounded w-20 mb-4" />
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i}>
                <div className="h-4 bg-muted rounded w-24 mb-2" />
                <div className="h-10 bg-muted rounded" />
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Grid Skeleton */}
      <div className="flex-1">
        <div className="h-8 bg-muted rounded w-48 mb-6 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {[...Array(6)].map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="space-y-4 sm:space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            All Loan Products
          </h1>
          <p className="text-sm text-muted-foreground">
            Browse and filter our complete range of loan offerings
          </p>
        </div>

        <Suspense fallback={<ProductsSkeleton />}>
          <ProductsContent />
        </Suspense>
      </div>
    </div>
  );
}

