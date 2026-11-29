import { classifyTrend, hasEffortContraction, hasLatencySpike as hasLatencySpikeSignal, hasMoodAnomaly } from './signals';
import { UI_TRANSLATIONS } from './i18n';
import type {
  ActionStrategyId,
  ArchetypeId,
  BehavioralRules,
  LanguageCode,
  PolicyGoal,
  StateSnapshot,
} from './types';

export type LocalizedRulesMap = Record<
  ActionStrategyId,
  Omit<BehavioralRules, 'wordCountRange' | 'askQuestion'>
>;

export interface PlainI18nEntry {
  moodMap: Record<ArchetypeId, string>;
  trends: { steady: string; heating: string; pulling: string; warming: string };
  actionAdvice: Record<ActionStrategyId, string>;
  shifts: { anomaly: string; slow: string; baseline: string };
  connector: string;
}

export const EXTRA_LOCALIZED_RULES: Record<'it' | 'ja' | 'zh' | 'ko' | 'ar', LocalizedRulesMap> = {
  it: {
    validate_empathize: {
      questionRationale: 'Invita il loro punto di vista con tatto dopo aver riconosciuto come si sentono.',
      toneCalibration: 'Caldo, calmo e senza fretta; accogli la preoccupazione senza aumentare la tensione.',
      avoidList: [
        'Difenderti subito con "In realtà, io..."',
        'Contro-argomenti a raffica o troppe domande insieme',
        'Minimizzare con "calmati" o "non è niente di grave"',
      ],
      exampleFraming:
        'Capisco perché sia stato frustrante — grazie per avermelo detto chiaramente. Cosa ti è sembrato più fuori posto così lo sistemiamo subito?',
    },
    deescalate_anchor: {
      questionRationale: 'L’alta tensione ostacola valutazioni complesse; offri una scelta semplice e concreta.',
      toneCalibration: 'Bassa tensione, non difensivo, stabile e concentrato sul risultato comune.',
      avoidList: [
        'Punti esclamativi, maiuscole o sarcasmo',
        'Rimproveri dettagliati sul passato',
        'Paragrafi lunghi (>60 parole) che aumentano il carico cognitivo',
      ],
      exampleFraming:
        'Hai ragione, la scadenza è stretta. Fermiamoci un attimo e allineiamoci: la priorità ora è perimetro o consegna?',
    },
    direct_clarify: {
      questionRationale: 'Affronta l’ambiguità direttamente e senza esitazioni per facilitare la risposta.',
      toneCalibration: 'Chiaro, oggettivo, diretto e rispettoso del tempo altrui.',
      avoidList: [
        'Espressioni vaghe ("forse", "diciamo", "magari")',
        'Scuse eccessive prima di una domanda semplice',
        'Inserire più di una domanda nello stesso messaggio',
      ],
      exampleFraming:
        'Per sbloccarci prima delle 15: procediamo con l’opzione A così com’è o aspettiamo la revisione?',
    },
    strategic_space: {
      questionRationale: 'Togliere pressione sulle domande evita ulteriore chiusura quando i tempi si allungano.',
      toneCalibration: 'Leggero, senza pretese, sereno e non insistente.',
      avoidList: [
        'Doppi messaggi o solleciti ("hai avuto modo di vedere?")',
        'Brevità passivo-aggressiva ("ok", "fai tu")',
        'Pretendere una risposta o scadenza immediata',
      ],
      exampleFraming:
        'Nessuna fretta davvero — prenditi il tempo che ti serve e scrivimi pure quando la settimana si alleggerisce.',
    },
    mirror_pace: {
      questionRationale: 'La curiosità reciproca mantiene il ritmo quando fiducia e coinvolgimento sono già allineati.',
      toneCalibration: 'Allinea lunghezza delle frasi, uso del "noi" e livello di energia.',
      avoidList: [
        'Passare di colpo a risposte fredde di una parola',
        'Scrivere improvvisamente messaggi tre volte più lunghi',
        'Cambiare argomento senza riconoscere il loro punto',
      ],
      exampleFraming:
        'Torna perfettamente anche con quello che ho notato io. Come vedi il prossimo passo da parte tua?',
    },
    playful_reframe: {
      questionRationale: 'Una curiosità leggera e cordiale aiuta a riattivare la fluidità dello scambio.',
      toneCalibration: 'Cordiale, leggero e invitante senza battute forzate.',
      avoidList: [
        'Sarcasmo o ironia se la fiducia è bassa',
        'Analisi troppo pesanti sulla conversazione stessa',
        'Troppi punti esclamativi se l’altro è molto calmo',
      ],
      exampleFraming:
        'Giusto — almeno siamo sopravvissuti a lunedì. Ci prendiamo 15 minuti domani per confrontarci?',
    },
  },
  ja: {
    validate_empathize: {
      questionRationale: '相手の感情を受け止めたあとで、詰問にならないよう穏やかに視点を尋ねます。',
      toneCalibration: '温かく落ち着いたペースで、相手の焦りに巻き込まれず誠実に受け止めます。',
      avoidList: [
        '「でも実際は…」と即座に言い訳や防衛に入ること',
        '箇条書きの反論や複数の質問を一度に並べること',
        '「落ち着いて」「大したことない」と軽く扱うこと',
      ],
      exampleFraming:
        'そう感じられたお気持ち、よく分かります。率直に伝えてくださりありがとうございます。どこが一番引っかかっているか教えていただけますか？',
    },
    deescalate_anchor: {
      questionRationale: '感情が高ぶっている時は複雑な判断が難しいため、シンプルな二択で足元を整えます。',
      toneCalibration: '穏やかで防衛的にならず、共通のゴールに軸足を置いた落ち着いたトーン。',
      avoidList: [
        '感嘆符や強い強調、皮肉っぽい表現',
        '過去の経緯を一つひとつ蒸し返すこと',
        '相手を圧倒する長文（60語超）のメッセージ',
      ],
      exampleFraming:
        'スケジュールが厳しい点はおっしゃる通りです。一度立ち止まって整理しましょう。今は範囲と引き継ぎのどちらを優先すべきでしょうか？',
    },
    direct_clarify: {
      questionRationale: '曖昧さを省いて単刀直入に尋ねることで、相手が最小の負担で返答できるようにします。',
      toneCalibration: '簡潔で客観的、言い切りをベースに相手の時間へ配慮したトーン。',
      avoidList: [
        '「たぶん」「なんとなく」といった曖昧な前置きを重ねること',
        '単純な質問の前に過剰な謝罪を入れること',
        '1通の中に複数の質問を詰め込むこと',
      ],
      exampleFraming:
        '15時までに判断を止めないため確認です。今回はA案のまま進めますか、それとも修正版を待ちますか？',
    },
    strategic_space: {
      questionRationale: '返信間隔が空いている時は質問のプレッシャーを外すことで、さらなる距離感を防ぎます。',
      toneCalibration: '軽やかで要求を押し付けず、落ち着いて余白を残すトーン。',
      avoidList: [
        '追いメッセージや催促（「その後いかがですか？」）',
        'そっけない一言返信（「了解」「好きにして」）',
        '即答や明確な期限を無理に求めること',
      ],
      exampleFraming:
        'まったく急ぎませんので、お時間のある時に見ていただければ大丈夫です。落ち着いたらまたご連絡ください。',
    },
    mirror_pace: {
      questionRationale: '信頼と熱量が揃っている時は、相手と同じリズムで関心を返すことで自然な流れが続きます。',
      toneCalibration: '文の長さ、「私たち」という主語、エネルギー感を相手に合わせます。',
      avoidList: [
        '急に冷たい一言だけの返信に切り替えること',
        '相手より極端に長い文章を突然送ること',
        '相手の話に触れず別の話題へ飛ぶこと',
      ],
      exampleFraming:
        '私もまさに同じ点を感じていました。そちらでは次のステップをどのように考えていますか？',
    },
    playful_reframe: {
      questionRationale: '軽い好奇心と温かさを添えることで、会話の空気を自然に和らげます。',
      toneCalibration: '無理のない軽やかさと親しみやすさのあるトーン。',
      avoidList: [
        '信頼度が低い状態での皮肉やからかい',
        '会話そのものを重く分析しすぎる表現',
        '相手が落ち着いているのに感嘆符を多用すること',
      ],
      exampleFraming:
        'たしかに、まずは今週の山場を乗り切りましたね。明日15分ほど軽くメモをすり合わせませんか？',
    },
  },
  zh: {
    validate_empathize: {
      questionRationale: '先点明并认可对方感受，再用温和开放的问题邀请对方补充视角，避免像审问。',
      toneCalibration: '温和、沉稳、放慢节奏；接住对方顾虑但不放大紧迫感。',
      avoidList: [
        '一上来就急着辩解（“其实我本来……”）',
        '列出长串反驳或连续追问多个问题',
        '使用“冷静点”“这没什么大不了”等轻描淡写的词',
      ],
      exampleFraming:
        '我理解这确实挺让人着急的——谢谢你直接指出来。方便说说最让你担心的是哪一块吗？我们一起理顺它。',
    },
    deescalate_anchor: {
      questionRationale: '情绪高涨时很难处理复杂信息，给出一个简单的二选一更有助于稳住节奏。',
      toneCalibration: '低唤醒、不防御、平稳且聚焦于共同目标。',
      avoidList: [
        '感叹号、全大写或带刺的反讽',
        '逐条翻旧账或追究责任',
        '超过60词的大段文字造成认知负担',
      ],
      exampleFraming:
        '你说得对，时间确实很紧。我们先稳一下，把最关键的卡点对齐：现在优先保范围还是先保交付？',
    },
    direct_clarify: {
      questionRationale: '去掉多余试探、直接聚焦核心疑问，让对方可以用最低精力给出明确答复。',
      toneCalibration: '清晰、客观、笃定，并尊重对方的时间精力。',
      avoidList: [
        '堆砌模糊词（“也许”“大概”“只是想问问看”）',
        '在简单问题前过度道歉',
        '同一条消息里打包多个问题',
      ],
      exampleFraming:
        '为了赶在下午3点前推进：我们按方案A直接发，还是先等新版说明出来？',
    },
    strategic_space: {
      questionRationale: '回复变慢时撤掉提问压力，能避免对方继续退缩并保留沟通余地。',
      toneCalibration: '轻松、无压迫感、平和且不催促。',
      avoidList: [
        '连续追问或催促（“你看到消息了吗？”）',
        '冷淡敷衍的短词（“行吧”“随便”）',
        '强求对方立刻给出答复或时间表',
      ],
      exampleFraming:
        '完全不着急——你先忙手头的事，等这周空下来随时回我就好。',
    },
    mirror_pace: {
      questionRationale: '当双方投入度与信任感一致时，保持同等好奇心能自然延续对话势头。',
      toneCalibration: '贴合对方的句子长度、“我们”式表达和整体能量节奏。',
      avoidList: [
        '突然变成冷冰冰的单个词回复',
        '突然写出比对方长三倍的段落',
        '没有回应对方上一句就直接换话题',
      ],
      exampleFraming:
        '这和我注意到的情况完全一致。对于下一步推进，你这边是怎么考虑的？',
    },
    playful_reframe: {
      questionRationale: '适度的轻松好奇配合温和善意，能自然修复对话流畅度。',
      toneCalibration: '轻快、友善、不刻意搞笑，保持自然松弛。',
      avoidList: [
        '信任偏低时使用反讽或打趣',
        '对对话本身做过于沉重的分析',
        '对方情绪平静时滥用感叹号',
      ],
      exampleFraming:
        '说得也是——好歹我们都顺利扛过周一了。明天抽15分钟碰个头同步一下？',
    },
  },
  ko: {
    validate_empathize: {
      questionRationale: '상대의 감정을 먼저 짚어 준 뒤, 추궁처럼 느껴지지 않게 부드럽게 의견을 묻습니다.',
      toneCalibration: '따뜻하고 차분한 호흡으로 조급함은 덜고 진정성 있게 공감하세요.',
      avoidList: [
        '“사실 제가 원래…”라며 성급하게 변명부터 하기',
        '조목조목 반박하거나 질문을 여러 개 한꺼번에 던지기',
        '“진정하세요”, “별일 아니에요”처럼 감정을 축소하기',
      ],
      exampleFraming:
        '답답하셨을 이유가 충분히 이해됩니다. 솔직히 말씀해 주셔서 감사해요. 어떤 부분이 가장 걸리시는지 알려주시면 깔끔하게 맞추겠습니다.',
    },
    deescalate_anchor: {
      questionRationale: '감정이 격앙될수록 복잡한 선택은 어렵기 때문에 단순한 양자택일로 초점을 잡습니다.',
      toneCalibration: '방어적이지 않고 차분하며, 공동 목표에 단단히 초점을 맞춘 어조.',
      avoidList: [
        '느낌표 남발, 강한 강조, 비꼬는 말투',
        '지나간 일을 하나씩 따지며 책임 공방하기',
        '인지 부담을 키우는 긴 장문 메시지',
      ],
      exampleFraming:
        '일정이 촉박하다는 말씀이 맞습니다. 잠시 숨 고르고 핵심만 먼저 정하죠. 지금 범위 조율과 인수인계 중 무엇이 우선일까요?',
    },
    direct_clarify: {
      questionRationale: '모호한 표현을 덜어내고 핵심만 짚어야 상대도 부담 없이 빠르게 답할 수 있습니다.',
      toneCalibration: '명쾌하고 객관적이며 상대의 시간을 존중하는 간결한 어조.',
      avoidList: [
        '“아마”, “어쩌면”, “혹시나 해서” 같은 모호한 수식어 겹치기',
        '간단한 질문 앞에 과도하게 사과하기',
        '한 메시지에 질문 여러 개 묶어 보내기',
      ],
      exampleFraming:
        '오후 3시 전까지 진행하려면 결정이 필요합니다. A안 그대로 갈까요, 아니면 수정본을 기다릴까요?',
    },
    strategic_space: {
      questionRationale: '답장이 느려진 상태에서는 질문 압박을 빼야 상대가 더 멀어지지 않습니다.',
      toneCalibration: '부담 없고 가벼우며, 재촉하지 않는 차분한 태도.',
      avoidList: [
        '연속 메시지나 재촉(“확인하셨나요?”)',
        '차가운 단답형 회피(“네”, “알아서 하세요”)',
        '즉각적인 일정이나 해명을 요구하기',
      ],
      exampleFraming:
        '전혀 급하지 않습니다. 편하실 때 천천히 보시고 이번 주 여유 생기실 때 답 주세요.',
    },
    mirror_pace: {
      questionRationale: '이미 신뢰와 리듬이 맞을 때는 비슷한 호기심으로 대화의 결을 이어가는 편이 좋습니다.',
      toneCalibration: '상대의 문장 길이, “우리” 중심 표현, 에너지 수준에 보조를 맞추세요.',
      avoidList: [
        '갑자기 차가운 한 단어 답장으로 바꾸기',
        '상대보다 3배 이상 긴 글을 불쑥 보내기',
        '상대 말에 반응하지 않고 화제부터 바꾸기',
      ],
      exampleFraming:
        '저도 느꼈던 부분과 정확히 맞닿아 있네요. 다음 단계는 어떤 방향으로 보고 계신가요?',
    },
    playful_reframe: {
      questionRationale: '부담 없는 호기심과 부드러운 온기가 경직된 대화 흐름을 자연스럽게 풀어줍니다.',
      toneCalibration: '억지 농담 없이 가볍고 친근하며 편안한 어조.',
      avoidList: [
        '신뢰도가 낮을 때 비꼬거나 가벼운 농담 던지기',
        '대화 자체를 무겁게 분석하려 들기',
        '상대 텐션이 낮은데 느낌표를 과하게 쓰기',
      ],
      exampleFraming:
        '그러게요, 그래도 월요일 고비는 잘 넘겼네요. 내일 15분 정도 가볍게 이야기 나눠볼까요?',
    },
  },
  ar: {
    validate_empathize: {
      questionRationale: 'ادعُ وجهة نظرهم بلطف بعد تسمية شعورهم حتى لا يبدو السؤال كاستجواب.',
      toneCalibration: 'نبرة دافئة ومتزنة بإيقاع هادئ؛ أظهر التفهم دون مجاراة التوتر.',
      avoidList: [
        'الدفاع المتسرع بعبارات مثل "في الحقيقة أنا..."',
        'الردود النقطية المتلاحقة أو تكديس عدة أسئلة معاً',
        'التقليل من المشكلة بعبارات مثل "اهدأ" أو "الأمر بسيط"',
      ],
      exampleFraming:
        'أتفهم سبب انزعاجك تماماً وأشكرك على صراحتك. ما أكثر نقطة ترى أنها تحتاج معالجة لنرتبها بشكل واضح؟',
    },
    deescalate_anchor: {
      questionRationale: 'التوتر العالي يصعّب معالجة التفاصيل الكثيرة؛ قدّم خياراً بسيطاً ومحدداً لتثبيت المسار.',
      toneCalibration: 'نبرة هادئة وغير دفاعية ومرتكزة على الهدف المشترك.',
      avoidList: [
        'علامات التعجب المفرطة أو السخرية الحادة',
        'تعداد اللوم على أخطاء سابقة',
        'الفقرات الطويلة التي ترفع العبء الذهني',
      ],
      exampleFraming:
        'معك حق، الوقت ضيق فعلاً. دعنا نهدأ لحظة ونحدد الأولوية الآن: هل نركز على النطاق أم التسليم أولاً؟',
    },
    direct_clarify: {
      questionRationale: 'عالج الغموض مباشرة دون مواربة حتى يتمكن الطرف الآخر من الرد بأقل جهد.',
      toneCalibration: 'صياغة واضحة وموضوعية ومباشرة تحترم وقت الجميع.',
      avoidList: [
        'تكديس كلمات التردد ("ربما"، "نوعاً ما"، "أظن أن")',
        'الاعتذار المبالغ فيه قبل سؤال بسيط',
        'جمع أكثر من سؤال في الرسالة نفسها',
      ],
      exampleFraming:
        'حتى لا نتعطل قبل الثالثة عصراً: هل نعتمد الخيار أ كما هو أم ننتظر النسخة المعدلة؟',
    },
    strategic_space: {
      questionRationale: 'تخفيف ضغط الأسئلة عند تأخر الردود يمنع مزيداً من الانسحاب ويحفظ الود.',
      toneCalibration: 'أسلوب خفيف وخالٍ من المطالبات، هادئ دون ملاحقة.',
      avoidList: [
        'إرسال رسائل متابعة متكررة ("هل رأيت رسالتي؟")',
        'الردود المقتضبة الجافة ("حسناً"، "كما تشاء")',
        'المطالبة بإجابة أو موعد فوري',
      ],
      exampleFraming:
        'لا استعجال إطلاقاً — خذ وقتك بالكامل وتواصل معي متى ما سمح جدولك هذا الأسبوع.',
    },
    mirror_pace: {
      questionRationale: 'الفضول المتبادل يحافظ على سلاسة الحوار عندما يكون التفاعل والثقة متوازنين.',
      toneCalibration: 'جارِ طول الجمل وروح المشاركة ("نحن") ومستوى الطاقة المعتدل.',
      avoidList: [
        'التحول المفاجئ إلى ردود باردة من كلمة واحدة',
        'كتابة رسالة أطول بثلاثة أضعاف فجأة',
        'تغيير الموضوع قبل التفاعل مع فكرتهم',
      ],
      exampleFraming:
        'هذا يتطابق تماماً مع ما لاحظته أيضاً. كيف ترى الخطوة التالية من جانبك؟',
    },
    playful_reframe: {
      questionRationale: 'فضول لطيف مع دفء خفيف يعيد للحوار سلاسته وانفتاحه.',
      toneCalibration: 'نبرة ودودة وخفيفة ومتزنة دون مزاح متكلف.',
      avoidList: [
        'السخرية أو المزاح الثقيل إذا كانت الثقة منخفضة',
        'التحليل الجاد المفرط لمسار المحادثة',
        'الإفراط في علامات التعجب عندما يكون الطرف الآخر هادئاً',
      ],
      exampleFraming:
        'معك حق — على الأقل تجاوزنا بداية الأسبوع بسلام. هل يناسبك 15 دقيقة غداً لتبادل الملاحظات؟',
    },
  },
};

