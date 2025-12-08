import { z } from 'zod';

// ============================================
// Enum Schemas
// ============================================

export const EmploymentTypeEnum = z.enum(['salaried', 'self_employed', 'business', 'retired', 'student']);
export const LoanTypeEnum = z.enum(['personal', 'education', 'vehicle', 'home', 'credit_line', 'debt_consolidation']);
export const DisbursalSpeedEnum = z.enum(['fast', 'standard', 'slow']);
export const DocsLevelEnum = z.enum(['minimal', 'standard', 'extensive']);
export const ChatRoleEnum = z.enum(['user', 'assistant']);
export const ViewSourceEnum = z.enum(['dashboard', 'all_products', 'search']);
export const DeviceTypeEnum = z.enum(['mobile', 'tablet', 'desktop']);

// ============================================
// User Schema
// ============================================

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  display_name: z.string().min(1, 'Display name is required'),
  phone: z.string().nullable(),
  date_of_birth: z.string().nullable(),
  annual_income: z.number().min(0).nullable(),
  credit_score: z.number().int().min(300).max(900).nullable(),
  employment_type: EmploymentTypeEnum.nullable(),
  preferred_loan_types: z.array(z.string()).nullable(),
  avatar_url: z.string().url().nullable(),
  email_verified: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
  last_login_at: z.string().nullable(),
  deleted_at: z.string().nullable(),
});

// UserInsertSchema and UserUpdateSchema removed - not used in the application

export const UserProfileUpdateSchema = z.object({
  display_name: z.string().min(1).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number (must be 10 digits starting with 6-9)').optional().or(z.literal('')),
  date_of_birth: z.string().optional(),
  annual_income: z.number().min(0).optional(),
  credit_score: z.number().int().min(300).max(900).optional(),
  employment_type: EmploymentTypeEnum.optional(),
  preferred_loan_types: z.array(LoanTypeEnum).optional(),
  avatar_url: z.string().url().optional(),
});

// ============================================
// Product Schema
// ============================================

export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Product name is required'),
  bank: z.string().min(1, 'Bank name is required'),
  type: LoanTypeEnum,
  rate_apr: z.number().min(0).max(100),
  min_income: z.number().min(0),
  min_credit_score: z.number().int().min(300).max(900),
  tenure_min_months: z.number().int().min(1),
  tenure_max_months: z.number().int().min(1),
  processing_fee_pct: z.number().min(0).max(10),
  prepayment_allowed: z.boolean(),
  disbursal_speed: DisbursalSpeedEnum,
  docs_level: DocsLevelEnum,
  summary: z.string().min(10, 'Summary must be at least 10 characters'),
  faq: z.record(z.string(), z.unknown()).nullable(),
  terms: z.record(z.string(), z.unknown()).nullable(),
  created_at: z.string().optional(),
});

// ProductInsertSchema and ProductUpdateSchema removed - not used in the application

// UserProductMatchSchema removed - not used in the application

// ============================================
// AI Chat Message Schema
// ============================================

export const AIChatMessageSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  product_id: z.string().uuid(),
  session_id: z.string().uuid(),
  role: ChatRoleEnum,
  content: z.string().min(1, 'Message content is required'),
  created_at: z.string(),
});

// AIChatMessageInsertSchema removed - not used in the application

// UserProductViewSchema and UserProductViewInsertSchema removed - not used in the application

// UserPreferencesSchema, UserPreferencesInsertSchema, and UserPreferencesUpdateSchema removed - not used in the application

// ============================================
// API Request/Response Schemas
// ============================================

export const ChatRequestSchema = z.object({
  productId: z.string().uuid(),
  message: z.string().min(1).max(2000),
  sessionId: z.string().uuid(),
  history: z.array(
    z.object({
      role: ChatRoleEnum,
      content: z.string(),
    })
  ).default([]),
});

// ChatResponseSchema removed - not used in the application

// ProductFilterSchema removed - not used in the application (client-side state management)

export const TrackViewSchema = z.object({
  productId: z.string().uuid(),
  viewDuration: z.number().int().min(0).optional(),
  source: ViewSourceEnum,
  deviceType: DeviceTypeEnum.optional(),
});

// ============================================
// Type Exports
// ============================================

// ============================================
// Type Exports (Only for used schemas)
// ============================================

export type EmploymentType = z.infer<typeof EmploymentTypeEnum>;
export type LoanType = z.infer<typeof LoanTypeEnum>;
export type DisbursalSpeed = z.infer<typeof DisbursalSpeedEnum>;
export type DocsLevel = z.infer<typeof DocsLevelEnum>;
export type ChatRole = z.infer<typeof ChatRoleEnum>;
export type ViewSource = z.infer<typeof ViewSourceEnum>;
export type DeviceType = z.infer<typeof DeviceTypeEnum>;

export type UserType = z.infer<typeof UserSchema>;
export type UserProfileUpdate = z.infer<typeof UserProfileUpdateSchema>;

export type ProductType = z.infer<typeof ProductSchema>;

export type AIChatMessageType = z.infer<typeof AIChatMessageSchema>;

export type ChatRequest = z.infer<typeof ChatRequestSchema>;
export type TrackView = z.infer<typeof TrackViewSchema>;

