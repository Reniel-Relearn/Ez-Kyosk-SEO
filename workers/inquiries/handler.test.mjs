import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from './src/index.mjs';

function fixture({ env: changes = {}, captcha = {}, mailStatus = 201, mailBody = { messageId: 'test-message' }, fail = '', limited = false } = {}) {
  const calls = [], logs = [];
  const env = {
    ENABLE_INQUIRIES: 'true', SENDER_EMAIL: 'info@ezkyosk.com',
    BREVO_API_KEY: 'fake-unit-test-only', TURNSTILE_SECRET_KEY: 'fake-unit-test-only',
    INQUIRY_RATE_LIMITER: { async limit() { return { success: !limited }; } }, ...changes,
  };
  const handler = createHandler({ log: record => logs.push(record), fetchImpl: async (url, options) => {
    calls.push({ url, options, body: JSON.parse(options.body) });
    if (url.includes('siteverify')) {
      if (fail === 'captcha') throw new Error('private error details');
      return Response.json({ success: true, hostname: 'www.ezkyosk.com', action: 'inquiry', ...captcha });
    }
    assert.equal(url, 'https://api.brevo.com/v3/smtp/email');
    if (fail === 'mail') throw new Error('private error details');
    return Response.json(mailBody, { status: mailStatus });
  } });
  return { calls, logs, env, run: request => handler(request, env) };
}

function request(values = {}, headers = {}, options = {}) {
  const fields = { name: 'Test Visitor', email: 'visitor@example.com', business: '', phone: '',
    business_type: 'Café / Coffee shop', message: 'Harmless test inquiry', _gotcha: '',
    'cf-turnstile-response': 'unit-test-token', ...values };
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (Array.isArray(value)) for (const entry of value) body.append(key, entry);
    else if (value !== undefined) body.append(key, value);
  }
  return new Request('https://unit-test.invalid/inquiry', { method: 'POST', body,
    headers: { Origin: 'https://www.ezkyosk.com', 'CF-Connecting-IP': '192.0.2.1', ...headers }, ...options });
}

test('valid submission sends one fixed-recipient text email and returns acceptance, not delivery', async () => {
  const f = fixture();
  const r = await f.run(request({ message: '<script>literal text</script>\nSecond line' }));
  assert.equal(r.status, 202);
  const result = await r.json();
  assert.equal(result.code, 'accepted');
  assert.match(result.requestId, /^[a-f0-9-]{36}$/);
  assert.equal(f.calls.length, 2);
  const mail = f.calls[1].body;
  assert.deepEqual(mail.to, [{ email: 'info@ezkyosk.com' }]);
  assert.equal(mail.sender.email, 'info@ezkyosk.com');
  assert.equal(mail.replyTo.email, 'visitor@example.com');
  assert.equal(mail.subject, 'New Ez Kyosk website inquiry');
  assert.ok(mail.textContent.includes(result.requestId));
  assert.ok(mail.textContent.includes('<script>literal text</script>'));
  assert.equal(mail.htmlContent, undefined);
  assert.equal(r.headers.get('Cache-Control'), 'no-store');
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://www.ezkyosk.com');
  assert.deepEqual(Object.keys(f.logs[0]).sort(), ['code', 'event', 'requestId', 'status']);
  assert.ok(!JSON.stringify(f.logs).includes('visitor@example.com'));
});

for (const changes of [{ ENABLE_INQUIRIES: 'false' }, { ENABLE_INQUIRIES: undefined },
  { BREVO_API_KEY: '' }, { TURNSTILE_SECRET_KEY: '' }, { SENDER_EMAIL: '' },
  { SENDER_EMAIL: 'sender@outside.test' }, { INQUIRY_RATE_LIMITER: undefined }]) {
  test(`fails closed for incomplete/disabled config: ${Object.keys(changes)[0]}=${String(Object.values(changes)[0])}`, async () => {
    const f = fixture({ env: changes });
    assert.equal((await f.run(request())).status, 503);
    assert.equal(f.calls.length, 0);
  });
}

for (const origin of ['https://evil.test', 'https://www.ezkyosk.com.evil.test', 'null', '']) {
  test(`rejects disallowed origin ${origin || '(absent)'}`, async () => {
    const f = fixture(); const r = await f.run(request({}, { Origin: origin }));
    assert.equal(r.status, 403);
    assert.equal(r.headers.get('Access-Control-Allow-Origin'), null);
    assert.equal(f.calls.length, 0);
  });
}

