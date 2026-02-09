/**
 * Polymarket Position Mirroring Service
 *
 * Handles position mirroring for copy trading on Polymarket prediction markets.
 * Monitors predictor positions and executes proportional trades in follower accounts.
 */

import { ClobClient, Side, OrderType } from '@polymarket/clob-client';
import type { Wallet } from '@ethersproject/wallet';
import type { JsonRpcSigner } from '@ethersproject/providers';
import { polymarket, type UserPosition } from './polymarket';
import { copyAllocations, type CopyAllocation } from './copy-allocations';

export interface MirrorPosition {
  tokenId: string;
  marketId: string;
  outcome: string;
  side: 'BUY' | 'SELL';
  size: number;
  avgPrice: number;
}

export interface MirrorResult {
  success: boolean;
  orderId?: string;
  error?: string;
  mirroredSize?: number;
}

/**
 * Calculate the size to mirror based on predictor's position and user's allocation
 */
function calculateMirrorSize(
  predictorPosition: UserPosition,
  predictorAccountValue: number,
  userAllocation: number,
  maxPositionSize?: number
): number {
  // Get predictor's position value
  const positionValue = predictorPosition.currentValue;

  // Calculate position as % of predictor's account
  const positionPercent = predictorAccountValue > 0 ? positionValue / predictorAccountValue : 0;

  // Calculate proportional value for user
  let mirrorValue = userAllocation * positionPercent;

  // Apply max position size limit if set
  if (maxPositionSize) {
    const maxValue = userAllocation * (maxPositionSize / 100);
    mirrorValue = Math.min(mirrorValue, maxValue);
  }

  // Convert value to size (in shares)
  // For Polymarket, size is in shares of outcome tokens
  // size = value / avgPrice
  const avgPrice = predictorPosition.avgPrice;
  const mirrorSize = avgPrice > 0 ? mirrorValue / avgPrice : 0;

  return mirrorSize;
}

/**
 * Mirror a single position from predictor to follower
 */
