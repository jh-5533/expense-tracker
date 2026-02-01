'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getCashTracker, upsertCashTracker, getCashExpensesByMonth } from '@/lib/supabase';
import type { CashTracker } from '@/types';
import { format } from 'date-fns';
import { Wallet, TrendingDown, PiggyBank, ArrowRight } from 'lucide-react';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function CashTrackerPage() {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [cashTracker, setCashTracker] = useState<CashTracker | null>(null);
  const [cashExpenses, setCashExpenses] = useState(0);
  const [startingCash, setStartingCash] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tracker, expenses] = await Promise.all([
        getCashTracker(selectedMonth, selectedYear),
        getCashExpensesByMonth(selectedMonth, selectedYear),
      ]);
      setCashTracker(tracker);
      setCashExpenses(expenses);
      setStartingCash(tracker?.starting_cash?.toString() || '');
    } catch (err) {
      console.error('Failed to load cash data:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async () => {
    if (!startingCash) return;
    setSaving(true);
    try {
      const tracker = await upsertCashTracker({
        month: selectedMonth,
        year: selectedYear,
        starting_cash: parseFloat(startingCash),
      });
      setCashTracker(tracker);
    } catch (err) {
      console.error('Failed to save cash tracker:', err);
    } finally {
      setSaving(false);
    }
  };

  const startingAmount = cashTracker?.starting_cash || 0;
  const remainingCash = startingAmount - cashExpenses;

  // Generate year options (current year and 2 years back/forward)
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
        <h1 className="text-2xl font-bold">Cash Tracker</h1>
        <p className="text-gray-600">
          Track your physical cash spending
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

      {/* Cash Flow Visualization */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-green-50 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-700 flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Starting Cash
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700">
              ${startingAmount.toFixed(2)}
            </div>
            <p className="text-xs text-green-600 mt-1">
              Cash on hand at start of month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-red-50 border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-700 flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Cash Spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-700">
              ${cashExpenses.toFixed(2)}
            </div>
            <p className="text-xs text-red-600 mt-1">
              Total cash expenses this month
            </p>
          </CardContent>
        </Card>

        <Card className={`${remainingCash >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'}`}>
          <CardHeader className="pb-2">
            <CardTitle className={`text-sm font-medium flex items-center gap-2 ${remainingCash >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
              <PiggyBank className="h-4 w-4" />
              Remaining Cash
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${remainingCash >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
              ${remainingCash.toFixed(2)}
            </div>
            <p className={`text-xs mt-1 ${remainingCash >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
              {remainingCash >= 0 ? 'Cash still available' : 'Over budget!'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Visual Flow */}
      <Card>
        <CardContent className="py-6">
          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                ${startingAmount.toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">Start</div>
            </div>
            <ArrowRight className="h-6 w-6 text-gray-400" />
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                - ${cashExpenses.toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">Spent</div>
            </div>
            <ArrowRight className="h-6 w-6 text-gray-400" />
            <div className="text-center">
              <div className={`text-2xl font-bold ${remainingCash >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                = ${remainingCash.toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">Remaining</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Set Starting Cash */}
      <Card>
        <CardHeader>
          <CardTitle>Set Starting Cash</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Label htmlFor="starting-cash">
                Starting Cash for {MONTHS[selectedMonth - 1]} {selectedYear}
              </Label>
              <Input
                id="starting-cash"
                type="number"
                step="0.01"
                min="0"
                placeholder="Enter starting cash amount"
                value={startingCash}
                onChange={(e) => setStartingCash(e.target.value)}
              />
            </div>
            <Button onClick={handleSave} disabled={saving || !startingCash}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Enter the amount of physical cash you have at the beginning of the month.
            Your cash expenses will be automatically tracked from the expenses you mark as &quot;Cash&quot;.
          </p>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="bg-gray-50">
        <CardContent className="py-4">
          <h3 className="font-medium mb-2">Tips for Cash Tracking</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Set your starting cash at the beginning of each month</li>
            <li>• Record all cash expenses with &quot;Cash&quot; as the payment method</li>
            <li>• Check this page regularly to ensure your physical cash matches</li>
            <li>• If there&apos;s a difference, you may have forgotten to record some expenses</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
