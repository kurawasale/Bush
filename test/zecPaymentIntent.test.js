import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCreditMessage, createZecPaymentIntent, verifyZecPayment } from '../src/zecPaymentIntent.js';

test('native ZEC payment intent verifies confirmed Zcash payment and builds credit message', () => {
  const intent = createZecPaymentIntent({
    user: '0x000000000000000000000000000000000000bEEF',
    marketId: 'DOGZ-1',
    side: 'buy',
    amountZec: '1.5',
    refundAddress: 'u1refundaddress',
    depositAddress: 'u1depositaddress'
  });

  const verification = verifyZecPayment({
    intent,
    tx: {
      txid: '0x'.padEnd(66, 'a'),
      to: 'u1depositaddress',
      amountZec: '1.5',
      confirmations: 10
    }
  });

  assert.equal(verification.valid, true);
  assert.equal(verification.nextStatus, 'ready_to_credit_zec_asset');

  const credit = buildCreditMessage({
    intent,
    zcashTxid: verification.zcashTxid,
    evmRecipient: intent.user,
    zecAsset: '0x0000000000000000000000000000000000000ZEC',
    chainId: 8453
  });

  assert.equal(credit.op, 'credit_native_zec_payment');
  assert.equal(credit.amountZec, '1.5');
  assert.match(credit.messageHash, /^0x[0-9a-f]{64}$/);
});
