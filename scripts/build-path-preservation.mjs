import assert from 'node:assert/strict';

// Compare root/subpath builds against the SAME original golden fixture.
// Normalize URL metadata only; read current emitted bytes under their real names.
const goldenBase = '/Ez-Kyosk-SEO';
const goldenBrandFile = 'ez-kyosk-lockup.Ij4j79M7_1WDUBI.webp';

export function normalizeBuildPaths(html) {
  const homeUrl = html.match(/data-home-url="([^"]+)"/)?.[1];
  assert.ok(homeUrl?.startsWith('/') && !homeUrl.startsWith('//'), 'known internal Home base');
  const base = homeUrl.replace(/\/$/, '');
  const normalizeUrl = value => {
    if (!value.startsWith('/') || value.startsWith('//')) return value;
    if (base) assert.ok(value === base || value.startsWith(base + '/'), 'internal URL respects actual build base');
    return goldenBase + (value.slice(base.length) || '/');
  };
  let normalized = html.replace(/\b(src|href|data-home-url)="([^"]*)"/g, (_, key, value) => `${key}="${normalizeUrl(value)}"`);
  normalized = normalized.replace(/\bsrcset="([^"]*)"/g, (_, value) => `srcset="${value.split(', ').map(entry => {
    const [url, descriptor] = entry.split(' ');
    return normalizeUrl(url) + (descriptor ? ' ' + descriptor : '');
  }).join(', ')}"`);

  const brand = html.match(/<img[^>]+src="([^"]*\/_astro\/(ez-kyosk-lockup\.[^"/]+\.webp))"/) ;
  assert.ok(brand, 'original shared brand image is emitted');
  const actualBrandFile = brand[2];
  normalized = normalized.replaceAll('/_astro/' + actualBrandFile, '/_astro/' + goldenBrandFile);
  const currentAssetPaths = new Map([
    ['dist/_astro/' + goldenBrandFile, 'dist/_astro/' + actualBrandFile],
  ]);
  return {html: normalized, currentAssetPaths};
}
