import type { UIStrings } from './i18n';
import type { LocalizedRulesMap, PlainI18nEntry } from './i18n-engine-extra';
import type { RuleVariantStrings } from './i18n-rule-variants';
import type { LanguageCode } from './types';
import englishEngineLocale from '@/lib/i18n/generated/engine-en.json';

/** Everything language-specific the engine needs to word its output in one language. */
export interface EngineLocale {
  labels: Pick<UIStrings, 'archetypes' | 'actions' | 'goals'>;
  /** advice wording; null for English, whose wording is built into the engine */
  rules: LocalizedRulesMap | null;
  variants: RuleVariantStrings | null;
  plain: PlainI18nEntry;
}

/**
 * Engine wording is registered per language instead of imported for all languages at once, so the
 * browser only downloads the language on screen. English is always available. The server and the
 * tests register every language (`engine-locales-all.ts`); the browser registers the language it
 * loaded (LanguageProvider).
 */
const registry: Partial<Record<LanguageCode, EngineLocale>> = {
  en: englishEngineLocale as unknown as EngineLocale,
};

export function registerEngineLocale(language: LanguageCode, locale: EngineLocale): void {
  registry[language] = locale;
}

export function hasEngineLocale(language: LanguageCode): boolean {
  return registry[language] !== undefined;
}

/** The wording for a language, falling back to English if that language has not been loaded. */
export function getEngineLocale(language: LanguageCode): EngineLocale {
  return registry[language] ?? registry.en!;
}
