'use client';

import { performanceFees } from '@/lib/performance-fees';

interface PerformanceFeesCardProps {
  allocationId: string;
  showDetails?: boolean;
}

export function PerformanceFeesCard({ allocationId, showDetails = false }: PerformanceFeesCardProps) {
  // Calculate fees directly - this is a pure calculation, not external state
  const feeCalc = performanceFees.calculateFee(allocationId);

  if (!feeCalc) {
    return null;
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
      <div className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">Performance Fee</div>

      <div className="space-y-2">
        {/* Fee amount */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">Fee Owed:</span>
          <span className={`text-lg font-semibold ${feeCalc.feeOwed > 0 ? 'text-orange-600' : 'text-zinc-600'}`}>
            {formatCurrency(feeCalc.feeOwed)}
          </span>
        </div>

        {/* Fee percentage */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-600 dark:text-zinc-400">Fee Rate:</span>
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {feeCalc.feePercentage}%
          </span>
        </div>

        {showDetails && (
          <>
            {/* New profit */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">New Profit:</span>
              <span className={`text-sm font-medium ${feeCalc.newProfit > 0 ? 'text-green-600' : 'text-zinc-600'}`}>
                {formatCurrency(feeCalc.newProfit)}
              </span>
            </div>

            {/* High water mark */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-600 dark:text-zinc-400">High Water Mark:</span>
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {formatCurrency(feeCalc.newHighWaterMark)}
              </span>
            </div>
          </>
        )}
      </div>

      {feeCalc.newProfit > 0 && (
        <div className="mt-3 rounded bg-orange-50 p-2 text-xs text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">
          💡 Fees are calculated on new profits above your high water mark of {formatCurrency(feeCalc.previousHighWaterMark)}
        </div>
      )}
    </div>
  );
}

interface PerformanceStatsProps {
  realizedPnl: number;
  unrealizedPnl: number;
  roi: number;
  totalFeesCharged: number;
  unpaidFees: number;
}

export function PerformanceStats({
  realizedPnl,
  unrealizedPnl,
  roi,
  totalFeesCharged,
  unpaidFees,
}: PerformanceStatsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const totalPnl = realizedPnl + unrealizedPnl;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {/* Realized P&L */}
      <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="text-sm text-zinc-600 dark:text-zinc-400">Realized P&L</div>
        <div className={`mt-1 text-2xl font-bold ${realizedPnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {formatCurrency(realizedPnl)}
        </div>
      </div>

      {/* Unrealized P&L */}
      <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="text-sm text-zinc-600 dark:text-zinc-400">Unrealized P&L</div>
        <div className={`mt-1 text-2xl font-bold ${unrealizedPnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {formatCurrency(unrealizedPnl)}
        </div>
      </div>

      {/* Total P&L */}
      <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="text-sm text-zinc-600 dark:text-zinc-400">Total P&L</div>
        <div className={`mt-1 text-2xl font-bold ${totalPnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {formatCurrency(totalPnl)}
        </div>
      </div>

      {/* ROI */}
      <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="text-sm text-zinc-600 dark:text-zinc-400">ROI</div>
        <div className={`mt-1 text-2xl font-bold ${roi >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {roi.toFixed(2)}%
        </div>
      </div>

      {/* Unpaid Fees */}
      <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="text-sm text-zinc-600 dark:text-zinc-400">Unpaid Fees</div>
        <div className="mt-1 text-2xl font-bold text-orange-600">
          {formatCurrency(unpaidFees)}
        </div>
        {totalFeesCharged > 0 && (
          <div className="mt-1 text-xs text-zinc-500">
            {formatCurrency(totalFeesCharged)} total
          </div>
        )}
      </div>
    </div>
  );
}
