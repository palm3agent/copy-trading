'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  subscriptionManager,
  SUBSCRIPTION_TIERS,
  type Subscription,
  type SubscriptionTier,
  type PaymentMethod,
} from '@/lib/subscription';

export default function SettingsPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [currentTier, setCurrentTier] = useState<SubscriptionTier>('free');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>('pro');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('usdc');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Load subscription from localStorage on mount
  useEffect(() => {
    const sub = subscriptionManager.getSubscription();
    const tier = subscriptionManager.getTier();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSubscription(sub);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentTier(tier);
  }, []);

  const loadSubscription = () => {
    const sub = subscriptionManager.getSubscription();
    const tier = subscriptionManager.getTier();
    setSubscription(sub);
    setCurrentTier(tier);
  };

  const handleUpgrade = (tier: SubscriptionTier) => {
    setSelectedTier(tier);
    setShowUpgradeModal(true);
  };

  const handleConfirmUpgrade = async () => {
    setProcessingPayment(true);

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Create subscription based on payment method
    if (selectedPaymentMethod === 'stripe') {
      subscriptionManager.createSubscription(selectedTier, 'stripe', {
        stripeSubscriptionId: `stripe_sub_${Date.now()}`,
        autoRenew: true,
      });
    } else {
      subscriptionManager.createSubscription(selectedTier, 'usdc', {
        txHash: `0x${Math.random().toString(16).slice(2)}`,
        autoRenew: true,
      });
    }

    setProcessingPayment(false);
    setPaymentSuccess(true);
    loadSubscription();

    setTimeout(() => {
      setShowUpgradeModal(false);
      setPaymentSuccess(false);
    }, 2000);
  };

  const handleCancelSubscription = () => {
    if (!window.confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      return;
    }

    subscriptionManager.cancelSubscription();
    loadSubscription();
  };

  const handleReactivate = () => {
    subscriptionManager.reactivateSubscription();
    loadSubscription();
  };

  const daysRemaining = subscriptionManager.getDaysRemaining();
  const isActive = subscriptionManager.isActive();

  return (
    <div className="min-h-screen bg-white dark:bg-black p-8">
      {/* Header */}
      <header className="mb-8 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div className="flex gap-4 items-center">
          <Link href="/" className="text-blue-600 hover:text-blue-700">
            Home
          </Link>
          <Link href="/portfolio" className="text-blue-600 hover:text-blue-700">
            Portfolio
          </Link>
          <Link href="/traders" className="text-blue-600 hover:text-blue-700">
            Traders
          </Link>
          <Link href="/predictors" className="text-blue-600 hover:text-blue-700">
            Predictors
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Subscription Settings</h1>
        <p className="text-zinc-600 dark:text-zinc-400 mb-8">
          Manage your subscription and access premium features
        </p>

        {/* Current Subscription Status */}
        <div className="bg-zinc-50 dark:bg-zinc-900 rounded-lg p-6 mb-8 border border-zinc-200 dark:border-zinc-800">
          <h2 className="text-xl font-semibold mb-4">Current Plan</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">{SUBSCRIPTION_TIERS[currentTier].name}</p>
              <p className="text-zinc-600 dark:text-zinc-400">
                ${SUBSCRIPTION_TIERS[currentTier].price}/month
              </p>
              {subscription && isActive && (
                <p className="text-sm text-zinc-500 mt-2">
                  {daysRemaining !== null && `${daysRemaining} days remaining`}
                  {subscription.status === 'cancelled' && ' (Cancelled - access until end of period)'}
                </p>
              )}
            </div>
            <div className="text-right">
              {currentTier !== 'free' && subscription?.status === 'active' && (
                <button
                  onClick={handleCancelSubscription}
                  className="px-4 py-2 text-red-600 hover:text-red-700 border border-red-300 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  Cancel Subscription
                </button>
              )}
              {currentTier !== 'free' && subscription?.status === 'cancelled' && (
                <button
                  onClick={handleReactivate}
                  className="px-4 py-2 text-green-600 hover:text-green-700 border border-green-300 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20"
                >
                  Reactivate
                </button>
              )}
            </div>
          </div>

          {/* Current Features */}
          <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-700">
            <p className="text-sm font-medium mb-2">Your Features:</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SUBSCRIPTION_TIERS[currentTier].features.map((feature, idx) => (
                <li key={idx} className="text-sm text-zinc-600 dark:text-zinc-400 flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Subscription Tiers */}
        <h2 className="text-2xl font-semibold mb-6">Available Plans</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {(Object.keys(SUBSCRIPTION_TIERS) as SubscriptionTier[]).map((tier) => {
            const config = SUBSCRIPTION_TIERS[tier];
            const isCurrent = tier === currentTier;

            return (
              <div
                key={tier}
                className={`border rounded-lg p-6 ${
                  isCurrent
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-zinc-200 dark:border-zinc-800'
                }`}
              >
                <div className="mb-4">
                  <h3 className="text-xl font-bold">{config.name}</h3>
                  <p className="text-3xl font-bold mt-2">
                    ${config.price}
                    <span className="text-sm font-normal text-zinc-500">/month</span>
                  </p>
                </div>

                <ul className="space-y-2 mb-6">
                  {config.features.map((feature, idx) => (
                    <li key={idx} className="text-sm text-zinc-600 dark:text-zinc-400 flex items-start gap-2">
                      <span className="text-green-600 mt-0.5">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {isCurrent ? (
                  <button
                    disabled
                    className="w-full py-2 px-4 bg-zinc-300 text-zinc-600 rounded-lg cursor-not-allowed"
                  >
                    Current Plan
                  </button>
                ) : tier === 'free' ? (
                  <button
                    disabled
                    className="w-full py-2 px-4 bg-zinc-200 text-zinc-500 rounded-lg cursor-not-allowed"
                  >
                    Downgrade to Free
                  </button>
                ) : (
                  <button
                    onClick={() => handleUpgrade(tier)}
                    className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Upgrade to {config.name}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Payment Info */}
        {subscription && subscription.paymentMethod && (
          <div className="bg-zinc-50 dark:bg-zinc-900 rounded-lg p-6 border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-xl font-semibold mb-4">Payment Information</h2>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Payment Method:</span>{' '}
                {subscription.paymentMethod === 'stripe' ? 'Credit Card (Stripe)' : 'USDC on Base'}
              </p>
              {subscription.stripeSubscriptionId && (
                <p>
                  <span className="font-medium">Stripe ID:</span> {subscription.stripeSubscriptionId}
                </p>
              )}
              {subscription.txHash && (
                <p>
                  <span className="font-medium">Transaction Hash:</span>{' '}
                  <code className="bg-zinc-200 dark:bg-zinc-800 px-2 py-1 rounded text-xs">
                    {subscription.txHash}
                  </code>
                </p>
              )}
              <p>
                <span className="font-medium">Auto-Renew:</span>{' '}
                {subscription.autoRenew ? 'Enabled' : 'Disabled'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => !processingPayment && setShowUpgradeModal(false)}
        >
          <div
            className="bg-white dark:bg-zinc-900 rounded-lg p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold mb-4">
              Upgrade to {SUBSCRIPTION_TIERS[selectedTier].name}
            </h3>

            {paymentSuccess ? (
              <div className="text-center py-8">
                <div className="text-green-600 text-5xl mb-4">✓</div>
                <p className="text-lg font-semibold">Subscription Activated!</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
                  Your {SUBSCRIPTION_TIERS[selectedTier].name} subscription is now active.
                </p>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <p className="text-2xl font-bold mb-2">
                    ${SUBSCRIPTION_TIERS[selectedTier].price}/month
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Billed monthly • Cancel anytime
                  </p>
                </div>

                {/* Payment Method Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Payment Method</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="usdc"
                        checked={selectedPaymentMethod === 'usdc'}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value as PaymentMethod)}
                      />
                      <div>
                        <p className="font-medium">USDC on Base</p>
                        <p className="text-xs text-zinc-500">Lower fees, instant confirmation</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 p-3 border border-zinc-200 dark:border-zinc-700 rounded-lg cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="stripe"
                        checked={selectedPaymentMethod === 'stripe'}
                        onChange={(e) => setSelectedPaymentMethod(e.target.value as PaymentMethod)}
                      />
                      <div>
                        <p className="font-medium">Credit Card (Stripe)</p>
                        <p className="text-xs text-zinc-500">Traditional payment</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowUpgradeModal(false)}
                    disabled={processingPayment}
                    className="flex-1 py-2 px-4 border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmUpgrade}
                    disabled={processingPayment}
                    className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processingPayment ? 'Processing...' : 'Confirm Payment'}
                  </button>
                </div>

                <p className="text-xs text-zinc-500 mt-4 text-center">
                  This is a demo payment flow. No actual charges will be made.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
