'use client';

import { useState, useMemo, useCallback } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import { FilterBar } from '@/components/products/FilterBar';
import { Sparkles } from 'lucide-react';
import { DEFAULT_FILTERS, type FilterState } from '@/types';
import type { Product } from '@/types/database.types';

interface ProductsClientProps {
  products: Product[];
  userAnnualIncome?: number | null;
}

export function ProductsClient({ products, userAnnualIncome }: ProductsClientProps) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const handleFilterChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
  }, []);

  // Filter products based on current filters
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Bank search filter - supports multiple words
      if (filters.bankSearch) {
        const searchLower = filters.bankSearch.toLowerCase().trim();
        const searchTerms = searchLower.split(/\s+/).filter(term => term.length > 0);
        
        if (searchTerms.length > 0) {
          const productBankLower = product.bank.toLowerCase();
          const productNameLower = product.name.toLowerCase();
          
          // All search terms must match (AND logic)
          const allTermsMatch = searchTerms.every(term => 
            productBankLower.includes(term) || productNameLower.includes(term)
          );
          
          if (!allTermsMatch) {
            return false;
          }
        }
      }

      // APR range filter
      if (product.rate_apr < filters.aprRange[0] || product.rate_apr > filters.aprRange[1]) {
        return false;
      }

      // Min income range filter
      if (product.min_income < filters.minIncomeRange[0] || product.min_income > filters.minIncomeRange[1]) {
        return false;
      }

      // Credit score range filter
      if (product.min_credit_score < filters.creditScoreRange[0] || product.min_credit_score > filters.creditScoreRange[1]) {
        return false;
      }

      // Loan type filter
      if (filters.selectedTypes.length > 0 && !filters.selectedTypes.includes(product.type)) {
        return false;
      }

      return true;
    });
  }, [products, filters]);

  // Empty state
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <Sparkles className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          No loan products available
        </h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          We&apos;re currently updating our loan offerings. Please check back soon.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Filter Bar */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        productCount={filteredProducts.length}
      />

      {filteredProducts.length === 0 ? (
        // No results after filtering
        <div className="text-center py-12 bg-card rounded-lg border">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Sparkles className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">
            No products found
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Try adjusting your filters to see more loan products.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              source="all_products"
              userAnnualIncome={userAnnualIncome}
            />
          ))}
        </div>
      )}
    </div>
  );
}

