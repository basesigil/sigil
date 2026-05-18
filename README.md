# Sigil — MMO Staking dApp (Full Stack)

A complete on-chain MMO staking game on Base. Three Solidity contracts + a Next.js dapp with wallet connection, **dual USDC/ETH minting**, NFT summoning, and staking.

```
┌────────────────────────────────────────────────────────────────┐
│  USDC or ETH  →  $SIGIL  →  HERO NFT  →  STAKE  →  yield      │
└────────────────────────────────────────────────────────────────┘
```

## Tokenomics ($20k raise, low mcap launch)

| Bucket | Tokens | % | Notes |
|---|---|---|---|
| Public mint | 20,000,000 | 20% | Raises **$20,000** at $1 per 1,000 SIGIL batch |
| Liquidity | 20,000,000 | 20% | Pair with raised USDC + ETH ($0.001 floor) |
| Staking emissions | 50,000,000 | 50% | Drip-minted as yield by staking contract |
| Treasury / team | 10,000,000 | 10% | Owner-managed (multisig recommended) |
| **Total** | **100,000,000** | 100% | **FDV: $100k** |

Initial circulating supply post-LP: 40M → initial market cap ≈ **$40,000**.

## Payment options

Each mint batch costs **exactly $1**, paid in either:

- **USDC** — fixed `1.00 USDC` per batch. Oracle-independent.
- **ETH** — `$1` worth at live Chainlink ETH/USD rate. Dapp sends a 3% buffer for slippage; contract refunds excess automatically.

Both paths debit the same `MINTABLE_SUPPLY_CAP`, so the $20k raise ceiling is enforced regardless of mix.

## Quick start

### 1. Deploy contracts

```
1. SigilToken(usdcAddress, ethUsdFeedAddress, ownerAddress)
2. SigilHero(sigilToken, owner, 1000 ether, 100_000, "ipfs://baseuri/")
3. SigilStaking(sigilToken, sigilHero, owner, 604800)
4. SigilToken.setMinter(stakingAddress, true)
```

**Constructor inputs on Base** (verify Chainlink addresses [here](https://docs.chain.link/data-feeds/price-feeds/addresses)):

| Network | USDC | ETH/USD feed |
|---|---|---|
| Mainnet | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | `0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70` |
| Sepolia | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` | `0x4aDC67696bA383F43DD60A9e78F2C97Fbbfc7cb1` |

### 2. Configure frontend

```bash
cd sigil-dapp
cp .env.example .env.local
```

Fill in `.env.local` with deployed addresses + WalletConnect project ID.

### 3. Run

```bash
npm install
npm run dev
```

### 4. After mint hits $20k

```solidity
sigilToken.withdrawUSDC(lpDeployer);
sigilToken.withdrawETH(payable(lpDeployer));
sigilToken.mintReserved(lpDeployer, 20_000_000 ether);
// LP deployer pairs everything on Uniswap/Aerodrome at $0.001
sigilToken.mintReserved(treasuryMultisig, 10_000_000 ether);
```

## User flow

1. **Forge Currency** — Pick USDC or ETH. USDC needs one-time approval; ETH is a single direct payment.
2. **Summon Heroes** — Approve SIGIL, burn it to roll a Hero NFT.
3. **The Sanctum** — Approve staking contract, stake NFTs, claim SIGIL per second.

## Design system

Dark arcane-terminal aesthetic:
- **Display**: Cinzel (fantasy serif capitals)
- **Body**: JetBrains Mono (terminal feel)
- **Palette**: parchment on near-black ink, ember orange accent, rarity-tinted highlights
- **Surfaces**: 1px hairline borders with bracket-corner ornaments + grain overlay
- **Motion**: ember pulse on live yield, stagger fade-in on load

Theme tokens in `tailwind.config.ts`, base styles in `src/app/globals.css`.

## Production checklist

- [ ] Replace `block.prevrandao` rarity roll in `SigilHero.sol` with Chainlink VRF
- [ ] Add L2 Sequencer Uptime Feed check to `SigilToken.ethCost()` (Base mainnet: `0xBCF85224fc0756B9Fa45aA7892530B47e10b6433`)
- [ ] Audit staking rates against expected staked supply (50M emissions cap)
- [ ] Host NFT metadata at `{baseURI}{tokenId}.json`
- [ ] Verify all contracts on BaseScan
- [ ] Real WalletConnect project ID
- [ ] Multisig + timelock for the treasury allocation
- [ ] Tune `priceMaxAge` (default 1h) to match your risk tolerance

## Tech

Next.js 14 (App Router) · TypeScript · wagmi v2 · viem v2 · RainbowKit v2 · TanStack Query · Tailwind CSS · Solidity 0.8.20 · OpenZeppelin v5 · Chainlink Data Feeds
