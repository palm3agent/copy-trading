'use client'

import { useState } from 'react';
import { copyAllocations } from '@/lib/copy-allocations';

interface PredictorCardProps {
  address: string;
  totalValue: number;
  totalPnl: number;
  accuracy: number;
  totalRoi: number;
  totalPositions: number;
  activePositions: number;
}

export function PredictorCard({
  address,
  totalValue,
  totalPnl,
  accuracy,
  totalRoi,
  totalPositions,
  activePositions,
}: PredictorCardProps) {
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copyAmount, setCopyAmount] = useState('');
  const [maxPositionSize, setMaxPositionSize] = useState('100');
  const [stopLoss, setStopLoss] = useState('');
  const [assetFilters, setAssetFilters] = useState('');
  const [delaySeconds, setDelaySeconds] = useState('0');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [isCopying, setIsCopying] = useState(
    copyAllocations.isCopyingTrader('polymarket', address)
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

  const handleCopyPredictor = () => {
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
      copyAllocations.createAllocation('polymarket', address, amount, settings);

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
      alert('Failed to create allocation. You may already be copying this predictor.');
    }
  };

  const pnlColor = totalPnl >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  const roiColor = totalRoi >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';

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
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Portfolio Value</div>
          <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {formatCurrency(totalValue)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Total P&L</div>
          <div className={`text-lg font-semibold ${pnlColor}`}>
            {formatCurrency(totalPnl)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Accuracy</div>
          <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {formatPercent(accuracy)}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">ROI</div>
          <div className={`text-lg font-semibold ${roiColor}`}>
            {formatPercent(totalRoi)}
          </div>
        </div>
      </div>

      <div className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        {totalPositions} total positions
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {copySuccess && (
          <p className="text-xs text-green-600 dark:text-green-400">
            ✓ Successfully allocated!
          </p>
        )}
        <div className="flex gap-2">
          <button className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-blue-700">
            View Profile
          </button>
          <button
            onClick={handleCopyPredictor}
            disabled={isCopying}
            className="flex-1 rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 disabled:bg-zinc-100 disabled:cursor-not-allowed dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:disabled:bg-zinc-800"
          >
            {isCopying ? 'Copying' : 'Copy Predictor'}
          </button>
        </div>
      </div>

      {/* Copy Modal */}
      {showCopyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="mb-4 text-xl font-bold text-zinc-900 dark:text-zinc-100">
              Copy Predictor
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
                    Market Filters
                  </label>
                  <input
                    id="assetFilters"
                    type="text"
                    value={assetFilters}
                    onChange={(e) => setAssetFilters(e.target.value)}
                    placeholder="politics, crypto, sports"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  />
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    Only copy predictions in these markets (comma-separated, leave empty for all)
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
