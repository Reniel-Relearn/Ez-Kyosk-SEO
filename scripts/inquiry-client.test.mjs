import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inquiryConfiguration, turnstileSiteKey, inquiryEndpoint } from '../src/lib/inquiryConfig.mjs';
import { sendInquiry, verificationFailureMessage } from '../src/scripts/contact-form.mjs';

test('verification diagnostics expose only a six-digit public error code', () => {
  assert.ok(verificationFailureMessage('600010').includes('Error code: 600010.'));
  for (const value of [undefined, 'private-details', '<script>unsafe</script>', '1234567']) {
    assert.equal(verificationFailureMessage(value), 'The security check is unavailable. Please retry it or use the email link below.');
  }
});

const configured = {
  PUBLIC_FORM_ENDPOINT: inquiryEndpoint,
  PUBLIC_INQUIRIES_ENABLED: 'true', PUBLIC_INQUIRY_PRIVACY_APPROVED: 'true',
};
const requestId = '8ef148ae-b11d-4daa-a72e-43ea9dfd1698';
test('endpoint, privacy and activation are independent fail-closed gates', () => {
  assert.equal(inquiryConfiguration({}).live, false);
  assert.equal(inquiryConfiguration({ PUBLIC_FORM_ENDPOINT: configured.PUBLIC_FORM_ENDPOINT }).live, false);
  assert.equal(inquiryConfiguration(configured).live, true);
  assert.equal(inquiryConfiguration(configured).siteKey, turnstileSiteKey);
  for (const field of ['PUBLIC_INQUIRIES_ENABLED', 'PUBLIC_INQUIRY_PRIVACY_APPROVED']) {
    for (const value of ['', undefined, 'false', 'TRUE', '1']) assert.equal(inquiryConfiguration({ ...configured, [field]: value }).live, false);
  }
  for (const endpoint of ['https://example.workers.dev/inquiry', 'http://example.test/inquiry', 'https://user:pass@example.test/inquiry', 'https://example.test/inquiry?email=x', 'https://example.test/inquiry#x', 'https://example.test/other', inquiryEndpoint+'?email=x', inquiryEndpoint+'#x', 'broken']) {
    assert.equal(inquiryConfiguration({ ...configured, PUBLIC_FORM_ENDPOINT: endpoint }).live, false);
  }
});

test('local review exposes a layout, never activates delivery or privacy approval', () => {
  assert.equal(inquiryConfiguration({}).showForm, false);
  for (const value of [undefined, '', 'false', 'TRUE', '1']) assert.equal(inquiryConfiguration({INQUIRY_LOCAL_REVIEW:value}).showForm, false);
  const review = inquiryConfiguration({ INQUIRY_LOCAL_REVIEW: 'true', PUBLIC_FORM_ENDPOINT: inquiryEndpoint });
  assert.equal(review.review, true); assert.equal(review.showForm, true);
  assert.equal(review.live, false); assert.equal(review.privacyApproved, false);
  assert.equal(inquiryConfiguration({...configured, INQUIRY_LOCAL_REVIEW:'true'}).review, false);
});

test('accepts only the explicit backend acceptance contract', async () => {
  const calls = [];
  const result = await sendInquiry(configured.PUBLIC_FORM_ENDPOINT, new FormData(), { fetchImpl: async (url, options) => {
    calls.push({ url, options }); return Response.json({ code: 'accepted', requestId }, { status: 202 });
  } });
  assert.deepEqual(result, { code: 'accepted', requestId });
  assert.equal(calls.length, 1); assert.equal(calls[0].options.redirect, 'error'); assert.equal(calls[0].options.credentials, 'omit');
});

for (const [status, payload] of [[200, {}], [200, { code: 'accepted', requestId }], [202, { code: 'accepted' }], [202, { code: 'accepted', requestId: '<script>unsafe</script>' }], [500, { code: 'accepted', requestId }], [503, { code: 'unknown' }]]) {
  test(`does not clear form on false/malformed acceptance ${status} ${JSON.stringify(payload)}`, async () => {
    const result = await sendInquiry('https://mock.invalid/inquiry', new FormData(), { fetchImpl: async () => Response.json(payload, { status }) });
    assert.equal(result.code, 'submission_unconfirmed');
  });
}

test('known failures, rate limits and field names are returned without automatic retry', async () => {
  for (const code of ['invalid_fields', 'verification_required', 'verification_unavailable', 'unavailable', 'submission_rejected', 'submission_unconfirmed']) {
    let calls = 0;
    const result = await sendInquiry('https://mock.invalid/inquiry', new FormData(), { fetchImpl: async () => {
      calls++; return Response.json({ code, fields: ['email'] }, { status: 422 });
    } });
    assert.equal(result.code, code); assert.equal(calls, 1);
  }
  const result = await sendInquiry('https://mock.invalid/inquiry', new FormData(), { fetchImpl: async () => Response.json({}, { status: 429 }) });
  assert.equal(result.code, 'rate_limited');
});

test('network failure, malformed JSON and timeout remain uncertain, not rejected or accepted', async () => {
  for (const fetchImpl of [async () => { throw Error('private'); }, async () => new Response('not JSON', { status: 202 }),
    async (url, { signal }) => new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(Error('timeout')), { once: true }))]) {
    const result = await sendInquiry('https://mock.invalid/inquiry', new FormData(), { fetchImpl, timeoutMs: 10 });
    assert.deepEqual(result, { code: 'submission_unconfirmed' });
  }
});

test('Pages deployment has explicit approved launch flags, no frontend secrets or review switch', async () => {
  const workflow = await readFile('.github/workflows/deploy-pages.yml', 'utf8');
  assert.ok(workflow.includes('PUBLIC_FORM_ENDPOINT: https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry'));
  assert.ok(workflow.includes("PUBLIC_INQUIRIES_ENABLED: 'true'"));
  assert.ok(workflow.includes("PUBLIC_INQUIRY_PRIVACY_APPROVED: 'true'"));
  assert.ok(workflow.includes("PUBLIC_SEARCH_INDEXING_ENABLED: 'false'"));
  assert.ok(!workflow.includes('BREVO_API_KEY') && !workflow.includes('TURNSTILE_SECRET_KEY'));
  const contact = await readFile('src/pages/contact.astro', 'utf8');
  assert.ok(!contact.includes('BREVO_API_KEY')); assert.ok(!contact.includes('TURNSTILE_SECRET_KEY'));
  assert.ok(!workflow.includes('INQUIRY_LOCAL_REVIEW:'));
  assert.ok(contact.includes('inquiry.showForm ? <InquiryForm'));
  assert.ok(contact.includes("'mailto:'+email"));
  assert.ok(contact.includes('Review your message and send it there.'));
  const component = await readFile('src/components/InquiryForm.astro', 'utf8');
  assert.ok(component.includes('data-inquiry-submit type="submit" disabled'));
  assert.ok(component.includes("data-endpoint={live ? endpoint : ''}"));
  assert.ok(component.includes('<noscript>'));
  assert.ok(!component.includes('BREVO_API_KEY') && !component.includes('TURNSTILE_SECRET_KEY'));
});
