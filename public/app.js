const state = {
  connected: false,
  side: 'buy',
  markets: [
    { ticker: 'DOGZ', name: 'Dog Zcash', reserve: 74, target: 100, volume: 32.8, graduated: false, tokensPerZec: 8_420_000 },
    { ticker: 'SHIELD', name: 'Shielded Meme', reserve: 21, target: 100, volume: 9.4, graduated: false, tokensPerZec: 12_100_000 },
    { ticker: 'ORCH', name: 'Orchard Cat', reserve: 100, target: 100, volume: 211.7, graduated: true, tokensPerZec: 3_900_000 }
  ],
  activeMarketIndex: 0
};

const $ = (selector) => document.querySelector(selector);
const nameInput = $('#token-name');
const tickerInput = $('#token-ticker');
const targetInput = $('#token-target');
const title = $('#preview-title');
const receiveTicker = $('#receive-ticker');
const receiveAmount = $('#receive-amount');
const payAmount = $('#pay-amount');
const paySymbol = $('#pay-symbol');
const progress = $('#curve-progress');
const curveBar = $('#curve-bar');
const marketList = $('#market-list');
const launchOutput = $('#launch-output');
const tradeOutput = $('#trade-output');
const intentOutput = $('#intent-output');

function activeMarket() {
  return state.markets[state.activeMarketIndex];
}

function formatNumber(value) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(value);
}

function marketProgress(market) {
  return Math.min(100, Math.round((market.reserve / market.target) * 100));
}

function updateQuote() {
  const market = activeMarket();
  const amount = Number.parseFloat(payAmount.value || '0');
  const output = state.side === 'buy' ? amount * market.tokensPerZec : amount / market.tokensPerZec;

  receiveAmount.value = Number.isFinite(output) ? formatNumber(output) : '0';
  paySymbol.textContent = state.side === 'buy' ? 'ZEC' : market.ticker;
  receiveTicker.textContent = state.side === 'buy' ? market.ticker : 'ZEC';
  $('#execute-trade').textContent = state.side === 'buy' ? 'Buy with ZEC' : 'Sell for ZEC';
}

function renderActiveMarket() {
  const market = activeMarket();
  const percent = marketProgress(market);
  title.textContent = `${market.ticker} / ZEC`;
  progress.textContent = market.graduated ? 'Graduated' : `${percent}%`;
  curveBar.style.width = `${percent}%`;
  updateQuote();
}

function renderMarkets() {
  marketList.innerHTML = '';
  state.markets.forEach((market, index) => {
    const item = document.createElement('article');
    item.className = index === state.activeMarketIndex ? 'selected-market' : '';
    item.innerHTML = `<span>${market.ticker}</span><strong>${market.graduated ? 'Graduated' : `${marketProgress(market)}% curve`}</strong><em>${formatNumber(market.volume)} ZEC vol</em>`;
    item.addEventListener('click', () => {
      state.activeMarketIndex = index;
      render();
    });
    marketList.append(item);
  });
}

function renderStats() {
  const reserve = state.markets.reduce((sum, market) => sum + market.reserve, 0);
  $('#total-reserve').textContent = formatNumber(reserve);
  $('#total-launches').textContent = String(state.markets.length);
  $('#total-graduated').textContent = String(state.markets.filter((market) => market.graduated).length);
}

function render() {
  renderActiveMarket();
  renderMarkets();
  renderStats();
}

function launchMarket(event) {
  event.preventDefault();
  const ticker = tickerInput.value.trim().toUpperCase() || 'TOKEN';
  const target = Number.parseFloat(targetInput.value || '100');
  const market = {
    ticker,
    name: nameInput.value.trim() || ticker,
    reserve: 0,
    target: Number.isFinite(target) && target > 0 ? target : 100,
    volume: 0,
    graduated: false,
    tokensPerZec: 10_000_000 + Math.round(Math.random() * 4_000_000)
  };

  state.markets.unshift(market);
  state.activeMarketIndex = 0;
  launchOutput.value = `${ticker} launch created: inscription pending, ZEC market opened.`;
  render();
}

function executeTrade() {
  const market = activeMarket();
  const amount = Number.parseFloat(payAmount.value || '0');
  if (!Number.isFinite(amount) || amount <= 0) {
    tradeOutput.value = 'Enter a valid amount first.';
    return;
  }

  if (state.side === 'buy') {
    market.reserve += amount * 0.99;
    market.volume += amount;
    market.graduated = market.reserve >= market.target;
    tradeOutput.value = `Bought ${receiveAmount.value} ${market.ticker} with ${amount} ZEC.`;
  } else {
    const zecOut = amount / market.tokensPerZec;
    market.reserve = Math.max(0, market.reserve - zecOut);
    market.volume += zecOut;
    tradeOutput.value = `Sold ${amount} ${market.ticker} for ${formatNumber(zecOut)} ZEC.`;
  }
  render();
}

function createNativeIntent() {
  const market = activeMarket();
  const amount = Number.parseFloat(payAmount.value || '0');
  const intentId = `zec-pump-${market.ticker.toLowerCase()}-${Date.now().toString(36)}`;
  intentOutput.value = `Intent ${intentId}: send ${amount || 1} native ZEC, then gateway credits ${market.ticker} buy.`;
}

$('#connect-wallet').addEventListener('click', () => {
  state.connected = !state.connected;
  $('#connect-wallet').textContent = state.connected ? 'ZEC connected' : 'Connect ZEC';
  $('#protocol-status').textContent = state.connected ? 'Wallet ready' : 'Demo live';
});

$('#launch-form').addEventListener('submit', launchMarket);
$('#execute-trade').addEventListener('click', executeTrade);
$('#native-intent').addEventListener('click', createNativeIntent);
payAmount.addEventListener('input', updateQuote);
for (const tab of document.querySelectorAll('.tab')) {
  tab.addEventListener('click', () => {
    state.side = tab.dataset.side;
    document.querySelectorAll('.tab').forEach((button) => button.classList.toggle('active', button === tab));
    updateQuote();
  });
}

tickerInput.addEventListener('input', () => {
  receiveTicker.textContent = tickerInput.value.trim().toUpperCase() || 'TOKEN';
});

render();
