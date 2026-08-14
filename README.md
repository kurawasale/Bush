# ZEC Inscription Launchpad

A starter implementation for a Pump.fun-style launchpad where tokens are anchored by Zcash inscriptions and traded through a ZEC-denominated smart-contract layer.

## Current scope

- Constant-product bonding-curve math in JavaScript.
- Zcash inscription payload builders for launches and checkpoints.
- Protocol simulator for buy/sell/graduation behavior.
- EVM contracts for token creation, ZEC-denominated bonding-curve markets, inscription-linked launch records, and native ZEC payment credits.
- Static light grey launch/trading UI in `public/`.
- Native ZEC payment-intent gateway primitives for users who pay from Zcash L1.

## Way forward

The next build target is a working EVM contract MVP where users can launch an inscription-anchored token and buy/sell it with a ZEC-denominated asset. The detailed milestone plan lives in [`docs/ROADMAP.md`](docs/ROADMAP.md).

## Development

```bash
npm test
npm run dev
```

## Design stance

Users must buy and sell through a ZEC-denominated asset. The first build does not operate a custom bridge; instead, deployments provide the `zecAsset` used on the EVM execution layer, such as wrapped ZEC or another ZEC-backed adapter.
