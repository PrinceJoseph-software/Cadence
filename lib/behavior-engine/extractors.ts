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
  NEUTRALIZING_BIGRAMS,
  OPENNESS_MARKERS,
  POSITIVE_EMOJI_PATTERN,
  POSITIVE_LEXICON,
  SHOUT_EXEMPT_ACRONYMS,
  STOP_WORDS,
} from './lexicons';
import { VADER_LEXICON } from './lexicon-vader';
import { readEmotion } from './emotion';
import { EMOTION_FUSION_WEIGHT } from './emotion-model';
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

/** Arousal of a calm, neutral declarative message with no energy markers. */
export const AROUSAL_NEUTRAL_LEVEL = -0.2;
/** Gain applied to the weighted arousal evidence r in [0, 1]. */
export const AROUSAL_GAIN = 2.0;
/** Extra arousal reduction for very short (<= 4 tokens) messages with no energy markers. */
export const AROUSAL_LOW_ENERGY_PENALTY = -0.35;

export function clamp(val: number, min = -1, max = 1): number {
  if (Number.isNaN(val)) return 0;
  return Math.max(min, Math.min(max, val));
}

function finiteOr(val: number, fallback: number): number {
  return Number.isFinite(val) ? val : fallback;
}

// NOTE: intentionally *not* global. A /g regex keeps `lastIndex` between `.test()` calls, which made
// CJK tokenisation alternate between calls (and between HTTP requests).
const CJK_CHAR_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

