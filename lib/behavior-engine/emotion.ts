import {
  EMOTION_GAMMA,
  EMOTION_LABELS,
  EMOTION_LLR,
  EMOTION_PRIOR,
  EMOTION_FUNCTION_WORDS,
  EMOTION_SALIENCE_THRESHOLD,
  type EmotionLabel,
} from './emotion-model';

/**
 * Circumplex coordinates (valence, arousal) of the basic emotions, following Russell (1980) and the
 * standard placement used in affective computing. Neutral sits slightly on the calm side.
 */
export const CIRCUMPLEX: Record<EmotionLabel, { valence: number; arousal: number }> = {
  anger: { valence: -0.6, arousal: 0.75 },
  disgust: { valence: -0.65, arousal: 0.3 },
  fear: { valence: -0.6, arousal: 0.65 },
  joy: { valence: 0.8, arousal: 0.45 },
  sadness: { valence: -0.7, arousal: -0.45 },
  surprise: { valence: 0.15, arousal: 0.75 },
  neutral: { valence: 0, arousal: -0.2 },
};

export interface EmotionReading {
  /** posterior over EMOTION_LABELS */
  probabilities: Record<EmotionLabel, number>;
  /** number of tokens with learned evidence */
  evidence: number;
  /** expected circumplex position under the posterior */
  valence: number;
  arousal: number;
  /** most probable emotion under the posterior (prior-weighted; usually "neutral" for short texts) */
  dominant: EmotionLabel;
  /** emotion with the strongest evidence relative to its base rate (prior-free decision) */
  salient: EmotionLabel;
}

const hasOwn = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const FUNCTION_WORD_SET = new Set(EMOTION_FUNCTION_WORDS);

/**
 * Emotion posterior from per-word evidence:  z_e = log π_e + n^-γ Σ_w λ̃(w, e),  p = softmax(z).
 * Negators flip the evidence of the next two words toward the opposite valence by damping their
 * ratios (a negated "happy" is weak evidence for joy, not evidence for sadness).
 */
export function readEmotion(tokens: string[], negators?: Set<string>): EmotionReading {
  const sum = EMOTION_LABELS.map(() => 0);
  const contentSum = EMOTION_LABELS.map(() => 0);
  let n = 0;
  let nContent = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!hasOwn(EMOTION_LLR, t)) continue;
    const negated = !!negators && ((i > 0 && negators.has(tokens[i - 1])) || (i > 1 && negators.has(tokens[i - 2])));
    const w = EMOTION_LLR[t];
    n++;
    const isContent = !FUNCTION_WORD_SET.has(t);
    if (isContent) nContent++;
    for (let k = 0; k < w.length; k++) {
      const v = negated ? w[k] * 0.25 : w[k];
      sum[k] += v;
      if (isContent) contentSum[k] += v;
    }
  }
  const scale = n === 0 ? 0 : 1 / Math.pow(n, EMOTION_GAMMA);
  const z = EMOTION_PRIOR.map((p, k) => p + sum[k] * scale);
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  const probabilities = {} as Record<EmotionLabel, number>;
  let valence = 0;
  let arousal = 0;
  let dominant: EmotionLabel = 'neutral';
  EMOTION_LABELS.forEach((label, k) => {
    probabilities[label] = e[k] / s;
    valence += probabilities[label] * CIRCUMPLEX[label].valence;
    arousal += probabilities[label] * CIRCUMPLEX[label].arousal;
    if (probabilities[label] > probabilities[dominant]) dominant = label;
  });
  // Salient emotion: content words only, relative to base rates.
  const contentScale = nContent === 0 ? 0 : 1 / Math.pow(nContent, EMOTION_GAMMA);
  let salient: EmotionLabel = 'neutral';
  let bestRatio = -Infinity;
  EMOTION_LABELS.forEach((label, k) => {
    const r = label === 'neutral' ? -Infinity : contentSum[k] * contentScale;
    if (r > bestRatio) {
      bestRatio = r;
      salient = label;
    }
  });
  if (nContent === 0 || bestRatio <= EMOTION_SALIENCE_THRESHOLD) salient = 'neutral';
  return { probabilities, evidence: n, valence, arousal, dominant, salient };
}
