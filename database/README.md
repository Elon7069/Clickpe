# ClickPe Database Schema Documentation

**Last Updated:** ${new Date().toISOString()}

## Overview

The ClickPe loan products dashboard uses a PostgreSQL database hosted on Supabase. The schema is designed to support personalized loan recommendations, user tracking, AI chat interactions, and comprehensive product filtering.

## Database Architecture

### ER Diagram (Text Representation)

```
┌─────────────────┐
│  auth.users     │ (Supabase Auth)
│  (id, email)    │
└────────┬────────┘
         │ 1:1
         ▼
┌─────────────────────────────┐
│  users                      │
│  - id (PK, FK → auth.users) │
│  - email                    │
│  - display_name             │
│  - annual_income            │
│  - credit_score             │
│  - employment_type          │
│  - preferred_loan_types[]   │
│  - phone, dob, avatar       │
│  - timestamps               │
└──────────┬──────────────────┘
           │
           ├──────── 1:many ──────┐
           │                      │
           ▼                      ▼
┌──────────────────────┐  ┌─────────────────────┐
│ user_product_matches │  │ user_preferences    │
│ - user_id (FK)       │  │ - user_id (FK, UQ)  │
│ - product_id (FK)    │  │ - preferred_banks[] │
│ - match_score        │  │ - max_apr_willing   │
│ - match_reasons[]    │  │ - tenure prefs      │
│ - is_eligible        │  │ - notifications     │
└──────────┬───────────┘  └─────────────────────┘
           │
           │ many:1
           ▼
┌─────────────────────────┐
│  products               │
│  - id (PK)              │
│  - name, bank           │
│  - type, rate_apr       │
│  - min_income           │
│  - min_credit_score     │
│  - tenure, fees         │
│  - features (JSONB)     │
│  - faq (JSONB)          │
└──────────┬──────────────┘
           │
           ├──────── 1:many ──────┐
           │                      │
           ▼                      ▼
┌──────────────────────┐  ┌─────────────────────┐
│ ai_chat_messages     │  │ user_product_views  │
│ - user_id (FK)       │  │ - user_id (FK)      │
│ - product_id (FK)    │  │ - product_id (FK)   │
│ - session_id         │  │ - view_duration     │
│ - role, content      │  │ - source, device    │
└──────────────────────┘  └─────────────────────┘
```

## Table Schemas

### 1. users

**Purpose:** Store user authentication and profile information

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, FK → auth.users(id) | User ID from Supabase Auth |
| email | TEXT | NOT NULL | User email address |
| display_name | TEXT | NOT NULL | User's display name |
| phone | TEXT | nullable | Contact phone number |
| date_of_birth | DATE | nullable | Date of birth |
| annual_income | NUMERIC(12,2) | nullable, ≥0 | Annual income in INR |
| credit_score | INTEGER | nullable, 300-900 | CIBIL/credit score |
| employment_type | TEXT | CHECK constraint | One of: salaried, self_employed, business, retired, student |
| preferred_loan_types | TEXT[] | nullable | Array of preferred loan types |
| avatar_url | TEXT | nullable | Profile picture URL |
| email_verified | BOOLEAN | DEFAULT false | Email verification status |
| created_at | TIMESTAMPTZ | DEFAULT now() | Account creation timestamp |
| updated_at | TIMESTAMPTZ | DEFAULT now() | Last profile update |
| last_login_at | TIMESTAMPTZ | nullable | Last login timestamp |
| deleted_at | TIMESTAMPTZ | nullable | Soft delete timestamp |

**Indexes:**
- `idx_users_email` ON (email)
- `idx_users_created_at` ON (created_at)
- `idx_users_deleted_at` ON (deleted_at) WHERE deleted_at IS NULL

**Triggers:**
- Auto-update `updated_at` on UPDATE
- Recalculate match scores when `annual_income` or `credit_score` changes

---

### 2. products

