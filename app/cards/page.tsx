'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import {
  getAllCardsWithRewards,
  createCreditCard,
  updateCreditCard,
  deleteCreditCard,
  createCardReward,
  updateCardReward,
  deleteCardReward,
} from '@/lib/supabase';
import { SINGAPORE_CREDIT_CARDS, EXPENSE_CATEGORIES, formatRewardRate, getSpendTypeLabel } from '@/lib/card-data';
import type { CreditCardWithRewards, CardReward, SpendType, Region } from '@/types';
import { Plus, Pencil, Trash2, CreditCard as CardIcon, Sparkles, Calendar, Globe, MapPin } from 'lucide-react';

const SPEND_TYPES: { value: SpendType; label: string }[] = [
  { value: 'local', label: 'Local (SGD)' },
  { value: 'overseas', label: 'Overseas (FCY)' },
  { value: 'regional', label: 'Regional (Specific Countries)' },
];

const REGIONS: { value: Region; label: string }[] = [
  { value: 'malaysia', label: 'Malaysia' },
  { value: 'thailand', label: 'Thailand' },
  { value: 'indonesia', label: 'Indonesia' },
  { value: 'asean', label: 'ASEAN' },
  { value: 'japan', label: 'Japan' },
  { value: 'korea', label: 'Korea' },
  { value: 'china', label: 'China' },
];

