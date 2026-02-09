# Agent Patterns & Learnings

> This file accumulates knowledge across Ralph loop iterations.

## How to Use This File

1. **Read First**: Check for relevant patterns before implementing
2. **Follow Patterns**: Consistency over perfection
3. **Add Learnings**: Document discoveries for future iterations

---

## Codebase Patterns

### File Organization
```
copy-trading/
├── app/              # Next.js app directory (routes, layouts, pages)
├── lib/              # Shared libraries and API clients
├── public/           # Static assets
├── specs/            # Project specifications and plans
├── scripts/          # Build/deployment scripts
├── node_modules/     # Dependencies
├── package.json      # NPM dependencies and scripts
├── tsconfig.json     # TypeScript configuration
├── next.config.ts    # Next.js configuration
├── eslint.config.mjs # ESLint configuration
└── postcss.config.mjs # PostCSS/Tailwind configuration
```

### Naming Conventions
- **Files**: kebab-case for components, page.tsx for routes
- **Functions**: camelCase for functions, PascalCase for React components
- **Variables**: camelCase for variables, UPPER_SNAKE_CASE for constants

---

## Build & Test Commands

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm run start

# Lint
npm run lint
```

---

## Iteration Learnings

> Add entries as you discover things. Most recent at top.

### 2026-02-09 - Iteration 18
**Discovery**: Multi-channel notification system with localStorage persistence
**Files**: lib/notifications.ts, app/notifications/page.tsx, components/notification-badge.tsx
**Notes**:
- Multi-channel notification architecture:
  - Separate send methods per channel: sendInAppNotification(), sendEmailNotification(), sendTelegramNotification()
  - Promise.allSettled() for parallel delivery (failures don't block other channels)
  - Each notification gets sent to all enabled channels independently
  - Channel-specific implementations: localStorage, console.log placeholder, webhook POST
- In-app notification storage pattern:
  - Store as array in localStorage: key 'notifications'
  - Use unshift() to add new notifications at beginning (newest first)
  - Slice to max 50 items: notifications.slice(0, 50) to prevent unbounded growth
  - FIFO queue: oldest notifications automatically dropped when limit exceeded
  - Unique ID generation: `notif-${Date.now()}-${Math.random().toString(36).substring(7)}`
- Notification settings management:
  - Separate localStorage key: 'notification_settings' (not mixed with notifications)
  - Default settings object: { enabled: true, channels: ['in-app'], events: [...all] }
  - Settings interface: enabled, channels[], emailAddress, telegramChatId, webhookUrl, events[]
  - Update pattern: spread current settings with updates, save to localStorage
- Telegram webhook integration:
  - POST JSON payload to webhook URL
  - Payload structure: { type: 'copy_trading_notification', notification: {...}, chatId }
  - Webhook URL sources: settings.webhookUrl OR process.env.NEXT_PUBLIC_TELEGRAM_WEBHOOK
  - Designed for OpenClaw bot or custom Telegram bot
  - Error handling: try/catch with console.error, no throw
- Email placeholder implementation:
  - Log to console in development: console.log('[Email Notification]', { to, subject, body })
  - TODO comment for production integration (SMTP, SendGrid, Resend, etc.)
  - Preserves interface for seamless future implementation
  - No external dependencies until production ready
- Notification badge polling:
  - setInterval(callback, 5000) for every-5-second updates
  - Balances real-time updates with API call frequency
  - Cleanup: return () => clearInterval(interval) from useEffect
  - Updates unread count in badge without full page reload
- Unread count display logic:
  - Filter notifications: notifications.filter(n => !n.read).length
  - Display badge only when count > 0
  - Show "9+" for counts >= 10 (prevents badge overflow)
  - Absolute positioning: absolute -right-1 -top-1 for top-right bubble
- Relative timestamp formatting:
  - Calculate diff: now - timestamp in milliseconds
  - < 60000ms (1 min): "Just now"
  - < 3600000ms (1 hour): Math.floor(diff / 60000) + "m ago"
  - < 86400000ms (24 hours): Math.floor(diff / 3600000) + "h ago"
  - >= 24 hours: toLocaleDateString() + toLocaleTimeString()
  - Recalculated on each render for accuracy
- Event type filtering:
  - NotificationEventType union: 'copy_started' | 'copy_stopped' | ...
  - Settings.events array contains enabled event types
  - Check before sending: if (!settings.events.includes(type)) return;
  - Allows users to disable specific notification categories
- Channel filtering:
  - Settings.channels array contains enabled channels: 'email' | 'telegram' | 'in-app'
  - Map over channels: settings.channels.map(channel => sendToChannel(channel, notif))
  - Empty array = no notifications sent
  - Each channel independently enabled/disabled
- Notification metadata pattern:
  - Optional metadata parameter: Record<string, unknown>
  - Store extra context: platform, traderAddress, allocationAmount, feeOwed, etc.
  - Not displayed in basic notification list (could be used for filtering/details)
  - Flexible structure for future enhancements
- Integration with existing systems:
  - Import notifications manager: import { notifications } from '@/lib/notifications'
  - Call in try/catch: prevents notification failures from breaking core operations
  - Log errors but don't throw: console.error('Error sending notification:', error)
  - Non-blocking: allocation/fee operations succeed even if notifications fail
- Notification icon mapping:
  - Use emoji for visual distinction: 🎯, ⏹️, 📊, ✅, ⚠️, 💰, 🚫
  - Switch statement in getNotificationIcon(type)
  - Displayed as 2xl text size for prominence
  - Default fallback: 🔔 for unknown types
- Collapsible settings panel:
  - showSettings boolean state
  - Toggle button with conditional text: "Show Settings" / "Hide Settings"
  - Conditional rendering: {showSettings && <SettingsPanel />}
  - Saves vertical space, reduces initial visual complexity
- Checkbox array state management:
  - Check if item in array: array.includes(item)
  - Add item: [...array, item]
  - Remove item: array.filter(i => i !== item)
  - Maintains immutability for React state updates
- Notification list styling:
  - Unread: border-blue-200 bg-blue-50 (highlighted)
  - Read: border-zinc-200 bg-white (neutral)
  - Dark mode variants: dark:border-blue-900 dark:bg-blue-900/20
  - Per-notification actions: text-only buttons for Mark Read and Delete
- Empty state pattern:
  - Centered container: p-12 text-center
  - Two-line message: heading + subtext
  - Helpful context: "You'll see alerts here when..."
  - No CTA needed (notifications appear automatically)
- ESLint react-hooks/set-state-in-effect:
  - Rule: avoid calling setState directly in useEffect body
  - Exception: loading initial state from external source (localStorage, API)
  - Solution: add eslint-disable-next-line comment
  - Only on initial load, NOT on interval callbacks (those are async callbacks, not direct calls)
- Navigation color theme additions:
  - Green theme for Notifications: border-green-200 bg-green-50 text-green-900
  - Distinct from: blue (subscription), orange (fees), purple (compare)
  - Color choice: green = success/active/alerts (common UX pattern)
- LocalStorage separation pattern:
  - Separate keys for separate concerns: 'notifications' vs 'notification_settings'
  - Prevents coupling, allows independent clearing
  - Settings persist even when notifications cleared
  - Cleaner data model
- Notification delivery guarantees:
  - No delivery guarantee (localStorage can fail, webhooks can timeout)
  - Best-effort delivery to enabled channels
  - Errors logged but not surfaced to user
  - Production would need retry queue for reliability

### 2026-02-09 - Iteration 17
**Discovery**: Trader comparison view with side-by-side metrics analysis
**Files**: app/compare/page.tsx
**Notes**:
- Side-by-side comparison table pattern:
  - Use HTML table with metric names in first column
  - Each subsequent column displays one entity's data
  - Responsive: overflow-x-auto wrapper for mobile horizontal scroll
  - Dynamic columns: map over metrics array to generate columns
  - Column count = number of addresses entered (2-3)
- Type guard for union types:
  - Define separate interfaces: TraderMetrics vs PredictorMetrics
  - Create type guard: isTraderMetrics(m): m is TraderMetrics { return 'winRate' in m; }
  - Use in JSX: {metric && isTraderMetrics(metric) ? metric.winRate : '—'}
  - Prevents accessing wrong interface properties
- Dynamic array management for addresses:
  - State: const [addresses, setAddresses] = useState<string[]>(['', ''])
  - Add: setAddresses([...addresses, '']) with max length check
  - Remove: setAddresses(addresses.filter((_, i) => i !== index))
  - Minimum 2 addresses, maximum 3 addresses
  - Validation: validAddresses = addresses.filter(a => a.trim() !== '')
- Platform switching pattern:
  - Radio buttons for platform selection (Hyperliquid vs Polymarket)
  - onChange handler: setPlatform(value); setMetrics([])
  - Clear metrics prevents showing stale data from different platform
  - Preserve addresses for user convenience
  - Dynamic placeholder text based on platform
- Parallel data fetching with error isolation:
  - Map: addresses.map(addr => fetchMetrics(addr).catch(() => null))
  - Promise.all executes all fetches in parallel
  - Per-address try/catch isolates failures
  - Failed fetches return null without breaking comparison
  - Display "Failed" for null entries in table
- Metrics-to-addresses alignment:
  - Use array index to align: metrics[0] ↔ addresses[0]
  - Filter addresses before fetching to get validAddresses
  - Fetch results preserve order via Promise.all
  - Table columns iterate over metrics array with same index
- Platform-specific conditional rendering:
  - Single table structure, different row content per platform
  - {platform === 'hyperliquid' ? <HyperliquidMetrics /> : <PolymarketMetrics />}
  - Different metric labels: "Account Value" vs "Portfolio Value"
  - Different field access: metric.accountValue vs metric.totalValue
  - Type guard ensures safe property access
- Color-coded values:
  - Positive P&L: text-green-600 dark:text-green-400
  - Negative P&L: text-red-600 dark:text-red-400
  - Font weight: font-semibold for emphasis on main metrics
  - Conditional className based on value comparison: value >= 0 ? 'green' : 'red'
- Address display formatting:
  - Table headers: monospace font for addresses
  - Short format: address.slice(0, 6) + '...' + address.slice(-4)
  - Override uppercase: normal-case on address spans
  - Failed fetch: show "Failed" in red
- Empty state validation:
  - Check before fetch: if (validAddresses.length < 2) { setError(...); return; }
  - Clear error message: "Please enter at least 2 addresses to compare"
  - Prevents unnecessary API calls
  - User-friendly validation feedback
- Navigation integration:
  - Purple theme for Compare link (distinct from blue/orange/green)
  - Add to all page headers: traders, predictors, portfolio
  - Homepage: purple button between Predictors and Portfolio
  - Consistent nav structure: flex gap-6 items-center
- API response field mapping:
  - Polymarket returns totalValue, NOT portfolioValue
  - Interface must match API exactly: totalValue: number
  - Use correct field in rendering: metric.totalValue
  - TypeScript catches mismatches at build time
- Table styling patterns:
  - Header row: border-b with uppercase small text
  - Data rows: border-b border-zinc-100 (lighter than header)
  - Last row: no border (or use last:border-0)
  - Cell padding: p-4 for spacious layout
  - Text sizing: text-sm for data, text-xs for headers
- "View Full Profile" button pattern:
  - Links at bottom of comparison table
  - One button per compared trader/predictor
  - Border style: border border-blue-600 text-blue-600
  - Hover: hover:bg-blue-50
  - Flex layout: flex gap-2 with flex-1 for equal widths

### 2026-02-09 - Iteration 15
**Discovery**: Performance fee calculation with high water mark methodology
**Files**: lib/performance-fees.ts, app/fees/page.tsx, components/performance-fees-card.tsx
**Notes**:
- High water mark (HWM) fee calculation:
  - Industry standard for hedge funds and trading platforms
  - Only charge fees on NEW profits above previous peak
  - Formula: newProfit = Math.max(0, currentRealizedPnl - highWaterMark)
  - Fee = newProfit * feePercentage (default 15%)
  - Update HWM: Math.max(previousHigh, currentRealizedPnl)
  - Prevents double charging on same profits
- Fee calculation example:
  - Start: $0 realized, $0 HWM
  - Trade 1: +$1000 → fee = $1000 * 15% = $150, HWM = $1000
  - Trade 2: -$300 (total $700) → no fee (below HWM), HWM stays $1000
  - Trade 3: +$500 (total $1200) → fee = ($1200 - $1000) * 15% = $30, HWM = $1200
- Realized vs unrealized P&L:
  - realizedPnl: closed positions (locked in profits/losses)
  - unrealizedPnl: open positions (paper profits/losses)
  - totalPnl: realizedPnl + unrealizedPnl
  - Only charge fees on realizedPnl (not paper profits)
- Performance tracking lifecycle:
  - initializePerformance(): create record with 0 values
  - updatePnL(): update P&L as positions change
  - calculateFee(): compute potential fees (pure function)
  - applyFee(): lock in fees, update HWM, add to unpaid
  - markFeesPaid(): record payment, reduce balance
- Component optimization - derived state:
  - For pure calculations, prefer direct computation over useState
  - `const result = calculate(props)` vs `const [result, setResult] = useState()`
  - Reduces re-renders and state management complexity
  - Only use useState for user input or async data
- ESLint react-hooks/set-state-in-effect:
  - Don't call setState directly in useEffect body
  - Solution 1: Move to separate function, call from useEffect
  - Solution 2: Use derived state (calculate from props)
  - Solution 3: Add eslint-disable for loading external data
- Aggregate statistics pattern:
  - Use reduce() to sum across all records
  - Calculate averages: total / count
  - Filter for subsets: records.filter(predicate)
  - Return comprehensive stats object

### 2026-02-09 - Iteration 14
**Discovery**: Subscription/payment system with tier-based feature access
**Files**: lib/subscription.ts, app/settings/page.tsx, components/subscription-badge.tsx, lib/copy-allocations.ts
**Notes**:
- Subscription tier structure:
  - Define tiers as const object: `SUBSCRIPTION_TIERS: Record<SubscriptionTier, SubscriptionTierConfig>`
  - Each tier: name, price, copySlots (number | 'unlimited'), alerts, apiAccess, priorityExecution, features[]
  - Tier types: 'free' | 'pro' | 'elite' for type safety
  - Store tier config centrally for easy modification across app
- localStorage subscription persistence:
  - Store full subscription object: { id, tier, paymentMethod, status, startDate, endDate, autoRenew, stripeSubscriptionId?, txHash? }
  - Calculate active tier on each getTier() call (handles expiration automatically)
  - Check: endDate && endDate < Date.now() to determine if expired
  - Auto-downgrade to 'free' if subscription expired or cancelled
- Subscription status lifecycle:
  - 'active': subscription valid and within date range
  - 'cancelled': user cancelled but access until endDate
  - 'expired': past endDate, treated as free tier
  - isActive() checks both status === 'active' AND endDate > now
- Payment method types:
  - 'stripe': credit card via Stripe (store stripeSubscriptionId)
  - 'usdc': crypto payment on Base (store txHash)
  - Both support autoRenew boolean flag
  - MVP: simulated payment with setTimeout(2000) for processing
- Copy slot enforcement pattern:
  - Count active allocations: allocations.filter(a => a.status === 'active').length
  - Check: canCreateAllocation(currentCount) before allowing new allocation
  - Throw descriptive error: "You have reached your copy slot limit (N). Upgrade..."
  - Display remaining slots: getRemainingSlots() returns number | 'unlimited'
- Subscription manager singleton pattern:
  - Export instance: `export const subscriptionManager = new SubscriptionManager()`
  - Private class methods, public via singleton
  - Consistent state across entire app
  - Methods: get*, create*, update*, has*, is*, can* prefixes for clarity
- Settings page UI structure:
  - Section 1: Current plan (tier, price, days remaining, features, actions)
  - Section 2: Available plans (grid of tier cards with features and upgrade buttons)
  - Section 3: Payment info (method, IDs, auto-renew status)
  - Modal: upgrade flow with payment method selection and processing states
- Payment modal flow:
  - State: selectedTier, selectedPaymentMethod, processingPayment, paymentSuccess
  - Step 1: Show price and payment method radio buttons
  - Step 2: User clicks "Confirm Payment" → setProcessing(true)
  - Step 3: Simulate payment: await new Promise(resolve => setTimeout(resolve, 2000))
  - Step 4: Create subscription, setPaymentSuccess(true)
  - Step 5: Auto-close after 2s: setTimeout(() => setShowModal(false), 2000)
- Subscription badge component:
  - Compact display: tier name + remaining slots
  - Color coding: zinc (free), blue (pro), purple (elite)
  - Placed in page headers for constant visibility
  - Links to /settings for easy access
  - useEffect to load from localStorage on mount
- Feature gating pattern:
  - Use has*() methods: hasApiAccess(), hasAlerts()
  - Check in components: if (!hasApiAccess()) return <UpgradePrompt />
  - Check before operations: if (!canCreate) throw error
  - Boolean return values for clean conditionals
- Days remaining calculation:
  - Formula: Math.ceil((endDate - Date.now()) / (24 * 60 * 60 * 1000))
  - Use Math.ceil for whole days (always round up)
  - Use Math.max(0, days) to prevent negative values
  - Return null if no endDate set
- ESLint: react-hooks/set-state-in-effect rule:
  - Error when calling setState directly in useEffect body
  - Legitimate case: loading initial state from external source (localStorage)
  - Solution: add eslint-disable-next-line before setState
  - Document with comment: "// Load from localStorage on mount"
- Tier colors across UI:
  - Free: bg-zinc-100 text-zinc-700 (neutral grey)
  - Pro: bg-blue-100 text-blue-700 (professional blue)
  - Elite: bg-purple-100 text-purple-700 (premium purple)
  - Apply consistently: badges, cards, buttons, highlights
  - Include dark mode variants: dark:bg-*-900/30 dark:text-*-300
- Integration with existing systems:
  - copy-allocations: import subscriptionManager, check before create
  - navigation headers: add <SubscriptionBadge /> component
  - homepage: add link to /settings with distinct styling
  - API routes: check hasApiAccess() for elite-only endpoints (TODO)
- Subscription state updates:
  - Immediate localStorage write after any change
  - Call loadSubscription() or update local state
  - No database sync needed in MVP (localStorage only)
  - Production: would sync with backend API
- Copy slots calculation:
  - Get tier config: getTierConfig(tier)
  - If unlimited: return 'unlimited'
  - Else: Math.max(0, config.copySlots - currentCount)
  - Display: {slots === 'unlimited' ? '∞' : `${slots} slots`}
- Upgrade flow UX:
  - Click "Upgrade to Pro" → open modal
  - Modal shows tier info, price, payment options
  - User selects payment method (USDC recommended for lower fees)
  - Click "Confirm Payment" → processing state
  - Show success with checkmark → auto-close
  - Page refreshes to show new tier immediately
- Cancel/reactivate pattern:
  - Cancel: set status to 'cancelled', keep endDate
  - User retains access until endDate
  - Show "Cancelled - access until end of period" message
  - Reactivate button available while status='cancelled'
  - Reactivate: set status back to 'active', set autoRenew=true
- Payment info display:
  - Show payment method: "Credit Card (Stripe)" or "USDC on Base"
  - Show Stripe ID if present: stripeSubscriptionId
  - Show transaction hash if crypto: txHash in monospace font
  - Show auto-renew status: "Enabled" or "Disabled"
  - Helps users verify and track their payments

### 2026-02-09 - Iteration 13
**Discovery**: ACP offering API endpoints for programmatic copy trading
**Files**: app/api/trader-stats/route.ts, app/api/copy-signal/route.ts, app/api/copy-execute/route.ts, app/api/README.md
**Notes**:
- Next.js API routes pattern (App Router):
  - File location: app/api/[endpoint]/route.ts
  - Named exports for HTTP methods: export async function GET/POST/PUT/DELETE
  - Function signature: async function METHOD(request: NextRequest)
  - Return: NextResponse.json(data, { status })
  - Runtime selection: export const runtime = 'edge' | 'nodejs'
  - Edge runtime: fast, globally distributed, limited to web APIs
  - Node.js runtime: full Node.js APIs, crypto operations, file system
- Query parameter access:
  - const searchParams = request.nextUrl.searchParams
  - searchParams.get('paramName') returns string | null
  - Always validate required params and return 400 if missing
  - Use type guards for enums: if (value !== 'option1' && value !== 'option2')
- Request body parsing:
  - const body = await request.json()
  - Destructure with defaults: const { field = defaultValue } = body
  - Validate all required fields before processing
  - Return 400 status for validation errors
- Response pattern:
  - Success: NextResponse.json({ success: true, ...data }, { status: 200 })
  - Error: NextResponse.json({ success: false, error: string }, { status: 4xx/5xx })
  - Consistent shape across all endpoints for easier consumption
  - Include 'success' boolean for easy error checking by clients
- Edge runtime limitations:
  - Cannot use Node.js modules (fs, crypto, etc.)
  - Cannot use dynamic imports of Node.js modules
  - Good for: read-only operations, data fetching, fast responses
  - Use for: /trader-stats, /copy-signal (analytics endpoints)
- Node.js runtime requirements:
  - Required for: wallet operations, signing, crypto
  - Use for: /copy-execute (write endpoint)
  - Can use dynamic imports: const { Module } = await import('package')
  - Supports all Node.js APIs
- Dynamic imports in API routes:
  - Use await import('module') inside function body
  - Allows conditional loading based on request data
  - Example: if (platform === 'hyperliquid') { const { privateKeyToAccount } = await import('viem/accounts'); }
  - Avoids loading unused dependencies (viem for Polymarket, ethers for Hyperliquid)
  - Must be in async function (API route handlers are async)
- Module namespace imports:
  - When module has many named exports: import * as moduleName from 'path'
  - Access exports: moduleName.exportName
  - Useful when you don't know which exports you'll need upfront
  - Alternative to listing many individual imports
- Type field name variations across platforms:
  - Hyperliquid: unrealizedPnl, closedPnl, totalPnl, winRate
  - Polymarket: cashPnl, realizedPnl, percentPnl, accuracy, totalRoi (not 'roi')
  - Always check interface definitions before using fields
  - TypeScript will catch mismatches at build time
  - Document platform-specific fields in API responses
- Position signal detection strategies:
  - Hyperliquid: fetch userFills, filter by timestamp, group by asset
  - Calculate avgPrice: sum(fill.size * fill.price) / sum(fill.size)
  - Identify new positions by fills after 'since' timestamp
  - Polymarket: no historical fill data in API, return current positions
  - TODO: implement position tracking database for historical signals
- Execution delay implementation:
  - await new Promise(resolve => setTimeout(resolve, delayMs))
  - Allows configurable delay before copying trades
  - Settings: { delaySeconds: number } → delaySeconds * 1000 for ms
  - Use case: avoid front-running, wait for price settlement
- Temporary allocation objects pattern:
  - API endpoints need allocation-like objects for mirrorPosition() calls
  - Create adhoc object: { id: `temp-${Date.now()}`, platform, traderAddress, allocationAmount, status: 'active', createdAt: Date.now(), settings: {...} }
  - Doesn't persist to localStorage (temporary for API execution)
  - Allows reusing existing mirror functions without refactoring
  - Mark with 'temp-' prefix for debugging/logging
- ACP offering structure:
  - Three endpoint types: analytics (stats), notifications (signals), automation (execute)
  - Analytics: read-only, fast, Edge runtime, GET requests
  - Notifications: read-only, time-based queries, Edge runtime, GET requests
  - Automation: write operations, signing required, Node.js runtime, POST requests
  - Document all endpoints in README.md with examples
  - Include: request/response formats, status codes, error handling, cURL examples
  - Provide ACP configuration JSON for agent integration
- API documentation pattern:
  - Create app/api/README.md for comprehensive docs
  - Include: base URL, endpoint descriptions, parameters table, response examples
  - Show both success and error responses
  - Provide cURL examples for each endpoint
  - Document security considerations (private keys, runtime restrictions)
  - Link to related specs (PRD.md)
  - Example ACP offering configuration in JSON format
- Platform parameter pattern:
  - Use 'platform' query/body param to switch between Hyperliquid and Polymarket
  - Validate: if (!platform || (platform !== 'hyperliquid' && platform !== 'polymarket'))
  - Parallel if/else blocks for platform-specific logic
  - Return platform in response for client verification
  - Keep response structure similar but allow platform-specific fields
- Error handling in API routes:
  - Wrap in try/catch block at top level
  - Return 500 status for unexpected errors
  - Return 400 status for validation errors
  - Log errors to console: console.error('Context:', error)
  - Return error message: error instanceof Error ? error.message : 'Generic message'
  - Never expose sensitive data in error responses

### 2026-02-09 - Iteration 12
**Discovery**: WebSocket integration for real-time position updates on Hyperliquid and Polymarket
**Files**: lib/hyperliquid-websocket.ts, lib/polymarket-websocket.ts
**Notes**:
- Hyperliquid WebSocket API (@nktkas/hyperliquid SDK):
  - Import pattern: `import { SubscriptionClient, WebSocketTransport } from '@nktkas/hyperliquid'`
  - Setup: `new SubscriptionClient({ transport: new WebSocketTransport({ resubscribe: true }) })`
  - Auto-reconnect: `resubscribe: true` on WebSocketTransport automatically reestablishes subscriptions
  - Subscribe to user fills: `await client.userFills({ user: address }, (data) => { ... })`
  - Subscription callback receives fill data (trade executions) in real-time
  - Returns subscription object (not just an ID)
  - Unsubscribe: `await subscription.unsubscribe()`
  - Store subscription object in Map for later cleanup
- Polymarket real-time data limitations:
  - User positions: NO WebSocket available, must poll via Data API REST endpoint
  - Real-time data client (@polymarket/real-time-data-client): Only for market data
  - RTDS provides: orderbook updates, price changes, market data
  - RTDS does NOT provide: user positions, user fills, user trades
  - Must use polling pattern: `setInterval(() => syncPositions(), 30000)`
  - Default poll interval: 30 seconds (balance between latency and API load)
  - Store NodeJS.Timeout in state: `pollingInterval?: NodeJS.Timeout`
  - Cleanup: `clearInterval(pollingInterval)` on stop
- WebSocket manager singleton pattern:
  - Export instance: `export const wsManager = new Manager()`
  - Private class: `class Manager { ... }` (not exported)
  - Consumers import singleton: `import { wsManager } from './module'`
  - Single WebSocket connection shared across all mirrors
- State management in WebSocket managers:
  - activeMirrors: `Map<address, { traderAddress, followerAddress, followerWallet, isActive }>`
  - subscriptions (Hyperliquid): `Map<address, Subscription>` for unsubscribe calls
  - pollingIntervals (Polymarket): stored in activeMirrors.pollingInterval
  - Helper methods: getActiveMirrors(), isMirroring(address), stopAll()
- Subscription callback pattern:
  - Async callback: `async (data) => { await syncPositions(...); }`
  - Verify mirror is still active: check activeMirrors.get(address)?.isActive
  - Verify allocation is active: `copyAllocations.getAllocationByTrader(platform, address)`
  - Auto-stop if inactive: `if (status !== 'active') await stopMirroring(address)`
  - Error handling: try/catch within callback, log but don't throw
- Dynamic import pattern (Next.js safe):
  - Use different variable name (NOT 'module'): `const rtDataModule = await import(...)`
  - Next.js lint rule: @next/next/no-assign-module-variable forbids `module = ...`
  - Access exports: `rtDataModule.ExportName` or `rtDataModule.default`
  - Try/catch for graceful fallback: `catch (error) { console.log('Falling back...') }`
  - Set initialization flag: `this.isInitialized = true` after successful import
- TypeScript any type handling for SDK types:
  - Create type alias with eslint comment at top of file
  - `// eslint-disable-next-line @typescript-eslint/no-explicit-any`
  - `type Subscription = any;`
  - Use alias instead of inline any throughout code
  - Avoids multiple eslint-disable comments
