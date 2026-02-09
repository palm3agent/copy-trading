'use client'

import { useState, useEffect } from 'react';
import { PredictorCard } from '@/components/predictor-card';
import { polymarket } from '@/lib/polymarket';
import Link from 'next/link';

interface PredictorMetrics {
  address: string;
  totalValue: number;
  totalPnl: number;
  realizedPnl: number;
  unrealizedPnl: number;
  accuracy: number;
  totalRoi: number;
  totalPositions: number;
  activePositions: number;
}

// Sample predictor addresses for demo - in production, this would come from a backend/database
const SAMPLE_PREDICTORS = [
  '0x2a0b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b',
  '0x1f2e3d4c5b6a798081726354647576879a0b1c2d',
  '0x9e8f7d6c5b4a392081726354647576879a0b1c2d',
];

export default function PredictorsPage() {
  const [predictors, setPredictors] = useState<PredictorMetrics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPredictors() {
      try {
        setLoading(true);
        setError(null);

        // Fetch metrics for all sample predictors
        const metricsPromises = SAMPLE_PREDICTORS.map(address =>
          polymarket.calculatePredictorMetrics(address).catch(err => {
            console.error(`Failed to fetch metrics for ${address}:`, err);
            return null;
          })
        );

        const results = await Promise.all(metricsPromises);

        // Filter out failed fetches and sort by accuracy then total ROI
        const validPredictors = results.filter((p): p is PredictorMetrics => p !== null);
        const sortedPredictors = validPredictors.sort((a, b) => {
          // Primary sort: accuracy (higher is better)
          if (Math.abs(b.accuracy - a.accuracy) > 0.01) {
            return b.accuracy - a.accuracy;
          }
          // Secondary sort: total ROI (higher is better)
          return b.totalRoi - a.totalRoi;
        });

        setPredictors(sortedPredictors);
      } catch (err) {
        console.error('Error fetching predictors:', err);
        setError('Failed to load predictors. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchPredictors();
  }, []);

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
                className="text-sm font-medium text-blue-600 dark:text-blue-400"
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
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Polymarket Predictors
          </h1>
          <p className="mt-2 text-lg text-zinc-600 dark:text-zinc-400">
            Top performers on Polymarket prediction markets
          </p>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-blue-600 dark:border-zinc-700 dark:border-t-blue-400"></div>
              <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Loading predictors...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && predictors.length === 0 && (
          <div className="rounded-lg border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-zinc-600 dark:text-zinc-400">No predictors found.</p>
          </div>
        )}

        {!loading && !error && predictors.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {predictors.map((predictor) => (
              <PredictorCard
                key={predictor.address}
                address={predictor.address}
                totalValue={predictor.totalValue}
                totalPnl={predictor.totalPnl}
                accuracy={predictor.accuracy}
                totalRoi={predictor.totalRoi}
                totalPositions={predictor.totalPositions}
                activePositions={predictor.activePositions}
              />
            ))}
          </div>
        )}

        {!loading && !error && predictors.length > 0 && (
          <div className="mt-12 rounded-lg border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950">
            <h2 className="mb-2 text-lg font-semibold text-blue-900 dark:text-blue-100">
              Note: Demo Data
            </h2>
            <p className="text-sm text-blue-800 dark:text-blue-200">
              Currently showing sample predictors. In production, this will fetch from a curated leaderboard
              of top performers based on accuracy, ROI, and market categories (politics, crypto, sports).
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
