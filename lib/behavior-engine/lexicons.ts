import type { LsmCategory } from './types';

export const LSM_CATEGORIES: LsmCategory[] = [
  'personal_pronouns',
  'impersonal_pronouns',
  'articles',
  'prepositions',
  'auxiliary_verbs',
  'adverbs',
  'conjunctions',
  'negations',
  'quantifiers',
];

export const LSM_CATEGORY_LABELS: Record<LsmCategory, string> = {
  personal_pronouns: 'Personal Pronouns',
  impersonal_pronouns: 'Impersonal Pronouns',
  articles: 'Articles',
  prepositions: 'Prepositions',
  auxiliary_verbs: 'Auxiliary Verbs',
  adverbs: 'Adverbs',
  conjunctions: 'Conjunctions',
  negations: 'Negations',
  quantifiers: 'Quantifiers',
};

// Multi-lingual (EN / ES / FR / DE / PT / IT / JA / ZH / KO / AR) LIWC-style function-word sets
export const LIWC_FUNCTION_WORDS: Record<LsmCategory, Set<string>> = {
  personal_pronouns: new Set([
    // EN
    'i', 'me', 'my', 'mine', 'myself', 'we', 'us', 'our', 'ours', 'ourselves',
    'you', 'your', 'yours', 'yourself', 'he', 'him', 'his', 'she', 'her', 'hers',
    'they', 'them', 'their', 'theirs', 'im', "i'm", 'ive', "i've", 'youre', "you're",
    'weve', "we've", 'id', "i'd", 'ill', "i'll", 'youll', "you'll",
    // ES / FR / DE / PT / IT
    'yo', 'tú', 'tu', 'usted', 'nosotros', 'nosotras', 'él', 'ella', 'ellos', 'mi', 'mis', 'nos', 'te', 'su', 'sus',
    'je', 'moi', 'mon', 'ma', 'mes', 'nous', 'notre', 'vous', 'votre', 'il', 'elle', 'ils', 'elles', 'ton', 'ta',
    'ich', 'mir', 'mich', 'mein', 'meine', 'wir', 'uns', 'unser', 'du', 'dir', 'dich', 'sie', 'ihr', 'er', 'ihm',
    'eu', 'meu', 'minha', 'nós', 'nosso', 'você', 'seu', 'sua', 'eles', 'elas',
    'io', 'mio', 'mia', 'noi', 'nostro', 'voi', 'vostro', 'lui', 'lei', 'loro',
    // JA / ZH / KO / AR
    '私', '僕', 'わたし', 'あなた', '私たち', '彼', '彼女',
    '我', '你', '您', '我们', '你们', '他', '她', '他们',
    '나', '저', '우리', '너', '당신', '그', '그녀',
    'أنا', 'أنت', 'نحن', 'هو', 'هي', 'هم', 'لي', 'لنا',
  ]),
  impersonal_pronouns: new Set([
    'it', 'its', 'itself', 'this', 'that', 'these', 'those', 'what', 'which',
    'who', 'whom', 'whose', 'whatever', 'whichever', 'something', 'anything',
    'nothing', 'everything', 'someone', 'anyone', 'everyone', 'nobody', 'one',
    'esto', 'eso', 'aquello', 'algo', 'nada', 'alguien', 'nadie', 'todo', 'qué',
    'ce', 'cela', 'ça', 'ceci', 'quelque', 'rien', 'tout', 'quelqu', 'personne', 'quoi',
    'es', 'das', 'dies', 'etwas', 'nichts', 'alles', 'jemand', 'niemand', 'was', 'welche',
    'isto', 'isso', 'aquilo', 'tudo', 'nada', 'alguém', 'ninguém', 'o',
    'questo', 'quello', 'qualcosa', 'niente', 'tutto', 'qualcuno', 'nessuno', 'che',
    'これ', 'それ', 'あれ', 'どれ', '何', '何か', 'すべて',
    '这', '那', '这个', '那个', '什么', '一切', '大家',
    '이것', '그것', '무엇', '모두', '아무',
    'هذا', 'هذه', 'ذلك', 'تلك', 'شيء', 'كل', 'لاشيء',
  ]),
  articles: new Set([
    'a', 'an', 'the',
    'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
    'le', 'les', 'une', 'des', 'du', 'au',
    'der', 'die', 'das', 'ein', 'eine', 'einen', 'dem', 'den',
    'os', 'as', 'um', 'uma', 'uns', 'umas',
    'il', 'lo', 'gli', 'uno', 'un', 'l',
    'ال',
  ]),
  prepositions: new Set([
    'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'of', 'about', 'as',
    'into', 'like', 'through', 'after', 'over', 'between', 'out', 'against',
    'during', 'without', 'before', 'under', 'around', 'among', 'upon', 'toward',
    'en', 'con', 'por', 'para', 'sin', 'sobre', 'entre', 'hacia', 'desde', 'hasta',
    'dans', 'avec', 'pour', 'par', 'sans', 'sur', 'sous', 'entre', 'vers', 'chez',
    'mit', 'für', 'von', 'bei', 'auf', 'über', 'unter', 'durch', 'gegen', 'ohne', 'nach', 'vor',
    'em', 'com', 'sem', 'entre', 'até', 'após',
    'in', 'con', 'per', 'su', 'tra', 'fra', 'senza', 'dopo', 'prima', 'da', 'di',
    'で', 'に', 'へ', 'から', 'まで', 'と', 'より',
    '在', '从', '到', '为', '给', '对', '关于', '和',
    '에서', '에게', '부터', '까지', '으로', '와', '과',
    'في', 'من', 'إلى', 'على', 'عن', 'مع', 'بدون', 'قبل', 'بعد',
  ]),
  auxiliary_verbs: new Set([
    'am', 'is', 'are', 'was', 'were', 'be', 'being', 'been', 'have', 'has', 'had',
    'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could',
    'may', 'might', 'must', 'ive', 'isnt', 'arent', 'wasnt', 'werent', 'dont',
    'doesnt', 'didnt', 'wont', 'wouldnt', 'cant', 'couldnt', 'shouldnt',
    'soy', 'eres', 'es', 'somos', 'son', 'estoy', 'está', 'están', 'puedo', 'puede', 'debo', 'hay',
    'suis', 'est', 'sommes', 'sont', 'ai', 'as', 'avons', 'ont', 'peux', 'peut', 'dois', 'être', 'avoir',
    'bin', 'bist', 'ist', 'sind', 'war', 'habe', 'hat', 'haben', 'kann', 'kannst', 'muss', 'werde', 'wird', 'sein',
    'sou', 'é', 'somos', 'são', 'estou', 'está', 'tenho', 'tem', 'posso', 'pode', 'devo',
    'sono', 'sei', 'è', 'siamo', 'hanno', 'ho', 'hai', 'ha', 'posso', 'può', 'devo', 'essere', 'avere',
    'です', 'ます', 'でした', 'ある', 'いる', 'できる',
    '是', '有', '在', '能', '可以', '应该', '会',
    '입니다', '있어요', '합니다', '할수', '해야',
    'يكون', 'كان', 'يمكن', 'يجب', 'لدينا',
  ]),
  adverbs: new Set([
    'very', 'really', 'just', 'so', 'too', 'quite', 'rather', 'almost', 'already',
    'still', 'yet', 'even', 'only', 'also', 'always', 'often', 'sometimes',
    'usually', 'actually', 'basically', 'honestly', 'literally', 'probably',
    'maybe', 'perhaps', 'especially', 'definitely', 'certainly', 'simply', 'here',
    'there', 'now', 'then', 'today', 'soon', 'well', 'fast', 'hard', 'pretty',
    'muy', 'realmente', 'solo', 'ahora', 'hoy', 'pronto', 'siempre', 'quizás', 'talvez', 'ya', 'bien',
    'très', 'vraiment', 'juste', 'maintenant', 'toujours', 'peut', 'déjà', 'aussi', 'bien', 'encore',
    'sehr', 'wirklich', 'nur', 'jetzt', 'heute', 'bald', 'immer', 'vielleicht', 'schon', 'auch', 'gut',
    'muito', 'realmente', 'apenas', 'agora', 'hoje', 'sempre', 'talvez', 'já', 'bem', 'também',
    'molto', 'davvero', 'solo', 'ora', 'oggi', 'presto', 'sempre', 'forse', 'già', 'bene', 'anche',
    'とても', '本当に', 'ただ', '今', '今日', 'すぐ', 'いつも', 'たぶん',
    '很', '非常', '真的', '只', '现在', '今天', '马上', '总是', '也许',
    '매우', '정말', '지금', '오늘', '항상', '아마', '이미',
    'جدا', 'حقا', 'فقط', 'الآن', 'اليوم', 'دائما', 'ربما', 'أيضا',
  ]),
  conjunctions: new Set([
    'and', 'but', 'or', 'nor', 'for', 'yet', 'so', 'because', 'although', 'though',
    'since', 'unless', 'while', 'whereas', 'if', 'whether', 'until', 'when',
    'whenever', 'however', 'therefore', 'moreover', 'meanwhile', 'plus',
    'y', 'pero', 'o', 'porque', 'aunque', 'si', 'cuando', 'mientras', 'entonces',
    'et', 'mais', 'ou', 'parce', 'car', 'donc', 'quand', 'pendant', 'cependant',
    'und', 'aber', 'oder', 'weil', 'obwohl', 'wenn', 'während', 'deshalb', 'jedoch',
    'e', 'mas', 'ou', 'porque', 'embora', 'quando', 'enquanto', 'então',
    'e', 'ma', 'o', 'perché', 'anche', 'se', 'quando', 'mentre', 'quindi', 'però',
    'と', 'でも', 'しかし', 'から', 'ので', 'また',
    '和', '但是', '不过', '因为', '所以', '如果', '或者',
    '그리고', '하지만', '또는', '때문에', '그래서', '만약',
    'و', 'لكن', 'أو', 'لأن', 'لذلك', 'إذا', 'بينما',
  ]),
  negations: new Set([
    'no', 'not', 'never', 'none', 'nothing', 'neither', 'nowhere', 'hardly',
    'barely', 'scarcely', 'dont', "don't", 'doesnt', "doesn't", 'didnt', "didn't",
    'cant', "can't", 'wont', "won't", 'isnt', "isn't", 'arent', "aren't",
    'wasnt', "wasn't", 'werent', "weren't", 'wouldnt', "wouldn't", 'shouldnt',
    "shouldn't", 'couldnt', "couldn't", 'havent', "haven't", 'hasnt', "hasn't",
    'nope', 'nah',
    'nunca', 'jamás', 'tampoco', 'ninguno', 'ninguna',
    'ne', 'pas', 'jamais', 'aucun', 'non',
    'nicht', 'nein', 'nie', 'niemals', 'kein', 'keine',
    'não', 'nunca', 'jamais', 'nenhum',
    'non', 'mai', 'nessuno', 'nemmeno',
    'ない', 'ません', 'いいえ', '決して',
    '不', '没有', '不是', '别', '从不',
    '아니', '안', '없다', '없어요', '절대',
    'لا', 'ليس', 'لم', 'لن', 'أبدا', 'غير',
  ]),
  quantifiers: new Set([
    'all', 'some', 'any', 'many', 'much', 'more', 'most', 'few', 'fewer', 'less',
    'least', 'several', 'both', 'each', 'every', 'either', 'enough', 'half',
    'whole', 'lot', 'lots', 'plenty', 'numerous', 'countless', 'couple', 'bit',
    'todos', 'mucho', 'poco', 'más', 'menos', 'varios', 'bastante',
    'tous', 'beaucoup', 'peu', 'plus', 'moins', 'plusieurs', 'assez',
    'alle', 'viele', 'wenig', 'mehr', 'weniger', 'einige', 'genug',
    'todos', 'muito', 'pouco', 'mais', 'menos', 'vários', 'bastante',
    'tutti', 'molti', 'pochi', 'più', 'meno', 'alcuni', 'abbastanza',
    'すべて', '多く', '少し', 'もっと', '十分',
    '所有', '很多', '一些', '一点', '更多', '足够',
    '모두', '많이', '조금', '더', '충분히',
    'جميع', 'بعض', 'كثير', 'قليل', 'أكثر', 'كافي',
  ]),
};

