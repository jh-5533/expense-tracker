import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper functions for database operations
import type {
  CreditCard,
  CardReward,
  Expense,
  CashTracker,
  CreditCardWithRewards,
  SpendType,
  Region,
} from '@/types';

// ==================== CREDIT CARDS ====================

export async function getCreditCards(): Promise<CreditCard[]> {
  const { data, error } = await supabase
    .from('credit_cards')
    .select('*')
    .order('bank', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function getActiveCreditCards(): Promise<CreditCard[]> {
  const { data, error } = await supabase
    .from('credit_cards')
    .select('*')
    .eq('is_active', true)
    .order('bank', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function getCreditCardWithRewards(
  cardId: string
): Promise<CreditCardWithRewards | null> {
  const { data: card, error: cardError } = await supabase
    .from('credit_cards')
    .select('*')
    .eq('id', cardId)
    .single();

  if (cardError) throw cardError;
  if (!card) return null;

  const { data: rewards, error: rewardsError } = await supabase
    .from('card_rewards')
    .select('*')
    .eq('credit_card_id', cardId);

  if (rewardsError) throw rewardsError;

  return { ...card, rewards: rewards || [] };
}

export async function getAllCardsWithRewards(): Promise<CreditCardWithRewards[]> {
  const { data: cards, error: cardsError } = await supabase
    .from('credit_cards')
    .select('*')
    .order('bank', { ascending: true });

  if (cardsError) throw cardsError;

  const { data: rewards, error: rewardsError } = await supabase
    .from('card_rewards')
    .select('*');

  if (rewardsError) throw rewardsError;

  return (cards || []).map((card) => ({
    ...card,
    rewards: (rewards || []).filter((r) => r.credit_card_id === card.id),
  }));
}

export async function createCreditCard(
  card: Omit<CreditCard, 'id' | 'created_at'>
): Promise<CreditCard> {
  const { data, error } = await supabase
    .from('credit_cards')
    .insert(card)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCreditCard(
  id: string,
  updates: Partial<CreditCard>
): Promise<CreditCard> {
  const { data, error } = await supabase
    .from('credit_cards')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCreditCard(id: string): Promise<void> {
  const { error } = await supabase.from('credit_cards').delete().eq('id', id);
  if (error) throw error;
}

// ==================== CARD REWARDS ====================

export async function getCardRewards(cardId: string): Promise<CardReward[]> {
  const { data, error } = await supabase
    .from('card_rewards')
    .select('*')
    .eq('credit_card_id', cardId);

  if (error) throw error;
  return data || [];
}

export async function createCardReward(
  reward: Omit<CardReward, 'id' | 'created_at'>
): Promise<CardReward> {
  const { data, error } = await supabase
    .from('card_rewards')
    .insert(reward)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCardReward(
  id: string,
  updates: Partial<CardReward>
): Promise<CardReward> {
  const { data, error } = await supabase
    .from('card_rewards')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCardReward(id: string): Promise<void> {
  const { error } = await supabase.from('card_rewards').delete().eq('id', id);
  if (error) throw error;
}

// ==================== EXPENSES ====================

export async function getExpenses(options?: {
  startDate?: string;
  endDate?: string;
  category?: string;
  limit?: number;
}): Promise<Expense[]> {
  let query = supabase
    .from('expenses')
    .select('*, credit_card:credit_cards(*)')
    .order('date', { ascending: false });

  if (options?.startDate) {
    query = query.gte('date', options.startDate);
  }
  if (options?.endDate) {
    query = query.lte('date', options.endDate);
  }
  if (options?.category) {
    query = query.eq('category', options.category);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getExpensesByMonth(
  month: number,
  year: number
): Promise<Expense[]> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];

  return getExpenses({ startDate, endDate });
}

export async function createExpense(
  expense: Omit<Expense, 'id' | 'created_at' | 'credit_card'>
): Promise<Expense> {
  const { data, error } = await supabase
    .from('expenses')
    .insert(expense)
    .select('*, credit_card:credit_cards(*)')
    .single();

  if (error) throw error;
  return data;
}

export async function updateExpense(
  id: string,
  updates: Partial<Omit<Expense, 'id' | 'created_at' | 'credit_card'>>
): Promise<Expense> {
  const { data, error } = await supabase
    .from('expenses')
    .update(updates)
    .eq('id', id)
    .select('*, credit_card:credit_cards(*)')
    .single();

  if (error) throw error;
  return data;
}

export async function deleteExpense(id: string): Promise<void> {
  const { error } = await supabase.from('expenses').delete().eq('id', id);
  if (error) throw error;
}

// ==================== CASH TRACKER ====================

export async function getCashTracker(
  month: number,
  year: number
): Promise<CashTracker | null> {
  const { data, error } = await supabase
    .from('cash_tracker')
    .select('*')
    .eq('month', month)
    .eq('year', year)
    .single();

  if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
  return data;
}

export async function upsertCashTracker(
  tracker: Omit<CashTracker, 'id' | 'created_at'>
): Promise<CashTracker> {
  const { data, error } = await supabase
    .from('cash_tracker')
    .upsert(tracker, { onConflict: 'month,year' })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==================== ANALYTICS ====================

export async function getCashExpensesByMonth(
  month: number,
  year: number
): Promise<number> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('expenses')
    .select('amount')
    .eq('payment_method', 'cash')
    .gte('date', startDate)
    .lte('date', endDate);

  if (error) throw error;
  return (data || []).reduce((sum, e) => sum + Number(e.amount), 0);
}

export async function getExpensesByCardAndCategory(
  month: number,
  year: number
): Promise<{ credit_card_id: string; category: string; total: number }[]> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('expenses')
    .select('credit_card_id, category, amount')
    .eq('payment_method', 'card')
    .not('credit_card_id', 'is', null)
    .gte('date', startDate)
    .lte('date', endDate);

  if (error) throw error;

  // Aggregate by card and category
  const aggregated: Record<string, number> = {};
  for (const expense of data || []) {
    const key = `${expense.credit_card_id}|${expense.category}`;
    aggregated[key] = (aggregated[key] || 0) + Number(expense.amount);
  }

  return Object.entries(aggregated).map(([key, total]) => {
    const [credit_card_id, category] = key.split('|');
    return { credit_card_id, category, total };
  });
}

// New function to get expenses aggregated by card, spend type, category, and region
export async function getExpensesByCardSpendTypeAndCategory(
  month: number,
  year: number
): Promise<{
  credit_card_id: string;
  spend_type: SpendType;
  region: Region | null;
  category: string;
  total: number;
}[]> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('expenses')
    .select('credit_card_id, spend_type, region, category, amount')
    .eq('payment_method', 'card')
    .not('credit_card_id', 'is', null)
    .gte('date', startDate)
    .lte('date', endDate);

  if (error) throw error;

  // Aggregate by card, spend_type, region, and category
  const aggregated: Record<string, number> = {};
  for (const expense of data || []) {
    const spendType = expense.spend_type || 'local';
    const region = expense.region || '';
    const key = `${expense.credit_card_id}|${spendType}|${region}|${expense.category}`;
    aggregated[key] = (aggregated[key] || 0) + Number(expense.amount);
  }

  return Object.entries(aggregated).map(([key, total]) => {
    const [credit_card_id, spend_type, region, category] = key.split('|');
    return {
      credit_card_id,
      spend_type: spend_type as SpendType,
      region: region ? (region as Region) : null,
      category,
      total,
    };
  });
}