export const EXTRA_PLAIN_I18N: Record<'it' | 'ja' | 'zh' | 'ko' | 'ar', PlainI18nEntry> = {
  it: {
    moodMap: {
      receptive_warm: 'Cordiale e Aperto',
      analytical_neutral: 'Concentrato e Pragmatico',
      guarded_defensive: 'Cauto e Difensivo',
      withdrawn_low_bandwidth: 'Distante / Poca Energia',
      volatile_high_arousal: 'Teso e Frustrato',
    },
    trends: {
      steady: 'Stabile',
      heating: 'Tensione in Aumento',
      pulling: 'In Ritiro',
      warming: 'In Miglioramento',
    },
    actionAdvice: {
      validate_empathize: 'riconosci prima come si sentono prima di passare alle soluzioni.',
      deescalate_anchor: 'resta calmo, rispondi in breve e punta su un solo passo concreto.',
      direct_clarify: 'dai una risposta chiara e diretta con una sola domanda semplice.',
      strategic_space: 'mantieni un tono leggero e senza pressione così rispondono con calma.',
      mirror_pace: 'allinea tono e lunghezza per mantenere la conversazione fluida.',
      playful_reframe: 'aggiungi un tocco caldo e leggero per distendere il clima.',
    },
    shifts: {
      anomaly: 'Il loro tono attuale appare diverso dal solito',
      slow: 'Stanno impiegando molto più tempo del solito a rispondere',
      baseline: 'Il loro tono è vicino alla linea di base abituale',
    },
    connector: 'e sembrano',
  },
  ja: {
    moodMap: {
      receptive_warm: '温かくオープン',
      analytical_neutral: '冷静で事実ベース',
      guarded_defensive: '慎重で防衛的',
      withdrawn_low_bandwidth: '距離を置いている・余裕少なめ',
      volatile_high_arousal: '緊張して苛立っている',
    },
    trends: {
      steady: '安定',
      heating: '緊張が高まり中',
      pulling: '引き気味',
      warming: '打ち解けつつある',
    },
    actionAdvice: {
      validate_empathize: '解決策に入る前に、まず相手の気持ちを受け止めるのが効果的です。',
      deescalate_anchor: '落ち着いて短めに返し、次の一歩だけを明確に示しましょう。',
      direct_clarify: 'はっきり簡潔に答え、シンプルな質問を1つだけ添えましょう。',
      strategic_space: 'プレッシャーをかけず軽く余白を残して、相手のペースに任せましょう。',
      mirror_pace: '相手と同じトーン・文量に合わせて自然な流れを保ちましょう。',
      playful_reframe: '温かく軽やかな一言で空気を和らげましょう。',
    },
    shifts: {
      anomaly: '普段のトーンと比べて明らかに変化が見られ',
      slow: '普段より返信にかなり時間がかかっており',
      baseline: '普段のベースラインに近いトーンで',
    },
    connector: '、現在は',
  },
  zh: {
    moodMap: {
      receptive_warm: '温和且开放',
      analytical_neutral: '专注且客观',
      guarded_defensive: '谨慎带防备',
      withdrawn_low_bandwidth: '有所退缩 / 精力不足',
      volatile_high_arousal: '紧张且挫败',
    },
    trends: {
      steady: '平稳',
      heating: '情绪升温',
      pulling: '正在疏远',
      warming: '趋于缓和',
    },
    actionAdvice: {
      validate_empathize: '先认可对方的感受，再提出解决办法。',
      deescalate_anchor: '保持冷静，简短回复，只聚焦下一步一个具体动作。',
      direct_clarify: '给出清晰直接的回应，并只提一个简单问题。',
      strategic_space: '语气轻松不施压，让对方按自己的节奏回复。',
      mirror_pace: '匹配对方的语气和篇幅，让交流自然顺畅。',
      playful_reframe: '保持温和轻快，缓和当前对话气氛。',
    },
    shifts: {
      anomaly: '对方现在的语气与平时明显不同',
      slow: '对方回复的速度比平时慢了很多',
      baseline: '对方当前的语气接近平时常态',
    },
    connector: '，整体显得',
  },
  ko: {
    moodMap: {
      receptive_warm: '따뜻하고 열린 상태',
      analytical_neutral: '차분하고 객관적',
      guarded_defensive: '조심스럽고 방어적',
      withdrawn_low_bandwidth: '거리를 두는 중 / 여유 부족',
      volatile_high_arousal: '긴장되고 답답한 상태',
    },
    trends: {
      steady: '안정적',
      heating: '긴장 고조',
      pulling: '거리 두기',
      warming: '호전되는 중',
    },
    actionAdvice: {
      validate_empathize: '해결책으로 바로 넘어가기 전에 먼저 상대의 감정을 인정해 주세요.',
      deescalate_anchor: '차분하게 짧게 답하고 다음 한 가지 단계에만 집중하세요.',
      direct_clarify: '분명하고 직설적으로 답하며 간단한 질문 하나만 건네세요.',
      strategic_space: '부담 없이 가볍게 여유를 주어 상대가 편한 시간에 답하도록 하세요.',
      mirror_pace: '상대의 어조와 분량을 맞춰 대화가 자연스럽게 이어지게 하세요.',
      playful_reframe: '따뜻하고 가벼운 톤으로 분위기를 부드럽게 풀어 주세요.',
    },
    shifts: {
      anomaly: '지금 어조가 평소와 눈에 띄게 다르며',
      slow: '평소보다 답장 간격이 훨씬 길어졌고',
      baseline: '평소 기준선과 비슷한 톤으로',
    },
    connector: '현재 상태는',
  },
  ar: {
    moodMap: {
      receptive_warm: 'دافئ ومنفتح',
      analytical_neutral: 'مركّز وعملي',
      guarded_defensive: 'حذر ودفاعي',
      withdrawn_low_bandwidth: 'منسحب / طاقة منخفضة',
      volatile_high_arousal: 'متوتر ومحبط',
    },
    trends: {
      steady: 'مستقر',
      heating: 'تصاعد التوتر',
      pulling: 'تراجع وابتعاد',
      warming: 'تحسن ودفء',
    },
    actionAdvice: {
      validate_empathize: 'اعترف بمشاعرهم أولاً قبل الانتقال مباشرة إلى الحلول.',
      deescalate_anchor: 'حافظ على هدوئك، واكتب رداً موجزاً يركز على خطوة تالية واحدة.',
      direct_clarify: 'قدّم إجابة واضحة ومباشرة مع سؤال بسيط واحد فقط.',
      strategic_space: 'حافظ على أسلوب خفيف دون ضغط حتى يردوا في الوقت المناسب لهم.',
      mirror_pace: 'جارِ نبرة وطول رسائلهم لتبقى المحادثة سلسة وطبيعية.',
      playful_reframe: 'أضف دفئاً لطيفاً لتخفيف حدة الأجواء.',
    },
    shifts: {
      anomaly: 'تبدو نبرتهم الحالية مختلفة بشكل ملحوظ عن المعتاد',
      slow: 'يستغرقون وقتاً أطول من المعتاد للرد',
      baseline: 'تقع نبرتهم قريباً من مستواهم المعتاد',
    },
    connector: 'ويبدون بحالة',
  },
};

