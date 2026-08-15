export function buildLaunchInscription({ tokenId, ticker, name, supply, market, executionLayer, metadataUri }) {
  required({ tokenId, ticker, name, supply, market, executionLayer });
  return {
    p: 'zec-pump',
    op: 'launch',
    v: '1',
    token_id: tokenId,
    ticker,
    name,
    supply: supply.toString(),
    market,
    execution_layer: executionLayer,
    metadata: metadataUri ?? null
  };
}

export function buildCheckpointInscription({ layerBlock, stateRoot, tradeRoot, withdrawalRoot }) {
  required({ layerBlock, stateRoot });
  return {
    p: 'zec-pump',
    op: 'checkpoint',
    v: '1',
    layer_block: layerBlock.toString(),
    state_root: stateRoot,
    trade_root: tradeRoot ?? null,
    withdrawal_root: withdrawalRoot ?? null
  };
}

function required(fields) {
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') {
      throw new TypeError(`${key} is required`);
    }
  }
}
