import { DEFAULT_FORMULA_WEIGHTS } from './extractors';
import { isValidLanguageCode } from './i18n';
import type {
  ActionStrategyId,
  ArchetypeId,
  EngineConfig,
  EngineResult,
  FormulaWeights,
  LanguageCode,
  PolicyEquationTerm,
  PolicyGoal,
  PolicyVariableId,
  StateSnapshot,
  StateVector5D,
} from './types';

export interface PolicyVariableMeta {
  id: PolicyVariableId;
  symbol: string;
  technicalLabel: string;
  simplifiedLabel: string;
  category: 'policy' | 'state' | 'dynamics' | 'timing';
  rangeLabel: string;
  defaultCoefficient: number;
  technicalDescription: string;
  simplifiedDescription: string;
}

export const POLICY_VARIABLES: PolicyVariableMeta[] = [
  {
    id: 'markov_utility',
    symbol: 'Q₀(s,a)',
    technicalLabel: 'Markov Expected Utility',
    simplifiedLabel: 'Base Outcome Score',
    category: 'policy',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 1.0,
    technicalDescription: 'Expected transition reward Σ P(s′ | s, a)·R(s′) from the action-conditioned Markov model.',
    simplifiedDescription: 'Predicts how well each reply works based on past conversation turns.',
  },
  {
    id: 'valence',
    symbol: 'v_short',
    technicalLabel: 'Short-Term Valence',
    simplifiedLabel: 'Positivity',
    category: 'state',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.45,
    technicalDescription: 'EMA-smoothed emotional polarity; negative values boost calming and validating strategies.',
    simplifiedDescription: 'How warm or frustrated their recent messages sound.',
  },
  {
    id: 'arousal',
    symbol: 'a_short',
    technicalLabel: 'Short-Term Arousal',
    simplifiedLabel: 'Urgency & Pace',
    category: 'state',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.55,
    technicalDescription: 'Intensity from exclamation density, uppercase variance, urgency tokens, and burstiness.',
    simplifiedDescription: 'How intense, rushed, or low-energy their messages feel.',
  },
  {
    id: 'engagement',
    symbol: 'e_short',
    technicalLabel: 'Engagement Level',
    simplifiedLabel: 'Reply Effort',
    category: 'state',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.45,
    technicalDescription: 'Composite effort asymmetry, question reciprocity, and reply speed.',
    simplifiedDescription: 'How much detail and energy they are putting into replies.',
  },
  {
    id: 'directness',
    symbol: 'd_short',
    technicalLabel: 'Directness',
    simplifiedLabel: 'Directness',
    category: 'state',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.4,
    technicalDescription: 'Clarity and imperative framing minus hedging frequency.',
    simplifiedDescription: 'Whether they are being straightforward or cautious and indirect.',
  },
  {
    id: 'trust',
    symbol: 'τ_short',
    technicalLabel: 'Trust & Rapport',
    simplifiedLabel: 'Warmth & Sync',
    category: 'state',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.45,
    technicalDescription: 'Blends Language Style Matching, self-disclosure markers, and valence.',
    simplifiedDescription: 'How comfortable, open, and connected they sound with you.',
  },
  {
    id: 'lsm_score',
    symbol: 'LSM',
    technicalLabel: 'Style Matching (LSM)',
    simplifiedLabel: 'Language Match',
    category: 'timing',
    rangeLabel: '[0, 1]',
    defaultCoefficient: 0.4,
    technicalDescription: '9-category LIWC function-word synchrony between both speakers.',
    simplifiedDescription: 'How closely their everyday phrasing rhythm matches yours.',
  },
  {
    id: 'latency_z',
    symbol: 'z_Δt',
    technicalLabel: 'Latency Z-Score',
    simplifiedLabel: 'Reply Slowness',
    category: 'timing',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.5,
    technicalDescription: 'Normalized log-latency z-score; positive values indicate slower-than-normal replies.',
    simplifiedDescription: 'How much slower (or faster) they are replying compared to normal.',
  },
  {
    id: 'drift_valence',
    symbol: 'dv/dt',
    technicalLabel: 'Valence Drift Slope',
    simplifiedLabel: 'Mood Trend',
    category: 'dynamics',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.5,
    technicalDescription: 'Least-squares slope of valence over the sliding window W.',
    simplifiedDescription: 'Whether their mood is warming up or cooling down recently.',
  },
  {
    id: 'drift_arousal',
    symbol: 'da/dt',
    technicalLabel: 'Arousal Drift Slope',
    simplifiedLabel: 'Tension Trend',
    category: 'dynamics',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.55,
    technicalDescription: 'Rate of change in urgency/intensity across recent turns.',
    simplifiedDescription: 'Whether tension or urgency is rising across recent replies.',
  },
  {
    id: 'anomaly_norm',
    symbol: '‖Δ‖₂',
    technicalLabel: 'Baseline Anomaly Norm',
    simplifiedLabel: 'Unusual Shift',
    category: 'dynamics',
    rangeLabel: '[0, 1]',
    defaultCoefficient: 0.4,
    technicalDescription: 'Euclidean distance between short-term mood and long-term personality baseline.',
    simplifiedDescription: 'How differently they are acting compared to their usual self.',
  },
  {
    id: 'token_asymmetry',
    symbol: 'L_ratio',
    technicalLabel: 'Token Effort Ratio',
    simplifiedLabel: 'Message Length Shift',
    category: 'timing',
    rangeLabel: '[-1, +1]',
    defaultCoefficient: 0.35,
    technicalDescription: 'Normalized message token length ratio relative to rolling thread baseline.',
    simplifiedDescription: 'Whether their replies are much shorter or longer than usual.',
  },
];

