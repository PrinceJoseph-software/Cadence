import type { LanguageCode } from './types';

/**
 * Honesty-related UI strings: the "heuristic, not validated" notice, qualitative preference
 * strength (replacing the old softmax "policy match %") and how much of the model is learned from
 * the current conversation versus built-in assumptions.
 */
export interface TrustStrings {
  heuristicNotice: string;
  preferenceStrong: string;
  preferenceModerate: string;
  preferenceWeak: string;
  preferenceHint: string;
  evidenceLabel: string;
  /** {pct} = share of the model learned from this conversation */
  evidenceValue: string;
  evidenceMostlyPrior: string;
  baselineLearning: string;
  displaySettings: string;
}

export const TRUST_I18N: Record<LanguageCode, TrustStrings> = {
  en: {
    heuristicNotice:
      'Cadence reads word choice, punctuation and reply timing with hand-tuned heuristics. It is a conversation aid, not a validated psychological assessment — use your own judgement.',
    preferenceStrong: 'Clear favourite',
    preferenceModerate: 'Leaning',
    preferenceWeak: 'Close call',
    preferenceHint: 'How far ahead this move scores compared with the next-best option.',
    evidenceLabel: 'Learned from this chat',
    evidenceValue: '{pct}% of the model',
    evidenceMostlyPrior: 'Mostly built-in assumptions so far',
    baselineLearning: 'Still learning their usual tone',
    displaySettings: 'Display settings',
  },
  es: {
    heuristicNotice:
      'Cadence interpreta palabras, puntuación y tiempos de respuesta con heurísticas ajustadas a mano. Es una ayuda para conversar, no una evaluación psicológica validada: usa tu propio criterio.',
    preferenceStrong: 'Favorita clara',
    preferenceModerate: 'Inclinación',
    preferenceWeak: 'Muy reñido',
    preferenceHint: 'Cuánto supera esta jugada a la siguiente mejor opción.',
    evidenceLabel: 'Aprendido de este chat',
    evidenceValue: '{pct}% del modelo',
    evidenceMostlyPrior: 'Por ahora, sobre todo supuestos predefinidos',
    baselineLearning: 'Aún aprendiendo su tono habitual',
    displaySettings: 'Ajustes de vista',
  },
  fr: {
    heuristicNotice:
      "Cadence interprète le choix des mots, la ponctuation et les délais de réponse avec des heuristiques réglées à la main. C'est une aide à la conversation, pas une évaluation psychologique validée : fiez-vous à votre jugement.",
    preferenceStrong: 'Nettement en tête',
    preferenceModerate: 'Légère préférence',
    preferenceWeak: 'Très serré',
    preferenceHint: "L'avance de cette option sur la suivante.",
    evidenceLabel: 'Appris de cette conversation',
    evidenceValue: '{pct} % du modèle',
    evidenceMostlyPrior: 'Surtout des hypothèses intégrées pour le moment',
    baselineLearning: 'Apprentissage de leur ton habituel en cours',
    displaySettings: 'Réglages d’affichage',
  },
  de: {
    heuristicNotice:
      'Cadence wertet Wortwahl, Satzzeichen und Antwortzeiten mit handabgestimmten Heuristiken aus. Es ist eine Gesprächshilfe, keine validierte psychologische Bewertung – verlass dich auf dein eigenes Urteil.',
    preferenceStrong: 'Klarer Favorit',
    preferenceModerate: 'Tendenz',
    preferenceWeak: 'Knappe Entscheidung',
    preferenceHint: 'Wie weit diese Option vor der nächstbesten liegt.',
    evidenceLabel: 'Aus diesem Chat gelernt',
    evidenceValue: '{pct} % des Modells',
    evidenceMostlyPrior: 'Bisher überwiegend eingebaute Annahmen',
    baselineLearning: 'Lernt noch ihren üblichen Ton',
    displaySettings: 'Anzeigeeinstellungen',
  },
  pt: {
    heuristicNotice:
      'O Cadence interpreta palavras, pontuação e tempos de resposta com heurísticas ajustadas manualmente. É uma ajuda para conversas, não uma avaliação psicológica validada — use seu próprio julgamento.',
    preferenceStrong: 'Favorita clara',
    preferenceModerate: 'Tendência',
    preferenceWeak: 'Muito equilibrado',
    preferenceHint: 'Quanto esta opção supera a próxima melhor.',
    evidenceLabel: 'Aprendido nesta conversa',
    evidenceValue: '{pct}% do modelo',
    evidenceMostlyPrior: 'Por enquanto, sobretudo suposições predefinidas',
    baselineLearning: 'Ainda aprendendo o tom habitual',
    displaySettings: 'Configurações de exibição',
  },
  it: {
    heuristicNotice:
      'Cadence interpreta parole, punteggiatura e tempi di risposta con euristiche tarate a mano. È un aiuto alla conversazione, non una valutazione psicologica validata: usa il tuo giudizio.',
    preferenceStrong: 'Favorita netta',
    preferenceModerate: 'Leggera preferenza',
    preferenceWeak: 'Molto in bilico',
    preferenceHint: "Quanto questa mossa supera l'opzione successiva.",
    evidenceLabel: 'Appreso da questa chat',
    evidenceValue: '{pct}% del modello',
    evidenceMostlyPrior: 'Per ora soprattutto ipotesi predefinite',
    baselineLearning: 'Sta ancora imparando il loro tono abituale',
    displaySettings: 'Impostazioni di visualizzazione',
  },
  ja: {
    heuristicNotice:
      'Cadence は言葉遣い・句読点・返信までの時間を手動調整したヒューリスティックで読み取ります。会話の補助であり、検証済みの心理評価ではありません。最終判断はご自身で行ってください。',
    preferenceStrong: '明確に優勢',
    preferenceModerate: 'やや優勢',
    preferenceWeak: '僅差',
    preferenceHint: '次点の選択肢と比べてどれだけ高く評価されているか。',
    evidenceLabel: 'この会話から学習',
    evidenceValue: 'モデルの {pct}%',
    evidenceMostlyPrior: '現時点では主に組み込みの前提に基づく',
    baselineLearning: '普段のトーンをまだ学習中',
    displaySettings: '表示設定',
  },
  zh: {
    heuristicNotice:
      'Cadence 通过人工调校的启发式规则解读措辞、标点和回复时间。它是沟通辅助工具，而非经过验证的心理评估——请结合你自己的判断。',
    preferenceStrong: '明显领先',
    preferenceModerate: '略占优势',
    preferenceWeak: '难分高下',
    preferenceHint: '该策略相对次优选项的领先程度。',
    evidenceLabel: '从本次对话中学习',
    evidenceValue: '占模型的 {pct}%',
    evidenceMostlyPrior: '目前主要基于内置假设',
    baselineLearning: '仍在了解对方的常态语气',
    displaySettings: '显示设置',
  },
  ko: {
    heuristicNotice:
      'Cadence는 수작업으로 조정한 휴리스틱으로 단어 선택, 문장부호, 답장 시간을 해석합니다. 대화 보조 도구일 뿐 검증된 심리 평가가 아니므로 스스로 판단하세요.',
    preferenceStrong: '확실한 우위',
    preferenceModerate: '약간 우세',
    preferenceWeak: '박빙',
    preferenceHint: '다음으로 좋은 선택지보다 얼마나 앞서는지 나타냅니다.',
    evidenceLabel: '이 대화에서 학습',
    evidenceValue: '모델의 {pct}%',
    evidenceMostlyPrior: '아직은 주로 내장된 가정에 기반',
    baselineLearning: '아직 평소 말투를 학습 중',
    displaySettings: '보기 설정',
  },
  ar: {
    heuristicNotice:
      'يقرأ Cadence اختيار الكلمات وعلامات الترقيم وتوقيت الردود باستخدام قواعد تقديرية مضبوطة يدويًا. إنه أداة مساعدة للمحادثة وليس تقييمًا نفسيًا معتمدًا، فاعتمد على حكمك الخاص.',
    preferenceStrong: 'الخيار الأوضح',
    preferenceModerate: 'أرجحية طفيفة',
    preferenceWeak: 'متقارب جدًا',
    preferenceHint: 'مدى تفوّق هذه الخطوة على الخيار التالي.',
    evidenceLabel: 'مُتعلَّم من هذه المحادثة',
    evidenceValue: '{pct}% من النموذج',
    evidenceMostlyPrior: 'يعتمد حاليًا في الغالب على افتراضات مدمجة',
    baselineLearning: 'ما زال يتعلّم نبرتهم المعتادة',
    displaySettings: 'إعدادات العرض',
  },
};

/** Margin thresholds (utility units) between the best and the second-best action. */
export function preferenceStrength(margin: number): 'strong' | 'moderate' | 'weak' {
  if (margin >= 0.1) return 'strong';
  if (margin >= 0.04) return 'moderate';
  return 'weak';
}

export function formatEvidence(s: TrustStrings, share: number): string {
  const pct = Math.round(share * 100);
  return pct < 10 ? s.evidenceMostlyPrior : s.evidenceValue.replace('{pct}', String(pct));
}
