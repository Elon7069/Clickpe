// Generated TypeScript types for ClickPe Database Schema
// Auto-generated on: ${new Date().toISOString()}

// ============================================
// Core Database Row Types
// ============================================

export interface User {
  id: string;
  email: string;
  display_name: string;
  phone: string | null;
  date_of_birth: string | null; // ISO date string
  annual_income: number | null;
  credit_score: number | null;
  employment_type: 'salaried' | 'self_employed' | 'business' | 'retired' | 'student' | null;
  preferred_loan_types: string[] | null;
  avatar_url: string | null;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
  deleted_at: string | null;
}

export interface Product {
  id: string;
  name: string;
  bank: string;
  type: 'personal' | 'education' | 'vehicle' | 'home' | 'credit_line' | 'debt_consolidation';
  rate_apr: number;
  min_income: number;
  min_credit_score: number;
  tenure_min_months: number;
  tenure_max_months: number;
  processing_fee_pct: number;
  prepayment_allowed: boolean;
  disbursal_speed: 'fast' | 'standard' | 'slow';
  docs_level: 'minimal' | 'standard' | 'extensive';
  summary: string;
  faq: Record<string, unknown> | null;
  terms: Record<string, unknown> | null;
  created_at: string;
}

export interface UserProductMatch {
  id: string;
  user_id: string;
  product_id: string;
  match_score: number; // 0-100
  match_reasons: string[]; // JSONB array
  is_eligible: boolean;
  calculated_at: string;
  created_at: string;
}

export interface AIChatMessage {
  id: string;
  user_id: string;
  product_id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface UserProductView {
  id: string;
  user_id: string;
  product_id: string;
  view_duration_seconds: number | null;
  source: 'dashboard' | 'all_products' | 'search' | null;
  device_type: 'mobile' | 'tablet' | 'desktop' | null;
  created_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  preferred_banks: string[] | null;
  max_apr_willing: number | null;
  min_tenure_months: number | null;
  max_tenure_months: number | null;
  loan_purpose: string | null;
  preferred_disbursal_speed: 'fast' | 'standard' | 'slow' | null;
  notifications_enabled: boolean;
  email_notifications: boolean;
  sms_notifications: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================
// Database Insert Types (without generated fields)
// ============================================

export type UserInsert = Omit<User, 'created_at' | 'updated_at'>;
export type ProductInsert = Omit<Product, 'id' | 'created_at'>;
export type UserProductMatchInsert = Omit<UserProductMatch, 'id' | 'created_at' | 'calculated_at'>;
export type AIChatMessageInsert = Omit<AIChatMessage, 'id' | 'created_at'>;
export type UserProductViewInsert = Omit<UserProductView, 'id' | 'created_at'>;
export type UserPreferencesInsert = Omit<UserPreferences, 'id' | 'created_at' | 'updated_at'>;

// ============================================
// Database Update Types (all fields optional except id)
// ============================================

export type UserUpdate = Partial<Omit<User, 'id' | 'created_at'>>;
export type ProductUpdate = Partial<Omit<Product, 'id' | 'created_at'>>;
export type UserProductMatchUpdate = Partial<Omit<UserProductMatch, 'id' | 'user_id' | 'product_id' | 'created_at'>>;
export type AIChatMessageUpdate = Partial<Omit<AIChatMessage, 'id' | 'created_at'>>;
export type UserProductViewUpdate = Partial<Omit<UserProductView, 'id' | 'created_at'>>;
export type UserPreferencesUpdate = Partial<Omit<UserPreferences, 'id' | 'user_id' | 'created_at'>>;

// ============================================
// View Types
// ============================================

// ============================================
// API Response Types
// ============================================

export interface EligibilityCheck {
  isEligible: boolean;
  profileComplete: boolean;
  matchesPreference: boolean;
  userIncome?: number;
  userCreditScore?: number;
  requiredIncome: number;
  requiredCreditScore: number;
  reasons: string[];
  message: string;
}

export interface ProductWithBadges extends Product {
  has_low_apr: boolean;
  has_no_prepayment_fee: boolean;
  has_fast_disbursal: boolean;
  has_flexible_tenure: boolean;
  has_low_docs: boolean;
}

export interface UserDashboardSummary {
  user_id: string;
  display_name: string;
  email: string;
  annual_income: number | null;
  credit_score: number | null;
  employment_type: string | null;
  total_eligible_matches: number;
  products_viewed: number;
  chat_sessions: number;
  last_login: string | null;
  member_since: string;
}

// ============================================
// Function Return Types
// ============================================

export interface MatchScoreResult {
  score: number;
  eligible: boolean;
  reasons: string[];
}

export interface TopProductForUser extends Product {
  match_score: number;
  match_reasons: string[];
  is_eligible: boolean;
}

// Product with match data (for displaying personalized products)
export type ProductWithMatch = Product & {
  match_score?: number;
  match_reasons?: string[];
  is_eligible?: boolean;
};

// ============================================
// Supabase Database Type Definition
// ============================================

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: UserInsert;
        Update: UserUpdate;
      };
      products: {
        Row: Product;
        Insert: ProductInsert;
        Update: ProductUpdate;
      };
      user_product_matches: {
        Row: UserProductMatch;
        Insert: UserProductMatchInsert;
        Update: UserProductMatchUpdate;
      };
      ai_chat_messages: {
        Row: AIChatMessage;
        Insert: AIChatMessageInsert;
        Update: AIChatMessageUpdate;
      };
      user_product_views: {
        Row: UserProductView;
        Insert: UserProductViewInsert;
        Update: UserProductViewUpdate;
      };
      user_preferences: {
        Row: UserPreferences;
        Insert: UserPreferencesInsert;
        Update: UserPreferencesUpdate;
      };
    };
    Views: {
      products_with_computed_badges: {
        Row: ProductWithBadges;
      };
      user_dashboard_summary: {
        Row: UserDashboardSummary;
      };
    };
    Functions: {
      calculate_match_score: {
        Args: { p_user_id: string; p_product_id: string };
        Returns: MatchScoreResult;
      };
      recalculate_user_matches: {
        Args: { p_user_id: string };
        Returns: number;
      };
      get_top_products_for_user: {
        Args: { p_user_id: string; p_limit?: number };
        Returns: TopProductForUser[];
      };
    };
  };
}

