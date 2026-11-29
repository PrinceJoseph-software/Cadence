'use client';

import React from 'react';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import { LSM_CATEGORIES, LSM_CATEGORY_LABELS } from '@/lib/behavior-engine/lexicons';
import type { StateSnapshot } from '@/lib/behavior-engine/types';

interface LsmMatrixProps {
  snapshot: StateSnapshot;
}

export function LsmMatrix({ snapshot }: LsmMatrixProps) {
  const { language } = useLanguage();
  const cText = SANDBOX_I18N[language].extras.charts;
  const { linguistic, effort, temporal } = snapshot;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-[-0.01em] text-slate-950">
            {cText.lsmTitle}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {cText.lsmSub}
          </p>
        </div>
        <div className="text-right font-mono tabular-nums" dir="ltr">
          <div className="text-lg font-semibold text-slate-950">
            {(linguistic.lsmScore * 100).toFixed(1)}%
          </div>
          <div className="text-xs text-slate-600 font-sans">{cText.compositeLsm}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3 pt-4">
        {LSM_CATEGORIES.map((cat) => {
          const val = linguistic.lsmByCategory[cat];
          const pct = Math.round(val * 100);
          return (
            <div key={cat} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 truncate">{LSM_CATEGORY_LABELS[cat]}</span>
                <span className="font-mono tabular-nums text-slate-950 font-medium ml-2" dir="ltr">
                  {val.toFixed(2)}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#ECEFF3] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    val >= 0.75
                      ? 'bg-emerald-600'
                      : val >= 0.5
                        ? 'bg-blue-600'
                        : 'bg-amber-600'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 mt-5 border-t border-[#E4E7EC] text-xs">
        <div>
          <div className="text-slate-600">{cText.hedgingRatio}</div>
          <div className="font-mono tabular-nums text-sm font-semibold text-slate-950 mt-0.5" dir="ltr">
            {(linguistic.hedgingRatio * 100).toFixed(1)}%
          </div>
        </div>
        <div>
          <div className="text-slate-600">{cText.tokenAsymmetry}</div>
          <div className="font-mono tabular-nums text-sm font-semibold text-slate-950 mt-0.5" dir="ltr">
            {effort.tokenAsymmetry.toFixed(2)}x
          </div>
        </div>
        <div>
          <div className="text-slate-600">{cText.latencyLabel}</div>
          <div className="font-mono tabular-nums text-sm font-semibold text-slate-950 mt-0.5" dir="ltr">
            {temporal.deltaSeconds !== null
              ? `${Math.round(temporal.deltaSeconds / 60)}m (${
                  temporal.latencyZScore >= 0 ? '+' : ''
                }${temporal.latencyZScore.toFixed(2)}σ)`
              : cText.initialLabel}
          </div>
        </div>
        <div>
          <div className="text-slate-600">{cText.topicShift}</div>
          <div className="font-mono tabular-nums text-sm font-semibold text-slate-950 mt-0.5" dir="ltr">
            {(effort.topicShiftScore * 100).toFixed(0)}%
          </div>
        </div>
      </div>
    </div>
  );
}
