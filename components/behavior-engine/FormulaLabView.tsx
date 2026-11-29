'use client';

import React, { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { FormulaSandboxView } from '@/components/behavior-engine/FormulaSandboxView';
import { InfoTooltip } from '@/components/behavior-engine/InfoTooltip';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { ARCHETYPE_IDS, REWARD_VECTORS } from '@/lib/behavior-engine/engine';
import { DEFAULT_FORMULA_WEIGHTS } from '@/lib/behavior-engine/extractors';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import type {
  ArchetypeId,
  EngineConfig,
  EngineResult,
  FormulaWeights,
} from '@/lib/behavior-engine/types';

interface FormulaLabViewProps {
  config: EngineConfig;
  result: EngineResult;
  onChangeConfig: (updater: (prev: EngineConfig) => EngineConfig) => void;
}

interface WeightSliderProps {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}

function WeightSlider({
  label,
  description,
  value,
  min,
  max,
  step,
  onChange,
}: WeightSliderProps) {
  return (
    <div className="py-3 border-b border-[#F1F3F6] last:border-b-0">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-900">{label}</span>
        <input
          type="number"
          aria-label={label}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (!Number.isNaN(parsed)) onChange(Math.max(min, Math.min(max, parsed)));
          }}
          className="w-20 text-right font-mono tabular-nums text-xs border border-[#E4E7EC] rounded-md px-2 py-1 bg-[#F6F7F9] text-slate-950 focus:outline-none focus:border-blue-600"
        />
      </div>
      <p className="text-xs text-slate-600 mt-1 mb-2 leading-relaxed">{description}</p>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </div>
  );
}

