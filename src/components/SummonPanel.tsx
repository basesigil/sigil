"use client";
import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatUnits, maxUint256 } from "viem";
import {
  SIGIL_TOKEN_ADDRESS, SIGIL_HERO_ADDRESS,
  sigilTokenAbi, sigilHeroAbi,
} from "@/lib/contracts";

export function SummonPanel() {
  const { address } = useAccount();
  const [quantity, setQuantity] = useState("1");

  const { data: summonPrice } = useReadContract({
    address: SIGIL_HERO_ADDRESS, abi: sigilHeroAbi, functionName: "summonPrice",
  });
  const { data: sigilBal } = useReadContract({
    address: SIGIL_TOKEN_ADDRESS, abi: sigilTokenAbi, functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 8_000 },
  });
  const { data: allowance } = useReadContract({
    address: SIGIL_TOKEN_ADDRESS, abi: sigilTokenAbi, functionName: "allowance",
    args: address ? [address, SIGIL_HERO_ADDRESS] : undefined,
    query: { enabled: !!address, refetchInterval: 5_000 },
  });
  const { data: totalSupply } = useReadContract({
    address: SIGIL_HERO_ADDRESS, abi: sigilHeroAbi, functionName: "totalSupply",
    query: { refetchInterval: 8_000 },
  });
  const { data: maxSupply } = useReadContract({
    address: SIGIL_HERO_ADDRESS, abi: sigilHeroAbi, functionName: "maxSupply",
  });

  const qty = BigInt(Math.min(20, Math.max(0, Math.floor(Number(quantity) || 0))));
  const cost = (summonPrice ?? 0n) * qty;
  const needsApproval = (allowance ?? 0n) < cost;

  const { writeContract, data: hash, isPending, reset } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => { if (isSuccess) reset(); }, [isSuccess, reset]);

  const approve = () => writeContract({
    address: SIGIL_TOKEN_ADDRESS, abi: sigilTokenAbi, functionName: "approve",
    args: [SIGIL_HERO_ADDRESS, maxUint256],
  });
  const summon = () => writeContract({
    address: SIGIL_HERO_ADDRESS, abi: sigilHeroAbi, functionName: "summon",
    args: [qty],
  });

  return (
    <section className="panel bracket-corners p-6 rise-in" style={{ animationDelay: "0.15s" }}>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-bold uppercase tracking-[0.2em] text-parchment">
          II. Summon Heroes
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-parchment-dim">
          SIGIL → HERO NFT
        </span>
      </div>

      <p className="mb-5 font-mono text-xs leading-relaxed text-parchment-muted">
        Burn $SIGIL at the altar to call forth a champion. Fate decides their rarity.
      </p>

      {/* Rarity odds */}
      <div className="mb-5 grid grid-cols-4 gap-2 text-center font-mono text-[10px]">
        {[
          { name: "Common", pct: "60%", color: "#9c9285" },
          { name: "Rare", pct: "27%", color: "#5a8eb8" },
          { name: "Epic", pct: "10%", color: "#a45ec9" },
          { name: "Legendary", pct: "3%", color: "#d4923a" },
        ].map((r) => (
          <div key={r.name} className="border border-ink-700 px-1 py-2">
            <div
              className="mb-1 text-[9px] uppercase tracking-widest"
              style={{ color: r.color }}
            >
              {r.name}
            </div>
            <div className="font-display text-base font-bold text-parchment">{r.pct}</div>
          </div>
        ))}
      </div>

      <div className="mb-5 space-y-1">
        <div className="stat-row">
          <span className="label">Summon Cost</span>
          <span className="value">
            {summonPrice !== undefined
              ? `${Number(formatUnits(summonPrice, 18)).toLocaleString()} SIGIL`
              : "—"}
          </span>
        </div>
        <div className="stat-row">
          <span className="label">Heroes Summoned</span>
          <span className="value">
            {totalSupply !== undefined && maxSupply !== undefined
              ? `${totalSupply.toString()} / ${maxSupply.toString()}`
              : "—"}
          </span>
        </div>
      </div>

      <label className="mb-2 block font-mono text-[10px] uppercase tracking-widest text-parchment-muted">
        Quantity (max 20 per cast)
      </label>
      <div className="mb-4 flex gap-2">
        <input
          type="number" min="1" max="20" step="1" value={quantity}
          onChange={(e) => setQuantity(e.target.value.replace(/\D/g, ""))}
          className="input flex-1"
        />
        {[1, 3, 10, 20].map((n) => (
          <button key={n} onClick={() => setQuantity(String(n))} className="btn px-3 py-2 text-[10px]">
            {n}
          </button>
        ))}
      </div>

      <div className="mb-5 border border-dashed border-ink-700 p-3">
        <div className="stat-row">
          <span className="label">Total burn</span>
          <span className="value glow-ember">
            {Number(formatUnits(cost, 18)).toLocaleString()} SIGIL
          </span>
        </div>
        <div className="stat-row">
          <span className="label">Your balance</span>
          <span className="value">
            {sigilBal !== undefined ? Number(formatUnits(sigilBal, 18)).toLocaleString() : "—"}
          </span>
        </div>
      </div>

      {needsApproval ? (
        <button
          onClick={approve}
          disabled={!address || isPending || confirming || qty === 0n}
          className="btn btn-primary w-full"
        >
          {isPending || confirming ? "⟁ Channeling…" : "Approve SIGIL"}
        </button>
      ) : (
        <button
          onClick={summon}
          disabled={!address || isPending || confirming || qty === 0n || (sigilBal ?? 0n) < cost}
          className="btn btn-primary w-full"
        >
          {isPending || confirming ? "⟁ Summoning…" : `Summon ${qty.toString()} Hero${qty === 1n ? "" : "es"}`}
        </button>
      )}
    </section>
  );
}
