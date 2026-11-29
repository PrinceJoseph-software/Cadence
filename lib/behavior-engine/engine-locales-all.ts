/**
 * Registers the engine's wording for every language. Imported by the API, scripts and tests, which
 * may analyse in any language; never by browser code (which loads one language at a time).
 */
import { registerEngineLocale } from './engine-locale';
import { buildEngineLocale } from './engine-locale-source';
import { LANGUAGE_OPTIONS } from './i18n-core';

for (const { code } of LANGUAGE_OPTIONS) registerEngineLocale(code, buildEngineLocale(code));
