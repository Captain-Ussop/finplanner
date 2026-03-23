export const ASSET_CATEGORIES = [
  'equity', 'mutual_fund', 'etf', 'fixed_deposit', 'recurring_deposit', 'ppf', 'epf', 
  'nps', 'sgb', 'ulip', 'elss', 'gold', 'crypto', 'real_estate', 'cash', 'bonds', 'p2p', 'other'
] as const;
export type AssetCategory = typeof ASSET_CATEGORIES[number];

export const LIABILITY_CATEGORIES = [
  'home_loan', 'car_loan', 'personal_loan', 'education_loan', 'credit_card', 'gold_loan', 'other'
] as const;
export type LiabilityCategory = typeof LIABILITY_CATEGORIES[number];

export const EXPENSE_CATEGORIES = [
  'housing', 'food_dining', 'groceries', 'transport', 'healthcare', 'education', 'insurance', 
  'emi_loans', 'entertainment', 'utilities', 'shopping', 'investment', 'travel', 
  'subscriptions', 'personal_care', 'taxes', 'childcare', 'other_expense'
] as const;
export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];

export const INCOME_CATEGORIES = [
  'salary', 'freelance', 'rental', 'dividend', 'interest', 'business', 'bonus', 'other_income'
] as const;
export type IncomeCategory = typeof INCOME_CATEGORIES[number];

export const TRANSACTION_TYPES = ['expense', 'income'] as const;
export type TransactionType = typeof TRANSACTION_TYPES[number];

export const GOAL_CATEGORIES = [
  'emergency_fund', 'home', 'retirement', 'education', 'wedding', 'car', 'vacation', 'debt_free', 'other'
] as const;
export type GoalCategory = typeof GOAL_CATEGORIES[number];

export const TRACK_BY_OPTIONS = ['net_worth', 'specific_assets', 'manual'] as const;
export type TrackByOption = typeof TRACK_BY_OPTIONS[number];

export const RECURRING_FREQUENCIES = ['weekly', 'monthly', 'quarterly', 'yearly'] as const;
export type RecurringFrequency = typeof RECURRING_FREQUENCIES[number];
