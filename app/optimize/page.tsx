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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getAllCardsWithRewards, getExpensesByCardSpendTypeAndCategory } from '@/lib/supabase';
import { EXPENSE_CATEGORIES, getSpendTypeLabel } from '@/lib/card-data';
import type { CreditCardWithRewards, SpendType, Region } from '@/types';
import { Plane, TrendingUp, AlertTriangle, CheckCircle, Target, Globe, MapPin } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface BonusCategory {
  spendType: SpendType;
  region?: Region[];
  category: string | null;
  rate: number;
  maxSpend: number | null;
  currentSpend: number;
  milesEarned: number;
  remainingSpend: number;
  potentialMiles: number;
  conditions?: string;
}

interface MilesCard {
  card: CreditCardWithRewards;
  bonusCategories: BonusCategory[];
  totalMilesEarned: number;
  totalPotentialMiles: number;
}

export default function OptimizePage() {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [milesCards, setMilesCards] = useState<MilesCard[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cardsData, spendData] = await Promise.all([
        getAllCardsWithRewards(),
        getExpensesByCardSpendTypeAndCategory(selectedMonth, selectedYear),
      ]);

      // Filter to only miles cards with bonus rates (3+ mpd)
      const milesCardsData: MilesCard[] = [];

      for (const card of cardsData) {
        if (!card.is_active || card.card_type !== 'miles') continue;

        // Find rewards with bonus rates (3+ mpd)
        const bonusRewards = card.rewards.filter(
          (r) => r.reward_type === 'miles' && r.reward_rate >= 3
        );

        if (bonusRewards.length === 0) continue;

        const bonusCategories: BonusCategory[] = [];
        let totalMilesEarned = 0;
        let totalPotentialMiles = 0;

        for (const reward of bonusRewards) {
          // Find matching spend for this reward
          const matchingSpend = spendData.filter((s) => {
            if (s.credit_card_id !== card.id) return false;

            // Match spend type
            if (reward.spend_type === 'regional') {
              // Regional matches specific regions or general overseas
              if (s.spend_type !== 'overseas' && s.spend_type !== 'regional') return false;
              if (reward.region && s.region && !reward.region.includes(s.region)) return false;
            } else if (reward.spend_type !== s.spend_type) {
              return false;
            }

            // Match category (if specified)
            if (reward.category && reward.category !== s.category) return false;

            return true;
          });

          const currentSpend = matchingSpend.reduce((sum, s) => sum + s.total, 0);

          // Get max spend for bonus
          const maxSpendForBonus = reward.max_spend_for_bonus || null;

          // Calculate miles
          const effectiveSpend = maxSpendForBonus
            ? Math.min(currentSpend, maxSpendForBonus)
            : currentSpend;
          const milesEarned = effectiveSpend * reward.reward_rate;

          const remainingSpend = maxSpendForBonus
            ? Math.max(0, maxSpendForBonus - currentSpend)
            : 0;
          const potentialMiles = remainingSpend * reward.reward_rate;

          bonusCategories.push({
            spendType: reward.spend_type,
            region: reward.region || undefined,
            category: reward.category,
            rate: reward.reward_rate,
            maxSpend: maxSpendForBonus,
            currentSpend,
            milesEarned,
            remainingSpend,
            potentialMiles,
            conditions: reward.conditions || undefined,
          });

          totalMilesEarned += milesEarned;
          totalPotentialMiles += potentialMiles;
        }

        if (bonusCategories.length > 0) {
          milesCardsData.push({
            card,
            bonusCategories,
            totalMilesEarned,
            totalPotentialMiles,
          });
        }
      }

      // Sort by potential miles (most opportunity first)
      milesCardsData.sort((a, b) => b.totalPotentialMiles - a.totalPotentialMiles);

      setMilesCards(milesCardsData);
    } catch (err) {
      console.error('Failed to load optimization data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Calculate totals
  const totalEarned = milesCards.reduce((sum, c) => sum + c.totalMilesEarned, 0);
  const totalPotential = milesCards.reduce((sum, c) => sum + c.totalPotentialMiles, 0);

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Target className="h-6 w-6 text-blue-600" />
            Miles Optimizer
          </h1>
          <p className="text-gray-600">
            Maximize your 3+ mpd bonus categories for {MONTHS[selectedMonth - 1]} {selectedYear}
          </p>
        </div>
        <div className="flex gap-2">
          <Select
            value={selectedMonth.toString()}
            onValueChange={(v) => setSelectedMonth(parseInt(v))}
          >
            <SelectTrigger className="w-[130px]">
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
          <Select
            value={selectedYear.toString()}
            onValueChange={(v) => setSelectedYear(parseInt(v))}
          >
            <SelectTrigger className="w-[90px]">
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

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 flex items-center gap-2">
              <Plane className="h-4 w-4" />
              Bonus Miles Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700">
              {Math.round(totalEarned).toLocaleString()}
            </div>
            <p className="text-xs text-blue-600">From 3+ mpd categories</p>
          </CardContent>
        </Card>

        <Card className="bg-amber-50 border-amber-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-700 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Miles Left on Table
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-700">
              {Math.round(totalPotential).toLocaleString()}
            </div>
            <p className="text-xs text-amber-600">Potential if caps maxed</p>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Optimization Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700">
              {totalEarned + totalPotential > 0
                ? Math.round((totalEarned / (totalEarned + totalPotential)) * 100)
                : 0}%
            </div>
            <p className="text-xs text-green-600">Of bonus miles captured</p>
          </CardContent>
        </Card>
      </div>

      {/* Cards Breakdown */}
      {milesCards.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <AlertTriangle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No active miles cards with bonus categories found.</p>
            <p className="text-sm text-gray-400 mt-2">
              Go to the Cards page and load Singapore cards to see optimization opportunities.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {milesCards.map((milesCard) => (
            <Card key={milesCard.card.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{milesCard.card.name}</CardTitle>
                    <p className="text-sm text-gray-500">{milesCard.card.bank}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-blue-600">
                      {Math.round(milesCard.totalMilesEarned).toLocaleString()} miles
                    </div>
                    {milesCard.totalPotentialMiles > 0 && (
                      <div className="text-sm text-amber-600">
                        +{Math.round(milesCard.totalPotentialMiles).toLocaleString()} available
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Spend Type</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Spend Cap</TableHead>
                      <TableHead>Current</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Miles</TableHead>
                      <TableHead>Remaining</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {milesCard.bonusCategories.map((cat, idx) => {
                      const progress = cat.maxSpend
                        ? Math.min(100, (cat.currentSpend / cat.maxSpend) * 100)
                        : null;
                      const isMaxed = progress !== null && progress >= 100;

                      return (
                        <TableRow key={idx}>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              {cat.spendType === 'local' ? (
                                <MapPin className="h-3 w-3 text-green-600" />
                              ) : (
                                <Globe className="h-3 w-3 text-blue-600" />
                              )}
                              <span className={`text-xs font-medium ${
                                cat.spendType === 'local' ? 'text-green-700' :
                                cat.spendType === 'overseas' ? 'text-blue-700' : 'text-purple-700'
                              }`}>
                                {getSpendTypeLabel(cat.spendType, cat.region)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {cat.category
                              ? (EXPENSE_CATEGORIES.find((c) => c.value === cat.category)?.label || cat.category)
                              : <span className="text-gray-400">All spend</span>
                            }
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                              {cat.rate} mpd
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {cat.maxSpend ? `$${cat.maxSpend.toLocaleString()}` : 'No cap'}
                          </TableCell>
                          <TableCell>${cat.currentSpend.toFixed(2)}</TableCell>
                          <TableCell>
                            {progress !== null ? (
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full ${
                                      isMaxed ? 'bg-green-500' : 'bg-blue-500'
                                    }`}
                                    style={{ width: `${Math.min(100, progress)}%` }}
                                  />
                                </div>
                                <span className="text-xs text-gray-500">
                                  {Math.round(progress)}%
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">-</span>
                            )}
                          </TableCell>
                          <TableCell className="font-medium text-blue-600">
                            {Math.round(cat.milesEarned).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            {cat.remainingSpend > 0 ? (
                              <div className="text-amber-600">
                                <div className="font-medium text-sm">
                                  ${cat.remainingSpend.toFixed(0)} to go
                                </div>
                                <div className="text-xs">
                                  = {Math.round(cat.potentialMiles).toLocaleString()} mi
                                </div>
                              </div>
                            ) : cat.maxSpend ? (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                Maxed!
                              </Badge>
                            ) : (
                              <span className="text-xs text-gray-400">-</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tips */}
      <Card className="bg-gray-50">
        <CardHeader>
          <CardTitle className="text-sm">Tips for Maximizing Miles</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-600 space-y-2">
          <p>
            <strong>1. Prioritize highest mpd first:</strong> Use your 6mpd cards (OCBC Voyage overseas)
            before 4mpd cards. For overseas travel, UOB PRVI Miles earns 3mpd in MY/TH/ID.
          </p>
          <p>
            <strong>2. Watch the caps:</strong> Most 4mpd categories cap at $1,000-$1,200/month.
            Once reached, switch to another card.
          </p>
          <p>
            <strong>3. Local vs Overseas:</strong> Always tag expenses correctly! Overseas spend
            often earns 2-4x more miles than local spend on the same card.
          </p>
          <p>
            <strong>4. Stack strategically:</strong> UOB Visa Signature (4mpd overseas + contactless),
            DBS Woman&apos;s World (4mpd online), and HSBC Revolution (4mpd contactless) can all be
            maxed in the same month.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
