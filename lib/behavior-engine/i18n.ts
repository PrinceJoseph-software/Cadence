import { applyCompletions } from './i18n-completions';
import { EXTRA_UI_TRANSLATIONS } from './i18n-locales-extra';
import type {
  ActionStrategyId,
  ArchetypeId,
  ContextType,
  LanguageCode,
  PolicyGoal,
} from './types';

export const LANGUAGE_STORAGE_KEY = 'cadence.language';

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  nativeName: string;
  englishName: string;
}> = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'fr', nativeName: 'Français', englishName: 'French' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic' },
];

export interface UIStrings {
  nav: {
    workbench: { simplified: string; technical: string };
    formulas: { simplified: string; technical: string };
    transitions: { simplified: string; technical: string };
    api: { simplified: string; technical: string };
    repo_spec: { simplified: string; technical: string };
  };
  toolbar: {
    threadSimplified: string;
    threadTechnical: string;
    goalSimplified: string;
    goalTechnical: string;
    importSimplified: string;
    importTechnical: string;
    reset: string;
    simplified: string;
    technical: string;
    decayTuning: string;
    languageLabel: string;
  };
  contexts: Record<ContextType, { simplified: string; technical: string }>;
  goals: Record<PolicyGoal, { simplified: string; technical: string }>;
  actions: Record<ActionStrategyId, { label: string; shortLabel: string }>;
  archetypes: Record<ArchetypeId, { label: string; shortLabel: string; plain: string }>;
  stream: {
    titleSimplified: string;
    titleTechnical: string;
    simTitleSimplified: string;
    simTitleTechnical: string;
    otherSimplified: string;
    otherTechnical: string;
    selfSimplified: string;
    selfTechnical: string;
    delaySimplified: string;
    delayTechnical: string;
    sendSimplified: string;
    sendTechnical: string;
    placeholderOtherSimplified: string;
    placeholderOtherTechnical: string;
    placeholderSelfSimplified: string;
    placeholderSelfTechnical: string;
  };
  plain: {
    currentVibe: string;
    direction: string;
    vsNormal: string;
    recommendedMove: string;
    suggestedReply: string;
    tryThisReply: string;
    copy: string;
    copied: string;
    lengthAndQuestion: string;
    toneGuidance: string;
    whatToAvoid: string;
    signalsTitle: string;
    signalsSubtitle: string;
    inspectTechnical: string;
    turnsAnalyzed: string;
    policyMatch: string;
    customEquationActive: string;
  };
  sandbox: {
    titleSimplified: string;
    titleTechnical: string;
    subtitleSimplified: string;
    subtitleTechnical: string;
    presetLibrary: string;
    customRule: string;
    customEquation: string;
    simulationSimplified: string;
    simulationTechnical: string;
    exportJson: string;
    importJson: string;
    copyJson: string;
    copiedJson: string;
    reset: string;
    applySimplified: string;
    applyTechnical: string;
    activeSimplified: string;
    activeTechnical: string;
    subTabSandboxSimplified: string;
    subTabSandboxTechnical: string;
    subTabWeightsSimplified: string;
    subTabWeightsTechnical: string;
    graphTitleSimplified: string;
    graphTitleTechnical: string;
    graphSubtitleSimplified: string;
    graphSubtitleTechnical: string;
    rankingsTitleSimplified: string;
    rankingsTitleTechnical: string;
    simPanelTitleSimplified: string;
    simPanelTitleTechnical: string;
    variablesTitleSimplified: string;
    variablesTitleTechnical: string;
    equationTitleSimplified: string;
    equationTitleTechnical: string;
  };
  quickProbes: Array<{
    simplifiedLabel: string;
    technicalLabel: string;
    sender: 'other' | 'self';
    delayMin: number;
    text: string;
  }>;
}

