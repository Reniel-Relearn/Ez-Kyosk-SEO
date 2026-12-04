// Sends at most ONE provider request per explicitly authorized run. No retry.
// Uses an expiring, authenticated Wrangler remote-dev session; never deploys.
import { randomBytes, createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const [mode, testMessageId = '', ...extra] = process.argv.slice(2);
if (!['--send-approved', '--status-only'].includes(mode) || extra.length || (testMessageId && (mode !== '--status-only' || !/^<[A-Za-z0-9.@_-]{1,500}>$/.test(testMessageId)))) {
  console.error('No send attempted. This command requires --send-approved and fresh owner authorization for one notification.');
  process.exit(1);
}
const root = fileURLToPath(new URL('../', import.meta.url));
const cwd = path.join(root, 'workers/inquiries');
const port = 8797;
const base = `http://127.0.0.1:${port}`;
const authorization = `Bearer ${randomBytes(32).toString('hex')}`;
const hash = createHash('sha256').update(authorization).digest('hex');
const expiresAt = Date.now() + 120_000;
const result = { startedAt: new Date().toISOString(), recipient: 'info@ezkyosk.com',
  mode: 'remote-development-only', emailPostAttempts: 0, productionDeploymentChanged: false };
let child;
let exited = false;
try {
  const check = createServer();
  check.listen(port, '127.0.0.1');
  await once(check, 'listening');
  await new Promise(resolve => check.close(resolve));
  child = spawn(process.execPath, [
    'node_modules/wrangler/wrangler-dist/cli.js', 'dev', 'brevo-probe.mjs',
    '--config', 'wrangler.jsonc', '--remote', '--ip', '127.0.0.1', '--port', String(port),
    '--define', `PROBE_AUTH_HASH:${JSON.stringify(hash)}`, '--define', `PROBE_EXPIRES_AT:${expiresAt}`,
    '--define', `PROBE_ALLOW_SEND:${mode === '--send-approved'}`,
    '--define', `PROBE_TEST_MESSAGE_ID:${JSON.stringify(testMessageId)}`,
    '--show-interactive-dev-session=false', '--log-level', 'error',
  ], { cwd, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'], env: {
    ...process.env, WRANGLER_SEND_METRICS: 'false',
    CLOUDFLARE_ACCOUNT_ID: 'd97925d548f0b9c4b254a55dee8811a7',
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false', CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false',
  } });
  // Drain output, but never print remote-dev access tokens or authentication URLs.
  child.stdout.resume(); child.stderr.resume();
  child.on('exit', () => { exited = true; });
  child.on('error', () => { exited = true; });
  let ready;
  const deadline = Date.now() + 45_000;
  while (!exited && Date.now() < deadline) {
    try {
      const r = await fetch(`${base}/ready`, { headers: { Authorization: authorization }, redirect: 'error', signal: AbortSignal.timeout(1000) });
      if (r.ok) { ready = await r.json(); break; }
    } catch { /* readiness checks do not send email */ }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  if (ready?.code !== 'ready') throw new Error('remote_dev_not_ready');
  if (ready.brevoSecretPresent !== true) throw new Error('remote_dev_secret_unavailable');
  result.emailPostAttempts = mode === '--send-approved' ? 1 : 0;
  const response = await fetch(`${base}/${mode === '--send-approved' ? 'probe' : 'status'}`, { method: mode === '--send-approved' ? 'POST' : 'GET', headers: { Authorization: authorization },
    redirect: 'error', signal: AbortSignal.timeout(20_000) });
  const body = await response.json();
  const fields = ['code', 'providerStatus', 'messageId', 'reference', 'subject', 'reason', 'events'];
  result.outcome = Object.fromEntries(fields.filter(key => body[key] !== undefined).map(key => [key, body[key]]));
  if (!['accepted', 'status_checked'].includes(body.code)) process.exitCode = 2;
} catch (error) {
  const safe = new Set(['remote_dev_not_ready', 'remote_dev_secret_unavailable']);
  result.outcome = { code: safe.has(error.message) ? error.message : result.emailPostAttempts ? 'unconfirmed' : 'setup_failed' };
  process.exitCode = 2;
} finally {
  if (child?.pid && !exited) {
    if (process.platform === 'win32') {
      const stop = spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 5000 });
      result.remoteDevStopped = stop.status === 0;
    } else { result.remoteDevStopped = child.kill('SIGTERM'); }
  } else result.remoteDevStopped = true;
  result.finishedAt = new Date().toISOString();
  const directory = path.join(root, 'artifacts/inquiry-real-test');
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, `provider-${result.startedAt.replace(/[:.]/g, '-')}.json`), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}
