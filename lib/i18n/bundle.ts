import type { EngineLocale } from '@/lib/behavior-engine/engine-locale';
import type { LocalizedScenarioContent } from '@/lib/behavior-engine/datasets-localized';
import type { EMOTION_NAME_I18N, GroupStrings } from '@/lib/behavior-engine/i18n-group';
import type { UIStrings } from '@/lib/behavior-engine/i18n';
import type { IMPORT_EXTRA_I18N } from '@/lib/behavior-engine/i18n-import-extra';
import type { LANDING_I18N } from '@/lib/behavior-engine/i18n-landing';
import type { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import type { SiteStrings } from '@/lib/behavior-engine/i18n-site';
import type { TourStrings } from '@/lib/behavior-engine/i18n-tour';
import type { TRUST_I18N } from '@/lib/behavior-engine/i18n-trust';
import type { FullLocalePack } from '@/lib/behavior-engine/i18n-ui-full';

/**
 * All text for one language, as shipped to the browser. Generated per language by
 * `npm run locales:build` from the translation sources in lib/behavior-engine/i18n-*.ts.
 * Only type imports here: importing this file never pulls translations into a bundle.
 */
export interface LocaleBundle {
  ui: UIStrings;
  full: FullLocalePack;
  sandbox: (typeof SANDBOX_I18N)['en'];
  landing: (typeof LANDING_I18N)['en'];
  trust: (typeof TRUST_I18N)['en'];
  importExtra: (typeof IMPORT_EXTRA_I18N)['en'];
  group: GroupStrings;
  emotion: (typeof EMOTION_NAME_I18N)['en'];
  site: SiteStrings;
  tour: TourStrings;
  engine: EngineLocale;
  /** translated sample conversations (null for English, the originals) */
  presets: Record<string, LocalizedScenarioContent> | null;
}
