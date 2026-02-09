/**
 * Hyperliquid Position Mirroring Service
 *
 * Handles real-time position mirroring for copy trading on Hyperliquid.
 * Monitors trader positions and executes proportional trades in follower accounts.
 */

import { order } from '@nktkas/hyperliquid/api/exchange';
import { HttpTransport } from '@nktkas/hyperliquid';
import { hyperliquid, type Position } from './hyperliquid';
import { copyAllocations, type CopyAllocation } from './copy-allocations';
import type { PrivateKeyAccount } from 'viem/accounts';

export interface MirrorPosition {
  asset: string;
  side: 'long' | 'short';
  size: number;
  entryPrice: string;
  leverage: number;
}

export interface MirrorResult {
  success: boolean;
  orderId?: string;
  error?: string;
  mirroredSize?: number;
}

/**
 * Calculate the size to mirror based on trader's position and user's allocation
 */
function calculateMirrorSize(
  traderPosition: Position,
  traderAccountValue: number,
  userAllocation: number,
  maxPositionSize?: number
): number {
  // Get trader's position size (absolute value)
  const traderSize = Math.abs(parseFloat(traderPosition.szi));

  // Get trader's position value
  const positionValue = traderSize * parseFloat(traderPosition.entryPx || '0');

  // Calculate position as % of trader's account
  const positionPercent = traderAccountValue > 0 ? positionValue / traderAccountValue : 0;

  // Calculate proportional size for user
  let mirrorValue = userAllocation * positionPercent;

  // Apply max position size limit if set
  if (maxPositionSize) {
    const maxValue = userAllocation * (maxPositionSize / 100);
    mirrorValue = Math.min(mirrorValue, maxValue);
  }

  // Convert value to size (assuming entry at current market price)
  const entryPrice = parseFloat(traderPosition.entryPx || '0');
  const mirrorSize = entryPrice > 0 ? mirrorValue / entryPrice : 0;

  return mirrorSize;
}

/**
 * Mirror a single position from trader to follower
 */
