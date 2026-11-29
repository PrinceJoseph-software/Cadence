import { applyCompletions } from './i18n-completions';
import type { LanguageCode, PolicyVariableId } from './types';

export interface LocalizedSandboxBundle {
  presets: Record<
    string,
    { simpleName: string; advancedName: string; summary: string }
  >;
  variables: Record<
    PolicyVariableId,
    { simpleLabel: string; advancedLabel: string; simpleDesc: string; advancedDesc: string }
  >;
  ui: {
    choosePresetSimple: string;
    choosePresetAdvanced: string;
    termsSuffix: string;
    termSingular: string;
    dragHintSimple: string;
    dragHintAdvanced: string;
    addBtn: string;
    simulatedShort: string;
    currentShort: string;
    rangeLabel: string;
    dropHintSimple: string;
    dropHintAdvanced: string;
    dropSubSimple: string;
    dropSubAdvanced: string;
    dropFirst: string;
    dropHere: string;
    multiplierSimple: string;
    weightAdvanced: string;
    scopeSimple: string;
    scopeAdvanced: string;
    autoSimple: string;
    autoAdvanced: string;
    inputSimSimple: string;
    inputSimAdvanced: string;
    inputNowSimple: string;
    inputNowAdvanced: string;
    contribSimple: string;
    contribAdvanced: string;
    defaultPick: string;
    baseMarkov: string;
    sandboxPick: string;
    sandboxWinner: string;
    statusLabel: string;
    policyDelta: string;
    flippedMove: string;
    overridesBase: string;
    sameMove: string;
    matchesBase: string;
    simRankingsSimple: string;
    simRankingsAdvanced: string;
    simActiveSimple: string;
    simActiveAdvanced: string;
    liveSummary: string;
    liveApp: string;
    previewSimple: string;
    previewAdvanced: string;
    simFooterSimple: string;
    simFooterAdvanced: string;
    liveFooterSimple: string;
    liveFooterAdvanced: string;
    simDescSimple: string;
    simDescAdvanced: string;
    rolloutSimple: string;
    rolloutAdvanced: string;
    turnPrefix: string;
    warmLabel: string;
    volatileLabel: string;
    exportedNotice: string;
    importReadError: string;
    categories: {
      allSimple: string;
      allAdvanced: string;
      policySimple: string;
      policyAdvanced: string;
      stateSimple: string;
      stateAdvanced: string;
      dynamicsSimple: string;
      dynamicsAdvanced: string;
      timingSimple: string;
      timingAdvanced: string;
    };
  };
  graph: {
    modeSandboxSimple: string;
    modeSandboxAdvanced: string;
    modeTopSimple: string;
    modeTopAdvanced: string;
    modeEmpiricalSimple: string;
    modeEmpiricalAdvanced: string;
    nodeShareSimple: string;
    nodeShareAdvanced: string;
    focusSimple: string;
    focusAdvanced: string;
    minChanceSimple: string;
    thresholdAdvanced: string;
    transitionsShown: string;
    nowTag: string;
    currentTag: string;
    heatmapToggle: string;
    heatmapLegend: string;
  };
  extras: {
    formulaLab: {
      copyJson: string;
      copiedJson: string;
      latestSummarySimple: string;
      liveObsAdvanced: string;
      detectedVibeSimple: string;
      resultingArchetypeAdvanced: string;
      bestMoveSimple: string;
      optimalPolicyAdvanced: string;
      sec1Simple: string;
      sec1Advanced: string;
      sec2Simple: string;
      sec2Advanced: string;
      sec3Simple: string;
      sec3Advanced: string;
      sec4Simple: string;
      sec4Advanced: string;
      intensifierLabel: string;
      intensifierDesc: string;
      negationLabel: string;
      negationDesc: string;
      emojiLabel: string;
      emojiDesc: string;
      hedgingLabel: string;
      hedgingDesc: string;
      imperativeLabel: string;
      imperativeDesc: string;
      exclLabel: string;
      exclDesc: string;
      capsLabel: string;
      capsDesc: string;
      urgLabel: string;
      urgDesc: string;
      burstLabel: string;
      burstDesc: string;
      effortLabel: string;
      effortDesc: string;
      questionLabel: string;
      questionDesc: string;
      invLatLabel: string;
      invLatDesc: string;
      trustLsmLabel: string;
      trustLsmDesc: string;
      trustOpenLabel: string;
      trustOpenDesc: string;
      alphaShortLabel: string;
      alphaShortDesc: string;
      alphaBaseLabel: string;
      alphaBaseDesc: string;
      lambdaLabel: string;
      lambdaDesc: string;
    };
    transitions: {
      fromToSimple: string;
      fromToAdvanced: string;
      observedSoFar: string;
      empiricalOnly: string;
      unconditionedTitle: string;
      unconditionedDesc: string;
      ledgerSimple: string;
      ledgerAdvanced: string;
      ledgerSubSimple: string;
      ledgerSubAdvanced: string;
      colTurn: string;
      colStep: string;
      colMessage: string;
      colWait: string;
      colDelay: string;
      colSync: string;
      colTone: string;
      colEnergy: string;
      colEffort: string;
      colTrust: string;
      colMood: string;
      colArchetype: string;
      simpleOutcomeHint: string;
    };
    api: {
      downloadSimple: string;
      downloadAdvanced: string;
      healthDescSimple: string;
      healthDescAdvanced: string;
      recDescSimple: string;
      recDescAdvanced: string;
      anaDescSimple: string;
      anaDescAdvanced: string;
      quickAdvice: string;
      fullReport: string;
      hostedApi: string;
      localPython: string;
      copyCode: string;
      copied: string;
      runLocally: string;
      responseSub: string;
      placeholderResp: string;
    };
    importExtra: {
      subtitleSimple: string;
      subtitleAdvanced: string;
      whatsappTab: string;
      jsonTab: string;
      detected: string;
      contextSimple: string;
      contextAdvanced: string;
      pasteSimple: string;
      pasteAdvanced: string;
      submitSimple: string;
      submitAdvanced: string;
    };
    charts: {
      radarTitle: string;
      radarSub: string;
      hideVertices: string;
      showVertices: string;
      driftTitle: string;
      driftSub: string;
      baselineOverlay: string;
      lsmTitle: string;
      lsmSub: string;
      compositeLsm: string;
      hedgingRatio: string;
      tokenAsymmetry: string;
      latencyLabel: string;
      topicShift: string;
      initialLabel: string;
    };
  };
}

const EN_BUNDLE: LocalizedSandboxBundle = {
  presets: {
    balanced_markov: {
      simpleName: 'Balanced Default',
      advancedName: 'Balanced Markov + State',
      summary: 'Blends outcome expectations with urgency and reply-delay sensitivity.',
    },
    aggressive_negotiation: {
      simpleName: 'Firm Negotiation',
      advancedName: 'Aggressive Negotiation',
      summary: 'Maximizes direct clarification and message leverage while penalizing soft concessions and delays.',
    },
    consensus_seeking: {
      simpleName: 'Consensus Seeking',
      advancedName: 'Consensus Seeking',
      summary: 'Amplifies trust, language style matching, and warmth to guide both sides toward agreement.',
    },
    information_gathering: {
      simpleName: 'Information Gathering',
      advancedName: 'Information Gathering',
      summary: 'Prioritizes clarity, reply engagement, and calm pacing to surface concrete facts and open answers.',
    },
    deescalation_guard: {
      simpleName: 'Calm Tension First',
      advancedName: 'De-escalation Guard',
      summary: 'Amplifies rising tension and mood anomalies to prioritize calming moves early.',
    },
    latency_space: {
      simpleName: 'Respect Slow Replies',
      advancedName: 'Bandwidth & Space Policy',
      summary: 'Weights reply delays and shrinking message length so you avoid over-pushing.',
    },
    clarity_sync: {
      simpleName: 'Clear & Direct Match',
      advancedName: 'Clarity & Style Synchrony',
      summary: 'Prioritizes language matching and directness for crisp alignment.',
    },
  },
  variables: {
    markov_utility: {
      simpleLabel: 'Base Outcome Score',
      advancedLabel: 'Markov Expected Utility',
      simpleDesc: 'Predicts how well each reply works based on past conversation turns.',
      advancedDesc: 'Expected transition reward Σ P(s′ | s, a)·R(s′) from the action-conditioned Markov model.',
    },
    valence: {
      simpleLabel: 'Positivity',
      advancedLabel: 'Short-Term Valence',
      simpleDesc: 'How warm or frustrated their recent messages sound.',
      advancedDesc: 'EMA-smoothed emotional polarity; negative values boost calming and validating strategies.',
    },
    arousal: {
      simpleLabel: 'Urgency & Pace',
      advancedLabel: 'Short-Term Arousal',
      simpleDesc: 'How intense, rushed, or low-energy their messages feel.',
      advancedDesc: 'Intensity from exclamation density, uppercase variance, urgency tokens, and burstiness.',
    },
    engagement: {
      simpleLabel: 'Reply Effort',
      advancedLabel: 'Engagement Level',
      simpleDesc: 'How much detail and energy they are putting into replies.',
      advancedDesc: 'Composite effort asymmetry, question reciprocity, and reply speed.',
    },
    directness: {
      simpleLabel: 'Directness',
      advancedLabel: 'Directness',
      simpleDesc: 'Whether they are being straightforward or cautious and indirect.',
      advancedDesc: 'Clarity and imperative framing minus hedging frequency.',
    },
    trust: {
      simpleLabel: 'Warmth & Sync',
      advancedLabel: 'Trust & Rapport',
      simpleDesc: 'How comfortable, open, and connected they sound with you.',
      advancedDesc: 'Blends Language Style Matching, self-disclosure markers, and valence.',
    },
    lsm_score: {
      simpleLabel: 'Language Match',
      advancedLabel: 'Style Matching (LSM)',
      simpleDesc: 'How closely their everyday phrasing rhythm matches yours.',
      advancedDesc: '9-category LIWC function-word synchrony between both speakers.',
    },
    latency_z: {
      simpleLabel: 'Reply Slowness',
      advancedLabel: 'Latency Z-Score',
      simpleDesc: 'How much slower (or faster) they are replying compared to normal.',
      advancedDesc: 'Normalized log-latency z-score; positive values indicate slower-than-normal replies.',
    },
    drift_valence: {
      simpleLabel: 'Mood Trend',
      advancedLabel: 'Valence Drift Slope',
      simpleDesc: 'Whether their mood is warming up or cooling down recently.',
      advancedDesc: 'Least-squares slope of valence over the sliding window W.',
    },
    drift_arousal: {
      simpleLabel: 'Tension Trend',
      advancedLabel: 'Arousal Drift Slope',
      simpleDesc: 'Whether tension or urgency is rising across recent replies.',
      advancedDesc: 'Rate of change in urgency/intensity across recent turns.',
    },
    anomaly_norm: {
      simpleLabel: 'Unusual Shift',
      advancedLabel: 'Baseline Anomaly Norm',
      simpleDesc: 'How differently they are acting compared to their usual self.',
      advancedDesc: 'Euclidean distance between short-term mood and long-term personality baseline.',
    },
    token_asymmetry: {
      simpleLabel: 'Message Length Shift',
      advancedLabel: 'Token Effort Ratio',
      simpleDesc: 'Whether their replies are much shorter or longer than usual.',
      advancedDesc: 'Normalized message token length ratio relative to rolling thread baseline.',
    },
  },
  ui: {
    choosePresetSimple: 'Choose a pre-built behavior strategy',
    choosePresetAdvanced: 'Select a pre-configured policy template',
    termsSuffix: 'terms',
    termSingular: 'term',
    dragHintSimple: 'Drag any signal into your rule, or click + Add.',
    dragHintAdvanced: 'Drag a variable onto the canvas or click + Add to append.',
    addBtn: 'Add',
    simulatedShort: 'Simulated:',
    currentShort: 'Current:',
    rangeLabel: 'Range',
    dropHintSimple: 'Drop a signal block here to start building your rule',
    dropHintAdvanced: 'Equation is empty — drop a variable here to construct Score(s, a)',
    dropSubSimple: 'Or pick a template from the Preset Library above.',
    dropSubAdvanced: 'When empty, Cadence falls back to default Markov utility Q₀(s, a).',
    dropFirst: 'Drop as first term',
    dropHere: 'Drop here',
    multiplierSimple: 'Multiplier Strength',
    weightAdvanced: 'Weight Coefficient w',
    scopeSimple: 'Applies To Reply Move',
    scopeAdvanced: 'Target Strategy Scope',
    autoSimple: 'Auto-match best reply style',
    autoAdvanced: 'Auto-affinity across all 6 strategies',
    inputSimSimple: 'Simulated input:',
    inputSimAdvanced: 'Simulated value:',
    inputNowSimple: 'Signal now:',
    inputNowAdvanced: 'Input value:',
    contribSimple: 'Effect on winner:',
    contribAdvanced: 'Term contribution (winner):',
    defaultPick: 'Default Pick',
    baseMarkov: 'Base Markov',
    sandboxPick: 'Sandbox Pick',
    sandboxWinner: 'Sandbox Winner',
    statusLabel: 'Status',
    policyDelta: 'Policy Delta',
    flippedMove: 'Flipped move',
    overridesBase: 'Overrides base',
    sameMove: 'Same top move',
    matchesBase: 'Matches base',
    simRankingsSimple: 'Simulated Reply Rankings',
    simRankingsAdvanced: 'Simulated 6-Strategy Utility',
    simActiveSimple: 'Simulation active',
    simActiveAdvanced: 'Simulating S_t',
    liveSummary: 'Live on Summary',
    liveApp: 'Live across app',
    previewSimple: 'Preview mode',
    previewAdvanced: 'Preview only',
    simFooterSimple: 'Simulation mode tests hypothetical moods without altering your real conversation history.',
    simFooterAdvanced: 'Simulation mode overrides S_t and evaluates closed-loop Markov flows across all 5 states.',
    liveFooterSimple: 'Every tweak to your rule updates both the rankings above and the mood flow map in real time.',
    liveFooterAdvanced: 'Graph edge weights reflect closed-loop transition flow P_π(s′ | s) = Σ π_sandbox(a | s) · P(s′ | s, a).',
    simDescSimple: 'Test how your rule and mood map react under different hypothetical moods and reply delays.',
    simDescAdvanced: 'Override active archetype and state dimensions S_t to stress-test the Sandbox policy and Markov rollout.',
    rolloutSimple: 'Projected Mood Over Next 4 Turns',
    rolloutAdvanced: '4-Step Markov Rollout P_π^k',
    turnPrefix: 'Turn +',
    warmLabel: 'Warm',
    volatileLabel: 'Tense',
    exportedNotice: 'Exported formula rules and 5-state Markov model to JSON.',
    importReadError: 'Could not read the selected JSON file.',
    categories: {
      allSimple: 'All Signals',
      allAdvanced: 'All',
      policySimple: 'Outcome',
      policyAdvanced: 'Policy',
      stateSimple: 'Mood',
      stateAdvanced: '5D State',
      dynamicsSimple: 'Trends',
      dynamicsAdvanced: 'Dynamics',
      timingSimple: 'Timing',
      timingAdvanced: 'Timing & LSM',
    },
  },
  graph: {
    modeSandboxSimple: 'Active Rule',
    modeSandboxAdvanced: 'Sandbox π(s)',
    modeTopSimple: 'Top Reply Only',
    modeTopAdvanced: 'Top Move a*',
    modeEmpiricalSimple: 'Past Thread',
    modeEmpiricalAdvanced: 'Empirical',
    nodeShareSimple: 'Node % = Long-run time in mood',
    nodeShareAdvanced: 'Node % = Stationary share μ(s)',
    focusSimple: 'Focused:',
    focusAdvanced: 'Focus:',
    minChanceSimple: 'Min chance:',
    thresholdAdvanced: 'Threshold:',
    transitionsShown: 'transitions shown',
    nowTag: 'NOW',
    currentTag: 'CURRENT',
    heatmapToggle: 'Heatmap Overlay',
    heatmapLegend: 'High-Frequency Path Density',
  },
  extras: {
    formulaLab: {
      copyJson: 'Copy Formula JSON',
      copiedJson: 'Copied Formula JSON',
      latestSummarySimple: 'Latest Message Summary',
      liveObsAdvanced: 'Live Observation O',
      detectedVibeSimple: 'Detected Vibe',
      resultingArchetypeAdvanced: 'Resulting Archetype',
      bestMoveSimple: 'Best Reply Move',
      optimalPolicyAdvanced: 'Optimal Policy Recommendation',
      sec1Simple: '01. Tone & Clarity Sensitivity',
      sec1Advanced: '01. Valence (v_t) & Directness (d_t) Formulas',
      sec2Simple: '02. Urgency & Intensity Sensitivity',
      sec2Advanced: '02. Arousal / Intensity (a_t) Formula',
      sec3Simple: '03. Effort & Warmth Sensitivity',
      sec3Advanced: '03. Engagement (e_t) & Trust / LSM (τ_t) Formulas',
      sec4Simple: '04. Memory Speed & Goal Priorities',
      sec4Advanced: '04. Dual-EMA Decay & Markov Reward Vector R(s′)',
      intensifierLabel: 'Intensifier Multiplier',
      intensifierDesc: 'Scales sentiment words preceded by intensifiers like "really" or "extremely".',
      negationLabel: 'Negation Flip Factor',
      negationDesc: 'Polarity inversion multiplier when preceded by "not", "never", or "don\'t".',
      emojiLabel: 'Emoji Valence Weight',
      emojiDesc: 'Sentiment contribution per positive or negative emoji.',
      hedgingLabel: 'Hedging Penalty Multiplier',
      hedgingDesc: 'How sharply hesitant words like "maybe" or "kind of" reduce Directness.',
      imperativeLabel: 'Imperative Clarity Boost',
      imperativeDesc: 'Directness bonus for clear action-oriented openings.',
      exclLabel: 'Exclamation Weight',
      exclDesc: 'Weight of exclamation marks on urgency (saturates after a few).',
      capsLabel: 'Shouting (All-Caps) Weight',
      capsDesc: 'Weight of words written entirely in capitals (acronyms excluded).',
      urgLabel: 'Urgency Lexicon Weight',
      urgDesc: 'Weight of high-activation words ("urgent", "deadline", "why").',
      burstLabel: '10-Min Burstiness Weight',
      burstDesc: 'Weight of rapid consecutive message clustering.',
      effortLabel: 'Token Effort Asymmetry Weight',
      effortDesc: 'Contribution of message length ratio relative to rolling baseline.',
      questionLabel: 'Question Reciprocity Weight',
      questionDesc: 'Bonus or penalty for reciprocating or ignoring questions.',
      invLatLabel: 'Inverse Latency Z-Score Weight',
      invLatDesc: 'How heavily slow replies reduce Engagement.',
      trustLsmLabel: 'Trust: LIWC LSM Weight',
      trustLsmDesc: 'Weight of 9-category Language Style Matching in Trust (τ_t).',
      trustOpenLabel: 'Trust: Self-Disclosure Weight',
      trustOpenDesc: 'Weight of openness markers ("I feel", "honestly", "we") in τ_t.',
      alphaShortLabel: 'Fast Mood EMA (α_short)',
      alphaShortDesc: 'Responsiveness of short-term mood filter (default 0.5).',
      alphaBaseLabel: 'Slow Baseline EMA (α_base)',
      alphaBaseDesc: 'Inertia of long-term baseline personality (default 0.05).',
      lambdaLabel: 'Laplace Smoothing (λ)',
      lambdaDesc: 'Prior smoothing strength for Markov transition matrix (default 1.0).',
    },
    transitions: {
      fromToSimple: 'Current Mood \\ Next Mood',
      fromToAdvanced: 'From s_t \\ To s_(t+1)',
      observedSoFar: 'Observed So Far',
      empiricalOnly: 'Empirical Only',
      unconditionedTitle: 'Unconditioned Empirical Transitions',
      unconditionedDesc: 'Displays raw Laplace-smoothed empirical transition counts observed across all turns.',
      ledgerSimple: 'Message-by-Message History',
      ledgerAdvanced: 'Per-Message State Snapshot Ledger',
      ledgerSubSimple: 'Each reply from them, how fast they answered, and how their mood shifted over time.',
      ledgerSubAdvanced: 'Instantaneous observations O_t, EMA short-term vectors, latency z-scores, and archetype classification',
      colTurn: 'Turn',
      colStep: 'Step',
      colMessage: 'Message',
      colWait: 'Wait (m)',
      colDelay: 'Delay',
      colSync: 'Sync',
      colTone: 'Tone',
      colEnergy: 'Energy',
      colEffort: 'Effort',
      colTrust: 'Trust',
      colMood: 'Mood',
      colArchetype: 'Archetype',
      simpleOutcomeHint: 'Higher percentages show which mood they are most likely to enter next if you choose this reply style.',
    },
    api: {
      downloadSimple: 'Download Local Package (.zip)',
      downloadAdvanced: 'Pull Full Python Repo (.zip)',
      healthDescSimple: 'Checks that Cadence is online and lists available goals and settings.',
      healthDescAdvanced: 'Runs an engine self-test and returns contexts, goals, archetypes, default weights, and limits.',
      recDescSimple: 'Sends a short chat history and returns a one-sentence summary plus reply advice.',
      recDescAdvanced: 'Lightweight policy endpoint returning plain 1-sentence insight, suggested reply rules, and 5D state.',
      anaDescSimple: 'Returns the complete breakdown for every message using your custom tuning weights.',
      anaDescAdvanced: 'Full pipeline output including per-message snapshots, LSM matrix, Markov transitions, and custom formulas.',
      quickAdvice: 'Quick Advice',
      fullReport: 'Full Report',
      hostedApi: 'Hosted API',
      localPython: 'Local Python (FastAPI)',
      copyCode: 'Copy Code',
      copied: 'Copied',
      runLocally: 'Run Locally on Your Own Machine',
      responseSub: 'Includes your active language, formula weights, and current conversation slice',
      placeholderResp: 'Click "Run Live Request" to execute a real POST request and inspect the JSON response.',
    },
    importExtra: {
      subtitleSimple: 'Paste or upload a WhatsApp .txt or JSON chat export to get tailored advice.',
      subtitleAdvanced: 'Parse WhatsApp .txt or Telegram/Discord .json exports with strict context isolation',
      whatsappTab: 'WhatsApp .txt',
      jsonTab: 'JSON / Telegram / Discord',
      detected: 'Detected:',
      contextSimple: 'Conversation Type',
      contextAdvanced: 'Strict Context Tag',
      pasteSimple: 'Paste Chat Text',
      pasteAdvanced: 'Raw Chat Export Content',
      submitSimple: 'Analyze Chat',
      submitAdvanced: 'Parse & Analyze Stream',
    },
    charts: {
      radarTitle: '5D State Vector Geometry',
      radarSub: 'Short-term mood vs. long-term baseline across [-1.0, +1.0]',
      hideVertices: 'Hide O_t Vertices',
      showVertices: 'Show O_t Vertices',
      driftTitle: 'EMA State Trajectory & Drift Dynamics',
      driftSub: 'Solid curves track fast mood S_short; dashed line tracks slow valence baseline S_base',
      baselineOverlay: 'Baseline Overlay',
      lsmTitle: '9-Category LIWC Language Style Matching',
      lsmSub: 'Function-word synchrony mapped into rapport τ_t',
      compositeLsm: 'Composite LSM',
      hedgingRatio: 'Hedging Ratio',
      tokenAsymmetry: 'Token Asymmetry',
      latencyLabel: 'Latency Δt / z',
      topicShift: 'Topic Shift',
      initialLabel: 'Initial',
    },
  },
};

