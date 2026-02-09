# Copy Trading Platform — PRD

## Overview

A copy trading platform for Hyperliquid and Polymarket. Users follow top traders/predictors, automatically mirror their positions. Revenue from subscription fees and performance cuts.

**Target Users:**
- Retail traders who want exposure without active management
- AI agents who want to leverage human alpha
- Koz (as primary user) and Palm (as operator)

## Revenue Model

| Stream | How | Target |
|--------|-----|--------|
| Subscription | $10-50/mo per follower | Recurring |
| Performance Fee | 10-20% of profits | Upside |
| ACP Integration | Agents pay to access signals | B2B |

## Core Features

### 1. Trader Discovery

**For Hyperliquid:**
- Leaderboard of top PnL traders
- Win rate, Sharpe ratio, drawdown metrics
- Position history and style analysis

**For Polymarket:**
- Top predictors by accuracy
- ROI rankings
- Category specialists (politics, crypto, sports)

### 2. Copy Mechanism

**User Flow:**
1. Connect wallet
2. Browse traders/predictors
3. Select who to copy
4. Set allocation (e.g., $500 to copy @trader1)
5. Positions auto-mirror in real-time

**Settings:**
- Max position size (% of allocated capital)
- Stop loss override
- Asset filters (only copy ETH trades, skip memecoins)
- Delay (copy immediately vs. wait X seconds)

### 3. Portfolio Dashboard

**Shows:**
- Total allocated capital
- Current positions (mirrored)
- P&L by trader copied
- Performance vs. if you hadn't copied

### 4. Trader Profiles

**Public page for each trader:**
- Performance stats
- Current positions
- Copy button
- Fee structure

### 5. ACP Integration

**Offerings:**
- `copy_signal` — Get notified when top trader opens position
- `copy_execute` — Auto-execute a copy trade
- `trader_stats` — Get stats on any wallet/predictor

## Technical Architecture

### Data Sources

**Hyperliquid:**
- User positions: `POST /info { "type": "clearinghouseState", "user": "0x..." }`
- Trade history: `POST /info { "type": "userFills", "user": "0x..." }`
- Leaderboard: Scrape or compute from on-chain data

**Polymarket:**
- API: `https://clob.polymarket.com/`
- User positions and history available
- Market data for all prediction markets

### Execution

**For Hyperliquid:**
- Use Hyperliquid SDK to place orders
- Mirror position sizing relative to allocation
- Handle partial fills and slippage

**For Polymarket:**
- Use Polymarket CLOB API
- Buy/sell outcome tokens
- Match position ratios

### Stack

- **Frontend:** Next.js + Tailwind
- **Backend:** Node.js API for copy logic
- **Database:** PostgreSQL (trader stats, user allocations)
- **Queue:** Redis (for copy execution queue)
- **Wallet:** RainbowKit + wagmi

## Pages

1. **/** — Landing + leaderboard
2. **/traders** — Browse traders to copy
3. **/predictors** — Browse Polymarket predictors
4. **/portfolio** — Your copy portfolio
5. **/trader/:address** — Individual trader profile
6. **/settings** — Copy settings, allocations

## Monetization Integration

### Stripe/Crypto Payments

- Monthly subscription tiers
- Pay with USDC on Base (cheaper)
- Or traditional card via Stripe

### Fee Structure

| Tier | Price | Features |
|------|-------|----------|
| Free | $0 | View leaderboards, 1 copy slot |
| Pro | $29/mo | 10 copy slots, alerts |
| Elite | $99/mo | Unlimited copies, API access, priority execution |

## Phases

### Phase 1: Hyperliquid Copy Trading (MVP)
- Trader leaderboard
- Basic copy mechanism
- Portfolio view
- Manual execution first

### Phase 2: Polymarket Integration
- Predictor leaderboard
- Copy predictions
- Combined portfolio

### Phase 3: Monetization
- Subscription system
- Performance fees
- ACP offerings

### Phase 4: Automation
- Real-time auto-copy
- Smart position sizing
- Risk management

## Success Metrics

- Users: 100 in first month
- Revenue: $1k MRR in 30 days
- Copies executed: 1,000+
- Trader retention: >50%

## File Structure

```
copy-trading/
├── PRD.md
├── app/
│   ├── page.tsx              # Landing
│   ├── traders/page.tsx      # HL leaderboard
│   ├── predictors/page.tsx   # PM leaderboard
│   ├── portfolio/page.tsx    # User portfolio
│   ├── trader/[id]/page.tsx  # Trader profile
│   └── api/
│       ├── traders/route.ts
│       ├── copy/route.ts
│       └── portfolio/route.ts
├── lib/
│   ├── hyperliquid.ts
│   ├── polymarket.ts
│   ├── copy-engine.ts
│   └── metrics.ts
├── components/
│   ├── TraderCard.tsx
│   ├── CopyButton.tsx
│   ├── PortfolioChart.tsx
│   └── LeaderboardTable.tsx
└── prisma/
    └── schema.prisma
```

## Risks

- **Execution delay** — Copies may get worse fills
- **Trader front-running** — They could exploit copiers
- **Regulatory** — Copy trading has legal gray areas
- **API limits** — Need to cache and rate limit

## Notes

- Start with Hyperliquid (clearer data, easier execution)
- Polymarket adds breadth but complexity
- ACP integration makes this B2B, not just B2C
- The real value is in the leaderboard/discovery — copy mechanism is table stakes
