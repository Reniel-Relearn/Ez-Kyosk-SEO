// Private remote-development wrapper only. NEVER deploy this entry point.
// The unmodified production handler still performs Origin, rate-limit,
// field and REAL Turnstile hostname/action validation before sending.
import { createHandler } from './src/index.mjs';

const inactive = () => new Response('Private test inactive', { status: 404, headers: { 'Cache-Control': 'no-store' } });

export async function handleSession(request, env, { hash, expiresAt, equal = (a, b) => crypto.subtle.timingSafeEqual(a, b),
  fetchImpl = (...args) => globalThis.fetch(...args), now = () => Date.now() }) {
  if (!/^[a-f0-9]{64}$/.test(hash || '') || !Number.isFinite(expiresAt) || now() >= expiresAt) return inactive();
  const authorization = request.headers.get('Authorization') || '';
  if (authorization.length > 100) return inactive();
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(authorization));
  const expected = Uint8Array.from(hash.match(/../g), value => parseInt(value, 16));
  if (!equal(digest, expected)) return inactive();
  if (request.method === 'GET' && new URL(request.url).pathname === '/ready') {
    return Response.json({ code: 'ready', secretsPresent: Boolean(env.BREVO_API_KEY && env.TURNSTILE_SECRET_KEY),
      rateLimiterPresent: typeof env.INQUIRY_RATE_LIMITER?.limit === 'function', enabled: env.ENABLE_INQUIRIES === 'true' },
    { headers: { 'Cache-Control': 'no-store' } });
  }
  let verificationPassed = false, messageId = '';
  const handler = createHandler({
    // The only extra work is observing small cloned responses. They are not
    // replaced, forged or modified, and private values are never logged.
    fetchImpl: async (url, init) => {
      const response = await fetchImpl(url, init);
      if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify' && response.ok) {
        const body = await response.clone().json().catch(() => null);
        verificationPassed = body?.success === true && body.hostname === 'www.ezkyosk.com' && body.action === 'inquiry';
      }
      if (url === 'https://api.brevo.com/v3/smtp/email' && response.ok) {
        const body = await response.clone().json().catch(() => null);
        if (typeof body?.messageId === 'string' && body.messageId.length <= 512 && !/[\r\n]/.test(body.messageId)) messageId = body.messageId;
      }
      return response;
    },
    log: () => {}, // No extra application logging during the private session.
  });
  const response = await handler(request, env);
  const headers = new Headers(response.headers);
  if (response.status === 202 && verificationPassed && messageId) {
    headers.set('X-E2E-Verification', 'passed');
    headers.set('X-E2E-Message-Id', messageId);
  }
  return new Response(response.body, { status: response.status, headers });
}

export default { fetch: (request, env) => handleSession(request, env, {
  hash: typeof E2E_AUTH_HASH === 'undefined' ? '' : E2E_AUTH_HASH,
  expiresAt: typeof E2E_EXPIRES_AT === 'undefined' ? 0 : E2E_EXPIRES_AT,
}) };
