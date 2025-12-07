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

async function ProductsContent() {
  const supabase = await createClient();

  // Fetch all products
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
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
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar Skeleton */}
      <aside className="hidden lg:block w-72 flex-shrink-0">
        <div className="sticky top-24 bg-white rounded-lg border p-6 animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-20 mb-4" />
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i}>
                <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Grid Skeleton */}
      <div className="flex-1">
        <div className="h-8 bg-gray-200 rounded w-48 mb-6 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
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
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-[#111827] mb-2">
          All Loan Products
        </h1>
        <p className="text-lg text-[#6B7280]">
          Browse and filter our complete range of loan offerings
        </p>
      </div>

      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsContent />
      </Suspense>
    </div>
  );
}

