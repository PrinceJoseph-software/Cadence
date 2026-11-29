import {
  AROUSAL_INTENSITY_WORDS,
  HEDGING_PHRASES,
  HEDGING_TOKENS,
  IMPERATIVE_STARTERS,
  INTENSIFIERS,
  LIWC_FUNCTION_WORDS,
  LSM_CATEGORIES,
  NEGATIVE_EMOJI_PATTERN,
  NEGATIVE_LEXICON,
  NEGATION_TOKENS,
  OPENNESS_MARKERS,
  POSITIVE_EMOJI_PATTERN,
  POSITIVE_LEXICON,
  STOP_WORDS,
} from './lexicons';
import type {
  EffortFeatures,
  FormulaWeights,
  LinguisticFeatures,
  LsmCategory,
  MessageEvent,
  SemanticFeatures,
  TemporalFeatures,
} from './types';

export const DEFAULT_FORMULA_WEIGHTS: FormulaWeights = {
  intensifierMultiplier: 1.35,
  negationFlipFactor: -0.75,
  emojiValenceWeight: 0.45,
  arousalExclamationWeight: 0.34,
  arousalCapsWeight: 0.26,
  arousalUrgencyWeight: 0.24,
  arousalBurstinessWeight: 0.16,
  engagementEffortWeight: 0.5,
  engagementQuestionWeight: 0.25,
  engagementLatencyWeight: 0.25,
  hedgingPenaltyMultiplier: 2.4,
  imperativeBoost: 0.25,
  trustLsmWeight: 0.58,
  trustOpennessWeight: 0.27,
  trustValenceWeight: 0.15,
};

export function clamp(val: number, min = -1, max = 1): number {
  return Math.max(min, Math.min(max, val));
}

const CJK_SEGMENT_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+/gu;

const CJK_LEXICON_TERMS = Array.from(
  new Set([
    ...Object.keys(POSITIVE_LEXICON),
    ...Object.keys(NEGATIVE_LEXICON),
    ...INTENSIFIERS,
    ...NEGATION_TOKENS,
    ...HEDGING_TOKENS,
    ...IMPERATIVE_STARTERS,
    ...AROUSAL_INTENSITY_WORDS,
    ...Object.values(LIWC_FUNCTION_WORDS).flatMap((set) => Array.from(set)),
  ])
)
  .filter((term) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(term))
  .sort((a, b) => b.length - a.length);

