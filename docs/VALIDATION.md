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
  and recommends de-escalation, the repair preset moves from Guarded to warmer (its last message reads Receptive), the slow fade ends Guarded or
  Withdrawn, and ≥ 80 % of labelled seed messages are classified correctly.

## External validation on real labelled conversations

`bash scripts/validation/fetch-datasets.sh && npx tsx scripts/validation/evaluate.ts --split test --esconv holdout`
(full numbers: [validation-results.json](validation-results.json)). Tuning used only MELD train/dev
and the first 70 % of ESConv; the numbers below are on MELD **test** (3,400 utterances, TV
dialogue) and the held-out 30 % of ESConv (391 emotional-support chats). 95 % CIs are dialogue-level
bootstrap.

| Test | Result | Reading |
|---|---|---|
| Valence vs annotated sentiment | Spearman 0.21 [0.17, 0.24]; pos-vs-neg AUC 0.67 [0.64, 0.69] | Real but weak signal (was 0.16 / 0.62 before adding the VADER lexicon). |
| Arousal vs emotion-implied arousal (anger/fear/surprise vs neutral/sadness) | AUC 0.78 [0.76, 0.80] | Good. |
| Archetype vs emotion proxy (joy→Receptive, neutral→Analytical, fear→Guarded, sadness→Withdrawn, anger/disgust→Volatile) | macro-F1 0.28 vs 0.14 majority baseline | Better than chance; Guarded and Withdrawn are rarely detected from text alone. |
| Shift alerts vs real emotion shifts | AUC 0.52–0.58 | Near chance: anomaly/drift do not locate emotion changes turn by turn. |
| Inferred reply strategy vs annotated supporter strategy (ESConv) | κ 0.15, macro-F1 0.41 | Weak; use the API's explicit `strategy` tag when you know it. |
| Mood trajectory vs self-reported change in emotional intensity | Spearman 0.09 [−0.01, 0.20] | Not established. |
| Seeker rating when the supporter did what Cadence recommends vs not | +0.05 [−0.03, 0.13] on a 1–5 scale | **No measurable effect.** The advice is not shown to help. |

Changes made from this evaluation: VADER lexicon as English fallback (valence coverage 32 % → 54 %);
archetype σ re-calibrated on real data (0.25 → 1.15, so confidences are ~25–45 % instead of ~99 %);
centroids refit on the seed corpus (centroids fitted on MELD collapsed to near-identical vectors and
were rejected); more counselling cues for strategy inference (held-out κ 0.11 → 0.15).

Turn-to-turn persistence measured on MELD (`scripts/validation/transition-check.ts`) is higher for
negative states than the built-in priors assume (Volatile→Volatile 0.50 vs prior 0.29;
Analytical→Analytical 0.66 vs 0.49); the priors have not been changed yet.

Reference point: neural text models in declare-lab/conv-emotion reach roughly 0.6–0.67 weighted F1 on
MELD; Cadence's lightweight lexicon features are well below that.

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