export const POSITIVE_LEXICON: Record<string, number> = {
  // EN
  love: 0.9, great: 0.75, good: 0.6, awesome: 0.85, amazing: 0.9, glad: 0.7,
  happy: 0.8, appreciate: 0.8, appreciated: 0.8, thanks: 0.65, thank: 0.65,
  helpful: 0.7, clear: 0.55, excited: 0.85, exciting: 0.8, wonderful: 0.85,
  perfect: 0.8, solid: 0.55, agree: 0.5, agreed: 0.5, yes: 0.35, yeah: 0.3,
  sure: 0.35, sounds: 0.25, nice: 0.6, fun: 0.7, care: 0.7, trust: 0.75,
  grateful: 0.85, relief: 0.65, relieved: 0.65, warm: 0.65, sweet: 0.7,
  kind: 0.6, best: 0.7, better: 0.5, progress: 0.55, solved: 0.65, works: 0.45,
  working: 0.35, smart: 0.55, thoughtful: 0.75, respectful: 0.7, calm: 0.5,
  listen: 0.45, understanding: 0.7, understand: 0.5, welcome: 0.6, forward: 0.4,
  aligned: 0.6, smooth: 0.55, brilliant: 0.85, super: 0.65, cool: 0.45,
  haha: 0.5, lol: 0.45, lmao: 0.5,
  // ES
  gracias: 0.7, agradezco: 0.8, genial: 0.8, excelente: 0.85, perfecto: 0.8,
  bueno: 0.6, bien: 0.5, claro: 0.55, feliz: 0.8, alegre: 0.75, mejor: 0.55,
  acuerdo: 0.55, confianza: 0.75, tranquilo: 0.5, amable: 0.65, increíble: 0.85,
  // FR
  merci: 0.7, génial: 0.8, parfait: 0.8, ravi: 0.75, heureux: 0.8,
  bon: 0.55, clair: 0.55, mieux: 0.55, daccord: 0.55, "d'accord": 0.55, confiance: 0.75, utile: 0.65,
  calme: 0.5, agréable: 0.65, magnifique: 0.85,
  // DE
  danke: 0.7, wunderbar: 0.85, perfekt: 0.8, gut: 0.55, klar: 0.55, froh: 0.75,
  glücklich: 0.8, besser: 0.55, vertrauen: 0.75, hilfreich: 0.7, einverstanden: 0.6,
  ruhig: 0.5, freundlich: 0.65, großartig: 0.85,
  // PT
  obrigado: 0.7, obrigada: 0.7, ótimo: 0.8, perfeito: 0.8,
  bom: 0.55, melhor: 0.55, combinado: 0.55, calma: 0.5, útil: 0.65,
  // IT
  grazie: 0.7, ottimo: 0.8, perfetto: 0.8, bene: 0.55, chiaro: 0.55, felice: 0.8,
  meglio: 0.55, fiducia: 0.75, gentile: 0.65, fantastico: 0.85, "d'accordo": 0.55,
  // JA
  ありがとう: 0.75, 感謝: 0.8, 素晴らしい: 0.85, 良い: 0.6, いい: 0.55, 完璧: 0.8,
  嬉しい: 0.8, 助かり: 0.75, 安心: 0.7, 賛成: 0.55, スムーズ: 0.6,
  // ZH
  谢谢: 0.75, 感谢: 0.8, 太好了: 0.85, 很好: 0.7, 完美: 0.8, 开心: 0.8,
  有帮助: 0.7, 清楚: 0.6, 信任: 0.75, 同意: 0.55, 顺利: 0.65,
  // KO
  감사합니다: 0.75, 고마워: 0.7, 좋아요: 0.65, 훌륭해요: 0.85, 완벽: 0.8,
  기뻐요: 0.8, 신뢰: 0.75, 동의: 0.55, 편해요: 0.6,
  // AR
  شكرا: 0.75, ممتاز: 0.85, رائع: 0.85, جيد: 0.6, واضح: 0.55, سعيد: 0.8,
  أقدر: 0.75, ثقة: 0.75, موافق: 0.55, مريح: 0.6, هادئ: 0.5,
};

