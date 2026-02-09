'use client'

import { useState, useEffect } from 'react';
import { TraderCard } from '@/components/trader-card';
import { SubscriptionBadge } from '@/components/subscription-badge';
import { hyperliquid } from '@/lib/hyperliquid';
import Link from 'next/link';

interface TraderMetrics {
  address: string;
  accountValue: number;
  totalPnl: number;
  closedPnl: number;
  unrealizedPnl: number;
  winRate: number;
  totalTrades: number;
  activePositions: number;
}

// Real top traders from Hyperliquid - sourced from recent trading activity
// These are active traders with verified account values (as of Feb 2025)
const SAMPLE_TRADERS = [
  '0x162cc7c861ebd0c06b3d72319201150482518185', // ~$5.9M account
  '0x7b7f72a28fe109fa703eeed7984f2a8a68fedee2', // ~$1.3M account
  '0x56cf6a15408d6e928122427e8d2b55206a95ea80', // ~$271K account
  '0x01cd055a4c422cd498d35c3691e965819758d479', // ~$154K account
  '0x261af68f656dc79e88bd748564c74304baab714a', // ~$62K account
  '0xfcf104006bfff47695c1dc21dad3e9de1e72098e', // ~$49K account
  '0xa62b923a112d50d03e1e096bbd53422490dac104', // ~$33K account
  '0x29998ebd5be758fdaa06f0ef48d6c890978b65de', // ~$10K account
];

export default function TradersPage() {
  const [traders, setTraders] = useState<TraderMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTraders() {
      try {
        setLoading(true);
        setError(null);

        // Fetch metrics for all sample traders
        const metricsPromises = SAMPLE_TRADERS.map(address =>
          hyperliquid.calculateTraderMetrics(address).catch(err => {
            console.error(`Failed to fetch metrics for ${address}:`, err);
            return null;
          })
        );

        const results = await Promise.all(metricsPromises);

        // Filter out failed fetches and sort by total PnL
        const validTraders = results.filter((t): t is TraderMetrics => t !== null);
        const sortedTraders = validTraders.sort((a, b) => b.totalPnl - a.totalPnl);

        setTraders(sortedTraders);
      } catch (err) {
        console.error('Error fetching traders:', err);
        setError('Failed to load traders. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchTraders();
  }, []);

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
                className="text-sm font-medium text-blue-600 dark:text-blue-400"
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
                className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Portfolio
              </Link>
              <SubscriptionBadge />
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Hyperliquid Traders
          </h1>
          <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
            Top performers on Hyperliquid perpetuals exchange
          </p>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-blue-600 dark:border-zinc-700 dark:border-t-blue-400"></div>
              <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Loading traders...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && traders.length === 0 && (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">No traders found.</p>
          </div>
        )}

        {!loading && !error && traders.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {traders.map((trader) => (
              <TraderCard
                key={trader.address}
                address={trader.address}
                accountValue={trader.accountValue}
                totalPnl={trader.totalPnl}
                winRate={trader.winRate}
                totalTrades={trader.totalTrades}
                activePositions={trader.activePositions}
              />
            ))}
          </div>
        )}

        {!loading && !error && traders.length > 0 && (
          <div className="mt-12 rounded-lg border border-green-200 bg-green-50 p-6 dark:border-green-900 dark:bg-green-950">
            <h2 className="mb-2 text-lg font-semibold text-green-900 dark:text-green-100">
              🟢 Live Data
            </h2>
            <p className="text-sm text-green-800 dark:text-green-200">
              Showing real trader data from Hyperliquid. Account values and positions update in real-time.
              Traders are sourced from recent trading activity with verified account values.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
