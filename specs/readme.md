# Specifications Lookup Table (The "Pin")

> This file is the frame of reference for the entire codebase. It acts as a deterministic
> anchor point that prevents the AI from "inventing" functionality and improves search
> tool hit rates through multiple descriptive keywords per feature.

## How This File Works

1. **Lookup Table**: Each feature has multiple keywords/synonyms to improve search hits
2. **Source Links**: Direct links to spec files and implementation files
3. **Search Optimization**: The more descriptive words, the better the search tool performs
4. **Frame of Reference**: This is the "pin" that grounds the AI in YOUR codebase

## Quick Reference

| Feature | Keywords | Spec | Source |
|---------|----------|------|--------|
| Hyperliquid API | hyperliquid, clearinghouse, positions, fills | PRD.md | `lib/hyperliquid.ts` |
| Polymarket API | polymarket, clob, gamma, data-api, positions, markets, predictions | PRD.md | `lib/polymarket.ts` |
| Wallet Connection | wallet, connect, metamask, walletconnect, wagmi, web3 | PRD.md | `lib/wallet-config.ts`, `components/wallet-connect.tsx` |
| Trader Discovery | leaderboard, traders, discovery, metrics, stats, PnL, win-rate | PRD.md | `app/traders/page.tsx`, `components/trader-card.tsx` |
| Predictor Discovery | leaderboard, predictors, discovery, accuracy, ROI, polymarket | PRD.md | `app/predictors/page.tsx`, `components/predictor-card.tsx` |
| Trader Profile | profile, trader-page, stats, positions, trades, copy-button, allocation | PRD.md | `app/trader/[address]/page.tsx` |
| Copy Allocation System | allocations, copy-trader, copy-predictor, localStorage, settings, manage, pause, stop | PRD.md | `lib/copy-allocations.ts` |
| Position Mirroring (Hyperliquid) | mirror, copy, execute, sync-positions, order-placement, proportional-sizing | PRD.md | `lib/hyperliquid-mirror.ts` |
| Position Mirroring (Polymarket) | mirror, copy, execute, sync-positions, order-placement, proportional-sizing, outcome-tokens | PRD.md | `lib/polymarket-mirror.ts` |
| WebSocket Real-time Updates (Hyperliquid) | websocket, real-time, live-updates, position-updates, user-fills, subscription | PRD.md | `lib/hyperliquid-websocket.ts` |
| WebSocket Real-time Updates (Polymarket) | websocket, polling, real-time, live-updates, position-updates, polling-interval | PRD.md | `lib/polymarket-websocket.ts` |
| ACP API Endpoints | acp, api, agent-protocol, trader-stats, copy-signal, copy-execute, rest-api, endpoints | PRD.md | `app/api/*/route.ts` |
| Portfolio Dashboard | portfolio, dashboard, allocations, manage-copies, track-performance, PnL-tracking, overview, stats | PRD.md | `app/portfolio/page.tsx` |
| Trader Comparison View | compare, comparison, side-by-side, compare-traders, compare-predictors, metrics-comparison, performance-comparison | PRD.md | `app/compare/page.tsx` |
| Subscription System | subscription, payment, tiers, free, pro, elite, stripe, usdc, crypto-payment, upgrade, billing, slots, limits | PRD.md | `lib/subscription.ts`, `app/settings/page.tsx` |
| Performance Fees | performance-fees, fees, high-water-mark, profit-sharing, fee-calculation, realized-pnl, roi, fee-tracking, unpaid-fees | PRD.md | `lib/performance-fees.ts`, `app/fees/page.tsx` |
| Notification System | notifications, alerts, email, telegram, webhook, in-app, notification-settings, notification-badge, unread-count | PRD.md | `lib/notifications.ts`, `app/notifications/page.tsx` |

---

## Feature Index

