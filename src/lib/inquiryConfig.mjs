// Public configuration only. Mail/Turnstile secret keys belong in the Worker.
export const turnstileSiteKey = '0x4AAAAAAGdvS0SbucZ0ThOv';
export const inquiryEndpoint = 'https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry';

export function inquiryConfiguration(env) {
  let endpoint = '';
  try {
    const url = new URL(env.PUBLIC_FORM_ENDPOINT || '');
    if (url.href === inquiryEndpoint) endpoint = url.href;
  } catch { /* An incomplete configuration remains preview-only. */ }
  const siteKey = env.PUBLIC_TURNSTILE_SITE_KEY || turnstileSiteKey;
  const privacyApproved = env.PUBLIC_INQUIRY_PRIVACY_APPROVED === 'true';
  const live = env.PUBLIC_INQUIRIES_ENABLED === 'true' && privacyApproved && Boolean(endpoint) && /^0x[A-Za-z0-9_-]+$/.test(siteKey);
  // Build-time local review only; never enables Turnstile or submission.
  const review = env.INQUIRY_LOCAL_REVIEW === 'true' && !live;
  return { live, endpoint, siteKey, privacyApproved, review, showForm: live || review };
}