export function FormulaLabView({ config, result, onChangeConfig }: FormulaLabViewProps) {
  const { isSimple } = useComplexityMode();
  const { language, t, full } = useLanguage();
  const fl = SANDBOX_I18N[language].extras.formulaLab;

  const [subTab, setSubTab] = useState<'sandbox' | 'weights'>('sandbox');
  const [copiedJson, setCopiedJson] = useState(false);

  const f: FormulaWeights = result.effectiveFormula;
  const r = result.rewardVector;

  const updateFormula = (key: keyof FormulaWeights, val: number) => {
    onChangeConfig((prev) => ({
      ...prev,
      formula: {
        ...(prev.formula ?? {}),
        [key]: val,
      },
    }));
  };

  const updateReward = (arch: ArchetypeId, val: number) => {
    onChangeConfig((prev) => ({
      ...prev,
      rewardOverrides: {
        ...(prev.rewardOverrides ?? {}),
        [arch]: val,
      },
    }));
  };

  const handleResetAll = () => {
    onChangeConfig((prev) => ({
      ...prev,
      alphaShort: 0.5,
      alphaBase: 0.05,
      driftWindow: 4,
      laplaceLambda: 1.0,
      formula: { ...DEFAULT_FORMULA_WEIGHTS },
      rewardOverrides: undefined,
    }));
  };

  const handleCopyJson = async () => {
    const payload = {
      alphaShort: config.alphaShort,
      alphaBase: config.alphaBase,
      driftWindow: config.driftWindow,
      laplaceLambda: config.laplaceLambda,
      goal: config.goal,
      formula: f,
      rewardOverrides: config.rewardOverrides ?? REWARD_VECTORS[config.goal],
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const latest = result.latestSnapshot;

  return (
    <div className="space-y-5">
      {/* Sub-navigation between Visual Equation Sandbox and Scoring Weights */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-0.5 p-1 bg-[#E8ECF1] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setSubTab('sandbox')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'sandbox' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            {isSimple ? t.sandbox.subTabSandboxSimplified : t.sandbox.subTabSandboxTechnical}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('weights')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'weights' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            {isSimple ? t.sandbox.subTabWeightsSimplified : t.sandbox.subTabWeightsTechnical}
          </button>
        </div>

        {result.customPolicyActive && (
          <span className="text-xs font-medium text-blue-700">
            {t.plain.customEquationActive}
          </span>
        )}
      </div>

      {subTab === 'sandbox' ? (
        <FormulaSandboxView
          config={config}
          result={result}
          onChangeConfig={onChangeConfig}
        />
      ) : (
        <>
          {/* Header & Live Preview Strip */}
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-base font-semibold tracking-[-0.01em] text-slate-950 inline-flex items-center gap-2">
                <span>{isSimple ? full.formulaLab.titleSimple : full.formulaLab.titleAdvanced}</span>
                {isSimple && (
                  <InfoTooltip text={full.tooltips.formulaTuning} label={full.formulaLab.titleSimple} />
                )}
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                {isSimple ? full.formulaLab.subtitleSimple : full.formulaLab.subtitleAdvanced}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              {!isSimple && (
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E4E7EC] rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                >
                  {copiedJson ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedJson ? fl.copiedJson : fl.copyJson}
                </button>
              )}
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-slate-950 text-white hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {full.formulaLab.resetDefaults}
              </button>
            </div>
          </div>

          {/* Live Output Bar */}
          {latest && result.recommendation && (
            <div className="bg-white border border-[#E4E7EC] rounded-xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E4E7EC] text-xs">
              <div className="p-5">
                <div className="text-slate-600">
                  {isSimple ? fl.latestSummarySimple : `${fl.liveObsAdvanced}_${latest.stepIndex}`}
                </div>
                {isSimple ? (
                  <div className="font-medium text-slate-950 mt-1.5 leading-relaxed">
                    {result.recommendation.plainOneLiner}
                  </div>
                ) : (
                  <div dir="ltr" className="font-mono tabular-nums font-semibold text-slate-950 mt-1.5">
                    [v={latest.observation.valence.toFixed(2)}, a={latest.observation.arousal.toFixed(2)},
                    e={latest.observation.engagement.toFixed(2)}, d={latest.observation.directness.toFixed(2)},
                    τ={latest.observation.trust.toFixed(2)}]
                  </div>
                )}
              </div>
              <div className="p-5">
                <div className="text-slate-600">
                  {isSimple ? fl.detectedVibeSimple : fl.resultingArchetypeAdvanced}
                </div>
                <div className="font-display text-sm font-semibold text-blue-700 mt-1.5">
                  {isSimple
                    ? result.recommendation.plainMoodLabel
                    : `${t.archetypes[latest.archetype].label} (${(latest.archetypeConfidence * 100).toFixed(0)}%)`}
                </div>
              </div>
              <div className="p-5">
                <div className="text-slate-600">
                  {isSimple ? fl.bestMoveSimple : fl.optimalPolicyAdvanced}
                </div>
                <div className="font-display text-sm font-semibold text-slate-950 mt-1.5">
                  {isSimple
                    ? result.recommendation.topActionLabel
                    : `${result.recommendation.topActionLabel} (Q=${result.recommendation.expectedUtility.toFixed(3)})`}
                </div>
              </div>
            </div>
          )}

          {/* Formula Parameter Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* 1. Valence & Directness */}
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-3">
              <div className="pb-3 border-b border-[#E4E7EC]">
                <h2 className="font-display text-sm font-semibold text-slate-950">
                  {isSimple ? fl.sec1Simple : fl.sec1Advanced}
                </h2>
                {!isSimple && (
                  <div dir="ltr" className="font-mono text-[11px] text-blue-700 bg-[#F6F7F9] rounded-md px-3 py-2 mt-2.5">
                    d_t = clip(0.45 + {f.imperativeBoost.toFixed(2)}·imp - {f.hedgingPenaltyMultiplier.toFixed(2)}·hedge_ratio, -1, 1)
                  </div>
                )}
              </div>
              <WeightSlider
                label={fl.intensifierLabel}
                description={fl.intensifierDesc}
                value={f.intensifierMultiplier}
                min={1.0}
                max={2.0}
                step={0.05}
                onChange={(v) => updateFormula('intensifierMultiplier', v)}
              />
              <WeightSlider
                label={fl.negationLabel}
                description={fl.negationDesc}
                value={f.negationFlipFactor}
                min={-1.0}
                max={0.0}
                step={0.05}
                onChange={(v) => updateFormula('negationFlipFactor', v)}
              />
              <WeightSlider
                label={fl.emojiLabel}
                description={fl.emojiDesc}
                value={f.emojiValenceWeight}
                min={0.0}
                max={1.0}
                step={0.05}
                onChange={(v) => updateFormula('emojiValenceWeight', v)}
              />
              <WeightSlider
                label={fl.hedgingLabel}
                description={fl.hedgingDesc}
                value={f.hedgingPenaltyMultiplier}
                min={0.5}
                max={4.5}
                step={0.1}
                onChange={(v) => updateFormula('hedgingPenaltyMultiplier', v)}
              />
              <WeightSlider
                label={fl.imperativeLabel}
                description={fl.imperativeDesc}
                value={f.imperativeBoost}
                min={0.0}
                max={0.6}
                step={0.05}
                onChange={(v) => updateFormula('imperativeBoost', v)}
              />
            </div>

            {/* 2. Arousal */}
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-3">
              <div className="pb-3 border-b border-[#E4E7EC]">
                <h2 className="font-display text-sm font-semibold text-slate-950">
                  {isSimple ? fl.sec2Simple : fl.sec2Advanced}
                </h2>
                {!isSimple && (
                  <div dir="ltr" className="font-mono text-[11px] text-blue-700 bg-[#F6F7F9] rounded-md px-3 py-2 mt-2.5">
                    raw_a = ({f.arousalExclamationWeight.toFixed(2)}·excl + {f.arousalCapsWeight.toFixed(2)}·caps + {f.arousalUrgencyWeight.toFixed(2)}·urg + {f.arousalBurstinessWeight.toFixed(2)}·burst) / Σw
                  </div>
                )}
              </div>
              <WeightSlider
                label={fl.exclLabel}
                description={fl.exclDesc}
                value={f.arousalExclamationWeight}
                min={0.0}
                max={1.0}
                step={0.02}
                onChange={(v) => updateFormula('arousalExclamationWeight', v)}
              />
              <WeightSlider
                label={fl.capsLabel}
                description={fl.capsDesc}
                value={f.arousalCapsWeight}
                min={0.0}
                max={1.0}
                step={0.02}
                onChange={(v) => updateFormula('arousalCapsWeight', v)}
              />
              <WeightSlider
                label={fl.urgLabel}
                description={fl.urgDesc}
                value={f.arousalUrgencyWeight}
                min={0.0}
                max={1.0}
                step={0.02}
                onChange={(v) => updateFormula('arousalUrgencyWeight', v)}
              />
              <WeightSlider
                label={fl.burstLabel}
                description={fl.burstDesc}
                value={f.arousalBurstinessWeight}
                min={0.0}
                max={1.0}
                step={0.02}
                onChange={(v) => updateFormula('arousalBurstinessWeight', v)}
              />
            </div>

            {/* 3. Engagement & Trust */}
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-3">
              <div className="pb-3 border-b border-[#E4E7EC]">
                <h2 className="font-display text-sm font-semibold text-slate-950">
                  {isSimple ? fl.sec3Simple : fl.sec3Advanced}
                </h2>
                {!isSimple && (
                  <div dir="ltr" className="font-mono text-[11px] text-blue-700 bg-[#F6F7F9] rounded-md px-3 py-2 mt-2.5">
                    e_t = ({f.engagementEffortWeight.toFixed(2)}·effort + {f.engagementQuestionWeight.toFixed(2)}·q_recip + {f.engagementLatencyWeight.toFixed(2)}·(-z_Δt/2.2)) / Σw
                  </div>
                )}
              </div>
              <WeightSlider
                label={fl.effortLabel}
                description={fl.effortDesc}
                value={f.engagementEffortWeight}
                min={0.0}
                max={1.0}
                step={0.05}
                onChange={(v) => updateFormula('engagementEffortWeight', v)}
              />
              <WeightSlider
                label={fl.questionLabel}
                description={fl.questionDesc}
                value={f.engagementQuestionWeight}
                min={0.0}
                max={1.0}
                step={0.05}
                onChange={(v) => updateFormula('engagementQuestionWeight', v)}
              />
              <WeightSlider
                label={fl.invLatLabel}
                description={fl.invLatDesc}
                value={f.engagementLatencyWeight}
                min={0.0}
                max={1.0}
                step={0.05}
                onChange={(v) => updateFormula('engagementLatencyWeight', v)}
              />
              <WeightSlider
                label={fl.trustLsmLabel}
                description={fl.trustLsmDesc}
                value={f.trustLsmWeight}
                min={0.0}
                max={1.0}
                step={0.02}
                onChange={(v) => updateFormula('trustLsmWeight', v)}
              />
              <WeightSlider
                label={fl.trustOpenLabel}
                description={fl.trustOpenDesc}
                value={f.trustOpennessWeight}
                min={0.0}
                max={1.0}
                step={0.02}
                onChange={(v) => updateFormula('trustOpennessWeight', v)}
              />
            </div>

            {/* 4. EMA Dynamics & Markov Reward Vector R(s') — Advanced Mode Only */}
            {!isSimple && (
              <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-3">
                <div className="pb-3 border-b border-[#E4E7EC]">
                  <h2 className="font-display text-sm font-semibold text-slate-950">
                    {fl.sec4Advanced}
                  </h2>
                  <div dir="ltr" className="font-mono text-[11px] text-blue-700 bg-[#F6F7F9] rounded-md px-3 py-2 mt-2.5">
                    S_short = {config.alphaShort.toFixed(2)}·O_t + {(1 - config.alphaShort).toFixed(2)}·S_prev · Q(s,a) = Σ P(s&apos;|s,a)·R(s&apos;)
                  </div>
                </div>

                <WeightSlider
                  label={fl.alphaShortLabel}
                  description={fl.alphaShortDesc}
                  value={config.alphaShort}
                  min={0.05}
                  max={0.9}
                  step={0.05}
                  onChange={(v) => onChangeConfig((p) => ({ ...p, alphaShort: v }))}
                />
                <WeightSlider
                  label={fl.alphaBaseLabel}
                  description={fl.alphaBaseDesc}
                  value={config.alphaBase}
                  min={0.01}
                  max={0.25}
                  step={0.01}
                  onChange={(v) => onChangeConfig((p) => ({ ...p, alphaBase: v }))}
                />
                <WeightSlider
                  label={fl.lambdaLabel}
                  description={fl.lambdaDesc}
                  value={config.laplaceLambda}
                  min={0.1}
                  max={3.0}
                  step={0.1}
                  onChange={(v) => onChangeConfig((p) => ({ ...p, laplaceLambda: v }))}
                />

                <div className="pt-2 border-t border-slate-200">
                  <div className="text-xs font-semibold text-slate-800 mb-1">
                    {full.formulaLab.rewardHeader}
                  </div>
                  <p className="text-[11px] text-slate-600 mb-2.5">
                    {full.formulaLab.rewardDesc}
                  </p>
                  <div className="space-y-2">
                    {ARCHETYPE_IDS.map((arch) => (
                      <div key={arch} className="grid grid-cols-12 items-center gap-2 text-xs">
                        <span className="col-span-5 text-slate-700 truncate">
                          {t.archetypes[arch].label}
                        </span>
                        <input
                          type="range"
                          min={-1}
                          max={1}
                          step={0.05}
                          value={r[arch]}
                          onChange={(e) => updateReward(arch, parseFloat(e.target.value))}
                          className="col-span-5 accent-blue-600"
                        />
                        <span dir="ltr" className="col-span-2 text-right font-mono tabular-nums text-slate-900">
                          {r[arch] >= 0 ? '+' : ''}
                          {r[arch].toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
