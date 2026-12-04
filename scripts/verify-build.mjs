import { readFile, access, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { verifyHeroImage } from './verify-hero-image.mjs';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { journeyImages } from '../src/data/journeyImages.mjs';
import { faqs } from '../src/data/product.ts';
import { indexableRoutes, searchIndexingEnabled, pageIsIndexable } from '../src/lib/searchPolicy.mjs';
import { inquiryConfiguration } from '../src/lib/inquiryConfig.mjs';

const paths = ['', 'offers', 'yourai', 'articles', 'features', 'how-it-works', 'solutions', 'about', 'about-us', 'contact', 'privacy'];
const retired = ['features','how-it-works','solutions'];
const basePath = `/${(process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '')}`.replace(/^\/$/, '');
const indexingEnabled = searchIndexingEnabled(process.env.SITE_URL, process.env.PUBLIC_SEARCH_INDEXING_ENABLED);
const pages = new Map();
const titles = new Set();
const descriptions = new Set();
const locationFor = (url) => `dist${url.endsWith('/') ? url + 'index.html' : url}`;
const publicPath = (url) => `${basePath}${url}` || '/';
const outputPath = (pathname) => {
  if (basePath) assert.ok(pathname === basePath || pathname.startsWith(`${basePath}/`), `path uses configured base: ${pathname}`);
  return pathname.slice(basePath.length) || '/';
};

for (const path of paths) {
  const url = `/${path ? path + '/' : ''}`;
  const html = await readFile(locationFor(url), 'utf8');
  pages.set(url, html);
  assert.ok([...html.matchAll(/\bez\s+kyosk\b/gi)].every(match => match[0] === 'Ez Kyosk'), `${url}: canonical brand spelling`);
  assert.ok(html.includes(url==='/yourai/'?'YOURAI-logo.':'ez-kyosk-lockup.'), `${url}: appropriate isolated/shared logo asset`);
  assert.ok(!/hero-kiosk-original|hero-kiosk-branded-v2|platform-self-ordering-v1-|Ez%20Kyosk%20Orbit/.test(html), `${url}: no superseded deployed artwork`);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${url}: one h1`);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), `${url}: unique title`);
  assert.ok(description && !descriptions.has(description), `${url}: unique description`);
  titles.add(title); descriptions.add(description);
  assert.ok(html.includes(`href="${publicPath('/favicon.png')}"`), `${url}: supplied icon`);
  assert.ok(!html.includes('favicon.svg'), `${url}: no obsolete favicon`);
  if (process.env.SITE_URL) {
    const expected = new URL(publicPath(url), process.env.SITE_URL).href;
    assert.ok(html.includes(`rel="canonical" href="${expected}"`), `${url}: canonical`);
    assert.equal(html.includes('noindex, nofollow'), !indexingEnabled || !pageIsIndexable(publicPath(url), basePath), `${url}: explicit search permission and route eligibility`);
    assert.ok(html.includes('property="og:image"'), `${url}: sharing image`);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1]);
    const nodes = schema['@graph'] || [schema];
    const webPage = nodes.find(node => node['@type'] === 'WebPage');
    const webSite = nodes.find(node => node['@type'] === 'WebSite');
    assert.equal(webPage?.url, expected);
    assert.equal(webPage?.inLanguage, url==='/yourai/'?'en':'en-PH');
    if(url==='/yourai/')assert.equal(webPage.about?.name,'YourAI AI Receptionist System');
    else assert.equal(webSite?.url, new URL(publicPath('/'), process.env.SITE_URL).href);
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert.ok(image.startsWith(new URL(process.env.SITE_URL).origin));
    await access(locationFor(outputPath(decodeURIComponent(new URL(image).pathname))));
  } else {
    assert.ok(html.includes('noindex, nofollow'), `${url}: preview noindex`);
    assert.ok(!html.includes('rel="canonical"'), `${url}: no invented canonical`);
  }
}

for (const [pageUrl, html] of pages) {
  for (const [, value] of html.matchAll(/(?:href|src)="([^"\s]+)"/g)) {
    if (!value.startsWith('/') && !value.startsWith('#')) continue;
    const url = new URL(value, `https://example.test${publicPath(pageUrl)}`);
    await access(locationFor(outputPath(decodeURIComponent(url.pathname))));
    if (url.hash) {
      const targetPath = outputPath(url.pathname);
      const target = pages.get(targetPath) || await readFile(locationFor(targetPath), 'utf8');
      assert.ok(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${pageUrl}: anchor ${value}`);
    }
  }
}

const robots = await readFile('dist/robots.txt', 'utf8');
assert.ok(robots.includes(indexingEnabled ? 'Allow: /' : 'Disallow: /'));
if (indexingEnabled) {
  assert.equal(robots.match(/^Sitemap: (.+)$/m)?.[1], new URL(publicPath('/sitemap.xml'), process.env.SITE_URL).href, 'robots advertises exact base-aware sitemap URL');
} else {
  assert.equal(robots, 'User-agent: *\nDisallow: /\n', 'preview remains blocked without an advertised sitemap');
}
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const sitemapLocations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(sitemapLocations, indexingEnabled ? indexableRoutes.map(route => new URL(publicPath(route), process.env.SITE_URL).href) : [], 'only approved published routes appear; reserved Articles excluded');
await access('dist/favicon.png');
await access('dist/brand-social.png');
await verifyHeroImage('assets/hero-kiosk-transparent-v3.webp');
await verifyHeroImage('assets/hero-kiosk-hardware-v4.webp');
await verifyHeroImage('assets/hero-kiosk-hardware-v5.webp');
await verifyHeroImage('assets/hero-kiosk-hardware-v6.webp');
const heroVariants = (await readdir('dist/_astro')).filter(file => file.startsWith('hero-kiosk-hardware-v6.') && file.endsWith('.webp'));
assert.equal(heroVariants.length, 3, 'all three responsive transparent hero variants');
for (const file of heroVariants) await verifyHeroImage(`dist/_astro/${file}`);
await assert.rejects(access('dist/assets/images/platform-self-ordering-v1-640.webp'), 'superseded public artwork is not deployed');
const homeHtml = pages.get('/');
const minimalBenefits=homeHtml.match(/<section class="benefits-section[\s\S]*?<\/section>/)?.[0];
assert.ok(minimalBenefits?.includes('class="benefits-panel"'),'one shared Benefits container');
assert.equal((minimalBenefits.match(/<article>/g)||[]).length,3,'three concise benefit columns');
assert.ok(!/<img|<a\b|<button|class="section-heading"|benefit-lead|benefit-label/.test(minimalBenefits),'no CTA, extra introduction or split headings in Benefits');
assert.equal((minimalBenefits.match(/class="benefit-icon"/g)||[]).length,3,'three original Benefits icons restored');
for(const word of ['Faster Ordering','More Order Capacity','Better Service Flow','Let customers browse, select and review their order in one place.','Add a self-service ordering channel alongside your existing operations.','Connect ordering, payment and tracking for a clearer customer journey.'])assert.ok(minimalBenefits.includes(word),'approved Benefits wording '+word);
const homeOrder=['home-hero','benefits-section','platform-section','product-section','payments-section','how-section','industries-section','faq-section','home-about','final-cta'];
const homePositions=homeOrder.map(name=>homeHtml.indexOf(`class="${name}`));
assert.ok(homePositions.every((position,index)=>position>=0 && (index===0 || position>homePositions[index-1])),'approved Home order: How It Works before Industries, all other sections retained');
const approvedHero = homeHtml.match(/<section class="home-hero[\s\S]*?<\/section>/)?.[0];
assert.ok(approvedHero, 'Home hero remains present');
assert.ok(homeHtml.includes('data-home-hero="true"'), 'Home-only background scope');
assert.ok(!/hero-note|<figcaption/.test(approvedHero), 'only approved hero supporting lines removed');
assert.ok(approvedHero.includes('Self-Ordering<br><span>Made Easy</span><br>for Your Business.') || approvedHero.includes('Self-Ordering<br /><span>Made Easy</span><br />for Your Business.'), 'original hero heading retained');
assert.ok(approvedHero.includes('Give customers the freedom to explore your menu, select their favorites, and review their orders, all from one touchscreen.'), 'original hero lead retained');
assert.ok(homeHtml.includes('Your Menu. Their Order. One Simple Screen.'), 'footer tagline retained');
const productTabs = homeHtml.match(/<div class="product-tabs"[\s\S]*?<\/div>/)?.[0];
assert.ok(productTabs, 'Home product tab bar retained');
assert.equal((productTabs.match(/role="tab"/g) || []).length, 5, 'five labelled product tabs');
assert.equal((productTabs.match(/class="product-tab-icon"/g) || []).length, 5, 'five inline category icons');
assert.ok(!/>0[1-5]</.test(productTabs), 'number labels removed from Home product tabs');
for (const kind of ['self-ordering', 'pos-checkout', 'inventory', 'reports', 'customers']) {
  const icon = productTabs.match(new RegExp(`<svg[^>]+data-product-icon="${kind}"[^>]*>`))?.[0];
  assert.ok(icon?.includes('aria-hidden="true"') && icon.includes('focusable="false"'), 'category icons are decorative, not extra controls');
  assert.ok(icon.includes('width="20" height="20"'), 'consistent icon dimensions');
}
assert.ok(!pages.get('/features/').includes('product-tab-icon'), 'separate Product page unchanged by Home-only icons');
const selfOrderingPanel = homeHtml.match(/<section class="product-panel" id="panel-self-ordering"[\s\S]*?<\/section>/)?.[0];
assert.ok(selfOrderingPanel?.includes('data-native-product="self-ordering"'), 'Self-Ordering is a native sample interface');
assert.ok(selfOrderingPanel.includes('Every choice, clear from the first tap.</h3>'), 'product panel heading retained');
assert.ok(selfOrderingPanel.includes('<h4>Current Order '), 'native interface is a current-order preview');
assert.ok(!/Sample Interface|Demo only|in this sample order/.test(selfOrderingPanel), 'no visible internal preview labels');
assert.ok(!selfOrderingPanel.includes('brand-mark') && !selfOrderingPanel.includes('product-native-catalog'), 'no native logo or menu');
assert.ok(!selfOrderingPanel.includes('product-panel-image') && !selfOrderingPanel.includes('product-self-ordering-v2-'), 'no generated photo/frame in native first panel');
assert.ok(selfOrderingPanel.includes('<ul class="product-native-items" aria-label="Current order items">'), 'order products form a named semantic list');
assert.ok(selfOrderingPanel.includes('class="product-native-checkout" aria-disabled="true"'), 'checkout remains non-transactional');
assert.ok(selfOrderingPanel.includes('data-sample-order-total="300"'), 'sample total is three hundred pesos');
for (const item of ['Coffee','Sandwich','Cookie']) assert.ok(selfOrderingPanel.includes(item), item + ' remains HTML text');
assert.equal((selfOrderingPanel.match(/<button\b[^>]*data-quantity-change=/g) || []).length, 6, 'six progressive-enhancement quantity buttons');
assert.ok(!/<input|<form/.test(selfOrderingPanel), 'sample has no order submission or payment form');
assert.ok(!selfOrderingPanel.includes('ui-window'), 'first product placeholder remains replaced');
assert.equal((homeHtml.match(/class="ui-window"/g) || []).length, 0, 'all product placeholders replaced');
assert.equal((homeHtml.match(/class="product-panel-image"/g) || []).length, 0, 'all five product visuals are native');
for (const id of ['pos-checkout','inventory','reports','customers']) {
  const panel=homeHtml.match(new RegExp('<section class="product-panel" id="panel-'+id+'"[\\s\\S]*?<\\/section>'))?.[0];
  assert.ok(panel?.includes('data-native-product="'+id+'"'),id+' native interface present');
  assert.ok(!/<img|<form|<input|brand-mark|Sample Interface|Demo only/.test(panel),id+' no raster/branding/submission/internal labels');
}
const checkoutPanel=homeHtml.match(/<section class="product-panel" id="panel-pos-checkout"[\s\S]*?<\/section>/)[0];
assert.ok(checkoutPanel.includes('data-queue-preparing>3') || checkoutPanel.includes('data-queue-preparing="">3'),'queue preparing count3');
assert.ok(checkoutPanel.includes('data-queue-pickup>2') || checkoutPanel.includes('data-queue-pickup="">2'),'queue pickup count2');
assert.ok(checkoutPanel.includes('Cashier view')&&!checkoutPanel.includes('Subtotal'),'cashier-facing queue replaces receipt');
assert.ok(checkoutPanel.includes('Move confirmed orders into checkout.</h3>'),'checkout marketing title retained');
const inventoryPanel=homeHtml.match(/<section class="product-panel" id="panel-inventory"[\s\S]*?<\/section>/)[0];
for(const name of ['Coffee Beans','Paper Cups','Fresh Milk','Matcha Powder','Sugar','In Stock','Low Stock']) assert.ok(inventoryPanel.includes(name),'inventory '+name);
const reportsPanel=homeHtml.match(/<section class="product-panel" id="panel-reports"[\s\S]*?<\/section>/)[0];
assert.ok(reportsPanel.includes('data-weekly-total>132') || reportsPanel.includes('data-weekly-total="">132'),'weekly orders total132');
assert.ok(reportsPanel.includes('View order data')&&reportsPanel.includes('native-orders-chart-desc'),'chart has accessible data');
assert.ok(reportsPanel.includes('Category Mix')&&reportsPanel.includes('native-category-desc')&&reportsPanel.includes('18.9'),'compact analytics includes accessible category donut and derived average');
const customersPanel=homeHtml.match(/<section class="product-panel" id="panel-customers"[\s\S]*?<\/section>/)[0];
for(const word of ['Guest 01','Configurable','Loyalty','Promotions','Repeat orders']) assert.ok(customersPanel.includes(word),'customer tools '+word);
for (const width of [480, 960, 1440]) {
  const filename = `product-self-ordering-v2-${width}.webp`;
  assert.ok(!selfOrderingPanel.includes(filename), 'superseded first image not referenced');
}
assert.equal((homeHtml.match(/class="platform-image"/g) || []).length, 5, 'all five platform cards have imagery');
assert.ok(!homeHtml.includes('platform-self-ordering-v2-'), 'home uses the reviewed v3 correction, not the old white logo plates');
const platformCards = [...homeHtml.matchAll(/<article class="platform-card--expandable"[\s\S]*?<\/article>/g)].map(match => match[0].replaceAll('&amp;', '&'));
assert.equal(platformCards.length, 5, 'five business-facing capabilities');
assert.ok(homeHtml.includes('>One Connected Platform</span>'), 'section identity retained');
const firstPlatformCard = platformCards[0];
assert.ok(firstPlatformCard, 'first platform card uses the image-led layout');
assert.ok(!firstPlatformCard.includes('<span>01</span>'), 'first card has no visible number');
assert.ok(firstPlatformCard.includes('Self-Ordering & Payments</h3>'), 'first card combines ordering and electronic payments');
assert.ok(/<details class="platform-card-details">\s*<summary[^>]*aria-label="About Self-Ordering & Payments"/.test(firstPlatformCard), 'native accessible description disclosure');
assert.ok(!/<details[^>]*\sopen(?:[\s=>])/.test(firstPlatformCard), 'description starts collapsed');
assert.ok(firstPlatformCard.includes('Give customers a self-service ordering channel with supported electronic payment paths.'), 'business-facing description in initial HTML');
assert.ok(firstPlatformCard.includes('width="540" height="720"'), 'portrait dimensions reserve the correct layout space');
assert.ok(firstPlatformCard.includes('AI-generated illustration'), 'image alt does not imply an actual client photograph');
assert.ok(firstPlatformCard.includes('attached payment terminal'), 'first card alt reflects revised hardware');
assert.ok(!firstPlatformCard.includes('platform-self-ordering-v3-'), 'approved human portrait replaces device-only artwork');
for (const width of [270, 540, 1080]) {
  const filename = `platform-self-ordering-human-v5-${width}.webp`;
  assert.ok(firstPlatformCard.includes(publicPath(`/assets/images/${filename}`)), `first card references ${filename}`);
  const metadata = await sharp(`dist/assets/images/${filename}`).metadata();
  assert.equal(metadata.width, width);
  assert.equal(metadata.height, width * 4 / 3, 'approved 3:4 portrait ratio');
  assert.equal(createHash('sha256').update(await readFile(`dist/assets/images/${filename}`)).digest('hex'), createHash('sha256').update(await readFile(`public/assets/images/${filename}`)).digest('hex'), 'ordering hardware derivative copied without modification');
}
const secondPlatformCard = platformCards[1];
assert.ok(secondPlatformCard?.includes('id="platform-queue-title">Order Queue & Tracking</h3>'), 'queue visibility is second');
assert.ok(!secondPlatformCard.includes('<span>02</span>'), 'second card has no visible number');
assert.ok(secondPlatformCard.includes('Help customers see which orders are being prepared and which are ready for pickup.'), 'customer-facing queue description in HTML');
assert.ok(!/<details[^>]*\sopen(?:[\s=>])/.test(secondPlatformCard), 'queue description starts collapsed');
assert.ok(secondPlatformCard.includes('width="540" height="720"'), 'queue portrait reserves layout space');
assert.ok(secondPlatformCard.includes('AI-generated illustration of a ceiling-mounted Ez Kyosk sample order display'), 'accurate illustrative alt');
assert.ok(/<summary[^>]*aria-label="About Order Queue & Tracking"/.test(secondPlatformCard), 'queue disclosure has accessible label');
for (const width of [270, 540, 1080]) {
  const filename = `platform-order-queue-ceiling-v3-${width}.webp`;
  assert.ok(secondPlatformCard.includes(publicPath(`/assets/images/${filename}`)), `queue uses base-safe ${filename}`);
  const metadata = await sharp(`dist/assets/images/${filename}`).metadata();
  assert.equal(metadata.width, width);
  assert.equal(metadata.height, width * 4 / 3, 'uncropped 3:4 queue image');
  assert.equal(createHash('sha256').update(await readFile(`dist/assets/images/${filename}`)).digest('hex'), createHash('sha256').update(await readFile(`public/assets/images/${filename}`)).digest('hex'), 'approved logo-free queue asset deployed without modification');
}
const thirdPlatformCard = platformCards[2];
assert.ok(thirdPlatformCard?.includes('id="platform-inventory-title">Inventory & Availability</h3>'), 'inventory is third');
assert.ok(!thirdPlatformCard.includes('<span>03</span>'), 'third card number removed');
assert.ok(thirdPlatformCard.includes('Keep item availability and inventory visibility aligned with daily operations.'), 'inventory description remains in HTML');
assert.ok(/<summary[^>]*aria-label="About Inventory & Availability"/.test(thirdPlatformCard), 'inventory disclosure has an accessible label');
assert.ok(!/<details[^>]*\sopen(?:[\s=>])/.test(thirdPlatformCard), 'inventory description starts collapsed');
assert.ok(thirdPlatformCard.includes('width="540" height="720"'), 'inventory portrait reserves correct layout space');
assert.ok(thirdPlatformCard.includes('AI-generated illustration of a team member checking a sample inventory spreadsheet'), 'inventory alt identifies illustrative spreadsheet content');
assert.ok(!thirdPlatformCard.includes('platform-inventory-tracking-v1-'), 'approved portrait replaces legacy stock composition');
for (const width of [270, 540, 1080]) {
  const filename = `platform-inventory-human-v2-${width}.webp`;
  assert.ok(thirdPlatformCard.includes(publicPath(`/assets/images/${filename}`)), `inventory uses base-safe ${filename}`);
  const metadata = await sharp(`dist/assets/images/${filename}`).metadata();
  assert.equal(metadata.width, width);
  assert.equal(metadata.height, width * 4 / 3, 'uncropped 3:4 inventory image');
  assert.equal(createHash('sha256').update(await readFile(`dist/assets/images/${filename}`)).digest('hex'), createHash('sha256').update(await readFile(`public/assets/images/${filename}`)).digest('hex'), 'inventory spreadsheet derivative deployed without modification');
}
const fourthPlatformCard = platformCards[3];
assert.ok(fourthPlatformCard?.includes('id="platform-reports-title">Reports & Insights</h3>'), 'reports are fourth');
assert.ok(!fourthPlatformCard.includes('<span>04</span>'), 'fourth card number removed');
assert.ok(fourthPlatformCard.includes('Configure reports around sales, products and the operational questions your business needs to answer.'), 'reporting stays configurable');
assert.ok(/<summary[^>]*aria-label="About Reports & Insights"/.test(fourthPlatformCard), 'reporting disclosure has an accessible label');
assert.ok(!/<details[^>]*\sopen(?:[\s=>])/.test(fourthPlatformCard), 'reporting description starts collapsed');
assert.ok(fourthPlatformCard.includes('width="540" height="720"'), 'analytics portrait reserves correct layout space');
assert.ok(fourthPlatformCard.includes('AI-generated illustration of a manager reviewing an illustrative analytics dashboard'), 'analytics alt identifies illustrative content');
assert.ok(!fourthPlatformCard.includes('platform-configurable-extensions-v1-'), 'approved analytics portrait replaces legacy laptop artwork');
for (const width of [270, 540, 1080]) {
  const filename = `platform-reports-weekly-v3-${width}.webp`;
  assert.ok(fourthPlatformCard.includes(publicPath(`/assets/images/${filename}`)), `analytics uses base-safe ${filename}`);
  const metadata = await sharp(`dist/assets/images/${filename}`).metadata();
  assert.equal(metadata.width, width);
  assert.equal(metadata.height, width * 4 / 3, 'uncropped 3:4 analytics image');
  assert.equal(createHash('sha256').update(await readFile(`dist/assets/images/${filename}`)).digest('hex'), createHash('sha256').update(await readFile(`public/assets/images/${filename}`)).digest('hex'), 'approved analytics dashboard derivative deployed without modification');
}
const fifthPlatformCard = platformCards[4];
assert.ok(fifthPlatformCard?.includes('id="platform-cashier-title">Cashier</h3>'), 'optional cashier is fifth');
assert.ok(!fifthPlatformCard.includes('<span>05</span>'), 'fifth card number removed');
assert.ok(fifthPlatformCard.includes('Offer an optional cashier-assisted payment route for customers who prefer to pay in cash.'), 'cash payment is explicitly optional');
assert.ok(/<summary[^>]*aria-label="About Cashier"/.test(fifthPlatformCard), 'cashier disclosure has an accessible label');
assert.ok(!/<details[^>]*\sopen(?:[\s=>])/.test(fifthPlatformCard), 'cashier description starts collapsed');
assert.ok(fifthPlatformCard.includes('width="540" height="720"'), 'cashier portrait reserves correct layout space');
assert.ok(fifthPlatformCard.includes('AI-generated illustration of a customer offering cash to a café cashier beside a staff-facing Ez Kyosk POS terminal'), 'cashier alt describes the illustrative optional-cash scene');
assert.ok(!fifthPlatformCard.includes('platform-pos-checkout-v1-'), 'approved second Cashier image replaces legacy workstation');
assert.ok(!platformCards.join('').includes('platform-payments-v1-'), 'redundant payment overview artwork is no longer imported');
for (const width of [270, 540, 1080]) {
  const filename = `platform-cashier-human-v4-${width}.webp`;
  assert.ok(fifthPlatformCard.includes(publicPath(`/assets/images/${filename}`)), `cashier uses base-safe ${filename}`);
  const metadata = await sharp(`dist/assets/images/${filename}`).metadata();
  assert.equal(metadata.width, width, `${filename}: responsive width`);
  assert.equal(metadata.height, width * 4 / 3, `${filename}: uncropped 3:4 ratio`);
  assert.equal(createHash('sha256').update(await readFile(`dist/assets/images/${filename}`)).digest('hex'), createHash('sha256').update(await readFile(`public/assets/images/${filename}`)).digest('hex'), 'cashier orientation derivative copied without modification');
}
// The approved artwork remains on frozen Home; redesigned Product uses visual placeholders.
for (const route of ['/']) {
  const html = pages.get(route);
  assert.equal((html.match(/class="payment-terminal-image"/g) || []).length, 1, `${route}: one terminal image`);
  assert.ok(!html.includes('class="mini-kiosk"'), `${route}: terminal CSS placeholder replaced`);
  assert.ok(html.includes('Terminal integration</h3>'), `${route}: payment heading retained`);
  assert.ok(html.includes('Connect a secure payment terminal to the kiosk checkout flow for supported card and in-store payment requirements.'), `${route}: payment description retained`);
  assert.ok(html.includes('Discuss terminal requirements'), `${route}: payment link retained`);
  assert.ok(html.includes('Illustrative standalone card payment terminal'), `${route}: illustrative alt`);
  assert.equal((html.match(/class="payment-online-image"/g) || []).length, 1, `${route}: second payment image integrated`);
  assert.ok(!html.includes('class="phone"'), `${route}: online payment CSS placeholder replaced`);
  assert.ok(html.includes('QR and e-wallet checkout</h3>'), `${route}: second payment heading retained`);
  assert.ok(html.includes('Let customers use supported QR, GCash, Maya, card, and e-wallet payment paths from a mobile device.'), `${route}: second payment description retained`);
  assert.ok(html.includes('Discuss online payments'), `${route}: second payment link retained`);
  const onlineTag = html.match(/<img class="payment-online-image"[^>]+>/)?.[0];
  assert.ok(onlineTag?.includes('Illustrative hand holding an AltPayNet QR payment phone'), `${route}: accurate revised image alt`);
  assert.ok(onlineTag.includes('width="1371" height="1148"'), `${route}: original dimensions retained`);
  const onlineSource = onlineTag.match(/src="([^"]+)"/)?.[1];
  assert.equal(onlineSource, publicPath('/assets/images/payment-online-v4-1371.webp'), `${route}: approved versioned online image`);
  const sourceBytes = await readFile('assets/Hand Holding AltPayNet Payment Phone and Cards.png');
  const deployedBytes = await readFile(locationFor(outputPath(decodeURIComponent(onlineSource))));
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  assert.equal(hash(sourceBytes), '6e5c2d1de4e3d0eef00417515d4fa18234a23e68ccd713793d836c01e528124d', 'exact owner-approved source PNG unchanged');
  assert.equal(hash(deployedBytes), hash(await readFile('public/assets/images/payment-online-v4-1371.webp')), `${route}: deployed derivative matches approved local file`);
  const onlineMetadata = await sharp(deployedBytes).metadata();
  assert.equal(onlineMetadata.width,1371);
  assert.equal(onlineMetadata.height,1148);
  assert.equal(onlineMetadata.hasAlpha,true);
  const {data: onlinePixels,info: onlineInfo}=await sharp(deployedBytes).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(onlinePixels[3],0,'online background is genuinely transparent');
  let wristPixels=0,transparentPixels=0;
  for(let i=3;i<onlinePixels.length;i+=onlineInfo.channels) if(onlinePixels[i]===0) transparentPixels++;
  for(let x=0;x<onlineInfo.width;x++) if(onlinePixels[((onlineInfo.height-1)*onlineInfo.width+x)*onlineInfo.channels+3]>250) wristPixels++;
  assert.ok(transparentPixels>onlineInfo.width*onlineInfo.height*.1,'transparent surroundings retained');
  assert.ok(wristPixels>onlineInfo.width*.1,'wrist reaches bottom canvas edge without a transparent gap');
  for (const width of [360, 720, 1080]) {
    assert.ok(html.includes(publicPath(`/assets/images/payment-terminal-v2-${width}.webp`)), `${route}: base-safe terminal source ${width}`);
  }
}
for (const width of [360, 720, 1080]) {
  const file = `dist/assets/images/payment-terminal-v2-${width}.webp`;
  const metadata = await sharp(file).metadata();
  assert.equal(metadata.width, width);
  assert.equal(metadata.height, width * 4 / 3);
  assert.equal(metadata.hasAlpha, true, `${file}: alpha channel`);
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let transparent = 0, solid = 0;
  for (let i = 3; i < data.length; i += info.channels) {
    if (data[i] === 0) transparent++;
    // Generated cutout interiors use alpha 252-254; preserve rather than repaint them.
    if (data[i] >= 250) solid++;
  }
  assert.ok(transparent > info.width * info.height * .1, `${file}: genuinely transparent surrounding pixels`);
  assert.ok(solid > info.width * info.height * .3, `${file}: near-opaque device detail retained`);
  assert.equal(data[3], 0, `${file}: no baked background at top-left`);
  assert.equal(data[info.width * info.channels - 1], 0, `${file}: no baked background at top-right`);
}
const industrySection = homeHtml.match(/<section class="industries-section[\s\S]*?<\/section>/)?.[0];
assert.ok(industrySection?.includes('Designed to adapt'), 'industry section identity retained');
const industryCards = [...industrySection.matchAll(/<a class="industry-card"[\s\S]*?<\/a>/g)].map(match => match[0].replaceAll('&amp;', '&'));
assert.equal(industryCards.length, 4, 'four single-link industry cards');
const industryTitles = ['Hospitality & food', 'Retail & shops', 'Wellness & beauty', 'Services & B2B'];
const industryIds = ['hospitality', 'retail', 'wellness', 'services'];
const industryBodies = [
  'Cafés, bakeries, restaurants, and quick-service teams can create a clearer ordering path.',
  'Bring product discovery, selection, payment, and stock visibility into one guided touchpoint.',
  'Present services and add-ons with a simple path from selection to checkout.',
  'Configure a customer-facing flow around the products, services, and approvals your operation needs.',
];
industryCards.forEach((card, index) => {
  assert.ok(card.includes(`id="industry-${industryIds[index]}-title">${industryTitles[index]}</h3>`), 'approved industry order/title');
  assert.ok(card.includes(industryBodies[index]), 'approved industry description retained');
  assert.ok(card.includes(`href="${publicPath('/contact/')}"`), 'industry inquiry destination');
  assert.ok(!/<details|<button|>0[1-4]</.test(card), 'industry links have no accordion/buttons/numbers');
  assert.equal((card.match(/class="industry-card-badge"/g) || []).length, 1, 'one decorative category badge');
  assert.ok(card.includes('>Discuss this use case <span'), 'clear industry inquiry label');
});
assert.ok(!industrySection.includes('industry-symbol'), 'large geometric placeholders removed');
assert.equal((industrySection.match(/class="industry-image"/g) || []).length, 4, 'all four approved photographs integrated');
assert.equal((industrySection.match(/data-image-status="pending"/g) || []).length, 0, 'no pending industry photographs');
assert.ok(!industrySection.includes('Image to follow'), 'completed section has no reserved-image labels');
assert.ok(industryCards[0].includes('AI-generated illustration of a customer using an Ez Kyosk kiosk beside a café counter'), 'illustrative hospitality alt');
assert.ok(industryCards[0].includes('width="640" height="480"'), 'landscape dimensions reserve layout space');
assert.ok(!industrySection.includes('industry-hospitality-v1-'), 'superseded first preview not imported');
assert.ok(industryCards[1].includes('AI-generated illustration of a shopper and shop associate'), 'illustrative retail alt');
assert.ok(industryCards[1].includes('width="640" height="480"'), 'retail reserves landscape dimensions');
assert.ok(!/industry-retail-v[12]-/.test(industrySection), 'only current owner-approved Retail v3 imported');
assert.ok(industryCards[1].includes('beside an unbranded staff-facing POS'), 'approved Retail branding removal reflected in alt');
assert.ok(!industryCards[1].includes('with an Ez Kyosk logo'), 'Retail alt no longer claims removed branding');
assert.ok(industryCards[2].includes('AI-generated illustration of a salon client and adviser'), 'illustrative wellness alt');
assert.ok(industryCards[2].includes('beside an unbranded staff-facing POS'), 'Wellness alt reflects approved logo removal');
assert.ok(!industryCards[2].includes('with an Ez Kyosk logo'), 'Wellness alt does not claim removed branding');
assert.ok(industryCards[2].includes('width="640" height="480"'), 'wellness reserves landscape dimensions');
assert.ok(industryCards[3].includes('AI-generated illustration of a service adviser holding a portrait tablet with an unbranded four-service interface including Custom Setup'), 'illustrative services alt reflects approved branding removal and fourth service');
assert.ok(industryCards[3].includes('width="640" height="480"'), 'services reserves landscape photo dimensions');
assert.ok(!/industry-services-v[1-6]-/.test(industrySection), 'only current Services v7 imported');
for (const [index, stem] of ['industry-hospitality-v3', 'industry-retail-v3', 'industry-wellness-v2', 'industry-services-v7'].entries()) {
  for (const width of [320, 640, 1280]) {
    const filename = `${stem}-${width}.webp`;
    assert.ok(industryCards[index].includes(publicPath(`/assets/images/${filename}`)), 'approved responsive industry source');
    const metadata = await sharp(`dist/assets/images/${filename}`).metadata();
    assert.equal(metadata.width, width);
    assert.equal(metadata.height, width * 3 / 4);
    assert.equal(createHash('sha256').update(await readFile(`dist/assets/images/${filename}`)).digest('hex'),
      createHash('sha256').update(await readFile(`public/assets/images/${filename}`)).digest('hex'), 'approved photograph bytes unchanged');
  }
}
const customerSection = homeHtml.match(/<section class="how-section[\s\S]*?<\/section>/)?.[0];
assert.ok(customerSection?.includes('Six simple steps.'), 'Home describes six customer stages');
assert.ok(customerSection.includes('<ol class="customer-journey-grid" role="list">'), 'ordered customer journey');
const journeyTitles = ['Start & Select', 'Review & Edit Order', 'Choose How to Pay', 'Scan Your Tracking QR', 'Track Your Queue Status', 'Collect Your Order'];
const journeyCards = [...customerSection.matchAll(/<li class="customer-journey-card"[\s\S]*?<\/li>/g)].map(match => match[0].replaceAll('&amp;', '&'));
assert.equal(journeyCards.length, 6, 'all six owner-approved customer stages');
journeyCards.forEach((card, index) => {
  assert.ok(card.includes(`<h3>${journeyTitles[index]}</h3>`), 'approved journey order/title');
  assert.ok(!/<details|<button|<a /.test(card), 'steps are readable, not false interactive controls');
});
const journeyExpectedImages = Number(process.env.JOURNEY_EXPECTED_IMAGES || 6);
assert.equal(Object.keys(journeyImages).length, journeyExpectedImages, 'authorized journey asset count');
assert.equal((customerSection.match(/class="customer-journey-image"/g) || []).length, journeyExpectedImages, 'all completed journey images integrated');
assert.equal((customerSection.match(/data-journey-image="pending"/g) || []).length, 6 - journeyExpectedImages, 'no unexpected reserved images');
assert.ok(journeyCards[0].includes('AI-generated illustration of a Filipina customer with a dark ponytail'), 'first journey image has illustrative alt');
assert.ok(journeyCards[0].includes('width="640" height="480"'), 'journey photo reserves landscape space');
assert.ok(!customerSection.includes(`href="${publicPath('/how-it-works/')}"`), 'obsolete detailed guide link removed');
for (const [id, { stem, alt }] of Object.entries(journeyImages)) {
  const card = journeyCards.find(card => card.includes(`id="journey-${id}"`));
  assert.ok(card?.includes(alt) && alt.startsWith('AI-generated illustration'), 'descriptive illustrative alt');
  assert.ok(card.includes('width="640" height="480"'), 'reserved landscape image dimensions');
  for (const width of [320, 640, 1280]) {
    const filename = `${stem}-${width}.webp`;
    assert.ok(card.includes(publicPath(`/assets/images/${filename}`)), 'responsive journey source');
    const metadata = await sharp(`dist/assets/images/${filename}`).metadata();
    assert.equal(metadata.width, width);
    assert.equal(metadata.height, width * 3 / 4);
    assert.equal(createHash('sha256').update(await readFile(`dist/assets/images/${filename}`)).digest('hex'),
      createHash('sha256').update(await readFile(`public/assets/images/${filename}`)).digest('hex'), 'journey artwork bytes preserved');
  }
}
const notFound = await readFile('dist/404.html', 'utf8');
assert.ok(notFound.includes('name="robots" content="noindex, nofollow"'), '404 stays noindex even when search launch is enabled');
for (const [path,section] of [['features','products'],['how-it-works','how-it-works'],['solutions','industries']]) {
  const html=pages.get('/'+path+'/');
  assert.ok(html.includes('data-legacy-section="'+section+'"'),'legacy fallback destination');
  assert.ok(!/product-section-nav|product-page|journey-map|solution-orbit|about-story/.test(html),'old content removed');
  assert.equal((html.match(/<img\b/g)||[]).length,2,'legacy pages retain branding only');
}
const navLabels=['Home','Products','How It Works','Industries','Plans &amp; Pricing','About Us','Articles'];
for(const [pageUrl,html] of pages){
  if(pageUrl==='/yourai/'){
    assert.ok(!html.includes('main-navigation')&&!html.includes('theme-toggle'),'YourAI has isolated logo-only chrome');
    continue;
  }
  const nav=html.match(/<nav id="main-navigation"[\s\S]*?<\/nav>/)?.[0];
  for(const label of navLabels) assert.ok(nav?.includes('>'+label+'</a>'),'all seven original labels');
  assert.equal((nav.match(/data-section=/g)||[]).length,4,'Home and three section links retained');
  assert.ok(!nav.includes('>Meet YourAI</a>'),'YourAI has no header tab');
  assert.ok(!/href="[^"]*\/(?:features|how-it-works|solutions)\//.test(html.split('</head>')[1]),'no retired internal navigation destinations');
  assert.ok(!/[\u2014]/.test(html),'no em dashes');
}
assert.equal((pages.get('/offers/').match(/data-offer-plan=/g)||[]).length,3);
for(const amount of ['PHP 0','PHP 1,990/month','PHP 3,990/month','PHP 89,000','PHP 9,900','PHP 14,900']) assert.ok(pages.get('/offers/').includes(amount),'approved offer amount: '+amount);
assert.ok(pages.get('/offers/').includes('YourAI conversational ordering is an optional future upgrade.') && pages.get('/offers/').includes('Pricing and availability are not yet finalized.'),'original YourAI teaser copy retained');
assert.ok(!pages.get('/offers/').includes('offer-visual') && !pages.get('/offers/').includes('Visual placeholder'),'no empty pricing visuals');
assert.ok(!pages.get('/offers/').includes('Pricing shown is proposed'),'later commercial approval reflected');
const yourAiSection=pages.get('/offers/').match(/<section class="offers-section offer-upgrade[\s\S]*?<\/section>/)?.[0];
assert.equal((yourAiSection?.match(/<img\b/g)||[]).length,1,'one supplied YourAI visual');
assert.ok(yourAiSection.includes('Illustration of a kiosk displaying a virtual receptionist for the planned YourAI upgrade'),'original supplied image and descriptive alt retained');
assert.ok(yourAiSection.includes(`href="${publicPath('/yourai/')}"`) && yourAiSection.includes('>Explore YourAI</a>'),'pricing teaser opens separate YourAI page');
assert.ok(!yourAiSection.includes('>Ask about YourAI</a>'),'old direct inquiry CTA replaced only in YourAI teaser');
assert.ok(yourAiSection.includes('loading="lazy"')&&yourAiSection.includes('decoding="async"'),'non-blocking YourAI image');
assert.ok(!/<button|<form|<audio|<video|<iframe/.test(yourAiSection),'YourAI illustration does not activate voice/payment features');
assert.equal(createHash('sha256').update(await readFile('assets/Interactive Virtual Receptionist Kiosk.png')).digest('hex'),'80d034c724509dca94730d9dc7b437c1cd888ee277b39d2694d1195d2acf536e','supplied YourAI source unchanged');
const yourAiVariants=(await readdir('dist/_astro')).filter(file=>file.startsWith('Interactive Virtual Receptionist Kiosk.')&&file.endsWith('.webp'));
assert.equal(yourAiVariants.length,5,'four responsive YourAI sizes plus 480px fallback');
for(const file of yourAiVariants){
 const meta=await sharp(`dist/_astro/${file}`).metadata();
 assert.ok([240,360,480,540,720].includes(meta.width));
 assert.equal(meta.height,meta.width*1.5);assert.equal(meta.hasAlpha,true);
}
assert.equal((pages.get('/articles/').match(/data-article-placeholder/g)||[]).length,3,'original reserved article layout restored');
assert.ok(!pages.get('/about-us/').includes('data-legacy-section') && pages.get('/about-us/').includes('Ez Kyosk PH'),'About Us is a real page, not a Home redirect');
assert.ok(pages.get('/about/').includes(publicPath('/about-us/')) && !pages.get('/about/').includes('data-legacy-section'),'old About route links to new page without Home redirect');
assert.ok(homeHtml.includes(`href="${publicPath('/about-us/')}"`),'Home About has dedicated page button');
assert.ok(!/<time\b|Read more/.test(pages.get('/articles/')),'no fabricated articles');
assert.ok(!/features\/|how-it-works\/|solutions\/|about\//.test(sitemap),'legacy pages omitted from sitemap');
for(const target of ['home','products','industries','how-it-works','about-us']) assert.ok(homeHtml.includes('id="'+target+'"'),'Home target');
assert.ok(homeHtml.indexOf('class="faq-section')<homeHtml.indexOf('id="about-us"') && homeHtml.indexOf('id="about-us"')<homeHtml.indexOf('class="final-cta"'),'About follows FAQ and precedes final CTA');
const faqSection = homeHtml.match(/<section class="faq-section[\s\S]*?<\/section>/)?.[0];
assert.ok(faqSection, 'Home FAQ remains present');
assert.equal(faqs.length, 10, 'ten owner-approved FAQ entries');
assert.equal((faqSection.match(/<details[ >]/g) || []).length, 10, 'ten native FAQ disclosures');
const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
for (const [question, answer] of faqs) {
  assert.ok(faqSection.includes(escapeHtml(question)), `FAQ question in static HTML: ${question}`);
  assert.ok(faqSection.includes(escapeHtml(answer)), `FAQ answer in static HTML: ${question}`);
  assert.ok(!/[\u2014]/.test(question + answer), 'no em dashes in FAQ');
}
assert.ok(faqSection.includes('Scanning is optional'), 'tracking QR is optional');
assert.ok(faqSection.includes('both after payment'), 'cash tracking follows payment');
assert.ok(faqSection.includes('not included automatically in every package'), 'automated inventory is quotation-dependent');
assert.ok(!faqSection.includes('Browse → Select → Adjust → Review → Confirm'), 'FAQ no longer stops at ordering microsteps');
assert.ok([...notFound.matchAll(/\bez\s+kyosk\b/gi)].every(match => match[0] === 'Ez Kyosk'), '404: canonical brand spelling');
const prototype = pages.get('/yourai/');
assert.ok(prototype.includes('working prototype, ready for client presentations'),'honest receptionist availability');
assert.ok(!/data-yourai-ordering|data-order-summary|Confirm order|conversational ordering/i.test(prototype),'ordering illustration removed only from YourAI');
assert.ok(prototype.includes('Imagine your own.')&&prototype.includes('not an instant avatar editor'),'quotation-based avatar customization');
assert.ok(prototype.includes('Request a Quotation')&&prototype.includes('Request a Demonstration'),'quotation-first inquiry actions');
assert.ok(prototype.includes('data-ya-view="portrait"')&&prototype.includes('data-ya-view="landscape"'),'both actual interface views present');
assert.equal((prototype.match(/data-placeholder=/g)||[]).length,1,'only staff screenshot remains a visual placeholder');
assert.ok(prototype.includes('noindex, nofollow'), 'YourAI is not indexable');
assert.ok(!/<form\b|<audio\b|<video\b|<iframe\b/.test(prototype), 'no capture, account or external embed');
assert.ok(!/vercel\.app|barangay|Year-End Party/.test(prototype), 'no retired or external demo marketing');
const contact=pages.get('/contact/');
const inquiry=inquiryConfiguration(process.env);
if(inquiry.showForm){
  assert.equal((contact.match(/<form\b/g)||[]).length,1,'single inquiry form');
  for(const name of ['name','email','business','phone','business_type','message','_gotcha'])assert.ok(contact.includes(`name="${name}"`),'field '+name);
  assert.ok(contact.includes(`data-live="${inquiry.live}"`),'explicit form mode');
  assert.ok(contact.includes('data-inquiry-submit')&&contact.includes('disabled'),'submit starts disabled for no-JS');
  assert.ok(contact.includes(publicPath('/privacy/')),'base-safe form Privacy link');
  assert.ok(contact.includes('mailto:info@ezkyosk.com'),'direct email fallback');
  assert.ok(pages.get('/privacy/').includes('data-inquiry-privacy'),'form processing notice');
  assert.ok(!contact.includes('src="https://challenges.cloudflare.com'),'no unconditional third-party script');
  if(!inquiry.live){assert.ok(!contact.includes('data-endpoint="https://'),'review has no submission URL');assert.ok(contact.includes('Local review: online sending is disabled'),'honest local mode');}
}else{
  assert.ok(!/<form\b|<input\b|<textarea\b/.test(contact),'inactive production keeps direct email, not a disabled form');
  assert.ok(contact.includes('mailto:info@ezkyosk.com')&&contact.includes('Review your message and send it there'),'honest direct email inquiry path');
  assert.ok(!contact.includes('Local review:')&&!pages.get('/privacy/').includes('Local-review draft:'),'no local draft on default public build');
  if(inquiry.privacyApproved){
    assert.ok(pages.get('/privacy/').includes('data-inquiry-privacy'),'rollback preserves online processing notice');
    assert.ok(pages.get('/privacy/').includes('earlier online inquiries'),'rollback describes earlier processing');
  }
}
for(const html of pages.values())assert.ok(!/Local prototype review|Design review only|This local-review form|prototype-review-notice/.test(html),'no website review notices');
assert.ok(pages.get('/privacy/').includes('six months after the last exchange')&&pages.get('/privacy/').includes('within twelve months'),'approved inquiry retention');
console.log('Passed: approved public design, direct email, routes, metadata/search gates and protected website assets.');
