/**
 * Fits archetype centroids (per-class mean of message observations O_t) and the Gaussian
 * soft-assignment width σ (leave-one-out log-likelihood) on the seed calibration corpus.
 *
 *   npx tsx scripts/calibrate-archetypes.ts
 *
 * Prints the fitted values and leave-one-out accuracy. Paste the centroids into ARCHETYPE_META
 * (lib/behavior-engine/engine.ts) and σ into ARCHETYPE_SIGMA when re-calibrating.
 */
import { getCalibrationConversations } from '../lib/behavior-engine/calibration-corpus';
import { ARCHETYPE_IDS, runBehaviorEngine } from '../lib/behavior-engine/engine';
import type { ArchetypeId, StateVector5D } from '../lib/behavior-engine/types';

type Vec = number[];
const toVec = (s: StateVector5D): Vec => [s.valence, s.arousal, s.engagement, s.directness, s.trust];

const samples: Array<{ x: Vec; s: Vec; y: ArchetypeId; id: string }> = [];
for (const conv of getCalibrationConversations()) {
  const r = runBehaviorEngine(conv.messages, conv.context, {
    alphaShort: Number(process.env.ALPHA ?? 0.5), alphaBase: 0.05, driftWindow: 4, laplaceLambda: 1, goal: 'build_rapport',
  });
  for (const snap of r.snapshots) {
    const y = conv.labels[snap.messageId];
    if (y) samples.push({ x: toVec(snap.observation), s: toVec(snap.shortTerm), y, id: snap.messageId });
  }
}

function centroids(data: typeof samples): Record<ArchetypeId, Vec> {
  const out = {} as Record<ArchetypeId, Vec>;
  for (const k of ARCHETYPE_IDS) {
    const xs = data.filter((d) => d.y === k).map((d) => d.x);
    out[k] = [0, 1, 2, 3, 4].map((j) => xs.reduce((a, v) => a + v[j], 0) / Math.max(1, xs.length));
  }
  return out;
}
const d2 = (a: Vec, b: Vec) => a.reduce((acc, v, i) => acc + (v - b[i]) ** 2, 0);
function probs(x: Vec, c: Record<ArchetypeId, Vec>, sigma: number) {
  const l = ARCHETYPE_IDS.map((k) => -d2(x, c[k]) / (2 * sigma * sigma));
  const m = Math.max(...l);
  const e = l.map((v) => Math.exp(v - m));
  const z = e.reduce((a, b) => a + b, 0);
  return ARCHETYPE_IDS.map((_, i) => e[i] / z);
}

let best = { sigma: 0, ll: -Infinity, acc: 0 };
for (let sigma = 0.15; sigma <= 1.2001; sigma += 0.05) {
  let ll = 0;
  let correct = 0;
  samples.forEach((smp, i) => {
    const c = centroids(samples.filter((_, j) => j !== i));
    const p = probs(smp.x, c, sigma);
    const yi = ARCHETYPE_IDS.indexOf(smp.y);
    ll += Math.log(Math.max(1e-9, p[yi]));
    if (p.indexOf(Math.max(...p)) === yi) correct += 1;
  });
  if (ll > best.ll) best = { sigma: +sigma.toFixed(2), ll, acc: correct / samples.length };
}

const c = centroids(samples);
console.log(`samples: ${samples.length}`, Object.fromEntries(ARCHETYPE_IDS.map((k) => [k, samples.filter((s) => s.y === k).length])));
console.log('centroids (O_t class means):');
for (const k of ARCHETYPE_IDS) console.log(`  ${k}: [${c[k].map((v) => v.toFixed(2)).join(', ')}]`);
console.log(`best sigma (LOO log-lik): ${best.sigma}  LOO accuracy on O_t: ${(best.acc * 100).toFixed(1)}%`);

let sCorrect = 0;
for (const smp of samples) {
  const p = probs(smp.s, c, best.sigma);
  const pred = ARCHETYPE_IDS[p.indexOf(Math.max(...p))];
  if (pred === smp.y) sCorrect += 1;
  else console.log(`  S_short miss ${smp.id}: label=${smp.y} pred=${pred}`);
}
console.log(`in-sample accuracy on smoothed state S_short: ${((sCorrect / samples.length) * 100).toFixed(1)}%`);
