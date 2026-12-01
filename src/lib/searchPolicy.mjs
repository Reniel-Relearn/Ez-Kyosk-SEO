// Explicit launch permission; a canonical domain by itself never enables crawling.
export const indexableRoutes = Object.freeze(['/', '/offers/', '/contact/', '/privacy/']);

export function searchIndexingEnabled(site, flag) {
  return Boolean(site) && flag === 'true';
}

export function pageIsIndexable(pathname, base = '/') {
  const prefix = base.replace(/\/$/, '');
  return indexableRoutes.some(route => pathname === prefix + route);
}
