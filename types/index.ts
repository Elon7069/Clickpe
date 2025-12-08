// Re-export all types and schemas from the organized structure
export * from './database.types';
export * from '../lib/validations/schemas';

// Chat API response interface (not in validation schemas as it's a return type)
export interface ChatResponse {
  message: string;
  sessionId?: string;
  error?: string;
}

// ============================================
// UI Types
// ============================================

// Badge types for product cards
export interface ProductBadge {
  label: string;
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
  colorClass: string;
}

// Filter state for products page
export interface FilterState {
  bankSearch: string;
  aprRange: [number, number];
  minIncomeRange: [number, number];
  creditScoreRange: [number, number];
  selectedTypes: LoanType[];
}

// Default filter values
export const DEFAULT_FILTERS: FilterState = {
  bankSearch: '',
  aprRange: [0, 20],
  minIncomeRange: [0, 200000],
  creditScoreRange: [300, 900],
  selectedTypes: [],
};

// Loan type display labels
export const LOAN_TYPE_LABELS: Record<LoanType, string> = {
  personal: 'Personal Loan',
  education: 'Education Loan',
  vehicle: 'Vehicle Loan',
  home: 'Home Loan',
  credit_line: 'Credit Line',
  debt_consolidation: 'Debt Consolidation',
};

// Full database types are in types/database.types.ts and re-exported above

