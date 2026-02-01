'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ExpenseForm } from './ExpenseForm';
import { EXPENSE_CATEGORIES } from '@/lib/card-data';
import type { Expense, CreditCard, ExpenseFormData } from '@/types';
import { format } from 'date-fns';
import { Pencil, Trash2, CreditCard as CardIcon, Banknote } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  cards: CreditCard[];
  onUpdate: (id: string, data: ExpenseFormData) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const categoryColors: Record<string, string> = {
  food: 'bg-orange-100 text-orange-800',
  transport: 'bg-blue-100 text-blue-800',
  shopping: 'bg-pink-100 text-pink-800',
  groceries: 'bg-green-100 text-green-800',
  utilities: 'bg-yellow-100 text-yellow-800',
  entertainment: 'bg-purple-100 text-purple-800',
  fuel: 'bg-red-100 text-red-800',
  online: 'bg-indigo-100 text-indigo-800',
  others: 'bg-gray-100 text-gray-800',
};

export function ExpenseList({
  expenses,
  cards,
  onUpdate,
  onDelete,
}: ExpenseListProps) {
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleEdit = async (data: ExpenseFormData) => {
    if (!editingExpense) return;
    await onUpdate(editingExpense.id, data);
    setEditingExpense(null);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-gray-500">
          No expenses recorded yet. Add your first expense above!
        </CardContent>
      </Card>
    );
  }

  // Group expenses by date
  const groupedExpenses = expenses.reduce((groups, expense) => {
    const date = expense.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(expense);
    return groups;
  }, {} as Record<string, Expense[]>);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(groupedExpenses).map(([date, dayExpenses]) => (
            <div key={date}>
              <div className="text-sm font-medium text-gray-500 mb-2">
                {format(new Date(date), 'EEEE, MMMM d, yyyy')}
              </div>
              <div className="space-y-2">
                {dayExpenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                        {expense.payment_method === 'card' ? (
                          <CardIcon className="h-4 w-4 text-gray-600" />
                        ) : (
                          <Banknote className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="secondary"
                            className={categoryColors[expense.category]}
                          >
                            {EXPENSE_CATEGORIES.find(
                              (c) => c.value === expense.category
                            )?.label || expense.category}
                          </Badge>
                          {expense.credit_card && (
                            <span className="text-xs text-gray-500">
                              {expense.credit_card.bank}
                            </span>
                          )}
                        </div>
                        {expense.description && (
                          <p className="text-sm text-gray-600 mt-1">
                            {expense.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">
                        ${parseFloat(expense.amount.toString()).toFixed(2)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingExpense(expense)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(expense.id)}
                        disabled={deletingId === expense.id}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingExpense} onOpenChange={() => setEditingExpense(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Expense</DialogTitle>
          </DialogHeader>
          {editingExpense && (
            <ExpenseForm
              cards={cards}
              onSubmit={handleEdit}
              initialData={{
                date: editingExpense.date,
                amount: editingExpense.amount.toString(),
                category: editingExpense.category,
                description: editingExpense.description || '',
                payment_method: editingExpense.payment_method,
                credit_card_id: editingExpense.credit_card_id,
              }}
              isEditing
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
