# Contributing to Cadence

Thanks for taking the time to look. Cadence started as one question: how far can you push a machine
to understand the rhythm of a conversation, and still have it show its working? Every contribution
that makes it more accurate, more honest or more useful to people is welcome, whether that is a
bug report, a translation, a new chat-export importer or a better formula.

## Ground rules

1. **Show your working.** Cadence's promise is that every number can be inspected. New signals,
   weights or formulas need a short explanation in [docs/MATH_SPEC.md](docs/MATH_SPEC.md) and, where
   they claim to improve accuracy, a before/after from the validation harness.
2. **Measure, don't claim.** Accuracy changes are judged on held-out data
   (`scripts/validation/evaluate.ts --split test --esconv holdout`), never on the data used to tune them.
   Report results that got worse as well as results that got better.
3. **Privacy first.** The workbench must keep running entirely in the browser. Do not add analytics,
   trackers, third-party scripts or anything that sends conversation text off the device.
4. **Commercially safe data only.** Shipped parameters must come from data whose licence allows
   commercial use (for example GoEmotions, Apache-2.0). Non-commercial datasets such as ESConv may be
   used for evaluation only, and no dataset is committed to the repository.
5. **Every language, every time.** UI text lives in `lib/behavior-engine/i18n*.ts`. A test fails if a
   string is missing or left in English in any of the 10 languages. After changing any text, run
   `npm run locales:build` to regenerate the per-language bundles the browser loads (CI checks them).
   Components read text from `useLanguage().bundle`, never by importing a translation file.
6. **Be kind.** This project follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting set up

Requires Node.js 20+ (CI uses 22) and, for the Python port, Python 3.11+.

```bash
git clone https://github.com/PrinceJoseph-software/Cadence.git
cd Cadence
npm ci
npm run dev                 # http://localhost:3000
```

Before opening a pull request, run the same checks as CI:

```bash
npm run typecheck && npm run lint && npm test
npm run python:check        # Python constants and parity fixtures are up to date
npm run locales:check       # per-language bundles are up to date
npm run build
cd python/behavior-engine && pip install -e ".[dev]" && pytest
```

## Where things live

| You want to… | Look in |
|---|---|
| Change how messages are scored | `lib/behavior-engine/extractors.ts`, `emotion.ts`, `engine.ts`, `signals.ts` |
| Add a chat-app importer | `lib/behavior-engine/importers/formats.ts` (add a fixture to `tests/importers.test.ts`) |
| Change group analysis | `lib/behavior-engine/group.ts`, `components/behavior-engine/GroupView.tsx` |
| Fix or add a translation | `lib/behavior-engine/i18n*.ts` |
| Change the API | `app/api/v1/*`, `lib/api/*`, and update `docs/openapi.yaml` |
| Change the Python port | Edit the TypeScript source, then `npm run python:build` (the port is generated from it) |
| Retrain the emotion model | `scripts/build-emotion-model.ts` after `scripts/validation/fetch-datasets.sh` |

## Adding a chat-export importer

1. Add an `Importer` to `lib/behavior-engine/importers/formats.ts` with `detect()` (return a confidence
   between 0 and 1, and keep it specific so other formats are not misdetected) and `parse()`.
2. Add a small, **fictional** fixture and tests to `tests/importers.test.ts`. Never commit real chats.
3. Add the app's export steps to [docs/CONVERSATION_FORMAT.md](docs/CONVERSATION_FORMAT.md) and the README table.

## Pull requests

- Keep each pull request focused on one change, and describe what changed and how you checked it.
- Add or update tests for behaviour you change.
- UI changes: include a screenshot, check both Simple and Advanced views, and check one right-to-left
  language (Arabic).
- By contributing, you agree that your contribution is licensed under the
  [Apache-2.0 licence](LICENSE).

## Questions, ideas and bugs

Questions and ideas go in [Discussions](https://github.com/PrinceJoseph-software/Cadence/discussions);
bugs go in Issues, using the templates. For security problems, please do **not** open a public issue; follow
[SECURITY.md](SECURITY.md) instead.

Thank you for helping push it further.
