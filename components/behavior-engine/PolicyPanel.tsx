'use client';

import React, { useState } from 'react';
import { Check, Copy, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { formatEvidence } from '@/lib/behavior-engine/trust-format';
import type { PolicyRecommendation } from '@/lib/behavior-engine/types';

interface PolicyPanelProps {
  recommendation: PolicyRecommendation;
  customPolicyActive?: boolean;
  onInsertReply?: (text: string) => void;
}

export function PolicyPanel({
  recommendation,
  customPolicyActive = false,
  onInsertReply,
}: PolicyPanelProps) {
  const { t, full, language, bundle } = useLanguage();
  const trust = bundle.trust;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(recommendation.rules.exampleFraming);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const questionLabel =
    recommendation.rules.askQuestion === 'yes_open'
      ? full.policy.questionOpenLabel
      : recommendation.rules.askQuestion === 'yes_binary'
        ? full.policy.questionBinaryLabel
        : full.policy.questionStatementLabel;

  return (
    <div className="flex flex-col h-full">
      <div className="pb-4 border-b border-[#E4E7EC]">
        <div className="text-xs text-slate-600">
          {full.policy.optimalActionHeader} · {t.toolbar.goalTechnical}: {t.goals[recommendation.goal].technical}
          {customPolicyActive && <span className="text-blue-700 font-medium"> · {t.plain.customEquationActive}</span>}
        </div>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="min-w-0 font-display text-lg font-bold tracking-[-0.015em] text-slate-950">
            {recommendation.topActionLabel}
          </h2>
          <div dir="ltr" className="font-mono tabular-nums text-sm font-semibold text-blue-700">
            Q = {recommendation.expectedUtility >= 0 ? '+' : ''}
            {recommendation.expectedUtility.toFixed(3)}
          </div>
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-600">
          <span dir="ltr" className="font-mono tabular-nums">
            Δ = +{recommendation.preferenceMargin.toFixed(3)} · softmax {(recommendation.confidence * 100).toFixed(0)}%
          </span>
          <span>
            {trust.evidenceLabel}: {formatEvidence(trust, recommendation.empiricalShare)}
          </span>
        </div>
      </div>

      {/* Diagnostic breakdown */}
      <p className="text-[13px] text-slate-700 leading-relaxed pt-3.5">
        {recommendation.diagnosticSummary}
      </p>

      {/* Behavioral Shift Alerts */}
      {recommendation.shiftAlerts.length > 0 && (
        <div className="mt-3.5 pt-3.5 border-t border-[#E4E7EC] space-y-1.5">
          {recommendation.shiftAlerts.map((alert, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-amber-800">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>{alert}</span>
            </div>
          ))}
        </div>
      )}

      {/* Concrete Tactical Rules */}
      <div className="grid grid-cols-2 gap-4 pt-3.5 mt-3.5 border-t border-[#E4E7EC] text-xs">
        <div>
          <div className="text-slate-600">{full.policy.targetWordCount}</div>
          <div className="font-mono tabular-nums font-semibold text-slate-950 mt-0.5">
            {recommendation.rules.wordCountRange[0]}–{recommendation.rules.wordCountRange[1]} {full.policy.wordsUnit}
          </div>
        </div>
        <div>
          <div className="text-slate-600">{full.policy.questionDirective}</div>
          <div className="font-semibold text-slate-950 mt-0.5">{questionLabel}</div>
        </div>
        <div className="col-span-2">
          <div className="text-slate-600">{full.policy.toneCalibration}</div>
          <div className="text-slate-800 mt-0.5">{recommendation.rules.toneCalibration}</div>
        </div>
      </div>

      {/* Avoid constraints */}
      <div className="pt-3.5 mt-3.5 border-t border-[#E4E7EC]">
        <div className="text-xs font-medium text-slate-600 mb-1.5">{t.plain.whatToAvoid}</div>
        <ul className="space-y-1 text-xs text-slate-700">
          {recommendation.rules.avoidList.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-mono text-rose-700 font-semibold">×</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Example calibrated framing */}
      <div className="pt-3.5 mt-3.5 border-t border-[#E4E7EC]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-medium text-slate-600">{t.plain.suggestedReply}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? t.plain.copied : t.plain.copy}
            </button>
            {onInsertReply && (
              <button
                type="button"
                onClick={() => onInsertReply(recommendation.rules.exampleFraming)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.plain.tryThisReply}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
        <p className="text-[13px] text-slate-900 bg-[#F6F7F9] rounded-lg px-3.5 py-3 leading-relaxed">
          {recommendation.rules.exampleFraming}
        </p>
      </div>

      {/* Expected Utility Ranking across all 6 candidate strategies */}
      <div className="pt-3.5 mt-3.5 border-t border-[#E4E7EC]">
        <div className="text-xs font-medium text-slate-600 mb-2.5">
          {full.policy.candidateUtility}
        </div>
        <div className="space-y-2">
          {recommendation.rankedActions.map((act, idx) => {
            const barPct = Math.max(4, Math.min(100, ((act.expectedUtility + 1) / 2) * 100));
            return (
              <div key={act.action} className="grid grid-cols-12 items-center gap-2 text-xs">
                <div className="col-span-5 truncate font-medium text-slate-800 flex items-center gap-2">
                  <span className="font-mono text-[11px] tabular-nums text-slate-500">
                    0{idx + 1}
                  </span>
                  <span className={idx === 0 ? 'font-semibold text-slate-950 truncate' : 'truncate'}>
                    {act.label}
                  </span>
                </div>
                <div className="col-span-5 h-1.5 bg-[#ECEFF3] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${idx === 0 ? 'bg-blue-600' : 'bg-slate-400'}`}
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <div className="col-span-2 text-right font-mono tabular-nums text-slate-900">
                  {act.expectedUtility >= 0 ? '+' : ''}
                  {act.expectedUtility.toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
