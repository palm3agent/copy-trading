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

// Sample trader addresses for demo - in production, this would come from a backend/database
const SAMPLE_TRADERS = [
  '0x010046Dbcf2bf7a0C90f3b1eca6a1a59688E911c',
  '0x00c2e3e02A3e1Bd3D4d444A6C8E3f8d5e7e9f0a1',
  '0x03b4f5e6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2',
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
          <div className="mt-12 rounded-lg border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950">
            <h2 className="mb-2 text-lg font-semibold text-blue-900 dark:text-blue-100">
              Note: Demo Data
            </h2>
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Currently showing sample traders. In production, this will fetch from a curated leaderboard
              of top performers based on multiple metrics (Sharpe ratio, consistency, drawdown, etc.).
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
