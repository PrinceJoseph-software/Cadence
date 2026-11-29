'use client';

import React, { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import {
  COMPLEXITY_STORAGE_KEY,
  LEGACY_COMPLEXITY_STORAGE_KEY,
  type ComplexityMode,
} from '@/lib/behavior-engine/complexity';

interface ComplexityContextValue {
  mode: ComplexityMode;
  isSimple: boolean;
  isAdvanced: boolean;
  /** @deprecated Alias for isSimple */
  isSimplified: boolean;
  /** @deprecated Alias for isAdvanced */
  isTechnical: boolean;
  setMode: (next: ComplexityMode) => void;
  toggleMode: () => void;
}

const ComplexityModeContext = createContext<ComplexityContextValue | null>(null);

const CHANGE_EVENT = 'cadence:complexity-mode-change';

function normalizeStoredMode(raw: string | null): ComplexityMode | null {
  if (raw === 'simple' || raw === 'simplified') return 'simple';
  if (raw === 'advanced' || raw === 'technical') return 'advanced';
  return null;
}

function subscribe(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (
      e.key === null ||
      e.key === COMPLEXITY_STORAGE_KEY ||
      e.key === LEGACY_COMPLEXITY_STORAGE_KEY
    ) {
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

function getSnapshot(): ComplexityMode {
  try {
    const primary = normalizeStoredMode(window.localStorage.getItem(COMPLEXITY_STORAGE_KEY));
    if (primary) return primary;
    const legacy = normalizeStoredMode(
      window.localStorage.getItem(LEGACY_COMPLEXITY_STORAGE_KEY)
    );
    if (legacy) return legacy;
  } catch {
    // ignore storage access issues
  }
  return 'simple';
}

function getServerSnapshot(): ComplexityMode {
  return 'simple';
}

export function ComplexityModeProvider({ children }: { children: React.ReactNode }) {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setMode = useCallback((next: ComplexityMode) => {
    try {
      window.localStorage.setItem(COMPLEXITY_STORAGE_KEY, next);
    } catch {
      // ignore storage write failures
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const toggleMode = useCallback(() => {
    const current = getSnapshot();
    setMode(current === 'simple' ? 'advanced' : 'simple');
  }, [setMode]);

  const value = useMemo<ComplexityContextValue>(
    () => ({
      mode,
      isSimple: mode === 'simple',
      isAdvanced: mode === 'advanced',
      isSimplified: mode === 'simple',
      isTechnical: mode === 'advanced',
      setMode,
      toggleMode,
    }),
    [mode, setMode, toggleMode]
  );

  return (
    <ComplexityModeContext.Provider value={value}>
      {children}
    </ComplexityModeContext.Provider>
  );
}

export function useComplexityMode(): ComplexityContextValue {
  const ctx = useContext(ComplexityModeContext);
  if (!ctx) {
    throw new Error('useComplexityMode must be used inside a ComplexityModeProvider.');
  }
  return ctx;
}