- Deprecation pattern:
  - Add JSDoc tag: `@deprecated Use newFunction() instead`
  - Keep function implementation intact (backward compatibility)
  - Add helpful comment: `// For new code, use: import { newManager } from './new-module'`
  - Update calling code gradually, don't force breaking changes
- Unused parameters in TypeScript:
  - Prefix with underscore: `_unusedParam: Type`
  - Indicates "intentionally unused" to human readers
  - Satisfies @typescript-eslint/no-unused-vars rule
  - Preserves function signature for compatibility
- WebSocket vs polling decision:
  - Use WebSocket when available for instant updates
  - Fall back to polling when WebSocket unavailable (Polymarket user positions)
  - Poll interval tradeoffs:
    - Shorter interval (10s): lower latency, higher API load
    - Longer interval (60s): lower API load, higher latency
    - 30 seconds: good balance for non-critical updates
  - Consider making poll interval configurable per user

## Iteration Learnings

> Add entries as you discover things. Most recent at top.

### 2026-02-09 - Iteration 11
**Discovery**: Collapsible advanced settings pattern for modal forms
**Files**: components/trader-card.tsx, components/predictor-card.tsx, app/trader/[address]/page.tsx
**Notes**:
- Collapsible settings UI pattern:
  - Add showAdvanced boolean state
  - Toggle button above settings section with conditional text
  - Toggle button text: "▶ Show Advanced Settings" / "▼ Hide Advanced Settings"
  - Use Unicode triangles (▶ ▼) for visual indicator
  - Conditional rendering: {showAdvanced && <div>...</div>}
