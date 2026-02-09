/**
 * Performance Fee Calculation System
 *
 * Tracks P&L per allocation and calculates performance fees.
 * Performance fees are charged as a % of realized profits only (10-20%).
 *
 * High Water Mark System:
 * - Only charge fees on NEW profits (above previous high)
 * - Prevents charging fees twice on same profits
 * - Tracks per allocation
 */

import type { CopyAllocation } from './copy-allocations';
import { notifications } from './notifications';

export interface PerformanceFeeConfig {
  feePercentage: number; // 10-20% typically
  platform?: 'hyperliquid' | 'polymarket';
}

export interface AllocationPerformance {
  allocationId: string;
  platform: 'hyperliquid' | 'polymarket';
  traderAddress: string;

  // P&L tracking
  realizedPnl: number; // Total realized profit/loss
  unrealizedPnl: number; // Current unrealized profit/loss
  totalPnl: number; // realizedPnl + unrealizedPnl

  // High water mark (for fee calculation)
  highWaterMark: number; // Highest realizedPnl ever achieved

  // Fee tracking
  totalFeesCharged: number; // Cumulative fees charged
  unpaidFees: number; // Fees accrued but not yet paid
  lastFeeCalculation: number; // Timestamp of last fee calculation

  // Performance metrics
  roi: number; // Return on investment (%)
  winRate: number; // % of profitable trades

  // Updated timestamp
  lastUpdated: number;
}

export interface FeeCalculationResult {
  newProfit: number; // Profit above high water mark
  feeOwed: number; // Fee amount in USD
  feePercentage: number; // Fee rate applied
  previousHighWaterMark: number;
  newHighWaterMark: number;
}

class PerformanceFeeManager {
  private storageKey = 'performance_tracking';
  private defaultFeePercentage = 15; // 15% default

