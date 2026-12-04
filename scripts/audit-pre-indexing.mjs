import {chromium} from '@playwright/test';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';

// Read-only public GETs and isolated local rendering. Never submit a form,
// load a real challenge, modify production, or weaken an accessibility threshold.
const base = process.env.QA_BASE_URL || 'http://127.0.0.1:4355';
assert.equal(new URL(base).hostname, '127.0.0.1', 'Use an isolated local build');
const production = 'https://www.ezkyosk.com';
const routes = ['/', '/yourai/', '/offers/', '/about-us/', '/contact/', '/privacy/', '/articles/'];
const legacy = ['/about/', '/features/', '/solutions/', '/how-it-works/', '/404.html'];
const folder = 'artifacts/pre-indexing';
await mkdir(folder, {recursive:true});
const report = {generatedAt:new Date().toISOString(), pages:[], live:[], contrast:[], errors:[], blockedExternal:[]};
const browser = await chromium.launch({channel:'msedge', headless:true});
const context = await browser.newContext({reducedMotion:'reduce', viewport:{width:1440,height:1000}});
await context.route('**/*', route => {
  const request = route.request();
  if (request.url().startsWith(base + '/') && request.method() === 'GET') return route.continue();
  report.blockedExternal.push({url:request.url(),method:request.method()});
  return route.abort();
});
const page = await context.newPage();
page.on('pageerror', error => report.errors.push(error.message));
const staticContext=await browser.newContext({javaScriptEnabled:false});
await staticContext.route('**/*',route=>route.request().url().startsWith(base+'/')&&route.request().method()==='GET'?route.continue():route.abort());
const staticPage=await staticContext.newPage();
const luminance = rgb => rgb.map(v => v/255).map(v => v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
const contrast = (a,b) => {
  const [light,dark] = [luminance(a),luminance(b)].sort((x,y)=>y-x);
  return (light+.05)/(dark+.05);
};
async function sampleHeader(metadata) {
  const selector = '#main-navigation > a, .header-cta';
  const links = await page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
    const r=node.getBoundingClientRect(); return r.width>0 && r.height>0;
  }).map(node => {
    const r=node.getBoundingClientRect(),s=getComputedStyle(node);
    return {text:node.textContent.trim(),color:s.color.match(/[\d.]+/g).slice(0,3).map(Number),
      x:r.x+r.width/2,y:r.y+r.height/2,font:s.fontSize,weight:s.fontWeight};
  }));
  // Hide only foreground letters, retaining layout, panel fill, CTA fill and
  // the real backdrop. Measure background pixels beneath each label's center.
  await page.locator(selector).evaluateAll(nodes => nodes.forEach(node => {
    node.dataset.readinessOldStyle = node.getAttribute('style') || '';
    node.style.setProperty('color','transparent','important');
    node.style.setProperty('text-shadow','none','important');
  }));
  let raster;
  try {raster=await sharp(await page.screenshot()).removeAlpha().raw().toBuffer({resolveWithObject:true});}
  finally {
    await page.locator(selector).evaluateAll(nodes => nodes.forEach(node => {
      node.setAttribute('style',node.dataset.readinessOldStyle); delete node.dataset.readinessOldStyle;
    }));
  }
  for(const link of links) {
    if(link.y<0||link.y>=raster.info.height)continue;
    const x=Math.max(0,Math.min(raster.info.width-1,Math.floor(link.x))),y=Math.floor(link.y);
    const start=(y*raster.info.width+x)*raster.info.channels;
    const background=[...raster.data.subarray(start,start+3)];
    const value=contrast(link.color,background);
    // These labels are normal-size text; retain WCAG AA's 4.5:1 threshold.
    report.contrast.push({...metadata,...link,background,ratio:Number(value.toFixed(3)),required:4.5,passed:value>=4.5});
  }
}
try {
  for(const route of [...routes,...legacy]) {
    const response=await staticPage.goto(base+route);
    await staticPage.evaluate(()=>document.fonts.ready);
    const inventory=await staticPage.evaluate(() => {
      const clean=value=>(value||'').replace(/\s+/g,' ').trim();
      const nodeText=node=>{const copy=node.cloneNode(true);copy.querySelectorAll('br').forEach(n=>n.replaceWith(' '));return clean(copy.textContent);};
      const main=document.querySelector('main');
      return {
        title:document.title,description:document.querySelector('meta[name="description"]')?.content,
        canonical:[...document.querySelectorAll('link[rel="canonical"]')].map(n=>n.href),
        robots:[...document.querySelectorAll('meta[name="robots"]')].map(n=>n.content),
        lang:document.documentElement.lang,
        headings:[...main.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(n=>({level:Number(n.tagName.slice(1)),id:n.id,text:nodeText(n)})),
        // Includes hidden tab panels and FAQ answers for the editorial review.
        copy:[...main.querySelectorAll('p,li,dd,dt,figcaption,blockquote,summary,label')].map(n=>({element:n.tagName.toLowerCase(),text:nodeText(n)})),
        links:[...document.querySelectorAll('a[href]')].map(n=>({text:clean(n.textContent)||n.getAttribute('aria-label'),href:n.getAttribute('href')})),
        schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent)),
        forms:[...document.forms].map(n=>({live:n.dataset.live,endpoint:n.dataset.endpoint,method:n.method})),
        images:[...main.querySelectorAll('img')].map(n=>({alt:n.alt,src:n.getAttribute('src')})),
      };
    });
    assert.ok(inventory.robots.some(value=>value.includes('noindex')),route+' remains excluded');
    assert.equal(inventory.headings.filter(h=>h.level===1).length,1,route+' has one H1');
    if(routes.includes(route))assert.deepEqual(inventory.canonical,[production+route],route+' canonical');
    else assert.equal(inventory.canonical.length,1,route+' compatibility/error canonical recorded for review');
    report.pages.push({route,status:response.status(),...inventory});
  }
  await staticContext.close();
  for(const route of routes.filter(route=>route!=='/yourai/')) {
    for(const theme of ['light','dark']) for(const width of [390,1440]) {
      await page.setViewportSize({width,height:1000});
      await page.goto(base+route);
      await page.evaluate(theme=>{localStorage.setItem('ez-kyosk-theme',theme);document.documentElement.dataset.theme=theme;},theme);
      await page.evaluate(()=>document.fonts.ready);
      for(const scroll of [0,600]) {
        await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),scroll);
        await page.waitForFunction(()=>document.body.dataset.atPageTop===(scrollY<=1?'true':'false'));
        if(width===390)await page.locator('.menu-toggle').click();
        await sampleHeader({route,theme,width,scroll,backdrop:'actual',interaction:'rest'});
        if(width===390)await page.keyboard.press('Escape');
      }
    }
  }
  await page.setViewportSize({width:1440,height:1000});
  for(const variant of ['current','94-percent-trial','opaque-trial'])for(const theme of ['light','dark'])for(const backdrop of ['#000000','#ffffff']) {
    await page.goto(base);
    await page.evaluate(({theme,backdrop})=>{
      document.documentElement.dataset.theme=theme;
      const underlay=document.createElement('div');underlay.id='readiness-backdrop';
      underlay.setAttribute('aria-hidden','true');
      Object.assign(underlay.style,{position:'fixed',inset:'0',zIndex:'49',background:backdrop,pointerEvents:'none'});
      document.body.append(underlay);scrollTo({top:600,behavior:'instant'});
    },{theme,backdrop});
    await page.waitForFunction(()=>document.body.dataset.atPageTop==='false');
    if(variant!=='current')await page.locator('.site-header').evaluate((header,opacity)=>{
      const gradient=getComputedStyle(header).backgroundImage.replace(/, 0\.5\)/g,`, ${opacity})`);
      header.style.setProperty('background',gradient,'important');
    },variant==='94-percent-trial'?.94:1);
    await sampleHeader({route:'/',theme,width:1440,scroll:600,backdrop,interaction:'rest',variant});
    await page.screenshot({path:`${folder}/header-${variant}-${theme}-${backdrop==='#000000'?'black':'white'}.png`});
  }
  if(process.env.READINESS_LIVE==='true') {
    for(const route of [...routes,...legacy,'/robots.txt','/sitemap.xml','/readiness-check-not-a-real-page/']) {
      const response=await fetch(production+route,{signal:AbortSignal.timeout(20000),redirect:'follow'});
      const text=await response.text();
      const title=text.match(/<title>(.*?)<\/title>/s)?.[1];
      const robots=[...text.matchAll(/<meta\b[^>]*name="robots"[^>]*>/g)].map(m=>m[0]);
      const canonical=[...text.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)].map(m=>m[0]);
      report.live.push({route,status:response.status,finalUrl:response.url,title,robots,canonical,
        ...((route==='/robots.txt'||route==='/sitemap.xml')?{body:text}:{}),
        ...(route==='/contact/'?{liveForm:/data-live="true"/.test(text),fixedEndpoint:text.includes('data-endpoint="https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry"')}:{}),
      });
      // GitHub serves the literal /404.html file as 200; nonexistent URLs
      // must actually respond 404 rather than merely display an error heading.
      assert.equal(response.status,route==='/readiness-check-not-a-real-page/'?404:200,route+' live status');
      if(route==='/robots.txt')assert.match(text,/Disallow: \/\s/);
      else if(route==='/sitemap.xml')assert.equal((text.match(/<loc>/g)||[]).length,0);
      else assert.ok(robots.some(value=>value.includes('noindex')),route+' live noindex');
    }
  }
  const current=report.contrast.filter(test=>!test.variant||test.variant==='current');
  report.failures=current.filter(test=>!test.passed);
  report.trials=['94-percent-trial','opaque-trial'].map(variant=>{
    const cases=report.contrast.filter(test=>test.variant===variant);
    return {variant,checks:cases.length,failures:cases.filter(test=>!test.passed).length,minContrast:Math.min(...cases.map(test=>test.ratio))};
  });
  await writeFile(folder+'/report.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify({pages:report.pages.length,live:report.live.length,contrastChecks:current.length,trials:report.trials,
    contrastFailures:report.failures.length,minContrast:Math.min(...current.map(x=>x.ratio)),
    failuresByTheme:[...new Set(report.failures.map(x=>x.theme))],pageErrors:report.errors.length,
    blockedExternalRequests:report.blockedExternal.length,report:folder+'/report.json'},null,2));
  assert.deepEqual(report.errors,[],'page errors');
  // Failure is evidence, not permission to reduce the threshold or change design.
  if(report.failures.length)process.exitCode=1;
}finally{await browser.close();}