- Advanced settings section styling:
  - Container: rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800
  - Inner layout: space-y-4 for vertical spacing between inputs
  - Light background (zinc-50) to visually separate from main form
  - Full dark mode support with dark: prefixes
- Settings input pattern:
  - Label: mb-2 block text-sm font-medium
  - Input: full-width with focus states (focus:border-blue-500 focus:ring-2)
  - Helper text: mt-1 text-xs text-zinc-500 below input
  - Helper text content: explain usage + show default value
- Settings validation pattern:
  - Initialize settings as empty object: const settings: { key?: type } = {}
  - Only add setting if value provided and valid
  - Use conditional checks: if (value) { const parsed = parse(value); if (valid) settings.key = parsed }
  - Percentage bounds: min=1, max=100 for position size and stop loss
  - Non-negative integers: min=0 for delay seconds
- Array parsing from comma-separated input:
  - Split: value.split(',')
  - Trim: .map(s => s.trim())
  - Filter empty: .filter(s => s.length > 0)
  - Result: clean array of non-empty strings
- Platform-specific naming:
  - Hyperliquid: "Asset Filters" with placeholder "BTC, ETH, SOL"
  - Polymarket: "Market Filters" with placeholder "politics, crypto, sports"
  - Same underlying field (assetFilters), different labels for user clarity
