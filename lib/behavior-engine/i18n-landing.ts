import { applyCompletions } from './i18n-completions';
import type { LanguageCode } from './types';

export type PreviewScenarioId = 'escalation' | 'negotiation' | 'async';

export interface LocalizedPreviewScenario {
  id: PreviewScenarioId;
  label: string;
  contextTag: string;
  incomingMessage: string;
  latencyLabel: string;
  simple: {
    mood: string;
    trend: string;
    recommendedMove: string;
    oneLiner: string;
    suggestedReply: string;
    avoid: string;
  };
  advanced: {
    archetype: string;
    actionId: string;
    confidence: string;
    expectedUtility: string;
    lsmScore: string;
    deltaAlert: string;
    equation: string;
    vector: Array<{ label: string; value: number }>;
  };
}

export interface LandingLocalePack {
  nav: {
    whyCadence: string;
    useCases: string;
    howItWorks: string;
    apiSandbox: string;
    openWorkbench: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    languageLabel: string;
    features: [string, string, string, string, string, string];
  };
  why: {
    eyebrow: string;
    heading: string;
    body: string;
    card1Title: string;
    card1Body: string;
    card2Title: string;
    card2Body: string;
    card3Title: string;
    card3Body: string;
  };
  useCases: {
    eyebrow: string;
    heading: string;
    c1Eyebrow: string;
    c1Badge: string;
    c1Title: string;
    c1BodyBefore: string;
    c1BodyMid: string;
    c1BodyAfter: string;
    c1P1Title: string;
    c1P1Body: string;
    c1P2Title: string;
    c1P2Body: string;
    c1P3Title: string;
    c1P3Body: string;
    c2Eyebrow: string;
    c2Title: string;
    c2Body: string;
    c2Row1: string;
    c2Row2: string;
    c2Row3: string;
    c3Eyebrow: string;
    c3Title: string;
    c3Body: string;
    c4Eyebrow: string;
    c4Badge: string;
    c4Title: string;
    c4Body: string;
  };
  howItWorks: {
    eyebrow: string;
    heading: string;
    stepPrefix: string;
    s1Title: string;
    s1Body: string;
    s2Title: string;
    s2Body: string;
    s3Title: string;
    s3Body: string;
    s4Title: string;
    s4Body: string;
  };
  devApi: {
    eyebrow: string;
    heading: string;
    bodyBefore: string;
    bodyMid: string;
    bodyAfter: string;
    row1Label: string;
    row2Label: string;
    row2Value: string;
    row3Label: string;
    row3Value: string;
    cta: string;
    copyCurl: string;
    copied: string;
    responsePayload: string;
    snippetLine: string;
    responseOneLiner: string;
  };
  closing: {
    heading: string;
    body: string;
    cta: string;
  };
  footer: {
    tagline: string;
  };
  preview: {
    simpleLabel: string;
    advancedLabel: string;
    currentRead: string;
    recommendedMove: string;
    plainGuidance: string;
    suggestedReply: string;
    archetype: string;
    policyAction: string;
    confidence: string;
    lsmLabel: string;
    vectorTitle: string;
    activeUtilityTerm: string;
    scenarios: LocalizedPreviewScenario[];
  };
  brand: {
    lightTab: string;
    darkTab: string;
    badgeTab: string;
    showGrid: string;
    hideGrid: string;
    specLine: string;
    copySvg: string;
    copiedSvg: string;
    downloadSvg: string;
    eyebrow: string;
    title: string;
    body: string;
    row1: string;
    row2: string;
    row3: string;
    row3Val: string;
  };
}

