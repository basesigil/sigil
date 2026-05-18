"use client";
import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { base, baseSepolia } from "wagmi/chains";

const useSepolia = process.env.NEXT_PUBLIC_CHAIN !== "mainnet";

export const wagmiConfig = getDefaultConfig({
  appName: "Sigil",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo",
  chains: useSepolia ? [baseSepolia] : [base],
  ssr: true,
});

export const activeChain = useSepolia ? baseSepolia : base;