export const POLICY_VARIABLE_MAP: Record<PolicyVariableId, PolicyVariableMeta> =
  Object.fromEntries(POLICY_VARIABLES.map((v) => [v.id, v])) as Record<
    PolicyVariableId,
    PolicyVariableMeta
  >;

const ACTION_AFFINITY_MATRIX: Record<
  Exclude<PolicyVariableId, 'markov_utility'>,
  Record<ActionStrategyId, number>
> = {
  valence: {
    validate_empathize: -0.7,
    deescalate_anchor: -0.8,
    direct_clarify: 0.25,
    mirror_pace: 0.6,
    strategic_space: -0.35,
    playful_reframe: 0.85,
  },
  arousal: {
    validate_empathize: 0.5,
    deescalate_anchor: 0.95,
    direct_clarify: -0.35,
    mirror_pace: -0.1,
    strategic_space: -0.4,
    playful_reframe: -0.85,
  },
  engagement: {
    validate_empathize: 0.2,
    deescalate_anchor: -0.15,
    direct_clarify: 0.65,
    mirror_pace: 0.85,
    strategic_space: -0.95,
    playful_reframe: 0.45,
  },
  directness: {
    validate_empathize: -0.45,
    deescalate_anchor: -0.1,
    direct_clarify: 0.9,
    mirror_pace: 0.4,
    strategic_space: -0.35,
    playful_reframe: 0.15,
  },
  trust: {
    validate_empathize: -0.5,
    deescalate_anchor: -0.65,
    direct_clarify: 0.35,
    mirror_pace: 0.75,
    strategic_space: -0.4,
    playful_reframe: 0.85,
  },
  lsm_score: {
    validate_empathize: -0.25,
    deescalate_anchor: -0.3,
    direct_clarify: 0.3,
    mirror_pace: 0.9,
    strategic_space: -0.35,
    playful_reframe: 0.55,
  },
  latency_z: {
    validate_empathize: 0.3,
    deescalate_anchor: -0.2,
    direct_clarify: -0.4,
    mirror_pace: -0.5,
    strategic_space: 0.95,
    playful_reframe: -0.35,
  },
  drift_valence: {
    validate_empathize: -0.7,
    deescalate_anchor: -0.85,
    direct_clarify: 0.25,
    mirror_pace: 0.65,
    strategic_space: -0.3,
    playful_reframe: 0.8,
  },
  drift_arousal: {
    validate_empathize: 0.55,
    deescalate_anchor: 0.95,
    direct_clarify: -0.45,
    mirror_pace: -0.3,
    strategic_space: 0.25,
    playful_reframe: -0.9,
  },
  anomaly_norm: {
    validate_empathize: 0.85,
    deescalate_anchor: 0.7,
    direct_clarify: -0.3,
    mirror_pace: -0.45,
    strategic_space: 0.4,
    playful_reframe: -0.65,
  },
  token_asymmetry: {
    validate_empathize: 0.15,
    deescalate_anchor: -0.1,
    direct_clarify: 0.4,
    mirror_pace: 0.8,
    strategic_space: -0.85,
    playful_reframe: 0.35,
  },
};

