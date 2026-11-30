import { LOCALES, languageAlternates, localePath, siteUrl } from '@/lib/site';

export interface SitemapEntry {
  url: string;
  lastModified: string;
  changeFrequency: 'monthly' | 'yearly';
  priority: number;
  /** hreflang → absolute URL */
  alternates?: Record<string, string>;
}

// Generated once per build, so lastmod is the date of the deployment.
const BUILT_AT = new Date().toISOString().slice(0, 10);

export function sitemapEntries(): SitemapEntry[] {
  const origin = siteUrl();
  const abs = (alts: Record<string, string>) =>
    Object.fromEntries(Object.entries(alts).map(([k, v]) => [k, origin + v]));
  const localized = (['/', '/workbench'] as const).flatMap((path) =>
    LOCALES.map((lang) => ({
      url: origin + localePath(lang, path),
      lastModified: BUILT_AT,
      changeFrequency: 'monthly' as const,
      priority: path === '/' ? 1 : 0.8,
      alternates: abs(languageAlternates(path)),
    }))
  );
  return [
    ...localized,
    { url: `${origin}/privacy`, lastModified: BUILT_AT, changeFrequency: 'yearly', priority: 0.3 },
  ];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The sitemap as XML (sitemaps.org protocol with hreflang alternates), for search engines. */
export function sitemapXml(): string {
  const urls = sitemapEntries()
    .map((e) => {
      const alts = Object.entries(e.alternates ?? {})
        .map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${esc(lang)}" href="${esc(href)}"/>`)
        .join('\n');
      return [
        '  <url>',
        `    <loc>${esc(e.url)}</loc>`,
        ...(alts ? [alts] : []),
        `    <lastmod>${e.lastModified}</lastmod>`,
        `    <changefreq>${e.changeFrequency}</changefreq>`,
        `    <priority>${e.priority.toFixed(1)}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

