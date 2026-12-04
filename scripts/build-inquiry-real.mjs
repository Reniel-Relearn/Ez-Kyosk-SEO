// Isolated enabled fixture for a separately authorized real test. Never deploy.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

execFileSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', 'artifacts/inquiry-e2e-site'], {
  stdio: 'inherit', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', BASE_PATH: '/', SITE_URL: 'https://www.ezkyosk.com',
    PUBLIC_SEARCH_INDEXING_ENABLED: 'false', PUBLIC_CONTACT_EMAIL: 'info@ezkyosk.com',
    PUBLIC_INQUIRIES_ENABLED: 'true', PUBLIC_INQUIRY_PRIVACY_APPROVED: 'true', INQUIRY_LOCAL_REVIEW: 'false',
    PUBLIC_FORM_ENDPOINT: 'https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry',
  },
});
const html = await readFile('artifacts/inquiry-e2e-site/contact/index.html', 'utf8');
assert.ok(html.includes('data-live="true"'));
assert.ok(html.includes('https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry'));
assert.ok(html.includes('noindex'));
assert.ok(!html.includes('inquiry-review-notice'));
console.log('PASS: isolated real-test fixture. Existing review snapshot and deployment workflow unchanged.');
