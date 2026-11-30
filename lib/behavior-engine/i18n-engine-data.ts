import { EXTRA_LOCALIZED_RULES, EXTRA_PLAIN_I18N } from './i18n-engine-extra';
import type { ActionStrategyId, ArchetypeId, BehavioralRules, LanguageCode } from './types';

/**
 * Per-language wording the engine uses in its advice (moved out of engine.ts so the browser only
 * loads the active language; see engine-locale.ts).
 */
export const LOCALIZED_RULES: Record<
  Exclude<LanguageCode, 'en'>,
  Record<ActionStrategyId, Omit<BehavioralRules, 'wordCountRange' | 'askQuestion'>>
> = {
  es: {
    validate_empathize: {
      questionRationale: 'Invita su perspectiva suavemente después de validar cómo se siente.',
      toneCalibration: 'Cálido, sereno y sin prisas; reconoce la inquietud sin escalar la urgencia.',
      avoidList: [
        'Defenderte de inmediato con "En realidad, yo..."',
        'Listas largas de argumentos o varias preguntas seguidas',
        'Minimizar con frases como "cálmate" o "no es para tanto"',
      ],
      exampleFraming:
        'Entiendo por qué esto generó frustración; gracias por decirlo claro. ¿Qué parte sientes que más urge ajustar?',
    },
    deescalate_anchor: {
      questionRationale: 'La alta tensión dificulta procesar detalles; ofrece una elección sencilla y clara.',
      toneCalibration: 'Tono bajo, sereno, sin actitud defensiva y enfocado en el objetivo común.',
      avoidList: [
        'Signos de exclamación, mayúsculas o sarcasmo reactivo',
        'Repasar culpas pasadas punto por punto',
        'Párrafos largos (>60 palabras) que aumentan la carga mental',
      ],
      exampleFraming:
        'Tienes razón en que el plazo está ajustado. Hagamos una pausa y prioricemos: ¿qué resolvemos primero, el alcance o la entrega?',
    },
    direct_clarify: {
      questionRationale: 'Elimina la ambigüedad directamente y sin rodeos para facilitar una respuesta rápida.',
      toneCalibration: 'Claro, objetivo, directo y respetuoso de su tiempo.',
      avoidList: [
        'Rodeos excesivos ("tal vez", "como que", "solo por si acaso")',
        'Disculparte de más antes de hacer una pregunta sencilla',
        'Incluir más de una pregunta en el mismo mensaje',
      ],
      exampleFraming:
        'Para desbloquear esto antes de las 3 PM: ¿avanzamos con la opción A tal cual o esperamos la versión revisada?',
    },
    strategic_space: {
      questionRationale: 'Dar espacio sin preguntas evita mayor distanciamiento cuando responde más lento.',
      toneCalibration: 'Ligero, sin presión, tranquilo y sin insistencia.',
      avoidList: [
        'Enviar mensajes repetidos para presionar ("¿pudiste verlo?")',
        'Respuestas cortantes o pasivo-agresivas ("ok", "como quieras")',
        'Exigir una respuesta o fecha límite inmediata',
      ],
      exampleFraming:
        'Sin prisa por esto; tómate el tiempo que necesites y me escribes cuando tengas un hueco esta semana.',
    },
    mirror_pace: {
      questionRationale: 'La curiosidad recíproca mantiene el impulso cuando ya hay sintonía y confianza.',
      toneCalibration: 'Iguala la longitud de sus mensajes, el uso de "nosotros" y su nivel de energía.',
      avoidList: [
        'Cambiar de golpe a respuestas frías de una palabra',
        'Responder con mensajes tres veces más largos de repente',
        'Cambiar de tema antes de reconocer lo que compartió',
      ],
      exampleFraming:
        'Coincido totalmente con lo que notaste. ¿Cómo ves el siguiente paso por tu lado?',
    },
    playful_reframe: {
      questionRationale: 'Una curiosidad ligera con calidez suave recupera la fluidez de la charla.',
      toneCalibration: 'Calidez amable y natural, sin chistes forzados cuando la energía es moderada.',
      avoidList: [
        'Sarcasmo o bromas pesadas si la confianza está baja',
        'Sobreanalizar demasiado el tono de la conversación',
        'Exceso de signos de exclamación si su energía es baja',
      ],
      exampleFraming:
        'Justo eso—al menos sobrevivimos al arranque de semana. ¿Te va bien charlar 15 minutos mañana para alinear notas?',
    },
  },
  fr: {
    validate_empathize: {
      questionRationale: 'Invitez leur point de vue avec douceur après avoir reconnu leur ressenti.',
      toneCalibration: 'Chaleureux, posé et calme ; accueillez la préoccupation sans amplifier l’urgence.',
      avoidList: [
        'Vous justifier d’emblée avec « En fait, j’ai... »',
        'Réfutations en rafale ou plusieurs questions à la fois',
        'Minimiser avec « calme-toi » ou « ce n’est rien »',
      ],
      exampleFraming:
        'Je comprends pourquoi c’était frustrant — merci de l’avoir dit franchement. Qu’est-ce qui coince le plus pour qu’on règle ça proprement ?',
    },
    deescalate_anchor: {
      questionRationale: 'Une forte tension nuit à l’analyse ; proposez un choix simple et concret.',
      toneCalibration: 'Calme, non défensif, régulier et ancré sur un objectif partagé.',
      avoidList: [
        'Points d’exclamation, majuscules ou ironie réactive',
        'Reproches détaillés sur le passé',
        'Longs paragraphes (>60 mots) qui saturent l’attention',
      ],
      exampleFraming:
        'Vous avez raison, le délai est serré. Prenons un instant pour prioriser : on traite d’abord le périmètre ou la passation ?',
    },
    direct_clarify: {
      questionRationale: 'Levez l’ambiguïté directement et sans détours pour faciliter la réponse.',
      toneCalibration: 'Clair, factuel, concis et respectueux de leur temps.',
      avoidList: [
        'Accumuler les hésitations (« peut-être », « un peu », « éventuellement »)',
        'Trop vous excuser avant une question simple',
        'Poser plusieurs questions dans un seul message',
      ],
      exampleFraming:
        'Pour avancer avant 15h : on livre l’option A telle quelle ou on attend la version révisée ?',
    },
    strategic_space: {
      questionRationale: 'Retirer la pression d’une question évite le repli quand les réponses ralentissent.',
      toneCalibration: 'Léger, sans exigence, serein et sans relance.',
      avoidList: [
        'Relances répétées (« juste pour vérifier ? »)',
        'Brièveté sèche ou passive-agressive (« ok », « peu importe »)',
        'Exiger une réponse immédiate',
      ],
      exampleFraming:
        'Aucune urgence là-dessus — prenez le temps qu’il vous faut et faites-moi signe dès que votre semaine s’allège.',
    },
    mirror_pace: {
      questionRationale: 'Une curiosité réciproque entretient l’élan lorsque la confiance est alignée.',
      toneCalibration: 'Accordez la longueur de vos messages, le « nous » et le niveau d’énergie.',
      avoidList: [
        'Basculer soudain vers des réponses froides d’un seul mot',
        'Écrire trois fois plus long d’un coup',
        'Changer de sujet sans rebondir sur leur message',
      ],
      exampleFraming:
        'Ça rejoint tout à fait ce que j’ai observé aussi. Comment voyez-vous la suite de votre côté ?',
    },
    playful_reframe: {
      questionRationale: 'Une curiosité légère et chaleureuse relance naturellement l’échange.',
      toneCalibration: 'Chaleureux, souple et convivial sans humour forcé.',
      avoidList: [
        'Sarcasme ou taquinerie si la confiance est basse',
        'Sur-analyse sérieuse de la discussion',
        'Trop de points d’exclamation si leur rythme est calme',
      ],
      exampleFraming:
        'Bien vu — on a au moins survécu au début de semaine. On prend 15 minutes demain pour échanger nos notes ?',
    },
  },
  de: {
    validate_empathize: {
      questionRationale: 'Lade behutsam zu ihrer Sichtweise ein, nachdem du ihr Gefühl benannt hast.',
      toneCalibration: 'Warm, ruhig und entschleunigt; nimm das Anliegen ernst ohne Hektik.',
      avoidList: [
        'Sofortige Rechtfertigung mit „Eigentlich habe ich...“',
        'Lange Gegenargumente oder mehrere Fragen gleichzeitig',
        'Abwiegeln mit „Beruhig dich“ oder „Ist nicht so schlimm“',
      ],
      exampleFraming:
        'Ich verstehe, warum das frustrierend war — danke für die klare Rückmeldung. Was hakt gerade am meisten, damit wir es sauber lösen?',
    },
    deescalate_anchor: {
      questionRationale: 'Hohe Anspannung erschwert komplexe Abwägungen; biete eine einfache Wahl.',
      toneCalibration: 'Ruhig, sachlich, nicht defensiv und auf das gemeinsame Ziel fokussiert.',
      avoidList: [
        'Ausrufezeichen, Großbuchstaben oder gereizter Sarkasmus',
        'Punkt-für-Punkt-Schuldzuweisungen',
        'Lange Absätze (>60 Wörter), die überfordern',
      ],
      exampleFraming:
        'Du hast recht, der Zeitplan ist eng. Lass uns kurz sortieren: Ist Umfang oder Übergabe jetzt Priorität?',
    },
    direct_clarify: {
      questionRationale: 'Sprich Unklarheiten ohne Umschweife an, damit die Antwort leicht fällt.',
      toneCalibration: 'Präzise, objektiv, klar und respektvoll gegenüber der Zeit.',
      avoidList: [
        'Weichmacher („vielleicht“, „irgendwie“, „eventuell“)',
        'Übermäßige Entschuldigungen vor einer einfachen Frage',
        'Mehr als eine Frage in derselben Nachricht',
      ],
      exampleFraming:
        'Damit wir vor 15 Uhr weiterkommen: Sollen wir Option A direkt umsetzen oder auf das Update warten?',
    },
    strategic_space: {
      questionRationale: 'Ohne Fragedruck verhinderst du weiteren Rückzug bei langsameren Antworten.',
      toneCalibration: 'Unaufgeregt, ohne Druck, gelassen und nicht drängend.',
      avoidList: [
        'Doppel-Nachrichten („wollte nur kurz nachhaken?“)',
        'Passiv-aggressive Kürze („ok“, „mir egal“)',
        'Sofortige Rückmeldung oder Frist einfordern',
      ],
      exampleFraming:
        'Kein Stress deswegen — nimm dir die Zeit, die du brauchst, und melde dich einfach, wenn es bei dir passt.',
    },
    mirror_pace: {
      questionRationale: 'Gegenseitiges Interesse hält den Fluss stabil, wenn Vertrauen bereits da ist.',
      toneCalibration: 'Passe Satzlänge, „wir“-Bezug und Energieniveau an dein Gegenüber an.',
      avoidList: [
        'Abrupter Wechsel zu kalten Ein-Wort-Antworten',
        'Plötzlich dreimal längere Texte schreiben',
        'Themenwechsel ohne auf den vorherigen Punkt einzugehen',
      ],
      exampleFraming:
        'Das deckt sich genau mit meinem Eindruck. Wie siehst du den nächsten Schritt von deiner Seite?',
    },
    playful_reframe: {
      questionRationale: 'Leichte Neugier mit warmer Lockerheit bringt den Austausch wieder in Fluss.',
      toneCalibration: 'Freundlich, locker und einladend ohne erzwungene Witze.',
      avoidList: [
        'Sarkasmus oder Neckereien bei geringem Vertrauen',
        'Schwere Meta-Analyse des Gesprächs',
        'Zu viele Ausrufezeichen bei ruhigem Tonfall',
      ],
      exampleFraming:
        'Fairer Punkt — immerhin haben wir den Wochenstart überstanden. Sollen wir morgen 15 Minuten Notizen abgleichen?',
    },
  },
  pt: {
    validate_empathize: {
      questionRationale: 'Convide a perspectiva com calma depois de reconhecer o sentimento.',
      toneCalibration: 'Caloroso, firme e sem pressa; acolha a preocupação sem aumentar a urgência.',
      avoidList: [
        'Se defender logo de cara com "Na verdade, eu..."',
        'Vários contra-argumentos ou muitas perguntas seguidas',
        'Minimizar com "acalme-se" ou "não é para tanto"',
      ],
      exampleFraming:
        'Entendo por que isso gerou frustração — obrigado por avisar direto. O que mais está travando para ajustarmos bem?',
    },
    deescalate_anchor: {
      questionRationale: 'Alta tensão dificulta análises longas; ofereça uma escolha simples.',
      toneCalibration: 'Calmo, não defensivo, constante e focado no objetivo em comum.',
      avoidList: [
        'Exclamações, letras maiúsculas ou sarcasmo',
        'Cobranças detalhadas sobre erros passados',
        'Parágrafos longos (>60 palavras) que aumentam a carga',
      ],
      exampleFraming:
        'Você tem razão, o prazo está apertado. Vamos pausar um segundo e alinhar: a prioridade agora é escopo ou entrega?',
    },
    direct_clarify: {
      questionRationale: 'Vá direto ao ponto sem rodeios para facilitar uma resposta rápida.',
      toneCalibration: 'Direto, objetivo, claro e respeitoso com o tempo.',
      avoidList: [
        'Excesso de hesitações ("talvez", "meio que", "quem sabe")',
        'Pedir desculpas demais antes de uma pergunta simples',
        'Juntar mais de uma pergunta na mesma mensagem',
      ],
      exampleFraming:
        'Para destravarmos antes das 15h: seguimos com a opção A como está ou aguardamos a revisão?',
    },
    strategic_space: {
      questionRationale: 'Tirar a pressão de perguntas evita afastamento quando a resposta demora.',
      toneCalibration: 'Leve, sem cobrança, tranquilo e sem insistir.',
      avoidList: [
        'Mandar mensagens repetidas cobrando ("conseguiu ver?")',
        'Respostas secas ou passivo-agressivas ("ok", "tanto faz")',
        'Exigir resposta ou prazo imediato',
      ],
      exampleFraming:
        'Sem pressa alguma nisso — tire o tempo que precisar e me avise quando sua semana aliviar.',
    },
    mirror_pace: {
      questionRationale: 'Curiosidade mútua mantém o ritmo quando já existe sintonia e confiança.',
      toneCalibration: 'Acompanhe o tamanho das frases, o uso de "nós" e o nível de energia.',
      avoidList: [
        'Mudar de repente para respostas frias de uma palavra',
        'Escrever mensagens três vezes maiores do nada',
        'Mudar de assunto sem responder ao ponto anterior',
      ],
      exampleFraming:
        'Faz todo sentido com o que notei também. Como você enxerga o próximo passo por aí?',
    },
    playful_reframe: {
      questionRationale: 'Curiosidade leve com simpatia ajuda a destravar o ritmo da conversa.',
      toneCalibration: 'Simpático, acolhedor e leve, sem piadas forçadas.',
      avoidList: [
        'Sarcasmo ou brincadeiras se a confiança estiver baixa',
        'Análise pesada demais sobre a própria conversa',
        'Exagerar nas exclamações se a outra pessoa estiver calma',
      ],
      exampleFraming:
        'Justo — pelo menos sobrevivemos à segunda-feira. Topa 15 minutos amanhã para trocar ideias?',
    },
  },
  ...EXTRA_LOCALIZED_RULES,
};


