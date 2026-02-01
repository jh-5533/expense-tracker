// Singapore Credit Card Data - Comprehensive rewards information
// Last updated: February 2026
// Structure: spendType (local/overseas/regional) > category

export type SpendType = 'local' | 'overseas' | 'regional';
export type Region = 'malaysia' | 'thailand' | 'indonesia' | 'asean' | 'japan' | 'korea' | 'china';

export interface CreditCardData {
  name: string;
  bank: string;
  cardType: 'cashback' | 'miles' | 'points';
  annualFee?: number;
  minIncome?: number;
  rewards: CardRewardV2[];
}

export interface CardRewardV2 {
  spendType: SpendType; // Primary: local, overseas, or regional
  region?: Region[]; // For regional spend type - which countries/regions
  category?: string; // Secondary: food, transport, etc. (null = all spend of this type)
  rewardType: 'cashback' | 'miles' | 'points';
  rewardRate: number; // decimal for cashback (0.08 = 8%), mpd for miles (4 = 4mpd)
  minSpend?: number; // Monthly min spend to qualify
  maxReward?: number; // Cap on reward amount
  maxSpendForBonus?: number; // Maximum spend that earns this rate
  conditions?: string;
}

// Legacy interface for backwards compatibility
export interface CardReward {
  category: string;
  rewardType: 'cashback' | 'miles' | 'points';
  rewardRate: number;
  minSpend?: number;
  maxReward?: number;
  maxSpendForBonus?: number;
  conditions?: string;
}

export const EXPENSE_CATEGORIES = [
  { value: 'food', label: 'Food & Dining' },
  { value: 'transport', label: 'Transport' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'fuel', label: 'Fuel' },
  { value: 'online', label: 'Online Shopping' },
  { value: 'travel', label: 'Travel (Airlines/Hotels)' },
  { value: 'contactless', label: 'Contactless Payment' },
  { value: 'others', label: 'Others' },
] as const;

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number]['value'];