const EN_LANDING: LandingLocalePack = {
  nav: {
    whyCadence: 'Why Cadence',
    useCases: 'Use Cases',
    howItWorks: 'How It Works',
    apiSandbox: 'API & Sandbox',
    openWorkbench: 'Open Workbench',
  },
  hero: {
    eyebrow: 'Conversational Dynamics · Markov Policy Engine',
    headline: 'Read the trajectory of a conversation, not just its last line.',
    subheadline:
      'Cadence measures emotional shifts, response-timing gaps, and linguistic alignment across multi-turn threads—returning both clear reply guidance and inspectable Markov decision math for humans and AI agents.',
    ctaPrimary: 'Open Workbench',
    ctaSecondary: 'Why Cadence was built',
    languageLabel: 'Language',
    features: [
      'Simple & Advanced Modes',
      '5D State Vectors',
      'Formula Sandbox',
      'D3 Markov Graph',
      '10 Global Languages',
      'REST API',
    ],
  },
  why: {
    eyebrow: '01 · Why Cadence Was Built',
    heading: 'Built to replace guesswork and black-box sentiment scores with legible dynamics.',
    body: 'Most messaging tools either reduce a complex exchange to a static positive/negative label or ask an opaque language model to improvise advice. Neither shows why tension is rising, whether a silence is normal or withdrawn, or how a single rule changes the next move.',
    card1Title: 'Trajectory Over Snapshots',
    card1Body:
      'A short "Sure, later" after a 3-hour gap means something different than the same words sent in 30 seconds. Dual-EMA smoothing compares each turn against that person’s own rolling baseline.',
    card2Title: 'One Engine, Two Complexity Levels',
    card2Body:
      'Read one clear sentence and actionable draft in Simple mode without Markov math—or switch to Advanced mode to inspect every weight, z-score, and transition probability.',
    card3Title: 'Editable Policies You Can Audit and Host Anywhere',
    card3Body:
      'Instead of hiding policy logic inside prompts, Cadence exposes the exact utility equation, lets you tweak terms visually in the Formula Sandbox, and exports portable JSON configurations you can execute over HTTP on your own stack.',
  },
  useCases: {
    eyebrow: '02 · What Cadence Can Be Used For',
    heading: 'Built for AI agent builders, live conversations, and behavioral modeling.',
    c1Eyebrow: '01 · AI DEVELOPMENT & AGENT GUARDRAILS',
    c1Badge: 'REST API',
    c1Title: 'Give conversational agents deterministic situational awareness before they generate a word.',
    c1BodyBefore: 'Call',
    c1BodyMid: 'or',
    c1BodyAfter:
      'inside your customer-support bot, AI copilot, or multi-agent orchestrator. Pass a message thread or WhatsApp export and receive structured state archetypes, confidence scores, shift alerts, and explicit behavioral constraints.',
    c1P1Title: 'Pre-Reply Guardrails',
    c1P1Body: 'Catch rising arousal or falling trust before an LLM replies defensively.',
    c1P2Title: 'Deterministic Scoring',
    c1P2Body: 'Reproducible, inspectable math: the same conversation always yields the same state labels.',
    c1P3Title: 'Custom Policy Hooks',
    c1P3Body: 'Inject your own equation terms and archetype rewards right in the payload.',
    c2Eyebrow: '02 · CONVERSATION & NEGOTIATION',
    c2Title: 'Navigate tense negotiations, support escalations, and async team threads.',
    c2Body:
      'Paste or import real chats to spot when someone is pulling back, holding a defensive boundary, or open to consensus. Simple mode turns complex signals into one clear move, a ready-to-send draft, and what to avoid.',
    c2Row1: 'Conflict de-escalation',
    c2Row2: 'Overloaded colleague pacing',
    c2Row3: 'Unblocking stalled decisions',
    c3Eyebrow: '03 · FORMULA SANDBOX & SIMULATION',
    c3Title: 'Design reaction policies visually and test how conversations evolve.',
    c3Body:
      'Drag and drop state variables into a live equation builder, load strategy templates from the Preset Library (Aggressive Negotiation, Consensus Seeking, Information Gathering), inspect transitions in a D3.js Markov graph, and run 4-turn What-If simulations.',
    c4Eyebrow: '04 · MULTILINGUAL NLP & PORTABLE CONFIGS',
    c4Badge: 'JSON EXPORT / IMPORT',
    c4Title: 'Use it in ten languages and ship your tuned models as versioned JSON.',
    c4Body:
      'Cadence translates its interface, advice and reply drafts into ten languages and includes starter word lists (sentiment, hedging and function words) for each, with Arabic RTL layout and CJK segmentation. Scoring is most developed for English; other languages use smaller lexicons. Export and re-import tuned Formula + Markov JSON configs in one click.',
  },
  howItWorks: {
    eyebrow: '03 · How Cadence Works',
    heading: 'From raw text and timestamps to a calibrated next move.',
    stepPrefix: 'STEP',
    s1Title: 'Extract Turn Signals',
    s1Body:
      'Scores 5 dimensions (valence, arousal, engagement, directness, trust), 9-category LIWC-style function-word matching, question density, and reply-latency z-scores.',
    s2Title: 'Track Dual-EMA Drift',
    s2Body:
      'Maintains a fast short-term state (α=0.5) against a slower baseline (α=0.05) inside isolated contexts (work, casual, conflict, deep).',
    s3Title: 'Model Markov Transitions',
    s3Body:
      'Maps trajectories across 5 behavioral archetypes using Laplace-smoothed transition matrices and visualizes every edge in real time.',
    s4Title: 'Rank Optimal Policy',
    s4Body:
      'Evaluates candidate actions under your goal or custom Sandbox equation, returning clear reply guidance or structured JSON for your app.',
  },
  devApi: {
    eyebrow: '04 · API & Formula Sandbox',
    heading: 'Pull real-time behavioral telemetry straight into your stack.',
    bodyBefore: 'Test endpoints in the built-in API Playground, inspect the full Python and mathematical specification inside the workbench, or copy a cURL call to run against',
    bodyMid: 'and',
    bodyAfter: '.',
    row1Label: 'Endpoints',
    row2Label: 'Preset Library',
    row2Value: 'Aggressive Negotiation · Consensus · Info Gathering',
    row3Label: 'Portability',
    row3Value: 'Export & import full Markov + Formula JSON',
    cta: 'Try Live in Workbench',
    copyCurl: 'Copy cURL',
    copied: 'Copied',
    responsePayload: 'Response Payload',
    snippetLine: 'Why is nobody owning this export failure?',
    responseOneLiner: 'Acknowledge the deadline pressure first and give one owned timestamp.',
  },
  closing: {
    heading: 'Start in Simple or Advanced mode — switch anytime.',
    body: 'Explore preloaded conversation threads, paste your own chat history, customize rules in the Formula Sandbox, or test the REST API across 10 languages.',
    cta: 'Enter Cadence Workbench',
  },
  footer: {
    tagline: 'Conversational dynamics, Markov transition modeling, and reply intelligence.',
  },
  preview: {
    simpleLabel: 'Simple',
    advancedLabel: 'Advanced',
    currentRead: 'Current Read',
    recommendedMove: 'Recommended Move',
    plainGuidance: 'Clear Reply Guidance',
    suggestedReply: 'Suggested Reply',
    archetype: 'Archetype',
    policyAction: 'Policy Action',
    confidence: 'Confidence',
    lsmLabel: '9-Cat LSM',
    vectorTitle: '5D Short-Term State Vector',
    activeUtilityTerm: 'Active Utility Term',
    scenarios: [
      {
        id: 'escalation',
        label: 'AI Support Guardrail',
        contextTag: 'CONFLICT · TURN 06',
        incomingMessage:
          'This is the third time the billing export failed before our board review. Why is nobody owning this?',
        latencyLabel: '1.2 min reply · z = -1.18',
        simple: {
          mood: 'Frustrated and urgent',
          trend: 'Rising tension vs. baseline',
          recommendedMove: 'De-escalate & anchor next step',
          oneLiner:
            'Acknowledge the deadline pressure first, drop defensive framing, and give one owned timestamp.',
          suggestedReply:
            'You are right to flag this ahead of your board review. I am pulling the export logs now and will confirm the fix by 2:15 PM.',
          avoid: 'Do not explain internal root causes before confirming ownership.',
        },
        advanced: {
          archetype: 'volatile_high_arousal',
          actionId: 'deescalate_anchor',
          confidence: '0.86',
          expectedUtility: '+1.42',
          lsmScore: '0.61',
          deltaAlert: 'ΔArousal +0.34 · ΔValence -0.29',
          equation: 'Q(s,a) = Q₀ + 0.50·(1 - Trust) + 0.35·Arousal',
          vector: [
            { label: 'Valence', value: 0.24 },
            { label: 'Arousal', value: 0.84 },
            { label: 'Engage', value: 0.78 },
            { label: 'Direct', value: 0.88 },
            { label: 'Trust', value: 0.29 },
          ],
        },
      },
      {
        id: 'negotiation',
        label: 'Vendor Negotiation',
        contextTag: 'WORK · TURN 09',
        incomingMessage:
          'We can revisit the seat tier, though our legal team still needs clarity on the annual lock-in clause.',
        latencyLabel: '14 min reply · z = +0.24',
        simple: {
          mood: 'Cautious but open',
          trend: 'Steady engagement',
          recommendedMove: 'Ask one targeted clarifying question',
          oneLiner:
            'Keep momentum calm and narrow the discussion to the single clause blocking approval.',
          suggestedReply:
            'Makes sense to keep legal aligned. Which exact fallback term on the annual lock-in would let them sign off this week?',
          avoid: 'Avoid bundling pricing discounts before isolating the legal constraint.',
        },
        advanced: {
          archetype: 'guarded_defensive',
          actionId: 'direct_clarify',
          confidence: '0.79',
          expectedUtility: '+1.18',
          lsmScore: '0.74',
          deltaAlert: 'ΔDirectness +0.11 · ΔTrust +0.06',
          equation: 'Q(s,a) = Q₀ + 0.40·Directness + 0.25·LSM',
          vector: [
            { label: 'Valence', value: 0.53 },
            { label: 'Arousal', value: 0.42 },
            { label: 'Engage', value: 0.67 },
            { label: 'Direct', value: 0.72 },
            { label: 'Trust', value: 0.48 },
          ],
        },
      },
      {
        id: 'async',
        label: 'Async Team Check-in',
        contextTag: 'WORK · TURN 04',
        incomingMessage: 'Sure, will look later.',
        latencyLabel: '192 min reply · z = +2.15',
        simple: {
          mood: 'Low bandwidth / stretched',
          trend: 'Slowing response cadence',
          recommendedMove: 'Give room & keep it effortless',
          oneLiner:
            'A long reply gap plus four words signals overload — offer an easy out with zero follow-up pressure.',
          suggestedReply:
            'No rush at all — whenever you get a spare block tomorrow works, or happy to move this to Monday.',
          avoid: 'Do not send a multi-paragraph follow-up or stacked questions.',
        },
        advanced: {
          archetype: 'withdrawn_low_bandwidth',
          actionId: 'strategic_space',
          confidence: '0.83',
          expectedUtility: '+1.29',
          lsmScore: '0.52',
          deltaAlert: 'ΔEngagement -0.31 · Latency z +2.15',
          equation: 'Q(s,a) = Q₀ + 0.45·LatencyZ - 0.30·Engagement',
          vector: [
            { label: 'Valence', value: 0.46 },
            { label: 'Arousal', value: 0.21 },
            { label: 'Engage', value: 0.22 },
            { label: 'Direct', value: 0.58 },
            { label: 'Trust', value: 0.56 },
          ],
        },
      },
    ],
  },
  brand: {
    lightTab: 'Light Lockup',
    darkTab: 'Dark Lockup',
    badgeTab: 'App Icon',
    showGrid: 'Show Grid',
    hideGrid: 'Hide Grid',
    specLine: '36×36 Grid · 1.55px Channel · Plus Jakarta Sans -0.035em',
    copySvg: 'Copy SVG',
    copiedSvg: 'SVG Copied',
    downloadSvg: 'Download SVG',
    eyebrow: 'Brand Identity',
    title: 'Harmonic Phase Monogram',
    body: 'The Cadence mark distills conversational turn-taking into an open geometric "C" built from two counter-sweeping phase arcs and an aligned equilibrium beat—staying legible from a 16px browser tab to large format.',
    row1: 'Outer Call Arc',
    row2: 'Inner Response Arc',
    row3: 'Equilibrium Node',
    row3Val: 'x 29.08 aligned · 1.55px clearance',
  },
};

