"use client";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Navbar } from "@/components/Navbar";
import { MintPanel } from "@/components/MintPanel";
import { SummonPanel } from "@/components/SummonPanel";
import { StakingPanel } from "@/components/StakingPanel";

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <main className="relative min-h-screen">
      <Navbar />

      {/* Hero / intro */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-12 pb-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-ember">
              ⟁ Cycle I · Chapter 0 · The Awakening
            </div>
            <h1 className="font-display text-5xl font-bold leading-[1.1] text-parchment sm:text-6xl lg:text-7xl">
              Summon. <br />
              <span className="glow-ember">Stake.</span> <br />
              Conquer.
            </h1>
            <p className="mt-6 max-w-xl font-mono text-sm leading-relaxed text-parchment-muted">
              SIGIL is an on-chain staking protocol disguised as a fantasy.
              Forge currency, summon a hero, and bind them to the sanctum
              to earn yield while you sleep.
            </p>

            {!isConnected && (
              <div className="mt-8 flex items-center gap-4">
                <ConnectButton.Custom>
                  {({ openConnectModal }) => (
                    <button onClick={openConnectModal} className="btn btn-primary">
                      Begin
                    </button>
                  )}
                </ConnectButton.Custom>
                <span className="font-mono text-[10px] uppercase tracking-widest text-parchment-dim">
                  ↳ connect wallet
                </span>
              </div>
            )}
          </div>

          <ProtocolStats />
        </div>
      </section>

      {/* Divider */}
      <div className="relative z-10 mx-auto my-4 max-w-7xl px-6">
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-ink-700" />
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-parchment-dim">
            ⟁ The Three Rites ⟁
          </span>
          <div className="h-px flex-1 bg-ink-700" />
        </div>
      </div>

      {/* Action panels */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <MintPanel />
          <SummonPanel />
        </div>
        <div className="mt-6">
          <StakingPanel />
        </div>
      </section>

      <Footer />
    </main>
  );
}

function ProtocolStats() {
  return (
    <aside className="panel bracket-corners p-6">
      <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-parchment-muted">
        ⟁ Codex
      </div>
      <div className="space-y-3 font-display text-sm">
        <Codex label="Currency" value="$SIGIL" />
        <Codex label="Network" value="Base" />
        <Codex label="Total Supply" value="100M" />
        <Codex label="Mint Cap" value="20M · 15 ETH" />
        <Codex label="Mint Rate" value="0.00075 ETH / 1,000" />
        <Codex label="Liquidity" value="20M" />
        <Codex label="Staking" value="50M" />
        <Codex label="Treasury" value="10M" />
        <Codex label="Floor" value="1.33M SIGIL / ETH" />
      </div>
      <div className="mt-5 border-t border-ink-700 pt-4 font-mono text-[10px] leading-relaxed text-parchment-dim">
        ↳ All actions execute on-chain. Verify contracts on BaseScan before pledging value.
      </div>
    </aside>
  );
}

function Codex({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="font-mono text-[10px] uppercase tracking-widest text-parchment-dim">
        {label}
      </span>
      <span className="font-display font-bold text-parchment">{value}</span>
    </div>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 border-t border-ink-700">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-6 py-6 font-mono text-[10px] uppercase tracking-widest text-parchment-dim sm:flex-row sm:items-center">
        <span>⟁ Sigil Protocol · MMXXVI</span>
        <span>not financial advice · audit before deploy · summon at your own risk</span>
      </div>
    </footer>
  );
}
