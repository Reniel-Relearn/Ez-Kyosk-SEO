import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4353';
const dir = 'artifacts/inquiry-review';
await mkdir(dir, {recursive:true});
const browser = await chromium.launch({channel:'msedge',headless:true});
const context = await browser.newContext({reducedMotion:'reduce'});
const errors=[], unexpected=[], layouts=[], scans=[];
const guard = async ctx => {
  await ctx.route('**/*',route=>{
    const r=route.request();
    if(!r.url().startsWith(base+'/')||r.method()!=='GET'){unexpected.push({url:r.url(),method:r.method()});return route.abort();}
    return route.continue();
  });
  ctx.on('page',p=>{p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});});
};
await guard(context);
const page=await context.newPage();
try {
  for(const theme of ['light','dark']) {
    await page.goto(base+'/contact/');
    await page.evaluate(t=>localStorage.setItem('ez-kyosk-theme',t),theme);
    for(const width of [320,360,390,600,768,1024,1440,1920]) {
      await page.setViewportSize({width,height:1000});
      for(const path of ['/contact/','/privacy/']) {
        await page.goto(base+path);await page.evaluate(()=>document.fonts.ready);
        assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
        assert.equal(await page.locator('h1').count(),1);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,path+' '+width);
        assert.equal(await page.locator('script[src*="challenges.cloudflare.com"]').count(),0);
        assert.match(await page.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
        if(path==='/contact/'){
          assert.equal(await page.locator('form[data-live="false"]').count(),1);
          assert.equal(await page.locator('form').getAttribute('data-endpoint'),'');
          assert.equal(await page.getByRole('link',{name:'privacy notice',exact:true}).getAttribute('href'),'/privacy/');
        }else{
          assert.equal(await page.locator('[data-inquiry-privacy]').count(),1);
          const x=await page.evaluate(()=>({hero:document.querySelector('h1').getBoundingClientRect().x,body:document.querySelector('.legal-content>section').getBoundingClientRect().x}));
          assert.ok(Math.abs(x.hero-x.body)<1,'privacy stays flush left with hero');
        }
        layouts.push({theme,width,path});
        if([390,1440].includes(width)){
          const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
          scans.push({theme,width,path,violations:scan.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});
          await page.screenshot({path:`${dir}/${path.slice(1,-1)}-${theme}-${width}.png`,fullPage:true});
        }
      }
    }
  }
  await page.goto(base+'/contact/');
  await page.getByLabel('Your name',{exact:true}).focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.getByLabel('Email address',{exact:true}).evaluate(n=>n===document.activeElement),true);
  await page.getByLabel('Your name',{exact:true}).fill('Local Review');
  await page.getByLabel('Email address',{exact:true}).fill('review@example.com');
  await page.getByLabel('Type of business',{exact:true}).selectOption('Other');
  await page.getByLabel('What would you like to explore?',{exact:true}).fill('Local review only.');
  await page.getByRole('button',{name:'Send inquiry',exact:true}).click();
  await page.getByRole('status').filter({hasText:'Nothing was submitted by this form'}).waitFor();
  assert.equal(await page.getByLabel('Your name',{exact:true}).inputValue(),'Local Review');
  assert.equal(await page.evaluate(()=>location.search),'');
  const stored=await page.evaluate(()=>({local:Object.entries(localStorage),session:Object.entries(sessionStorage)}));
  assert.ok(!JSON.stringify(stored).includes('Local Review'));
  assert.ok(!JSON.stringify(stored).includes('review@example.com'));
  const noJs=await browser.newContext({javaScriptEnabled:false});await guard(noJs);
  const p=await noJs.newPage();await p.goto(base+'/contact/');
  assert.equal(await p.getByRole('button',{name:'Send inquiry',exact:true}).isDisabled(),true);
  assert.equal(await p.locator('noscript a').getAttribute('href'),'mailto:info@ezkyosk.com');
  await noJs.close();
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
  assert.ok(scans.every(s=>s.violations.length===0),JSON.stringify(scans.filter(s=>s.violations.length)));
  await writeFile(`${dir}/qa-report.json`,JSON.stringify({layouts,scans,errors,unexpected,checks:'local-only form and privacy; no external requests or submissions; no-JS email fallback; Privacy flush-left'},null,2));
  console.log(`PASS: ${layouts.length} local review layouts, ${scans.length} accessibility scans, safe review submit and no-JS fallback.`);
} finally {await browser.close();}
