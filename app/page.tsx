import { WalletConnect } from "@/components/wallet-connect";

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

        <div className="flex flex-col gap-4 text-sm text-zinc-500 dark:text-zinc-400">
          <p className="text-center">
            Connect your wallet to get started
          </p>
        </div>
      </main>
    </div>
  );
}
