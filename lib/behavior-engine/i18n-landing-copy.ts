import type { LanguageCode } from './types';

/** The landing page's main lines, in plain language. Applied over the base landing translations. */
export interface LandingCopy {
  eyebrow: string;
  subheadline: string;
  features: [string, string, string, string, string, string];
  whyHeading: string;
  whyBody: string;
  useCasesHeading: string;
  c1Title: string;
  /** "Call <code>/analyze</code> or <code>/recommend</code> …" is assembled from these three parts. */
  c1Before: string;
  c1Mid: string;
  c1BodyAfter: string;
  howHeading: string;
  apiHeading: string;
  closingHeading: string;
  closingBody: string;
  closingCta: string;
  tagline: string;
}

export const LANDING_COPY: Record<LanguageCode, LandingCopy> = {
  en: {
    eyebrow: 'Open-source conversation analysis',
    subheadline:
      'Cadence looks at what was said, how it was said and how long each reply took. It tells you how the other person seems to feel, whether that is changing and what might help next, and shows every number behind the advice.',
    features: ['Simple and Advanced views', 'Any chat app', 'Group chats', 'Works offline', '10 languages', 'Free and open source'],
    whyHeading: 'Most tools give you a label or a guess. Cadence shows its working.',
    whyBody:
      'Sentiment tools reduce a whole exchange to positive or negative. Chatbots improvise advice you cannot check. Neither tells you why things got tense, whether a slow reply is normal for that person, or what changed the suggestion.',
    useCasesHeading: 'For hard conversations, and for people building chat tools.',
    c1Title: 'Give your bot a read on the conversation before it replies.',
    c1Before: 'Call',
    c1Mid: 'or',
    c1BodyAfter:
      'from your support bot, assistant or agent. Send a message thread or any chat export and get back the mood, how sure Cadence is, any warning signs and clear rules for the reply.',
    howHeading: 'From messages and timestamps to a suggested next move.',
    apiHeading: 'Use the same engine from your own app.',
    closingHeading: 'Try a sample conversation, or bring your own.',
    closingBody:
      'Start in the Simple view and switch to Advanced whenever you want to see the maths. Nothing you paste leaves your browser.',
    closingCta: 'Open the workbench',
    tagline: 'Open-source conversation analysis, made by PrinceJoseph.',
  },
  es: {
    eyebrow: 'Análisis de conversaciones de código abierto',
    subheadline:
      'Cadence se fija en lo que se dijo, en cómo se dijo y en cuánto tardó cada respuesta. Te dice cómo parece sentirse la otra persona, si eso está cambiando y qué podría ayudar, y muestra cada número detrás del consejo.',
    features: ['Vistas Simple y Avanzada', 'Cualquier app de chat', 'Chats grupales', 'Funciona sin conexión', '10 idiomas', 'Gratis y de código abierto'],
    whyHeading: 'La mayoría de las herramientas te dan una etiqueta o una suposición. Cadence muestra su razonamiento.',
    whyBody:
      'Las herramientas de sentimiento reducen toda una conversación a positivo o negativo. Los chatbots improvisan consejos que no puedes comprobar. Ninguno te dice por qué subió la tensión, si una respuesta lenta es normal en esa persona o qué cambió la sugerencia.',
    useCasesHeading: 'Para conversaciones difíciles y para quien crea herramientas de chat.',
    c1Title: 'Dale a tu bot una lectura de la conversación antes de que responda.',
    c1Before: 'Llama a',
    c1Mid: 'o',
    c1BodyAfter:
      'desde tu bot de soporte, asistente o agente. Envía un hilo de mensajes o cualquier exportación de chat y recibe el ánimo, cuánta seguridad tiene Cadence, las señales de alerta y reglas claras para la respuesta.',
    howHeading: 'De mensajes y horas de envío a un siguiente paso sugerido.',
    apiHeading: 'Usa el mismo motor desde tu propia app.',
    closingHeading: 'Prueba una conversación de ejemplo o trae la tuya.',
    closingBody:
      'Empieza en la vista Simple y cambia a Avanzada cuando quieras ver las matemáticas. Nada de lo que pegues sale de tu navegador.',
    closingCta: 'Abrir el banco de trabajo',
    tagline: 'Análisis de conversaciones de código abierto, creado por PrinceJoseph.',
  },
  fr: {
    eyebrow: 'Analyse de conversations open source',
    subheadline:
      'Cadence regarde ce qui a été dit, comment et en combien de temps chaque réponse est arrivée. Il vous indique ce que l’autre personne semble ressentir, si cela évolue et ce qui pourrait aider, et montre chaque chiffre derrière le conseil.',
    features: ['Vues Simple et Avancée', 'Toutes les apps de discussion', 'Discussions de groupe', 'Fonctionne hors ligne', '10 langues', 'Gratuit et open source'],
    whyHeading: 'La plupart des outils donnent une étiquette ou une supposition. Cadence montre son raisonnement.',
    whyBody:
      'Les outils de sentiment réduisent tout un échange à positif ou négatif. Les chatbots improvisent des conseils invérifiables. Aucun ne dit pourquoi la tension monte, si une réponse lente est normale chez cette personne, ni ce qui a changé la suggestion.',
    useCasesHeading: 'Pour les conversations difficiles, et pour ceux qui créent des outils de discussion.',
    c1Title: 'Donnez à votre bot une lecture de la conversation avant qu’il réponde.',
    c1Before: 'Appelez',
    c1Mid: 'ou',
    c1BodyAfter:
      'depuis votre bot de support, votre assistant ou votre agent. Envoyez un fil de messages ou n’importe quel export de discussion et recevez l’humeur, le degré de certitude de Cadence, les signaux d’alerte et des règles claires pour la réponse.',
    howHeading: 'Des messages et de leurs horaires à une prochaine étape suggérée.',
    apiHeading: 'Utilisez le même moteur dans votre propre application.',
    closingHeading: 'Essayez une conversation exemple, ou apportez la vôtre.',
    closingBody:
      'Commencez en vue Simple et passez en Avancée quand vous voulez voir les calculs. Rien de ce que vous collez ne quitte votre navigateur.',
    closingCta: 'Ouvrir l’atelier',
    tagline: 'Analyse de conversations open source, créée par PrinceJoseph.',
  },
  de: {
    eyebrow: 'Open-Source-Gesprächsanalyse',
    subheadline:
      'Cadence schaut darauf, was gesagt wurde, wie es gesagt wurde und wie lange jede Antwort dauerte. Es zeigt dir, wie sich die andere Person zu fühlen scheint, ob sich das ändert und was helfen könnte, und legt jede Zahl hinter dem Rat offen.',
    features: ['Einfache und erweiterte Ansicht', 'Jede Chat-App', 'Gruppenchats', 'Funktioniert offline', '10 Sprachen', 'Kostenlos und Open Source'],
    whyHeading: 'Die meisten Tools liefern ein Etikett oder eine Vermutung. Cadence zeigt seinen Rechenweg.',
    whyBody:
      'Stimmungs-Tools reduzieren ein ganzes Gespräch auf positiv oder negativ. Chatbots improvisieren Ratschläge, die du nicht prüfen kannst. Keins sagt dir, warum es angespannt wurde, ob eine langsame Antwort für diese Person normal ist oder was den Vorschlag verändert hat.',
    useCasesHeading: 'Für schwierige Gespräche und für alle, die Chat-Tools bauen.',
    c1Title: 'Gib deinem Bot ein Gespür für das Gespräch, bevor er antwortet.',
    c1Before: 'Rufe',
    c1Mid: 'oder',
    c1BodyAfter:
      'aus deinem Support-Bot, Assistenten oder Agenten auf. Sende einen Nachrichtenverlauf oder einen beliebigen Chat-Export und erhalte die Stimmung, wie sicher sich Cadence ist, Warnsignale und klare Regeln für die Antwort.',
    howHeading: 'Von Nachrichten und Zeitstempeln zu einem vorgeschlagenen nächsten Schritt.',
    apiHeading: 'Nutze dieselbe Engine in deiner eigenen App.',
    closingHeading: 'Probier ein Beispielgespräch aus oder bring dein eigenes mit.',
    closingBody:
      'Starte in der einfachen Ansicht und wechsle zur erweiterten, wann immer du die Mathematik sehen willst. Nichts, was du einfügst, verlässt deinen Browser.',
    closingCta: 'Werkbank öffnen',
    tagline: 'Open-Source-Gesprächsanalyse, entwickelt von PrinceJoseph.',
  },
  pt: {
    eyebrow: 'Análise de conversas de código aberto',
    subheadline:
      'O Cadence observa o que foi dito, como foi dito e quanto tempo cada resposta levou. Ele mostra como a outra pessoa parece estar se sentindo, se isso está mudando e o que pode ajudar, com cada número por trás do conselho à vista.',
    features: ['Visões Simples e Avançada', 'Qualquer app de chat', 'Conversas em grupo', 'Funciona offline', '10 idiomas', 'Gratuito e de código aberto'],
    whyHeading: 'A maioria das ferramentas dá um rótulo ou um palpite. O Cadence mostra o raciocínio.',
    whyBody:
      'Ferramentas de sentimento reduzem uma conversa inteira a positivo ou negativo. Chatbots improvisam conselhos que você não consegue conferir. Nenhum diz por que a tensão subiu, se uma resposta lenta é normal para aquela pessoa ou o que mudou a sugestão.',
    useCasesHeading: 'Para conversas difíceis e para quem cria ferramentas de chat.',
    c1Title: 'Dê ao seu bot uma leitura da conversa antes que ele responda.',
    c1Before: 'Chame',
    c1Mid: 'ou',
    c1BodyAfter:
      'a partir do seu bot de suporte, assistente ou agente. Envie uma sequência de mensagens ou qualquer exportação de chat e receba o humor, o quanto o Cadence tem certeza, sinais de alerta e regras claras para a resposta.',
    howHeading: 'De mensagens e horários a um próximo passo sugerido.',
    apiHeading: 'Use o mesmo motor no seu próprio app.',
    closingHeading: 'Experimente uma conversa de exemplo ou traga a sua.',
    closingBody:
      'Comece na visão Simples e mude para a Avançada quando quiser ver a matemática. Nada do que você cola sai do seu navegador.',
    closingCta: 'Abrir a bancada',
    tagline: 'Análise de conversas de código aberto, criada por PrinceJoseph.',
  },
  it: {
    eyebrow: 'Analisi delle conversazioni open source',
    subheadline:
      'Cadence guarda cosa è stato detto, come è stato detto e quanto ha impiegato ogni risposta. Ti dice come sembra sentirsi l’altra persona, se la cosa sta cambiando e cosa potrebbe aiutare, e mostra ogni numero dietro il consiglio.',
    features: ['Viste Semplice e Avanzata', 'Qualsiasi app di chat', 'Chat di gruppo', 'Funziona offline', '10 lingue', 'Gratuito e open source'],
    whyHeading: 'La maggior parte degli strumenti dà un’etichetta o un’ipotesi. Cadence mostra il ragionamento.',
    whyBody:
      'Gli strumenti di sentiment riducono un’intera conversazione a positiva o negativa. I chatbot improvvisano consigli che non puoi verificare. Nessuno ti dice perché è salita la tensione, se una risposta lenta è normale per quella persona o cosa ha cambiato il suggerimento.',
    useCasesHeading: 'Per le conversazioni difficili e per chi crea strumenti di chat.',
    c1Title: 'Dai al tuo bot una lettura della conversazione prima che risponda.',
    c1Before: 'Chiama',
    c1Mid: 'o',
    c1BodyAfter:
      'dal tuo bot di assistenza, assistente o agente. Invia un thread di messaggi o qualsiasi export di chat e ricevi l’umore, quanto è sicuro Cadence, i segnali di allarme e regole chiare per la risposta.',
    howHeading: 'Dai messaggi e dagli orari a un prossimo passo suggerito.',
    apiHeading: 'Usa lo stesso motore nella tua app.',
    closingHeading: 'Prova una conversazione di esempio o porta la tua.',
    closingBody:
      'Inizia dalla vista Semplice e passa ad Avanzata quando vuoi vedere i calcoli. Nulla di ciò che incolli lascia il tuo browser.',
    closingCta: 'Apri il banco di lavoro',
    tagline: 'Analisi delle conversazioni open source, creata da PrinceJoseph.',
  },
  ja: {
    eyebrow: 'オープンソースの会話分析',
    subheadline:
      'Cadence は、何を言ったか、どう言ったか、返信までどれくらいかかったかを見ます。相手がどう感じていそうか、それが変わってきているか、次に何が役立ちそうかを伝え、アドバイスの裏にある数字もすべて見せます。',
    features: ['シンプル／詳細表示', 'どのチャットアプリでも', 'グループチャット', 'オフラインで動作', '10 言語', '無料・オープンソース'],
    whyHeading: '多くのツールはラベルか推測を返すだけ。Cadence は考え方まで見せます。',
    whyBody:
      '感情分析ツールは会話全体をポジティブかネガティブかに押し込みます。チャットボットは確かめようのない助言をその場で作ります。どちらも、なぜ緊張が高まったのか、遅い返信がその人にとって普通なのか、何が提案を変えたのかは教えてくれません。',
    useCasesHeading: '難しい会話のために。そしてチャットツールを作る人のために。',
    c1Title: 'ボットが返信する前に、会話の空気を読ませる。',
    c1Before: '',
    c1Mid: 'または',
    c1BodyAfter:
      'をサポートボットやアシスタント、エージェントから呼び出してください。メッセージのやり取りやチャットのエクスポートを送ると、気分、Cadence の確信度、注意すべきサイン、返信のための明確なルールが返ってきます。',
    howHeading: 'メッセージと送信時刻から、次の一手の提案へ。',
    apiHeading: '同じエンジンを自分のアプリから使えます。',
    closingHeading: 'サンプルの会話で試すか、自分のチャットを持ち込んでください。',
    closingBody:
      'まずはシンプル表示から。計算を見たくなったらいつでも詳細表示に切り替えられます。貼り付けた内容がブラウザの外に出ることはありません。',
    closingCta: 'ワークベンチを開く',
    tagline: 'オープンソースの会話分析。作者 PrinceJoseph。',
  },
  zh: {
    eyebrow: '开源对话分析',
    subheadline:
      'Cadence 会看说了什么、怎么说的，以及每次回复隔了多久。它告诉你对方似乎有什么感受、这种感受是否在变化、下一步怎样做可能有帮助，并展示建议背后的每一个数字。',
    features: ['简洁与高级视图', '支持任何聊天应用', '群聊', '可离线使用', '10 种语言', '免费开源'],
    whyHeading: '大多数工具只给你一个标签或一个猜测。Cadence 会把推理过程摆出来。',
    whyBody:
      '情感分析工具把整段交流简化成积极或消极；聊天机器人临场给出你无法核实的建议。它们都不会告诉你气氛为什么变紧张、回复慢对这个人来说是否正常，或者是什么改变了建议。',
    useCasesHeading: '为艰难的对话而做，也为开发聊天工具的人而做。',
    c1Title: '让你的机器人在回复之前，先读懂这段对话。',
    c1Before: '在客服机器人、助手或智能体中调用',
    c1Mid: '或',
    c1BodyAfter:
      '。发送一段消息或任意聊天导出文件，即可得到对方的情绪、Cadence 的把握程度、需要注意的信号，以及清晰的回复规则。',
    howHeading: '从消息和时间戳，到建议的下一步。',
    apiHeading: '在你自己的应用里使用同一个引擎。',
    closingHeading: '试试示例对话，或者导入你自己的。',
    closingBody: '先从简洁视图开始，想看计算过程时随时切换到高级视图。你粘贴的内容不会离开你的浏览器。',
    closingCta: '打开工作台',
    tagline: '开源对话分析，由 PrinceJoseph 打造。',
  },
  ko: {
    eyebrow: '오픈소스 대화 분석',
    subheadline:
      'Cadence는 무엇을 말했는지, 어떻게 말했는지, 답장까지 얼마나 걸렸는지를 봅니다. 상대가 어떻게 느끼는 것 같은지, 그것이 변하고 있는지, 무엇이 도움이 될지 알려 주고, 조언 뒤의 모든 숫자를 보여 줍니다.',
    features: ['간단히 / 자세히 보기', '어떤 채팅 앱이든', '그룹 채팅', '오프라인에서도 작동', '10개 언어', '무료 오픈소스'],
    whyHeading: '대부분의 도구는 라벨이나 추측만 줍니다. Cadence는 계산 과정을 보여 줍니다.',
    whyBody:
      '감성 분석 도구는 대화 전체를 긍정이나 부정으로 줄여 버립니다. 챗봇은 확인할 수 없는 조언을 즉석에서 만듭니다. 둘 다 왜 긴장이 높아졌는지, 느린 답장이 그 사람에게 평소 같은지, 무엇이 제안을 바꿨는지 알려 주지 않습니다.',
    useCasesHeading: '어려운 대화를 위해, 그리고 채팅 도구를 만드는 사람들을 위해.',
    c1Title: '봇이 답하기 전에 대화의 분위기를 읽게 하세요.',
    c1Before: '',
    c1Mid: '또는',
    c1BodyAfter:
      ' API를 지원 봇, 어시스턴트, 에이전트에서 호출하세요. 메시지 스레드나 어떤 채팅 내보내기 파일이든 보내면 기분, Cadence의 확신 정도, 주의 신호, 답장을 위한 명확한 규칙을 돌려받습니다.',
    howHeading: '메시지와 보낸 시각에서 다음 한 수 제안까지.',
    apiHeading: '같은 엔진을 내 앱에서 사용하세요.',
    closingHeading: '샘플 대화로 시작하거나 내 채팅을 가져오세요.',
    closingBody: '간단히 보기로 시작하고, 계산을 보고 싶을 때 언제든 자세히 보기로 바꾸세요. 붙여넣은 내용은 브라우저 밖으로 나가지 않습니다.',
    closingCta: '워크벤치 열기',
    tagline: '오픈소스 대화 분석, PrinceJoseph 제작.',
  },
  ar: {
    eyebrow: 'تحليل محادثات مفتوح المصدر',
    subheadline:
      'ينظر Cadence إلى ما قيل وكيف قيل وكم استغرق كل رد. يخبرك بما يبدو أن الطرف الآخر يشعر به، وهل يتغيّر ذلك، وما الذي قد يساعد بعد ذلك، ويعرض كل رقم وراء النصيحة.',
    features: ['عرض بسيط ومتقدّم', 'أي تطبيق محادثة', 'المحادثات الجماعية', 'يعمل دون اتصال', '10 لغات', 'مجاني ومفتوح المصدر'],
    whyHeading: 'معظم الأدوات تعطيك تصنيفًا أو تخمينًا. Cadence يُريك طريقة تفكيره.',
    whyBody:
      'أدوات تحليل المشاعر تختزل المحادثة كلها في إيجابي أو سلبي، وروبوتات الدردشة ترتجل نصائح لا يمكنك التحقق منها. لا أحد منها يخبرك لماذا ارتفع التوتر، أو هل الرد البطيء طبيعي لهذا الشخص، أو ما الذي غيّر الاقتراح.',
    useCasesHeading: 'للمحادثات الصعبة، ولمن يبنون أدوات المحادثة.',
    c1Title: 'امنح روبوتك قراءة للمحادثة قبل أن يرد.',
    c1Before: 'استدعِ',
    c1Mid: 'أو',
    c1BodyAfter:
      'من روبوت الدعم أو المساعد أو الوكيل لديك. أرسل سلسلة رسائل أو أي ملف تصدير لمحادثة، وستحصل على المزاج ومدى ثقة Cadence وعلامات التحذير وقواعد واضحة للرد.',
    howHeading: 'من الرسائل وأوقات إرسالها إلى خطوة تالية مقترحة.',
    apiHeading: 'استخدم المحرّك نفسه من تطبيقك.',
    closingHeading: 'جرّب محادثة نموذجية، أو أحضر محادثتك.',
    closingBody: 'ابدأ بالعرض البسيط وانتقل إلى المتقدّم متى أردت رؤية الحسابات. لا شيء مما تلصقه يغادر متصفحك.',
    closingCta: 'افتح منصة العمل',
    tagline: 'تحليل محادثات مفتوح المصدر، من صنع PrinceJoseph.',
  },
};
