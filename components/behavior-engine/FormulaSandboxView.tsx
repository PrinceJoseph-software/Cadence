'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  GripVertical,
  Library,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { InfoTooltip } from '@/components/behavior-engine/InfoTooltip';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { MarkovTransitionGraph } from '@/components/behavior-engine/MarkovTransitionGraph';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import {
  ACTION_STRATEGIES,
  ARCHETYPE_IDS,
  ARCHETYPE_META,
} from '@/lib/behavior-engine/engine';
import {
  DEFAULT_SANDBOX_TERMS,
  POLICY_VARIABLES,
  POLICY_VARIABLE_MAP,
  SANDBOX_PRESETS,
  buildSandboxExportBundle,
  computeMultiStepRollout,
  computeSandboxMarkovModel,
  evaluatePolicyEquation,
  formatEquationString,
  getRawVariableValue,
  parseImportedSandboxBundle,
} from '@/lib/behavior-engine/policy-sandbox';
import type {
  ActionStrategyId,
  ArchetypeId,
  EngineConfig,
  EngineResult,
  PolicyEquationTerm,
  PolicyOperator,
  PolicyVariableId,
  StateSnapshot,
  StateVector5D,
} from '@/lib/behavior-engine/types';

interface FormulaSandboxViewProps {
  config: EngineConfig;
  result: EngineResult;
  onChangeConfig: (updater: (prev: EngineConfig) => EngineConfig) => void;
}

type DragPayload =
  | { kind: 'palette'; variable: PolicyVariableId }
  | { kind: 'term'; termId: string };

const OPERATORS: Array<{ op: PolicyOperator; label: string }> = [
  { op: '+', label: '+' },
  { op: '-', label: '−' },
  { op: '*', label: '×' },
];

