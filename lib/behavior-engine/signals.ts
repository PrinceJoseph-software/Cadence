import type { ActionStrategyId, ArchetypeId, PolicyGoal, StateSnapshot, StateVector5D } from './types';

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
