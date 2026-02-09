# Copy Trading Platform

A full-stack web application for automated copy trading on Hyperliquid (perpetuals) and Polymarket (prediction markets). Follow top traders, automatically mirror their positions, and track performance with real-time updates.

## Features

### Core Functionality
- 🔄 **Automated Position Mirroring** - Copy trades from top performers in real-time
- 📊 **Multi-Platform Support** - Trade on Hyperliquid (perps) and Polymarket (predictions)
- 🎯 **Trader/Predictor Discovery** - Browse leaderboards ranked by PnL, win rate, accuracy
- 📈 **Portfolio Dashboard** - Track all your copy allocations and performance
- ⚙️ **Advanced Settings** - Customize max position size, stop loss, asset filters, execution delay
- 🔔 **Notification System** - Get alerts via in-app, email, and Telegram

### Platform-Specific Features

#### Hyperliquid
- Real-time WebSocket position updates
- Perpetuals trading with leverage
- Position mirroring with proportional sizing
- Comprehensive trader metrics (PnL, win rate, account value)

#### Polymarket
- Prediction market copy trading
- Outcome token mirroring
- Predictor metrics (accuracy, ROI, portfolio value)
- Market-based filtering

### Advanced Features
- 💰 **Performance Fees** - High water mark fee calculation system
- 💳 **Subscription Tiers** - Free, Pro ($29/mo), Elite ($99/mo) with copy slot limits
- 🤖 **ACP API** - Programmatic access for AI agents and external integrations
- 🔐 **Wallet Integration** - MetaMask, WalletConnect, Coinbase Wallet support
- 📱 **Responsive Design** - Full mobile support with Tailwind CSS

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Framework | Next.js | 16.1.6 |
| Language | TypeScript | ^5 |
| UI | React | 19.2.3 |
| Styling | Tailwind CSS | ^4 |
| Wallet | wagmi | ^2 |
| Ethereum | viem | ^2 |
| State | @tanstack/react-query | latest |
| Hyperliquid SDK | @nktkas/hyperliquid | 0.31.0 |
| Polymarket SDK | @polymarket/clob-client | 5.2.1 |

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MetaMask or compatible Web3 wallet
- (Optional) Hyperliquid account for perps trading
- (Optional) Polymarket account for prediction markets

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd copy-trading
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables (optional):
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_TELEGRAM_WEBHOOK=https://your-telegram-webhook.com
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quick Start Guide

1. **Connect Your Wallet**
   - Click "Connect Wallet" in the top navigation
   - Select your wallet provider (MetaMask, WalletConnect, etc.)
   - Approve the connection

2. **Browse Traders/Predictors**
   - Navigate to "Traders" (Hyperliquid) or "Predictors" (Polymarket)
   - Browse leaderboards sorted by performance metrics
   - Click "View Profile" to see detailed stats and positions

3. **Start Copying**
   - On a trader/predictor profile, click "Copy This Trader"
   - Enter your allocation amount (USD)
   - (Optional) Configure advanced settings:
     - Max position size (% of allocation)
     - Stop loss override (%)
     - Asset/market filters
     - Execution delay (seconds)
   - Click "Confirm" to start copying

4. **Manage Allocations**
   - Go to "Portfolio" to see all your copy allocations
   - Pause/Resume allocations as needed
   - Stop allocations permanently
   - Track unrealized P&L per allocation

5. **Monitor Performance**
   - View "Performance Fees" to see fee calculations
   - Check "Notifications" for copy trading alerts
   - Manage subscription tier in "Settings"

## Project Structure

