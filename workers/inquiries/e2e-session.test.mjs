import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, timingSafeEqual } from 'node:crypto';
import inactive, { handleSession } from './e2e-session.mjs';

const authorization = 'Bearer test-only-operator-token';
const hash = createHash('sha256').update(authorization).digest('hex');
const options = { hash, expiresAt: 2000, now: () => 1000,
  equal: (a, b) => timingSafeEqual(new Uint8Array(a), new Uint8Array(b)),
  fetchImpl: () => { throw Error('Unexpected external request'); } };
const env = { ENABLE_INQUIRIES: 'true', SENDER_EMAIL: 'info@ezkyosk.com', BREVO_API_KEY: 'unit-test-only',
  TURNSTILE_SECRET_KEY: 'unit-test-only', INQUIRY_RATE_LIMITER: { limit: async () => ({ success: true }) } };
function request({ path = '/inquiry', method = 'POST', auth = true, origin = 'https://www.ezkyosk.com', token = 'unit-test-token' } = {}) {
  const headers = { Origin: origin, 'CF-Connecting-IP': '192.0.2.1', ...(auth ? { Authorization: authorization } : {}) };
  const body = new URLSearchParams({ name: 'Unit test', email: 'visitor@example.invalid', business_type: 'Other', message: 'Unit test only', 'cf-turnstile-response': token });
  return new Request(`https://private-test.invalid${path}`, { method, headers, body: method === 'POST' ? body : undefined });
}
test('unconfigured, unauthorized and expired test wrappers stay inactive', async () => {
  assert.equal((await inactive.fetch(request(), env)).status, 404);
  assert.equal((await handleSession(request({ auth: false }), env, options)).status, 404);
  assert.equal((await handleSession(request(), env, { ...options, now: () => 3000 })).status, 404);
});
test('readiness exposes presence only and performs no provider calls', async () => {
  const response = await handleSession(request({ path: '/ready', method: 'GET' }), env, options);
  assert.deepEqual(await response.json(), { code: 'ready', secretsPresent: true, rateLimiterPresent: true, enabled: true });
});
test('actual handler still rejects an incorrect Origin and a disabled environment', async () => {
  assert.equal((await handleSession(request({ origin: 'https://not-allowed.invalid' }), env, options)).status, 403);
  assert.equal((await handleSession(request(), { ...env, ENABLE_INQUIRIES: 'false' }, options)).status, 503);
});
test('missing token is rejected before calling a provider', async () => {
  const response = await handleSession(request({ token: '' }), env, options);
  assert.equal(response.status, 422);
  assert.equal(response.headers.get('X-E2E-Verification'), null);
});
test('invalid verification cannot reach email delivery', async () => {
  let calls = 0;
  const response = await handleSession(request(), env, { ...options, fetchImpl: async url => {
    calls++; assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    return Response.json({ success: false });
  } });
  assert.equal(response.status, 422); assert.equal(calls, 1);
  assert.equal(response.headers.get('X-E2E-Message-Id'), null);
});
test('valid mocked flow observes responses without replacing production validation', async () => {
  let calls = 0;
  const response = await handleSession(request(), env, { ...options, fetchImpl: async (url, init) => {
    calls++; assert.equal(init.redirect, 'error');
    if (url.includes('/siteverify')) return Response.json({ success: true, hostname: 'www.ezkyosk.com', action: 'inquiry' });
    assert.equal(url, 'https://api.brevo.com/v3/smtp/email');
    assert.deepEqual(JSON.parse(init.body).to, [{ email: 'info@ezkyosk.com' }]);
    return Response.json({ messageId: '<unit-test@example.invalid>' }, { status: 201 });
  } });
  assert.equal(response.status, 202); assert.equal(calls, 2);
  assert.equal(response.headers.get('X-E2E-Verification'), 'passed');
  assert.equal(response.headers.get('X-E2E-Message-Id'), '<unit-test@example.invalid>');
  assert.equal((await response.json()).code, 'accepted');
});
