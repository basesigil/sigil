"use client";
import { formatUnits } from "viem";
import { RARITY_NAMES, RARITY_COLORS, type Rarity } from "@/lib/contracts";

export type HeroData = {
  tokenId: bigint;
  rarity: Rarity;
  power: number;
  bornAt: bigint;
  staked?: boolean;
  pendingReward?: bigint;
  stakedAt?: bigint;
};

type Props = {
  hero: HeroData;
  selected?: boolean;
  onClick?: () => void;
  lockEndsAt?: number; // unix seconds
};

export function HeroCard({ hero, selected, onClick, lockEndsAt }: Props) {
  const color = RARITY_COLORS[hero.rarity];
  const name = RARITY_NAMES[hero.rarity];
  const locked = lockEndsAt !== undefined && Date.now() / 1000 < lockEndsAt;

  return (
    <button
      onClick={onClick}
      className={`group relative w-full border bg-ink-900 p-3 text-left transition-all hover:bg-ink-800 ${
        selected ? "" : "border-ink-700"
      }`}
      style={selected ? { borderColor: color, boxShadow: `inset 0 0 24px -10px ${color}` } : {}}
    >
      {/* Rarity tag */}
      <div className="mb-3 flex items-center justify-between">
        <span
          className="font-display text-[10px] font-bold uppercase tracking-[0.2em]"
          style={{ color }}
        >
          {name}
        </span>
        <span className="font-mono text-[10px] text-parchment-dim">
          #{hero.tokenId.toString()}
        </span>
      </div>

      {/* Sigil illustration */}
      <div
        className="relative mb-3 aspect-square overflow-hidden border border-ink-700"
        style={{ background: `radial-gradient(circle at 50% 40%, ${color}22, #0b0908 70%)` }}
      >
        <HeroSigil rarity={hero.rarity} seed={Number(hero.tokenId)} color={color} />
        {hero.staked && (
          <div className="absolute inset-x-0 bottom-0 bg-ink-950/90 px-2 py-1 text-center font-mono text-[9px] uppercase tracking-widest text-ember">
            ⟁ Staked
          </div>
        )}
      </div>

      <div className="space-y-0.5">
        <div className="flex justify-between font-mono text-[10px]">
          <span className="text-parchment-dim">PWR</span>
          <span className="text-parchment">{hero.power}</span>
        </div>
        {hero.staked && hero.pendingReward !== undefined && (
          <div className="flex justify-between font-mono text-[10px]">
            <span className="text-parchment-dim">YIELD</span>
            <span className="glow-ember ember-pulse">
              +{Number(formatUnits(hero.pendingReward, 18)).toFixed(4)}
            </span>
          </div>
        )}
        {locked && (
          <div className="mt-1 border-t border-ink-700 pt-1 font-mono text-[9px] uppercase tracking-widest text-blood">
            ⨯ Locked
          </div>
        )}
      </div>
    </button>
  );
}

// Procedural sigil: deterministic geometric shape from tokenId
function HeroSigil({ rarity, seed, color }: { rarity: Rarity; seed: number; color: string }) {
  // Pseudo-random points based on seed
  const rand = (n: number) => {
    const x = Math.sin(seed * 9301 + n * 49297) * 233280;
    return x - Math.floor(x);
  };
  const sides = 3 + rarity; // 3,4,5,6
  const points: string[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
    const r = 30 + rand(i) * 8;
    points.push(`${50 + Math.cos(angle) * r},${50 + Math.sin(angle) * r}`);
  }

  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
      {/* Concentric circles */}
      {[44, 36, 28].map((r) => (
        <circle key={r} cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="0.3" opacity="0.4" />
      ))}
      {/* Cross */}
      <path d="M50 4 L50 96 M4 50 L96 50" stroke={color} strokeWidth="0.3" opacity="0.25" />
      {/* Sigil polygon */}
      <polygon
        points={points.join(" ")}
        fill={color}
        fillOpacity="0.18"
        stroke={color}
        strokeWidth="0.8"
      />
      {/* Inner mark */}
      <circle cx="50" cy="50" r={2 + rarity} fill={color} />
      {/* Runes */}
      {Array.from({ length: 4 + rarity * 2 }).map((_, i) => {
        const a = (i / (4 + rarity * 2)) * Math.PI * 2;
        return (
          <circle
            key={i}
            cx={50 + Math.cos(a) * 42}
            cy={50 + Math.sin(a) * 42}
            r="0.7"
            fill={color}
          />
        );
      })}
    </svg>
  );
}
