import test from 'node:test';
import assert from 'node:assert/strict';
import {searchIndexingEnabled, pageIsIndexable, indexableRoutes} from '../src/lib/searchPolicy.mjs';
import {normalizeBuildPaths} from './build-path-preservation.mjs';

test('canonical domain never substitutes for explicit launch permission', () => {
  for (const flag of [undefined, '', 'false', 'TRUE', '1', ' true ']) {
    assert.equal(searchIndexingEnabled('https://www.ezkyosk.com', flag), false);
  }
  assert.equal(searchIndexingEnabled(undefined, 'true'), false);
  assert.equal(searchIndexingEnabled('', 'true'), false);
  assert.equal(searchIndexingEnabled('https://www.ezkyosk.com', 'true'), true);
});

test('only real approved pages are eligible at either hosting base', () => {
  assert.deepEqual(indexableRoutes, ['/', '/offers/', '/contact/', '/privacy/']);
  for (const base of ['/', '/Ez-Kyosk-SEO/']) {
    const prefix=base.replace(/\/$/,'');
    for (const route of indexableRoutes) assert.equal(pageIsIndexable(prefix+route,base),true);
    for (const route of ['/articles/','/404.html','/features/','/about/','/solutions/','/how-it-works/','/unapproved-new-page/']) {
      assert.equal(pageIsIndexable(prefix+route,base),false,route);
    }
  }
});

test('golden normalization changes URL metadata, not image attributes or data', () => {
  const source='<body data-home-url="/"><a href="/contact/">Contact</a><a href="https://outside.test/">Outside</a><img src="/_astro/ez-kyosk-lockup.Ij4j79M7_root.webp" alt="Ez Kyosk" width="600"><img src="/assets/x.webp" srcset="/assets/x.webp 270w, /assets/y.webp 540w" alt="Keep me"></body>';
  const result=normalizeBuildPaths(source);
  assert.ok(result.html.includes('href="/Ez-Kyosk-SEO/contact/"'));
  assert.ok(result.html.includes('href="https://outside.test/"'));
  assert.ok(result.html.includes('alt="Keep me"'));
  assert.ok(result.html.includes('/Ez-Kyosk-SEO/assets/y.webp 540w'));
  assert.equal(result.currentAssetPaths.get('dist/_astro/ez-kyosk-lockup.Ij4j79M7_1WDUBI.webp'),'dist/_astro/ez-kyosk-lockup.Ij4j79M7_root.webp');
  assert.throws(()=>normalizeBuildPaths(source.replace('data-home-url="/"','data-home-url="/prefix/"')));
});
