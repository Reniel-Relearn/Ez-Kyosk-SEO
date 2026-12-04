// One read-only widget diagnostic. No Worker endpoint, form or email request.
// No browser stealth flags, CAPTCHA clicks, resets, tokens or secret keys.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

const origin = 'https://www.ezkyosk.com';
const html = `<!doctype html><html><head><title>Turnstile diagnostic — NO EMAIL SENDING</title></head>
<body><h1>Read-only Cloudflare diagnostic</h1><p>No inquiry can be submitted from this page.</p>
<div id="widget"></div><p id="result">waiting</p>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" defer></script>
<script>window.addEventListener('load',()=>{
 if(!window.turnstile){document.getElementById('result').textContent='script_unavailable';return;}
 window.turnstile.render('#widget',{sitekey:'0x4AAAAAAGdvS0SbucZ0ThOv',action:'inquiry',size:'flexible',
 callback:()=>{document.getElementById('result').textContent='verified';},
 'error-callback':code=>{document.getElementById('result').textContent=/^\\d{6}$/.test(String(code))?'error:'+code:'error:unknown';return true;},
 'timeout-callback':()=>{document.getElementById('result').textContent='timeout';}
 });
});</script></body></html>`;
const browser = await chromium.launch({ channel: 'msedge', headless: false });
const report = { startedAt: new Date().toISOString(), mode: 'read-only-real-widget', emailRequests: 0,
  controlledBrowser: true, hostname: 'www.ezkyosk.com', outcome: 'unknown' };
try {
  const context = await browser.newContext({ viewport: { width: 1200, height: 850 } });
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (route.request().isNavigationRequest() && url.origin === origin && url.pathname === '/contact/') {
      await route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }); return;
    }
    if (url.protocol === 'https:' && url.hostname === 'challenges.cloudflare.com') { await route.continue(); return; }
    await route.abort();
  });
  const page = await context.newPage();
  await page.goto(origin + '/contact/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.getElementById('result')?.textContent !== 'waiting', null, { timeout: 30_000 }).catch(() => {});
  report.outcome = await page.locator('#result').textContent();
} finally {
  await browser.close();
  report.finishedAt = new Date().toISOString();
  await mkdir('artifacts/inquiry-e2e', { recursive: true });
  await writeFile('artifacts/inquiry-e2e/widget-diagnostic.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
