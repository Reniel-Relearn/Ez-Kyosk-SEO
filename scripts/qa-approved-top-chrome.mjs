import {chromium} from '@playwright/test';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

const base='http://127.0.0.1:4352';
const dir='artifacts/approved-release/top-strip';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const context=await browser.newContext({reducedMotion:'reduce'});
await context.route('**/*',route=>route.request().url().startsWith(base+'/')&&route.request().method()==='GET'?route.continue():route.abort());
const page=await context.newPage();
const errors=[],results=[];
page.on('pageerror',error=>errors.push(error.message));
try{
  for(const theme of ['light','dark']){
    await page.goto(base);
    await page.evaluate(value=>localStorage.setItem('ez-kyosk-theme',value),theme);
    for(const width of [390,980,1024,1440,1920]){
      await page.setViewportSize({width,height:1080});
      // YourAI now owns separate chrome, checked in qa-yourai-receptionist.mjs.
      for(const route of ['/','/offers/','/about-us/','/articles/','/contact/','/privacy/']){
        await page.goto(base+route);
        await page.evaluate(()=>document.fonts.ready);
        await page.waitForFunction(()=>document.body.dataset.atPageTop==='true');
        assert.equal(await page.locator('.site-header').evaluate(node=>getComputedStyle(node).backgroundImage),'none');
        assert.equal(await page.locator('.site-header').evaluate(node=>getComputedStyle(node).backgroundColor),'rgba(0, 0, 0, 0)');
        assert.equal(await page.locator('.prototype-review-notice').count(),0,'public release has no review notice');
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        const headerHeight=await page.locator('.site-header').evaluate(node=>node.offsetHeight);
        const screenshot=await page.screenshot({clip:{x:0,y:0,width,height:headerHeight+12}});
        const {data,info}=await sharp(screenshot).removeAlpha().raw().toBuffer({resolveWithObject:true});
        let maxSeam=0;
        // Empty side gutters reveal background discontinuities without text/control pixels.
        for(const x of [2,width-3])for(let y=1;y<headerHeight+2;y++)for(let c=0;c<3;c++){
          maxSeam=Math.max(maxSeam,Math.abs(data[(y*info.width+x)*info.channels+c]-data[((y-1)*info.width+x)*info.channels+c]));
        }
        assert.ok(maxSeam<=4,`${theme} ${width} ${route}: visible header band (${maxSeam})`);
        if([390,1920].includes(width))await page.screenshot({path:dir+`/verified-${route==='/'?'home':route.replaceAll('/','')}-${theme}-${width}.png`,clip:{x:0,y:0,width,height:Math.min(700,1080)}});
        await page.evaluate(()=>scrollTo({top:220,behavior:'instant'}));
        await page.waitForFunction(()=>document.body.dataset.atPageTop==='false');
        assert.match(await page.locator('.site-header').evaluate(node=>getComputedStyle(node).backgroundImage),/linear-gradient/,'existing glass returns on scroll');
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
        await page.waitForFunction(()=>document.body.dataset.atPageTop==='true');
        results.push({route,theme,width,maxAdjacentBackgroundDelta:maxSeam,glassOnScroll:true});
      }
    }
    console.log('PASS top backgrounds: '+theme);
  }
  assert.deepEqual(errors,[]);
  await writeFile(dir+'/qa-report.json',JSON.stringify({results,errors},null,2));
  console.log(`PASS: ${results.length} opening backgrounds, pixel seam checks and scroll transitions.`);
}finally{await browser.close();}
