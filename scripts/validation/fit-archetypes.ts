/**
 * Compares archetype calibrations on held-out data.
 *
 *   npx tsx scripts/validation/fit-archetypes.ts
 *
 * Candidate training sets: (A) hand-labelled seed corpus, (B) MELD dyadic train with the
 * emotion→archetype proxy, (C) both. Each candidate's centroids are class means of O_t; σ is chosen
 * by log-likelihood on MELD dev. Reported: macro-F1 on MELD dev and leave-one-out accuracy on the
 * seed corpus. Prints the centroids of the chosen candidate for engine.ts.
 */
import { getCalibrationConversations } from '../../lib/behavior-engine/calibration-corpus';
import { ARCHETYPE_IDS, runBehaviorEngine } from '../../lib/behavior-engine/engine';
import { DEFAULT_HYPERPARAMETERS } from '../../lib/behavior-engine/validation';
import type { ArchetypeId, StateVector5D } from '../../lib/behavior-engine/types';
import { loadMeld, type MeldEmotion } from './datasets';
import { macroF1, round } from './metrics';

type Vec = number[];
type Sample = { x: Vec; y: ArchetypeId };
const CONFIG = { ...DEFAULT_HYPERPARAMETERS, goal: 'build_rapport' as const };
const vec = (s: StateVector5D): Vec => [s.valence, s.arousal, s.engagement, s.directness, s.trust];
const PROXY: Partial<Record<MeldEmotion, ArchetypeId>> = {
  joy: 'receptive_warm',
  neutral: 'analytical_neutral',
  fear: 'guarded_defensive',
  sadness: 'withdrawn_low_bandwidth',
  anger: 'volatile_high_arousal',
  disgust: 'volatile_high_arousal',
};

function seedSamples(): Sample[] {
  const out: Sample[] = [];
  for (const conv of getCalibrationConversations()) {
    const r = runBehaviorEngine(conv.messages, conv.context, CONFIG);
    for (const s of r.snapshots) if (conv.labels[s.messageId]) out.push({ x: vec(s.observation), y: conv.labels[s.messageId] });
  }
  return out;
}

function meldSamples(split: 'train' | 'dev' | 'test'): Sample[] {
  const out: Sample[] = [];
  for (const d of loadMeld(split)) {
    const r = runBehaviorEngine(d.messages, 'casual', CONFIG);
    for (const s of r.snapshots) {
      const y = PROXY[d.labels[s.messageId]?.emotion];
      if (y) out.push({ x: vec(s.observation), y });
    }
  }
  return out;
}

/** Class means; classes are weighted equally so the majority class does not dominate. */
function centroids(data: Sample[]): Record<ArchetypeId, Vec> {
  const c = {} as Record<ArchetypeId, Vec>;
  for (const k of ARCHETYPE_IDS) {
    const xs = data.filter((d) => d.y === k).map((d) => d.x);
    c[k] = [0, 1, 2, 3, 4].map((j) => xs.reduce((a, v) => a + v[j], 0) / Math.max(1, xs.length));
  }
  return c;
}

const d2 = (a: Vec, b: Vec) => a.reduce((acc, v, i) => acc + (v - b[i]) ** 2, 0);
function probs(x: Vec, c: Record<ArchetypeId, Vec>, sigma: number): number[] {
  const l = ARCHETYPE_IDS.map((k) => -d2(x, c[k]) / (2 * sigma * sigma));
  const m = Math.max(...l);
  const e = l.map((v) => Math.exp(v - m));
  const z = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / z);
}
const predict = (x: Vec, c: Record<ArchetypeId, Vec>) => {
  const p = probs(x, c, 1);
  return ARCHETYPE_IDS[p.indexOf(Math.max(...p))];
};

/** σ maximising mean log-likelihood on held-out samples, with classes weighted equally. */
function fitSigma(c: Record<ArchetypeId, Vec>, held: Sample[]): number {
  let best = { sigma: 0.25, ll: -Infinity };
  for (let sigma = 0.1; sigma <= 4.0001; sigma += 0.05) {
    let ll = 0;
    for (const k of ARCHETYPE_IDS) {
      const cls = held.filter((h) => h.y === k);
      if (!cls.length) continue;
      ll += cls.reduce((a, h) => a + Math.log(Math.max(1e-9, probs(h.x, c, sigma)[ARCHETYPE_IDS.indexOf(h.y)])), 0) / cls.length;
    }
    if (ll > best.ll) best = { sigma: Math.round(sigma * 1000) / 1000, ll };
  }
  return best.sigma;
}

function seedLooAccuracy(train: Sample[], seed: Sample[]): number {
  let ok = 0;
  for (let i = 0; i < seed.length; i++) {
    const rest = seed.filter((_, j) => j !== i);
    const c = centroids([...train.filter((t) => !seed.includes(t)), ...rest]);
    if (predict(seed[i].x, c) === seed[i].y) ok++;
  }
  return ok / seed.length;
}

const seed = seedSamples();
const meldTrain = meldSamples('train');
const meldDev = meldSamples('dev');
console.log(`seed ${seed.length}, MELD train ${meldTrain.length}, MELD dev ${meldDev.length}`);

const candidates: Record<string, Sample[]> = { A_seed: seed, B_meld: meldTrain, C_both: [...seed, ...meldTrain] };
const results: Record<string, unknown> = {};
for (const [name, train] of Object.entries(candidates)) {
  const c = centroids(train);
  const sigma = fitSigma(c, meldDev);
  const pred = meldDev.map((d) => predict(d.x, c));
  results[name] = {
    sigma,
    meldDevMacroF1: round(macroF1(pred, meldDev.map((d) => d.y), ARCHETYPE_IDS).macroF1),
    perClass: Object.fromEntries(Object.entries(macroF1(pred, meldDev.map((d) => d.y), ARCHETYPE_IDS).perClass).map(([k, v]) => [k, round(v)])),
    seedLooAccuracy: round(name === 'B_meld' ? seed.filter((s) => predict(s.x, c) === s.y).length / seed.length : seedLooAccuracy(name === 'C_both' ? meldTrain : [], seed)),
    centroids: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.map((x) => round(x, 2))])),
  };
}
console.log(JSON.stringify(results, null, 1));
