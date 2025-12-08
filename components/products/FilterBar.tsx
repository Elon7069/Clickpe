'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { DEFAULT_FILTERS, LOAN_TYPE_LABELS, type FilterState, type LoanType } from '@/types';

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  productCount: number;
}

const LOAN_TYPES: LoanType[] = ['personal', 'education', 'vehicle', 'home', 'credit_line', 'debt_consolidation'];

export function FilterBar({ filters, onFilterChange, productCount }: FilterBarProps) {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);
  const [searchInput, setSearchInput] = useState(filters.bankSearch);
  const [mobileOpen, setMobileOpen] = useState(false);
  const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const isInternalUpdateRef = React.useRef(false);

  useEffect(() => {
    if (!isInternalUpdateRef.current) {
      setLocalFilters(filters);
      setSearchInput(filters.bankSearch);
    }
    isInternalUpdateRef.current = false;
  }, [filters]);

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

  return (
    <>
      {/* Desktop Filter Bar */}
      <div className="hidden lg:block mb-6">
        <div className="bg-card rounded-lg border p-6 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Filters</h2>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">{productCount} products</span>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Search Bank */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search bank..."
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
                className="pl-10 h-10"
              />
            </div>

            {/* Loan Type Dropdown */}
            <Select
              value={localFilters.selectedTypes.length === 1 ? localFilters.selectedTypes[0] : 'all'}
              onValueChange={(value) => {
                if (value === 'all') {
                  handleFilterChange({ selectedTypes: [] });
                } else {
                  handleFilterChange({ selectedTypes: [value as LoanType] });
                }
              }}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Loan Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {LOAN_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {LOAN_TYPE_LABELS[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* APR Range */}
            <Select
              value={`${localFilters.aprRange[0]}-${localFilters.aprRange[1]}`}
              onValueChange={(value) => {
                const [min, max] = value.split('-').map(Number);
                handleFilterChange({ aprRange: [min, max] });
              }}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="APR Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0-20">All APR</SelectItem>
                <SelectItem value="0-8">Below 8%</SelectItem>
                <SelectItem value="8-12">8% - 12%</SelectItem>
                <SelectItem value="12-16">12% - 16%</SelectItem>
                <SelectItem value="16-20">Above 16%</SelectItem>
              </SelectContent>
            </Select>

            {/* Income Range */}
            <Select
              value={`${localFilters.minIncomeRange[0]}-${localFilters.minIncomeRange[1]}`}
              onValueChange={(value) => {
                const [min, max] = value.split('-').map(Number);
                handleFilterChange({ minIncomeRange: [min, max] });
              }}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Min Income" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0-200000">All Income</SelectItem>
                <SelectItem value="0-25000">Below ₹25K</SelectItem>
                <SelectItem value="25000-50000">₹25K - ₹50K</SelectItem>
                <SelectItem value="50000-100000">₹50K - ₹1L</SelectItem>
                <SelectItem value="100000-200000">Above ₹1L</SelectItem>
              </SelectContent>
            </Select>

            {/* Credit Score Range */}
            <Select
              value={`${localFilters.creditScoreRange[0]}-${localFilters.creditScoreRange[1]}`}
              onValueChange={(value) => {
                const [min, max] = value.split('-').map(Number);
                handleFilterChange({ creditScoreRange: [min, max] });
              }}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Credit Score" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="300-900">All Scores</SelectItem>
                <SelectItem value="300-650">Below 650</SelectItem>
                <SelectItem value="650-700">650 - 700</SelectItem>
                <SelectItem value="700-750">700 - 750</SelectItem>
                <SelectItem value="750-900">Above 750</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Mobile Filter Button & Sheet */}
      <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button className="shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground h-12 px-6 rounded-full">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              <span className="text-base font-medium">Filters</span>
              {hasActiveFilters && (
                <span className="ml-2 bg-background text-primary rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold">
                  {localFilters.selectedTypes.length + 
                   (searchInput ? 1 : 0) + 
                   (localFilters.aprRange[0] !== DEFAULT_FILTERS.aprRange[0] || localFilters.aprRange[1] !== DEFAULT_FILTERS.aprRange[1] ? 1 : 0) +
                   (localFilters.minIncomeRange[0] !== DEFAULT_FILTERS.minIncomeRange[0] || localFilters.minIncomeRange[1] !== DEFAULT_FILTERS.minIncomeRange[1] ? 1 : 0) +
                   (localFilters.creditScoreRange[0] !== DEFAULT_FILTERS.creditScoreRange[0] || localFilters.creditScoreRange[1] !== DEFAULT_FILTERS.creditScoreRange[1] ? 1 : 0)}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[92vh] rounded-t-3xl p-0">
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="px-6 py-6 border-b bg-muted/20">
                <div className="flex items-center justify-between">
                  <SheetTitle className="text-xl font-bold">Filters</SheetTitle>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">{productCount} products</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setMobileOpen(false)}
                      className="h-8 w-8 rounded-full"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Filter Content */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
                {/* Search Bank */}
                <div>
                  <Label htmlFor="mobile-search" className="text-base font-semibold mb-4 block">
                    Search Bank
                  </Label>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="mobile-search"
                      placeholder="Search bank name..."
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
                      className="pl-12 h-12 text-base rounded-xl border-2"
                    />
                  </div>
                </div>

                {/* Loan Type */}
                <div>
                  <Label className="text-base font-semibold mb-4 block">Loan Type</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {LOAN_TYPES.map((type) => (
                      <div key={type} className="flex items-center space-x-3 p-3 rounded-xl border bg-card hover:bg-muted/50 transition-colors">
                        <Checkbox
                          id={`mobile-type-${type}`}
                          checked={localFilters.selectedTypes.includes(type)}
                          onCheckedChange={(checked) => handleLoanTypeChange(type, checked as boolean)}
                          className="h-5 w-5"
                        />
                        <Label htmlFor={`mobile-type-${type}`} className="text-sm font-medium cursor-pointer flex-1">
                          {LOAN_TYPE_LABELS[type]}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* APR Range */}
                <div>
                  <Label className="text-base font-semibold mb-4 block">APR Range</Label>
                  <Select
                    value={`${localFilters.aprRange[0]}-${localFilters.aprRange[1]}`}
                    onValueChange={(value) => {
                      const [min, max] = value.split('-').map(Number);
                      handleFilterChange({ aprRange: [min, max] });
                    }}
                  >
                    <SelectTrigger className="h-12 text-base rounded-xl border-2">
                      <SelectValue placeholder="Select APR Range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-20">All APR Rates</SelectItem>
                      <SelectItem value="0-8">Below 8%</SelectItem>
                      <SelectItem value="8-12">8% - 12%</SelectItem>
                      <SelectItem value="12-16">12% - 16%</SelectItem>
                      <SelectItem value="16-20">Above 16%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Income Range */}
                <div>
                  <Label className="text-base font-semibold mb-4 block">Minimum Income</Label>
                  <Select
                    value={`${localFilters.minIncomeRange[0]}-${localFilters.minIncomeRange[1]}`}
                    onValueChange={(value) => {
                      const [min, max] = value.split('-').map(Number);
                      handleFilterChange({ minIncomeRange: [min, max] });
                    }}
                  >
                    <SelectTrigger className="h-12 text-base rounded-xl border-2">
                      <SelectValue placeholder="Select Income Range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-200000">All Income Levels</SelectItem>
                      <SelectItem value="0-25000">Below ₹25K</SelectItem>
                      <SelectItem value="25000-50000">₹25K - ₹50K</SelectItem>
                      <SelectItem value="50000-100000">₹50K - ₹1L</SelectItem>
                      <SelectItem value="100000-200000">Above ₹1L</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Credit Score Range */}
                <div>
                  <Label className="text-base font-semibold mb-4 block">Credit Score</Label>
                  <Select
                    value={`${localFilters.creditScoreRange[0]}-${localFilters.creditScoreRange[1]}`}
                    onValueChange={(value) => {
                      const [min, max] = value.split('-').map(Number);
                      handleFilterChange({ creditScoreRange: [min, max] });
                    }}
                  >
                    <SelectTrigger className="h-12 text-base rounded-xl border-2">
                      <SelectValue placeholder="Select Credit Score" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="300-900">All Credit Scores</SelectItem>
                      <SelectItem value="300-650">Below 650</SelectItem>
                      <SelectItem value="650-700">650 - 700</SelectItem>
                      <SelectItem value="700-750">700 - 750</SelectItem>
                      <SelectItem value="750-900">Above 750</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="px-6 py-6 border-t bg-muted/20 space-y-3">
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    onClick={handleClearFilters}
                    className="w-full h-12 text-base rounded-xl"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Clear All Filters
                  </Button>
                )}
                <Button
                  onClick={() => setMobileOpen(false)}
                  className="w-full h-12 text-base rounded-xl"
                >
                  Apply Filters ({productCount} products)
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

