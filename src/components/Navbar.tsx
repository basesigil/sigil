"use client";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export function Navbar() {
  return (
    <header className="relative z-10 border-b border-ink-700">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <Sigil />
          <div>
            <div className="font-display text-lg font-bold tracking-[0.2em] text-parchment">
              S · I · G · I · L
            </div>
            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-parchment-dim">
              Arcane Staking Protocol · Base
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden font-mono text-[10px] uppercase tracking-widest text-parchment-muted sm:block">
            v0.1.0 — testnet
          </div>
          <ConnectButton
            accountStatus={{ smallScreen: "avatar", largeScreen: "full" }}
            chainStatus="icon"
            showBalance={false}
          />
        </div>
      </div>
    </header>
  );
}

function Sigil() {
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" fill="none" className="text-ember">
      <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <circle cx="20" cy="20" r="13" stroke="currentColor" strokeWidth="1" />
      <path d="M20 7 L20 33 M7 20 L33 20" stroke="currentColor" strokeWidth="0.5" opacity="0.4" />
      <path
        d="M20 11 L25 20 L20 29 L15 20 Z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="20" cy="20" r="2" fill="currentColor" />
    </svg>
  );
}