// Singapore Credit Cards Database with restructured spend type model
export const SINGAPORE_CREDIT_CARDS: CreditCardData[] = [
  // ==================== DBS CARDS ====================
  {
    name: 'DBS Live Fresh Card',
    bank: 'DBS',
    cardType: 'cashback',
    annualFee: 196.20,
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.10, maxReward: 20, conditions: "10% at McDonald's" },
      { spendType: 'local', category: 'transport', rewardType: 'cashback', rewardRate: 0.10, maxReward: 20, conditions: '10% on Grab, SimplyGo' },
      { spendType: 'local', category: 'shopping', rewardType: 'cashback', rewardRate: 0.06, maxReward: 20, conditions: '6% shopping' },
      { spendType: 'local', category: 'online', rewardType: 'cashback', rewardRate: 0.10, maxReward: 20, conditions: '10% Shopee' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% on all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },
  {
    name: 'DBS Altitude Visa Signature',
    bank: 'DBS',
    cardType: 'miles',
    annualFee: 192.60,
    rewards: [
      { spendType: 'local', category: 'travel', rewardType: 'miles', rewardRate: 3, conditions: '3 mpd on airlines/Expedia hotels booked locally' },
      { spendType: 'overseas', category: 'travel', rewardType: 'miles', rewardRate: 6, maxSpendForBonus: 5000, conditions: '6 mpd on overseas airline/hotel bookings (up to $5,000/month)' },
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2, conditions: '2 mpd on all other overseas spend' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.2, conditions: '1.2 mpd on all other local spend' },
    ],
  },
  {
    name: 'DBS Woman\'s World Card',
    bank: 'DBS',
    cardType: 'miles',
    annualFee: 196.20,
    rewards: [
      { spendType: 'local', category: 'online', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 2000, conditions: '4 mpd online spend (up to $2,000/month combined cap across online, shopping, dining)' },
      { spendType: 'local', category: 'shopping', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 2000, conditions: '4 mpd shopping (combined $2,000/month cap)' },
      { spendType: 'local', category: 'food', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 2000, conditions: '4 mpd dining (combined $2,000/month cap)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd all other local spend' },
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd overseas spend (no bonus rate)' },
    ],
  },
  {
    name: 'DBS Vantage Card',
    bank: 'DBS',
    cardType: 'miles',
    annualFee: 599,
    minIncome: 80000,
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2.2, minSpend: 2000, conditions: '2.2 mpd overseas (requires min $2,000/month total spend, else drops to 1 mpd)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.5, minSpend: 2000, conditions: '1.5 mpd local (requires min $2,000/month total spend, else drops to 1 mpd)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1, conditions: '1 mpd local (if below $2,000/month spend)' },
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 1, conditions: '1 mpd overseas (if below $2,000/month spend)' },
    ],
  },

  // ==================== POSB CARDS ====================
  {
    name: 'POSB Everyday Card',
    bank: 'POSB',
    cardType: 'cashback',
    annualFee: 0,
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.10, maxReward: 30, conditions: '10% food delivery (foodpanda, Deliveroo, WhyQ)' },
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.03, maxReward: 30, conditions: '3% dining spend' },
      { spendType: 'local', category: 'online', rewardType: 'cashback', rewardRate: 0.08, maxReward: 30, conditions: '8% Shopee, Lazada, Amazon.sg, Qoo10' },
      { spendType: 'local', category: 'groceries', rewardType: 'cashback', rewardRate: 0.05, maxReward: 30, conditions: '5% at Sheng Siong' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },

  // ==================== UOB CARDS ====================
  {
    name: 'UOB One Card',
    bank: 'UOB',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.10, minSpend: 2000, maxReward: 100, conditions: '10% cashback at $2,000 spend tier' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.0833, minSpend: 1000, maxReward: 50, conditions: '8.33% at $1,000 tier' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.0833, minSpend: 600, maxReward: 30, conditions: '8.33% at $600 tier' },
      { spendType: 'local', category: 'fuel', rewardType: 'cashback', rewardRate: 0.2266, conditions: '22.66% at Shell/SPC' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.01, conditions: '1% overseas spend' },
    ],
  },
  {
    name: 'UOB Absolute Cashback Card',
    bank: 'UOB',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.017, conditions: '1.7% unlimited cashback on all local spend (AMEX network)' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.017, conditions: '1.7% unlimited cashback on overseas spend' },
    ],
  },
  {
    name: 'UOB PRVI Miles Card',
    bank: 'UOB',
    cardType: 'miles',
    annualFee: 256.80,
    rewards: [
      // Regional rates for Malaysia, Thailand, Indonesia
      { spendType: 'regional', region: ['malaysia', 'thailand', 'indonesia'], rewardType: 'miles', rewardRate: 3, conditions: '3 mpd for spend in Malaysia, Thailand, Indonesia' },
      // General overseas rate
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2.4, conditions: '2.4 mpd overseas spend (excluding MY/TH/ID)' },
      // Agoda special rate
      { spendType: 'local', category: 'travel', rewardType: 'miles', rewardRate: 6, maxSpendForBonus: 1000, conditions: '6 mpd on Agoda bookings via UOB link (promo, check terms)' },
      // Local base rate
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.4, conditions: '1.4 mpd local spend' },
    ],
  },
  {
    name: 'UOB Visa Signature Card',
    bank: 'UOB',
    cardType: 'miles',
    annualFee: 256.80,
    minIncome: 80000,
    rewards: [
      // Category 1: Overseas spend - $1,000 cap
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 4, minSpend: 1000, maxSpendForBonus: 1000, conditions: '4 mpd overseas (Cat 1, min $1,000 spend to qualify, cap $1,000/month)' },
      // Category 2: Contactless, Transport, Fuel - $1,200 combined cap
      { spendType: 'local', category: 'contactless', rewardType: 'miles', rewardRate: 4, minSpend: 1000, maxSpendForBonus: 1200, conditions: '4 mpd contactless (Cat 2, min $1,000 spend, $1,200/month combined cap)' },
      { spendType: 'local', category: 'transport', rewardType: 'miles', rewardRate: 4, minSpend: 1000, maxSpendForBonus: 1200, conditions: '4 mpd transport (Cat 2, combined cap)' },
      { spendType: 'local', category: 'fuel', rewardType: 'miles', rewardRate: 4, minSpend: 1000, maxSpendForBonus: 1200, conditions: '4 mpd fuel (Cat 2, combined cap)' },
      // Base rate
      { spendType: 'local', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd all other local spend' },
    ],
  },
  {
    name: 'UOB Lady\'s Card',
    bank: 'UOB',
    cardType: 'miles',
    rewards: [
      { spendType: 'local', category: 'shopping', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 1000, conditions: '4 mpd beauty/wellness/fashion (up to $1,000/month)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd all other local spend' },
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd overseas spend' },
    ],
  },
  {
    name: 'UOB EVOL Card',
    bank: 'UOB',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'contactless', rewardType: 'cashback', rewardRate: 0.08, maxReward: 20, conditions: '8% on mobile/contactless' },
      { spendType: 'local', category: 'entertainment', rewardType: 'cashback', rewardRate: 0.08, maxReward: 20, conditions: '8% Spotify, Netflix' },
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.08, maxReward: 20, conditions: '8% food delivery' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },
  {
    name: 'UOB Preferred Platinum Visa',
    bank: 'UOB',
    cardType: 'miles',
    rewards: [
      { spendType: 'local', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 1000, conditions: '4 mpd all local spend (10X UNI$, cap 2,000 UNI$/month = $1,000)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd beyond cap' },
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd overseas (no bonus)' },
    ],
  },

  // ==================== OCBC CARDS ====================
  {
    name: 'OCBC 365 Card',
    bank: 'OCBC',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.06, minSpend: 800, maxReward: 80, conditions: '6% dining (min $800 monthly spend)' },
      { spendType: 'local', category: 'groceries', rewardType: 'cashback', rewardRate: 0.03, minSpend: 800, maxReward: 80, conditions: '3% groceries' },
      { spendType: 'local', category: 'fuel', rewardType: 'cashback', rewardRate: 0.05, minSpend: 800, maxReward: 25, conditions: '5% fuel (Esso, Caltex, Shell, SPC)' },
      { spendType: 'local', category: 'online', rewardType: 'cashback', rewardRate: 0.03, minSpend: 800, maxReward: 80, conditions: '3% online shopping' },
      { spendType: 'local', category: 'utilities', rewardType: 'cashback', rewardRate: 0.03, minSpend: 800, maxReward: 80, conditions: '3% utilities, telco' },
      { spendType: 'local', category: 'transport', rewardType: 'cashback', rewardRate: 0.03, minSpend: 800, maxReward: 80, conditions: '3% transport (recurring)' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },
  {
    name: 'OCBC INFINITY Cashback Card',
    bank: 'OCBC',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.05, maxReward: 25, conditions: '5% dining all day' },
      { spendType: 'local', category: 'groceries', rewardType: 'cashback', rewardRate: 0.03, maxReward: 15, conditions: '3% groceries' },
      { spendType: 'local', category: 'transport', rewardType: 'cashback', rewardRate: 0.03, maxReward: 15, conditions: '3% Grab/Gojek, taxi' },
      { spendType: 'local', category: 'entertainment', rewardType: 'cashback', rewardRate: 0.03, maxReward: 15, conditions: '3% streaming services' },
      { spendType: 'local', category: 'utilities', rewardType: 'cashback', rewardRate: 0.03, maxReward: 15, conditions: '3% EV charging' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.016, conditions: '1.6% unlimited on everything else' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.016, conditions: '1.6% overseas spend' },
    ],
  },
  {
    name: 'OCBC 90°N Card',
    bank: 'OCBC',
    cardType: 'miles',
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2.1, conditions: '2.1 mpd overseas, miles never expire (KrisFlyer/Flying Blue)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.3, conditions: '1.3 mpd local, miles never expire' },
    ],
  },
  {
    name: 'OCBC Voyage Card',
    bank: 'OCBC',
    cardType: 'miles',
    annualFee: 488,
    minIncome: 120000,
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 6, conditions: '6 mpd overseas (uncapped on VOYAGE tier, $120k income)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 2.4, conditions: '2.4 mpd local spend' },
    ],
  },
  {
    name: 'OCBC Titanium Rewards Card',
    bank: 'OCBC',
    cardType: 'points',
    rewards: [
      { spendType: 'local', category: 'online', rewardType: 'points', rewardRate: 10, conditions: '10X points on online/contactless' },
      { spendType: 'local', rewardType: 'points', rewardRate: 1, conditions: '1X points on everything else' },
      { spendType: 'overseas', rewardType: 'points', rewardRate: 1, conditions: '1X points overseas' },
    ],
  },

  // ==================== CITI CARDS ====================
  {
    name: 'Citi Cash Back Card',
    bank: 'Citi',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'fuel', rewardType: 'cashback', rewardRate: 0.08, minSpend: 800, maxReward: 25, conditions: '8% petrol (min $800 spend, $25 cap per category)' },
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.08, minSpend: 800, maxReward: 25, conditions: '8% dining ($25 cap)' },
      { spendType: 'local', category: 'groceries', rewardType: 'cashback', rewardRate: 0.08, minSpend: 800, maxReward: 25, conditions: '8% groceries ($25 cap)' },
      { spendType: 'local', category: 'transport', rewardType: 'cashback', rewardRate: 0.08, minSpend: 800, maxReward: 25, conditions: '8% Grab rides ($25 cap)' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.0025, conditions: '0.25% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.0025, conditions: '0.25% overseas spend' },
    ],
  },
  {
    name: 'Citi Cash Back+ Card',
    bank: 'Citi',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.016, conditions: '1.6% unlimited cashback on all local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.016, conditions: '1.6% unlimited cashback on overseas spend' },
    ],
  },
  {
    name: 'Citi PremierMiles Visa',
    bank: 'Citi',
    cardType: 'miles',
    annualFee: 196.20,
    minIncome: 30000,
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2.2, conditions: '2.2 mpd foreign currency spend, miles never expire' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.2, conditions: '1.2 mpd local SGD spend, miles never expire' },
    ],
  },
  {
    name: 'Citi Prestige Card',
    bank: 'Citi',
    cardType: 'miles',
    annualFee: 651.82,
    minIncome: 120000,
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2, conditions: '2 mpd foreign currency spend' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.2, conditions: '1.2 mpd local spend' },
      // Note: 80,000 points (32,000 miles) bonus for paying annual fee
    ],
  },
  {
    name: 'Citi Rewards Card',
    bank: 'Citi',
    cardType: 'miles',
    annualFee: 196.20,
    rewards: [
      // 10X points = 4 mpd on shopping categories
      { spendType: 'local', category: 'shopping', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 1000, conditions: '4 mpd shopping (10X points, cap ~$1,000/month = 10k bonus points)' },
      { spendType: 'local', category: 'online', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 1000, conditions: '4 mpd online (10X points, combined cap)' },
      { spendType: 'local', category: 'food', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 1000, conditions: '4 mpd dining (10X points, combined cap)' },
      { spendType: 'local', category: 'groceries', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 1000, conditions: '4 mpd groceries (10X points, combined cap)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd all other local spend' },
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd overseas (no 10X bonus)' },
    ],
  },

  // ==================== HSBC CARDS ====================
  {
    name: 'HSBC Live+ Card',
    bank: 'HSBC',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.08, minSpend: 600, maxReward: 83.33, conditions: '8% dining (min $600/month for 3 months)' },
      { spendType: 'local', category: 'entertainment', rewardType: 'cashback', rewardRate: 0.08, minSpend: 600, maxReward: 83.33, conditions: '8% entertainment' },
      { spendType: 'local', category: 'shopping', rewardType: 'cashback', rewardRate: 0.08, minSpend: 600, maxReward: 83.33, conditions: '8% shopping' },
      { spendType: 'local', category: 'fuel', rewardType: 'cashback', rewardRate: 0.05, minSpend: 600, conditions: '5% fuel (Caltex, Shell)' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },
  {
    name: 'HSBC Revolution Card',
    bank: 'HSBC',
    cardType: 'miles',
    rewards: [
      { spendType: 'local', category: 'online', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 1000, conditions: '4 mpd online (10X points, cap 10k bonus pts = $1,000/month)' },
      { spendType: 'local', category: 'contactless', rewardType: 'miles', rewardRate: 4, maxSpendForBonus: 1000, conditions: '4 mpd contactless (10X points, combined cap)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd all other local spend' },
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 0.4, conditions: '0.4 mpd overseas (no 10X bonus)' },
    ],
  },
  {
    name: 'HSBC TravelOne Card',
    bank: 'HSBC',
    cardType: 'miles',
    annualFee: 228,
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2.1, conditions: '2.1 mpd overseas, 20+ airline partners' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.3, conditions: '1.3 mpd local' },
    ],
  },
  {
    name: 'HSBC Visa Platinum Card',
    bank: 'HSBC',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.05, maxReward: 50, conditions: '5% dining' },
      { spendType: 'local', category: 'groceries', rewardType: 'cashback', rewardRate: 0.05, maxReward: 50, conditions: '5% groceries' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },

  // ==================== STANDARD CHARTERED CARDS ====================
  {
    name: 'SC Simply Cash Card',
    bank: 'Standard Chartered',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback on all local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback on overseas spend' },
    ],
  },
  {
    name: 'SC Unlimited Cashback Card',
    bank: 'Standard Chartered',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback' },
    ],
  },
  {
    name: 'SC Journey Card',
    bank: 'Standard Chartered',
    cardType: 'miles',
    annualFee: 196.20,
    rewards: [
      // 3 mpd categories - transport, grocery, food delivery online
      { spendType: 'local', category: 'transport', rewardType: 'miles', rewardRate: 3, maxSpendForBonus: 1000, conditions: '3 mpd transport (public transport, Grab, taxi) - cap $1,000/month combined' },
      { spendType: 'local', category: 'groceries', rewardType: 'miles', rewardRate: 3, maxSpendForBonus: 1000, conditions: '3 mpd groceries - combined $1,000/month cap' },
      { spendType: 'local', category: 'food', rewardType: 'miles', rewardRate: 3, maxSpendForBonus: 1000, conditions: '3 mpd food delivery online (GrabFood, foodpanda, Deliveroo) - combined cap' },
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2, conditions: '2 mpd overseas spend' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.2, conditions: '1.2 mpd all other local spend' },
    ],
  },
  {
    name: 'SC Beyond Card',
    bank: 'Standard Chartered',
    cardType: 'miles',
    annualFee: 1635,
    minIncome: 150000,
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 4, conditions: '4 mpd overseas spend (no cap)' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 2, conditions: '2 mpd local spend (no cap)' },
    ],
  },
  {
    name: 'SC Visa Infinite Card',
    bank: 'Standard Chartered',
    cardType: 'miles',
    annualFee: 588,
    minIncome: 150000,
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 3, conditions: '3 mpd overseas' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.4, conditions: '1.4 mpd local' },
    ],
  },

  // ==================== AMEX CARDS ====================
  {
    name: 'AMEX True Cashback Card',
    bank: 'American Express',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback (3% first 6 months up to $5k)' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback' },
    ],
  },
  {
    name: 'AMEX Platinum Credit Card',
    bank: 'American Express',
    cardType: 'points',
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'points', rewardRate: 2, conditions: '50% off Love Dining (2-for-1 at hotels)' },
      { spendType: 'local', rewardType: 'points', rewardRate: 1, conditions: 'Membership Rewards points' },
      { spendType: 'overseas', rewardType: 'points', rewardRate: 1, conditions: 'Membership Rewards points' },
    ],
  },
  {
    name: 'AMEX SIA KrisFlyer Credit Card',
    bank: 'American Express',
    cardType: 'miles',
    rewards: [
      { spendType: 'overseas', rewardType: 'miles', rewardRate: 2, conditions: '2 mpd overseas, direct to KrisFlyer' },
      { spendType: 'local', rewardType: 'miles', rewardRate: 1.1, conditions: '1.1 mpd local, direct to KrisFlyer' },
    ],
  },
  {
    name: 'AMEX CapitaCard',
    bank: 'American Express',
    cardType: 'points',
    rewards: [
      { spendType: 'local', category: 'shopping', rewardType: 'points', rewardRate: 8, conditions: '8% CapitaStar$ at CapitaLand malls' },
      { spendType: 'local', category: 'food', rewardType: 'points', rewardRate: 4, conditions: '4% at other dining' },
      { spendType: 'local', rewardType: 'points', rewardRate: 1, conditions: '1% on all other spend' },
      { spendType: 'overseas', rewardType: 'points', rewardRate: 1, conditions: '1% overseas spend' },
    ],
  },

  // ==================== MAYBANK CARDS ====================
  {
    name: 'Maybank Platinum Visa Card',
    bank: 'Maybank',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.05, conditions: '5% dining' },
      { spendType: 'local', category: 'utilities', rewardType: 'cashback', rewardRate: 0.05, conditions: '5% utilities' },
      { spendType: 'local', category: 'transport', rewardType: 'cashback', rewardRate: 0.05, conditions: '5% transport' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },
  {
    name: 'Maybank Family & Friends Card',
    bank: 'Maybank',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'groceries', rewardType: 'cashback', rewardRate: 0.08, maxReward: 80, conditions: '8% groceries' },
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.08, maxReward: 80, conditions: '8% dining' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },

  // ==================== BANK OF CHINA CARDS ====================
  {
    name: 'BOC Family Card',
    bank: 'Bank of China',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'groceries', rewardType: 'cashback', rewardRate: 0.10, maxReward: 100, conditions: '10% at Giant, Cold Storage, FairPrice' },
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.05, maxReward: 50, conditions: '5% food delivery' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },
  {
    name: 'BOC Shopee Card',
    bank: 'Bank of China',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'online', rewardType: 'cashback', rewardRate: 0.06, maxReward: 60, conditions: '6% on Shopee' },
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.06, maxReward: 60, conditions: '6% on GrabFood, foodpanda' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.01, conditions: '1% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.01, conditions: '1% overseas spend' },
    ],
  },

  // ==================== CIMB CARDS ====================
  {
    name: 'CIMB Visa Signature Card',
    bank: 'CIMB',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', category: 'food', rewardType: 'cashback', rewardRate: 0.10, maxReward: 80, conditions: '10% dining' },
      { spendType: 'local', category: 'fuel', rewardType: 'cashback', rewardRate: 0.10, maxReward: 30, conditions: '10% fuel' },
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% all other local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.003, conditions: '0.3% overseas spend' },
    ],
  },

  // ==================== DIGITAL BANKS ====================
  {
    name: 'Trust Bank Card',
    bank: 'Trust',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback on all local spend' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback on overseas spend' },
    ],
  },
  {
    name: 'GXS Card',
    bank: 'GXS',
    cardType: 'cashback',
    rewards: [
      { spendType: 'local', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback' },
      { spendType: 'overseas', rewardType: 'cashback', rewardRate: 0.015, conditions: '1.5% unlimited cashback' },
    ],
  },
];