export const NEGATIVE_LEXICON: Record<string, number> = {
  // EN
  hate: -0.95, angry: -0.85, furious: -0.95, annoyed: -0.7, frustrating: -0.8,
  frustrated: -0.8, upset: -0.75, disappointed: -0.75, terrible: -0.85,
  awful: -0.85, bad: -0.65, worst: -0.9, wrong: -0.6, broken: -0.7, fail: -0.75,
  failed: -0.75, problem: -0.5, issue: -0.45, blame: -0.75, fault: -0.7,
  unfair: -0.75, ridiculous: -0.8, absurd: -0.8, ignore: -0.65, ignored: -0.75,
  ignoring: -0.75, confused: -0.45, confusing: -0.5, unclear: -0.5, busy: -0.3,
  tired: -0.45, exhausted: -0.6, stressed: -0.65, stress: -0.6, worried: -0.55,
  worry: -0.5, anxious: -0.6, weird: -0.4, awkward: -0.55, cold: -0.55,
  distant: -0.6, stop: -0.55, quit: -0.7, cancel: -0.6, never: -0.4,
  pointless: -0.8, waste: -0.75, wasted: -0.75, sorry: -0.2, unfortunately: -0.45,
  disagree: -0.55, doubt: -0.5, suspicious: -0.7, defensive: -0.65,
  whatever: -0.6, fine: -0.25, k: -0.4, ok: -0.05, okay: -0.05,
  missed: -0.45, late: -0.4, delay: -0.45, delayed: -0.45, stuck: -0.5,
  overwhelmed: -0.65, hurt: -0.8, painful: -0.75, tense: -0.65, tension: -0.65,
  blocked: -0.6, unacceptable: -0.85, complicates: -0.45, complicated: -0.4, cannot: -0.35,
  disappointing: -0.75, annoying: -0.7, mad: -0.7,
  // ES
  odio: -0.95, enojado: -0.85, molesto: -0.7, frustrado: -0.8, frustrante: -0.8,
  malo: -0.65, peor: -0.9, roto: -0.7, problema: -0.5, culpa: -0.7, injusto: -0.75,
  cansado: -0.45, estresado: -0.65, preocupado: -0.55, retraso: -0.45,
  imposible: -0.7, difícil: -0.45, desacuerdo: -0.55,
  // FR
  déteste: -0.9, fâché: -0.85, frustré: -0.8, frustrant: -0.8, mauvais: -0.65,
  pire: -0.9, cassé: -0.7, problème: -0.5, faute: -0.7, injuste: -0.75,
  fatigué: -0.45, stressé: -0.65, inquiet: -0.55, retard: -0.45, difficile: -0.45,
  // DE
  hasse: -0.95, wütend: -0.85, frustriert: -0.8, schlecht: -0.65, schlimm: -0.8,
  kaputt: -0.7, schuld: -0.7, müde: -0.45, gestresst: -0.65,
  besorgt: -0.55, verspätung: -0.45, schwierig: -0.45, unmöglich: -0.7, enttäuscht: -0.75,
  // PT
  odeio: -0.95, irritado: -0.8, ruim: -0.65, pior: -0.9, quebrado: -0.7, atraso: -0.45,
  // IT
  arrabbiato: -0.85, frustrato: -0.8, cattivo: -0.65,
  peggiore: -0.9, rotto: -0.7, colpa: -0.7, ingiusto: -0.75,
  stanco: -0.45, stressato: -0.65, preoccupato: -0.55, ritardo: -0.45, impossibile: -0.7,
  // JA
  最悪: -0.9, イライラ: -0.8, 不安: -0.6, 問題: -0.5, 遅れ: -0.45, 無理: -0.7,
  疲れ: -0.45, 困っ: -0.65, 不満: -0.75, 厳しい: -0.55, 忙しい: -0.35,
  // ZH
  讨厌: -0.9, 生气: -0.85, 沮丧: -0.8, 糟糕: -0.85, 问题: -0.5, 延迟: -0.45,
  不可能: -0.7, 累: -0.45, 担心: -0.55, 烦: -0.75, 忙: -0.3,
  // KO
  싫어: -0.85, 화가: -0.85, 답답: -0.75, 최악: -0.9, 문제: -0.5, 지연: -0.45,
  피곤: -0.45, 걱정: -0.55, 힘들: -0.6, 바빠: -0.35,
  // AR
  أكره: -0.9, غاضب: -0.85, محبط: -0.8, سيئ: -0.65, مشكلة: -0.5, تأخير: -0.45,
  مستحيل: -0.7, متعب: -0.45, قلق: -0.55, صعب: -0.45, توتر: -0.65,
};

