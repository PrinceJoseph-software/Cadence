import type { LanguageCode } from './types';

import { TOUR_STEP_IDS } from '@/lib/onboarding';

export { TOUR_STEP_IDS };
export type TourStepId = (typeof TOUR_STEP_IDS)[number];

export interface TourStrings {
  start: string;
  next: string;
  back: string;
  skip: string;
  finish: string;
  /** "{n} of {total}" */
  stepOf: string;
  steps: Record<TourStepId, { title: string; body: string }>;
}

/** The first-visit guided tour of the workbench. */
export const TOUR_I18N: Record<LanguageCode, TourStrings> = {
  en: {
    start: 'Tour',
    next: 'Next',
    back: 'Back',
    skip: 'Skip tour',
    finish: 'Start exploring',
    stepOf: '{n} of {total}',
    steps: {
      welcome: {
        title: 'Welcome to Cadence',
        body: 'Cadence reads a conversation and suggests how to reply. This one-minute tour shows what each part does. Everything runs on your device.',
      },
      stream: {
        title: 'The conversation',
        body: 'Messages appear here. Under each message from the other person you see Cadence’s reading of their mood and how long they took to reply.',
      },
      composer: {
        title: 'Try it live',
        body: 'Add a message as them or as you, and choose how long the reply took. Every reading and suggestion updates instantly.',
      },
      read: {
        title: 'Their mood right now',
        body: 'Current vibe is their overall tone. Direction shows whether things are warming up or getting tense. Compared to normal checks it against their usual style.',
      },
      move: {
        title: 'What to do next',
        body: 'The recommended move and a ready-to-edit draft reply, chosen for your goal. Below it: a good length, the tone to use, and what to avoid.',
      },
      signals: {
        title: 'The five signals',
        body: 'Positivity, urgency, effort, directness and warmth, measured from wording, punctuation and timing. Tap the (?) icons for details.',
      },
      context: {
        title: 'Set the situation',
        body: 'Choose the kind of conversation (work, casual, tension or personal) and your goal next to it. The advice adapts to both.',
      },
      mode: {
        title: 'Simple or Advanced',
        body: 'Simple gives plain answers. Advanced shows every number behind them: weights, probabilities and equations.',
      },
      import: {
        title: 'Bring your own chat',
        body: 'Import an export from WhatsApp, Telegram, Discord, Slack, Messenger, iMessage and more. It is analysed in your browser and never uploaded.',
      },
      group: {
        title: 'Group chats',
        body: 'For group chats, the Group view shows how each person feels, who mirrors whom, who leads the conversation and when it turned.',
      },
      done: {
        title: 'You’re ready',
        body: 'Start with a sample conversation or import your own. You can replay this tour any time with the Tour button.',
      },
    },
  },
  es: {
    start: 'Recorrido',
    next: 'Siguiente',
    back: 'Atrás',
    skip: 'Saltar recorrido',
    finish: 'Empezar a explorar',
    stepOf: '{n} de {total}',
    steps: {
      welcome: {
        title: 'Te damos la bienvenida a Cadence',
        body: 'Cadence lee una conversación y sugiere cómo responder. Este recorrido de un minuto muestra para qué sirve cada parte. Todo funciona en tu dispositivo.',
      },
      stream: {
        title: 'La conversación',
        body: 'Aquí aparecen los mensajes. Bajo cada mensaje de la otra persona verás la lectura de Cadence sobre su ánimo y cuánto tardó en responder.',
      },
      composer: {
        title: 'Pruébalo en vivo',
        body: 'Añade un mensaje como la otra persona o como tú, y elige cuánto tardó la respuesta. Cada lectura y sugerencia se actualiza al instante.',
      },
      read: {
        title: 'Su ánimo ahora mismo',
        body: 'El ambiente actual es su tono general. La dirección indica si la cosa mejora o se tensa. Comparado con lo normal lo contrasta con su estilo habitual.',
      },
      move: {
        title: 'Qué hacer ahora',
        body: 'El movimiento recomendado y un borrador de respuesta listo para editar, elegidos según tu objetivo. Debajo: la extensión adecuada, el tono y lo que conviene evitar.',
      },
      signals: {
        title: 'Las cinco señales',
        body: 'Positividad, urgencia, esfuerzo, franqueza y calidez, medidas a partir de las palabras, la puntuación y los tiempos. Toca los iconos (?) para ver detalles.',
      },
      context: {
        title: 'Define la situación',
        body: 'Elige el tipo de conversación (trabajo, informal, tensión o personal) y, al lado, tu objetivo. Los consejos se adaptan a ambos.',
      },
      mode: {
        title: 'Simple o Avanzado',
        body: 'Simple da respuestas claras. Avanzado muestra todos los números detrás: pesos, probabilidades y ecuaciones.',
      },
      import: {
        title: 'Trae tu propio chat',
        body: 'Importa una exportación de WhatsApp, Telegram, Discord, Slack, Messenger, iMessage y más. Se analiza en tu navegador y nunca se sube.',
      },
      group: {
        title: 'Chats grupales',
        body: 'En los chats grupales, la vista de grupo muestra cómo se siente cada persona, quién imita a quién, quién lleva la conversación y cuándo cambió.',
      },
      done: {
        title: 'Ya estás listo',
        body: 'Empieza con una conversación de ejemplo o importa la tuya. Puedes repetir este recorrido cuando quieras con el botón Recorrido.',
      },
    },
  },
  fr: {
    start: 'Visite',
    next: 'Suivant',
    back: 'Retour',
    skip: 'Passer la visite',
    finish: 'Commencer',
    stepOf: '{n} sur {total}',
    steps: {
      welcome: {
        title: 'Bienvenue dans Cadence',
        body: 'Cadence lit une conversation et suggère comment répondre. Cette visite d’une minute montre à quoi sert chaque partie. Tout fonctionne sur votre appareil.',
      },
      stream: {
        title: 'La conversation',
        body: 'Les messages s’affichent ici. Sous chaque message de l’autre personne, vous voyez la lecture de son humeur par Cadence et son délai de réponse.',
      },
      composer: {
        title: 'Essayez en direct',
        body: 'Ajoutez un message de sa part ou de la vôtre, et choisissez le délai de réponse. Chaque lecture et suggestion se met à jour aussitôt.',
      },
      read: {
        title: 'Son humeur en ce moment',
        body: 'L’ambiance actuelle est son ton général. La direction indique si les choses se réchauffent ou se tendent. Par rapport à d’habitude compare avec son style usuel.',
      },
      move: {
        title: 'Que faire ensuite',
        body: 'L’approche recommandée et un brouillon de réponse modifiable, choisis selon votre objectif. En dessous : la bonne longueur, le ton à adopter et ce qu’il faut éviter.',
      },
      signals: {
        title: 'Les cinq signaux',
        body: 'Positivité, urgence, effort, franchise et chaleur, mesurés à partir des mots, de la ponctuation et du rythme. Touchez les icônes (?) pour les détails.',
      },
      context: {
        title: 'Précisez la situation',
        body: 'Choisissez le type de conversation (travail, détente, tension ou personnel) et, à côté, votre objectif. Les conseils s’adaptent aux deux.',
      },
      mode: {
        title: 'Simple ou Avancé',
        body: 'Simple donne des réponses claires. Avancé montre tous les chiffres derrière : poids, probabilités et équations.',
      },
      import: {
        title: 'Importez votre discussion',
        body: 'Importez un export de WhatsApp, Telegram, Discord, Slack, Messenger, iMessage et d’autres. L’analyse se fait dans votre navigateur, sans envoi.',
      },
      group: {
        title: 'Discussions de groupe',
        body: 'Pour les discussions de groupe, la vue groupe montre ce que ressent chacun, qui imite qui, qui mène la conversation et quand elle a basculé.',
      },
      done: {
        title: 'Vous êtes prêt',
        body: 'Commencez avec une conversation exemple ou importez la vôtre. Vous pouvez relancer cette visite à tout moment avec le bouton Visite.',
      },
    },
  },
  de: {
    start: 'Tour',
    next: 'Weiter',
    back: 'Zurück',
    skip: 'Tour überspringen',
    finish: 'Loslegen',
    stepOf: '{n} von {total}',
    steps: {
      welcome: {
        title: 'Willkommen bei Cadence',
        body: 'Cadence liest ein Gespräch und schlägt vor, wie du antworten kannst. Diese einminütige Tour zeigt, wofür jeder Bereich da ist. Alles läuft auf deinem Gerät.',
      },
      stream: {
        title: 'Das Gespräch',
        body: 'Hier erscheinen die Nachrichten. Unter jeder Nachricht der anderen Person siehst du, wie Cadence ihre Stimmung liest und wie lange sie zum Antworten brauchte.',
      },
      composer: {
        title: 'Live ausprobieren',
        body: 'Füge eine Nachricht als die andere Person oder als du selbst hinzu und wähle die Antwortzeit. Alle Einschätzungen und Vorschläge aktualisieren sich sofort.',
      },
      read: {
        title: 'Ihre Stimmung gerade',
        body: 'Aktuelle Stimmung ist der Grundton. Richtung zeigt, ob es wärmer oder angespannter wird. Im Vergleich zu sonst prüft es gegen ihren üblichen Stil.',
      },
      move: {
        title: 'Was jetzt zu tun ist',
        body: 'Der empfohlene Schritt und ein bearbeitbarer Antwortentwurf, passend zu deinem Ziel. Darunter: gute Länge, der richtige Ton und was du vermeiden solltest.',
      },
      signals: {
        title: 'Die fünf Signale',
        body: 'Positivität, Dringlichkeit, Aufwand, Direktheit und Wärme, gemessen an Wortwahl, Zeichensetzung und Timing. Tippe auf die (?)-Symbole für Details.',
      },
      context: {
        title: 'Die Situation festlegen',
        body: 'Wähle die Art des Gesprächs (Arbeit, locker, Spannung oder persönlich) und daneben dein Ziel. Die Ratschläge passen sich an beides an.',
      },
      mode: {
        title: 'Einfach oder Erweitert',
        body: 'Einfach liefert klare Antworten. Erweitert zeigt jede Zahl dahinter: Gewichte, Wahrscheinlichkeiten und Gleichungen.',
      },
      import: {
        title: 'Eigenen Chat mitbringen',
        body: 'Importiere einen Export aus WhatsApp, Telegram, Discord, Slack, Messenger, iMessage und mehr. Er wird in deinem Browser analysiert und nie hochgeladen.',
      },
      group: {
        title: 'Gruppenchats',
        body: 'Bei Gruppenchats zeigt die Gruppenansicht, wie sich jede Person fühlt, wer wen spiegelt, wer das Gespräch lenkt und wann es kippte.',
      },
      done: {
        title: 'Du bist startklar',
        body: 'Beginne mit einem Beispielgespräch oder importiere dein eigenes. Du kannst diese Tour jederzeit über die Schaltfläche Tour wiederholen.',
      },
    },
  },
  pt: {
    start: 'Tour',
    next: 'Próximo',
    back: 'Voltar',
    skip: 'Pular tour',
    finish: 'Começar a explorar',
    stepOf: '{n} de {total}',
    steps: {
      welcome: {
        title: 'Boas-vindas ao Cadence',
        body: 'O Cadence lê uma conversa e sugere como responder. Este tour de um minuto mostra para que serve cada parte. Tudo funciona no seu dispositivo.',
      },
      stream: {
        title: 'A conversa',
        body: 'As mensagens aparecem aqui. Abaixo de cada mensagem da outra pessoa você vê a leitura do Cadence sobre o humor dela e quanto tempo levou para responder.',
      },
      composer: {
        title: 'Experimente ao vivo',
        body: 'Adicione uma mensagem como a outra pessoa ou como você e escolha quanto tempo a resposta levou. Cada leitura e sugestão se atualiza na hora.',
      },
      read: {
        title: 'O humor dela agora',
        body: 'Clima atual é o tom geral. Direção mostra se está esquentando ou ficando tenso. Comparado ao normal confere com o estilo habitual da pessoa.',
      },
      move: {
        title: 'O que fazer agora',
        body: 'A abordagem recomendada e um rascunho de resposta pronto para editar, escolhidos para o seu objetivo. Abaixo: o tamanho ideal, o tom e o que evitar.',
      },
      signals: {
        title: 'Os cinco sinais',
        body: 'Positividade, urgência, esforço, franqueza e acolhimento, medidos pelas palavras, pontuação e tempo de resposta. Toque nos ícones (?) para detalhes.',
      },
      context: {
        title: 'Defina a situação',
        body: 'Escolha o tipo de conversa (trabalho, casual, tensão ou pessoal) e, ao lado, seu objetivo. Os conselhos se adaptam aos dois.',
      },
      mode: {
        title: 'Simples ou Avançado',
        body: 'Simples dá respostas diretas. Avançado mostra todos os números por trás: pesos, probabilidades e equações.',
      },
      import: {
        title: 'Traga sua conversa',
        body: 'Importe uma exportação do WhatsApp, Telegram, Discord, Slack, Messenger, iMessage e outros. A análise acontece no seu navegador, sem envio.',
      },
      group: {
        title: 'Conversas em grupo',
        body: 'Em conversas em grupo, a visão de grupo mostra como cada pessoa se sente, quem espelha quem, quem conduz a conversa e quando ela mudou.',
      },
      done: {
        title: 'Tudo pronto',
        body: 'Comece com uma conversa de exemplo ou importe a sua. Você pode rever este tour quando quiser pelo botão Tour.',
      },
    },
  },
  it: {
    start: 'Tour',
    next: 'Avanti',
    back: 'Indietro',
    skip: 'Salta il tour',
    finish: 'Inizia a esplorare',
    stepOf: '{n} di {total}',
    steps: {
      welcome: {
        title: 'Benvenuto in Cadence',
        body: 'Cadence legge una conversazione e suggerisce come rispondere. Questo tour di un minuto mostra a cosa serve ogni parte. Tutto funziona sul tuo dispositivo.',
      },
      stream: {
        title: 'La conversazione',
        body: 'Qui compaiono i messaggi. Sotto ogni messaggio dell’altra persona vedi la lettura del suo umore fatta da Cadence e quanto ha impiegato a rispondere.',
      },
      composer: {
        title: 'Provalo dal vivo',
        body: 'Aggiungi un messaggio come l’altra persona o come te e scegli quanto ha impiegato la risposta. Ogni lettura e suggerimento si aggiorna subito.',
      },
      read: {
        title: 'Il suo umore adesso',
        body: 'Atmosfera attuale è il tono generale. Direzione indica se le cose migliorano o si fanno tese. Rispetto al solito lo confronta con il suo stile abituale.',
      },
      move: {
        title: 'Cosa fare adesso',
        body: 'La mossa consigliata e una bozza di risposta modificabile, scelte in base al tuo obiettivo. Sotto: la lunghezza giusta, il tono da usare e cosa evitare.',
      },
      signals: {
        title: 'I cinque segnali',
        body: 'Positività, urgenza, impegno, schiettezza e calore, misurati da parole, punteggiatura e tempi. Tocca le icone (?) per i dettagli.',
      },
      context: {
        title: 'Imposta la situazione',
        body: 'Scegli il tipo di conversazione (lavoro, informale, tensione o personale) e, accanto, il tuo obiettivo. I consigli si adattano a entrambi.',
      },
      mode: {
        title: 'Semplice o Avanzato',
        body: 'Semplice dà risposte chiare. Avanzato mostra tutti i numeri dietro: pesi, probabilità ed equazioni.',
      },
      import: {
        title: 'Porta la tua chat',
        body: 'Importa un export di WhatsApp, Telegram, Discord, Slack, Messenger, iMessage e altri. Viene analizzato nel tuo browser e mai caricato.',
      },
      group: {
        title: 'Chat di gruppo',
        body: 'Per le chat di gruppo, la vista di gruppo mostra come si sente ognuno, chi rispecchia chi, chi guida la conversazione e quando è cambiata.',
      },
      done: {
        title: 'Sei pronto',
        body: 'Inizia con una conversazione di esempio o importa la tua. Puoi rivedere questo tour quando vuoi con il pulsante Tour.',
      },
    },
  },
  ja: {
    start: 'ツアー',
    next: '次へ',
    back: '戻る',
    skip: 'ツアーをスキップ',
    finish: '使ってみる',
    stepOf: '{n} / {total}',
    steps: {
      welcome: {
        title: 'Cadence へようこそ',
        body: 'Cadence は会話を読み取り、返信のしかたを提案します。この 1 分ほどのツアーで、各部分の役割を紹介します。すべてお使いの端末の中で動きます。',
      },
      stream: {
        title: '会話',
        body: 'ここにメッセージが並びます。相手のメッセージの下には、Cadence が読み取った気分と、返信までにかかった時間が表示されます。',
      },
      composer: {
        title: 'その場で試す',
        body: '相手または自分としてメッセージを追加し、返信までの時間を選んでください。判定も提案もすぐに更新されます。',
      },
      read: {
        title: 'いまの相手の気分',
        body: '「いまの雰囲気」は全体のトーン、「方向」は良くなっているか緊張が高まっているか、「普段との比較」はいつもの話し方との違いを示します。',
      },
      move: {
        title: '次にどうするか',
        body: 'あなたの目的に合わせて選ばれたおすすめの対応と、編集できる返信の下書きです。その下に、ちょうどよい長さ、使うべきトーン、避けたいことが表示されます。',
      },
      signals: {
        title: '5 つのシグナル',
        body: '前向きさ・緊急度・熱量・率直さ・あたたかさを、言葉づかい・句読点・タイミングから測ります。(?) アイコンで詳しい説明が見られます。',
      },
      context: {
        title: '状況を設定する',
        body: '会話の種類（仕事・カジュアル・緊張・プライベート）と、その横で目的を選んでください。アドバイスは両方に合わせて変わります。',
      },
      mode: {
        title: 'シンプルと詳細',
        body: 'シンプルはわかりやすい答えだけを表示します。詳細では、その裏にある重み・確率・数式をすべて確認できます。',
      },
      import: {
        title: '自分のチャットを読み込む',
        body: 'WhatsApp、Telegram、Discord、Slack、Messenger、iMessage などのエクスポートを読み込めます。分析はブラウザ内で行われ、アップロードされることはありません。',
      },
      group: {
        title: 'グループチャット',
        body: 'グループチャットでは、グループ表示で一人ひとりの気持ち、誰が誰に合わせているか、誰が話を動かしているか、流れが変わった瞬間がわかります。',
      },
      done: {
        title: '準備完了です',
        body: 'サンプルの会話から始めるか、自分のチャットを読み込んでみてください。このツアーは「ツアー」ボタンからいつでも見直せます。',
      },
    },
  },
  zh: {
    start: '导览',
    next: '下一步',
    back: '上一步',
    skip: '跳过导览',
    finish: '开始探索',
    stepOf: '第 {n} 步，共 {total} 步',
    steps: {
      welcome: {
        title: '欢迎使用 Cadence',
        body: 'Cadence 会读懂一段对话，并建议你如何回复。这个一分钟的导览会介绍每个部分的用途。一切都在你的设备上运行。',
      },
      stream: {
        title: '对话',
        body: '消息会显示在这里。对方每条消息下方，会显示 Cadence 对其情绪的判断，以及对方隔了多久才回复。',
      },
      composer: {
        title: '现场试一试',
        body: '以对方或你自己的身份添加一条消息，并选择回复间隔。所有判断和建议都会立即更新。',
      },
      read: {
        title: '对方此刻的情绪',
        body: '“当前氛围”是对方的整体语气；“走向”显示气氛在变暖还是变紧张；“与平时相比”则与其平常的说话方式进行对照。',
      },
      move: {
        title: '下一步怎么做',
        body: '根据你的目标给出的推荐做法，以及一份可直接编辑的回复草稿。下方还有合适的长度、应使用的语气和需要避免的内容。',
      },
      signals: {
        title: '五个信号',
        body: '积极度、紧迫度、投入度、直接程度和亲近感，根据措辞、标点和回复时间来衡量。点按 (?) 图标可查看详情。',
      },
      context: {
        title: '设定情境',
        body: '选择对话类型（工作、日常、紧张或私人），并在旁边选择你的目标。建议会同时根据两者调整。',
      },
      mode: {
        title: '简洁或高级',
        body: '简洁模式只给出清晰的结论；高级模式会展示背后的所有数字：权重、概率和公式。',
      },
      import: {
        title: '导入你自己的聊天',
        body: '可导入 WhatsApp、Telegram、Discord、Slack、Messenger、iMessage 等应用的导出文件。分析在你的浏览器中完成，绝不会上传。',
      },
      group: {
        title: '群聊',
        body: '对于群聊，“群组”视图会显示每个人的感受、谁在向谁靠拢、谁在主导对话，以及气氛何时出现转折。',
      },
      done: {
        title: '一切就绪',
        body: '可以从示例对话开始，或导入你自己的聊天。随时可以通过“导览”按钮重新查看本导览。',
      },
    },
  },
  ko: {
    start: '둘러보기',
    next: '다음',
    back: '이전',
    skip: '둘러보기 건너뛰기',
    finish: '시작하기',
    stepOf: '{total}단계 중 {n}단계',
    steps: {
      welcome: {
        title: 'Cadence에 오신 것을 환영합니다',
        body: 'Cadence는 대화를 읽고 어떻게 답하면 좋을지 제안합니다. 1분 둘러보기로 각 부분이 하는 일을 알려 드릴게요. 모든 것이 기기 안에서 실행됩니다.',
      },
      stream: {
        title: '대화',
        body: '여기에 메시지가 표시됩니다. 상대 메시지 아래에는 Cadence가 읽은 상대의 기분과 답장까지 걸린 시간이 나옵니다.',
      },
      composer: {
        title: '바로 해 보기',
        body: '상대 또는 나로서 메시지를 추가하고 답장까지 걸린 시간을 고르세요. 모든 판단과 제안이 즉시 업데이트됩니다.',
      },
      read: {
        title: '지금 상대의 기분',
        body: '‘현재 분위기’는 전반적인 어조, ‘방향’은 분위기가 좋아지는지 긴장되는지, ‘평소와 비교’는 평소 말투와의 차이를 보여 줍니다.',
      },
      move: {
        title: '다음에 할 일',
        body: '목표에 맞춰 고른 추천 대응과 바로 고쳐 쓸 수 있는 답장 초안입니다. 아래에는 알맞은 길이, 사용할 어조, 피해야 할 것이 나옵니다.',
      },
      signals: {
        title: '다섯 가지 신호',
        body: '긍정성, 긴급도, 노력, 직설성, 따뜻함을 단어, 문장부호, 타이밍으로 측정합니다. (?) 아이콘을 누르면 자세히 볼 수 있습니다.',
      },
      context: {
        title: '상황 설정',
        body: '대화 종류(업무, 일상, 긴장, 개인)와 그 옆에서 목표를 고르세요. 조언이 두 가지 모두에 맞춰집니다.',
      },
      mode: {
        title: '간단히 또는 자세히',
        body: '간단히 보기는 명확한 답만 보여 주고, 자세히 보기는 그 뒤의 모든 숫자(가중치, 확률, 수식)를 보여 줍니다.',
      },
      import: {
        title: '내 채팅 가져오기',
        body: 'WhatsApp, Telegram, Discord, Slack, Messenger, iMessage 등의 내보내기 파일을 가져올 수 있습니다. 분석은 브라우저에서 이루어지며 업로드되지 않습니다.',
      },
      group: {
        title: '그룹 채팅',
        body: '그룹 채팅에서는 그룹 보기로 각자의 감정, 누가 누구에게 맞추는지, 누가 대화를 이끄는지, 언제 분위기가 바뀌었는지 볼 수 있습니다.',
      },
      done: {
        title: '준비 완료',
        body: '샘플 대화로 시작하거나 내 채팅을 가져와 보세요. 둘러보기 버튼으로 언제든 다시 볼 수 있습니다.',
      },
    },
  },
  ar: {
    start: 'جولة',
    next: 'التالي',
    back: 'السابق',
    skip: 'تخطّي الجولة',
    finish: 'ابدأ الاستكشاف',
    stepOf: '{n} من {total}',
    steps: {
      welcome: {
        title: 'مرحبًا بك في Cadence',
        body: 'يقرأ Cadence المحادثة ويقترح عليك كيف ترد. توضّح هذه الجولة القصيرة (دقيقة واحدة) وظيفة كل جزء. كل شيء يعمل على جهازك.',
      },
      stream: {
        title: 'المحادثة',
        body: 'تظهر الرسائل هنا. تحت كل رسالة من الطرف الآخر ترى قراءة Cadence لمزاجه والوقت الذي استغرقه للرد.',
      },
      composer: {
        title: 'جرّبه مباشرة',
        body: 'أضف رسالة على لسان الطرف الآخر أو على لسانك، واختر المدة التي استغرقها الرد. تتحدّث كل القراءات والاقتراحات فورًا.',
      },
      read: {
        title: 'مزاجه الآن',
        body: '«الأجواء الحالية» هي نبرته العامة، و«الاتجاه» يبيّن إن كانت الأمور تتحسّن أو تتوتّر، و«مقارنة بالمعتاد» يقارنها بأسلوبه المعتاد.',
      },
      move: {
        title: 'ماذا تفعل بعد ذلك',
        body: 'الخطوة الموصى بها ومسودة رد جاهزة للتعديل، مختارة وفق هدفك. وتحتها: الطول المناسب، والنبرة المطلوبة، وما يجب تجنّبه.',
      },
      signals: {
        title: 'الإشارات الخمس',
        body: 'الإيجابية والإلحاح والجهد والصراحة والدفء، تُقاس من الكلمات وعلامات الترقيم والتوقيت. اضغط على أيقونات (?) لمزيد من التفاصيل.',
      },
      context: {
        title: 'حدّد الموقف',
        body: 'اختر نوع المحادثة (عمل أو ودّية أو متوترة أو شخصية) وهدفك بجانبها. تتكيّف النصائح مع الاثنين.',
      },
      mode: {
        title: 'بسيط أو متقدّم',
        body: 'الوضع البسيط يقدّم إجابات واضحة، والمتقدّم يعرض كل الأرقام خلفها: الأوزان والاحتمالات والمعادلات.',
      },
      import: {
        title: 'أحضر محادثتك',
        body: 'استورد ملف تصدير من WhatsApp وTelegram وDiscord وSlack وMessenger وiMessage وغيرها. يُحلَّل داخل متصفحك ولا يُرفع أبدًا.',
      },
      group: {
        title: 'المحادثات الجماعية',
        body: 'في المحادثات الجماعية، يعرض «عرض المجموعة» شعور كل شخص، ومن يحاكي من، ومن يقود الحديث، ومتى تغيّر مساره.',
      },
      done: {
        title: 'أنت جاهز',
        body: 'ابدأ بمحادثة نموذجية أو استورد محادثتك. يمكنك إعادة هذه الجولة في أي وقت من زر «جولة».',
      },
    },
  },
};
