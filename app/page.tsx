'use client';

import { useState, useEffect, useCallback } from 'react';
import { ExpenseForm } from '@/components/ExpenseForm';
import { ExpenseList } from '@/components/ExpenseList';
import { Card, CardContent } from '@/components/ui/card';
import {
  getExpenses,
  getActiveCreditCards,
  createExpense,
  updateExpense,
  deleteExpense,
} from '@/lib/supabase';
import type { Expense, CreditCard, ExpenseFormData } from '@/types';
import { format, startOfMonth, endOfMonth } from 'date-fns';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const now = new Date();
      const start = format(startOfMonth(now), 'yyyy-MM-dd');
      const end = format(endOfMonth(now), 'yyyy-MM-dd');

      const [expensesData, cardsData] = await Promise.all([
        getExpenses({ startDate: start, endDate: end }),
        getActiveCreditCards(),
      ]);

      setExpenses(expensesData);
      setCards(cardsData);
    } catch (err) {
      console.error('Failed to load data:', err);
      setError('Failed to load data. Please check your Supabase connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddExpense = async (data: ExpenseFormData) => {
    try {
      const newExpense = await createExpense({
        date: data.date,
        amount: parseFloat(data.amount),
        category: data.category,
        spend_type: data.spend_type,
        region: data.region,
        description: data.description || null,
        payment_method: data.payment_method,
        credit_card_id:
          data.payment_method === 'card' ? data.credit_card_id : null,
      });
      setExpenses((prev) => [newExpense, ...prev]);
    } catch (err) {
      console.error('Failed to add expense:', err);
      setError('Failed to add expense');
    }
  };

  const handleUpdateExpense = async (id: string, data: ExpenseFormData) => {
    try {
      const updated = await updateExpense(id, {
        date: data.date,
        amount: parseFloat(data.amount),
        category: data.category,
        spend_type: data.spend_type,
        region: data.region,
        description: data.description || null,
        payment_method: data.payment_method,
        credit_card_id:
          data.payment_method === 'card' ? data.credit_card_id : null,
      });
      setExpenses((prev) =>
        prev.map((e) => (e.id === id ? updated : e))
      );
    } catch (err) {
      console.error('Failed to update expense:', err);
      setError('Failed to update expense');
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await deleteExpense(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error('Failed to delete expense:', err);
      setError('Failed to delete expense');
    }
  };

  // Calculate summary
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
        <h1 className="text-2xl font-bold">Expenses</h1>
        <p className="text-gray-600">
          {format(new Date(), 'MMMM yyyy')} - Track your daily spending
        </p>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-4 text-red-700">{error}</CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="text-sm text-gray-500">Total Spend</div>
            <div className="text-2xl font-bold">${totalSpend.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-sm text-gray-500">Card Spend</div>
            <div className="text-2xl font-bold text-blue-600">
              ${cardSpend.toFixed(2)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-sm text-gray-500">Cash Spend</div>
            <div className="text-2xl font-bold text-green-600">
              ${cashSpend.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Expense Form */}
        <ExpenseForm cards={cards} onSubmit={handleAddExpense} />

        {/* Expense List */}
        <ExpenseList
          expenses={expenses}
          cards={cards}
          onUpdate={handleUpdateExpense}
          onDelete={handleDeleteExpense}
        />
      </div>
    </div>
  );
}
