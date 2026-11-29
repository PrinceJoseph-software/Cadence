'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import type { TourStepId } from '@/lib/behavior-engine/i18n-tour';
import { TOUR_STEP_IDS, TOUR_STORAGE_KEY } from '@/lib/onboarding';

/** Steps without a target are shown as a centred card. */
const TARGETS: Record<TourStepId, string | null> = {
  welcome: null,
  stream: '[data-tour="stream"]',
  composer: '[data-tour="composer"]',
  read: '[data-tour="read"]',
  move: '[data-tour="move"]',
  signals: '[data-tour="signals"]',
  context: '[data-tour="context"]',
  mode: '[data-tour="mode"]',
  import: '[data-tour="import"]',
  group: '[data-tour="group"]',
  done: null,
};

const PAD = 8;
const CARD_W = 340;
const GAP = 12;

/** The first visible element for a step (some targets exist twice: desktop and mobile navigation). */
function findTarget(step: TourStepId): HTMLElement | null {
  const selector = TARGETS[step];
  if (!selector) return null;
  for (const el of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

function markTourSeen() {
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, 'done');
  } catch {
    // ignore
  }
}

interface OnboardingTourProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Guided tour of the workbench: a spotlight on each part with a short explanation of what it does.
 * Keyboard: ← / → to move, Esc to close. Focus moves into the card and returns when it closes.
 */
export function OnboardingTour({ open, onClose }: OnboardingTourProps) {
  const { bundle, isRtl } = useLanguage();
  const s = bundle.tour;
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const step = TOUR_STEP_IDS[index];
  const total = TOUR_STEP_IDS.length;

  const close = useCallback(() => {
    markTourSeen();
    setIndex(0);
    onClose();
  }, [onClose]);

  // Measure the target (after scrolling it into view) whenever the step or the layout changes.
  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const el = findTarget(step);
      setRect(el ? el.getBoundingClientRect() : null);
    };
    const el = findTarget(step);
    el?.scrollIntoView({ block: 'center', inline: 'nearest' });
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, step]);

  // Focus management and keyboard shortcuts.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    cardRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === (isRtl ? 'ArrowLeft' : 'ArrowRight')) setIndex((i) => Math.min(total - 1, i + 1));
      else if (e.key === (isRtl ? 'ArrowRight' : 'ArrowLeft')) setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [open, close, isRtl, total]);

  useEffect(() => {
    if (open) cardRef.current?.focus();
  }, [open, index]);

  if (!open) return null;

  // Card placement: below the target if it fits, otherwise above, otherwise centred.
  const vw = viewport.w || 1024;
  const vh = viewport.h || 768;
  const cardW = Math.min(CARD_W, vw - 32);
  let cardStyle: React.CSSProperties;
  if (rect) {
    const left = Math.max(16, Math.min(vw - cardW - 16, rect.left + rect.width / 2 - cardW / 2));
    const below = rect.bottom + PAD + GAP;
    const fitsBelow = below + 230 < vh;
    const fitsAbove = rect.top - PAD - GAP - 230 > 0;
    cardStyle = fitsBelow
      ? { left, top: below, width: cardW }
      : fitsAbove
        ? { left, bottom: vh - (rect.top - PAD - GAP), width: cardW }
        : { left: (vw - cardW) / 2, top: Math.max(16, vh - 260), width: cardW };
  } else {
    cardStyle = { left: (vw - cardW) / 2, top: Math.max(16, vh / 2 - 130), width: cardW };
  }

  const isLast = index === total - 1;
  const { title, body } = s.steps[step];

  return (
    <div className="fixed inset-0 z-[70]" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Dimmed backdrop with a cut-out around the current target. */}
      {rect ? (
        <div
          aria-hidden="true"
          className="absolute rounded-xl transition-all duration-200 ease-out pointer-events-none"
          style={{
            left: rect.left - PAD,
            top: rect.top - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.55)',
            outline: '2px solid rgba(59, 130, 246, 0.9)',
          }}
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-slate-950/55" />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        tabIndex={-1}
        className="absolute bg-white rounded-xl border border-[#E4E7EC] shadow-2xl p-5 outline-none view-enter"
        style={cardStyle}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-mono text-blue-700" aria-live="polite">
            {s.stepOf.replace('{n}', String(index + 1)).replace('{total}', String(total))}
          </p>
          <button
            type="button"
            onClick={close}
            aria-label={s.skip}
            className="-m-1 p-1 text-slate-500 hover:text-slate-950 rounded cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <h2 id="tour-title" className="mt-1 font-display text-base font-semibold text-slate-950">
          {title}
        </h2>
        <p id="tour-body" className="mt-1.5 text-sm text-slate-700 leading-relaxed">
          {body}
        </p>

        <div className="mt-4 flex items-center gap-1" aria-hidden="true">
          {TOUR_STEP_IDS.map((id, i) => (
            <span key={id} className={`h-1 rounded-full transition-all ${i === index ? 'w-5 bg-blue-600' : 'w-1.5 bg-slate-200'}`} />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button type="button" onClick={close} className="text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer">
            {s.skip}
          </button>
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex((i) => i - 1)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E7EC] text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {s.back}
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? close() : setIndex((i) => i + 1))}
              className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-slate-950 text-white hover:bg-slate-800 cursor-pointer"
            >
              {isLast ? s.finish : s.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
