export type ContextType = 'casual' | 'work' | 'conflict' | 'deep';

export type PolicyGoal =
  | 'build_rapport'
  | 'de_escalate'
  | 'extract_clarity'
  | 'maintain_equilibrium';

export type ArchetypeId =
  | 'receptive_warm'
  | 'analytical_neutral'
  | 'guarded_defensive'
  | 'withdrawn_low_bandwidth'
  | 'volatile_high_arousal';

export type ActionStrategyId =
  | 'validate_empathize'
  | 'direct_clarify'
  | 'mirror_pace'
  | 'strategic_space'
  | 'deescalate_anchor'
  | 'playful_reframe';

export type LsmCategory =
  | 'personal_pronouns'
  | 'impersonal_pronouns'
  | 'articles'
  | 'prepositions'
  | 'auxiliary_verbs'
  | 'adverbs'
  | 'conjunctions'
  | 'negations'
  | 'quantifiers';

export interface MessageEvent {
  id: string;
  sender: 'self' | 'other';
  senderName: string;
  timestamp: string; // ISO string
  text: string;
  context: ContextType;
  /** Optional explicit tag for *your* messages: which reply strategy you used. When absent the
   *  engine infers it from keywords (a heuristic). */
  strategy?: ActionStrategyId;
}

export interface StateVector5D {
  valence: number;    // v_t in [-1, 1]
  arousal: number;    // a_t in [-1, 1]
  engagement: number; // e_t in [-1, 1]
  directness: number; // d_t in [-1, 1]
  trust: number;      // tau_t in [-1, 1]
}

export interface TemporalFeatures {
  deltaSeconds: number | null;
  latencyZScore: number;
  initiationRatio: number;
  burstiness: number;
}

export interface LinguisticFeatures {
  lsmScore: number; // [0, 1]
  lsmByCategory: Record<LsmCategory, number>;
  firstPersonRatio: number;
  secondPersonRatio: number;
  pluralWeRatio: number;
  hedgingRatio: number;
}

export interface EffortFeatures {
  tokenCount: number;
  tokenAsymmetry: number; // ratio relative to rolling baseline
  questionRate: number;
  questionReciprocity: number;
  topicShiftScore: number; // [0, 1]
}

export interface EmotionMix {
  anger: number;
  disgust: number;
  fear: number;
  joy: number;
  sadness: number;
  surprise: number;
  neutral: number;
}

export interface SemanticFeatures {
  /** fused valence (lexicon + learned emotion evidence) */
  valenceRaw: number;
  /** valence from the sentiment lexicons alone */
  lexiconValence: number;
  /** number of lexicon/emoji sentiment hits */
  sentimentHits: number;
  /** emotion posterior learned from GoEmotions (see lib/behavior-engine/emotion.ts) */
  emotionMix: EmotionMix;
  /** strongest emotion relative to its base rate, or "neutral" when evidence is weak */
  salientEmotion: keyof EmotionMix;
  /** words carrying learned emotion evidence */
  emotionEvidence: number;
  arousalRaw: number;
  directnessRaw: number;
  opennessScore: number;
  trustRaw: number;
  imperativeScore: number;
  exclamationDensity: number;
  capsVariance: number;
}

export interface StateSnapshot {
  stepIndex: number; // 1-indexed over 'other' messages
  messageId: string;
  timestamp: string;
  senderName: string;
  text: string;
  observation: StateVector5D; // O_t
  shortTerm: StateVector5D;   // S_t^short
  baseline: StateVector5D;    // S_t^base
  anomaly: StateVector5D;     // S_t^short - S_t^base
  anomalyNorm: number;
  /** True while the slow baseline is still dominated by the first few messages
   *  (fewer than BASELINE_MIN_TURNS messages from the other person). */
  baselineProvisional: boolean;
  driftVelocity: StateVector5D; // dS/dt over sliding window W
  driftNorm: number;
  archetype: ArchetypeId;
  archetypeLabel: string;
  archetypeConfidence: number;
  archetypeSimilarities: Record<ArchetypeId, number>;
  temporal: TemporalFeatures;
  linguistic: LinguisticFeatures;
  effort: EffortFeatures;
  semantic: SemanticFeatures;
  precedingSelfAction: ActionStrategyId | null;
}

export interface ActionEvaluation {
  action: ActionStrategyId;
  label: string;
  expectedUtility: number; // Q(s, a)
  baseExpectedUtility: number; // Uncustomized Markov Q0(s, a)
  probabilityDistribution: Record<ArchetypeId, number>;
  confidence: number;
}