function mergeLanding(
  base: LandingLocalePack,
  patch: {
    nav?: Partial<LandingLocalePack['nav']>;
    hero?: Partial<LandingLocalePack['hero']>;
    why?: Partial<LandingLocalePack['why']>;
    useCases?: Partial<LandingLocalePack['useCases']>;
    howItWorks?: Partial<LandingLocalePack['howItWorks']>;
    devApi?: Partial<LandingLocalePack['devApi']>;
    closing?: Partial<LandingLocalePack['closing']>;
    footer?: Partial<LandingLocalePack['footer']>;
    preview?: Partial<LandingLocalePack['preview']>;
    brand?: Partial<LandingLocalePack['brand']>;
  }
): LandingLocalePack {
  return {
    nav: { ...base.nav, ...(patch.nav ?? {}) },
    hero: { ...base.hero, ...(patch.hero ?? {}) },
    why: { ...base.why, ...(patch.why ?? {}) },
    useCases: { ...base.useCases, ...(patch.useCases ?? {}) },
    howItWorks: { ...base.howItWorks, ...(patch.howItWorks ?? {}) },
    devApi: { ...base.devApi, ...(patch.devApi ?? {}) },
    closing: { ...base.closing, ...(patch.closing ?? {}) },
    footer: { ...base.footer, ...(patch.footer ?? {}) },
    preview: { ...base.preview, ...(patch.preview ?? {}) },
    brand: { ...base.brand, ...(patch.brand ?? {}) },
  };
}

