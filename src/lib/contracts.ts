// Contract addresses & ABIs. ABIs are inline `as const` so wagmi v2 infers types.

export const SIGIL_TOKEN_ADDRESS = (process.env.NEXT_PUBLIC_SIGIL_TOKEN_ADDRESS ??
  "0x0000000000000000000000000000000000000000") as `0x${string}`;
export const SIGIL_HERO_ADDRESS = (process.env.NEXT_PUBLIC_SIGIL_HERO_ADDRESS ??
  "0x0000000000000000000000000000000000000000") as `0x${string}`;
export const SIGIL_STAKING_ADDRESS = (process.env.NEXT_PUBLIC_SIGIL_STAKING_ADDRESS ??
  "0x0000000000000000000000000000000000000000") as `0x${string}`;

// ─── SigilToken ABI ──────────────────────────────────────────────────────────
export const sigilTokenAbi = [
  // Mint (ETH-only)
  { type: "function", name: "mint", stateMutability: "payable",
    inputs: [{ name: "amount", type: "uint256" }], outputs: [] },
  { type: "function", name: "mintTo", stateMutability: "payable",
    inputs: [{ name: "amount", type: "uint256" }, { name: "recipient", type: "address" }], outputs: [] },
  { type: "function", name: "ethCost", stateMutability: "pure",
    inputs: [{ name: "amount", type: "uint256" }], outputs: [{ type: "uint256" }] },
  // Supply / progress
  { type: "function", name: "publicMinted", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "publicMintableRemaining", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "ethRaised", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "MINTABLE_SUPPLY_CAP", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "TOKENS_PER_MINT", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "MINT_PRICE_ETH", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "TARGET_RAISE_ETH", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "totalSupply", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  // ERC20
  { type: "function", name: "balanceOf", stateMutability: "view",
    inputs: [{ name: "account", type: "address" }], outputs: [{ type: "uint256" }] },
  { type: "function", name: "approve", stateMutability: "nonpayable",
    inputs: [{ name: "spender", type: "address" }, { name: "value", type: "uint256" }],
    outputs: [{ type: "bool" }] },
  { type: "function", name: "allowance", stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }, { name: "spender", type: "address" }],
    outputs: [{ type: "uint256" }] },
  { type: "function", name: "mintingPaused", stateMutability: "view",
    inputs: [], outputs: [{ type: "bool" }] },
] as const;

// ─── SigilHero ABI ───────────────────────────────────────────────────────────
export const sigilHeroAbi = [
  { type: "function", name: "summon", stateMutability: "nonpayable",
    inputs: [{ name: "quantity", type: "uint256" }], outputs: [] },
  { type: "function", name: "summonPrice", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "maxSupply", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "totalSupply", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "balanceOf", stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }], outputs: [{ type: "uint256" }] },
  { type: "function", name: "ownerOf", stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }], outputs: [{ type: "address" }] },
  { type: "function", name: "tokenOfOwnerByIndex", stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }, { name: "index", type: "uint256" }],
    outputs: [{ type: "uint256" }] },
  { type: "function", name: "heroes", stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "rarity", type: "uint8" },
      { name: "power", type: "uint16" },
      { name: "bornAt", type: "uint64" },
    ] },
  { type: "function", name: "rarityOf", stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }], outputs: [{ type: "uint8" }] },
  { type: "function", name: "isApprovedForAll", stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }, { name: "operator", type: "address" }],
    outputs: [{ type: "bool" }] },
  { type: "function", name: "setApprovalForAll", stateMutability: "nonpayable",
    inputs: [{ name: "operator", type: "address" }, { name: "approved", type: "bool" }],
    outputs: [] },
] as const;

// ─── SigilStaking ABI ────────────────────────────────────────────────────────
export const sigilStakingAbi = [
  { type: "function", name: "stake", stateMutability: "nonpayable",
    inputs: [{ name: "tokenIds", type: "uint256[]" }], outputs: [] },
  { type: "function", name: "unstake", stateMutability: "nonpayable",
    inputs: [{ name: "tokenIds", type: "uint256[]" }], outputs: [] },
  { type: "function", name: "claim", stateMutability: "nonpayable",
    inputs: [{ name: "tokenId", type: "uint256" }], outputs: [{ type: "uint256" }] },
  { type: "function", name: "claimAll", stateMutability: "nonpayable",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "pendingReward", stateMutability: "view",
    inputs: [{ name: "tokenId", type: "uint256" }], outputs: [{ type: "uint256" }] },
  { type: "function", name: "pendingRewardOf", stateMutability: "view",
    inputs: [{ name: "user", type: "address" }], outputs: [{ type: "uint256" }] },
  { type: "function", name: "stakedTokensOf", stateMutability: "view",
    inputs: [{ name: "user", type: "address" }], outputs: [{ type: "uint256[]" }] },
  { type: "function", name: "stakes", stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [
      { name: "owner", type: "address" },
      { name: "stakedAt", type: "uint64" },
      { name: "lastClaimAt", type: "uint64" },
      { name: "rate", type: "uint256" },
    ] },
  { type: "function", name: "lockPeriod", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "rateCommon", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "rateRare", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "rateEpic", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
  { type: "function", name: "rateLegendary", stateMutability: "view",
    inputs: [], outputs: [{ type: "uint256" }] },
] as const;

// ─── Rarity helpers ──────────────────────────────────────────────────────────
export const RARITY_NAMES = ["Common", "Rare", "Epic", "Legendary"] as const;
export const RARITY_COLORS = ["#9c9285", "#5a8eb8", "#a45ec9", "#d4923a"] as const;
export type Rarity = 0 | 1 | 2 | 3;
