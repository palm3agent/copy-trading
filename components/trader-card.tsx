'use client'

import Link from 'next/link';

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

      <div className="mt-4 flex gap-2">
        <Link
          href={`/trader/${address}`}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          View Profile
        </Link>
        <button className="flex-1 rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800">
          Copy Trader
        </button>
      </div>
    </div>
  );
}
