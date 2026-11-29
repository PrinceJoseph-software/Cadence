import type { LanguageCode } from './types';

/**
 * State-dependent wording for the response rules in languages other than English. The base
 * translations correspond to the "tense" branch (high arousal / slow replies / cooling mood); these
 * are the alternative branches English already had, so guidance adapts to state in every language.
 */
export interface RuleVariantStrings {
  /** validate_empathize tone when arousal is not elevated */
  validateCalmTone: string;
  /** strategic_space rationale when reply latency is normal */
  spaceDefaultRationale: string;
  /** playful_reframe tone when mood is not cooling */
  playfulUpbeatTone: string;
}

export const RULE_VARIANTS: Record<Exclude<LanguageCode, 'en'>, RuleVariantStrings> = {
  es: {
    validateCalmTone: 'Receptivo, afirmativo y sin prisas, asumiendo tu parte en primera persona.',
    spaceDefaultRationale: 'Da autonomía y deja la puerta abierta sin generar culpa.',
    playfulUpbeatTone: 'Juguetón, expresivo y socialmente acogedor.',
  },
  fr: {
    validateCalmTone: 'Réceptif, valorisant et posé, en assumant votre part à la première personne.',
    spaceDefaultRationale: 'Laissez de l’autonomie tout en gardant la porte ouverte, sans culpabiliser.',
    playfulUpbeatTone: 'Ludique, expressif et chaleureusement engageant.',
  },
  de: {
    validateCalmTone: 'Aufnahmebereit, bestärkend und gelassen, mit klarer Ich-Verantwortung.',
    spaceDefaultRationale: 'Lass Freiraum und halte die Tür offen, ohne Schuldgefühle zu erzeugen.',
    playfulUpbeatTone: 'Verspielt, ausdrucksstark und einladend.',
  },
  pt: {
    validateCalmTone: 'Receptivo, afirmativo e sem pressa, assumindo sua parte em primeira pessoa.',
    spaceDefaultRationale: 'Dê autonomia e deixe a porta aberta sem gerar culpa.',
    playfulUpbeatTone: 'Brincalhão, expressivo e acolhedor.',
  },
  it: {
    validateCalmTone: 'Ricettivo, rassicurante e senza fretta, assumendoti la tua parte in prima persona.',
    spaceDefaultRationale: 'Lascia autonomia e tieni la porta aperta senza far sentire in colpa.',
    playfulUpbeatTone: 'Giocoso, espressivo e accogliente.',
  },
  ja: {
    validateCalmTone: '受容的で肯定的に、急がず、自分の責任は一人称で伝える。',
    spaceDefaultRationale: '相手の自主性を尊重し、負担を感じさせずに扉を開けておく。',
    playfulUpbeatTone: '遊び心があり、表情豊かで親しみやすいトーン。',
  },
  zh: {
    validateCalmTone: '包容、肯定、不慌不忙，用第一人称承担自己的部分。',
    spaceDefaultRationale: '给对方自主空间，同时保持开放，不让对方感到内疚。',
    playfulUpbeatTone: '俏皮、富有表现力、让人愿意互动。',
  },
  ko: {
    validateCalmTone: '수용적이고 긍정적이며 서두르지 않게, 내 책임은 1인칭으로 인정하세요.',
    spaceDefaultRationale: '상대의 자율성을 존중하면서 부담 없이 대화의 문을 열어 두세요.',
    playfulUpbeatTone: '장난스럽고 표현력 있으며 친근한 톤.',
  },
  ar: {
    validateCalmTone: 'متقبّل ومشجّع ومن دون استعجال، مع تحمّل مسؤوليتك بصيغة المتكلم.',
    spaceDefaultRationale: 'امنحهم المساحة واترك الباب مفتوحًا من دون إشعارهم بالذنب.',
    playfulUpbeatTone: 'مرح ومعبّر ومرحِّب اجتماعيًا.',
  },
};
