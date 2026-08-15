# ZEC inscription launchpad architecture

This repository starts a Pump.fun-style launchpad where Zcash is always part of the flow:

- Zcash L1 provides launch inscriptions and canonical token-origin records.
- An EVM smart-contract layer such as Base or Arbitrum executes bonding-curve trading.
- Users buy and sell against a ZEC-denominated asset adapter (`zZEC`/`wZEC`/custodial ZEC credit depending on deployment).
- The indexer links Zcash inscription transaction IDs to EVM launch markets.

## No custom bridge in v1

The protocol does not implement its own ZEC bridge in v1. Instead, the EVM contracts accept a deployment-supplied `zecAsset` address. That address can be an existing wrapped ZEC token, a regulated/custodial ZEC credit, or another ZEC-backed asset chosen by governance/deployment.

## Launch flow

1. The creator submits token metadata in the app.
2. The app creates a Zcash inscription with protocol `zec-pump` and operation `launch`.
3. The EVM `ZecPumpLaunchpad` records the Zcash inscription ID and opens the market.
4. Users buy/sell with the configured ZEC-denominated asset.
5. At graduation, liquidity can be seeded into an EVM AMM using the same ZEC-denominated asset.

## Authority split

- Zcash is authoritative for inscription existence and token-origin proof.
- The smart-contract layer is authoritative for trading, curve accounting, fees, and graduation.
- The indexer is responsible for presenting the combined state to the frontend.

## Native ZEC payment intent path

For users who insist on paying with native ZEC, the app creates a payment intent. The user sends native ZEC on Zcash L1, watcher nodes confirm the transaction, and the EVM layer receives a signed credit message that can be consumed by the launchpad market. This is the only practical way for an EVM contract to react to native Zcash payments without users manually trading OTC.

The first implementation keeps this boundary explicit through `ZecNativePaymentGateway`: it records a Zcash transaction ID, recipient, ZEC-denominated asset, and amount after an attestor confirms the native ZEC payment.

## Native ZEC buy execution

The market now has two buy paths:

1. `buy(zecIn, minTokensOut)` for users who already hold the configured EVM-side ZEC asset.
2. `buyWithNativeZecCredit(intentId, minTokensOut)` for users who paid native ZEC on Zcash L1 and received an attested gateway credit.

The gateway transfers the credited ZEC-denominated asset into the market before the bonding-curve buy executes, keeping the market reserve funded for later sells.
