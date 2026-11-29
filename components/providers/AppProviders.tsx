'use client';

import React from 'react';
import { ComplexityModeProvider } from '@/components/behavior-engine/ComplexityModeContext';
import { LanguageProvider } from '@/components/behavior-engine/LanguageContext';
import type { LanguageCode } from '@/lib/behavior-engine/types';

export function AppProviders({ children, language }: { children: React.ReactNode; language: LanguageCode }) {
  return (
    <LanguageProvider routeLanguage={language}>
      <ComplexityModeProvider>{children}</ComplexityModeProvider>
    </LanguageProvider>
  );
}