export interface SandboxPreset {
  id: string;
  technicalName: string;
  simplifiedName: string;
  summary: string;
  terms: PolicyEquationTerm[];
}

export const DEFAULT_SANDBOX_TERMS: PolicyEquationTerm[] = [
  {
    id: 'term_default_1',
    operator: '+',
    coefficient: 1.0,
    variable: 'markov_utility',
    targetAction: 'auto',
  },
  {
    id: 'term_default_2',
    operator: '+',
    coefficient: 0.35,
    variable: 'arousal',
    targetAction: 'auto',
  },
  {
    id: 'term_default_3',
    operator: '+',
    coefficient: 0.25,
    variable: 'latency_z',
    targetAction: 'auto',
  },
];

export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: 'balanced_markov',
    technicalName: 'Balanced Markov + State',
    simplifiedName: 'Balanced Default',
    summary: 'Blends transition utility Q₀ with urgency and reply-delay sensitivity.',
    terms: DEFAULT_SANDBOX_TERMS,
  },
  {
    id: 'aggressive_negotiation',
    technicalName: 'Aggressive Negotiation',
    simplifiedName: 'Firm Negotiation',
    summary: 'Maximizes direct clarification and message leverage while penalizing soft concessions and delays.',
    terms: [
      { id: 'an_1', operator: '+', coefficient: 0.75, variable: 'markov_utility', targetAction: 'auto' },
      { id: 'an_2', operator: '+', coefficient: 0.9, variable: 'directness', targetAction: 'direct_clarify' },
      { id: 'an_3', operator: '+', coefficient: 0.65, variable: 'token_asymmetry', targetAction: 'auto' },
      { id: 'an_4', operator: '-', coefficient: 0.6, variable: 'valence', targetAction: 'validate_empathize' },
      { id: 'an_5', operator: '-', coefficient: 0.45, variable: 'latency_z', targetAction: 'strategic_space' },
    ],
  },
  {
    id: 'consensus_seeking',
    technicalName: 'Consensus Seeking',
    simplifiedName: 'Consensus Seeking',
    summary: 'Amplifies trust, language style matching (LSM), and warmth to guide both sides toward agreement.',
    terms: [
      { id: 'csq_1', operator: '+', coefficient: 0.75, variable: 'markov_utility', targetAction: 'auto' },
      { id: 'csq_2', operator: '+', coefficient: 0.75, variable: 'trust', targetAction: 'auto' },
      { id: 'csq_3', operator: '+', coefficient: 0.65, variable: 'lsm_score', targetAction: 'mirror_pace' },
      { id: 'csq_4', operator: '+', coefficient: 0.55, variable: 'valence', targetAction: 'validate_empathize' },
    ],
  },
  {
    id: 'information_gathering',
    technicalName: 'Information Gathering',
    simplifiedName: 'Information Gathering',
    summary: 'Prioritizes clarity, reply engagement, and calm pacing to surface concrete facts and open answers.',
    terms: [
      { id: 'ig_1', operator: '+', coefficient: 0.75, variable: 'markov_utility', targetAction: 'auto' },
      { id: 'ig_2', operator: '+', coefficient: 0.75, variable: 'directness', targetAction: 'direct_clarify' },
      { id: 'ig_3', operator: '+', coefficient: 0.6, variable: 'engagement', targetAction: 'auto' },
      { id: 'ig_4', operator: '-', coefficient: 0.45, variable: 'arousal', targetAction: 'deescalate_anchor' },
    ],
  },
  {
    id: 'deescalation_guard',
    technicalName: 'De-escalation Guard',
    simplifiedName: 'Calm Tension First',
    summary: 'Amplifies rising arousal and mood anomalies to prioritize calming moves early.',
    terms: [
      { id: 'dg_1', operator: '+', coefficient: 0.8, variable: 'markov_utility', targetAction: 'auto' },
      { id: 'dg_2', operator: '+', coefficient: 0.65, variable: 'drift_arousal', targetAction: 'auto' },
      { id: 'dg_3', operator: '+', coefficient: 0.45, variable: 'anomaly_norm', targetAction: 'auto' },
      { id: 'dg_4', operator: '-', coefficient: 0.3, variable: 'valence', targetAction: 'playful_reframe' },
    ],
  },
  {
    id: 'latency_space',
    technicalName: 'Bandwidth & Space Policy',
    simplifiedName: 'Respect Slow Replies',
    summary: 'Weights reply delays and shrinking message length so you avoid over-pushing.',
    terms: [
      { id: 'ls_1', operator: '+', coefficient: 0.85, variable: 'markov_utility', targetAction: 'auto' },
      { id: 'ls_2', operator: '+', coefficient: 0.6, variable: 'latency_z', targetAction: 'auto' },
      { id: 'ls_3', operator: '+', coefficient: 0.45, variable: 'engagement', targetAction: 'auto' },
    ],
  },
  {
    id: 'clarity_sync',
    technicalName: 'Clarity & Style Synchrony',
    simplifiedName: 'Clear & Direct Match',
    summary: 'Prioritizes language matching and directness for crisp alignment.',
    terms: [
      { id: 'cs_1', operator: '+', coefficient: 0.85, variable: 'markov_utility', targetAction: 'auto' },
      { id: 'cs_2', operator: '+', coefficient: 0.55, variable: 'directness', targetAction: 'auto' },
      { id: 'cs_3', operator: '+', coefficient: 0.4, variable: 'lsm_score', targetAction: 'auto' },
    ],
  },
];

