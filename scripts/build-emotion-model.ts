/**
 * Builds Cadence's data-driven emotion model from GoEmotions (Demszky et al., 2020; Apache-2.0,
 * https://github.com/google-research/google-research/tree/master/goemotions).
 *
 *   bash scripts/validation/fetch-datasets.sh        # downloads GoEmotions into .cache/validation
 *   npx tsx scripts/build-emotion-model.ts           # writes lib/behavior-engine/emotion-model.ts
 *
 * Model ("emotion evidence field"):
 *   - 27 GoEmotions labels are grouped into Ekman's six basic emotions + neutral (Google's mapping).
 *   - For every token w and emotion e we estimate a smoothed log-likelihood ratio
 *       λ(w, e) = log P(w | e) − log P(w | ¬e)     (Dirichlet prior α on both sides)
 *     and shrink it towards 0 by evidence:  λ̃ = λ · n_w / (n_w + κ).
 *   - A message's emotion logits are  z_e = log π_e + (1/√n) Σ_w λ̃(w, e)  (π = class prior); the
 *     1/√n tempering and κ are chosen by log-likelihood on the GoEmotions dev split.
 * Only aggregate per-word statistics are shipped, never comment text.
 */
import fs from 'node:fs';
import path from 'node:path';
import { tokenize } from '../lib/behavior-engine/extractors';
import { LIWC_FUNCTION_WORDS, STOP_WORDS } from '../lib/behavior-engine/lexicons';

// Function words (pronouns, articles, auxiliaries, …) carry noisy emotion associations that dilute
// real evidence, so the model learns only from content words.
const FUNCTION_WORDS = new Set<string>([...STOP_WORDS, ...Object.values(LIWC_FUNCTION_WORDS).flatMap((s) => Array.from(s))]);
const EXCLUDE_FUNCTION_WORDS = false;
/** Function words are kept (they carry real signal in spoken dialogue) but down-weighted by ω. */
const FUNCTION_WORD_WEIGHT = 1;

const CACHE = path.resolve(__dirname, '../.cache/validation');
export const EMOTIONS = ['anger', 'disgust', 'fear', 'joy', 'sadness', 'surprise', 'neutral'] as const;
type Emotion = (typeof EMOTIONS)[number];

const labels = fs.readFileSync(path.join(CACHE, 'goemotions_emotions.txt'), 'utf8').trim().split('\n');
const ekman = JSON.parse(fs.readFileSync(path.join(CACHE, 'goemotions_ekman_mapping.json'), 'utf8')) as Record<string, string[]>;
const fine2ekman: Record<string, Emotion> = { neutral: 'neutral' };
for (const [e, fines] of Object.entries(ekman)) for (const f of fines) fine2ekman[f] = e as Emotion;

type Doc = { tokens: string[]; y: Record<Emotion, number> };
function load(split: string): Doc[] {
  return fs
    .readFileSync(path.join(CACHE, `goemotions_${split}.tsv`), 'utf8')
    .trim()
    .split('\n')
    .map((line) => {
      const [text, ids] = line.split('\t');
      const y = Object.fromEntries(EMOTIONS.map((e) => [e, 0])) as Record<Emotion, number>;
      const es = Array.from(new Set(ids.split(',').map((i) => fine2ekman[labels[Number(i)]])));
      for (const e of es) y[e] += 1 / es.length; // multi-label comments split their mass
      const toks = tokenize(text.replace(/\[NAME\]|\[RELIGION\]/g, ' '));
      return { tokens: Array.from(new Set(EXCLUDE_FUNCTION_WORDS ? toks.filter((t) => !FUNCTION_WORDS.has(t)) : toks)), y };
    });
}

const train = load('train');
const dev = load('dev');

// Counts: document frequency of w within each emotion (fractional), and class masses.
const MIN_COUNT = 4;
const df = new Map<string, number[]>();
const mass = EMOTIONS.map(() => 0);
for (const d of train) {
  EMOTIONS.forEach((e, i) => (mass[i] += d.y[e]));
  for (const t of d.tokens) {
    const row = df.get(t) ?? EMOTIONS.map(() => 0);
    EMOTIONS.forEach((e, i) => (row[i] += d.y[e]));
    df.set(t, row);
  }
}
const total = mass.reduce((a, b) => a + b, 0);
const prior = mass.map((m) => Math.log(m / total));
const ALPHA = 0.5;

function llr(row: number[], kappa: number): number[] {
  const n = row.reduce((a, b) => a + b, 0);
  const shrink = n / (n + kappa);
  return row.map((c, i) => {
    const pIn = (c + ALPHA) / (mass[i] + 2 * ALPHA);
    const pOut = (n - c + ALPHA) / (total - mass[i] + 2 * ALPHA);
    return Math.log(pIn / pOut) * shrink;
  });
}

