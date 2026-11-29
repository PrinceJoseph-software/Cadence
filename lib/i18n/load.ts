import type { LanguageCode } from '@/lib/behavior-engine/types';
import type { LocaleBundle } from './bundle';

/**
 * One import() per language, so the bundler emits a separate chunk for each and the browser fetches
 * a language only when the visitor switches to it.
 */
const LOADERS: Record<LanguageCode, () => Promise<{ default: unknown }>> = {
  en: () => import('./generated/en.json'),
  es: () => import('./generated/es.json'),
  fr: () => import('./generated/fr.json'),
  de: () => import('./generated/de.json'),
  pt: () => import('./generated/pt.json'),
  it: () => import('./generated/it.json'),
  ja: () => import('./generated/ja.json'),
  zh: () => import('./generated/zh.json'),
  ko: () => import('./generated/ko.json'),
  ar: () => import('./generated/ar.json'),
};

export async function loadLocaleBundle(language: LanguageCode): Promise<LocaleBundle> {
  const mod = await LOADERS[language]();
  return mod.default as LocaleBundle;
}
