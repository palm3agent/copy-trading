/**
 * Polymarket API Client
 *
 * Provides access to Polymarket prediction market data:
 * - User positions (Data API)
 * - Market data (Gamma API)
 * - Order book and pricing (CLOB API)
 * - Predictor stats and metrics
 */

import { ClobClient } from '@polymarket/clob-client';

const GAMMA_API_BASE = 'https://gamma-api.polymarket.com';
const DATA_API_BASE = 'https://data-api.polymarket.com';

/**
 * User position from Data API
 */
export interface UserPosition {
  proxyWallet: string;
  asset: string;
  conditionId: string;
  marketId: string;
  size: number;
  avgPrice: number;
  currentValue: number;
  cashPnl: number;
  percentPnl: number;
  realizedPnl: number;
  title: string;
  slug: string;
  outcome: string;
  endDate: string;
  redeemable: boolean;
  mergeable: boolean;
  negativeRisk: boolean;
}

/**
 * Market from Gamma API
 */
export interface Market {
  id: string;
  question: string;
  description: string;
  endDate: string;
  outcomes: string[];
  active: boolean;
  closed: boolean;
  volume: number;
  liquidity: number;
}

/**
 * Trade from CLOB API
 */
export interface Trade {
  id: string;
  market: string;
  asset: string;
  side: 'BUY' | 'SELL';
  size: string;
  price: string;
  timestamp: number;
}

/**
 * Predictor stats for leaderboard
 */
export interface PredictorStats {
  address: string;
  totalPositions: number;
  totalValue: number;
  totalPnl: number;
  winRate: number;
  avgRoi: number;
  positions: UserPosition[];
  recentTrades: Trade[];
}

/**
 * Polymarket API Client
 * Handles all interactions with Polymarket prediction markets
 */
export class PolymarketClient {
  private clobClient: ClobClient;
  private chainId: number;

  constructor(chainId = 137) {
    // 137 = Polygon mainnet, 80002 = Polygon Amoy testnet
    this.chainId = chainId;
    this.clobClient = new ClobClient(
      'https://clob.polymarket.com',
      chainId
    );
  }

  /**
   * Get user's positions from Data API
   * @param userAddress - Ethereum address of the user
   * @param options - Optional filters (market, eventId, sizeThreshold, etc.)
   */
  async getUserPositions(
    userAddress: string,
    options?: {
      market?: string;
      eventId?: string;
      sizeThreshold?: number;
      limit?: number;
      offset?: number;
    }
  ): Promise<UserPosition[]> {
    try {
      const params = new URLSearchParams({
        user: userAddress,
        ...(options?.market && { market: options.market }),
        ...(options?.eventId && { eventId: options.eventId }),
        ...(options?.sizeThreshold && { sizeThreshold: options.sizeThreshold.toString() }),
        ...(options?.limit && { limit: options.limit.toString() }),
        ...(options?.offset && { offset: options.offset.toString() }),
      });

      const response = await fetch(`${DATA_API_BASE}/positions?${params}`);

      if (!response.ok) {
        throw new Error(`Data API error: ${response.status} ${response.statusText}`);
      }

      const positions = await response.json();
      return positions as UserPosition[];
    } catch (error) {
      console.error('Error fetching user positions:', error);
      throw new Error(`Failed to get positions for ${userAddress}`);
    }
  }

  /**
   * Get markets from Gamma API
   * @param options - Optional filters for markets
   */
  async getMarkets(options?: { active?: boolean; closed?: boolean }): Promise<Market[]> {
    try {
      const params = new URLSearchParams({
        ...(options?.active !== undefined && { active: options.active.toString() }),
        ...(options?.closed !== undefined && { closed: options.closed.toString() }),
      });

      const endpoint = params.toString()
        ? `${GAMMA_API_BASE}/markets?${params}`
        : `${GAMMA_API_BASE}/markets`;

      const response = await fetch(endpoint);

      if (!response.ok) {
        throw new Error(`Gamma API error: ${response.status} ${response.statusText}`);
      }

      const markets = await response.json();
      return markets as Market[];
    } catch (error) {
      console.error('Error fetching markets:', error);
      throw new Error('Failed to fetch markets');
    }
  }

  /**
   * Get market details by ID
   * @param marketId - Market ID
   */
  async getMarket(marketId: string): Promise<Market> {
    try {
      const response = await fetch(`${GAMMA_API_BASE}/markets/${marketId}`);

      if (!response.ok) {
        throw new Error(`Gamma API error: ${response.status} ${response.statusText}`);
      }

      const market = await response.json();
      return market as Market;
    } catch (error) {
      console.error('Error fetching market:', error);
      throw new Error(`Failed to get market ${marketId}`);
    }
  }

