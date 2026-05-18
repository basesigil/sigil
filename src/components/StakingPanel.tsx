"use client";
import { useState, useMemo, useEffect } from "react";
import {
  useAccount, useReadContract, useReadContracts,
  useWriteContract, useWaitForTransactionReceipt,
} from "wagmi";
import { formatUnits } from "viem";
import {
  SIGIL_HERO_ADDRESS, SIGIL_STAKING_ADDRESS, SIGIL_TOKEN_ADDRESS,
  sigilHeroAbi, sigilStakingAbi, sigilTokenAbi,
  type Rarity,
} from "@/lib/contracts";
import { HeroCard, type HeroData } from "./HeroCard";

export function StakingPanel() {
  const { address } = useAccount();
  const [tab, setTab] = useState<"wallet" | "staked">("wallet");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // --- Wallet heroes ---
  const { data: walletBal } = useReadContract({
    address: SIGIL_HERO_ADDRESS, abi: sigilHeroAbi, functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 12_000 },
  });
  const walletIndexCalls = useMemo(() => {
    if (!address || !walletBal) return [];
    return Array.from({ length: Number(walletBal) }, (_, i) => ({
      address: SIGIL_HERO_ADDRESS,
      abi: sigilHeroAbi,
      functionName: "tokenOfOwnerByIndex" as const,
      args: [address, BigInt(i)] as const,
    }));
  }, [address, walletBal]);
  const { data: walletTokenIds } = useReadContracts({
    contracts: walletIndexCalls,
    query: { enabled: walletIndexCalls.length > 0 },
  });

  // --- Staked heroes ---
  const { data: stakedIds } = useReadContract({
    address: SIGIL_STAKING_ADDRESS, abi: sigilStakingAbi, functionName: "stakedTokensOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 12_000 },
  });

  const walletIds = useMemo(
    () => (walletTokenIds ?? []).map((r) => r.result as bigint | undefined).filter((x): x is bigint => x !== undefined),
    [walletTokenIds],
  );
  const stakedIdsArr = useMemo(() => Array.from(stakedIds ?? []), [stakedIds]);
  const allIds = useMemo(() => [...walletIds, ...stakedIdsArr], [walletIds, stakedIdsArr]);

  // Fetch hero metadata for all
  const heroCalls = useMemo(
    () => allIds.map((id) => ({
      address: SIGIL_HERO_ADDRESS, abi: sigilHeroAbi,
      functionName: "heroes" as const, args: [id] as const,
    })),
    [allIds],
  );
  const { data: heroData } = useReadContracts({
    contracts: heroCalls, query: { enabled: heroCalls.length > 0 },
  });

  // Pending rewards per staked token
  const pendingCalls = useMemo(
    () => stakedIdsArr.map((id) => ({
      address: SIGIL_STAKING_ADDRESS, abi: sigilStakingAbi,
      functionName: "pendingReward" as const, args: [id] as const,
    })),
    [stakedIdsArr],
  );
  const { data: pendingData, refetch: refetchPending } = useReadContracts({
    contracts: pendingCalls,
    query: { enabled: pendingCalls.length > 0, refetchInterval: 4_000 },
  });

  // Stake metadata (for lock period checks)
  const stakeMetaCalls = useMemo(
    () => stakedIdsArr.map((id) => ({
      address: SIGIL_STAKING_ADDRESS, abi: sigilStakingAbi,
      functionName: "stakes" as const, args: [id] as const,
    })),
    [stakedIdsArr],
  );
  const { data: stakeMeta } = useReadContracts({
    contracts: stakeMetaCalls, query: { enabled: stakeMetaCalls.length > 0 },
  });

  const { data: lockPeriod } = useReadContract({
    address: SIGIL_STAKING_ADDRESS, abi: sigilStakingAbi, functionName: "lockPeriod",
  });
  const { data: totalPending } = useReadContract({
    address: SIGIL_STAKING_ADDRESS, abi: sigilStakingAbi, functionName: "pendingRewardOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 4_000 },
  });
  const { data: isApprovedAll } = useReadContract({
    address: SIGIL_HERO_ADDRESS, abi: sigilHeroAbi, functionName: "isApprovedForAll",
    args: address ? [address, SIGIL_STAKING_ADDRESS] : undefined,
    query: { enabled: !!address, refetchInterval: 8_000 },
  });

  // Build hero list with all metadata merged
  const heroes: HeroData[] = useMemo(() => {
    return allIds.map((id, idx) => {
      const meta = heroData?.[idx]?.result as [number, number, bigint] | undefined;
      const isStaked = idx >= walletIds.length;
      const stakedIdx = idx - walletIds.length;
      const pending = isStaked ? (pendingData?.[stakedIdx]?.result as bigint | undefined) : undefined;
      const stake = isStaked ? (stakeMeta?.[stakedIdx]?.result as [string, bigint, bigint, bigint] | undefined) : undefined;
      return {
        tokenId: id,
        rarity: (meta?.[0] ?? 0) as Rarity,
        power: meta?.[1] ?? 0,
        bornAt: meta?.[2] ?? 0n,
        staked: isStaked,
        pendingReward: pending,
        stakedAt: stake?.[1],
      };
    });
  }, [allIds, walletIds.length, heroData, pendingData, stakeMeta]);

  const visibleHeroes = heroes.filter((h) => (tab === "wallet" ? !h.staked : h.staked));

  const toggle = (id: bigint) => {
    setSelected((prev) => {
      const next = new Set(prev);
      const key = id.toString();
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  // --- Write actions ---
  const { writeContract, data: hash, isPending, reset } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isSuccess) {
      setSelected(new Set());
      refetchPending();
      reset();
    }
  }, [isSuccess, refetchPending, reset]);

  const approveAll = () => writeContract({
    address: SIGIL_HERO_ADDRESS, abi: sigilHeroAbi, functionName: "setApprovalForAll",
    args: [SIGIL_STAKING_ADDRESS, true],
  });
  const selectedBigInts = useMemo(
    () => Array.from(selected).map((s) => BigInt(s)),
    [selected],
  );
  const stake = () => writeContract({
    address: SIGIL_STAKING_ADDRESS, abi: sigilStakingAbi, functionName: "stake",
    args: [selectedBigInts],
  });
  const unstake = () => writeContract({
    address: SIGIL_STAKING_ADDRESS, abi: sigilStakingAbi, functionName: "unstake",
    args: [selectedBigInts],
  });
  const claimAll = () => writeContract({
    address: SIGIL_STAKING_ADDRESS, abi: sigilStakingAbi, functionName: "claimAll",
  });

  return (
    <section className="panel bracket-corners p-6 rise-in" style={{ animationDelay: "0.25s" }}>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-lg font-bold uppercase tracking-[0.2em] text-parchment">
          III. The Sanctum
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-widest text-parchment-dim">
          Stake · Claim · Withdraw
        </span>
      </div>

      {/* Pending total + claim all */}
      <div className="mb-5 flex items-center justify-between border border-ember/40 bg-ember/5 p-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-parchment-muted">
            Total pending
          </div>
          <div className="font-display text-2xl font-bold glow-ember ember-pulse">
            {totalPending !== undefined
              ? Number(formatUnits(totalPending, 18)).toLocaleString(undefined, { maximumFractionDigits: 4 })
              : "0"}{" "}
            <span className="text-sm text-parchment-muted">SIGIL</span>
          </div>
        </div>
        <button
          onClick={claimAll}
          disabled={!address || isPending || confirming || !totalPending || totalPending === 0n}
          className="btn btn-primary"
        >
          Claim All
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-0 border-b border-ink-700">
        <TabBtn active={tab === "wallet"} onClick={() => { setTab("wallet"); setSelected(new Set()); }}>
          Wallet · {walletIds.length}
        </TabBtn>
        <TabBtn active={tab === "staked"} onClick={() => { setTab("staked"); setSelected(new Set()); }}>
          Staked · {stakedIdsArr.length}
        </TabBtn>
      </div>

      {/* Hero grid */}
      {visibleHeroes.length === 0 ? (
        <div className="border border-dashed border-ink-700 p-10 text-center font-mono text-xs text-parchment-dim">
          {tab === "wallet" ? "No heroes in your wallet. Summon one above." : "No heroes staked."}
        </div>
      ) : (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visibleHeroes.map((h) => {
            const stakedAtNum = h.stakedAt ? Number(h.stakedAt) : undefined;
            const lockEnd = stakedAtNum !== undefined && lockPeriod !== undefined
              ? stakedAtNum + Number(lockPeriod)
              : undefined;
            return (
              <HeroCard
                key={h.tokenId.toString()}
                hero={h}
                selected={selected.has(h.tokenId.toString())}
                onClick={() => toggle(h.tokenId)}
                lockEndsAt={tab === "staked" ? lockEnd : undefined}
              />
            );
          })}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {tab === "wallet" ? (
          isApprovedAll ? (
            <button
              onClick={stake}
              disabled={selected.size === 0 || isPending || confirming}
              className="btn btn-primary flex-1"
            >
              {isPending || confirming ? "⟁ Sealing…" : `Stake ${selected.size}`}
            </button>
          ) : (
            <button
              onClick={approveAll}
              disabled={!address || isPending || confirming}
              className="btn btn-primary flex-1"
            >
              {isPending || confirming ? "⟁ Sealing…" : "Approve Sanctum"}
            </button>
          )
        ) : (
          <button
            onClick={unstake}
            disabled={selected.size === 0 || isPending || confirming}
            className="btn flex-1"
          >
            {isPending || confirming ? "⟁ Releasing…" : `Unstake ${selected.size}`}
          </button>
        )}
      </div>
    </section>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`relative px-4 py-2 font-display text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${
        active ? "text-ember-bright" : "text-parchment-dim hover:text-parchment"
      }`}
    >
      {children}
      {active && (
        <span className="absolute inset-x-0 -bottom-px h-px bg-ember" />
      )}
    </button>
  );
}