export async function mirrorPosition(
  traderAddress: string,
  traderPosition: Position,
  followerWallet: PrivateKeyAccount,
  allocation: CopyAllocation
): Promise<MirrorResult> {
  try {
    // Get trader's account value to calculate proportions
    const traderAccountValue = parseFloat(await hyperliquid.getAccountValue(traderAddress));

    // Calculate the size to mirror
    const mirrorSize = calculateMirrorSize(
      traderPosition,
      traderAccountValue,
      allocation.allocationAmount,
      allocation.maxPositionSize
    );

    // Don't place order if size is too small
    if (mirrorSize < 0.001) {
      return {
        success: false,
        error: 'Position size too small to mirror'
      };
    }

    // Determine if position is long or short
    const isLong = parseFloat(traderPosition.szi) > 0;

    // Apply delay if configured
    if (allocation.delaySeconds && allocation.delaySeconds > 0) {
      await new Promise(resolve => setTimeout(resolve, allocation.delaySeconds! * 1000));
    }

    // Check asset filters if configured
    if (allocation.assetFilters && allocation.assetFilters.length > 0) {
      if (!allocation.assetFilters.includes(traderPosition.coin)) {
        return {
          success: false,
          error: `Asset ${traderPosition.coin} filtered out by user settings`
        };
      }
    }

    // Create transport for exchange API
    const transport = new HttpTransport({ isTestnet: false });

    // Get asset index (coin name to asset ID mapping)
    // For now, assuming coin name is the asset ID (this may need to be fetched from API)
    const assetId = 0; // TODO: Map coin name to asset ID properly

    // Prepare order parameters using the compact API format
    const orderParams = {
      orders: [
        {
          a: assetId, // asset ID
          b: isLong, // is buy (long)?
          p: parseFloat(traderPosition.entryPx || '0'), // price
          s: mirrorSize.toString(), // size
          r: false, // reduce only
          t: { limit: { tif: 'Gtc' as const } } as const, // order type
        },
      ],
    };

    // Place order
    const result = await order(
      { transport, wallet: followerWallet },
      orderParams
    );

    // Check if order was successful
    const status = result.response.data.statuses[0];

    // Handle different status types
    if (typeof status === 'string') {
      // "waitingForFill" or "waitingForTrigger" - not an error but not immediately successful
      return {
        success: false,
        error: `Order status: ${status}`
      };
    }

    if ('resting' in status) {
      return {
        success: true,
        orderId: status.resting.oid.toString(),
        mirroredSize: mirrorSize,
      };
    }

    if ('filled' in status) {
      return {
        success: true,
        orderId: status.filled.oid.toString(),
        mirroredSize: mirrorSize,
      };
    }

    if ('error' in status) {
      return {
        success: false,
        error: (status as { error: string }).error
      };
    }

    return {
      success: false,
      error: 'Unknown order status'
    };
  } catch (error) {
    console.error('Error mirroring position:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Compare current positions with trader positions and sync
 */
export async function syncPositions(
  traderAddress: string,
  followerAddress: string,
  followerWallet: PrivateKeyAccount,
  allocation: CopyAllocation
): Promise<MirrorResult[]> {
  try {
    // Get trader's current positions
    const traderPositions = await hyperliquid.getUserPositions(traderAddress);

    // Get follower's current positions
    const followerPositions = await hyperliquid.getUserPositions(followerAddress);

    const results: MirrorResult[] = [];

    // For each trader position, check if we need to open/adjust
    for (const traderPos of traderPositions) {
      const followerPos = followerPositions.find(p => p.coin === traderPos.coin);

      // If follower doesn't have this position, open it
      if (!followerPos) {
        const result = await mirrorPosition(
          traderAddress,
          traderPos,
          followerWallet,
          allocation
        );
        results.push(result);
      }
      // TODO: Handle position adjustments if size differs significantly
    }

    // TODO: Handle closing positions that trader no longer has

    return results;
  } catch (error) {
    console.error('Error syncing positions:', error);
    return [{
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }];
  }
}

/**
 * Start monitoring and mirroring a trader's positions
 * This function is now deprecated in favor of using HyperliquidWebSocketManager directly
 *
 * @deprecated Use hyperliquidWebSocket.startMirroring() instead for real-time mirroring
 */
export async function startMirroring(
  traderAddress: string,
  followerAddress: string,
  followerWallet: PrivateKeyAccount
): Promise<void> {
  // Get user's allocation for this trader
  const allocation = copyAllocations.getAllocationByTrader('hyperliquid', traderAddress);

  if (!allocation || allocation.status !== 'active') {
    throw new Error('No active allocation found for this trader');
  }

  // Check stop loss if configured
  if (allocation.stopLossOverride) {
    // TODO: Implement stop loss monitoring
    // Get current PnL and stop if loss exceeds threshold
  }

  // Perform initial sync
  console.log(`Starting to mirror ${traderAddress}...`);
  const results = await syncPositions(
    traderAddress,
    followerAddress,
    followerWallet,
    allocation
  );

  console.log(`Mirror results:`, results);

  // For real-time WebSocket mirroring, use:
  // import { hyperliquidWebSocket } from './hyperliquid-websocket';
  // await hyperliquidWebSocket.startMirroring(traderAddress, followerAddress, followerWallet);
}

/**
 * Stop mirroring a trader (close all mirrored positions)
 */
export async function stopMirroring(
  traderAddress: string,
  _followerAddress: string,
  _followerWallet: PrivateKeyAccount
): Promise<MirrorResult[]> {
  // Get allocation to identify which positions are mirrored
  const allocation = copyAllocations.getAllocationByTrader('hyperliquid', traderAddress);

  if (!allocation) {
    throw new Error('No allocation found for this trader');
  }

  // Update allocation status to stopped
  copyAllocations.stopAllocation(allocation.id);

  // TODO: Close all mirrored positions
  // This would need to track which positions were opened by mirroring
  // For now, return empty results

  return [];
}
