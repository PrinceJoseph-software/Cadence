export type ComplexityMode = 'simple' | 'advanced';

export const COMPLEXITY_STORAGE_KEY = 'cadence.complexity_mode';
export const LEGACY_COMPLEXITY_STORAGE_KEY = 'behavior_engine.complexity_mode';

export interface AdaptiveNavItem {
  id: 'workbench' | 'formulas' | 'transitions' | 'api' | 'repo_spec';
  simpleLabel: string;
  advancedLabel: string;
}

export const ADAPTIVE_NAV_ITEMS: AdaptiveNavItem[] = [
  { id: 'workbench', simpleLabel: 'Summary', advancedLabel: 'Workbench' },
  { id: 'formulas', simpleLabel: 'Tuning', advancedLabel: 'Formula Lab' },
  { id: 'transitions', simpleLabel: 'Reply Outcomes', advancedLabel: 'Transitions' },
  { id: 'api', simpleLabel: 'Connect & Run', advancedLabel: 'API & Pull' },
  { id: 'repo_spec', simpleLabel: 'Code & Math', advancedLabel: 'Repo & Spec' },
];

export const PLAIN_TOOLTIPS = {
  complexityMode:
    'Simple mode hides complex Markov transition parameters and explains everything in plain language. Advanced mode reveals Dual-EMA decay sliders, Laplace smoothing, 5D vectors, and transition matrices.',
  currentVibe:
    'The overall emotional tone detected in their recent messages, based on word choice, punctuation, and reply timing.',
  direction:
    'Whether their tone has been warming up, staying steady, or getting more tense or distant over the last few messages.',
  vsNormal:
    'Compares how they sound right now against their long-term baseline in this same type of conversation.',
  recommendedMove:
    'The reply style most likely to move the conversation toward your chosen goal based on past turn patterns.',
  signalPositivity:
    'How warm, supportive, or frustrated their wording and emojis sound.',
  signalUrgency:
    'How intense, rushed, or low-energy their messages feel based on pacing, exclamation marks, and urgency words.',
  signalEffort:
    'How much time and detail they are putting into replies compared to their usual message length and reply speed.',
  signalDirectness:
    'How clear and decisive their phrasing is versus using hesitant words like "maybe" or "kind of".',
  signalSync:
    'How closely their everyday phrasing style and openness match yours—higher sync usually signals comfort and trust.',
  formulaTuning:
    'Adjust how sensitive the analyzer is to exclamation marks, hesitant phrasing, slow replies, and tone shifts.',
  formulaSandbox:
    'Drag and drop conversation signals into an equation to build your own custom rule for choosing the best reply.',
  replyOutcomes:
    'Shows how different ways you might reply are likely to shift their mood on the very next message.',
  connectApi:
    'Lets developers send messages from another app or bot to Cadence and get back a recommendation automatically.',
  codeAndMath:
    'Browse or download the standalone Python codebase and read the full mathematical specification behind every score.',
} as const;

export const ADAPTIVE_COPY = {
  simple: {
    toolbarThread: 'Conversation',
    toolbarGoal: 'Your Goal',
    importButton: 'Import Chat',
    resetButton: 'Reset',
    streamTitle: 'Conversation Stream',
    simulatorTitle: 'Test a New Message',
    senderOther: 'Them',
    senderSelf: 'You',
    delayLabel: 'Reply wait:',
    sendButton: 'Add Message',
    placeholderOther: 'Type what they might say next to see how the advice updates...',
    placeholderSelf: 'Type what you might reply next...',
    goalLabels: {
      de_escalate: 'Calm things down',
      build_rapport: 'Build closeness',
      extract_clarity: 'Get a clear answer',
      maintain_equilibrium: 'Keep things steady',
    },
    contextLabels: {
      work: 'Work',
      casual: 'Casual',
      conflict: 'Tension',
      deep: 'Personal',
    },
  },
  advanced: {
    toolbarThread: 'Thread',
    toolbarGoal: 'Policy Goal',
    importButton: 'Import Chat Log',
    resetButton: 'Reset',
    streamTitle: 'Conversational Telemetry',
    simulatorTitle: 'Simulate Incoming / Reply Event',
    senderOther: 'Other',
    senderSelf: 'Self',
    delayLabel: 'Delay Δt:',
    sendButton: 'Ingest Event',
    placeholderOther: 'Type a message from participant to observe state vector shift...',
    placeholderSelf: 'Type your reply to record self action strategy...',
    goalLabels: {
      de_escalate: 'De-escalate',
      build_rapport: 'Build Rapport',
      extract_clarity: 'Extract Clarity',
      maintain_equilibrium: 'Maintain Equilibrium',
    },
    contextLabels: {
      work: 'Work',
      casual: 'Casual',
      conflict: 'Conflict',
      deep: 'Deep',
    },
  },
} as const;
