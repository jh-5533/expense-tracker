'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  getAllCardsWithRewards,
  getExpensesByCardAndCategory,
  getExpenses,
} from '@/lib/supabase';
import { calculateRewardsForCard, formatRewards } from '@/lib/rewards-calculator';
import { EXPENSE_CATEGORIES } from '@/lib/card-data';
import type { CreditCardWithRewards, RewardsSummary } from '@/types';
import { Gift, CreditCard, TrendingUp, AlertCircle } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function RewardsPage() {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [cards, setCards] = useState<CreditCardWithRewards[]>([]);
  const [rewardsSummaries, setRewardsSummaries] = useState<RewardsSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalMonthlySpend, setTotalMonthlySpend] = useState(0);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cardsData, spendData, allExpenses] = await Promise.all([
        getAllCardsWithRewards(),
        getExpensesByCardAndCategory(selectedMonth, selectedYear),
        getExpenses({
          startDate: `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`,
          endDate: new Date(selectedYear, selectedMonth, 0).toISOString().split('T')[0],
        }),
      ]);

      setCards(cardsData);

      // Calculate total monthly spend for min spend checks
      const totalSpend = allExpenses.reduce(
        (sum, e) => sum + parseFloat(e.amount.toString()),
        0
      );
      setTotalMonthlySpend(totalSpend);

      // Calculate rewards for each card
      const summaries: RewardsSummary[] = [];
      for (const card of cardsData) {
        if (!card.is_active) continue;

        const cardSpend = spendData.filter((s) => s.credit_card_id === card.id);
        if (cardSpend.length === 0) continue;

        // Calculate per-card monthly spend for min spend
        const cardMonthlySpend = cardSpend.reduce((sum, s) => sum + s.total, 0);

        const summary = calculateRewardsForCard(card, spendData, cardMonthlySpend);
        if (summary.totalSpend > 0) {
          summaries.push(summary);
        }
      }

      // Sort by total rewards (approximate value)
      summaries.sort((a, b) => {
        const aValue = a.rewardType === 'cashback' ? a.totalRewards : a.totalRewards * 0.02;
        const bValue = b.rewardType === 'cashback' ? b.totalRewards : b.totalRewards * 0.02;
        return bValue - aValue;
      });

      setRewardsSummaries(summaries);
    } catch (err) {
      console.error('Failed to load rewards data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Calculate totals
  const totalCashback = rewardsSummaries
    .filter((s) => s.rewardType === 'cashback')
    .reduce((sum, s) => sum + s.totalRewards, 0);

  const totalMiles = rewardsSummaries
    .filter((s) => s.rewardType === 'miles')
    .reduce((sum, s) => sum + s.totalRewards, 0);

  const totalPoints = rewardsSummaries
    .filter((s) => s.rewardType === 'points')
    .reduce((sum, s) => sum + s.totalRewards, 0);

  // Generate year options
  const yearOptions = [];
  for (let y = now.getFullYear() - 2; y <= now.getFullYear() + 1; y++) {
    yearOptions.push(y);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Rewards Calculator</h1>
        <p className="text-gray-600">
          See how much you&apos;ve earned from your credit card spending
        </p>
      </div>

      {/* Month/Year Selector */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex gap-4 items-end">
            <div className="space-y-2">
              <Label>Month</Label>
              <Select
                value={selectedMonth.toString()}
                onValueChange={(v) => setSelectedMonth(parseInt(v))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((month, index) => (
                    <SelectItem key={index} value={(index + 1).toString()}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Year</Label>
              <Select
                value={selectedYear.toString()}
                onValueChange={(v) => setSelectedYear(parseInt(v))}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {yearOptions.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rewards Summary */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Total Card Spend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${rewardsSummaries.reduce((sum, s) => sum + s.totalSpend, 0).toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
              <Gift className="h-4 w-4" />
              Cashback Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              ${totalCashback.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center gap-2">
              ✈️ Miles Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">
              {Math.round(totalMiles).toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-700 flex items-center gap-2">
              ⭐ Points Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">
              {Math.round(totalPoints).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-Card Breakdown */}
      {rewardsSummaries.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <AlertCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              No card spending recorded for {MONTHS[selectedMonth - 1]} {selectedYear}.
            </p>
            <p className="text-sm text-gray-400 mt-2">
              Add expenses with a credit card to see your rewards.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {rewardsSummaries.map((summary) => (
            <Card key={summary.cardId}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-gray-500" />
                    <div>
                      <CardTitle className="text-lg">{summary.cardName}</CardTitle>
                      <p className="text-sm text-gray-500">{summary.bank}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant="secondary"
                      className={
                        summary.rewardType === 'cashback'
                          ? 'bg-green-100 text-green-800'
                          : summary.rewardType === 'miles'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }
                    >
                      {formatRewards(summary.totalRewards, summary.rewardType)}
                    </Badge>
                    <p className="text-sm text-gray-500 mt-1">
                      from ${summary.totalSpend.toFixed(2)} spend
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Spend</TableHead>
                      <TableHead className="text-right">Rewards</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.rewardsByCategory.map((cat) => (
                      <TableRow key={cat.category}>
                        <TableCell>
                          {EXPENSE_CATEGORIES.find((c) => c.value === cat.category)
                            ?.label || cat.category}
                        </TableCell>
                        <TableCell className="text-right">
                          ${cat.spend.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatRewards(cat.rewards, summary.rewardType)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Min Spend Warnings */}
      {cards.filter((c) => c.is_active).some((card) =>
        card.rewards.some((r) => r.min_spend && totalMonthlySpend < r.min_spend)
      ) && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardHeader>
            <CardTitle className="text-sm text-yellow-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Minimum Spend Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-yellow-700">
            <ul className="space-y-1">
              {cards
                .filter((c) => c.is_active)
                .map((card) => {
                  const minSpendRewards = card.rewards.filter(
                    (r) => r.min_spend && totalMonthlySpend < r.min_spend
                  );
                  if (minSpendRewards.length === 0) return null;
                  return minSpendRewards.map((r) => (
                    <li key={`${card.id}-${r.id}`}>
                      <strong>{card.name}</strong>: Spend ${r.min_spend} to unlock{' '}
                      {r.conditions || 'bonus rewards'} (currently ${totalMonthlySpend.toFixed(2)})
                    </li>
                  ));
                })}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
