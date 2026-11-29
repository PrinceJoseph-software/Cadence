import type { ActionStrategyId, ArchetypeId, EmotionMix, PolicyGoal, StateSnapshot, StateVector5D } from './types';

/**
 * Shared thresholds for every human-readable signal (plain-language trend, mood-shift wording and
 * the advanced "shift alerts"), so the different parts of the UI can never disagree.
 */
export const SIGNAL_THRESHOLDS = {
  anomalyNorm: 0.45,
  escalationValenceDrift: -0.08,
  escalationArousalDrift: 0.08,
  withdrawalEngagementDrift: -0.08,
  warmingValenceDrift: 0.08,
  warmingTrustDrift: 0.06,
  latencySpikeZ: 1.1,
  effortContraction: 0.55,
};

export type TrendId = 'heating' | 'pulling' | 'warming' | 'steady';

export function classifyTrend(drift: StateVector5D): TrendId {
  const t = SIGNAL_THRESHOLDS;
  if (drift.valence < t.escalationValenceDrift && drift.arousal > t.escalationArousalDrift) return 'heating';
  if (drift.engagement < t.withdrawalEngagementDrift) return 'pulling';
  if (drift.valence > t.warmingValenceDrift && drift.trust > t.warmingTrustDrift) return 'warming';
  return 'steady';
}

export function hasMoodAnomaly(s: StateSnapshot): boolean {
  return s.anomalyNorm > SIGNAL_THRESHOLDS.anomalyNorm;
}

export function hasLatencySpike(s: StateSnapshot): boolean {
  return s.temporal.latencyZScore > SIGNAL_THRESHOLDS.latencySpikeZ;
}

export function hasEffortContraction(s: StateSnapshot): boolean {
  return s.effort.tokenAsymmetry < SIGNAL_THRESHOLDS.effortContraction;
}

/**
 * Documented context adjustments ρ(s, a) added to the one-step expected reward Q(s, a)
 * (docs/MATH_SPEC.md §4). Shared by the engine and the Formula Sandbox's what-if model.
 */
export function contextAdjustment(
  action: ActionStrategyId,
  archetype: ArchetypeId,
  snapshot: Pick<StateSnapshot, 'temporal' | 'driftVelocity' | 'shortTerm'>,
  goal: PolicyGoal
): number {
  let rho = 0;
  if (action === 'strategic_space' && snapshot.temporal.latencyZScore > 1.0 && archetype === 'withdrawn_low_bandwidth') {
    rho += 0.14;
  }
  if (action === 'deescalate_anchor' && snapshot.driftVelocity.arousal > 0.08 && snapshot.shortTerm.valence < -0.2) {
    rho += 0.14;
  }
  if (action === 'direct_clarify' && goal === 'extract_clarity' && snapshot.shortTerm.arousal < 0.4) {
    rho += 0.12;
  }
  if (action === 'playful_reframe' && (archetype === 'volatile_high_arousal' || snapshot.shortTerm.trust < -0.35)) {
    rho -= 0.2;
  }
  return rho;
}

/**
 * Emotion-contingent response preferences A[e][a] from the helping-skills literature:
 * distress (sadness, fear) → validation / reflection of feelings first (Hill, 2014; Linehan, 1997);
 * anger → de-escalation, no humour or debate; good news (joy) → active-constructive responding,
 * i.e. match their energy (Gable et al., 2004); neutral/surprise → clarify.
 */
export const EMOTION_RESPONSE_AFFINITY: Record<keyof EmotionMix, Partial<Record<ActionStrategyId, number>>> = {
  sadness: { validate_empathize: 1, direct_clarify: -0.5, playful_reframe: -1 },
  fear: { validate_empathize: 1, deescalate_anchor: 0.5, direct_clarify: -0.3, playful_reframe: -0.5 },
  anger: { deescalate_anchor: 1, validate_empathize: 0.5, direct_clarify: -0.5, playful_reframe: -1 },
  disgust: { validate_empathize: 0.5, deescalate_anchor: 0.5, playful_reframe: -0.5 },
  joy: { mirror_pace: 1, playful_reframe: 0.5, deescalate_anchor: -0.3 },
  surprise: { direct_clarify: 0.5, mirror_pace: 0.3 },
  neutral: { direct_clarify: 0.3, mirror_pace: 0.2 },
};

/** Weight ζ of the emotion-contingent term, fixed a priori (same scale as ρ above; not fitted). */
export const EMOTION_POLICY_WEIGHT = 0.2;

/** ζ · Σ_e q_e A[e][a] with q the base-rate-corrected emotion weights of the latest message. */
export function emotionAdjustment(action: ActionStrategyId, balanced: EmotionMix): number {
  const zeta = EMOTION_POLICY_WEIGHT;
  let s = 0;
  for (const label of Object.keys(balanced) as Array<keyof EmotionMix>) {
    s += balanced[label] * (EMOTION_RESPONSE_AFFINITY[label][action] ?? 0);
  }
  return zeta * s;
}