**Purpose:** Store all loan product information

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK, DEFAULT gen_random_uuid() | Product ID |
| name | TEXT | NOT NULL | Product name |
| bank | TEXT | NOT NULL | Bank/lender name |
| type | TEXT | CHECK constraint | One of: personal, education, vehicle, home, credit_line, debt_consolidation |
| rate_apr | NUMERIC | NOT NULL | Annual percentage rate |
| min_income | NUMERIC | NOT NULL | Minimum income requirement |
| min_credit_score | INTEGER | NOT NULL | Minimum credit score |
| tenure_min_months | INTEGER | NOT NULL | Minimum tenure in months |
| tenure_max_months | INTEGER | NOT NULL | Maximum tenure in months |
| processing_fee_pct | NUMERIC | NOT NULL | Processing fee percentage |
| prepayment_allowed | BOOLEAN | DEFAULT false | Prepayment allowed flag |
| disbursal_speed | TEXT | CHECK constraint | One of: fast, standard, slow |
| docs_level | TEXT | CHECK constraint | One of: minimal, standard, extensive |
| summary | TEXT | NOT NULL | Product summary |
| faq | JSONB | nullable | Frequently asked questions |
| terms | JSONB | nullable | Terms and conditions |
| created_at | TIMESTAMPTZ | DEFAULT now() | Creation timestamp |

**Indexes:**
- `idx_products_bank` ON (bank)
- `idx_products_type` ON (type)
- `idx_products_rate_apr` ON (rate_apr)
- `idx_products_min_income` ON (min_income)
- `idx_products_min_credit_score` ON (min_credit_score)
- `idx_products_type_apr` ON (type, rate_apr)

---

### 3. user_product_matches

**Purpose:** Store pre-calculated match scores for personalized recommendations

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Match record ID |
| user_id | UUID | FK → users(id), NOT NULL | User ID |
| product_id | UUID | FK → products(id), NOT NULL | Product ID |
| match_score | NUMERIC(5,2) | CHECK 0-100 | Calculated match score |
| match_reasons | JSONB | DEFAULT '[]' | Array of match reasons |
| is_eligible | BOOLEAN | DEFAULT true | Eligibility flag |
| calculated_at | TIMESTAMPTZ | DEFAULT now() | Calculation timestamp |
| created_at | TIMESTAMPTZ | DEFAULT now() | Creation timestamp |

**Unique Constraint:** (user_id, product_id)

**Indexes:**
- `idx_matches_user_id` ON (user_id)
- `idx_matches_product_id` ON (product_id)
- `idx_matches_score` ON (match_score DESC)
- `idx_matches_user_score` ON (user_id, match_score DESC)

**Match Score Algorithm:**
- **Income Eligibility (30 pts):** User income ≥ product min_income
- **Credit Score (30 pts):** User credit ≥ product min_credit_score
- **APR Attractiveness (20 pts):** Lower APR = higher score
  - <10%: 20 pts
  - 10-12%: 15 pts
  - 12-15%: 10 pts
  - >15%: 5 pts
- **Feature Bonus (20 pts):** 5 pts each for:
  - Prepayment allowed
  - Fast disbursal
  - Minimal documentation
  - Flexible tenure (≥60 months)

---

### 4. ai_chat_messages

**Purpose:** Store AI chat conversation history

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Message ID |
| user_id | UUID | FK → users(id), NOT NULL | User ID |
| product_id | UUID | FK → products(id), NOT NULL | Product being discussed |
| session_id | UUID | NOT NULL | Chat session grouping ID |
| role | TEXT | CHECK constraint | One of: user, assistant |
| content | TEXT | NOT NULL | Message content |
| created_at | TIMESTAMPTZ | DEFAULT now() | Message timestamp |

**Indexes:**
- `idx_chat_user_id` ON (user_id)
- `idx_chat_product_id` ON (product_id)
- `idx_chat_session_id` ON (session_id)
- `idx_chat_session_time` ON (session_id, created_at)
- `idx_chat_user_product` ON (user_id, product_id)

**Session Management:**
- Each "Ask About Product" click creates new `session_id`
- All messages in one conversation share the same `session_id`
- Closing chat ends session; reopening creates new session

---

### 5. user_product_views