function clampVal(x: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, x));
}

export function getRawVariableValue(
  variable: PolicyVariableId,
  snapshot: StateSnapshot | null,
  baseQ = 0
): number {
  if (variable === 'markov_utility') return baseQ;
  if (!snapshot) return 0;

  switch (variable) {
    case 'valence':
      return snapshot.shortTerm.valence;
    case 'arousal':
      return snapshot.shortTerm.arousal;
    case 'engagement':
      return snapshot.shortTerm.engagement;
    case 'directness':
      return snapshot.shortTerm.directness;
    case 'trust':
      return snapshot.shortTerm.trust;
    case 'lsm_score':
      return snapshot.linguistic.lsmScore;
    case 'latency_z':
      return clampVal(snapshot.temporal.latencyZScore / 2.5, -1, 1);
    case 'drift_valence':
      return snapshot.driftVelocity.valence;
    case 'drift_arousal':
      return snapshot.driftVelocity.arousal;
    case 'anomaly_norm':
      return clampVal(snapshot.anomalyNorm / 1.2, 0, 1);
    case 'token_asymmetry':
      return clampVal((snapshot.effort.tokenAsymmetry - 1) / 1.5, -1, 1);
  }
}

export function getActionAffinity(
  variable: PolicyVariableId,
  action: ActionStrategyId,
  targetAction: ActionStrategyId | 'auto'
): number {
  if (targetAction !== 'auto') {
    return action === targetAction ? 1.0 : 0.0;
  }
  if (variable === 'markov_utility') return 1.0;
  return ACTION_AFFINITY_MATRIX[variable][action];
}

export interface EvaluatedEquation {
  totalScore: number;
  termContributions: Array<{ termId: string; contribution: number }>;
}

export function evaluatePolicyEquation(
  terms: PolicyEquationTerm[],
  action: ActionStrategyId,
  baseQ: number,
  snapshot: StateSnapshot | null
): EvaluatedEquation {
  if (terms.length === 0) {
    return { totalScore: baseQ, termContributions: [] };
  }

  const stack: Array<{ termIds: string[]; value: number }> = [];

  for (let i = 0; i < terms.length; i++) {
    const t = terms[i];
    const rawVar = getRawVariableValue(t.variable, snapshot, baseQ);
    const aff = getActionAffinity(t.variable, action, t.targetAction);
    const termVal = t.coefficient * rawVar * aff;

    if (t.operator === '*') {
      if (stack.length > 0) {
        const prev = stack[stack.length - 1];
        prev.value = prev.value * termVal;
        prev.termIds.push(t.id);
      } else {
        stack.push({ termIds: [t.id], value: termVal });
      }
    } else {
      const signed = t.operator === '-' ? -termVal : termVal;
      stack.push({ termIds: [t.id], value: signed });
    }
  }

  const totalScore = stack.reduce((acc, g) => acc + g.value, 0);

  // Per-term attribution for live inspector display
  const termContributions = terms.map((t) => {
    const rawVar = getRawVariableValue(t.variable, snapshot, baseQ);
    const aff = getActionAffinity(t.variable, action, t.targetAction);
    const baseVal = t.coefficient * rawVar * aff;
    const contribution =
      t.operator === '-' ? -baseVal : t.operator === '*' ? baseVal : baseVal;
    return { termId: t.id, contribution };
  });

  return { totalScore, termContributions };
}

