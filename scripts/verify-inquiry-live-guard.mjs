// Production safety checks only: no verification token, no provider/email send.
import assert from 'node:assert/strict';
const endpoint = 'https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry';
const origin = 'https://www.ezkyosk.com';
const checks = [
  { name: 'missing Origin rejected', method: 'POST', headers: {}, status: 403, code: 'origin_not_allowed' },
  { name: 'foreign Origin rejected', method: 'POST', headers: { Origin: 'https://not-allowed.invalid' }, status: 403, code: 'origin_not_allowed' },
  { name: 'GET cannot submit', method: 'GET', headers: { Origin: origin }, status: 405, code: 'method_not_allowed' },
  { name: 'preflight allowed', method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' }, status: 204 },
  { name: 'JSON body rejected', method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: '{}', status: 415, code: 'unsupported_content_type' },
  { name: 'missing security token cannot send', method: 'POST', headers: { Origin: origin },
    body: new URLSearchParams({ name: 'Release safety check', email: 'info@ezkyosk.com', business_type: 'Other',
      message: 'No-token safety check: this request must be rejected without sending email.' }),
    status: 422, code: 'verification_required' },
];
for (const check of checks) {
  const response = await fetch(endpoint, { method: check.method, headers: check.headers, body: check.body,
    redirect: 'error', signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, check.status, check.name);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  if (check.code) {
    const body = await response.json(); assert.equal(body.code, check.code, check.name);
    assert.match(body.requestId, /^[0-9a-f-]{36}$/i);
  }
  console.log('PASS ' + check.name);
}
console.log('PASS: enabled backend rejects unsafe/unverified requests. Real form delivery remains a separate human test.');