test('preflight allows only POST and supported headers; GET and unknown routes cannot send', async () => {
  const f = fixture();
  for (const [method, path, headers, expected] of [
    ['OPTIONS', '/inquiry', { 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' }, 204],
    ['OPTIONS', '/inquiry', { 'Access-Control-Request-Method': 'DELETE' }, 403],
    ['OPTIONS', '/inquiry', { 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization' }, 403],
    ['GET', '/inquiry', {}, 405], ['GET', '/', {}, 404],
  ]) {
    const r = await f.run(new Request(`https://unit-test.invalid${path}`, { method, headers: { Origin: 'https://www.ezkyosk.com', ...headers } }));
    assert.equal(r.status, expected);
  }
  assert.equal(f.calls.length, 0);
});

for (const values of [{ name: '' }, { email: 'bad' }, { name: 'Name\r\nBcc: other@example.com' },
  { email: 'visitor@example.com\r\nBcc: other@example.com' }, { business_type: 'Invented' },
  { message: '' }, { message: 'a'.repeat(3001) }, { name: ['First', 'Second'] },
  { to: 'other@example.com' }, { _gotcha: 'spam' }, { message: new Blob(['file']) }]) {
  test(`invalid/duplicate/file/relay fields rejected: ${Object.keys(values)[0]} (${String(Object.values(values)[0]).slice(0, 18)})`, async () => {
    const f = fixture(); const r = await f.run(request(values));
    assert.ok([400, 422].includes(r.status));
    assert.equal(f.calls.length, 0);
  });
}

test('rejects oversized stream without trusting Content-Length', async () => {
  const f = fixture();
  assert.equal((await f.run(request({}, {}, { body: new URLSearchParams({ message: 'x'.repeat(17000) }) }))).status, 413);
  assert.equal(f.calls.length, 0);
});

test('malformed form and unsupported JSON fail safely', async () => {
  const f = fixture();
  for (const [mime, expected] of [['multipart/form-data', 400], ['application/json', 415]]) {
    assert.equal((await f.run(request({}, { 'Content-Type': mime }, { body: '{}' }))).status, expected);
  }
  assert.equal(f.calls.length, 0);
});

test('urlencoded fields are supported', async () => {
  const f = fixture(); const original = request();
  const data = await original.formData();
  const r = await f.run(request({}, {}, { body: new URLSearchParams([...data]) }));
  assert.equal(r.status, 202);
});

test('rate limit returns a retry interval before third-party calls', async () => {
  const f = fixture({ limited: true }); const r = await f.run(request());
  assert.equal(r.status, 429); assert.equal(r.headers.get('Retry-After'), '60');
  assert.equal(f.calls.length, 0);
});

test('missing trusted IP / limiter exception fail closed', async () => {
  for (const f of [fixture(), fixture({ env: { INQUIRY_RATE_LIMITER: { limit() { throw Error('private'); } } } })]) {
    assert.equal((await f.run(request({}, { 'CF-Connecting-IP': '' }))).status, 503);
    assert.equal(f.calls.length, 0);
  }
  const f = fixture({ env: { INQUIRY_RATE_LIMITER: { limit() { throw Error('private'); } } } });
  assert.equal((await f.run(request())).status, 503);
});

for (const captcha of [{ success: false }, { hostname: 'evil.test' }, { action: 'login' }, { success: 'true' }]) {
  test(`failed/mismatched Turnstile verification: ${JSON.stringify(captcha)}`, async () => {
    const f = fixture({ captcha }); assert.equal((await f.run(request())).status, 422);
    assert.equal(f.calls.length, 1);
  });
}

test('missing token or verifier outage never sends mail', async () => {
  const f = fixture(); assert.equal((await f.run(request({ 'cf-turnstile-response': '' }))).status, 422);
  assert.equal(f.calls.length, 0);
  const failed = fixture({ fail: 'captcha' });
  assert.equal((await failed.run(request())).status, 503);
  assert.equal(failed.calls.length, 1);
});

for (const config of [{ mailStatus: 401 }, { mailStatus: 429 }, { mailStatus: 500 },
  { fail: 'mail' }, { mailBody: {} }, { mailBody: null }]) {
  test(`provider rejection/uncertainty never produces success or blind retry: ${JSON.stringify(config)}`, async () => {
    const f = fixture(config); const r = await f.run(request());
    assert.ok(r.status >= 500);
    const result = await r.json();
    assert.ok(['submission_rejected', 'submission_unconfirmed'].includes(result.code));
    assert.equal(f.calls.length, 2);
    assert.ok(!JSON.stringify(result).includes('private error'));
    assert.ok(!JSON.stringify(f.logs).includes('fake-unit-test-only'));
  });
}
