// Rewards Calculator - Calculate rewards based on spending and card rewards

import type { CreditCardWithRewards, RewardsSummary } from '@/types';

interface SpendByCategory {
  credit_card_id: string;
  category: string;
  total: number;
}

export function calculateRewardsForCard(
  card: CreditCardWithRewards,
  spendByCategory: SpendByCategory[],
  totalMonthlySpend: number
): RewardsSummary {
  const cardSpend = spendByCategory.filter(
    (s) => s.credit_card_id === card.id
  );

  let totalRewards = 0;
  const rewardsByCategory: RewardsSummary['rewardsByCategory'] = [];

  // Track spend by category for this card
  const categorySpendMap = new Map<string, number>();
  for (const spend of cardSpend) {
    categorySpendMap.set(spend.category, spend.total);
  }

  // Calculate rewards for each category
  for (const [category, spend] of categorySpendMap) {
    // Find the best matching reward rule for this category
    let reward = card.rewards.find((r) => r.category === category);

    // Fall back to "others" if no specific category match
    if (!reward) {
      reward = card.rewards.find((r) => r.category === 'others');
    }

    if (reward) {
      // Check minimum spend requirement (monthly total)
      const minSpendMet = !reward.min_spend || totalMonthlySpend >= reward.min_spend;

      if (minSpendMet) {
        let categoryReward = 0;

        if (reward.reward_type === 'cashback') {
          // Cashback: rate is a decimal (e.g., 0.08 for 8%)
          categoryReward = spend * reward.reward_rate;
        } else if (reward.reward_type === 'miles') {
          // Miles: rate is miles per dollar (e.g., 1.4 mpd)
          categoryReward = spend * reward.reward_rate;
        } else {
          // Points: rate is points multiplier (e.g., 10x)
          categoryReward = spend * reward.reward_rate;
        }

        // Apply max reward cap if exists
        if (reward.max_reward && categoryReward > reward.max_reward) {
          categoryReward = reward.max_reward;
        }

        totalRewards += categoryReward;
        rewardsByCategory.push({
          category,
          spend,
          rewards: categoryReward,
        });
      } else {
        // Min spend not met - no rewards for this category
        rewardsByCategory.push({
          category,
          spend,
          rewards: 0,
        });
      }
    }
  }

  return {
    cardId: card.id,
    cardName: card.name,
    bank: card.bank,
    totalSpend: cardSpend.reduce((sum, s) => sum + s.total, 0),
    rewardType: card.card_type,
    totalRewards,
    rewardsByCategory,
  };
}

export function formatRewards(
  amount: number,
  type: 'cashback' | 'miles' | 'points'
): string {
  if (type === 'cashback') {
    return `$${amount.toFixed(2)}`;
  } else if (type === 'miles') {
    return `${Math.round(amount).toLocaleString()} miles`;
  } else {
    return `${Math.round(amount).toLocaleString()} points`;
  }
}

export function getRewardTypeIcon(type: 'cashback' | 'miles' | 'points'): string {
  switch (type) {
    case 'cashback':
      return '$';
    case 'miles':
      return '✈️';
    case 'points':
      return '⭐';
  }
}

// Get the best card recommendation for a spending category
export function getBestCardRecommendation(
  cards: CreditCardWithRewards[],
  category: string,
  amount: number
): { card: CreditCardWithRewards; expectedReward: number; formatted: string } | null {
  let bestCard: CreditCardWithRewards | null = null;
  let bestReward = 0;
  let bestRewardType: 'cashback' | 'miles' | 'points' = 'cashback';

  for (const card of cards) {
    if (!card.is_active) continue;

    // Find reward for this category
    let reward = card.rewards.find((r) => r.category === category);
    if (!reward) {
      reward = card.rewards.find((r) => r.category === 'others');
    }

    if (reward) {
      let expectedReward = amount * reward.reward_rate;
      if (reward.max_reward && expectedReward > reward.max_reward) {
        expectedReward = reward.max_reward;
      }

      // For comparison, convert to a common "value"
      // Assume 1 mile = $0.02, 1 point = $0.005
      let normalizedValue = expectedReward;
      if (reward.reward_type === 'miles') {
        normalizedValue = expectedReward * 0.02;
      } else if (reward.reward_type === 'points') {
        normalizedValue = expectedReward * 0.005;
      }

      if (normalizedValue > bestReward) {
        bestReward = normalizedValue;
        bestCard = card;
        bestRewardType = reward.reward_type;
      }
    }
  }

  if (!bestCard) return null;

  // Recalculate actual reward for best card
  let reward = bestCard.rewards.find((r) => r.category === category);
  if (!reward) {
    reward = bestCard.rewards.find((r) => r.category === 'others');
  }

  if (!reward) return null;

  let expectedReward = amount * reward.reward_rate;
  if (reward.max_reward && expectedReward > reward.max_reward) {
    expectedReward = reward.max_reward;
  }

  return {
    card: bestCard,
    expectedReward,
    formatted: formatRewards(expectedReward, bestRewardType),
  };
}
