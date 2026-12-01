import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const folder='artifacts/domain-phase-c/browser';
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true}),rows=[],errors=[],geometry=new Map();
const targets=[
  {name:'root',url:process.env.QA_ROOT_URL||'http://127.0.0.1:4340',base:'',site:'https://www.ezkyosk.com'},
  {name:'legacy',url:process.env.QA_LEGACY_URL||'http://127.0.0.1:4341/Ez-Kyosk-SEO',base:'/Ez-Kyosk-SEO',site:''},
];
try {
 for(const target of targets) {
  const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  for(const width of [390,1440])for(const theme of ['light','dark']) {
   await page.setViewportSize({width,height:1000});
   for(const route of ['/','/offers/','/articles/','/contact/','/privacy/','/404.html','/features/','/how-it-works/','/solutions/','/about/']) {
    const response=await page.goto(target.url+route);assert.equal(response.status(),200);
    const retired=['/features/','/how-it-works/','/solutions/','/about/'].includes(route);
    if(retired)await page.waitForURL(target.url+'/');
    await page.evaluate(async t=>{document.documentElement.dataset.theme=t;await document.fonts.ready;},theme);
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex, nofollow');
    assert.equal(await page.locator('body').getAttribute('data-home-url'),target.base+'/');
    if(target.site) {
     // Astro emits the 404 document from the /404/ route into 404.html.
     const canonicalRoute=retired?'/':route==='/404.html'?'/404/':route;
     assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),target.site+canonicalRoute);
     assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'),target.site+canonicalRoute);
     const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
     assert.equal(graph.find(n=>n['@type']==='WebSite').url,target.site+'/');
    }else assert.equal(await page.locator('link[rel=canonical]').count(),0);
    const internal=await page.locator('a[href^="/"],img[src^="/"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute(n.tagName==='IMG'?'src':'href')));
    assert.ok(internal.every(url=>target.base?url.startsWith(target.base+'/'):!url.startsWith('/Ez-Kyosk-SEO/')));
    if(route==='/contact/') {
     assert.equal(await page.locator('form').getAttribute('data-live'),'false');
     assert.equal(await page.locator('form').getAttribute('action'),null);
     assert.equal(await page.getByRole('button',{name:'Preview inquiry'}).count(),1);
     if(target.site)assert.equal(await page.locator('a[href="mailto:info@ezkyosk.com"]').count(),1);
    }
    if(route==='/') {
     await page.evaluate(async()=>{await Promise.all([...document.images].map(async i=>{i.loading='eager';await i.decode();}));});
     const layout=await page.locator('.home-hero,.benefits-section,.platform-section,.product-section,.payments-section,.how-section,.industries-section,.faq-section').evaluateAll(nodes=>nodes.map(n=>{
      const b=n.getBoundingClientRect();return [n.className,b.x,b.y+scrollY,b.width,b.height,n.textContent];
     }));
     const key=width+'-'+theme;
     if(target.name==='root')geometry.set(key,layout);
     else assert.deepEqual(layout,geometry.get(key),'hosting base preserves Home geometry and copy');
     await page.locator('.home-hero').screenshot({path:`${folder}/${target.name}-hero-${width}-${theme}.png`});
    }
    rows.push({target:target.name,width,theme,route});
   }
  }
  const robots=await context.request.get(target.url+'/robots.txt');assert.equal(await robots.text(),'User-agent: *\nDisallow: /\n');
  const sitemap=await context.request.get(target.url+'/sitemap.xml');assert.ok(!(await sitemap.text()).includes('<loc>'));
  await context.close();
  const noJs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:1000}}),plain=await noJs.newPage();
  await plain.goto(target.url+'/contact/');assert.equal(await plain.locator('form').getAttribute('data-live'),'false');
  assert.equal(await plain.locator('meta[name=robots]').getAttribute('content'),'noindex, nofollow');
  await noJs.close();
 }
 assert.deepEqual(errors,[]);
 await writeFile(`${folder}/metadata-and-paths.json`,JSON.stringify({rows,errors,geometryParity:true,noJavaScriptChecks:2},null,2));
 console.log(JSON.stringify({metadataPathChecks:rows.length,geometryParity:true,noJavaScriptChecks:2,errors}));
} finally {await browser.close();}
