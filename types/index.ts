// TypeScript types for the Expense Tracker

export type SpendType = 'local' | 'overseas' | 'regional';
export type Region = 'malaysia' | 'thailand' | 'indonesia' | 'asean' | 'japan' | 'korea' | 'china';

export interface CreditCard {
  id: string;
  name: string;
  bank: string;
  card_type: 'cashback' | 'miles' | 'points';
  is_active: boolean;
  is_default: boolean;
  billing_cycle_day: number | null;
  statement_date_day: number | null;
  due_date_day: number | null;
  created_at: string;
}

export interface CardReward {
  id: string;
  credit_card_id: string;
  spend_type: SpendType; // Primary: local, overseas, or regional
  region: Region[] | null; // For regional spend type - which countries/regions
  category: string | null; // Secondary: food, transport, etc. (null = all spend of this type)
  reward_type: 'cashback' | 'miles' | 'points';
  reward_rate: number;
  min_spend: number | null;
  max_reward: number | null;
  max_spend_for_bonus: number | null; // Cap on spend that earns bonus rate (e.g., $1000 for 4mpd)
  conditions: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  date: string;
  amount: number;
  category: ExpenseCategory;
  spend_type: SpendType; // Whether this was local or overseas spend
  region: Region | null; // Specific region for overseas spend (e.g., malaysia, thailand)
  description: string | null;
  payment_method: 'cash' | 'card';
  credit_card_id: string | null;
  created_at: string;
  // Joined data
  credit_card?: CreditCard;
}

export interface CashTracker {
  id: string;
  month: number;
  year: number;
  starting_cash: number;
  created_at: string;
}

export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'groceries'
  | 'utilities'
  | 'entertainment'
  | 'fuel'
  | 'online'
  | 'travel'
  | 'contactless'
  | 'others';

export interface ExpenseFormData {
  date: string;
  amount: string;
  category: ExpenseCategory;
  spend_type: SpendType;
  region: Region | null;
  description: string;
  payment_method: 'cash' | 'card';
  credit_card_id: string | null;
}

export interface CashTrackerFormData {
  month: number;
  year: number;
  starting_cash: string;
}

// Dashboard types
export interface WeeklySpend {
  week: string;
  food: number;
  transport: number;
  shopping: number;
  others: number;
}

export interface CategorySpend {
  category: string;
  amount: number;
  percentage: number;
}

export interface RewardsSummary {
  cardId: string;
  cardName: string;
  bank: string;
  totalSpend: number;
  rewardType: 'cashback' | 'miles' | 'points';
  totalRewards: number;
  rewardsByCategory: {
    category: string;
    spend: number;
    rewards: number;
  }[];
}

// Card with rewards joined
export interface CreditCardWithRewards extends CreditCard {
  rewards: CardReward[];
}