- Settings defaults:
  - maxPositionSize: 100 (allow full position)
  - delaySeconds: 0 (immediate execution)
  - stopLoss: empty (no auto-stop)
  - assetFilters: empty (copy all assets)
- State reset after action:
  - Reset all settings to defaults after successful allocation
  - Prevents settings from persisting across multiple allocations
  - User must re-enter settings for each new allocation
- Toggle button styling:
  - text-sm text-blue-600 hover:text-blue-700 (no border, text-only)
  - Acts as link-style button, not primary action button
  - Blue color indicates interactivity
- Consistency across entry points:
  - Same settings fields in all three copy modals
  - Same validation logic in all handlers
  - Same UI styling in all locations
  - Ensures predictable UX regardless of entry point

### 2026-02-09 - Iteration 10
**Discovery**: Portfolio dashboard pattern with allocation management
**Files**: app/portfolio/page.tsx
**Notes**:
- Portfolio dashboard page structure:
  - Overview stats cards: 2x2 or 1x4 grid showing key metrics
  - Detailed table: comprehensive view of all items with actions
  - Empty state: centered content with CTAs to relevant actions
  - Info box: highlight beta features or limitations
- Overview stats pattern:
  - Grid layout: `grid gap-6 sm:grid-cols-2 lg:grid-cols-4`
  - Each stat card: label (small text) + value (large bold text)
  - Color coding: green for positive, red for negative values
  - Aggregate calculations: filter + reduce pattern