**Purpose:** Track user product viewing behavior for analytics

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | View record ID |
| user_id | UUID | FK → users(id), NOT NULL | User ID |
| product_id | UUID | FK → products(id), NOT NULL | Product viewed |
| view_duration_seconds | INTEGER | nullable | Time spent viewing |
| source | TEXT | CHECK constraint | One of: dashboard, all_products, search |
| device_type | TEXT | CHECK constraint | One of: mobile, tablet, desktop |
| created_at | TIMESTAMPTZ | DEFAULT now() | View timestamp |

**Indexes:**
- `idx_views_user_id` ON (user_id)
- `idx_views_product_id` ON (product_id)
- `idx_views_created_at` ON (created_at DESC)
- `idx_views_user_product` ON (user_id, product_id)

---

### 6. user_preferences

**Purpose:** Store user preferences for personalization

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Preference record ID |
| user_id | UUID | FK → users(id), UNIQUE, NOT NULL | User ID |
| preferred_banks | TEXT[] | nullable | Preferred bank names |
| max_apr_willing | NUMERIC(5,2) | nullable | Maximum acceptable APR |
| min_tenure_months | INTEGER | nullable | Minimum desired tenure |
| max_tenure_months | INTEGER | nullable | Maximum desired tenure |
| loan_purpose | TEXT | nullable | Purpose of loan |
| preferred_disbursal_speed | TEXT | CHECK constraint | Preferred speed |
| notifications_enabled | BOOLEAN | DEFAULT true | Notifications enabled |
| email_notifications | BOOLEAN | DEFAULT true | Email notifications |
| sms_notifications | BOOLEAN | DEFAULT false | SMS notifications |
| created_at | TIMESTAMPTZ | DEFAULT now() | Creation timestamp |
| updated_at | TIMESTAMPTZ | DEFAULT now() | Update timestamp |

**Index:** `idx_preferences_user_id` ON (user_id)

**Trigger:** Auto-update `updated_at` on UPDATE

---

## Database Views

### 1. products_with_computed_badges

Pre-computes badge eligibility for each product:

```sql
SELECT 
    p.*,
    (rate_apr < 10) as has_low_apr,
    prepayment_allowed as has_no_prepayment_fee,
    (disbursal_speed = 'fast') as has_fast_disbursal,
    (tenure_max_months >= 60) as has_flexible_tenure,
    (docs_level = 'minimal') as has_low_docs
FROM products p;
```

### 2. user_dashboard_summary

Aggregates user statistics for dashboard:

```sql
SELECT 
    u.id as user_id,
    u.display_name,
    u.email,
    u.annual_income,
    u.credit_score,
    COUNT(DISTINCT upm.product_id) FILTER (WHERE is_eligible) as total_eligible_matches,
    COUNT(DISTINCT upv.product_id) as products_viewed,
    COUNT(DISTINCT acm.session_id) as chat_sessions,
    MAX(u.last_login_at) as last_login,
    u.created_at as member_since
FROM users u
LEFT JOIN user_product_matches upm ON u.id = upm.user_id
LEFT JOIN user_product_views upv ON u.id = upv.user_id
LEFT JOIN ai_chat_messages acm ON u.id = acm.user_id
WHERE u.deleted_at IS NULL
GROUP BY ...;
```

---

## Database Functions

### 1. calculate_match_score(user_id, product_id)

**Purpose:** Calculate match score for a user-product pair

**Returns:**
```sql
TABLE (
    score NUMERIC,
    eligible BOOLEAN,
    reasons JSONB
)
```

**Usage:**
```sql
SELECT * FROM calculate_match_score(
    '123e4567-e89b-12d3-a456-426614174000',
    '789e4567-e89b-12d3-a456-426614174111'
);
```

---

### 2. recalculate_user_matches(user_id)

**Purpose:** Recalculate all product matches for a user

**Returns:** INTEGER (count of eligible products)

**Usage:**
```sql
SELECT recalculate_user_matches('123e4567-e89b-12d3-a456-426614174000');
```

