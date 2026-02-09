/**
 * Copy Allocation Management System
 *
 * Manages user allocations to traders/predictors they want to copy.
 * Currently uses localStorage for persistence. Can be upgraded to a database later.
 *
 * Integrates with subscription system to enforce tier limits.
 */

import { subscriptionManager } from './subscription';
import { performanceFees } from './performance-fees';
import { notifications } from './notifications';

export interface CopyAllocation {
  id: string;
  platform: 'hyperliquid' | 'polymarket';
  traderAddress: string;
  allocationAmount: number; // USD
  createdAt: number;
  status: 'active' | 'paused' | 'stopped';

  // Optional settings (for future enhancements)
  maxPositionSize?: number; // % of allocation
  stopLossOverride?: number; // % loss to stop copying
  assetFilters?: string[]; // Only copy these assets
  delaySeconds?: number; // Delay before copying
}

export interface AllocationStats {
  totalAllocated: number;
  activeAllocations: number;
  pausedAllocations: number;
}

class CopyAllocationManager {
  private storageKey = 'copy_allocations';

  /**
   * Get all allocations for the current user
   */
  getAllocations(): CopyAllocation[] {
    if (typeof window === 'undefined') return [];

    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading allocations from localStorage:', error);
      return [];
    }
  }

  /**
   * Get allocations for a specific platform
   */
  getAllocationsByPlatform(platform: 'hyperliquid' | 'polymarket'): CopyAllocation[] {
    return this.getAllocations().filter(a => a.platform === platform);
  }

  /**
   * Get allocation for a specific trader
   */
  getAllocationByTrader(platform: 'hyperliquid' | 'polymarket', traderAddress: string): CopyAllocation | null {
    const allocations = this.getAllocations();
    return allocations.find(a =>
      a.platform === platform &&
      a.traderAddress.toLowerCase() === traderAddress.toLowerCase()
    ) || null;
  }

  /**
   * Create a new allocation
   */
  createAllocation(
    platform: 'hyperliquid' | 'polymarket',
    traderAddress: string,
    allocationAmount: number,
    settings?: {
      maxPositionSize?: number;
      stopLossOverride?: number;
      assetFilters?: string[];
      delaySeconds?: number;
    }
  ): CopyAllocation {
    if (typeof window === 'undefined') {
      throw new Error('Cannot create allocation on server side');
    }

    // Check if allocation already exists
    const existing = this.getAllocationByTrader(platform, traderAddress);
    if (existing) {
      throw new Error('Allocation already exists for this trader. Use updateAllocation to modify.');
    }

    // Check subscription limits
    const currentCount = this.getAllocations().filter(a => a.status === 'active').length;
    const canCreate = subscriptionManager.canCreateAllocation(currentCount);
    if (!canCreate) {
      const tier = subscriptionManager.getTier();
      const config = subscriptionManager.getTierConfig(tier);
      throw new Error(
        `You have reached your copy slot limit (${config.copySlots}). Upgrade your subscription to add more traders.`
      );
    }

    const allocation: CopyAllocation = {
      id: `${platform}-${traderAddress}-${Date.now()}`,
      platform,
      traderAddress,
      allocationAmount,
      createdAt: Date.now(),
      status: 'active',
      ...settings,
    };

    const allocations = this.getAllocations();
    allocations.push(allocation);

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(allocations));

      // Initialize performance tracking for this allocation
      try {
        performanceFees.initializePerformance(allocation);
      } catch (perfError) {
        console.error('Error initializing performance tracking:', perfError);
        // Don't fail allocation creation if performance tracking fails
      }

      // Send notification
      try {
        notifications.sendNotification(
          'copy_started',
          'Copy Trading Started',
          `Started copying ${platform === 'hyperliquid' ? 'trader' : 'predictor'} ${traderAddress.slice(0, 6)}...${traderAddress.slice(-4)} with $${allocationAmount.toLocaleString()} allocation`,
          { platform, traderAddress, allocationAmount }
        );
      } catch (notifError) {
        console.error('Error sending notification:', notifError);
        // Don't fail allocation creation if notification fails
      }

      return allocation;
    } catch (error) {
      console.error('Error saving allocation to localStorage:', error);
      throw new Error('Failed to save allocation');
    }
  }

  /**
   * Update an existing allocation
   */
  updateAllocation(
    id: string,
    updates: Partial<Omit<CopyAllocation, 'id' | 'platform' | 'traderAddress' | 'createdAt'>>
  ): CopyAllocation | null {
    if (typeof window === 'undefined') {
      throw new Error('Cannot update allocation on server side');
    }

    const allocations = this.getAllocations();
    const index = allocations.findIndex(a => a.id === id);

    if (index === -1) {
      return null;
    }

    allocations[index] = {
      ...allocations[index],
      ...updates,
    };

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(allocations));
      return allocations[index];
    } catch (error) {
      console.error('Error updating allocation in localStorage:', error);
      throw new Error('Failed to update allocation');
    }
  }

  /**
   * Delete an allocation
   */
  deleteAllocation(id: string): boolean {
    if (typeof window === 'undefined') {
      throw new Error('Cannot delete allocation on server side');
    }

    const allocations = this.getAllocations();
    const filtered = allocations.filter(a => a.id !== id);

    if (filtered.length === allocations.length) {
      return false; // Allocation not found
    }

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(filtered));

      // Also delete associated performance tracking
      try {
        performanceFees.deletePerformance(id);
      } catch (perfError) {
        console.error('Error deleting performance data:', perfError);
        // Don't fail allocation deletion if performance deletion fails
      }

      return true;
    } catch (error) {
      console.error('Error deleting allocation from localStorage:', error);
      throw new Error('Failed to delete allocation');
    }
  }

  /**
   * Pause an allocation (stop copying but keep allocation)
   */
  pauseAllocation(id: string): CopyAllocation | null {
    const result = this.updateAllocation(id, { status: 'paused' });

    if (result) {
      try {
        notifications.sendNotification(
          'copy_stopped',
          'Copy Trading Paused',
          `Paused copying ${result.platform === 'hyperliquid' ? 'trader' : 'predictor'} ${result.traderAddress.slice(0, 6)}...${result.traderAddress.slice(-4)}`,
          { platform: result.platform, traderAddress: result.traderAddress, action: 'paused' }
        );
      } catch (notifError) {
        console.error('Error sending notification:', notifError);
      }
    }

    return result;
  }

  /**
   * Resume a paused allocation
   */
  resumeAllocation(id: string): CopyAllocation | null {
    return this.updateAllocation(id, { status: 'active' });
  }

  /**
   * Stop an allocation permanently
   */
  stopAllocation(id: string): CopyAllocation | null {
    const result = this.updateAllocation(id, { status: 'stopped' });

    if (result) {
      try {
        notifications.sendNotification(
          'copy_stopped',
          'Copy Trading Stopped',
          `Stopped copying ${result.platform === 'hyperliquid' ? 'trader' : 'predictor'} ${result.traderAddress.slice(0, 6)}...${result.traderAddress.slice(-4)}`,
          { platform: result.platform, traderAddress: result.traderAddress, action: 'stopped' }
        );
      } catch (notifError) {
        console.error('Error sending notification:', notifError);
      }
    }

    return result;
  }

  /**
   * Get allocation statistics
   */
  getStats(): AllocationStats {
    const allocations = this.getAllocations();

    return {
      totalAllocated: allocations
        .filter(a => a.status === 'active')
        .reduce((sum, a) => sum + a.allocationAmount, 0),
      activeAllocations: allocations.filter(a => a.status === 'active').length,
      pausedAllocations: allocations.filter(a => a.status === 'paused').length,
    };
  }

  /**
   * Check if user is already copying a trader
   */
  isCopyingTrader(platform: 'hyperliquid' | 'polymarket', traderAddress: string): boolean {
    const allocation = this.getAllocationByTrader(platform, traderAddress);
    return allocation !== null && allocation.status === 'active';
  }

  /**
   * Get remaining copy slots based on subscription tier
   */
  getRemainingSlots(): number | 'unlimited' {
    const currentCount = this.getAllocations().filter(a => a.status === 'active').length;
    return subscriptionManager.getRemainingSlots(currentCount);
  }
}

// Export singleton instance
export const copyAllocations = new CopyAllocationManager();
