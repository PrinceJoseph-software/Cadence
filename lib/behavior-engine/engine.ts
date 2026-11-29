import {
  computeEffortFeatures,
  computeLinguisticFeatures,
  computeTemporalFeatures,
  createFeatureState,
  clamp,
  DEFAULT_FORMULA_WEIGHTS,
  extractSemanticFeatures,
  observeMessage,
  parseTimestampMs,
  tokenize,
} from './extractors';
import { EMOTION_LABELS, EMOTION_PRIOR } from './emotion-model';
import { RULE_VARIANTS } from './i18n-rule-variants';
import { classifyTrend, contextAdjustment, emotionAdjustment, hasLatencySpike, hasMoodAnomaly } from './signals';
import { normalizeEngineConfig } from './validation';
import { UI_TRANSLATIONS, isValidLanguageCode } from './i18n';
import {
  EXTRA_LOCALIZED_RULES,
  EXTRA_PLAIN_I18N,
  buildLocalizedDiagnosticSummary,
} from './i18n-engine-extra';
import { OPENNESS_MARKERS } from './lexicons';
import { evaluatePolicyEquation } from './policy-sandbox';
import type {
  ActionEvaluation,
  ActionStrategyId,
  ArchetypeId,
  BehavioralRules,
  ContextType,
  EmotionMix,
  EngineConfig,
  EngineResult,
  FormulaWeights,
  LanguageCode,
  MessageEvent,
  PolicyGoal,
  PolicyRecommendation,
  StateSnapshot,
  StateVector5D,
  TransitionMatrixData,
} from './types';

export const ARCHETYPE_IDS: ArchetypeId[] = [
  'receptive_warm',
  'analytical_neutral',
  'guarded_defensive',
  'withdrawn_low_bandwidth',
  'volatile_high_arousal',
];

/**
 * Archetype centroids are the per-class means of message observations O_t in the seed calibration
 * corpus (lib/behavior-engine/calibration-corpus.ts, 46 hand-labelled messages), fitted with
 * scripts/calibrate-archetypes.ts. Centroids fitted on MELD (scripts/validation/fit-archetypes.ts)
 * collapse to near-identical vectors, so the seed centroids are kept; σ is calibrated on real data
 * (MELD dev). See docs/VALIDATION.md.
 */
export const ARCHETYPE_META: Record<
  ArchetypeId,
  { label: string; shortLabel: string; centroid: StateVector5D; description: string }
> = {
  receptive_warm: {
    label: 'Receptive / Warm',
    shortLabel: 'Receptive',
    centroid: { valence: 0.74, arousal: 0.14, engagement: 0.03, directness: 0.61, trust: 0.14 },
    description: 'High rapport, reciprocal effort, positive valence, and open linguistic alignment.',
  },
  analytical_neutral: {
    label: 'Analytical / Neutral',
    shortLabel: 'Analytical',
    centroid: { valence: 0.23, arousal: -0.18, engagement: -0.02, directness: 0.65, trust: -0.16 },
    description: 'Task-oriented, measured arousal, low hedging, and clear declarative structure.',
  },
  guarded_defensive: {
    label: 'Guarded / Defensive',
    shortLabel: 'Guarded',
    centroid: { valence: -0.12, arousal: -0.19, engagement: -0.02, directness: 0.11, trust: -0.03 },
    description: 'Increased hedging, declining LSM rapport, cautious phrasing, and mild negative valence.',
  },
  withdrawn_low_bandwidth: {
    label: 'Withdrawn / Low-Bandwidth',
    shortLabel: 'Withdrawn',
    centroid: { valence: -0.09, arousal: -0.43, engagement: -0.58, directness: 0.06, trust: -0.34 },
    description: 'High reply latency, terse token asymmetry, low arousal, and minimal question reciprocity.',
  },
  volatile_high_arousal: {
    label: 'Volatile / High-Arousal',
    shortLabel: 'Volatile',
    centroid: { valence: -0.49, arousal: 0.67, engagement: 0.16, directness: 0.59, trust: -0.12 },
    description: 'Rapid message burstiness, sharp negative polarity, elevated urgency, and low trust.',
  },
};

export const ACTION_STRATEGIES: ActionStrategyId[] = [
  'validate_empathize',
  'direct_clarify',
  'mirror_pace',
  'strategic_space',
  'deescalate_anchor',
  'playful_reframe',
];

export const ACTION_META: Record<
  ActionStrategyId,
  { label: string; shortLabel: string; summary: string }
> = {
  validate_empathize: {
    label: 'Validate & Empathize',
    shortLabel: 'Validate',
    summary: 'Acknowledge their emotional signal explicitly before introducing problem-solving.',
  },
  direct_clarify: {
    label: 'Direct Clarification',
    shortLabel: 'Clarify',
    summary: 'Use concise, zero-hedge structure with one specific binary or concrete question.',
  },
  mirror_pace: {
    label: 'Mirror Cadence & LSM',
    shortLabel: 'Mirror Pace',
    summary: 'Match their token length, function-word rhythm, and energy level to rebuild synchrony.',
  },
  strategic_space: {
    label: 'Strategic Low-Pressure Space',
    shortLabel: 'Give Space',
    summary: 'Send a brief, zero-demand note releasing urgency and allowing autonomous re-engagement.',
  },
  deescalate_anchor: {
    label: 'De-escalate & Ground',
    shortLabel: 'De-escalate',
    summary: 'Lower arousal using calm, non-defensive framing, slower cadence, and shared-goal anchors.',
  },
  playful_reframe: {
    label: 'Light Playful Reframe',
    shortLabel: 'Reframe',
    summary: 'Introduce gentle warmth or levity to break minor rigidity when arousal is low-to-moderate.',
  },
};

export const REWARD_VECTORS: Record<PolicyGoal, Record<ArchetypeId, number>> = {
  build_rapport: {
    receptive_warm: 1.0,
    analytical_neutral: 0.45,
    guarded_defensive: -0.45,
    withdrawn_low_bandwidth: -0.7,
    volatile_high_arousal: -1.0,
  },
  de_escalate: {
    receptive_warm: 0.75,
    analytical_neutral: 0.9,
    guarded_defensive: -0.25,
    withdrawn_low_bandwidth: -0.35,
    volatile_high_arousal: -1.0,
  },
  extract_clarity: {
    receptive_warm: 0.65,
    analytical_neutral: 1.0,
    guarded_defensive: -0.5,
    withdrawn_low_bandwidth: -0.75,
    volatile_high_arousal: -0.8,
  },
  maintain_equilibrium: {
    receptive_warm: 0.8,
    analytical_neutral: 0.8,
    guarded_defensive: -0.3,
    withdrawn_low_bandwidth: -0.6,
    volatile_high_arousal: -0.9,
  },
};

// Domain-grounded structural prior transition tendencies P0(s' | s, a) as pseudo-counts
// Represents baseline behavioral dynamics before empirical observations dominate.
export const PRIOR_DYNAMICS: Record<
  ActionStrategyId,
  Record<ArchetypeId, Record<ArchetypeId, number>>