function logits(tokens: string[], table: Map<string, number[]>, temperFn: (n: number) => number): number[] {
  const z = [...prior];
  let n = 0;
  for (const t of tokens) {
    const w = table.get(t);
    if (!w) continue;
    n++;
    w.forEach((v, i) => (z[i] += v * temperFn(0)));
  }
  const s = temperFn(n);
  return z.map((v, i) => prior[i] + (v - prior[i]) * s);
}
const softmax = (z: number[]) => {
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
};

function devLogLik(table: Map<string, number[]>, gamma: number): number {
  let ll = 0;
  for (const d of dev) {
    const p = softmax(logits(d.tokens, table, (n) => (n === 0 ? 1 : 1 / Math.pow(n, gamma))));
    EMOTIONS.forEach((e, i) => (ll += d.y[e] * Math.log(Math.max(1e-9, p[i]))));
  }
  return ll / dev.length;
}

let best = { kappa: 0, gamma: 0, ll: -Infinity, table: new Map<string, number[]>() };
for (const kappa of [2, 5, 10, 20, 40]) {
  const table = new Map<string, number[]>();
  for (const [t, row] of df) {
    if (row.reduce((a, b) => a + b, 0) < MIN_COUNT) continue;
    const v = llr(row, kappa);
    table.set(t, FUNCTION_WORDS.has(t) ? v.map((x) => x * FUNCTION_WORD_WEIGHT) : v);
  }
  for (const gamma of [0, 0.25, 0.5, 0.75, 1]) {
    const ll = devLogLik(table, gamma);
    if (ll > best.ll) best = { kappa, gamma, ll, table };
  }
}
console.log(`κ=${best.kappa} γ=${best.gamma} dev log-lik=${best.ll.toFixed(4)} vocabulary=${best.table.size}`);

// Decision threshold θ: a message is "neutral" unless some emotion's evidence (logit minus prior)
// exceeds θ; chosen to maximise macro-F1 on the GoEmotions dev split.
const devPrimary = dev.map((d) => EMOTIONS[EMOTIONS.map((e) => d.y[e]).indexOf(Math.max(...EMOTIONS.map((e) => d.y[e])))]);
let bestTheta = { theta: 0, f1: -1 };
for (let theta = 0; theta <= 3.0001; theta += 0.1) {
  const pred = dev.map((d) => {
    // Salience uses content words only (function words dilute short emotional sentences).
    const z = logits(d.tokens.filter((t) => !FUNCTION_WORDS.has(t)), best.table, (n) => (n === 0 ? 1 : 1 / Math.pow(n, best.gamma)));
    const r = z.map((v, i) => (EMOTIONS[i] === 'neutral' ? -Infinity : v - prior[i]));
    const k = r.indexOf(Math.max(...r));
    return r[k] > theta ? EMOTIONS[k] : 'neutral';
  });
  const f1 = EMOTIONS.reduce((acc, e) => {
    let tp = 0, fp = 0, fn = 0;
    pred.forEach((p, i) => {
      if (p === e && devPrimary[i] === e) tp++;
      else if (p === e) fp++;
      else if (devPrimary[i] === e) fn++;
    });
    return acc + (tp ? (2 * tp) / (2 * tp + fp + fn) : 0);
  }, 0) / EMOTIONS.length;
  if (f1 > bestTheta.f1) bestTheta = { theta: Math.round(theta * 10) / 10, f1 };
}
console.log(`θ=${bestTheta.theta} dev macro-F1=${bestTheta.f1.toFixed(3)}`);

// Keep informative words only (max |λ̃| ≥ 0.4, one decimal) to bound the bundle size.
const entries = Array.from(best.table.entries())
  .filter(([, v]) => Math.max(...v.map(Math.abs)) >= 0.4)
  .sort((a, b) => a[0].localeCompare(b[0]));
const body = entries.map(([w, v]) => `${JSON.stringify(w)}:[${v.map((x) => Math.round(x * 10) / 10).join(',')}]`).join(',');
fs.writeFileSync(
  path.resolve(__dirname, '../lib/behavior-engine/emotion-model.ts'),
  `// AUTO-GENERATED by scripts/build-emotion-model.ts. Do not edit.
// Per-word emotion log-likelihood ratios learned from GoEmotions (Demszky et al., 2020),
// Apache License 2.0, Copyright Google LLC. See THIRD_PARTY_NOTICES.md.
export const EMOTION_LABELS = ${JSON.stringify(EMOTIONS)} as const;
export type EmotionLabel = (typeof EMOTION_LABELS)[number];
/** log class priors π_e */
export const EMOTION_PRIOR: number[] = ${JSON.stringify(prior.map((x) => Math.round(x * 1000) / 1000))};
/** evidence tempering: logits scale by n^-γ for n matched words */
export const EMOTION_GAMMA = ${best.gamma};
/** a message is neutral unless max_e (z_e − log π_e) exceeds this (fit on GoEmotions dev) */
export const EMOTION_SALIENCE_THRESHOLD = ${bestTheta.theta};
/** words whose evidence counts for valence but not for naming the salient emotion */
export const EMOTION_FUNCTION_WORDS: string[] = ${JSON.stringify(entries.map(([w]) => w).filter((w) => FUNCTION_WORDS.has(w)))};
/** shrunken log-likelihood ratios λ̃(w, e), order = EMOTION_LABELS */
export const EMOTION_LLR: Record<string, number[]> = {${body}};
`
);
console.log(`wrote ${entries.length} words`);