export const INTENSIFIERS = new Set([
  'very', 'really', 'extremely', 'super', 'incredibly', 'totally', 'completely',
  'absolutely', 'so', 'deeply', 'seriously', 'honestly', 'truly', 'genuinely',
  'muy', 'realmente', 'extremadamente', 'totalmente', 'completamente',
  'très', 'vraiment', 'extrêmement', 'totalement', 'complètement',
  'sehr', 'wirklich', 'extrem', 'total', 'völlig', 'absolut',
  'muito', 'extremamente', 'completamente',
  'molto', 'davvero', 'estremamente', 'totalmente', 'completamente',
  'とても', '本当に', '非常に', '完全に',
  '很', '非常', '特别', '真的', '完全',
  '매우', '정말', '너무', '완전히',
  'جدا', 'حقا', 'للغاية', 'تماما',
]);

export const NEGATION_TOKENS = new Set([
  'not', 'no', 'never', "don't", 'dont', "didn't", 'didnt', "isn't", 'isnt',
  "aren't", 'arent', "won't", 'wont', "can't", 'cant', "couldn't", 'couldnt',
  "wouldn't", 'wouldnt', 'neither', 'hardly', 'barely',
  'nunca', 'jamás', 'tampoco', 'pas', 'jamais', 'nicht', 'nie', 'kein', 'não', 'non', 'mai',
  'ない', 'ません', '不', '没', '不是', '아니', '안', 'لا', 'ليس', 'لم', 'لن',
]);

