// Public configuration only. Mail/Turnstile secret keys belong in the Worker.
export const turnstileSiteKey = '0x4AAAAAAGdvS0SbucZ0ThOv';

export function inquiryConfiguration(env) {
  let endpoint = '';
  try {
    const url = new URL(env.PUBLIC_FORM_ENDPOINT || '');
    if (url.protocol === 'https:' && url.pathname === '/inquiry' && !url.username && !url.password && !url.search && !url.hash) endpoint = url.href;
  } catch { /* An incomplete configuration remains preview-only. */ }
  const siteKey = env.PUBLIC_TURNSTILE_SITE_KEY || turnstileSiteKey;
  const privacyApproved = env.PUBLIC_INQUIRY_PRIVACY_APPROVED === 'true';
  const live = env.PUBLIC_INQUIRIES_ENABLED === 'true' && privacyApproved && Boolean(endpoint) && /^0x[A-Za-z0-9_-]+$/.test(siteKey);
  return { live, endpoint, siteKey, privacyApproved };
}
