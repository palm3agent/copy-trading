import { WalletConnect } from "@/components/wallet-connect";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-4xl flex-col items-center justify-center gap-12 py-32 px-8 bg-white dark:bg-black">
        <div className="flex flex-col items-center gap-6 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-black dark:text-zinc-50">
            Copy Trading Platform
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Follow top traders on Hyperliquid and Polymarket. Automatically mirror their positions and capture alpha.
          </p>
        </div>

        <WalletConnect />

        <div className="flex flex-col gap-4 sm:flex-row">
          <Link
            href="/traders"
            className="rounded-lg border border-zinc-200 bg-white px-6 py-3 text-center font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Browse Traders
          </Link>
          <Link
            href="/predictors"
            className="rounded-lg border border-zinc-200 bg-white px-6 py-3 text-center font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Browse Predictors
          </Link>
          <Link
            href="/compare"
            className="rounded-lg border border-purple-200 bg-purple-50 px-6 py-3 text-center font-medium text-purple-900 transition-colors hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-900/20 dark:text-purple-100 dark:hover:bg-purple-900/30"
          >
            Compare
          </Link>
          <Link
            href="/portfolio"
            className="rounded-lg border border-zinc-200 bg-white px-6 py-3 text-center font-medium text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            View Portfolio
          </Link>
          <Link
            href="/fees"
            className="rounded-lg border border-orange-200 bg-orange-50 px-6 py-3 text-center font-medium text-orange-900 transition-colors hover:bg-orange-100 dark:border-orange-800 dark:bg-orange-900/20 dark:text-orange-100 dark:hover:bg-orange-900/30"
          >
            Performance Fees
          </Link>
          <Link
            href="/settings"
            className="rounded-lg border border-blue-200 bg-blue-50 px-6 py-3 text-center font-medium text-blue-900 transition-colors hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-100 dark:hover:bg-blue-900/30"
          >
            Subscription
          </Link>
          <Link
            href="/notifications"
            className="rounded-lg border border-green-200 bg-green-50 px-6 py-3 text-center font-medium text-green-900 transition-colors hover:bg-green-100 dark:border-green-800 dark:bg-green-900/20 dark:text-green-100 dark:hover:bg-green-900/30"
          >
            Notifications
          </Link>
        </div>

        <div className="flex flex-col gap-4 text-sm text-zinc-500 dark:text-zinc-400">
          <p className="text-center">
            Connect your wallet to get started
          </p>
        </div>
      </main>
    </div>
  );
}