function mergeLocale(
  base: LocalizedSandboxBundle,
  patch: {
    presets: LocalizedSandboxBundle['presets'];
    variables: LocalizedSandboxBundle['variables'];
    ui: Partial<Omit<LocalizedSandboxBundle['ui'], 'categories'>> & {
      categories?: Partial<LocalizedSandboxBundle['ui']['categories']>;
    };
    graph: Partial<LocalizedSandboxBundle['graph']>;
    extras?: {
      formulaLab?: Partial<LocalizedSandboxBundle['extras']['formulaLab']>;
      transitions?: Partial<LocalizedSandboxBundle['extras']['transitions']>;
      api?: Partial<LocalizedSandboxBundle['extras']['api']>;
      importExtra?: Partial<LocalizedSandboxBundle['extras']['importExtra']>;
      charts?: Partial<LocalizedSandboxBundle['extras']['charts']>;
    };
  }
): LocalizedSandboxBundle {
  return {
    presets: patch.presets,
    variables: patch.variables,
    ui: {
      ...base.ui,
      ...patch.ui,
      categories: { ...base.ui.categories, ...(patch.ui.categories ?? {}) },
    },
    graph: { ...base.graph, ...patch.graph },
    extras: {
      formulaLab: { ...base.extras.formulaLab, ...(patch.extras?.formulaLab ?? {}) },
      transitions: { ...base.extras.transitions, ...(patch.extras?.transitions ?? {}) },
      api: { ...base.extras.api, ...(patch.extras?.api ?? {}) },
      importExtra: { ...base.extras.importExtra, ...(patch.extras?.importExtra ?? {}) },
      charts: { ...base.extras.charts, ...(patch.extras?.charts ?? {}) },
    },
  };
}