export function tokenize(text: string): string[] {
  const cleaned = text.toLowerCase().replace(/https?:\/\/\S+/g, '');
  const rawTokens = cleaned
    .split(/[^\p{L}\p{N}']+/u)
    .map((t) => t.replace(/^'+|'+$/g, ''))
    .filter((t) => t.length > 0);

  const result: string[] = [];
  for (const tok of rawTokens) {
    if (!CJK_SEGMENT_RE.test(tok)) {
      result.push(tok);
      continue;
    }
    // Greedy longest-match scan for unspaced CJK text so lexicon & LIWC matching works cleanly
    let idx = 0;
    while (idx < tok.length) {
      let matched: string | null = null;
      for (const term of CJK_LEXICON_TERMS) {
        if (tok.startsWith(term, idx)) {
          matched = term;
          break;
        }
      }
      if (matched) {
        result.push(matched);
        idx += matched.length;
      } else {
        result.push(tok[idx]);
        idx += 1;
      }
    }
  }
  return result;
}

export function extractTemporalFeatures(
  currentMsg: MessageEvent,
  history: MessageEvent[]
): TemporalFeatures {
  const currentTs = new Date(currentMsg.timestamp).getTime();

  // Compute all prior inter-message latencies for this sender
  const priorOtherLatencies: number[] = [];
  let lastSelfTs: number | null = null;
  let lastAnyTs: number | null = null;
  let currentDeltaSeconds: number | null = null;

  let sessionInitiationsOther = 0;
  let totalSessionInitiations = 0;
  const SESSION_GAP_SEC = 4 * 3600; // 4 hours gap defines new initiation

  for (let i = 0; i < history.length; i++) {
    const m = history[i];
    const ts = new Date(m.timestamp).getTime();
    if (lastAnyTs === null || (ts - lastAnyTs) / 1000 > SESSION_GAP_SEC) {
      totalSessionInitiations += 1;
      if (m.sender === 'other') sessionInitiationsOther += 1;
    }

    if (m.sender === 'self') {
      lastSelfTs = ts;
    } else if (m.sender === 'other' && lastSelfTs !== null) {
      const dt = Math.max(1, (ts - lastSelfTs) / 1000);
      priorOtherLatencies.push(dt);
      lastSelfTs = null;
    }
    lastAnyTs = ts;
  }

  if (lastAnyTs === null || (currentTs - lastAnyTs) / 1000 > SESSION_GAP_SEC) {
    totalSessionInitiations += 1;
    if (currentMsg.sender === 'other') sessionInitiationsOther += 1;
  }

  if (lastSelfTs !== null && currentMsg.sender === 'other') {
    currentDeltaSeconds = Math.max(1, (currentTs - lastSelfTs) / 1000);
  } else if (lastAnyTs !== null) {
    // consecutive burst from same sender
    currentDeltaSeconds = Math.max(1, (currentTs - lastAnyTs) / 1000);
  }

  // Compute log-latency z-score (latencies are heavy-tailed; log transform stabilizes)
  let latencyZScore = 0;
  if (currentDeltaSeconds !== null && priorOtherLatencies.length >= 2) {
    const logs = priorOtherLatencies.map((d) => Math.log1p(d));
    const mean = logs.reduce((a, b) => a + b, 0) / logs.length;
    const variance =
      logs.reduce((acc, x) => acc + (x - mean) ** 2, 0) / logs.length;
    const std = Math.max(0.35, Math.sqrt(variance));
    latencyZScore = clamp((Math.log1p(currentDeltaSeconds) - mean) / std, -3, 3);
  } else if (currentDeltaSeconds !== null) {
    // Prior fallback relative to 5 minutes (300s)
    latencyZScore = clamp((Math.log1p(currentDeltaSeconds) - Math.log1p(300)) / 1.5, -2.5, 2.5);
  }

  const initiationRatio =
    totalSessionInitiations > 0
      ? sessionInitiationsOther / totalSessionInitiations
      : 0.5;

  // Burstiness: rapid multi-message cadence in the last 10 minutes
  const recentWindowMs = 10 * 60 * 1000;
  const recentOtherCount = history.filter(
    (m) => m.sender === 'other' && currentTs - new Date(m.timestamp).getTime() <= recentWindowMs
  ).length;
  const burstiness = clamp(recentOtherCount / 4, 0, 1);

  return {
    deltaSeconds: currentDeltaSeconds,
    latencyZScore,
    initiationRatio,
    burstiness,
  };
}

function computeFunctionWordRates(tokens: string[]): Record<LsmCategory, number> {
  const denom = Math.max(1, tokens.length);
  const rates = {} as Record<LsmCategory, number>;
  for (const cat of LSM_CATEGORIES) {
    const dict = LIWC_FUNCTION_WORDS[cat];
    let count = 0;
    for (const tok of tokens) {
      if (dict.has(tok)) count += 1;
    }
    rates[cat] = count / denom;
  }
  return rates;
}

export function extractLinguisticFeatures(
  currentMsg: MessageEvent,
  history: MessageEvent[]
): LinguisticFeatures {
  const tokens = tokenize(currentMsg.text);
  const lower = currentMsg.text.toLowerCase();
  const denom = Math.max(1, tokens.length);

  // Rolling window of last 5 'other' messages + current for stable function-word distribution
  const recentOtherTexts = [
    ...history.filter((m) => m.sender === 'other').slice(-4).map((m) => m.text),
    currentMsg.text,
  ];
  const recentSelfTexts = history
    .filter((m) => m.sender === 'self')
    .slice(-5)
    .map((m) => m.text);

  const otherTokens = recentOtherTexts.flatMap(tokenize);
  const selfTokens =
    recentSelfTexts.length > 0
      ? recentSelfTexts.flatMap(tokenize)
      : otherTokens; // neutral prior before self speaks

  const otherRates = computeFunctionWordRates(otherTokens);
  const selfRates = computeFunctionWordRates(selfTokens);

  const lsmByCategory = {} as Record<LsmCategory, number>;
  const eps = 0.0001;
  let lsmSum = 0;
  let activeCategories = 0;

  for (const cat of LSM_CATEGORIES) {
    const f1 = otherRates[cat];
    const f2 = selfRates[cat];
    if (f1 === 0 && f2 === 0) {
      lsmByCategory[cat] = 0.72; // uninformative baseline symmetry when neither uses category
    } else {
      lsmByCategory[cat] = 1 - Math.abs(f1 - f2) / (f1 + f2 + eps);
      activeCategories += 1;
    }
    lsmSum += lsmByCategory[cat];
  }

  const lsmScore =
    recentSelfTexts.length === 0
      ? 0.65
      : activeCategories === 0
        ? 0.65
        : lsmSum / LSM_CATEGORIES.length;

  const firstPerson = new Set([
    'i', 'me', 'my', 'mine', 'myself', 'im', "i'm", 'ive', "i've",
    'yo', 'mi', 'je', 'moi', 'ich', 'mir', 'eu', 'io', 'mio',
    '私', '僕', 'わたし', '我', '나', '저', 'أنا', 'لي',
  ]);
  const secondPerson = new Set([
    'you', 'your', 'yours', 'yourself', 'youre', "you're",
    'tú', 'tu', 'usted', 'vous', 'du', 'você', 'voi',
    'あなた', '你', '您', '너', '당신', 'أنت',
  ]);
  const pluralWe = new Set([
    'we', 'us', 'our', 'ours', 'ourselves', 'weve', "we've",
    'nosotros', 'nosotras', 'nous', 'wir', 'nós', 'noi',
    '私たち', '我们', '우리', 'نحن', 'لنا',
  ]);

  let firstCount = 0;
  let secondCount = 0;
  let weCount = 0;
  let hedgeCount = 0;

  for (const tok of tokens) {
    if (firstPerson.has(tok)) firstCount += 1;
    if (secondPerson.has(tok)) secondCount += 1;
    if (pluralWe.has(tok)) weCount += 1;
    if (HEDGING_TOKENS.has(tok)) hedgeCount += 1;
  }

  for (const phrase of HEDGING_PHRASES) {
    if (lower.includes(phrase)) hedgeCount += 1.5;
  }

  return {
    lsmScore: clamp(lsmScore, 0, 1),
    lsmByCategory,
    firstPersonRatio: firstCount / denom,
    secondPersonRatio: secondCount / denom,
    pluralWeRatio: weCount / denom,
    hedgingRatio: clamp(hedgeCount / denom, 0, 1),
  };
}

export function extractEffortFeatures(
  currentMsg: MessageEvent,
  history: MessageEvent[]
): EffortFeatures {
  const tokens = tokenize(currentMsg.text);
  const tokenCount = tokens.length;

  const priorOther = history.filter((m) => m.sender === 'other');
  const priorSelf = history.filter((m) => m.sender === 'self');

  const avgOtherLen =
    priorOther.length > 0
      ? priorOther.reduce((acc, m) => acc + tokenize(m.text).length, 0) / priorOther.length
      : Math.max(8, tokenCount);

  const recentSelfLen =
    priorSelf.length > 0
      ? priorSelf.slice(-3).reduce((acc, m) => acc + tokenize(m.text).length, 0) /
        Math.min(3, priorSelf.length)
      : avgOtherLen;

  const baselineRef = 0.6 * avgOtherLen + 0.4 * recentSelfLen;
  const tokenAsymmetry = tokenCount / Math.max(4, baselineRef);

  const sentences = currentMsg.text
    .split(/[.!?。！？؟]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const questionMarks = (currentMsg.text.match(/[?？؟]/g) || []).length;
  const questionRate = clamp(questionMarks / Math.max(1, sentences.length), 0, 1);

  const lastSelfMsg = priorSelf.length > 0 ? priorSelf[priorSelf.length - 1] : null;
  const selfAskedQuestion = lastSelfMsg ? /[?？؟]/.test(lastSelfMsg.text) : false;
  const otherAskedQuestion = questionMarks > 0;
  let questionReciprocity = 0;
  if (selfAskedQuestion && otherAskedQuestion) questionReciprocity = 1.0;
  else if (!selfAskedQuestion && otherAskedQuestion) questionReciprocity = 0.7;
  else if (selfAskedQuestion && !otherAskedQuestion) questionReciprocity = -0.35;

  // Topic-shift detection: Jaccard distance of content words vs rolling prior 3 messages
  const contentSet = (txt: string) =>
    new Set(tokenize(txt).filter((t) => t.length > 2 && !STOP_WORDS.has(t)));

  const currentSet = contentSet(currentMsg.text);
  const priorContent = new Set(
    history
      .slice(-3)
      .flatMap((m) => Array.from(contentSet(m.text)))
  );

  let topicShiftScore = 0.25;
  if (currentSet.size > 0 && priorContent.size > 0) {
    let intersection = 0;
    for (const w of currentSet) {
      if (priorContent.has(w)) intersection += 1;
    }
    const union = new Set([...currentSet, ...priorContent]).size;
    const jaccard = union > 0 ? intersection / union : 0;
    topicShiftScore = clamp(1 - jaccard, 0, 1);
  }

  return {
    tokenCount,
    tokenAsymmetry,
    questionRate,
    questionReciprocity,
    topicShiftScore,
  };
}

export function extractSemanticFeatures(
  currentMsg: MessageEvent,
  linguistic: LinguisticFeatures,
  temporal: TemporalFeatures,
  formula: FormulaWeights = DEFAULT_FORMULA_WEIGHTS
): SemanticFeatures {
  const text = currentMsg.text;
  const lower = text.toLowerCase();
  const tokens = tokenize(text);
  const denom = Math.max(1, tokens.length);

  // 1. Valence with negation & intensifier scope
  let sentimentSum = 0;
  let sentimentHits = 0;
  let intensityHits = 0;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (AROUSAL_INTENSITY_WORDS.has(tok)) intensityHits += 1;

    const baseScore =
      POSITIVE_LEXICON[tok] !== undefined
        ? POSITIVE_LEXICON[tok]
        : NEGATIVE_LEXICON[tok] !== undefined
          ? NEGATIVE_LEXICON[tok]
          : 0;

    if (baseScore !== 0) {
      let modifier = 1.0;
      const prev1 = i > 0 ? tokens[i - 1] : '';
      const prev2 = i > 1 ? tokens[i - 2] : '';

      if (INTENSIFIERS.has(prev1)) modifier *= formula.intensifierMultiplier;
      if (NEGATION_TOKENS.has(prev1) || NEGATION_TOKENS.has(prev2)) {
        modifier *= formula.negationFlipFactor;
      }

      sentimentSum += baseScore * modifier;
      sentimentHits += 1;
    }
  }

  const posEmoji = (text.match(POSITIVE_EMOJI_PATTERN) || []).length;
  const negEmoji = (text.match(NEGATIVE_EMOJI_PATTERN) || []).length;
  sentimentSum +=
    posEmoji * formula.emojiValenceWeight - negEmoji * (formula.emojiValenceWeight + 0.05);
  sentimentHits += posEmoji + negEmoji;

  // Short terse replies like "k", "fine", "sure." carry mild cold signal
  const isTerseCold = tokens.length <= 2 && /^(k|fine|whatever|ok\.?|sure\.?)$/i.test(text.trim());
  const lexiconValence =
    sentimentHits > 0
      ? Math.tanh(sentimentSum / Math.sqrt(sentimentHits + 0.5))
      : isTerseCold
        ? -0.35
        : 0.05;

  // 2. Exclamation density & capitalization variance
  const exclamations = (text.match(/[!！]/g) || []).length;
  const exclamationDensity = clamp(exclamations / Math.max(1, text.length / 25), 0, 1);

  const alphaChars = text.replace(/[^a-zA-Z]/g, '');
  const upperChars = text.replace(/[^A-Z]/g, '');
  const upperRatio = alphaChars.length > 0 ? upperChars.length / alphaChars.length : 0;
  const capsVariance = clamp((upperRatio - 0.08) * 3.2, 0, 1);

  const intensityDensity = clamp(intensityHits / Math.max(1, denom * 0.35), 0, 1);
  const arousalWeightSum = Math.max(
    0.01,
    formula.arousalExclamationWeight +
      formula.arousalCapsWeight +
      formula.arousalUrgencyWeight +
      formula.arousalBurstinessWeight
  );
  const rawArousal =
    (formula.arousalExclamationWeight * exclamationDensity +
      formula.arousalCapsWeight * capsVariance +
      formula.arousalUrgencyWeight * intensityDensity +
      formula.arousalBurstinessWeight * temporal.burstiness) /
    arousalWeightSum;

  const lowEnergyPenalty = tokens.length <= 4 && exclamations === 0 && intensityHits === 0 ? -0.35 : 0;
  const arousalRaw = clamp(rawArousal * 2 - 0.55 + lowEnergyPenalty, -1, 1);

  // 3. Directness: inverse hedging + imperative/declarative clarity
  const firstToken = tokens[0] || '';
  const startsImperative = IMPERATIVE_STARTERS.has(firstToken) ? formula.imperativeBoost : 0;
  const clearSentence = tokens.length >= 4 && linguistic.hedgingRatio < 0.06 ? 0.2 : 0;
  const imperativeScore = clamp(startsImperative + clearSentence, 0, 1);
  const directnessRaw = clamp(
    0.45 +
      imperativeScore -
      formula.hedgingPenaltyMultiplier * linguistic.hedgingRatio -
      (tokens.length <= 2 ? 0.15 : 0),
    -1,
    1
  );

  // 4. Openness / self-disclosure & Trust / Rapport
  let opennessHits = 0;
  for (const marker of OPENNESS_MARKERS) {
    if (lower.includes(marker)) opennessHits += 1;
  }
  const opennessScore = clamp(
    opennessHits * 0.35 + linguistic.pluralWeRatio * 2.2,
    0,
    1
  );

  const lsmMapped = linguistic.lsmScore * 2 - 1;
  const trustWeightSum = Math.max(
    0.01,
    formula.trustLsmWeight + formula.trustOpennessWeight + formula.trustValenceWeight
  );
  const trustRaw = clamp(
    (formula.trustLsmWeight * lsmMapped +
      formula.trustOpennessWeight * (opennessScore * 2 - 0.4) +
      formula.trustValenceWeight * lexiconValence) /
      trustWeightSum,
    -1,
    1
  );

  return {
    valenceRaw: clamp(lexiconValence, -1, 1),
    arousalRaw,
    directnessRaw,
    opennessScore,
    trustRaw,
    imperativeScore,
    exclamationDensity,
    capsVariance,
  };
}
