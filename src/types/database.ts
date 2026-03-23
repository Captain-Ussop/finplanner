import { 
  AssetCategory, 
  LiabilityCategory, 
  ExpenseCategory, 
  IncomeCategory, 
  TransactionType, 
  GoalCategory, 
  TrackByOption, 
  RecurringFrequency 
} from './enums';

export interface Profile {
  id: string; // uuid
  full_name: string | null;
  base_currency: string;
  created_at: string; // timestamptz
  updated_at: string; // timestamptz
}

export interface RecurringEntry {
  id: string; // uuid
  user_id: string; // uuid
  type: TransactionType;
  amount: number; // numeric
  category: string; // ExpenseCategory | IncomeCategory inherently
  description: string | null;
  frequency: RecurringFrequency;
  next_date: string; // date
  currency: string;
  is_active: boolean;
  created_at: string; // timestamptz
}

export interface Asset {
  id: string; // uuid
  user_id: string; // uuid
  name: string;
  category: AssetCategory;
  subcategory: string | null;
  institution: string | null;
  current_value: number; // numeric
  invested_value: number | null; // numeric
  currency: string;
  units: number | null; // numeric
  purchase_date: string | null; // date
  maturity_date: string | null; // date
  interest_rate: number | null; // numeric
  notes: string | null;
  is_active: boolean;
  created_at: string; // timestamptz
  updated_at: string; // timestamptz
}

export interface Liability {
  id: string; // uuid
  user_id: string; // uuid
  name: string;
  category: LiabilityCategory;
  institution: string | null;
  outstanding_amount: number; // numeric
  original_amount: number | null; // numeric
  interest_rate: number | null; // numeric
  emi_amount: number | null; // numeric
  start_date: string | null; // date
  end_date: string | null; // date
  currency: string;
  notes: string | null;
  is_active: boolean;
  created_at: string; // timestamptz
  updated_at: string; // timestamptz
}

export interface Transaction {
  id: string; // uuid
  user_id: string; // uuid
  type: TransactionType;
  amount: number; // numeric
  currency: string;
  category: ExpenseCategory | IncomeCategory | string;
  description: string | null;
  date: string; // date
  is_recurring: boolean;
  recurring_id: string | null; // uuid
  tags: string[] | null;
  created_at: string; // timestamptz
  updated_at: string; // timestamptz
}

export interface Budget {
  id: string; // uuid
  user_id: string; // uuid
  category: ExpenseCategory;
  monthly_limit: number; // numeric
  rollover: boolean;
  currency: string;
  is_active: boolean;
  created_at: string; // timestamptz
}

export interface Goal {
  id: string; // uuid
  user_id: string; // uuid
  name: string;
  target_amount: number; // numeric
  current_amount: number; // numeric
  currency: string;
  target_date: string; // date
  category: GoalCategory | null;
  track_by: TrackByOption;
  linked_asset_ids: string[] | null; // uuid[]
  icon: string | null;
  is_active: boolean;
  created_at: string; // timestamptz
  updated_at: string; // timestamptz
}

export interface Snapshot {
  id: string; // uuid
  user_id: string; // uuid
  date: string; // date
  total_assets: number | null; // numeric
  total_liabilities: number | null; // numeric
  net_worth: number | null; // numeric
  asset_breakdown: Record<string, number> | null; // jsonb
  liability_breakdown: Record<string, number> | null; // jsonb
  notes: string | null;
  created_at: string; // timestamptz
}

export interface FxRate {
  id: string; // uuid
  base_currency: string;
  target_currency: string;
  rate: number; // numeric
  updated_at: string; // timestamptz
}