- Table pattern for management:
  - Responsive wrapper: `overflow-x-auto` for mobile horizontal scroll
  - Header row: `border-b` with light background color
  - Data rows: `hover:bg-zinc-50` for interactivity
  - Column headers: uppercase, small, medium weight, muted color
  - Badges for categories: inline-flex rounded-full with color variants
  - Action buttons: text-only with color-coded hover states
- Status badge color scheme:
  - Active: green (bg-green-100 text-green-800)
  - Paused: yellow (bg-yellow-100 text-yellow-800)
  - Stopped: red (bg-red-100 text-red-800)
  - Platform badges: blue for Hyperliquid, purple for Polymarket
- Allocation management actions:
  - Pause: temporary halt, reversible with Resume
  - Resume: reactivate a paused allocation
  - Stop: permanent halt, cannot be resumed (terminal state)
  - Delete: remove allocation record entirely
- Confirmation dialogs for destructive actions:
  - Use window.confirm() for simple yes/no prompts
  - Only for stop and delete (pause/resume are non-destructive)
  - Clear warning message: "This action cannot be undone"
- State management after actions:
  - Update local state immediately after manager operations
  - Use map() to update specific item: `prev.map(a => a.id === id ? {...a, status: 'paused'} : a)`
  - Use filter() to remove item: `prev.filter(a => a.id !== id)`
  - Provides instant UI feedback without refetching
