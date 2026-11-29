'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { InfoTooltip } from '@/components/behavior-engine/InfoTooltip';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import type { FullLocalePack } from '@/lib/behavior-engine/i18n-ui-full';
import { formatEvidence, preferenceStrength } from '@/lib/behavior-engine/trust-format';
import type { EngineResult } from '@/lib/behavior-engine/types';

interface PlainModeViewProps {
  result: EngineResult;
  participantLabel: string;
  onInsertReply: (text: string) => void;
  onSwitchToTechnical: () => void;
}

function scoreToPercent(val: number): number {
  return Math.round(((val + 1) / 2) * 100);
}

function describeDimension(
  key: string,
  val: number,
  signals: FullLocalePack['signals']
): string {
  if (key === 'valence') {
    if (val >= 0.35) return signals.valenceHigh;
    if (val <= -0.35) return signals.valenceLow;
    return signals.valenceMid;
  }
  if (key === 'arousal') {
    if (val >= 0.35) return signals.arousalHigh;
    if (val <= -0.35) return signals.arousalLow;
    return signals.arousalMid;
  }
  if (key === 'engagement') {
    if (val >= 0.3) return signals.engagementHigh;
    if (val <= -0.3) return signals.engagementLow;
    return signals.engagementMid;
  }
  if (key === 'directness') {
    if (val >= 0.25) return signals.directnessHigh;
    if (val <= -0.25) return signals.directnessLow;
    return signals.directnessMid;
  }
  if (val >= 0.3) return signals.trustHigh;
  if (val <= -0.3) return signals.trustLow;
  return signals.trustMid;
}