export function formatEquationString(
  terms: PolicyEquationTerm[],
  mode: 'simple' | 'advanced' | 'simplified' | 'technical'
): string {
  const isSimple = mode === 'simple' || mode === 'simplified';
  if (terms.length === 0) {
    return isSimple
      ? 'Score = Default Advisor Logic'
      : 'Score(s, a) = Q₀(s, a) + regularizers';
  }

  const parts = terms.map((t, idx) => {
    const meta = POLICY_VARIABLE_MAP[t.variable];
    const label = isSimple ? meta.simplifiedLabel : meta.symbol;
    const coeff = t.coefficient.toFixed(2);
    const targetSuffix =
      t.targetAction === 'auto'
        ? ''
        : isSimple
          ? ` [${t.targetAction.replace('_', ' ')}]`
          : `[${t.targetAction}]`;

    const op =
      idx === 0 && t.operator === '+'
        ? ''
        : t.operator === '*'
          ? ' × '
          : ` ${t.operator} `;

    return `${op}${coeff}·${label}${targetSuffix}`;
  });

  const prefix = isSimple ? 'Score = ' : 'Score(s, a) = ';
  return `${prefix}${parts.join('').trim()}`;
}

const VALID_POLICY_VARIABLES = new Set<PolicyVariableId>(
  POLICY_VARIABLES.map((v) => v.id)
);
const VALID_OPERATORS = new Set<PolicyEquationTerm['operator']>(['+', '-', '*']);
const VALID_TARGET_ACTIONS = new Set<ActionStrategyId | 'auto'>([
  'auto',
  'validate_empathize',
  'direct_clarify',
  'mirror_pace',
  'strategic_space',
  'deescalate_anchor',
  'playful_reframe',
]);

export function sanitizePolicyTerms(raw: unknown): PolicyEquationTerm[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned: PolicyEquationTerm[] = [];
  for (let i = 0; i < Math.min(raw.length, 24); i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const variable = obj.variable as PolicyVariableId;
    if (!VALID_POLICY_VARIABLES.has(variable)) continue;
    const operator: PolicyEquationTerm['operator'] = VALID_OPERATORS.has(
      obj.operator as PolicyEquationTerm['operator']
    )
      ? (obj.operator as PolicyEquationTerm['operator'])
      : '+';
    const rawCoeff = typeof obj.coefficient === 'number' ? obj.coefficient : 1.0;
    const coefficient = Math.max(-5, Math.min(5, Number.isFinite(rawCoeff) ? rawCoeff : 1.0));
    const targetAction: ActionStrategyId | 'auto' = VALID_TARGET_ACTIONS.has(
      obj.targetAction as ActionStrategyId | 'auto'
    )
      ? (obj.targetAction as ActionStrategyId | 'auto')
      : 'auto';
    const id =
      typeof obj.id === 'string' && obj.id.trim().length > 0
        ? obj.id.trim().slice(0, 64)
        : `term_api_${i + 1}`;

    cleaned.push({ id, operator, coefficient, variable, targetAction });
  }
  return cleaned.length > 0 ? cleaned : undefined;
}

const ARCHETYPE_LIST: ArchetypeId[] = [
  'receptive_warm',
  'analytical_neutral',
  'guarded_defensive',
  'withdrawn_low_bandwidth',
  'volatile_high_arousal',
];

const ACTION_LIST: ActionStrategyId[] = [
  'validate_empathize',
  'direct_clarify',
  'mirror_pace',
  'strategic_space',
  'deescalate_anchor',
  'playful_reframe',
];

export interface SandboxMarkovModel {
  inducedMatrix: Record<ArchetypeId, Record<ArchetypeId, number>>;
  topActionByState: Record<ArchetypeId, ActionStrategyId>;
  actionPolicyByState: Record<ArchetypeId, Record<ActionStrategyId, number>>;
  stationaryDist: Record<ArchetypeId, number>;
  nextStepDist: Record<ArchetypeId, number>;
}

