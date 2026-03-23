-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- PROFILES
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    base_currency TEXT DEFAULT 'INR',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RECURRING ENTRIES
CREATE TABLE recurring_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
    amount NUMERIC NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'quarterly', 'yearly')),
    next_date DATE NOT NULL,
    currency TEXT DEFAULT 'INR',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ASSETS
CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    subcategory TEXT,
    institution TEXT,
    current_value NUMERIC NOT NULL,
    invested_value NUMERIC,
    currency TEXT DEFAULT 'INR',
    units NUMERIC,
    purchase_date DATE,
    maturity_date DATE,
    interest_rate NUMERIC,
    notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- LIABILITIES
CREATE TABLE liabilities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    institution TEXT,
    outstanding_amount NUMERIC NOT NULL,
    original_amount NUMERIC,
    interest_rate NUMERIC,
    emi_amount NUMERIC,
    start_date DATE,
    end_date DATE,
    currency TEXT DEFAULT 'INR',
    notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TRANSACTIONS
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
    amount NUMERIC NOT NULL,
    currency TEXT DEFAULT 'INR',
    category TEXT NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurring_id UUID REFERENCES recurring_entries(id) ON DELETE SET NULL,
    tags TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- BUDGETS
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    monthly_limit NUMERIC NOT NULL,
    rollover BOOLEAN DEFAULT FALSE,
    currency TEXT DEFAULT 'INR',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- GOALS
CREATE TABLE goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    target_amount NUMERIC NOT NULL,
    current_amount NUMERIC DEFAULT 0,
    currency TEXT DEFAULT 'INR',
    target_date DATE NOT NULL,
    category TEXT,
    track_by TEXT DEFAULT 'manual' CHECK (track_by IN ('net_worth', 'specific_assets', 'manual')),
    linked_asset_ids UUID[],
    icon TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SNAPSHOTS
CREATE TABLE snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    total_assets NUMERIC,
    total_liabilities NUMERIC,
    net_worth NUMERIC,
    asset_breakdown JSONB,
    liability_breakdown JSONB,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- FX RATES
CREATE TABLE fx_rates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    base_currency TEXT DEFAULT 'INR',
    target_currency TEXT NOT NULL,
    rate NUMERIC NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_transactions_user_date ON transactions(user_id, date);
CREATE INDEX idx_transactions_user_type_cat ON transactions(user_id, type, category);
CREATE INDEX idx_assets_user_cat ON assets(user_id, category);
CREATE INDEX idx_snapshots_user_date ON snapshots(user_id, date);

-- ROW LEVEL SECURITY (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE recurring_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE liabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE fx_rates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access own data" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users can only access own data" ON recurring_entries FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own data" ON assets FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own data" ON liabilities FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own data" ON transactions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own data" ON budgets FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own data" ON goals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only access own data" ON snapshots FOR ALL USING (auth.uid() = user_id);

-- fx_rates matches the public requirement
CREATE POLICY "Allow read access to all authenticated users" ON fx_rates FOR SELECT USING (auth.role() = 'authenticated');
