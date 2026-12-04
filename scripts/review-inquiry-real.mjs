// Explicitly authorized real test, ONE browser submission, no production deploy.
// This private transport serves the enabled build only in its own browser context.
// Turnstile scripts/frames and verification are real and are never intercepted.
import { chromium } from '@playwright/test';
import { randomBytes, createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep, extname } from 'node:path';

if (process.argv.slice(2).join(' ') !== '--one-submission-approved') {
  console.error('No test started. Fresh approval for one real form submission is required.');
  process.exit(1);
}
const root = fileURLToPath(new URL('../', import.meta.url));
const site = resolve(root, 'artifacts/inquiry-e2e-site');
const artifacts = resolve(root, 'artifacts/inquiry-e2e');
const origin = 'https://www.ezkyosk.com';
const endpoint = 'https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry';
const proxy = 'http://127.0.0.1:8798';
const authorization = `Bearer ${randomBytes(32).toString('hex')}`;
const hash = createHash('sha256').update(authorization).digest('hex');
const expiresAt = Date.now() + 15 * 60_000;
const state = { phase: 'starting', startedAt: new Date().toISOString(), expiresAt: new Date(expiresAt).toISOString(),
  browserSubmissions: 0, productionChanged: false, mode: 'private-real-end-to-end', remoteDevStopped: false };