export interface BehavioralRules {
  wordCountRange: [number, number];
  askQuestion: 'yes_open' | 'yes_binary' | 'no_statement';
  questionRationale: string;
  toneCalibration: string;
  avoidList: string[];
  exampleFraming: string;
}

export interface FormulaWeights {
  // Valence weights
  intensifierMultiplier: number; // default 1.35
  negationFlipFactor: number;    // default -0.75
  emojiValenceWeight: number;    // default 0.45
  // Arousal weights
  arousalExclamationWeight: number; // default 0.34
  arousalCapsWeight: number;        // default 0.26
  arousalUrgencyWeight: number;     // default 0.24
  arousalBurstinessWeight: number;  // default 0.16
  // Engagement weights
  engagementEffortWeight: number;   // default 0.50
  engagementQuestionWeight: number; // default 0.25
  engagementLatencyWeight: number;  // default 0.25
  // Directness weights
  hedgingPenaltyMultiplier: number; // default 2.40
  imperativeBoost: number;          // default 0.25
  // Trust / Rapport weights
  trustLsmWeight: number;           // default 0.58
  trustOpennessWeight: number;      // default 0.27
  trustValenceWeight: number;       // default 0.15
}

export interface PolicyRecommendation {
  goal: PolicyGoal;
  currentArchetype: ArchetypeId;
  currentArchetypeLabel: string;
  topAction: ActionStrategyId;
  topActionLabel: string;
  confidence: number;
  expectedUtility: number;
  rankedActions: ActionEvaluation[];
  /** Share of the current state's transition model that comes from observed turns in this
   *  conversation (0 = entirely built-in prior assumptions, 1 = entirely observed data). */
  empiricalShare: number;
  /** Utility gap between the recommended action and the runner-up (≥ 0). */
  preferenceMargin: number;
  rules: BehavioralRules;
  diagnosticSummary: string;
  plainOneLiner: string;
  plainTrendLabel: string;
  plainMoodLabel: string;
  shiftAlerts: string[];
}

export interface TransitionCell {
  from: ArchetypeId;
  to: ArchetypeId;
  count: number;
  probability: number;
}

export interface TransitionMatrixData {
  laplaceAlpha: number;
  totalObservedTransitions: number;
  /** Transitions with no preceding reply from you; counted only in the aggregate matrix. */
  unattributedTransitions: number;
  countsByAction: Record<ActionStrategyId, Record<ArchetypeId, Record<ArchetypeId, number>>>;
  probabilitiesByAction: Record<ActionStrategyId, Record<ArchetypeId, Record<ArchetypeId, number>>>;
  aggregateCounts: Record<ArchetypeId, Record<ArchetypeId, number>>;
  /** Empirical-only (counts + λ); unlike probabilitiesByAction it excludes the built-in priors. */
  aggregateProbabilities: Record<ArchetypeId, Record<ArchetypeId, number>>;
}

export type PolicyVariableId =
  | 'markov_utility'
  | 'valence'
  | 'arousal'
  | 'engagement'
  | 'directness'
  | 'trust'
  | 'lsm_score'
  | 'latency_z'
  | 'drift_valence'
  | 'drift_arousal'
  | 'anomaly_norm'
  | 'token_asymmetry';

export type PolicyOperator = '+' | '-' | '*';

export interface PolicyEquationTerm {
  id: string;
  operator: PolicyOperator;
  coefficient: number;
  variable: PolicyVariableId;
  targetAction: ActionStrategyId | 'auto';
}

export type LanguageCode =
  | 'en'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'it'
  | 'ja'
  | 'zh'
  | 'ko'
  | 'ar';

export interface EngineConfig {
  alphaShort: number;    // default 0.5
  alphaBase: number;     // default 0.05
  driftWindow: number;   // default 4
  laplaceLambda: number; // default 1.0
  goal: PolicyGoal;
  language?: LanguageCode;
  formula?: Partial<FormulaWeights>;
  rewardOverrides?: Partial<Record<ArchetypeId, number>>;
  customPolicyTerms?: PolicyEquationTerm[];
}

export interface EngineResult {
  config: EngineConfig;
  /** Non-fatal data problems detected while running (e.g. invalid timestamps). */
  warnings: string[];
  effectiveFormula: FormulaWeights;
  customPolicyActive: boolean;
  effectivePolicyTerms: PolicyEquationTerm[];
  context: ContextType;
  snapshots: StateSnapshot[];
  latestSnapshot: StateSnapshot | null;
  transitions: TransitionMatrixData;
  recommendation: PolicyRecommendation | null;
  rewardVector: Record<ArchetypeId, number>;
  totalMessages: number;
  otherMessagesCount: number;
  selfMessagesCount: number;
}
