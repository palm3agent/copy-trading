'use client'

import { useState, useEffect } from 'react';
import { copyAllocations, CopyAllocation } from '@/lib/copy-allocations';
import { hyperliquid } from '@/lib/hyperliquid';
import { polymarket } from '@/lib/polymarket';
import Link from 'next/link';

interface AllocationWithStats extends CopyAllocation {
  traderName?: string;
  currentValue?: number;
  unrealizedPnl?: number;
  accountValue?: string | number;
}

export default function PortfolioPage() {
  const [allocations, setAllocations] = useState<AllocationWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Stats
  const totalAllocated = allocations
    .filter(a => a.status === 'active')
    .reduce((sum, a) => sum + a.allocationAmount, 0);

  const totalUnrealizedPnl = allocations
    .filter(a => a.status === 'active')
    .reduce((sum, a) => sum + (a.unrealizedPnl || 0), 0);

  useEffect(() => {
    async function fetchPortfolioData() {
      try {
        setLoading(true);
        setError(null);

        const allAllocations = copyAllocations.getAllocations();

        // Fetch stats for each allocation
        const allocationsWithStats = await Promise.all(
          allAllocations.map(async (allocation) => {
            try {
              if (allocation.platform === 'hyperliquid') {
                const stats = await hyperliquid.getTraderStats(allocation.traderAddress);
                return {
                  ...allocation,
                  accountValue: stats.accountValue,
                  unrealizedPnl: 0, // TODO: Calculate actual PnL from mirrored positions
                };
              } else {
                const stats = await polymarket.getPredictorStats(allocation.traderAddress);
                return {
                  ...allocation,
                  accountValue: stats.totalValue,
                  unrealizedPnl: 0, // TODO: Calculate actual PnL from mirrored positions
                };
              }
            } catch (err) {
              console.error(`Failed to fetch stats for ${allocation.traderAddress}:`, err);
              return {
                ...allocation,
                unrealizedPnl: 0,
              };
            }
          })
        );

        setAllocations(allocationsWithStats);
      } catch (err) {
        console.error('Error fetching portfolio data:', err);
        setError('Failed to load portfolio. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchPortfolioData();
  }, []);

  const handlePause = (id: string) => {
    copyAllocations.pauseAllocation(id);
    setAllocations(prev =>
      prev.map(a => a.id === id ? { ...a, status: 'paused' as const } : a)
    );
  };

  const handleResume = (id: string) => {
    copyAllocations.resumeAllocation(id);
    setAllocations(prev =>
      prev.map(a => a.id === id ? { ...a, status: 'active' as const } : a)
    );
  };

  const handleStop = (id: string) => {
    if (confirm('Are you sure you want to stop copying this trader? This action cannot be undone.')) {
      copyAllocations.stopAllocation(id);
      setAllocations(prev =>
        prev.map(a => a.id === id ? { ...a, status: 'stopped' as const } : a)
      );
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this allocation?')) {
      copyAllocations.deleteAllocation(id);
      setAllocations(prev => prev.filter(a => a.id !== id));
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Copy Trading Platform
            </Link>
            <nav className="flex gap-6">
              <Link
                href="/traders"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Traders
              </Link>
              <Link
                href="/predictors"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Predictors
              </Link>
              <Link
                href="/compare"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Compare
              </Link>
              <Link
                href="/portfolio"
                className="text-sm font-medium text-blue-600 dark:text-blue-400"
              >
                Portfolio
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
            Your Copy Trading Portfolio
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Manage your allocations and track performance
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-200 border-t-blue-600 dark:border-zinc-800 dark:border-t-blue-400"></div>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        ) : allocations.length === 0 ? (
          <div className="rounded-lg border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              You haven&apos;t started copying any traders yet.
            </p>
            <div className="mt-6 flex justify-center gap-4">
              <Link
                href="/traders"
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                Browse Traders
              </Link>
              <Link
                href="/predictors"
                className="rounded-lg bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
              >
                Browse Predictors
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Total Allocated
                </div>
                <div className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                  {formatCurrency(totalAllocated)}
                </div>
              </div>

              <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Active Copies
                </div>
                <div className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                  {allocations.filter(a => a.status === 'active').length}
                </div>
              </div>

              <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Unrealized P&L
                </div>
                <div className={`mt-2 text-2xl font-bold ${totalUnrealizedPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {formatCurrency(totalUnrealizedPnl)}
                </div>
              </div>

              <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Total Allocations
                </div>
                <div className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                  {allocations.length}
                </div>
              </div>
            </div>

            {/* Allocations Table */}
            <div className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Platform
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Trader
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Allocation
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Unrealized P&L
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {allocations.map((allocation) => (
                      <tr key={allocation.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            allocation.platform === 'hyperliquid'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                              : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                          }`}>
                            {allocation.platform === 'hyperliquid' ? 'Hyperliquid' : 'Polymarket'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Link
                            href={`/trader/${allocation.traderAddress}`}
                            className="font-mono text-sm text-blue-600 hover:underline dark:text-blue-400"
                          >
                            {formatAddress(allocation.traderAddress)}
                          </Link>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {formatCurrency(allocation.allocationAmount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                          <span className={allocation.unrealizedPnl && allocation.unrealizedPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                            {formatCurrency(allocation.unrealizedPnl || 0)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            allocation.status === 'active'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : allocation.status === 'paused'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}>
                            {allocation.status.charAt(0).toUpperCase() + allocation.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-2">
                            {allocation.status === 'active' ? (
                              <button
                                onClick={() => handlePause(allocation.id)}
                                className="text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-300"
                              >
                                Pause
                              </button>
                            ) : allocation.status === 'paused' ? (
                              <button
                                onClick={() => handleResume(allocation.id)}
                                className="text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                              >
                                Resume
                              </button>
                            ) : null}

                            {allocation.status !== 'stopped' && (
                              <button
                                onClick={() => handleStop(allocation.id)}
                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                              >
                                Stop
                              </button>
                            )}

                            <button
                              onClick={() => handleDelete(allocation.id)}
                              className="text-zinc-600 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-300"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Info Box */}
            <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>Note:</strong> P&amp;L tracking is currently in development. The values shown are placeholders.
                Full position tracking and performance analytics will be available soon.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
