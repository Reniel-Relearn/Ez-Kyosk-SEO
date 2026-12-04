let apiPromise;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const timer = setTimeout(() => { script.remove(); reject(new Error('verification_unavailable')); }, 15000);
    script.onload = () => {
      clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else { script.remove(); reject(new Error('verification_unavailable')); }
    };
    script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error('verification_unavailable')); };
    document.head.append(script);
  }).catch(error => { apiPromise = undefined; throw error; });
  return apiPromise;
}

export const failureMessages = {
  invalid_fields: 'Please check the highlighted fields. Your details have been kept.',
  invalid_form: 'Please check your details and try again. Your details have been kept.',
  too_large: 'Your inquiry is too long. Please shorten it and try again.',
  verification_required: 'Please complete the security check again. Your details have been kept.',
  verification_unavailable: 'The security check is unavailable. Please retry it or use the email link below.',
  rate_limited: 'Too many attempts. Please wait at least a minute before trying again, or use the email link below.',
  unavailable: 'Online inquiries are temporarily unavailable. Please try later or use the email link below.',
  submission_rejected: 'We couldn’t submit your inquiry. Please try later or use the email link below. Your details have been kept.',
  submission_unconfirmed: 'We couldn’t confirm your submission. It may have been received. Please email info@ezkyosk.com if needed. Your details have been kept.',
};

export function verificationFailureMessage(code) {
  const value = String(code || '');
  const reference = /^\d{6}$/.test(value) ? ` Error code: ${value}.` : '';
  return `The security check is unavailable.${reference} Please retry it or use the email link below.`;
}

// Separately testable without sending email. Never retries automatically.
export async function sendInquiry(endpoint, data, { fetchImpl = globalThis.fetch, timeoutMs = 25000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: controller.signal, redirect: 'error', credentials: 'omit' });
    let payload;
    try { payload = await response.json(); } catch { return { code: 'submission_unconfirmed' }; }
    if (response.status === 202 && payload?.code === 'accepted' && /^[a-f0-9-]{36}$/i.test(payload.requestId || '')) {
      return { code: 'accepted', requestId: payload.requestId };
    }
    if (response.status === 429) return { code: 'rate_limited' };
    if (response.ok) return { code: 'submission_unconfirmed' };
    if (!Object.hasOwn(failureMessages, payload?.code)) return { code: 'submission_unconfirmed' };
    return { code: payload.code, fields: Array.isArray(payload.fields) ? payload.fields : [] };
  } catch { return { code: 'submission_unconfirmed' }; }
  finally { clearTimeout(timer); }
}

export function initContactForm(form) {
  if (!form || form.dataset.initialized === 'true') return;
  form.dataset.initialized = 'true';
  const button = form.querySelector('[data-inquiry-submit]');
  const status = form.querySelector('.form-status');
  const verification = form.querySelector('[data-verification-status]');
  const host = form.querySelector('[data-turnstile-host]');
  const retry = form.querySelector('[data-verification-retry]');
  if (!button || !status || !host || !verification || !retry) return;
  const live = form.dataset.live === 'true';
  let sending = false, token = '', widgetId, api, renderState = '', generation = 0;
  const setVerification = (message, canRetry = false) => {
    verification.textContent = message;
    retry.hidden = !canRetry;
  };
  const clearFieldErrors = () => {
    for (const field of form.querySelectorAll('[aria-invalid="true"]')) {
      field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby');
    }
  };
  form.addEventListener('input', event => {
    if (event.target instanceof HTMLElement && event.target.getAttribute('aria-invalid') === 'true') {
      event.target.removeAttribute('aria-invalid'); event.target.removeAttribute('aria-describedby');
    }
  });
  const render = async (force = false) => {
    if (!live || sending || host.clientWidth === 0) return;
    const size = host.clientWidth < 300 ? 'compact' : 'flexible';
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const nextState = `${size}:${theme}`;
    if (!force && nextState === renderState) return;
    renderState = nextState;
    delete host.dataset.turnstileError;
    const current = ++generation;
    token = '';
    setVerification('Loading the security check…');
    try {
      api = await loadTurnstile();
      if (current !== generation) return;
      if (widgetId !== undefined) api.remove(widgetId);
      widgetId = api.render(host, {
        sitekey: form.dataset.sitekey, action: 'inquiry', size, theme,
        'response-field': false,
        callback: value => {
          if (current !== generation) return;
          token = value;
          setVerification('Security check complete. You can send your inquiry.');
        },
        'expired-callback': () => {
          if (current !== generation) return;
          token = ''; setVerification('The security check expired. Please refresh it before sending.', true);
        },
        'timeout-callback': () => {
          if (current !== generation) return;
          token = ''; setVerification('The security check timed out. Please retry it.', true);
        },
        'error-callback': code => {
          if (current !== generation) return false;
          token = '';
          if (/^\d{6}$/.test(String(code))) host.dataset.turnstileError = String(code);
          setVerification(verificationFailureMessage(code), true);
          return true;
        },
      });
    } catch {
      if (current !== generation) return;
      renderState = ''; token = '';
      setVerification('The security check is unavailable. Please retry it or use the email link below.', true);
    }
  };
  retry.addEventListener('click', () => { void render(true); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    clearFieldErrors();
    if (!form.reportValidity()) return;
    if (!live) {
      status.textContent = 'Local review only. Nothing was submitted by this form. Your entries remain here.';
      return;
    }
    if (!token) {
      status.textContent = 'Please complete the security check before sending, or use the email link below.';
      retry.hidden = false;
      retry.focus();
      return;
    }
    sending = true; button.disabled = true; retry.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your inquiry…';
    try {
      const data = new FormData(form);
      data.set('cf-turnstile-response', token);
      const result = await sendInquiry(form.dataset.endpoint, data);
      if (result.code === 'accepted') {
        status.textContent = `Your inquiry has been accepted for sending. Thank you. Reference: ${result.requestId}.`;
        form.reset();
      } else {
        status.textContent = failureMessages[result.code];
        const allowed = ['name', 'email', 'business', 'phone', 'business_type', 'message'];
        let first;
        for (const name of result.fields || []) {
          if (!allowed.includes(name)) continue;
          const field = form.elements.namedItem(name);
          if (!(field instanceof HTMLElement)) continue;
          field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', status.id);
          first ||= field;
        }
        first?.focus();
      }
    } finally {
      token = ''; sending = false; button.disabled = false; retry.disabled = false;
      form.removeAttribute('aria-busy');
      // A token may already have been consumed, even after a network error.
      // Re-render to reset it; do not automatically resubmit the inquiry.
      void render(true);
    }
  });
  button.disabled = false;
  if (live) {
    new ResizeObserver(() => { void render(); }).observe(host);
    new MutationObserver(() => { void render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    void render();
  }
}