export function FormulaSandboxView({
  config,
  result,
  onChangeConfig,
}: FormulaSandboxViewProps) {
  const { isSimple, mode } = useComplexityMode();
  const { language, t, full } = useLanguage();
  const sb = SANDBOX_I18N[language];
  const sbUi = sb.ui;

  const [draftTerms, setDraftTerms] = useState<PolicyEquationTerm[]>(() =>
    config.customPolicyTerms && config.customPolicyTerms.length > 0
      ? config.customPolicyTerms
      : DEFAULT_SANDBOX_TERMS
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(
    config.customPolicyTerms && config.customPolicyTerms.length > 0
      ? null
      : 'balanced_markov'
  );
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);

  // What-If Simulation Toggle & Parameters
  const [simulationEnabled, setSimulationEnabled] = useState(false);
  const [simArchetype, setSimArchetype] = useState<ArchetypeId>(
    result.latestSnapshot?.archetype ?? 'guarded_defensive'
  );
  const [simValence, setSimValence] = useState<number>(
    result.latestSnapshot?.shortTerm.valence ?? -0.4
  );
  const [simArousal, setSimArousal] = useState<number>(
    result.latestSnapshot?.shortTerm.arousal ?? 0.35
  );
  const [simDirectness, setSimDirectness] = useState<number>(
    result.latestSnapshot?.shortTerm.directness ?? -0.2
  );
  const [simLatencyZ, setSimLatencyZ] = useState<number>(
    result.latestSnapshot?.temporal.latencyZScore ?? 0.5
  );

  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'policy' | 'state' | 'dynamics' | 'timing'
  >('all');
  const [dropSlotIndex, setDropSlotIndex] = useState<number | null>(null);
  const [isCanvasHovered, setIsCanvasHovered] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [importNotice, setImportNotice] = useState<{
    kind: 'success' | 'error';
    message: string;
  } | null>(null);

  const nextIdRef = useRef(1);
  const dragPayloadRef = useRef<DragPayload | null>(null);
  const presetMenuRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!presetMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        presetMenuRef.current &&
        !presetMenuRef.current.contains(e.target as Node)
      ) {
        setPresetMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPresetMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [presetMenuOpen]);

  const isLiveApplied = Boolean(
    config.customPolicyTerms && config.customPolicyTerms.length > 0
  );

  const commitTerms = (
    nextTerms: PolicyEquationTerm[],
    presetId: string | null = null,
    forceApplyLive?: boolean
  ) => {
    setDraftTerms(nextTerms);
    setActivePresetId(presetId);
    const shouldPushLive = forceApplyLive ?? isLiveApplied;
    if (shouldPushLive) {
      onChangeConfig((prev) => ({
        ...prev,
        customPolicyTerms: nextTerms.length > 0 ? nextTerms : undefined,
      }));
    }
  };

  const handleToggleLiveApply = () => {
    if (isLiveApplied) {
      onChangeConfig((prev) => ({ ...prev, customPolicyTerms: undefined }));
    } else {
      const termsToApply =
        draftTerms.length > 0 ? draftTerms : DEFAULT_SANDBOX_TERMS;
      setDraftTerms(termsToApply);
      onChangeConfig((prev) => ({ ...prev, customPolicyTerms: termsToApply }));
    }
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = SANDBOX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const cloned = preset.terms.map((t) => ({
      ...t,
      id: `term_sb_${nextIdRef.current++}`,
    }));
    commitTerms(cloned, preset.id);
    setPresetMenuOpen(false);
  };

  const handleReset = () => {
    const cloned = DEFAULT_SANDBOX_TERMS.map((t) => ({
      ...t,
      id: `term_sb_${nextIdRef.current++}`,
    }));
    setDraftTerms(cloned);
    setActivePresetId('balanced_markov');
    onChangeConfig((prev) => ({ ...prev, customPolicyTerms: undefined }));
  };

  const handleToggleSimulation = () => {
    if (!simulationEnabled && result.latestSnapshot) {
      setSimArchetype(result.latestSnapshot.archetype);
      setSimValence(Number(result.latestSnapshot.shortTerm.valence.toFixed(2)));
      setSimArousal(Number(result.latestSnapshot.shortTerm.arousal.toFixed(2)));
      setSimDirectness(
        Number(result.latestSnapshot.shortTerm.directness.toFixed(2))
      );
      setSimLatencyZ(
        Number(result.latestSnapshot.temporal.latencyZScore.toFixed(2))
      );
    }
    setSimulationEnabled((prev) => !prev);
  };

  const handleSelectSimArchetype = (arch: ArchetypeId) => {
    const c = ARCHETYPE_META[arch].centroid;
    setSimArchetype(arch);
    setSimValence(c.valence);
    setSimArousal(c.arousal);
    setSimDirectness(c.directness);
    setSimLatencyZ(
      arch === 'withdrawn_low_bandwidth'
        ? 1.6
        : arch === 'volatile_high_arousal'
          ? -0.8
          : 0.1
    );
  };

  const insertVariableAt = (variable: PolicyVariableId, index: number) => {
    const meta = POLICY_VARIABLE_MAP[variable];
    const newTerm: PolicyEquationTerm = {
      id: `term_sb_${nextIdRef.current++}`,
      operator: '+',
      coefficient: meta.defaultCoefficient,
      variable,
      targetAction: 'auto',
    };
    const next = [...draftTerms];
    const clampedIdx = Math.max(0, Math.min(next.length, index));
    next.splice(clampedIdx, 0, newTerm);
    commitTerms(next, null);
  };

  const moveTermToSlot = (termId: string, targetSlot: number) => {
    const fromIdx = draftTerms.findIndex((t) => t.id === termId);
    if (fromIdx === -1) return;
    const next = [...draftTerms];
    const [moved] = next.splice(fromIdx, 1);
    const insertIdx = targetSlot > fromIdx ? targetSlot - 1 : targetSlot;
    const clampedIdx = Math.max(0, Math.min(next.length, insertIdx));
    next.splice(clampedIdx, 0, moved);
    if (clampedIdx === 0 && next[0].operator === '*') {
      next[0] = { ...next[0], operator: '+' };
    }
    commitTerms(next, null);
  };

  const shiftTerm = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= draftTerms.length) return;
    const next = [...draftTerms];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    if (next[0] && next[0].operator === '*') {
      next[0] = { ...next[0], operator: '+' };
    }
    commitTerms(next, null);
  };

  const updateTerm = (
    termId: string,
    patch: Partial<Omit<PolicyEquationTerm, 'id'>>
  ) => {
    const next = draftTerms.map((t) =>
      t.id === termId ? { ...t, ...patch } : t
    );
    commitTerms(next, null);
  };

  const removeTerm = (termId: string) => {
    const next = draftTerms.filter((t) => t.id !== termId);
    if (next[0] && next[0].operator === '*') {
      next[0] = { ...next[0], operator: '+' };
    }
    commitTerms(next, null);
  };

  const parseDropPayload = (e: React.DragEvent): DragPayload | null => {
    if (dragPayloadRef.current) return dragPayloadRef.current;
    const termId = e.dataTransfer.getData('application/x-cadence-term');
    if (termId) return { kind: 'term', termId };
    const varData =
      e.dataTransfer.getData('application/x-cadence-var') ||
      e.dataTransfer.getData('text/plain');
    if (varData && varData in POLICY_VARIABLE_MAP) {
      return { kind: 'palette', variable: varData as PolicyVariableId };
    }
    return null;
  };

  const handleDropAtSlot = (e: React.DragEvent, slotIdx: number) => {
    e.preventDefault();
    e.stopPropagation();
    const payload = parseDropPayload(e);
    setDropSlotIndex(null);
    setIsCanvasHovered(false);
    dragPayloadRef.current = null;
    if (!payload) return;

    if (payload.kind === 'palette') {
      insertVariableAt(payload.variable, slotIdx);
    } else {
      moveTermToSlot(payload.termId, slotIdx);
    }
  };

  const handleCanvasDrop = (e: React.DragEvent) => {
    handleDropAtSlot(e, draftTerms.length);
  };

  // Effective Snapshot & Result (real thread vs hypothetical Simulation mode)
  const effectiveSnapshot: StateSnapshot | null = useMemo(() => {
    const baseSnap = result.latestSnapshot;
    if (!baseSnap) return null;
    if (!simulationEnabled) return baseSnap;

    const c = ARCHETYPE_META[simArchetype].centroid;
    return {
      ...baseSnap,
      archetype: simArchetype,
      archetypeLabel: ARCHETYPE_META[simArchetype].label,
      shortTerm: {
        ...baseSnap.shortTerm,
        valence: simValence,
        arousal: simArousal,
        engagement: c.engagement,
        directness: simDirectness,
        trust: c.trust,
      },
      temporal: {
        ...baseSnap.temporal,
        latencyZScore: simLatencyZ,
      },
      driftVelocity: {
        ...baseSnap.driftVelocity,
        valence: Number(((simValence - baseSnap.baseline.valence) * result.config.alphaShort).toFixed(3)),
        arousal: Number(((simArousal - baseSnap.baseline.arousal) * result.config.alphaShort).toFixed(3)),
      },
    };
  }, [
    result.latestSnapshot,
    result.config.alphaShort,
    simArchetype,
    simArousal,
    simDirectness,
    simLatencyZ,
    simValence,
    simulationEnabled,
  ]);

  const effectiveResult: EngineResult = useMemo(() => {
    if (!simulationEnabled || !effectiveSnapshot) return result;
    return {
      ...result,
      latestSnapshot: effectiveSnapshot,
    };
  }, [effectiveSnapshot, result, simulationEnabled]);

  // Base Markov Q0 map for the active (real or simulated) state
  const baseQByAction = useMemo(() => {
    const map: Record<ActionStrategyId, number> = {
      validate_empathize: 0,
      direct_clarify: 0,
      mirror_pace: 0,
      strategic_space: 0,
      deescalate_anchor: 0,
      playful_reframe: 0,
    };

    if (!simulationEnabled && result.recommendation) {
      for (const act of result.recommendation.rankedActions) {
        map[act.action] = act.baseExpectedUtility;
      }
      return map;
    }

    const s = effectiveSnapshot?.archetype ?? 'analytical_neutral';
    for (const a of ACTION_STRATEGIES) {
      const dist = result.transitions.probabilitiesByAction[a][s];
      let q = 0;
      for (const sPrime of ARCHETYPE_IDS) {
        q += dist[sPrime] * result.rewardVector[sPrime];
      }
      map[a] = q;
    }
    return map;
  }, [
    effectiveSnapshot,
    result.recommendation,
    result.rewardVector,
    result.transitions.probabilitiesByAction,
    simulationEnabled,
  ]);

  const simulation = useMemo(() => {
    if (!effectiveSnapshot || !result.recommendation) return null;

    const baseSorted = [...ACTION_STRATEGIES].sort(
      (a, b) => baseQByAction[b] - baseQByAction[a]
    );
    const defaultWinner = baseSorted[0];

    const evals = ACTION_STRATEGIES.map((action) => {
      const baseQ = baseQByAction[action];
      const evaluated = evaluatePolicyEquation(
        draftTerms,
        action,
        baseQ,
        effectiveSnapshot
      );
      return {
        action,
        label: t.actions[action].label,
        baseQ,
        sandboxScore: evaluated.totalScore,
        termContributions: evaluated.termContributions,
      };
    });

    const maxScore = Math.max(...evals.map((e) => e.sandboxScore));
    const exps = evals.map((e) => Math.exp((e.sandboxScore - maxScore) * 5.0));
    const sumExp = exps.reduce((acc, v) => acc + v, 0);

    const ranked = evals
      .map((item, idx) => ({
        ...item,
        confidence: sumExp > 0 ? exps[idx] / sumExp : 1 / evals.length,
      }))
      .sort((a, b) => b.sandboxScore - a.sandboxScore);

    const sandboxWinner = ranked[0].action;
    const contribMap = new Map(
      ranked[0].termContributions.map((c) => [c.termId, c.contribution])
    );

    return {
      defaultWinner,
      sandboxWinner,
      flipped: defaultWinner !== sandboxWinner,
      ranked,
      topContribMap: contribMap,
    };
  }, [baseQByAction, draftTerms, effectiveSnapshot, result.recommendation, t.actions]);

  const archetypeCentroids = useMemo(() => {
    const map = {} as Record<ArchetypeId, StateVector5D>;
    for (const id of ARCHETYPE_IDS) {
      map[id] = ARCHETYPE_META[id].centroid;
    }
    return map;
  }, []);

  const sandboxModel = useMemo(
    () =>
      computeSandboxMarkovModel(
        draftTerms,
        effectiveResult,
        archetypeCentroids,
        baseQByAction
      ),
    [archetypeCentroids, baseQByAction, draftTerms, effectiveResult]
  );

  const rolloutTrajectory = useMemo(() => {
    if (!simulationEnabled || !effectiveSnapshot) return [];
    return computeMultiStepRollout(
      sandboxModel.inducedMatrix,
      effectiveSnapshot.archetype,
      4
    );
  }, [effectiveSnapshot, sandboxModel.inducedMatrix, simulationEnabled]);

  const handleCopyEquationJson = async () => {
    try {
      const bundle = buildSandboxExportBundle(
        config,
        effectiveResult,
        sandboxModel,
        effectiveSnapshot?.archetype ?? null,
        draftTerms
      );
      await navigator.clipboard.writeText(JSON.stringify(bundle, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleExportBundle = () => {
    const bundle = buildSandboxExportBundle(
      config,
      effectiveResult,
      sandboxModel,
      effectiveSnapshot?.archetype ?? null,
      draftTerms
    );
    const jsonText = JSON.stringify(bundle, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const safeGoal = config.goal.replace(/[^a-z0-9_-]/gi, '-');
    anchor.href = url;
    anchor.download = `cadence-markov-${safeGoal}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setImportNotice({
      kind: 'success',
      message: `${draftTerms.length} ${draftTerms.length === 1 ? sbUi.termSingular : sbUi.termsSuffix} — ${sbUi.exportedNotice}`,
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setImportNotice({ kind: 'error', message: sbUi.importReadError });
      return;
    }

    try {
      const text = await file.text();
      const parsed = parseImportedSandboxBundle(text);
      if (!parsed.ok) {
        // parsed.error is an English diagnostic; show the localised message.
        setImportNotice({ kind: 'error', message: sbUi.importReadError });
        return;
      }

      const clonedTerms = parsed.terms.map((term) => ({
        ...term,
        id: `term_imp_${nextIdRef.current++}`,
      }));

      setDraftTerms(clonedTerms);
      setActivePresetId(null);
      onChangeConfig((prev) => ({
        ...prev,
        ...parsed.configPatch,
        customPolicyTerms: clonedTerms,
      }));
      setImportNotice({
        kind: 'success',
        message: `${file.name}: ${parsed.summary}`,
      });
    } catch {
      setImportNotice({
        kind: 'error',
        message: sbUi.importReadError,
      });
    }
  };

  const categoryOptions = useMemo(() => {
    const allOpts: Array<{
      id: 'all' | 'policy' | 'state' | 'dynamics' | 'timing';
      label: string;
    }> = [
      { id: 'all', label: isSimple ? sbUi.categories.allSimple : sbUi.categories.allAdvanced },
      { id: 'policy', label: isSimple ? sbUi.categories.policySimple : sbUi.categories.policyAdvanced },
      { id: 'state', label: isSimple ? sbUi.categories.stateSimple : sbUi.categories.stateAdvanced },
      { id: 'dynamics', label: isSimple ? sbUi.categories.dynamicsSimple : sbUi.categories.dynamicsAdvanced },
      { id: 'timing', label: isSimple ? sbUi.categories.timingSimple : sbUi.categories.timingAdvanced },
    ];
    return isSimple ? allOpts.filter((o) => o.id !== 'policy') : allOpts;
  }, [isSimple, sbUi.categories]);

  const effectiveCategory =
    isSimple && categoryFilter === 'policy' ? 'all' : categoryFilter;

  const filteredVariables = useMemo(() => {
    const base = isSimple
      ? POLICY_VARIABLES.filter((v) => v.id !== 'markov_utility')
      : POLICY_VARIABLES;
    if (effectiveCategory === 'all') return base;
    return base.filter((v) => v.category === effectiveCategory);
  }, [effectiveCategory, isSimple]);

  const activePreset = SANDBOX_PRESETS.find((p) => p.id === activePresetId) ?? null;
  const activePresetCopy = activePreset ? sb.presets[activePreset.id] : null;

  const equationPreview = useMemo(() => {
    if (!isSimple) {
      return formatEquationString(draftTerms, mode);
    }
    if (draftTerms.length === 0) {
      return sbUi.dropSubSimple;
    }
    const parts = draftTerms.map((term, idx) => {
      const label = sb.variables[term.variable].simpleLabel;
      const coeff = term.coefficient.toFixed(2);
      const targetSuffix =
        term.targetAction === 'auto'
          ? ''
          : ` [${t.actions[term.targetAction].shortLabel}]`;
      const op =
        idx === 0 && term.operator === '+'
          ? ''
          : term.operator === '*'
            ? ' × '
            : ` ${term.operator} `;
      return `${op}${coeff}·${label}${targetSuffix}`;
    });
    return `${parts.join('').trim()}`;
  }, [draftTerms, isSimple, mode, sb.variables, sbUi.dropSubSimple, t.actions]);

  return (
    <div className="space-y-5">
      {/* Top Bar: Preset Library Dropdown + Simulation Toggle + Apply Actions */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-base font-semibold tracking-[-0.01em] text-slate-950 inline-flex items-center gap-2">
              <span>
                {isSimple
                  ? t.sandbox.titleSimplified
                  : t.sandbox.titleTechnical}
              </span>
              {isSimple && (
                <InfoTooltip
                  text={full.tooltips.formulaSandbox}
                  label={t.sandbox.titleSimplified}
                />
              )}
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl">
              {isSimple
                ? t.sandbox.subtitleSimplified
                : t.sandbox.subtitleTechnical}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Hidden JSON File Picker */}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            {/* Preset Library Dropdown */}
            <div className="relative" ref={presetMenuRef}>
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={presetMenuOpen}
                onClick={() => setPresetMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#F6F7F9] hover:bg-[#ECEFF3] border border-[#E4E7EC] rounded-lg text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Library className="w-3.5 h-3.5 text-slate-600" />
                <span>
                  {t.sandbox.presetLibrary}:{' '}
                  <span className="font-semibold text-blue-700">
                    {activePresetCopy
                      ? isSimple
                        ? activePresetCopy.simpleName
                        : activePresetCopy.advancedName
                      : isSimple
                        ? t.sandbox.customRule
                        : t.sandbox.customEquation}
                  </span>
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-600 transition-transform ${
                    presetMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {presetMenuOpen && (
                <div
                  role="listbox"
                  aria-label={t.sandbox.presetLibrary}
                  className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E4E7EC] rounded-xl shadow-lg p-1.5 z-30 max-h-[380px] overflow-y-auto"
                >
                  <div className="px-3 py-2 border-b border-[#F1F3F6] text-[11px] font-medium text-slate-600">
                    {isSimple
                      ? sbUi.choosePresetSimple
                      : sbUi.choosePresetAdvanced}
                  </div>
                  <div className="py-1 space-y-0.5">
                    {SANDBOX_PRESETS.map((preset) => {
                      const selected = preset.id === activePresetId;
                      const presetCopy = sb.presets[preset.id];
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => handleSelectPreset(preset.id)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                            selected
                              ? 'bg-blue-50/70 text-slate-950'
                              : 'hover:bg-[#F6F7F9] text-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-slate-950">
                                {isSimple
                                  ? presetCopy.simpleName
                                  : presetCopy.advancedName}
                              </span>
                              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                {preset.terms.length} {preset.terms.length === 1 ? sbUi.termSingular : sbUi.termsSuffix}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                              {presetCopy.summary}
                            </p>
                          </div>
                          {selected && (
                            <Check className="w-3.5 h-3.5 text-blue-700 shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Simulation Toggle Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={simulationEnabled}
              onClick={handleToggleSimulation}
              className={`inline-flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                simulationEnabled
                  ? 'bg-blue-50 border-blue-200 text-blue-900'
                  : 'bg-white border-[#E4E7EC] text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>
                {isSimple
                  ? t.sandbox.simulationSimplified
                  : t.sandbox.simulationTechnical}
              </span>
              <span
                aria-hidden="true"
                className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                  simulationEnabled ? 'bg-blue-600 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
              </span>
            </button>

            {/* Export Markov + Formula JSON */}
            <button
              type="button"
              onClick={handleExportBundle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E4E7EC] rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              {t.sandbox.exportJson}
            </button>

            {/* Import Markov + Formula JSON */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E4E7EC] rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              {t.sandbox.importJson}
            </button>

            {!isSimple && (
              <button
                type="button"
                onClick={handleCopyEquationJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E4E7EC] rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedJson ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedJson ? t.sandbox.copiedJson : t.sandbox.copyJson}
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#E4E7EC] rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.sandbox.reset}
            </button>

            <button
              type="button"
              onClick={handleToggleLiveApply}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isLiveApplied
                  ? 'bg-slate-950 text-white hover:bg-slate-800'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isLiveApplied && <Check className="w-3.5 h-3.5 text-emerald-400" />}
              {isLiveApplied
                ? isSimple
                  ? t.sandbox.activeSimplified
                  : t.sandbox.activeTechnical
                : isSimple
                  ? t.sandbox.applySimplified
                  : t.sandbox.applyTechnical}
            </button>
          </div>
        </div>

        {/* Inline Export / Import Status Feedback */}
        {importNotice && (
          <div
            className={`px-3.5 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-3 ${
              importNotice.kind === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <span>{importNotice.message}</span>
            <button
              type="button"
              onClick={() => setImportNotice(null)}
              aria-label="Dismiss notice"
              className="p-0.5 hover:opacity-70 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Active Preset Summary Line */}
        {activePresetCopy && (
          <div className="pt-3 border-t border-[#F1F3F6] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              <span className="font-medium text-slate-800">
                {isSimple ? activePresetCopy.simpleName : activePresetCopy.advancedName}:
              </span>{' '}
              {activePresetCopy.summary}
            </span>
            <span className="font-mono tabular-nums text-[11px]">
              {draftTerms.length} {draftTerms.length === 1 ? sbUi.termSingular : sbUi.termsSuffix}
            </span>
          </div>
        )}
      </div>

      {/* Expandable What-If Behavioral Simulation Panel (when Simulation Toggle is ON) */}
      {simulationEnabled && (
        <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-950">
                {isSimple
                  ? t.sandbox.simPanelTitleSimplified
                  : t.sandbox.simPanelTitleTechnical}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {isSimple ? sbUi.simDescSimple : sbUi.simDescAdvanced}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F3F6] rounded-lg">
              {ARCHETYPE_IDS.map((arch) => (
                <button
                  key={arch}
                  type="button"
                  onClick={() => handleSelectSimArchetype(arch)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    simArchetype === arch
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {t.archetypes[arch].shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">
                  {isSimple ? full.signals.positivity : sb.variables.valence.advancedLabel}
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-950">
                  {simValence >= 0 ? '+' : ''}
                  {simValence.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={simValence}
                onChange={(e) => setSimValence(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">
                  {isSimple ? full.signals.urgency : sb.variables.arousal.advancedLabel}
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-950">
                  {simArousal >= 0 ? '+' : ''}
                  {simArousal.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={simArousal}
                onChange={(e) => setSimArousal(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">
                  {isSimple ? full.signals.directness : sb.variables.directness.advancedLabel}
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-950">
                  {simDirectness >= 0 ? '+' : ''}
                  {simDirectness.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={simDirectness}
                onChange={(e) => setSimDirectness(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">
                  {isSimple ? sb.variables.latency_z.simpleLabel : sb.variables.latency_z.advancedLabel}
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-950">
                  {simLatencyZ >= 0 ? '+' : ''}
                  {simLatencyZ.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={-2.5}
                max={2.5}
                step={0.1}
                value={simLatencyZ}
                onChange={(e) => setSimLatencyZ(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
          </div>

          {rolloutTrajectory.length > 0 && (
            <div className="pt-4 border-t border-[#E4E7EC]">
              <div className="flex items-center justify-between mb-2.5 text-xs">
                <span className="font-semibold text-slate-900">
                  {isSimple ? sbUi.rolloutSimple : sbUi.rolloutAdvanced} ({t.archetypes[simArchetype].shortLabel})
                </span>
                <span className="text-slate-600">
                  {t.archetypes.receptive_warm.shortLabel} / {t.archetypes.volatile_high_arousal.shortLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {rolloutTrajectory.map((dist, idx) => {
                  const receptivePct = (dist.receptive_warm * 100).toFixed(1);
                  const volatilePct = (dist.volatile_high_arousal * 100).toFixed(1);
                  const topNext = [...ARCHETYPE_IDS].sort((a, b) => dist[b] - dist[a])[0];
                  return (
                    <div
                      key={idx}
                      className="bg-[#F6F7F9] rounded-lg px-3.5 py-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between font-mono tabular-nums text-[11px] text-slate-600">
                        <span>{isSimple ? `${sbUi.turnPrefix}${idx + 1}` : `t+${idx + 1}`}</span>
                        <span className="text-slate-900 font-semibold font-sans">
                          {t.archetypes[topNext].shortLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between font-mono tabular-nums text-[11px]">
                        <span className="text-emerald-700">{sbUi.warmLabel} {receptivePct}%</span>
                        <span className="text-rose-700">{sbUi.volatileLabel} {volatilePct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main 12-Column Builder Stage */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 4 Columns: Draggable Variable Palette */}
        <aside className="xl:col-span-4 bg-white border border-[#E4E7EC] rounded-xl p-5 space-y-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-950">
              {isSimple
                ? t.sandbox.variablesTitleSimplified
                : t.sandbox.variablesTitleTechnical}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isSimple ? sbUi.dragHintSimple : sbUi.dragHintAdvanced}
            </p>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-[#F1F3F6] rounded-lg">
            {categoryOptions.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  effectiveCategory === cat.id
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-0.5">
            {filteredVariables.map((v) => {
              const varCopy = sb.variables[v.id];
              const liveVal =
                v.id === 'markov_utility' && simulation
                  ? baseQByAction[simulation.sandboxWinner]
                  : getRawVariableValue(v.id, effectiveSnapshot, 0);

              return (
                <div
                  key={v.id}
                  draggable
                  onDragStart={(e) => {
                    dragPayloadRef.current = { kind: 'palette', variable: v.id };
                    e.dataTransfer.effectAllowed = 'copy';
                    e.dataTransfer.setData('application/x-cadence-var', v.id);
                    e.dataTransfer.setData('text/plain', v.id);
                  }}
                  onDragEnd={() => {
                    dragPayloadRef.current = null;
                    setDropSlotIndex(null);
                    setIsCanvasHovered(false);
                  }}
                  className="bg-[#F6F7F9] hover:bg-[#ECEFF3] rounded-lg px-3.5 py-3 transition-colors cursor-grab active:cursor-grabbing select-none"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <GripVertical className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-slate-950">
                            {isSimple ? varCopy.simpleLabel : varCopy.advancedLabel}
                          </span>
                          {!isSimple && (
                            <span className="font-mono text-[11px] font-medium text-blue-700" dir="ltr">
                              {v.symbol}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                          {isSimple ? varCopy.simpleDesc : varCopy.advancedDesc}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => insertVariableAt(v.id, draftTerms.length)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white border border-[#E4E7EC] rounded-md text-slate-700 hover:text-slate-950 hover:border-slate-400 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      {sbUi.addBtn}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 mt-2 pl-5.5">
                    <span>
                      {simulationEnabled
                        ? sbUi.simulatedShort
                        : sbUi.currentShort}{' '}
                      <span className="text-slate-900 font-semibold" dir="ltr">
                        {liveVal >= 0 ? '+' : ''}
                        {liveVal.toFixed(2)}
                      </span>
                    </span>
                    {!isSimple && (
                      <span dir="ltr">
                        {sbUi.rangeLabel} {v.rangeLabel}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Right 8 Columns: Interactive Equation Canvas */}
        <section className="xl:col-span-8 space-y-5">
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-950">
                  {isSimple
                    ? t.sandbox.equationTitleSimplified
                    : t.sandbox.equationTitleTechnical}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isSimple ? sbUi.dropSubSimple : sbUi.dragHintAdvanced}
                </p>
              </div>
              <span className="font-mono tabular-nums text-xs text-slate-600">
                {draftTerms.length} {draftTerms.length === 1 ? sbUi.termSingular : sbUi.termsSuffix}
              </span>
            </div>

            {/* Live Formatted Expression Banner */}
            <div
              dir={isSimple ? undefined : 'ltr'}
              className="bg-[#F6F7F9] rounded-lg px-4 py-3 font-mono text-xs text-slate-900 overflow-x-auto whitespace-nowrap"
            >
              {equationPreview}
            </div>

            {/* Drop Canvas */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsCanvasHovered(true);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setIsCanvasHovered(false);
                  setDropSlotIndex(null);
                }
              }}
              onDrop={handleCanvasDrop}
              className={`rounded-xl border border-dashed p-4 transition-colors min-h-[190px] ${
                isCanvasHovered
                  ? 'border-blue-500 bg-blue-50/40'
                  : 'border-[#CBD5E1] bg-[#FAFBFD]'
              }`}
            >
              {draftTerms.length === 0 ? (
                <div className="h-[150px] flex flex-col items-center justify-center text-center px-4">
                  <p className="text-sm font-medium text-slate-700">
                    {isSimple ? sbUi.dropHintSimple : sbUi.dropHintAdvanced}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {isSimple ? sbUi.dropSubSimple : sbUi.dropSubAdvanced}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Leading insertion slot (slot 0) */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDropSlotIndex(0);
                    }}
                    onDrop={(e) => handleDropAtSlot(e, 0)}
                    className={`rounded-lg transition-all flex items-center justify-center text-[11px] font-medium ${
                      dropSlotIndex === 0
                        ? 'h-9 bg-blue-100 border border-blue-400 text-blue-800'
                        : 'h-2 bg-transparent'
                    }`}
                  >
                    {dropSlotIndex === 0 ? sbUi.dropFirst : null}
                  </div>

                  {draftTerms.map((term, idx) => {
                    const meta = POLICY_VARIABLE_MAP[term.variable];
                    const varCopy = sb.variables[term.variable];
                    const rawVal =
                      term.variable === 'markov_utility' && simulation
                        ? baseQByAction[simulation.sandboxWinner]
                        : getRawVariableValue(term.variable, effectiveSnapshot, 0);
                    const topContrib = simulation?.topContribMap.get(term.id) ?? 0;

                    return (
                      <React.Fragment key={term.id}>
                        <div className="bg-white border border-[#E4E7EC] rounded-xl p-4 space-y-3">
                          {/* Draggable Header Bar */}
                          <div
                            draggable
                            onDragStart={(e) => {
                              dragPayloadRef.current = {
                                kind: 'term',
                                termId: term.id,
                              };
                              e.dataTransfer.effectAllowed = 'move';
                              e.dataTransfer.setData(
                                'application/x-cadence-term',
                                term.id
                              );
                            }}
                            onDragEnd={() => {
                              dragPayloadRef.current = null;
                              setDropSlotIndex(null);
                              setIsCanvasHovered(false);
                            }}
                            className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#F1F3F6] cursor-grab active:cursor-grabbing select-none"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <GripVertical className="w-4 h-4 text-slate-500 shrink-0" />
                              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                0{idx + 1}
                              </span>
                              <span className="font-display text-xs font-semibold text-slate-950 truncate">
                                {isSimple
                                  ? varCopy.simpleLabel
                                  : varCopy.advancedLabel}
                              </span>
                              {!isSimple && (
                                <span className="font-mono text-xs text-blue-700 font-medium" dir="ltr">
                                  {meta.symbol}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {/* Operator Switch */}
                              <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F3F6] rounded-md mr-1" dir="ltr">
                                {OPERATORS.map(({ op, label }) => {
                                  const disabled = idx === 0 && op === '*';
                                  return (
                                    <button
                                      key={op}
                                      type="button"
                                      disabled={disabled}
                                      onClick={() =>
                                        updateTerm(term.id, { operator: op })
                                      }
                                      className={`w-6 h-6 text-xs font-mono font-semibold rounded transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                                        term.operator === op
                                          ? 'bg-white text-slate-950 shadow-xs'
                                          : 'text-slate-600 hover:text-slate-950'
                                      }`}
                                    >
                                      {label}
                                    </button>
                                  );
                                })}
                              </div>

                              <button
                                type="button"
                                onClick={() => shiftTerm(idx, -1)}
                                disabled={idx === 0}
                                aria-label="Move term up"
                                className="p-1 text-slate-600 hover:text-slate-950 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowLeft className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => shiftTerm(idx, 1)}
                                disabled={idx === draftTerms.length - 1}
                                aria-label="Move term down"
                                className="p-1 text-slate-600 hover:text-slate-950 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeTerm(term.id)}
                                aria-label="Remove term"
                                className="p-1 text-slate-500 hover:text-rose-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Controls Grid: Weight Slider + Target Action */}
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-xs">
                            <div className="md:col-span-6 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-600 font-medium">
                                  {isSimple ? sbUi.multiplierSimple : sbUi.weightAdvanced}
                                </span>
                                <input
                                  type="number"
                                  aria-label={isSimple ? sbUi.multiplierSimple : sbUi.weightAdvanced}
                                  min={-2}
                                  max={2}
                                  step={0.05}
                                  value={term.coefficient}
                                  onChange={(e) => {
                                    const val = parseFloat(e.target.value);
                                    if (!Number.isNaN(val)) {
                                      updateTerm(term.id, {
                                        coefficient: Math.max(-2, Math.min(2, val)),
                                      });
                                    }
                                  }}
                                  className="w-18 text-right font-mono tabular-nums text-xs border border-[#E4E7EC] rounded-md px-2 py-0.5 bg-[#F6F7F9] text-slate-950 focus:outline-none focus:border-blue-600"
                                />
                              </div>
                              <input
                                type="range"
                                aria-label={isSimple ? sbUi.multiplierSimple : sbUi.weightAdvanced}
                                min={-2}
                                max={2}
                                step={0.05}
                                value={term.coefficient}
                                onChange={(e) =>
                                  updateTerm(term.id, {
                                    coefficient: parseFloat(e.target.value),
                                  })
                                }
                                className="w-full"
                              />
                            </div>

                            <div className="md:col-span-6 space-y-1.5">
                              <label className="block text-slate-600 font-medium">
                                {isSimple ? sbUi.scopeSimple : sbUi.scopeAdvanced}
                              </label>
                              <select
                                aria-label={isSimple ? sbUi.scopeSimple : sbUi.scopeAdvanced}
                                value={term.targetAction}
                                onChange={(e) =>
                                  updateTerm(term.id, {
                                    targetAction: e.target.value as
                                      | ActionStrategyId
                                      | 'auto',
                                  })
                                }
                                className="w-full text-xs bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer"
                              >
                                <option value="auto">
                                  {isSimple ? sbUi.autoSimple : sbUi.autoAdvanced}
                                </option>
                                {ACTION_STRATEGIES.map((act) => (
                                  <option key={act} value={act}>
                                    {t.actions[act].label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Live Term Telemetry Readout */}
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 pt-1">
                            <span>
                              {simulationEnabled
                                ? isSimple
                                  ? sbUi.inputSimSimple
                                  : sbUi.inputSimAdvanced
                                : isSimple
                                  ? sbUi.inputNowSimple
                                  : sbUi.inputNowAdvanced}{' '}
                              <span className="font-mono tabular-nums font-medium text-slate-800" dir="ltr">
                                {rawVal >= 0 ? '+' : ''}
                                {rawVal.toFixed(2)}
                              </span>
                            </span>
                            {simulation && (
                              <span>
                                {isSimple ? sbUi.contribSimple : sbUi.contribAdvanced}{' '}
                                <span
                                  dir="ltr"
                                  className={`font-mono tabular-nums font-semibold ${
                                    topContrib >= 0 ? 'text-blue-700' : 'text-rose-700'
                                  }`}
                                >
                                  {topContrib >= 0 ? '+' : ''}
                                  {topContrib.toFixed(3)}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Insertion slot after each term */}
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setDropSlotIndex(idx + 1);
                          }}
                          onDrop={(e) => handleDropAtSlot(e, idx + 1)}
                          className={`rounded-lg transition-all flex items-center justify-center text-[11px] font-medium ${
                            dropSlotIndex === idx + 1
                              ? 'h-9 bg-blue-100 border border-blue-400 text-blue-800'
                              : 'h-2.5 bg-transparent'
                          }`}
                        >
                          {dropSlotIndex === idx + 1 ? sbUi.dropHere : null}
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Real-Time D3.js Markov Transition Graph + Live 6-Strategy Comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7">
          <MarkovTransitionGraph
            result={effectiveResult}
            sandboxModel={sandboxModel}
            sandboxWinner={simulation?.sandboxWinner ?? 'validate_empathize'}
          />
        </div>

        <div className="xl:col-span-5 flex flex-col">
          {simulation ? (
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-5 flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E4E7EC] pb-5 border-b border-[#E4E7EC]">
                  <div className="pb-3 sm:pb-0 sm:pr-4">
                    <div className="text-xs text-slate-600">
                      {isSimple ? sbUi.defaultPick : sbUi.baseMarkov}
                    </div>
                    <div className="font-display text-sm font-semibold text-slate-950 mt-1">
                      {t.actions[simulation.defaultWinner].shortLabel}
                    </div>
                  </div>
                  <div className="py-3 sm:py-0 sm:px-4">
                    <div className="text-xs text-slate-600">
                      {isSimple ? sbUi.sandboxPick : sbUi.sandboxWinner}
                    </div>
                    <div className="font-display text-sm font-semibold text-blue-700 mt-1">
                      {t.actions[simulation.sandboxWinner].shortLabel}
                    </div>
                  </div>
                  <div className="pt-3 sm:pt-0 sm:pl-4">
                    <div className="text-xs text-slate-600">
                      {isSimple ? sbUi.statusLabel : sbUi.policyDelta}
                    </div>
                    <div
                      className={`font-display text-sm font-semibold mt-1 ${
                        simulation.flipped ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {simulation.flipped
                        ? isSimple
                          ? sbUi.flippedMove
                          : sbUi.overridesBase
                        : isSimple
                          ? sbUi.sameMove
                          : sbUi.matchesBase}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-sm font-semibold text-slate-950">
                      {simulationEnabled
                        ? isSimple
                          ? sbUi.simRankingsSimple
                          : sbUi.simRankingsAdvanced
                        : isSimple
                          ? t.sandbox.rankingsTitleSimplified
                          : t.sandbox.rankingsTitleTechnical}
                    </h3>
                    <span className="text-xs text-slate-600">
                      {simulationEnabled
                        ? isSimple
                          ? sbUi.simActiveSimple
                          : sbUi.simActiveAdvanced
                        : isLiveApplied
                          ? isSimple
                            ? sbUi.liveSummary
                            : sbUi.liveApp
                          : isSimple
                            ? sbUi.previewSimple
                            : sbUi.previewAdvanced}
                    </span>
                  </div>

                  <div className="divide-y divide-[#F1F3F6] text-xs">
                    {simulation.ranked.map((row, idx) => {
                      const barPct = Math.max(
                        4,
                        Math.min(100, row.confidence * 100)
                      );
                      return (
                        <div
                          key={row.action}
                          className="py-2.5 grid grid-cols-12 items-center gap-2.5"
                        >
                          <div
                            className={`${
                              isSimple ? 'col-span-6' : 'col-span-5'
                            } flex items-center gap-2 min-w-0`}
                          >
                            <span className="font-mono text-[11px] tabular-nums text-slate-500">
                              0{idx + 1}
                            </span>
                            <span
                              className={`truncate ${
                                idx === 0
                                  ? 'font-semibold text-slate-950'
                                  : 'text-slate-700'
                              }`}
                            >
                              {row.label}
                            </span>
                          </div>

                          {!isSimple && (
                            <div
                              dir="ltr"
                              className="col-span-2 text-right font-mono tabular-nums text-[11px] text-slate-600"
                            >
                              {row.baseQ >= 0 ? '+' : ''}
                              {row.baseQ.toFixed(2)}
                            </div>
                          )}

                          <div
                            className={`${
                              isSimple ? 'col-span-4' : 'col-span-3'
                            } h-1.5 bg-[#ECEFF3] rounded-full overflow-hidden`}
                          >
                            <div
                              className={`h-full rounded-full transition-all duration-200 ${
                                idx === 0 ? 'bg-blue-600' : 'bg-slate-400'
                              }`}
                              style={{ width: `${barPct}%` }}
                            />
                          </div>

                          <div className="col-span-2 text-right font-mono tabular-nums" dir="ltr">
                            <span
                              className={
                                idx === 0
                                  ? 'font-semibold text-blue-700'
                                  : 'text-slate-900'
                              }
                            >
                              {row.sandboxScore >= 0 ? '+' : ''}
                              {row.sandboxScore.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4E7EC] text-xs text-slate-600 leading-relaxed">
                {simulationEnabled
                  ? isSimple
                    ? sbUi.simFooterSimple
                    : sbUi.simFooterAdvanced
                  : isSimple
                    ? sbUi.liveFooterSimple
                    : sbUi.liveFooterAdvanced}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 text-xs text-slate-600">
              {full.plainExtra.emptyBody}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
