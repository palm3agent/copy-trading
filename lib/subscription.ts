/**
 * Subscription Management System
 *
 * Handles user subscription tiers, payment tracking, and feature access control.
 * Uses localStorage for persistence (MVP implementation).
 */

export type SubscriptionTier = 'free' | 'pro' | 'elite';

export type PaymentMethod = 'stripe' | 'usdc';

export interface SubscriptionTierConfig {
  name: string;
  price: number; // in USD per month
  copySlots: number | 'unlimited';
  alerts: boolean;
  apiAccess: boolean;
  priorityExecution: boolean;
  features: string[];
}

export interface Subscription {
  id: string;
  tier: SubscriptionTier;
  paymentMethod?: PaymentMethod;
  status: 'active' | 'cancelled' | 'expired';
  startDate: number; // Unix timestamp
  endDate?: number; // Unix timestamp
  autoRenew: boolean;
  stripeSubscriptionId?: string; // For Stripe subscriptions
  txHash?: string; // For USDC payments
}

// Subscription tier configurations
export const SUBSCRIPTION_TIERS: Record<SubscriptionTier, SubscriptionTierConfig> = {
  free: {
    name: 'Free',
    price: 0,
    copySlots: 1,
    alerts: false,
    apiAccess: false,
    priorityExecution: false,
    features: [
      'View leaderboards',
      '1 copy slot',
      'Basic position tracking',
    ],
  },
  pro: {
    name: 'Pro',
    price: 29,
    copySlots: 10,
    alerts: true,
    apiAccess: false,
    priorityExecution: false,
    features: [
      'View leaderboards',
      '10 copy slots',
      'Position alerts',
      'Performance analytics',
      'Email notifications',
    ],
  },
  elite: {
    name: 'Elite',
    price: 99,
    copySlots: 'unlimited',
    alerts: true,
    apiAccess: true,
    priorityExecution: true,
    features: [
      'View leaderboards',
      'Unlimited copy slots',
      'Position alerts',
      'Performance analytics',
      'Email notifications',
      'ACP API access',
      'Priority execution',
      'Advanced risk management',
    ],
  },
};

/**
 * Subscription Manager
 *
 * Manages user subscriptions with localStorage persistence.
 * Singleton pattern for consistent state across the app.
 */
class SubscriptionManager {
  private STORAGE_KEY = 'copy-trading-subscription';

  /**
   * Get current user subscription
   */
  getSubscription(): Subscription | null {
    if (typeof window === 'undefined') return null;

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return null;
      return JSON.parse(stored);
    } catch (error) {
      console.error('Error reading subscription:', error);
      return null;
    }
  }

  /**
   * Get current subscription tier
   */
  getTier(): SubscriptionTier {
    const subscription = this.getSubscription();
    if (!subscription || subscription.status !== 'active') {
      return 'free';
    }

    // Check if subscription expired
    if (subscription.endDate && subscription.endDate < Date.now()) {
      return 'free';
    }

    return subscription.tier;
  }

  /**
   * Get subscription tier configuration
   */
  getTierConfig(tier?: SubscriptionTier): SubscriptionTierConfig {
    const currentTier = tier || this.getTier();
    return SUBSCRIPTION_TIERS[currentTier];
  }

  /**
   * Check if user can create more copy allocations
   */
  canCreateAllocation(currentAllocationsCount: number): boolean {
    const config = this.getTierConfig();
    if (config.copySlots === 'unlimited') return true;
    return currentAllocationsCount < config.copySlots;
  }

  /**
   * Get remaining copy slots
   */
  getRemainingSlots(currentAllocationsCount: number): number | 'unlimited' {
    const config = this.getTierConfig();
    if (config.copySlots === 'unlimited') return 'unlimited';
    return Math.max(0, config.copySlots - currentAllocationsCount);
  }

  /**
   * Check if user has API access
   */
  hasApiAccess(): boolean {
    return this.getTierConfig().apiAccess;
  }

  /**
   * Check if user has alerts enabled
   */
  hasAlerts(): boolean {
    return this.getTierConfig().alerts;
  }

  /**
   * Create or upgrade subscription
   */
  createSubscription(
    tier: SubscriptionTier,
    paymentMethod: PaymentMethod,
    options?: {
      stripeSubscriptionId?: string;
      txHash?: string;
      autoRenew?: boolean;
    }
  ): Subscription {
    const subscription: Subscription = {
      id: `sub_${Date.now()}`,
      tier,
      paymentMethod,
      status: 'active',
      startDate: Date.now(),
      endDate: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days from now
      autoRenew: options?.autoRenew ?? true,
      stripeSubscriptionId: options?.stripeSubscriptionId,
      txHash: options?.txHash,
    };

    this.saveSubscription(subscription);
    return subscription;
  }

  /**
   * Cancel subscription
   */
  cancelSubscription(): void {
    const subscription = this.getSubscription();
    if (!subscription) return;

    subscription.status = 'cancelled';
    subscription.autoRenew = false;
    this.saveSubscription(subscription);
  }

  /**
   * Reactivate subscription
   */
  reactivateSubscription(): void {
    const subscription = this.getSubscription();
    if (!subscription) return;

    subscription.status = 'active';
    subscription.autoRenew = true;
    this.saveSubscription(subscription);
  }

  /**
   * Update payment method
   */
  updatePaymentMethod(
    paymentMethod: PaymentMethod,
    options?: {
      stripeSubscriptionId?: string;
      txHash?: string;
    }
  ): void {
    const subscription = this.getSubscription();
    if (!subscription) return;

    subscription.paymentMethod = paymentMethod;
    if (options?.stripeSubscriptionId) {
      subscription.stripeSubscriptionId = options.stripeSubscriptionId;
    }
    if (options?.txHash) {
      subscription.txHash = options.txHash;
    }
    this.saveSubscription(subscription);
  }

  /**
   * Check if subscription is active
   */
  isActive(): boolean {
    const subscription = this.getSubscription();
    if (!subscription) return false;
    if (subscription.status !== 'active') return false;
    if (subscription.endDate && subscription.endDate < Date.now()) return false;
    return true;
  }

  /**
   * Get days remaining in subscription
   */
  getDaysRemaining(): number | null {
    const subscription = this.getSubscription();
    if (!subscription || !subscription.endDate) return null;
    const daysRemaining = Math.ceil((subscription.endDate - Date.now()) / (24 * 60 * 60 * 1000));
    return Math.max(0, daysRemaining);
  }

  /**
   * Save subscription to localStorage
   */
  private saveSubscription(subscription: Subscription): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(subscription));
    } catch (error) {
      console.error('Error saving subscription:', error);
    }
  }

  /**
   * Delete subscription
   */
  deleteSubscription(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.STORAGE_KEY);
  }
}

// Export singleton instance
export const subscriptionManager = new SubscriptionManager();