export function computeSandboxMarkovModel(
  terms: PolicyEquationTerm[],
  result: EngineResult,
  centroids: Record<ArchetypeId, StateVector5D>,
  currentBaseQ?: Record<ActionStrategyId, number>
): SandboxMarkovModel {
  const { transitions, rewardVector, latestSnapshot } = result;
  const currentArch = latestSnapshot?.archetype ?? null;

  const inducedMatrix = {} as Record<ArchetypeId, Record<ArchetypeId, number>>;
  const topActionByState = {} as Record<ArchetypeId, ActionStrategyId>;
  const actionPolicyByState = {} as Record<ArchetypeId, Record<ActionStrategyId, number>>;

  for (const s of ARCHETYPE_LIST) {
    const stateSnapshot: StateSnapshot | null = latestSnapshot
      ? s === currentArch
        ? latestSnapshot
        : {
            ...latestSnapshot,
            archetype: s,
            shortTerm: centroids[s],
          }
      : null;

    const actionScores = {} as Record<ActionStrategyId, number>;
    let bestAction: ActionStrategyId = ACTION_LIST[0];
    let bestScore = -Infinity;

    for (const a of ACTION_LIST) {
      const dist = transitions.probabilitiesByAction[a][s];
      let baseQ = 0;
      if (s === currentArch && currentBaseQ) {
        baseQ = currentBaseQ[a];
      } else {
        for (const sPrime of ARCHETYPE_LIST) {
          baseQ += dist[sPrime] * rewardVector[sPrime];
        }
      }

      const score =
        terms.length > 0
          ? evaluatePolicyEquation(terms, a, baseQ, stateSnapshot).totalScore
          : baseQ;

      actionScores[a] = score;
      if (score > bestScore) {
        bestScore = score;
        bestAction = a;
      }
    }

    topActionByState[s] = bestAction;

    // Softmax policy distribution pi(a | s)
    const exps = {} as Record<ActionStrategyId, number>;
    let sumExp = 0;
    for (const a of ACTION_LIST) {
      const e = Math.exp((actionScores[a] - bestScore) * 5.0);
      exps[a] = e;
      sumExp += e;
    }

    const pi = {} as Record<ActionStrategyId, number>;
    for (const a of ACTION_LIST) {
      pi[a] = sumExp > 0 ? exps[a] / sumExp : 1 / ACTION_LIST.length;
    }
    actionPolicyByState[s] = pi;

    // Closed-loop transition row P_pi(s' | s) = sum_a pi(a | s) * P(s' | s, a)
    const row = {} as Record<ArchetypeId, number>;
    let rowSum = 0;
    for (const sPrime of ARCHETYPE_LIST) {
      let prob = 0;
      for (const a of ACTION_LIST) {
        prob += pi[a] * transitions.probabilitiesByAction[a][s][sPrime];
      }
      row[sPrime] = prob;
      rowSum += prob;
    }
    if (rowSum > 0) {
      for (const sPrime of ARCHETYPE_LIST) {
        row[sPrime] = row[sPrime] / rowSum;
      }
    }
    inducedMatrix[s] = row;
  }

  // Compute stationary distribution via power iteration (32 steps)
  let mu: Record<ArchetypeId, number> = {
    receptive_warm: 0.2,
    analytical_neutral: 0.2,
    guarded_defensive: 0.2,
    withdrawn_low_bandwidth: 0.2,
    volatile_high_arousal: 0.2,
  };
  for (let iter = 0; iter < 32; iter++) {
    const nextMu: Record<ArchetypeId, number> = {
      receptive_warm: 0,
      analytical_neutral: 0,
      guarded_defensive: 0,
      withdrawn_low_bandwidth: 0,
      volatile_high_arousal: 0,
    };
    for (const from of ARCHETYPE_LIST) {
      for (const to of ARCHETYPE_LIST) {
        nextMu[to] += mu[from] * inducedMatrix[from][to];
      }
    }
    mu = nextMu;
  }

  const nextStepDist: Record<ArchetypeId, number> = currentArch
    ? { ...inducedMatrix[currentArch] }
    : { ...mu };

  return {
    inducedMatrix,
    topActionByState,
    actionPolicyByState,
    stationaryDist: mu,
    nextStepDist,
  };
}

