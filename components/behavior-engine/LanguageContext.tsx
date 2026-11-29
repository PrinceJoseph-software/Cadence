'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';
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

const CHANGE_EVENT = 'cadence:language-change';

function subscribe(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === LANGUAGE_STORAGE_KEY) {
      callback();
    }
  };
  const onCustom = () => callback();

  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE_EVENT, onCustom);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE_EVENT, onCustom);
  };
}

function getSnapshot(): LanguageCode {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isValidLanguageCode(raw)) {
      return raw;
    }
  } catch {
    // ignore storage access issues
  }
  return 'en';
}

function getServerSnapshot(): LanguageCode {
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLanguage = useCallback((next: LanguageCode) => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // ignore storage write failures
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  // Keep <html lang> and <html dir> in sync so screen readers use the right voice and
  // the whole document (including portals and modals) flows right-to-left for Arabic.
  useEffect(() => {
    document.documentElement.lang = language;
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
