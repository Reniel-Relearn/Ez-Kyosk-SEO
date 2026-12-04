import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.QA_BASE_URL||'http://127.0.0.1:4352';
const dir='artifacts/approved-release';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({reducedMotion:'reduce'});
const errors=[],unexpected=[],failures=[],layouts=[],scans=[];
const destinations=[['Home','/'],['Plans & Pricing','/offers/'],['About Us','/about-us/'],['Articles','/articles/'],['Contact','/contact/'],['Privacy','/privacy/']];
const headerDestinations=[['Home','/','home'],['Products','/','products'],['How It Works','/','how-it-works'],['Industries','/','industries'],['Plans & Pricing','/offers/'],['About Us','/about-us/'],['Articles','/articles/']];
async function guard(ctx){
  await ctx.route('**/*',route=>{
    const request=route.request();
    if(!request.url().startsWith(base+'/')||request.method()!=='GET'){
      unexpected.push({url:request.url(),method:request.method()});return route.abort();
    }
    return route.continue();
  });
  ctx.on('page',page=>{
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',response=>{if(response.status()>=400)failures.push({url:response.url(),status:response.status()});});
  });
}
await guard(context);
const page=await context.newPage();
async function checkTopBorders(){
  const borders=await page.locator('.site-header').evaluateAll(nodes=>nodes.map(node=>{
    const style=getComputedStyle(node);
    return {element:node.className,top:style.borderTopWidth,bottom:style.borderBottomWidth};
  }));
  assert.equal(borders.length,1,'shared header present');
  assert.equal(await page.locator('.prototype-review-notice').count(),0,'no review banner');
  for(const border of borders){
    assert.equal(border.top,'0px',border.element+' top border on '+page.url());
    assert.equal(border.bottom,'0px',border.element+' bottom border on '+page.url());
  }
}
try{
  for(const theme of ['light','dark']){
    await page.goto(base);await page.evaluate(value=>localStorage.setItem('ez-kyosk-theme',value),theme);
    for(const width of [320,390,768,1024,1280,1440,1920]){
      await page.setViewportSize({width,height:1000});
      for(const [label,route] of destinations){
        await page.goto(base+route);await page.evaluate(()=>document.fonts.ready);
        assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
        await checkTopBorders();
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,label+' overflow at '+width);
        assert.equal(await page.locator('h1').count(),1);
        assert.ok((await page.locator('meta[name=robots]').getAttribute('content')).includes('noindex'));
        const nav=page.locator('#main-navigation');
        assert.deepEqual(await nav.locator('a:not(.nav-mobile-cta)').allTextContents(),headerDestinations.map(([name])=>name));
        assert.equal(await nav.locator('a[data-section]').count(),4);
        assert.equal(await nav.getByRole('link',{name:'Meet YourAI',exact:true,includeHidden:true}).count(),0);
        const hasCurrentTab=!['/contact/','/privacy/'].includes(route);
        assert.equal(await nav.locator('[aria-current]').count(),hasCurrentTab?1:0);
        if(hasCurrentTab)assert.equal(await nav.locator('[aria-current]').textContent(),label);
        for(const [name,path,section] of headerDestinations){
          const link=nav.getByRole('link',{name,exact:true,includeHidden:true});
          assert.equal(await link.getAttribute('href'),path);
          assert.equal(await link.getAttribute('data-section'),section||null);
        }
        if(width>=1280){
          const boxes=await page.locator('.site-header').evaluate(header=>{
            const selectors=['.logo','#main-navigation','.theme-toggle','.header-cta'];
            return selectors.map(selector=>{const r=header.querySelector(selector).getBoundingClientRect();return {left:r.left,right:r.right};});
          });
          for(let i=1;i<boxes.length;i++)assert.ok(boxes[i-1].right<=boxes[i].left+1,'header controls overlap: '+label+' '+width);
        }
        layouts.push({route,theme,width,overflow:false});
        console.log('PASS layout '+theme+' '+width+' '+route);
        if([390,1440].includes(width)){
          const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
          scans.push({route,theme,width,violations:result.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});
          await page.evaluate(()=>document.activeElement instanceof HTMLElement&&document.activeElement.blur());
          await page.locator('img').evaluateAll(images=>images.forEach(image=>image.loading='eager'));
          await page.evaluate(()=>Promise.all([...document.images].map(image=>image.decode().catch(()=>{}))));
          await page.screenshot({path:dir+'/'+(route==='/'?'home':route.replaceAll('/',''))+'-'+theme+'-'+width+'.png',fullPage:true});
        }
      }
    }
  }
  console.log('PASS: '+layouts.length+' page/theme/width layouts and '+scans.length+' accessibility scans completed.');
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base+'/offers/');
  await page.locator('.offer-upgrade').getByRole('link',{name:'Explore YourAI',exact:true}).click();
  assert.equal(new URL(page.url()).pathname,'/yourai/');
  assert.equal(await page.locator('.ya-hero a').first().getAttribute('href'),'/contact/');
  await page.goBack();assert.equal(new URL(page.url()).pathname,'/offers/');
  await page.goto(base);
  assert.equal(await page.locator('.home-yourai-intro').count(),0);
  assert.equal(await page.locator('.home-about').getByRole('link',{name:/Discuss your requirements/}).count(),0);
  assert.equal(await page.locator('.home-about a').count(),1,'Home About retains only its dedicated page button');
  await page.locator('.home-about').getByRole('link',{name:'Learn more about us',exact:true}).click();
  assert.equal(new URL(page.url()).pathname,'/about-us/');
  assert.equal(await page.locator('[data-legacy-section]').count(),0);
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  assert.equal(await page.locator('#main-navigation [aria-current=page]').textContent(),'About Us');
  await page.locator('#main-navigation').getByRole('link',{name:'Products',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#products h2')===document.activeElement);
  assert.equal(new URL(page.url()).pathname,'/');assert.equal(new URL(page.url()).hash,'');
  assert.equal(await page.locator('#main-navigation [aria-current=location]').textContent(),'Products');
  assert.equal(await page.locator('#products h2').evaluate(node=>node.classList.contains('section-pointer-focus')),true);
  for(const [name,id] of [['How It Works','how-it-works'],['Industries','industries']]){
    await page.locator('#main-navigation').getByRole('link',{name,exact:true}).click();
    await page.waitForFunction(id=>document.querySelector('#'+id+' h2')===document.activeElement,id);
    assert.equal(new URL(page.url()).hash,'');
    assert.equal(await page.locator('#main-navigation [aria-current=location]').textContent(),name);
  }
  await page.locator('#main-navigation').getByRole('link',{name:'About Us',exact:true}).click();
  assert.equal(new URL(page.url()).pathname,'/about-us/');
  assert.equal(await page.locator('#main-navigation [aria-current=page]').textContent(),'About Us');
  await page.setViewportSize({width:390,height:844});await page.goto(base);
  const menu=page.locator('.menu-toggle');await menu.focus();await page.keyboard.press('Enter');
  assert.equal(await menu.getAttribute('aria-expanded'),'true');
  await page.keyboard.press('Escape');assert.equal(await menu.getAttribute('aria-expanded'),'false');
  assert.equal(await menu.evaluate(node=>node===document.activeElement),true);
  await menu.click();await page.locator('#main-navigation').getByRole('link',{name:'About Us',exact:true}).click();
  assert.equal(new URL(page.url()).pathname,'/about-us/');assert.equal(await menu.getAttribute('aria-expanded'),'false');
  await page.goto(base+'/about/');
  assert.equal(await page.locator('[data-legacy-section]').count(),0);
  await page.getByRole('link',{name:'Continue to About Us',exact:true}).click();
  assert.equal(new URL(page.url()).pathname,'/about-us/');
  await page.goto(base+'/offers/');
  assert.equal(await page.locator('[data-offer-plan]').count(),3);assert.equal(await page.locator('.offer-visual').count(),0);
  assert.match(await page.locator('.offer-upgrade').textContent(),/Meet YourAI, the conversational upgrade/);
  assert.equal(await page.locator('.offer-upgrade a').getAttribute('href'),'/yourai/');
  await page.goto(base+'/articles/');assert.equal(await page.locator('[data-article-placeholder]').count(),3);
  assert.equal(await page.locator('time').count(),0);
  for(const theme of ['light','dark']){
    await page.evaluate(value=>localStorage.setItem('ez-kyosk-theme',value),theme);
    for(const width of [390,1440]){
      await page.setViewportSize({width,height:1000});
      for(const route of ['/contact/','/privacy/','/about/']){
        await page.goto(base+route);
        assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
        await checkTopBorders();
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        if(route==='/contact/'){assert.equal(await page.locator('form').count(),0);assert.equal(await page.locator('.contact-email-address').getAttribute('href'),'mailto:info@ezkyosk.com');}
      }
    }
  }
  const noJs=await browser.newContext({javaScriptEnabled:false});await guard(noJs);const staticPage=await noJs.newPage();
  for(const [label,route] of destinations){
    await staticPage.goto(base+route);
    assert.equal(await staticPage.locator('h1').count(),1);
    assert.equal(await staticPage.locator('#main-navigation').isVisible(),true);
    if(route==='/about-us/')assert.equal(await staticPage.locator('[data-legacy-section]').count(),0);
  }
  await noJs.close();
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);assert.deepEqual(failures,[]);
  assert.ok(scans.every(scan=>scan.violations.length===0),JSON.stringify(scans.filter(scan=>scan.violations.length)));
  const report={layouts,scans,errors,unexpectedRequests:unexpected,failures,interactions:'preserved website navigation, pricing-to-new-YourAI/back, Home section focus/no hash, About Us page routing, keyboard/mobile/theme/no-JS and direct-email Contact',limitation:'YourAI dedicated page is tested separately by qa-yourai-receptionist.mjs. No external services are activated.'};
  await writeFile(dir+'/qa-report.json',JSON.stringify(report,null,2));
  console.log('PASS: preserved-site browser interactions, '+layouts.length+' layouts and '+scans.length+' accessibility scans; no external requests or errors.');
}finally{await browser.close();}