export const PLAIN_I18N: Record<
  LanguageCode,
  {
    moodMap: Record<ArchetypeId, string>;
    trends: { steady: string; heating: string; pulling: string; warming: string };
    actionAdvice: Record<ActionStrategyId, string>;
    shifts: { anomaly: string; slow: string; baseline: string };
    connector: string;
  }
> = {
  en: {
    moodMap: {
      receptive_warm: 'Warm & Open',
      analytical_neutral: 'Focused & Matter-of-Fact',
      guarded_defensive: 'Cautious & Guarded',
      withdrawn_low_bandwidth: 'Pulling Back / Low Energy',
      volatile_high_arousal: 'Tense & Frustrated',
    },
    trends: {
      steady: 'Steady',
      heating: 'Heating Up',
      pulling: 'Pulling Away',
      warming: 'Warming Up',
    },
    actionAdvice: {
      validate_empathize: 'acknowledge how they feel first before jumping into fixes.',
      deescalate_anchor: 'stay calm, keep your reply short, and focus on one simple next step.',
      direct_clarify: 'give a clear, direct answer and ask one simple question.',
      strategic_space: 'keep it light with no pressure so they can reply on their own time.',
      mirror_pace: 'match their tone and length to keep the conversation flowing naturally.',
      playful_reframe: 'keep things warm and lighthearted to ease the mood.',
    },
    shifts: {
      anomaly: 'They seem noticeably different from their usual tone right now',
      slow: 'They are taking much longer than usual to reply',
      baseline: 'Their tone is close to their usual baseline',
    },
    connector: 'and seem to be',
  },
  es: {
    moodMap: {
      receptive_warm: 'Cálido y Abierto',
      analytical_neutral: 'Enfocado y Objetivo',
      guarded_defensive: 'Cauteloso y Defensivo',
      withdrawn_low_bandwidth: 'Distante / Poca Energía',
      volatile_high_arousal: 'Tenso y Frustrado',
    },
    trends: {
      steady: 'Estable',
      heating: 'Subiendo Tensión',
      pulling: 'Alejándose',
      warming: 'Mejorando',
    },
    actionAdvice: {
      validate_empathize: 'reconoce primero cómo se sienten antes de pasar a soluciones.',
      deescalate_anchor: 'mantén la calma, responde breve y enfócate en un solo paso.',
      direct_clarify: 'da una respuesta clara y directa con una sola pregunta sencilla.',
      strategic_space: 'mantén el tono ligero y sin presión para que respondan a su ritmo.',
      mirror_pace: 'iguala su tono y extensión para que la charla fluya con naturalidad.',
      playful_reframe: 'aporta calidez y ligereza para suavizar el ambiente.',
    },
    shifts: {
      anomaly: 'Su tono actual se nota distinto a su comportamiento habitual',
      slow: 'Están tardando mucho más de lo normal en responder',
      baseline: 'Su tono está cerca de su línea base habitual',
    },
    connector: 'y suenan',
  },
  fr: {
    moodMap: {
      receptive_warm: 'Chaleureux et Ouvert',
      analytical_neutral: 'Concentré et Factuel',
      guarded_defensive: 'Prudent et Sur la Réserve',
      withdrawn_low_bandwidth: 'En Retrait / Faible Énergie',
      volatile_high_arousal: 'Tendu et Frustré',
    },
    trends: {
      steady: 'Stable',
      heating: 'Tension en Hausse',
      pulling: 'En Retrait',
      warming: 'Plus Chaleureux',
    },
    actionAdvice: {
      validate_empathize: 'reconnaissez d’abord leur ressenti avant de proposer des solutions.',
      deescalate_anchor: 'restez calme, répondez brièvement et ciblez une seule étape simple.',
      direct_clarify: 'donnez une réponse claire et directe avec une seule question simple.',
      strategic_space: 'restez léger et sans pression pour qu’ils répondent à leur rythme.',
      mirror_pace: 'accordez votre ton et votre longueur pour garder un échange fluide.',
      playful_reframe: 'gardez une touche chaleureuse et légère pour détendre l’atmosphère.',
    },
    shifts: {
      anomaly: 'Leur ton actuel s’écarte nettement de leur style habituel',
      slow: 'Ils mettent nettement plus de temps que d’habitude à répondre',
      baseline: 'Leur ton reste proche de leur niveau habituel',
    },
    connector: 'avec un ton',
  },
  de: {
    moodMap: {
      receptive_warm: 'Warm & Offen',
      analytical_neutral: 'Fokussiert & Sachlich',
      guarded_defensive: 'Vorsichtig & Zurückhaltend',
      withdrawn_low_bandwidth: 'Zurückgezogen / Wenig Energie',
      volatile_high_arousal: 'Angespannt & Frustriert',
    },
    trends: {
      steady: 'Stabil',
      heating: 'Eskalierend',
      pulling: 'Rückzug',
      warming: 'Wird Wärmer',
    },
    actionAdvice: {
      validate_empathize: 'erkenne zuerst ihr Gefühl an, bevor du zu Lösungen springst.',
      deescalate_anchor: 'bleib ruhig, antworte kurz und fokussiere einen einfachen Schritt.',
      direct_clarify: 'gib eine klare, direkte Antwort mit einer einzigen einfachen Frage.',
      strategic_space: 'halte es locker und ohne Druck, damit sie in ihrem Tempo antworten.',
      mirror_pace: 'passe Tonfall und Länge an, damit das Gespräch natürlich weiterläuft.',
      playful_reframe: 'halte die Stimmung warm und leicht, um Anspannung zu lösen.',
    },
    shifts: {
      anomaly: 'Ihr Ton weicht spürbar von ihrem üblichen Stil ab',
      slow: 'Sie brauchen deutlich länger als sonst für eine Antwort',
      baseline: 'Ihr Ton liegt nah an ihrer gewohnten Basislinie',
    },
    connector: 'und wirken',
  },
  pt: {
    moodMap: {
      receptive_warm: 'Caloroso e Aberto',
      analytical_neutral: 'Focado e Objetivo',
      guarded_defensive: 'Cauteloso e Defensivo',
      withdrawn_low_bandwidth: 'Distante / Pouca Energia',
      volatile_high_arousal: 'Tenso e Frustrado',
    },
    trends: {
      steady: 'Estável',
      heating: 'Esquentando',
      pulling: 'Se Afastando',
      warming: 'Melhorando',
    },
    actionAdvice: {
      validate_empathize: 'reconheça como se sentem primeiro antes de ir para soluções.',
      deescalate_anchor: 'mantenha a calma, responda curto e foque em um próximo passo simples.',
      direct_clarify: 'dê uma resposta clara e direta com apenas uma pergunta simples.',
      strategic_space: 'mantenha leve e sem pressão para que respondam no próprio tempo.',
      mirror_pace: 'acompanhe o tom e o tamanho das mensagens para manter o fluxo natural.',
      playful_reframe: 'mantenha um tom acolhedor e leve para suavizar o clima.',
    },
    shifts: {
      anomaly: 'O tom atual parece bem diferente do padrão habitual',
      slow: 'Estão demorando bem mais que o normal para responder',
      baseline: 'O tom está próximo da linha de base habitual',
    },
    connector: 'e parecem',
  },
  ...EXTRA_PLAIN_I18N,
};

