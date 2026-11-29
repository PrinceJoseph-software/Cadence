'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { HREFLANG, localePath, splitLocale } from '@/lib/site';
import { registerEngineLocale } from '@/lib/behavior-engine/engine-locale';
import type { UIStrings } from '@/lib/behavior-engine/i18n';
import { LANGUAGE_STORAGE_KEY, isValidLanguageCode } from '@/lib/behavior-engine/i18n-core';
import type { FullLocalePack } from '@/lib/behavior-engine/i18n-ui-full';
import type { LanguageCode } from '@/lib/behavior-engine/types';
import type { LocaleBundle } from '@/lib/i18n/bundle';
import { loadLocaleBundle } from '@/lib/i18n/load';

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (next: LanguageCode) => void;
  t: UIStrings;
  full: FullLocalePack;
  /** every string for the current language (landing, sandbox, group, site…) */
  bundle: LocaleBundle;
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
 * The page's language comes from its URL (`/`, `/es`, `/ja/workbench`…), and the server sends only
 * that language's text with the page. Switching language downloads just the new language, then
 * swaps the URL in place without a reload (the conversation on screen is kept) and remembers the
 * choice for the next visit.
 */
export function LanguageProvider({
  children,
  routeLanguage = 'en',
  initialBundle,
}: {
  children: React.ReactNode;
  routeLanguage?: LanguageCode;
  initialBundle: LocaleBundle;
}) {
  const [state, setState] = useState<{ language: LanguageCode; bundle: LocaleBundle }>({
    language: routeLanguage,
    bundle: initialBundle,
  });
  const { language, bundle } = state;

  // The engine words its advice in the language on screen; it only knows the languages registered.
  registerEngineLocale(language, bundle.engine);

  const latestRequest = useRef<LanguageCode>(routeLanguage);
  const setLanguage = useCallback((next: LanguageCode) => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // ignore storage write failures
    }
    latestRequest.current = next;
    loadLocaleBundle(next).then(
      (nextBundle) => {
        if (latestRequest.current !== next) return; // a newer choice won
        registerEngineLocale(next, nextBundle.engine);
        setState({ language: next, bundle: nextBundle });
        const { rest } = splitLocale(window.location.pathname);
        const target = localePath(next, rest) + window.location.search + window.location.hash;
        window.history.replaceState(window.history.state, '', target);
      },
      () => {
        // Offline and not cached: stay in the current language.
      }
    );
  }, []);

  // A visitor who chose a language before lands on `/`: honour that choice. (Visitors without a
  // stored choice, including search crawlers, get the language of the URL.)
  useEffect(() => {
    if (routeLanguage !== 'en') return;
    const stored = readStoredLanguage();
    if (stored && stored !== 'en') setLanguage(stored);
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
      t: bundle.ui,
      full: bundle.full,
      bundle,
      isRtl: language === 'ar',
    }),
    [language, bundle, setLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider.');
  }
  return ctx;
}
