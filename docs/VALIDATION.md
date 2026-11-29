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

## Round 2: learned emotion evidence and an emotion-contingent policy

New in `lib/behavior-engine/emotion.ts` (built by `scripts/build-emotion-model.ts`, trained only on
GoEmotions, Apache-2.0, so it is commercially usable):

- **Emotion evidence field.** For every word and Ekman emotion e, a shrunken log-likelihood ratio
  λ̃(w,e) = log P(w|e)/P(w|¬e) · n_w/(n_w+κ). A message's emotion logits are
  z_e = log π_e + n^−γ Σ_w λ̃(w,e); κ = 20 and γ = 0.25 maximise GoEmotions-dev log-likelihood.
- **Circumplex projection.** Valence/arousal of the posterior: Σ_e p_e·(v_e, a_e) (Russell, 1980).
- **Evidence-weighted fusion.** v = (h·v_lexicon + β·n_e·v_emotion)/(h + β·n_e), β = 0.5 fitted on
  GoEmotions dev (Spearman 0.60 → 0.67 in-domain).
- **Salient emotion** for display: content words only, base-rate corrected, θ fitted on GoEmotions dev.
- **Emotion-contingent policy term** ζ·Σ_e q_e·A[e][a] (ζ = 0.2 fixed a priori, not fitted):
  distress → validation (Hill, 2014; Linehan, 1997), anger → de-escalation, joy →
  active-constructive responding (Gable et al., 2004), neutral/surprise → clarification.
- Evaluated and **rejected**: emotion evidence inside archetype classification (no gain on MELD dev),
  dropping function words entirely (hurts valence on spoken dialogue).

Held-out results (MELD test, ESConv last 30 %), versus the original engine:

| Test | Original | Now |
|---|---|---|
| Valence vs sentiment, Spearman | 0.16 | **0.30** [0.27, 0.33] |
| Valence pos-vs-neg AUC | 0.62 | **0.74** [0.72, 0.76] |
| Utterances with sentiment evidence | 32 % | **97 %** |
| Mood trajectory vs reported intensity drop | 0.03 (n.s.) | **0.11** [0.003, 0.22] |
| Next-turn mood change when the supporter followed Cadence, stratified by starting mood | — | **+0.056** [0.030, 0.083] |
| Seeker 1–5 rating when followed vs not | +0.02 (n.s.) | not significant (ratings near ceiling) |

The stratified reaction result is the first evidence that following Cadence's advice is associated
with better next-turn reactions. It is observational (supporters were not randomised) and relies on a
judgement mapping between ESConv strategies and Cadence actions.

## What this does *not* establish

- The seed-corpus labels (round 1) were written by the same people who designed the features; that
  corpus is tiny, synthetic and mostly English, so it shows internal consistency only.
- The public-dataset results (round 2) are English only (MELD is TV dialogue, ESConv is crowd-sourced
  support chat). Other languages are untested.
- Prior pseudo-counts, reward vectors and the policy adjustments are still expert judgement. The
  advice evidence above is an observational association, not a randomised test that following a
  recommendation improves outcomes.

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
