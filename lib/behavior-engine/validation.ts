import { DEFAULT_FORMULA_WEIGHTS } from './extractors';
import { isValidLanguageCode } from './i18n-core';
import type { ArchetypeId, EngineConfig, FormulaWeights, PolicyGoal } from './types';

export const ARCHETYPE_ID_LIST: ArchetypeId[] = [
  'receptive_warm',
  'analytical_neutral',
  'guarded_defensive',
  'withdrawn_low_bandwidth',
  'volatile_high_arousal',
];

export const VALID_GOALS = new Set<PolicyGoal>([
  'build_rapport',
  'de_escalate',
  'extract_clarity',
  'maintain_equilibrium',
]);

/** Allowed ranges for every tunable formula weight. All weights are non-negative except the
 *  negation factor, so weighted means can never have a zero or negative denominator. */
export const FORMULA_WEIGHT_BOUNDS: Record<keyof FormulaWeights, [number, number]> = {
  intensifierMultiplier: [1.0, 2.5],
  negationFlipFactor: [-1.0, 0.0],
  emojiValenceWeight: [0.0, 1.5],
  arousalExclamationWeight: [0.0, 1.5],
  arousalCapsWeight: [0.0, 1.5],
  arousalUrgencyWeight: [0.0, 1.5],
  arousalBurstinessWeight: [0.0, 1.5],
  engagementEffortWeight: [0.0, 1.5],
  engagementQuestionWeight: [0.0, 1.5],
  engagementLatencyWeight: [0.0, 1.5],
  hedgingPenaltyMultiplier: [0.2, 5.0],
  imperativeBoost: [0.0, 1.0],
  trustLsmWeight: [0.0, 1.5],
  trustOpennessWeight: [0.0, 1.5],
  trustValenceWeight: [0.0, 1.5],
};

export const HYPERPARAMETER_BOUNDS = {
  alphaShort: [0.05, 0.95] as [number, number],
  alphaBase: [0.01, 0.5] as [number, number],
  driftWindow: [2, 20] as [number, number],
  laplaceLambda: [0.05, 10] as [number, number],
};

export const DEFAULT_HYPERPARAMETERS = {
  alphaShort: 0.5,
  alphaBase: 0.05,
  driftWindow: 4,
  laplaceLambda: 1.0,
};

export function clampValue(x: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, x));
}

function finiteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

/** Keeps only known, finite weights, clamped to their bounds, merged over the defaults. */
export function sanitizeFormulaWeights(raw: unknown): Partial<FormulaWeights> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const out: Partial<FormulaWeights> = {};
  let count = 0;
  (Object.keys(FORMULA_WEIGHT_BOUNDS) as Array<keyof FormulaWeights>).forEach((key) => {
    const v = obj[key];
    if (finiteNumber(v)) {
      const [min, max] = FORMULA_WEIGHT_BOUNDS[key];
      out[key] = clampValue(v, min, max);
      count += 1;
    }
  });
  if (count === 0) return undefined;
  return { ...DEFAULT_FORMULA_WEIGHTS, ...out };
}

/** Keeps only known archetype keys with finite values, clamped to [-1, 1]. */
export function sanitizeRewardOverrides(
  raw: unknown
): Partial<Record<ArchetypeId, number>> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<ArchetypeId, number>> = {};
  let count = 0;
  for (const arch of ARCHETYPE_ID_LIST) {
    const v = obj[arch];
    if (finiteNumber(v)) {
      out[arch] = clampValue(v, -1, 1);
      count += 1;
    }
  }
  return count > 0 ? out : undefined;
}

function clampHyper(v: unknown, key: keyof typeof HYPERPARAMETER_BOUNDS): number {
  const [min, max] = HYPERPARAMETER_BOUNDS[key];
  if (!finiteNumber(v)) return DEFAULT_HYPERPARAMETERS[key];
  const clamped = clampValue(v, min, max);
  return key === 'driftWindow' ? Math.round(clamped) : clamped;
}

/**
 * Defensive normalisation applied by the engine itself, so every caller (UI, API, imports,
 * tests) gets the same guarantees: hyperparameters in range, finite bounded weights and rewards.
 */
export function normalizeEngineConfig(config: EngineConfig): EngineConfig {
  return {
    ...config,
    alphaShort: clampHyper(config.alphaShort, 'alphaShort'),
    alphaBase: clampHyper(config.alphaBase, 'alphaBase'),
    driftWindow: clampHyper(config.driftWindow, 'driftWindow'),
    laplaceLambda: clampHyper(config.laplaceLambda, 'laplaceLambda'),
    goal: VALID_GOALS.has(config.goal) ? config.goal : 'build_rapport',
    language: isValidLanguageCode(config.language) ? config.language : 'en',
    formula: config.formula ? sanitizeFormulaWeights(config.formula) : undefined,
    rewardOverrides: config.rewardOverrides
      ? sanitizeRewardOverrides(config.rewardOverrides)
      : undefined,
  };
}
