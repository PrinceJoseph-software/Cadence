/**
 * Writes one translation bundle per language (lib/i18n/generated/<lang>.json) plus the built-in
 * English engine wording (engine-en.json), so the browser downloads only the language on screen.
 *
 *   npm run locales:build          # regenerate
 *   npm run locales:check          # fail if the generated files are out of date (CI)
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildEngineLocale } from '../lib/behavior-engine/engine-locale-source';
import { LOCALIZED_PRESET_CONTENT } from '../lib/behavior-engine/datasets-localized';
import { UI_TRANSLATIONS } from '../lib/behavior-engine/i18n';
import { LANGUAGE_OPTIONS } from '../lib/behavior-engine/i18n-core';
import { EMOTION_NAME_I18N, GROUP_I18N } from '../lib/behavior-engine/i18n-group';
import { IMPORT_EXTRA_I18N } from '../lib/behavior-engine/i18n-import-extra';
import { LANDING_I18N } from '../lib/behavior-engine/i18n-landing';
import { SANDBOX_I18N } from '../lib/behavior-engine/i18n-sandbox';
import { SITE_I18N } from '../lib/behavior-engine/i18n-site';
import { TOUR_I18N } from '../lib/behavior-engine/i18n-tour';
import { TRUST_I18N } from '../lib/behavior-engine/i18n-trust';
import { FULL_LOCALE_PACK } from '../lib/behavior-engine/i18n-ui-full';
import type { LocaleBundle } from '../lib/i18n/bundle';
import type { LanguageCode } from '../lib/behavior-engine/types';

const OUT = path.resolve(__dirname, '../lib/i18n/generated');

export function buildBundle(l: LanguageCode): LocaleBundle {
  return {
    ui: UI_TRANSLATIONS[l],
    full: FULL_LOCALE_PACK[l],
    sandbox: SANDBOX_I18N[l],
    landing: LANDING_I18N[l],
    trust: TRUST_I18N[l],
    importExtra: IMPORT_EXTRA_I18N[l],
    group: GROUP_I18N[l],
    emotion: EMOTION_NAME_I18N[l],
    site: SITE_I18N[l],
    tour: TOUR_I18N[l],
    engine: buildEngineLocale(l),
    presets: l === 'en' ? null : LOCALIZED_PRESET_CONTENT[l],
  };
}

function serialise(value: unknown): string {
  const json = JSON.stringify(value);
  // Functions or undefined would be silently dropped: refuse instead.
  if (JSON.stringify(JSON.parse(json)) !== json) throw new Error('bundle is not plain JSON');
  return json + '\n';
}

export function expectedFiles(): Record<string, string> {
  const files: Record<string, string> = { 'engine-en.json': serialise(buildEngineLocale('en')) };
  for (const { code } of LANGUAGE_OPTIONS) files[`${code}.json`] = serialise(buildBundle(code));
  return files;
}

if (require.main === module) {
  const check = process.argv.includes('--check');
  const files = expectedFiles();
  const stale: string[] = [];
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(OUT, name);
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (current === content) continue;
    if (check) stale.push(name);
    else {
      fs.mkdirSync(OUT, { recursive: true });
      fs.writeFileSync(file, content);
    }
  }
  if (check && stale.length) {
    console.error(`Out of date: ${stale.join(', ')}. Run npm run locales:build.`);
    process.exit(1);
  }
  const sizes = Object.entries(files).map(([n, c]) => `${n} ${(c.length / 1024).toFixed(0)} kB`);
  console.log(check ? 'Locale bundles are up to date.' : `Wrote ${sizes.join(', ')}`);
}