export const HEDGING_PHRASES = [
  'kind of', 'sort of', 'i guess', 'i suppose', 'a bit', 'a little',
  'could be', 'might be', 'not sure', 'if that makes sense', 'i think maybe',
  'hard to say', 'more or less', 'at some point', 'when i get a chance',
  'no estoy seguro', 'tal vez', 'un poco', 'supongo que', 'más o menos',
  'je ne suis pas sûr', 'peut-être', 'un peu', 'plus ou moins', 'on verra',
  'nicht sicher', 'vielleicht', 'ein bisschen', 'keine ahnung', 'mal sehen',
  'não tenho certeza', 'talvez', 'um pouco', 'mais ou menos',
  'non sono sicuro', 'un po', 'più o meno', 'vedremo',
  'かもしれない', 'たぶん', 'ちょっと', 'よくわからない',
  '不确定', '也许', '有点', '差不多', '再看看',
  '잘 모르', '아마', '조금', '글쎄',
  'لست متأكدا', 'ربما', 'قليلا', 'نوعا ما',
];

export const HEDGING_TOKENS = new Set([
  'maybe', 'perhaps', 'possibly', 'probably', 'kinda', 'sorta', 'guess',
  'suppose', 'might', 'apparently', 'somewhat', 'potentially', 'roughly',
  'basically', 'actually', 'honestly', 'technically', 'seemingly', 'ish',
  'quizás', 'quizá', 'probablemente', 'supongo',
  'peut-être', 'probablement', 'apparemment',
  'vielleicht', 'wahrscheinlich', 'vermutlich', 'eigentlich',
  'talvez', 'provavelmente', 'acho',
  'forse', 'probabilmente', 'magari', 'praticamente',
  'たぶん', 'おそらく', '少し',
  '也许', '可能', '大概', '有点',
  '아마', '어쩌면', '좀',
  'ربما', 'تقريبا', 'لعل',
]);

