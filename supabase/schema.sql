-- Expense Tracker Database Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Credit Cards table
CREATE TABLE credit_cards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  bank VARCHAR(50) NOT NULL,
  card_type VARCHAR(20) NOT NULL CHECK (card_type IN ('cashback', 'miles', 'points')),
  is_active BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Card Rewards table (reward rates per category)
CREATE TABLE card_rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  credit_card_id UUID REFERENCES credit_cards(id) ON DELETE CASCADE,
  category VARCHAR(50) NOT NULL,
  reward_type VARCHAR(20) NOT NULL CHECK (reward_type IN ('cashback', 'miles', 'points')),
  reward_rate DECIMAL(10, 4) NOT NULL, -- e.g., 0.08 for 8%
  min_spend DECIMAL(10, 2) DEFAULT 0, -- minimum monthly spend required
  max_reward DECIMAL(10, 2) DEFAULT NULL, -- cap on rewards (NULL = unlimited)
  conditions TEXT, -- additional conditions/notes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Expenses table
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  category VARCHAR(50) NOT NULL CHECK (category IN ('food', 'transport', 'shopping', 'groceries', 'utilities', 'entertainment', 'fuel', 'online', 'others')),
  description TEXT,
  payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'card')),
  credit_card_id UUID REFERENCES credit_cards(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cash Tracker table
CREATE TABLE cash_tracker (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  year INTEGER NOT NULL,
  starting_cash DECIMAL(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(month, year)
);

-- Create indexes for better query performance
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_expenses_payment_method ON expenses(payment_method);
CREATE INDEX idx_expenses_credit_card ON expenses(credit_card_id);
CREATE INDEX idx_card_rewards_card ON card_rewards(credit_card_id);
CREATE INDEX idx_card_rewards_category ON card_rewards(category);

-- Row Level Security (RLS) - disable for simplicity since no auth
ALTER TABLE credit_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_tracker ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anonymous users (since no auth)
CREATE POLICY "Allow all for credit_cards" ON credit_cards FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for card_rewards" ON card_rewards FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for expenses" ON expenses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for cash_tracker" ON cash_tracker FOR ALL USING (true) WITH CHECK (true);