  /**
   * Get all performance records
   */
  getAllPerformance(): AllocationPerformance[] {
    if (typeof window === 'undefined') return [];

    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading performance data from localStorage:', error);
      return [];
    }
  }

  /**
   * Get performance for a specific allocation
   */
  getPerformance(allocationId: string): AllocationPerformance | null {
    const allPerformance = this.getAllPerformance();
    return allPerformance.find(p => p.allocationId === allocationId) || null;
  }

  /**
   * Initialize performance tracking for a new allocation
   */
  initializePerformance(allocation: CopyAllocation): AllocationPerformance {
    if (typeof window === 'undefined') {
      throw new Error('Cannot initialize performance on server side');
    }

    // Check if already exists
    const existing = this.getPerformance(allocation.id);
    if (existing) {
      return existing;
    }

    const performance: AllocationPerformance = {
      allocationId: allocation.id,
      platform: allocation.platform,
      traderAddress: allocation.traderAddress,
      realizedPnl: 0,
      unrealizedPnl: 0,
      totalPnl: 0,
      highWaterMark: 0,
      totalFeesCharged: 0,
      unpaidFees: 0,
      lastFeeCalculation: Date.now(),
      roi: 0,
      winRate: 0,
      lastUpdated: Date.now(),
    };

    const allPerformance = this.getAllPerformance();
    allPerformance.push(performance);

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(allPerformance));
      return performance;
    } catch (error) {
      console.error('Error saving performance data to localStorage:', error);
      throw new Error('Failed to initialize performance tracking');
    }
  }

  /**
   * Update P&L for an allocation
   */
  updatePnL(
    allocationId: string,
    realizedPnl: number,
    unrealizedPnl: number,
    winRate?: number
  ): AllocationPerformance | null {
    if (typeof window === 'undefined') {
      throw new Error('Cannot update performance on server side');
    }

    const allPerformance = this.getAllPerformance();
    const index = allPerformance.findIndex(p => p.allocationId === allocationId);

    if (index === -1) {
      return null;
    }

    const performance = allPerformance[index];
    const allocationAmount = this.getAllocationAmount(allocationId);

    // Update P&L values
    performance.realizedPnl = realizedPnl;
    performance.unrealizedPnl = unrealizedPnl;
    performance.totalPnl = realizedPnl + unrealizedPnl;
    performance.roi = allocationAmount > 0 ? (performance.totalPnl / allocationAmount) * 100 : 0;

    if (winRate !== undefined) {
      performance.winRate = winRate;
    }

    performance.lastUpdated = Date.now();

    allPerformance[index] = performance;

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(allPerformance));
      return performance;
    } catch (error) {
      console.error('Error updating performance data in localStorage:', error);
      throw new Error('Failed to update performance');
    }
  }

  /**
   * Calculate performance fee based on high water mark
   *
   * High Water Mark Logic:
   * - Only charge fees on profits ABOVE the previous high
   * - If current realizedPnl > highWaterMark, charge fee on the difference
   * - Update highWaterMark to new high
   * - If realizedPnl < highWaterMark (drawdown), no fees charged
   */
  calculateFee(
    allocationId: string,
    feePercentage?: number
  ): FeeCalculationResult | null {
    const performance = this.getPerformance(allocationId);
    if (!performance) {
      return null;
    }

    const feeRate = feePercentage || this.defaultFeePercentage;
    const previousHighWaterMark = performance.highWaterMark;

    // Only charge fees if we have new profits above high water mark
    const newProfit = Math.max(0, performance.realizedPnl - previousHighWaterMark);
    const feeOwed = newProfit * (feeRate / 100);

    // New high water mark is the max of current realized PnL and previous high
    const newHighWaterMark = Math.max(previousHighWaterMark, performance.realizedPnl);

    return {
      newProfit,
      feeOwed,
      feePercentage: feeRate,
      previousHighWaterMark,
      newHighWaterMark,
    };
  }

  /**
   * Apply calculated fees and update high water mark
   */
  applyFee(allocationId: string, feePercentage?: number): AllocationPerformance | null {
    if (typeof window === 'undefined') {
      throw new Error('Cannot apply fees on server side');
    }

    const feeCalc = this.calculateFee(allocationId, feePercentage);
    if (!feeCalc) {
      return null;
    }

    const allPerformance = this.getAllPerformance();
    const index = allPerformance.findIndex(p => p.allocationId === allocationId);

    if (index === -1) {
      return null;
    }

    const performance = allPerformance[index];

    // Update fee tracking
    performance.highWaterMark = feeCalc.newHighWaterMark;
    performance.totalFeesCharged += feeCalc.feeOwed;
    performance.unpaidFees += feeCalc.feeOwed;
    performance.lastFeeCalculation = Date.now();
    performance.lastUpdated = Date.now();

    allPerformance[index] = performance;

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(allPerformance));

      // Send notification if fee was charged
      if (feeCalc.feeOwed > 0) {
        try {
          notifications.sendNotification(
            'fee_applied',
            'Performance Fee Applied',
            `Performance fee of $${feeCalc.feeOwed.toFixed(2)} (${feeCalc.feePercentage}%) applied to ${performance.platform} trader ${performance.traderAddress.slice(0, 6)}...${performance.traderAddress.slice(-4)}`,
            {
              allocationId,
              feeOwed: feeCalc.feeOwed,
              newProfit: feeCalc.newProfit,
              platform: performance.platform,
              traderAddress: performance.traderAddress,
            }
          );
        } catch (notifError) {
          console.error('Error sending fee notification:', notifError);
        }
      }

      return performance;
    } catch (error) {
      console.error('Error applying fees in localStorage:', error);
      throw new Error('Failed to apply fees');
    }
  }

  /**
   * Mark fees as paid
   */
  markFeesPaid(allocationId: string, amountPaid: number): AllocationPerformance | null {
    if (typeof window === 'undefined') {
      throw new Error('Cannot mark fees paid on server side');
    }

    const allPerformance = this.getAllPerformance();
    const index = allPerformance.findIndex(p => p.allocationId === allocationId);

    if (index === -1) {
      return null;
    }

    const performance = allPerformance[index];
    performance.unpaidFees = Math.max(0, performance.unpaidFees - amountPaid);
    performance.lastUpdated = Date.now();

    allPerformance[index] = performance;

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(allPerformance));
      return performance;
    } catch (error) {
      console.error('Error marking fees paid in localStorage:', error);
      throw new Error('Failed to mark fees paid');
    }
  }

  /**
   * Get total unpaid fees across all allocations
   */
  getTotalUnpaidFees(): number {
    const allPerformance = this.getAllPerformance();
    return allPerformance.reduce((sum, p) => sum + p.unpaidFees, 0);
  }

  /**
   * Get total fees charged (all time)
   */
  getTotalFeesCharged(): number {
    const allPerformance = this.getAllPerformance();
    return allPerformance.reduce((sum, p) => sum + p.totalFeesCharged, 0);
  }

  /**
   * Get aggregate statistics
   */
  getAggregateStats(): {
    totalRealizedPnl: number;
    totalUnrealizedPnl: number;
    totalPnl: number;
    totalFeesCharged: number;
    totalUnpaidFees: number;
    averageRoi: number;
    profitableAllocations: number;
    totalAllocations: number;
  } {
    const allPerformance = this.getAllPerformance();

    if (allPerformance.length === 0) {
      return {
        totalRealizedPnl: 0,
        totalUnrealizedPnl: 0,
        totalPnl: 0,
        totalFeesCharged: 0,
        totalUnpaidFees: 0,
        averageRoi: 0,
        profitableAllocations: 0,
        totalAllocations: 0,
      };
    }

    const totalRealizedPnl = allPerformance.reduce((sum, p) => sum + p.realizedPnl, 0);
    const totalUnrealizedPnl = allPerformance.reduce((sum, p) => sum + p.unrealizedPnl, 0);
    const totalFeesCharged = allPerformance.reduce((sum, p) => sum + p.totalFeesCharged, 0);
    const totalUnpaidFees = allPerformance.reduce((sum, p) => sum + p.unpaidFees, 0);
    const averageRoi = allPerformance.reduce((sum, p) => sum + p.roi, 0) / allPerformance.length;
    const profitableAllocations = allPerformance.filter(p => p.totalPnl > 0).length;

    return {
      totalRealizedPnl,
      totalUnrealizedPnl,
      totalPnl: totalRealizedPnl + totalUnrealizedPnl,
      totalFeesCharged,
      totalUnpaidFees,
      averageRoi,
      profitableAllocations,
      totalAllocations: allPerformance.length,
    };
  }

  /**
   * Helper to get allocation amount (needs copyAllocations integration)
   * This is a simplified version - in production would import copyAllocations
   */
  private getAllocationAmount(_allocationId: string): number {
    // TODO: Import copyAllocations and get actual amount
    // For now, return a default to avoid circular dependency
    return 1000; // Placeholder
  }

  /**
   * Delete performance record for an allocation
   */
  deletePerformance(allocationId: string): boolean {
    if (typeof window === 'undefined') {
      throw new Error('Cannot delete performance on server side');
    }

    const allPerformance = this.getAllPerformance();
    const filtered = allPerformance.filter(p => p.allocationId !== allocationId);

    if (filtered.length === allPerformance.length) {
      return false; // Performance record not found
    }

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting performance data from localStorage:', error);
      throw new Error('Failed to delete performance');
    }
  }
}

// Export singleton instance
export const performanceFees = new PerformanceFeeManager();