export function buildLocalizedDiagnosticSummary(
  snapshot: StateSnapshot,
  goal: PolicyGoal,
  language: LanguageCode
): { summary: string; shiftAlerts: string[] } {
  const { shortTerm, baseline, anomaly, driftVelocity, archetype, temporal, effort, linguistic } =
    snapshot;
  const loc = UI_TRANSLATIONS[language];
  const archLabel = loc.archetypes[archetype].label;
  const goalLabel = loc.goals[goal].technical;
  const shiftAlerts: string[] = [];

  const axisNames: Record<
    LanguageCode,
    [string, string, string, string, string]
  > = {
    en: ['Valence', 'Arousal', 'Engagement', 'Directness', 'Trust/LSM'],
    es: ['Valencia', 'Activación', 'Compromiso', 'Franqueza', 'Confianza/LSM'],
    fr: ['Valence', 'Activation', 'Engagement', 'Franchise', 'Confiance/LSM'],
    de: ['Valenz', 'Erregung', 'Engagement', 'Direktheit', 'Vertrauen/LSM'],
    pt: ['Valência', 'Ativação', 'Engajamento', 'Objetividade', 'Confiança/LSM'],
    it: ['Valenza', 'Attivazione', 'Coinvolgimento', 'Franchezza', 'Fiducia/LSM'],
    ja: ['感情価', '覚醒度', '関与度', '率直さ', '信頼/LSM'],
    zh: ['效价', '唤醒度', '投入度', '直接度', '信任/LSM'],
    ko: ['정서가', '각성도', '참여도', '직설성', '신뢰/LSM'],
    ar: ['التكافؤ', 'الاستثارة', 'التفاعل', 'الصراحة', 'الثقة/LSM'],
  };

  const names = axisNames[language];
  const axes: Array<[string, number]> = [
    [names[0], anomaly.valence],
    [names[1], anomaly.arousal],
    [names[2], anomaly.engagement],
    [names[3], anomaly.directness],
    [names[4], anomaly.trust],
  ];
  axes.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const [topAxis, delta] = axes[0];
  const deltaStr = `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}`;
  const normStr = snapshot.anomalyNorm.toFixed(2);
  const dvStr = driftVelocity.valence.toFixed(2);
  const daStr = `+${driftVelocity.arousal.toFixed(2)}`;
  const deStr = driftVelocity.engagement.toFixed(2);
  const dtStr = `+${driftVelocity.trust.toFixed(2)}`;
  const lsmPct = (linguistic.lsmScore * 100).toFixed(0);

  const hasAnomaly = hasMoodAnomaly(snapshot);
  const trend = classifyTrend(driftVelocity);
  const isEscalating = trend === 'heating';
  const isWithdrawing = trend === 'pulling';
  const isWarming = trend === 'warming';
  const hasLatencySpike = hasLatencySpikeSignal(snapshot);
  const hasEffortDrop = hasEffortContraction(snapshot);

  switch (language) {
    case 'es': {
      if (hasAnomaly) shiftAlerts.push(`Anomalía de tono (‖Δ‖=${normStr}): ${topAxis} cambió ${deltaStr} frente a la base.`);
      if (isEscalating) shiftAlerts.push(`Trayectoria de escalada (dv/dt=${dvStr}, da/dt=${daStr}): acelerando hacia conflicto.`);
      else if (isWithdrawing) shiftAlerts.push(`Deriva de retraimiento (de/dt=${deStr}): baja el esfuerzo de respuesta.`);
      else if (isWarming) shiftAlerts.push(`Trayectoria de reparación (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Pico de latencia (z=+${temporal.latencyZScore.toFixed(2)}σ sobre la media).`);
      if (hasEffortDrop) shiftAlerts.push(`Contracción de extensión (${effort.tokenAsymmetry.toFixed(2)}x de su media).`);
      return {
        shiftAlerts,
        summary: `El participante está en ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) frente a su base (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). Sincronía LSM en ${lsmPct}%. Optimizando para "${goalLabel}".`,
      };
    }
    case 'fr': {
      if (hasAnomaly) shiftAlerts.push(`Anomalie de ton (‖Δ‖=${normStr}) : ${topAxis} a dévié de ${deltaStr} par rapport à la base.`);
      if (isEscalating) shiftAlerts.push(`Trajectoire d’escalade (dv/dt=${dvStr}, da/dt=${daStr}) : tension croissante.`);
      else if (isWithdrawing) shiftAlerts.push(`Dérive de retrait (de/dt=${deStr}) : baisse d’investissement.`);
      else if (isWarming) shiftAlerts.push(`Trajectoire de réchauffement (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Pic de latence (z=+${temporal.latencyZScore.toFixed(2)}σ au-dessus de la référence).`);
      if (hasEffortDrop) shiftAlerts.push(`Contraction d’effort (${effort.tokenAsymmetry.toFixed(2)}x la longueur habituelle).`);
      return {
        shiftAlerts,
        summary: `Le participant est en ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) vs référence (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). Synchronie LSM à ${lsmPct}%. Objectif : "${goalLabel}".`,
      };
    }
    case 'de': {
      if (hasAnomaly) shiftAlerts.push(`Stimmungsanomalie (‖Δ‖=${normStr}): ${topAxis} um ${deltaStr} zur Basislinie verschoben.`);
      if (isEscalating) shiftAlerts.push(`Eskalationstrend (dv/dt=${dvStr}, da/dt=${daStr}): zunehmende Spannung.`);
      else if (isWithdrawing) shiftAlerts.push(`Rückzugstrend (de/dt=${deStr}): sinkender Antwortaufwand.`);
      else if (isWarming) shiftAlerts.push(`Erwärmungstrend (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Latenz-Anstieg (z=+${temporal.latencyZScore.toFixed(2)}σ über Basislinie).`);
      if (hasEffortDrop) shiftAlerts.push(`Längenrückgang (${effort.tokenAsymmetry.toFixed(2)}x des üblichen Schnitts).`);
      return {
        shiftAlerts,
        summary: `Aktueller Zustand: ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) vs. Basis (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). LSM bei ${lsmPct}%. Ziel: "${goalLabel}".`,
      };
    }
    case 'pt': {
      if (hasAnomaly) shiftAlerts.push(`Anomalia de humor (‖Δ‖=${normStr}): ${topAxis} variou ${deltaStr} frente à base.`);
      if (isEscalating) shiftAlerts.push(`Trajetória de escalada (dv/dt=${dvStr}, da/dt=${daStr}): tensão crescente.`);
      else if (isWithdrawing) shiftAlerts.push(`Tendência de afastamento (de/dt=${deStr}): redução de esforço.`);
      else if (isWarming) shiftAlerts.push(`Trajetória de reaproximação (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Pico de latência (z=+${temporal.latencyZScore.toFixed(2)}σ acima da base).`);
      if (hasEffortDrop) shiftAlerts.push(`Contração de extensão (${effort.tokenAsymmetry.toFixed(2)}x do tamanho habitual).`);
      return {
        shiftAlerts,
        summary: `Participante em ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) vs. base (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). LSM em ${lsmPct}%. Otimizando para "${goalLabel}".`,
      };
    }
    case 'it': {
      if (hasAnomaly) shiftAlerts.push(`Anomalia di umore (‖Δ‖=${normStr}): ${topAxis} variato di ${deltaStr} rispetto alla base.`);
      if (isEscalating) shiftAlerts.push(`Traiettoria di escalation (dv/dt=${dvStr}, da/dt=${daStr}): tensione in aumento.`);
      else if (isWithdrawing) shiftAlerts.push(`Deriva di ritiro (de/dt=${deStr}): calo di impegno nella risposta.`);
      else if (isWarming) shiftAlerts.push(`Traiettoria di riavvicinamento (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Picco di latenza (z=+${temporal.latencyZScore.toFixed(2)}σ sopra la media).`);
      if (hasEffortDrop) shiftAlerts.push(`Contrazione della lunghezza (${effort.tokenAsymmetry.toFixed(2)}x della media).`);
      return {
        shiftAlerts,
        summary: `Partecipante in ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) vs. base (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). LSM al ${lsmPct}%. Obiettivo: "${goalLabel}".`,
      };
    }
    case 'ja': {
      if (hasAnomaly) shiftAlerts.push(`通常との乖離検知 (‖Δ‖=${normStr}): ${topAxis} が基準から ${deltaStr} 変化しました。`);
      if (isEscalating) shiftAlerts.push(`緊張上昇トレンド (dv/dt=${dvStr}, da/dt=${daStr}): 対立方向へ加速しています。`);
      else if (isWithdrawing) shiftAlerts.push(`離脱・省エネ傾向 (de/dt=${deStr}): 返信の熱量と反応速度が低下しています。`);
      else if (isWarming) shiftAlerts.push(`関係修復トレンド (dv/dt=+${dvStr}, dτ/dt=${dtStr})。`);
      if (hasLatencySpike) shiftAlerts.push(`返信遅延スパイク (z=+${temporal.latencyZScore.toFixed(2)}σ)。`);
      if (hasEffortDrop) shiftAlerts.push(`文量縮小 (通常の ${effort.tokenAsymmetry.toFixed(2)}倍)。`);
      return {
        shiftAlerts,
        summary: `現在の状態は ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)})、基準線 (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}) と比較して文体同調率 LSM は ${lsmPct}% です。「${goalLabel}」を最適化しています。`,
      };
    }
    case 'zh': {
      if (hasAnomaly) shiftAlerts.push(`情绪偏离提醒 (‖Δ‖=${normStr})：${topAxis} 相对基线偏移 ${deltaStr}。`);
      if (isEscalating) shiftAlerts.push(`升级趋势 (dv/dt=${dvStr}, da/dt=${daStr})：对话正快速趋向冲突。`);
      else if (isWithdrawing) shiftAlerts.push(`退缩趋势 (de/dt=${deStr})：投入度与响应度下降。`);
      else if (isWarming) shiftAlerts.push(`缓和修复趋势 (dv/dt=+${dvStr}, dτ/dt=${dtStr})。`);
      if (hasLatencySpike) shiftAlerts.push(`回复延迟突增 (超出基线 z=+${temporal.latencyZScore.toFixed(2)}σ)。`);
      if (hasEffortDrop) shiftAlerts.push(`回复篇幅收缩 (仅为常规长度的 ${effort.tokenAsymmetry.toFixed(2)} 倍)。`);
      return {
        shiftAlerts,
        summary: `对方当前处于 ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)})，对比长期基线 (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)})，语言风格匹配度 LSM 为 ${lsmPct}%。当前优化目标：“${goalLabel}”。`,
      };
    }
    case 'ko': {
      if (hasAnomaly) shiftAlerts.push(`기분 이상치 감지 (‖Δ‖=${normStr}): ${topAxis} 지표가 기준선 대비 ${deltaStr} 이동했습니다.`);
      if (isEscalating) shiftAlerts.push(`갈등 고조 추세 (dv/dt=${dvStr}, da/dt=${daStr}): 긴장감이 빠르게 높아지고 있습니다.`);
      else if (isWithdrawing) shiftAlerts.push(`관여도 저하 추세 (de/dt=${deStr}): 답장 정성과 반응성이 낮아지고 있습니다.`);
      else if (isWarming) shiftAlerts.push(`관계 회복 추세 (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`응답 지연 급증 (기준선 대비 z=+${temporal.latencyZScore.toFixed(2)}σ).`);
      if (hasEffortDrop) shiftAlerts.push(`메시지 길이 축소 (평소 대비 ${effort.tokenAsymmetry.toFixed(2)}배).`);
      return {
        shiftAlerts,
        summary: `현재 상태는 ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)})이며 기준선(v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}) 대비 문체 동조율 LSM은 ${lsmPct}%입니다. 목표: "${goalLabel}".`,
      };
    }
    case 'ar': {
      if (hasAnomaly) shiftAlerts.push(`شذوذ ملحوظ في النبرة (‖Δ‖=${normStr}): تغير مؤشر ${topAxis} بمقدار ${deltaStr} عن المعتاد.`);
      if (isEscalating) shiftAlerts.push(`مسار تصاعدي (dv/dt=${dvStr}, da/dt=${daStr}): التوتر يتسارع نحو النزاع.`);
      else if (isWithdrawing) shiftAlerts.push(`اتجاه انسحاب (de/dt=${deStr}): تراجع في الجهد وسرعة الاستجابة.`);
      else if (isWarming) shiftAlerts.push(`مسار تحسن وتهدئة (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`ارتفاع مفاجئ في زمن التأخير (z=+${temporal.latencyZScore.toFixed(2)}σ فوق المتوسط).`);
      if (hasEffortDrop) shiftAlerts.push(`تقلص طول الرسائل (${effort.tokenAsymmetry.toFixed(2)}x من الطول المعتاد).`);
      return {
        shiftAlerts,
        summary: `يقع المشارك حالياً في نمط ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) مقارنة بالخط الأساسي (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). تزامن الأسلوب LSM عند ${lsmPct}%. الهدف النشط: "${goalLabel}".`,
      };
    }
    default: {
      if (hasAnomaly) shiftAlerts.push(`Significant mood anomaly (‖Δ‖=${normStr}): ${topAxis} shifted ${deltaStr} vs. baseline.`);
      if (isEscalating) shiftAlerts.push(`Escalation trajectory detected (dv/dt=${dvStr}, da/dt=${daStr}): accelerating toward conflict.`);
      else if (isWithdrawing) shiftAlerts.push(`Withdrawal drift detected (de/dt=${deStr}): declining effort and responsiveness.`);
      else if (isWarming) shiftAlerts.push(`Repair/warming trajectory (dv/dt=+${dvStr}, dτ/dt=${dtStr}).`);
      if (hasLatencySpike) shiftAlerts.push(`Response latency spike (z=+${temporal.latencyZScore.toFixed(2)}σ above rolling baseline).`);
      if (hasEffortDrop) shiftAlerts.push(`Effort contraction (${effort.tokenAsymmetry.toFixed(2)}x rolling baseline token length).`);
      const vTrend = driftVelocity.valence > 0.05 ? 'warming' : driftVelocity.valence < -0.05 ? 'cooling' : 'steady';
      const eTrend = driftVelocity.engagement > 0.05 ? 'increasingly engaged' : driftVelocity.engagement < -0.05 ? 'pulling back bandwidth' : 'maintaining steady effort';
      return {
        shiftAlerts,
        summary: `Participant currently sits in ${archLabel} (v=${shortTerm.valence.toFixed(2)}, a=${shortTerm.arousal.toFixed(2)}, e=${shortTerm.engagement.toFixed(2)}, d=${shortTerm.directness.toFixed(2)}, τ=${shortTerm.trust.toFixed(2)}) compared to long-term baseline (v=${baseline.valence.toFixed(2)}, τ=${baseline.trust.toFixed(2)}). Short-term trajectory is ${vTrend} and ${eTrend}, with Language Style Matching at ${lsmPct}%. Optimizing for "${goalLabel}".`,
      };
    }
  }
}