```
copy-trading/
├── app/                          # Next.js app directory (routes)
│   ├── api/                      # API routes for ACP integration
│   │   ├── trader-stats/         # GET trader/predictor stats
│   │   ├── copy-signal/          # GET position change signals
│   │   ├── copy-execute/         # POST execute copy trade
│   │   └── README.md             # API documentation
│   ├── traders/                  # Hyperliquid trader leaderboard
│   ├── predictors/               # Polymarket predictor leaderboard
│   ├── trader/[address]/         # Individual trader profile
│   ├── compare/                  # Side-by-side trader comparison
│   ├── portfolio/                # User portfolio dashboard
│   ├── notifications/            # Notification center
│   ├── fees/                     # Performance fees dashboard
│   ├── settings/                 # Subscription and settings
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Homepage
│   └── providers.tsx             # Wagmi and React Query providers
├── components/                   # React components
│   ├── wallet-connect.tsx        # Wallet connection UI
│   ├── trader-card.tsx           # Trader leaderboard card
│   ├── predictor-card.tsx        # Predictor leaderboard card
│   ├── subscription-badge.tsx    # Subscription tier badge
│   ├── notification-badge.tsx    # Notification unread badge
│   └── performance-fees-card.tsx # Fee calculation card
├── lib/                          # Shared libraries and clients
│   ├── hyperliquid.ts            # Hyperliquid API client
│   ├── polymarket.ts             # Polymarket API client
│   ├── hyperliquid-mirror.ts     # Hyperliquid position mirroring
│   ├── polymarket-mirror.ts      # Polymarket position mirroring
│   ├── hyperliquid-websocket.ts  # Real-time WebSocket for Hyperliquid
│   ├── polymarket-websocket.ts   # Polling service for Polymarket
│   ├── copy-allocations.ts       # Copy allocation manager
│   ├── subscription.ts           # Subscription tier manager
│   ├── performance-fees.ts       # Fee calculation with high water mark
│   ├── notifications.ts          # Multi-channel notification system
│   └── wallet-config.ts          # Wagmi wallet configuration
├── specs/                        # Project specifications
│   ├── readme.md                 # Feature lookup table
│   └── IMPLEMENTATION_PLAN.md    # Development roadmap
├── public/                       # Static assets
├── package.json                  # Dependencies and scripts
├── tsconfig.json                 # TypeScript configuration
├── next.config.ts                # Next.js configuration
├── eslint.config.mjs             # ESLint configuration
└── README.md                     # This file
```

## Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Telegram Webhook (optional - for notifications)
NEXT_PUBLIC_TELEGRAM_WEBHOOK=https://your-telegram-webhook.com

# Add other environment variables as needed
```

### Wallet Configuration

The app is configured for:
- **Ethereum Mainnet** (for Hyperliquid)
- **Polygon** (for Polymarket)

Supported wallet connectors:
- MetaMask (injected)
- Coinbase Wallet (injected)
- WalletConnect (QR code)

### Subscription Tiers

| Tier | Price | Copy Slots | Features |
|------|-------|------------|----------|
| Free | $0 | 1 | View leaderboards, basic tracking |
| Pro | $29/mo | 10 | Alerts, analytics, notifications |
| Elite | $99/mo | Unlimited | API access, priority execution |

Payment methods:
- Credit card via Stripe
- USDC on Base (lower fees)

Note: MVP uses simulated payments. Production requires Stripe and blockchain integration.

### Performance Fees

The platform uses a **high water mark** fee calculation:
- Default fee: **15% of realized profits**
- Fees only charged on NEW profits above previous peak
- Prevents double-charging on the same profits
- Fee tracking per allocation

Example:
- Trade 1: +$1000 profit → Fee = $150, HWM = $1000
- Trade 2: -$300 loss (total $700) → No fee, HWM stays $1000
- Trade 3: +$500 profit (total $1200) → Fee = ($1200 - $1000) * 15% = $30, HWM = $1200

## Usage

### Web UI

Navigate through the app using the main navigation:
- **Traders** - Browse Hyperliquid traders
- **Predictors** - Browse Polymarket predictors
- **Compare** - Side-by-side performance comparison
- **Portfolio** - Manage your copy allocations
- **Fees** - View and manage performance fees
- **Subscription** - Upgrade/manage subscription tier
- **Notifications** - View alerts and configure channels

### API Access

For programmatic access, see the [API Documentation](./app/api/README.md).

Quick example:
```bash
# Get trader stats
curl "https://your-domain.com/api/trader-stats?address=0x...&platform=hyperliquid"

# Get copy signals
curl "https://your-domain.com/api/copy-signal?address=0x...&platform=hyperliquid&since=1234567890"

# Execute copy trade
curl -X POST https://your-domain.com/api/copy-execute \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "hyperliquid",
    "traderAddress": "0x...",
    "followerAddress": "0x...",
    "followerPrivateKey": "0x...",
    "asset": "ETH",
    "allocationAmount": 1000
  }'
```

### LocalStorage Data

The app stores data in browser localStorage:
- `copy_allocations` - Your copy trading allocations
- `subscription` - Your subscription tier and status
- `notification_settings` - Notification preferences
- `notifications` - In-app notification history (max 50)
- `performance_tracking` - Performance fee calculations

To reset: Open browser console and run `localStorage.clear()`.

## Development

### Available Scripts

```bash
# Development server (http://localhost:3000)
npm run dev

# Production build
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

### Code Patterns

- **Client Components**: Use `'use client'` for interactive components
- **API Routes**: Place in `app/api/*/route.ts`
- **Singleton Pattern**: Export instances for managers (e.g., `export const copyAllocations = new Manager()`)
- **Type Safety**: Use TypeScript strictly, extract SDK types with `Awaited<ReturnType<>>`

