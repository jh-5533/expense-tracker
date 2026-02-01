'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { getExpenses, getAllCardsWithRewards, getExpensesByCardAndCategory } from '@/lib/supabase';
import { calculateRewardsForCard, formatRewards } from '@/lib/rewards-calculator';
import { EXPENSE_CATEGORIES } from '@/lib/card-data';
import type { Expense, CreditCardWithRewards } from '@/types';
import {
  startOfWeek,
  endOfWeek,
  format,
  eachWeekOfInterval,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
} from 'date-fns';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, DollarSign, CreditCard, Wallet } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CATEGORY_COLORS: Record<string, string> = {
  food: '#f97316',
  transport: '#3b82f6',
  shopping: '#ec4899',
  groceries: '#22c55e',
  utilities: '#eab308',
  entertainment: '#a855f7',
  fuel: '#ef4444',
  online: '#6366f1',
  others: '#6b7280',
};

export default function DashboardPage() {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRewardsCashback, setTotalRewardsCashback] = useState(0);
  const [totalRewardsMiles, setTotalRewardsMiles] = useState(0);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const startDate = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
      const endDate = new Date(selectedYear, selectedMonth, 0).toISOString().split('T')[0];

      const [expensesData, cardsData, spendByCard] = await Promise.all([
        getExpenses({ startDate, endDate }),
        getAllCardsWithRewards(),
        getExpensesByCardAndCategory(selectedMonth, selectedYear),
      ]);

      setExpenses(expensesData);

      // Calculate rewards
      let cashback = 0;
      let miles = 0;

      for (const card of cardsData) {
        if (!card.is_active) continue;
        const cardSpend = spendByCard.filter((s) => s.credit_card_id === card.id);
        if (cardSpend.length === 0) continue;

        const cardMonthlySpend = cardSpend.reduce((sum, s) => sum + s.total, 0);
        const summary = calculateRewardsForCard(card, spendByCard, cardMonthlySpend);

        if (summary.rewardType === 'cashback') {
          cashback += summary.totalRewards;
        } else if (summary.rewardType === 'miles') {
          miles += summary.totalRewards;
        }
      }

      setTotalRewardsCashback(cashback);
      setTotalRewardsMiles(miles);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Calculate metrics
  const totalSpend = expenses.reduce(
    (sum, e) => sum + parseFloat(e.amount.toString()),
    0
  );
  const cardSpend = expenses
    .filter((e) => e.payment_method === 'card')
    .reduce((sum, e) => sum + parseFloat(e.amount.toString()), 0);
  const cashSpend = expenses
    .filter((e) => e.payment_method === 'cash')
    .reduce((sum, e) => sum + parseFloat(e.amount.toString()), 0);

  // Weekly data for bar chart
  const monthStart = startOfMonth(new Date(selectedYear, selectedMonth - 1));
  const monthEnd = endOfMonth(monthStart);
  const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });

  const weeklyData = weeks.map((weekStart, index) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    const weekExpenses = expenses.filter((e) =>
      isWithinInterval(new Date(e.date), { start: weekStart, end: weekEnd })
    );

    const byCategory: Record<string, number> = {};
    for (const expense of weekExpenses) {
      const cat = expense.category;
      byCategory[cat] = (byCategory[cat] || 0) + parseFloat(expense.amount.toString());
    }

    return {
      week: `Week ${index + 1}`,
      food: byCategory.food || 0,
      transport: byCategory.transport || 0,
      shopping: byCategory.shopping || 0,
      groceries: byCategory.groceries || 0,
      entertainment: byCategory.entertainment || 0,
      fuel: byCategory.fuel || 0,
      online: byCategory.online || 0,
      utilities: byCategory.utilities || 0,
      others: byCategory.others || 0,
    };
  });

  // Category breakdown for pie chart
  const categoryTotals = expenses.reduce((acc, e) => {
    const cat = e.category;
    acc[cat] = (acc[cat] || 0) + parseFloat(e.amount.toString());
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      name: EXPENSE_CATEGORIES.find((c) => c.value === category)?.label || category,
      value: amount,
      color: CATEGORY_COLORS[category] || '#6b7280',
    }))
    .sort((a, b) => b.value - a.value);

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
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-600">
            Overview of your spending for {MONTHS[selectedMonth - 1]} {selectedYear}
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Total Spend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalSpend.toFixed(2)}</div>
            <p className="text-xs text-gray-500">{expenses.length} transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Card Spend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">${cardSpend.toFixed(2)}</div>
            <p className="text-xs text-gray-500">
              {((cardSpend / totalSpend) * 100 || 0).toFixed(0)}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Cash Spend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${cashSpend.toFixed(2)}</div>
            <p className="text-xs text-gray-500">
              {((cashSpend / totalSpend) * 100 || 0).toFixed(0)}% of total
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Rewards Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-green-700">
              ${totalRewardsCashback.toFixed(2)} cashback
            </div>
            {totalRewardsMiles > 0 && (
              <div className="text-sm font-medium text-blue-700">
                + {Math.round(totalRewardsMiles).toLocaleString()} miles
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Weekly Spending Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {expenses.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                No expenses recorded this month
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => [`$${Number(value).toFixed(2)}`, '']}
                  />
                  <Legend />
                  <Bar dataKey="food" stackId="a" fill={CATEGORY_COLORS.food} name="Food" />
                  <Bar dataKey="transport" stackId="a" fill={CATEGORY_COLORS.transport} name="Transport" />
                  <Bar dataKey="shopping" stackId="a" fill={CATEGORY_COLORS.shopping} name="Shopping" />
                  <Bar dataKey="groceries" stackId="a" fill={CATEGORY_COLORS.groceries} name="Groceries" />
                  <Bar dataKey="others" stackId="a" fill={CATEGORY_COLORS.others} name="Others" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Category Breakdown Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {expenses.length === 0 ? (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                No expenses recorded this month
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) =>
                      `${name} ${((percent || 0) * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`$${Number(value).toFixed(2)}`, '']} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Spending Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Top Spending Categories</CardTitle>
        </CardHeader>
        <CardContent>
          {pieData.length === 0 ? (
            <p className="text-gray-500">No expenses recorded this month</p>
          ) : (
            <div className="space-y-3">
              {pieData.slice(0, 5).map((cat, index) => (
                <div key={cat.name} className="flex items-center gap-3">
                  <div className="text-lg font-bold text-gray-400 w-6">
                    {index + 1}
                  </div>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <span className="font-medium">{cat.name}</span>
                      <span className="font-bold">${cat.value.toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          width: `${(cat.value / totalSpend) * 100}%`,
                          backgroundColor: cat.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
