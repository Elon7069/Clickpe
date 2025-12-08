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
      {/* Bank Search */}
      <div>
        <Label htmlFor="bank-search" className="text-sm font-medium mb-2 block">
          Search Bank
        </Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
          <Input
            id="bank-search"
            type="text"
            placeholder="Type bank name..."
            value={searchInput}
            onChange={(e) => {
              const newValue = e.target.value;
              setSearchInput(newValue);
              
              if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
              }
              
              debounceTimerRef.current = setTimeout(() => {
                isInternalUpdateRef.current = true;
                const updatedFilters = { ...localFilters, bankSearch: newValue };
                setLocalFilters(updatedFilters);
                onFilterChange(updatedFilters);
              }, 300);
            }}
            className="pl-10 pr-10 h-11"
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
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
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
        <Label className="text-sm font-medium mb-3 block">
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
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{localFilters.aprRange[0]}%</span>
            <span>{localFilters.aprRange[1]}%</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Minimum Income Range */}
      <div>
        <Label className="text-sm font-medium mb-3 block">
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
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{formatCurrency(localFilters.minIncomeRange[0])}</span>
            <span>{formatCurrency(localFilters.minIncomeRange[1])}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Credit Score Range */}
      <div>
        <Label className="text-sm font-medium mb-3 block">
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
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{localFilters.creditScoreRange[0]}</span>
            <span>{localFilters.creditScoreRange[1]}</span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Loan Type Checkboxes */}
      <div>
        <Label className="text-sm font-medium mb-3 block">
          Loan Type
        </Label>
        <div className="space-y-3">
          {LOAN_TYPES.map((type) => (
            <div key={type} className="flex items-center space-x-2">
              <Checkbox
                id={`type-${type}`}
                checked={localFilters.selectedTypes.includes(type)}
                onCheckedChange={(checked) => handleLoanTypeChange(type, checked as boolean)}
                className="focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              />
              <Label
                htmlFor={`type-${type}`}
                className="text-sm text-muted-foreground cursor-pointer"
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
          className="w-full h-11"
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
      <aside className="hidden lg:block w-64 flex-shrink-0">
        <div className="sticky top-24 bg-card rounded-md border shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Filters</h2>
            <span className="text-sm text-muted-foreground">{productCount} products</span>
          </div>
          <FilterContent />
        </div>
      </aside>

      {/* Mobile Filter Button & Sheet */}
      <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button className="shadow-lg bg-primary hover:opacity-90 text-primary-foreground h-11 min-h-[44px] transition-opacity px-6">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 bg-background text-primary rounded-full w-5 h-5 text-xs flex items-center justify-center">
                  !
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl">
            <SheetHeader className="pb-4">
              <div className="flex items-center justify-between">
                <SheetTitle className="text-foreground">Filters</SheetTitle>
                <span className="text-sm text-muted-foreground">{productCount} products</span>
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

