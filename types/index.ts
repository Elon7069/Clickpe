import { z } from 'zod';

// Re-export all types and schemas from the new organized structure
export * from './database.types';
export * from '../lib/validations/schemas';

// ============================================
// Backward Compatibility Exports
// ============================================

// Keep existing exports for backward compatibility
export const LoanTypeEnum = z.enum([
  'personal',
  'education',
  'vehicle',
  'home',
  'credit_line',
  'debt_consolidation'
]);

export const DisbursalSpeedEnum = z.enum(['fast', 'standard', 'slow']);
export const DocsLevelEnum = z.enum(['minimal', 'standard', 'extensive']);
export const ChatRoleEnum = z.enum(['user', 'assistant']);

export type LoanType = z.infer<typeof LoanTypeEnum>;
export type DisbursalSpeed = z.infer<typeof DisbursalSpeedEnum>;
export type DocsLevel = z.infer<typeof DocsLevelEnum>;
export type ChatRole = z.infer<typeof ChatRoleEnum>;

// Product schema (backward compatible)
export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  bank: z.string(),
  type: LoanTypeEnum,
  rate_apr: z.number(),
  min_income: z.number(),
  min_credit_score: z.number().int(),
  tenure_min_months: z.number().int(),
  tenure_max_months: z.number().int(),
  processing_fee_pct: z.number(),
  prepayment_allowed: z.boolean(),
  disbursal_speed: DisbursalSpeedEnum,
  docs_level: DocsLevelEnum,
  summary: z.string(),
  faq: z.record(z.string(), z.string()).nullable(),
  terms: z.record(z.string(), z.unknown()).nullable(),
  created_at: z.string().optional(),
});

export type Product = z.infer<typeof ProductSchema>;

// User schema (backward compatible - basic version)
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  display_name: z.string(),
  created_at: z.string().optional(),
});

export type User = z.infer<typeof UserSchema>;

// AI Chat Message schema (backward compatible)
export const AIChatMessageSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  product_id: z.string().uuid(),
  role: ChatRoleEnum,
  content: z.string(),
  created_at: z.string(),
});

export type AIChatMessage = z.infer<typeof AIChatMessageSchema>;

// Chat API request schema (backward compatible)
export const ChatRequestSchema = z.object({
  productId: z.string().uuid(),
  message: z.string().min(1).max(2000),
  history: z.array(
    z.object({
      role: ChatRoleEnum,
      content: z.string(),
    })
  ).default([]),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;

// Chat API response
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

// ============================================
// Supabase Database Types (Backward Compatible)
// ============================================

// Note: Full database types are now in types/database.types.ts
// This export is kept for backward compatibility
export interface Database {
  public: {
    Tables: {
      products: {
        Row: Product;
        Insert: Omit<Product, 'id' | 'created_at'>;
        Update: Partial<Omit<Product, 'id'>>;
      };
      users: {
        Row: User;
        Insert: Omit<User, 'created_at'>;
        Update: Partial<Omit<User, 'id'>>;
      };
      ai_chat_messages: {
        Row: AIChatMessage;
        Insert: Omit<AIChatMessage, 'id' | 'created_at'>;
        Update: Partial<Omit<AIChatMessage, 'id'>>;
      };
    };
  };
}

