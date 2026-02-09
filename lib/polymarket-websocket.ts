/**
 * Polymarket WebSocket Service
 *
 * Handles real-time position updates via Polymarket's Real-Time Data Socket.
 * Monitors predictor positions and triggers mirroring actions when positions change.
 */

import { ClobClient } from '@polymarket/clob-client';
import type { Wallet } from '@ethersproject/wallet';
import type { JsonRpcSigner } from '@ethersproject/providers';
import { copyAllocations } from './copy-allocations';
import { syncPositions } from './polymarket-mirror';

export interface ActiveMirror {
  predictorAddress: string;
  followerAddress: string;
  followerWallet: Wallet | JsonRpcSigner;
  isActive: boolean;
  pollingInterval?: NodeJS.Timeout;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RTDataClientType = any;

/**
 * WebSocket Manager for Polymarket position mirroring
 */
export class PolymarketWebSocketManager {
  private activeMirrors: Map<string, ActiveMirror> = new Map();
  private rtClient: RTDataClientType; // Real-time data client instance
  private isInitialized: boolean = false;

  constructor() {
    this.initializeRTClient();
  }

  /**
   * Initialize real-time data client
   */
  private async initializeRTClient(): Promise<void> {
    try {
      // Dynamically import the real-time data client
      const rtDataModule = await import('@polymarket/real-time-data-client');
      // The module exports RealTimeDataClient (not RTDataClient)
      this.rtClient = rtDataModule.RealTimeDataClient || rtDataModule.default;
      this.isInitialized = true;
      console.log('[Polymarket] Real-time data client initialized');
    } catch (error) {
      console.error('[Polymarket] Failed to initialize real-time data client:', error);
      console.log('[Polymarket] Falling back to polling mode');
    }
  }

  /**
   * Wait for initialization to complete
   */
  private async waitForInit(): Promise<void> {
    let attempts = 0;
    while (!this.isInitialized && attempts < 50) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      attempts++;
    }
  }

  /**
   * Start mirroring a predictor in real-time
   *
   * Note: Polymarket doesn't have WebSocket for user positions, so we use polling.
   * The real-time data client is used for market data (orderbook updates),
   * but user positions require periodic polling via the Data API.
   */
  async startMirroring(
    predictorAddress: string,
    followerAddress: string,
    followerWallet: Wallet | JsonRpcSigner
  ): Promise<void> {
    // Check if already mirroring
    if (this.activeMirrors.has(predictorAddress)) {
      console.log(`[Polymarket] Already mirroring predictor ${predictorAddress}`);
      return;
    }

    // Verify allocation exists and is active
    const allocation = copyAllocations.getAllocationByTrader('polymarket', predictorAddress);
    if (!allocation || allocation.status !== 'active') {
      throw new Error(`No active allocation found for predictor ${predictorAddress}`);
    }

    // Create CLOB client for follower
    const followerClient = new ClobClient(
      'https://clob.polymarket.com',
      137, // Polygon mainnet
      followerWallet
    );

    // Perform initial position sync
    console.log(`[Polymarket] Starting to mirror predictor ${predictorAddress}...`);
    await syncPositions(predictorAddress, followerAddress, followerClient, allocation);

    // Set up polling for position updates
    // Polymarket doesn't offer WebSocket for user positions, so we poll every 30 seconds
    const pollingInterval = setInterval(async () => {
      const mirror = this.activeMirrors.get(predictorAddress);
      if (!mirror || !mirror.isActive) {
        clearInterval(pollingInterval);
        return;
      }

      // Check if allocation is still active
      const currentAllocation = copyAllocations.getAllocationByTrader('polymarket', predictorAddress);
      if (!currentAllocation || currentAllocation.status !== 'active') {
        console.log(`[Polymarket] Allocation for ${predictorAddress} is no longer active, stopping mirror`);
        await this.stopMirroring(predictorAddress);
        return;
      }

      // Sync positions
      try {
        console.log(`[Polymarket] Polling positions for ${predictorAddress}...`);
        await syncPositions(
          predictorAddress,
          followerAddress,
          followerClient,
          currentAllocation
        );
      } catch (error) {
        console.error(`[Polymarket] Error syncing positions for ${predictorAddress}:`, error);
      }
    }, 30000); // Poll every 30 seconds

    // Store active mirror info
    this.activeMirrors.set(predictorAddress, {
      predictorAddress,
      followerAddress,
      followerWallet,
      isActive: true,
      pollingInterval,
    });

    console.log(`[Polymarket] Successfully started mirroring ${predictorAddress} (polling mode)`);
  }

  /**
   * Stop mirroring a predictor
   */
  async stopMirroring(predictorAddress: string): Promise<void> {
    const mirror = this.activeMirrors.get(predictorAddress);
    if (!mirror) {
      console.log(`[Polymarket] Not currently mirroring predictor ${predictorAddress}`);
      return;
    }

    // Mark as inactive
    mirror.isActive = false;

    // Clear polling interval
    if (mirror.pollingInterval) {
      clearInterval(mirror.pollingInterval);
    }

    // Remove from active mirrors
    this.activeMirrors.delete(predictorAddress);

    console.log(`[Polymarket] Stopped mirroring ${predictorAddress}`);
  }

  /**
   * Stop all active mirrors
   */
  async stopAll(): Promise<void> {
    const predictors = Array.from(this.activeMirrors.keys());
    for (const predictor of predictors) {
      await this.stopMirroring(predictor);
    }
    console.log(`[Polymarket] All mirrors stopped`);
  }

  /**
   * Get list of actively mirrored predictors
   */
  getActiveMirrors(): string[] {
    return Array.from(this.activeMirrors.keys()).filter(
      (key) => this.activeMirrors.get(key)?.isActive
    );
  }

  /**
   * Check if currently mirroring a specific predictor
   */
  isMirroring(predictorAddress: string): boolean {
    const mirror = this.activeMirrors.get(predictorAddress);
    return mirror?.isActive ?? false;
  }

  /**
   * Update polling interval for a specific predictor
   */
  updatePollingInterval(predictorAddress: string, intervalMs: number): void {
    const mirror = this.activeMirrors.get(predictorAddress);
    if (!mirror) {
      console.log(`[Polymarket] Not currently mirroring predictor ${predictorAddress}`);
      return;
    }

    // Clear existing interval
    if (mirror.pollingInterval) {
      clearInterval(mirror.pollingInterval);
    }

    // Create new interval
    const allocation = copyAllocations.getAllocationByTrader('polymarket', predictorAddress);
    if (!allocation) return;

    const followerClient = new ClobClient(
      'https://clob.polymarket.com',
      137,
      mirror.followerWallet
    );

    const pollingInterval = setInterval(async () => {
      if (!mirror.isActive) {
        clearInterval(pollingInterval);
        return;
      }

      try {
        await syncPositions(
          predictorAddress,
          mirror.followerAddress,
          followerClient,
          allocation
        );
      } catch (error) {
        console.error(`[Polymarket] Error syncing positions for ${predictorAddress}:`, error);
      }
    }, intervalMs);

    mirror.pollingInterval = pollingInterval;
    console.log(`[Polymarket] Updated polling interval for ${predictorAddress} to ${intervalMs}ms`);
  }
}

// Singleton instance
export const polymarketWebSocket = new PolymarketWebSocketManager();