> = {
  validate_empathize: {
    receptive_warm: { receptive_warm: 3.2, analytical_neutral: 1.0, guarded_defensive: 0.2, withdrawn_low_bandwidth: 0.1, volatile_high_arousal: 0.1 },
    analytical_neutral: { receptive_warm: 2.2, analytical_neutral: 2.0, guarded_defensive: 0.3, withdrawn_low_bandwidth: 0.2, volatile_high_arousal: 0.1 },
    guarded_defensive: { receptive_warm: 2.0, analytical_neutral: 1.3, guarded_defensive: 1.0, withdrawn_low_bandwidth: 0.3, volatile_high_arousal: 0.2 },
    withdrawn_low_bandwidth: { receptive_warm: 1.4, analytical_neutral: 1.0, guarded_defensive: 0.9, withdrawn_low_bandwidth: 1.3, volatile_high_arousal: 0.1 },
    volatile_high_arousal: { receptive_warm: 1.1, analytical_neutral: 1.4, guarded_defensive: 1.4, withdrawn_low_bandwidth: 0.3, volatile_high_arousal: 0.9 },
  },
  direct_clarify: {
    receptive_warm: { receptive_warm: 1.8, analytical_neutral: 2.4, guarded_defensive: 0.4, withdrawn_low_bandwidth: 0.2, volatile_high_arousal: 0.1 },
    analytical_neutral: { receptive_warm: 1.0, analytical_neutral: 3.3, guarded_defensive: 0.4, withdrawn_low_bandwidth: 0.2, volatile_high_arousal: 0.1 },
    guarded_defensive: { receptive_warm: 0.7, analytical_neutral: 1.7, guarded_defensive: 1.4, withdrawn_low_bandwidth: 0.6, volatile_high_arousal: 0.5 },
    withdrawn_low_bandwidth: { receptive_warm: 0.5, analytical_neutral: 1.2, guarded_defensive: 1.0, withdrawn_low_bandwidth: 1.8, volatile_high_arousal: 0.3 },
    volatile_high_arousal: { receptive_warm: 0.4, analytical_neutral: 1.1, guarded_defensive: 1.3, withdrawn_low_bandwidth: 0.4, volatile_high_arousal: 1.8 },
  },
  mirror_pace: {
    receptive_warm: { receptive_warm: 3.0, analytical_neutral: 1.2, guarded_defensive: 0.3, withdrawn_low_bandwidth: 0.2, volatile_high_arousal: 0.1 },
    analytical_neutral: { receptive_warm: 1.6, analytical_neutral: 2.6, guarded_defensive: 0.4, withdrawn_low_bandwidth: 0.3, volatile_high_arousal: 0.1 },
    guarded_defensive: { receptive_warm: 1.2, analytical_neutral: 1.4, guarded_defensive: 1.5, withdrawn_low_bandwidth: 0.5, volatile_high_arousal: 0.3 },
    withdrawn_low_bandwidth: { receptive_warm: 1.0, analytical_neutral: 1.1, guarded_defensive: 0.8, withdrawn_low_bandwidth: 1.7, volatile_high_arousal: 0.1 },
    volatile_high_arousal: { receptive_warm: 0.4, analytical_neutral: 0.7, guarded_defensive: 1.2, withdrawn_low_bandwidth: 0.3, volatile_high_arousal: 2.2 },
  },
  strategic_space: {
    receptive_warm: { receptive_warm: 1.6, analytical_neutral: 1.5, guarded_defensive: 0.6, withdrawn_low_bandwidth: 1.0, volatile_high_arousal: 0.1 },
    analytical_neutral: { receptive_warm: 1.2, analytical_neutral: 2.0, guarded_defensive: 0.5, withdrawn_low_bandwidth: 0.9, volatile_high_arousal: 0.1 },
    guarded_defensive: { receptive_warm: 1.3, analytical_neutral: 1.6, guarded_defensive: 1.0, withdrawn_low_bandwidth: 0.9, volatile_high_arousal: 0.2 },
    withdrawn_low_bandwidth: { receptive_warm: 1.6, analytical_neutral: 1.5, guarded_defensive: 0.7, withdrawn_low_bandwidth: 1.0, volatile_high_arousal: 0.1 },
    volatile_high_arousal: { receptive_warm: 0.9, analytical_neutral: 1.6, guarded_defensive: 1.2, withdrawn_low_bandwidth: 0.8, volatile_high_arousal: 0.6 },
  },
  deescalate_anchor: {
    receptive_warm: { receptive_warm: 2.2, analytical_neutral: 2.0, guarded_defensive: 0.3, withdrawn_low_bandwidth: 0.2, volatile_high_arousal: 0.1 },
    analytical_neutral: { receptive_warm: 1.4, analytical_neutral: 2.8, guarded_defensive: 0.3, withdrawn_low_bandwidth: 0.2, volatile_high_arousal: 0.1 },
    guarded_defensive: { receptive_warm: 1.6, analytical_neutral: 1.9, guarded_defensive: 1.0, withdrawn_low_bandwidth: 0.3, volatile_high_arousal: 0.2 },
    withdrawn_low_bandwidth: { receptive_warm: 1.1, analytical_neutral: 1.3, guarded_defensive: 0.8, withdrawn_low_bandwidth: 1.4, volatile_high_arousal: 0.1 },
    volatile_high_arousal: { receptive_warm: 1.2, analytical_neutral: 2.2, guarded_defensive: 1.1, withdrawn_low_bandwidth: 0.3, volatile_high_arousal: 0.5 },
  },
  playful_reframe: {
    receptive_warm: { receptive_warm: 3.3, analytical_neutral: 0.8, guarded_defensive: 0.3, withdrawn_low_bandwidth: 0.2, volatile_high_arousal: 0.1 },
    analytical_neutral: { receptive_warm: 1.9, analytical_neutral: 1.7, guarded_defensive: 0.6, withdrawn_low_bandwidth: 0.3, volatile_high_arousal: 0.2 },
    guarded_defensive: { receptive_warm: 1.1, analytical_neutral: 0.8, guarded_defensive: 1.5, withdrawn_low_bandwidth: 0.6, volatile_high_arousal: 0.8 },
    withdrawn_low_bandwidth: { receptive_warm: 1.2, analytical_neutral: 0.8, guarded_defensive: 0.9, withdrawn_low_bandwidth: 1.4, volatile_high_arousal: 0.2 },
    volatile_high_arousal: { receptive_warm: 0.3, analytical_neutral: 0.4, guarded_defensive: 1.1, withdrawn_low_bandwidth: 0.3, volatile_high_arousal: 2.6 },
  },
};

function toArray(v: StateVector5D): number[] {
  return [v.valence, v.arousal, v.engagement, v.directness, v.trust];
}

function vectorNorm(v: StateVector5D): number {
  const arr = toArray(v);
  return Math.sqrt(arr.reduce((acc, x) => acc + x * x, 0));
}

/**
 * Width of the Gaussian soft assignment used for archetype membership. Distances are Euclidean in
 * the 5D [-1, 1] state space, so weak / near-neutral states are ambiguous (low confidence) instead
 * of being confidently assigned by direction alone, as cosine similarity did. The value maximises
 * held-out log-likelihood on real labelled dialogue (MELD dev, emotion→archetype proxy); the earlier
 * σ = 0.25 fitted on the authors' own seed labels was badly over-confident on real data.
 */
export const ARCHETYPE_SIGMA = 1.15;

/** Messages needed before the slow baseline (α_base = 0.05) is no longer mostly the first message:
 *  after 10 turns the first observation still carries 0.95⁹ ≈ 63 % of the baseline weight. */
export const BASELINE_MIN_TURNS = 10;

function squaredDistance(a: StateVector5D, b: StateVector5D): number {
  const va = toArray(a);
  const vb = toArray(b);
  let d2 = 0;
  for (let i = 0; i < va.length; i++) {
    const x = Number.isFinite(va[i]) ? va[i] : 0;
    d2 += (x - vb[i]) ** 2;
  }
  return d2;
}

/**
 * Nearest-centroid classification with Gaussian membership probabilities
 * p_k ∝ exp(-‖S - μ_k‖² / (2σ²)). `similarities` holds these membership probabilities (sum = 1).
 */
/**
 * Theory-driven soft mapping from basic emotions to archetypes (each row sums to 1): sadness and
 * fear point to withdrawal/guardedness, anger and disgust to volatility, joy to receptiveness.
 */
export const EMOTION_TO_ARCHETYPE: Record<keyof EmotionMix, Record<ArchetypeId, number>> = {
  joy: { receptive_warm: 0.7, analytical_neutral: 0.3, guarded_defensive: 0, withdrawn_low_bandwidth: 0, volatile_high_arousal: 0 },
  neutral: { receptive_warm: 0.1, analytical_neutral: 0.7, guarded_defensive: 0.1, withdrawn_low_bandwidth: 0.1, volatile_high_arousal: 0 },
  surprise: { receptive_warm: 0.3, analytical_neutral: 0.4, guarded_defensive: 0, withdrawn_low_bandwidth: 0, volatile_high_arousal: 0.3 },
  fear: { receptive_warm: 0, analytical_neutral: 0, guarded_defensive: 0.6, withdrawn_low_bandwidth: 0.2, volatile_high_arousal: 0.2 },
  sadness: { receptive_warm: 0, analytical_neutral: 0, guarded_defensive: 0.4, withdrawn_low_bandwidth: 0.6, volatile_high_arousal: 0 },
  anger: { receptive_warm: 0, analytical_neutral: 0, guarded_defensive: 0.3, withdrawn_low_bandwidth: 0, volatile_high_arousal: 0.7 },
  disgust: { receptive_warm: 0, analytical_neutral: 0, guarded_defensive: 0.5, withdrawn_low_bandwidth: 0, volatile_high_arousal: 0.5 },
};

