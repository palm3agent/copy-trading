import { NextRequest, NextResponse } from 'next/server';
import { hyperliquid } from '@/lib/hyperliquid';
import { polymarket } from '@/lib/polymarket';

export const runtime = 'edge';

/**
 * GET /api/trader-stats
 * Get comprehensive stats for a trader/predictor
 *
 * Query params:
 * - address: Wallet address (required)
 * - platform: 'hyperliquid' | 'polymarket' (required)
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');
    const platform = searchParams.get('platform');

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

    // Fetch stats based on platform
    if (platform === 'hyperliquid') {
      const [metrics, accountValue, positions] = await Promise.all([
        hyperliquid.calculateTraderMetrics(address),
        hyperliquid.getAccountValue(address),
        hyperliquid.getUserPositions(address),
      ]);

      return NextResponse.json({
        success: true,
        platform: 'hyperliquid',
        address,
        stats: {
          accountValue: accountValue.toString(),
          totalPnl: metrics.totalPnl,
          closedPnl: metrics.closedPnl,
          unrealizedPnl: metrics.unrealizedPnl,
          winRate: metrics.winRate,
          totalTrades: metrics.totalTrades,
          activePositions: positions.length,
          avgLeverage: positions.length > 0
            ? (positions.reduce((sum, p) => {
                const lev = typeof p.leverage.value === 'string'
                  ? parseFloat(p.leverage.value)
                  : p.leverage.value;
                return sum + lev;
              }, 0) / positions.length).toFixed(2)
            : '0',
        },
        positions: positions.map(p => ({
          asset: p.coin,
          side: parseFloat(p.szi) > 0 ? 'long' : 'short',
          size: Math.abs(parseFloat(p.szi)),
          entryPrice: p.entryPx,
          unrealizedPnl: p.unrealizedPnl,
          leverage: typeof p.leverage.value === 'string'
            ? p.leverage.value
            : p.leverage.value.toString(),
          positionValue: p.positionValue,
        })),
      });
    } else {
      // Polymarket
      const [metrics, accountValue, positions] = await Promise.all([
        polymarket.calculatePredictorMetrics(address),
        polymarket.getAccountValue(address),
        polymarket.getUserPositions(address),
      ]);

      return NextResponse.json({
        success: true,
        platform: 'polymarket',
        address,
        stats: {
          portfolioValue: accountValue.toString(),
          totalPnl: metrics.totalPnl,
          realizedPnl: metrics.realizedPnl,
          unrealizedPnl: metrics.unrealizedPnl,
          accuracy: metrics.accuracy,
          roi: metrics.totalRoi,
          totalPositions: metrics.totalPositions,
          activePositions: positions.length,
        },
        positions: positions.map(p => ({
          market: p.marketId,
          outcome: p.asset,
          size: p.size,
          avgPrice: p.avgPrice,
          currentValue: p.currentValue,
          cashPnl: p.cashPnl,
          realizedPnl: p.realizedPnl,
        })),
      });
    }
  } catch (error) {
    console.error('Error fetching trader stats:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch trader stats'
      },
      { status: 500 }
    );
  }
}
