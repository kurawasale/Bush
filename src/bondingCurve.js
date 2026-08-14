export const BPS_DENOMINATOR = 10_000n;

export function quoteBuy({ virtualZecReserve, virtualTokenReserve, zecIn, feeBps = 0n }) {
  assertPositive(virtualZecReserve, 'virtualZecReserve');
  assertPositive(virtualTokenReserve, 'virtualTokenReserve');
  assertPositive(zecIn, 'zecIn');

  const fee = (zecIn * feeBps) / BPS_DENOMINATOR;
  const netZecIn = zecIn - fee;
  const k = virtualZecReserve * virtualTokenReserve;
  const newZecReserve = virtualZecReserve + netZecIn;
  const newTokenReserve = k / newZecReserve;
  const tokensOut = virtualTokenReserve - newTokenReserve;

  return { fee, netZecIn, tokensOut, newZecReserve, newTokenReserve };
}

export function quoteSell({ virtualZecReserve, virtualTokenReserve, tokensIn, feeBps = 0n }) {
  assertPositive(virtualZecReserve, 'virtualZecReserve');
  assertPositive(virtualTokenReserve, 'virtualTokenReserve');
  assertPositive(tokensIn, 'tokensIn');

  const k = virtualZecReserve * virtualTokenReserve;
  const newTokenReserve = virtualTokenReserve + tokensIn;
  const newZecReserve = k / newTokenReserve;
  const grossZecOut = virtualZecReserve - newZecReserve;
  const fee = (grossZecOut * feeBps) / BPS_DENOMINATOR;
  const zecOut = grossZecOut - fee;

  return { fee, grossZecOut, zecOut, newZecReserve, newTokenReserve };
}

function assertPositive(value, name) {
  if (typeof value !== 'bigint' || value <= 0n) {
    throw new TypeError(`${name} must be a positive bigint`);
  }
}