/** Weight η of the emotion evidence in archetype classification (chosen on MELD dev). */
export const EMOTION_ARCHETYPE_WEIGHT = 0; // evaluated: no gain on MELD dev, so off (docs/VALIDATION.md)

/** Base-rate-corrected emotion weights q_e ∝ p_e / π_e (so "neutral" does not win by prior). */
export function balancedEmotion(mix: EmotionMix): EmotionMix {
  const out = {} as EmotionMix;
  let s = 0;
  EMOTION_LABELS.forEach((label, k) => {
    out[label] = mix[label] / Math.exp(EMOTION_PRIOR[k]);
    s += out[label];
  });
  EMOTION_LABELS.forEach((label) => (out[label] /= s));
  return out;
}

/**
 * Archetype membership. Gaussian distance in the 5D state space, optionally multiplied by the
 * emotion evidence:  p_k ∝ exp(−‖S − μ_k‖² / 2σ²) · (Σ_e q_e M_ek + ε)^η.
 */
export function classifyArchetype(
  state: StateVector5D,
  emotion?: EmotionMix
): {
  archetype: ArchetypeId;
  confidence: number;
  similarities: Record<ArchetypeId, number>;
} {
  const logits = ARCHETYPE_IDS.map((id) => {
    let l = -squaredDistance(state, ARCHETYPE_META[id].centroid) / (2 * ARCHETYPE_SIGMA ** 2);
    const eta = EMOTION_ARCHETYPE_WEIGHT;
    if (emotion && eta > 0) {
      let support = 0;
      for (const label of EMOTION_LABELS) support += emotion[label] * EMOTION_TO_ARCHETYPE[label][id];
      l += eta * Math.log(support + 0.05);
    }
    return l;
  });
  const maxLogit = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - maxLogit));
  const sumExp = exps.reduce((a, b) => a + b, 0);

  const similarities = {} as Record<ArchetypeId, number>;
  let bestIdx = 0;
  ARCHETYPE_IDS.forEach((id, i) => {
    similarities[id] = exps[i] / sumExp;
    if (exps[i] > exps[bestIdx]) bestIdx = i;
  });
  const archetype = ARCHETYPE_IDS[bestIdx];
  return { archetype, confidence: similarities[archetype], similarities };
}

/** Keyword cues used to infer which strategy *your* message used (feeds the Markov counts). */
export const SELF_EMPATHY_PHRASES = [
  'understand', 'hear you', 'makes sense', 'fair point', 'appreciate', 'sorry',
  // validation / reflection of feelings (counselling micro-skills)
  'that sounds', 'sounds like', 'must be', 'must have been', "that's hard", 'that is hard', 'so hard',
  'i can imagine', "it's okay", 'it is okay', "it's ok", 'not alone', 'proud of you', 'good for you',
  "you're doing", 'you are doing', 'natural to feel', 'normal to feel', 'you feel', "you're feeling",
  'you are feeling',
];
/** Restatement and self-disclosure cues (map to mirroring the other person). */
export const SELF_MIRROR_PHRASES = [
  'so you', 'in other words', 'what i hear', "what i'm hearing", 'if i understand', 'to summarize',
  'me too', 'i have been', "i've been", 'when i was', 'i also', 'i went through', 'happened to me',
  'in my experience', 'i remember', 'i used to',
];
export const SELF_PLAYFUL_PHRASES = ['haha', 'lol', 'lmao', 'fair enough', 'coffee', 'deal'];
export const SELF_PLAYFUL_EMOJI_RE = /[\u{1F600}-\u{1F60F}]/u;
export const SELF_CALM_PHRASES = [
  'step back', 'same page', 'no rush', 'calm', 'together', 'align', 'pause', 'breathe', 'clarify calmly',
];
export const SELF_SPACE_PHRASES = ['no pressure', 'whenever you', 'take your time', 'ping me', 'no rush', 'later'];

export function inferSelfActionStrategy(
  selfMsg: MessageEvent,
  prevOtherSnapshot: StateSnapshot | null,
  precomputedTokens?: string[]
): ActionStrategyId {
  const lower = selfMsg.text.toLowerCase();
  const tokens = precomputedTokens ?? tokenize(selfMsg.text);

  const hasEmpathy =
    OPENNESS_MARKERS.some((m) => lower.includes(m)) ||
    SELF_EMPATHY_PHRASES.some((p) => lower.includes(p));
  const hasPlayful =
    SELF_PLAYFUL_PHRASES.some((p) => lower.includes(p)) || SELF_PLAYFUL_EMOJI_RE.test(selfMsg.text);
  const hasCalmAnchor = SELF_CALM_PHRASES.some((p) => lower.includes(p));
  const hasSpace =
    SELF_SPACE_PHRASES.some((p) => lower.includes(p)) ||
    (tokens.length <= 10 && !selfMsg.text.includes('?'));
  const hasQuestion = selfMsg.text.includes('?');
  const hasMirror = SELF_MIRROR_PHRASES.some((p) => lower.includes(p));

  if (
    prevOtherSnapshot &&
    prevOtherSnapshot.archetype === 'volatile_high_arousal' &&
    (hasCalmAnchor || hasEmpathy)
  ) {
    return 'deescalate_anchor';
  }
  if (hasMirror && !hasQuestion) return 'mirror_pace';
  if (hasEmpathy) return 'validate_empathize';
  if (hasPlayful) return 'playful_reframe';
  if (hasSpace && tokens.length <= 16) return 'strategic_space';
  if (hasQuestion || tokens.length <= 24) return 'direct_clarify';
  return 'mirror_pace';
}

function computeDriftVelocity(
  shortHistory: StateVector5D[],
  windowSize: number
): StateVector5D {
  const n = Math.min(shortHistory.length, Math.max(2, windowSize));
  if (n < 2 || shortHistory.length < 2) {
    return { valence: 0, arousal: 0, engagement: 0, directness: 0, trust: 0 };
  }

  const slice = shortHistory.slice(-n);
  const meanX = (n - 1) / 2;
  let denom = 0;
  for (let i = 0; i < n; i++) denom += (i - meanX) ** 2;
  if (denom === 0) {
    return { valence: 0, arousal: 0, engagement: 0, directness: 0, trust: 0 };
  }

  const slopeFor = (key: keyof StateVector5D): number => {
    const meanY = slice.reduce((acc, s) => acc + s[key], 0) / n;
    let num = 0;
    for (let i = 0; i < n; i++) {
      num += (i - meanX) * (slice[i][key] - meanY);
    }
    return clamp(num / denom, -1, 1);
  };

  return {
    valence: slopeFor('valence'),
    arousal: slopeFor('arousal'),
    engagement: slopeFor('engagement'),
    directness: slopeFor('directness'),
    trust: slopeFor('trust'),
  };
}

function emptyMatrix(): Record<ArchetypeId, Record<ArchetypeId, number>> {
  const m = {} as Record<ArchetypeId, Record<ArchetypeId, number>>;
  for (const from of ARCHETYPE_IDS) {
    m[from] = {} as Record<ArchetypeId, number>;
    for (const to of ARCHETYPE_IDS) {
      m[from][to] = 0;
    }
  }
  return m;
}

const LOCALIZED_RULES: Record<
  Exclude<LanguageCode, 'en'>,
  Record<ActionStrategyId, Omit<BehavioralRules, 'wordCountRange' | 'askQuestion'>>