let child, browser, context, control, expiryTimer, settleTimer, exited = false, stopping = false;
await mkdir(artifacts, { recursive: true });
const save = () => writeFile(resolve(artifacts, 'session.json'), JSON.stringify(state, null, 2));
async function stopRemote() {
  if (!child?.pid || exited) { state.remoteDevStopped = true; return; }
  if (process.platform === 'win32') {
    state.remoteDevStopped = spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], {
      windowsHide: true, stdio: 'ignore', timeout: 5000,
    }).status === 0;
  } else state.remoteDevStopped = child.kill('SIGTERM');
}
async function shutdown(reason) {
  if (stopping) return;
  stopping = true;
  clearTimeout(expiryTimer); clearTimeout(settleTimer);
  await stopRemote();
  state.closedAt = new Date().toISOString(); state.closedReason = reason;
  await save();
  await browser?.close().catch(() => {});
  control?.close();
  console.log(JSON.stringify({ phase: state.phase, closedReason: reason, browserSubmissions: state.browserSubmissions,
    remoteDevStopped: state.remoteDevStopped, productionChanged: false }));
}
process.on('SIGINT', () => { void shutdown('operator_stopped'); });
try {
  const html = await readFile(resolve(site, 'contact/index.html'), 'utf8');
  if (!html.includes('data-live="true"') || !html.includes(endpoint) || html.includes('inquiry-review-notice')) throw Error('fixture_not_enabled');
  control = createServer((request, response) => {
    if (request.method !== 'GET' || request.url !== '/status') { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(state));
  });
  await new Promise((accept, reject) => { control.once('error', reject); control.listen(4354, '127.0.0.1', accept); });
  child = spawn(process.execPath, ['node_modules/wrangler/wrangler-dist/cli.js', 'dev', 'e2e-session.mjs',
    '--config', 'wrangler.jsonc', '--remote', '--ip', '127.0.0.1', '--port', '8798',
    '--var', 'ENABLE_INQUIRIES:true', '--var', 'SENDER_EMAIL:info@ezkyosk.com',
    '--define', `E2E_AUTH_HASH:${JSON.stringify(hash)}`, '--define', `E2E_EXPIRES_AT:${expiresAt}`,
    '--show-interactive-dev-session=false', '--log-level', 'error',
  ], { cwd: resolve(root, 'workers/inquiries'), windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: {
    ...process.env, WRANGLER_SEND_METRICS: 'false', CLOUDFLARE_ACCOUNT_ID: 'd97925d548f0b9c4b254a55dee8811a7',
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false', CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false',
  } });
  child.stdout.resume(); child.stderr.resume();
  child.on('exit', () => { exited = true; }); child.on('error', () => { exited = true; });
  let ready;
  const deadline = Date.now() + 45_000;
  while (!exited && Date.now() < deadline) {
    try {
      const response = await fetch(`${proxy}/ready`, { headers: { Authorization: authorization }, redirect: 'error', signal: AbortSignal.timeout(1000) });
      if (response.ok) { ready = await response.json(); break; }
    } catch { /* readiness requests cannot send */ }
    await new Promise(accept => setTimeout(accept, 500));
  }
  if (!ready?.secretsPresent || !ready?.rateLimiterPresent || !ready?.enabled) throw Error('remote_dev_not_ready');
  browser = await chromium.launch({ channel: 'msedge', headless: false });
  context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, serviceWorkers: 'block' });
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin && request.method() === 'GET') {
      try {
        let file = resolve(site, '.' + decodeURIComponent(url.pathname));
        if (!file.startsWith(site + sep)) throw Error('outside');
        if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
        let body = await readFile(file);
        const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' }[extname(file)] || 'application/octet-stream';
        if (extname(file) === '.html') body = Buffer.from(body.toString().replace('<title>', '<title>PRIVATE FORM TEST | '));
        await route.fulfill({ status: 200, contentType: mime, body, headers: { 'Cache-Control': 'no-store' } });
      } catch { await route.fulfill({ status: 404, body: 'Private test file unavailable' }); }
      return;
    }
    if (request.url() === endpoint) {
      const headers = await request.allHeaders();
      // Never manufacture an allowed Origin for a request from another page.
      if (headers.origin !== origin || !['POST', 'OPTIONS'].includes(request.method())) { await route.abort(); return; }
      if (request.method() === 'POST') {
        if (state.browserSubmissions || stopping || Date.now() >= expiresAt) { await route.fulfill({ status: 503, body: '{"code":"unavailable"}', contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': origin } }); return; }
        state.browserSubmissions = 1; state.phase = 'submitting'; await save();
      }
      try {
        const forwardedHeaders = { ...headers, Authorization: authorization };
        for (const name of ['host', 'content-length', 'connection', 'accept-encoding']) delete forwardedHeaders[name];
        const forwarded = await fetch(`${proxy}/inquiry`, { method: request.method(),
          headers: forwardedHeaders,
          body: request.postDataBuffer() || undefined, redirect: 'error', signal: AbortSignal.timeout(25_000) });
        const body = await forwarded.text();
        const publicHeaders = Object.fromEntries(forwarded.headers);
        for (const name of ['x-e2e-message-id', 'x-e2e-verification', 'content-encoding', 'content-length', 'transfer-encoding', 'connection']) delete publicHeaders[name];
        await route.fulfill({ status: forwarded.status, headers: publicHeaders, body });
        if (request.method() === 'POST') {
          let payload; try { payload = JSON.parse(body); } catch { payload = {}; }
          state.phase = forwarded.status === 202 && payload.code === 'accepted' ? 'accepted' : 'not_accepted';
          state.result = { httpStatus: forwarded.status, code: payload.code || 'unconfirmed', requestId: payload.requestId,
            realVerificationPassed: forwarded.headers.get('X-E2E-Verification') === 'passed',
            messageId: forwarded.headers.get('X-E2E-Message-Id') || undefined };
          await stopRemote(); await save();
          console.log(JSON.stringify({ phase: state.phase, result: state.result, remoteDevStopped: state.remoteDevStopped }));
          // Leave the accepted/rejected page visible for owner inspection.
          settleTimer = setTimeout(() => { void shutdown('test_complete'); }, 120_000);
        }
      } catch {
        if (request.method() === 'POST') {
          state.phase = 'unconfirmed'; await stopRemote(); await save();
          settleTimer = setTimeout(() => { void shutdown('test_unconfirmed'); }, 120_000);
        }
        await route.abort().catch(() => {});
      }
      return;
    }
    // REAL Cloudflare resources, never stubbed, replayed or solved by this script.
    if (url.protocol === 'https:' && url.hostname === 'challenges.cloudflare.com') { await route.continue(); return; }
    await route.abort();
  });
  const page = await context.newPage();
  await page.goto(`${origin}/contact/`, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-inquiry-form]').waitFor();
  await page.locator('[name="name"]').fill('Ez Kyosk Website Test');
  await page.locator('[name="business_type"]').selectOption('Other');
  await page.locator('[name="message"]').fill('Owner-approved end-to-end website inquiry test. No customer information. Please verify delivery and Reply-To.');
  // Owner enters their own test email and completes any real challenge.
  await page.locator('[name="email"]').scrollIntoViewIfNeeded();
  state.phase = 'awaiting_owner'; await save();
  console.log('READY: dedicated PRIVATE FORM TEST Edge window. Enter an email you control, complete security verification, and submit ONCE. Status: http://127.0.0.1:4354/status');
  browser.on('disconnected', () => { void shutdown('browser_closed'); });
  expiryTimer = setTimeout(() => { void shutdown('session_expired'); }, Math.max(1, expiresAt - Date.now()));
} catch (error) {
  state.phase = 'setup_failed';
  state.reason = ['fixture_not_enabled', 'remote_dev_not_ready'].includes(error.message) ? error.message : 'setup_failed';
  await shutdown('setup_failed'); process.exitCode = 1;
}