export const IMPERATIVE_STARTERS = new Set([
  'send', 'give', 'tell', 'show', 'confirm', 'fix', 'check', 'stop', 'let',
  'make', 'do', 'ensure', 'clarify', 'update', 'call', 'join', 'review',
  'decide', 'pick', 'choose', 'answer', 'explain', 'focus', 'need', 'want',
  'envía', 'confirma', 'arregla', 'revisa', 'elige', 'explica', 'dime',
  'envoie', 'confirme', 'vérifie', 'explique', 'choisis', 'dis',
  'sende', 'bestätige', 'prüfe', 'erkläre', 'wähle', 'sag',
  'envie', 'verifique', 'escolha',
  'invia', 'conferma', 'controlla', 'spiega', 'scegli', 'dimmi',
  '送って', '確認して', '教えて', '直して',
  '请确认', '告诉我', '检查一下', '解释一下',
  '확인해', '알려줘', '보내줘',
  'أرسل', 'أكد', 'وضح', 'اشرح', 'توقف',
]);

export const AROUSAL_INTENSITY_WORDS = new Set([
  'urgent', 'asap', 'immediately', 'now', 'critical', 'emergency', 'serious',
  'seriously', 'unacceptable', 'furious', 'excited', 'amazing', 'incredible',
  'insane', 'crazy', 'shocked', 'must', 'need', 'deadline', 'tonight', 'today',
  'always', 'never', 'everything', 'nothing', 'why', 'what', 'impossible',
  'urgente', 'inmediatamente', 'ahora', 'inaceptable', 'crítico', 'imposible', 'porqué',
  'immédiatement', 'maintenant', 'inacceptable', 'critique', 'pourquoi',
  'dringend', 'sofort', 'jetzt', 'inakzeptabel', 'kritisch', 'warum', 'unmöglich',
  'imediatamente', 'agora', 'inaceitável',
  'urgente', 'subito', 'adesso', 'inaccettabile', 'critico', 'perché', 'impossibile',
  '至急', '今すぐ', '緊急', 'なぜ', '絶対', '無理',
  '紧急', '立刻', '马上', '为什么', '绝对', '不可接受',
  '긴급', '당장', '지금', '왜', '절대',
  'عاجل', 'فورا', 'الآن', 'لماذا', 'مستحيل', 'غير مقبول',
]);

