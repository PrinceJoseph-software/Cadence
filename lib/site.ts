import type { LanguageCode } from '@/lib/behavior-engine/types';

/** Every UI language, in the order shown to users. English is served at `/`, the rest at `/<code>`. */
export const LOCALES: LanguageCode[] = ['en', 'es', 'fr', 'de', 'pt', 'it', 'ja', 'zh', 'ko', 'ar'];
export const DEFAULT_LOCALE: LanguageCode = 'en';

/** BCP 47 tags for hreflang and `inLanguage` (Chinese is Simplified). */
export const HREFLANG: Record<LanguageCode, string> = {
  en: 'en', es: 'es', fr: 'fr', de: 'de', pt: 'pt', it: 'it', ja: 'ja', zh: 'zh-Hans', ko: 'ko', ar: 'ar',
};

/** Open Graph locale codes. */
export const OG_LOCALE: Record<LanguageCode, string> = {
  en: 'en_US', es: 'es_ES', fr: 'fr_FR', de: 'de_DE', pt: 'pt_BR', it: 'it_IT', ja: 'ja_JP', zh: 'zh_CN', ko: 'ko_KR', ar: 'ar_AR',
};

export const REPO_URL = 'https://github.com/PrinceJoseph-software/Cadence';

export function isLocale(value: unknown): value is LanguageCode {
  return typeof value === 'string' && (LOCALES as string[]).includes(value);
}

/** The public path of `path` (e.g. "/workbench") in a language. */
export function localePath(lang: LanguageCode, path = '/'): string {
  const clean = path === '/' ? '' : path;
  return lang === DEFAULT_LOCALE ? clean || '/' : `/${lang}${clean}`;
}

/** Splits a public path into its language and the language-free remainder. */
export function splitLocale(pathname: string): { lang: LanguageCode; rest: string } {
  const first = pathname.split('/')[1];
  if (isLocale(first) && first !== DEFAULT_LOCALE) {
    return { lang: first, rest: pathname.slice(first.length + 1) || '/' };
  }
  return { lang: DEFAULT_LOCALE, rest: pathname || '/' };
}

/**
 * Canonical origin for absolute URLs (sitemap, canonical links, Open Graph). Set
 * NEXT_PUBLIC_SITE_URL in production; Vercel's production domain is used when it is not set.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:3000';
}

/** hreflang alternates for a language-free path, with English as x-default. */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(LOCALES.map((l) => [HREFLANG[l], localePath(l, path)])),
    'x-default': localePath(DEFAULT_LOCALE, path),
  };
}
