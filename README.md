# Expense Tracker SG

A personal expense tracking application with Singapore credit card rewards calculation, built with Next.js and Supabase.

## Features

- **Daily Expense Tracking**: Record expenses by category (food, transport, shopping, etc.)
- **Credit Card Rewards**: Pre-loaded with 25+ Singapore credit cards and their reward rates
- **Cash Tracking**: Monitor starting cash, spending, and remaining balance
- **Rewards Calculator**: See exactly how much cashback/miles/points you've earned
- **Dashboard**: Visualize weekly spending patterns with charts

## Singapore Credit Cards Included

### Cashback Cards
- DBS Live Fresh, DBS Woman World
- POSB Everyday
- UOB One, UOB Absolute Cashback, UOB EVOL, UOB Lady
- OCBC 365, OCBC INFINITY
- Citi Cash Back, Citi Cash Back+
- HSBC Live+, HSBC Visa Platinum
- Standard Chartered Simply Cash, Unlimited
- AMEX True Cashback, CapitaCard
- Maybank Platinum, Family & Friends
- Bank of China Family, Shopee Card
- CIMB Visa Signature

### Miles Cards
- DBS Altitude
- UOB PRVI Miles
- OCBC 90°N
- Citi PremierMiles
- HSBC Revolution, TravelOne
- Standard Chartered Visa Infinite
- AMEX Singapore Airlines KrisFlyer

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Once created, go to **Project Settings > API**
4. Copy your **Project URL** and **anon/public key**

### 2. Set Up the Database

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase/schema.sql`
3. Paste and run the SQL to create the tables

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Load Credit Cards

1. Navigate to the **Cards** page
2. Click **Load SG Cards** to populate all Singapore credit cards
3. Toggle cards on/off based on which ones you own

## Deploy to Vercel

### Quick Deploy

1. Push this code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Database**: Supabase (PostgreSQL)
- **Charts**: Recharts
- **Deployment**: Vercel

## Usage Tips

1. **Best Card Recommendations**: The Cards page shows reward rates - use the best card for each spending category
2. **Min Spend Tracking**: The Rewards page alerts you when you haven't met minimum spend requirements
3. **Cash Reconciliation**: Set your starting cash each month and track if your physical cash matches
4. **Weekly Analysis**: Dashboard shows spending patterns by week to help identify trends

## Updating Card Rewards

Credit card reward rates change periodically. To update:

1. Go to the **Cards** page
2. Click on a card to see its rewards
3. Edit individual reward rates as needed
4. You can also add new cards manually

## License

MIT
