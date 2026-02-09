# Copy Trading Platform API

ACP-compatible API endpoints for programmatic copy trading on Hyperliquid and Polymarket.

## Base URL

```
https://your-domain.com/api
```

## Endpoints

### 1. Get Trader Stats

```http
GET /api/trader-stats?address=0x...&platform=hyperliquid
```

Get comprehensive statistics for a trader or predictor.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `address` | string | Yes | Wallet address (0x...) |
| `platform` | string | Yes | Platform: "hyperliquid" or "polymarket" |

**Response (Hyperliquid):**

```json
{
  "success": true,
  "platform": "hyperliquid",
  "address": "0x...",
  "stats": {
    "accountValue": "12345.67",
    "totalPnl": "2345.67",
    "closedPnl": "1500.00",
    "unrealizedPnl": "845.67",
    "winRate": 65.5,
    "totalTrades": 150,
    "activePositions": 5,
    "avgLeverage": "8.5"
  },
  "positions": [
    {
      "asset": "ETH",
      "side": "long",
      "size": 1.5,
      "entryPrice": "2050.00",
      "unrealizedPnl": "75.50",
      "leverage": "10.0",
      "positionValue": "3075.00"
    }
  ]
}
```

**Response (Polymarket):**

```json
{
  "success": true,
  "platform": "polymarket",
  "address": "0x...",
  "stats": {
    "portfolioValue": "5000.00",
    "totalPnl": "500.00",
    "realizedPnl": "300.00",
    "unrealizedPnl": "200.00",
    "accuracy": 72.5,
    "roi": 15.3,
    "totalPositions": 40,
    "activePositions": 8
  },
  "positions": [
    {
      "market": "will-trump-win-2024",
      "outcome": "YES",
      "size": "100.50",
      "avgPrice": "0.65",
      "currentValue": "70.35",
      "unrealizedPnl": "5.00",
      "realizedPnl": "0.00"
    }
  ]
}
```

**Status Codes:**
- `200` - Success
- `400` - Invalid parameters
- `500` - Server error

---

### 2. Get Copy Signals

```http
GET /api/copy-signal?address=0x...&platform=hyperliquid&since=1234567890
```

Get recent position changes for a trader to detect copy opportunities.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `address` | string | Yes | Wallet address (0x...) |
| `platform` | string | Yes | Platform: "hyperliquid" or "polymarket" |
| `since` | number | No | Unix timestamp (ms). Defaults to last 24h |

**Response (Hyperliquid):**

```json
{
  "success": true,
  "platform": "hyperliquid",
  "address": "0x...",
  "since": 1234567890,
  "signals": [
    {
      "asset": "BTC",
      "side": "buy",
      "totalSize": 0.5,
      "avgPrice": 45000.00,
      "fills": [
        {
          "timestamp": 1234567900,
          "size": "0.5",
          "price": "45000.00",
          "side": "B",
          "fee": "2.25"
        }
      ]
    }
  ]
}
```

**Response (Polymarket):**

```json
{
  "success": true,
  "platform": "polymarket",
  "address": "0x...",
  "since": 1234567890,
  "signals": [
    {
      "market": "will-btc-hit-100k",
      "outcome": "YES",
      "size": "200.00",
      "avgPrice": "0.42",
      "currentValue": "84.00",
      "unrealizedPnl": "0.00"
    }
  ],
  "note": "Polymarket signals show current positions. Historical tracking coming soon."
}
```

**Status Codes:**
- `200` - Success
- `400` - Invalid parameters
- `500` - Server error

---

### 3. Execute Copy Trade

```http
POST /api/copy-execute
```

Execute a copy trade to mirror a trader's position.

**Request Body:**

```json
{
  "platform": "hyperliquid",
  "traderAddress": "0x...",
  "followerAddress": "0x...",
  "followerPrivateKey": "0x...",
  "asset": "ETH",
  "allocationAmount": 1000,
  "settings": {
    "maxPositionSize": 100,
    "delaySeconds": 0
  }
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `platform` | string | Yes | "hyperliquid" or "polymarket" |
| `traderAddress` | string | Yes | Trader's wallet address |
| `followerAddress` | string | Yes | Your wallet address |
| `followerPrivateKey` | string | Yes | Your private key for signing |
| `asset` | string | Yes | Asset to copy (e.g., "BTC", "ETH") |
| `allocationAmount` | number | Yes | USD amount allocated (> 0) |
| `settings.maxPositionSize` | number | No | Max position as % of allocation |
| `settings.delaySeconds` | number | No | Delay before execution (seconds) |

**Response:**

```json
{
  "success": true,
  "platform": "hyperliquid",
  "execution": {
    "asset": "ETH",
    "traderAddress": "0x...",
    "followerAddress": "0x...",
    "allocationAmount": 1000,
    "result": {
      "status": "ok",
      "orderId": "...",
      "size": "0.5",
      "price": "2050.00"
    }
  }
}
```

**Status Codes:**
- `200` - Success
- `400` - Invalid request parameters
- `500` - Server error

---

## Error Handling

All endpoints return errors in the following format:

```json
{
  "success": false,
  "error": "Error message describing what went wrong"
}
```

---

## Rate Limiting

Currently no rate limiting is enforced. Use responsibly.

---

## ACP Integration

These endpoints are designed to be called by AI agents via ACP (Agent Communication Protocol).

### Example ACP Offering Configuration

```json
{
  "name": "copy_trading_signals",
  "description": "Copy trading signals and execution for Hyperliquid and Polymarket",
  "endpoints": {
    "trader_stats": "GET /api/trader-stats",
    "copy_signal": "GET /api/copy-signal",
    "copy_execute": "POST /api/copy-execute"
  },
  "pricing": {
    "per_call": 0.0001,
    "currency": "USDC"
  },
  "capabilities": [
    "Real-time trader statistics",
    "Position change signals",
    "Automated copy execution",
    "Multi-platform support (Hyperliquid, Polymarket)"
  ]
}
```

---

## Security Notes

- **Private Keys**: The `/api/copy-execute` endpoint requires private keys for trade execution. Only use this in secure, trusted environments.
- **Edge Runtime**: `/trader-stats` and `/copy-signal` use Edge Runtime for fast, globally distributed responses.
- **Node Runtime**: `/copy-execute` requires Node.js runtime for cryptographic operations.

---

## Examples

### Get Hyperliquid Trader Stats

```bash
curl "https://your-domain.com/api/trader-stats?address=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0&platform=hyperliquid"
```

### Get Polymarket Predictor Stats

```bash
curl "https://your-domain.com/api/trader-stats?address=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0&platform=polymarket"
```

### Get Recent Copy Signals

```bash
curl "https://your-domain.com/api/copy-signal?address=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0&platform=hyperliquid&since=1707500000000"
```

### Execute a Copy Trade

```bash
curl -X POST https://your-domain.com/api/copy-execute \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "hyperliquid",
    "traderAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0",
    "followerAddress": "0xYourAddress",
    "followerPrivateKey": "0xYourPrivateKey",
    "asset": "ETH",
    "allocationAmount": 1000,
    "settings": {
      "maxPositionSize": 50,
      "delaySeconds": 5
    }
  }'
```

---

## Integration with Copy Trading Platform

These API endpoints complement the web UI and can be used by:
- AI agents via ACP protocol
- External trading bots
- Custom automation scripts
- Integration partners

For the web UI copy trading functionality, use the standard UI flow. These APIs are designed for programmatic access.
