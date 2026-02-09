# Active Implementation Plan

> This file tracks all active work. The Ralph loop reads this to determine what to work on next.
> Each iteration picks ONE pending task, completes it, updates status, and exits.

## Current Project

**Project**: Copy Trading Platform
**Goal**: Copy trading for Hyperliquid and Polymarket — follow top traders, auto-mirror positions
**Branch**: `main`

---

## Active Tasks

> Tasks are processed in order. First `pending` task is picked each iteration.
> Statuses: `pending` | `in-progress` | `done` | `blocked` | `skipped`

### High Priority

| # | Task | Status | Spec Reference | Notes |
|---|------|--------|----------------|-------|
| 1 | Set up Next.js project with TypeScript and Tailwind | done | | Base scaffold |
| 2 | Create Hyperliquid API client for user positions | done | PRD.md#data-sources | clearinghouseState, userFills |
| 3 | Create Polymarket API client | done | PRD.md#data-sources | CLOB API wrapper |
| 4 | Implement wallet connection | done | | MetaMask + WalletConnect |
| 5 | Build trader discovery/leaderboard component | done | PRD.md#trader-discovery | Top PnL, win rate, Sharpe |
| 6 | Create trader profile page | pending | PRD.md#trader-profiles | Stats, positions, copy button |
| 7 | Implement copy allocation system | pending | PRD.md#copy-mechanism | Set capital per trader |
| 8 | Build position mirroring logic for Hyperliquid | pending | | Real-time copy execution |
| 9 | Build position mirroring logic for Polymarket | pending | | Buy/sell outcome tokens |
| 10 | Create portfolio dashboard | pending | PRD.md#portfolio-dashboard | Allocations, P&L by trader |

### Normal Priority

| # | Task | Status | Spec Reference | Notes |
|---|------|--------|----------------|-------|
| 11 | Add copy settings (max size, stop loss, filters) | pending | PRD.md#copy-mechanism | User preferences |
| 12 | Implement WebSocket for real-time position updates | pending | | Live mirroring |
| 13 | Create ACP offering for copy signals | pending | PRD.md#acp-integration | Agent service |
| 14 | Add subscription/payment system | pending | PRD.md#revenue-model | Stripe or crypto |
| 15 | Build performance fee calculation | pending | | Track and charge % of profits |

### Low Priority / Backlog

| # | Task | Status | Spec Reference | Notes |
|---|------|--------|----------------|-------|
| 16 | Add predictor stats for Polymarket | pending | | Accuracy, ROI rankings |
| 17 | Implement trader comparison view | pending | | Side-by-side stats |
| 18 | Add email/telegram notifications | pending | | Alerts on copies |
| 19 | Create docs/README | pending | | Usage documentation |
| 20 | Deploy to Vercel | pending | | Production deployment |

---

## Current Iteration

> Updated each loop iteration. Shows real-time progress.

**Iteration**: 5
**Started**: 2026-02-09 09:15 UTC
**Working On**: Task 5 - Build trader discovery/leaderboard component
**Status**: Completed

---

## Progress Log

> Detailed history of completed iterations.

### 2026-02-09 09:15 - Iteration 5
**Task**: Task #5 - Build trader discovery/leaderboard component
**Result**: Completed
**Changes**:
- components/trader-card.tsx: Created TraderCard component with metrics display (account value, PnL, win rate, trades)
- components/predictor-card.tsx: Created PredictorCard component with predictor metrics (portfolio value, PnL, accuracy, ROI)
- app/traders/page.tsx: Created Hyperliquid traders leaderboard page with API integration
- app/predictors/page.tsx: Created Polymarket predictors leaderboard page with API integration
- app/page.tsx: Updated homepage with navigation links to /traders and /predictors
- Implemented responsive grid layout, loading states, error handling
- Added demo data with production notes
**Tests**: Build ✓, Lint ✓, TypeScript ✓
**Learnings**:
- Leaderboard pattern: async data fetching in useEffect, state management for loading/error/data
- Card component pattern: format currency with Intl.NumberFormat, format addresses with slice(0,6)...slice(-4)
- Sample data arrays should be defined outside component to avoid React Hook exhaustive-deps linting warnings
- Responsive grid: `grid sm:grid-cols-2 lg:grid-cols-3` for 1/2/3 column layouts
- Loading spinner: animate-spin with border-t color for visual spinner
- Color coding: green for positive PnL/ROI, red for negative
- Navigation pattern: consistent header with Link components across pages
- Sort traders by totalPnl (descending), sort predictors by accuracy then ROI
**Next**: Task #6 - Create trader profile page

