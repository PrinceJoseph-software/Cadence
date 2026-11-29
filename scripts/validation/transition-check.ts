/**
 * Compares the engine's built-in prior transition tendencies P0(s' | s) (averaged over actions)
 * with turn-to-turn transitions of the same speaker's emotion-proxy archetype in MELD (train).
 *   npx tsx scripts/validation/transition-check.ts
 */
import { ARCHETYPE_IDS, PRIOR_DYNAMICS, ACTION_STRATEGIES } from '../../lib/behavior-engine/engine';
import type { ArchetypeId } from '../../lib/behavior-engine/types';
import { loadMeld, type MeldEmotion } from './datasets';

const PROXY: Partial<Record<MeldEmotion, ArchetypeId>> = {
  joy: 'receptive_warm', neutral: 'analytical_neutral', fear: 'guarded_defensive',
  sadness: 'withdrawn_low_bandwidth', anger: 'volatile_high_arousal', disgust: 'volatile_high_arousal',
};
const counts = Object.fromEntries(ARCHETYPE_IDS.map((a) => [a, Object.fromEntries(ARCHETYPE_IDS.map((b) => [b, 0]))])) as Record<ArchetypeId, Record<ArchetypeId, number>>;
for (const d of loadMeld('train')) {
  let prev: ArchetypeId | null = null;
  for (const m of d.messages) {
    const lab = d.labels[m.id];
    if (!lab) continue;
    const cur = PROXY[lab.emotion] ?? null;
    if (prev && cur) counts[prev][cur]++;
    prev = cur;
  }
}
console.log('from \\ to'.padEnd(26), ARCHETYPE_IDS.map((a) => a.slice(0, 9).padStart(10)).join(''), '   n    | prior P0 (avg over actions)');
for (const s of ARCHETYPE_IDS) {
  const n = Object.values(counts[s]).reduce((a, b) => a + b, 0);
  const emp = ARCHETYPE_IDS.map((t) => counts[s][t] / n);
  const prior = ARCHETYPE_IDS.map((t) => {
    let sum = 0;
    for (const a of ACTION_STRATEGIES) {
      const row = PRIOR_DYNAMICS[a][s];
      sum += row[t] / Object.values(row).reduce((x, y) => x + y, 0);
    }
    return sum / ACTION_STRATEGIES.length;
  });
  console.log(s.padEnd(26), emp.map((p) => p.toFixed(2).padStart(10)).join(''), String(n).padStart(6), ' |', prior.map((p) => p.toFixed(2)).join(' '));
}