export function computeMultiStepRollout(
  inducedMatrix: Record<ArchetypeId, Record<ArchetypeId, number>>,
  startState: ArchetypeId,
  steps = 4
): Array<Record<ArchetypeId, number>> {
  const trajectory: Array<Record<ArchetypeId, number>> = [];
  let dist: Record<ArchetypeId, number> = {
    receptive_warm: startState === 'receptive_warm' ? 1 : 0,
    analytical_neutral: startState === 'analytical_neutral' ? 1 : 0,
    guarded_defensive: startState === 'guarded_defensive' ? 1 : 0,
    withdrawn_low_bandwidth: startState === 'withdrawn_low_bandwidth' ? 1 : 0,
    volatile_high_arousal: startState === 'volatile_high_arousal' ? 1 : 0,
  };

  for (let k = 0; k < steps; k++) {
    const next: Record<ArchetypeId, number> = {
      receptive_warm: 0,
      analytical_neutral: 0,
      guarded_defensive: 0,
      withdrawn_low_bandwidth: 0,
      volatile_high_arousal: 0,
    };
    for (const from of ARCHETYPE_LIST) {
      for (const to of ARCHETYPE_LIST) {
        next[to] += dist[from] * inducedMatrix[from][to];
      }
    }
    dist = next;
    trajectory.push(next);
  }
  return trajectory;
}

export interface SandboxConfigBundle {
  schemaVersion: 1;
  product: 'Cadence';
  exportedAt: string;
  formulaConfig: {
    goal: PolicyGoal;
    language: LanguageCode;
    alphaShort: number;
    alphaBase: number;
    driftWindow: number;
    laplaceLambda: number;
    formulaWeights: FormulaWeights;
    rewardOverrides: Partial<Record<ArchetypeId, number>>;
    customPolicyTerms: PolicyEquationTerm[];
  };
  markovModel: {
    currentState: ArchetypeId | null;
    laplaceAlpha: number;
    totalObservedTransitions: number;
    rewardVector: Record<ArchetypeId, number>;
    topActionByState: Record<ArchetypeId, ActionStrategyId>;
    inducedTransitionMatrix: Record<ArchetypeId, Record<ArchetypeId, number>>;
    actionPolicyDistribution: Record<ArchetypeId, Record<ActionStrategyId, number>>;
    stationaryDistribution: Record<ArchetypeId, number>;
    nextStepDistribution: Record<ArchetypeId, number>;
    probabilitiesByAction: Record<ActionStrategyId, Record<ArchetypeId, Record<ArchetypeId, number>>>;
    countsByAction: Record<ActionStrategyId, Record<ArchetypeId, Record<ArchetypeId, number>>>;
  };
}

export function buildSandboxExportBundle(
  config: EngineConfig,
  result: EngineResult,
  sandboxModel: SandboxMarkovModel,
  currentState: ArchetypeId | null,
  draftTerms: PolicyEquationTerm[]
): SandboxConfigBundle {
  const cleanTerms = draftTerms.map((t) => ({ ...t }));
  return {
    schemaVersion: 1,
    product: 'Cadence',
    exportedAt: new Date().toISOString(),
    formulaConfig: {
      goal: config.goal,
      language: config.language ?? 'en',
      alphaShort: config.alphaShort,
      alphaBase: config.alphaBase,
      driftWindow: config.driftWindow,
      laplaceLambda: config.laplaceLambda,
      formulaWeights: { ...result.effectiveFormula },
      rewardOverrides: { ...(config.rewardOverrides ?? {}) },
      customPolicyTerms: cleanTerms,
    },
    markovModel: {
      currentState,
      laplaceAlpha: result.transitions.laplaceAlpha,
      totalObservedTransitions: result.transitions.totalObservedTransitions,
      rewardVector: { ...result.rewardVector },
      topActionByState: { ...sandboxModel.topActionByState },
      inducedTransitionMatrix: sandboxModel.inducedMatrix,
      actionPolicyDistribution: sandboxModel.actionPolicyByState,
      stationaryDistribution: { ...sandboxModel.stationaryDist },
      nextStepDistribution: { ...sandboxModel.nextStepDist },
      probabilitiesByAction: result.transitions.probabilitiesByAction,
      countsByAction: result.transitions.countsByAction,
    },
  };
}

const VALID_GOALS_SET = new Set<PolicyGoal>([
  'build_rapport',
  'de_escalate',
  'extract_clarity',
  'maintain_equilibrium',
]);

