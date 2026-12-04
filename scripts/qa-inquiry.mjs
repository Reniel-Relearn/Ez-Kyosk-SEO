import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import assert from 'node:assert/strict';

// All browser requests are local or intercepted. No actual challenge/email APIs.
const root = resolve(process.env.INQUIRY_QA_ROOT || 'dist');
const artifacts = 'artifacts/inquiry-local';
await mkdir(artifacts, { recursive: true });
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://local.test').pathname);
    let file = resolve(root, '.' + path);
    if (!file.startsWith(root + sep)) throw Error('outside');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' }[extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime }); res.end(await readFile(file));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const endpoint = 'https://inquiry-testing.invalid/inquiry';
const requestId = '8ef148ae-b11d-4daa-a72e-43ea9dfd1698';
const stub = `window.turnstile = {
  render(host, options) {
    window.__verificationOptions = options;
    const iframe = document.createElement('iframe');
    iframe.title = 'Security verification test double';
    iframe.style.cssText = 'display:block;border:0;max-width:none;width:' + (options.size === 'compact' ? '150px' : '100%') + ';min-width:' + (options.size === 'compact' ? '150px' : '300px') + ';height:' + (options.size === 'compact' ? '140px' : '65px');
    iframe.srcdoc = '<!doctype html><html lang="en"><title>Test security check</title><body><label><input type="checkbox">Mock security verification</label></body></html>';
    host.append(iframe);
    return 'mock-widget';
  },
  remove() { document.querySelector('[data-turnstile-host]').replaceChildren(); }
};`;
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const errors = [], external = [], layouts = [], accessibility = [], results = [];
let enabledFixture = false, scriptFailure = false, mode = 'accepted', posts = 0, release;
const context = await browser.newContext({ reducedMotion: 'reduce' });
const page = await context.newPage();
page.on('pageerror', error => errors.push(error.message));
await context.route('**/*', async route => {
  const url = route.request().url();
  if (url.startsWith('https://challenges.cloudflare.com/turnstile/')) {
    if (scriptFailure) await route.abort();
    else await route.fulfill({ contentType: 'text/javascript', body: stub });
    return;
  }
  if (url === endpoint) {
    posts++;
    const body = route.request().postData() || '';
    assert.ok(body.includes('cf-turnstile-response'));
    assert.ok(body.includes('unit-test-token'));
    if (mode === 'hold') { await new Promise(resolve => { release = resolve; }); }
    if (mode === 'network') return route.abort();
    const payload = mode === 'accepted' || mode === 'hold' ? { code: 'accepted', requestId }
      : mode === 'malformed' ? {} : { code: mode, fields: mode === 'invalid_fields' ? ['email', 'not-a-real-field'] : [] };
    const status = mode === 'accepted' || mode === 'hold' ? 202 : mode === 'rate_limited' ? 429 : mode === 'malformed' ? 200 : 422;
    return route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': base }, body: JSON.stringify(payload) });
  }
  if (url.startsWith(base + '/')) {
    if (enabledFixture && new URL(url).pathname === '/contact/') {
      const response = await route.fetch();
      const html = (await response.text()).replace('data-live="false"', 'data-live="true"').replace(/\bdata-endpoint(?:="[^"]*")?(?=\s|>)/, `data-endpoint="${endpoint}"`);
      assert.ok(html.includes('data-live="true"'));
      assert.ok(html.includes(`data-endpoint="${endpoint}"`));
      return route.fulfill({ response, body: html });
    }
    return route.continue();
  }
  external.push(url); return route.abort();
});
const submit = () => page.locator('[data-inquiry-submit]');
const status = () => page.locator('.form-status');
const solve = () => page.evaluate(() => window.__verificationOptions.callback('unit-test-token'));
const fill = async () => {
  await page.locator('[name=name]').fill('Local Test');
  await page.locator('[name=email]').fill('local-test@example.com');
  await page.locator('[name=business_type]').selectOption('Other');
  await page.locator('[name=message]').fill('Harmless local-only test.');
};
try {
  await page.goto(`${base}/contact/`);
  await submit().click();
  assert.ok(await page.locator('input:invalid').count() > 0);
  await fill(); await submit().click();
  await status().filter({ hasText: 'Nothing was submitted by this form' }).waitFor();
  assert.equal(posts, 0);
  assert.equal(await page.locator('script[src*="challenges.cloudflare.com"]').count(), 0);
  assert.equal(await page.locator('[name=name]').inputValue(), 'Local Test');
  results.push('preview: no posts, no Turnstile script, native required validation, text retained');

  enabledFixture = true;
  for (const theme of ['light', 'dark']) {
    for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(`${base}/contact/`);
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; localStorage.setItem('ez-kyosk-theme', theme); }, theme);
      await page.locator('[data-turnstile-host] iframe').waitFor();
      await page.waitForFunction(theme => window.__verificationOptions.theme === theme, theme);
      const layout = await page.evaluate(() => {
        const host = document.querySelector('[data-turnstile-host]');
        const frame = host.querySelector('iframe');
        return { overflow: document.documentElement.scrollWidth > innerWidth, host: host.clientWidth,
          frame: frame.getBoundingClientRect().width, size: window.__verificationOptions.size, theme: window.__verificationOptions.theme };
      });
      assert.equal(layout.overflow, false);
      assert.ok(layout.frame <= layout.host + 1);
      assert.equal(layout.size, layout.host < 300 ? 'compact' : 'flexible');
      layouts.push({ width, theme, ...layout });
      if ([390, 1440].includes(width)) {
        await solve();
        const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
        accessibility.push({ width, theme, violations: scan.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })) });
        await page.locator('.contact-form-wrap').screenshot({ path: `${artifacts}/form-mocked-${theme}-${width}.png` });
      }
    }
  }
  results.push('responsive: compact/flexible sizing, theme rerender and no overflow');
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.goto(`${base}/contact/`);
  await page.locator('[data-turnstile-host] iframe').waitFor();
  await fill(); await submit().click();
  await status().filter({ hasText: 'complete the security check' }).waitFor();
  assert.equal(posts, 0);
  assert.equal(await page.locator('[data-verification-retry]').evaluate(e => e === document.activeElement), true);
  await solve();
  await page.evaluate(() => window.__verificationOptions['expired-callback']());
  await submit().click(); assert.equal(posts, 0);
  await page.locator('[data-verification-retry]').click();
  await solve();
  await page.evaluate(() => window.__verificationOptions['timeout-callback']());
  await submit().click(); assert.equal(posts, 0);
  await solve();
  await page.evaluate(() => window.__verificationOptions['error-callback']());
  await submit().click(); assert.equal(posts, 0);
  results.push('missing/expired/timed-out/error verification never posts; retry is focusable');

  for (const code of ['invalid_fields', 'verification_required', 'verification_unavailable', 'rate_limited', 'unavailable', 'submission_rejected', 'submission_unconfirmed', 'malformed', 'network']) {
    mode = code; await solve(); const before = posts;
    await submit().click();
    await page.waitForFunction(() => !document.querySelector('form').hasAttribute('aria-busy'));
    assert.equal(posts, before + 1, JSON.stringify({ code, status: await status().textContent(), form: await page.locator('form').evaluate(f => ({ endpoint: f.dataset.endpoint, invalid: [...f.querySelectorAll(':invalid')].map(e => e.name) })) }));
    assert.equal(await page.locator('[name=name]').inputValue(), 'Local Test');
    assert.equal(await submit().isEnabled(), true);
    assert.equal(await status().getAttribute('aria-live'), 'polite');
    assert.ok((await status().textContent()).length > 10);
    if (['malformed', 'network', 'submission_unconfirmed'].includes(code)) assert.ok((await status().textContent()).includes('may have been received'));
    if (code === 'invalid_fields') {
      assert.equal(await page.locator('[name=email]').getAttribute('aria-invalid'), 'true');
      assert.equal(await page.locator('[name=email]').evaluate(e => e === document.activeElement), true);
    }
  }
  results.push('nine failure cases retain entries, restore button, announce result and never auto-retry');

  await solve(); mode = 'hold'; const before = posts;
  await submit().click();
  await page.waitForFunction(() => document.querySelector('form').getAttribute('aria-busy') === 'true');
  assert.equal(await submit().isDisabled(), true);
  await page.locator('form').evaluate(form => { form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
  while (!release) await page.waitForTimeout(10);
  assert.equal(posts, before + 1); release();
  await status().filter({ hasText: 'accepted for sending' }).waitFor();
  assert.equal(await page.locator('[name=name]').inputValue(), '');
  results.push('pending button disabled, duplicate submit blocked, only accepted clears inputs');

  scriptFailure = true;
  await page.reload();
  await page.locator('[data-verification-status]').filter({ hasText: 'unavailable' }).waitFor();
  await fill(); const blocked = posts; await submit().click(); assert.equal(posts, blocked);
  scriptFailure = false;
  await page.locator('[data-verification-retry]').click();
  await page.locator('[data-turnstile-host] iframe').waitFor();
  results.push('blocked script fails closed and retry recovers');

  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJs.newPage();
  await noJsPage.goto(`${base}/contact/`);
  assert.equal(await noJsPage.locator('[data-inquiry-submit]').isDisabled(), true);
  assert.equal(await noJsPage.locator('noscript a').getAttribute('href'), 'mailto:info@ezkyosk.com');
  await noJs.close();
  results.push('no JavaScript: submit disabled, visible email fallback');

  enabledFixture = false;
  await page.goto(`${base}/privacy/`);
  assert.ok((await page.locator('article').textContent()).includes('Ez Kyosk PH'));
  assert.ok((await page.locator('article').textContent()).includes('review correspondence six months after the last exchange and delete it within twelve months'));
  assert.ok((await page.locator('article').textContent()).includes('manual review and deletion process must be established'));
  assert.equal(await page.locator('script[src*="challenges.cloudflare.com"]').count(), 0);
  await page.screenshot({ path: `${artifacts}/privacy-draft.png`, fullPage: true });
  assert.deepEqual(errors, []); assert.deepEqual(external, []);
  assert.ok(accessibility.every(scan => scan.violations.length === 0), JSON.stringify(accessibility));
  const report = { results, layouts, accessibility, errors, unexpectedExternalRequests: external, mockedPosts: posts,
    limitation: 'Turnstile JS and iframe are dimension-accurate test doubles, not a real Cloudflare challenge. All email responses intercepted. No real delivery or production activation.' };
  await writeFile(`${artifacts}/qa-report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