export const OPENNESS_MARKERS = [
  'i feel', 'honestly', 'to be honest', 'between us', 'personally', 'i realized',
  'i appreciate', 'grateful', 'vulnerable', 'my concern', 'i was worried',
  'i care', 'thanks for', 'means a lot', 'opened up', 'in my head',
  'truthfully', 'admittedly', 'i struggled', 'i trust',
  'me siento', 'honestamente', 'para ser honesto', 'agradezco', 'me preocupa',
  'je me sens', 'honnêtement', 'pour être honnête', 'je réalise', 'merci pour',
  'ich fühle', 'ehrlich gesagt', 'ich schätze', 'meine sorge', 'danke für',
  'eu sinto', 'honestamente', 'agradeço', 'minha preocupação',
  'mi sento', 'onestamente', 'apprezzo', 'la mia preoccupazione', 'grazie per',
  '正直', '感じて', '感謝して', '心配して',
  '老实说', '我觉得', '感谢', '我担心', '坦白说',
  '솔직히', '느껴', '감사', '걱정',
  'بصراحة', 'أشعر', 'أقدر', 'قلقي', 'شكرا على',
];

/** Multi-word expressions whose words must not be scored for polarity ("kind of" ≠ kind). */
export const NEUTRALIZING_BIGRAMS = new Set([
  'kind of', 'sort of', 'kinda of', 'pretty much', 'super quick',
]);

