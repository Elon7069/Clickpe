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
      <div className="hidden lg:block">
        <div className="w-full bg-white p-4 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-gray-100">
          <div className="flex items-center gap-3">
            {/* Search Bank */}
            <div className="relative w-[280px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <Input
                placeholder="Search banks..."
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
                className="pl-10 h-10 border-gray-200 shadow-sm"
              />
            </div>

            {/* Loan Type Dropdown */}
            <div className="w-[180px]">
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
                <SelectTrigger className="h-10 border-gray-200 shadow-sm">
                  <SelectValue placeholder="Loan Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Loan Types</SelectItem>
                  {LOAN_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {LOAN_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* APR Range */}
            <div className="w-[180px]">
              <Select
                value={`${localFilters.aprRange[0]}-${localFilters.aprRange[1]}`}
                onValueChange={(value) => {
                  const [min, max] = value.split('-').map(Number);
                  handleFilterChange({ aprRange: [min, max] });
                }}
              >
                <SelectTrigger className="h-10 border-gray-200 shadow-sm">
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
            </div>

            {/* Income Range */}
            <div className="w-[180px]">
              <Select
                value={`${localFilters.minIncomeRange[0]}-${localFilters.minIncomeRange[1]}`}
                onValueChange={(value) => {
                  const [min, max] = value.split('-').map(Number);
                  handleFilterChange({ minIncomeRange: [min, max] });
                }}
              >
                <SelectTrigger className="h-10 border-gray-200 shadow-sm">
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
            </div>

            {/* Credit Score Range */}
            <div className="w-[180px]">
              <Select
                value={`${localFilters.creditScoreRange[0]}-${localFilters.creditScoreRange[1]}`}
                onValueChange={(value) => {
                  const [min, max] = value.split('-').map(Number);
                  handleFilterChange({ creditScoreRange: [min, max] });
                }}
              >
                <SelectTrigger className="h-10 border-gray-200 shadow-sm">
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

            {/* Product Count & Clear Filters */}
            <div className="ml-auto flex items-center gap-3">
              <span className="text-sm text-gray-500">{productCount} products</span>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                  className="h-9 text-gray-600 hover:text-gray-900"
                >
                  <X className="h-4 w-4 mr-1.5" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Button & Sheet */}
      <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button className="shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground h-12">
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
                <SheetTitle>Filters</SheetTitle>
                <span className="text-sm text-muted-foreground">{productCount} products</span>
              </div>
            </SheetHeader>
            <div className="overflow-y-auto h-[calc(100%-60px)] pb-20 space-y-6">
              {/* Mobile filter content - simplified */}
              <div>
                <Label htmlFor="mobile-search" className="text-sm font-medium mb-2 block">
                  Search Bank
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="mobile-search"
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
              </div>

              <div>
                <Label className="text-sm font-medium mb-3 block">Loan Type</Label>
                <div className="space-y-3">
                  {LOAN_TYPES.map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`mobile-type-${type}`}
                        checked={localFilters.selectedTypes.includes(type)}
                        onCheckedChange={(checked) => handleLoanTypeChange(type, checked as boolean)}
                      />
                      <Label htmlFor={`mobile-type-${type}`} className="text-sm cursor-pointer">
                        {LOAN_TYPE_LABELS[type]}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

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
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

