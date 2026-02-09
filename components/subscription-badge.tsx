'use client';

import { useEffect, useState } from 'react';
import { subscriptionManager, SUBSCRIPTION_TIERS, type SubscriptionTier } from '@/lib/subscription';
import Link from 'next/link';

/**
 * Subscription Badge Component
 *
 * Displays current subscription tier with link to settings.
 * Can be placed in navigation headers.
 */
export function SubscriptionBadge() {
  const [tier, setTier] = useState<SubscriptionTier>('free');
  const [remainingSlots, setRemainingSlots] = useState<number | 'unlimited'>(1);

  // Load subscription data from localStorage on mount
  useEffect(() => {
    const currentTier = subscriptionManager.getTier();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTier(currentTier);

    // Calculate remaining slots based on active allocations
    if (typeof window !== 'undefined') {
      try {
        const allocations = JSON.parse(localStorage.getItem('copy_allocations') || '[]');
        const activeCount = allocations.filter((a: { status: string }) => a.status === 'active').length;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRemainingSlots(subscriptionManager.getRemainingSlots(activeCount));
      } catch (error) {
        console.error('Error loading allocations:', error);
      }
    }
  }, []);

  const tierColors = {
    free: 'bg-zinc-100 text-zinc-700 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
    pro: 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700',
    elite: 'bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700',
  };

  return (
    <Link
      href="/settings"
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border ${tierColors[tier]} hover:opacity-80 transition-opacity`}
    >
      <span>{SUBSCRIPTION_TIERS[tier].name}</span>
      {tier !== 'free' && (
        <span className="text-xs opacity-75">
          {remainingSlots === 'unlimited' ? '∞' : `${remainingSlots} slots`}
        </span>
      )}
    </Link>
  );
}
