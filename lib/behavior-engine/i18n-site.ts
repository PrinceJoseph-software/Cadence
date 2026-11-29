import type { LanguageCode } from './types';

/** Search metadata, install prompt, and the landing sections added with the PWA/SEO work. */
export interface SiteStrings {
  seo: { title: string; description: string; workbenchTitle: string; workbenchDescription: string };
  install: { button: string; iosHint: string };
  formats: {
    eyebrow: string;
    heading: string;
    body: string;
    groupTitle: string;
    groupBody: string;
    ccfTitle: string;
    ccfBody: string;
    cta: string;
  };
  accuracy: {
    eyebrow: string;
    heading: string;
    body: string;
    separation: string;
    coverage: string;
    formats: string;
    languages: string;
    caveat: string;
    link: string;
  };
  privacy: { eyebrow: string; heading: string; points: [string, string, string]; policy: string };
  note: { eyebrow: string; heading: string; p1: string; p2: string; p3: string; signoff: string };
  footer: { privacy: string; source: string; license: string; contribute: string };
}

export const SITE_I18N: Record<LanguageCode, SiteStrings> = {
  en: {
    seo: {
      title: "Cadence: read the mood of any chat and know how to reply",
      description:
        "Free, open-source conversation analysis. Import WhatsApp, Telegram, Discord, Slack and more to see how each person feels, how it is changing, and how to reply. Runs in your browser.",
      workbenchTitle: "Cadence Workbench: analyse a conversation",
      workbenchDescription:
        "Paste or upload a chat to see mood, emotion and reply suggestions for each message, with every number explained. Private: it runs in your browser.",
    },
    install: { button: "Install app", iosHint: "On iPhone or iPad: tap Share, then “Add to Home Screen”." },
    formats: {
      eyebrow: "Works with the chats you already have",
      heading: "Bring a conversation from any app.",
      body: "Drop in an export from WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat, LINE, iMessage, Signal or SMS. Cadence recognises the format on its own.",
      groupTitle: "Group chats, person by person",
      groupBody: "See how each person feels, who mirrors whom, who drives the conversation and the moment it turned.",
      ccfTitle: "An open format for everything else",
      ccfBody: "Any app can be converted to the Cadence Conversation Format, a simple documented JSON file.",
      cta: "Try a sample group chat",
    },
    accuracy: {
      eyebrow: "Measured, not claimed",
      heading: "Tested on conversations it had never seen.",
      body: "We checked Cadence against thousands of messages that people had labelled by hand, held back during development.",
      separation: "accuracy telling positive from negative messages (AUC; was 0.62)",
      coverage: "of messages get a mood reading (was 32 %)",
      formats: "chat-export formats recognised automatically",
      languages: "interface languages, including Arabic right-to-left",
      caveat: "Cadence is a conversation aid, not a psychological test. The full results, including what did not work, are public.",
      link: "Read the validation report",
    },
    privacy: {
      eyebrow: "Private by design",
      heading: "Your conversations never leave your device.",
      points: [
        "The analysis runs in your browser. Imported chats are not uploaded or stored.",
        "No account, no ads, no analytics, no cookies.",
        "Install it as an app and it keeps working offline.",
      ],
      policy: "Privacy policy",
    },
    note: {
      eyebrow: "A note from the maker",
      heading: "Hey everyone, thanks for stopping by.",
      p1: "What I set out to build might look strange in the AI era. Cadence has no chatbot and no hidden prompt. It grew out of one question I could not let go of: how far can you push a machine to understand the rhythm of a conversation, and then make it show its working?",
      p2: "Every number here is something you can open up and check: the five signals, the evidence behind each emotion, the odds behind every suggestion. Where it is weak, it says so. I would rather give you something honest than something that only sounds clever.",
      p3: "If it helps you read one difficult conversation more clearly, or answer someone a little more kindly, it has done its job. And if you see a way to push it further, the code is open. Come build it with me.",
      signoff: "PrinceJoseph, creator of Cadence",
    },
    footer: { privacy: "Privacy", source: "Source code", license: "Apache-2.0 licence", contribute: "Contribute" },
  },
  es: {
    seo: {
      title: "Cadence: entiende el ánimo de cualquier chat y cómo responder",
      description:
        "Análisis de conversaciones gratuito y de código abierto. Importa WhatsApp, Telegram, Discord, Slack y más para ver cómo se siente cada persona, cómo cambia y cómo responder. Funciona en tu navegador.",
      workbenchTitle: "Cadence Workbench: analiza una conversación",
      workbenchDescription:
        "Pega o sube un chat para ver el ánimo, la emoción y sugerencias de respuesta para cada mensaje, con cada número explicado. Privado: funciona en tu navegador.",
    },
    install: { button: "Instalar app", iosHint: "En iPhone o iPad: toca Compartir y luego “Añadir a pantalla de inicio”." },
    formats: {
      eyebrow: "Funciona con los chats que ya tienes",
      heading: "Trae una conversación de cualquier app.",
      body: "Suelta una exportación de WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat, LINE, iMessage, Signal o SMS. Cadence reconoce el formato por sí solo.",
      groupTitle: "Chats grupales, persona por persona",
      groupBody: "Mira cómo se siente cada persona, quién imita a quién, quién lleva la conversación y el momento en que cambió.",
      ccfTitle: "Un formato abierto para todo lo demás",
      ccfBody: "Cualquier app puede convertirse al formato de conversación de Cadence, un archivo JSON sencillo y documentado.",
      cta: "Probar un chat grupal de ejemplo",
    },
    accuracy: {
      eyebrow: "Medido, no prometido",
      heading: "Probado con conversaciones que nunca había visto.",
      body: "Comparamos Cadence con miles de mensajes etiquetados a mano por personas, reservados durante el desarrollo.",
      separation: "de precisión al distinguir mensajes positivos de negativos (AUC; antes 0,62)",
      coverage: "de los mensajes reciben una lectura de ánimo (antes 32 %)",
      formats: "formatos de exportación de chat reconocidos automáticamente",
      languages: "idiomas de interfaz, incluido el árabe de derecha a izquierda",
      caveat: "Cadence es una ayuda para conversar, no un test psicológico. Los resultados completos, incluido lo que no funcionó, son públicos.",
      link: "Leer el informe de validación",
    },
    privacy: {
      eyebrow: "Privado por diseño",
      heading: "Tus conversaciones nunca salen de tu dispositivo.",
      points: [
        "El análisis se ejecuta en tu navegador. Los chats importados no se suben ni se guardan.",
        "Sin cuenta, sin anuncios, sin analítica, sin cookies.",
        "Instálala como app y sigue funcionando sin conexión.",
      ],
      policy: "Política de privacidad",
    },
    note: {
      eyebrow: "Una nota del creador",
      heading: "Hola a todos, gracias por pasar por aquí.",
      p1: "Lo que quise construir puede parecer extraño en la era de la IA. Cadence no tiene chatbot ni instrucciones ocultas. Nació de una pregunta que no podía soltar: ¿hasta dónde se puede llevar a una máquina para que entienda el ritmo de una conversación, y que además muestre su razonamiento?",
      p2: "Cada número aquí es algo que puedes abrir y comprobar: las cinco señales, la evidencia detrás de cada emoción, las probabilidades detrás de cada sugerencia. Donde es débil, lo dice. Prefiero darte algo honesto que algo que solo suena inteligente.",
      p3: "Si te ayuda a leer con más claridad una conversación difícil, o a responder a alguien con un poco más de amabilidad, ha cumplido su función. Y si ves una forma de llevarlo más lejos, el código es abierto. Ven a construirlo conmigo.",
      signoff: "PrinceJoseph, creador de Cadence",
    },
    footer: { privacy: "Privacidad", source: "Código fuente", license: "Licencia Apache-2.0", contribute: "Contribuir" },
  },
  fr: {
    seo: {
      title: "Cadence : comprendre l’humeur d’une discussion et savoir répondre",
      description:
        "Analyse de conversations gratuite et open source. Importez WhatsApp, Telegram, Discord, Slack et plus encore pour voir ce que ressent chacun, comment cela évolue et comment répondre. Fonctionne dans votre navigateur.",
      workbenchTitle: "Cadence Workbench : analyser une conversation",
      workbenchDescription:
        "Collez ou importez une discussion pour voir l’humeur, l’émotion et des suggestions de réponse pour chaque message, chaque chiffre étant expliqué. Privé : tout se passe dans votre navigateur.",
    },
    install: { button: "Installer l’app", iosHint: "Sur iPhone ou iPad : touchez Partager, puis « Sur l’écran d’accueil »." },
    formats: {
      eyebrow: "Fonctionne avec vos discussions existantes",
      heading: "Importez une conversation depuis n’importe quelle app.",
      body: "Déposez un export de WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat, LINE, iMessage, Signal ou SMS. Cadence reconnaît le format tout seul.",
      groupTitle: "Discussions de groupe, personne par personne",
      groupBody: "Voyez ce que ressent chacun, qui imite qui, qui mène la conversation et le moment où elle a basculé.",
      ccfTitle: "Un format ouvert pour tout le reste",
      ccfBody: "N’importe quelle app peut être convertie au format de conversation Cadence, un fichier JSON simple et documenté.",
      cta: "Essayer une discussion de groupe exemple",
    },
    accuracy: {
      eyebrow: "Mesuré, pas promis",
      heading: "Testé sur des conversations qu’il n’avait jamais vues.",
      body: "Nous avons comparé Cadence à des milliers de messages annotés à la main, mis de côté pendant le développement.",
      separation: "de précision pour distinguer messages positifs et négatifs (AUC ; contre 0,62 avant)",
      coverage: "des messages reçoivent une lecture d’humeur (contre 32 %)",
      formats: "formats d’export de discussion reconnus automatiquement",
      languages: "langues d’interface, dont l’arabe de droite à gauche",
      caveat: "Cadence est une aide à la conversation, pas un test psychologique. Les résultats complets, y compris ce qui n’a pas marché, sont publics.",
      link: "Lire le rapport de validation",
    },
    privacy: {
      eyebrow: "Confidentiel par conception",
      heading: "Vos conversations ne quittent jamais votre appareil.",
      points: [
        "L’analyse s’exécute dans votre navigateur. Les discussions importées ne sont ni envoyées ni conservées.",
        "Pas de compte, pas de publicité, pas de mesure d’audience, pas de cookies.",
        "Installée comme app, elle fonctionne aussi hors ligne.",
      ],
      policy: "Politique de confidentialité",
    },
    note: {
      eyebrow: "Un mot du créateur",
      heading: "Bonjour à tous, merci de votre visite.",
      p1: "Ce que j’ai voulu construire peut sembler étrange à l’ère de l’IA. Cadence n’a ni chatbot ni consigne cachée. Tout est parti d’une question qui ne me lâchait pas : jusqu’où peut-on pousser une machine pour qu’elle comprenne le rythme d’une conversation, puis qu’elle montre son raisonnement ?",
      p2: "Chaque chiffre ici peut être ouvert et vérifié : les cinq signaux, les indices derrière chaque émotion, les probabilités derrière chaque suggestion. Là où il est faible, il le dit. Je préfère vous offrir quelque chose d’honnête que quelque chose qui sonne seulement intelligent.",
      p3: "S’il vous aide à lire plus clairement une conversation difficile, ou à répondre à quelqu’un avec un peu plus de douceur, il a rempli son rôle. Et si vous voyez comment aller plus loin, le code est ouvert. Venez le construire avec moi.",
      signoff: "PrinceJoseph, créateur de Cadence",
    },
    footer: { privacy: "Confidentialité", source: "Code source", license: "Licence Apache-2.0", contribute: "Contribuer" },
  },
  de: {
    seo: {
      title: "Cadence: die Stimmung jedes Chats verstehen und wissen, wie man antwortet",
      description:
        "Kostenlose Open-Source-Gesprächsanalyse. Importiere WhatsApp, Telegram, Discord, Slack und mehr und sieh, wie sich jede Person fühlt, wie sich das verändert und wie du antworten kannst. Läuft im Browser.",
      workbenchTitle: "Cadence Workbench: ein Gespräch analysieren",
      workbenchDescription:
        "Füge einen Chat ein oder lade ihn hoch und sieh Stimmung, Emotion und Antwortvorschläge für jede Nachricht, jede Zahl erklärt. Privat: läuft in deinem Browser.",
    },
    install: { button: "App installieren", iosHint: "Auf iPhone oder iPad: Teilen antippen, dann „Zum Home-Bildschirm“." },
    formats: {
      eyebrow: "Funktioniert mit deinen bestehenden Chats",
      heading: "Bring ein Gespräch aus jeder App mit.",
      body: "Lege einen Export aus WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat, LINE, iMessage, Signal oder SMS ab. Cadence erkennt das Format selbst.",
      groupTitle: "Gruppenchats, Person für Person",
      groupBody: "Sieh, wie sich jede Person fühlt, wer wen spiegelt, wer das Gespräch lenkt und wann es kippte.",
      ccfTitle: "Ein offenes Format für alles andere",
      ccfBody: "Jede App lässt sich in das Cadence-Gesprächsformat umwandeln, eine einfache, dokumentierte JSON-Datei.",
      cta: "Beispiel-Gruppenchat ausprobieren",
    },
    accuracy: {
      eyebrow: "Gemessen, nicht behauptet",
      heading: "Getestet an Gesprächen, die es nie gesehen hatte.",
      body: "Wir haben Cadence an Tausenden von Nachrichten geprüft, die Menschen von Hand bewertet hatten und die während der Entwicklung zurückgehalten wurden.",
      separation: "Treffsicherheit bei positiven vs. negativen Nachrichten (AUC; vorher 0,62)",
      coverage: "der Nachrichten erhalten eine Stimmungseinschätzung (vorher 32 %)",
      formats: "Chat-Exportformate werden automatisch erkannt",
      languages: "Oberflächensprachen, einschließlich Arabisch von rechts nach links",
      caveat: "Cadence ist eine Gesprächshilfe, kein psychologischer Test. Die vollständigen Ergebnisse, auch was nicht funktioniert hat, sind öffentlich.",
      link: "Validierungsbericht lesen",
    },
    privacy: {
      eyebrow: "Privat von Grund auf",
      heading: "Deine Gespräche verlassen nie dein Gerät.",
      points: [
        "Die Analyse läuft in deinem Browser. Importierte Chats werden weder hochgeladen noch gespeichert.",
        "Kein Konto, keine Werbung, keine Analyse-Tools, keine Cookies.",
        "Als App installiert funktioniert sie auch offline.",
      ],
      policy: "Datenschutzerklärung",
    },
    note: {
      eyebrow: "Ein Wort vom Entwickler",
      heading: "Hallo zusammen, schön, dass ihr vorbeischaut.",
      p1: "Was ich bauen wollte, mag im KI-Zeitalter seltsam wirken. Cadence hat keinen Chatbot und keinen versteckten Prompt. Es entstand aus einer Frage, die mich nicht losließ: Wie weit kann man eine Maschine bringen, den Rhythmus eines Gesprächs zu verstehen, und sie dann ihren Rechenweg zeigen lassen?",
      p2: "Jede Zahl hier kannst du öffnen und prüfen: die fünf Signale, die Hinweise hinter jeder Emotion, die Wahrscheinlichkeiten hinter jedem Vorschlag. Wo es schwach ist, sagt es das. Ich gebe dir lieber etwas Ehrliches als etwas, das nur klug klingt.",
      p3: "Wenn es dir hilft, ein schwieriges Gespräch klarer zu lesen oder jemandem etwas freundlicher zu antworten, hat es seinen Zweck erfüllt. Und wenn du siehst, wie es weitergehen kann: Der Code ist offen. Bau mit mir daran.",
      signoff: "PrinceJoseph, Entwickler von Cadence",
    },
    footer: { privacy: "Datenschutz", source: "Quellcode", license: "Apache-2.0-Lizenz", contribute: "Mitwirken" },
  },
  pt: {
    seo: {
      title: "Cadence: entenda o clima de qualquer conversa e saiba como responder",
      description:
        "Análise de conversas gratuita e de código aberto. Importe WhatsApp, Telegram, Discord, Slack e mais para ver como cada pessoa se sente, como isso muda e como responder. Funciona no seu navegador.",
      workbenchTitle: "Cadence Workbench: analise uma conversa",
      workbenchDescription:
        "Cole ou envie uma conversa para ver o clima, a emoção e sugestões de resposta para cada mensagem, com cada número explicado. Privado: funciona no seu navegador.",
    },
    install: { button: "Instalar app", iosHint: "No iPhone ou iPad: toque em Compartilhar e depois em “Adicionar à Tela de Início”." },
    formats: {
      eyebrow: "Funciona com as conversas que você já tem",
      heading: "Traga uma conversa de qualquer app.",
      body: "Solte uma exportação do WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat, LINE, iMessage, Signal ou SMS. O Cadence reconhece o formato sozinho.",
      groupTitle: "Conversas em grupo, pessoa por pessoa",
      groupBody: "Veja como cada pessoa se sente, quem espelha quem, quem conduz a conversa e o momento em que ela mudou.",
      ccfTitle: "Um formato aberto para todo o resto",
      ccfBody: "Qualquer app pode ser convertido para o formato de conversa do Cadence, um arquivo JSON simples e documentado.",
      cta: "Experimentar uma conversa em grupo de exemplo",
    },
    accuracy: {
      eyebrow: "Medido, não prometido",
      heading: "Testado com conversas que nunca tinha visto.",
      body: "Comparamos o Cadence com milhares de mensagens rotuladas à mão por pessoas, reservadas durante o desenvolvimento.",
      separation: "de acerto ao separar mensagens positivas de negativas (AUC; antes 0,62)",
      coverage: "das mensagens recebem uma leitura de humor (antes 32 %)",
      formats: "formatos de exportação de conversa reconhecidos automaticamente",
      languages: "idiomas de interface, incluindo árabe da direita para a esquerda",
      caveat: "O Cadence é um apoio para conversas, não um teste psicológico. Os resultados completos, inclusive o que não funcionou, são públicos.",
      link: "Ler o relatório de validação",
    },
    privacy: {
      eyebrow: "Privado por padrão",
      heading: "Suas conversas nunca saem do seu dispositivo.",
      points: [
        "A análise roda no seu navegador. Conversas importadas não são enviadas nem armazenadas.",
        "Sem conta, sem anúncios, sem rastreamento, sem cookies.",
        "Instale como app e ele continua funcionando offline.",
      ],
      policy: "Política de privacidade",
    },
    note: {
      eyebrow: "Uma nota do criador",
      heading: "Olá a todos, obrigado pela visita.",
      p1: "O que eu quis construir pode parecer estranho na era da IA. O Cadence não tem chatbot nem instruções escondidas. Ele nasceu de uma pergunta que não me largava: até onde dá para levar uma máquina a entender o ritmo de uma conversa, e depois fazê-la mostrar o raciocínio?",
      p2: "Cada número aqui pode ser aberto e conferido: os cinco sinais, as evidências por trás de cada emoção, as probabilidades por trás de cada sugestão. Onde é fraco, ele diz. Prefiro entregar algo honesto a algo que só parece inteligente.",
      p3: "Se ele ajudar você a ler com mais clareza uma conversa difícil, ou a responder alguém com um pouco mais de gentileza, cumpriu seu papel. E se você enxergar um jeito de ir mais longe, o código é aberto. Venha construir comigo.",
      signoff: "PrinceJoseph, criador do Cadence",
    },
    footer: { privacy: "Privacidade", source: "Código-fonte", license: "Licença Apache-2.0", contribute: "Contribuir" },
  },
  it: {
    seo: {
      title: "Cadence: capire l’umore di qualsiasi chat e sapere come rispondere",
      description:
        "Analisi delle conversazioni gratuita e open source. Importa WhatsApp, Telegram, Discord, Slack e altro per vedere come si sente ogni persona, come cambia e come rispondere. Funziona nel browser.",
      workbenchTitle: "Cadence Workbench: analizza una conversazione",
      workbenchDescription:
        "Incolla o carica una chat per vedere umore, emozione e suggerimenti di risposta per ogni messaggio, con ogni numero spiegato. Privato: funziona nel tuo browser.",
    },
    install: { button: "Installa l’app", iosHint: "Su iPhone o iPad: tocca Condividi, poi “Aggiungi alla schermata Home”." },
    formats: {
      eyebrow: "Funziona con le chat che hai già",
      heading: "Porta una conversazione da qualsiasi app.",
      body: "Trascina un export di WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat, LINE, iMessage, Signal o SMS. Cadence riconosce il formato da solo.",
      groupTitle: "Chat di gruppo, persona per persona",
      groupBody: "Guarda come si sente ognuno, chi rispecchia chi, chi guida la conversazione e il momento in cui è cambiata.",
      ccfTitle: "Un formato aperto per tutto il resto",
      ccfBody: "Qualsiasi app può essere convertita nel formato di conversazione Cadence, un semplice file JSON documentato.",
      cta: "Prova una chat di gruppo di esempio",
    },
    accuracy: {
      eyebrow: "Misurato, non promesso",
      heading: "Testato su conversazioni mai viste prima.",
      body: "Abbiamo confrontato Cadence con migliaia di messaggi etichettati a mano da persone, tenuti da parte durante lo sviluppo.",
      separation: "di accuratezza nel distinguere messaggi positivi e negativi (AUC; prima 0,62)",
      coverage: "dei messaggi riceve una lettura dell’umore (prima 32 %)",
      formats: "formati di export delle chat riconosciuti automaticamente",
      languages: "lingue dell’interfaccia, incluso l’arabo da destra a sinistra",
      caveat: "Cadence è un aiuto alla conversazione, non un test psicologico. I risultati completi, compreso ciò che non ha funzionato, sono pubblici.",
      link: "Leggi il rapporto di validazione",
    },
    privacy: {
      eyebrow: "Privato per progettazione",
      heading: "Le tue conversazioni non lasciano mai il tuo dispositivo.",
      points: [
        "L’analisi avviene nel tuo browser. Le chat importate non vengono caricate né salvate.",
        "Nessun account, nessuna pubblicità, nessuna analitica, nessun cookie.",
        "Installala come app e continua a funzionare offline.",
      ],
      policy: "Informativa sulla privacy",
    },
    note: {
      eyebrow: "Una nota dell’autore",
      heading: "Ciao a tutti, grazie di essere passati.",
      p1: "Quello che ho voluto costruire può sembrare strano nell’era dell’IA. Cadence non ha un chatbot né istruzioni nascoste. È nato da una domanda che non riuscivo a lasciar andare: fin dove si può spingere una macchina a capire il ritmo di una conversazione, e poi farle mostrare il ragionamento?",
      p2: "Ogni numero qui si può aprire e verificare: i cinque segnali, gli indizi dietro ogni emozione, le probabilità dietro ogni suggerimento. Dove è debole, lo dice. Preferisco darti qualcosa di onesto piuttosto che qualcosa che sembra solo intelligente.",
      p3: "Se ti aiuta a leggere con più chiarezza una conversazione difficile, o a rispondere a qualcuno con un po’ più di gentilezza, ha fatto il suo lavoro. E se vedi un modo per spingerlo oltre, il codice è aperto. Vieni a costruirlo con me.",
      signoff: "PrinceJoseph, creatore di Cadence",
    },
    footer: { privacy: "Privacy", source: "Codice sorgente", license: "Licenza Apache-2.0", contribute: "Contribuisci" },
  },
  ja: {
    seo: {
      title: "Cadence: どんなチャットの空気も読み取り、返し方がわかる",
      description:
        "無料・オープンソースの会話分析ツール。WhatsApp、Telegram、Discord、Slack などを読み込むと、一人ひとりの気持ちとその変化、そしてどう返信すればよいかがわかります。ブラウザ内で動作します。",
      workbenchTitle: "Cadence ワークベンチ: 会話を分析する",
      workbenchDescription:
        "チャットを貼り付けるかアップロードすると、各メッセージの気分・感情・返信の提案を、すべての数値の根拠つきで表示します。ブラウザ内で動くのでプライベートです。",
    },
    install: { button: "アプリをインストール", iosHint: "iPhone・iPad では、共有ボタンから「ホーム画面に追加」を選んでください。" },
    formats: {
      eyebrow: "いつものチャットでそのまま使える",
      heading: "どのアプリの会話でも持ち込めます。",
      body: "WhatsApp、Telegram、Discord、Slack、Messenger、Instagram、Google Chat、LINE、iMessage、Signal、SMS のエクスポートをドロップするだけ。形式は Cadence が自動で判別します。",
      groupTitle: "グループチャットも一人ずつ",
      groupBody: "一人ひとりの気持ち、誰が誰に合わせているか、誰が話を動かしているか、そして流れが変わった瞬間がわかります。",
      ccfTitle: "それ以外にはオープンな形式を",
      ccfBody: "どのアプリの会話も、シンプルで仕様が公開された JSON「Cadence 会話形式」に変換できます。",
      cta: "サンプルのグループチャットを試す",
    },
    accuracy: {
      eyebrow: "主張ではなく、計測",
      heading: "一度も見たことのない会話でテストしました。",
      body: "開発中は使わずに取っておいた、人の手でラベル付けされた数千件のメッセージで Cadence を検証しました。",
      separation: "ポジティブとネガティブを見分ける精度（AUC、以前は 0.62）",
      coverage: "のメッセージで気分を判定（以前は 32 %）",
      formats: "種類のチャット形式を自動判別",
      languages: "の表示言語（右から左のアラビア語を含む）",
      caveat: "Cadence は会話の手助けであり、心理検査ではありません。うまくいかなかった点も含め、検証結果はすべて公開しています。",
      link: "検証レポートを読む",
    },
    privacy: {
      eyebrow: "設計段階からプライベート",
      heading: "会話があなたの端末の外に出ることはありません。",
      points: [
        "分析はブラウザ内で行われます。読み込んだチャットはアップロードも保存もされません。",
        "アカウント不要。広告・アクセス解析・Cookie もありません。",
        "アプリとしてインストールすれば、オフラインでも使えます。",
      ],
      policy: "プライバシーポリシー",
    },
    note: {
      eyebrow: "作者からのひとこと",
      heading: "みなさん、立ち寄ってくれてありがとう。",
      p1: "私が作ろうとしたものは、AI の時代には少し変わって見えるかもしれません。Cadence にはチャットボットも隠れたプロンプトもありません。始まりは、ずっと頭から離れなかったひとつの問いでした。機械はどこまで会話のリズムを理解できるのか。そして、その考え方を見せることはできるのか。",
      p2: "ここにある数字はすべて、開いて確かめることができます。5 つのシグナル、それぞれの感情の根拠、提案の裏にある確率まで。弱いところは、弱いと書いてあります。賢そうに聞こえるだけのものより、正直なものを届けたいと思っています。",
      p3: "難しい会話を少しはっきり読めたり、誰かに少しやさしく返せたりしたなら、それで十分です。もっと先へ進める方法が見えたら、コードは公開しています。一緒に作りましょう。",
      signoff: "PrinceJoseph（Cadence 作者）",
    },
    footer: { privacy: "プライバシー", source: "ソースコード", license: "Apache-2.0 ライセンス", contribute: "コントリビュート" },
  },
  zh: {
    seo: {
      title: "Cadence：读懂任何聊天的情绪，知道该怎么回复",
      description:
        "免费开源的对话分析工具。导入 WhatsApp、Telegram、Discord、Slack 等聊天记录，看清每个人的感受、情绪如何变化，以及该如何回复。在浏览器中运行。",
      workbenchTitle: "Cadence 工作台：分析一段对话",
      workbenchDescription:
        "粘贴或上传聊天记录，查看每条消息的情绪、感受和回复建议，每个数字都有解释。保护隐私：完全在你的浏览器中运行。",
    },
    install: { button: "安装应用", iosHint: "在 iPhone 或 iPad 上：点击“分享”，然后选择“添加到主屏幕”。" },
    formats: {
      eyebrow: "直接使用你已有的聊天记录",
      heading: "来自任何应用的对话都可以导入。",
      body: "拖入 WhatsApp、Telegram、Discord、Slack、Messenger、Instagram、Google Chat、LINE、iMessage、Signal 或短信的导出文件，Cadence 会自动识别格式。",
      groupTitle: "群聊，也能逐人分析",
      groupBody: "看清每个人的感受、谁在向谁靠拢、谁在主导对话，以及气氛转变的那一刻。",
      ccfTitle: "其他应用，用开放格式",
      ccfBody: "任何应用的聊天记录都可以转换成 Cadence 对话格式——一个简单、有文档的 JSON 文件。",
      cta: "试用示例群聊",
    },
    accuracy: {
      eyebrow: "用数据说话",
      heading: "在从未见过的对话上测试。",
      body: "我们用数千条由人工标注、且在开发期间刻意保留未用的消息来检验 Cadence。",
      separation: "区分积极与消极消息的准确度（AUC，此前为 0.62）",
      coverage: "的消息能得到情绪判断（此前为 32%）",
      formats: "种聊天导出格式可自动识别",
      languages: "种界面语言，包括从右到左的阿拉伯语",
      caveat: "Cadence 是对话辅助工具，不是心理测试。完整结果——包括没有奏效的部分——全部公开。",
      link: "阅读验证报告",
    },
    privacy: {
      eyebrow: "隐私从设计开始",
      heading: "你的对话永远不会离开你的设备。",
      points: [
        "分析在你的浏览器中完成，导入的聊天记录不会被上传或保存。",
        "无需账号，没有广告，没有统计追踪，没有 Cookie。",
        "安装为应用后，离线也能使用。",
      ],
      policy: "隐私政策",
    },
    note: {
      eyebrow: "作者的话",
      heading: "大家好，谢谢你来看看。",
      p1: "我想做的东西，在这个 AI 时代也许显得有点奇怪。Cadence 没有聊天机器人，也没有隐藏的提示词。它源于一个一直放不下的问题：机器到底能在多大程度上理解一段对话的节奏，并且把它的推理过程摆出来给人看？",
      p2: "这里的每一个数字，你都可以打开来检查：五个信号、每种情绪背后的依据、每条建议背后的概率。它不擅长的地方，它会直说。我宁愿给你一个诚实的东西，也不愿给你一个只是听起来聪明的东西。",
      p3: "如果它能帮你把一段艰难的对话看得更清楚，或者让你回复别人时多一点温柔，它就完成了它的使命。如果你看到了让它走得更远的办法，代码是开源的——欢迎和我一起打造它。",
      signoff: "PrinceJoseph，Cadence 作者",
    },
    footer: { privacy: "隐私", source: "源代码", license: "Apache-2.0 许可证", contribute: "参与贡献" },
  },
  ko: {
    seo: {
      title: "Cadence: 어떤 채팅이든 분위기를 읽고 답장 방법을 알려 드립니다",
      description:
        "무료 오픈소스 대화 분석 도구. WhatsApp, Telegram, Discord, Slack 등을 가져와 각 사람이 어떻게 느끼는지, 그것이 어떻게 변하는지, 어떻게 답하면 좋을지 확인하세요. 브라우저에서 실행됩니다.",
      workbenchTitle: "Cadence 워크벤치: 대화 분석하기",
      workbenchDescription:
        "채팅을 붙여넣거나 업로드하면 메시지마다 기분, 감정, 답장 제안을 모든 숫자의 근거와 함께 보여 줍니다. 브라우저에서 실행되어 안전합니다.",
    },
    install: { button: "앱 설치", iosHint: "iPhone 또는 iPad에서: 공유를 누른 다음 ‘홈 화면에 추가’를 선택하세요." },
    formats: {
      eyebrow: "지금 쓰는 채팅 그대로",
      heading: "어떤 앱의 대화든 가져오세요.",
      body: "WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat, LINE, iMessage, Signal, 문자 메시지 내보내기 파일을 끌어다 놓으면 Cadence가 형식을 알아서 인식합니다.",
      groupTitle: "그룹 채팅도 한 사람씩",
      groupBody: "각자의 감정, 누가 누구에게 맞추는지, 누가 대화를 이끄는지, 그리고 분위기가 바뀐 순간을 볼 수 있습니다.",
      ccfTitle: "그 밖의 앱은 열린 형식으로",
      ccfBody: "어떤 앱의 대화든 간단하고 문서화된 JSON 파일인 Cadence 대화 형식으로 변환할 수 있습니다.",
      cta: "샘플 그룹 채팅 사용해 보기",
    },
    accuracy: {
      eyebrow: "주장이 아닌 측정",
      heading: "한 번도 본 적 없는 대화로 테스트했습니다.",
      body: "개발 중에는 따로 떼어 둔, 사람이 직접 라벨을 붙인 수천 개의 메시지로 Cadence를 검증했습니다.",
      separation: "긍정·부정 메시지 구분 정확도 (AUC, 이전 0.62)",
      coverage: "의 메시지에서 기분을 판단 (이전 32%)",
      formats: "가지 채팅 내보내기 형식 자동 인식",
      languages: "개 인터페이스 언어 (오른쪽에서 왼쪽으로 쓰는 아랍어 포함)",
      caveat: "Cadence는 대화를 돕는 도구이지 심리 검사가 아닙니다. 효과가 없었던 부분을 포함한 전체 결과를 공개합니다.",
      link: "검증 보고서 읽기",
    },
    privacy: {
      eyebrow: "설계부터 개인정보 보호",
      heading: "대화는 절대 기기 밖으로 나가지 않습니다.",
      points: [
        "분석은 브라우저 안에서 이루어집니다. 가져온 채팅은 업로드되거나 저장되지 않습니다.",
        "계정, 광고, 분석 도구, 쿠키 모두 없습니다.",
        "앱으로 설치하면 오프라인에서도 작동합니다.",
      ],
      policy: "개인정보 처리방침",
    },
    note: {
      eyebrow: "만든 사람의 한마디",
      heading: "여러분, 들러 주셔서 고맙습니다.",
      p1: "제가 만들고 싶었던 것은 AI 시대에 조금 이상해 보일지도 모릅니다. Cadence에는 챗봇도, 숨겨진 프롬프트도 없습니다. 놓을 수 없었던 한 가지 질문에서 시작했습니다. 기계가 대화의 리듬을 어디까지 이해할 수 있을까, 그리고 그 생각의 과정을 보여 줄 수 있을까?",
      p2: "여기 있는 모든 숫자는 열어서 확인할 수 있습니다. 다섯 가지 신호, 각 감정의 근거, 모든 제안 뒤의 확률까지요. 약한 부분은 약하다고 말합니다. 똑똑하게 들리기만 하는 것보다 정직한 것을 드리고 싶습니다.",
      p3: "어려운 대화를 조금 더 분명하게 읽거나, 누군가에게 조금 더 다정하게 답하는 데 도움이 됐다면 제 몫은 다한 셈입니다. 더 멀리 갈 방법이 보인다면, 코드는 열려 있습니다. 함께 만들어요.",
      signoff: "PrinceJoseph, Cadence 제작자",
    },
    footer: { privacy: "개인정보", source: "소스 코드", license: "Apache-2.0 라이선스", contribute: "기여하기" },
  },
  ar: {
    seo: {
      title: "Cadence: اقرأ مزاج أي محادثة واعرف كيف ترد",
      description:
        "أداة مجانية ومفتوحة المصدر لتحليل المحادثات. استورد محادثات WhatsApp وTelegram وDiscord وSlack وغيرها لترى شعور كل شخص وكيف يتغيّر وكيف ترد. تعمل داخل متصفحك.",
      workbenchTitle: "منصة Cadence: حلّل محادثة",
      workbenchDescription:
        "الصق محادثة أو ارفعها لترى المزاج والعاطفة واقتراحات الرد لكل رسالة، مع شرح لكل رقم. خاصة تمامًا: تعمل داخل متصفحك.",
    },
    install: { button: "تثبيت التطبيق", iosHint: "على iPhone أو iPad: اضغط «مشاركة» ثم «إضافة إلى الشاشة الرئيسية»." },
    formats: {
      eyebrow: "يعمل مع محادثاتك الحالية",
      heading: "أحضر محادثة من أي تطبيق.",
      body: "أفلت ملف تصدير من WhatsApp أو Telegram أو Discord أو Slack أو Messenger أو Instagram أو Google Chat أو LINE أو iMessage أو Signal أو الرسائل النصية، وسيتعرّف Cadence على التنسيق تلقائيًا.",
      groupTitle: "المحادثات الجماعية، شخصًا شخصًا",
      groupBody: "اعرف شعور كل شخص، ومن يحاكي من، ومن يقود الحديث، واللحظة التي تغيّر فيها المسار.",
      ccfTitle: "تنسيق مفتوح لكل ما عدا ذلك",
      ccfBody: "يمكن تحويل محادثات أي تطبيق إلى تنسيق محادثات Cadence، وهو ملف JSON بسيط وموثّق.",
      cta: "جرّب محادثة جماعية نموذجية",
    },
    accuracy: {
      eyebrow: "مقيس، لا مُدّعى",
      heading: "اختُبر على محادثات لم يرها من قبل.",
      body: "قارنّا Cadence بآلاف الرسائل التي صنّفها أشخاص يدويًا، وأبقيناها جانبًا طوال فترة التطوير.",
      separation: "دقة التمييز بين الرسائل الإيجابية والسلبية (AUC؛ كانت 0.62)",
      coverage: "من الرسائل تحصل على قراءة للمزاج (كانت 32%)",
      formats: "تنسيقًا لتصدير المحادثات يُتعرّف عليها تلقائيًا",
      languages: "لغات للواجهة، منها العربية من اليمين إلى اليسار",
      caveat: "Cadence أداة مساعدة في المحادثة وليس اختبارًا نفسيًا. النتائج الكاملة منشورة، بما فيها ما لم ينجح.",
      link: "اقرأ تقرير التحقق",
    },
    privacy: {
      eyebrow: "الخصوصية منذ التصميم",
      heading: "محادثاتك لا تغادر جهازك أبدًا.",
      points: [
        "يجري التحليل داخل متصفحك. لا تُرفع المحادثات المستوردة ولا تُخزَّن.",
        "لا حساب، ولا إعلانات، ولا أدوات تحليل، ولا ملفات تعريف ارتباط.",
        "ثبّته كتطبيق وسيواصل العمل دون اتصال.",
      ],
      policy: "سياسة الخصوصية",
    },
    note: {
      eyebrow: "كلمة من صانع Cadence",
      heading: "مرحبًا بالجميع، شكرًا لزيارتكم.",
      p1: "ما أردتُ بناءه قد يبدو غريبًا في عصر الذكاء الاصطناعي. لا يحتوي Cadence على روبوت دردشة ولا على تعليمات مخفية. وُلد من سؤال لم أستطع تركه: إلى أي حد يمكن دفع الآلة لتفهم إيقاع المحادثة، ثم تُرينا كيف وصلت إلى ما وصلت إليه؟",
      p2: "كل رقم هنا يمكنك فتحه والتحقق منه: الإشارات الخمس، والأدلة وراء كل عاطفة، والاحتمالات وراء كل اقتراح. وحيث يكون ضعيفًا، يقول ذلك صراحة. أفضّل أن أقدّم لك شيئًا صادقًا على شيء يبدو ذكيًا فقط.",
      p3: "إن ساعدك على قراءة محادثة صعبة بوضوح أكبر، أو على الرد على أحدهم بلطف أكثر قليلًا، فقد أدّى مهمته. وإن رأيت طريقة لتطويره أكثر، فالشيفرة مفتوحة. تعال نبنيه معًا.",
      signoff: "PrinceJoseph، صانع Cadence",
    },
    footer: { privacy: "الخصوصية", source: "الشيفرة المصدرية", license: "رخصة Apache-2.0", contribute: "ساهم" },
  },
};
