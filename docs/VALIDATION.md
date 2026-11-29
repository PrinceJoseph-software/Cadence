# Validation status

## What has been done

- **Seed calibration.** 46 messages in 14 conversations (11 hand-written in English, Spanish and
  German, plus the 3 shipped presets) were labelled with the archetype a careful reader would assign
  to the other person at that message (`lib/behavior-engine/calibration-corpus.ts`). Centroids are the
  class means of the message observations; the soft-assignment width σ was chosen by leave-one-out
  log-likelihood (`npm run calibrate`).
- **Leave-one-out accuracy on message observations: 89 %** (46 messages). In-sample accuracy of the
  smoothed state against the same message-level labels is lower by design (smoothing lags).
- **Golden-scenario regression tests** (`tests/engine.test.ts`): the escalation preset ends Volatile
  and recommends de-escalation, the repair preset ends Receptive, the slow fade ends Guarded or
  Withdrawn, and ≥ 80 % of labelled seed messages are classified correctly.

## What this does *not* establish

- The labels were written by the same people who designed the features; the corpus is tiny,
  synthetic and mostly English. These numbers show internal consistency, not real-world validity.
- Lexicon scores, formula weights, prior pseudo-counts, reward vectors and policy adjustments are
  still expert judgement. Nothing shows that following a recommendation improves outcomes.

## What a real validation needs

1. A consented, de-identified corpus of real conversations (≥ 100 conversations, several hundred
   labelled messages per language you claim to support), labelled independently by ≥ 2 annotators
   with an agreement statistic (Cohen's κ).
2. A held-out test split; report per-archetype precision/recall, macro-F1 and calibration
   (reliability diagram / Brier score) of the archetype confidence.
3. For the policy: outcome labels (did the next turns move toward the goal?) to compare the ranked
   strategies against simple baselines (always validate; always mirror).
4. Refit centroids, σ and — where data allows — the transition priors on the training split, then
   freeze them and publish the evaluation.

Until then, present outputs as heuristic guidance (the UI and docs do).
