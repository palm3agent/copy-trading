'use client'

import { useState } from 'react';
import { SubscriptionBadge } from '@/components/subscription-badge';
import { hyperliquid } from '@/lib/hyperliquid';
import { polymarket } from '@/lib/polymarket';
import Link from 'next/link';

interface TraderMetrics {
  address: string;
  accountValue: number | string;
  totalPnl: number;
  closedPnl: number;
  unrealizedPnl: number;
  winRate: number;
  totalTrades: number;
  activePositions: number;
}

interface PredictorMetrics {
  address: string;
  totalValue: number; // matches polymarket API response
  totalPnl: number;
  realizedPnl: number;
  unrealizedPnl: number;
  accuracy: number;
  totalRoi: number;
  totalPositions: number;
  activePositions: number;
}

type Platform = 'hyperliquid' | 'polymarket';

export default function ComparePage() {
  const [platform, setPlatform] = useState<Platform>('hyperliquid');
  const [addresses, setAddresses] = useState<string[]>(['', '']);
  const [metrics, setMetrics] = useState<(TraderMetrics | PredictorMetrics | null)[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddressChange = (index: number, value: string) => {
    const newAddresses = [...addresses];
    newAddresses[index] = value;
    setAddresses(newAddresses);
  };

  const addAddressField = () => {
    if (addresses.length < 3) {
      setAddresses([...addresses, '']);
    }
  };

  const removeAddressField = (index: number) => {
    if (addresses.length > 2) {
      const newAddresses = addresses.filter((_, i) => i !== index);
      setAddresses(newAddresses);
      const newMetrics = metrics.filter((_, i) => i !== index);
      setMetrics(newMetrics);
    }
  };

  const handleCompare = async () => {
    const validAddresses = addresses.filter(addr => addr.trim() !== '');

    if (validAddresses.length < 2) {
      setError('Please enter at least 2 addresses to compare');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const metricsPromises = validAddresses.map(async (address) => {
        try {
          if (platform === 'hyperliquid') {
            return await hyperliquid.calculateTraderMetrics(address);
          } else {
            return await polymarket.calculatePredictorMetrics(address);
          }
        } catch (err) {
          console.error(`Failed to fetch metrics for ${address}:`, err);
          return null;
        }
      });

      const results = await Promise.all(metricsPromises);
      setMetrics(results);
    } catch (err) {
      console.error('Error comparing:', err);
      setError('Failed to fetch comparison data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number | string) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numValue);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const isTraderMetrics = (m: TraderMetrics | PredictorMetrics): m is TraderMetrics => {
    return 'winRate' in m;
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Copy Trading Platform
            </Link>
            <nav className="flex gap-6 items-center">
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
                href="/portfolio"
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Portfolio
              </Link>
              <Link
                href="/compare"
                className="text-sm font-medium text-blue-600 dark:text-blue-400"
              >
                Compare
              </Link>
              <SubscriptionBadge />
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Compare Traders
          </h1>
          <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
            Side-by-side comparison of trader performance metrics
          </p>
        </div>

        <div className="mb-8 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Platform
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="platform"
                  value="hyperliquid"
                  checked={platform === 'hyperliquid'}
                  onChange={(e) => {
                    setPlatform(e.target.value as Platform);
                    setMetrics([]);
                  }}
                  className="mr-2"
                />
                <span className="text-sm text-zinc-700 dark:text-zinc-300">Hyperliquid</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="platform"
                  value="polymarket"
                  checked={platform === 'polymarket'}
                  onChange={(e) => {
                    setPlatform(e.target.value as Platform);
                    setMetrics([]);
                  }}
                  className="mr-2"
                />
                <span className="text-sm text-zinc-700 dark:text-zinc-300">Polymarket</span>
              </label>
            </div>
          </div>

          <div className="space-y-3">
            {addresses.map((address, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  placeholder={`${platform === 'hyperliquid' ? 'Trader' : 'Predictor'} address ${index + 1}`}
                  value={address}
                  onChange={(e) => handleAddressChange(index, e.target.value)}
                  className="flex-1 rounded-lg border border-zinc-300 px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                />
                {addresses.length > 2 && (
                  <button
                    onClick={() => removeAddressField(index)}
                    className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {addresses.length < 3 && (
            <button
              onClick={addAddressField}
              className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              + Add another address
            </button>
          )}

          <button
            onClick={handleCompare}
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {loading ? 'Loading...' : 'Compare'}
          </button>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
              {error}
            </div>
          )}
        </div>

        {metrics.length > 0 && metrics.some(m => m !== null) && (
          <div className="rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800">
                    <th className="p-4 text-left text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                      Metric
                    </th>
                    {metrics.map((metric, index) => (
                      <th
                        key={index}
                        className="p-4 text-left text-xs font-medium uppercase tracking-wider text-zinc-600 dark:text-zinc-400"
                      >
                        {metric ? (
                          <div className="font-mono text-sm normal-case">
                            {metric.address.slice(0, 6)}...{metric.address.slice(-4)}
                          </div>
                        ) : (
                          <span className="text-red-600 dark:text-red-400">Failed</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {platform === 'hyperliquid' ? (
                    <>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Account Value
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm text-zinc-700 dark:text-zinc-300">
                            {metric && isTraderMetrics(metric)
                              ? formatCurrency(metric.accountValue)
                              : '—'}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Total P&L
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm">
                            {metric ? (
                              <span
                                className={
                                  metric.totalPnl >= 0
                                    ? 'font-semibold text-green-600 dark:text-green-400'
                                    : 'font-semibold text-red-600 dark:text-red-400'
                                }
                              >
                                {formatCurrency(metric.totalPnl)}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Closed P&L
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm">
                            {metric && isTraderMetrics(metric) ? (
                              <span
                                className={
                                  metric.closedPnl >= 0
                                    ? 'text-green-600 dark:text-green-400'
                                    : 'text-red-600 dark:text-red-400'
                                }
                              >
                                {formatCurrency(metric.closedPnl)}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Unrealized P&L
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm">
                            {metric && isTraderMetrics(metric) ? (
                              <span
                                className={
                                  metric.unrealizedPnl >= 0
                                    ? 'text-green-600 dark:text-green-400'
                                    : 'text-red-600 dark:text-red-400'
                                }
                              >
                                {formatCurrency(metric.unrealizedPnl)}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Win Rate
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm text-zinc-700 dark:text-zinc-300">
                            {metric && isTraderMetrics(metric) ? formatPercent(metric.winRate) : '—'}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Total Trades
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm text-zinc-700 dark:text-zinc-300">
                            {metric && isTraderMetrics(metric) ? metric.totalTrades : '—'}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Active Positions
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm text-zinc-700 dark:text-zinc-300">
                            {metric && isTraderMetrics(metric) ? metric.activePositions : '—'}
                          </td>
                        ))}
                      </tr>
                    </>
                  ) : (
                    <>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Portfolio Value
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm text-zinc-700 dark:text-zinc-300">
                            {metric && !isTraderMetrics(metric)
                              ? formatCurrency(metric.totalValue)
                              : '—'}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Total P&L
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm">
                            {metric ? (
                              <span
                                className={
                                  metric.totalPnl >= 0
                                    ? 'font-semibold text-green-600 dark:text-green-400'
                                    : 'font-semibold text-red-600 dark:text-red-400'
                                }
                              >
                                {formatCurrency(metric.totalPnl)}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Accuracy
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm text-zinc-700 dark:text-zinc-300">
                            {metric && !isTraderMetrics(metric)
                              ? formatPercent(metric.accuracy)
                              : '—'}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          ROI
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm">
                            {metric && !isTraderMetrics(metric) ? (
                              <span
                                className={
                                  metric.totalRoi >= 0
                                    ? 'text-green-600 dark:text-green-400'
                                    : 'text-red-600 dark:text-red-400'
                                }
                              >
                                {formatPercent(metric.totalRoi)}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-zinc-100 dark:border-zinc-800">
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Total Positions
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm text-zinc-700 dark:text-zinc-300">
                            {metric && !isTraderMetrics(metric) ? metric.totalPositions : '—'}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="p-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          Active Positions
                        </td>
                        {metrics.map((metric, index) => (
                          <td key={index} className="p-4 text-sm text-zinc-700 dark:text-zinc-300">
                            {metric && !isTraderMetrics(metric) ? metric.activePositions : '—'}
                          </td>
                        ))}
                      </tr>
                    </>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
              <div className="flex gap-2">
                {metrics.map((metric, index) => {
                  if (!metric) return null;
                  return (
                    <Link
                      key={index}
                      href={`/trader/${metric.address}`}
                      className="flex-1 rounded-lg border border-blue-600 bg-white px-4 py-2 text-center text-sm font-medium text-blue-600 hover:bg-blue-50 dark:bg-zinc-900 dark:text-blue-400 dark:hover:bg-blue-950"
                    >
                      View Full Profile
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
