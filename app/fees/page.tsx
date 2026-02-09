'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { performanceFees, type AllocationPerformance } from '@/lib/performance-fees';
import { PerformanceStats } from '@/components/performance-fees-card';

export default function PerformanceFeesPage() {
  const [performances, setPerformances] = useState<AllocationPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingFee, setProcessingFee] = useState<string | null>(null);

  useEffect(() => {
    loadPerformances();
  }, []);

  const loadPerformances = () => {
    const allPerformances = performanceFees.getAllPerformance();
    setPerformances(allPerformances);
    setLoading(false);
  };

  const handleApplyFee = async (allocationId: string) => {
    setProcessingFee(allocationId);
    try {
      performanceFees.applyFee(allocationId);
      loadPerformances();
      alert('Performance fee calculated and added to unpaid fees');
    } catch (error) {
      console.error('Error applying fee:', error);
      alert('Failed to apply fee');
    } finally {
      setProcessingFee(null);
    }
  };

  const handleMarkPaid = async (allocationId: string) => {
    const performance = performances.find(p => p.allocationId === allocationId);
    if (!performance) return;

    const amount = prompt(`Enter amount paid (unpaid: $${performance.unpaidFees.toFixed(2)}):`);
    if (!amount) return;

    const amountPaid = parseFloat(amount);
    if (isNaN(amountPaid) || amountPaid <= 0) {
      alert('Invalid amount');
      return;
    }

    try {
      performanceFees.markFeesPaid(allocationId, amountPaid);
      loadPerformances();
      alert('Payment recorded successfully');
    } catch (error) {
      console.error('Error marking fees paid:', error);
      alert('Failed to record payment');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const stats = performanceFees.getAggregateStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <div className="container mx-auto max-w-7xl p-6">
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="container mx-auto max-w-7xl p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4 flex items-center gap-4">
            <Link
              href="/"
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              ← Home
            </Link>
            <Link
              href="/portfolio"
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Portfolio
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Performance Fees</h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Track performance fees across all copy trading allocations
          </p>
        </div>

        {/* Aggregate Stats */}
        <div className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">Overall Performance</h2>
          <PerformanceStats
            realizedPnl={stats.totalRealizedPnl}
            unrealizedPnl={stats.totalUnrealizedPnl}
            roi={stats.averageRoi}
            totalFeesCharged={stats.totalFeesCharged}
            unpaidFees={stats.totalUnpaidFees}
          />
        </div>

        {/* Info Box */}
        <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-900/20">
          <div className="flex items-start gap-3">
            <div className="text-blue-600 dark:text-blue-400">ℹ️</div>
            <div className="flex-1">
              <div className="text-sm font-medium text-blue-900 dark:text-blue-300">
                High Water Mark Fee System
              </div>
              <div className="mt-1 text-xs text-blue-700 dark:text-blue-400">
                Performance fees are calculated only on NEW profits above your previous high.
                This ensures you never pay fees twice on the same profits. The default fee rate is 15%
                of realized profits.
              </div>
            </div>
          </div>
        </div>

        {/* Performance Table */}
        {performances.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-700 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">No performance data yet.</p>
            <p className="mt-2 text-sm text-zinc-500">
              Performance tracking begins when you create a copy allocation.
            </p>
            <div className="mt-6">
              <Link
                href="/traders"
                className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
              >
                Browse Traders
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                    Platform
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                    Trader
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                    Realized P&L
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                    High Water Mark
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                    Total Fees
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                    Unpaid Fees
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-zinc-600 dark:text-zinc-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {performances.map((perf) => {
                  const feeCalc = performanceFees.calculateFee(perf.allocationId);

                  return (
                    <tr
                      key={perf.allocationId}
                      className="border-b border-zinc-200 last:border-0 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                            perf.platform === 'hyperliquid'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                              : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                          }`}
                        >
                          {perf.platform === 'hyperliquid' ? 'Hyperliquid' : 'Polymarket'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/trader/${perf.traderAddress}`}
                          className="font-mono text-sm text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {formatAddress(perf.traderAddress)}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={perf.realizedPnl >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {formatCurrency(perf.realizedPnl)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-zinc-700 dark:text-zinc-300">
                        {formatCurrency(perf.highWaterMark)}
                      </td>
                      <td className="px-4 py-3 text-right text-zinc-700 dark:text-zinc-300">
                        {formatCurrency(perf.totalFeesCharged)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={perf.unpaidFees > 0 ? 'text-orange-600' : 'text-zinc-600'}>
                          {formatCurrency(perf.unpaidFees)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          {feeCalc && feeCalc.feeOwed > 0 && (
                            <button
                              onClick={() => handleApplyFee(perf.allocationId)}
                              disabled={processingFee === perf.allocationId}
                              className="text-sm text-blue-600 hover:text-blue-700 disabled:text-zinc-400 dark:text-blue-400 dark:hover:text-blue-300"
                            >
                              {processingFee === perf.allocationId ? 'Processing...' : 'Apply Fee'}
                            </button>
                          )}
                          {perf.unpaidFees > 0 && (
                            <button
                              onClick={() => handleMarkPaid(perf.allocationId)}
                              className="text-sm text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-8 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-700 dark:bg-zinc-900">
          <h3 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-100">How Performance Fees Work</h3>
          <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <p>
              <strong>High Water Mark:</strong> Fees are only charged on profits above your previous highest
              realized P&L. This means if you had a peak of $1,000 profit and then lost some, you won&apos;t pay
              fees again until you exceed $1,000.
            </p>
            <p>
              <strong>Fee Rate:</strong> Default is 15% of realized profits. This only applies to NEW profits
              above the high water mark.
            </p>
            <p>
              <strong>Applying Fees:</strong> Click &quot;Apply Fee&quot; to calculate and add fees to your unpaid balance.
              This updates your high water mark.
            </p>
            <p>
              <strong>Paying Fees:</strong> Click &quot;Mark Paid&quot; to record a payment and reduce your unpaid fee balance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
