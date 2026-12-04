// Remote smoke checks for the named, approved, disabled backend only.
// No personal information, verification token or email request is submitted.
import assert from 'node:assert/strict';

const endpoint = 'https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry';
const origin = 'https://www.ezkyosk.com';
const cases = [
  { name: 'disabled POST', method: 'POST', headers: { Origin: origin }, status: 503, code: 'unavailable', cors: origin },
  { name: 'missing origin', method: 'POST', headers: {}, status: 403, code: 'origin_not_allowed', cors: null },
  { name: 'disallowed origin', method: 'POST', headers: { Origin: 'https://not-allowed.invalid' }, status: 403, code: 'origin_not_allowed', cors: null },
  { name: 'method restriction', method: 'GET', headers: { Origin: origin }, status: 405, code: 'method_not_allowed', cors: origin },
  { name: 'valid preflight', method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' }, status: 204, cors: origin },
  { name: 'rejected preflight', method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'DELETE' }, status: 403, code: 'preflight_rejected', cors: origin },
];

for (const check of cases) {
  const response = await fetch(endpoint, {
    method: check.method,
    headers: { 'User-Agent': 'EzKyosk-Inquiry-Disabled-Verification/1.0', ...check.headers },
    redirect: 'error', signal: AbortSignal.timeout(15000),
  });
  assert.equal(response.status, check.status, check.name);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), check.cors, check.name + ' CORS');
  assert.equal(response.headers.get('Cache-Control'), 'no-store', check.name + ' caching');
  if (check.code) {
    const body = await response.json();
    assert.equal(body.code, check.code, check.name + ' response');
    assert.match(body.requestId, /^[0-9a-f-]{36}$/i, check.name + ' reference');
    assert.deepEqual(Object.keys(body).sort(), ['code', 'requestId']);
  } else {
    assert.equal(response.headers.get('Access-Control-Allow-Methods'), 'POST');
    assert.equal(await response.text(), '');
  }
  console.log('PASS ' + check.name);
}
console.log('PASS: deployed disabled-state checks. No email delivery was tested.');
