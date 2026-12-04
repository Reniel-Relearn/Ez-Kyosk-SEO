// Operator-only, short-lived remote-development probe. NEVER deploy this entry point.
// No visitor input, public form activation, CAPTCHA bypass or provider retries.
const reply = (status, body) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

async function boundedJson(response) {
  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 16_384) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const value of chunks) { bytes.set(value, offset); offset += value.length; }
  try { return JSON.parse(new TextDecoder().decode(bytes)); } catch { return null; }
}

function transportReason(error) {
  const message = String(error?.message || '').toLowerCase();
  return /illegal invocation|incorrect.*this/.test(message) ? 'runtime_binding'
    : /invalid redirect value/.test(message) ? 'redirect_mode_unsupported'
    : /header|invalid character/.test(message) ? 'invalid_header'
    : /timeout|aborted/.test(message) ? 'timeout'
    : /dns|resolve/.test(message) ? 'dns'
    : /tls|ssl|certificate/.test(message) ? 'tls'
    : 'transport_error';
}

export function createProbe({ authHash, expiresAt, allowSend = false, testMessageId = '', fetchImpl = (...args) => globalThis.fetch(...args),
  secureEqual = (a, b) => crypto.subtle.timingSafeEqual(a, b), now = () => Date.now() }) {
  return async function probe(request, env) {
    if (!/^[a-f0-9]{64}$/.test(authHash || '') || !Number.isFinite(expiresAt) || now() >= expiresAt) return reply(404, { code: 'inactive' });
    const authorization = request.headers.get('Authorization') || '';
    if (authorization.length > 100) return reply(404, { code: 'inactive' });
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(authorization));
    const expected = Uint8Array.from(authHash.match(/../g), value => parseInt(value, 16));
    if (!secureEqual(digest, expected)) return reply(404, { code: 'inactive' });
    const path = new URL(request.url).pathname;
    if (request.method === 'GET' && path === '/ready') {
      return reply(200, { code: 'ready', brevoSecretPresent: Boolean(env.BREVO_API_KEY) });
    }
    if (request.method === 'GET' && path === '/status') {
      if (!env.BREVO_API_KEY) return reply(503, { code: 'missing_secret' });
      if (/\s|[\u0000-\u001f\u007f]/.test(env.BREVO_API_KEY)) return reply(503, { code: 'credential_format_invalid' });
      // Read-only status, no email content or unrelated recipient metadata returned.
      const day = new Date().toISOString().slice(0, 10);
      const query = new URLSearchParams({ email: 'info@ezkyosk.com', startDate: day, endDate: day, limit: '50', sort: 'desc' });
      if (testMessageId) query.set('messageId', testMessageId);
      try {
        const response = await fetchImpl(`https://api.brevo.com/v3/smtp/statistics/events?${query}`, {
          headers: { 'api-key': env.BREVO_API_KEY, Accept: 'application/json' },
          redirect: 'error', signal: AbortSignal.timeout(10_000),
        });
        const body = await boundedJson(response);
        if (!response.ok) return reply(502, { code: 'status_unavailable', providerStatus: response.status });
        const events = (Array.isArray(body?.events) ? body.events : [])
          .filter(event => testMessageId ? event.messageId === testMessageId : event.subject === 'Ez Kyosk website - approved delivery test')
          .map(({ event, date, messageId }) => ({ event, date, messageId }));
        return reply(200, { code: 'status_checked', providerStatus: response.status, events });
      } catch (error) { return reply(502, { code: 'status_unavailable', reason: transportReason(error) }); }
    }
    if (request.method !== 'POST' || path !== '/probe') return reply(404, { code: 'inactive' });
    if (!allowSend) return reply(404, { code: 'inactive' });
    if (!env.BREVO_API_KEY) return reply(503, { code: 'missing_secret' });
    // Do not parse incoming bodies or permit recipient/sender/subject overrides.
    const reference = crypto.randomUUID();
    const subject = 'Ez Kyosk website - approved delivery test';
    let response;
    try {
      response = await fetchImpl('https://api.brevo.com/v3/smtp/email', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
        headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          sender: { name: 'Ez Kyosk Website', email: 'info@ezkyosk.com' },
          to: [{ email: 'info@ezkyosk.com' }],
          replyTo: { name: 'Ez Kyosk Website Test', email: 'info@ezkyosk.com' },
          subject,
          textContent: [
            'Owner-approved website email delivery test. No action or payment is required.',
            `Reference: ${reference}`, `Sent (UTC): ${new Date().toISOString()}`,
            'This is a single harmless provider test, not a customer inquiry.',
            'The public inquiry form remains disabled. No automatic retry or autoresponder is configured.',
          ].join('\n'),
        }),
      });
    } catch (error) { return reply(504, { code: 'unconfirmed', reason: transportReason(error), reference }); }
    const body = await boundedJson(response).catch(() => null);
    if (response.status === 201 && typeof body?.messageId === 'string' && body.messageId.length <= 512 && body.messageId.length > 0) {
      return reply(200, { code: 'accepted', providerStatus: 201, messageId: body.messageId, reference, subject });
    }
    // Never return the raw provider message, IP, credential or arbitrary body.
    const allowed = new Set(['unauthorized', 'permission_denied', 'invalid_parameter', 'not_enough_credits', 'account_under_validation', 'too_many_requests']);
    const detail = String(body?.message || '').toLowerCase();
    const reason = /ip[ -]?(address|restriction)|unrecognised ip|unrecognized ip/.test(detail) ? 'ip_restriction'
      : /activat|validat.*account|account.*validat/.test(detail) ? 'account_activation'
      : allowed.has(body?.code) ? body.code : 'provider_rejection';
    return reply(502, { code: response.status >= 500 || response.ok ? 'unconfirmed' : 'rejected',
      providerStatus: response.status, reason, reference });
  };
}

export default { fetch: createProbe({
  authHash: typeof PROBE_AUTH_HASH === 'undefined' ? '' : PROBE_AUTH_HASH,
  expiresAt: typeof PROBE_EXPIRES_AT === 'undefined' ? 0 : PROBE_EXPIRES_AT,
  allowSend: typeof PROBE_ALLOW_SEND === 'undefined' ? false : PROBE_ALLOW_SEND,
  testMessageId: typeof PROBE_TEST_MESSAGE_ID === 'undefined' ? '' : PROBE_TEST_MESSAGE_ID,
}) };
