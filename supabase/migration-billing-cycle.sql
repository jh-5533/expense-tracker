-- Migration: Add billing cycle fields to credit_cards table and max_spend_for_bonus to card_rewards

-- Add billing cycle fields to credit_cards
ALTER TABLE credit_cards
ADD COLUMN IF NOT EXISTS billing_cycle_day INTEGER CHECK (billing_cycle_day >= 1 AND billing_cycle_day <= 31),
ADD COLUMN IF NOT EXISTS due_date_day INTEGER CHECK (due_date_day >= 1 AND due_date_day <= 31),
ADD COLUMN IF NOT EXISTS statement_date_day INTEGER CHECK (statement_date_day >= 1 AND statement_date_day <= 31);

-- Add max_spend_for_bonus to card_rewards (cap on spend that earns bonus rate)
ALTER TABLE card_rewards
ADD COLUMN IF NOT EXISTS max_spend_for_bonus DECIMAL(10, 2) DEFAULT NULL;

-- billing_cycle_day: The day of month when billing cycle starts
-- statement_date_day: The day of month when statement is generated
-- due_date_day: The day of month when payment is due
-- max_spend_for_bonus: Maximum spend that earns the bonus rate (e.g., $1000 for 4mpd)

COMMENT ON COLUMN credit_cards.billing_cycle_day IS 'Day of month when billing cycle starts (1-31)';
COMMENT ON COLUMN credit_cards.statement_date_day IS 'Day of month when statement is generated (1-31)';
COMMENT ON COLUMN credit_cards.due_date_day IS 'Day of month when payment is due (1-31)';
COMMENT ON COLUMN card_rewards.max_spend_for_bonus IS 'Maximum spend that earns the bonus rate (e.g., $1000 for 4mpd)';
