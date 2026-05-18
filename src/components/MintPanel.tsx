"use client";
import { useState, useEffect } from "react";
import {
  useAccount, useBalance, useReadContract,
  useWriteContract, useWaitForTransactionReceipt,
} from "wagmi";
import { formatUnits, formatEther } from "viem";
import { SIGIL_TOKEN_ADDRESS, sigilTokenAbi } from "@/lib/contracts";

// Fixed pricing constants — match the contract
const PRICE_WEI_PER_BATCH = 750_000_000_000_000n;     // 0.00075 ETH = 7.5e14 wei
const SIGIL_PER_BATCH     = 1_000n * 10n ** 18n;       // 1,000 SIGIL

export function MintPanel() {
  const { address } = useAccount();
  const [amount, setAmount] = useState("1");

  // ─── Balances + progress ──────────────────────────────────────────────────
  const { data: ethBal } = useBalance({
    address, query: { enabled: !!address, refetchInterval: 8_000 },
  });
  const { data: sigilBal } = useReadContract({
    address: SIGIL_TOKEN_ADDRESS, abi: sigilTokenAbi, functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 8_000 },
  });
  const { data: publicMinted } = useReadContract({
    address: SIGIL_TOKEN_ADDRESS, abi: sigilTokenAbi, functionName: "publicMinted",
    query: { refetchInterval: 10_000 },
  });
  const { data: mintCap } = useReadContract({
    address: SIGIL_TOKEN_ADDRESS, abi: sigilTokenAbi, functionName: "MINTABLE_SUPPLY_CAP",
  });
  const { data: ethRaised } = useReadContract({
    address: SIGIL_TOKEN_ADDRESS, abi: sigilTokenAbi, functionName: "ethRaised",
    query: { refetchInterval: 10_000 },
  });

  // ─── Quote math (deterministic — fixed price, no oracle) ──────────────────
  const qty = BigInt(amount || "0");
  const ethCost  = qty * PRICE_WEI_PER_BATCH;
  const sigilOut = qty * SIGIL_PER_BATCH;
  const insufficient = (ethBal?.value ?? 0n) < ethCost;

  // ─── Write ────────────────────────────────────────────────────────────────
  const { writeContract, data: hash, isPending, reset } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });
  useEffect(() => { if (isSuccess) reset(); }, [isSuccess, reset]);

  const mint = () => writeContract({
    address: SIGIL_TOKEN_ADDRESS, abi: sigilTokenAbi, functionName: "mint",
    args: [qty], value: ethCost,
  });

  // ─── Render helpers ───────────────────────────────────────────────────────
  const pct = publicMinted && mintCap
    ? Number((publicMinted * 10000n) / mintCap) / 100
    : 0;

  // Strip everything except digits as the user types. This is the fix for
  // "decimal input shows wrong receive amount" — display matches math now.
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(e.target.value.replace(/\D/g, ""));
  };

  return (
    <section className="panel bracket-corners p-6 rise-in" style={{ animationDelay: "0.05s" }}>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-bold uppercase tracking-[0.2em] text-parchment">
          I. Forge Currency
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-parchment-dim">
          ETH → SIGIL
        </span>
      </div>

      <p className="mb-5 font-mono text-xs leading-relaxed text-parchment-muted">
        Pay <span className="text-parchment">0.00075 ETH</span> per batch to forge{" "}
        <span className="text-ember-bright">1,000 SIGIL</span>.{" "}
        <span className="text-parchment-dim">Mint phase raises 15 ETH → seeds liquidity.</span>
      </p>

      <div className="mb-5 space-y-1">
        <div className="stat-row">
          <span className="label">Your ETH</span>
          <span className="value">
            {ethBal !== undefined ? Number(formatEther(ethBal.value)).toFixed(4) : "—"}
          </span>
        </div>
        <div className="stat-row">
          <span className="label">Your SIGIL</span>
          <span className="value glow-ember">
            {sigilBal !== undefined ? Number(formatUnits(sigilBal, 18)).toLocaleString() : "—"}
          </span>
        </div>
        <div className="stat-row">
          <span className="label">Raised</span>
          <span className="value">
            {ethRaised !== undefined ? Number(formatEther(ethRaised)).toFixed(4) : "—"} / 15 ETH
          </span>
        </div>
        <div className="stat-row">
          <span className="label">Mint Progress</span>
          <span className="value">{pct.toFixed(2)}%</span>
        </div>
      </div>

      <div className="mb-6 h-1 w-full bg-ink-700">
        <div
          className="h-full bg-gradient-to-r from-ember-deep via-ember to-ember-bright transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>

      <label className="mb-2 block font-mono text-[10px] uppercase tracking-widest text-parchment-muted">
        Batches (× 1,000 SIGIL · 0.00075 ETH each)
      </label>
      <div className="mb-4 flex gap-2">
        <input
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          pattern="[0-9]*"
          value={amount}
          onChange={handleInputChange}
          className="input flex-1"
        />
        {[1, 10, 100, 1000].map((n) => (
          <button key={n} onClick={() => setAmount(String(n))} className="btn px-3 py-2 text-[10px]">
            {n}
          </button>
        ))}
      </div>

      <div className="mb-5 border border-dashed border-ink-700 p-3">
        <div className="stat-row">
          <span className="label">You pay</span>
          <span className="value">
            {Number(formatEther(ethCost)).toFixed(6)} ETH
          </span>
        </div>
        <div className="stat-row">
          <span className="label">You receive</span>
          <span className="value glow-ember">
            {Number(formatUnits(sigilOut, 18)).toLocaleString()} SIGIL
          </span>
        </div>
      </div>

      <button
        onClick={mint}
        disabled={!address || isPending || confirming || qty === 0n || insufficient}
        className="btn btn-primary w-full"
      >
        {isPending || confirming
          ? "⟁ Forging…"
          : !address
            ? "Connect Wallet"
            : qty === 0n
              ? "Enter a batch count"
              : insufficient
                ? "Insufficient ETH"
                : `Forge ${qty.toString()} Batch${qty === 1n ? "" : "es"}`}
      </button>

      <p className="mt-3 font-mono text-[9px] uppercase tracking-widest text-parchment-dim">
        ↳ Fixed price. No oracle. No approval. Overpayment auto-refunded by contract.
      </p>
    </section>
  );
}
