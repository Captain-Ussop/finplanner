export const enum AssetCategory {
  EQUITY = 'equity',
  MUTUAL_FUND = 'mutual_fund',
  ETF = 'etf',
  FIXED_DEPOSIT = 'fixed_deposit',
  RECURRING_DEPOSIT = 'recurring_deposit',
  PPF = 'ppf',
  EPF = 'epf',
  NPS = 'nps',
  SGB = 'sgb',
  ULIP = 'ulip',
  ELSS = 'elss',
  GOLD = 'gold',
  CRYPTO = 'crypto',
  REAL_ESTATE = 'real_estate',
  CASH = 'cash',
  BONDS = 'bonds',
  P2P = 'p2p',
  OTHER = 'other',
}

export const enum ExpenseCategory {
  HOUSING = 'housing',
  FOOD_DINING = 'food_dining',
  GROCERIES = 'groceries',
  TRANSPORT = 'transport',
  HEALTHCARE = 'healthcare',
  EDUCATION = 'education',
  INSURANCE = 'insurance',
  EMI_LOANS = 'emi_loans',
  ENTERTAINMENT = 'entertainment',
  UTILITIES = 'utilities',
  SHOPPING = 'shopping',
  INVESTMENT = 'investment',
  TRAVEL = 'travel',
  SUBSCRIPTIONS = 'subscriptions',
  PERSONAL_CARE = 'personal_care',
  TAXES = 'taxes',
  CHILDCARE = 'childcare',
  OTHER_EXPENSE = 'other_expense',
}

export const enum IncomeCategory {
  SALARY = 'salary',
  FREELANCE = 'freelance',
  RENTAL = 'rental',
  DIVIDEND = 'dividend',
  INTEREST = 'interest',
  BUSINESS = 'business',
  BONUS = 'bonus',
  OTHER_INCOME = 'other_income',
}

export interface UserProfile {
  id: string; // from auth.users
  email: string;
  name?: string;
  createdAt: string;
}

export interface Asset {
  id: string;
  userId: string;
  name: string;
  category: AssetCategory;
  currentValue: number;
  investedAmount?: number;
  currency: string;
  updatedAt: string;
}

export interface Liability {
  id: string;
  userId: string;
  name: string;
  totalAmount: number;
  outstandingAmount: number;
  emi: number;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'income' | 'expense';
  category: ExpenseCategory | IncomeCategory;
  date: string;
  description?: string;
}

export interface Goal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: ExpenseCategory;
  limitAmount: number;
  period: 'monthly' | 'yearly';
  createdAt: string;
}
