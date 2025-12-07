'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { DEFAULT_FILTERS, LOAN_TYPE_LABELS, type FilterState, type LoanType } from '@/types';

interface FilterSidebarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  productCount: number;
}

const LOAN_TYPES: LoanType[] = ['personal', 'education', 'vehicle', 'home', 'credit_line', 'debt_consolidation'];

export function FilterSidebar({ filters, onFilterChange, productCount }: FilterSidebarProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);
  const [searchInput, setSearchInput] = useState(filters.bankSearch);
  const [mobileOpen, setMobileOpen] = useState(false);
  const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const isInternalUpdateRef = React.useRef(false);

  // Only sync filters when they change externally (not from our own updates)
  useEffect(() => {
    if (!isInternalUpdateRef.current) {
      setLocalFilters(filters);
      setSearchInput(filters.bankSearch);
    }
    isInternalUpdateRef.current = false;
  }, [filters]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleFilterChange = useCallback((update: Partial<FilterState>) => {
    const newFilters = { ...localFilters, ...update };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  }, [localFilters, onFilterChange]);

  const handleLoanTypeChange = useCallback((type: LoanType, checked: boolean) => {
    const newTypes = checked
      ? [...localFilters.selectedTypes, type]
      : localFilters.selectedTypes.filter(t => t !== type);
    handleFilterChange({ selectedTypes: newTypes });
  }, [localFilters.selectedTypes, handleFilterChange]);

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    const clearedFilters = { ...DEFAULT_FILTERS, bankSearch: '' };
    setLocalFilters(clearedFilters);
    onFilterChange(clearedFilters);
  }, [onFilterChange]);

  const hasActiveFilters = 
    searchInput !== '' ||
    localFilters.aprRange[0] !== DEFAULT_FILTERS.aprRange[0] ||
    localFilters.aprRange[1] !== DEFAULT_FILTERS.aprRange[1] ||
    localFilters.minIncomeRange[0] !== DEFAULT_FILTERS.minIncomeRange[0] ||
    localFilters.minIncomeRange[1] !== DEFAULT_FILTERS.minIncomeRange[1] ||
    localFilters.creditScoreRange[0] !== DEFAULT_FILTERS.creditScoreRange[0] ||
    localFilters.creditScoreRange[1] !== DEFAULT_FILTERS.creditScoreRange[1] ||
    localFilters.selectedTypes.length > 0;

  const formatCurrency = (value: number) => {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    }
    return `₹${(value / 1000).toFixed(0)}K`;
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Bank Search - New Simple Implementation */}
      <div>
        <Label htmlFor="bank-search" className="text-sm font-medium text-[#111827] mb-2 block">
          Search Bank
        </Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none z-10" />
          <input
            id="bank-search"
            type="text"
            placeholder="Type bank name (e.g., HDFC Bank, State Bank)..."
            value={searchInput}
            onChange={(e) => {
              // Direct value update - supports all characters including spaces
              const newValue = e.target.value;
              setSearchInput(newValue);
              
              // Clear previous debounce timer
              if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
              }
              
              // Debounce the filter update
              debounceTimerRef.current = setTimeout(() => {
                isInternalUpdateRef.current = true;
                const updatedFilters = { ...localFilters, bankSearch: newValue };
                setLocalFilters(updatedFilters);
                onFilterChange(updatedFilters);
              }, 300);
            }}
            className="pl-10 pr-10 h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm shadow-sm transition-all outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 disabled:cursor-not-allowed disabled:opacity-50"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                if (debounceTimerRef.current) {
                  clearTimeout(debounceTimerRef.current);
                }
                isInternalUpdateRef.current = true;
                const clearedFilters = { ...localFilters, bankSearch: '' };
                setLocalFilters(clearedFilters);
                onFilterChange(clearedFilters);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-0.5"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <Separator />

      {/* APR Range */}
      <div>
        <Label className="text-sm font-medium text-[#111827] mb-3 block">
          APR Range
        </Label>
        <div className="px-1">
          <Slider
            value={localFilters.aprRange}
            onValueChange={(value) => handleFilterChange({ aprRange: value as [number, number] })}
            min={0}
            max={20}
            step={0.5}
            className="mb-2"
          />
          <div className="flex justify-between text-sm text-[#6B7280]">
            <span>{localFilters.aprRange[0]}%</span>
            <span>{localFilters.aprRange[1]}%</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Minimum Income Range */}
      <div>
        <Label className="text-sm font-medium text-[#111827] mb-3 block">
          Minimum Income
        </Label>
        <div className="px-1">
          <Slider
            value={localFilters.minIncomeRange}
            onValueChange={(value) => handleFilterChange({ minIncomeRange: value as [number, number] })}
            min={0}
            max={200000}
            step={5000}
            className="mb-2"
          />
          <div className="flex justify-between text-sm text-[#6B7280]">
            <span>{formatCurrency(localFilters.minIncomeRange[0])}</span>
            <span>{formatCurrency(localFilters.minIncomeRange[1])}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Credit Score Range */}
      <div>
        <Label className="text-sm font-medium text-[#111827] mb-3 block">
          Minimum Credit Score
        </Label>
        <div className="px-1">
          <Slider
            value={localFilters.creditScoreRange}
            onValueChange={(value) => handleFilterChange({ creditScoreRange: value as [number, number] })}
            min={300}
            max={900}
            step={10}
            className="mb-2"
          />
          <div className="flex justify-between text-sm text-[#6B7280]">
            <span>{localFilters.creditScoreRange[0]}</span>
            <span>{localFilters.creditScoreRange[1]}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Loan Type Checkboxes */}
      <div>
        <Label className="text-sm font-medium text-[#111827] mb-3 block">
          Loan Type
        </Label>
        <div className="space-y-3">
          {LOAN_TYPES.map((type) => (
            <div key={type} className="flex items-center space-x-2">
              <Checkbox
                id={`type-${type}`}
                checked={localFilters.selectedTypes.includes(type)}
                onCheckedChange={(checked) => handleLoanTypeChange(type, checked as boolean)}
              />
              <Label
                htmlFor={`type-${type}`}
                className="text-sm text-[#6B7280] cursor-pointer"
              >
                {LOAN_TYPE_LABELS[type]}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* Clear Filters Button */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          onClick={handleClearFilters}
          className="w-full"
        >
          <X className="h-4 w-4 mr-2" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 flex-shrink-0">
        <div className="sticky top-24 bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-[#111827]">Filters</h2>
            <span className="text-sm text-[#6B7280]">{productCount} products</span>
          </div>
          <FilterContent />
        </div>
      </aside>

      {/* Mobile Filter Button & Sheet */}
      <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button className="shadow-lg bg-[#2563EB] hover:bg-[#1d4ed8]">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 bg-white text-[#2563EB] rounded-full w-5 h-5 text-xs flex items-center justify-center">
                  !
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl">
            <SheetHeader className="pb-4">
              <div className="flex items-center justify-between">
                <SheetTitle>Filters</SheetTitle>
                <span className="text-sm text-[#6B7280]">{productCount} products</span>
              </div>
            </SheetHeader>
            <div className="overflow-y-auto h-[calc(100%-60px)] pb-20">
              <FilterContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

