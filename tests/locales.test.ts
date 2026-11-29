import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { expectedFiles } from '../scripts/build-locales';
import { runBehaviorEngine } from '@/lib/behavior-engine/engine';
import { getEngineLocale, registerEngineLocale } from '@/lib/behavior-engine/engine-locale';
import { buildEngineLocale } from '@/lib/behavior-engine/engine-locale-source';
import { PRESET_SCENARIOS } from '@/lib/behavior-engine/datasets';
import { DEFAULT_HYPERPARAMETERS } from '@/lib/behavior-engine/validation';

const ROOT = path.resolve(__dirname, '..');

describe('per-language bundles', () => {
  it('generated bundles match the translation sources (run npm run locales:build)', () => {
    for (const [name, content] of Object.entries(expectedFiles())) {
      expect(fs.readFileSync(path.join(ROOT, 'lib/i18n/generated', name), 'utf8'), name).toBe(content);
    }
  });

  it('browser code never imports a whole translation source', () => {
    // Only the language-free helpers may be imported at runtime; everything else comes from the bundle.
    const allowed = new Set(['i18n-core']);
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx?$/.test(e.name)) {
          const src = fs.readFileSync(p, 'utf8');
          if (!src.startsWith("'use client'")) continue;
          for (const m of src.matchAll(/^import (?!type )[^;]*from '@\/lib\/behavior-engine\/(i18n[a-z-]*|datasets-localized|engine-locale-source|engine-locales-all)'/gm)) {
            if (!allowed.has(m[1])) offenders.push(`${path.relative(ROOT, p)} → ${m[1]}`);
          }
        }
      }
    };
    walk(path.join(ROOT, 'components'));
    expect(offenders).toEqual([]);
  });

  it('the engine words its output from the registered language and falls back to English', () => {
    const msgs = PRESET_SCENARIOS[0].messages;
    const run = (language: 'ja' | 'en') =>
      runBehaviorEngine(msgs, PRESET_SCENARIOS[0].context, { ...DEFAULT_HYPERPARAMETERS, goal: 'de_escalate', language });
    const ja = run('ja');
    expect(ja.recommendation?.plainOneLiner).toContain(getEngineLocale('ja').plain.connector);
    // English wording is built in even if nothing else is registered.
    expect(getEngineLocale('en').labels.archetypes.receptive_warm.label).toBe(buildEngineLocale('en').labels.archetypes.receptive_warm.label);
    registerEngineLocale('ja', buildEngineLocale('ja'));
  });
});