// Helper function to convert new format to legacy format for backwards compatibility
export function convertToLegacyReward(reward: CardRewardV2): CardReward {
  return {
    category: reward.category || 'others',
    rewardType: reward.rewardType,
    rewardRate: reward.rewardRate,
    minSpend: reward.minSpend,
    maxReward: reward.maxReward,
    maxSpendForBonus: reward.maxSpendForBonus,
    conditions: reward.conditions,
  };
}

// Helper function to get best card for a spend type and category
export function getBestCardForSpend(
  cards: CreditCardData[],
  spendType: SpendType,
  category?: string,
  region?: Region
): { card: CreditCardData; reward: CardRewardV2 } | null {
  let bestCard: CreditCardData | null = null;
  let bestReward: CardRewardV2 | null = null;
  let bestRate = 0;

  for (const card of cards) {
    for (const reward of card.rewards) {
      // Check spend type match
      if (reward.spendType !== spendType) {
        // Special case: regional can match overseas if no specific regional rate
        if (spendType === 'regional' && reward.spendType !== 'overseas') continue;
        if (spendType !== 'regional') continue;
      }

      // Check regional match if applicable
      if (spendType === 'regional' && region) {
        if (reward.spendType === 'regional' && reward.region && !reward.region.includes(region)) {
          continue;
        }
      }

      // Check category match
      if (category) {
        if (reward.category && reward.category !== category) continue;
      }

      if (reward.rewardRate > bestRate) {
        bestRate = reward.rewardRate;
        bestCard = card;
        bestReward = reward;
      }
    }
  }

  return bestCard && bestReward ? { card: bestCard, reward: bestReward } : null;
}

// Legacy helper function for backwards compatibility
export function getBestCardForCategory(
  cards: CreditCardData[],
  category: string
): { card: CreditCardData; reward: CardReward } | null {
  const result = getBestCardForSpend(cards, 'local', category);
  if (result) {
    return { card: result.card, reward: convertToLegacyReward(result.reward) };
  }
  return null;
}

// Format reward rate for display
export function formatRewardRate(rate: number, type: 'cashback' | 'miles' | 'points'): string {
  if (type === 'cashback') {
    return `${(rate * 100).toFixed(1)}%`;
  } else if (type === 'miles') {
    return `${rate} mpd`;
  } else {
    return `${rate}X points`;
  }
}

// Get display name for spend type
export function getSpendTypeLabel(spendType: SpendType, region?: Region[]): string {
  if (spendType === 'regional' && region) {
    const regionNames = region.map(r => r.charAt(0).toUpperCase() + r.slice(1)).join(', ');
    return `Overseas (${regionNames})`;
  }
  return spendType === 'local' ? 'Local (SGD)' : 'Overseas (FCY)';
}