> = {
  es: {
    validate_empathize: {
      questionRationale: 'Invita su perspectiva suavemente después de validar cómo se siente.',
      toneCalibration: 'Cálido, sereno y sin prisas; reconoce la inquietud sin escalar la urgencia.',
      avoidList: [
        'Defenderte de inmediato con "En realidad, yo..."',
        'Listas largas de argumentos o varias preguntas seguidas',
        'Minimizar con frases como "cálmate" o "no es para tanto"',
      ],
      exampleFraming:
        'Entiendo por qué esto generó frustración; gracias por decirlo claro. ¿Qué parte sientes que más urge ajustar?',
    },
    deescalate_anchor: {
      questionRationale: 'La alta tensión dificulta procesar detalles; ofrece una elección sencilla y clara.',
      toneCalibration: 'Tono bajo, sereno, sin actitud defensiva y enfocado en el objetivo común.',
      avoidList: [
        'Signos de exclamación, mayúsculas o sarcasmo reactivo',
        'Repasar culpas pasadas punto por punto',
        'Párrafos largos (>60 palabras) que aumentan la carga mental',
      ],
      exampleFraming:
        'Tienes razón en que el plazo está ajustado. Hagamos una pausa y prioricemos: ¿qué resolvemos primero, el alcance o la entrega?',
    },
    direct_clarify: {
      questionRationale: 'Elimina la ambigüedad directamente y sin rodeos para facilitar una respuesta rápida.',
      toneCalibration: 'Claro, objetivo, directo y respetuoso de su tiempo.',
      avoidList: [
        'Rodeos excesivos ("tal vez", "como que", "solo por si acaso")',
        'Disculparte de más antes de hacer una pregunta sencilla',
        'Incluir más de una pregunta en el mismo mensaje',
      ],
      exampleFraming:
        'Para desbloquear esto antes de las 3 PM: ¿avanzamos con la opción A tal cual o esperamos la versión revisada?',
    },
    strategic_space: {
      questionRationale: 'Dar espacio sin preguntas evita mayor distanciamiento cuando responde más lento.',
      toneCalibration: 'Ligero, sin presión, tranquilo y sin insistencia.',
      avoidList: [
        'Enviar mensajes repetidos para presionar ("¿pudiste verlo?")',
        'Respuestas cortantes o pasivo-agresivas ("ok", "como quieras")',
        'Exigir una respuesta o fecha límite inmediata',
      ],
      exampleFraming:
        'Sin prisa por esto; tómate el tiempo que necesites y me escribes cuando tengas un hueco esta semana.',
    },
    mirror_pace: {
      questionRationale: 'La curiosidad recíproca mantiene el impulso cuando ya hay sintonía y confianza.',
      toneCalibration: 'Iguala la longitud de sus mensajes, el uso de "nosotros" y su nivel de energía.',
      avoidList: [
        'Cambiar de golpe a respuestas frías de una palabra',
        'Responder con mensajes tres veces más largos de repente',
        'Cambiar de tema antes de reconocer lo que compartió',
      ],
      exampleFraming:
        'Coincido totalmente con lo que notaste. ¿Cómo ves el siguiente paso por tu lado?',
    },
    playful_reframe: {
      questionRationale: 'Una curiosidad ligera con calidez suave recupera la fluidez de la charla.',
      toneCalibration: 'Calidez amable y natural, sin chistes forzados cuando la energía es moderada.',
      avoidList: [
        'Sarcasmo o bromas pesadas si la confianza está baja',
        'Sobreanalizar demasiado el tono de la conversación',
        'Exceso de signos de exclamación si su energía es baja',
      ],
      exampleFraming:
        'Justo eso—al menos sobrevivimos al arranque de semana. ¿Te va bien charlar 15 minutos mañana para alinear notas?',
    },
  },
  fr: {
    validate_empathize: {
      questionRationale: 'Invitez leur point de vue avec douceur après avoir reconnu leur ressenti.',
      toneCalibration: 'Chaleureux, posé et calme ; accueillez la préoccupation sans amplifier l’urgence.',
      avoidList: [
        'Vous justifier d’emblée avec « En fait, j’ai... »',
        'Réfutations en rafale ou plusieurs questions à la fois',
        'Minimiser avec « calme-toi » ou « ce n’est rien »',
      ],
      exampleFraming:
        'Je comprends pourquoi c’était frustrant — merci de l’avoir dit franchement. Qu’est-ce qui coince le plus pour qu’on règle ça proprement ?',
    },
    deescalate_anchor: {
      questionRationale: 'Une forte tension nuit à l’analyse ; proposez un choix simple et concret.',
      toneCalibration: 'Calme, non défensif, régulier et ancré sur un objectif partagé.',
      avoidList: [
        'Points d’exclamation, majuscules ou ironie réactive',
        'Reproches détaillés sur le passé',
        'Longs paragraphes (>60 mots) qui saturent l’attention',
      ],
      exampleFraming:
        'Vous avez raison, le délai est serré. Prenons un instant pour prioriser : on traite d’abord le périmètre ou la passation ?',
    },
    direct_clarify: {
      questionRationale: 'Levez l’ambiguïté directement et sans détours pour faciliter la réponse.',
      toneCalibration: 'Clair, factuel, concis et respectueux de leur temps.',
      avoidList: [
        'Accumuler les hésitations (« peut-être », « un peu », « éventuellement »)',
        'Trop vous excuser avant une question simple',
        'Poser plusieurs questions dans un seul message',
      ],
      exampleFraming:
        'Pour avancer avant 15h : on livre l’option A telle quelle ou on attend la version révisée ?',
    },
    strategic_space: {
      questionRationale: 'Retirer la pression d’une question évite le repli quand les réponses ralentissent.',
      toneCalibration: 'Léger, sans exigence, serein et sans relance.',
      avoidList: [
        'Relances répétées (« juste pour vérifier ? »)',
        'Brièveté sèche ou passive-agressive (« ok », « peu importe »)',
        'Exiger une réponse immédiate',
      ],
      exampleFraming:
        'Aucune urgence là-dessus — prenez le temps qu’il vous faut et faites-moi signe dès que votre semaine s’allège.',
    },
    mirror_pace: {
      questionRationale: 'Une curiosité réciproque entretient l’élan lorsque la confiance est alignée.',
      toneCalibration: 'Accordez la longueur de vos messages, le « nous » et le niveau d’énergie.',
      avoidList: [
        'Basculer soudain vers des réponses froides d’un seul mot',
        'Écrire trois fois plus long d’un coup',
        'Changer de sujet sans rebondir sur leur message',
      ],
      exampleFraming:
        'Ça rejoint tout à fait ce que j’ai observé aussi. Comment voyez-vous la suite de votre côté ?',
    },
    playful_reframe: {
      questionRationale: 'Une curiosité légère et chaleureuse relance naturellement l’échange.',
      toneCalibration: 'Chaleureux, souple et convivial sans humour forcé.',
      avoidList: [
        'Sarcasme ou taquinerie si la confiance est basse',
        'Sur-analyse sérieuse de la discussion',
        'Trop de points d’exclamation si leur rythme est calme',
      ],
      exampleFraming:
        'Bien vu — on a au moins survécu au début de semaine. On prend 15 minutes demain pour échanger nos notes ?',
    },
  },
  de: {
    validate_empathize: {
      questionRationale: 'Lade behutsam zu ihrer Sichtweise ein, nachdem du ihr Gefühl benannt hast.',
      toneCalibration: 'Warm, ruhig und entschleunigt; nimm das Anliegen ernst ohne Hektik.',
      avoidList: [
        'Sofortige Rechtfertigung mit „Eigentlich habe ich...“',
        'Lange Gegenargumente oder mehrere Fragen gleichzeitig',
        'Abwiegeln mit „Beruhig dich“ oder „Ist nicht so schlimm“',
      ],
      exampleFraming:
        'Ich verstehe, warum das frustrierend war — danke für die klare Rückmeldung. Was hakt gerade am meisten, damit wir es sauber lösen?',
    },
    deescalate_anchor: {
      questionRationale: 'Hohe Anspannung erschwert komplexe Abwägungen; biete eine einfache Wahl.',
      toneCalibration: 'Ruhig, sachlich, nicht defensiv und auf das gemeinsame Ziel fokussiert.',
      avoidList: [
        'Ausrufezeichen, Großbuchstaben oder gereizter Sarkasmus',
        'Punkt-für-Punkt-Schuldzuweisungen',
        'Lange Absätze (>60 Wörter), die überfordern',
      ],
      exampleFraming:
        'Du hast recht, der Zeitplan ist eng. Lass uns kurz sortieren: Ist Umfang oder Übergabe jetzt Priorität?',
    },
    direct_clarify: {
      questionRationale: 'Sprich Unklarheiten ohne Umschweife an, damit die Antwort leicht fällt.',
      toneCalibration: 'Präzise, objektiv, klar und respektvoll gegenüber der Zeit.',
      avoidList: [
        'Weichmacher („vielleicht“, „irgendwie“, „eventuell“)',
        'Übermäßige Entschuldigungen vor einer einfachen Frage',
        'Mehr als eine Frage in derselben Nachricht',
      ],
      exampleFraming:
        'Damit wir vor 15 Uhr weiterkommen: Sollen wir Option A direkt umsetzen oder auf das Update warten?',
    },
    strategic_space: {
      questionRationale: 'Ohne Fragedruck verhinderst du weiteren Rückzug bei langsameren Antworten.',
      toneCalibration: 'Unaufgeregt, ohne Druck, gelassen und nicht drängend.',
      avoidList: [
        'Doppel-Nachrichten („wollte nur kurz nachhaken?“)',
        'Passiv-aggressive Kürze („ok“, „mir egal“)',
        'Sofortige Rückmeldung oder Frist einfordern',
      ],
      exampleFraming:
        'Kein Stress deswegen — nimm dir die Zeit, die du brauchst, und melde dich einfach, wenn es bei dir passt.',
    },
    mirror_pace: {
      questionRationale: 'Gegenseitiges Interesse hält den Fluss stabil, wenn Vertrauen bereits da ist.',
      toneCalibration: 'Passe Satzlänge, „wir“-Bezug und Energieniveau an dein Gegenüber an.',
      avoidList: [
        'Abrupter Wechsel zu kalten Ein-Wort-Antworten',
        'Plötzlich dreimal längere Texte schreiben',
        'Themenwechsel ohne auf den vorherigen Punkt einzugehen',
      ],
      exampleFraming:
        'Das deckt sich genau mit meinem Eindruck. Wie siehst du den nächsten Schritt von deiner Seite?',
    },
    playful_reframe: {
      questionRationale: 'Leichte Neugier mit warmer Lockerheit bringt den Austausch wieder in Fluss.',
      toneCalibration: 'Freundlich, locker und einladend ohne erzwungene Witze.',
      avoidList: [
        'Sarkasmus oder Neckereien bei geringem Vertrauen',
        'Schwere Meta-Analyse des Gesprächs',
        'Zu viele Ausrufezeichen bei ruhigem Tonfall',
      ],
      exampleFraming:
        'Fairer Punkt — immerhin haben wir den Wochenstart überstanden. Sollen wir morgen 15 Minuten Notizen abgleichen?',
    },
  },
  pt: {
    validate_empathize: {
      questionRationale: 'Convide a perspectiva com calma depois de reconhecer o sentimento.',
      toneCalibration: 'Caloroso, firme e sem pressa; acolha a preocupação sem aumentar a urgência.',
      avoidList: [
        'Se defender logo de cara com "Na verdade, eu..."',
        'Vários contra-argumentos ou muitas perguntas seguidas',
        'Minimizar com "acalme-se" ou "não é para tanto"',
      ],
      exampleFraming:
        'Entendo por que isso gerou frustração — obrigado por avisar direto. O que mais está travando para ajustarmos bem?',
    },
    deescalate_anchor: {
      questionRationale: 'Alta tensão dificulta análises longas; ofereça uma escolha simples.',
      toneCalibration: 'Calmo, não defensivo, constante e focado no objetivo em comum.',
      avoidList: [
        'Exclamações, letras maiúsculas ou sarcasmo',
        'Cobranças detalhadas sobre erros passados',
        'Parágrafos longos (>60 palavras) que aumentam a carga',
      ],
      exampleFraming:
        'Você tem razão, o prazo está apertado. Vamos pausar um segundo e alinhar: a prioridade agora é escopo ou entrega?',
    },
    direct_clarify: {
      questionRationale: 'Vá direto ao ponto sem rodeios para facilitar uma resposta rápida.',
      toneCalibration: 'Direto, objetivo, claro e respeitoso com o tempo.',
      avoidList: [
        'Excesso de hesitações ("talvez", "meio que", "quem sabe")',
        'Pedir desculpas demais antes de uma pergunta simples',
        'Juntar mais de uma pergunta na mesma mensagem',
      ],
      exampleFraming:
        'Para destravarmos antes das 15h: seguimos com a opção A como está ou aguardamos a revisão?',
    },
    strategic_space: {
      questionRationale: 'Tirar a pressão de perguntas evita afastamento quando a resposta demora.',
      toneCalibration: 'Leve, sem cobrança, tranquilo e sem insistir.',
      avoidList: [
        'Mandar mensagens repetidas cobrando ("conseguiu ver?")',
        'Respostas secas ou passivo-agressivas ("ok", "tanto faz")',
        'Exigir resposta ou prazo imediato',
      ],
      exampleFraming:
        'Sem pressa alguma nisso — tire o tempo que precisar e me avise quando sua semana aliviar.',
    },
    mirror_pace: {
      questionRationale: 'Curiosidade mútua mantém o ritmo quando já existe sintonia e confiança.',
      toneCalibration: 'Acompanhe o tamanho das frases, o uso de "nós" e o nível de energia.',
      avoidList: [
        'Mudar de repente para respostas frias de uma palavra',
        'Escrever mensagens três vezes maiores do nada',
        'Mudar de assunto sem responder ao ponto anterior',
      ],
      exampleFraming:
        'Faz todo sentido com o que notei também. Como você enxerga o próximo passo por aí?',
    },
    playful_reframe: {
      questionRationale: 'Curiosidade leve com simpatia ajuda a destravar o ritmo da conversa.',
      toneCalibration: 'Simpático, acolhedor e leve, sem piadas forçadas.',
      avoidList: [
        'Sarcasmo ou brincadeiras se a confiança estiver baixa',
        'Análise pesada demais sobre a própria conversa',
        'Exagerar nas exclamações se a outra pessoa estiver calma',
      ],
      exampleFraming:
        'Justo — pelo menos sobrevivemos à segunda-feira. Topa 15 minutos amanhã para trocar ideias?',
    },
  },
  ...EXTRA_LOCALIZED_RULES,
};