### Adding New Features

1. Read `specs/readme.md` to understand existing features
2. Add feature to lookup table with keywords
3. Create spec file if needed
4. Implement following existing patterns in `AGENTS.md`
5. Update `specs/readme.md` with new feature
6. Run `npm run build` and `npm run lint` to verify

### Testing

Currently using manual testing. To test:

1. **Wallet Connection**
   - Connect MetaMask to localhost:3000
   - Verify address displays correctly

2. **Trader Discovery**
   - Check leaderboards load with sample data
   - Verify sorting by metrics

3. **Copy Allocation**
   - Create allocation with test amount
   - Check localStorage persistence
   - Verify subscription limits

4. **Portfolio Dashboard**
   - View allocations in portfolio
   - Test pause/resume/stop/delete actions
   - Verify state updates

5. **Notifications**
   - Create allocation to trigger notification
   - Check unread badge
   - Verify notification appears in list

## Deployment

**📘 See [DEPLOYMENT.md](./DEPLOYMENT.md) for comprehensive deployment guide**

### Quick Deploy to Vercel

1. Push code to GitHub

2. Import project in Vercel:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your repository
   - Configure project:
     - Framework Preset: Next.js
     - Root Directory: `./`
     - Build Command: `npm run build`
     - Output Directory: `.next`

3. Add environment variables in Vercel dashboard (optional):
   ```
   NEXT_PUBLIC_TELEGRAM_WEBHOOK=https://...
   ```

4. Deploy!

The app will be available at `https://your-project.vercel.app`.

### Environment-Specific Configuration

For production deployment:
- Set up Stripe API keys for real payments
- Configure SMTP/SendGrid for email notifications
- Set up Telegram bot webhook for notifications
- Consider using a database (PostgreSQL, MongoDB) instead of localStorage
- Implement authentication and user accounts
- Add rate limiting to API endpoints
- Set up monitoring and error tracking

## Architecture

### Data Flow

```
User → Wallet → Copy Allocation → Position Mirroring → Exchange API
                       ↓
                 Performance Tracking → Fees Calculation
                       ↓
                  Notifications → Multi-channel Delivery
```

### Real-time Updates

- **Hyperliquid**: WebSocket subscription to user fills
- **Polymarket**: 30-second polling (no user position WebSocket available)

### Position Mirroring

1. Fetch trader's positions via API
2. Calculate position as % of trader's account value
3. Apply same % to follower's allocation amount
4. Enforce max position size limit
5. Apply asset/market filters
6. Execute with optional delay
7. Place order via exchange API (Hyperliquid SDK or Polymarket CLOB)

### Fee Calculation

1. Track realized P&L per allocation
2. Compare to high water mark (previous peak)
3. Calculate fee on NEW profit only: `(currentRealized - HWM) * 15%`
4. Update high water mark to new peak
5. Add fee to unpaid balance
6. Mark fees paid when user pays

## Security Notes

- **Private Keys**: Never commit private keys. API execution endpoint is for trusted environments only.
- **LocalStorage**: Data stored in browser only (not synced to server in MVP)
- **API Security**: No authentication in MVP. Production should add auth, rate limiting, input validation.
- **Smart Contract Risk**: Hyperliquid and Polymarket are external platforms. DYOR before trading.

## Troubleshooting

### Wallet Won't Connect
- Ensure MetaMask is installed and unlocked
- Check that you're on the correct network (Ethereum or Polygon)
- Try refreshing the page

### Build Errors
- Run `npm install` to ensure dependencies are up to date
- Delete `.next` folder and `node_modules`, then reinstall: `rm -rf .next node_modules && npm install`
- Check Node.js version (requires 18+)

### Allocation Not Creating
- Check subscription tier limits (Free = 1 slot)
- Verify allocation amount > 0
- Check browser console for errors

### Notifications Not Appearing
- Check notification settings are enabled
- Verify channels are selected (in-app, email, telegram)
- Check event types are enabled
- Look in browser console for errors

## Contributing

This is an MVP project. Contributions welcome:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

[Add license here]

## Disclaimer

This software is for educational purposes. Trading involves risk. Only trade with money you can afford to lose. Always do your own research (DYOR) before trading.

## Support

For issues or questions:
- Check the [API Documentation](./app/api/README.md)
- Review the [specs/readme.md](./specs/readme.md) for feature details
- Open an issue on GitHub

---

Built with Next.js, TypeScript, and Tailwind CSS.
