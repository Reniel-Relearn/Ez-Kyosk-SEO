import { sitePath } from '../lib/sitePath';
import { searchIndexingEnabled } from '../lib/searchPolicy.mjs';

export function GET({site}) {
  const enabled = searchIndexingEnabled(site, import.meta.env.PUBLIC_SEARCH_INDEXING_ENABLED);
  return new Response(enabled ? `User-agent: *\nAllow: /\nSitemap: ${new URL(sitePath('/sitemap.xml'),site)}\n` : 'User-agent: *\nDisallow: /\n', {headers:{'Content-Type':'text/plain'}});
}