export default function CardsPage() {
  const [cards, setCards] = useState<CreditCardWithRewards[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showSeedDialog, setShowSeedDialog] = useState(false);
  const [editingReward, setEditingReward] = useState<{
    cardId: string;
    reward?: CardReward;
  } | null>(null);
  const [selectedCard, setSelectedCard] = useState<CreditCardWithRewards | null>(null);
  const [editingBillingCycle, setEditingBillingCycle] = useState(false);

  const loadCards = useCallback(async () => {
    try {
      const data = await getAllCardsWithRewards();
      setCards(data);
    } catch (err) {
      console.error('Failed to load cards:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const handleToggleActive = async (card: CreditCardWithRewards) => {
    try {
      await updateCreditCard(card.id, { is_active: !card.is_active });
      setCards((prev) =>
        prev.map((c) =>
          c.id === card.id ? { ...c, is_active: !c.is_active } : c
        )
      );
    } catch (err) {
      console.error('Failed to update card:', err);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!confirm('Delete this card and all its rewards?')) return;
    try {
      await deleteCreditCard(cardId);
      setCards((prev) => prev.filter((c) => c.id !== cardId));
      if (selectedCard?.id === cardId) {
        setSelectedCard(null);
      }
    } catch (err) {
      console.error('Failed to delete card:', err);
    }
  };

  const handleSeedCards = async () => {
    setShowSeedDialog(false);
    setLoading(true);
    try {
      for (const cardData of SINGAPORE_CREDIT_CARDS) {
        // Create the card
        const newCard = await createCreditCard({
          name: cardData.name,
          bank: cardData.bank,
          card_type: cardData.cardType,
          is_active: true,
          is_default: false,
          billing_cycle_day: null,
          statement_date_day: null,
          due_date_day: null,
        });

        // Create rewards for the card
        for (const reward of cardData.rewards) {
          await createCardReward({
            credit_card_id: newCard.id,
            spend_type: reward.spendType,
            region: reward.region || null,
            category: reward.category || null,
            reward_type: reward.rewardType,
            reward_rate: reward.rewardRate,
            min_spend: reward.minSpend || null,
            max_reward: reward.maxReward || null,
            max_spend_for_bonus: reward.maxSpendForBonus || null,
            conditions: reward.conditions || null,
          });
        }
      }
      await loadCards();
    } catch (err) {
      console.error('Failed to seed cards:', err);
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-2xl font-bold">Credit Cards</h1>
          <p className="text-gray-600">
            Manage your cards and their reward rates
          </p>
        </div>
        <div className="flex gap-2">
          {cards.length === 0 && (
            <Button onClick={() => setShowSeedDialog(true)} variant="outline">
              <Sparkles className="h-4 w-4 mr-2" />
              Load SG Cards
            </Button>
          )}
          <AddCardDialog
            open={showAddDialog}
            onOpenChange={setShowAddDialog}
            onAdd={async (data) => {
              const newCard = await createCreditCard({
                ...data,
                billing_cycle_day: null,
                statement_date_day: null,
                due_date_day: null,
              });
              setCards((prev) => [...prev, { ...newCard, rewards: [] }]);
              setShowAddDialog(false);
            }}
          />
        </div>
      </div>

      {/* Seed Dialog */}
      <Dialog open={showSeedDialog} onOpenChange={setShowSeedDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Load Singapore Credit Cards</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-gray-600">
              This will add {SINGAPORE_CREDIT_CARDS.length} popular Singapore
              credit cards with their reward rates pre-configured:
            </p>
            <ul className="text-sm text-gray-500 list-disc pl-5 max-h-48 overflow-y-auto">
              {SINGAPORE_CREDIT_CARDS.map((card) => (
                <li key={card.name}>
                  {card.bank} - {card.name}
                </li>
              ))}
            </ul>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowSeedDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleSeedCards}>Load Cards</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Cards List */}
        <div className="md:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Cards</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {cards.length === 0 ? (
                <p className="text-gray-500 text-sm">
                  No cards yet. Add a card or load Singapore cards to get started.
                </p>
              ) : (
                cards.map((card) => (
                  <div
                    key={card.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedCard?.id === card.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedCard(card)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CardIcon className="h-4 w-4 text-gray-500" />
                        <div>
                          <div className="font-medium text-sm">{card.name}</div>
                          <div className="text-xs text-gray-500">{card.bank}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={card.is_active ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {card.card_type}
                        </Badge>
                        <Switch
                          checked={card.is_active}
                          onCheckedChange={() => handleToggleActive(card)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Card Details */}
        <div className="md:col-span-2">
          {selectedCard ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{selectedCard.name}</CardTitle>
                    <p className="text-gray-500">{selectedCard.bank}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setEditingReward({ cardId: selectedCard.id })
                      }
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Reward
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteCard(selectedCard.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Billing Cycle Section */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="font-medium text-sm">Billing Cycle</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingBillingCycle(true)}
                    >
                      <Pencil className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-gray-500">Cycle Start</div>
                      <div className="font-medium">
                        {selectedCard.billing_cycle_day
                          ? `Day ${selectedCard.billing_cycle_day}`
                          : 'Not set'}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">Statement Date</div>
                      <div className="font-medium">
                        {selectedCard.statement_date_day
                          ? `Day ${selectedCard.statement_date_day}`
                          : 'Not set'}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">Due Date</div>
                      <div className="font-medium">
                        {selectedCard.due_date_day
                          ? `Day ${selectedCard.due_date_day}`
                          : 'Not set'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rewards Table */}
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Spend Type</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Reward</TableHead>
                      <TableHead>Min Spend</TableHead>
                      <TableHead>Spend Cap</TableHead>
                      <TableHead>Max Reward</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedCard.rewards.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-gray-500">
                          No rewards configured. Add a reward to track earnings.
                        </TableCell>
                      </TableRow>
                    ) : (
                      selectedCard.rewards.map((reward) => (
                        <TableRow key={reward.id}>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              {reward.spend_type === 'local' ? (
                                <MapPin className="h-3 w-3 text-green-600" />
                              ) : (
                                <Globe className="h-3 w-3 text-blue-600" />
                              )}
                              <span className={`text-xs font-medium ${
                                reward.spend_type === 'local' ? 'text-green-700' :
                                reward.spend_type === 'overseas' ? 'text-blue-700' : 'text-purple-700'
                              }`}>
                                {getSpendTypeLabel(reward.spend_type, reward.region || undefined)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {reward.category
                              ? (EXPENSE_CATEGORIES.find((c) => c.value === reward.category)?.label || reward.category)
                              : <span className="text-gray-400">All spend</span>
                            }
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={
                              reward.reward_type === 'miles' ? 'bg-blue-100 text-blue-800' :
                              reward.reward_type === 'cashback' ? 'bg-green-100 text-green-800' :
                              'bg-purple-100 text-purple-800'
                            }>
                              {formatRewardRate(reward.reward_rate, reward.reward_type)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            {reward.min_spend ? (
                              <span className="text-amber-600">${reward.min_spend.toLocaleString()}</span>
                            ) : (
                              <span className="text-gray-300">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-xs">
                            {reward.max_spend_for_bonus ? (
                              <span className="text-blue-600">${reward.max_spend_for_bonus.toLocaleString()}/mo</span>
                            ) : (
                              <span className="text-gray-300">No cap</span>
                            )}
                          </TableCell>
                          <TableCell className="text-xs">
                            {reward.max_reward ? (
                              <span className="text-green-600">${reward.max_reward.toLocaleString()}</span>
                            ) : (
                              <span className="text-gray-300">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setEditingReward({
                                    cardId: selectedCard.id,
                                    reward,
                                  })
                                }
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600"
                                onClick={async () => {
                                  await deleteCardReward(reward.id);
                                  setCards((prev) =>
                                    prev.map((c) =>
                                      c.id === selectedCard.id
                                        ? {
                                            ...c,
                                            rewards: c.rewards.filter(
                                              (r) => r.id !== reward.id
                                            ),
                                          }
                                        : c
                                    )
                                  );
                                  setSelectedCard((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          rewards: prev.rewards.filter(
                                            (r) => r.id !== reward.id
                                          ),
                                        }
                                      : null
                                  );
                                }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>

                {/* Conditions Notes (collapsed view) */}
                {selectedCard.rewards.some(r => r.conditions) && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs font-medium text-gray-600 mb-2">Conditions & Notes:</p>
                    <ul className="text-xs text-gray-500 space-y-1">
                      {selectedCard.rewards.filter(r => r.conditions).map((reward) => (
                        <li key={reward.id}>
                          <span className="font-medium">
                            {reward.category
                              ? (EXPENSE_CATEGORIES.find((c) => c.value === reward.category)?.label || reward.category)
                              : getSpendTypeLabel(reward.spend_type, reward.region || undefined)
                            }:
                          </span>{' '}
                          {reward.conditions}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                Select a card to view and edit its reward rates
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Billing Cycle Dialog */}
      {editingBillingCycle && selectedCard && (
        <BillingCycleDialog
          card={selectedCard}
          onClose={() => setEditingBillingCycle(false)}
          onSave={async (data) => {
            await updateCreditCard(selectedCard.id, data);
            const updatedCard = { ...selectedCard, ...data };
            setCards((prev) =>
              prev.map((c) => (c.id === selectedCard.id ? updatedCard : c))
            );
            setSelectedCard(updatedCard);
            setEditingBillingCycle(false);
          }}
        />
      )}

      {/* Edit Reward Dialog */}
      {editingReward && (
        <EditRewardDialog
          cardId={editingReward.cardId}
          reward={editingReward.reward}
          onClose={() => setEditingReward(null)}
          onSave={async (data) => {
            if (editingReward.reward) {
              // Update existing
              const updated = await updateCardReward(editingReward.reward.id, data);
              setCards((prev) =>
                prev.map((c) =>
                  c.id === editingReward.cardId
                    ? {
                        ...c,
                        rewards: c.rewards.map((r) =>
                          r.id === editingReward.reward!.id ? updated : r
                        ),
                      }
                    : c
                )
              );
              setSelectedCard((prev) =>
                prev
                  ? {
                      ...prev,
                      rewards: prev.rewards.map((r) =>
                        r.id === editingReward.reward!.id ? updated : r
                      ),
                    }
                  : null
              );
            } else {
              // Create new
              const newReward = await createCardReward({
                credit_card_id: editingReward.cardId,
                ...data,
              });
              setCards((prev) =>
                prev.map((c) =>
                  c.id === editingReward.cardId
                    ? { ...c, rewards: [...c.rewards, newReward] }
                    : c
                )
              );
              setSelectedCard((prev) =>
                prev ? { ...prev, rewards: [...prev.rewards, newReward] } : null
              );
            }
            setEditingReward(null);
          }}
        />
      )}
    </div>
  );
}

// Add Card Dialog Component
function AddCardDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (data: {
    name: string;
    bank: string;
    card_type: 'cashback' | 'miles' | 'points';
    is_active: boolean;
    is_default: boolean;
  }) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [bank, setBank] = useState('');
  const [cardType, setCardType] = useState<'cashback' | 'miles' | 'points'>('cashback');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name || !bank) return;
    setSubmitting(true);
    try {
      await onAdd({
        name,
        bank,
        card_type: cardType,
        is_active: true,
        is_default: false,
      });
      setName('');
      setBank('');
      setCardType('cashback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Card
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Credit Card</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Card Name</Label>
            <Input
              placeholder="e.g., DBS Live Fresh"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Bank</Label>
            <Input
              placeholder="e.g., DBS"
              value={bank}
              onChange={(e) => setBank(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Card Type</Label>
            <Select value={cardType} onValueChange={(v) => setCardType(v as typeof cardType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cashback">Cashback</SelectItem>
                <SelectItem value="miles">Miles</SelectItem>
                <SelectItem value="points">Points</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleSubmit} disabled={submitting || !name || !bank} className="w-full">
            {submitting ? 'Adding...' : 'Add Card'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Edit Reward Dialog Component
function EditRewardDialog({
  cardId,
  reward,
  onClose,
  onSave,
}: {
  cardId: string;
  reward?: CardReward;
  onClose: () => void;
  onSave: (data: Omit<CardReward, 'id' | 'credit_card_id' | 'created_at'>) => Promise<void>;
}) {
  const [spendType, setSpendType] = useState<SpendType>(reward?.spend_type || 'local');
  const [selectedRegions, setSelectedRegions] = useState<Region[]>(reward?.region || []);
  const [category, setCategory] = useState(reward?.category || '');
  const [rewardType, setRewardType] = useState<'cashback' | 'miles' | 'points'>(
    reward?.reward_type || 'cashback'
  );
  const [rewardRate, setRewardRate] = useState(reward?.reward_rate?.toString() || '');
  const [minSpend, setMinSpend] = useState(reward?.min_spend?.toString() || '');
  const [maxReward, setMaxReward] = useState(reward?.max_reward?.toString() || '');
  const [maxSpendForBonus, setMaxSpendForBonus] = useState(reward?.max_spend_for_bonus?.toString() || '');
  const [conditions, setConditions] = useState(reward?.conditions || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!rewardRate) return;
    setSubmitting(true);
    try {
      await onSave({
        spend_type: spendType,
        region: spendType === 'regional' && selectedRegions.length > 0 ? selectedRegions : null,
        category: category || null,
        reward_type: rewardType,
        reward_rate: parseFloat(rewardRate),
        min_spend: minSpend ? parseFloat(minSpend) : null,
        max_reward: maxReward ? parseFloat(maxReward) : null,
        max_spend_for_bonus: maxSpendForBonus ? parseFloat(maxSpendForBonus) : null,
        conditions: conditions || null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleRegion = (region: Region) => {
    setSelectedRegions((prev) =>
      prev.includes(region)
        ? prev.filter((r) => r !== region)
        : [...prev, region]
    );
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{reward ? 'Edit Reward' : 'Add Reward'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Spend Type - Primary Selector */}
          <div className="space-y-2">
            <Label>Spend Type (Primary)</Label>
            <Select value={spendType} onValueChange={(v) => setSpendType(v as SpendType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SPEND_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              Local = SGD transactions, Overseas = Foreign currency, Regional = Specific countries
            </p>
          </div>

          {/* Region Selection for Regional Spend Type */}
          {spendType === 'regional' && (
            <div className="space-y-2">
              <Label>Regions</Label>
              <div className="flex flex-wrap gap-2">
                {REGIONS.map((region) => (
                  <Badge
                    key={region.value}
                    variant={selectedRegions.includes(region.value) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleRegion(region.value)}
                  >
                    {region.label}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-gray-500">
                Click to select/deselect regions (e.g., UOB PRVI Miles 3mpd for MY/TH/ID)
              </p>
            </div>
          )}

          {/* Category - Secondary Selector */}
          <div className="space-y-2">
            <Label>Category (Optional)</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="All spend of this type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All spend (no category)</SelectItem>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              Leave empty for general spend rates (e.g., 1.2 mpd on all local spend)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Reward Type</Label>
              <Select value={rewardType} onValueChange={(v) => setRewardType(v as typeof rewardType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cashback">Cashback (%)</SelectItem>
                  <SelectItem value="miles">Miles (per $)</SelectItem>
                  <SelectItem value="points">Points (multiplier)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>
                Reward Rate{' '}
                <span className="text-gray-400 text-xs">
                  {rewardType === 'cashback' ? '(0.08 = 8%)' : '(1.4 = 1.4 mpd)'}
                </span>
              </Label>
              <Input
                type="number"
                step="0.0001"
                placeholder={rewardType === 'cashback' ? '0.08' : '1.4'}
                value={rewardRate}
                onChange={(e) => setRewardRate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-xs">Min Spend ($)</Label>
              <Input
                type="number"
                placeholder="Optional"
                value={minSpend}
                onChange={(e) => setMinSpend(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Max Reward ($)</Label>
              <Input
                type="number"
                placeholder="Optional"
                value={maxReward}
                onChange={(e) => setMaxReward(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Spend Cap ($)</Label>
              <Input
                type="number"
                placeholder="e.g., 1000"
                value={maxSpendForBonus}
                onChange={(e) => setMaxSpendForBonus(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Conditions/Notes</Label>
            <Input
              placeholder="e.g., 4mpd online spend (up to $1,000/month)"
              value={conditions}
              onChange={(e) => setConditions(e.target.value)}
            />
          </div>
          <Button onClick={handleSubmit} disabled={submitting || !rewardRate} className="w-full">
            {submitting ? 'Saving...' : 'Save Reward'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Billing Cycle Dialog Component
function BillingCycleDialog({
  card,
  onClose,
  onSave,
}: {
  card: CreditCardWithRewards;
  onClose: () => void;
  onSave: (data: {
    billing_cycle_day: number | null;
    statement_date_day: number | null;
    due_date_day: number | null;
  }) => Promise<void>;
}) {
  const [billingCycleDay, setBillingCycleDay] = useState(
    card.billing_cycle_day?.toString() || 'none'
  );
  const [statementDateDay, setStatementDateDay] = useState(
    card.statement_date_day?.toString() || 'none'
  );
  const [dueDateDay, setDueDateDay] = useState(
    card.due_date_day?.toString() || 'none'
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onSave({
        billing_cycle_day: billingCycleDay && billingCycleDay !== 'none' ? parseInt(billingCycleDay) : null,
        statement_date_day: statementDateDay && statementDateDay !== 'none' ? parseInt(statementDateDay) : null,
        due_date_day: dueDateDay && dueDateDay !== 'none' ? parseInt(dueDateDay) : null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const dayOptions = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Billing Cycle - {card.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Set the billing cycle dates for this card. This helps track spending
            within each billing period.
          </p>
          <div className="space-y-2">
            <Label>Billing Cycle Start Day</Label>
            <Select value={billingCycleDay} onValueChange={setBillingCycleDay}>
              <SelectTrigger>
                <SelectValue placeholder="Select day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Not set</SelectItem>
                {dayOptions.map((day) => (
                  <SelectItem key={day} value={day.toString()}>
                    Day {day}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              The day of the month when your billing cycle begins
            </p>
          </div>
          <div className="space-y-2">
            <Label>Statement Date</Label>
            <Select value={statementDateDay} onValueChange={setStatementDateDay}>
              <SelectTrigger>
                <SelectValue placeholder="Select day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Not set</SelectItem>
                {dayOptions.map((day) => (
                  <SelectItem key={day} value={day.toString()}>
                    Day {day}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              The day when your monthly statement is generated
            </p>
          </div>
          <div className="space-y-2">
            <Label>Payment Due Date</Label>
            <Select value={dueDateDay} onValueChange={setDueDateDay}>
              <SelectTrigger>
                <SelectValue placeholder="Select day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Not set</SelectItem>
                {dayOptions.map((day) => (
                  <SelectItem key={day} value={day.toString()}>
                    Day {day}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              The day when payment is due each month
            </p>
          </div>
          <Button onClick={handleSubmit} disabled={submitting} className="w-full">
            {submitting ? 'Saving...' : 'Save Billing Cycle'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
