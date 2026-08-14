import { createHash, randomUUID } from 'node:crypto';

export const ZEC_CONFIRMATIONS_REQUIRED = 10;

export function createZecPaymentIntent({ user, marketId, side, amountZec, refundAddress, depositAddress, confirmationsRequired = ZEC_CONFIRMATIONS_REQUIRED }) {
  required({ user, marketId, side, amountZec, refundAddress, depositAddress });
  if (!['buy', 'sell-settlement', 'deposit'].includes(side)) throw new TypeError('unsupported side');

  const nonce = randomUUID();
  const intentId = digest([user, marketId, side, amountZec, refundAddress, depositAddress, nonce].join(':'));

  return {
    protocol: 'zec-pump',
    version: 1,
    intentId,
    nonce,
    user,
    marketId,
    side,
    amountZec: amountZec.toString(),
    depositAddress,
    refundAddress,
    confirmationsRequired,
    status: 'awaiting_zec_payment'
  };
}

export function verifyZecPayment({ intent, tx }) {
  required({ intent, tx });
  const paidEnough = Number(tx.amountZec) >= Number(intent.amountZec);
  const sentToDeposit = tx.to === intent.depositAddress;
  const confirmed = Number(tx.confirmations) >= Number(intent.confirmationsRequired);

  return {
    intentId: intent.intentId,
    zcashTxid: tx.txid,
    valid: paidEnough && sentToDeposit && confirmed,
    paidEnough,
    sentToDeposit,
    confirmed,
    nextStatus: paidEnough && sentToDeposit && confirmed ? 'ready_to_credit_zec_asset' : 'waiting_for_confirmations'
  };
}

export function buildCreditMessage({ intent, zcashTxid, evmRecipient, zecAsset, chainId }) {
  required({ intent, zcashTxid, evmRecipient, zecAsset, chainId });
  return {
    protocol: 'zec-pump',
    version: 1,
    op: 'credit_native_zec_payment',
    intentId: intent.intentId,
    zcashTxid,
    evmRecipient,
    zecAsset,
    chainId: Number(chainId),
    amountZec: intent.amountZec,
    messageHash: digest([intent.intentId, zcashTxid, evmRecipient, zecAsset, chainId, intent.amountZec].join(':'))
  };
}

function digest(value) {
  return `0x${createHash('sha256').update(value).digest('hex')}`;
}

function required(fields) {
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') {
      throw new TypeError(`${key} is required`);
    }
  }
}