- Empty state pattern:
  - Centered container with padding
  - Message explaining the empty state
  - Multiple CTA buttons for different paths forward
  - Use grid or flex gap for button spacing
- TODO placeholder pattern:
  - Inline comments: `// TODO: Description`
  - Return placeholder values: 0 for numbers, empty for strings
  - Clearly indicate what needs implementation
  - Helps with incremental development
- Error resilience in data fetching:
  - Per-item try/catch in Promise.all map
  - Log errors but return partial data instead of null
  - Prevents one failed fetch from breaking entire page
  - User sees available data even if some fetches fail
- Type compatibility with union types:
  - API returns string | number for numeric values
  - Use union type in interface: `accountValue?: string | number`
  - Allows flexibility without type assertion
- Link from table cells:
  - Use Link component with blue color and hover:underline
  - font-mono for addresses/identifiers
  - Provides navigation without full button styling

### 2026-02-09 - Iteration 9
**Discovery**: Polymarket CLOB API integration for position mirroring
**Files**: lib/polymarket-mirror.ts
**Notes**:
- Polymarket SDK structure:
  - ClobClient from '@polymarket/clob-client'
  - Constructor: ClobClient(host, chainId, signer, creds)
  - Signer: Wallet or JsonRpcSigner from @ethersproject
  - Chain 137 = Polygon mainnet, 80002 = Polygon Amoy testnet
- Order creation methods:
  - createAndPostOrder() for limit orders (GTC, GTD)
  - createAndPostMarketOrder() for market orders (FOK, FAK)
  - Returns: { success: boolean, orderID: string, errorMsg: string }
- UserMarketOrder structure:
  - tokenID: string (outcome token ID from position.asset)
  - amount: number (BUY = $$ value, SELL = shares)
  - side: Side.BUY | Side.SELL
  - orderType: OrderType.FOK | OrderType.FAK
  - FOK = Fill or Kill (full execution or cancel)
  - FAK = Fill and Kill (partial fills allowed, rest canceled)