export async function mirrorPosition(
  predictorAddress: string,
  predictorPosition: UserPosition,
  followerClient: ClobClient,
  allocation: CopyAllocation
): Promise<MirrorResult> {
  try {
    // Get predictor's account value to calculate proportions
    const predictorAccountValue = await polymarket.getAccountValue(predictorAddress);

    // Calculate the size to mirror
    const mirrorSize = calculateMirrorSize(
      predictorPosition,
      predictorAccountValue,
      allocation.allocationAmount,
      allocation.maxPositionSize
    );

    // Don't place order if size is too small
    if (mirrorSize < 0.01) {
      return {
        success: false,
        error: 'Position size too small to mirror (minimum 0.01 shares)'
      };
    }

    // Apply delay if configured
    if (allocation.delaySeconds && allocation.delaySeconds > 0) {
      await new Promise(resolve => setTimeout(resolve, allocation.delaySeconds! * 1000));
    }

    // Check asset filters if configured
    if (allocation.assetFilters && allocation.assetFilters.length > 0) {
      if (!allocation.assetFilters.includes(predictorPosition.marketId)) {
        return {
          success: false,
          error: `Market ${predictorPosition.marketId} filtered out by user settings`
        };
      }
    }

    // Get current market price for the token (for reference, not used in market orders)
    // const currentPrice = await polymarket.getPrice(predictorPosition.asset, 'BUY');

    // Create and post market order
    // Use market order (FOK) to ensure immediate execution
    const result = await followerClient.createAndPostMarketOrder(
      {
        tokenID: predictorPosition.asset,
        amount: mirrorSize, // For BUY orders, amount is in $ (value), for SELL it's shares
        side: Side.BUY, // Always BUY to open a position like the predictor
        orderType: OrderType.FOK, // Fill or Kill - ensures immediate execution or cancel
      },
      {}, // options
      OrderType.FOK // orderType
    );

    // Check if order was successful
    if (result.success) {
      return {
        success: true,
        orderId: result.orderID,
        mirroredSize: mirrorSize,
      };
    } else {
      return {
        success: false,
        error: result.errorMsg || 'Order failed'
      };
    }
  } catch (error) {
    console.error('Error mirroring position:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Compare current positions with predictor positions and sync
 */
export async function syncPositions(
  predictorAddress: string,
  followerAddress: string,
  followerClient: ClobClient,
  allocation: CopyAllocation
): Promise<MirrorResult[]> {
  try {
    // Get predictor's current positions
    const predictorPositions = await polymarket.getUserPositions(predictorAddress);

    // Get follower's current positions
    const followerPositions = await polymarket.getUserPositions(followerAddress);

    const results: MirrorResult[] = [];

    // For each predictor position, check if we need to open/adjust
    for (const predictorPos of predictorPositions) {
      const followerPos = followerPositions.find(p => p.asset === predictorPos.asset);

      // If follower doesn't have this position, open it
      if (!followerPos) {
        const result = await mirrorPosition(
          predictorAddress,
          predictorPos,
          followerClient,
          allocation
        );
        results.push(result);
      }
      // TODO: Handle position adjustments if size differs significantly
    }

    // TODO: Handle closing positions that predictor no longer has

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
 * Start monitoring and mirroring a predictor's positions
 * This function is now deprecated in favor of using PolymarketWebSocketManager directly
 *
 * @deprecated Use polymarketWebSocket.startMirroring() instead for real-time mirroring with polling
 */
export async function startMirroring(
  predictorAddress: string,
  followerAddress: string,
  followerWallet: Wallet | JsonRpcSigner
): Promise<void> {
  // Get user's allocation for this predictor
  const allocation = copyAllocations.getAllocationByTrader('polymarket', predictorAddress);

  if (!allocation || allocation.status !== 'active') {
    throw new Error('No active allocation found for this predictor');
  }

  // Create CLOB client for follower
  const followerClient = new ClobClient(
    'https://clob.polymarket.com',
    137, // Polygon mainnet
    followerWallet
  );

  // Check stop loss if configured
  if (allocation.stopLossOverride) {
    // TODO: Implement stop loss monitoring
    // Get current PnL and stop if loss exceeds threshold
  }

  // Perform initial sync
  console.log(`Starting to mirror predictor ${predictorAddress}...`);
  const results = await syncPositions(
    predictorAddress,
    followerAddress,
    followerClient,
    allocation
  );

  console.log(`Mirror results:`, results);

  // For real-time polling mirroring, use:
  // import { polymarketWebSocket } from './polymarket-websocket';
  // await polymarketWebSocket.startMirroring(predictorAddress, followerAddress, followerWallet);
}

/**
 * Stop mirroring a predictor (close all mirrored positions)
 */
export async function stopMirroring(
  predictorAddress: string,
  _followerAddress: string,
  _followerWallet: Wallet | JsonRpcSigner
): Promise<MirrorResult[]> {
  // Get allocation to identify which positions are mirrored
  const allocation = copyAllocations.getAllocationByTrader('polymarket', predictorAddress);

  if (!allocation) {
    throw new Error('No allocation found for this predictor');
  }

  // Update allocation status to stopped
  copyAllocations.stopAllocation(allocation.id);

  // TODO: Create CLOB client for follower to close positions
  // const followerClient = new ClobClient(
  //   'https://clob.polymarket.com',
  //   137, // Polygon mainnet
  //   followerWallet
  // );

  // TODO: Close all mirrored positions
  // This would need to:
  // 1. Get all current positions for follower
  // 2. Identify which were opened by mirroring this predictor
  // 3. Place SELL orders to close positions
  // For now, return empty results

  return [];
}

/**
 * Close a specific position
 */
export async function closePosition(
  tokenId: string,
  size: number,
  followerClient: ClobClient
): Promise<MirrorResult> {
  try {
    // Get current market price for the token (for reference, not used in market orders)
    // const currentPrice = await polymarket.getPrice(tokenId, 'SELL');

    // Create and post market order to SELL the position
    const result = await followerClient.createAndPostMarketOrder(
      {
        tokenID: tokenId,
        amount: size, // For SELL, amount is in shares
        side: Side.SELL,
        orderType: OrderType.FOK, // Fill or Kill
      },
      {},
      OrderType.FOK
    );

    if (result.success) {
      return {
        success: true,
        orderId: result.orderID,
        mirroredSize: size,
      };
    } else {
      return {
        success: false,
        error: result.errorMsg || 'Close order failed'
      };
    }
  } catch (error) {
    console.error('Error closing position:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Adjust position size (increase or decrease)
 */
export async function adjustPosition(
  tokenId: string,
  currentSize: number,
  targetSize: number,
  followerClient: ClobClient
): Promise<MirrorResult> {
  const sizeDiff = targetSize - currentSize;

  // If target is smaller, sell the difference
  if (sizeDiff < 0) {
    return closePosition(tokenId, Math.abs(sizeDiff), followerClient);
  }

  // If target is larger, buy more
  if (sizeDiff > 0) {
    try {
      const result = await followerClient.createAndPostMarketOrder(
        {
          tokenID: tokenId,
          amount: sizeDiff, // Size in shares
          side: Side.BUY,
          orderType: OrderType.FOK,
        },
        {},
        OrderType.FOK
      );

      if (result.success) {
        return {
          success: true,
          orderId: result.orderID,
          mirroredSize: sizeDiff,
        };
      } else {
        return {
          success: false,
          error: result.errorMsg || 'Adjust order failed'
        };
      }
    } catch (error) {
      console.error('Error adjusting position:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // No change needed
  return {
    success: true,
    error: 'Position already at target size'
  };
}
