import { NextRequest, NextResponse } from 'next/server';
import * as hyperliquidMirror from '@/lib/hyperliquid-mirror';
import * as polymarketMirror from '@/lib/polymarket-mirror';
import type { PrivateKeyAccount } from 'viem/accounts';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Wallet = any; // Polymarket wallet type

export const runtime = 'nodejs'; // Needs nodejs for crypto operations

/**
 * POST /api/copy-execute
 * Execute a copy trade to mirror a trader's position
 *
 * Request body:
 * {
 *   "platform": "hyperliquid" | "polymarket",
 *   "traderAddress": "0x...",
 *   "followerAddress": "0x...",
 *   "followerPrivateKey": "0x...", // Private key for executing trades
 *   "asset": "BTC" | "ETH" | market token ID,
 *   "allocationAmount": 1000, // USD amount allocated to this trader
 *   "settings": {
 *     "maxPositionSize": 100, // % of allocation (optional)
 *     "delaySeconds": 0 // Execution delay (optional)
 *   }
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      platform,
      traderAddress,
      followerAddress,
      followerPrivateKey,
      asset,
      allocationAmount,
      settings = {},
    } = body;

    // Validation
    if (!platform || (platform !== 'hyperliquid' && platform !== 'polymarket')) {
      return NextResponse.json(
        { success: false, error: 'Invalid platform. Must be "hyperliquid" or "polymarket"' },
        { status: 400 }
      );
    }

    if (!traderAddress || !followerAddress || !followerPrivateKey || !asset) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: traderAddress, followerAddress, followerPrivateKey, asset'
        },
        { status: 400 }
      );
    }

    if (!allocationAmount || allocationAmount <= 0) {
      return NextResponse.json(
        { success: false, error: 'allocationAmount must be greater than 0' },
        { status: 400 }
      );
    }

    // Execute delay if configured
    if (settings.delaySeconds && settings.delaySeconds > 0) {
      await new Promise(resolve => setTimeout(resolve, settings.delaySeconds * 1000));
    }

    // Execute copy trade based on platform
    if (platform === 'hyperliquid') {
      // Import viem for wallet creation
      const { privateKeyToAccount } = await import('viem/accounts');
      const followerWallet = privateKeyToAccount(followerPrivateKey as `0x${string}`);

      // Create temporary allocation-like object for settings
      const allocation = {
        id: `temp-${Date.now()}`,
        platform: 'hyperliquid' as const,
        traderAddress,
        allocationAmount,
        status: 'active' as const,
        createdAt: Date.now(),
        settings: {
          maxPositionSize: settings.maxPositionSize,
          assetFilters: asset ? [asset] : undefined,
        },
      };

      // Execute mirror position
      const result = await hyperliquidMirror.mirrorPosition(
        traderAddress,
        asset,
        followerWallet as PrivateKeyAccount,
        allocation
      );

      return NextResponse.json({
        success: true,
        platform: 'hyperliquid',
        execution: {
          asset,
          traderAddress,
          followerAddress,
          allocationAmount,
          result,
        },
      });
    } else {
      // Polymarket
      // Import ethers for wallet creation
      const { Wallet: EthersWallet } = await import('ethers');
      const followerWallet = new EthersWallet(followerPrivateKey);

      // Create temporary allocation object
      const allocation = {
        id: `temp-${Date.now()}`,
        platform: 'polymarket' as const,
        traderAddress,
        allocationAmount,
        status: 'active' as const,
        createdAt: Date.now(),
        settings: {
          maxPositionSize: settings.maxPositionSize,
          assetFilters: asset ? [asset] : undefined,
        },
      };

      // Execute mirror position
      const result = await polymarketMirror.mirrorPosition(
        traderAddress,
        asset,
        followerWallet as Wallet,
        allocation
      );

      return NextResponse.json({
        success: true,
        platform: 'polymarket',
        execution: {
          asset,
          traderAddress,
          followerAddress,
          allocationAmount,
          result,
        },
      });
    }
  } catch (error) {
    console.error('Error executing copy trade:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to execute copy trade'
      },
      { status: 500 }
    );
  }
}
