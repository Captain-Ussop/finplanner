# FinPlanner — Agent Rules

## Project Overview
FinPlanner is a privacy-first personal finance webapp for Indian users.
It tracks net worth, expenses, budgets, and financial goals across 20+ asset classes.

## Tech Stack (do not deviate)
- **Framework**: Next.js 14 with App Router (NOT Pages Router)
- **Language**: TypeScript (strict mode, no `any` types)
- **Styling**: Tailwind CSS v3 (no CSS modules, no styled-components)
- **Database**: Supabase (PostgreSQL + Auth + RLS)
- **State**: Zustand (no Redux, no Context API for global state)
- **Charts**: Recharts (no Chart.js, no D3 unless Recharts can't do it)
- **Animations**: Framer Motion
- **Icons**: Lucide React (no other icon libraries)
- **Date handling**: date-fns (no moment.js)
- **Currency formatting**: currency.js

## Code Standards

### File Structure
```
src/
├── app/              # Next.js App Router pages
├── components/
│   ├── ui/           # Reusable primitives (Button, Card, Modal, etc.)
│   ├── layout/       # Sidebar, TopBar, AppShell
│   ├── dashboard/    # Dashboard-specific widgets
│   ├── wealth/       # Asset/liability components
│   ├── money/        # Expense/income/budget components
│   ├── goals/        # Goal + calculator components
│   └── import/       # Broker import components
├── lib/
│   ├── supabase/     # Supabase client + server utils
│   ├── parsers/      # CSV/XLSX broker parsers
│   └── utils/        # Formatting, calculation helpers
├── hooks/            # Custom React hooks
├── stores/           # Zustand stores
└── types/            # TypeScript types + enums
```

### Naming Conventions
- Components: PascalCase (`NetWorthCard.tsx`)
- Hooks: camelCase with `use` prefix (`useDashboardData.ts`)
- Utils: camelCase (`formatCurrency.ts`)
- Types: PascalCase for interfaces, UPPER_SNAKE for const enums
- Files: kebab-case for non-component files, PascalCase for components

### Component Rules
- One component per file
- Always use named exports (no default exports except for pages)
- Props interfaces defined in the same file, named `{ComponentName}Props`
- Use `"use client"` directive only when the component uses hooks, event handlers, or browser APIs
- Server components by default — only add "use client" when needed

### Styling Rules
- Tailwind utility classes only — no inline styles except for dynamic values
- Use the custom design tokens defined in tailwind.config.ts
- Color palette: cream (backgrounds), forest (primary/accents), warmgray (text/borders)
- Card pattern: `bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-warmgray-200 dark:border-gray-800 p-6`
- Never use arbitrary Tailwind values like `text-[#FF0000]` — use design tokens

### Data Fetching
- Server components fetch data directly with Supabase server client
- Client components use custom hooks that call Supabase client
- Always handle loading, error, and empty states
- Never fetch in useEffect — use the hook pattern

### Currency & Numbers
- Always format currency with Indian numbering system (₹12,45,000 not ₹1,245,000)
- Use `currency.js` for all arithmetic on money values (avoid floating point issues)
- Store amounts as `numeric` in Supabase, not `float`
- Display 0 decimal places for INR, 2 for USD/EUR

### Error Handling
- Wrap Supabase calls in try/catch
- Show toast notifications for user-facing errors
- Log errors to console in development
- Never show raw error messages to users

### Accessibility
- All interactive elements must be keyboard accessible
- Use semantic HTML (button, nav, main, section, article)
- Add aria-labels to icon-only buttons
- Maintain color contrast ratio ≥ 4.5:1

## Indian Finance Specifics
- Asset categories: equity, mutual_fund, etf, fixed_deposit, recurring_deposit, ppf, epf, nps, sgb, ulip, elss, gold, crypto, real_estate, cash, bonds, p2p, other
- Expense categories: housing, food_dining, groceries, transport, healthcare, education, insurance, emi_loans, entertainment, utilities, shopping, investment, travel, subscriptions, personal_care, taxes, childcare, other_expense
- Income categories: salary, freelance, rental, dividend, interest, business, bonus, other_income
- Default currency: INR (Indian Rupee)
- Financial year: April 1 to March 31
- Tax sections: 80C (₹1.5L limit), 80D, 80CCD(1B), HRA

## What NOT to Do
- Do NOT use `pages/` directory — only App Router
- Do NOT install additional UI libraries (no MUI, no Chakra, no Ant Design)
- Do NOT use localStorage for financial data — use Supabase only
- Do NOT hardcode colors — use Tailwind tokens
- Do NOT skip TypeScript types — no `any`, no `@ts-ignore`
- Do NOT create API routes for simple CRUD — use Supabase client directly
- Do NOT use `var` — always `const` or `let`
