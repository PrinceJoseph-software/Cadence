import type { MetadataRoute } from 'next';
import { LOCALES, languageAlternates, localePath, siteUrl } from '@/lib/site';

const LAST_MODIFIED = new Date('2026-11-29');

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  const abs = (alts: Record<string, string>) =>
    Object.fromEntries(Object.entries(alts).map(([k, v]) => [k, origin + v]));
  const localized = (['/', '/workbench'] as const).flatMap((path) =>
    LOCALES.map((lang) => ({
      url: origin + localePath(lang, path),
      lastModified: LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: path === '/' ? 1 : 0.8,
      alternates: { languages: abs(languageAlternates(path)) },
    }))
  );
  return [
    ...localized,
    { url: `${origin}/privacy`, lastModified: LAST_MODIFIED, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
