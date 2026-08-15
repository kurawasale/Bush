import test from 'node:test';
import assert from 'node:assert/strict';
import { quoteBuy, quoteSell } from '../src/bondingCurve.js';
import { ZecLaunchpadMarket } from '../src/protocolSimulator.js';

const ZEC = 100_000_000n;

test('buy quote increases virtual ZEC reserve and returns tokens', () => {
  const quote = quoteBuy({
    virtualZecReserve: 10n * ZEC,
    virtualTokenReserve: 1_000_000_000n,
    zecIn: ZEC,
    feeBps: 100n
  });

  assert.equal(quote.fee, 1_000_000n);
  assert.equal(quote.netZecIn, 99_000_000n);
  assert.ok(quote.tokensOut > 0n);
  assert.ok(quote.newZecReserve > 10n * ZEC);
  assert.ok(quote.newTokenReserve < 1_000_000_000n);
});

test('sell quote returns ZEC and increases virtual token reserve', () => {
  const quote = quoteSell({
    virtualZecReserve: 11n * ZEC,
    virtualTokenReserve: 900_000_000n,
    tokensIn: 10_000_000n,
    feeBps: 100n
  });

  assert.ok(quote.grossZecOut > quote.zecOut);
  assert.ok(quote.zecOut > 0n);
  assert.equal(quote.newTokenReserve, 910_000_000n);
  assert.ok(quote.newZecReserve < 11n * ZEC);
});

test('market graduates after ZEC reserve threshold', () => {
  const market = new ZecLaunchpadMarket({
    tokenId: 'zecpump:dogz',
    ticker: 'DOGZ',
    name: 'Dog Zcash',
    supply: 1_000_000_000n,
    virtualZecReserve: 10n * ZEC,
    virtualTokenReserve: 1_000_000_000n,
    graduationThresholdZec: ZEC,
    feeBps: 0n
  });

  market.buy(ZEC);

  assert.equal(market.graduated, true);
  assert.equal(market.realZecReserve, ZEC);
});

test('launch inscription ties token to smart-contract market', () => {
  const market = new ZecLaunchpadMarket({
    tokenId: 'zcash-txid:0',
    ticker: 'DOGZ',
    name: 'Dog Zcash',
    supply: 1_000_000_000n,
    virtualZecReserve: 10n * ZEC,
    virtualTokenReserve: 1_000_000_000n,
    graduationThresholdZec: 100n * ZEC
  });

  const inscription = market.inscription({
    market: '0x000000000000000000000000000000000000dEaD',
    executionLayer: 'base',
    metadataUri: 'ipfs://dogz'
  });

  assert.equal(inscription.p, 'zec-pump');
  assert.equal(inscription.op, 'launch');
  assert.equal(inscription.execution_layer, 'base');
  assert.equal(inscription.market, '0x000000000000000000000000000000000000dEaD');
});
