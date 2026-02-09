'use client'

import { useState } from 'react';
import Link from 'next/link';
import { copyAllocations } from '@/lib/copy-allocations';

interface TraderCardProps {
  address: string;
  accountValue: number;
  totalPnl: number;
  winRate: number;
  totalTrades: number;
  activePositions: number;
}

export function TraderCard({
  address,
  accountValue,
  totalPnl,
  winRate,
  totalTrades,
  activePositions,
}: TraderCardProps) {
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copyAmount, setCopyAmount] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const [isCopying, setIsCopying] = useState(
    copyAllocations.isCopyingTrader('hyperliquid', address)
  );

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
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

      // Create allocation
      copyAllocations.createAllocation('hyperliquid', address, amount);

      // Update UI state
      setIsCopying(true);
      setCopySuccess(true);
      setShowCopyModal(false);
      setCopyAmount('');

      // Show success message briefly
      setTimeout(() => {
        setCopySuccess(false);
      }, 3000);
    } catch (err) {
      console.error('Error creating allocation:', err);
      alert('Failed to create allocation. You may already be copying this trader.');
    }
  };

  const pnlColor = totalPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-6 transition-all hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-4 flex items-center justify-between">
        <div className="font-mono text-sm font-medium text-zinc-900 dark:text-zinc-100">
          {formatAddress(address)}
        </div>
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          {activePositions} active
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Account Value</div>
          <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {formatCurrency(accountValue)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Total P&L</div>
          <div className={`text-lg font-semibold ${pnlColor}`}>
            {formatCurrency(totalPnl)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Win Rate</div>
          <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {formatPercent(winRate)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Total Trades</div>
          <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {totalTrades}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {copySuccess && (
          <p className="text-xs text-green-600 dark:text-green-400">
            ✓ Successfully allocated!
          </p>
        )}
        <div className="flex gap-2">
          <Link
            href={`/trader/${address}`}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            View Profile
          </Link>
          <button
            onClick={handleCopyTrader}
            disabled={isCopying}
            className="flex-1 rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 disabled:bg-zinc-100 disabled:cursor-not-allowed dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:disabled:bg-zinc-800"
          >
            {isCopying ? 'Copying' : 'Copy Trader'}
          </button>
        </div>
      </div>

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
            <div className="mb-6">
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
