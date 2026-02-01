'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EXPENSE_CATEGORIES } from '@/lib/card-data';
import type { CreditCard, ExpenseFormData, ExpenseCategory, SpendType, Region } from '@/types';
import { format } from 'date-fns';
import { Globe, MapPin, Smartphone, CreditCard as CardIcon, Banknote } from 'lucide-react';

const REGIONS: { value: Region; label: string }[] = [
  { value: 'malaysia', label: 'Malaysia' },
  { value: 'thailand', label: 'Thailand' },
  { value: 'indonesia', label: 'Indonesia' },
  { value: 'japan', label: 'Japan' },
  { value: 'korea', label: 'Korea' },
  { value: 'china', label: 'China' },
];

// Extended spend mode for better UX - combines spend_type + category hints
type SpendMode = 'local' | 'local-online' | 'local-contactless' | 'overseas';

const SPEND_MODES: { value: SpendMode; label: string; icon: React.ReactNode; description: string; spendType: SpendType; suggestedCategory?: ExpenseCategory }[] = [
  {
    value: 'local',
    label: 'Local',
    icon: <MapPin className="h-4 w-4" />,
    description: 'In-store SGD',
    spendType: 'local'
  },
  {
    value: 'local-online',
    label: 'Online',
    icon: <Smartphone className="h-4 w-4" />,
    description: 'Online shopping',
    spendType: 'local',
    suggestedCategory: 'online'
  },
  {
    value: 'local-contactless',
    label: 'Contactless',
    icon: <CardIcon className="h-4 w-4" />,
    description: 'Tap to pay',
    spendType: 'local',
    suggestedCategory: 'contactless'
  },
  {
    value: 'overseas',
    label: 'Overseas',
    icon: <Globe className="h-4 w-4" />,
    description: 'Foreign currency',
    spendType: 'overseas'
  },
];

interface ExpenseFormProps {
  cards: CreditCard[];
  onSubmit: (data: ExpenseFormData) => Promise<void>;
  initialData?: Partial<ExpenseFormData>;
  isEditing?: boolean;
}

