import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Worker opts into fail-closed error redirects without enabling inquiries', async () => {
  const config = await readFile(new URL('./wrangler.jsonc', import.meta.url), 'utf8');
  assert.match(config, /"compatibility_flags"\s*:\s*\["fetch_redirect_error"\]/);
  assert.match(config, /"compatibility_date"\s*:\s*"2026-12-02"/);
  assert.match(config, /"ENABLE_INQUIRIES"\s*:\s*"false"/);
  assert.match(config, /"main"\s*:\s*"src\/index.mjs"/);
});