**Triggers:** Automatically called when user updates `annual_income` or `credit_score`

---

### 3. get_top_products_for_user(user_id, limit)

**Purpose:** Get top N personalized product matches

**Returns:** TABLE with product details and match score

**Usage:**
```sql
SELECT * FROM get_top_products_for_user(
    '123e4567-e89b-12d3-a456-426614174000',
    5
);
```

---

## Row Level Security (RLS)

All tables have RLS enabled. Policies:

### users
- ✅ Users can SELECT own profile (`auth.uid() = id`)
- ✅ Users can INSERT own profile (on signup)
- ✅ Users can UPDATE own profile

### products
- ✅ Public SELECT for all authenticated users

### user_product_matches
- ✅ Users can SELECT only their own matches

### ai_chat_messages
- ✅ Users can SELECT own messages
- ✅ Users can INSERT own messages

### user_product_views
- ✅ Users can INSERT own views
- ✅ Users can SELECT own views

### user_preferences
- ✅ Users can SELECT/INSERT/UPDATE/DELETE own preferences

---

## Seed Data

The database includes **15 realistic loan products**:

### Distribution:
- 4 Personal Loans (APR: 8.5% - 14.5%)
- 3 Home Loans (APR: 7.5% - 9.0%)
- 3 Vehicle Loans (APR: 9.5% - 11.5%)
- 2 Education Loans (APR: 8.9% - 10.5%)
- 2 Credit Lines (APR: 10.8% - 11.5%)
- 1 Debt Consolidation (APR: 12.5%)

### Banks:
- HDFC Bank
- ICICI Bank
- SBI (State Bank of India)
- Axis Bank
- Kotak Mahindra Bank
- IndusInd Bank
- Yes Bank

Each product includes:
- Realistic eligibility criteria
- 5-7 detailed FAQs
- Processing fees and terms
- Varied disbursal speeds and documentation levels

---

## Common Queries

### Get user's top 5 products:
```sql
SELECT * FROM get_top_products_for_user(user_id, 5);
```

### Get all products with filters:
```sql
SELECT * FROM products
WHERE bank ILIKE '%HDFC%'
    AND type = 'personal'
    AND rate_apr <= 12.0
    AND min_income <= 50000
    AND min_credit_score <= 720
ORDER BY rate_apr ASC;
```

### Get chat history for a session:
```sql
SELECT * FROM ai_chat_messages
WHERE session_id = 'session-uuid'
ORDER BY created_at ASC;
```

### Track product view:
```sql
INSERT INTO user_product_views (user_id, product_id, source, device_type)
VALUES (user_id, product_id, 'dashboard', 'desktop');
```

### Update user profile and auto-recalculate matches:
```sql
UPDATE users
SET annual_income = 500000, credit_score = 750
WHERE id = user_id;
-- Matches automatically recalculated by trigger
```

---

## Performance Considerations

1. **Indexes:** All foreign keys and frequently queried fields are indexed
2. **Partitioning:** Consider partitioning `user_product_views` by date for large datasets
3. **Materialized Views:** `user_product_matches` acts as a materialized view with triggers
4. **JSONB:** Used for flexible data (FAQs, terms) with GIN indexes if needed
5. **Soft Deletes:** `deleted_at` column for audit trail

---

## Backup & Maintenance

- **Backups:** Managed by Supabase (daily automatic backups)
- **Migrations:** Use `supabase/migrations/` directory
- **Match Score Refresh:** Run weekly cron job to recalculate stale matches
- **Cleanup:** Archive old `user_product_views` after 90 days

---

## TypeScript Integration

All types are auto-generated in:
- `types/database.types.ts` - Complete database types
- `lib/validations/schemas.ts` - Zod validation schemas
- `types/index.ts` - Re-exports for convenience

---

## Future Enhancements

1. Add `product_applications` table to track actual applications
2. Add `user_notifications` table for in-app notifications
3. Add `product_reviews` table for user feedback
4. Implement full-text search on products using `pg_search`
5. Add materialized view for popular products analytics

---

**For questions or issues, contact the development team.**


