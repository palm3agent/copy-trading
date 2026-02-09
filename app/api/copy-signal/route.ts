import { NextRequest, NextResponse } from 'next/server';
import { hyperliquid } from '@/lib/hyperliquid';
import { polymarket } from '@/lib/polymarket';

export const runtime = 'edge';

/**
 * GET /api/copy-signal
 * Get latest position changes for a trader/predictor
 * Returns new positions opened since a given timestamp
 *
 * Query params:
 * - address: Wallet address (required)
 * - platform: 'hyperliquid' | 'polymarket' (required)
 * - since: Unix timestamp in milliseconds (optional, defaults to last 24h)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');
    const platform = searchParams.get('platform');
    const sinceParam = searchParams.get('since');

    // Validation
    if (!address) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameter: address' },
        { status: 400 }
      );
    }

    if (!platform || (platform !== 'hyperliquid' && platform !== 'polymarket')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid platform. Must be "hyperliquid" or "polymarket"'
        },
        { status: 400 }
      );
    }

    // Default to last 24 hours if no timestamp provided
    const since = sinceParam ? parseInt(sinceParam) : Date.now() - 24 * 60 * 60 * 1000;

    // Fetch recent trades/position changes
    if (platform === 'hyperliquid') {
      const fills = await hyperliquid.getUserFills(address);

      // Filter fills since timestamp
      const recentFills = fills.filter(fill => fill.time > since);

      // Group by asset to identify new positions
      const positionChanges = recentFills.reduce((acc, fill) => {
        const asset = fill.coin;
        if (!acc[asset]) {
          acc[asset] = {
            asset,
            side: fill.side === 'B' ? 'buy' : 'sell',
            totalSize: 0,
            avgPrice: 0,
            fills: [],
          };
        }

        const size = parseFloat(fill.sz);
        acc[asset].totalSize += size;
        acc[asset].fills.push({
          timestamp: fill.time,
          size: fill.sz,
          price: fill.px,
          side: fill.side,
          fee: fill.fee,
        });

        return acc;
      }, {} as Record<string, {
        asset: string;
        side: string;
        totalSize: number;
        avgPrice: number;
        fills: Array<{
          timestamp: number;
          size: string;
          price: string;
          side: string;
          fee: string;
        }>;
      }>);

      // Calculate average entry price for each position
      Object.keys(positionChanges).forEach(asset => {
        const change = positionChanges[asset];
        const totalValue = change.fills.reduce((sum, fill) =>
          sum + parseFloat(fill.size) * parseFloat(fill.price), 0
        );
        change.avgPrice = totalValue / change.totalSize;
      });

      return NextResponse.json({
        success: true,
        platform: 'hyperliquid',
        address,
        since,
        signals: Object.values(positionChanges),
      });
    } else {
      // Polymarket
      const positions = await polymarket.getUserPositions(address);

      // For Polymarket, we can't easily determine "new" positions without historical data
      // Return all active positions with their current state
      // TODO: Implement position tracking to identify new positions since timestamp

      return NextResponse.json({
        success: true,
        platform: 'polymarket',
        address,
        since,
        signals: positions.map(p => ({
          market: p.marketId,
          outcome: p.asset,
          size: p.size,
          avgPrice: p.avgPrice,
          currentValue: p.currentValue,
          cashPnl: p.cashPnl,
          realizedPnl: p.realizedPnl,
        })),
        note: 'Polymarket signals show current positions. Historical tracking coming soon.',
      });
    }
  } catch (error) {
    console.error('Error fetching copy signals:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch copy signals'
      },
      { status: 500 }
    );
  }
}