function buildRulesForAction(
  action: ActionStrategyId,
  snapshot: StateSnapshot,
  goal: PolicyGoal,
  language: LanguageCode = 'en'
): BehavioralRules {
  const { shortTerm, driftVelocity, temporal } = snapshot;

  let base: BehavioralRules;
  switch (action) {
    case 'validate_empathize':
      base = {
        wordCountRange: [22, 48],
        askQuestion: 'yes_open',
        questionRationale: 'Invite perspective gently after naming their feeling so it does not feel interrogative.',
        toneCalibration:
          shortTerm.arousal > 0.35
            ? 'Warm, grounded, slower cadence; mirror concern without matching urgency.'
            : 'Receptive, affirming, and unhurried with first-person accountability.',
        avoidList: [
          'Prematurely defending your intent with "Actually, I..."',
          'Bullet-point rebuttals or rapid multi-part questions',
          'Dismissive minimizers like "calm down" or "it is not a big deal"',
        ],
        exampleFraming:
          'I hear why that felt frustrating—thanks for flagging it directly. Want to share what felt most off so we can fix it cleanly?',
      };
      break;
    case 'deescalate_anchor':
      base = {
        wordCountRange: [15, 34],
        askQuestion: 'yes_binary',
        questionRationale: 'High arousal impairs complex processing; offer one simple grounding choice.',
        toneCalibration: 'Low-arousal, non-defensive, steady, and anchored on shared outcome.',
        avoidList: [
          'Exclamation marks, all-caps emphasis, or reactive sarcasm',
          'Point-by-point historical blame',
          'Long paragraphs (>60 words) that escalate cognitive load',
        ],
        exampleFraming:
          'You are right that this timeline is tight. Let us pause for a second and align on the top blocker—is scope or handoff the priority?',
      };
      break;
    case 'direct_clarify':
      base = {
        wordCountRange: [14, 32],
        askQuestion: goal === 'extract_clarity' ? 'yes_binary' : 'yes_open',
        questionRationale: 'Target ambiguity directly with zero hedging so they can respond with low friction.',
        toneCalibration: 'Crisp, objective, declarative, and respectful of bandwidth.',
        avoidList: [
          'Hedging stacks ("maybe", "kind of", "just wondering if perhaps")',
          'Over-apologizing before asking a straightforward question',
          'Bundling more than one question in the same message',
        ],
        exampleFraming:
          'To keep us unblocked before 3 PM: should we ship option A as-is, or hold for the revised spec?',
      };
      break;
    case 'strategic_space':
      base = {
        wordCountRange: [8, 22],
        askQuestion: 'no_statement',
        questionRationale:
          temporal.latencyZScore > 0.8
            ? 'Latency z-score is elevated; removing question pressure prevents further withdrawal.'
            : 'Give autonomy while keeping the door open without guilt.',
        toneCalibration: 'Breezy, zero-demand, calm, and non-chasing.',
        avoidList: [
          'Double-texting or follow-up nudges ("just checking in?")',
          'Passive-aggressive brevity ("k", "fine")',
          'Demanding an immediate timeline or explanation',
        ],
        exampleFraming:
          'No rush at all on this—take the space you need and ping me whenever your week opens up.',
      };
      break;
    case 'mirror_pace':
      base = {
        wordCountRange: [18, 42],
        askQuestion: 'yes_open',
        questionRationale: 'Reciprocal curiosity sustains momentum when engagement and trust are already aligned.',
        toneCalibration: 'Match their sentence rhythm, pronoun inclusivity ("we"), and energy level.',
        avoidList: [
          'Abruptly switching to cold one-word replies',
          'Over-investing 3x their token length abruptly',
          'Changing topics before acknowledging their thread',
        ],
        exampleFraming:
          'That tracks completely with what I noticed too. How are you thinking about the next step on that?',
      };
      break;
    case 'playful_reframe':
      base = {
        wordCountRange: [10, 26],
        askQuestion: 'yes_open',
        questionRationale: 'Low-stakes curiosity paired with light warmth restores conversational flow.',
        toneCalibration:
          driftVelocity.valence < -0.1
            ? 'Gentle warmth without forced jokes; keep tone light and grounded.'
            : 'Playful, expressive, and socially inviting.',
        avoidList: [
          'Sarcasm or teasing if trust (τ) is negative',
          'Heavy serious meta-analysis of the conversation',
          'Overusing exclamation points if their arousal is low',
        ],
        exampleFraming:
          'Fair enough—looks like we both survived Monday unscathed. Worth grabbing 15 minutes tomorrow to trade notes?',
      };
      break;
  }

  if (language !== 'en') {
    const loc = { ...LOCALIZED_RULES[language][action] };
    const variants = RULE_VARIANTS[language];
    // Apply the same state-dependent branches as the English rules above.
    if (action === 'validate_empathize' && !(shortTerm.arousal > 0.35)) {
      loc.toneCalibration = variants.validateCalmTone;
    } else if (action === 'strategic_space' && !(temporal.latencyZScore > 0.8)) {
      loc.questionRationale = variants.spaceDefaultRationale;
    } else if (action === 'playful_reframe' && !(driftVelocity.valence < -0.1)) {
      loc.toneCalibration = variants.playfulUpbeatTone;
    }
    return {
      wordCountRange: base.wordCountRange,
      askQuestion: base.askQuestion,
      ...loc,
    };
  }
  return base;
}

