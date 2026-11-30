import { sitemapXml } from '@/lib/sitemap';

// Built once per deployment.
export const dynamic = 'force-static';

export function GET() {
  return new Response(sitemapXml(), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
