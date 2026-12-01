import { sitePath } from '../lib/sitePath';
import { indexableRoutes, searchIndexingEnabled } from '../lib/searchPolicy.mjs';

export function GET({site}) {
  const enabled = searchIndexingEnabled(site, import.meta.env.PUBLIC_SEARCH_INDEXING_ENABLED);
  const urls = enabled ? indexableRoutes.map(path => `<url><loc>${new URL(sitePath(path),site)}</loc></url>`).join('') : '';
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {headers:{'Content-Type':'application/xml'}});
}
