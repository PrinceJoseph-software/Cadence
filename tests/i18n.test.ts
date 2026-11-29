import { describe, expect, it } from 'vitest';
import { UI_TRANSLATIONS } from '@/lib/behavior-engine/i18n';
import { FULL_LOCALE_PACK } from '@/lib/behavior-engine/i18n-ui-full';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import { LANDING_I18N } from '@/lib/behavior-engine/i18n-landing';
import { TRUST_I18N } from '@/lib/behavior-engine/i18n-trust';
import { IMPORT_EXTRA_I18N } from '@/lib/behavior-engine/i18n-import-extra';
import { EMOTION_NAME_I18N, GROUP_I18N } from '@/lib/behavior-engine/i18n-group';
import { SITE_I18N } from '@/lib/behavior-engine/i18n-site';
import { TOUR_I18N } from '@/lib/behavior-engine/i18n-tour';

function leaves(o: unknown, p = ''): Array<[string, string]> {
  if (typeof o === 'string') return [[p, o]];
  if (Array.isArray(o)) return o.flatMap((v, i) => leaves(v, `${p}.${i}`));
  if (o && typeof o === 'object') return Object.entries(o).flatMap(([k, v]) => leaves(v, p ? `${p}.${k}` : k));
  return [];
}

// Strings that are legitimately identical to English in some languages.
const SAME_AS_ENGLISH_OK = new Set(['REST API', 'Simulation active']);

const PACKS: Record<string, Record<string, unknown>> = {
  UI: UI_TRANSLATIONS,
  FULL: FULL_LOCALE_PACK,
  SANDBOX: SANDBOX_I18N,
  LANDING: LANDING_I18N,
  TRUST: TRUST_I18N,
  IMPORT: IMPORT_EXTRA_I18N,
  GROUP: GROUP_I18N,
  EMOTION: EMOTION_NAME_I18N,
  SITE: SITE_I18N,
  TOUR: TOUR_I18N,
};

describe('i18n completeness', () => {
  for (const [name, pack] of Object.entries(PACKS)) {
    it(`${name}: every language has every key and no English fallbacks`, () => {
      const en = new Map(leaves(pack.en));
      for (const lang of Object.keys(pack)) {
        if (lang === 'en') continue;
        const l = new Map(leaves(pack[lang]));
        const missing = [...en.keys()].filter((k) => !l.has(k));
        const untranslated = [...en.entries()]
          .filter(([k, v]) => l.get(k) === v && /[a-z]{4,}\s+[a-z]{3,}/i.test(v) && !SAME_AS_ENGLISH_OK.has(v))
          .map(([k]) => k);
        expect({ lang, missing, untranslated }).toEqual({ lang, missing: [], untranslated: [] });
      }
    });
  }
});
