import type { TrustStrings } from './i18n-trust';

/** Margin thresholds (utility units) between the best and the second-best action. */
export function preferenceStrength(margin: number): 'strong' | 'moderate' | 'weak' {
  if (margin >= 0.1) return 'strong';
  if (margin >= 0.04) return 'moderate';
  return 'weak';
}

export function formatEvidence(s: TrustStrings, share: number): string {
  const pct = Math.round(share * 100);
  return pct < 10 ? s.evidenceMostlyPrior : s.evidenceValue.replace('{pct}', String(pct));
}