const PLAIN_I18N: Record<
  LanguageCode,
  {
    moodMap: Record<ArchetypeId, string>;
    trends: { steady: string; heating: string; pulling: string; warming: string };
    actionAdvice: Record<ActionStrategyId, string>;
    shifts: { anomaly: string; slow: string; baseline: string };
    connector: string;
  }
> = {
  en: {
    moodMap: {
      receptive_warm: 'Warm & Open',
      analytical_neutral: 'Focused & Matter-of-Fact',
      guarded_defensive: 'Cautious & Guarded',
      withdrawn_low_bandwidth: 'Pulling Back / Low Energy',
      volatile_high_arousal: 'Tense & Frustrated',
    },
    trends: {
      steady: 'Steady',
      heating: 'Heating Up',
      pulling: 'Pulling Away',
      warming: 'Warming Up',
    },
    actionAdvice: {
      validate_empathize: 'acknowledge how they feel first before jumping into fixes.',
      deescalate_anchor: 'stay calm, keep your reply short, and focus on one simple next step.',
      direct_clarify: 'give a clear, direct answer and ask one simple question.',
      strategic_space: 'keep it light with no pressure so they can reply on their own time.',
      mirror_pace: 'match their tone and length to keep the conversation flowing naturally.',
      playful_reframe: 'keep things warm and lighthearted to ease the mood.',
    },
    shifts: {
      anomaly: 'They seem noticeably different from their usual tone right now',
      slow: 'They are taking much longer than usual to reply',
      baseline: 'Their tone is close to their usual baseline',
    },
    connector: 'and sound',
  },
  es: {
    moodMap: {
      receptive_warm: 'Cálido y Abierto',
      analytical_neutral: 'Enfocado y Objetivo',
      guarded_defensive: 'Cauteloso y Defensivo',
      withdrawn_low_bandwidth: 'Distante / Poca Energía',
      volatile_high_arousal: 'Tenso y Frustrado',
    },
    trends: {
      steady: 'Estable',
      heating: 'Subiendo Tensión',
      pulling: 'Alejándose',
      warming: 'Mejorando',
    },
    actionAdvice: {
      validate_empathize: 'reconoce primero cómo se sienten antes de pasar a soluciones.',
      deescalate_anchor: 'mantén la calma, responde breve y enfócate en un solo paso.',
      direct_clarify: 'da una respuesta clara y directa con una sola pregunta sencilla.',
      strategic_space: 'mantén el tono ligero y sin presión para que respondan a su ritmo.',
      mirror_pace: 'iguala su tono y extensión para que la charla fluya con naturalidad.',
      playful_reframe: 'aporta calidez y ligereza para suavizar el ambiente.',
    },
    shifts: {
      anomaly: 'Su tono actual se nota distinto a su comportamiento habitual',
      slow: 'Están tardando mucho más de lo normal en responder',
      baseline: 'Su tono está cerca de su línea base habitual',
    },
    connector: 'y suenan',
  },
  fr: {
    moodMap: {
      receptive_warm: 'Chaleureux et Ouvert',
      analytical_neutral: 'Concentré et Factuel',
      guarded_defensive: 'Prudent et Sur la Réserve',
      withdrawn_low_bandwidth: 'En Retrait / Faible Énergie',
      volatile_high_arousal: 'Tendu et Frustré',
    },
    trends: {
      steady: 'Stable',
      heating: 'Tension en Hausse',
      pulling: 'En Retrait',
      warming: 'Plus Chaleureux',
    },
    actionAdvice: {
      validate_empathize: 'reconnaissez d’abord leur ressenti avant de proposer des solutions.',
      deescalate_anchor: 'restez calme, répondez brièvement et ciblez une seule étape simple.',
      direct_clarify: 'donnez une réponse claire et directe avec une seule question simple.',
      strategic_space: 'restez léger et sans pression pour qu’ils répondent à leur rythme.',
      mirror_pace: 'accordez votre ton et votre longueur pour garder un échange fluide.',
      playful_reframe: 'gardez une touche chaleureuse et légère pour détendre l’atmosphère.',
    },
    shifts: {
      anomaly: 'Leur ton actuel s’écarte nettement de leur style habituel',
      slow: 'Ils mettent nettement plus de temps que d’habitude à répondre',
      baseline: 'Leur ton reste proche de leur niveau habituel',
    },
    connector: 'avec un ton',
  },
  de: {
    moodMap: {
      receptive_warm: 'Warm & Offen',
      analytical_neutral: 'Fokussiert & Sachlich',
      guarded_defensive: 'Vorsichtig & Zurückhaltend',
      withdrawn_low_bandwidth: 'Zurückgezogen / Wenig Energie',
      volatile_high_arousal: 'Angespannt & Frustriert',
    },
    trends: {
      steady: 'Stabil',
      heating: 'Eskalierend',
      pulling: 'Rückzug',
      warming: 'Wird Wärmer',
    },
    actionAdvice: {
      validate_empathize: 'erkenne zuerst ihr Gefühl an, bevor du zu Lösungen springst.',
      deescalate_anchor: 'bleib ruhig, antworte kurz und fokussiere einen einfachen Schritt.',
      direct_clarify: 'gib eine klare, direkte Antwort mit einer einzigen einfachen Frage.',
      strategic_space: 'halte es locker und ohne Druck, damit sie in ihrem Tempo antworten.',
      mirror_pace: 'passe Tonfall und Länge an, damit das Gespräch natürlich weiterläuft.',
      playful_reframe: 'halte die Stimmung warm und leicht, um Anspannung zu lösen.',
    },
    shifts: {
      anomaly: 'Ihr Ton weicht spürbar von ihrem üblichen Stil ab',
      slow: 'Sie brauchen deutlich länger als sonst für eine Antwort',
      baseline: 'Ihr Ton liegt nah an ihrer gewohnten Basislinie',
    },
    connector: 'und wirken',
  },
  pt: {
    moodMap: {
      receptive_warm: 'Caloroso e Aberto',
      analytical_neutral: 'Focado e Objetivo',
      guarded_defensive: 'Cauteloso e Defensivo',
      withdrawn_low_bandwidth: 'Distante / Pouca Energia',
      volatile_high_arousal: 'Tenso e Frustrado',
    },
    trends: {
      steady: 'Estável',
      heating: 'Esquentando',
      pulling: 'Se Afastando',
      warming: 'Melhorando',
    },
    actionAdvice: {
      validate_empathize: 'reconheça como se sentem primeiro antes de ir para soluções.',
      deescalate_anchor: 'mantenha a calma, responda curto e foque em um próximo passo simples.',
      direct_clarify: 'dê uma resposta clara e direta com apenas uma pergunta simples.',
      strategic_space: 'mantenha leve e sem pressão para que respondam no próprio tempo.',
      mirror_pace: 'acompanhe o tom e o tamanho das mensagens para manter o fluxo natural.',
      playful_reframe: 'mantenha um tom acolhedor e leve para suavizar o clima.',
    },
    shifts: {
      anomaly: 'O tom atual parece bem diferente do padrão habitual',
      slow: 'Estão demorando bem mais que o normal para responder',
      baseline: 'O tom está próximo da linha de base habitual',
    },
    connector: 'e parecem',
  },
  ...EXTRA_PLAIN_I18N,
};