- Position mirroring approach:
  - Get predictor's positions via getUserPositions()
  - Calculate position value as % of predictor's account
  - Apply same % to follower's allocation
  - Convert to shares: mirrorSize = mirrorValue / avgPrice
  - Place market order (FOK) for immediate execution
- Position size calculations:
  - Polymarket positions are in "shares" of outcome tokens
  - Each share represents one outcome token
  - Size = Value / AvgPrice to convert USD to shares
  - Minimum size: 0.01 shares (Polymarket minimum)
- Closing positions:
  - Place SELL market order with size in shares
  - Use FOK to ensure immediate execution
- Adjusting positions:
  - Calculate sizeDiff = targetSize - currentSize
  - If negative, SELL the difference
  - If positive, BUY the difference
- Important differences from Hyperliquid:
  - No asset ID mapping needed (use tokenID directly)
  - Market orders use amount (not price + size)
  - BUY amount is in USD value, SELL amount is in shares
  - No leverage or margin (binary outcome tokens)
  - Simple order response: { success, orderID, errorMsg }
- Integration pattern:
  - Use polymarket client singleton for data fetching
  - Create new ClobClient instance per follower (needs wallet)
  - Leverage copyAllocations for settings (same as Hyperliquid)
- TODOs:
  - Position tracking to identify which positions were mirrored
  - Stop loss implementation
  - Polling or WebSocket for real-time position updates
  - Position adjustment logic when predictor changes size
  - Position closing when predictor exits

### 2026-02-09 - Iteration 8
**Discovery**: Hyperliquid Exchange API integration for order placement
**Files**: lib/hyperliquid-mirror.ts
**Notes**:
- Hyperliquid SDK structure:
  - Exchange API: import from '@nktkas/hyperliquid/api/exchange'
  - Available functions: order, modify, cancel, batchModify, etc.
  - Separate from Info API (which we use for data fetching)
- order() function signature pattern:
  - First param (config): { transport, wallet }
  - Second param (params): { orders: [...] }
  - Third param (opts): optional { signal, vaultAddress, expiresAfter }
- Transport setup: `const transport = new HttpTransport({ isTestnet: false })`
- Wallet parameter: Must be PrivateKeyAccount from 'viem/accounts'
  - Import: `import type { PrivateKeyAccount } from 'viem/accounts'`
  - Create from private key: `privateKeyToAccount('0x...')` from viem/accounts
  - NOT a plain hex string or Hex type
- Order parameters use compact field names:
  - a: asset ID (number) - NOT the coin name, needs mapping
  - b: isBuy (boolean) - true for long, false for short
  - p: price (string or number) - limit price
  - s: size (string or number) - position size in base units
  - r: reduceOnly (boolean) - whether order only reduces position
  - t: orderType object - { limit: { tif: 'Gtc' | 'Ioc' | 'Alo' } } or { trigger: {...} }
  - c: cloid (optional) - client order ID
- Order response structure:
  - Type: { status: 'ok', response: { type: 'order', data: { statuses: [...] } } }
  - Each status in array corresponds to an order in the request
  - Status variants:
    - Object: { resting: { oid, cloid } } - order placed, waiting to fill
    - Object: { filled: { totalSz, avgPx, oid, cloid } } - order filled immediately
    - Object: { error: string } - order failed with error message
    - String: "waitingForFill" or "waitingForTrigger" - order pending
- TypeScript narrowing pattern for union types:
  - Check typeof first: `if (typeof status === 'string')`
  - Then use 'in' operator: `if ('resting' in status)`
  - Use type assertions when needed: `(status as { error: string }).error`
- Proportional position sizing calculation:
  - Get trader's position value: size * entryPrice
  - Calculate % of trader's account: positionValue / traderAccountValue
  - Apply to follower's allocation: followerAllocation * positionPercent
  - Enforce max limit: Math.min(calculatedValue, allocation * maxPositionSize%)
- Asset ID mapping challenge:
  - Hyperliquid uses numeric asset IDs (0, 1, 2, etc.)
  - Position data has coin names ("BTC", "ETH", etc.)
  - Need to fetch asset metadata to map names to IDs
  - Left as TODO: implement getAssetId(coinName) function

### 2026-02-09 - Iteration 7
**Discovery**: Copy allocation system with localStorage persistence
**Files**: lib/copy-allocations.ts, app/trader/[address]/page.tsx, components/trader-card.tsx, components/predictor-card.tsx
**Notes**:
- LocalStorage pattern for client-side persistence:
  - Always check `typeof window === 'undefined'` before accessing localStorage (SSR safety)
  - Use try/catch when reading/writing to handle quota errors or disabled storage
  - Store data as JSON string: localStorage.setItem(key, JSON.stringify(data))
  - Parse on read: JSON.parse(localStorage.getItem(key))
- Singleton pattern for managers: export instance instead of class
  - `export const copyAllocations = new CopyAllocationManager()`
  - Simpler imports: `import { copyAllocations } from '@/lib/copy-allocations'`
  - No need for `new` keyword in consuming code
- Modal state management pattern:
  - useState for: showModal (boolean), inputValue (string), successMessage (boolean), isActive (boolean)
  - Success message auto-hide: `setTimeout(() => setSuccess(false), 3000)`
  - Disable button when already active: `disabled={isActive}`
  - Button text changes based on state: `{isActive ? 'Active' : 'Activate'}`
- Duplicate prevention:
  - Throw error if record already exists in create method
  - Catch error in UI: try/catch with alert() or state-based error message
  - Alternative: use upsert pattern (create or update)
- Platform/Status enums for type safety:
  - Use union types: `'hyperliquid' | 'polymarket'` instead of string
  - Status lifecycle: 'active' | 'paused' | 'stopped'
  - TypeScript enforces valid values
- Settings pattern for future enhancement:
  - Make settings an optional parameter object
  - Add new settings without breaking existing code
  - Spread operator: `{ ...baseObject, ...settings }`
