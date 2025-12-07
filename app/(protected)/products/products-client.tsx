'use client';

import { useState, useMemo, useCallback } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import { FilterSidebar } from '@/components/products/FilterSidebar';
import { Sparkles } from 'lucide-react';
import { DEFAULT_FILTERS, type FilterState } from '@/types';
import type { Product } from '@/types/database.types';

interface ProductsClientProps {
  products: Product[];
}

export function ProductsClient({ products }: ProductsClientProps) {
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
        <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Sparkles className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-[#111827] mb-2">
          No loan products available
        </h3>
        <p className="text-[#6B7280] max-w-md mx-auto">
          We&apos;re currently updating our loan offerings. Please check back soon.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Filter Sidebar */}
      <FilterSidebar
        filters={filters}
        onFilterChange={handleFilterChange}
        productCount={filteredProducts.length}
      />

      {/* Products Grid */}
      <div className="flex-1">
        {/* Results count */}
        <div className="mb-6">
          <p className="text-[#6B7280]">
            Showing <span className="font-semibold text-[#111827]">{filteredProducts.length}</span> products
          </p>
        </div>

        {filteredProducts.length === 0 ? (
          // No results after filtering
          <div className="text-center py-12 bg-white rounded-lg border">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-[#111827] mb-2">
              No products found
            </h3>
            <p className="text-[#6B7280] max-w-md mx-auto">
              Try adjusting your filters to see more loan products.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} source="all_products" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