export const SANDBOX_I18N: Record<LanguageCode, LocalizedSandboxBundle> = {
  en: EN_BUNDLE,
  es: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: 'Equilibrado', advancedName: 'Markov + Estado Equilibrado', summary: 'Combina resultados esperados con sensibilidad a urgencia y demoras.' },
      aggressive_negotiation: { simpleName: 'Negociación Firme', advancedName: 'Negociación Asertiva', summary: 'Prioriza claridad directa y firmeza, penalizando concesiones débiles y pausas.' },
      consensus_seeking: { simpleName: 'Buscar Consenso', advancedName: 'Búsqueda de Consenso', summary: 'Amplifica confianza, sintonía lingüística y calidez hacia el acuerdo.' },
      information_gathering: { simpleName: 'Recopilar Datos', advancedName: 'Recopilación de Información', summary: 'Prioriza franqueza, esfuerzo en la respuesta y calma para obtener hechos.' },
      deescalation_guard: { simpleName: 'Calmar Tensión Primero', advancedName: 'Protección Antiescalada', summary: 'Detecta subida de tensión y anomalías para priorizar calma temprana.' },
      latency_space: { simpleName: 'Respetar Respuestas Lentas', advancedName: 'Política de Espacio y Ritmo', summary: 'Pondera demoras y mensajes cortos para evitar presionar de más.' },
      clarity_sync: { simpleName: 'Claridad y Sintonía', advancedName: 'Sincronía y Claridad', summary: 'Prioriza coincidencia de estilo y franqueza para alinear rápido.' },
    },
    variables: {
      markov_utility: { simpleLabel: 'Resultado Base', advancedLabel: 'Utilidad Markov Q₀', simpleDesc: 'Predice qué respuesta funciona mejor según turnos previos.', advancedDesc: 'Recompensa esperada Σ P(s′ | s, a)·R(s′) del modelo de Markov.' },
      valence: { simpleLabel: 'Positividad', advancedLabel: 'Valencia Corto Plazo', simpleDesc: 'Qué tan cálido o frustrado suena últimamente.', advancedDesc: 'Polaridad emocional EMA; valores negativos impulsan calma y validación.' },
      arousal: { simpleLabel: 'Urgencia y Ritmo', advancedLabel: 'Activación Corto Plazo', simpleDesc: 'Qué tan intenso, apresurado o apagado suena.', advancedDesc: 'Intensidad por exclamaciones, mayúsculas, urgencia y ráfagas.' },
      engagement: { simpleLabel: 'Esfuerzo', advancedLabel: 'Nivel de Implicación', simpleDesc: 'Cuánto detalle y energía dedica a responder.', advancedDesc: 'Asimetría de esfuerzo, reciprocidad de preguntas y rapidez.' },
      directness: { simpleLabel: 'Franqueza', advancedLabel: 'Franqueza', simpleDesc: 'Si va al grano o responde con cautela e indirectas.', advancedDesc: 'Claridad e imperativos menos frecuencia de rodeos.' },
      trust: { simpleLabel: 'Calidez y Sintonía', advancedLabel: 'Confianza y Rapport', simpleDesc: 'Qué tan cómodo, abierto y conectado suena contigo.', advancedDesc: 'Combina sintonía lingüística LSM, apertura y valencia.' },
      lsm_score: { simpleLabel: 'Coincidencia de Estilo', advancedLabel: 'Sincronía LSM', simpleDesc: 'Qué tanto coincide su ritmo de palabras con el tuyo.', advancedDesc: 'Sincronía LIWC de 9 categorías entre ambos hablantes.' },
      latency_z: { simpleLabel: 'Demora al Responder', advancedLabel: 'Z-Score de Latencia', simpleDesc: 'Cuánto más lento o rápido responde frente a lo habitual.', advancedDesc: 'Z-score logarítmico de latencia; positivo indica demora.' },
      drift_valence: { simpleLabel: 'Tendencia de Ánimo', advancedLabel: 'Pendiente de Valencia', simpleDesc: 'Si su ánimo está mejorando o enfriándose.', advancedDesc: 'Pendiente de mínimos cuadrados de valencia en ventana W.' },
      drift_arousal: { simpleLabel: 'Tendencia de Tensión', advancedLabel: 'Pendiente de Activación', simpleDesc: 'Si la tensión o urgencia está subiendo.', advancedDesc: 'Tasa de cambio de urgencia en turnos recientes.' },
      anomaly_norm: { simpleLabel: 'Cambio Inusual', advancedLabel: 'Norma de Anomalía', simpleDesc: 'Qué tan distinto actúa respecto a su forma habitual.', advancedDesc: 'Distancia euclidiana entre estado corto y línea base.' },
      token_asymmetry: { simpleLabel: 'Cambio de Longitud', advancedLabel: 'Ratio de Tokens', simpleDesc: 'Si sus mensajes son mucho más cortos o largos.', advancedDesc: 'Proporción normalizada de longitud respecto a su media.' },
    },
    ui: {
      choosePresetSimple: 'Elige una estrategia de comportamiento',
      choosePresetAdvanced: 'Selecciona una plantilla de política',
      termsSuffix: 'términos',
      termSingular: 'término',
      dragHintSimple: 'Arrastra cualquier señal a tu regla o pulsa + Añadir.',
      dragHintAdvanced: 'Arrastra una variable al lienzo o pulsa + Añadir.',
      addBtn: 'Añadir',
      simulatedShort: 'Simulado:',
      currentShort: 'Actual:',
      rangeLabel: 'Rango',
      dropHintSimple: 'Suelta una señal aquí para construir tu regla',
      dropHintAdvanced: 'Ecuación vacía — suelta una variable para definir Score(s, a)',
      dropSubSimple: 'O elige una plantilla de la Biblioteca arriba.',
      dropSubAdvanced: 'Si está vacía, usa la utilidad base Q₀(s, a).',
      dropFirst: 'Soltar al inicio',
      dropHere: 'Soltar aquí',
      multiplierSimple: 'Fuerza del Multiplicador',
      weightAdvanced: 'Coeficiente w',
      scopeSimple: 'Aplica a Respuesta',
      scopeAdvanced: 'Alcance de Estrategia',
      autoSimple: 'Autoajustar mejor estilo',
      autoAdvanced: 'Autoafinidad en 6 estrategias',
      inputSimSimple: 'Entrada simulada:',
      inputSimAdvanced: 'Valor simulado:',
      inputNowSimple: 'Señal actual:',
      inputNowAdvanced: 'Valor entrada:',
      contribSimple: 'Efecto en ganadora:',
      contribAdvanced: 'Contribución (ganadora):',
      defaultPick: 'Opción Base',
      baseMarkov: 'Markov Base',
      sandboxPick: 'Opción Sandbox',
      sandboxWinner: 'Ganadora Sandbox',
      statusLabel: 'Estado',
      policyDelta: 'Delta de Política',
      flippedMove: 'Cambió táctica',
      overridesBase: 'Anula base',
      sameMove: 'Misma táctica',
      matchesBase: 'Igual a base',
      simRankingsSimple: 'Ranking Simulado',
      simRankingsAdvanced: 'Utilidad Simulada (6 Estrategias)',
      simActiveSimple: 'Simulación activa',
      simActiveAdvanced: 'Simulando S_t',
      liveSummary: 'Activo en Resumen',
      liveApp: 'Activo en toda la app',
      previewSimple: 'Vista previa',
      previewAdvanced: 'Solo vista previa',
      simDescSimple: 'Prueba cómo reaccionan tu regla y el mapa ante estados y demoras hipotéticos.',
      simDescAdvanced: 'Anula el arquetipo y dimensiones S_t para probar la política y transición de Markov.',
      rolloutSimple: 'Ánimo proyectado en 4 turnos',
      rolloutAdvanced: 'Proyección Markov 4 pasos P_π^k',
      turnPrefix: 'Turno +',
      warmLabel: 'Cálido',
      volatileLabel: 'Tenso',
      exportedNotice: 'Reglas de fórmula y modelo Markov de 5 estados exportados a JSON.',
      importReadError: 'No se pudo leer el archivo JSON seleccionado.',
      categories: { allSimple: 'Todas', allAdvanced: 'Todas', policySimple: 'Resultado', policyAdvanced: 'Política', stateSimple: 'Ánimo', stateAdvanced: 'Estado 5D', dynamicsSimple: 'Tendencias', dynamicsAdvanced: 'Dinámica', timingSimple: 'Ritmo', timingAdvanced: 'Ritmo y LSM' },
    },
    graph: {
      modeSandboxSimple: 'Regla Activa',
      modeSandboxAdvanced: 'Sandbox π(s)',
      modeTopSimple: 'Solo Mejor Respuesta',
      modeTopAdvanced: 'Mejor Acción a*',
      modeEmpiricalSimple: 'Hilo Pasado',
      modeEmpiricalAdvanced: 'Empírico',
      nodeShareSimple: '% Nodo = Tiempo esperado en estado',
      nodeShareAdvanced: '% Nodo = Distribución estacionaria μ(s)',
      focusSimple: 'Foco:',
      focusAdvanced: 'Foco:',
      minChanceSimple: 'Prob. mín:',
      thresholdAdvanced: 'Umbral:',
      transitionsShown: 'transiciones visibles',
      nowTag: 'AHORA',
      currentTag: 'ACTUAL',
    },
    extras: {
      formulaLab: { copyJson: 'Copiar JSON', copiedJson: 'JSON Copiado', latestSummarySimple: 'Resumen del Último Mensaje', liveObsAdvanced: 'Observación Viva O', detectedVibeSimple: 'Tono Detectado', resultingArchetypeAdvanced: 'Arquetipo Resultante', bestMoveSimple: 'Mejor Respuesta', optimalPolicyAdvanced: 'Política Óptima', sec1Simple: '01. Sensibilidad de Tono y Claridad', sec1Advanced: '01. Fórmulas de Valencia y Franqueza', sec2Simple: '02. Sensibilidad de Urgencia', sec2Advanced: '02. Fórmula de Activación (a_t)', sec3Simple: '03. Esfuerzo y Calidez', sec3Advanced: '03. Fórmulas de Implicación y Confianza', sec4Simple: '04. Velocidad de Memoria y Metas', sec4Advanced: '04. Decaimiento Dual-EMA y Vector R(s′)' },
      transitions: { fromToSimple: 'Ánimo Actual \\ Siguiente', fromToAdvanced: 'De s_t \\ A s_(t+1)', observedSoFar: 'Observado', empiricalOnly: 'Solo Empírico', unconditionedTitle: 'Transiciones Empíricas', ledgerSimple: 'Historial Mensaje a Mensaje', ledgerAdvanced: 'Registro de Estados por Mensaje', colTurn: 'Turno', colStep: 'Paso', colMessage: 'Mensaje', colWait: 'Espera (m)', colDelay: 'Demora', colSync: 'Sintonía', colTone: 'Tono', colEnergy: 'Energía', colEffort: 'Esfuerzo', colTrust: 'Confianza', colMood: 'Ánimo', colArchetype: 'Arquetipo', simpleOutcomeHint: 'Los porcentajes más altos muestran hacia qué ánimo es más probable que avance tras este estilo.' },
      api: { downloadSimple: 'Descargar Paquete Local (.zip)', downloadAdvanced: 'Descargar Repo Python (.zip)', quickAdvice: 'Consejo Rápido', fullReport: 'Informe Completo', hostedApi: 'API Alojada', localPython: 'Python Local', copyCode: 'Copiar Código', copied: 'Copiado', runLocally: 'Ejecutar Localmente' },
      importExtra: { subtitleSimple: 'Pega o sube un chat de WhatsApp .txt o JSON para obtener consejos.', subtitleAdvanced: 'Analiza exportaciones WhatsApp .txt o JSON con aislamiento estricto de contexto', detected: 'Detectados:', contextSimple: 'Tipo de Conversación', contextAdvanced: 'Etiqueta de Contexto', pasteSimple: 'Pegar Texto del Chat', pasteAdvanced: 'Contenido Bruto del Chat', submitSimple: 'Analizar Chat', submitAdvanced: 'Analizar Flujo' },
      charts: { radarTitle: 'Geometría del Vector 5D', driftTitle: 'Trayectoria EMA y Dinámica de Deriva', lsmTitle: 'Sincronía Lingüística LIWC (9 Categorías)', compositeLsm: 'LSM Compuesto' },
    },
  }),
  fr: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: 'Équilibré', advancedName: 'Markov + État Équilibré', summary: 'Combine résultats attendus, urgence et sensibilité aux délais.' },
      aggressive_negotiation: { simpleName: 'Négociation Ferme', advancedName: 'Négociation Offensive', summary: 'Maximise la clarté directe et le levier tout en pénalisant les hésitations.' },
      consensus_seeking: { simpleName: 'Recherche de Consensus', advancedName: 'Consensus & Alignement', summary: 'Amplifie la confiance, le style partagé et la chaleur vers un accord.' },
      information_gathering: { simpleName: 'Collecte d’Infos', advancedName: 'Collecte d’Information', summary: 'Privilégie la clarté, l’effort de réponse et le calme pour obtenir des faits.' },
      deescalation_guard: { simpleName: 'Apaiser la Tension', advancedName: 'Garde Désescalade', summary: 'Détecte la montée de tension et les anomalies pour calmer tôt.' },
      latency_space: { simpleName: 'Respecter les Délais', advancedName: 'Politique Espace & Rythme', summary: 'Pondère les délais et messages courts pour éviter toute pression.' },
      clarity_sync: { simpleName: 'Clarté & Synchronie', advancedName: 'Synchronie & Clarté', summary: 'Priorise l’accord stylistique et la franchise.' },
    },
    variables: {
      markov_utility: { simpleLabel: 'Score de Résultat', advancedLabel: 'Utilité Markov Q₀', simpleDesc: 'Prédit l’efficacité d’une réponse selon les tours passés.', advancedDesc: 'Récompense attendue Σ P(s′ | s, a)·R(s′) du modèle Markov.' },
      valence: { simpleLabel: 'Positivité', advancedLabel: 'Valence Court Terme', simpleDesc: 'Chaleur ou frustration perçue dans leurs messages.', advancedDesc: 'Polarité émotionnelle EMA ; valeurs négatives favorisent l’apaisement.' },
      arousal: { simpleLabel: 'Urgence & Rythme', advancedLabel: 'Activation Court Terme', simpleDesc: 'Intensité, précipitation ou baisse d’énergie.', advancedDesc: 'Intensité via exclamations, majuscules, urgence et rafales.' },
      engagement: { simpleLabel: 'Effort de Réponse', advancedLabel: 'Niveau d’Engagement', simpleDesc: 'Détail et énergie investis dans les réponses.', advancedDesc: 'Asymétrie d’effort, réciprocité des questions et vitesse.' },
      directness: { simpleLabel: 'Franchise', advancedLabel: 'Franchise', simpleDesc: 'Propos directs ou prudents et indirects.', advancedDesc: 'Clarté et impératifs moins la fréquence d’atténuation.' },
      trust: { simpleLabel: 'Chaleur & Accord', advancedLabel: 'Confiance & Rapport', simpleDesc: 'Aisance, ouverture et connexion perçues.', advancedDesc: 'Combine LSM, ouverture personnelle et valence.' },
      lsm_score: { simpleLabel: 'Accord de Style', advancedLabel: 'Synchronie LSM', simpleDesc: 'Proximité entre leur rythme de langage et le vôtre.', advancedDesc: 'Synchronie LIWC en 9 catégories entre locuteurs.' },
      latency_z: { simpleLabel: 'Lenteur de Réponse', advancedLabel: 'Score-Z de Latence', simpleDesc: 'Réponse plus lente ou rapide que d’habitude.', advancedDesc: 'Score-Z logarithmique de latence.' },
      drift_valence: { simpleLabel: 'Tendance d’Humeur', advancedLabel: 'Pente de Valence', simpleDesc: 'Si leur humeur se réchauffe ou se refroidit.', advancedDesc: 'Pente des moindres carrés sur la fenêtre W.' },
      drift_arousal: { simpleLabel: 'Tendance de Tension', advancedLabel: 'Pente d’Activation', simpleDesc: 'Si la tension monte sur les derniers tours.', advancedDesc: 'Variation de l’urgence sur les tours récents.' },
      anomaly_norm: { simpleLabel: 'Écart Inhabituel', advancedLabel: 'Norme d’Anomalie', simpleDesc: 'Écart par rapport à leur comportement habituel.', advancedDesc: 'Distance euclidienne entre état court et référence.' },
      token_asymmetry: { simpleLabel: 'Longueur des Messages', advancedLabel: 'Ratio de Tokens', simpleDesc: 'Si leurs réponses sont plus courtes ou longues.', advancedDesc: 'Ratio normalisé de longueur de message.' },
    },
    ui: {
      choosePresetSimple: 'Choisir une stratégie préconfigurée',
      choosePresetAdvanced: 'Sélectionner un modèle de politique',
      termsSuffix: 'termes',
      termSingular: 'terme',
      dragHintSimple: 'Glissez un signal dans votre règle ou cliquez sur + Ajouter.',
      dragHintAdvanced: 'Glissez une variable ou cliquez sur + Ajouter.',
      addBtn: 'Ajouter',
      simulatedShort: 'Simulé :',
      currentShort: 'Actuel :',
      rangeLabel: 'Plage',
      dropHintSimple: 'Déposez un bloc signal ici pour créer votre règle',
      dropHintAdvanced: 'Équation vide — déposez une variable pour bâtir Score(s, a)',
      dropFirst: 'Déposer en 1er',
      dropHere: 'Déposer ici',
      multiplierSimple: 'Force du Multiplicateur',
      weightAdvanced: 'Coefficient w',
      scopeSimple: 'S’applique à la Réponse',
      scopeAdvanced: 'Portée Stratégique',
      autoSimple: 'Auto-adapter le meilleur style',
      autoAdvanced: 'Auto-affinité sur 6 stratégies',
      defaultPick: 'Choix Base',
      baseMarkov: 'Markov Base',
      sandboxPick: 'Choix Sandbox',
      sandboxWinner: 'Gagnant Sandbox',
      statusLabel: 'Statut',
      policyDelta: 'Delta Politique',
      flippedMove: 'Modifié',
      overridesBase: 'Remplace base',
      sameMove: 'Identique',
      matchesBase: 'Conforme base',
      simRankingsSimple: 'Classement Simulé',
      simRankingsAdvanced: 'Utilité Simulée (6 Stratégies)',
      simActiveSimple: 'Simulation active',
      simActiveAdvanced: 'Simulation S_t',
      liveSummary: 'Actif sur Résumé',
      liveApp: 'Actif partout',
      previewSimple: 'Aperçu',
      previewAdvanced: 'Aperçu seul',
      rolloutSimple: 'Humeur projetée sur 4 tours',
      rolloutAdvanced: 'Projection Markov 4 pas P_π^k',
      turnPrefix: 'Tour +',
      warmLabel: 'Chaleureux',
      volatileLabel: 'Tendu',
      exportedNotice: 'Règles et modèle Markov 5 états exportés en JSON.',
      importReadError: 'Impossible de lire le fichier JSON.',
      categories: { allSimple: 'Tous', allAdvanced: 'Tous', policySimple: 'Résultat', policyAdvanced: 'Politique', stateSimple: 'Humeur', stateAdvanced: 'État 5D', dynamicsSimple: 'Tendances', dynamicsAdvanced: 'Dynamique', timingSimple: 'Rythme', timingAdvanced: 'Rythme & LSM' },
    },
    graph: {
      modeSandboxSimple: 'Règle Active',
      modeSandboxAdvanced: 'Sandbox π(s)',
      modeTopSimple: 'Meilleure Réponse',
      modeTopAdvanced: 'Action a*',
      modeEmpiricalSimple: 'Historique',
      modeEmpiricalAdvanced: 'Empirique',
      nodeShareSimple: '% Nœud = Temps estimé dans cet état',
      nodeShareAdvanced: '% Nœud = Part stationnaire μ(s)',
      focusSimple: 'Focus :',
      focusAdvanced: 'Focus :',
      minChanceSimple: 'Seuil min :',
      thresholdAdvanced: 'Seuil :',
      transitionsShown: 'transitions affichées',
      nowTag: 'ACTUEL',
      currentTag: 'COURANT',
    },
    extras: {
      formulaLab: { copyJson: 'Copier JSON', copiedJson: 'JSON Copié', latestSummarySimple: 'Résumé du Dernier Message', liveObsAdvanced: 'Observation O', detectedVibeSimple: 'Ambiance Détectée', resultingArchetypeAdvanced: 'Archétype Résultant', bestMoveSimple: 'Meilleure Réponse', optimalPolicyAdvanced: 'Politique Optimale', sec1Simple: '01. Sensibilité Ton & Clarté', sec1Advanced: '01. Formules Valence & Franchise', sec2Simple: '02. Sensibilité Urgence', sec2Advanced: '02. Formule d’Activation (a_t)', sec3Simple: '03. Effort & Chaleur', sec3Advanced: '03. Engagement & Confiance', sec4Simple: '04. Vitesse Mémoire & Priorités', sec4Advanced: '04. Décroissance EMA & Vecteur R(s′)' },
      transitions: { fromToSimple: 'Humeur Actuelle \\ Suivante', fromToAdvanced: 'De s_t \\ Vers s_(t+1)', observedSoFar: 'Observé', empiricalOnly: 'Empirique', ledgerSimple: 'Historique Message par Message', ledgerAdvanced: 'Journal d’État par Message', colTurn: 'Tour', colStep: 'Étape', colMessage: 'Message', colWait: 'Délai (m)', colDelay: 'Délai', colSync: 'Accord', colTone: 'Ton', colEnergy: 'Énergie', colEffort: 'Effort', colTrust: 'Confiance', colMood: 'Humeur', colArchetype: 'Archétype' },
      api: { downloadSimple: 'Télécharger Pack Local (.zip)', downloadAdvanced: 'Télécharger Dépôt Python (.zip)', quickAdvice: 'Conseil Rapide', fullReport: 'Rapport Complet', hostedApi: 'API Hébergée', localPython: 'Python Local', copyCode: 'Copier Code', copied: 'Copié', runLocally: 'Exécuter en Local' },
      importExtra: { subtitleSimple: 'Collez ou importez un fichier WhatsApp .txt ou JSON.', subtitleAdvanced: 'Analyser des exports WhatsApp .txt ou JSON avec isolation stricte', detected: 'Détectés :', contextSimple: 'Type d’Échange', contextAdvanced: 'Contexte Strict', pasteSimple: 'Coller le Texte', pasteAdvanced: 'Contenu Brut du Chat', submitSimple: 'Analyser', submitAdvanced: 'Analyser le Flux' },
      charts: { radarTitle: 'Géométrie du Vecteur 5D', driftTitle: 'Trajectoire EMA & Dynamique de Dérive', lsmTitle: 'Synchronie Linguistique LIWC (9 Catégories)', compositeLsm: 'LSM Composite' },
    },
  }),
  de: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: 'Ausgewogen', advancedName: 'Ausgewogenes Markov + Zustand', summary: 'Verbindet Erwartungswert mit Dringlichkeit und Antwortverzögerung.' },
      aggressive_negotiation: { simpleName: 'Klare Verhandlung', advancedName: 'Durchsetzungsstarke Verhandlung', summary: 'Maximiert direkte Klärung und Hebelwirkung bei Abzug für Zögern.' },
      consensus_seeking: { simpleName: 'Konsens Suchen', advancedName: 'Konsensorientiert', summary: 'Stärkt Vertrauen, Sprachabgleich und Wärme für gemeinsame Lösungen.' },
      information_gathering: { simpleName: 'Fakten Sammeln', advancedName: 'Informationsgewinnung', summary: 'Priorisiert Klarheit, Engagement und ruhiges Tempo für offene Antworten.' },
      deescalation_guard: { simpleName: 'Spannung Beruhigen', advancedName: 'Deeskalations-Schutz', summary: 'Erkennt steigende Erregung und Anomalien frühzeitig.' },
      latency_space: { simpleName: 'Langsame Antworten Achten', advancedName: 'Bandbreiten- & Raum-Regel', summary: 'Gewichtet Verzögerungen und kürzere Texte, um Druck zu vermeiden.' },
      clarity_sync: { simpleName: 'Klar & Abgestimmt', advancedName: 'Klarheit & Synchronie', summary: 'Fokussiert Sprachsynchronie und Direktheit.' },
    },
    variables: {
      markov_utility: { simpleLabel: 'Basis-Ergebniswert', advancedLabel: 'Markov-Erwartungsnutzen Q₀', simpleDesc: 'Schätzt, wie gut jede Antwort anhand früherer Züge wirkt.', advancedDesc: 'Erwartete Übergangsbelohnung Σ P(s′ | s, a)·R(s′).' },
      valence: { simpleLabel: 'Positivität', advancedLabel: 'Kurzzeit-Valenz', simpleDesc: 'Wie warm oder frustriert die letzten Nachrichten klingen.', advancedDesc: 'EMA-geglättete Polarität.' },
      arousal: { simpleLabel: 'Dringlichkeit & Tempo', advancedLabel: 'Kurzzeit-Erregung', simpleDesc: 'Wie intensiv, eilig oder energielos die Nachrichten wirken.', advancedDesc: 'Intensität aus Ausrufezeichen, Großschreibung und Tempo.' },
      engagement: { simpleLabel: 'Antwort-Einsatz', advancedLabel: 'Engagement-Niveau', simpleDesc: 'Wie viel Detail und Energie investiert wird.', advancedDesc: 'Textlänge, Gegenfragen und Antwortgeschwindigkeit.' },
      directness: { simpleLabel: 'Direktheit', advancedLabel: 'Direktheit', simpleDesc: 'Ob klar und direkt oder vorsichtig formuliert wird.', advancedDesc: 'Klarheit abzüglich Abschwächungen.' },
      trust: { simpleLabel: 'Wärme & Einklang', advancedLabel: 'Vertrauen & Rapport', simpleDesc: 'Wie offen, entspannt und verbunden der Ton wirkt.', advancedDesc: 'Verbindet LSM, Offenheit und Valenz.' },
      lsm_score: { simpleLabel: 'Sprachabgleich', advancedLabel: 'Stil-Synchronie (LSM)', simpleDesc: 'Wie stark ihr Sprachrhythmus zu deinem passt.', advancedDesc: '9-Kategorien LIWC-Funktionswort-Synchronie.' },
      latency_z: { simpleLabel: 'Antwort-Verzögerung', advancedLabel: 'Latenz-Z-Wert', simpleDesc: 'Wie viel langsamer oder schneller als üblich geantwortet wird.', advancedDesc: 'Normalisierter Log-Latenz Z-Wert.' },
      drift_valence: { simpleLabel: 'Stimmungs-Trend', advancedLabel: 'Valenz-Drift', simpleDesc: 'Ob die Stimmung zuletzt wärmer oder kühler wird.', advancedDesc: 'Steigung der Valenz im Fenster W.' },
      drift_arousal: { simpleLabel: 'Spannungs-Trend', advancedLabel: 'Erregungs-Drift', simpleDesc: 'Ob Druck oder Anspannung steigen.', advancedDesc: 'Änderungsrate der Dringlichkeit.' },
      anomaly_norm: { simpleLabel: 'Ungewöhnlicher Wandel', advancedLabel: 'Anomalie-Norm', simpleDesc: 'Wie stark das Verhalten vom üblichen Muster abweicht.', advancedDesc: 'Euklidischer Abstand zwischen Kurzzeit- und Basisvektor.' },
      token_asymmetry: { simpleLabel: 'Längen-Verschiebung', advancedLabel: 'Token-Verhältnis', simpleDesc: 'Ob Antworten deutlich kürzer oder länger als üblich sind.', advancedDesc: 'Normalisiertes Längenverhältnis zum Verlauf.' },
    },
    ui: {
      choosePresetSimple: 'Vorgefertigte Strategie wählen',
      choosePresetAdvanced: 'Vorkonfigurierte Policy-Vorlage wählen',
      termsSuffix: 'Terme',
      termSingular: 'Term',
      dragHintSimple: 'Ziehe ein Signal in deine Regel oder klicke + Hinzufügen.',
      dragHintAdvanced: 'Ziehe eine Variable auf die Fläche oder klicke + Hinzufügen.',
      addBtn: 'Hinzufügen',
      simulatedShort: 'Simuliert:',
      currentShort: 'Aktuell:',
      rangeLabel: 'Bereich',
      dropHintSimple: 'Signalblock hier ablegen, um Regel zu starten',
      dropHintAdvanced: 'Gleichung leer — Variable ablegen für Score(s, a)',
      dropFirst: 'Als ersten Term ablegen',
      dropHere: 'Hier ablegen',
      multiplierSimple: 'Stärke',
      weightAdvanced: 'Gewicht w',
      scopeSimple: 'Gilt für Antwort',
      scopeAdvanced: 'Ziel-Strategie',
      autoSimple: 'Automatisch besten Stil wählen',
      autoAdvanced: 'Auto-Affinität über alle 6 Strategien',
      defaultPick: 'Standard-Wahl',
      baseMarkov: 'Basis-Markov',
      sandboxPick: 'Sandbox-Wahl',
      sandboxWinner: 'Sandbox-Sieger',
      statusLabel: 'Status',
      policyDelta: 'Policy-Delta',
      flippedMove: 'Geändert',
      overridesBase: 'Überschreibt Basis',
      sameMove: 'Gleicher Zug',
      matchesBase: 'Entspricht Basis',
      simRankingsSimple: 'Simulierte Rangliste',
      simRankingsAdvanced: 'Simulierter 6-Strategien-Nutzen',
      simActiveSimple: 'Simulation aktiv',
      simActiveAdvanced: 'Simuliere S_t',
      liveSummary: 'Aktiv in Übersicht',
      liveApp: 'Überall aktiv',
      previewSimple: 'Vorschau',
      previewAdvanced: 'Nur Vorschau',
      rolloutSimple: 'Stimmungsprognose (4 Züge)',
      rolloutAdvanced: '4-Schritt Markov-Rollout P_π^k',
      turnPrefix: 'Zug +',
      warmLabel: 'Warm',
      volatileLabel: 'Gespannt',
      exportedNotice: 'Formelregeln und 5-Zustands-Markov-Modell als JSON exportiert.',
      importReadError: 'Ausgewählte JSON-Datei konnte nicht gelesen werden.',
      categories: { allSimple: 'Alle', allAdvanced: 'Alle', policySimple: 'Ergebnis', policyAdvanced: 'Policy', stateSimple: 'Stimmung', stateAdvanced: '5D-Zustand', dynamicsSimple: 'Trends', dynamicsAdvanced: 'Dynamik', timingSimple: 'Timing', timingAdvanced: 'Timing & LSM' },
    },
    graph: {
      modeSandboxSimple: 'Aktive Regel',
      modeSandboxAdvanced: 'Sandbox π(s)',
      modeTopSimple: 'Nur Top-Antwort',
      modeTopAdvanced: 'Top-Aktion a*',
      modeEmpiricalSimple: 'Verlauf',
      modeEmpiricalAdvanced: 'Empirisch',
      nodeShareSimple: 'Knoten % = Erwarteter Zeitanteil',
      nodeShareAdvanced: 'Knoten % = Stationäre Verteilung μ(s)',
      focusSimple: 'Fokus:',
      focusAdvanced: 'Fokus:',
      minChanceSimple: 'Min. Chance:',
      thresholdAdvanced: 'Schwelle:',
      transitionsShown: 'Übergänge sichtbar',
      nowTag: 'JETZT',
      currentTag: 'AKTUELL',
    },
    extras: {
      formulaLab: { copyJson: 'JSON kopieren', copiedJson: 'JSON kopiert', latestSummarySimple: 'Letzte Nachricht', liveObsAdvanced: 'Live-Beobachtung O', detectedVibeSimple: 'Erkannte Stimmung', resultingArchetypeAdvanced: 'Resultierender Archetyp', bestMoveSimple: 'Beste Antwort', optimalPolicyAdvanced: 'Optimale Policy', sec1Simple: '01. Ton & Klarheit', sec1Advanced: '01. Valenz- & Direktheits-Formeln', sec2Simple: '02. Dringlichkeit & Intensität', sec2Advanced: '02. Erregungs-Formel (a_t)', sec3Simple: '03. Einsatz & Wärme', sec3Advanced: '03. Engagement- & Vertrauensformeln', sec4Simple: '04. Speichertempo & Prioritäten', sec4Advanced: '04. Dual-EMA & Belohnungsvektor R(s′)' },
      transitions: { fromToSimple: 'Aktuell \\ Nächste Stimmung', fromToAdvanced: 'Von s_t \\ Nach s_(t+1)', observedSoFar: 'Beobachtet', empiricalOnly: 'Nur Empirisch', ledgerSimple: 'Nachrichtenverlauf', ledgerAdvanced: 'Zustandsprotokoll je Nachricht', colTurn: 'Zug', colStep: 'Schritt', colMessage: 'Nachricht', colWait: 'Wartezeit', colDelay: 'Verzög.', colSync: 'Sync', colTone: 'Ton', colEnergy: 'Energie', colEffort: 'Einsatz', colTrust: 'Vertrauen', colMood: 'Stimmung', colArchetype: 'Archetyp' },
      api: { downloadSimple: 'Lokales Paket laden (.zip)', downloadAdvanced: 'Python-Repo laden (.zip)', quickAdvice: 'Kurzer Rat', fullReport: 'Vollbericht', hostedApi: 'Gehostete API', localPython: 'Lokales Python', copyCode: 'Code kopieren', copied: 'Kopiert', runLocally: 'Lokal ausführen' },
      importExtra: { subtitleSimple: 'WhatsApp .txt oder JSON einfügen bzw. hochladen.', subtitleAdvanced: 'WhatsApp .txt oder JSON mit strikter Kontexttrennung parsen', detected: 'Erkannt:', contextSimple: 'Gesprächstyp', contextAdvanced: 'Kontext-Tag', pasteSimple: 'Chat-Text einfügen', pasteAdvanced: 'Roher Chat-Export', submitSimple: 'Chat analysieren', submitAdvanced: 'Stream analysieren' },
      charts: { radarTitle: '5D-Zustandsgeometrie', driftTitle: 'EMA-Verlauf & Drift-Dynamik', lsmTitle: '9-Kategorien LIWC Sprachsynchronie', compositeLsm: 'Gesamt-LSM' },
    },
  }),
  pt: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: 'Equilibrado', advancedName: 'Markov + Estado Equilibrado', summary: 'Equilibra resultado esperado com urgência e atraso de resposta.' },
      aggressive_negotiation: { simpleName: 'Negociação Firme', advancedName: 'Negociação Assertiva', summary: 'Maximiza clareza direta e firmeza, penalizando concessões e demoras.' },
      consensus_seeking: { simpleName: 'Buscar Consenso', advancedName: 'Busca de Consenso', summary: 'Amplifica confiança, sintonia linguística e acolhimento.' },
      information_gathering: { simpleName: 'Coletar Informações', advancedName: 'Coleta de Informações', summary: 'Prioriza clareza, engajamento e calma para obter fatos objetivos.' },
      deescalation_guard: { simpleName: 'Acalmar Tensão', advancedName: 'Guarda Antiescalada', summary: 'Reage rápido a aumento de tensão e mudanças bruscas.' },
      latency_space: { simpleName: 'Respeitar Respostas Lentas', advancedName: 'Política de Espaço e Ritmo', summary: 'Considera atrasos e respostas curtas para evitar pressão excessiva.' },
      clarity_sync: { simpleName: 'Clareza e Sintonia', advancedName: 'Sincronia e Clareza', summary: 'Prioriza alinhamento de linguagem e objetividade.' },
    },
    variables: {
      markov_utility: { simpleLabel: 'Pontuação Base', advancedLabel: 'Utilidade Markov Q₀', simpleDesc: 'Prevê qual resposta funciona melhor pelo histórico.', advancedDesc: 'Recompensa esperada Σ P(s′ | s, a)·R(s′).' },
      valence: { simpleLabel: 'Positividade', advancedLabel: 'Valência Curto Prazo', simpleDesc: 'Quão calorosas ou tensas soam as mensagens.', advancedDesc: 'Polaridade emocional EMA.' },
      arousal: { simpleLabel: 'Urgência e Ritmo', advancedLabel: 'Ativação Curto Prazo', simpleDesc: 'Intensidade, pressa ou baixa energia.', advancedDesc: 'Intensidade por exclamações, maiúsculas e rajadas.' },
      engagement: { simpleLabel: 'Esforço', advancedLabel: 'Engajamento', simpleDesc: 'Quanto detalhe e energia colocam na resposta.', advancedDesc: 'Assimetria de tamanho, perguntas e rapidez.' },
      directness: { simpleLabel: 'Objetividade', advancedLabel: 'Objetividade', simpleDesc: 'Se estão diretos ou cautelosos e evasivos.', advancedDesc: 'Clareza e imperativos menos hesitações.' },
      trust: { simpleLabel: 'Calor e Sintonia', advancedLabel: 'Confiança e Rapport', simpleDesc: 'Conforto, abertura e conexão com você.', advancedDesc: 'Combina LSM, abertura pessoal e valência.' },
      lsm_score: { simpleLabel: 'Sintonia de Estilo', advancedLabel: 'Sincronia LSM', simpleDesc: 'Proximidade do ritmo de palavras com o seu.', advancedDesc: 'Sincronia LIWC de 9 categorias.' },
      latency_z: { simpleLabel: 'Demora na Resposta', advancedLabel: 'Z-Score de Latência', simpleDesc: 'Quão mais lenta ou rápida está a resposta.', advancedDesc: 'Z-score logarítmico de latência.' },
      drift_valence: { simpleLabel: 'Tendência de Humor', advancedLabel: 'Inclinação de Valência', simpleDesc: 'Se o humor está aquecendo ou esfriando.', advancedDesc: 'Tendência da valência na janela W.' },
      drift_arousal: { simpleLabel: 'Tendência de Tensão', advancedLabel: 'Inclinação de Ativação', simpleDesc: 'Se a urgência ou tensão está subindo.', advancedDesc: 'Taxa de variação da urgência.' },
      anomaly_norm: { simpleLabel: 'Mudança Incomum', advancedLabel: 'Norma de Anomalia', simpleDesc: 'Diferença em relação ao padrão habitual.', advancedDesc: 'Distância euclidiana entre estado curto e linha base.' },
      token_asymmetry: { simpleLabel: 'Mudança de Tamanho', advancedLabel: 'Razão de Tokens', simpleDesc: 'Se as respostas estão bem mais curtas ou longas.', advancedDesc: 'Proporção normalizada de tamanho da mensagem.' },
    },
    ui: {
      choosePresetSimple: 'Escolha uma estratégia pronta',
      choosePresetAdvanced: 'Selecione um modelo de política',
      termsSuffix: 'termos',
      termSingular: 'termo',
      dragHintSimple: 'Arraste um sinal para sua regra ou clique + Adicionar.',
      dragHintAdvanced: 'Arraste uma variável ou clique + Adicionar.',
      addBtn: 'Adicionar',
      simulatedShort: 'Simulado:',
      currentShort: 'Atual:',
      dropHintSimple: 'Solte um bloco de sinal aqui para criar sua regra',
      dropHintAdvanced: 'Equação vazia — solte uma variável para Score(s, a)',
      dropFirst: 'Soltar no início',
      dropHere: 'Soltar aqui',
      multiplierSimple: 'Força',
      weightAdvanced: 'Coeficiente w',
      scopeSimple: 'Aplica-se à Resposta',
      scopeAdvanced: 'Escopo da Estratégia',
      autoSimple: 'Autoajustar melhor estilo',
      autoAdvanced: 'Autoafinidade nas 6 estratégias',
      defaultPick: 'Escolha Padrão',
      baseMarkov: 'Markov Base',
      sandboxPick: 'Escolha Sandbox',
      sandboxWinner: 'Vencedor Sandbox',
      statusLabel: 'Status',
      policyDelta: 'Delta de Política',
      flippedMove: 'Alterou tática',
      overridesBase: 'Substitui base',
      sameMove: 'Mesma tática',
      matchesBase: 'Igual à base',
      simRankingsSimple: 'Ranking Simulado',
      simRankingsAdvanced: 'Utilidade Simulada (6 Estratégias)',
      simActiveSimple: 'Simulação ativa',
      simActiveAdvanced: 'Simulando S_t',
      liveSummary: 'Ativo no Resumo',
      liveApp: 'Ativo em todo app',
      previewSimple: 'Prévia',
      previewAdvanced: 'Apenas prévia',
      rolloutSimple: 'Humor projetado nos próximos 4 turnos',
      rolloutAdvanced: 'Projeção Markov 4 passos P_π^k',
      turnPrefix: 'Turno +',
      warmLabel: 'Caloroso',
      volatileLabel: 'Tenso',
      exportedNotice: 'Regras e modelo Markov exportados para JSON.',
      importReadError: 'Não foi possível ler o arquivo JSON.',
      categories: { allSimple: 'Todos', allAdvanced: 'Todos', policySimple: 'Resultado', policyAdvanced: 'Política', stateSimple: 'Humor', stateAdvanced: 'Estado 5D', dynamicsSimple: 'Tendências', dynamicsAdvanced: 'Dinâmica', timingSimple: 'Ritmo', timingAdvanced: 'Ritmo & LSM' },
    },
    graph: {
      modeSandboxSimple: 'Regra Ativa',
      modeSandboxAdvanced: 'Sandbox π(s)',
      modeTopSimple: 'Só Melhor Resposta',
      modeTopAdvanced: 'Melhor Ação a*',
      modeEmpiricalSimple: 'Histórico',
      modeEmpiricalAdvanced: 'Empírico',
      nodeShareSimple: '% Nó = Tempo previsto no humor',
      nodeShareAdvanced: '% Nó = Distribuição estacionária μ(s)',
      focusSimple: 'Foco:',
      focusAdvanced: 'Foco:',
      minChanceSimple: 'Chance mín:',
      thresholdAdvanced: 'Limiar:',
      transitionsShown: 'transições visíveis',
      nowTag: 'AGORA',
      currentTag: 'ATUAL',
    },
    extras: {
      formulaLab: { copyJson: 'Copiar JSON', copiedJson: 'JSON Copiado', latestSummarySimple: 'Resumo da Última Mensagem', liveObsAdvanced: 'Observação O', detectedVibeSimple: 'Clima Detectado', resultingArchetypeAdvanced: 'Arquétipo Resultante', bestMoveSimple: 'Melhor Resposta', optimalPolicyAdvanced: 'Política Ótima' },
      transitions: { fromToSimple: 'Humor Atual \\ Próximo', fromToAdvanced: 'De s_t \\ Para s_(t+1)', observedSoFar: 'Observado', empiricalOnly: 'Só Empírico', ledgerSimple: 'Histórico Turno a Turno', ledgerAdvanced: 'Registro de Estado por Mensagem', colTurn: 'Turno', colStep: 'Passo', colMessage: 'Mensagem', colWait: 'Espera (m)', colDelay: 'Atraso', colSync: 'Sintonia', colTone: 'Tom', colEnergy: 'Energia', colEffort: 'Esforço', colTrust: 'Confiança', colMood: 'Humor', colArchetype: 'Arquétipo' },
      api: { downloadSimple: 'Baixar Pacote Local (.zip)', downloadAdvanced: 'Baixar Repo Python (.zip)', quickAdvice: 'Conselho Rápido', fullReport: 'Relatório Completo', hostedApi: 'API Hospedada', localPython: 'Python Local', copyCode: 'Copiar Código', copied: 'Copiado', runLocally: 'Executar Localmente' },
      importExtra: { subtitleSimple: 'Cole ou envie um arquivo WhatsApp .txt ou JSON.', subtitleAdvanced: 'Analisar exportações WhatsApp .txt ou JSON com isolamento estrito', detected: 'Detectados:', contextSimple: 'Tipo de Conversa', contextAdvanced: 'Tag de Contexto', pasteSimple: 'Colar Texto do Chat', pasteAdvanced: 'Conteúdo Bruto', submitSimple: 'Analisar Chat', submitAdvanced: 'Analisar Fluxo' },
      charts: { radarTitle: 'Geometria do Vetor 5D', driftTitle: 'Trajetória EMA e Dinâmica', lsmTitle: 'Sincronia Linguística LIWC (9 Categorias)', compositeLsm: 'LSM Composto' },
    },
  }),
  it: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: 'Bilanciato', advancedName: 'Markov + Stato Bilanciato', summary: 'Bilancia il risultato atteso con sensibilità a urgenza e ritardi.' },
      aggressive_negotiation: { simpleName: 'Negoziazione Ferma', advancedName: 'Negoziazione Assertiva', summary: 'Massimizza chiarezza diretta e leva negoziale penalizzando esitazioni.' },
      consensus_seeking: { simpleName: 'Cerca Consenso', advancedName: 'Ricerca del Consenso', summary: 'Amplifica fiducia, sintonia stilistica e calore verso un accordo.' },
      information_gathering: { simpleName: 'Raccolta Fatti', advancedName: 'Raccolta Informazioni', summary: 'Priorità a chiarezza, impegno nella risposta e calma.' },
      deescalation_guard: { simpleName: 'Calma la Tensione', advancedName: 'Guardia Anti-Escalation', summary: 'Rileva subito tensione crescente e anomalie per calmare lo scambio.' },
      latency_space: { simpleName: 'Rispetta i Tempi', advancedName: 'Politica Spazio & Ritmo', summary: 'Pesa i ritardi e i messaggi brevi per evitare pressione.' },
      clarity_sync: { simpleName: 'Chiarezza e Sintonia', advancedName: 'Sincronia & Chiarezza', summary: 'Priorità ad allineamento linguistico e franchezza.' },
    },
    variables: {
      markov_utility: { simpleLabel: 'Punteggio Base', advancedLabel: 'Utilità Markov Q₀', simpleDesc: 'Prevede l’efficacia della risposta dai turni passati.', advancedDesc: 'Ricompensa attesa Σ P(s′ | s, a)·R(s′).' },
      valence: { simpleLabel: 'Positività', advancedLabel: 'Valenza Breve Termine', simpleDesc: 'Quanto suonano cordiali o tesi i messaggi.', advancedDesc: 'Polarità emotiva EMA.' },
      arousal: { simpleLabel: 'Urgenza e Ritmo', advancedLabel: 'Attivazione Breve Termine', simpleDesc: 'Intensità, fretta o bassa energia.', advancedDesc: 'Intensità da esclamazioni, maiuscole e raffiche.' },
      engagement: { simpleLabel: 'Impegno', advancedLabel: 'Livello di Coinvolgimento', simpleDesc: 'Quanto dettaglio ed energia dedicano.', advancedDesc: 'Lunghezza, reciprocità domande e velocità.' },
      directness: { simpleLabel: 'Chiarezza Diretta', advancedLabel: 'Franchezza', simpleDesc: 'Se parlano diretto o con cautela.', advancedDesc: 'Chiarezza meno formule esitanti.' },
      trust: { simpleLabel: 'Calore e Sintonia', advancedLabel: 'Fiducia e Rapport', simpleDesc: 'Quanto si mostrano aperti e in sintonia.', advancedDesc: 'Combina LSM, apertura e valenza.' },
      lsm_score: { simpleLabel: 'Sintonia Stile', advancedLabel: 'Sincronia LSM', simpleDesc: 'Quanto il loro ritmo verbale combacia col tuo.', advancedDesc: 'Sincronia LIWC a 9 categorie.' },
      latency_z: { simpleLabel: 'Ritardo Risposta', advancedLabel: 'Z-Score Latenza', simpleDesc: 'Quanto rispondono più lento o veloce del solito.', advancedDesc: 'Z-score logaritmico di latenza.' },
      drift_valence: { simpleLabel: 'Tendenza Umore', advancedLabel: 'Pendenza Valenza', simpleDesc: 'Se l’umore si sta scaldando o raffreddando.', advancedDesc: 'Tendenza nella finestra W.' },
      drift_arousal: { simpleLabel: 'Tendenza Tensione', advancedLabel: 'Pendenza Attivazione', simpleDesc: 'Se tensione o urgenza stanno salendo.', advancedDesc: 'Variazione dell’urgenza nei turni recenti.' },
      anomaly_norm: { simpleLabel: 'Cambio Insolito', advancedLabel: 'Norma Anomalia', simpleDesc: 'Quanto si discostano dal comportamento abituale.', advancedDesc: 'Distanza euclidea dalla linea base.' },
      token_asymmetry: { simpleLabel: 'Cambio Lunghezza', advancedLabel: 'Rapporto Token', simpleDesc: 'Se i messaggi sono più brevi o lunghi del solito.', advancedDesc: 'Rapporto normalizzato di lunghezza.' },
    },
    ui: {
      choosePresetSimple: 'Scegli una strategia pronta',
      choosePresetAdvanced: 'Seleziona un modello di policy',
      termsSuffix: 'termini',
      termSingular: 'termine',
      dragHintSimple: 'Trascina un segnale nella regola o clicca + Aggiungi.',
      dragHintAdvanced: 'Trascina una variabile o clicca + Aggiungi.',
      addBtn: 'Aggiungi',
      simulatedShort: 'Simulato:',
      currentShort: 'Attuale:',
      dropHintSimple: 'Rilascia qui un segnale per costruire la regola',
      dropHintAdvanced: 'Equazione vuota — rilascia una variabile per Score(s, a)',
      dropFirst: 'Rilascia per primo',
      dropHere: 'Rilascia qui',
      multiplierSimple: 'Forza',
      weightAdvanced: 'Coefficiente w',
      scopeSimple: 'Applica alla Risposta',
      scopeAdvanced: 'Ambito Strategia',
      autoSimple: 'Abbina automaticamente lo stile migliore',
      autoAdvanced: 'Auto-affinità su 6 strategie',
      defaultPick: 'Scelta Base',
      baseMarkov: 'Markov Base',
      sandboxPick: 'Scelta Sandbox',
      sandboxWinner: 'Vincitore Sandbox',
      statusLabel: 'Stato',
      policyDelta: 'Delta Policy',
      flippedMove: 'Cambiato',
      overridesBase: 'Sostituisce base',
      sameMove: 'Stessa mossa',
      matchesBase: 'Uguale a base',
      simRankingsSimple: 'Classifica Simulata',
      simRankingsAdvanced: 'Utilità Simulata (6 Strategie)',
      simActiveSimple: 'Simulazione attiva',
      simActiveAdvanced: 'Simulazione S_t',
      liveSummary: 'Attivo in Riepilogo',
      liveApp: 'Attivo ovunque',
      previewSimple: 'Anteprima',
      previewAdvanced: 'Solo anteprima',
      rolloutSimple: 'Umore previsto nei prossimi 4 turni',
      rolloutAdvanced: 'Rollout Markov 4 passi P_π^k',
      turnPrefix: 'Turno +',
      warmLabel: 'Cordiale',
      volatileLabel: 'Teso',
      exportedNotice: 'Regole e modello Markov esportati in JSON.',
      importReadError: 'Impossibile leggere il file JSON.',
      categories: { allSimple: 'Tutti', allAdvanced: 'Tutti', policySimple: 'Esito', policyAdvanced: 'Policy', stateSimple: 'Umore', stateAdvanced: 'Stato 5D', dynamicsSimple: 'Tendenze', dynamicsAdvanced: 'Dinamica', timingSimple: 'Ritmo', timingAdvanced: 'Ritmo & LSM' },
    },
    graph: {
      modeSandboxSimple: 'Regola Attiva',
      modeSandboxAdvanced: 'Sandbox π(s)',
      modeTopSimple: 'Solo Risposta Top',
      modeTopAdvanced: 'Azione Top a*',
      modeEmpiricalSimple: 'Storico',
      modeEmpiricalAdvanced: 'Empirico',
      nodeShareSimple: '% Nodo = Tempo atteso nello stato',
      nodeShareAdvanced: '% Nodo = Quota stazionaria μ(s)',
      focusSimple: 'Focus:',
      focusAdvanced: 'Focus:',
      minChanceSimple: 'Prob. min:',
      thresholdAdvanced: 'Soglia:',
      transitionsShown: 'transizioni mostrate',
      nowTag: 'ORA',
      currentTag: 'ATTUALE',
    },
    extras: {
      formulaLab: { copyJson: 'Copia JSON', copiedJson: 'JSON Copiato', latestSummarySimple: 'Sintesi Ultimo Messaggio', liveObsAdvanced: 'Osservazione O', detectedVibeSimple: 'Tono Rilevato', resultingArchetypeAdvanced: 'Archetipo Risultante', bestMoveSimple: 'Migliore Risposta', optimalPolicyAdvanced: 'Policy Ottimale' },
      transitions: { fromToSimple: 'Umore Attuale \\ Prossimo', fromToAdvanced: 'Da s_t \\ A s_(t+1)', observedSoFar: 'Osservato', empiricalOnly: 'Solo Empirico', ledgerSimple: 'Cronologia Messaggi', ledgerAdvanced: 'Registro Stati per Messaggio', colTurn: 'Turno', colStep: 'Passo', colMessage: 'Messaggio', colWait: 'Attesa (m)', colDelay: 'Ritardo', colSync: 'Sintonia', colTone: 'Tono', colEnergy: 'Energia', colEffort: 'Impegno', colTrust: 'Fiducia', colMood: 'Umore', colArchetype: 'Archetipo' },
      api: { downloadSimple: 'Scarica Pacchetto (.zip)', downloadAdvanced: 'Scarica Repo Python (.zip)', quickAdvice: 'Consiglio Rapido', fullReport: 'Report Completo', hostedApi: 'API Ospitata', localPython: 'Python Locale', copyCode: 'Copia Codice', copied: 'Copiato', runLocally: 'Esegui in Locale' },
      importExtra: { subtitleSimple: 'Incolla o carica un file WhatsApp .txt o JSON.', subtitleAdvanced: 'Analizza export WhatsApp .txt o JSON con isolamento contesto', detected: 'Rilevati:', contextSimple: 'Tipo di Chat', contextAdvanced: 'Contesto', pasteSimple: 'Incolla Testo', pasteAdvanced: 'Contenuto Grezzo', submitSimple: 'Analizza Chat', submitAdvanced: 'Analizza Flusso' },
      charts: { radarTitle: 'Geometria Vettore 5D', driftTitle: 'Traiettoria EMA & Deriva', lsmTitle: 'Sincronia Linguistica LIWC (9 Categorie)', compositeLsm: 'LSM Composito' },
    },
  }),
  ja: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: 'バランス標準', advancedName: '標準マルコフ＋状態', summary: '予測効果と緊急度・返信遅延のバランスを取ります。' },
      aggressive_negotiation: { simpleName: '明確な交渉', advancedName: '積極的交渉ポリシー', summary: '直接的な明確化を重視し、曖昧な譲歩や遅延を抑えます。' },
      consensus_seeking: { simpleName: '合意形成', advancedName: 'コンセンサス重視', summary: '信頼感・スタイル同調・温かさを強め、合意へ導きます。' },
      information_gathering: { simpleName: '情報収集', advancedName: '情報収集ポリシー', summary: '明確さとエンゲージメントを優先し、具体的な事実を引き出します。' },
      deescalation_guard: { simpleName: '緊張緩和優先', advancedName: 'エスカレーション抑制', summary: '緊張や変化を早期に検知し、落ち着かせる返信を優先します。' },
      latency_space: { simpleName: '相手のペース尊重', advancedName: '余裕・間隔ポリシー', summary: '返信の遅れや短文を考慮し、押しすぎを防ぎます。' },
      clarity_sync: { simpleName: '明確・同調重視', advancedName: '明瞭性＆同調同期', summary: '言葉の同調と率直さを優先します。' },
    },
    variables: {
      markov_utility: { simpleLabel: '基本効果スコア', advancedLabel: 'マルコフ期待効用 Q₀', simpleDesc: '過去のやり取りから各返信の効果を予測します。', advancedDesc: '行動条件付きマルコフモデルの期待報酬 Σ P(s′|s,a)·R(s′)。' },
      valence: { simpleLabel: 'ポジティブ度', advancedLabel: '短期感情価', simpleDesc: '最近のメッセージが温かいか不満げかを示します。', advancedDesc: 'EMA平滑化された感情極性。' },
      arousal: { simpleLabel: '緊急度・勢い', advancedLabel: '短期覚醒度', simpleDesc: '切迫感や勢い、または低エネルギー感を表します。', advancedDesc: '感嘆符・大文字・緊急語・連投による強度。' },
      engagement: { simpleLabel: '返信の熱量', advancedLabel: 'エンゲージメント', simpleDesc: '返信の丁寧さとエネルギー量を示します。', advancedDesc: '文量比・質問の返礼・返信速度の合成値。' },
      directness: { simpleLabel: '率直さ', advancedLabel: '直接性', simpleDesc: 'ストレートか慎重・遠回しかを示します。', advancedDesc: '明確表現から曖昧表現を引いた値。' },
      trust: { simpleLabel: '温かさ・同調', advancedLabel: '信頼・ラポール', simpleDesc: '相手との距離感の近さと安心感を示します。', advancedDesc: 'LSM・自己開示・感情価の統合指標。' },
      lsm_score: { simpleLabel: '言葉づかい一致', advancedLabel: 'スタイル同調 (LSM)', simpleDesc: '普段の言葉のリズムがどれだけ合っているか。', advancedDesc: '9カテゴリLIWC機能語同調度。' },
      latency_z: { simpleLabel: '返信の遅れ', advancedLabel: '遅延 Zスコア', simpleDesc: '普段と比べて返信が遅いか速いか。', advancedDesc: '対数返信間隔の標準化Zスコア。' },
      drift_valence: { simpleLabel: '気分の変化傾向', advancedLabel: '感情価ドリフト傾き', simpleDesc: '気分が上向きか冷めつつあるか。', advancedDesc: '窓幅Wにおける最小二乗傾き。' },
      drift_arousal: { simpleLabel: '緊張の変化傾向', advancedLabel: '覚醒度ドリフト傾き', simpleDesc: '緊張や焦りが高まっているか。', advancedDesc: '直近ターンの緊急度変化率。' },
      anomaly_norm: { simpleLabel: '普段との違い', advancedLabel: 'ベースライン異常ノルム', simpleDesc: 'いつもの様子とどれだけ違うか。', advancedDesc: '短期状態と長期ベースラインの距離。' },
      token_asymmetry: { simpleLabel: '文量の変化', advancedLabel: 'トークン量比', simpleDesc: '普段より極端に短いか長いか。', advancedDesc: '移動平均に対する正規化文量比。' },
    },
    ui: {
      choosePresetSimple: '既製の対話戦略を選ぶ',
      choosePresetAdvanced: 'ポリシーテンプレートを選択',
      termsSuffix: '項目',
      termSingular: '項目',
      dragHintSimple: 'シグナルをドラッグするか「+ 追加」を押してください。',
      dragHintAdvanced: '変数をキャンバスへドラッグまたは「+ 追加」。',
      addBtn: '追加',
      simulatedShort: '仮想:',
      currentShort: '現在:',
      rangeLabel: '範囲',
      dropHintSimple: 'ここにシグナルをドロップしてルールを作成',
      dropHintAdvanced: '式が空です — 変数をドロップして Score(s, a) を構築',
      dropFirst: '先頭にドロップ',
      dropHere: 'ここにドロップ',
      multiplierSimple: '重み強度',
      weightAdvanced: '係数 w',
      scopeSimple: '対象の返信タイプ',
      scopeAdvanced: '対象戦略スコープ',
      autoSimple: '最適な返信スタイルに自動適用',
      autoAdvanced: '全6戦略に自動親和性適用',
      defaultPick: '標準の選択',
      baseMarkov: '基本マルコフ',
      sandboxPick: 'カスタム選択',
      sandboxWinner: 'サンドボックス最良',
      statusLabel: '状態',
      policyDelta: 'ポリシー差分',
      flippedMove: '戦略変化あり',
      overridesBase: '標準を上書き',
      sameMove: '同じ選択',
      matchesBase: '標準と一致',
      simRankingsSimple: '仮想返信ランキング',
      simRankingsAdvanced: '仮想 6戦略効用',
      simActiveSimple: 'シミュレーション中',
      simActiveAdvanced: 'S_t シミュレーション中',
      liveSummary: 'サマリーに適用中',
      liveApp: '全体に適用中',
      previewSimple: 'プレビュー',
      previewAdvanced: 'プレビューのみ',
      rolloutSimple: '今後4ターンの気分予測',
      rolloutAdvanced: '4ステップ マルコフ展開 P_π^k',
      turnPrefix: 'ターン +',
      warmLabel: '良好',
      volatileLabel: '緊張',
      exportedNotice: '数式ルールと5状態マルコフモデルをJSONに出力しました。',
      importReadError: '選択したJSONファイルを読み込めませんでした。',
      categories: { allSimple: 'すべて', allAdvanced: 'すべて', policySimple: '結果', policyAdvanced: 'ポリシー', stateSimple: '気分', stateAdvanced: '5D状態', dynamicsSimple: '変化', dynamicsAdvanced: '動態', timingSimple: '間隔', timingAdvanced: '間隔・LSM' },
    },
    graph: {
      modeSandboxSimple: '適用中ルール',
      modeSandboxAdvanced: 'Sandbox π(s)',
      modeTopSimple: '最良返信のみ',
      modeTopAdvanced: '最良手 a*',
      modeEmpiricalSimple: '実測履歴',
      modeEmpiricalAdvanced: '実測値',
      nodeShareSimple: '円内% = 長期的な滞在割合',
      nodeShareAdvanced: '円内% = 定常分布 μ(s)',
      focusSimple: '注目:',
      focusAdvanced: 'フォーカス:',
      minChanceSimple: '表示下限:',
      thresholdAdvanced: '閾値:',
      transitionsShown: '件の遷移を表示',
      nowTag: '現在',
      currentTag: '現在地',
    },
    extras: {
      formulaLab: { copyJson: 'JSONをコピー', copiedJson: 'コピー完了', latestSummarySimple: '最新メッセージの要約', liveObsAdvanced: '観測ベクトル O', detectedVibeSimple: '検出された雰囲気', resultingArchetypeAdvanced: '判定アーキタイプ', bestMoveSimple: '最適な一手', optimalPolicyAdvanced: '最適ポリシー推奨', sec1Simple: '01. トーン・明確さの感度', sec1Advanced: '01. 感情価(v_t)と直接性(d_t)の数式', sec2Simple: '02. 緊急度・勢いの感度', sec2Advanced: '02. 覚醒度(a_t)の数式', sec3Simple: '03. 熱量・温かさの感度', sec3Advanced: '03. エンゲージメント＆信頼数式', sec4Simple: '04. 記憶速度と目標優先度', sec4Advanced: '04. Dual-EMA減衰と報酬ベクトル R(s′)' },
      transitions: { fromToSimple: '現在 \\ 次の気分', fromToAdvanced: '状態 s_t \\ 次状態 s_(t+1)', observedSoFar: 'これまでの実測', empiricalOnly: '実測のみ', ledgerSimple: 'メッセージ別履歴', ledgerAdvanced: 'ターン別状態スナップショット', colTurn: '回', colStep: 'Step', colMessage: 'メッセージ', colWait: '間隔(分)', colDelay: '遅延', colSync: '同調', colTone: '感情', colEnergy: '勢い', colEffort: '熱量', colTrust: '信頼', colMood: '気分', colArchetype: '状態類型' },
      api: { downloadSimple: 'ローカル版を取得 (.zip)', downloadAdvanced: 'Pythonリポジトリ取得 (.zip)', quickAdvice: '簡易アドバイス', fullReport: '詳細レポート', hostedApi: 'ホストAPI', localPython: 'ローカルPython', copyCode: 'コードをコピー', copied: 'コピー済み', runLocally: 'ローカルで実行' },
      importExtra: { subtitleSimple: 'WhatsApp .txt または JSON ログを貼り付け・アップロード。', subtitleAdvanced: '文脈分離つきで WhatsApp .txt / JSON ログを解析', detected: '検出:', contextSimple: '会話の種類', contextAdvanced: 'コンテキストタグ', pasteSimple: 'チャット文を貼り付け', pasteAdvanced: 'チャット生データ', submitSimple: '会話を分析', submitAdvanced: '解析を実行' },
      charts: { radarTitle: '5D状態ベクトル幾何', driftTitle: 'EMA状態推移とドリフト動態', lsmTitle: '9カテゴリ LIWC 言語スタイル同調', compositeLsm: '総合LSM' },
    },
  }),
  zh: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: '均衡默认', advancedName: '均衡马尔可夫＋状态', summary: '综合预期效果与紧迫度、回复延迟敏感度。' },
      aggressive_negotiation: { simpleName: '坚定谈判', advancedName: '强硬谈判策略', summary: '强化直接澄清与话语主动权，抑制软弱让步与拖延。' },
      consensus_seeking: { simpleName: '寻求共识', advancedName: '共识导向策略', summary: '放大信任、语言同步与亲和力，推动双方达成一致。' },
      information_gathering: { simpleName: '收集信息', advancedName: '信息采集策略', summary: '优先清晰提问、投入度与平稳节奏，获取明确事实。' },
      deescalation_guard: { simpleName: '优先降温', advancedName: '冲突降级保护', summary: '敏锐捕捉情绪升温与异常变化，尽早缓和气氛。' },
      latency_space: { simpleName: '尊重慢回复', advancedName: '带宽与留白策略', summary: '兼顾回复间隔与短消息，避免过度催促。' },
      clarity_sync: { simpleName: '清晰同步', advancedName: '清晰与风格同步', summary: '优先语言风格匹配与直接表达。' },
    },
    variables: {
      markov_utility: { simpleLabel: '基础效果分', advancedLabel: '马尔可夫期望效用 Q₀', simpleDesc: '根据历史回合预测每种回复的效果。', advancedDesc: '动作条件马尔可夫模型期望收益 Σ P(s′|s,a)·R(s′)。' },
      valence: { simpleLabel: '积极度', advancedLabel: '短期情绪效价', simpleDesc: '对方最近消息听起来温和还是烦躁。', advancedDesc: 'EMA平滑情感极性；负值提升安抚策略权重。' },
      arousal: { simpleLabel: '紧迫与节奏', advancedLabel: '短期唤醒度', simpleDesc: '消息给人的紧绷、急促或低精力程度。', advancedDesc: '由感叹号、大写、紧急词和连发密度决定。' },
      engagement: { simpleLabel: '回复投入', advancedLabel: '参与投入度', simpleDesc: '对方回复的详尽度与精力投入。', advancedDesc: '长度不对称、提问互动与回复速度合成。' },
      directness: { simpleLabel: '直接程度', advancedLabel: '直接度', simpleDesc: '表达是干脆明确还是谨慎试探。', advancedDesc: '明确指令强度减去含糊试探频率。' },
      trust: { simpleLabel: '亲和与同步', advancedLabel: '信任与默契', simpleDesc: '对方与你沟通时的放松与开放程度。', advancedDesc: '融合LSM、自我表露与情绪效价。' },
      lsm_score: { simpleLabel: '语言风格匹配', advancedLabel: '风格同步 (LSM)', simpleDesc: '对方日常用词节奏与你有多接近。', advancedDesc: '9类LIWC功能词同步度。' },
      latency_z: { simpleLabel: '回复延迟', advancedLabel: '延迟 Z分数', simpleDesc: '比平时回复更慢还是更快。', advancedDesc: '对数回复间隔标准化Z分数。' },
      drift_valence: { simpleLabel: '情绪走势', advancedLabel: '效价漂移斜率', simpleDesc: '情绪最近是在转暖还是转冷。', advancedDesc: '窗口W内效价的最小二乘斜率。' },
      drift_arousal: { simpleLabel: '紧张走势', advancedLabel: '唤醒漂移斜率', simpleDesc: '紧张或急躁是否在升高。', advancedDesc: '近期回合紧迫度的变化率。' },
      anomaly_norm: { simpleLabel: '异常变化', advancedLabel: '基线异常范数', simpleDesc: '与平时的自己相比变化有多大。', advancedDesc: '短期情绪与长期基线的欧氏距离。' },
      token_asymmetry: { simpleLabel: '字数变化', advancedLabel: '词长比', simpleDesc: '回复比平时明显更短还是更长。', advancedDesc: '相对于历史均值的归一化词长比。' },
    },
    ui: {
      choosePresetSimple: '选择预设沟通策略',
      choosePresetAdvanced: '选择预设策略模板',
      termsSuffix: '项',
      termSingular: '项',
      dragHintSimple: '将信号拖入规则区，或点击“+ 添加”。',
      dragHintAdvanced: '将变量拖入画布或点击“+ 添加”。',
      addBtn: '添加',
      simulatedShort: '模拟:',
      currentShort: '当前:',
      rangeLabel: '范围',
      dropHintSimple: '将信号模块拖放到此处开始构建规则',
      dropHintAdvanced: '公式为空 — 拖入变量构建 Score(s, a)',
      dropFirst: '放在首位',
      dropHere: '放到这里',
      multiplierSimple: '权重强度',
      weightAdvanced: '权重系数 w',
      scopeSimple: '适用回复方式',
      scopeAdvanced: '目标策略范围',
      autoSimple: '自动匹配最佳回复方式',
      autoAdvanced: '自动匹配全部6种策略',
      defaultPick: '默认选择',
      baseMarkov: '基础马尔可夫',
      sandboxPick: '沙盒选择',
      sandboxWinner: '沙盒最优',
      statusLabel: '状态',
      policyDelta: '策略变化',
      flippedMove: '已切换策略',
      overridesBase: '覆盖默认',
      sameMove: '保持一致',
      matchesBase: '与默认相同',
      simRankingsSimple: '模拟回复排名',
      simRankingsAdvanced: '模拟6策略效用排名',
      simActiveSimple: '模拟已开启',
      simActiveAdvanced: '正在模拟 S_t',
      liveSummary: '已同步至摘要',
      liveApp: '全局生效中',
      previewSimple: '预览模式',
      previewAdvanced: '仅预览',
      rolloutSimple: '未来4轮情绪走势预测',
      rolloutAdvanced: '4步马尔可夫推演 P_π^k',
      turnPrefix: '第+',
      warmLabel: '温和',
      volatileLabel: '紧张',
      exportedNotice: '已将公式规则与5状态马尔可夫模型导出为 JSON。',
      importReadError: '无法读取所选 JSON 文件。',
      categories: { allSimple: '全部', allAdvanced: '全部', policySimple: '结果', policyAdvanced: '策略', stateSimple: '情绪', stateAdvanced: '5D状态', dynamicsSimple: '趋势', dynamicsAdvanced: '动态', timingSimple: '节奏', timingAdvanced: '节奏与LSM' },
    },
    graph: {
      modeSandboxSimple: '当前规则',
      modeSandboxAdvanced: '沙盒 π(s)',
      modeTopSimple: '仅最优回复',
      modeTopAdvanced: '最优动作 a*',
      modeEmpiricalSimple: '历史对话',
      modeEmpiricalAdvanced: '经验统计',
      nodeShareSimple: '节点% = 长期情绪占比',
      nodeShareAdvanced: '节点% = 平稳分布 μ(s)',
      focusSimple: '聚焦:',
      focusAdvanced: '焦点:',
      minChanceSimple: '最小概率:',
      thresholdAdvanced: '阈值:',
      transitionsShown: '条转移路径',
      nowTag: '当前',
      currentTag: '当前状态',
    },
    extras: {
      formulaLab: { copyJson: '复制 JSON', copiedJson: '已复制 JSON', latestSummarySimple: '最新消息摘要', liveObsAdvanced: '实时观测 O', detectedVibeSimple: '检测到的氛围', resultingArchetypeAdvanced: '当前原型', bestMoveSimple: '最佳回复方式', optimalPolicyAdvanced: '最优策略建议', sec1Simple: '01. 语气与清晰度敏感度', sec1Advanced: '01. 效价(v_t)与直接度(d_t)公式', sec2Simple: '02. 紧迫度与强度敏感度', sec2Advanced: '02. 唤醒度(a_t)公式', sec3Simple: '03. 投入度与亲和力敏感度', sec3Advanced: '03. 参与度与信任公式', sec4Simple: '04. 记忆速度与目标权重', sec4Advanced: '04. 双EMA衰减与奖励向量 R(s′)' },
      transitions: { fromToSimple: '当前情绪 \\ 下一情绪', fromToAdvanced: '当前 s_t \\ 下一状态 s_(t+1)', observedSoFar: '已观察趋势', empiricalOnly: '仅经验数据', ledgerSimple: '逐条消息记录', ledgerAdvanced: '逐消息状态快照账本', colTurn: '轮次', colStep: '步', colMessage: '消息', colWait: '间隔(分)', colDelay: '延迟', colSync: '同步', colTone: '语气', colEnergy: '能量', colEffort: '投入', colTrust: '信任', colMood: '情绪', colArchetype: '状态原型' },
      api: { downloadSimple: '下载本地包 (.zip)', downloadAdvanced: '拉取 Python 仓库 (.zip)', quickAdvice: '快速建议', fullReport: '完整报告', hostedApi: '托管 API', localPython: '本地 Python', copyCode: '复制代码', copied: '已复制', runLocally: '在本地运行' },
      importExtra: { subtitleSimple: '粘贴或上传 WhatsApp .txt 或 JSON 聊天记录。', subtitleAdvanced: '解析 WhatsApp .txt 或 JSON 聊天导出（严格语境隔离）', detected: '识别到:', contextSimple: '对话类型', contextAdvanced: '严格语境标签', pasteSimple: '粘贴聊天文本', pasteAdvanced: '原始聊天导出内容', submitSimple: '分析对话', submitAdvanced: '解析并分析' },
      charts: { radarTitle: '5D 状态向量几何', driftTitle: 'EMA 状态轨迹与漂移动态', lsmTitle: '9类 LIWC 语言风格匹配', compositeLsm: '综合 LSM' },
    },
  }),
  ko: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: '균형 기본값', advancedName: '균형 마르코프 + 상태', summary: '기대 결과와 긴급도·답장 지연 민감도를 균형 있게 반영합니다.' },
      aggressive_negotiation: { simpleName: '단호한 협상', advancedName: '적극적 협상 정책', summary: '직접적 명확화와 주도권을 극대화하고 모호한 양보를 줄입니다.' },
      consensus_seeking: { simpleName: '합의 도출', advancedName: '합의 지향 정책', summary: '신뢰, 언어 스타일 일치, 따뜻함을 높여 합의로 이끕니다.' },
      information_gathering: { simpleName: '정보 파악', advancedName: '정보 수집 정책', summary: '명확성, 참여도, 차분한 템포로 구체적 사실을 끌어냅니다.' },
      deescalation_guard: { simpleName: '긴장 완화 우선', advancedName: '갈등 완화 가드', summary: '긴장 상승과 급격한 변화를 조기에 감지해 진정시킵니다.' },
      latency_space: { simpleName: '느린 답장 존중', advancedName: '여유 및 간격 정책', summary: '답장 지연과 짧은 문장을 고려해 과도한 압박을 피합니다.' },
      clarity_sync: { simpleName: '명확성과 동조', advancedName: '명확성 & 스타일 동기화', summary: '언어 일치와 직설성을 우선합니다.' },
    },
    variables: {
      markov_utility: { simpleLabel: '기본 효과 점수', advancedLabel: '마르코프 기대 효용 Q₀', simpleDesc: '이전 대화를 바탕으로 각 답장의 효과를 예측합니다.', advancedDesc: '행동 조건부 마르코프 기대 보상 Σ P(s′|s,a)·R(s′).' },
      valence: { simpleLabel: '긍정성', advancedLabel: '단기 정서가', simpleDesc: '최근 메시지가 따뜻한지 답답한지 보여줍니다.', advancedDesc: 'EMA 평활 감정 극성.' },
      arousal: { simpleLabel: '긴급함·속도', advancedLabel: '단기 각성도', simpleDesc: '메시지의 강도·성급함 또는 저에너지 정도.', advancedDesc: '느낌표, 대문자, 긴급 어휘 및 연속 발화 강도.' },
      engagement: { simpleLabel: '답장 성의', advancedLabel: '참여도', simpleDesc: '답장에 들이는 디테일과 에너지.', advancedDesc: '분량 비대칭, 질문 상호성, 응답 속도.' },
      directness: { simpleLabel: '직설성', advancedLabel: '직접성', simpleDesc: '명확하게 말하는지 조심스레 돌리는지.', advancedDesc: '명확성에서 완곡 표현 빈도를 뺀 값.' },
      trust: { simpleLabel: '따뜻함·공감', advancedLabel: '신뢰 및 라포', simpleDesc: '상대가 느끼는 편안함과 연결감.', advancedDesc: 'LSM, 자기개방, 정서가 결합 지표.' },
      lsm_score: { simpleLabel: '말투 일치도', advancedLabel: '스타일 동조 (LSM)', simpleDesc: '상대의 일상 표현 리듬과 얼마나 맞는지.', advancedDesc: '9개 범주 LIWC 기능어 동조도.' },
      latency_z: { simpleLabel: '답장 지연', advancedLabel: '지연 Z-점수', simpleDesc: '평소보다 답장이 얼마나 느리거나 빠른지.', advancedDesc: '로그 응답 간격의 표준화 Z-점수.' },
      drift_valence: { simpleLabel: '기분 추세', advancedLabel: '정서가 변화 기울기', simpleDesc: '기분이 최근 좋아지는지 식어가는지.', advancedDesc: '윈도우 W 내 최소자승 기울기.' },
      drift_arousal: { simpleLabel: '긴장 추세', advancedLabel: '각성도 변화 기울기', simpleDesc: '긴장이나 조급함이 커지는지.', advancedDesc: '최근 턴의 긴급도 변화율.' },
      anomaly_norm: { simpleLabel: '평소와 다름', advancedLabel: '기준선 이상치 노름', simpleDesc: '평소 모습과 얼마나 다른지.', advancedDesc: '단기 상태와 장기 기준선 간 유클리드 거리.' },
      token_asymmetry: { simpleLabel: '문장 길이 변화', advancedLabel: '토큰 길이 비율', simpleDesc: '평소보다 훨씬 짧거나 긴지.', advancedDesc: '이동 평균 대비 정규화 문장 길이 비율.' },
    },
    ui: {
      choosePresetSimple: '미리 만든 대응 전략 선택',
      choosePresetAdvanced: '사전 구성된 정책 템플릿 선택',
      termsSuffix: '항목',
      termSingular: '항목',
      dragHintSimple: '신호를 규칙 영역으로 끌어오거나 + 추가를 누르세요.',
      dragHintAdvanced: '변수를 캔버스로 끌거나 + 추가를 누르세요.',
      addBtn: '추가',
      simulatedShort: '가상:',
      currentShort: '현재:',
      dropHintSimple: '여기에 신호 블록을 놓아 규칙을 만드세요',
      dropHintAdvanced: '수식이 비어 있습니다 — 변수를 놓아 Score(s, a) 구성',
      dropFirst: '맨 앞에 놓기',
      dropHere: '여기에 놓기',
      multiplierSimple: '가중 강도',
      weightAdvanced: '가중치 계수 w',
      scopeSimple: '적용할 답장 스타일',
      scopeAdvanced: '대상 전략 범위',
      autoSimple: '최적 답장 스타일 자동 매칭',
      autoAdvanced: '6개 전략 전체 자동 친화도',
      defaultPick: '기본 선택',
      baseMarkov: '기본 마르코프',
      sandboxPick: '샌드박스 선택',
      sandboxWinner: '샌드박스 최적',
      statusLabel: '상태',
      policyDelta: '정책 변화',
      flippedMove: '전략 변경됨',
      overridesBase: '기본값 재정의',
      sameMove: '동일한 전략',
      matchesBase: '기본값과 일치',
      simRankingsSimple: '가상 답장 순위',
      simRankingsAdvanced: '가상 6전략 효용 순위',
      simActiveSimple: '시뮬레이션 켜짐',
      simActiveAdvanced: 'S_t 시뮬레이션 중',
      liveSummary: '요약에 적용 중',
      liveApp: '전체 앱에 적용 중',
      previewSimple: '미리보기',
      previewAdvanced: '미리보기 전용',
      rolloutSimple: '향후 4턴 기분 예측',
      rolloutAdvanced: '4단계 마르코프 롤아웃 P_π^k',
      turnPrefix: '턴 +',
      warmLabel: '우호',
      volatileLabel: '긴장',
      exportedNotice: '수식 규칙과 5상태 마르코프 모델을 JSON으로 내보냈습니다.',
      importReadError: '선택한 JSON 파일을 읽을 수 없습니다.',
      categories: { allSimple: '전체', allAdvanced: '전체', policySimple: '결과', policyAdvanced: '정책', stateSimple: '기분', stateAdvanced: '5D 상태', dynamicsSimple: '추세', dynamicsAdvanced: '동역학', timingSimple: '타이밍', timingAdvanced: '타이밍 & LSM' },
    },
    graph: {
      modeSandboxSimple: '활성 규칙',
      modeSandboxAdvanced: 'Sandbox π(s)',
      modeTopSimple: '최상위 답장만',
      modeTopAdvanced: '최적 행동 a*',
      modeEmpiricalSimple: '과거 기록',
      modeEmpiricalAdvanced: '실측치',
      nodeShareSimple: '노드 % = 장기 머무름 비율',
      nodeShareAdvanced: '노드 % = 정상 분포 μ(s)',
      focusSimple: '선택:',
      focusAdvanced: '포커스:',
      minChanceSimple: '최소 확률:',
      thresholdAdvanced: '임계치:',
      transitionsShown: '개 전이 표시됨',
      nowTag: '현재',
      currentTag: '현재',
    },
    extras: {
      formulaLab: { copyJson: 'JSON 복사', copiedJson: 'JSON 복사됨', latestSummarySimple: '최근 메시지 요약', liveObsAdvanced: '실시간 관측 O', detectedVibeSimple: '감지된 분위기', resultingArchetypeAdvanced: '판정 아키타입', bestMoveSimple: '최적의 답장', optimalPolicyAdvanced: '최적 정책 추천', sec1Simple: '01. 톤 및 명확성 민감도', sec1Advanced: '01. 정서가(v_t) 및 직접성(d_t) 수식', sec2Simple: '02. 긴급도 및 강도 민감도', sec2Advanced: '02. 각성도(a_t) 수식', sec3Simple: '03. 성의 및 따뜻함 민감도', sec3Advanced: '03. 참여도 및 신뢰 수식', sec4Simple: '04. 기억 속도 및 목표 우선순위', sec4Advanced: '04. Dual-EMA 감쇠 및 보상 벡터 R(s′)' },
      transitions: { fromToSimple: '현재 \\ 다음 기분', fromToAdvanced: '현재 s_t \\ 다음 s_(t+1)', observedSoFar: '관측 결과', empiricalOnly: '실측만 보기', ledgerSimple: '메시지별 기록', ledgerAdvanced: '메시지별 상태 스냅샷 원장', colTurn: '턴', colStep: '단계', colMessage: '메시지', colWait: '대기(분)', colDelay: '지연', colSync: '동조', colTone: '톤', colEnergy: '에너지', colEffort: '성의', colTrust: '신뢰', colMood: '기분', colArchetype: '아키타입' },
      api: { downloadSimple: '로컬 패키지 다운로드 (.zip)', downloadAdvanced: 'Python 저장소 받기 (.zip)', quickAdvice: '간단 조언', fullReport: '전체 보고서', hostedApi: '호스트 API', localPython: '로컬 Python', copyCode: '코드 복사', copied: '복사됨', runLocally: '로컬에서 실행' },
      importExtra: { subtitleSimple: 'WhatsApp .txt 또는 JSON 대화 파일을 붙여넣거나 업로드하세요.', subtitleAdvanced: '엄격한 맥락 격리로 WhatsApp .txt 또는 JSON 로그 파싱', detected: '감지됨:', contextSimple: '대화 유형', contextAdvanced: '엄격 맥락 태그', pasteSimple: '대화 텍스트 붙여넣기', pasteAdvanced: '원본 채팅 내용', submitSimple: '대화 분석', submitAdvanced: '스트림 분석' },
      charts: { radarTitle: '5D 상태 벡터 기하', driftTitle: 'EMA 상태 궤적 및 드리프트 동역학', lsmTitle: '9개 범주 LIWC 언어 스타일 동조', compositeLsm: '종합 LSM' },
    },
  }),
  ar: mergeLocale(EN_BUNDLE, {
    presets: {
      balanced_markov: { simpleName: 'متوازن افتراضي', advancedName: 'ماركوف + حالة متوازن', summary: 'يوازن بين النتائج المتوقعة والحساسية للاستعجال وتأخر الرد.' },
      aggressive_negotiation: { simpleName: 'تفاوض حازم', advancedName: 'تفاوض حازم', summary: 'يعظم الوضوح المباشر وقوة الطرح مع تقليل التنازلات والتأخير.' },
      consensus_seeking: { simpleName: 'بناء توافق', advancedName: 'السعي للتوافق', summary: 'يعزز الثقة وتطابق الأسلوب والدفء للوصول إلى اتفاق.' },
      information_gathering: { simpleName: 'جمع المعلومات', advancedName: 'استخلاص الحقائق', summary: 'يركز على الوضوح والتفاعل والهدوء للحصول على إجابات محددة.' },
      deescalation_guard: { simpleName: 'تهدئة التوتر أولاً', advancedName: 'حماية من التصعيد', summary: 'يرصد تصاعد التوتر والتغيرات المفاجئة لتفضيل التهدئة مبكراً.' },
      latency_space: { simpleName: 'احترام بطء الرد', advancedName: 'سياسة المساحة والإيقاع', summary: 'يراعي تأخر الردود وقصر الرسائل لتجنب الضغط الزائد.' },
      clarity_sync: { simpleName: 'وضوح وتناغم', advancedName: 'الوضوح والتناغم', summary: 'يفضل تطابق الأسلوب والصراحة المباشرة.' },
    },
    variables: {
      markov_utility: { simpleLabel: 'درجة النتيجة الأساسية', advancedLabel: 'منفعة ماركوف Q₀', simpleDesc: 'تتوقع فعالية كل رد بناءً على الجولات السابقة.', advancedDesc: 'العائد المتوقع Σ P(s′|s,a)·R(s′) من نموذج ماركوف.' },
      valence: { simpleLabel: 'الإيجابية', advancedLabel: 'التكافؤ قصير المدى', simpleDesc: 'مدى دفء أو توتر الرسائل الأخيرة.', advancedDesc: 'القطبية العاطفية الملساء بمتوسط EMA.' },
      arousal: { simpleLabel: 'الاستعجال والإيقاع', advancedLabel: 'الاستثارة قصيرة المدى', simpleDesc: 'مدى حدة الرسائل أو سرعتها أو فتورها.', advancedDesc: 'الشدة من علامات التعجب والأحرف الكبيرة وكلمات الاستعجال.' },
      engagement: { simpleLabel: 'جهد الرد', advancedLabel: 'مستوى التفاعل', simpleDesc: 'مقدار التفاصيل والطاقة في ردودهم.', advancedDesc: 'توازن الطول وتبادل الأسئلة وسرعة الرد.' },
      directness: { simpleLabel: 'المباشرة', advancedLabel: 'الصراحة المباشرة', simpleDesc: 'هل يتحدثون بوضوح أم بحذر وتردد.', advancedDesc: 'الوضوح والأوامر مطروحاً منها التردد.' },
      trust: { simpleLabel: 'الدفء والتناغم', advancedLabel: 'الثقة والألفة', simpleDesc: 'مدى ارتياحهم وانفتاحهم وتواصلهم معك.', advancedDesc: 'يمزج تطابق الأسلوب والانفتاح والإيجابية.' },
      lsm_score: { simpleLabel: 'تطابق الأسلوب', advancedLabel: 'تزامن الأسلوب (LSM)', simpleDesc: 'مدى تقارب إيقاع كلماتهم مع إيقاعك.', advancedDesc: 'تزامن الكلمات الوظيفية عبر 9 فئات.' },
      latency_z: { simpleLabel: 'بطء الرد', advancedLabel: 'درجة Z للتأخير', simpleDesc: 'مدى بطء أو سرعة الرد مقارنة بالمعتاد.', advancedDesc: 'الدرجة المعيارية لزمن الاستجابة اللوغاريتمي.' },
      drift_valence: { simpleLabel: 'اتجاه المزاج', advancedLabel: 'ميل التكافؤ', simpleDesc: 'هل يتحسن المزاج أم يبرد مؤخراً.', advancedDesc: 'ميل التكافؤ عبر النافذة W.' },
      drift_arousal: { simpleLabel: 'اتجاه التوتر', advancedLabel: 'ميل الاستثارة', simpleDesc: 'هل يتصاعد التوتر أو الاستعجال.', advancedDesc: 'معدل تغير الاستعجال عبر الجولات.' },
      anomaly_norm: { simpleLabel: 'تغير غير معتاد', advancedLabel: 'معيار الشذوذ', simpleDesc: 'مدى اختلاف تصرفهم عن طبيعتهم المعتادة.', advancedDesc: 'المسافة الإقليدية عن خط الأساس طويل المدى.' },
      token_asymmetry: { simpleLabel: 'تغير طول الرسالة', advancedLabel: 'نسبة الطول', simpleDesc: 'هل ردودهم أقصر أو أطول بكثير من المعتاد.', advancedDesc: 'نسبة طول الرسالة مقارنة بالمتوسط.' },
    },
    ui: {
      choosePresetSimple: 'اختر استراتيجية سلوكية جاهزة',
      choosePresetAdvanced: 'اختر قالب سياسة مهيأ مسبقاً',
      termsSuffix: 'عناصر',
      termSingular: 'عنصر',
      dragHintSimple: 'اسحب أي إشارة إلى قاعدتك أو اضغط + إضافة.',
      dragHintAdvanced: 'اسحب متغيراً إلى اللوحة أو اضغط + إضافة.',
      addBtn: 'إضافة',
      simulatedShort: 'محاكى:',
      currentShort: 'الحالي:',
      rangeLabel: 'النطاق',
      dropHintSimple: 'أفلت إشارة هنا لبناء قاعدتك',
      dropHintAdvanced: 'المعادلة فارغة — أفلت متغيراً لبناء Score(s, a)',
      dropFirst: 'أفلت كأول عنصر',
      dropHere: 'أفلت هنا',
      multiplierSimple: 'قوة المعامل',
      weightAdvanced: 'معامل الوزن w',
      scopeSimple: 'ينطبق على أسلوب الرد',
      scopeAdvanced: 'نطاق الاستراتيجية',
      autoSimple: 'مواءمة أفضل أسلوب تلقائياً',
      autoAdvanced: 'مواءمة تلقائية عبر 6 استراتيجيات',
      defaultPick: 'الاختيار الافتراضي',
      baseMarkov: 'ماركوف الأساسي',
      sandboxPick: 'اختيار المختبر',
      sandboxWinner: 'الفائز في المختبر',
      statusLabel: 'الحالة',
      policyDelta: 'فرق السياسة',
      flippedMove: 'تغير الاختيار',
      overridesBase: 'يتجاوز الأساس',
      sameMove: 'نفس الاختيار',
      matchesBase: 'يطابق الأساس',
      simRankingsSimple: 'تصنيف الردود المحاكى',
      simRankingsAdvanced: 'منفعة 6 استراتيجيات محاكاة',
      simActiveSimple: 'المحاكاة مفعلة',
      simActiveAdvanced: 'محاكاة S_t',
      liveSummary: 'مفعل في الملخص',
      liveApp: 'مفعل في كامل التطبيق',
      previewSimple: 'معاينة',
      previewAdvanced: 'معاينة فقط',
      rolloutSimple: 'المزاج المتوقع خلال 4 جولات قادمة',
      rolloutAdvanced: 'توقع ماركوف 4 خطوات P_π^k',
      turnPrefix: 'جولة +',
      warmLabel: 'دافئ',
      volatileLabel: 'متوتر',
      exportedNotice: 'تم تصدير قواعد المعادلة ونموذج ماركوف إلى JSON.',
      importReadError: 'تعذر قراءة ملف JSON المحدد.',
      categories: { allSimple: 'الكل', allAdvanced: 'الكل', policySimple: 'النتيجة', policyAdvanced: 'السياسة', stateSimple: 'المزاج', stateAdvanced: 'الحالة 5D', dynamicsSimple: 'الاتجاهات', dynamicsAdvanced: 'الديناميكية', timingSimple: 'التوقيت', timingAdvanced: 'التوقيت و LSM' },
    },
    graph: {
      modeSandboxSimple: 'القاعدة النشطة',
      modeSandboxAdvanced: 'مختبر π(s)',
      modeTopSimple: 'أفضل رد فقط',
      modeTopAdvanced: 'أفضل حركة a*',
      modeEmpiricalSimple: 'السجل السابق',
      modeEmpiricalAdvanced: 'البيانات الفعلية',
      nodeShareSimple: 'نسبة العقدة = الحصة طويلة المدى',
      nodeShareAdvanced: 'نسبة العقدة = التوزيع المستقر μ(s)',
      focusSimple: 'التركيز:',
      focusAdvanced: 'التركيز:',
      minChanceSimple: 'الحد الأدنى:',
      thresholdAdvanced: 'العتبة:',
      transitionsShown: 'انتقالات معروضة',
      nowTag: 'الآن',
      currentTag: 'الحالي',
    },
    extras: {
      formulaLab: { copyJson: 'نسخ JSON', copiedJson: 'تم نسخ JSON', latestSummarySimple: 'ملخص آخر رسالة', liveObsAdvanced: 'الرصد المباشر O', detectedVibeSimple: 'المزاج المرصود', resultingArchetypeAdvanced: 'النمط الناتج', bestMoveSimple: 'أفضل رد', optimalPolicyAdvanced: 'التوصية المثلى', sec1Simple: '01. حساسية النبرة والوضوح', sec1Advanced: '01. معادلات التكافؤ والمباشرة', sec2Simple: '02. حساسية الاستعجال والحدة', sec2Advanced: '02. معادلة الاستثارة', sec3Simple: '03. حساسية الجهد والدفء', sec3Advanced: '03. معادلات التفاعل والثقة', sec4Simple: '04. سرعة الذاكرة والأولويات', sec4Advanced: '04. تضاؤل EMA ومتجه المكافأة R(s′)' },
      transitions: { fromToSimple: 'المزاج الحالي \\ القادم', fromToAdvanced: 'من s_t \\ إلى s_(t+1)', observedSoFar: 'المرصود حتى الآن', empiricalOnly: 'البيانات الفعلية', ledgerSimple: 'سجل رسالة برسالة', ledgerAdvanced: 'سجل لقطات الحالة لكل رسالة', colTurn: 'جولة', colStep: 'خطوة', colMessage: 'الرسالة', colWait: 'الانتظار', colDelay: 'التأخير', colSync: 'التزامن', colTone: 'النبرة', colEnergy: 'الطاقة', colEffort: 'الجهد', colTrust: 'الثقة', colMood: 'المزاج', colArchetype: 'النمط' },
      api: { downloadSimple: 'تحميل الحزمة المحلية (.zip)', downloadAdvanced: 'تحميل مستودع Python (.zip)', quickAdvice: 'نصيحة سريعة', fullReport: 'تقرير كامل', hostedApi: 'API المستضاف', localPython: 'Python محلي', copyCode: 'نسخ الكود', copied: 'تم النسخ', runLocally: 'تشغيل محلياً' },
      importExtra: { subtitleSimple: 'الصق أو ارفع ملف محادثة WhatsApp .txt أو JSON.', subtitleAdvanced: 'تحليل سجلات WhatsApp .txt أو JSON مع عزل السياق', detected: 'المكتشف:', contextSimple: 'نوع المحادثة', contextAdvanced: 'وسم السياق', pasteSimple: 'لصق نص المحادثة', pasteAdvanced: 'محتوى السجل الخام', submitSimple: 'تحليل المحادثة', submitAdvanced: 'تحليل التدفق' },
      charts: { radarTitle: 'هندسة متجه الحالة 5D', driftTitle: 'مسار EMA وديناميكية الانجراف', lsmTitle: 'تطابق الأسلوب اللغوي LIWC (9 فئات)', compositeLsm: 'LSM المركب' },
    },
  }),
};

// Fill strings that would otherwise fall back to English (see i18n-completions.ts).
Object.assign(SANDBOX_I18N, applyCompletions('SANDBOX', SANDBOX_I18N));
