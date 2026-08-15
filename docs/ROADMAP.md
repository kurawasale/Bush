# Way forward

The product target is simple: users should launch inscription-anchored tokens and buy/sell them with a ZEC-denominated asset without doing OTC trades.

## Decision: ship on an EVM execution layer first

Zcash L1 remains the origin/anchor layer. Trading runs on an EVM chain such as Base or Arbitrum because it already has smart contracts, wallets, RPC providers, AMMs, and indexing infrastructure. This avoids building a new chain before the product is proven.

## Non-negotiables

- Every launch must have a Zcash inscription anchor.
- Every market must use a ZEC-denominated asset as the buy/sell currency.
- The protocol must not require users to manually OTC inscription tokens.
- The first version must not build or operate a custom ZEC bridge.
- The contracts must accept a deployment-configured `zecAsset`, allowing the team to plug in the most credible available ZEC-backed asset for the selected EVM chain.

## Phase 1: Contract MVP

Build real EVM contracts for:

1. `PumpToken` — ERC-20-compatible token minted by each launch market.
2. `ZecPumpLaunchpad` — factory that creates launch markets and stores the Zcash inscription ID.
3. `BondingCurveMarket` — buy/sell contract where users trade against `zecAsset`.
4. `FeeVault` — collects launch, buy, sell, and graduation fees.
5. `MetadataRegistry` — maps Zcash inscription IDs to EVM markets and token contracts.

Done means a local test can launch a token, buy with mock ZEC, sell back to mock ZEC, and trigger graduation.

## Phase 2: Zcash inscription pipeline

Build the inscription/indexing service that:

1. Creates the `zec-pump` launch inscription.
2. Waits for confirmation.
3. Submits the inscription ID to the EVM launch transaction or verifies an already-created pending market.
4. Indexes launch metadata for the frontend.

Done means each EVM token page can show its canonical Zcash inscription transaction ID.

## Phase 3: ZEC asset selection

Choose the production `zecAsset` for the target EVM chain.

Possible choices:

- existing wrapped ZEC if credible liquidity and issuer security exist,
- institutional/custodial ZEC-backed token,
- protocol-governed adapter added later,
- temporary mock ZEC only for testnet.

Done means users can buy and sell with a ZEC-denominated asset on the selected execution chain.

## Phase 4: Frontend MVP

Build the app screens:

1. Launch token.
2. Token detail page.
3. Buy with ZEC.
4. Sell for ZEC.
5. Bonding curve progress.
6. Recent trades.
7. Zcash inscription verification badge.

Done means a user does not need to know about inscriptions or OTC trading.

## Phase 5: Graduation liquidity

When a token reaches the configured ZEC reserve threshold:

1. Pause bonding-curve trading.
2. Pair reserved token supply with accumulated `zecAsset`.
3. Create or seed an EVM AMM pool.
4. Lock or burn LP according to launch rules.
5. Mark the token as graduated.

Done means users continue trading through AMM liquidity after the Pump-style curve finishes.

## Phase 6: Hardening

Before mainnet value:

- full Solidity tests,
- invariant/fuzz tests for curve accounting,
- reentrancy and fee audits,
- inscription spoofing protection,
- duplicate ticker policy,
- emergency pause policy,
- production indexer monitoring,
- external security review.

## Immediate next task

Replace the current Solidity skeleton with a working local-contract MVP:

- minimal ERC-20 `PumpToken`,
- launch factory,
- mock ZEC asset for tests,
- buy/sell bonding curve contract,
- graduation threshold event,
- tests proving users can buy and sell with ZEC-denominated tokens.
