-- Migration: Add spend_type and region fields to support overseas/local spend tracking
-- Run this after the initial schema and migration-billing-cycle.sql

-- Add spend_type and region to card_rewards
ALTER TABLE card_rewards
ADD COLUMN IF NOT EXISTS spend_type VARCHAR(20) DEFAULT 'local' CHECK (spend_type IN ('local', 'overseas', 'regional')),
ADD COLUMN IF NOT EXISTS region TEXT[] DEFAULT NULL;

-- Make category nullable (some rewards apply to all spend of a type)
ALTER TABLE card_rewards
ALTER COLUMN category DROP NOT NULL;

-- Add spend_type and region to expenses
ALTER TABLE expenses
ADD COLUMN IF NOT EXISTS spend_type VARCHAR(20) DEFAULT 'local' CHECK (spend_type IN ('local', 'overseas', 'regional')),
ADD COLUMN IF NOT EXISTS region VARCHAR(50) DEFAULT NULL CHECK (region IS NULL OR region IN ('malaysia', 'thailand', 'indonesia', 'asean', 'japan', 'korea', 'china'));

-- Update category constraint to include new categories
ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_category_check;
ALTER TABLE expenses ADD CONSTRAINT expenses_category_check
CHECK (category IN ('food', 'transport', 'shopping', 'groceries', 'utilities', 'entertainment', 'fuel', 'online', 'travel', 'contactless', 'others'));

-- Create index for spend_type queries
CREATE INDEX IF NOT EXISTS idx_expenses_spend_type ON expenses(spend_type);
CREATE INDEX IF NOT EXISTS idx_card_rewards_spend_type ON card_rewards(spend_type);

-- Comments for documentation
COMMENT ON COLUMN card_rewards.spend_type IS 'Primary distinction: local (SGD), overseas (FCY), or regional (specific countries)';
COMMENT ON COLUMN card_rewards.region IS 'Array of regions for regional spend type (e.g., {malaysia,thailand,indonesia})';
COMMENT ON COLUMN expenses.spend_type IS 'Whether this expense was local (SGD) or overseas (FCY)';
COMMENT ON COLUMN expenses.region IS 'Specific region for overseas spend (malaysia, thailand, indonesia, etc.)';