export function PlainModeView({
  result,
  participantLabel,
  onInsertReply,
  onSwitchToTechnical,
}: PlainModeViewProps) {
  const { t, full, language, bundle } = useLanguage();
  const trust = bundle.trust;
  const [copied, setCopied] = useState(false);

  const latest = result.latestSnapshot;
  const rec = result.recommendation;

  if (!latest || !rec) {
    return (
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-12 text-center space-y-3">
        <h2 className="font-display text-lg font-semibold tracking-[-0.015em] text-slate-950">
          {full.plainExtra.emptyTitle}
        </h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          {full.plainExtra.emptyBody}
        </p>
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rec.rules.exampleFraming);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const usualCheck = latest.baselineProvisional
    ? trust.baselineLearning
    : latest.anomalyNorm > 0.45
      ? full.plainExtra.baselineDifferent
      : full.plainExtra.baselineConsistent;

  const signals = [
    {
      key: 'valence',
      label: full.signals.positivity,
      val: latest.shortTerm.valence,
      tooltip: full.tooltips.signalPositivity,
    },
    {
      key: 'arousal',
      label: full.signals.urgency,
      val: latest.shortTerm.arousal,
      tooltip: full.tooltips.signalUrgency,
    },
    {
      key: 'engagement',
      label: full.signals.effort,
      val: latest.shortTerm.engagement,
      tooltip: full.tooltips.signalEffort,
    },
    {
      key: 'directness',
      label: full.signals.directness,
      val: latest.shortTerm.directness,
      tooltip: full.tooltips.signalDirectness,
    },
    {
      key: 'trust',
      label: full.signals.sync,
      val: latest.shortTerm.trust,
      tooltip: full.tooltips.signalSync,
    },
  ];

  const questionTip =
    rec.rules.askQuestion === 'yes_open'
      ? full.plainExtra.questionOpen
      : rec.rules.askQuestion === 'yes_binary'
        ? full.plainExtra.questionBinary
        : full.plainExtra.questionStatement;

  return (
    <div className="space-y-5">
      {/* Primary Editorial Insight Sheet */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span className="font-medium text-slate-700">{participantLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{t.contexts[result.context].simplified}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {result.snapshots.length} {t.plain.turnsAnalyzed}
            </span>
            {result.customPolicyActive && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-blue-700 font-medium">{t.plain.customEquationActive}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onSwitchToTechnical}
            className="text-xs font-medium text-blue-700 hover:text-blue-900 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.plain.inspectTechnical}
          </button>
        </div>

        <p className="font-display text-xl sm:text-[25px] font-semibold tracking-[-0.02em] text-slate-950 leading-[1.28] mt-5 text-balance max-w-3xl">
          {rec.plainOneLiner}
        </p>

        <p className="mt-3 text-xs text-slate-600 max-w-3xl">{trust.heuristicNotice}</p>

        {/* 3-Column Status Strip with Hairline Vertical Dividers */}
        <div data-tour="read" className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E4E7EC] mt-6 pt-5 border-t border-[#E4E7EC]">
          <div className="pb-4 sm:pb-0 sm:pe-6">
            <div className="text-xs text-slate-600 inline-flex items-center gap-1.5">
              <span>{t.plain.currentVibe}</span>
              <InfoTooltip text={full.tooltips.currentVibe} label={t.plain.currentVibe} />
            </div>
            <div className="font-display text-base font-semibold text-slate-950 mt-1">
              {rec.plainMoodLabel}
            </div>
          </div>
          <div className="py-4 sm:py-0 sm:px-6">
            <div className="text-xs text-slate-600 inline-flex items-center gap-1.5">
              <span>{t.plain.direction}</span>
              <InfoTooltip text={full.tooltips.direction} label={t.plain.direction} />
            </div>
            <div className="font-display text-base font-semibold text-slate-950 mt-1">
              {rec.plainTrendLabel}
            </div>
          </div>
          <div className="pt-4 sm:pt-0 sm:ps-6">
            <div className="text-xs text-slate-600 inline-flex items-center gap-1.5">
              <span>{t.plain.vsNormal}</span>
              <InfoTooltip text={full.tooltips.vsNormal} label={t.plain.vsNormal} />
            </div>
            <div className="font-display text-base font-semibold text-slate-950 mt-1">
              {usualCheck}
            </div>
          </div>
        </div>
      </div>

      {/* Split Workspace: Reply Guidance + Signal Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div data-tour="move" className="xl:col-span-7 bg-white border border-[#E4E7EC] rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
              <div>
                <div className="text-xs text-slate-600 inline-flex items-center gap-1.5">
                  <span>{t.plain.recommendedMove}</span>
                  <InfoTooltip
                    text={full.tooltips.recommendedMove}
                    label={t.plain.recommendedMove}
                  />
                </div>
                <h2 className="font-display text-xl font-bold tracking-[-0.015em] text-slate-950 mt-1">
                  {rec.topActionLabel}
                </h2>
                <div className="text-xs text-slate-600 mt-1">
                  {trust.evidenceLabel}: {formatEvidence(trust, rec.empiricalShare)}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-semibold text-blue-700">
                  {
                    {
                      strong: trust.preferenceStrong,
                      moderate: trust.preferenceModerate,
                      weak: trust.preferenceWeak,
                    }[preferenceStrength(rec.preferenceMargin)]
                  }
                </div>
                <div className="mt-0.5 flex justify-end">
                  <InfoTooltip text={trust.preferenceHint} label={trust.preferenceStrong} />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3 mb-2.5">
                <span className="text-xs font-medium text-slate-600">
                  {t.plain.suggestedReply}
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copied ? t.plain.copied : t.plain.copy}
                  </button>
                  <button
                    type="button"
                    onClick={() => onInsertReply(rec.rules.exampleFraming)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.plain.tryThisReply}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <blockquote className="bg-[#F6F7F9] rounded-lg px-5 py-4 text-[15px] text-slate-900 leading-relaxed font-normal">
                &ldquo;{rec.rules.exampleFraming}&rdquo;
              </blockquote>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#E4E7EC] text-xs">
              <div>
                <div className="font-semibold text-slate-900 mb-1">
                  {t.plain.lengthAndQuestion}
                </div>
                <p className="text-slate-600 leading-relaxed">
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {rec.rules.wordCountRange[0]}–{rec.rules.wordCountRange[1]} {full.policy.wordsUnit}
                  </span>
                  . {questionTip}
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-900 mb-1">{t.plain.toneGuidance}</div>
                <p className="text-slate-600 leading-relaxed">{rec.rules.toneCalibration}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E7EC]">
            <div className="text-xs font-semibold text-slate-900 mb-2">{t.plain.whatToAvoid}</div>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {rec.rules.avoidList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-rose-700 font-semibold leading-5">×</span>
                  <span className="leading-5">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right 5 Columns: Signal Meters */}
        <div data-tour="signals" className="xl:col-span-5 bg-white border border-[#E4E7EC] rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div>
            <div className="pb-4 border-b border-[#E4E7EC]">
              <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-slate-950">
                {t.plain.signalsTitle}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {t.plain.signalsSubtitle}
              </p>
            </div>

            <div className="space-y-5 pt-5">
              {signals.map((sig) => {
                const pct = scoreToPercent(sig.val);
                return (
                  <div key={sig.key} className="space-y-2">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-slate-800 inline-flex items-center gap-1.5">
                        <span>{sig.label}</span>
                        <InfoTooltip text={sig.tooltip} label={sig.label} />
                      </span>
                      <span className="text-slate-600 font-medium tabular-nums">
                        {describeDimension(sig.key, sig.val, full.signals)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#ECEFF3] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pct >= 62
                            ? 'bg-emerald-600'
                            : pct <= 38
                              ? 'bg-amber-600'
                              : 'bg-blue-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E7EC] text-xs text-slate-600 leading-relaxed">
            {full.tooltips.complexityMode}
          </div>
        </div>
      </div>
    </div>
  );
}
