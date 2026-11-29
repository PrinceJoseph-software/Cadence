'use client';

import React, { useState } from 'react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { InfoTooltip } from '@/components/behavior-engine/InfoTooltip';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import {
  ACTION_META,
  ACTION_STRATEGIES,
  ARCHETYPE_IDS,
} from '@/lib/behavior-engine/engine';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import type {
  ActionStrategyId,
  ArchetypeId,
  EngineResult,
} from '@/lib/behavior-engine/types';

interface TransitionHeatmapProps {
  result: EngineResult;
}

export function TransitionHeatmap({ result }: TransitionHeatmapProps) {
  const { isSimple } = useComplexityMode();
  const { language, t, full } = useLanguage();
  const trExtra = SANDBOX_I18N[language].extras.transitions;

  const [selectedAction, setSelectedAction] = useState<ActionStrategyId | 'aggregate'>(
    result.recommendation?.topAction ?? 'validate_empathize'
  );

  const { transitions, rewardVector, snapshots } = result;

  const matrix =
    selectedAction === 'aggregate'
      ? transitions.aggregateProbabilities
      : transitions.probabilitiesByAction[selectedAction];

  const countMatrix =
    selectedAction === 'aggregate'
      ? transitions.aggregateCounts
      : transitions.countsByAction[selectedAction];

  const currentArchetype: ArchetypeId | null = result.latestSnapshot?.archetype ?? null;

  return (
    <div className="space-y-5">
      {/* Top Matrix & Reward Section */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
          <div>
            <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-slate-950 inline-flex items-center gap-2">
              <span>
                {isSimple ? full.transitions.titleSimple : full.transitions.titleAdvanced}
              </span>
              {isSimple && (
                <InfoTooltip
                  text={full.tooltips.replyOutcomes}
                  label={full.transitions.titleSimple}
                />
              )}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {isSimple
                ? full.transitions.subtitleSimple
                : `${full.transitions.subtitleAdvanced} (λ = ${transitions.laplaceAlpha.toFixed(2)} · N = ${transitions.totalObservedTransitions})`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-0.5 bg-[#F1F3F6] p-1 rounded-lg">
            {ACTION_STRATEGIES.map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => setSelectedAction(act)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedAction === act
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {t.actions[act].shortLabel}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedAction('aggregate')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedAction === 'aggregate'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {isSimple ? trExtra.observedSoFar : trExtra.empiricalOnly}
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${isSimple ? '' : 'xl:grid-cols-12'} gap-6 pt-5`}>
          {/* 5x5 Heatmap */}
          <div className={`${isSimple ? '' : 'xl:col-span-8'} overflow-x-auto`}>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  <th className="py-2 pr-3 text-left text-slate-600 font-medium">
                    {isSimple ? trExtra.fromToSimple : trExtra.fromToAdvanced}
                  </th>
                  {ARCHETYPE_IDS.map((to) => (
                    <th
                      key={to}
                      className="py-2 px-2 text-center font-medium text-slate-700 whitespace-nowrap"
                    >
                      {isSimple ? t.archetypes[to].plain : t.archetypes[to].shortLabel}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ARCHETYPE_IDS.map((from) => {
                  const isCurrentRow = from === currentArchetype;
                  return (
                    <tr key={from} className={isCurrentRow ? 'bg-blue-50/40' : undefined}>
                      <td className="py-2.5 pr-3 font-medium text-slate-800 whitespace-nowrap">
                        {isCurrentRow ? '▸ ' : ''}
                        {isSimple ? t.archetypes[from].plain : t.archetypes[from].label}
                      </td>
                      {ARCHETYPE_IDS.map((to) => {
                        const prob = matrix[from][to];
                        const empCount = countMatrix[from][to];
                        // Capped so dark text keeps >= 4.5:1 contrast on every cell (white text on
                        // mid-blue cells failed WCAG AA).
                        const alpha = Math.min(0.6, Math.max(0.04, prob * 1.15));
                        const textLight = false;
                        return (
                          <td key={to} className="p-1">
                            <div
                              dir="ltr"
                              className="rounded-md px-2 py-2 text-center font-mono tabular-nums border border-slate-200/70"
                              style={{
                                backgroundColor: `rgba(37, 99, 235, ${alpha.toFixed(2)})`,
                                color: textLight ? '#FFFFFF' : '#0F172A',
                              }}
                            >
                              <div className="text-xs font-semibold">
                                {(prob * 100).toFixed(isSimple ? 0 : 1)}%
                              </div>
                              {!isSimple && (
                                <div
                                  className={`text-[11px] ${
                                    textLight ? 'text-blue-100' : alpha > 0.3 ? 'text-slate-900' : 'text-slate-700'
                                  }`}
                                >
                                  N={empCount}
                                </div>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {isSimple && (
              <p className="text-xs text-slate-600 mt-4 pt-3 border-t border-[#F1F3F6]">
                {trExtra.simpleOutcomeHint}
              </p>
            )}
          </div>

          {/* Target Reward Vector R(s') & Strategy Note (Advanced Mode Only) */}
          {!isSimple && (
            <div className="xl:col-span-4 border-t xl:border-t-0 xl:border-l border-slate-200 pt-4 xl:pt-0 xl:pl-6 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  {full.transitions.rewardTitle}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5 mb-3">
                  {full.transitions.rewardSubtitle}
                </p>

                <div className="space-y-2.5">
                  {ARCHETYPE_IDS.map((arch) => {
                    const r = rewardVector[arch];
                    return (
                      <div key={arch} className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 font-medium">
                          {t.archetypes[arch].label}
                        </span>
                        <span
                          dir="ltr"
                          className={`font-mono tabular-nums font-semibold ${
                            r >= 0.4
                              ? 'text-emerald-700'
                              : r <= -0.4
                                ? 'text-rose-700'
                                : 'text-slate-600'
                          }`}
                        >
                          {r >= 0 ? '+' : ''}
                          {r.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-900 block mb-1">
                  {selectedAction === 'aggregate'
                    ? trExtra.unconditionedTitle
                    : t.actions[selectedAction].label}
                </span>
                {selectedAction === 'aggregate'
                  ? trExtra.unconditionedDesc
                  : ACTION_META[selectedAction].summary}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Per-Message Full Telemetry Table */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6">
        <div className="pb-4 border-b border-[#E4E7EC]">
          <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-slate-950">
            {isSimple ? trExtra.ledgerSimple : trExtra.ledgerAdvanced}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {isSimple ? trExtra.ledgerSubSimple : trExtra.ledgerSubAdvanced}
          </p>
        </div>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                <th className="py-2 text-left font-medium">
                  {isSimple ? trExtra.colTurn : trExtra.colStep}
                </th>
                <th className="py-2 text-left font-medium">{trExtra.colMessage}</th>
                <th className="py-2 text-right font-medium">{trExtra.colWait}</th>
                {!isSimple && (
                  <>
                    <th className="py-2 text-right font-medium">z_lat</th>
                    <th className="py-2 text-right font-medium">LSM</th>
                  </>
                )}
                <th className="py-2 text-right font-medium">
                  {isSimple ? trExtra.colTone : 'v_short'}
                </th>
                <th className="py-2 text-right font-medium">
                  {isSimple ? trExtra.colEnergy : 'a_short'}
                </th>
                <th className="py-2 text-right font-medium">
                  {isSimple ? trExtra.colEffort : 'e_short'}
                </th>
                <th className="py-2 text-right font-medium">
                  {isSimple ? trExtra.colTrust : 'τ_short'}
                </th>
                <th className="py-2 text-left font-medium pl-4">
                  {isSimple ? trExtra.colMood : trExtra.colArchetype}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {snapshots.map((snap) => (
                <tr key={snap.messageId} className="hover:bg-slate-50">
                  <td className="py-2.5 font-mono tabular-nums text-slate-600">
                    {isSimple ? snap.stepIndex : `t${snap.stepIndex}`}
                  </td>
                  <td className="py-2.5 text-slate-800 max-w-[280px] truncate pr-3">
                    {snap.text}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-600">
                    {snap.temporal.deltaSeconds !== null
                      ? (snap.temporal.deltaSeconds / 60).toFixed(0)
                      : '—'}
                  </td>
                  {!isSimple && (
                    <>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-600">
                        {snap.temporal.latencyZScore >= 0 ? '+' : ''}
                        {snap.temporal.latencyZScore.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                        {(snap.linguistic.lsmScore * 100).toFixed(0)}%
                      </td>
                    </>
                  )}
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {snap.shortTerm.valence.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {snap.shortTerm.arousal.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {snap.shortTerm.engagement.toFixed(2)}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-900">
                    {snap.shortTerm.trust.toFixed(2)}
                  </td>
                  <td className="py-2.5 pl-4 font-medium text-slate-800 whitespace-nowrap">
                    {isSimple ? t.archetypes[snap.archetype].plain : t.archetypes[snap.archetype].label}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