export const LANDING_I18N: Record<LanguageCode, LandingLocalePack> = {
  en: EN_LANDING,
  es: mergeLanding(EN_LANDING, {
    nav: { whyCadence: 'Por qué Cadence', useCases: 'Casos de Uso', howItWorks: 'Cómo Funciona', apiSandbox: 'API y Sandbox', openWorkbench: 'Abrir Workbench' },
    hero: {
      eyebrow: 'Dinámica Conversacional · Motor de Política Markov',
      headline: 'Lee la trayectoria de una conversación, no solo su último mensaje.',
      subheadline: 'Cadence mide cambios emocionales, pausas de respuesta y sintonía lingüística en hilos de varios turnos—devolviendo guía clara para responder y matemática Markov auditable para humanos y agentes de IA.',
      ctaPrimary: 'Abrir Workbench',
      ctaSecondary: 'Por qué creamos Cadence',
      languageLabel: 'Idioma',
      features: ['Modos Simple y Avanzado', 'Vectores 5D', 'Sandbox de Fórmulas', 'Grafo Markov D3', '10 Idiomas Globales', 'API REST'],
    },
    why: {
      eyebrow: '01 · Por qué se creó Cadence',
      heading: 'Diseñado para reemplazar corazonadas y cajas negras por dinámica legible.',
      body: 'La mayoría de las herramientas reducen una conversación a positivo/negativo o improvisan consejos con un modelo opaco. Ninguna explica por qué sube la tensión ni cómo una regla cambia la siguiente respuesta.',
      card1Title: 'Trayectoria sobre Instantáneas',
      card1Body: 'Un "Luego lo veo" tras 3 horas significa algo muy distinto que en 30 segundos. El suavizado Dual-EMA compara cada turno con su línea base habitual.',
      card2Title: 'Un Motor, Dos Niveles de Lectura',
      card2Body: 'Lee un consejo directo en modo Simple sin matemática de Markov, o cambia a modo Avanzado para inspeccionar cada peso, z-score y matriz de transición.',
      card3Title: 'Políticas Editables y Portátiles',
      card3Body: 'Cadence expone la ecuación exacta de utilidad, permite editarla visualmente en el Sandbox y exportar configuraciones JSON listas para tu servidor.',
    },
    useCases: {
      eyebrow: '02 · Para qué sirve Cadence',
      heading: 'Hecho para desarrolladores de agentes IA, conversaciones reales y modelado conductual.',
      c1Eyebrow: '01 · DESARROLLO IA Y GUARDRAILS',
      c1Title: 'Da a tus agentes conversacionales conciencia situacional determinista antes de responder.',
      c1P1Title: 'Guardrails Previos', c1P1Body: 'Detecta subida de tensión o caída de confianza antes de que el LLM responda a la defensiva.',
      c1P2Title: 'Puntuación Determinista', c1P2Body: 'Matemática reproducible e inspeccionable: la misma conversación siempre produce las mismas etiquetas.',
      c1P3Title: 'Hooks de Política', c1P3Body: 'Inyecta tus propios términos y recompensas directamente en el JSON.',
      c2Eyebrow: '02 · CONVERSACIÓN Y NEGOCIACIÓN',
      c2Title: 'Navega negociaciones tensas, escalaciones de soporte e hilos asíncronos.',
      c2Body: 'Pega o importa chats reales para detectar si alguien se retrae, marca límites o busca consenso. El modo Simple entrega un movimiento claro y un borrador listo.',
      c2Row1: 'Desescalada de conflictos', c2Row2: 'Ritmo con colegas saturados', c2Row3: 'Desbloquear decisiones',
      c3Eyebrow: '03 · SANDBOX DE FÓRMULAS Y SIMULACIÓN',
      c3Title: 'Diseña políticas de reacción visualmente y prueba cómo evoluciona el diálogo.',
      c3Body: 'Arrastra variables al constructor de ecuaciones, carga plantillas (Negociación Firme, Buscar Consenso, Recopilar Datos), explora el grafo D3.js y simula 4 turnos.',
      c4Eyebrow: '04 · NLP MULTILINGÜE Y CONFIGS PORTÁTILES',
      c4Title: 'Úsalo en diez idiomas y comparte modelos afinados en JSON.',
      c4Body: 'Cadence traduce su interfaz, consejos y borradores a diez idiomas e incluye léxicos iniciales para cada uno, con árabe RTL y segmentación CJK. La puntuación está más desarrollada en inglés. Exportación/importación JSON en un clic.',
    },
    howItWorks: {
      eyebrow: '03 · Cómo funciona Cadence',
      heading: 'De texto crudo y marcas de tiempo a una respuesta calibrada.',
      stepPrefix: 'PASO',
      s1Title: 'Extraer Señales del Turno', s1Body: 'Evalúa 5 dimensiones (valencia, activación, implicación, franqueza, confianza), sincronía de estilo (tipo LIWC) y latencia.',
      s2Title: 'Rastrear Deriva Dual-EMA', s2Body: 'Mantiene un estado rápido (α=0.5) frente a una línea base lenta (α=0.05) según el contexto.',
      s3Title: 'Modelar Transiciones Markov', s3Body: 'Mapea trayectorias entre 5 arquetipos con suavizado de Laplace y grafo en vivo.',
      s4Title: 'Ordenar Política Óptima', s4Body: 'Evalúa 6 estrategias según tu meta o regla del Sandbox y devuelve guía clara o JSON.',
    },
    devApi: {
      eyebrow: '04 · API y Sandbox de Fórmulas',
      heading: 'Lleva telemetría conductual en tiempo real directo a tu arquitectura.',
      row1Label: 'Endpoints', row2Label: 'Biblioteca de Plantillas', row2Value: 'Negociación Firme · Consenso · Recopilar Datos',
      row3Label: 'Portabilidad', row3Value: 'Exportar e importar JSON completo de Markov + Fórmula',
      cta: 'Probar en Workbench', copyCurl: 'Copiar cURL', copied: 'Copiado', responsePayload: 'Respuesta JSON',
    },
    closing: {
      heading: 'Empieza en modo Simple o Avanzado — cambia cuando quieras.',
      body: 'Explora hilos precargados, pega tu historial de chat, personaliza reglas en el Sandbox o prueba la API REST en 10 idiomas.',
      cta: 'Entrar al Workbench',
    },
    footer: { tagline: 'Dinámica conversacional, modelado de Markov e inteligencia de respuesta.' },
    preview: {
      simpleLabel: 'Simple', advancedLabel: 'Avanzado', currentRead: 'Lectura Actual', recommendedMove: 'Mejor Movimiento', plainGuidance: 'Guía Clara de Respuesta', suggestedReply: 'Borrador Sugerido', archetype: 'Arquetipo', policyAction: 'Acción Política', confidence: 'Confianza', lsmLabel: 'LSM 9-Cat', vectorTitle: 'Vector de Estado 5D Corto Plazo', activeUtilityTerm: 'Término Activo',
      scenarios: [
        {
          id: 'escalation', label: 'Guardrail de Soporte IA', contextTag: 'CONFLICTO · TURNO 06',
          incomingMessage: 'Es la tercera vez que falla la exportación antes de la junta. ¿Por qué nadie se hace cargo?',
          latencyLabel: '1.2 min · z = -1.18',
          simple: { mood: 'Frustrado y urgente', trend: 'Tensión en aumento', recommendedMove: 'Calmar y fijar siguiente paso', oneLiner: 'Reconoce la presión del plazo primero, evita excusas y da una hora exacta con responsable.', suggestedReply: 'Tiene toda la razón en señalarlo antes de su junta. Ya estoy revisando los registros y le confirmo la solución a las 14:15.', avoid: 'No expliques causas internas antes de confirmar propiedad.' },
          advanced: EN_LANDING.preview.scenarios[0].advanced,
        },
        {
          id: 'negotiation', label: 'Negociación Proveedor', contextTag: 'TRABAJO · TURNO 09',
          incomingMessage: 'Podemos revisar el nivel de licencias, pero legal aún necesita claridad sobre la cláusula anual.',
          latencyLabel: '14 min · z = +0.24',
          simple: { mood: 'Cauteloso pero abierto', trend: 'Implicación estable', recommendedMove: 'Hacer una pregunta directa precisa', oneLiner: 'Mantén la calma y enfoca el intercambio en la única cláusula que bloquea la firma.', suggestedReply: 'Tiene sentido alinear a legal. ¿Qué ajuste exacto en la cláusula anual permitiría aprobar esta semana?', avoid: 'Evita mezclar descuentos antes de aislar el punto legal.' },
          advanced: EN_LANDING.preview.scenarios[1].advanced,
        },
        {
          id: 'async', label: 'Seguimiento Asíncrono', contextTag: 'TRABAJO · TURNO 04',
          incomingMessage: 'Claro, luego lo veo.',
          latencyLabel: '192 min · z = +2.15',
          simple: { mood: 'Poca energía / saturado', trend: 'Ritmo de respuesta lento', recommendedMove: 'Dar espacio sin presión', oneLiner: 'Una demora larga con cuatro palabras indica saturación — ofrece margen sin insistir.', suggestedReply: 'Sin prisa — cuando tengas un hueco mañana funciona perfecto, o lo movemos al lunes.', avoid: 'No envíes un mensaje largo ni varias preguntas seguidas.' },
          advanced: EN_LANDING.preview.scenarios[2].advanced,
        },
      ],
    },
    brand: { lightTab: 'Claro', darkTab: 'Oscuro', badgeTab: 'Icono App', showGrid: 'Mostrar Cuadrícula', hideGrid: 'Ocultar Cuadrícula', copySvg: 'Copiar SVG', copiedSvg: 'SVG Copiado', downloadSvg: 'Descargar SVG', eyebrow: 'Identidad de Marca', title: 'Monograma de Fase Armónica', body: 'El símbolo de Cadence condensa los turnos conversacionales en una "C" geométrica formada por dos arcos opuestos y un nodo de equilibrio alineado.' },
  }),
  fr: mergeLanding(EN_LANDING, {
    nav: { whyCadence: 'Pourquoi Cadence', useCases: 'Cas d’Usage', howItWorks: 'Fonctionnement', apiSandbox: 'API & Sandbox', openWorkbench: 'Ouvrir Workbench' },
    hero: {
      eyebrow: 'Dynamique Conversationnelle · Moteur Markov',
      headline: 'Lisez la trajectoire d’une conversation, pas seulement son dernier message.',
      subheadline: 'Cadence mesure les variations émotionnelles, les délais de réponse et l’alignement linguistique—offrant des conseils clairs et des mathématiques de décision Markov auditables pour humains et agents IA.',
      ctaPrimary: 'Ouvrir Workbench', ctaSecondary: 'Pourquoi Cadence', languageLabel: 'Langue',
      features: ['Modes Simple & Avancé', 'Vecteurs 5D', 'Formula Sandbox', 'Graphe Markov D3', '10 Langues', 'API REST'],
    },
    why: {
      eyebrow: '01 · Pourquoi Cadence', heading: 'Remplacer l’intuition et les scores opaques par une dynamique lisible.',
      card1Title: 'Trajectoire plutôt qu’Instantané', card2Title: 'Un Moteur, Deux Niveaux de Lecture',
      card2Body: 'Lisez un conseil clair en mode Simple sans maths Markov—ou passez en mode Avancé pour inspecter chaque poids, z-score et transition.',
      card3Title: 'Politiques Éditables et Portables',
    },
    useCases: { eyebrow: '02 · Cas d’Usage', heading: 'Conçu pour les builders d’agents IA, les échanges réels et la modélisation.' },
    howItWorks: { eyebrow: '03 · Fonctionnement', heading: 'Du texte brut et des horaires vers la meilleure réponse.', stepPrefix: 'ÉTAPE' },
    devApi: { eyebrow: '04 · API & Sandbox', cta: 'Tester dans Workbench', copyCurl: 'Copier cURL', copied: 'Copié', responsePayload: 'Réponse JSON' },
    closing: { heading: 'Démarrez en mode Simple ou Avancé — basculez à tout moment.', cta: 'Accéder au Workbench' },
    preview: {
      simpleLabel: 'Simple', advancedLabel: 'Avancé', currentRead: 'Lecture Actuelle', recommendedMove: 'Action Recommandée', plainGuidance: 'Conseil Clair', suggestedReply: 'Réponse Suggérée', archetype: 'Archétype', policyAction: 'Action', confidence: 'Confiance', vectorTitle: 'Vecteur d’État 5D',
      scenarios: [
        {
          id: 'escalation', label: 'Garde-fou Support IA', contextTag: 'CONFLIT · TOUR 06',
          incomingMessage: 'C’est la troisième fois que l’export échoue avant notre comité. Pourquoi personne ne gère ça ?',
          latencyLabel: '1,2 min · z = -1,18',
          simple: { mood: 'Frustré et urgent', trend: 'Tension en hausse', recommendedMove: 'Désamorcer & fixer l’étape', oneLiner: 'Reconnaissez la pression d’abord et donnez une heure précise de résolution.', suggestedReply: 'Vous avez raison de le signaler avant le comité. J’analyse les journaux maintenant et confirme le correctif à 14h15.', avoid: 'N’expliquez pas la cause interne avant d’assumer la prise en charge.' },
          advanced: EN_LANDING.preview.scenarios[0].advanced,
        },
        {
          id: 'negotiation', label: 'Négociation Fournisseur', contextTag: 'TRAVAIL · TOUR 09',
          incomingMessage: 'Nous pouvons revoir le palier de licences, mais le juridique demande des précisions sur la clause annuelle.',
          latencyLabel: '14 min · z = +0,24',
          simple: { mood: 'Prudent mais ouvert', trend: 'Engagement stable', recommendedMove: 'Poser une question ciblée', oneLiner: 'Gardez le cap calmement sur la seule clause qui bloque la validation.', suggestedReply: 'C’est logique pour le juridique. Quel libellé précis sur la clause annuelle permettrait de signer cette semaine ?', avoid: 'Évitez de remiser le prix avant d’isoler le point juridique.' },
          advanced: EN_LANDING.preview.scenarios[1].advanced,
        },
        {
          id: 'async', label: 'Point Équipe Asynchrone', contextTag: 'TRAVAIL · TOUR 04',
          incomingMessage: 'Oui, je regarderai plus tard.',
          latencyLabel: '192 min · z = +2,15',
          simple: { mood: 'Bande passante faible', trend: 'Cadence ralentie', recommendedMove: 'Donner de l’espace', oneLiner: 'Un long délai plus cinq mots signalent une surcharge — offrez de la marge sans pression.', suggestedReply: 'Aucune urgence — quand vous aurez un créneau demain, ou lundi sans problème.', avoid: 'N’envoyez pas un long pavé ni plusieurs questions.' },
          advanced: EN_LANDING.preview.scenarios[2].advanced,
        },
      ],
    },
    brand: { lightTab: 'Clair', darkTab: 'Sombre', badgeTab: 'Icône App', showGrid: 'Afficher Grille', hideGrid: 'Masquer Grille', copySvg: 'Copier SVG', copiedSvg: 'SVG Copié', downloadSvg: 'Télécharger SVG', eyebrow: 'Identité Visuelle', title: 'Monogramme de Phase Harmonique' },
  }),
  de: mergeLanding(EN_LANDING, {
    nav: { whyCadence: 'Warum Cadence', useCases: 'Anwendungsfälle', howItWorks: 'Funktionsweise', apiSandbox: 'API & Sandbox', openWorkbench: 'Workbench Öffnen' },
    hero: {
      eyebrow: 'Gesprächsdynamik · Markov-Policy-Engine',
      headline: 'Erfassen Sie die Flugbahn eines Gesprächs, nicht nur die letzte Zeile.',
      subheadline: 'Cadence misst Stimmungsverschiebungen, Antwortzeiten und Sprachsynchronität—und liefert klare Handlungsempfehlungen sowie prüfbare Markov-Mathematik für Menschen und KI-Agenten.',
      ctaPrimary: 'Workbench Öffnen', ctaSecondary: 'Warum Cadence', languageLabel: 'Sprache',
      features: ['Simple & Advanced Modi', '5D-Zustandsvektoren', 'Formel-Sandbox', 'D3 Markov-Graph', '10 Sprachen', 'REST API'],
    },
    why: { eyebrow: '01 · Warum Cadence entwickelt wurde', card2Title: 'Ein Motor, zwei Komplexitätsstufen', card2Body: 'Lesen Sie klare Antworten im Simple-Modus ohne Markov-Mathematik – oder wechseln Sie in den Advanced-Modus für volle Gewichte und Übergangsmatrizen.' },
    useCases: { eyebrow: '02 · Einsatzbereiche', heading: 'Für KI-Agenten-Entwickler, Live-Gespräche und Verhaltensmodelle.' },
    howItWorks: { eyebrow: '03 · So funktioniert Cadence', stepPrefix: 'SCHRITT' },
    devApi: { eyebrow: '04 · API & Formel-Sandbox', cta: 'In Workbench testen', copyCurl: 'cURL kopieren', copied: 'Kopiert' },
    closing: { heading: 'Starten Sie im Simple- oder Advanced-Modus — jederzeit wechselbar.', cta: 'Zur Cadence Workbench' },
    preview: {
      simpleLabel: 'Simple', advancedLabel: 'Advanced', currentRead: 'Aktuelle Lage', recommendedMove: 'Empfohlener Schritt', plainGuidance: 'Klare Empfehlung', suggestedReply: 'Antwortvorschlag',
      scenarios: [
        {
          id: 'escalation', label: 'KI-Support Guardrail', contextTag: 'KONFLIKT · ZUG 06',
          incomingMessage: 'Der Abrechnungsexport ist vor der Vorstandssitzung zum dritten Mal fehlgeschlagen. Warum kümmert sich niemand?',
          latencyLabel: '1,2 Min · z = -1,18',
          simple: { mood: 'Frustriert und dringend', trend: 'Steigende Spannung', recommendedMove: 'Deeskalieren & Zeitpunkt nennen', oneLiner: 'Bestätigen Sie zuerst den Zeitdruck und nennen Sie eine feste Uhrzeit für das Update.', suggestedReply: 'Verständlich, dass das vor der Sitzung drängt. Ich prüfe die Logs jetzt und melde den Fix um 14:15 Uhr.', avoid: 'Keine technischen Ausreden vor der Verantwortungsübernahme.' },
          advanced: EN_LANDING.preview.scenarios[0].advanced,
        },
        {
          id: 'negotiation', label: 'Anbieter-Verhandlung', contextTag: 'ARBEIT · ZUG 09',
          incomingMessage: 'Wir können die Lizenzstufe anpassen, aber unsere Rechtsabteilung braucht Klarheit zur Jahresbindung.',
          latencyLabel: '14 Min · z = +0,24',
          simple: { mood: 'Vorsichtig, aber offen', trend: 'Stabiles Engagement', recommendedMove: 'Eine gezielte Klärungsfrage stellen', oneLiner: 'Bleiben Sie ruhig und fokussieren Sie auf die eine offene Vertragsklausel.', suggestedReply: 'Sinnvoll, Legal einzubinden. Welche konkrete Formulierung zur Jahresbindung würde diese Woche passen?', avoid: 'Keine Rabatte bündeln, bevor der Rechtspunkt geklärt ist.' },
          advanced: EN_LANDING.preview.scenarios[1].advanced,
        },
        {
          id: 'async', label: 'Asynchroner Check-in', contextTag: 'ARBEIT · ZUG 04',
          incomingMessage: 'Klar, schaue später rein.',
          latencyLabel: '192 Min · z = +2,15',
          simple: { mood: 'Wenig Kapazität', trend: 'Langsamere Antworten', recommendedMove: 'Raum geben & Druck nehmen', oneLiner: 'Lange Pause plus kurze Antwort zeigt Überlastung — bieten Sie Entlastung an.', suggestedReply: 'Kein Stress — morgen wenn Luft ist passt völlig, sonst gern am Montag.', avoid: 'Keine langen Rückfragen senden.' },
          advanced: EN_LANDING.preview.scenarios[2].advanced,
        },
      ],
    },
    brand: { lightTab: 'Hell', darkTab: 'Dunkel', badgeTab: 'App-Icon', showGrid: 'Raster zeigen', hideGrid: 'Raster ausblenden', copySvg: 'SVG kopieren', copiedSvg: 'Kopiert', downloadSvg: 'SVG laden' },
  }),
  pt: mergeLanding(EN_LANDING, {
    nav: { whyCadence: 'Por que Cadence', useCases: 'Casos de Uso', howItWorks: 'Como Funciona', apiSandbox: 'API & Sandbox', openWorkbench: 'Abrir Workbench' },
    hero: {
      eyebrow: 'Dinâmica Conversacional · Motor Markov',
      headline: 'Leia a trajetória da conversa, não apenas a última mensagem.',
      subheadline: 'Cadence mede mudanças emocionais, intervalos de resposta e alinhamento linguístico—entregando orientação clara e matemática Markov auditável para humanos e agentes de IA.',
      ctaPrimary: 'Abrir Workbench', ctaSecondary: 'Por que foi criado', languageLabel: 'Idioma',
      features: ['Modos Simples e Avançado', 'Vetores 5D', 'Sandbox de Fórmulas', 'Grafo Markov D3', '10 Idiomas', 'API REST'],
    },
    closing: { heading: 'Comece no modo Simples ou Avançado — alterne quando quiser.', cta: 'Entrar no Workbench' },
    preview: { ...EN_LANDING.preview, simpleLabel: 'Simples', advancedLabel: 'Avançado', currentRead: 'Leitura Atual', recommendedMove: 'Melhor Movimento', plainGuidance: 'Orientação Clara', suggestedReply: 'Sugestão de Resposta' },
  }),
  it: mergeLanding(EN_LANDING, {
    nav: { whyCadence: 'Perché Cadence', useCases: 'Casi d’Uso', howItWorks: 'Come Funziona', apiSandbox: 'API & Sandbox', openWorkbench: 'Apri Workbench' },
    hero: {
      eyebrow: 'Dinamica Conversazionale · Motore Markov',
      headline: 'Leggi la traiettoria di una conversazione, non solo l’ultimo messaggio.',
      subheadline: 'Cadence misura variazioni emotive, tempi di risposta e allineamento linguistico—restituendo consigli chiari e matematica decisionale di Markov ispezionabile per persone e agenti AI.',
      ctaPrimary: 'Apri Workbench', ctaSecondary: 'Perché Cadence', languageLabel: 'Lingua',
      features: ['Modalità Semplice e Avanzata', 'Vettori 5D', 'Formula Sandbox', 'Grafo Markov D3', '10 Lingue', 'API REST'],
    },
    closing: { heading: 'Inizia in modalità Semplice o Avanzata — cambia quando vuoi.', cta: 'Apri Cadence Workbench' },
    preview: { ...EN_LANDING.preview, simpleLabel: 'Semplice', advancedLabel: 'Avanzato', currentRead: 'Lettura Attuale', recommendedMove: 'Mossa Consigliata', plainGuidance: 'Guida Chiara', suggestedReply: 'Risposta Suggerita' },
  }),
  ja: mergeLanding(EN_LANDING, {
    nav: { whyCadence: '開発背景', useCases: '活用例', howItWorks: '仕組み', apiSandbox: 'API・サンドボックス', openWorkbench: 'Workbenchを開く' },
    hero: {
      eyebrow: '会話ダイナミクス · マルコフ方策エンジン',
      headline: '最後の一文だけでなく、会話全体の軌跡を読み解く。',
      subheadline: 'Cadenceは複数ターンの感情変化・返信間隔・言語スタイル同調を計測し、明確な返信アドバイスと検証可能なマルコフ数理モデルを人間とAIエージェントに提供します。',
      ctaPrimary: 'Workbenchを開く', ctaSecondary: '開発理由を見る', languageLabel: '言語',
      features: ['シンプル / アドバンス切替', '5D状態ベクトル', '数式サンドボックス', 'D3マルコフグラフ', '10言語対応', 'REST API'],
    },
    why: {
      eyebrow: '01 · なぜCadenceを作ったか',
      heading: '勘やブラックボックスな感情スコアを、説明可能なダイナミクスへ。',
      card1Title: '瞬間ではなく軌跡を見る',
      card2Title: 'ひとつのエンジン、2つの難易度',
      card2Body: 'シンプルモードではマルコフ数式なしで明確な次の一手を表示し、アドバンスモードでは全重み・Zスコア・遷移行列を詳しく検証できます。',
      card3Title: '編集・監査・ホスティング可能な方策',
    },
    useCases: { eyebrow: '02 · 活用シーン', heading: 'AIエージェント開発、実務の対話支援、行動モデリングのために。' },
    howItWorks: { eyebrow: '03 · Cadenceの仕組み', heading: '生テキストと時刻から最適な次の一手へ。', stepPrefix: 'STEP' },
    devApi: { eyebrow: '04 · API・数式サンドボックス', cta: 'Workbenchで試す', copyCurl: 'cURLをコピー', copied: 'コピー済み', responsePayload: 'レスポンス例' },
    closing: { heading: 'シンプルまたはアドバンスモードで開始 — いつでも切替可能。', cta: 'Cadence Workbenchへ' },
    footer: { tagline: '会話ダイナミクス・マルコフ遷移モデリング・返信インテリジェンス' },
    preview: {
      simpleLabel: 'シンプル', advancedLabel: 'アドバンス', currentRead: '現在の状態', recommendedMove: '推奨アクション', plainGuidance: '返信の要点', suggestedReply: '返信案', archetype: 'アーキタイプ', policyAction: '方策行動', confidence: '確信度', vectorTitle: '5D短期状態ベクトル', activeUtilityTerm: '有効な効用項',
      scenarios: [
        {
          id: 'escalation', label: 'AIサポート制御', contextTag: '対立 · TURN 06',
          incomingMessage: '取締役会前の請求エクスポート失敗はこれで3回目です。なぜ誰も責任を取らないのですか？',
          latencyLabel: '1.2分返信 · z = -1.18',
          simple: { mood: '苛立ち・緊急', trend: '基準より緊張上昇', recommendedMove: '緊張を和らげ時刻を明示', oneLiner: 'まず期限のプレッシャーを受け止め、言い訳を避けて担当時刻を1つ約束しましょう。', suggestedReply: '取締役会前にご不便をおかけし申し訳ありません。今ログを確認しており、14:15までに修正状況をご報告します。', avoid: '責任の所在を伝える前に内部原因を説明しないでください。' },
          advanced: EN_LANDING.preview.scenarios[0].advanced,
        },
        {
          id: 'negotiation', label: '取引先との交渉', contextTag: '業務 · TURN 09',
          incomingMessage: 'ライセンス枠は見直せますが、法務が年間縛り条項の明確化を求めています。',
          latencyLabel: '14分返信 · z = +0.24',
          simple: { mood: '慎重だが前向き', trend: '安定した関与', recommendedMove: '的を絞った確認質問', oneLiner: '落ち着いたペースを保ち、承認を止めている条項1点だけに焦点を当てましょう。', suggestedReply: '法務確認は重要です。年間契約条項のどの条件が整えば今週承認いただけそうでしょうか？', avoid: '法務条件を切り分ける前に価格割引を混ぜないでください。' },
          advanced: EN_LANDING.preview.scenarios[1].advanced,
        },
        {
          id: 'async', label: '非同期チェックイン', contextTag: '業務 · TURN 04',
          incomingMessage: '了解、あとで見ます。',
          latencyLabel: '192分返信 · z = +2.15',
          simple: { mood: '余力少なめ', trend: '返信ペース低下', recommendedMove: '余白を残し負担を減らす', oneLiner: '長い空白と短文は多忙のサインです。催促せず余裕ある選択肢を添えましょう。', suggestedReply: '急ぎませんので、明日お時間ある時か月曜への延期でも大丈夫です。', avoid: '長文の追撃や連続質問は送らないでください。' },
          advanced: EN_LANDING.preview.scenarios[2].advanced,
        },
      ],
    },
    brand: { lightTab: 'ライト', darkTab: 'ダーク', badgeTab: 'アイコン', showGrid: 'グリッド表示', hideGrid: 'グリッド非表示', copySvg: 'SVGコピー', copiedSvg: 'コピー済み', downloadSvg: 'SVG保存', eyebrow: 'ブランドアイデンティティ', title: 'ハーモニック位相モノグラム' },
  }),
  zh: mergeLanding(EN_LANDING, {
    nav: { whyCadence: '设计初衷', useCases: '应用场景', howItWorks: '工作原理', apiSandbox: 'API 与沙盒', openWorkbench: '打开工作台' },
    hero: {
      eyebrow: '对话动力学 · 马尔可夫策略引擎',
      headline: '读懂整段对话的走向，而不只是最后一句。',
      subheadline: 'Cadence 量化多轮对话中的情绪漂移、回复延迟与语言同步度，为人类与 AI 智能体同时提供清晰回复建议和可审计的马尔可夫决策数学。',
      ctaPrimary: '打开工作台', ctaSecondary: '为什么打造 Cadence', languageLabel: '语言',
      features: ['简洁 / 高级模式', '5D 状态向量', '公式沙盒', 'D3 马尔可夫图', '10 种全球语言', 'REST API'],
    },
    why: {
      eyebrow: '01 · 为什么打造 Cadence',
      heading: '用可解释的状态动力学，取代猜测与黑盒情感打分。',
      card1Title: '轨迹优于单点快照',
      card2Title: '一套引擎，两种复杂度视图',
      card2Body: '在简洁模式下无需接触马尔可夫数学即可阅读清晰建议；切换到高级模式即可审查每个权重、Z 分数和状态转移矩阵。',
      card3Title: '可编辑、可审计、可随处部署的策略',
    },
    useCases: { eyebrow: '02 · 应用场景', heading: '专为 AI 智能体开发者、真实沟通与行为建模打造。' },
    howItWorks: { eyebrow: '03 · 工作原理', heading: '从原始文本与时间戳到精准的下一步策略。', stepPrefix: '步骤' },
    devApi: { eyebrow: '04 · API 与公式沙盒', cta: '在工作台中试用', copyCurl: '复制 cURL', copied: '已复制', responsePayload: '响应示例' },
    closing: { heading: '从简洁或高级模式开始——随时自由切换。', cta: '进入 Cadence 工作台' },
    footer: { tagline: '对话动力学、马尔可夫状态转移建模与回复智能引擎。' },
    preview: {
      simpleLabel: '简洁', advancedLabel: '高级', currentRead: '当前判断', recommendedMove: '推荐策略', plainGuidance: '清晰建议', suggestedReply: '建议回复草稿', archetype: '行为原型', policyAction: '策略动作', confidence: '置信度', vectorTitle: '5D 短期状态向量', activeUtilityTerm: '生效效用项',
      scenarios: [
        {
          id: 'escalation', label: 'AI 客服护栏', contextTag: '冲突 · 第 06 轮',
          incomingMessage: '董事会前账单导出已经第三次失败了，为什么一直没人负责？',
          latencyLabel: '1.2 分钟回复 · z = -1.18',
          simple: { mood: '沮丧且紧迫', trend: '紧张度高于基线', recommendedMove: '先降温并给出明确时间点', oneLiner: '先认可对方的时间压力，避免辩解，给出一个明确的负责时间节点。', suggestedReply: '理解您在董事会前的紧迫感。我现在正在调取导出日志，将在 14:15 前向您确认修复结果。', avoid: '在确认接手处理前不要先解释内部原因。' },
          advanced: EN_LANDING.preview.scenarios[0].advanced,
        },
        {
          id: 'negotiation', label: '商务谈判', contextTag: '工作 · 第 09 轮',
          incomingMessage: '我们可以重新评估席位档位，但法务团队仍需明确年度锁定条款。',
          latencyLabel: '14 分钟回复 · z = +0.24',
          simple: { mood: '谨慎但开放', trend: '参与度稳定', recommendedMove: '提出一个聚焦的澄清问题', oneLiner: '保持平稳节奏，把讨论聚焦在阻碍审批的那一项条款上。', suggestedReply: '法务把关很合理。关于年度锁定条款，哪一个具体备选措辞可以让贵方本周完成签署？', avoid: '在理清法务限制前先捆绑价格折扣。' },
          advanced: EN_LANDING.preview.scenarios[1].advanced,
        },
        {
          id: 'async', label: '异步团队同步', contextTag: '工作 · 第 04 轮',
          incomingMessage: '好的，晚点看。',
          latencyLabel: '192 分钟回复 · z = +2.15',
          simple: { mood: '精力有限 / 忙碌', trend: '回复节奏放缓', recommendedMove: '留出空间、降低回复负担', oneLiner: '超长等待加上简短四字通常代表过载——给对方留出轻松缓冲。', suggestedReply: '不着急——明天有空再看就行，或者推到周一沟通也可以。', avoid: '不要发送长段追问或连续多个问题。' },
          advanced: EN_LANDING.preview.scenarios[2].advanced,
        },
      ],
    },
    brand: { lightTab: '浅色版', darkTab: '深色版', badgeTab: '应用图标', showGrid: '显示网格', hideGrid: '隐藏网格', copySvg: '复制 SVG', copiedSvg: '已复制 SVG', downloadSvg: '下载 SVG', eyebrow: '品牌标识', title: '谐波相位徽标' },
  }),
  ko: mergeLanding(EN_LANDING, {
    nav: { whyCadence: '개발 배경', useCases: '활용 사례', howItWorks: '작동 원리', apiSandbox: 'API 및 샌드박스', openWorkbench: '워크벤치 열기' },
    hero: {
      eyebrow: '대화 역학 · 마르코프 정책 엔진',
      headline: '마지막 한 줄이 아니라, 대화의 궤적을 읽으세요.',
      subheadline: 'Cadence는 다중 턴 대화의 감정 변화, 응답 간격, 언어 스타일 동조도를 측정하여 사람과 AI 에이전트 모두에게 명확한 답변 가이드와 검증 가능한 마르코프 의사결정 수학을 제공합니다.',
      ctaPrimary: '워크벤치 열기', ctaSecondary: '개발 배경 보기', languageLabel: '언어',
      features: ['간편 / 고급 모드', '5D 상태 벡터', '수식 샌드박스', 'D3 마르코프 그래프', '10개 글로벌 언어', 'REST API'],
    },
    why: { eyebrow: '01 · 개발 이유', card2Title: '하나의 엔진, 두 가지 복잡도 모드', card2Body: '간편 모드에서는 마르코프 수식 없이 명확한 답장 가이드를 바로 확인하고, 고급 모드에서는 모든 가중치·Z-점수·전이 확률을 검증할 수 있습니다.' },
    useCases: { eyebrow: '02 · 활용 분야', heading: 'AI 에이전트 개발자, 실전 대화, 행동 모델링을 위해 설계되었습니다.' },
    howItWorks: { eyebrow: '03 · 작동 방식', stepPrefix: '단계' },
    devApi: { eyebrow: '04 · API 및 수식 샌드박스', cta: '워크벤치에서 체험', copyCurl: 'cURL 복사', copied: '복사됨' },
    closing: { heading: '간편 또는 고급 모드로 시작하고 언제든 전환하세요.', cta: 'Cadence 워크벤치 시작' },
    preview: {
      simpleLabel: '간편', advancedLabel: '고급', currentRead: '현재 상태', recommendedMove: '추천 전략', plainGuidance: '명확한 가이드', suggestedReply: '추천 답장 초안',
      scenarios: [
        {
          id: 'escalation', label: 'AI 고객지원 가드레일', contextTag: '갈등 · 06턴',
          incomingMessage: '이사회 보고 전에 청구 내보내기가 벌써 세 번째 실패했습니다. 왜 아무도 책임지지 않나요?',
          latencyLabel: '1.2분 응답 · z = -1.18',
          simple: { mood: '좌절 및 긴급함', trend: '기준 대비 긴장 상승', recommendedMove: '긴장 완화 및 완료 시각 고정', oneLiner: '먼저 마감 압박에 공감하고, 변명 없이 담당자 기준의 정확한 완료 시각을 제시하세요.', suggestedReply: '이사회 전에 불편을 드려 죄송합니다. 지금 즉시 내보내기 로그를 확인 중이며 오후 2시 15분까지 조치 결과를 확정해 드리겠습니다.', avoid: '책임을 확인하기 전에 내부 원인을 장황하게 설명하지 마세요.' },
          advanced: EN_LANDING.preview.scenarios[0].advanced,
        },
        {
          id: 'negotiation', label: '공급업체 협상', contextTag: '업무 · 09턴',
          incomingMessage: '좌석 등급은 재검토할 수 있지만 법무팀에서 연간 약정 조항에 대한 명확한 기준을 원합니다.',
          latencyLabel: '14분 응답 · z = +0.24',
          simple: { mood: '신중하지만 열려 있음', trend: '안정적 참여', recommendedMove: '핵심 쟁점 1개 명확화 질문', oneLiner: '차분한 흐름을 유지하며 승인을 막고 있는 단일 조항에만 집중하세요.', suggestedReply: '법무팀 검토가 중요하죠. 연간 약정 조항에서 어떤 구체적인 문구가 반영되면 이번 주 서명이 가능할까요?', avoid: '법무 조건을 분리하기 전에 가격 할인을 섞지 마세요.' },
          advanced: EN_LANDING.preview.scenarios[1].advanced,
        },
        {
          id: 'async', label: '비동기 팀 체크인', contextTag: '업무 · 04턴',
          incomingMessage: '네, 나중에 볼게요.',
          latencyLabel: '192분 응답 · z = +2.15',
          simple: { mood: '여유 부족 / 과부하', trend: '응답 속도 저하', recommendedMove: '여유를 주고 부담 줄이기', oneLiner: '긴 공백과 짧은 답장은 과부하 신호입니다 — 재촉 없이 편한 선택지를 주세요.', suggestedReply: '전혀 급하지 않습니다 — 내일 여유 되실 때 보시거나 월요일로 미뤄도 괜찮습니다.', avoid: '긴 후속 메시지나 연속 질문을 보내지 마세요.' },
          advanced: EN_LANDING.preview.scenarios[2].advanced,
        },
      ],
    },
    brand: { lightTab: '라이트', darkTab: '다크', badgeTab: '앱 아이콘', showGrid: '그리드 표시', hideGrid: '그리드 숨김', copySvg: 'SVG 복사', copiedSvg: '복사됨', downloadSvg: 'SVG 다운로드' },
  }),
  ar: mergeLanding(EN_LANDING, {
    nav: { whyCadence: 'لماذا Cadence', useCases: 'حالات الاستخدام', howItWorks: 'كيف يعمل', apiSandbox: 'واجهة API والمختبر', openWorkbench: 'افتح مساحة العمل' },
    hero: {
      eyebrow: 'ديناميكيات الحوار · محرك سياسة ماركوف',
      headline: 'اقرأ مسار المحادثة بالكامل، لا آخر جملة فيها فحسب.',
      subheadline: 'يقيس Cadence التحولات العاطفية وفجوات وقت الرد والتوافق اللغوي عبر المحادثات متعددة الأدوار—ليمنح البشر ووكلاء الذكاء الاصطناعي توجيهًا واضحًا للرد ورياضيات ماركوف قابلة للتدقيق.',
      ctaPrimary: 'افتح مساحة العمل', ctaSecondary: 'لماذا صُمم Cadence', languageLabel: 'اللغة',
      features: ['الوضع البسيط والمتقدم', 'متجهات الحالة 5D', 'مختبر الصيغ', 'رسم ماركوف D3', '10 لغات عالمية', 'واجهة REST API'],
    },
    why: {
      eyebrow: '01 · لماذا صُمم Cadence',
      heading: 'لاستبدال التخمين ومؤشرات المشاعر الغامضة بديناميكيات واضحة وقابلة للقراءة.',
      body: 'معظم الأدوات تختصر الحوار في تصنيف إيجابي/سلبي ثابت أو تطلب من نموذج غامض ارتجال النصيحة، دون توضيح سبب تصاعد التوتر أو أثر كل قاعدة على الخطوة التالية.',
      card1Title: 'المسار أهم من اللقطة اللحظية',
      card1Body: 'عبارة قصيرة بعد تأخر 3 ساعات تعني شيئًا مختلفًا تمامًا عن إرسالها خلال 30 ثانية. يقارن التنعيم المزدوج EMA كل رسالة بخط الأساس المعتاد للشخص نفسه.',
      card2Title: 'محرك واحد، مستويان للتعقيد',
      card2Body: 'اقرأ توصية واضحة ومسودة جاهزة في الوضع البسيط دون أي رياضيات—أو انتقل إلى الوضع المتقدم لفحص الأوزان ومصفوفات انتقال ماركوف.',
      card3Title: 'سياسات قابلة للتعديل والتشغيل في أي مكان',
      card3Body: 'يكشف Cadence معادلة التقييم كاملة، ويتيح تعديلها بالسحب والإفلات وتصدير إعدادات JSON محمولة لخادمك.',
    },
    useCases: {
      eyebrow: '02 · استخدامات Cadence',
      heading: 'مصمم لمطوري وكلاء الذكاء الاصطناعي، والحوارات الحية، والنمذجة السلوكية.',
      c1Eyebrow: '01 · تطوير الذكاء الاصطناعي وضوابط الوكلاء',
      c1Title: 'امنح الوكلاء الحواريين وعيًا سياقيًا حتميًا قبل توليد أي كلمة.',
      c2Eyebrow: '02 · الحوارات والتفاوض',
      c2Title: 'أدر المفاوضات المتوترة وتصعيدات الدعم والمحادثات غير المتزامنة بثقة.',
      c3Eyebrow: '03 · مختبر الصيغ والمحاكاة',
      c3Title: 'صمّم سياسات التفاعل بصريًا واختبر تطور المحادثة.',
      c4Eyebrow: '04 · 10 لغات عالمية وتصدير JSON',
      c4Title: 'استخدمه بعشر لغات وصدّر نماذجك المضبوطة بصيغة JSON.',
    },
    howItWorks: {
      eyebrow: '03 · كيف يعمل Cadence',
      heading: 'من النص الخام والطوابع الزمنية إلى خطوة تالية موزونة.',
      stepPrefix: 'الخطوة',
      s1Title: 'استخراج إشارات الرسالة',
      s2Title: 'تتبع الانحراف المزدوج EMA',
      s3Title: 'نمذجة انتقالات ماركوف',
      s4Title: 'ترتيب السياسة المثلى',
    },
    devApi: {
      eyebrow: '04 · واجهة API ومختبر الصيغ',
      heading: 'اسحب القياسات السلوكية الفورية مباشرة إلى تطبيقك.',
      cta: 'جرّب الآن في مساحة العمل', copyCurl: 'نسخ cURL', copied: 'تم النسخ', responsePayload: 'نموذج الاستجابة',
    },
    closing: {
      heading: 'ابدأ في الوضع البسيط أو المتقدم — وبدّل بينهما في أي وقت.',
      body: 'استكشف المحادثات الجاهزة، أو الصق سجل محادثتك، أو صمّم قواعدك في مختبر الصيغ بـ 10 لغات.',
      cta: 'ادخل إلى مساحة العمل',
    },
    footer: { tagline: 'ديناميكيات الحوار، نمذجة انتقالات ماركوف، وذكاء الردود.' },
    preview: {
      simpleLabel: 'بسيط', advancedLabel: 'متقدم', currentRead: 'القراءة الحالية', recommendedMove: 'الخطوة الموصى بها', plainGuidance: 'توجيه واضح للرد', suggestedReply: 'الرد المقترح', archetype: 'النمط', policyAction: 'إجراء السياسة', confidence: 'الثقة', lsmLabel: 'تطابق LIWC', vectorTitle: 'متجه الحالة قصيرة المدى 5D', activeUtilityTerm: 'حد المعادلة النشط',
      scenarios: [
        {
          id: 'escalation', label: 'حماية دعم الذكاء الاصطناعي', contextTag: 'توتر · رسالة 06',
          incomingMessage: 'هذه المرة الثالثة التي يفشل فيها تصدير الفواتير قبل اجتماع مجلس الإدارة. لماذا لا يتولى أحد المسؤولية؟',
          latencyLabel: 'رد خلال 1.2 د · z = -1.18',
          simple: { mood: 'محبط ومستعجل', trend: 'توتر متصاعد عن المعتاد', recommendedMove: 'تهدئة التوتر وتحديد موعد ملزم', oneLiner: 'اعترف بضغط الموعد أولاً، وتجنب الأعذار، وقدّم وقتًا محددًا للتأكيد.', suggestedReply: 'معك حق تمامًا في التنبيه قبل اجتماع المجلس. أراجع سجلات التصدير الآن وسأؤكد لك الإصلاح بحلول 2:15 مساءً.', avoid: 'لا تشرح الأسباب التقنية قبل تأكيد تولّي المسؤولية.' },
          advanced: EN_LANDING.preview.scenarios[0].advanced,
        },
        {
          id: 'negotiation', label: 'مفاوضة موردين', contextTag: 'عمل · رسالة 09',
          incomingMessage: 'يمكننا مراجعة باقة المقاعد، لكن الفريق القانوني ما زال يحتاج توضيحًا حول بند الالتزام السنوي.',
          latencyLabel: 'رد خلال 14 د · z = +0.24',
          simple: { mood: 'حذر لكنه منفتح', trend: 'تفاعل مستقر', recommendedMove: 'طرح سؤال توضيحي واحد محدد', oneLiner: 'حافظ على الهدوء وحصِر النقاش في البند الوحيد الذي يعطّل الموافقة.', suggestedReply: 'منطقي إشراك الفريق القانوني. ما الصياغة البديلة الدقيقة لبند الالتزام السنوي التي تتيح التوقيع هذا الأسبوع؟', avoid: 'تجنب خلط خصومات الأسعار قبل عزل العائق القانوني.' },
          advanced: EN_LANDING.preview.scenarios[1].advanced,
        },
        {
          id: 'async', label: 'متابعة غير متزامنة', contextTag: 'عمل · رسالة 04',
          incomingMessage: 'تمام، سأطلع عليه لاحقًا.',
          latencyLabel: 'رد خلال 192 د · z = +2.15',
          simple: { mood: 'طاقة منخفضة / مشغول', trend: 'تباطؤ إيقاع الردود', recommendedMove: 'منح مساحة دون ضغط', oneLiner: 'التأخر الطويل مع كلمات معدودة يشير للانشغال — امنحه مخرجًا مريحًا دون إلحاح.', suggestedReply: 'لا داعي للعجلة أبدًا — أي وقت يناسبك غدًا ممتاز، أو يمكننا تأجيله إلى الإثنين.', avoid: 'لا ترسل متابعة طويلة أو أسئلة متلاحقة.' },
          advanced: EN_LANDING.preview.scenarios[2].advanced,
        },
      ],
    },
    brand: { lightTab: 'نسخة فاتحة', darkTab: 'نسخة داكنة', badgeTab: 'أيقونة التطبيق', showGrid: 'إظهار الشبكة', hideGrid: 'إخفاء الشبكة', copySvg: 'نسخ SVG', copiedSvg: 'تم نسخ SVG', downloadSvg: 'تنزيل SVG', eyebrow: 'الهوية البصرية', title: 'شعار الطور التوافقي', body: 'يلخص شعار Cadence تبادل الأدوار في الحوار عبر حرف C هندسي مفتوح من قوسين متعاكسين ونقطة توازن محاذية.' },
  }),
};

// Fill strings that would otherwise fall back to English (see i18n-completions.ts).
Object.assign(LANDING_I18N, applyCompletions('LANDING', LANDING_I18N));