export const CJK_LEXICON_TERMS = Array.from(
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
  .filter((term) => CJK_CHAR_RE.test(term))
  .sort((a, b) => b.length - a.length);

/**
 * Lower-cases, strips URLs and splits on non-letter/number characters (apostrophes and in-word
 * hyphens are kept). Unspaced CJK runs are segmented by greedy longest match against the lexicons.
 * Pure and deterministic: the same input always yields the same tokens.
 */
export function tokenize(text: string): string[] {
  const cleaned = text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, '')
    .replace(/-{2,}/g, ' ');
  const rawTokens = cleaned
    .split(/[^\p{L}\p{M}\p{N}'’-]+/u)
    .map((t) => t.replace(/’/g, "'").replace(/^['-]+|['-]+$/g, ''))
    .filter((t) => t.length > 0);

  const result: string[] = [];
  for (const tok of rawTokens) {
    if (!CJK_CHAR_RE.test(tok)) {
      result.push(tok);
      continue;
    }
    // Greedy longest-match scan for unspaced CJK text so lexicon & function-word matching works.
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

/** Parses a timestamp to epoch ms, or returns null when it is not a valid date. */
export function parseTimestampMs(ts: string | undefined | null): number | null {
  if (typeof ts !== 'string' || ts.trim().length === 0) return null;
  const ms = new Date(ts).getTime();
  return Number.isFinite(ms) ? ms : null;
}

// ---------------------------------------------------------------------------------------------
// Incremental conversation state.
//
// The engine folds every message into this state exactly once, so a full conversation costs O(n)
// instead of re-scanning and re-tokenising the whole history for every message (previously O(n²)).
// The history-based `extract*Features(msg, history)` functions below rebuild the same state from a
// history array and are kept for single-message use and backwards compatibility.
// ---------------------------------------------------------------------------------------------

export const SESSION_GAP_SEC = 4 * 3600; // a gap of 4h starts a new "session"
export const BURST_WINDOW_MS = 10 * 60 * 1000;
export const LSM_OTHER_WINDOW = 4; // prior 'other' messages (+ current) used for style matching
export const LSM_SELF_WINDOW = 5;
export const SELF_LENGTH_WINDOW = 3;
export const TOPIC_WINDOW = 3;

export interface ConversationFeatureState {
  lastSelfTs: number | null;
  lastAnyTs: number | null;
  /** Welford accumulators over log1p(response latency in seconds). */
  latencyCount: number;
  latencyMean: number;
  latencyM2: number;
  sessionInitiationsOther: number;
  totalSessionInitiations: number;
  recentOtherTs: number[];
  recentOtherTokens: string[][];
  recentSelfTokens: string[][];
  otherLenSum: number;
  otherCount: number;
  recentSelfLens: number[];
  selfCount: number;
  lastSelfText: string | null;
  recentContentSets: Set<string>[];
}

export function createFeatureState(): ConversationFeatureState {
  return {
    lastSelfTs: null,
    lastAnyTs: null,
    latencyCount: 0,
    latencyMean: 0,
    latencyM2: 0,
    sessionInitiationsOther: 0,
    totalSessionInitiations: 0,
    recentOtherTs: [],
    recentOtherTokens: [],
    recentSelfTokens: [],
    otherLenSum: 0,
    otherCount: 0,
    recentSelfLens: [],
    selfCount: 0,
    lastSelfText: null,
    recentContentSets: [],
  };
}

function contentSetOf(tokens: string[]): Set<string> {
  return new Set(tokens.filter((t) => t.length > 2 && !STOP_WORDS.has(t)));
}

function pushBounded<T>(arr: T[], item: T, max: number): void {
  arr.push(item);
  while (arr.length > max) arr.shift();
}

/**
 * Folds a message into the running state. Must be called in chronological order, after features
 * for that message (if any) have been computed. `timestampMs` must be finite.
 */
export function observeMessage(
  state: ConversationFeatureState,
  msg: MessageEvent,
  timestampMs: number,
  tokens: string[] = tokenize(msg.text)
): void {
  const ts = timestampMs;
  if (state.lastAnyTs === null || (ts - state.lastAnyTs) / 1000 > SESSION_GAP_SEC) {
    state.totalSessionInitiations += 1;
    if (msg.sender === 'other') state.sessionInitiationsOther += 1;
  }

  if (msg.sender === 'self') {
    state.lastSelfTs = ts;
    state.selfCount += 1;
    state.lastSelfText = msg.text;
    pushBounded(state.recentSelfTokens, tokens, LSM_SELF_WINDOW);
    pushBounded(state.recentSelfLens, tokens.length, SELF_LENGTH_WINDOW);
  } else {
    if (state.lastSelfTs !== null) {
      const x = Math.log1p(Math.max(1, (ts - state.lastSelfTs) / 1000));
      state.latencyCount += 1;
      const delta = x - state.latencyMean;
      state.latencyMean += delta / state.latencyCount;
      state.latencyM2 += delta * (x - state.latencyMean);
      state.lastSelfTs = null;
    }
    state.otherLenSum += tokens.length;
    state.otherCount += 1;
    pushBounded(state.recentOtherTokens, tokens, LSM_OTHER_WINDOW);
    state.recentOtherTs.push(ts);
  }
  pushBounded(state.recentContentSets, contentSetOf(tokens), TOPIC_WINDOW);
  state.lastAnyTs = ts;
}

function stateFromHistory(history: MessageEvent[]): ConversationFeatureState {
  const state = createFeatureState();
  let lastValid: number | null = null;
  for (const m of history) {
    const parsed = parseTimestampMs(m.timestamp);
    const ts: number = parsed ?? (lastValid !== null ? lastValid : 0);
    lastValid = ts;
    observeMessage(state, m, ts);
  }
  return state;
}

export function computeTemporalFeatures(
  state: ConversationFeatureState,
  currentMsg: MessageEvent,
  currentTs: number
): TemporalFeatures {
  let sessionInitiationsOther = state.sessionInitiationsOther;
  let totalSessionInitiations = state.totalSessionInitiations;
  if (state.lastAnyTs === null || (currentTs - state.lastAnyTs) / 1000 > SESSION_GAP_SEC) {
    totalSessionInitiations += 1;
    if (currentMsg.sender === 'other') sessionInitiationsOther += 1;
  }

  const isResponse = state.lastSelfTs !== null && currentMsg.sender === 'other';
  let currentDeltaSeconds: number | null = null;
  if (isResponse) {
    currentDeltaSeconds = Math.max(1, (currentTs - (state.lastSelfTs as number)) / 1000);
  } else if (state.lastAnyTs !== null) {
    // consecutive burst from the same sender: reported, but not scored as a response latency
    currentDeltaSeconds = Math.max(1, (currentTs - state.lastAnyTs) / 1000);
  }

  // Log-latency z-score. Only genuine responses (self → other) are compared with the distribution
  // of prior response latencies; burst gaps are a different quantity and are captured by burstiness.
  let latencyZScore = 0;
  if (isResponse && currentDeltaSeconds !== null) {
    const x = Math.log1p(currentDeltaSeconds);
    if (state.latencyCount >= 2) {
      const variance = state.latencyM2 / state.latencyCount;
      const std = Math.max(0.35, Math.sqrt(Math.max(0, variance)));
      latencyZScore = clamp((x - state.latencyMean) / std, -3, 3);
    } else {
      // Prior fallback relative to 5 minutes (300s)
      latencyZScore = clamp((x - Math.log1p(300)) / 1.5, -2.5, 2.5);
    }
  }

  const initiationRatio =
    totalSessionInitiations > 0 ? sessionInitiationsOther / totalSessionInitiations : 0.5;

  // Burstiness: rapid multi-message cadence from the other person in the last 10 minutes
  while (state.recentOtherTs.length > 0 && currentTs - state.recentOtherTs[0] > BURST_WINDOW_MS) {
    state.recentOtherTs.shift();
  }
  const recentOtherCount = state.recentOtherTs.filter((t) => currentTs - t <= BURST_WINDOW_MS).length;
  const burstiness = clamp(recentOtherCount / 4, 0, 1);

  return {
    deltaSeconds: currentDeltaSeconds,
    latencyZScore: finiteOr(latencyZScore, 0),
    initiationRatio,
    burstiness,
  };
}

export function extractTemporalFeatures(
  currentMsg: MessageEvent,
  history: MessageEvent[]
): TemporalFeatures {
  const state = stateFromHistory(history);
  const currentTs = parseTimestampMs(currentMsg.timestamp) ?? state.lastAnyTs ?? 0;
  return computeTemporalFeatures(state, currentMsg, currentTs);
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

/** LSM prior used before the user has written anything (no style to compare against). */
export const LSM_NO_SELF_PRIOR = 0.65;

export const FIRST_PERSON = new Set([
  'i', 'me', 'my', 'mine', 'myself', 'im', "i'm", 'ive', "i've",
  'yo', 'mi', 'je', 'moi', 'ich', 'mir', 'eu', 'io', 'mio',
  '私', '僕', 'わたし', '我', '나', '저', 'أنا', 'لي',
]);
export const SECOND_PERSON = new Set([
  'you', 'your', 'yours', 'yourself', 'youre', "you're",
  'tú', 'tu', 'usted', 'vous', 'du', 'você', 'voi',
  'あなた', '你', '您', '너', '당신', 'أنت',
]);
export const PLURAL_WE = new Set([
  'we', 'us', 'our', 'ours', 'ourselves', 'weve', "we've",
  'nosotros', 'nosotras', 'nous', 'wir', 'nós', 'noi',
  '私たち', '我们', '우리', 'نحن', 'لنا',
]);

/**
 * Counts hedges on token sequences (not raw substrings). A token that is part of a matched hedge
 * phrase is not counted again as a single-word hedge, so each hedge contributes exactly once.
 */
export function countHedges(tokens: string[]): number {
  const consumed = new Array<boolean>(tokens.length).fill(false);
  let count = 0;
  for (const phrase of HEDGING_PHRASE_TOKENS) {
    const n = phrase.length;
    for (let i = 0; i + n <= tokens.length; i++) {
      let match = true;
      for (let j = 0; j < n; j++) {
        if (consumed[i + j] || tokens[i + j] !== phrase[j]) {
          match = false;
          break;
        }
      }
      if (match) {
        count += n > 1 ? 1.5 : 1;
        for (let j = 0; j < n; j++) consumed[i + j] = true;
      }
    }
  }
  for (let i = 0; i < tokens.length; i++) {
    if (!consumed[i] && HEDGING_TOKENS.has(tokens[i])) count += 1;
  }
  return count;
}

// Hedge phrases pre-tokenised with the same tokenizer, longest first.
export const HEDGING_PHRASE_TOKENS: string[][] = Array.from(
  new Map(HEDGING_PHRASES.map((p) => [tokenize(p).join(' '), tokenize(p)])).values()
)
  .filter((t) => t.length > 0)
  .sort((a, b) => b.length - a.length);

export function computeLinguisticFeatures(
  state: ConversationFeatureState,
  tokens: string[]
): LinguisticFeatures {
  const denom = Math.max(1, tokens.length);

  // Rolling window of last 4 'other' messages + current, against the last 5 'self' messages.
  const otherTokens = [...state.recentOtherTokens.flat(), ...tokens];
  const hasSelf = state.recentSelfTokens.length > 0;
  const selfTokens = hasSelf ? state.recentSelfTokens.flat() : otherTokens;

  const otherRates = computeFunctionWordRates(otherTokens);
  const selfRates = computeFunctionWordRates(selfTokens);

  // Ireland & Pennebaker style matching, averaged over the categories that at least one speaker
  // uses. A category neither speaker uses carries no information about matching and is reported
  // as perfectly matched (1) for display, but excluded from the average.
  const lsmByCategory = {} as Record<LsmCategory, number>;
  const eps = 0.0001;
  let lsmSum = 0;
  let activeCategories = 0;
  for (const cat of LSM_CATEGORIES) {
    const f1 = otherRates[cat];
    const f2 = selfRates[cat];
    if (f1 === 0 && f2 === 0) {
      lsmByCategory[cat] = 1;
      continue;
    }
    lsmByCategory[cat] = 1 - Math.abs(f1 - f2) / (f1 + f2 + eps);
    lsmSum += lsmByCategory[cat];
    activeCategories += 1;
  }

  const lsmScore =
    !hasSelf || activeCategories === 0 ? LSM_NO_SELF_PRIOR : lsmSum / activeCategories;

  let firstCount = 0;
  let secondCount = 0;
  let weCount = 0;
  for (const tok of tokens) {
    if (FIRST_PERSON.has(tok)) firstCount += 1;
    if (SECOND_PERSON.has(tok)) secondCount += 1;
    if (PLURAL_WE.has(tok)) weCount += 1;
  }
  const hedgeCount = countHedges(tokens);

  return {
    lsmScore: clamp(lsmScore, 0, 1),
    lsmByCategory,
    firstPersonRatio: firstCount / denom,
    secondPersonRatio: secondCount / denom,
    pluralWeRatio: weCount / denom,
    hedgingRatio: clamp(hedgeCount / denom, 0, 1),
  };
}

export function extractLinguisticFeatures(
  currentMsg: MessageEvent,
  history: MessageEvent[]
): LinguisticFeatures {
  return computeLinguisticFeatures(stateFromHistory(history), tokenize(currentMsg.text));
}

const QUESTION_MARK_RE = /[?？؟]/;
const QUESTION_MARK_RE_G = /[?？؟]/g;

export function computeEffortFeatures(
  state: ConversationFeatureState,
  currentMsg: MessageEvent,
  tokens: string[]
): EffortFeatures {
  const tokenCount = tokens.length;

  const avgOtherLen = state.otherCount > 0 ? state.otherLenSum / state.otherCount : Math.max(8, tokenCount);
  const recentSelfLen =
    state.recentSelfLens.length > 0
      ? state.recentSelfLens.reduce((a, b) => a + b, 0) / state.recentSelfLens.length
      : avgOtherLen;

  const baselineRef = 0.6 * avgOtherLen + 0.4 * recentSelfLen;
  const tokenAsymmetry = tokenCount / Math.max(4, baselineRef);

  const sentences = currentMsg.text
    .split(/[.!?。！？؟]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const questionMarks = (currentMsg.text.match(QUESTION_MARK_RE_G) || []).length;
  const questionRate = clamp(questionMarks / Math.max(1, sentences.length), 0, 1);

  const selfAskedQuestion = state.lastSelfText !== null ? QUESTION_MARK_RE.test(state.lastSelfText) : false;
  const otherAskedQuestion = questionMarks > 0;
  let questionReciprocity = 0;
  if (selfAskedQuestion && otherAskedQuestion) questionReciprocity = 1.0;
  else if (!selfAskedQuestion && otherAskedQuestion) questionReciprocity = 0.7;
  else if (selfAskedQuestion && !otherAskedQuestion) questionReciprocity = -0.35;

  // Topic-shift detection: Jaccard distance of content words vs the prior 3 messages
  const currentSet = contentSetOf(tokens);
  const priorContent = new Set<string>();
  for (const s of state.recentContentSets) for (const w of s) priorContent.add(w);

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

export function extractEffortFeatures(
  currentMsg: MessageEvent,
  history: MessageEvent[]
): EffortFeatures {
  return computeEffortFeatures(stateFromHistory(history), currentMsg, tokenize(currentMsg.text));
}

/**
 * "Shouting" score in [0, 1]: share of cased words (>= 2 letters) written entirely in capitals,
 * excluding common acronyms. Uses Unicode case properties, so accented capitals count and
 * sentence-initial capitals ("Yes") do not. Scripts without case (CJK, Arabic) score 0.
 */
export function computeShoutingScore(text: string): number {
  const words = text.match(/[\p{L}\p{M}]+/gu) ?? [];
  let cased = 0;
  let shouted = 0;
  for (const w of words) {
    const hasUpper = /\p{Lu}/u.test(w);
    const hasLower = /\p{Ll}/u.test(w);
    if (!hasUpper && !hasLower) continue; // caseless script
    cased += 1;
    if (w.length >= 2 && hasUpper && !hasLower && !SHOUT_EXEMPT_ACRONYMS.has(w)) shouted += 1;
  }
  if (cased === 0) return 0;
  return clamp((shouted / cased) * 4, 0, 1);
}

/** Saturating exclamation score: 1 "!" → 0.49, 2 → 0.74, 3 → 0.86. Not diluted by message length. */
export function computeExclamationScore(text: string): number {
  const exclamations = (text.match(/[!！]/g) || []).length;
  return 1 - Math.exp(-exclamations / 1.5);
}

const hasOwn = (obj: object, key: string) => Object.prototype.hasOwnProperty.call(obj, key);

/** Own-property lookup: words such as "constructor" or "toString" must not hit Object.prototype
 *  (they previously produced NaN valence and trust). */
export function lexiconScore(tok: string): number {
  // Cadence's curated multilingual lexicon first, then VADER for other English words. Negators and
  // intensifiers are modifiers here, not polar words.
  if (hasOwn(POSITIVE_LEXICON, tok)) return POSITIVE_LEXICON[tok];
  if (hasOwn(NEGATIVE_LEXICON, tok)) return NEGATIVE_LEXICON[tok];
  if (hasOwn(VADER_LEXICON, tok) && !NEGATION_TOKENS.has(tok) && !INTENSIFIERS.has(tok)) return VADER_LEXICON[tok];
  return 0;
}

const TERSE_COLD_RE = /^(k|kk|fine|whatever|ok|okay|sure)\.?$/i;

export function extractSemanticFeatures(
  currentMsg: MessageEvent,
  linguistic: LinguisticFeatures,
  temporal: TemporalFeatures,
  formula: FormulaWeights = DEFAULT_FORMULA_WEIGHTS,
  precomputedTokens?: string[]
): SemanticFeatures {
  const text = currentMsg.text;
  const lower = text.toLowerCase();
  const tokens = precomputedTokens ?? tokenize(text);
  const denom = Math.max(1, tokens.length);

  // 1. Valence with negation & intensifier scope
  let sentimentSum = 0;
  let sentimentHits = 0;
  let intensityHits = 0;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (AROUSAL_INTENSITY_WORDS.has(tok)) intensityHits += 1;

    // Words that are part of a neutral multi-word expression ("kind of", "sort of") carry no polarity.
    const next = i + 1 < tokens.length ? tokens[i + 1] : '';
    if (NEUTRALIZING_BIGRAMS.has(`${tok} ${next}`)) continue;

    const baseScore = lexiconScore(tok);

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

  // Terse replies like "k", "fine", "sure." carry a mild cold signal. Evaluated *before* the
  // lexicon so the rule is reachable (these words are also lexicon entries).
  const isTerseCold = tokens.length <= 2 && TERSE_COLD_RE.test(text.trim());
  const lexiconValence = isTerseCold
    ? -0.35
    : sentimentHits > 0
      ? Math.tanh(sentimentSum / Math.sqrt(sentimentHits + 0.5))
      : 0.05;

  // 1b. Learned emotion evidence (GoEmotions) and evidence-weighted valence fusion:
  //     v = (h·v_lex + β·n_e·v_emo) / (h + β·n_e)
  const emotion = readEmotion(tokens, NEGATION_TOKENS);
  const wLex = isTerseCold ? Math.max(1, sentimentHits) : sentimentHits;
  const wEmo = EMOTION_FUSION_WEIGHT * emotion.evidence;
  const fusedValence =
    wLex + wEmo === 0 ? lexiconValence : (wLex * lexiconValence + wEmo * emotion.valence) / (wLex + wEmo);

  // 2. Arousal evidence: exclamations, shouting (all-caps words), urgency words, burstiness
  const exclamations = (text.match(/[!！]/g) || []).length;
  const exclamationDensity = computeExclamationScore(text);
  const capsVariance = computeShoutingScore(text);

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

  const lowEnergyPenalty =
    tokens.length <= 4 && exclamations === 0 && intensityHits === 0 && capsVariance === 0
      ? AROUSAL_LOW_ENERGY_PENALTY
      : 0;
  const arousalRaw = clamp(
    AROUSAL_NEUTRAL_LEVEL + AROUSAL_GAIN * rawArousal + lowEnergyPenalty,
    -1,
    1
  );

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
  const opennessScore = clamp(opennessHits * 0.35 + linguistic.pluralWeRatio * 2.2, 0, 1);

  const lsmMapped = linguistic.lsmScore * 2 - 1;
  const trustWeightSum = Math.max(
    0.01,
    formula.trustLsmWeight + formula.trustOpennessWeight + formula.trustValenceWeight
  );
  const trustRaw = clamp(
    (formula.trustLsmWeight * lsmMapped +
      formula.trustOpennessWeight * (opennessScore * 2 - 0.4) +
      formula.trustValenceWeight * fusedValence) /
      trustWeightSum,
    -1,
    1
  );

  return {
    valenceRaw: clamp(fusedValence, -1, 1),
    lexiconValence: clamp(lexiconValence, -1, 1),
    sentimentHits,
    emotionMix: emotion.probabilities,
    salientEmotion: emotion.salient,
    emotionEvidence: emotion.evidence,
    arousalRaw,
    directnessRaw,
    opennessScore,
    trustRaw,
    imperativeScore,
    exclamationDensity,
    capsVariance,
  };
}