function buildPlainLanguageInsight(
  snapshot: StateSnapshot,
  topAction: ActionStrategyId,
  language: LanguageCode = 'en'
): { plainOneLiner: string; plainTrendLabel: string; plainMoodLabel: string } {
  const { archetype, driftVelocity } = snapshot;
  const loc = PLAIN_I18N[language];

  const plainTrendLabel = loc.trends[classifyTrend(driftVelocity)];

  const shiftClause = hasMoodAnomaly(snapshot)
    ? loc.shifts.anomaly
    : hasLatencySpike(snapshot)
      ? loc.shifts.slow
      : loc.shifts.baseline;

  const moodLabel = loc.moodMap[archetype];
  const plainOneLiner = `${shiftClause} ${loc.connector} ${moodLabel.toLowerCase()} — ${loc.actionAdvice[topAction]}`;

  return {
    plainOneLiner,
    plainTrendLabel,
    plainMoodLabel: moodLabel,
  };
}

export function runBehaviorEngine(
  messages: MessageEvent[],
  context: ContextType,
  rawConfig: EngineConfig
): EngineResult {
  const config = normalizeEngineConfig(rawConfig);
  const lang: LanguageCode = isValidLanguageCode(config.language) ? config.language : 'en';
  const locStrings = UI_TRANSLATIONS[lang];
  const effectiveFormula: FormulaWeights = {
    ...DEFAULT_FORMULA_WEIGHTS,
    ...(config.formula ?? {}),
  };
  const warnings: string[] = [];

  // Normalise timestamps once. Invalid timestamps never reach the maths (they used to turn every
  // later state into NaN): they inherit the previous valid timestamp in input order and are reported.
  const inContext = messages.filter((m) => m && m.context === context && typeof m.text === 'string');
  const otherContexts = messages.length - inContext.length;
  if (otherContexts > 0) {
    warnings.push(
      `${otherContexts} message(s) belong to a different context than "${context}" and were not analysed.`
    );
  }
  const parsedTimes = inContext.map((m) => parseTimestampMs(m.timestamp));
  const firstValid = parsedTimes.find((t) => t !== null) ?? 0;
  let carry: number = firstValid;
  const indexed = inContext.map((m, idx) => {
    const parsed = parsedTimes[idx];
    if (parsed === null) {
      warnings.push(`Message "${m.id}" has an invalid timestamp; it was placed after the previous message.`);
      return { m, idx, ts: carry };
    }
    carry = parsed;
    return { m, idx, ts: parsed };
  });
  indexed.sort((a, b) => a.ts - b.ts || a.idx - b.idx);
  const sorted = indexed.map((x) => x.m);

  const snapshots: StateSnapshot[] = [];
  const shortHistory: StateVector5D[] = [];
  const featureState = createFeatureState();

  let prevShort: StateVector5D | null = null;
  let prevEmotion: EmotionMix | null = null;
  let prevBase: StateVector5D | null = null;

  // Empirical transition counts N(s, a, s')
  const countsByAction = {} as Record<
    ActionStrategyId,
    Record<ArchetypeId, Record<ArchetypeId, number>>
  >;
  for (const a of ACTION_STRATEGIES) {
    countsByAction[a] = emptyMatrix();
  }
  const aggregateCounts = emptyMatrix();

  let pendingSelfAction: ActionStrategyId | null = null;
  let lastOtherSnapshot: StateSnapshot | null = null;
  let selfMessagesCount = 0;
  let totalObservedTransitions = 0;
  let unattributedTransitions = 0;

  for (let i = 0; i < indexed.length; i++) {
    const { m: msg, ts } = indexed[i];
    const tokens = tokenize(msg.text);

    if (msg.sender === 'self') {
      selfMessagesCount += 1;
      pendingSelfAction =
        msg.strategy && (ACTION_STRATEGIES as string[]).includes(msg.strategy)
          ? msg.strategy
          : inferSelfActionStrategy(msg, lastOtherSnapshot, tokens);
      observeMessage(featureState, msg, ts, tokens);
      continue;
    }

    const temporal = computeTemporalFeatures(featureState, msg, ts);
    const linguistic = computeLinguisticFeatures(featureState, tokens);
    const effort = computeEffortFeatures(featureState, msg, tokens);
    const semantic = extractSemanticFeatures(msg, linguistic, temporal, effectiveFormula, tokens);
    observeMessage(featureState, msg, ts, tokens);

    // Construct 5D observation vector O_t in [-1, 1]^5
    const engWeightSum = Math.max(
      0.01,
      effectiveFormula.engagementEffortWeight +
        effectiveFormula.engagementQuestionWeight +
        effectiveFormula.engagementLatencyWeight
    );
    const effortComponent = clamp(
      (effectiveFormula.engagementEffortWeight * Math.tanh((effort.tokenAsymmetry - 1) * 1.4) +
        effectiveFormula.engagementQuestionWeight * effort.questionReciprocity +
        effectiveFormula.engagementLatencyWeight * clamp(-temporal.latencyZScore / 2.2, -1, 1)) /
        engWeightSum,
      -1,
      1
    );

    const observation: StateVector5D = {
      valence: semantic.valenceRaw,
      arousal: semantic.arousalRaw,
      engagement: effortComponent,
      directness: semantic.directnessRaw,
      trust: semantic.trustRaw,
    };

    const aS = config.alphaShort;
    const aB = config.alphaBase;

    const shortTerm: StateVector5D =
      prevShort === null
        ? { ...observation }
        : {
            valence: aS * observation.valence + (1 - aS) * prevShort.valence,
            arousal: aS * observation.arousal + (1 - aS) * prevShort.arousal,
            engagement: aS * observation.engagement + (1 - aS) * prevShort.engagement,
            directness: aS * observation.directness + (1 - aS) * prevShort.directness,
            trust: aS * observation.trust + (1 - aS) * prevShort.trust,
          };

    const baseline: StateVector5D =
      prevBase === null
        ? { ...observation }
        : {
            valence: aB * observation.valence + (1 - aB) * prevBase.valence,
            arousal: aB * observation.arousal + (1 - aB) * prevBase.arousal,
            engagement: aB * observation.engagement + (1 - aB) * prevBase.engagement,
            directness: aB * observation.directness + (1 - aB) * prevBase.directness,
            trust: aB * observation.trust + (1 - aB) * prevBase.trust,
          };

    const anomaly: StateVector5D = {
      valence: shortTerm.valence - baseline.valence,
      arousal: shortTerm.arousal - baseline.arousal,
      engagement: shortTerm.engagement - baseline.engagement,
      directness: shortTerm.directness - baseline.directness,
      trust: shortTerm.trust - baseline.trust,
    };

    shortHistory.push(shortTerm);
    const driftVelocity = computeDriftVelocity(shortHistory, config.driftWindow);
    // Emotion evidence, smoothed with the same short-term rate as the state.
    const qNow = balancedEmotion(semantic.emotionMix);
    const emotionShort: EmotionMix =
      prevEmotion === null
        ? qNow
        : (Object.fromEntries(
            EMOTION_LABELS.map((l) => [l, config.alphaShort * qNow[l] + (1 - config.alphaShort) * prevEmotion![l]])
          ) as unknown as EmotionMix);
    prevEmotion = emotionShort;
    const { archetype, confidence, similarities } = classifyArchetype(shortTerm, emotionShort);

    const snapshot: StateSnapshot = {
      stepIndex: snapshots.length + 1,
      messageId: msg.id,
      timestamp: msg.timestamp,
      senderName: msg.senderName,
      text: msg.text,
      observation,
      shortTerm,
      baseline,
      anomaly,
      anomalyNorm: vectorNorm(anomaly),
      baselineProvisional: snapshots.length + 1 < BASELINE_MIN_TURNS,
      driftVelocity,
      driftNorm: vectorNorm(driftVelocity),
      archetype,
      archetypeLabel: locStrings.archetypes[archetype].label,
      archetypeConfidence: confidence,
      archetypeSimilarities: similarities,
      temporal,
      linguistic,
      effort,
      semantic,
      precedingSelfAction: pendingSelfAction,
    };

    if (lastOtherSnapshot !== null) {
      aggregateCounts[lastOtherSnapshot.archetype][archetype] += 1;
      totalObservedTransitions += 1;
      if (pendingSelfAction !== null) {
        countsByAction[pendingSelfAction][lastOtherSnapshot.archetype][archetype] += 1;
      } else {
        // The other person wrote again without a reply from you: no action caused this transition,
        // so it is not credited to any action-conditioned row (it only enters the aggregate matrix).
        unattributedTransitions += 1;
      }
    }

    snapshots.push(snapshot);
    lastOtherSnapshot = snapshot;
    prevShort = shortTerm;
    prevBase = baseline;
    pendingSelfAction = null;
  }

  // Compute Laplace-smoothed transition probabilities P(s' | s, a)
  // Combining structural behavioral prior pseudo-counts + empirical counts + Laplace lambda
  const probabilitiesByAction = {} as Record<
    ActionStrategyId,
    Record<ArchetypeId, Record<ArchetypeId, number>>
  >;
  const lambda = Math.max(0.05, config.laplaceLambda);

  for (const a of ACTION_STRATEGIES) {
    probabilitiesByAction[a] = emptyMatrix();
    for (const from of ARCHETYPE_IDS) {
      let rowSum = 0;
      for (const to of ARCHETYPE_IDS) {
        rowSum += PRIOR_DYNAMICS[a][from][to] + countsByAction[a][from][to] + lambda;
      }
      for (const to of ARCHETYPE_IDS) {
        probabilitiesByAction[a][from][to] =
          (PRIOR_DYNAMICS[a][from][to] + countsByAction[a][from][to] + lambda) / rowSum;
      }
    }
  }

  const aggregateProbabilities = emptyMatrix();
  for (const from of ARCHETYPE_IDS) {
    let rowSum = 0;
    for (const to of ARCHETYPE_IDS) {
      rowSum += aggregateCounts[from][to] + lambda;
    }
    for (const to of ARCHETYPE_IDS) {
      aggregateProbabilities[from][to] = (aggregateCounts[from][to] + lambda) / rowSum;
    }
  }

  const transitions: TransitionMatrixData = {
    laplaceAlpha: lambda,
    totalObservedTransitions,
    unattributedTransitions,
    countsByAction,
    probabilitiesByAction,
    aggregateCounts,
    aggregateProbabilities,
  };

  const rewardVector: Record<ArchetypeId, number> = {
    ...REWARD_VECTORS[config.goal],
    ...(config.rewardOverrides ?? {}),
  };
  const latestSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;

  const customTerms = config.customPolicyTerms;
  const customPolicyActive = Array.isArray(customTerms) && customTerms.length > 0;
  // Empty when no custom equation is active: ranking then uses Q(s, a) + documented regularisers.
  const effectivePolicyTerms = customPolicyActive ? customTerms : [];

  let recommendation: PolicyRecommendation | null = null;
  if (latestSnapshot) {
    const s = latestSnapshot.archetype;

    const rawEvals = ACTION_STRATEGIES.map((action) => {
      const dist = probabilitiesByAction[action][s];
      let q = 0;
      for (const sPrime of ARCHETYPE_IDS) {
        q += dist[sPrime] * rewardVector[sPrime];
      }

      // Documented context adjustments ρ(s, a) (shared with the Formula Sandbox).
      q += contextAdjustment(action, s, latestSnapshot, config.goal);
      q += emotionAdjustment(action, balancedEmotion(latestSnapshot.semantic.emotionMix));

      const finalUtility = customPolicyActive
        ? evaluatePolicyEquation(customTerms, action, q, latestSnapshot).totalScore
        : q;

      return {
        action,
        label: locStrings.actions[action].label,
        expectedUtility: finalUtility,
        baseExpectedUtility: q,
        probabilityDistribution: dist,
        confidence: 0,
      };
    });

    const maxQ = Math.max(...rawEvals.map((e) => e.expectedUtility));
    const exps = rawEvals.map((e) => Math.exp((e.expectedUtility - maxQ) * 5.0));
    const sumExp = exps.reduce((a, b) => a + b, 0);

    const rankedActions: ActionEvaluation[] = rawEvals
      .map((e, idx) => ({
        ...e,
        confidence: sumExp > 0 ? exps[idx] / sumExp : 1 / rawEvals.length,
      }))
      .sort((a, b) => b.expectedUtility - a.expectedUtility);

    const best = rankedActions[0];

    // How much of the transition model for the current state comes from this conversation's own
    // observations versus the built-in prior pseudo-counts + Laplace smoothing.
    let observedMass = 0;
    let pseudoMass = 0;
    for (const a of ACTION_STRATEGIES) {
      for (const sPrime of ARCHETYPE_IDS) {
        observedMass += countsByAction[a][s][sPrime];
        pseudoMass += PRIOR_DYNAMICS[a][s][sPrime] + lambda;
      }
    }
    const empiricalShare = observedMass / (observedMass + pseudoMass);
    const { summary, shiftAlerts } = buildLocalizedDiagnosticSummary(
      latestSnapshot,
      config.goal,
      lang
    );
    const { plainOneLiner, plainTrendLabel, plainMoodLabel } = buildPlainLanguageInsight(
      latestSnapshot,
      best.action,
      lang
    );

    recommendation = {
      goal: config.goal,
      currentArchetype: s,
      currentArchetypeLabel: locStrings.archetypes[s].label,
      topAction: best.action,
      topActionLabel: best.label,
      confidence: best.confidence,
      expectedUtility: best.expectedUtility,
      rankedActions,
      preferenceMargin:
        rankedActions.length > 1 ? best.expectedUtility - rankedActions[1].expectedUtility : 0,
      empiricalShare,
      rules: buildRulesForAction(best.action, latestSnapshot, config.goal, lang),
      diagnosticSummary: summary,
      plainOneLiner,
      plainTrendLabel,
      plainMoodLabel,
      shiftAlerts,
    };
  }

  return {
    config,
    warnings,
    effectiveFormula,
    customPolicyActive,
    effectivePolicyTerms,
    context,
    snapshots,
    latestSnapshot,
    transitions,
    recommendation,
    rewardVector,
    totalMessages: sorted.length,
    otherMessagesCount: snapshots.length,
    selfMessagesCount,
  };
}
