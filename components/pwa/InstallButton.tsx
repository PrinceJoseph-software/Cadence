'use client';

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { SITE_I18N } from '@/lib/behavior-engine/i18n-site';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * "Install app": uses the browser's install prompt where it exists (Chrome, Edge, Android) and shows
 * the Add-to-Home-Screen steps on iPhone and iPad. Hidden when already installed.
 */
export function InstallButton({ className = '' }: { className?: string }) {
  const { language } = useLanguage();
  const s = SITE_I18N[language].install;
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    // Deferred so the initial render matches the server (no install UI) and hydration stays clean.
    const id = window.setTimeout(() => {
      setInstalled(standalone);
      setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone);
    }, 0);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed || (!deferred && !ios)) return null;

  const onClick = async () => {
    if (deferred) {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === 'accepted') setInstalled(true);
      setDeferred(null);
    } else {
      setShowHint((v) => !v);
    }
  };

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={onClick}
        aria-expanded={ios ? showHint : undefined}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E7EC] bg-white text-slate-800 hover:bg-slate-50 cursor-pointer ${className}`}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        {s.button}
      </button>
      {showHint && (
        <span role="status" className="absolute top-full mt-2 end-0 z-40 w-64 rounded-lg border border-[#E4E7EC] bg-white p-3 text-xs text-slate-700 shadow-lg">
          {s.iosHint}
        </span>
      )}
    </span>
  );
}
