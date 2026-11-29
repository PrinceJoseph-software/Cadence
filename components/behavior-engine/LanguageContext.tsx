'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { HREFLANG, localePath, splitLocale } from '@/lib/site';
import {
  LANGUAGE_STORAGE_KEY,
  UI_TRANSLATIONS,
  isValidLanguageCode,
  type UIStrings,
} from '@/lib/behavior-engine/i18n';
import {
  FULL_LOCALE_PACK,
  type FullLocalePack,
} from '@/lib/behavior-engine/i18n-ui-full';
import type { LanguageCode } from '@/lib/behavior-engine/types';

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (next: LanguageCode) => void;
  t: UIStrings;
  full: FullLocalePack;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): LanguageCode | null {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isValidLanguageCode(raw) ? raw : null;
  } catch {
    return null;
  }
}

/**
 * The page's language comes from its URL (`/`, `/es`, `/ja/workbench`…), so search engines and shared
 * links get the right language from the server. Switching language swaps the URL in place without a
 * reload (the conversation on screen is kept) and remembers the choice for the next visit.
 */
export function LanguageProvider({
  children,
  routeLanguage = 'en',
}: {
  children: React.ReactNode;
  routeLanguage?: LanguageCode;
}) {
  const [language, setLanguageState] = useState<LanguageCode>(routeLanguage);

  const setLanguage = useCallback((next: LanguageCode) => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // ignore storage write failures
    }
    setLanguageState(next);
    const { rest } = splitLocale(window.location.pathname);
    const target = localePath(next, rest) + window.location.search + window.location.hash;
    window.history.replaceState(window.history.state, '', target);
  }, []);

  // A visitor who chose a language before lands on `/`: honour that choice. (Visitors without a
  // stored choice, including search crawlers, get the language of the URL.)
  useEffect(() => {
    if (routeLanguage !== 'en') return;
    const stored = readStoredLanguage();
    if (!stored || stored === 'en') return;
    const id = window.setTimeout(() => setLanguage(stored), 0);
    return () => window.clearTimeout(id);
  }, [routeLanguage, setLanguage]);

  // Keep <html lang> and <html dir> in sync so screen readers use the right voice and
  // the whole document (including portals and modals) flows right-to-left for Arabic.
  useEffect(() => {
    document.documentElement.lang = HREFLANG[language];
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: UI_TRANSLATIONS[language],
      full: FULL_LOCALE_PACK[language],
      isRtl: language === 'ar',
    }),
    [language, setLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider.');
  }
  return ctx;
}
