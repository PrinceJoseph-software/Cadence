'use client';

import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { LANDING_I18N, type PreviewScenarioId } from '@/lib/behavior-engine/i18n-landing';

export function LiveSignalPreview() {
  const { language, full } = useLanguage();
  const { isSimple, setMode } = useComplexityMode();
  const [scenarioId, setScenarioId] = useState<PreviewScenarioId>('escalation');

  const pText = LANDING_I18N[language].preview;
  const active =
    pText.scenarios.find((s) => s.id === scenarioId) ?? pText.scenarios[0];

  const vectorLabelFor = (orig: string, idx: number) => {
    const mapped = [
      full.signals.positivity,
      full.signals.urgency,
      full.signals.effort,
      full.signals.directness,
      full.signals.sync,
    ];
    return mapped[idx] ?? orig;
  };

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-2xl shadow-sm overflow-hidden">
      {/* Header Row */}
      <div className="px-5 py-3.5 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3 bg-[#FAFBFC]">
        <div className="flex items-center gap-4 overflow-x-auto">
          {pText.scenarios.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScenarioId(item.id)}
                className={`text-xs font-medium pb-0.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'border-slate-950 text-slate-950 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Complexity Mode Switch */}
        <div
          role="group"
          aria-label="Complexity mode"
          className="inline-flex items-center border border-[#E4E7EC] rounded-lg bg-white p-0.5 text-[11px] font-medium shrink-0"
        >
          <button
            type="button"
            onClick={() => setMode('simple')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              isSimple
                ? 'bg-slate-950 text-white'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {pText.simpleLabel}
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              !isSimple
                ? 'bg-slate-950 text-white'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {pText.advancedLabel}
          </button>
        </div>
      </div>

      {/* Incoming Turn Strip */}
      <div className="px-5 py-4 border-b border-[#E4E7EC]">
        <div className="flex items-center justify-between gap-3 text-[11px] font-mono tabular-nums text-slate-600 mb-1.5">
          <span className="uppercase tracking-wider">{active.contextTag}</span>
          <span dir="ltr">{active.latencyLabel}</span>
        </div>
        <p className="text-sm text-slate-900 leading-relaxed">
          &ldquo;{active.incomingMessage}&rdquo;
        </p>
      </div>

      {/* Mode-Adaptive Output */}
      <motion.div
        key={`${active.id}-${isSimple ? 'simple' : 'advanced'}-${language}`}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="p-5 space-y-4"
      >
        {isSimple ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#F1F3F6]">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-600 font-medium">
                  {pText.currentRead}
                </div>
                <div className="mt-1 text-base font-display font-semibold text-slate-950">
                  {active.simple.mood}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  {active.simple.trend}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-blue-700 font-medium">
                  {pText.recommendedMove}
                </div>
                <div className="mt-1 text-base font-display font-semibold text-slate-950 flex items-center gap-1.5">
                  <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{active.simple.recommendedMove}</span>
                </div>
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-600 font-medium">
                {pText.plainGuidance}
              </div>
              <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                {active.simple.oneLiner}
              </p>
            </div>

            <div className="pt-2 border-t border-[#F1F3F6]">
              <div className="text-[11px] uppercase tracking-wider text-slate-600 font-medium mb-1">
                {pText.suggestedReply}
              </div>
              <p className="text-sm text-slate-900 bg-[#F6F7F9] rounded-lg px-3.5 py-2.5 leading-relaxed">
                {active.simple.suggestedReply}
              </p>
              <p className="mt-2 text-xs text-slate-600 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{active.simple.avoid}</span>
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-[#F1F3F6] font-mono tabular-nums">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-600 font-sans">
                  {pText.archetype}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-950 truncate" dir="ltr">
                  {active.advanced.archetype}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-600 font-sans">
                  {pText.policyAction}
                </div>
                <div className="mt-1 text-xs font-semibold text-blue-700 truncate" dir="ltr">
                  {active.advanced.actionId}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-600 font-sans">
                  {pText.confidence}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-950" dir="ltr">
                  {active.advanced.confidence} · U {active.advanced.expectedUtility}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-600 font-sans">
                  {pText.lsmLabel}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-950" dir="ltr">
                  {active.advanced.lsmScore}
                </div>
              </div>
            </div>

            {/* 5D State Bars */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-600">
                <span className="uppercase tracking-wider font-medium">
                  {pText.vectorTitle}
                </span>
                <span className="font-mono tabular-nums text-slate-600" dir="ltr">
                  {active.advanced.deltaAlert}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                {active.advanced.vector.map((dim, idx) => (
                  <div key={dim.label}>
                    <div className="flex items-center justify-between text-[11px] mb-1 gap-1">
                      <span className="text-slate-600 truncate">{vectorLabelFor(dim.label, idx)}</span>
                      <span className="font-mono tabular-nums font-medium text-slate-900" dir="ltr">
                        {dim.value.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#ECEFF3] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                        style={{ width: `${Math.round(dim.value * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Equation Readout */}
            <div className="pt-2 border-t border-[#F1F3F6] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 font-medium">{pText.activeUtilityTerm}</span>
              <code dir="ltr" className="font-mono tabular-nums text-slate-900 bg-[#F6F7F9] px-2.5 py-1 rounded-md">
                {active.advanced.equation}
              </code>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