### Hyperliquid API Client
**Keywords**: hyperliquid, API, client, clearinghouse, clearinghouseState, positions, trading, fills, userFills, perpetuals, perps, trader, stats, metrics, account, balance, PnL, profit, loss, leverage, margin, SDK, @nktkas/hyperliquid
**Spec**: [PRD.md](../PRD.md#data-sources)
**Source**: `lib/hyperliquid.ts`
**Status**: Active
**Description**: Fetches user positions, trade history, account values, and calculates trader metrics from Hyperliquid perpetuals exchange

### Polymarket API Client
**Keywords**: polymarket, API, client, CLOB, clob-client, gamma, data-api, positions, markets, predictions, predictor, orderbook, pricing, bets, outcomes, probability, events, accuracy, ROI, PnL, profit, loss, stats, metrics, SDK, @polymarket/clob-client
**Spec**: [PRD.md](../PRD.md#data-sources)
**Source**: `lib/polymarket.ts`
**Status**: Active
**Description**: Fetches user positions, market data, orderbook/pricing, and calculates predictor metrics from Polymarket prediction markets. Integrates three separate APIs: CLOB (trading), Gamma (market discovery), and Data (user positions)

### Wallet Connection
**Keywords**: wallet, connect, disconnect, authentication, web3, ethereum, metamask, walletconnect, injected, browser wallet, mobile wallet, wagmi, viem, hooks, useAccount, useConnect, useDisconnect, address, signer, provider, mainnet, polygon, multi-chain
**Spec**: [PRD.md](../PRD.md#core-features)
**Source**: `lib/wallet-config.ts`, `app/providers.tsx`, `components/wallet-connect.tsx`
**Status**: Active
**Description**: Wallet connection system using wagmi v2 and viem. Supports MetaMask, Coinbase Wallet (injected), and WalletConnect protocol. Configured for Ethereum mainnet (Hyperliquid) and Polygon (Polymarket). Provides React hooks for wallet state management.

### Trader Discovery (Hyperliquid)
**Keywords**: leaderboard, traders, discovery, browse, top-performers, metrics, stats, ranking, PnL, profit, loss, win-rate, win-ratio, account-value, total-trades, active-positions, hyperliquid, perpetuals, perps, card, grid, responsive
**Spec**: [PRD.md](../PRD.md#trader-discovery)
**Source**: `app/traders/page.tsx`, `components/trader-card.tsx`
**Status**: Active
**Description**: Trader discovery and leaderboard page for Hyperliquid. Displays top traders ranked by total PnL. Shows metrics including account value, total PnL, win rate, total trades, and active positions. Features responsive grid layout, loading states, error handling, and trader cards with "View Profile" and "Copy Trader" actions. Currently uses sample data; production will fetch from curated leaderboard.

### Predictor Discovery (Polymarket)
**Keywords**: leaderboard, predictors, discovery, browse, top-performers, metrics, stats, ranking, accuracy, prediction-accuracy, ROI, return-on-investment, portfolio-value, total-positions, active-positions, polymarket, prediction-markets, card, grid, responsive
**Spec**: [PRD.md](../PRD.md#trader-discovery)
**Source**: `app/predictors/page.tsx`, `components/predictor-card.tsx`
**Status**: Active
**Description**: Predictor discovery and leaderboard page for Polymarket. Displays top predictors ranked by accuracy and ROI. Shows metrics including portfolio value, total PnL, accuracy rate, ROI percentage, and position counts. Features responsive grid layout, loading states, error handling, and predictor cards with "View Profile" and "Copy Predictor" actions. Currently uses sample data; production will fetch from curated leaderboard with category specialists.

### Trader Profile Page
**Keywords**: profile, trader-profile, individual-trader, trader-page, detailed-stats, performance-stats, positions-table, trades-history, recent-trades, copy-trader, copy-button, allocation, modal, dynamic-route, account-value, total-pnl, win-rate, closed-pnl, unrealized-pnl, leverage, entry-price, trade-side, long-short, buy-sell
**Spec**: [PRD.md](../PRD.md#trader-profiles)
**Source**: `app/trader/[address]/page.tsx`
**Status**: Active
**Description**: Individual trader profile page accessed via `/trader/[address]` dynamic route. Displays comprehensive trader information including performance metrics (account value, total PnL, win rate, total trades), detailed breakdowns (closed vs unrealized PnL), current positions table (asset, side, size, entry price, unrealized PnL, leverage), and recent trades history (date, asset, side, size, price, closed PnL). Features a "Copy This Trader" button that opens a modal for setting allocation amount. Implements responsive tables, loading states, error handling, and color-coded values (green for positive, red for negative).

### Copy Allocation System
**Keywords**: allocations, copy-allocation, copy-trader, copy-predictor, allocation-manager, localStorage, persistence, settings, max-position-size, stop-loss, asset-filters, delay, pause-allocation, resume-allocation, stop-allocation, create-allocation, update-allocation, delete-allocation, allocation-status, active, paused, stopped, allocation-stats, total-allocated, platform, hyperliquid, polymarket
**Spec**: [PRD.md](../PRD.md#copy-mechanism)
**Source**: `lib/copy-allocations.ts`, `app/trader/[address]/page.tsx`, `components/trader-card.tsx`, `components/predictor-card.tsx`
**Status**: Active
**Description**: Copy allocation management system that tracks user allocations to traders/predictors. Uses localStorage for persistence with full CRUD operations. Supports both Hyperliquid and Polymarket platforms. Each allocation includes: platform, trader address, allocation amount (USD), status (active/paused/stopped), and optional settings (maxPositionSize %, stopLossOverride %, assetFilters array, delaySeconds). Manager provides methods: createAllocation(), updateAllocation(), deleteAllocation(), pauseAllocation(), resumeAllocation(), stopAllocation(), getAllocations(), getAllocationByTrader(), getStats(), isCopyingTrader(). Integrated into trader/predictor cards and profile pages with modal UI for setting allocation amounts. Features duplicate prevention, success feedback, and disabled states for already-copied traders.

### Position Mirroring (Hyperliquid)
**Keywords**: mirror, mirroring, copy-trading, copy-execution, position-sync, sync-positions, order-placement, order-execution, proportional-sizing, calculate-size, mirror-position, start-mirroring, stop-mirroring, exchange-api, trade-execution, viem-wallet, private-key-account, hyperliquid-exchange, real-time-copy
**Spec**: [PRD.md](../PRD.md#execution)
**Source**: `lib/hyperliquid-mirror.ts`
**Status**: Active
**Description**: Position mirroring service for Hyperliquid that executes proportional trades to copy a trader's positions. Core functionality: mirrorPosition() places a single order proportional to trader's position and user's allocation, calculateMirrorSize() computes follower's position size based on trader's account percentage and user's allocation amount, syncPositions() compares trader and follower positions to identify and execute missing positions, startMirroring() initializes continuous mirroring with stop loss monitoring, stopMirroring() halts mirroring and closes positions. Features: proportional sizing (mirrors trader's position as % of their account), max position size enforcement (caps individual positions), asset filtering (copy only whitelisted assets), execution delay (wait N seconds before copying), order placement via Hyperliquid Exchange API using @nktkas/hyperliquid SDK, wallet integration with PrivateKeyAccount from viem/accounts, comprehensive order status handling (resting, filled, error, waiting states). Integration: uses hyperliquid client for position data, leverages copyAllocations manager for user settings and allocation amounts. TODOs: asset name to ID mapping, position adjustment logic, position closing logic, WebSocket for real-time updates, stop loss implementation, position tracking system.

### Position Mirroring (Polymarket)
**Keywords**: mirror, mirroring, copy-trading, copy-execution, position-sync, sync-positions, order-placement, order-execution, proportional-sizing, calculate-size, mirror-position, start-mirroring, stop-mirroring, clob-api, trade-execution, wallet, signer, polymarket-clob, prediction-markets, outcome-tokens, market-orders, close-position, adjust-position
**Spec**: [PRD.md](../PRD.md#execution)
**Source**: `lib/polymarket-mirror.ts`
**Status**: Active
**Description**: Position mirroring service for Polymarket that executes proportional trades to copy a predictor's positions in prediction markets. Core functionality: mirrorPosition() places market orders to buy outcome tokens proportional to predictor's position and user's allocation, calculateMirrorSize() computes follower's position size in shares based on predictor's account percentage and user's allocation amount, syncPositions() compares predictor and follower positions to identify and execute missing positions, startMirroring() initializes continuous mirroring with stop loss monitoring, stopMirroring() halts mirroring and closes positions. Features: proportional sizing (mirrors predictor's position as % of their account value), max position size enforcement (caps individual positions), market filtering (copy only whitelisted markets), execution delay (wait N seconds before copying), order placement via Polymarket CLOB API using @polymarket/clob-client SDK with ClobClient, wallet integration with Wallet or JsonRpcSigner from ethers, market order execution (FOK - Fill or Kill for immediate execution), closePosition() to exit specific positions by selling outcome tokens, adjustPosition() to increase or decrease position sizes. Integration: uses polymarket client for position and pricing data, leverages copyAllocations manager for user settings and allocation amounts. Order types: FOK (Fill or Kill - full execution or cancel), FAK (Fill and Kill - partial fills allowed). TODOs: position adjustment logic, position closing tracking, polling/WebSocket for real-time updates, stop loss implementation, position tracking system to map mirrored positions.

### Portfolio Dashboard
**Keywords**: portfolio, dashboard, allocations, allocation-management, manage-copies, track-performance, PnL-tracking, P&L, unrealized-pnl, overview, stats, total-allocated, active-copies, pause-allocation, resume-allocation, stop-allocation, delete-allocation, status-badges, allocation-table, empty-state
**Spec**: [PRD.md](../PRD.md#portfolio-dashboard)
**Source**: `app/portfolio/page.tsx`
**Status**: Active
**Description**: Portfolio dashboard page that displays user's copy trading allocations and performance tracking. Core features: overview stats section showing total allocated capital, number of active copies, unrealized P&L, and total allocations in a 2x2 or 1x4 grid layout; allocations table displaying all user allocations with columns for platform (Hyperliquid/Polymarket), trader address (linked to profile), allocation amount, unrealized P&L, status badge, and action buttons; allocation management with pause (temporary halt), resume (reactivate paused), stop (permanent halt), and delete (remove record) actions; confirmation dialogs for destructive actions (stop, delete); empty state when no allocations exist with CTAs to browse traders/predictors; responsive table with horizontal scroll on mobile. Visual design: platform badges (blue for Hyperliquid, purple for Polymarket), status badges (green=active, yellow=paused, red=stopped), color-coded P&L (green positive, red negative), hover states on table rows and action buttons. Integration: uses copyAllocations manager for CRUD operations, fetches real-time trader/predictor stats via hyperliquid and polymarket clients, updates local state immediately after actions for instant UI feedback. Error handling: per-allocation try/catch prevents single failure from breaking page, displays error message for fetch failures. Current limitation: P&L values are placeholders (TODO for real position tracking implementation). Follows existing page patterns: header navigation, loading spinner, error states, responsive grid layouts.

### Trader Comparison View
**Keywords**: compare, comparison, side-by-side, compare-traders, compare-predictors, metrics-comparison, performance-comparison, multi-trader, multi-predictor, analysis, evaluation, trader-analysis, predictor-analysis, versus, vs, leaderboard-comparison, stats-table, responsive-table
**Spec**: [PRD.md](../PRD.md)
**Source**: `app/compare/page.tsx`
**Status**: Active
**Description**: Trader comparison page that allows side-by-side performance analysis of 2-3 traders or predictors. Platform selection: radio buttons for Hyperliquid (traders) or Polymarket (predictors) with dynamic interface updates based on selection. Address input: 2-3 address input fields with add/remove functionality, validation requires minimum 2 addresses, dynamic placeholder text based on platform. Comparison table: side-by-side metrics display with metric labels in first column and trader/predictor data in subsequent columns, responsive horizontal scroll on mobile, failed fetches shown with "Failed" indicator without breaking comparison. Hyperliquid metrics compared: account value, total P&L, closed P&L, unrealized P&L, win rate, total trades, active positions. Polymarket metrics compared: portfolio value (totalValue), total P&L, accuracy, ROI, total positions, active positions. Visual design: color-coded P&L values (green for positive, red for negative), monospace font for addresses with slice formatting (0x1234...5678), platform badges for visual distinction, metric labels in uppercase small text. Integration: uses hyperliquid.calculateTraderMetrics() for Hyperliquid data, uses polymarket.calculatePredictorMetrics() for Polymarket data, parallel Promise.all for fetching all addresses simultaneously, per-address error handling to prevent single failure from blocking comparison. User actions: "Compare" button triggers data fetch with loading state, "View Full Profile" buttons at bottom link to individual trader/predictor profile pages, "Add another address" button to compare up to 3 entities, "Remove" button on 3rd address field. State management: platform state controls which API to call and which metrics to display, addresses array state allows dynamic add/remove, metrics array state stores fetched data aligned with addresses array, loading and error states for UX feedback. Navigation: purple-themed "Compare" link in main navigation, accessible from homepage, traders page, predictors page, portfolio page. Type safety: separate TraderMetrics and PredictorMetrics interfaces, type guard function isTraderMetrics() for conditional rendering, handles union types from API responses (accountValue as string | number). Empty state: clear error message when fewer than 2 addresses provided. Platform switching: clears metrics when platform changes to prevent stale data display, preserves addresses for user convenience.

### WebSocket Real-time Updates (Hyperliquid)
**Keywords**: websocket, real-time, live-updates, position-updates, user-fills, subscription, SubscriptionClient, WebSocketTransport, auto-reconnect, mirror-management, active-mirrors, start-mirroring, stop-mirroring, unsubscribe
**Spec**: [PRD.md](../PRD.md#execution)
**Source**: `lib/hyperliquid-websocket.ts`
**Status**: Active
**Description**: WebSocket service for real-time position mirroring on Hyperliquid using @nktkas/hyperliquid SDK. Core functionality: HyperliquidWebSocketManager class manages WebSocket subscriptions and active mirrors with singleton pattern (hyperliquidWebSocket export). Features: startMirroring() subscribes to trader's user fills via WebSocket and triggers syncPositions() on each trade detected, auto-verifies allocation is still active before mirroring, auto-reconnect via resubscribe: true option on WebSocketTransport, stopMirroring() unsubscribes from WebSocket and marks mirror as inactive, stopAll() stops all active mirrors and closes WebSocket connection. Integration: uses SubscriptionClient.userFills() to subscribe to trade executions, subscription callback receives fill data and triggers position sync, stores subscription objects in Map for later unsubscribe() calls, uses copyAllocations.getAllocationByTrader() to verify active status before each sync. State management: activeMirrors Map tracks trader address → mirror details (followerAddress, followerWallet, isActive), subscriptions Map tracks trader address → subscription object. Utility methods: getActiveMirrors() returns list of actively mirrored traders, isMirroring(address) checks if specific trader is being mirrored. Error handling: try/catch on unsubscribe, logs errors but continues execution. WebSocket API: uses @nktkas/hyperliquid with WebSocketTransport and SubscriptionClient, subscription pattern: await client.userFills({ user: address }, callback), unsubscribe pattern: await subscription.unsubscribe(). Replaces polling with event-driven architecture for instant position mirroring on Hyperliquid.

### WebSocket Real-time Updates (Polymarket)
**Keywords**: websocket, polling, real-time, live-updates, position-updates, polling-interval, real-time-data-client, mirror-management, active-mirrors, start-mirroring, stop-mirroring, setInterval, clearInterval, update-polling-interval
**Spec**: [PRD.md](../PRD.md#execution)
**Source**: `lib/polymarket-websocket.ts`
**Status**: Active
**Description**: WebSocket-style service for real-time position mirroring on Polymarket using polling (Polymarket doesn't offer WebSocket for user positions). Core functionality: PolymarketWebSocketManager class manages polling intervals and active mirrors with singleton pattern (polymarketWebSocket export). Features: startMirroring() sets up 30-second polling interval to sync positions, auto-verifies allocation is still active before each sync, stopMirroring() clears polling interval and marks mirror as inactive, stopAll() stops all active mirrors, updatePollingInterval() allows changing poll frequency per predictor. Integration: uses ClobClient for trading, syncPositions() for position mirroring, setInterval() to poll every 30 seconds (default), clearInterval() on stop to clean up polling. State management: activeMirrors Map tracks predictor address → mirror details (followerAddress, followerWallet, isActive, pollingInterval), stores NodeJS.Timeout for each active polling interval. Utility methods: getActiveMirrors() returns list of actively mirrored predictors, isMirroring(address) checks if specific predictor is being mirrored. Real-time data client: dynamically imports @polymarket/real-time-data-client for market data (orderbook updates), falls back gracefully if import fails, note that RTDS doesn't provide user position updates so polling is still required. Error handling: try/catch on position sync, logs errors but continues polling, auto-stops if allocation becomes inactive. Polling pattern: setInterval with 30000ms default, checks allocation status on each tick, calls syncPositions() to mirror new positions, clears interval on stopMirroring(). Replaces manual sync with automated polling for near-real-time position mirroring on Polymarket.

### ACP API Endpoints
**Keywords**: acp, agent-communication-protocol, api, rest-api, endpoints, trader-stats, copy-signal, copy-execute, get, post, json, edge-runtime, nodejs-runtime, ai-agents, automation, programmatic-access, b2b, integration, webhooks, notifications, analytics
**Spec**: [PRD.md](../PRD.md#acp-integration)
**Source**: `app/api/trader-stats/route.ts`, `app/api/copy-signal/route.ts`, `app/api/copy-execute/route.ts`, `app/api/README.md`
**Status**: Active
**Description**: ACP-compatible REST API endpoints for programmatic copy trading access by AI agents and external integrations. Three core endpoints: 1) GET /api/trader-stats - Returns comprehensive trader/predictor statistics including account value, PnL, win rate, positions for Hyperliquid or portfolio value, accuracy, ROI for Polymarket. Query params: address (required), platform (required: 'hyperliquid' | 'polymarket'). Uses Edge runtime for fast global responses. 2) GET /api/copy-signal - Returns recent position changes for detecting copy opportunities. Shows new positions opened since a given timestamp. For Hyperliquid: fetches userFills filtered by timestamp, groups by asset, calculates average entry price. For Polymarket: returns current positions with note about historical tracking. Query params: address, platform, since (Unix timestamp ms, defaults to 24h). Uses Edge runtime. 3) POST /api/copy-execute - Executes a copy trade to mirror a trader's position. Request body: platform, traderAddress, followerAddress, followerPrivateKey, asset, allocationAmount, settings (maxPositionSize, delaySeconds). Creates temporary allocation object and calls mirrorPosition() for execution. Dynamically imports viem (Hyperliquid) or ethers (Polymarket) for wallet operations. Uses Node.js runtime for crypto operations. Returns execution result with order details. All endpoints follow consistent JSON API pattern: { success: boolean, data/error: any }. Comprehensive documentation in app/api/README.md includes request/response examples, error handling, ACP offering configuration, security notes, and cURL examples. Designed for AI agents via ACP protocol, external trading bots, custom automation scripts, and integration partners. Complements the web UI copy trading functionality with programmatic access.

### Subscription System
**Keywords**: subscription, subscriptions, payment, payments, tiers, pricing, plans, free, pro, elite, stripe, usdc, crypto-payment, card-payment, upgrade, downgrade, billing, monthly, recurring, cancel, reactivate, copy-slots, limits, quota, features, access-control, localStorage, settings-page, subscription-manager, payment-methods, auto-renew
**Spec**: [PRD.md](../PRD.md#revenue-model)
**Source**: `lib/subscription.ts`, `app/settings/page.tsx`, `components/subscription-badge.tsx`
**Status**: Active
**Description**: Subscription management system with three tiers (Free, Pro $29/mo, Elite $99/mo) and dual payment methods (Stripe for credit cards, USDC on Base for crypto). Core functionality: SubscriptionManager class manages subscriptions with localStorage persistence using singleton pattern (subscriptionManager export). Subscription tiers configured in SUBSCRIPTION_TIERS constant with features: Free (1 copy slot, view leaderboards), Pro (10 copy slots, alerts, analytics), Elite (unlimited slots, API access, priority execution). Integration with copy allocation system: createAllocation() checks canCreateAllocation() before allowing new copies, enforces tier limits, throws error with upgrade message when limit reached. Settings page at /app/settings provides: current plan display with days remaining and status (active/cancelled/expired), upgrade/downgrade UI with tier comparison cards, payment method selection (USDC or Stripe) in modal dialog, simulated payment processing (2s delay), cancel/reactivate subscription controls, payment information display (method, IDs, auto-renew status). Subscription state tracking: id, tier, paymentMethod, status (active/cancelled/expired), startDate, endDate, autoRenew boolean, stripeSubscriptionId, txHash for crypto payments. Manager methods: getSubscription(), getTier(), getTierConfig(), canCreateAllocation(), getRemainingSlots(), hasApiAccess(), hasAlerts(), createSubscription(), cancelSubscription(), reactivateSubscription(), updatePaymentMethod(), isActive(), getDaysRemaining(). SubscriptionBadge component displays current tier with color coding (grey=free, blue=pro, purple=elite) and remaining slots, clickable link to /settings, used in page navigation headers. Type definitions: SubscriptionTier union ('free' | 'pro' | 'elite'), PaymentMethod union ('stripe' | 'usdc'), SubscriptionTierConfig interface (name, price, copySlots, features array), Subscription interface (full state). Payment flow: modal with tier selection, payment method radio buttons (USDC recommended for lower fees), confirm button triggers processing state, success confirmation with checkmark, auto-close after 2 seconds, updates subscription state immediately. Copy allocation enforcement: checks active allocations count, compares against tier limit, shows helpful error message with tier info and upgrade suggestion. Navigation integration: subscription badge in headers shows tier and slots, settings link on homepage, consistent styling across all pages. Note: This is MVP implementation with simulated payments - production would integrate real Stripe API and blockchain transactions for USDC.

### Performance Fees System
**Keywords**: performance-fees, fees, high-water-mark, hwm, profit-sharing, revenue-share, fee-calculation, fee-tracking, realized-pnl, unrealized-pnl, total-pnl, roi, return-on-investment, unpaid-fees, fee-percentage, fee-rate, apply-fee, mark-paid, aggregate-stats, performance-tracking, profit-only-fees, fee-manager, allocation-performance, fee-calculation-result, new-profit, previous-high
**Spec**: [PRD.md](../PRD.md#revenue-model)
**Source**: `lib/performance-fees.ts`, `app/fees/page.tsx`, `components/performance-fees-card.tsx`
**Status**: Active
**Description**: Performance fee calculation system that tracks P&L per allocation and calculates fees based on high water mark methodology. Core functionality: PerformanceFeeManager class manages fee tracking with localStorage persistence using singleton pattern (performanceFees export). Default fee rate: 15% of realized profits only. High Water Mark Logic: fees are only charged on NEW profits above previous high realized P&L (prevents charging fees twice on same profits), if current realizedPnl > highWaterMark then charge fee on the difference, update highWaterMark to new high, if realizedPnl < highWaterMark (drawdown) then no fees charged. AllocationPerformance interface tracks: allocationId, platform, traderAddress, realizedPnl, unrealizedPnl, totalPnl, highWaterMark, totalFeesCharged, unpaidFees, lastFeeCalculation, roi, winRate, lastUpdated. Manager methods: initializePerformance() creates tracking record for new allocation, updatePnL() updates P&L values and ROI calculation, calculateFee() computes fee owed based on high water mark (returns FeeCalculationResult with newProfit, feeOwed, feePercentage, previousHighWaterMark, newHighWaterMark), applyFee() applies calculated fees and updates high water mark + unpaid fees balance, markFeesPaid() records payment and reduces unpaid balance, getTotalUnpaidFees() and getTotalFeesCharged() for aggregate totals, getAggregateStats() returns comprehensive stats across all allocations, deletePerformance() removes tracking record. Integration: copyAllocations.createAllocation() automatically calls performanceFees.initializePerformance(), copyAllocations.deleteAllocation() automatically calls performanceFees.deletePerformance(). Fees page at /app/fees displays: overall performance stats grid (realized/unrealized/total P&L, ROI, unpaid fees), performance table with per-allocation breakdown (platform, trader, realized P&L, high water mark, total fees, unpaid fees, actions), "Apply Fee" button calculates and adds new fees to unpaid balance, "Mark Paid" button records payment amount, info box explaining high water mark system, help section with detailed explanation. PerformanceFeesCard component: displays fee owed, fee rate, new profit, high water mark with conditional styling (orange for fees owed, green for profit), tooltip explaining high water mark calculation. PerformanceStats component: shows 5-card grid with realized/unrealized/total P&L, ROI, and unpaid fees with color coding. Homepage integration: orange "Performance Fees" button in navigation. Fee calculation example: if previous high = $1000, current realized = $1500, fee = ($1500 - $1000) * 15% = $75, new high water mark = $1500. Note: This is MVP implementation with manual fee application - production would integrate automatic fee collection and payment gateway.

### Notification System
**Keywords**: notifications, alerts, email, telegram, webhook, in-app, push-notifications, notification-settings, notification-badge, notification-manager, unread-count, notification-channels, notification-events, copy-started, copy-stopped, position-mirrored, position-closed, stop-loss-triggered, fee-applied, allocation-limit-reached, notification-preferences, localStorage-notifications, real-time-alerts, notification-history
**Spec**: [PRD.md](../PRD.md)
**Source**: `lib/notifications.ts`, `app/notifications/page.tsx`, `components/notification-badge.tsx`
**Status**: Active
**Description**: Multi-channel notification system for copy trading alerts. Core functionality: NotificationManager class manages notification delivery with localStorage persistence using singleton pattern (notifications export). Notification channels: in-app (localStorage queue with 50-notification limit), email (placeholder for future SMTP/SendGrid), telegram (webhook integration for OpenClaw bot or custom Telegram bot). Event types: copy_started (when allocation created), copy_stopped (when allocation paused/stopped), position_mirrored (when new position copied), position_closed (when position exits), stop_loss_triggered (when stop loss hit), fee_applied (when performance fee charged), allocation_limit_reached (when subscription limit hit). NotificationSettings interface: enabled boolean, channels array, emailAddress optional, telegramChatId optional, webhookUrl optional, events array for filtering. Notification interface: id, timestamp, type, title, message, channel, read boolean, metadata object for extra data. Manager methods: getSettings() returns current config, updateSettings() saves preferences, sendNotification() dispatches to enabled channels, getNotifications() returns notification history, getUnreadCount() for badge display, markAsRead() for individual notification, markAllAsRead() for bulk action, clearAll() removes all notifications, deleteNotification() removes single notification. Channel implementations: sendInAppNotification() stores in localStorage with 50-item limit, sendEmailNotification() placeholder logs to console (TODO: SMTP integration), sendTelegramNotification() posts JSON to webhook URL with notification payload. Notifications page at /app/notifications provides: settings panel with enable/disable toggle, channel checkboxes (in-app, email, telegram), event type checkboxes for filtering, email/telegram config inputs (address, chatId, webhookUrl), notification list with unread highlighting, mark as read/delete actions per notification, "Mark All as Read" and "Clear All" bulk actions, empty state with helpful message, relative timestamps (just now, 5m ago, 2h ago, full date). NotificationBadge component: displays bell icon with unread count, red bubble badge for unread notifications (shows "9+" for 10+), links to /notifications page, polls every 5 seconds for updates, used in page headers for persistent access. Integration with copy allocations: createAllocation() sends copy_started notification with trader info and allocation amount, pauseAllocation() sends copy_stopped notification with "paused" action, stopAllocation() sends copy_stopped notification with "stopped" action. Integration with performance fees: applyFee() sends fee_applied notification when fee > 0 with fee amount and profit details. Homepage integration: green "Notifications" button in navigation. Webhook payload format: { type: 'copy_trading_notification', notification: { title, message, type, timestamp, metadata }, chatId }. Environment variable: NEXT_PUBLIC_TELEGRAM_WEBHOOK for default webhook URL. Icon mapping: 🎯 copy_started, ⏹️ copy_stopped, 📊 position_mirrored, ✅ position_closed, ⚠️ stop_loss_triggered, 💰 fee_applied, 🚫 allocation_limit_reached. Note: This is MVP with in-app notifications working fully, email/telegram are partial implementations requiring production integrations.

---

## Architecture Overview

<!-- Describe your high-level architecture here -->

### System Design
```
[Describe your system architecture]
```

### Data Flow
```
[Describe how data flows through your system]
```

---

## Tech Stack

| Layer | Technology | Version | Notes |
|-------|------------|---------|-------|
| Language | TypeScript | ^5 | Strict mode enabled |
| Framework | Next.js | 16.1.6 | App Router, Turbopack |
| UI | React | 19.2.3 | Server/Client components |
| Styling | Tailwind CSS | ^4 | Via @tailwindcss/postcss |
| Linting | ESLint | ^9 | Next.js config |
| Build | Next.js | 16.1.6 | Static + SSR |
| Wallet | wagmi | ^2 | Wallet connection hooks |
| Ethereum | viem | ^2 | Ethereum library |
| State | @tanstack/react-query | latest | Required by wagmi |
| Hyperliquid SDK | @nktkas/hyperliquid | 0.31.0 | InfoClient, HttpTransport |
| Polymarket SDK | @polymarket/clob-client | 5.2.1 | ClobClient for orderbook/pricing |

---

## Conventions & Patterns

### Naming Conventions
- Files:
- Functions:
- Classes:
- Variables:
- Constants:

### Code Patterns
- Error handling:
- Logging:
- Testing:
- State management:

### File Structure
```
project/
├── src/
├── tests/
├── specs/
└── docs/
```

---

## Implementation Plans

> Active work tracked in implementation plan files. Check these before starting new work.

| Plan | Status | Priority | Spec | Plan File |
|------|--------|----------|------|-----------|
| *Add active plans here* | | | | |

### Plan Statuses
- `planning` - Requirements being gathered
- `ready` - Ready for implementation
- `in-progress` - Currently being worked on
- `blocked` - Waiting on dependencies
- `review` - Implementation complete, needs review
- `done` - Completed and merged

---

## External Dependencies

| Dependency | Purpose | Keywords | Docs |
|------------|---------|----------|------|
| *List external APIs, services, packages* | | | |

---

## Environment & Configuration

### Required Environment Variables
| Variable | Purpose | Example |
|----------|---------|---------|
| | | |

### Configuration Files
| File | Purpose |
|------|---------|
| | |

---

## Search Tips for AI Agents

When searching this codebase:

1. **Use the Keywords**: Each feature lists multiple search terms
2. **Check Specs First**: Always read the spec before implementing
3. **Follow Patterns**: Look at existing code for conventions
4. **Update This File**: Add new features to the lookup table
5. **Link Everything**: Cross-reference specs, source, and plans

---

## Changelog

| Date | Change | Author |
|------|--------|--------|
| | Initial specs structure | |
