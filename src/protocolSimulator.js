import { quoteBuy, quoteSell } from './bondingCurve.js';
import { buildLaunchInscription } from './inscription.js';

export class ZecLaunchpadMarket {
  constructor({ tokenId, ticker, name, supply, virtualZecReserve, virtualTokenReserve, feeBps = 100n, graduationThresholdZec }) {
    this.tokenId = tokenId;
    this.ticker = ticker;
    this.name = name;
    this.supply = BigInt(supply);
    this.virtualZecReserve = BigInt(virtualZecReserve);
    this.virtualTokenReserve = BigInt(virtualTokenReserve);
    this.realZecReserve = 0n;
    this.tokensSold = 0n;
    this.feeBps = BigInt(feeBps);
    this.graduationThresholdZec = BigInt(graduationThresholdZec);
    this.graduated = false;
  }

  inscription({ market, executionLayer, metadataUri }) {
    return buildLaunchInscription({
      tokenId: this.tokenId,
      ticker: this.ticker,
      name: this.name,
      supply: this.supply,
      market,
      executionLayer,
      metadataUri
    });
  }

  buy(zecIn) {
    if (this.graduated) throw new Error('market graduated');
    const quote = quoteBuy({
      virtualZecReserve: this.virtualZecReserve,
      virtualTokenReserve: this.virtualTokenReserve,
      zecIn: BigInt(zecIn),
      feeBps: this.feeBps
    });

    if (this.tokensSold + quote.tokensOut > this.supply) {
      throw new Error('insufficient token supply');
    }

    this.virtualZecReserve = quote.newZecReserve;
    this.virtualTokenReserve = quote.newTokenReserve;
    this.realZecReserve += quote.netZecIn;
    this.tokensSold += quote.tokensOut;
    this.graduated = this.realZecReserve >= this.graduationThresholdZec;

    return quote;
  }

  sell(tokensIn) {
    if (this.graduated) throw new Error('market graduated');
    const amount = BigInt(tokensIn);
    if (amount > this.tokensSold) throw new Error('cannot sell more than circulating curve supply');

    const quote = quoteSell({
      virtualZecReserve: this.virtualZecReserve,
      virtualTokenReserve: this.virtualTokenReserve,
      tokensIn: amount,
      feeBps: this.feeBps
    });

    if (quote.zecOut > this.realZecReserve) throw new Error('insufficient real ZEC reserve');

    this.virtualZecReserve = quote.newZecReserve;
    this.virtualTokenReserve = quote.newTokenReserve;
    this.realZecReserve -= quote.grossZecOut;
    this.tokensSold -= amount;

    return quote;
  }
}
