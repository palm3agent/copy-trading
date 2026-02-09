/**
 * Hyperliquid WebSocket Service
 *
 * Handles real-time position updates via WebSocket subscriptions.
 * Monitors trader positions and triggers mirroring actions when positions change.
 */

import { SubscriptionClient, WebSocketTransport } from '@nktkas/hyperliquid';
import type { PrivateKeyAccount } from 'viem/accounts';
import { copyAllocations } from './copy-allocations';
import { syncPositions } from './hyperliquid-mirror';

export interface ActiveMirror {
  traderAddress: string;
  followerAddress: string;
  followerWallet: PrivateKeyAccount;
  isActive: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Subscription = any;

/**
 * WebSocket Manager for Hyperliquid position mirroring
 */
export class HyperliquidWebSocketManager {
  private transport: WebSocketTransport;
  private client: SubscriptionClient;
  private activeMirrors: Map<string, ActiveMirror> = new Map();
  private subscriptions: Map<string, Subscription> = new Map(); // Store subscription objects for unsubscribe

  constructor() {
    this.transport = new WebSocketTransport({
      resubscribe: true, // Auto-resubscribe after reconnects
    });
    this.client = new SubscriptionClient({ transport: this.transport });
  }

  /**
   * Start mirroring a trader in real-time
   */
  async startMirroring(
    traderAddress: string,
    followerAddress: string,
    followerWallet: PrivateKeyAccount
  ): Promise<void> {
    // Check if already mirroring
    if (this.activeMirrors.has(traderAddress)) {
      console.log(`Already mirroring trader ${traderAddress}`);
      return;
    }

    // Verify allocation exists and is active
    const allocation = copyAllocations.getAllocationByTrader('hyperliquid', traderAddress);
    if (!allocation || allocation.status !== 'active') {
      throw new Error(`No active allocation found for trader ${traderAddress}`);
    }

    // Store active mirror info
    this.activeMirrors.set(traderAddress, {
      traderAddress,
      followerAddress,
      followerWallet,
      isActive: true,
    });

    // Perform initial position sync
    console.log(`[Hyperliquid] Starting to mirror ${traderAddress}...`);
    await syncPositions(traderAddress, followerAddress, followerWallet, allocation);

    // Subscribe to trader's user fills (trade executions)
    const subscription = await this.client.userFills(
      { user: traderAddress },
      async (data) => {
        const mirror = this.activeMirrors.get(traderAddress);
        if (!mirror || !mirror.isActive) return;

        // Check if allocation is still active
        const currentAllocation = copyAllocations.getAllocationByTrader('hyperliquid', traderAddress);
        if (!currentAllocation || currentAllocation.status !== 'active') {
          console.log(`[Hyperliquid] Allocation for ${traderAddress} is no longer active, stopping mirror`);
          await this.stopMirroring(traderAddress);
          return;
        }

        console.log(`[Hyperliquid] Trade detected for ${traderAddress}:`, data);

        // Fetch latest positions and sync
        try {
          await syncPositions(
            traderAddress,
            followerAddress,
            followerWallet,
            currentAllocation
          );
        } catch (error) {
          console.error(`[Hyperliquid] Error syncing positions for ${traderAddress}:`, error);
        }
      }
    );

    // Store subscription object for later unsubscribe
    this.subscriptions.set(traderAddress, subscription);

    console.log(`[Hyperliquid] Successfully started mirroring ${traderAddress}`);
  }

  /**
   * Stop mirroring a trader
   */
  async stopMirroring(traderAddress: string): Promise<void> {
    const mirror = this.activeMirrors.get(traderAddress);
    if (!mirror) {
      console.log(`[Hyperliquid] Not currently mirroring trader ${traderAddress}`);
      return;
    }

    // Mark as inactive
    mirror.isActive = false;

    // Unsubscribe from WebSocket
    const subscription = this.subscriptions.get(traderAddress);
    if (subscription) {
      try {
        await subscription.unsubscribe();
        this.subscriptions.delete(traderAddress);
      } catch (error) {
        console.error(`[Hyperliquid] Error unsubscribing from ${traderAddress}:`, error);
      }
    }

    // Remove from active mirrors
    this.activeMirrors.delete(traderAddress);

    console.log(`[Hyperliquid] Stopped mirroring ${traderAddress}`);
  }

  /**
   * Stop all active mirrors and close WebSocket connection
   */
  async stopAll(): Promise<void> {
    const traders = Array.from(this.activeMirrors.keys());
    for (const trader of traders) {
      await this.stopMirroring(trader);
    }
    this.transport.close();
    console.log(`[Hyperliquid] All mirrors stopped and WebSocket closed`);
  }

  /**
   * Get list of actively mirrored traders
   */
  getActiveMirrors(): string[] {
    return Array.from(this.activeMirrors.keys()).filter(
      (key) => this.activeMirrors.get(key)?.isActive
    );
  }

  /**
   * Check if currently mirroring a specific trader
   */
  isMirroring(traderAddress: string): boolean {
    const mirror = this.activeMirrors.get(traderAddress);
    return mirror?.isActive ?? false;
  }
}

// Singleton instance
export const hyperliquidWebSocket = new HyperliquidWebSocketManager();
