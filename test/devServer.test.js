import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('dev server script serves from public directory', async () => {
  const server = await readFile(new URL('../scripts/dev-server.js', import.meta.url), 'utf8');

  assert.match(server, /createServer/);
  assert.match(server, /public/);
  assert.match(server, /ZEC launchpad UI/);
});