// ---------------------------------------------------------------------------------------------
// Fusion weight β for valence: v = (h·v_lexicon + β·n_e·v_emotion) / (h + β·n_e), where h is the
// number of lexicon hits and n_e the number of words with emotion evidence. Chosen by Spearman
// correlation with GoEmotions' sentiment grouping on the dev split.
// ---------------------------------------------------------------------------------------------
async function fitFusion() {
  const { readEmotion } = await import('../lib/behavior-engine/emotion');
  const { extractLinguisticFeatures, extractSemanticFeatures, extractTemporalFeatures } = await import('../lib/behavior-engine/extractors');
  const { NEGATION_TOKENS } = await import('../lib/behavior-engine/lexicons');
  const sentimentMap = JSON.parse(fs.readFileSync(path.join(CACHE, 'goemotions_sentiment_mapping.json'), 'utf8')) as Record<string, string[]>;
  const fine2sent: Record<string, number> = { neutral: 0 };
  for (const f of sentimentMap.positive) fine2sent[f] = 1;
  for (const f of sentimentMap.negative) fine2sent[f] = -1;
  for (const f of sentimentMap.ambiguous) fine2sent[f] = 0;
  const rows = fs.readFileSync(path.join(CACHE, 'goemotions_dev.tsv'), 'utf8').trim().split('\n').map((line) => {
    const [text, ids] = line.split('\t');
    const vals = ids.split(',').map((i) => fine2sent[labels[Number(i)]]);
    const y = Math.sign(vals.reduce((a, b) => a + b, 0));
    const msg = { id: 'g', sender: 'other' as const, senderName: 'x', timestamp: '2026-01-01T00:00:00Z', text, context: 'casual' as const };
    const sem = extractSemanticFeatures(msg, extractLinguisticFeatures(msg, []), extractTemporalFeatures(msg, []));
    const emo = readEmotion(tokenize(text), NEGATION_TOKENS);
    return { y, vLex: sem.lexiconValence, hits: sem.sentimentHits, vEmo: emo.valence, nEmo: emo.evidence };
  });
  const rank = (xs: number[]) => {
    const idx = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
    const r = new Array<number>(xs.length);
    for (let i = 0; i < idx.length; ) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2; i = j + 1; }
    return r;
  };
  const spearman = (a: number[], b: number[]) => {
    const ra = rank(a), rb = rank(b), n = a.length;
    const ma = ra.reduce((x, y) => x + y, 0) / n, mb = rb.reduce((x, y) => x + y, 0) / n;
    let num = 0, da = 0, db = 0;
    for (let i = 0; i < n; i++) { num += (ra[i] - ma) * (rb[i] - mb); da += (ra[i] - ma) ** 2; db += (rb[i] - mb) ** 2; }
    return num / Math.sqrt(da * db);
  };
  let bestBeta = { beta: 0, rho: -1 };
  for (const beta of [0, 0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 5]) {
    const fused = rows.map((r) => {
      const wl = r.hits, we = beta * r.nEmo;
      return wl + we === 0 ? r.vLex : (wl * r.vLex + we * r.vEmo) / (wl + we);
    });
    const rho = spearman(fused, rows.map((r) => r.y));
    if (rho > bestBeta.rho) bestBeta = { beta, rho };
  }
  console.log(`fusion β=${bestBeta.beta} GoEmotions-dev Spearman=${bestBeta.rho.toFixed(3)} (β=0, lexicon only: ${spearman(rows.map((r) => r.vLex), rows.map((r) => r.y)).toFixed(3)})`);
  const file = path.resolve(__dirname, '../lib/behavior-engine/emotion-model.ts');
  const src = fs.readFileSync(file, 'utf8').replace(/\n\/\*\* valence fusion[^\n]*\n[^\n]*\n/, '\n');
  fs.writeFileSync(file, src.replace('/** shrunken log-likelihood', `/** valence fusion weight β (fit on GoEmotions dev sentiment grouping) */\nexport const EMOTION_FUSION_WEIGHT = ${bestBeta.beta};\n/** shrunken log-likelihood`));
}
void fitFusion();
