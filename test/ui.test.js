import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('light grey UI includes launch and ZEC trading surfaces', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');

  assert.match(html, /Launch on Zcash\. Trade with ZEC\./);
  assert.match(html, /Buy with ZEC/);
  assert.match(html, /ZEC markets/);
  assert.match(html, /Create native ZEC intent/);
  assert.match(html, /id="market-list"/);
  assert.match(css, /--bg: #eef0f3/);
  assert.match(css, /--panel: #f8f9fb/);
  assert.match(css, /selected-market/);
});
