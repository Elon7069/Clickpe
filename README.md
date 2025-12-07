# ClickPe - Loan Products Dashboard

A modern Next.js 14+ loan products dashboard application with AI-powered chat, built with TypeScript, shadcn/ui, Supabase, and Mistral AI.

## Features

- **Personalized Dashboard**: View top 5 personalized loan matches with "Best Match" highlighting
- **Product Browsing**: Browse and filter all loan products with advanced filtering capabilities
- **AI-Powered Chat**: Ask questions about specific loan products using Mistral AI
- **Secure Authentication**: Google OAuth authentication via Supabase
- **Responsive Design**: Mobile-first design with full responsiveness across all devices
- **Accessibility**: WCAG 2.1 AA compliant with comprehensive keyboard navigation support

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript (strict mode)
- **UI Components**: shadcn/ui with Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **AI**: Mistral AI
- **Validation**: Zod
- **Authentication**: Supabase Auth with Google OAuth

## Prerequisites

- Node.js 18+ or higher
- npm or yarn package manager
- Supabase project with configured tables
- Mistral AI account with API key
- Google OAuth credentials configured in Supabase

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# AI Configuration (Mistral AI)
# Get your API key from: https://console.mistral.ai/
MISTRAL_API_KEY=your_mistral_api_key

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Database Schema

The application requires the following tables in your Supabase database:

- **products**: Loan product information with rates, eligibility criteria, and terms
- **users**: User profile data linked to Supabase Auth
- **ai_chat_messages**: Conversation history for AI chat feature

See `database/README.md` for detailed schema definitions.

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   - Create `.env.local` file in the root directory
   - Add all required environment variables (see above)

3. **Configure Supabase Auth**:
   - Enable Google OAuth provider in Supabase Dashboard
   - Add your Google OAuth credentials
   - Set the redirect URL to `http://localhost:3000/api/auth/callback`

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Access the application**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/
│   ├── (auth)/              # Auth pages (login, signup)
│   ├── (protected)/         # Protected pages (dashboard, products)
│   ├── api/                 # API routes
│   │   ├── ai/ask/          # AI chat endpoint
│   │   └── auth/callback/   # OAuth callback
│   ├── error.tsx            # Error boundary
│   ├── not-found.tsx        # 404 page
│   └── layout.tsx           # Root layout
├── components/
│   ├── chat/                # Chat components
│   ├── layout/              # Layout components (Header, Footer)
│   ├── products/            # Product components
│   └── ui/                  # shadcn/ui components
├── lib/
│   ├── supabase/            # Supabase clients
│   ├── badge-generator.ts   # Badge generation logic
│   └── utils.ts             # Utility functions
├── types/
│   └── index.ts             # TypeScript types and Zod schemas
└── middleware.ts            # Auth middleware
```

## Key Features

### Dynamic Badge System
Products display contextual badges based on their properties:
- Low APR, No Prepayment Fee, Fast Disbursal, Low Documentation
- Flexible Tenure, Income/Credit Requirements
- Limited Time Offers

### Advanced Filtering
Filter products by bank name, APR range, minimum income, credit score, and loan type with real-time updates.

### AI-Powered Chat
Product-specific AI chat that provides accurate information about loan products. All conversations are saved for continuity.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Security

- All environment variables are excluded from version control
- Never commit `.env.local` or any files containing API keys
- Use Supabase Row Level Security (RLS) for data protection
- All API routes are protected with authentication middleware

## License

Private - All rights reserved © 2024 ClickPe