/** All-caps tokens that are ordinary acronyms rather than shouting. */
export const SHOUT_EXEMPT_ACRONYMS = new Set([
  'OK', 'API', 'QA', 'PR', 'PM', 'AM', 'CEO', 'CTO', 'CFO', 'US', 'UK', 'EU', 'ETA', 'FYI', 'TBD',
  'ID', 'IT', 'HR', 'UI', 'UX', 'SQL', 'URL', 'PDF', 'CSV', 'JSON', 'HTTP', 'AI', 'ML', 'OKR', 'KPI',
  'EOD', 'EOW', 'ASAP', 'LOL', 'TV', 'DM', 'OOO', 'NDA', 'SLA', 'MVP', 'QA', 'CI', 'CD',
]);

export const POSITIVE_EMOJI_PATTERN = /[\u{1F600}-\u{1F60F}\u{1F642}\u{1F970}\u{2764}\u{1F499}\u{1F44D}\u{1F389}\u{1F525}\u{2728}\u{1F60A}\u{1F604}\u{1F60D}]/gu;
export const NEGATIVE_EMOJI_PATTERN = /[\u{1F61E}-\u{1F62D}\u{1F620}-\u{1F621}\u{1F494}\u{1F612}\u{1F644}\u{1F624}\u{1F614}\u{1F615}]/gu;

export const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been',
  'to', 'of', 'in', 'on', 'at', 'for', 'with', 'by', 'from', 'as', 'it', 'this',
  'that', 'i', 'you', 'we', 'they', 'he', 'she', 'my', 'your', 'our', 'their',
  'me', 'him', 'her', 'us', 'them', 'do', 'does', 'did', 'have', 'has', 'had',
  'will', 'would', 'can', 'could', 'just', 'so', 'if', 'not', 'no', 'yes',
  'el', 'la', 'los', 'las', 'de', 'y', 'en', 'que', 'un', 'una', 'es', 'por',
  'le', 'les', 'et', 'de', 'du', 'un', 'une', 'est', 'dans', 'pour', 'que',
  'der', 'die', 'das', 'und', 'in', 'zu', 'den', 'von', 'mit', 'ist', 'ein',
  'o', 'a', 'os', 'as', 'e', 'de', 'em', 'um', 'uma', 'que', 'para',
  'il', 'lo', 'la', 'i', 'gli', 'le', 'e', 'di', 'che', 'per', 'con', 'in',
  'の', 'は', 'が', 'を', 'に', 'で', 'と',
  '的', '了', '是', '在', '和', '有',
  '의', '가', '을', '를', '은', '는', '에',
  'في', 'من', 'على', 'و', 'أن', 'ما',
]);
