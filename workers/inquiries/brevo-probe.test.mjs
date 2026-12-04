import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, timingSafeEqual } from 'node:crypto';
import inactive, { createProbe } from './brevo-probe.mjs';

const authorization = 'Bearer test-only-not-a-real-credential';
const authHash = createHash('sha256').update(authorization).digest('hex');
const request = (method = 'POST', pathname = '/probe', authorized = true) => new Request(`https://probe.invalid${pathname}`, {
  method, headers: authorized ? { Authorization: authorization } : {},
});
const secureEqual = (a, b) => timingSafeEqual(new Uint8Array(a), new Uint8Array(b));
function handler(fetchImpl = () => { throw new Error('Unexpected provider call'); }, extra = {}) {
  return createProbe({ authHash, expiresAt: 2000, allowSend: true, now: () => 1000, secureEqual, fetchImpl, ...extra });
}

test('probe defaults inactive when not explicitly configured', async () => {
  assert.equal((await inactive.fetch(request(), {})).status, 404);
});
test('unauthorized, expired and unsupported requests cannot send', async () => {
  assert.equal((await handler()(request('POST', '/probe', false), {})).status, 404);
  assert.equal((await handler(undefined, { now: () => 3000 })(request(), {})).status, 404);
  assert.equal((await handler()(request('GET'), {})).status, 404);
});
test('readiness returns presence only, never secret value', async () => {
  const response = await handler()(request('GET', '/ready'), { BREVO_API_KEY: 'test-secret' });
  assert.deepEqual(await response.json(), { code: 'ready', brevoSecretPresent: true });
});
test('missing credential never sends', async () => {
  assert.equal((await handler()(request(), {})).status, 503);
});
test('read-only mode cannot send even with valid authentication', async () => {
  assert.equal((await handler(undefined, { allowSend: false })(request(), { BREVO_API_KEY: 'test-secret' })).status, 404);
});
test('status uses GET only and returns matching test metadata, not content', async () => {
  const h = handler(async (url, init) => {
    assert.match(url, /^https:\/\/api.brevo.com\/v3\/smtp\/statistics\/events\?/);
    assert.equal(init.method, undefined);
    return Response.json({ events: [
      { subject: 'Unrelated message', email: 'private@example.invalid', event: 'delivered' },
      { subject: 'Ez Kyosk website - approved delivery test', event: 'delivered', date: 'test-date', messageId: 'test-id', content: 'private' },
    ] });
  }, { allowSend: false });
  const response = await h(request('GET', '/status'), { BREVO_API_KEY: 'test-secret' });
  assert.deepEqual((await response.json()).events, [{ event: 'delivered', date: 'test-date', messageId: 'test-id' }]);
});
test('single fixed plaintext notification, provider acceptance only', async () => {
  let calls = 0;
  const h = handler(async (url, init) => {
    calls++;
    assert.equal(url, 'https://api.brevo.com/v3/smtp/email');
    assert.equal(init.redirect, 'error');
    const data = JSON.parse(init.body);
    assert.deepEqual(data.to, [{ email: 'info@ezkyosk.com' }]);
    assert.equal(data.sender.email, 'info@ezkyosk.com');
    assert.equal(data.replyTo.email, 'info@ezkyosk.com');
    assert.match(data.textContent, /single harmless provider test/);
    assert.equal(data.htmlContent, undefined);
    return Response.json({ messageId: '<test-only@example.invalid>' }, { status: 201 });
  });
  const response = await h(request(), { BREVO_API_KEY: 'test-secret' });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).code, 'accepted');
  assert.equal(calls, 1);
});
test('provider rejection is sanitized and not retried', async () => {
  let calls = 0;
  const h = handler(async () => {
    calls++;
    return Response.json({ code: 'unauthorized', message: 'Private IP address must not be returned: secret-test' }, { status: 401 });
  });
  const body = await (await h(request(), { BREVO_API_KEY: 'test-secret' })).json();
  assert.equal(body.code, 'rejected');
  assert.equal(body.reason, 'ip_restriction');
  assert.equal(JSON.stringify(body).includes('secret-test'), false);
  assert.equal(calls, 1);
});
test('timeouts and malformed successes remain unconfirmed with no retries', async () => {
  for (const mode of ['timeout', 'malformed']) {
    let calls = 0;
    const h = handler(async () => {
      calls++;
      if (mode === 'timeout') throw new Error('Private provider details');
      return Response.json({}, { status: 201 });
    });
    assert.equal((await (await h(request(), { BREVO_API_KEY: 'test-secret' })).json()).code, 'unconfirmed');
    assert.equal(calls, 1);
  }
});
