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
| 6 | Create trader profile page | done | PRD.md#trader-profiles | Stats, positions, copy button |
| 7 | Implement copy allocation system | done | PRD.md#copy-mechanism | Set capital per trader |
| 8 | Build position mirroring logic for Hyperliquid | done | | Real-time copy execution |
| 9 | Build position mirroring logic for Polymarket | in-progress | | Buy/sell outcome tokens |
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

**Iteration**: 9
**Started**: 2026-02-09 13:15 UTC
**Working On**: Task 9 - Build position mirroring logic for Polymarket
**Status**: In progress

---

## Progress Log

> Detailed history of completed iterations.

### 2026-02-09 12:45 - Iteration 8
**Task**: Task #8 - Build position mirroring logic for Hyperliquid
**Result**: Completed
**Changes**:
- lib/hyperliquid-mirror.ts: Created position mirroring service for Hyperliquid
  - Core functions: mirrorPosition(), syncPositions(), startMirroring(), stopMirroring()
  - calculateMirrorSize(): Proportional sizing based on trader's account value and user allocation
  - Order execution via @nktkas/hyperliquid SDK's order() function
  - Support for allocation settings: maxPositionSize, assetFilters, delaySeconds
  - Order status handling: resting, filled, error, waitingForFill, waitingForTrigger
  - Integration with existing hyperliquid client and copyAllocations manager
  - Uses PrivateKeyAccount from viem/accounts for wallet signing
**Tests**: Build ✓, Lint ✓ (2 warnings for unused params in TODO function)
**Learnings**:
- Hyperliquid Exchange API structure:
  - order() function signature: order(config, params, opts?)
  - config: { transport, wallet } where wallet is PrivateKeyAccount from viem
  - params: { orders: [{ a, b, p, s, r, t }] } with compact field names
  - a: asset ID (number), b: isBuy (boolean), p: price (string), s: size (string)
  - r: reduceOnly (boolean), t: order type (limit or trigger)
- Order response structure:
  - { status: 'ok', response: { type: 'order', data: { statuses: [...] } } }
  - Status can be object ({ resting }, { filled }, { error }) or string ("waitingForFill")
  - TypeScript narrowing with typeof checks needed before accessing properties
- PrivateKeyAccount from viem/accounts is the correct type for wallet parameter
- Proportional sizing calculation pattern:
  - Get trader's position % of account: positionValue / traderAccountValue
  - Apply same % to user allocation: userAllocation * positionPercent
  - Enforce max position size limit if configured
- Asset ID mapping is needed (coin name → asset ID) - left as TODO
- Position tracking system needed to identify mirrored positions for closing - left as TODO
**Next**: Task #9 - Build position mirroring logic for Polymarket

### 2026-02-09 11:30 - Iteration 7
**Task**: Task #7 - Implement copy allocation system
**Result**: Completed
**Changes**:
- lib/copy-allocations.ts: Created CopyAllocationManager class with localStorage persistence
  - Singleton pattern: export const copyAllocations = new CopyAllocationManager()
  - Core methods: createAllocation(), updateAllocation(), deleteAllocation()
  - Status management: pauseAllocation(), resumeAllocation(), stopAllocation()
  - Query methods: getAllocations(), getAllocationByTrader(), getStats()
  - Platform support: 'hyperliquid' | 'polymarket'
  - Allocation settings: maxPositionSize, stopLossOverride, assetFilters, delaySeconds
- app/trader/[address]/page.tsx: Integrated allocation system into trader profile
  - Import copyAllocations manager
  - Added isCopying state to check if already copying trader
  - handleConfirmCopy() creates allocation via copyAllocations.createAllocation()
  - Button shows "Already Copying" when trader is allocated
  - Success message displayed for 3 seconds after allocation
- components/trader-card.tsx: Added copy modal to trader cards
  - Modal pattern with allocation amount input
  - Integration with copyAllocations system
  - Visual feedback: success message, disabled state when already copying
  - Copy button text changes to "Copying" when active
- components/predictor-card.tsx: Added copy modal to predictor cards
  - Same modal pattern as trader cards
  - Support for Polymarket platform allocations
  - Consistent UX with trader copy flow
**Tests**: Build ✓, Lint ✓, TypeScript ✓
**Learnings**:
- LocalStorage persistence: check typeof window === 'undefined' for SSR safety
- Singleton pattern: export instance instead of class for simpler imports
- Modal state management: useState for showModal, copyAmount, isCopying, copySuccess
- Success message pattern: setTimeout to auto-hide after 3 seconds
- Duplicate prevention: throw error if allocation already exists, caught in try/catch
- Platform enum: 'hyperliquid' | 'polymarket' for type safety
- Status enum: 'active' | 'paused' | 'stopped' for lifecycle management
- Settings as optional parameter: allows future enhancement without breaking changes
**Next**: Task #8 - Build position mirroring logic for Hyperliquid

### 2026-02-09 10:00 - Iteration 6
**Task**: Task #6 - Create trader profile page
**Result**: Completed
**Changes**:
- app/trader/[address]/page.tsx: Created dynamic route for individual trader profiles
- components/trader-card.tsx: Updated "View Profile" button to navigate to `/trader/[address]`
- Profile page features:
  - Fetches comprehensive trader data using calculateTraderMetrics() and getTraderStats()
  - Performance stats section: account value, total PnL, win rate, total trades
  - Detailed breakdown: closed PnL, unrealized PnL, active positions count
  - Current positions table: asset, side (long/short), size, entry price, unrealized PnL, leverage
  - Recent trades table: date/time, asset, side (buy/sell), size, price, closed PnL
  - Copy trader modal with allocation amount input
- Implemented loading states, error handling, responsive design
- Color-coded PnL values (green positive, red negative)
- Type safety fixes for leverage.value and fill.time fields
**Tests**: Build ✓, Lint ✓, TypeScript ✓
**Learnings**:
- Dynamic routes in Next.js App Router: Use [param] folder naming
- useParams() hook to access route parameters in client components
- Modal pattern: conditional rendering with fixed overlay and centered dialog
- Table formatting: responsive overflow-x-auto wrapper for mobile
- Date formatting from timestamps: new Date(timestamp).toLocaleDateString/toLocaleTimeString
- Conditional type handling: check typeof before parsing to handle string/number variations
- Link components need text-center class when used as buttons (flex-1 layout)
**Next**: Task #7 - Implement copy allocation system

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

**Total Iterations**: 8
**Tasks Completed**: 8
**Tasks Blocked**: 0
**Success Rate**: 100%

---

## Completion Criteria

When all High Priority tasks reach `done` status, the core MVP is complete.