  /**
   * Get order book for a token
   * @param tokenId - Token ID
   */
  async getOrderBook(tokenId: string) {
    try {
      return await this.clobClient.getOrderBook(tokenId);
    } catch (error) {
      console.error('Error fetching order book:', error);
      throw new Error(`Failed to get order book for token ${tokenId}`);
    }
  }

  /**
   * Get current price for a token
   * @param tokenId - Token ID
   * @param side - BUY or SELL
   */
  async getPrice(tokenId: string, side: 'BUY' | 'SELL'): Promise<number> {
    try {
      const priceResponse = await this.clobClient.getPrice(tokenId, side);
      return parseFloat(priceResponse.price);
    } catch (error) {
      console.error('Error fetching price:', error);
      throw new Error(`Failed to get price for token ${tokenId}`);
    }
  }

  /**
   * Get comprehensive predictor stats
   * @param userAddress - Ethereum address of the predictor
   */
  async getPredictorStats(userAddress: string): Promise<PredictorStats> {
    try {
      const positions = await this.getUserPositions(userAddress, { limit: 500 });

      // Calculate total portfolio value
      const totalValue = positions.reduce((sum, pos) => sum + pos.currentValue, 0);

      // Calculate total P&L (cash basis)
      const totalPnl = positions.reduce((sum, pos) => sum + pos.cashPnl, 0);

      // Calculate win rate (positions with positive PnL)
      const profitablePositions = positions.filter(pos => pos.cashPnl > 0).length;
      const winRate = positions.length > 0 ? profitablePositions / positions.length : 0;

      // Calculate average ROI across all positions
      const avgRoi = positions.length > 0
        ? positions.reduce((sum, pos) => sum + pos.percentPnl, 0) / positions.length
        : 0;

      return {
        address: userAddress,
        totalPositions: positions.length,
        totalValue,
        totalPnl,
        winRate,
        avgRoi,
        positions: positions.slice(0, 20), // Most recent 20 positions
        recentTrades: [], // Note: Trade history requires separate endpoint
      };
    } catch (error) {
      console.error('Error fetching predictor stats:', error);
      throw new Error(`Failed to get predictor stats for ${userAddress}`);
    }
  }

  /**
   * Calculate predictor metrics for leaderboard
   * @param userAddress - Ethereum address of the predictor
   */
  async calculatePredictorMetrics(userAddress: string) {
    try {
      const positions = await this.getUserPositions(userAddress, { limit: 500 });

      // Calculate realized P&L from all positions
      const realizedPnl = positions.reduce(
        (sum, pos) => sum + pos.realizedPnl,
        0
      );

      // Calculate unrealized P&L from current positions
      const unrealizedPnl = positions.reduce(
        (sum, pos) => sum + pos.cashPnl,
        0
      );

      // Calculate accuracy (positions with positive cash PnL)
      const accuratePositions = positions.filter(pos => pos.cashPnl > 0).length;
      const accuracy = positions.length > 0 ? accuratePositions / positions.length : 0;

      // Calculate total ROI
      const totalInvested = positions.reduce(
        (sum, pos) => sum + (pos.currentValue - pos.cashPnl),
        0
      );
      const totalRoi = totalInvested > 0 ? (realizedPnl + unrealizedPnl) / totalInvested : 0;

      // Active positions (not redeemable/mergeable)
      const activePositions = positions.filter(pos => !pos.redeemable && !pos.mergeable).length;

      return {
        address: userAddress,
        totalValue: positions.reduce((sum, pos) => sum + pos.currentValue, 0),
        totalPnl: realizedPnl + unrealizedPnl,
        realizedPnl,
        unrealizedPnl,
        accuracy,
        totalRoi,
        totalPositions: positions.length,
        activePositions,
      };
    } catch (error) {
      console.error('Error calculating predictor metrics:', error);
      throw new Error(`Failed to calculate metrics for ${userAddress}`);
    }
  }

  /**
   * Get account value for a user
   * @param userAddress - Ethereum address of the user
   */
  async getAccountValue(userAddress: string): Promise<number> {
    try {
      const positions = await this.getUserPositions(userAddress);
      return positions.reduce((sum, pos) => sum + pos.currentValue, 0);
    } catch (error) {
      console.error('Error fetching account value:', error);
      throw new Error(`Failed to get account value for ${userAddress}`);
    }
  }
}

// Export singleton instance for app-wide use
export const polymarket = new PolymarketClient(137);
