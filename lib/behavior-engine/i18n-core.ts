import type { LanguageCode } from './types';

/**
 * Language list and validation, without any translated text, so code that only needs to check a
 * language code (engine, validation, API) does not pull every translation into the browser bundle.
 */
export const LANGUAGE_STORAGE_KEY = 'cadence.language';

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  nativeName: string;
  englishName: string;
}> = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'fr', nativeName: 'Français', englishName: 'French' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic' },
];

const VALID_LANGUAGE_CODES = new Set<LanguageCode>(LANGUAGE_OPTIONS.map((o) => o.code));

export function isValidLanguageCode(val: unknown): val is LanguageCode {
  return typeof val === 'string' && VALID_LANGUAGE_CODES.has(val as LanguageCode);
}
