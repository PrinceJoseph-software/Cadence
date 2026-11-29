'use client';

import React from 'react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { InfoTooltip } from '@/components/behavior-engine/InfoTooltip';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { ARCHETYPE_IDS, ARCHETYPE_META } from '@/lib/behavior-engine/engine';
import type { EngineResult } from '@/lib/behavior-engine/types';

interface MathSpecViewProps {
  result: EngineResult;
}

export function MathSpecView({ result }: MathSpecViewProps) {
  const { isSimple } = useComplexityMode();
  const { full } = useLanguage();
  const latest = result.latestSnapshot;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-7">
        <div className="pb-5 border-b border-[#E4E7EC]">
          <div className="text-xs font-mono text-slate-600">docs/MATH_SPEC.md</div>
          <div className="flex items-center gap-2 mt-1">
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-slate-950">
              {isSimple ? 'How the Scoring Math Works' : 'Formal Mathematical Specification'}
            </h1>
            {isSimple && (
              <InfoTooltip text={full.tooltips.codeAndMath} label="About Code and Math" />
            )}
          </div>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            {isSimple ? (
              'This reference documents the exact math behind Cadence—switch to Advanced mode anytime to see live numbers in the workspace.'
            ) : (
              <>
                Every equation below executes live inside the Cadence pipeline and matches the Python core in{' '}
                <code className="font-mono text-xs bg-[#F1F3F6] px-1.5 py-0.5 rounded">
                  src/behavior_engine/engine/
                </code>
                .
              </>
            )}
          </p>
        </div>

        {/* Section 1 */}
        <section className="pt-6 space-y-4">
          <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-slate-950">
            01. Multi-Dimensional Instantaneous Observation Vector O_t
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Every incoming message <code className="font-mono">m_t</code> from participant{' '}
            <code className="font-mono">u</code> in strict context{' '}
            <code className="font-mono">c ∈ &#123;casual, work, conflict, deep&#125;</code> produces a bounded
            5-dimensional observation vector:
          </p>
          <div className="bg-[#F6F7F9] rounded-lg p-4 font-mono text-xs text-slate-900 tabular-nums overflow-x-auto">
            O_t = [ v_t, a_t, e_t, d_t, τ_t ]ᵀ ∈ [-1, 1]⁵
            {latest && (
              <div className="mt-2 pt-2 border-t border-[#E4E7EC] text-blue-700">
                Live O_{latest.stepIndex} = [ {latest.observation.valence.toFixed(3)},{' '}
                {latest.observation.arousal.toFixed(3)},{' '}
                {latest.observation.engagement.toFixed(3)},{' '}
                {latest.observation.directness.toFixed(3)},{' '}
                {latest.observation.trust.toFixed(3)} ]ᵀ
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E4E7EC] pt-2 text-xs text-slate-700">
            <div className="pb-4 md:pb-0 md:pr-6">
              <div className="font-semibold text-slate-950 mb-1">Valence (v_t) & Arousal (a_t)</div>
              <p className="leading-relaxed">
                Valence applies negation-scope inversion (-0.75x) and intensifier scaling (1.35x) compressed via{' '}
                <code className="font-mono">tanh(Σ s_i / √(n + 0.5))</code>. Arousal is{' '}
                <code className="font-mono">clip(−0.2 + 2·r)</code>, where r weights a saturating exclamation score, the
                share of words written in all caps (acronyms and sentence-initial capitals excluded), urgency words and
                10-minute burstiness.
              </p>
            </div>
            <div className="pt-4 md:pt-0 md:pl-6">
              <div className="font-semibold text-slate-950 mb-1">Engagement (e_t) & Directness (d_t)</div>
              <p className="leading-relaxed">
                Engagement blends Effort Asymmetry{' '}
                <code className="font-mono">tanh(1.4 · (L_t / L_base - 1))</code>, question reciprocity, and
                inverse log-latency z-score <code className="font-mono">-z_Δt / 2.2</code> (replies only; bursts score 0). Directness penalizes
                hedging phrases and tokens while rewarding imperative/declarative clarity.
              </p>
            </div>
          </div>

          <div className="bg-[#F6F7F9] rounded-lg p-4 font-mono text-xs text-slate-900">
            <div>
              LSM_k(u₁, u₂) = 1 - |f₁,k - f₂,k| / (f₁,k + f₂,k + ε), &nbsp;&nbsp; LSM = mean of LSM_k over categories either speaker uses
            </div>
            <div className="text-slate-600 mt-1">
              τ_t = clip((0.58 · (2·LSM - 1) + 0.27 · (2·openness - 0.4) + 0.15 · v_t) / Σw, -1, 1)
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section className="pt-7 space-y-3 border-t border-[#E4E7EC] mt-7">
          <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-slate-950">
            02. Dual-EMA Filtering & Behavioral Drift Velocity
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            To separate momentary conversational noise from genuine state transitions, Cadence maintains a fast
            short-term mood filter (α_short = {result.config.alphaShort.toFixed(2)}) and a slow baseline personality
            filter (α_base = {result.config.alphaBase.toFixed(2)}):
          </p>
          <div className="bg-[#F6F7F9] rounded-lg p-4 font-mono text-xs text-slate-900 space-y-1.5">
            <div>S_t^short = α_short · O_t + (1 - α_short) · S_(t-1)^short</div>
            <div>S_t^base  = α_base  · O_t + (1 - α_base)  · S_(t-1)^base</div>
            <div>Δ_anomaly = S_t^short - S_t^base</div>
            <div>
              ΔS/turn = Σ_&#123;i=0..W-1&#125; (i - ī)(S_(t-W+1+i)^short - S̄) / Σ (i - ī)² &nbsp;&nbsp;(W = {result.config.driftWindow}, per message, not per unit time)
            </div>
            {latest && (
              <div className="pt-2 border-t border-[#E4E7EC] text-blue-700 tabular-nums">
                Live ‖Δ_anomaly‖₂ = {latest.anomalyNorm.toFixed(3)} · ‖dS/dt‖₂ = {latest.driftNorm.toFixed(3)}
              </div>
            )}
          </div>
        </section>

        {/* Section 3 */}
        <section className="pt-7 space-y-3 border-t border-[#E4E7EC] mt-7">
          <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-slate-950">
            03. Archetype Centroids & Laplace-Smoothed Markov Transitions
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Continuous states <code className="font-mono">S_t^short</code> map to 5 behavioral archetypes by distance to centroids
            calibrated on a small hand-labelled seed corpus, with membership p_k ∝ exp(−‖S − μ_k‖² / 2σ²), σ = 0.25.
            Transitions combine built-in prior pseudo-counts N₀, observed counts N and Laplace smoothing (λ ={' '}
            {result.config.laplaceLambda.toFixed(2)}):
          </p>
          <div className="bg-[#F6F7F9] rounded-lg p-4 font-mono text-xs text-slate-900">
            P(s&apos; | s, a) = (N₀(s, a, s&apos;) + N(s, a, s&apos;) + λ) / Σ_s&quot; (N₀(s, a, s&quot;) + N(s, a, s&quot;) + λ)
          </div>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-xs font-mono tabular-nums border-collapse">
              <thead>
                <tr className="border-b border-[#E4E7EC] text-slate-600">
                  <th className="py-2 text-left font-sans font-medium">Archetype</th>
                  <th className="py-2 text-right font-medium">v</th>
                  <th className="py-2 text-right font-medium">a</th>
                  <th className="py-2 text-right font-medium">e</th>
                  <th className="py-2 text-right font-medium">d</th>
                  <th className="py-2 text-right font-medium">τ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F3F6]">
                {ARCHETYPE_IDS.map((id) => {
                  const c = ARCHETYPE_META[id].centroid;
                  return (
                    <tr key={id}>
                      <td className="py-2 font-sans font-medium text-slate-800">
                        {ARCHETYPE_META[id].label}
                      </td>
                      <td className="py-2 text-right">{c.valence.toFixed(2)}</td>
                      <td className="py-2 text-right">{c.arousal.toFixed(2)}</td>
                      <td className="py-2 text-right">{c.engagement.toFixed(2)}</td>
                      <td className="py-2 text-right">{c.directness.toFixed(2)}</td>
                      <td className="py-2 text-right">{c.trust.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 4 */}
        <section className="pt-7 space-y-3 border-t border-[#E4E7EC] mt-7">
          <h2 className="font-display text-lg font-semibold tracking-[-0.01em] text-slate-950">
            04. Reaction Policy π(S_t) (one-step expected reward)
          </h2>
          <div className="bg-[#F6F7F9] rounded-lg p-4 font-mono text-xs text-slate-900">
            Q(s, a) = Σ_&#123;s&apos; ∈ S&#125; P(s&apos; | s, a) · R(s&apos;) + ρ(s, a), &nbsp;&nbsp;&nbsp; a* = argmax_&#123;a ∈ A&#125; Q(s, a)
            <div className="text-slate-600 mt-1.5 font-sans">
              ρ: +0.14 give-space (withdrawn, z &gt; 1) · +0.14 de-escalate (arousal rising, valence &lt; −0.2) · +0.12
              clarify (goal = clarity, arousal &lt; 0.4) · −0.20 playful (volatile or trust &lt; −0.35)
            </div>
            {result.recommendation && (
              <div className="mt-2 pt-2 border-t border-[#E4E7EC] text-blue-700">
                Active Policy Output: a* = {result.recommendation.topAction} · Q(s, a*) ={' '}
                {result.recommendation.expectedUtility.toFixed(3)} · margin = +
                {result.recommendation.preferenceMargin.toFixed(3)} · learned share ={' '}
                {(result.recommendation.empiricalShare * 100).toFixed(0)}% · Goal = {result.config.goal}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
