# Audit remediation status

Status of every finding from the independent audit (29 Nov 2026), plus issues found while fixing.
"Fixed" means changed in code and covered by a test or an executed check.

## Critical

| ID | Finding | Status |
|---|---|---|
| MATH-01 | CJK tokenisation alternated between calls (`/g` regex state) | **Fixed.** Non-global regex; idempotence + repeated-API tests. |
| VAL-01 | Flagship escalation never detected; de-escalate goal recommended clarification | **Fixed.** Recalibrated arousal, distance classifier, fitted centroids, α_short 0.5. Golden-scenario tests: escalation ends Volatile and recommends de-escalation. |
| MODEL-00 | No empirical basis for centroids/priors/weights | **Partially addressed.** Centroids and σ fitted on a 46-message hand-labelled seed corpus (89 % leave-one-out); visible "heuristic, not validated" notice; `docs/VALIDATION.md` specifies the real validation. A validated model still needs independent, consented data. |

## High

| ID | Finding | Status |
|---|---|---|
| BE-01 | Invalid timestamps → NaN everywhere | **Fixed.** Engine normalises and warns; API rejects with 400. |
| BE-02 / SEC-02 | Unvalidated API inputs | **Fixed.** Shared validation (`lib/api/request.ts`), engine-level normalisation, fuzz test. |
| SEC-01 / BE-03 | O(n²) engine, no limits/auth | **Fixed.** O(n) incremental features; body/message limits; rate limit; optional API keys; configurable CORS. |
| MATH-03 | Arousal offset and capitalisation artefact | **Fixed.** |
| MATH-04 | Cosine classification ignores magnitude | **Fixed.** Gaussian distance membership. |
| MATH-13 | Priors dominate the "learned" model | **Mitigated.** `empiricalShare` exposed in API and UI ("Learned from this chat: …"); documented. |
| BE-09 | WhatsApp date order / year-first / time-zone bugs | **Fixed.** Auto-detection + override, UTC wall-clock, parser tests. |
| PY-01 | Python regex corrupted by template literal | **Fixed.** Python package is now real files; CI runs its tests. |
| PY-03 / X-03 | Degenerate Python policy; TS↔Py divergence | **Fixed.** Constants generated from TS; parity tests on 29 conversations in 6 languages (1e-9). |
| DB-01 | Message-id collisions lost data | **Fixed.** Composite primary key. |
| UX-01 / X-11 | Contradictory summary | **Fixed.** Shared thresholds; golden test. |
| X-10 | Overstated marketing claims | **Fixed.** Copy corrected in all languages. |

## Medium / low (selected)

| ID | Status |
|---|---|
| MATH-02 lexicon collisions | "kind of", "tarde", dead `_it` keys fixed; full per-language lexicon gating not implemented (documented). |
| MATH-05 LSM, MATH-06 hedging, MATH-07 terse rule, MATH-09 latency, MATH-14 unattributed transitions, MATH-17 confidence display, MATH-18 attribution, MATH-19 reported terms, MATH-20 what-if adjustments | **Fixed.** |
| MATH-11 provisional baseline | **Fixed** (flag + UI wording). MATH-12 per-turn drift: documented/relabelled. MATH-15: labelled empirical-only. |
| BE-04 contracts | OpenAPI spec, unified errors. BE-05 explicit `strategy` tag; BE-06 group-chat participant selection; BE-07 context warning; BE-08 real health check; BE-10 JSON dates; BE-11 dead code removed. |
| UX-02…UX-09 | Fixed (preference strength, axe-clean in all tabs/modes/languages tested, RTL/lang, preset re-localisation, touch tooltips, mobile settings, typography). |
| SEC-03…SEC-08 | Fixed (CORS, security headers, Next 16 / 0 audit findings, error hygiene, npm lockfile, privacy notes). |
| DB-02…DB-07 | Fixed (participant names, schema alignment, sliding window, DB-backed analysis, erasure endpoint). |
| Infra | Dockerfile, CI workflow (typecheck, lint, tests, Python parity check, build, audit, pytest). |

## Found during remediation

| Issue | Status |
|---|---|
| Words such as "constructor"/"toString" produced NaN valence (prototype lookup) | Fixed + test. |
| Tuning/Outcomes tabs crashed under Next 16/Turbopack (`d3-transition` side effect pruned) | Fixed. |
| ~1,100 UI strings silently fell back to English in 9 languages | Translated; completeness test. |
| Landing "live" preview showed hard-coded numbers | Now computed by the engine. |
| API playground: cURL broke on apostrophes; Python snippet corrupted text; "local Python" mode used the wrong contract | Fixed; snippets executed against both servers. |
| Graph states not keyboard-accessible; Advanced-mode axe violations | Fixed. |
| Import dialog: no Escape/focus handling, unlabelled fields, no size limit | Fixed. |
| API-key "same-origin" exemption was forgeable; rate limiter trusted spoofable XFF entry | Fixed + tests. |
| Import supported only WhatsApp and one JSON shape | 15 importers with auto-detection, the open Cadence Conversation Format (JSON Schema) and `.cadence.json` export; tests for every format. |
| Group chats were reduced to one other person | Group view (per-person cards, linguistic coordination, Gini/turn entropy, tension timeline with turning points) and `/api/v1/group`. |
| Hero text and the first workbench view rendered at opacity 0 until hydration (late LCP) | CSS entrance animation; no entrance fade on the first view; landing preview lazy-loaded. |
| Workbench had no `<h1>`, toolbar outside landmarks, empty table header | Fixed; axe reports 0 violations. |
| Every page shipped all 10 languages (~200 kB gzipped of translations) and an animation library | Per-language bundles, engine wording registry, lazy views, CSS animations; first-load JS ~500 → ~150/260 kB. |

## Known limitations

- The model is a heuristic seed calibration, not a validated instrument (see `VALIDATION.md`).
- CSP allows `'unsafe-inline'` scripts/styles (required by Next.js without nonces).
- The rate limiter is per instance; use an edge limiter for multi-instance deployments.
- Non-English sentiment lexicons are much smaller than English, and the learned emotion model is English only.
- Mobile Lighthouse performance is 92–93 (desktop 99–100). Translations are split per language; what
  remains is mostly the React/Next.js runtime and the two preloaded web fonts.