export function ExpenseForm({
  cards,
  onSubmit,
  initialData,
  isEditing = false,
}: ExpenseFormProps) {
  const [formData, setFormData] = useState<ExpenseFormData>({
    date: initialData?.date || format(new Date(), 'yyyy-MM-dd'),
    amount: initialData?.amount || '',
    category: initialData?.category || 'food',
    spend_type: initialData?.spend_type || 'local',
    region: initialData?.region || null,
    description: initialData?.description || '',
    payment_method: initialData?.payment_method || 'card',
    credit_card_id: initialData?.credit_card_id || null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Derive spend mode from current form state
  const getCurrentSpendMode = (): SpendMode => {
    if (formData.spend_type === 'overseas') return 'overseas';
    if (formData.category === 'online') return 'local-online';
    if (formData.category === 'contactless') return 'local-contactless';
    return 'local';
  };
  const [spendMode, setSpendMode] = useState<SpendMode>(getCurrentSpendMode());

  useEffect(() => {
    // Set default card if payment method is card and no card selected
    if (formData.payment_method === 'card' && !formData.credit_card_id && cards.length > 0) {
      const defaultCard = cards.find((c) => c.is_default) || cards[0];
      setFormData((prev) => ({ ...prev, credit_card_id: defaultCard.id }));
    }
  }, [cards, formData.payment_method, formData.credit_card_id]);

  // Handle spend mode changes
  const handleSpendModeChange = (mode: SpendMode) => {
    setSpendMode(mode);
    const modeConfig = SPEND_MODES.find(m => m.value === mode);
    if (modeConfig) {
      setFormData((prev) => ({
        ...prev,
        spend_type: modeConfig.spendType,
        region: mode === 'overseas' ? prev.region : null,
        // Auto-set category if suggested, but only if not already set to something specific
        ...(modeConfig.suggestedCategory && { category: modeConfig.suggestedCategory }),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      if (!isEditing) {
        // Reset form after successful submit (only for new expenses)
        setFormData({
          date: format(new Date(), 'yyyy-MM-dd'),
          amount: '',
          category: 'food',
          spend_type: 'local',
          region: null,
          description: '',
          payment_method: 'card',
          credit_card_id: cards.find((c) => c.is_default)?.id || cards[0]?.id || null,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickCategory = (category: ExpenseCategory) => {
    setFormData((prev) => ({ ...prev, category }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Expense' : 'Add Expense'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* STEP 1: Spend Mode - Most Important for Rewards */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">How did you pay?</Label>
            <div className="grid grid-cols-4 gap-2">
              {SPEND_MODES.map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => handleSpendModeChange(mode.value)}
                  className={`p-3 rounded-lg border-2 transition-all text-center ${
                    spendMode === mode.value
                      ? mode.value === 'overseas'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : mode.value === 'local-online'
                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                        : mode.value === 'local-contactless'
                        ? 'border-amber-500 bg-amber-50 text-amber-700'
                        : 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex justify-center mb-1">{mode.icon}</div>
                  <div className="text-xs font-medium">{mode.label}</div>
                  <div className="text-[10px] text-gray-500">{mode.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Region Selector (for overseas spend) */}
          {spendMode === 'overseas' && (
            <div className="space-y-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <Label className="text-sm text-blue-700">Region (for better rates)</Label>
              <div className="flex flex-wrap gap-1">
                <Badge
                  variant={!formData.region ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setFormData((prev) => ({ ...prev, region: null }))}
                >
                  General
                </Badge>
                {REGIONS.map((region) => (
                  <Badge
                    key={region.value}
                    variant={formData.region === region.value ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => setFormData((prev) => ({ ...prev, region: region.value }))}
                  >
                    {region.label}
                  </Badge>
                ))}
              </div>
              <p className="text-[10px] text-blue-600">
                UOB PRVI Miles: 3mpd for MY/TH/ID vs 2.4mpd other overseas
              </p>
            </div>
          )}

          {/* STEP 2: Amount and Date - Core Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, amount: e.target.value }))
                }
                required
                className="text-lg font-medium"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, date: e.target.value }))
                }
                required
              />
            </div>
          </div>

          {/* STEP 3: Category - Quick Buttons + Full Dropdown */}
          <div className="space-y-2">
            <Label>Category</Label>
            <div className="flex flex-wrap gap-1.5">
              {['food', 'transport', 'shopping', 'groceries', 'fuel', 'online', 'contactless', 'others'].map(
                (cat) => (
                  <Button
                    key={cat}
                    type="button"
                    variant={formData.category === cat ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleQuickCategory(cat as ExpenseCategory)}
                    className="text-xs h-7"
                  >
                    {EXPENSE_CATEGORIES.find((c) => c.value === cat)?.label || cat}
                  </Button>
                )
              )}
            </div>
            <Select
              value={formData.category}
              onValueChange={(value: ExpenseCategory) =>
                setFormData((prev) => ({ ...prev, category: value }))
              }
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* STEP 4: Payment Method + Card */}
          <div className="space-y-2">
            <Label>Payment</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={formData.payment_method === 'card' ? 'default' : 'outline'}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, payment_method: 'card' }))
                }
                className="flex-1"
                size="sm"
              >
                <CardIcon className="h-4 w-4 mr-1" />
                Card
              </Button>
              <Button
                type="button"
                variant={formData.payment_method === 'cash' ? 'default' : 'outline'}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    payment_method: 'cash',
                    credit_card_id: null,
                  }))
                }
                className="flex-1"
                size="sm"
              >
                <Banknote className="h-4 w-4 mr-1" />
                Cash
              </Button>
            </div>
          </div>

          {/* Credit Card Selector */}
          {formData.payment_method === 'card' && (
            <div className="space-y-2">
              <Label htmlFor="card">Credit Card</Label>
              <Select
                value={formData.credit_card_id || ''}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, credit_card_id: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select card" />
                </SelectTrigger>
                <SelectContent>
                  {cards.map((card) => (
                    <SelectItem key={card.id} value={card.id}>
                      {card.bank} - {card.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Description - Collapsed by Default */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-xs text-gray-500">Description (optional)</Label>
            <Input
              id="description"
              placeholder="What was this for?"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, description: e.target.value }))
              }
            />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : isEditing
              ? 'Update Expense'
              : 'Add Expense'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