- Modal overlay pattern:
  - Fixed overlay: `fixed inset-0 z-50` with semi-transparent bg
  - Centered dialog: `flex items-center justify-center`
  - Click overlay to close: onClick handler on overlay div
  - Prevent dialog close on dialog click: stopPropagation on dialog div

### 2026-02-09 - Iteration 6
**Discovery**: Dynamic routes and trader profile page implementation
**Files**: app/trader/[address]/page.tsx, components/trader-card.tsx
**Notes**:
- Next.js dynamic routes: create folder with [param] naming, access via useParams() hook
- useParams() returns params object in client components ('use client' required)
- Profile page pattern: comprehensive data fetching with multiple API calls in Promise.all
- Modal implementation: fixed overlay (fixed inset-0 z-50) with centered dialog
- Disable button when input invalid: disabled={!copyAmount || parseFloat(copyAmount) <= 0}
- Table pattern for financial data:
  - overflow-x-auto wrapper for responsive horizontal scroll
  - Border styles: border-b on rows, last:border-0 to remove bottom border on last row
  - Color-coded values: conditional className based on positive/negative
  - Font styling: font-mono for addresses, font-semibold for important values
- Date formatting from timestamps:
  - new Date(timestamp).toLocaleDateString() for date
  - new Date(timestamp).toLocaleTimeString() for time
- Type safety: check typeof value before parsing (handles both string and number types)
- Link as button: add text-center class when using flex-1 for proper centering
- Position side display: parse szi (size) to determine Long (positive) vs Short (negative)
- Trade side display: 'B' = Buy (green), 'S' = Sell (red)

### 2026-02-09 - Iteration 5
**Discovery**: Leaderboard and card component patterns for trader discovery
**Files**: app/traders/page.tsx, app/predictors/page.tsx, components/trader-card.tsx, components/predictor-card.tsx
**Notes**:
- Page pattern: 'use client' for async data fetching with useState/useEffect
- State management: separate states for data, loading, and error
- Sample data arrays defined OUTSIDE component to avoid React Hook exhaustive-deps warnings
- Loading state: spinner with `animate-spin rounded-full border-4 border-t-blue-600`
- Error handling: try/catch with Promise.all for parallel fetches, .catch() per promise to avoid failing all
- Type guard pattern: `.filter((t): t is Type => t !== null)` to filter nulls with TypeScript
- Sorting: sort by totalPnl descending for traders, by accuracy then ROI for predictors
- Card components: reusable display components with formatted currency, percentages, addresses
- Currency format: `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`
- Address format: `${addr.slice(0, 6)}...${addr.slice(-4)}` for 0x1234...5678 display
- Color coding: conditional className with green for positive, red for negative PnL/ROI
- Responsive grid: `grid gap-6 sm:grid-cols-2 lg:grid-cols-3` for mobile/tablet/desktop
- Navigation: consistent header with Link components across all pages
- Demo notes: blue info box explaining sample data vs production implementation

### 2026-02-09 - Iteration 4
**Discovery**: Modern wallet connection pattern using wagmi v2
**Files**: lib/wallet-config.ts, app/providers.tsx, components/wallet-connect.tsx
**Notes**:
- wagmi v2 is the 2026 standard for Web3 wallet connection in React (replaces older web3-react)
- Uses viem as Ethereum library instead of ethers.js
- Requires @tanstack/react-query for internal state management
- Config pattern: createConfig() with chains, connectors, and transports
- Support multiple chains in single config: mainnet (Hyperliquid), Polygon (Polymarket)
- Connectors: injected() for browser wallets, walletConnect() for mobile wallets
- WagmiProvider must be 'use client' component in Next.js App Router
- QueryClient should be initialized in useState to prevent re-creation
- Hooks: useAccount (wallet state), useConnect (connect action), useDisconnect (disconnect)
- Address display pattern: slice(0,6) + "..." + slice(-4) for readable format

### 2026-02-09 - Iteration 3
**Discovery**: Polymarket API architecture and client implementation pattern
**Files**: lib/polymarket.ts, package.json
**Notes**:
- Polymarket uses 3 separate API services:
  - CLOB API (clob.polymarket.com): Trading, orderbook, pricing - via SDK
  - Gamma API (gamma-api.polymarket.com): Market discovery, metadata - direct HTTP
  - Data API (data-api.polymarket.com): User positions, history - direct HTTP
- @polymarket/clob-client SDK only covers CLOB API, not Data or Gamma APIs
- Use ClobClient constructor with (baseUrl, chainId) - chainId 137 for Polygon mainnet
- Data API /positions endpoint returns comprehensive position data with PnL metrics
- Position object includes: cashPnl, percentPnl, realizedPnl, currentValue
- Calculate predictor accuracy: (positions with cashPnl > 0) / total positions
- Calculate ROI: (realizedPnl + unrealizedPnl) / totalInvested
- Export singleton pattern: `export const polymarket = new PolymarketClient(137)`

### 2026-02-09 - Iteration 2
**Discovery**: Hyperliquid SDK type extraction and API client pattern
**Files**: lib/hyperliquid.ts, package.json
**Notes**:
- @nktkas/hyperliquid SDK exports InfoClient and HttpTransport, not a single Hyperliquid class
- Use `Awaited<ReturnType<InfoClient['methodName']>>` to extract SDK response types
- API responses wrap positions in `{ type: "oneWay", position: {...} }` structure
- Access position data via `assetPositions.map(ap => ap.position)`
- SDK supports both mainnet and testnet via `isTestnet` option in HttpTransport
- Export singleton instance pattern: `export const hyperliquid = new HyperliquidClient(true)`

### 2026-02-09 - Iteration 1
**Discovery**: Next.js 16.1.6 with App Router, TypeScript, and Tailwind v4 successfully configured
**Files**: package.json, tsconfig.json, app/globals.css, postcss.config.mjs
**Notes**:
- Tailwind v4 uses CSS imports instead of tailwind.config file
- Next.js uses Turbopack by default for faster builds
- Project uses Next.js App Router (app directory)

<!--
### [Date] - Iteration [N]
**Discovery**: [What was learned]
**Files**: [Relevant files]
-->
