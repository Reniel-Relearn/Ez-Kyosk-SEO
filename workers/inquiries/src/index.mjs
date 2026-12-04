// Local preparation only. No database, recipient override, or automatic retries.
const ORIGIN = 'https://www.ezkyosk.com';
const RECIPIENT = 'info@ezkyosk.com';
const MAX_BYTES = 16_384;
const LIMITS = { name: 100, email: 254, business: 150, phone: 40, business_type: 80, message: 3000 };
const TYPES = new Set([
  'Café / Coffee shop', 'Bakery / Pastry shop', 'Restaurant / Quick service',
  'Retail / Shop', 'Wellness / Beauty', 'Services / B2B', 'Other',
]);
const FIELDS = new Set([...Object.keys(LIMITS), '_gotcha', 'cf-turnstile-response']);
const SINGLE_LINE = /[\u0000-\u001f\u007f]/;
const EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/;

async function boundedForm(request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('invalid');
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        throw new Error('too_large');
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new Response(bytes, { headers: { 'Content-Type': request.headers.get('Content-Type') } }).formData();
}

function validate(form) {
  const data = {};
  const errors = [];
  for (const key of form.keys()) {
    if (!FIELDS.has(key) || form.getAll(key).length !== 1 || typeof form.get(key) !== 'string') {
      return { errors: ['form'] };
    }
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    data[key] = (form.get(key) || '').trim();
    if (data[key].length > max || (key !== 'message' && SINGLE_LINE.test(data[key]))) errors.push(key);
  }
  for (const key of ['name', 'email', 'business_type', 'message']) {
    if (!data[key]) errors.push(key);
  }
  if (!EMAIL.test(data.email) || data.email.includes('..')) errors.push('email');
  if (!TYPES.has(data.business_type)) errors.push('business_type');
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(data.message)) errors.push('message');
  return { data, errors: [...new Set(errors)] };
}

export function createHandler({ fetchImpl = globalThis.fetch, log = record => console.log(JSON.stringify(record)) } = {}) {
  return async function handle(request, env) {
    const id = crypto.randomUUID();
    const originAllowed = request.headers.get('Origin') === ORIGIN;
    const reply = (status, code, extra = {}) => {
      // Never include form fields, IP, token, provider payload or exception text.
      log({ event: 'inquiry', requestId: id, status, code });
      return new Response(JSON.stringify({ code, requestId: id, ...extra }), {
        status,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          Vary: 'Origin',
          ...(originAllowed ? { 'Access-Control-Allow-Origin': ORIGIN } : {}),
          ...(status === 429 ? { 'Retry-After': '60' } : {}),
        },
      });
    };
    if (new URL(request.url).pathname !== '/inquiry') return reply(404, 'not_found');
    if (!originAllowed) return reply(403, 'origin_not_allowed');
    if (request.method === 'OPTIONS') {
      const method = request.headers.get('Access-Control-Request-Method');
      const headers = (request.headers.get('Access-Control-Request-Headers') || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
      if (method !== 'POST' || headers.some(x => !['accept', 'content-type'].includes(x))) return reply(403, 'preflight_rejected');
      return new Response(null, { status: 204, headers: {
        'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Accept, Content-Type', 'Cache-Control': 'no-store', Vary: 'Origin',
      } });
    }
    if (request.method !== 'POST') return reply(405, 'method_not_allowed');
    if (env.ENABLE_INQUIRIES !== 'true') return reply(503, 'unavailable');
    if (!env.BREVO_API_KEY || !env.TURNSTILE_SECRET_KEY ||
        !EMAIL.test(env.SENDER_EMAIL || '') || !env.SENDER_EMAIL.endsWith('@ezkyosk.com') ||
        !env.INQUIRY_RATE_LIMITER?.limit) return reply(503, 'unavailable');
    const mime = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    if (!['multipart/form-data', 'application/x-www-form-urlencoded'].includes(mime)) return reply(415, 'unsupported_content_type');
    if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return reply(413, 'too_large');

    try {
      // CF-Connecting-IP is supplied by Cloudflare in production. No IP logging.
      // Shared networks can hit this limit; provide the direct-email fallback.
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip) return reply(503, 'unavailable');
      const limited = await env.INQUIRY_RATE_LIMITER.limit({ key: `inquiry:${ip}` });
      if (!limited.success) return reply(429, 'rate_limited');
      let form;
      try { form = await boundedForm(request); }
      catch (error) { return reply(error.message === 'too_large' ? 413 : 400, error.message === 'too_large' ? 'too_large' : 'invalid_form'); }
      if (form.get('_gotcha')) return reply(400, 'invalid_form');
      const { data, errors } = validate(form);
      if (errors.length) return reply(422, 'invalid_fields', { fields: errors });
      const token = form.get('cf-turnstile-response');
      if (!token || token.length > 2048) return reply(422, 'verification_required');

      let verification;
      try {
        const response = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
          signal: AbortSignal.timeout(8000), redirect: 'error',
        });
        if (!response.ok) return reply(503, 'verification_unavailable');
        verification = await response.json();
      } catch { return reply(503, 'verification_unavailable'); }
      if (verification?.success !== true || verification.hostname !== 'www.ezkyosk.com' || verification.action !== 'inquiry') {
        return reply(422, 'verification_required');
      }

      // Fixed subject and addresses prevent header injection / an open mail relay.
      // Plain text avoids treating visitor text as HTML.
      const textContent = [
        'New website inquiry', `Reference: ${id}`, `Submitted (UTC): ${new Date().toISOString()}`,
        `Name: ${data.name}`, `Email: ${data.email}`, `Business: ${data.business || 'Not provided'}`,
        `Phone: ${data.phone || 'Not provided'}`, `Business type: ${data.business_type}`,
        '', 'Message:', data.message,
      ].join('\n');
      let response;
      try {
        response = await fetchImpl('https://api.brevo.com/v3/smtp/email', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'api-key': env.BREVO_API_KEY, Accept: 'application/json' },
          body: JSON.stringify({
            sender: { name: 'Ez Kyosk Website', email: env.SENDER_EMAIL },
            to: [{ email: RECIPIENT }], replyTo: { email: data.email, name: data.name },
            subject: 'New Ez Kyosk website inquiry', textContent,
          }),
          signal: AbortSignal.timeout(10000), redirect: 'error',
        });
      } catch { return reply(504, 'submission_unconfirmed'); }
      if (!response.ok) {
        // A 5xx can be ambiguous; never retry blindly or claim nothing was sent.
        if (response.status >= 500) return reply(502, 'submission_unconfirmed');
        return reply(response.status === 429 ? 503 : 502, 'submission_rejected');
      }
      let receipt;
      try { receipt = await response.json(); }
      catch { return reply(502, 'submission_unconfirmed'); }
      if (typeof receipt?.messageId !== 'string' || !receipt.messageId || receipt.messageId.length > 512) {
        return reply(502, 'submission_unconfirmed');
      }
      // Accepted for sending, not an assertion of inbox delivery.
      return reply(202, 'accepted');
    } catch { return reply(503, 'unavailable'); }
  };
}

export default { fetch: createHandler() };
