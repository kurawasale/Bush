import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Solidity MVP includes token, market, and factory wiring for ZEC-denominated trading', async () => {
  const launchpad = await readFile(new URL('../contracts/ZecPumpLaunchpad.sol', import.meta.url), 'utf8');
  const market = await readFile(new URL('../contracts/BondingCurveMarket.sol', import.meta.url), 'utf8');
  const token = await readFile(new URL('../contracts/PumpToken.sol', import.meta.url), 'utf8');

  assert.match(launchpad, /new PumpToken/);
  assert.match(launchpad, /new BondingCurveMarket/);
  assert.match(launchpad, /launchByInscription/);
  assert.match(market, /function buy\(uint256 zecIn, uint256 minTokensOut\)/);
  assert.match(market, /function buyWithNativeZecCredit\(bytes32 intentId, uint256 minTokensOut\)/);
  assert.match(market, /function sell\(uint256 tokensIn, uint256 minZecOut\)/);
  assert.match(market, /realZecReserve/);
  assert.match(market, /nativePaymentGateway\.credits/);
  assert.match(market, /nativePaymentGateway\.consumeCredit/);
  assert.match(token, /function mintFromMarket/);
  assert.match(token, /function burnFromMarket/);
  const gateway = await readFile(new URL('../contracts/ZecNativePaymentGateway.sol', import.meta.url), 'utf8');
  assert.match(gateway, /IERC20\(credit\.zecAsset\)\.transfer\(msg\.sender, credit\.amount\)/);
});
