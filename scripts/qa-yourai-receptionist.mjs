import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.QA_BASE_URL||'http://127.0.0.1:4352';
const dir='artifacts/approved-release/yourai';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const errors=[],unexpected=[],missing=[],layouts=[],scans=[];
async function guard(context){
  await context.route('**/*',route=>{
    const r=route.request();
    if(!r.url().startsWith(base+'/')||r.method()!=='GET'){unexpected.push({url:r.url(),method:r.method()});return route.abort();}
    return route.continue();
  });
  context.on('page',page=>{
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)missing.push({url:r.url(),status:r.status()});});
  });
}
const context=await browser.newContext({reducedMotion:'reduce'});
await guard(context);
const page=await context.newPage();
try{
  for(const theme of ['light','dark']){
    await page.goto(base);
    await page.evaluate(t=>localStorage.setItem('ez-kyosk-theme',t),theme);
    for(const width of [320,390,600,768,980,1024,1440,1920]){
      await page.setViewportSize({width,height:1000});await page.goto(base+'/yourai/');
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.locator('html[data-yourai-receptionist]').count(),1);
      assert.equal(await page.locator('html').getAttribute('data-theme'),null);
      assert.equal(await page.evaluate(()=>localStorage.getItem('ez-kyosk-theme')),theme,'no theme storage mutation');
      assert.equal(await page.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(8, 9, 9)');
      assert.equal(await page.locator('.site-header,#main-navigation,.theme-toggle,.site-footer').count(),0);
      assert.equal(await page.locator('.ya-masthead a').count(),1);
      assert.equal(await page.locator('h1').count(),1);
      assert.match(await page.title(),/AI Receptionist/);
      assert.match(await page.locator('meta[name=robots]').getAttribute('content'),/noindex/);
      assert.equal(await page.locator('main section').count(),9,'eight editorial groups, with FAQ/final CTA in separate semantic sections');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      const clipped=await page.locator('h1,h2,h3,.ya-actions a,.ya-view-switch button').evaluateAll(ns=>ns.filter(n=>{const r=n.getBoundingClientRect();return r.width&& (r.left< -1||r.right>innerWidth+1);}).map(n=>n.textContent));
      assert.deepEqual(clipped,[],'heading/control clipping '+width);
      assert.equal(await page.locator('form,audio,video,iframe,[data-yourai-ordering]').count(),0);
      assert.equal(await page.locator('a[href*="vercel.app"]').count(),0);
      assert.match(await page.locator('#custom-avatar-title').textContent(),/Imagine your own/);
      assert.equal(await page.locator('[data-placeholder]').count(),1);
      for(const a of await page.locator('.ya-actions a').all())assert.equal(await a.getAttribute('href'),'/contact/');
      assert.match(await page.locator('.ya-hero .ya-actions a').first().getAttribute('class'),/gold/);
      assert.equal(await page.locator(width<=760?'#ya-portrait':'#ya-landscape').isVisible(),true,'responsive initial view');
      await page.getByRole('button',{name:'Portrait',exact:true}).click();
      assert.equal(await page.locator('#ya-portrait').isVisible(),true);
      assert.equal(await page.locator('#ya-landscape').isVisible(),false);
      assert.equal(await page.getByRole('button',{name:'Portrait',exact:true}).getAttribute('aria-pressed'),'true');
      await page.getByRole('button',{name:'Landscape',exact:true}).focus();await page.keyboard.press('Enter');
      assert.equal(await page.locator('#ya-landscape').isVisible(),true);
      assert.equal(await page.getByRole('button',{name:'Landscape',exact:true}).getAttribute('aria-pressed'),'true');
      if([320,390,768,1440,1920].includes(width)&&theme==='light'){
        const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
        scans.push({width,violations:result.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});
      }
      layouts.push({width,savedTheme:theme,darkOnly:true,overflow:false});
      if([390,1440].includes(width)&&theme==='light'){
        await page.locator('img').evaluateAll(ns=>ns.forEach(n=>n.loading='eager'));
        await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
        await page.evaluate(()=>document.activeElement instanceof HTMLElement&&document.activeElement.blur());
        await page.screenshot({path:`${dir}/page-${width}.png`,fullPage:true});
        for(const [name,selector] of [['hero','.ya-opening'],['customization','.ya-custom-wrap'],['interface','.ya-screen-section'],['staff','.ya-staff'],['final','.ya-final']])await page.locator(selector).screenshot({path:`${dir}/${name}-${width}.png`});
      }
      console.log('PASS receptionist '+theme+' preference, '+width+'px');
    }
  }
  await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/yourai/');
  await page.getByText('Does the voice experience need internet access?',{exact:true}).focus();await page.keyboard.press('Enter');
  assert.match(await page.locator('details[open]').textContent(),/30 sessions daily/);
  await page.locator('.ya-hero .ya-button--gold').click();assert.equal(new URL(page.url()).pathname,'/contact/');
  await page.goBack();await page.locator('.ya-footer').getByRole('link',{name:'Back to Ez Kyosk',exact:true}).click();assert.equal(new URL(page.url()).pathname,'/');
  await page.goto(base+'/offers/');await page.locator('.offer-upgrade').getByRole('link',{name:'Explore YourAI',exact:true}).click();
  assert.equal(new URL(page.url()).pathname,'/yourai/');assert.equal(await page.locator('.ya-masthead').count(),1);
  await page.keyboard.press('Tab');await page.locator('.ya-skip').focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('#main').evaluate(n=>n===document.activeElement),true);
  // Fixed brand is independent of an absent theme value, too.
  await page.evaluate(()=>localStorage.removeItem('ez-kyosk-theme'));await page.reload();
  assert.equal(await page.evaluate(()=>localStorage.getItem('ez-kyosk-theme')),null);
  const staticContext=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});await guard(staticContext);
  const staticPage=await staticContext.newPage();await staticPage.goto(base+'/yourai/');
  assert.equal(await staticPage.locator('#ya-landscape').isVisible(),true);
  assert.equal(await staticPage.locator('#ya-portrait').isVisible(),true);
  assert.equal(await staticPage.locator('[data-ya-switch]').isVisible(),false);
  assert.equal(await staticPage.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await staticContext.close();
  await page.emulateMedia({reducedMotion:'no-preference'});await page.reload();
  await page.getByRole('button',{name:'Portrait',exact:true}).click();assert.equal(await page.locator('#ya-portrait').isVisible(),true);
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);assert.deepEqual(missing,[]);
  assert.ok(scans.every(s=>s.violations.length===0),JSON.stringify(scans.filter(s=>s.violations.length)));
  await writeFile(dir+'/qa-report.json',JSON.stringify({layouts,scans,errors,unexpected,missing,interactions:'image viewer mouse/keyboard, FAQ keyboard, quotation/contact, pricing entry, small Home return, skip link, theme storage isolation, no-JS, reduced/normal motion'},null,2));
  console.log(`PASS: ${layouts.length} layouts, ${scans.length} accessibility scans and all receptionist showcase interactions.`);
}finally{await browser.close();}
