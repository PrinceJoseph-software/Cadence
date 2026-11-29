'use client';

import React from 'react';
import { ComplexityModeProvider } from '@/components/behavior-engine/ComplexityModeContext';
import { LanguageProvider } from '@/components/behavior-engine/LanguageContext';
import type { LanguageCode } from '@/lib/behavior-engine/types';
import type { LocaleBundle } from '@/lib/i18n/bundle';

export function AppProviders({
  children,
  language,
  bundle,
}: {
  children: React.ReactNode;
  language: LanguageCode;
  bundle: LocaleBundle;
}) {
  return (
    <LanguageProvider routeLanguage={language} initialBundle={bundle}>
      <ComplexityModeProvider>{children}</ComplexityModeProvider>
    </LanguageProvider>
  );
}
