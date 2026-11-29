import type { StateSnapshot, StateVector5D } from './types';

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
