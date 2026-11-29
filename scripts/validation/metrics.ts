/** Small, dependency-free evaluation metrics used by the validation scripts. */

export function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
}

function ranks(xs: number[]): number[] {
  const idx = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const r = new Array<number>(xs.length);
  for (let i = 0; i < idx.length; ) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
    const avg = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) r[idx[k][1]] = avg;
    i = j + 1;
  }
  return r;
}

export function pearson(x: number[], y: number[]): number {
  const mx = mean(x);
  const my = mean(y);
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < x.length; i++) {
    num += (x[i] - mx) * (y[i] - my);
    dx += (x[i] - mx) ** 2;
    dy += (y[i] - my) ** 2;
  }
  return dx === 0 || dy === 0 ? NaN : num / Math.sqrt(dx * dy);
}

/** Spearman rank correlation (average ranks for ties). */
export function spearman(x: number[], y: number[]): number {
  return pearson(ranks(x), ranks(y));
}

/** ROC AUC = P(score of a random positive > score of a random negative), ties count 0.5. */
export function auc(scores: number[], labels: boolean[]): number {
  const r = ranks(scores);
  let sumPos = 0;
  let nPos = 0;
  for (let i = 0; i < r.length; i++) if (labels[i]) {
    sumPos += r[i];
    nPos++;
  }
  const nNeg = labels.length - nPos;
  if (nPos === 0 || nNeg === 0) return NaN;
  return (sumPos - (nPos * (nPos + 1)) / 2) / (nPos * nNeg);
}

export function macroF1<T extends string>(pred: T[], gold: T[], classes: readonly T[]): { macroF1: number; perClass: Record<string, number> } {
  const perClass: Record<string, number> = {};
  for (const c of classes) {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    for (let i = 0; i < gold.length; i++) {
      if (pred[i] === c && gold[i] === c) tp++;
      else if (pred[i] === c) fp++;
      else if (gold[i] === c) fn++;
    }
    perClass[c] = tp === 0 ? 0 : (2 * tp) / (2 * tp + fp + fn);
  }
  return { macroF1: mean(classes.map((c) => perClass[c])), perClass };
}

export function accuracy<T>(pred: T[], gold: T[]): number {
  let ok = 0;
  for (let i = 0; i < gold.length; i++) if (pred[i] === gold[i]) ok++;
  return gold.length ? ok / gold.length : NaN;
}

export function cohenKappa<T extends string>(a: T[], b: T[]): number {
  const n = a.length;
  const po = accuracy(a, b);
  const cats = Array.from(new Set([...a, ...b]));
  let pe = 0;
  for (const c of cats) pe += (a.filter((x) => x === c).length / n) * (b.filter((x) => x === c).length / n);
  return (po - pe) / (1 - pe);
}

/** Deterministic PRNG so confidence intervals are reproducible. */
export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Cluster bootstrap 95% CI: resamples whole groups (e.g. dialogues), because messages in the same
 * conversation are not independent.
 */
export function bootstrapCI<R>(
  groups: R[][],
  stat: (rows: R[]) => number,
  iterations = 1000,
  seed = 1
): [number, number] {
  const r = rng(seed);
  const vals: number[] = [];
  for (let it = 0; it < iterations; it++) {
    const sample: R[] = [];
    for (let g = 0; g < groups.length; g++) sample.push(...groups[Math.floor(r() * groups.length)]);
    const v = stat(sample);
    if (Number.isFinite(v)) vals.push(v);
  }
  vals.sort((a, b) => a - b);
  return [vals[Math.floor(vals.length * 0.025)], vals[Math.floor(vals.length * 0.975)]];
}

export const round = (x: number, d = 3) => (Number.isFinite(x) ? Number(x.toFixed(d)) : x);
