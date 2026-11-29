import { UI_TRANSLATIONS } from './i18n';
import { LOCALIZED_RULES, PLAIN_I18N } from './i18n-engine-data';
import { RULE_VARIANTS } from './i18n-rule-variants';
import type { EngineLocale } from './engine-locale';
import type { LanguageCode } from './types';

/** Builds a language's engine wording from the translation sources (server and build scripts only). */
export function buildEngineLocale(language: LanguageCode): EngineLocale {
  const ui = UI_TRANSLATIONS[language];
  return {
    labels: { archetypes: ui.archetypes, actions: ui.actions, goals: ui.goals },
    rules: language === 'en' ? null : LOCALIZED_RULES[language],
    variants: language === 'en' ? null : RULE_VARIANTS[language],
    plain: PLAIN_I18N[language],
  };
}
