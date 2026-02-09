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
| 3 | Create Polymarket API client | pending | PRD.md#data-sources | CLOB API wrapper |
| 4 | Implement wallet connection | pending | | MetaMask + WalletConnect |
| 5 | Build trader discovery/leaderboard component | pending | PRD.md#trader-discovery | Top PnL, win rate, Sharpe |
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

**Iteration**: 2
**Started**: 2026-02-09 06:15 UTC
**Working On**: Task 2 - Create Hyperliquid API client for user positions
**Status**: Completed

---

## Progress Log

> Detailed history of completed iterations.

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

**Total Iterations**: 2
**Tasks Completed**: 2
**Tasks Blocked**: 0
**Success Rate**: 100%

---

## Completion Criteria

When all High Priority tasks reach `done` status, the core MVP is complete.