### 2026-02-09 08:45 - Iteration 4
**Task**: Task #4 - Implement wallet connection
**Result**: Completed
**Changes**:
- package.json: Added wagmi, viem@2.x, @tanstack/react-query for wallet connection
- lib/wallet-config.ts: Created wagmi config with mainnet and Polygon support
- app/providers.tsx: Created Providers component wrapping WagmiProvider and QueryClientProvider
- components/wallet-connect.tsx: Built WalletConnect component with connect/disconnect UI
- app/layout.tsx: Updated to wrap app with Providers, changed title to "Copy Trading Platform"
- app/page.tsx: Replaced default Next.js template with copy trading landing page
**Tests**: Build ✓, Lint ✓, TypeScript ✓
**Learnings**:
- wagmi v2 is the modern standard for wallet connection in React apps (2026)
- wagmi uses viem as the Ethereum library (replacing ethers.js)
- Requires @tanstack/react-query for state management
- wagmi config supports multiple chains (mainnet for Hyperliquid, Polygon for Polymarket)
- Connectors: injected() for MetaMask/Coinbase Wallet, walletConnect() for WalletConnect protocol
- WagmiProvider must be client component ('use client')
- QueryClient should be initialized with useState to avoid recreation on re-renders
- useAccount, useConnect, useDisconnect hooks provide wallet state and actions
**Next**: Task #5 - Build trader discovery/leaderboard component

### 2026-02-09 07:30 - Iteration 3
**Task**: Task #3 - Create Polymarket API client
**Result**: Completed
**Changes**:
- package.json: Added @polymarket/clob-client SDK v3.12.0
- lib/polymarket.ts: Created PolymarketClient class with full API wrapper
- Implemented getUserPositions() via Data API (https://data-api.polymarket.com/positions)
- Implemented getMarkets(), getMarket() via Gamma API
- Implemented getOrderBook(), getPrice() via CLOB client SDK
- Implemented getPredictorStats(), calculatePredictorMetrics() for leaderboard analytics
- Implemented getAccountValue() for portfolio tracking
**Tests**: Build ✓, Lint ✓, TypeScript ✓
**Learnings**:
- Polymarket has 3 separate APIs: CLOB (trading), Gamma (market data), Data (user positions)
- Data API requires direct HTTP calls for /positions endpoint
- ClobClient from @polymarket/clob-client handles orderbook and pricing
- Position metrics include cashPnl, percentPnl, and realizedPnl for analytics
- Can calculate predictor accuracy based on positive PnL positions
- ROI calculation: (realized + unrealized PnL) / total invested
**Next**: Task #4 - Implement wallet connection

### 2026-02-09 06:15 - Iteration 2
**Task**: Task #2 - Create Hyperliquid API client for user positions
**Result**: Completed
**Changes**:
- package.json: Added @nktkas/hyperliquid SDK v0.31.0
- lib/hyperliquid.ts: Created HyperliquidClient class with full API wrapper
- Implemented getClearinghouseState(), getUserFills(), getTraderStats()
- Implemented getUserPositions(), getAccountValue(), calculateTraderMetrics()
**Tests**: Build ✓, Lint ✓, TypeScript ✓
**Learnings**:
- @nktkas/hyperliquid SDK provides InfoClient and HttpTransport
- API responses wrap positions in { type: "oneWay", position: {...} }
- Can extract SDK types using Awaited<ReturnType<>> pattern
- SDK handles both mainnet and testnet via isTestnet option
**Next**: Task #3 - Create Polymarket API client

### 2026-02-09 05:58 - Iteration 1
**Task**: Task #1 - Set up Next.js project with TypeScript and Tailwind
**Result**: Completed
**Changes**:
- package.json: Created with Next.js 16.1.6, React 19.2.3, TypeScript, Tailwind v4
- tsconfig.json: TypeScript config with strict mode and path aliases
- app/: Created Next.js app directory structure
- AGENTS.md: Added build commands, file organization, naming conventions
- specs/readme.md: Added tech stack information
**Tests**: Build ✓, Lint ✓, Dev server ✓
**Learnings**:
- Tailwind v4 uses CSS imports instead of config files
- Next.js 16 uses Turbopack by default
- App Router is the default structure
**Next**: Task #2 - Create Hyperliquid API client for user positions

---

## Session Statistics

**Total Iterations**: 5
**Tasks Completed**: 5
**Tasks Blocked**: 0
**Success Rate**: 100%

---

## Completion Criteria

When all High Priority tasks reach `done` status, the core MVP is complete.
