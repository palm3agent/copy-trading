'use client'

import { useState, useEffect } from 'react';
import { hyperliquid } from '@/lib/hyperliquid';
import type { Position, UserFill } from '@/lib/hyperliquid';
import { copyAllocations } from '@/lib/copy-allocations';
import Link from 'next/link';
import { useParams } from 'next/navigation';

interface TraderProfile {
  address: string;
  accountValue: number;
  totalPnl: number;
  closedPnl: number;
  unrealizedPnl: number;
  winRate: number;
  totalTrades: number;
  activePositions: number;
  positions: Position[];
  recentFills: UserFill[];
}

export default function TraderProfilePage() {
  const params = useParams();
  const address = params.address as string;

  const [profile, setProfile] = useState<TraderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copyAmount, setCopyAmount] = useState('');
  const [maxPositionSize, setMaxPositionSize] = useState('100');
  const [stopLoss, setStopLoss] = useState('');
  const [assetFilters, setAssetFilters] = useState('');
  const [delaySeconds, setDelaySeconds] = useState('0');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    async function fetchTraderProfile() {
      if (!address) return;

      try {
        setLoading(true);
        setError(null);

        const [metrics, stats] = await Promise.all([
          hyperliquid.calculateTraderMetrics(address),
          hyperliquid.getTraderStats(address)
        ]);

        setProfile({
          address,
          accountValue: metrics.accountValue,
          totalPnl: metrics.totalPnl,
          closedPnl: metrics.closedPnl,
          unrealizedPnl: metrics.unrealizedPnl,
          winRate: metrics.winRate,
          totalTrades: metrics.totalTrades,
          activePositions: metrics.activePositions,
          positions: stats.positions,
          recentFills: stats.recentFills,
        });

        // Check if already copying this trader
        setIsCopying(copyAllocations.isCopyingTrader('hyperliquid', address));
      } catch (err) {
        console.error('Error fetching trader profile:', err);
        setError('Failed to load trader profile. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchTraderProfile();
  }, [address]);

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };
  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const handleCopyTrader = () => {
    setShowCopyModal(true);
  };

  const handleConfirmCopy = () => {
    try {
      const amount = parseFloat(copyAmount);
      if (amount <= 0) {
        return;
      }

      // Build settings object
      const settings: {
        maxPositionSize?: number;
        stopLossOverride?: number;
        assetFilters?: string[];
        delaySeconds?: number;
      } = {};

      if (maxPositionSize) {
        const maxPos = parseFloat(maxPositionSize);
        if (maxPos > 0 && maxPos <= 100) {
          settings.maxPositionSize = maxPos;
        }
      }

      if (stopLoss) {
        const sl = parseFloat(stopLoss);
        if (sl > 0 && sl <= 100) {
          settings.stopLossOverride = sl;
        }
      }

      if (assetFilters) {
        const filters = assetFilters
          .split(',')
          .map(s => s.trim())
          .filter(s => s.length > 0);
        if (filters.length > 0) {
          settings.assetFilters = filters;
        }
      }

      if (delaySeconds) {
        const delay = parseInt(delaySeconds);
        if (delay >= 0) {
          settings.delaySeconds = delay;
        }
      }

      // Create allocation with settings
      copyAllocations.createAllocation('hyperliquid', address, amount, settings);

      // Update UI state
      setIsCopying(true);
      setCopySuccess(true);
      setShowCopyModal(false);
      setCopyAmount('');
      setMaxPositionSize('100');
      setStopLoss('');
      setAssetFilters('');
      setDelaySeconds('0');
      setShowAdvanced(false);

      // Show success message briefly
      setTimeout(() => {
        setCopySuccess(false);
      }, 3000);
    } catch (err) {
      console.error('Error creating allocation:', err);
      alert('Failed to create allocation. You may already be copying this trader.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
        <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/traders" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              ← Back to Traders
            </Link>
          </div>
        </header>
        <main className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-blue-600 dark:border-zinc-700 dark:border-t-blue-400"></div>
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Loading trader profile...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
        <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <Link href="/traders" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              ← Back to Traders
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {error || 'Trader not found'}
          </div>
        </main>
      </div>
    );
  }

  const pnlColor = profile.totalPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/traders" className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            ← Back to Traders
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Trader Header */}
        <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Trader Profile
            </h1>
            <p className="mt-2 font-mono text-lg text-zinc-600 dark:text-zinc-400">
              {address}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <button
              onClick={handleCopyTrader}
              disabled={isCopying}
              className="rounded-lg bg-blue-600 px-6 py-3 text-lg font-medium text-white transition-colors hover:bg-blue-700 disabled:bg-zinc-400 disabled:cursor-not-allowed dark:disabled:bg-zinc-600"
            >
              {isCopying ? 'Already Copying' : 'Copy This Trader'}
            </button>
            {copySuccess && (
              <p className="text-sm text-green-600 dark:text-green-400">
                ✓ Successfully allocated to copy this trader!
              </p>
            )}
          </div>
        </div>

        {/* Performance Stats */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Account Value</div>
            <div className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatCurrency(profile.accountValue)}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Total P&L</div>
            <div className={`mt-2 text-3xl font-bold ${pnlColor}`}>
              {formatCurrency(profile.totalPnl)}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Win Rate</div>
            <div className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              {formatPercent(profile.winRate)}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Total Trades</div>
            <div className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              {profile.totalTrades}
            </div>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Closed P&L</div>
            <div className={`mt-1 text-xl font-semibold ${profile.closedPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {formatCurrency(profile.closedPnl)}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Unrealized P&L</div>
            <div className={`mt-1 text-xl font-semibold ${profile.unrealizedPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {formatCurrency(profile.unrealizedPnl)}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Active Positions</div>
            <div className="mt-1 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              {profile.activePositions}
            </div>
          </div>
        </div>

        {/* Current Positions */}
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Current Positions
          </h2>
          {profile.positions.length === 0 ? (
            <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-zinc-600 dark:text-zinc-400">No active positions</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              <table className="w-full bg-white dark:bg-zinc-900">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800">
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Asset</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Side</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">Size</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">Entry Price</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">Unrealized P&L</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">Leverage</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.positions.map((position, idx) => {
                    const size = parseFloat(position.szi);
                    const side = size > 0 ? 'Long' : 'Short';
                    const sideColor = size > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
                    const unrealizedPnl = parseFloat(position.unrealizedPnl);
                    const pnlColor = unrealizedPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

                    return (
                      <tr key={idx} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
                        <td className="px-6 py-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {position.coin}
                        </td>
                        <td className={`px-6 py-4 text-sm font-medium ${sideColor}`}>
                          {side}
                        </td>
                        <td className="px-6 py-4 text-right text-sm text-zinc-900 dark:text-zinc-100">
                          {Math.abs(size).toFixed(4)}
                        </td>
                        <td className="px-6 py-4 text-right text-sm text-zinc-900 dark:text-zinc-100">
                          {formatCurrency(parseFloat(position.entryPx))}
                        </td>
                        <td className={`px-6 py-4 text-right text-sm font-medium ${pnlColor}`}>
                          {formatCurrency(unrealizedPnl)}
                        </td>
                        <td className="px-6 py-4 text-right text-sm text-zinc-900 dark:text-zinc-100">
                          {typeof position.leverage.value === 'number' ? position.leverage.value.toFixed(1) : parseFloat(position.leverage.value).toFixed(1)}x
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Trades */}
        <div className="mb-8">
          <h2 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Recent Trades
          </h2>
          {profile.recentFills.length === 0 ? (
            <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p className="text-zinc-600 dark:text-zinc-400">No recent trades</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              <table className="w-full bg-white dark:bg-zinc-900">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800">
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Date</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Asset</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-zinc-900 dark:text-zinc-100">Side</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">Size</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">Price</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-zinc-900 dark:text-zinc-100">Closed P&L</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.recentFills.map((fill, idx) => {
                    const closedPnl = parseFloat(fill.closedPnl);
                    const pnlColor = closedPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
                    const sideColor = fill.side === 'B' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
                    const date = new Date(typeof fill.time === 'number' ? fill.time : parseInt(fill.time));

                    return (
                      <tr key={idx} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
                        <td className="px-6 py-4 text-sm text-zinc-600 dark:text-zinc-400">
                          {date.toLocaleDateString()} {date.toLocaleTimeString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {fill.coin}
                        </td>
                        <td className={`px-6 py-4 text-sm font-medium ${sideColor}`}>
                          {fill.side === 'B' ? 'Buy' : 'Sell'}
                        </td>
                        <td className="px-6 py-4 text-right text-sm text-zinc-900 dark:text-zinc-100">
                          {parseFloat(fill.sz).toFixed(4)}
                        </td>
                        <td className="px-6 py-4 text-right text-sm text-zinc-900 dark:text-zinc-100">
                          {formatCurrency(parseFloat(fill.px))}
                        </td>
                        <td className={`px-6 py-4 text-right text-sm font-medium ${pnlColor}`}>
                          {formatCurrency(closedPnl)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Copy Modal */}
      {showCopyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="mb-4 text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Copy Trader
            </h3>
            <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
              Set the amount of capital you want to allocate to copying {formatAddress(address)}
            </p>
            <div className="mb-4">
              <label htmlFor="copyAmount" className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Allocation Amount (USD)
              </label>
              <input
                id="copyAmount"
                type="number"
                value={copyAmount}
                onChange={(e) => setCopyAmount(e.target.value)}
                placeholder="1000"
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>

            {/* Advanced Settings Toggle */}
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="mb-4 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              {showAdvanced ? '▼ Hide Advanced Settings' : '▶ Show Advanced Settings'}
            </button>

            {/* Advanced Settings */}
            {showAdvanced && (
              <div className="mb-4 space-y-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
                <div>
                  <label htmlFor="maxPositionSize" className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    Max Position Size (% of allocation)
                  </label>
                  <input
                    id="maxPositionSize"
                    type="number"
                    value={maxPositionSize}
                    onChange={(e) => setMaxPositionSize(e.target.value)}
                    placeholder="100"
                    min="1"
                    max="100"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  />
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Limit individual positions to this % of your total allocation (default: 100%)
                  </p>
                </div>

                <div>
                  <label htmlFor="stopLoss" className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    Stop Loss Override (%)
                  </label>
                  <input
                    id="stopLoss"
                    type="number"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                    placeholder="20"
                    min="1"
                    max="100"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  />
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Automatically stop copying if total loss exceeds this % (optional)
                  </p>
                </div>

                <div>
                  <label htmlFor="assetFilters" className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    Asset Filters
                  </label>
                  <input
                    id="assetFilters"
                    type="text"
                    value={assetFilters}
                    onChange={(e) => setAssetFilters(e.target.value)}
                    placeholder="BTC, ETH, SOL"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  />
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Only copy trades for these assets (comma-separated, leave empty for all)
                  </p>
                </div>

                <div>
                  <label htmlFor="delaySeconds" className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    Execution Delay (seconds)
                  </label>
                  <input
                    id="delaySeconds"
                    type="number"
                    value={delaySeconds}
                    onChange={(e) => setDelaySeconds(e.target.value)}
                    placeholder="0"
                    min="0"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  />
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Wait this many seconds before copying a trade (default: 0 for immediate)
                  </p>
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowCopyModal(false)}
                className="flex-1 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmCopy}
                disabled={!copyAmount || parseFloat(copyAmount) <= 0}
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-700 dark:disabled:text-zinc-500"
              >
                Confirm Copy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