const FORMULA_WEIGHT_BOUNDS: Record<keyof FormulaWeights, [number, number]> = {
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

function sanitizeFormulaWeights(raw: unknown): Partial<FormulaWeights> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const out: Partial<FormulaWeights> = {};
  let count = 0;

  (Object.keys(FORMULA_WEIGHT_BOUNDS) as Array<keyof FormulaWeights>).forEach((key) => {
    const v = obj[key];
    if (typeof v === 'number' && Number.isFinite(v)) {
      const [min, max] = FORMULA_WEIGHT_BOUNDS[key];
      out[key] = clampVal(v, min, max);
      count += 1;
    }
  });

  if (count === 0) return undefined;
  return { ...DEFAULT_FORMULA_WEIGHTS, ...out };
}

function sanitizeRewardOverrides(
  raw: unknown
): Partial<Record<ArchetypeId, number>> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<ArchetypeId, number>> = {};
  let count = 0;

  for (const arch of ARCHETYPE_LIST) {
    const v = obj[arch];
    if (typeof v === 'number' && Number.isFinite(v)) {
      out[arch] = clampVal(v, -1, 1);
      count += 1;
    }
  }
  return count > 0 ? out : undefined;
}

export type ImportedSandboxParseResult =
  | {
      ok: true;
      terms: PolicyEquationTerm[];
      configPatch: Partial<EngineConfig>;
      hasMarkovSnapshot: boolean;
      summary: string;
    }
  | {
      ok: false;
      error: string;
    };

export function parseImportedSandboxBundle(rawText: string): ImportedSandboxParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON syntax. Please select a valid Cadence JSON configuration file.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'Expected a JSON object containing formulaConfig or customPolicyTerms.',
    };
  }

  const root = parsed as Record<string, unknown>;
  const formulaSource =
    root.formulaConfig && typeof root.formulaConfig === 'object'
      ? (root.formulaConfig as Record<string, unknown>)
      : root;

  const terms = sanitizePolicyTerms(formulaSource.customPolicyTerms);
  const formula = sanitizeFormulaWeights(
    formulaSource.formulaWeights ?? formulaSource.formula
  );
  const rewardOverrides = sanitizeRewardOverrides(formulaSource.rewardOverrides);

  const configPatch: Partial<EngineConfig> = {};

  if (typeof formulaSource.goal === 'string' && VALID_GOALS_SET.has(formulaSource.goal as PolicyGoal)) {
    configPatch.goal = formulaSource.goal as PolicyGoal;
  }
  if (isValidLanguageCode(formulaSource.language)) {
    configPatch.language = formulaSource.language;
  }
  if (typeof formulaSource.alphaShort === 'number' && Number.isFinite(formulaSource.alphaShort)) {
    configPatch.alphaShort = clampVal(formulaSource.alphaShort, 0.05, 0.95);
  }
  if (typeof formulaSource.alphaBase === 'number' && Number.isFinite(formulaSource.alphaBase)) {
    configPatch.alphaBase = clampVal(formulaSource.alphaBase, 0.01, 0.5);
  }
  if (typeof formulaSource.driftWindow === 'number' && Number.isFinite(formulaSource.driftWindow)) {
    configPatch.driftWindow = Math.round(clampVal(formulaSource.driftWindow, 2, 20));
  }
  if (typeof formulaSource.laplaceLambda === 'number' && Number.isFinite(formulaSource.laplaceLambda)) {
    configPatch.laplaceLambda = clampVal(formulaSource.laplaceLambda, 0.05, 10);
  }
  if (formula) {
    configPatch.formula = formula;
  }
  if (rewardOverrides) {
    configPatch.rewardOverrides = rewardOverrides;
  }

  const hasMarkovSnapshot = Boolean(root.markovModel && typeof root.markovModel === 'object');

  if (!terms && Object.keys(configPatch).length === 0) {
    return {
      ok: false,
      error:
        'No valid formula terms, weights, or Markov configuration fields were found in that JSON file.',
    };
  }

  const effectiveTerms = terms ?? DEFAULT_SANDBOX_TERMS.map((t) => ({ ...t }));
  configPatch.customPolicyTerms = effectiveTerms;

  const summaryParts = [`${effectiveTerms.length} equation terms`];
  if (formula) summaryParts.push('scoring weights');
  if (hasMarkovSnapshot) summaryParts.push('Markov model snapshot');

  return {
    ok: true,
    terms: effectiveTerms,
    configPatch,
    hasMarkovSnapshot,
    summary: `Loaded ${summaryParts.join(', ')}.`,
  };
}




