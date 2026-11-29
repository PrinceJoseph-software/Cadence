'use client';

import React from 'react';
import { ComplexityModeProvider } from '@/components/behavior-engine/ComplexityModeContext';
import { LanguageProvider } from '@/components/behavior-engine/LanguageContext';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ComplexityModeProvider>{children}</ComplexityModeProvider>
    </LanguageProvider>
  );
}
