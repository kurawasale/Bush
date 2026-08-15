import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('frontend app wires launch, trade, and native ZEC intent actions', async () => {
  const app = await readFile(new URL('../public/app.js', import.meta.url), 'utf8');

  assert.match(app, /function launchMarket/);
  assert.match(app, /function executeTrade/);
  assert.match(app, /function createNativeIntent/);
  assert.match(app, /Bought \$\{receiveAmount\.value\}/);
  assert.match(app, /send \$\{amount \|\| 1\} native ZEC/);
});
