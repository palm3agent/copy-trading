/**
 * Hyperliquid API Client
 *
 * Provides access to Hyperliquid trading data:
 * - User positions (clearinghouseState)
 * - Trade history (userFills)
 * - Account info and stats
 */

import { HttpTransport, InfoClient } from '@nktkas/hyperliquid';

// Re-export SDK types for convenience - uses the actual API response types
type ClearinghouseStateResponse = Awaited<ReturnType<InfoClient['clearinghouseState']>>;
type UserFillsResponse = Awaited<ReturnType<InfoClient['userFills']>>;

export type ClearinghouseState = ClearinghouseStateResponse;
export type UserFill = UserFillsResponse[number];
export type Position = ClearinghouseStateResponse['assetPositions'][number]['position'];

export interface TraderStats {
  address: string;
  accountValue: string;
  totalPnl: string;
  positions: Position[];
  recentFills: UserFill[];
}

/**
 * Hyperliquid API Client
 * Handles all interactions with Hyperliquid exchange
 */
export class HyperliquidClient {
  private infoClient: InfoClient;
  private isMainnet: boolean;

  constructor(isMainnet = true) {
    this.isMainnet = isMainnet;
    const transport = new HttpTransport({
      isTestnet: !isMainnet
    });
    this.infoClient = new InfoClient({ transport });
  }

  /**
   * Get user's clearinghouse state (positions, margin, account value)
   * @param userAddress - Ethereum address of the user
   */
  async getClearinghouseState(userAddress: string): Promise<ClearinghouseState> {
    try {
      return await this.infoClient.clearinghouseState({ user: userAddress });
    } catch (error) {
      console.error('Error fetching clearinghouse state:', error);
      throw new Error(`Failed to get clearinghouse state for ${userAddress}`);
    }
  }

  /**
   * Get user's trade history
   * @param userAddress - Ethereum address of the user
   */
  async getUserFills(userAddress: string): Promise<UserFillsResponse> {
    try {
      return await this.infoClient.userFills({ user: userAddress });
    } catch (error) {
      console.error('Error fetching user fills:', error);
      throw new Error(`Failed to get user fills for ${userAddress}`);
    }
  }

  /**
   * Get comprehensive trader stats
   * @param userAddress - Ethereum address of the trader
   */
  async getTraderStats(userAddress: string): Promise<TraderStats> {
    try {
      const [clearinghouse, fills] = await Promise.all([
        this.getClearinghouseState(userAddress),
        this.getUserFills(userAddress),
      ]);

      // Calculate total PnL from positions
      const totalPnl = clearinghouse.assetPositions.reduce(
        (sum, pos) => sum + parseFloat(pos.position.unrealizedPnl),
        0
      );

      return {
        address: userAddress,
        accountValue: clearinghouse.marginSummary.accountValue,
        totalPnl: totalPnl.toString(),
        positions: clearinghouse.assetPositions.map(ap => ap.position),
        recentFills: fills.slice(0, 20), // Last 20 trades
      };
    } catch (error) {
      console.error('Error fetching trader stats:', error);
      throw new Error(`Failed to get trader stats for ${userAddress}`);
    }
  }

  /**
   * Get current positions for a user
   * @param userAddress - Ethereum address of the user
   */
  async getUserPositions(userAddress: string): Promise<Position[]> {
    try {
      const state = await this.getClearinghouseState(userAddress);
      return state.assetPositions.map(ap => ap.position);
    } catch (error) {
      console.error('Error fetching user positions:', error);
      throw new Error(`Failed to get positions for ${userAddress}`);
    }
  }

  /**
   * Get account value for a user
   * @param userAddress - Ethereum address of the user
   */
  async getAccountValue(userAddress: string): Promise<string> {
    try {
      const state = await this.getClearinghouseState(userAddress);
      return state.marginSummary.accountValue;
    } catch (error) {
      console.error('Error fetching account value:', error);
      throw new Error(`Failed to get account value for ${userAddress}`);
    }
  }

  /**
   * Calculate trader metrics for leaderboard
   * @param userAddress - Ethereum address of the trader
   */
  async calculateTraderMetrics(userAddress: string) {
    try {
      const [state, fills] = await Promise.all([
        this.getClearinghouseState(userAddress),
        this.getUserFills(userAddress),
      ]);

      // Calculate win rate
      const profitableTrades = fills.filter(
        (fill) => parseFloat(fill.closedPnl) > 0
      ).length;
      const winRate = fills.length > 0 ? profitableTrades / fills.length : 0;

      // Calculate total PnL from closed trades
      const closedPnl = fills.reduce(
        (sum, fill) => sum + parseFloat(fill.closedPnl),
        0
      );

      // Unrealized PnL from current positions
      const unrealizedPnl = state.assetPositions.reduce(
        (sum, pos) => sum + parseFloat(pos.position.unrealizedPnl),
        0
      );

      return {
        address: userAddress,
        accountValue: parseFloat(state.marginSummary.accountValue),
        totalPnl: closedPnl + unrealizedPnl,
        closedPnl,
        unrealizedPnl,
        winRate,
        totalTrades: fills.length,
        activePositions: state.assetPositions.length,
      };
    } catch (error) {
      console.error('Error calculating trader metrics:', error);
      throw new Error(`Failed to calculate metrics for ${userAddress}`);
    }
  }
}

// Export singleton instance for app-wide use
export const hyperliquid = new HyperliquidClient(true);