export const UI_TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: {
    nav: {
      workbench: { simplified: 'Summary', technical: 'Workbench' },
      formulas: { simplified: 'Tuning', technical: 'Formula Lab' },
      transitions: { simplified: 'Reply Outcomes', technical: 'Transitions' },
      api: { simplified: 'Connect & Run', technical: 'API & Pull' },
      repo_spec: { simplified: 'Code & Math', technical: 'Repo & Spec' },
    },
    toolbar: {
      threadSimplified: 'Conversation',
      threadTechnical: 'Thread',
      goalSimplified: 'Your Goal',
      goalTechnical: 'Policy Goal',
      importSimplified: 'Import Chat',
      importTechnical: 'Import Chat Log',
      reset: 'Reset',
      simplified: 'Simple',
      technical: 'Advanced',
      decayTuning: 'Markov Tuning',
      languageLabel: 'Language',
    },
    contexts: {
      work: { simplified: 'Work', technical: 'Work' },
      casual: { simplified: 'Casual', technical: 'Casual' },
      conflict: { simplified: 'Tension', technical: 'Conflict' },
      deep: { simplified: 'Personal', technical: 'Deep' },
    },
    goals: {
      de_escalate: { simplified: 'Calm things down', technical: 'De-escalate' },
      build_rapport: { simplified: 'Build closeness', technical: 'Build Rapport' },
      extract_clarity: { simplified: 'Get a clear answer', technical: 'Extract Clarity' },
      maintain_equilibrium: { simplified: 'Keep things steady', technical: 'Maintain Equilibrium' },
    },
    actions: {
      validate_empathize: { label: 'Validate & Empathize', shortLabel: 'Validate' },
      direct_clarify: { label: 'Direct Clarification', shortLabel: 'Clarify' },
      mirror_pace: { label: 'Mirror Cadence & LSM', shortLabel: 'Mirror Pace' },
      strategic_space: { label: 'Strategic Low-Pressure Space', shortLabel: 'Give Space' },
      deescalate_anchor: { label: 'De-escalate & Ground', shortLabel: 'De-escalate' },
      playful_reframe: { label: 'Light Playful Reframe', shortLabel: 'Reframe' },
    },
    archetypes: {
      receptive_warm: { label: 'Receptive / Warm', shortLabel: 'Receptive', plain: 'Warm & Open' },
      analytical_neutral: { label: 'Analytical / Neutral', shortLabel: 'Analytical', plain: 'Matter-of-Fact' },
      guarded_defensive: { label: 'Guarded / Defensive', shortLabel: 'Guarded', plain: 'Cautious' },
      withdrawn_low_bandwidth: { label: 'Withdrawn / Low-Bandwidth', shortLabel: 'Withdrawn', plain: 'Low Energy' },
      volatile_high_arousal: { label: 'Volatile / High-Arousal', shortLabel: 'Volatile', plain: 'Tense / Frustrated' },
    },
    stream: {
      titleSimplified: 'Conversation Stream',
      titleTechnical: 'Conversational Telemetry',
      simTitleSimplified: 'Test a New Message',
      simTitleTechnical: 'Simulate Incoming / Reply Event',
      otherSimplified: 'Them',
      otherTechnical: 'Other',
      selfSimplified: 'You',
      selfTechnical: 'Self',
      delaySimplified: 'Reply wait:',
      delayTechnical: 'Delay Δt:',
      sendSimplified: 'Add Message',
      sendTechnical: 'Ingest Event',
      placeholderOtherSimplified: 'Type what they might say next to see how the advice updates...',
      placeholderOtherTechnical: 'Type a message from participant to observe state vector shift...',
      placeholderSelfSimplified: 'Type what you might reply next...',
      placeholderSelfTechnical: 'Type your reply to record self action strategy...',
    },
    plain: {
      currentVibe: 'Current Vibe',
      direction: 'Direction',
      vsNormal: 'Compared to Normal',
      recommendedMove: 'Recommended Move',
      suggestedReply: 'Suggested Draft Reply',
      tryThisReply: 'Try This Reply',
      copy: 'Copy',
      copied: 'Copied',
      lengthAndQuestion: 'Length & Question',
      toneGuidance: 'Tone Guidance',
      whatToAvoid: 'What to Avoid',
      signalsTitle: 'Conversation Signals',
      signalsSubtitle: 'How their latest messages read across five dimensions',
      inspectTechnical: 'Show Markov parameters & telemetry',
      turnsAnalyzed: 'turns analyzed',
      policyMatch: 'policy match',
      customEquationActive: 'Custom Equation Active',
    },
    sandbox: {
      titleSimplified: 'Visual Equation Builder',
      titleTechnical: 'Formula Sandbox — Reaction Policy Equation Builder',
      subtitleSimplified:
        'Load a strategy template, drag signals into your equation, export or import JSON configs, or switch on the What-If Simulator.',
      subtitleTechnical:
        'Load templates from the Preset Library, compose custom policy equations π(S_t), export/import JSON models, and stress-test Markov transitions in real time.',
      presetLibrary: 'Preset Library',
      customRule: 'Custom Rule',
      customEquation: 'Custom Equation',
      simulationSimplified: 'What-If Simulator',
      simulationTechnical: 'Simulation',
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      copyJson: 'Copy JSON',
      copiedJson: 'Copied JSON',
      reset: 'Reset',
      applySimplified: 'Apply to Live Advice',
      applyTechnical: 'Apply to Live Policy',
      activeSimplified: 'Active on Live Advice · Revert',
      activeTechnical: 'Live on Policy π · Revert',
      subTabSandboxSimplified: 'Equation Builder',
      subTabSandboxTechnical: 'Formula Sandbox',
      subTabWeightsSimplified: 'Sensitivity Sliders',
      subTabWeightsTechnical: 'Scoring Weights & EMA',
      graphTitleSimplified: 'Live Mood Transition Map',
      graphTitleTechnical: 'Markov State Transition Graph (D3.js)',
      graphSubtitleSimplified:
        'Shows how your custom rule steers their mood from one state to the next. Click or drag any circle.',
      graphSubtitleTechnical:
        'Real-time directed Markov chain P(s′ | s) driven by the Formula Sandbox policy. Click or drag nodes to inspect.',
      rankingsTitleSimplified: 'Reply Rankings Under Your Rule',
      rankingsTitleTechnical: '6-Strategy Utility Comparison',
      simPanelTitleSimplified: 'What-If Behavioral Simulation (Live Thread Untouched)',
      simPanelTitleTechnical: 'Hypothetical State Simulation & 4-Step Markov Rollout',
      variablesTitleSimplified: 'Signal Blocks',
      variablesTitleTechnical: 'Behavioral Variables',
      equationTitleSimplified: 'Your Custom Reply Equation',
      equationTitleTechnical: 'Equation Canvas',
    },
    quickProbes: [
      {
        simplifiedLabel: 'Warm Reply',
        technicalLabel: 'Warm Repair',
        sender: 'other',
        delayMin: 4,
        text: 'I really appreciate you clarifying that! Honestly I feel much better now—let us align on tomorrow.',
      },
      {
        simplifiedLabel: 'Hesitant Pullback',
        technicalLabel: 'Hedged Pullback',
        sender: 'other',
        delayMin: 180,
        text: 'Yeah I guess maybe it is kind of complicated right now, not sure when I can check.',
      },
      {
        simplifiedLabel: 'Short "k"',
        technicalLabel: 'Terse 1-Word',
        sender: 'other',
        delayMin: 480,
        text: 'k',
      },
      {
        simplifiedLabel: 'Frustrated Pushback',
        technicalLabel: 'High-Arousal Pushback',
        sender: 'other',
        delayMin: 1,
        text: 'WHY is this still broken?! We literally cannot keep missing deadlines like this!',
      },
    ],
  },

  es: {
    nav: {
      workbench: { simplified: 'Resumen', technical: 'Mesa de Trabajo' },
      formulas: { simplified: 'Ajustes', technical: 'Laboratorio' },
      transitions: { simplified: 'Resultados', technical: 'Transiciones' },
      api: { simplified: 'Conectar API', technical: 'API y Código' },
      repo_spec: { simplified: 'Código y Mates', technical: 'Repo y Spec' },
    },
    toolbar: {
      threadSimplified: 'Conversación',
      threadTechnical: 'Hilo',
      goalSimplified: 'Tu Objetivo',
      goalTechnical: 'Objetivo',
      importSimplified: 'Importar Chat',
      importTechnical: 'Importar Registro',
      reset: 'Reiniciar',
      simplified: 'Simple',
      technical: 'Avanzado',
      decayTuning: 'Parámetros Markov',
      languageLabel: 'Idioma',
    },
    contexts: {
      work: { simplified: 'Trabajo', technical: 'Trabajo' },
      casual: { simplified: 'Casual', technical: 'Casual' },
      conflict: { simplified: 'Tensión', technical: 'Conflicto' },
      deep: { simplified: 'Personal', technical: 'Profundo' },
    },
    goals: {
      de_escalate: { simplified: 'Calmar el ambiente', technical: 'Desescalar' },
      build_rapport: { simplified: 'Crear cercanía', technical: 'Construir Rapport' },
      extract_clarity: { simplified: 'Obtener claridad', technical: 'Extraer Claridad' },
      maintain_equilibrium: { simplified: 'Mantener equilibrio', technical: 'Mantener Equilibrio' },
    },
    actions: {
      validate_empathize: { label: 'Validar y Empatizar', shortLabel: 'Validar' },
      direct_clarify: { label: 'Aclaración Directa', shortLabel: 'Aclarar' },
      mirror_pace: { label: 'Reflejar Ritmo y Estilo', shortLabel: 'Reflejar' },
      strategic_space: { label: 'Dar Espacio Sin Presión', shortLabel: 'Dar Espacio' },
      deescalate_anchor: { label: 'Desescalar y Anclar', shortLabel: 'Desescalar' },
      playful_reframe: { label: 'Reencuadre Ligero', shortLabel: 'Reencuadrar' },
    },
    archetypes: {
      receptive_warm: { label: 'Receptivo / Cálido', shortLabel: 'Receptivo', plain: 'Cálido y Abierto' },
      analytical_neutral: { label: 'Analítico / Neutral', shortLabel: 'Analítico', plain: 'Objetivo' },
      guarded_defensive: { label: 'Cauteloso / Defensivo', shortLabel: 'Cauteloso', plain: 'Cauteloso' },
      withdrawn_low_bandwidth: { label: 'Distante / Bajo Ritmo', shortLabel: 'Distante', plain: 'Poca Energía' },
      volatile_high_arousal: { label: 'Volátil / Alta Tensión', shortLabel: 'Volátil', plain: 'Tenso / Frustrado' },
    },
    stream: {
      titleSimplified: 'Flujo de Conversación',
      titleTechnical: 'Telemetría Conversacional',
      simTitleSimplified: 'Probar un Mensaje Nuevo',
      simTitleTechnical: 'Simular Mensaje / Respuesta',
      otherSimplified: 'Ellos',
      otherTechnical: 'Otro',
      selfSimplified: 'Tú',
      selfTechnical: 'Propio',
      delaySimplified: 'Espera:',
      delayTechnical: 'Demora Δt:',
      sendSimplified: 'Agregar Mensaje',
      sendTechnical: 'Registrar Evento',
      placeholderOtherSimplified: 'Escribe lo que podrían decir para ver cómo cambia el consejo...',
      placeholderOtherTechnical: 'Escribe un mensaje del participante para observar el cambio vectorial...',
      placeholderSelfSimplified: 'Escribe tu posible respuesta...',
      placeholderSelfTechnical: 'Escribe tu respuesta para registrar la estrategia...',
    },
    plain: {
      currentVibe: 'Tono Actual',
      direction: 'Tendencia',
      vsNormal: 'Comparado con lo Habitual',
      recommendedMove: 'Movimiento Recomendado',
      suggestedReply: 'Respuesta Sugerida',
      tryThisReply: 'Probar Respuesta',
      copy: 'Copiar',
      copied: 'Copiado',
      lengthAndQuestion: 'Longitud y Pregunta',
      toneGuidance: 'Guía de Tono',
      whatToAvoid: 'Qué Evitar',
      signalsTitle: 'Señales de la Conversación',
      signalsSubtitle: 'Lectura de sus últimos mensajes en cinco dimensiones',
      inspectTechnical: 'Ver parámetros de Markov y telemetría',
      turnsAnalyzed: 'turnos analizados',
      policyMatch: 'coincidencia',
      customEquationActive: 'Ecuación Personalizada Activa',
    },
    sandbox: {
      titleSimplified: 'Constructor Visual de Ecuaciones',
      titleTechnical: 'Sandbox de Fórmulas — Constructor de Políticas',
      subtitleSimplified:
        'Carga una plantilla, arrastra señales a tu ecuación, exporta o importa JSON, o activa el Simulador.',
      subtitleTechnical:
        'Carga plantillas desde la biblioteca, diseña ecuaciones π(S_t), exporta/importa modelos JSON y simula transiciones en tiempo real.',
      presetLibrary: 'Biblioteca de Plantillas',
      customRule: 'Regla Propia',
      customEquation: 'Ecuación Propia',
      simulationSimplified: 'Simulador',
      simulationTechnical: 'Simulación',
      exportJson: 'Exportar JSON',
      importJson: 'Importar JSON',
      copyJson: 'Copiar JSON',
      copiedJson: 'JSON Copiado',
      reset: 'Reiniciar',
      applySimplified: 'Aplicar al Consejo',
      applyTechnical: 'Aplicar a Política',
      activeSimplified: 'Activo en Consejo · Revertir',
      activeTechnical: 'Activo en π · Revertir',
      subTabSandboxSimplified: 'Constructor Visual',
      subTabSandboxTechnical: 'Formula Sandbox',
      subTabWeightsSimplified: 'Controles de Sensibilidad',
      subTabWeightsTechnical: 'Pesos y EMA',
      graphTitleSimplified: 'Mapa de Transición de Ánimo',
      graphTitleTechnical: 'Grafo de Transición de Markov (D3.js)',
      graphSubtitleSimplified:
        'Muestra cómo tu regla dirige su estado de ánimo. Haz clic o arrastra cualquier nodo.',
      graphSubtitleTechnical:
        'Cadena de Markov dirigida P(s′ | s) impulsada por el Sandbox. Arrastra o selecciona nodos.',
      rankingsTitleSimplified: 'Ranking de Respuestas Bajo tu Regla',
      rankingsTitleTechnical: 'Comparación de Utilidad (6 Estrategias)',
      simPanelTitleSimplified: 'Simulación Hipotética (Sin Alterar el Chat Real)',
      simPanelTitleTechnical: 'Simulación de Estado Hipotético y Proyección a 4 Pasos',
      variablesTitleSimplified: 'Bloques de Señal',
      variablesTitleTechnical: 'Variables Conductuales',
      equationTitleSimplified: 'Tu Ecuación Personalizada',
      equationTitleTechnical: 'Lienzo de Ecuación',
    },
    quickProbes: [
      {
        simplifiedLabel: 'Respuesta Cálida',
        technicalLabel: 'Reparación Cálida',
        sender: 'other',
        delayMin: 4,
        text: '¡Te agradezco mucho que lo aclares! Honestamente me siento mucho mejor ahora, coordinemos mañana.',
      },
      {
        simplifiedLabel: 'Duda Cautelosa',
        technicalLabel: 'Retirada con Matices',
        sender: 'other',
        delayMin: 180,
        text: 'Sí, supongo que tal vez es un poco complicado ahora mismo, no estoy seguro de cuándo podré revisarlo.',
      },
      {
        simplifiedLabel: 'Corto "ok"',
        technicalLabel: 'Monosílabo Corto',
        sender: 'other',
        delayMin: 480,
        text: 'ok',
      },
      {
        simplifiedLabel: 'Reclamo Tenso',
        technicalLabel: 'Alta Activación',
        sender: 'other',
        delayMin: 1,
        text: '¿POR QUÉ sigue roto esto?! ¡Realmente es imposible seguir con este retraso urgente!',
      },
    ],
  },

  fr: {
    nav: {
      workbench: { simplified: 'Résumé', technical: 'Atelier' },
      formulas: { simplified: 'Réglages', technical: 'Labo Formules' },
      transitions: { simplified: 'Issues', technical: 'Transitions' },
      api: { simplified: 'Connecter', technical: 'API & Code' },
      repo_spec: { simplified: 'Code & Maths', technical: 'Repo & Spec' },
    },
    toolbar: {
      threadSimplified: 'Conversation',
      threadTechnical: 'Fil',
      goalSimplified: 'Votre Objectif',
      goalTechnical: 'Objectif',
      importSimplified: 'Importer Chat',
      importTechnical: 'Importer Journal',
      reset: 'Réinitialiser',
      simplified: 'Simple',
      technical: 'Avancé',
      decayTuning: 'Réglages Markov',
      languageLabel: 'Langue',
    },
    contexts: {
      work: { simplified: 'Travail', technical: 'Travail' },
      casual: { simplified: 'Décontracté', technical: 'Informel' },
      conflict: { simplified: 'Tension', technical: 'Conflit' },
      deep: { simplified: 'Personnel', technical: 'Profond' },
    },
    goals: {
      de_escalate: { simplified: 'Apaiser la tension', technical: 'Désescalader' },
      build_rapport: { simplified: 'Créer du lien', technical: 'Créer le Rapport' },
      extract_clarity: { simplified: 'Obtenir une réponse claire', technical: 'Extraire la Clarté' },
      maintain_equilibrium: { simplified: 'Rester stable', technical: 'Maintenir l’Équilibre' },
    },
    actions: {
      validate_empathize: { label: 'Valider et Empathiser', shortLabel: 'Valider' },
      direct_clarify: { label: 'Clarification Directe', shortLabel: 'Clarifier' },
      mirror_pace: { label: 'Refléter le Rythme', shortLabel: 'Refléter' },
      strategic_space: { label: 'Laisser de l’Espace', shortLabel: 'Espace' },
      deescalate_anchor: { label: 'Désescalader et Ancrer', shortLabel: 'Désescalader' },
      playful_reframe: { label: 'Recadrage Léger', shortLabel: 'Recadrer' },
    },
    archetypes: {
      receptive_warm: { label: 'Réceptif / Chaleureux', shortLabel: 'Réceptif', plain: 'Chaleureux et Ouvert' },
      analytical_neutral: { label: 'Analytique / Neutre', shortLabel: 'Analytique', plain: 'Factuel' },
      guarded_defensive: { label: 'Méfiant / Défensif', shortLabel: 'Méfiant', plain: 'Prudent' },
      withdrawn_low_bandwidth: { label: 'En Retrait / Faible Débit', shortLabel: 'En Retrait', plain: 'Énergie Basse' },
      volatile_high_arousal: { label: 'Volatil / Forte Tension', shortLabel: 'Volatil', plain: 'Tendu / Frustré' },
    },
    stream: {
      titleSimplified: 'Fil de Conversation',
      titleTechnical: 'Télémétrie Conversationnelle',
      simTitleSimplified: 'Tester un Nouveau Message',
      simTitleTechnical: 'Simuler un Message / Réponse',
      otherSimplified: 'Eux',
      otherTechnical: 'Autre',
      selfSimplified: 'Vous',
      selfTechnical: 'Soi',
      delaySimplified: 'Attente :',
      delayTechnical: 'Délai Δt :',
      sendSimplified: 'Ajouter',
      sendTechnical: 'Ingérer',
      placeholderOtherSimplified: 'Saisissez ce qu’ils pourraient dire pour voir le conseil évoluer...',
      placeholderOtherTechnical: 'Saisissez un message du participant pour observer le vecteur d’état...',
      placeholderSelfSimplified: 'Saisissez votre réponse envisagée...',
      placeholderSelfTechnical: 'Saisissez votre réponse pour enregistrer la stratégie...',
    },
    plain: {
      currentVibe: 'Ambiance Actuelle',
      direction: 'Direction',
      vsNormal: 'Par Rapport à d’Habitude',
      recommendedMove: 'Approche Recommandée',
      suggestedReply: 'Réponse Suggérée',
      tryThisReply: 'Tester cette Réponse',
      copy: 'Copier',
      copied: 'Copié',
      lengthAndQuestion: 'Longueur et Question',
      toneGuidance: 'Conseil de Ton',
      whatToAvoid: 'À Éviter',
      signalsTitle: 'Signaux de Conversation',
      signalsSubtitle: 'Lecture de leurs derniers messages sur cinq dimensions',
      inspectTechnical: 'Afficher les paramètres Markov et télémétrie',
      turnsAnalyzed: 'tours analysés',
      policyMatch: 'pertinence',
      customEquationActive: 'Équation Personnalisée Active',
    },
    sandbox: {
      titleSimplified: 'Constructeur Visuel d’Équations',
      titleTechnical: 'Formula Sandbox — Constructeur de Politique',
      subtitleSimplified:
        'Chargez un modèle, glissez des signaux dans votre équation, exportez/importez en JSON ou testez avec le Simulateur.',
      subtitleTechnical:
        'Chargez des modèles prédéfinis, composez π(S_t), exportez/importez le modèle JSON et simulez les transitions Markov en direct.',
      presetLibrary: 'Modèles Prédéfinis',
      customRule: 'Règle Perso',
      customEquation: 'Équation Perso',
      simulationSimplified: 'Simulateur',
      simulationTechnical: 'Simulation',
      exportJson: 'Exporter JSON',
      importJson: 'Importer JSON',
      copyJson: 'Copier JSON',
      copiedJson: 'JSON Copié',
      reset: 'Réinitialiser',
      applySimplified: 'Appliquer en Direct',
      applyTechnical: 'Appliquer à π',
      activeSimplified: 'Actif en Direct · Annuler',
      activeTechnical: 'Actif sur π · Annuler',
      subTabSandboxSimplified: 'Constructeur',
      subTabSandboxTechnical: 'Formula Sandbox',
      subTabWeightsSimplified: 'Curseurs de Sensibilité',
      subTabWeightsTechnical: 'Poids & EMA',
      graphTitleSimplified: 'Carte des Transitions d’Humeur',
      graphTitleTechnical: 'Graphe de Markov (D3.js)',
      graphSubtitleSimplified:
        'Montre comment votre règle oriente leur humeur. Cliquez ou déplacez un cercle.',
      graphSubtitleTechnical:
        'Chaîne de Markov dirigée P(s′ | s) pilotée par le Sandbox. Cliquez ou glissez les nœuds.',
      rankingsTitleSimplified: 'Classement des Réponses',
      rankingsTitleTechnical: 'Comparaison des 6 Stratégies',
      simPanelTitleSimplified: 'Simulation Hypothétique (Fil Réel Intact)',
      simPanelTitleTechnical: 'Simulation d’État & Projection Markov (4 Tours)',
      variablesTitleSimplified: 'Blocs de Signal',
      variablesTitleTechnical: 'Variables Comportementales',
      equationTitleSimplified: 'Votre Équation Personnalisée',
      equationTitleTechnical: 'Zone d’Équation',
    },
    quickProbes: [
      {
        simplifiedLabel: 'Réponse Chaleureuse',
        technicalLabel: 'Réparation Chaleureuse',
        sender: 'other',
        delayMin: 4,
        text: 'Merci beaucoup pour cette précision ! Honnêtement je me sens vraiment mieux maintenant, organisons demain.',
      },
      {
        simplifiedLabel: 'Hésitation',
        technicalLabel: 'Retrait Prudent',
        sender: 'other',
        delayMin: 180,
        text: 'Oui, peut-être que c’est un peu compliqué en ce moment, je ne suis pas sûr de pouvoir vérifier.',
      },
      {
        simplifiedLabel: 'Bref "ok"',
        technicalLabel: 'Réponse Laconique',
        sender: 'other',
        delayMin: 480,
        text: 'ok',
      },
      {
        simplifiedLabel: 'Frustration',
        technicalLabel: 'Forte Tension',
        sender: 'other',
        delayMin: 1,
        text: 'POURQUOI est-ce encore cassé ?! C’est vraiment inacceptable avec cette échéance urgente !',
      },
    ],
  },

  de: {
    nav: {
      workbench: { simplified: 'Übersicht', technical: 'Workbench' },
      formulas: { simplified: 'Abstimmung', technical: 'Formellabor' },
      transitions: { simplified: 'Verläufe', technical: 'Transitionen' },
      api: { simplified: 'Verbinden', technical: 'API & Export' },
      repo_spec: { simplified: 'Code & Mathe', technical: 'Repo & Spec' },
    },
    toolbar: {
      threadSimplified: 'Gespräch',
      threadTechnical: 'Verlauf',
      goalSimplified: 'Dein Ziel',
      goalTechnical: 'Richtziel',
      importSimplified: 'Chat Importieren',
      importTechnical: 'Log Importieren',
      reset: 'Zurücksetzen',
      simplified: 'Einfach',
      technical: 'Erweitert',
      decayTuning: 'Markov-Parameter',
      languageLabel: 'Sprache',
    },
    contexts: {
      work: { simplified: 'Arbeit', technical: 'Arbeit' },
      casual: { simplified: 'Locker', technical: 'Informell' },
      conflict: { simplified: 'Spannung', technical: 'Konflikt' },
      deep: { simplified: 'Persönlich', technical: 'Tief' },
    },
    goals: {
      de_escalate: { simplified: 'Lage beruhigen', technical: 'Deeskalieren' },
      build_rapport: { simplified: 'Vertrauen aufbauen', technical: 'Rapport Aufbauen' },
      extract_clarity: { simplified: 'Klare Antwort erhalten', technical: 'Klarheit Gewinnen' },
      maintain_equilibrium: { simplified: 'Stabil halten', technical: 'Gleichgewicht Halten' },
    },
    actions: {
      validate_empathize: { label: 'Validieren & Mitfühlen', shortLabel: 'Validieren' },
      direct_clarify: { label: 'Direkte Klärung', shortLabel: 'Klären' },
      mirror_pace: { label: 'Tempo & Stil Spiegeln', shortLabel: 'Spiegeln' },
      strategic_space: { label: 'Entspannten Raum Geben', shortLabel: 'Raum Geben' },
      deescalate_anchor: { label: 'Deeskalieren & Erden', shortLabel: 'Deeskalieren' },
      playful_reframe: { label: 'Leichtes Reframing', shortLabel: 'Reframen' },
    },
    archetypes: {
      receptive_warm: { label: 'Offen / Warm', shortLabel: 'Offen', plain: 'Warm & Offen' },
      analytical_neutral: { label: 'Analytisch / Neutral', shortLabel: 'Analytisch', plain: 'Sachlich' },
      guarded_defensive: { label: 'Zurückhaltend / Defensiv', shortLabel: 'Vorsichtig', plain: 'Vorsichtig' },
      withdrawn_low_bandwidth: { label: 'Zurückgezogen / Knapp', shortLabel: 'Knapp', plain: 'Wenig Energie' },
      volatile_high_arousal: { label: 'Volatil / Gereizt', shortLabel: 'Gereizt', plain: 'Angespannt' },
    },
    stream: {
      titleSimplified: 'Gesprächsverlauf',
      titleTechnical: 'Gesprächstelemetrie',
      simTitleSimplified: 'Neue Nachricht Testen',
      simTitleTechnical: 'Nachricht Simulieren',
      otherSimplified: 'Gegenüber',
      otherTechnical: 'Andere',
      selfSimplified: 'Du',
      selfTechnical: 'Selbst',
      delaySimplified: 'Wartezeit:',
      delayTechnical: 'Verzug Δt:',
      sendSimplified: 'Hinzufügen',
      sendTechnical: 'Einspeisen',
      placeholderOtherSimplified: 'Schreibe, was als Nächstes gesagt werden könnte...',
      placeholderOtherTechnical: 'Nachricht eingeben, um Zustandsvektor-Verschiebung zu sehen...',
      placeholderSelfSimplified: 'Deine mögliche Antwort eingeben...',
      placeholderSelfTechnical: 'Antwort zur Erfassung der Strategie eingeben...',
    },
    plain: {
      currentVibe: 'Aktuelle Stimmung',
      direction: 'Richtung',
      vsNormal: 'Im Vergleich zum Normalwert',
      recommendedMove: 'Empfohlener Schritt',
      suggestedReply: 'Antwortvorschlag',
      tryThisReply: 'Antwort Testen',
      copy: 'Kopieren',
      copied: 'Kopiert',
      lengthAndQuestion: 'Länge & Frage',
      toneGuidance: 'Tonfall-Hinweis',
      whatToAvoid: 'Vermeiden',
      signalsTitle: 'Gesprächssignale',
      signalsSubtitle: 'Auswertung der letzten Nachrichten über fünf Dimensionen',
      inspectTechnical: 'Markov-Parameter und Telemetrie anzeigen',
      turnsAnalyzed: 'Züge analysiert',
      policyMatch: 'Übereinstimmung',
      customEquationActive: 'Eigene Formel Aktiv',
    },
    sandbox: {
      titleSimplified: 'Visueller Formel-Baukasten',
      titleTechnical: 'Formula Sandbox — Policy-Gleichungs-Editor',
      subtitleSimplified:
        'Vorlage laden, Signale in die Gleichung ziehen, als JSON speichern/laden oder mit dem Simulator testen.',
      subtitleTechnical:
        'Vorlagen aus der Preset-Bibliothek laden, π(S_t) komponieren, JSON exportieren/importieren und Markov-Übergänge live testen.',
      presetLibrary: 'Vorlagen-Bibliothek',
      customRule: 'Eigene Regel',
      customEquation: 'Eigene Formel',
      simulationSimplified: 'Simulator',
      simulationTechnical: 'Simulation',
      exportJson: 'JSON Export',
      importJson: 'JSON Import',
      copyJson: 'JSON Kopieren',
      copiedJson: 'Kopiert',
      reset: 'Zurücksetzen',
      applySimplified: 'Live Anwenden',
      applyTechnical: 'Auf Policy Anwenden',
      activeSimplified: 'Live Aktiv · Zurücksetzen',
      activeTechnical: 'Aktiv auf π · Zurücksetzen',
      subTabSandboxSimplified: 'Formel-Baukasten',
      subTabSandboxTechnical: 'Formula Sandbox',
      subTabWeightsSimplified: 'Empfindlichkeit',
      subTabWeightsTechnical: 'Gewichte & EMA',
      graphTitleSimplified: 'Stimmungs-Übergangskarte',
      graphTitleTechnical: 'Markov-Zustandsgraph (D3.js)',
      graphSubtitleSimplified:
        'Zeigt, wie deine Regel die Stimmung von Zustand zu Zustand lenkt. Knoten klicken oder ziehen.',
      graphSubtitleTechnical:
        'Gerichtete Markov-Kette P(s′ | s) aus der Formula Sandbox. Knoten anklicken oder ziehen.',
      rankingsTitleSimplified: 'Antwort-Ranking nach deiner Regel',
      rankingsTitleTechnical: '6-Strategien-Vergleich',
      simPanelTitleSimplified: 'Was-wäre-wenn Simulation (Verlauf unverändert)',
      simPanelTitleTechnical: 'Hypothetische Simulation & 4-Schritt-Rollout',
      variablesTitleSimplified: 'Signal-Bausteine',
      variablesTitleTechnical: 'Verhaltensvariablen',
      equationTitleSimplified: 'Deine Eigene Gleichung',
      equationTitleTechnical: 'Gleichungsfläche',
    },
    quickProbes: [
      {
        simplifiedLabel: 'Warme Antwort',
        technicalLabel: 'Warme Annäherung',
        sender: 'other',
        delayMin: 4,
        text: 'Danke für die Klarstellung! Ehrlich gesagt fühle ich mich jetzt viel besser — lass uns morgen abstimmen.',
      },
      {
        simplifiedLabel: 'Zögerlich',
        technicalLabel: 'Ausweichend',
        sender: 'other',
        delayMin: 180,
        text: 'Ja, vielleicht ist es gerade etwas schwierig, bin nicht sicher wann ich das prüfen kann.',
      },
      {
        simplifiedLabel: 'Kurzes "ok"',
        technicalLabel: 'Knappes 1-Wort',
        sender: 'other',
        delayMin: 480,
        text: 'ok',
      },
      {
        simplifiedLabel: 'Frustriert',
        technicalLabel: 'Hohe Erregung',
        sender: 'other',
        delayMin: 1,
        text: 'WARUM ist das immer noch kaputt?! Das ist bei dieser dringenden Frist wirklich inakzeptabel!',
      },
    ],
  },

  pt: {
    nav: {
      workbench: { simplified: 'Resumo', technical: 'Bancada' },
      formulas: { simplified: 'Ajustes', technical: 'Laboratório' },
      transitions: { simplified: 'Resultados', technical: 'Transições' },
      api: { simplified: 'Conectar', technical: 'API & Pull' },
      repo_spec: { simplified: 'Código & Mat', technical: 'Repo & Spec' },
    },
    toolbar: {
      threadSimplified: 'Conversa',
      threadTechnical: 'Tópico',
      goalSimplified: 'Seu Objetivo',
      goalTechnical: 'Objetivo',
      importSimplified: 'Importar Chat',
      importTechnical: 'Importar Log',
      reset: 'Redefinir',
      simplified: 'Simples',
      technical: 'Avançado',
      decayTuning: 'Parâmetros Markov',
      languageLabel: 'Idioma',
    },
    contexts: {
      work: { simplified: 'Trabalho', technical: 'Trabalho' },
      casual: { simplified: 'Casual', technical: 'Casual' },
      conflict: { simplified: 'Tensão', technical: 'Conflito' },
      deep: { simplified: 'Pessoal', technical: 'Profundo' },
    },
    goals: {
      de_escalate: { simplified: 'Acalmar os ânimos', technical: 'Desescalar' },
      build_rapport: { simplified: 'Criar conexão', technical: 'Construir Rapport' },
      extract_clarity: { simplified: 'Obter clareza', technical: 'Extrair Clareza' },
      maintain_equilibrium: { simplified: 'Manter equilíbrio', technical: 'Manter Equilíbrio' },
    },
    actions: {
      validate_empathize: { label: 'Validar e Empatizar', shortLabel: 'Validar' },
      direct_clarify: { label: 'Esclarecimento Direto', shortLabel: 'Esclarecer' },
      mirror_pace: { label: 'Espelhar Ritmo e Estilo', shortLabel: 'Espelhar' },
      strategic_space: { label: 'Dar Espaço Sem Pressão', shortLabel: 'Dar Espaço' },
      deescalate_anchor: { label: 'Desescalar e Ancorar', shortLabel: 'Desescalar' },
      playful_reframe: { label: 'Reenquadramento Leve', shortLabel: 'Reenquadrar' },
    },
    archetypes: {
      receptive_warm: { label: 'Receptivo / Caloroso', shortLabel: 'Receptivo', plain: 'Caloroso e Aberto' },
      analytical_neutral: { label: 'Analítico / Neutro', shortLabel: 'Analítico', plain: 'Objetivo' },
      guarded_defensive: { label: 'Cauteloso / Defensivo', shortLabel: 'Cauteloso', plain: 'Cauteloso' },
      withdrawn_low_bandwidth: { label: 'Distante / Baixo Ritmo', shortLabel: 'Distante', plain: 'Pouca Energia' },
      volatile_high_arousal: { label: 'Volátil / Alta Tensão', shortLabel: 'Volátil', plain: 'Tenso / Frustrado' },
    },
    stream: {
      titleSimplified: 'Fluxo da Conversa',
      titleTechnical: 'Telemetria Conversacional',
      simTitleSimplified: 'Testar Nova Mensagem',
      simTitleTechnical: 'Simular Mensagem / Resposta',
      otherSimplified: 'Eles',
      otherTechnical: 'Outro',
      selfSimplified: 'Você',
      selfTechnical: 'Próprio',
      delaySimplified: 'Espera:',
      delayTechnical: 'Atraso Δt:',
      sendSimplified: 'Adicionar',
      sendTechnical: 'Inserir Evento',
      placeholderOtherSimplified: 'Digite o que podem dizer em seguida para ver o conselho atualizar...',
      placeholderOtherTechnical: 'Digite uma mensagem do participante para observar o vetor de estado...',
      placeholderSelfSimplified: 'Digite sua possível resposta...',
      placeholderSelfTechnical: 'Digite sua resposta para registrar a estratégia...',
    },
    plain: {
      currentVibe: 'Clima Atual',
      direction: 'Direção',
      vsNormal: 'Comparado ao Normal',
      recommendedMove: 'Movimento Recomendado',
      suggestedReply: 'Sugestão de Resposta',
      tryThisReply: 'Testar Resposta',
      copy: 'Copiar',
      copied: 'Copiado',
      lengthAndQuestion: 'Tamanho e Pergunta',
      toneGuidance: 'Guia de Tom',
      whatToAvoid: 'O Que Evitar',
      signalsTitle: 'Sinais da Conversa',
      signalsSubtitle: 'Como as últimas mensagens aparecem em cinco dimensões',
      inspectTechnical: 'Mostrar parâmetros de Markov e telemetria',
      turnsAnalyzed: 'turnos analisados',
      policyMatch: 'compatibilidade',
      customEquationActive: 'Equação Personalizada Ativa',
    },
    sandbox: {
      titleSimplified: 'Construtor Visual de Equações',
      titleTechnical: 'Formula Sandbox — Construtor de Políticas',
      subtitleSimplified:
        'Carregue modelos prontos, arraste sinais para sua equação, exporte/importe JSON ou ative o Simulador.',
      subtitleTechnical:
        'Carregue modelos na Biblioteca, componha equações π(S_t), exporte/importe JSON e simule transições Markov ao vivo.',
      presetLibrary: 'Biblioteca de Modelos',
      customRule: 'Regra Própria',
      customEquation: 'Equação Própria',
      simulationSimplified: 'Simulador',
      simulationTechnical: 'Simulação',
      exportJson: 'Exportar JSON',
      importJson: 'Importar JSON',
      copyJson: 'Copiar JSON',
      copiedJson: 'Copiado',
      reset: 'Redefinir',
      applySimplified: 'Aplicar ao Conselho',
      applyTechnical: 'Aplicar à Política',
      activeSimplified: 'Ativo ao Vivo · Reverter',
      activeTechnical: 'Ativo em π · Reverter',
      subTabSandboxSimplified: 'Construtor Visual',
      subTabSandboxTechnical: 'Formula Sandbox',
      subTabWeightsSimplified: 'Controles de Sensibilidade',
      subTabWeightsTechnical: 'Pesos & EMA',
      graphTitleSimplified: 'Mapa de Transição de Humor',
      graphTitleTechnical: 'Grafo de Transição Markov (D3.js)',
      graphSubtitleSimplified:
        'Mostra como sua regra conduz o humor de um estado ao outro. Clique ou arraste um círculo.',
      graphSubtitleTechnical:
        'Cadeia de Markov direcionada P(s′ | s) guiada pelo Sandbox. Clique ou arraste os nós.',
      rankingsTitleSimplified: 'Ranking de Respostas com sua Regra',
      rankingsTitleTechnical: 'Comparação das 6 Estratégias',
      simPanelTitleSimplified: 'Simulação Hipotética (Conversa Real Intacta)',
      simPanelTitleTechnical: 'Simulação Hipotética & Projeção Markov (4 Turnos)',
      variablesTitleSimplified: 'Blocos de Sinal',
      variablesTitleTechnical: 'Variáveis Comportamentais',
      equationTitleSimplified: 'Sua Equação Personalizada',
      equationTitleTechnical: 'Área da Equação',
    },
    quickProbes: [
      {
        simplifiedLabel: 'Resposta Calorosa',
        technicalLabel: 'Reparo Caloroso',
        sender: 'other',
        delayMin: 4,
        text: 'Muito obrigado por esclarecer isso! Honestamente me sinto bem melhor agora, vamos alinhar amanhã.',
      },
      {
        simplifiedLabel: 'Hesitação',
        technicalLabel: 'Recuo Cauteloso',
        sender: 'other',
        delayMin: 180,
        text: 'É, talvez seja um pouco complicado agora, não tenho certeza de quando consigo verificar.',
      },
      {
        simplifiedLabel: 'Curto "ok"',
        technicalLabel: 'Resposta Curta',
        sender: 'other',
        delayMin: 480,
        text: 'ok',
      },
      {
        simplifiedLabel: 'Frustração',
        technicalLabel: 'Alta Tensão',
        sender: 'other',
        delayMin: 1,
        text: 'POR QUE isso ainda está quebrado?! É inaceitável continuar perdendo prazos urgentes!',
      },
    ],
  },
  ...EXTRA_UI_TRANSLATIONS,
};

const VALID_LANGUAGE_CODES = new Set<LanguageCode>([
  'en',
  'es',
  'fr',
  'de',
  'pt',
  'it',
  'ja',
  'zh',
  'ko',
  'ar',
]);

export function isValidLanguageCode(val: unknown): val is LanguageCode {
  return typeof val === 'string' && VALID_LANGUAGE_CODES.has(val as LanguageCode);
}

// Fill strings that would otherwise fall back to English (see i18n-completions.ts).
Object.assign(UI_TRANSLATIONS, applyCompletions('UI', UI_TRANSLATIONS));
