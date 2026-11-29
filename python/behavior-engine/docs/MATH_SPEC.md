# Cadence engine — mathematical specification

This document describes exactly what `lib/behavior-engine` computes. The Python port in
`python/behavior-engine` implements the same equations and is checked against the TypeScript engine
by a parity test-suite.

## 1. Observation vector O_t ∈ [−1, 1]⁵ (one per message from the other person)

Tokens: lower-cased, URLs removed, split on characters that are not letters, marks, digits,
apostrophes or in-word hyphens; unspaced CJK runs are segmented by greedy longest match against
the lexicons. Tokenisation is pure and deterministic.

**Valence** v = tanh( Σᵢ sᵢ·mᵢ / √(n + 0.5) ), where sᵢ is the lexicon score of a sentiment word,
mᵢ = 1.35 if the previous token is an intensifier and × −0.75 if either of the two previous tokens is
a negator, emoji add ±0.45 / −0.50, and n is the number of scored items. Words inside neutral
expressions ("kind of", "sort of") are not scored. With no scored items v = 0.05. Terse replies
("k", "ok", "fine", "whatever", "sure.") are set to v = −0.35.

**Arousal** a = clip( −0.2 + 2·r + L, −1, 1 ) with
r = (0.34·E + 0.26·S + 0.24·U + 0.16·B) / Σw, where
- E = 1 − exp(−#“!” / 1.5) (saturating exclamation score),
- S = min(1, 4 × share of cased words of ≥ 2 letters written in capitals, acronyms excluded) — sentence-initial capitals do not count; caseless scripts score 0,
- U = min(1, #urgency words / (0.35·n)),
- B = burstiness = min(1, #their messages in the previous 10 minutes / 4),
- L = −0.35 for ≤ 4-token messages with no exclamation, urgency word or shouting.

A calm declarative message therefore sits at a = −0.2.

**Engagement** e = clip( (0.5·tanh(1.4(L/L̄ − 1)) + 0.25·q + 0.25·clip(−z/2.2, −1, 1)) / Σw ),
where L̄ = max(4, 0.6·mean length of their messages + 0.4·mean length of your last 3),
q ∈ {1, 0.7, −0.35, 0} is question reciprocity and z is the latency z-score:
z = (ln(1+Δt) − μ)/max(0.35, σ) over prior *response* latencies (your message → their reply);
fewer than two prior responses: z = (ln(1+Δt) − ln 301)/1.5. Messages that follow their own
previous message (bursts) get z = 0; they are captured by B instead.

**Directness** d = clip( 0.45 + I + C − 2.4·h − 0.15·[n ≤ 2] ), where I = 0.25 for an imperative
first word, C = 0.2 for ≥ 4 tokens with hedging ratio < 0.06, and h = hedges / n. Hedges are matched
on token sequences; a multi-word hedge counts 1.5, a single-word hedge 1, and no token is counted twice.

**Trust** τ = clip( (0.58·(2·LSM − 1) + 0.27·(2·O − 0.4) + 0.15·v) / Σw ), where O is the openness
score. LSM is Ireland & Pennebaker style matching over 9 function-word categories,
LSMₖ = 1 − |f₁ − f₂| / (f₁ + f₂ + 10⁻⁴), averaged over the categories at least one speaker uses
(their last 5 messages vs your last 5). Identical texts give 1. Before you have written anything,
LSM = 0.65.

All weights are user-tunable within the bounds in `lib/behavior-engine/validation.ts`; every weight
except the negation factor is non-negative, so the weighted means are always well defined.

## 2. Smoothing, anomaly and drift

S_t^short = α_s·O_t + (1 − α_s)·S_{t−1}^short (α_s = 0.5), S_t^base = α_b·O_t + (1 − α_b)·S_{t−1}^base
(α_b = 0.05), both initialised to O₁. Anomaly Δ = S^short − S^base. Note that with α_b = 0.05 the
first message still carries 0.95^(t−1) of the baseline weight (≈ 81 % after 5 messages), so the
baseline is provisional in short conversations.

Drift is the ordinary least-squares slope of S^short over the last W = 4 messages, **per message**
(not per unit of time), clipped to [−1, 1].

## 3. Archetypes

Five archetypes with centroids μ_k fitted as the class means of O_t on the seed calibration corpus
(`lib/behavior-engine/calibration-corpus.ts`, `npm run calibrate`). Membership probabilities are a
Gaussian soft assignment p_k ∝ exp(−‖S − μ_k‖² / 2σ²), σ = 1.15 (calibrated on the MELD development
split so that confidences match how often the label is right; see VALIDATION.md); the archetype is
argmax p_k and its confidence is that p_k. Because membership depends on distance, a weak signal is
not confidently assigned by its direction alone.

## 4. Transition model and policy

For your inferred reply strategy a (keyword heuristic) between two of their messages,
P(s′ | s, a) = (N₀(s,a,s′) + N(s,a,s′) + λ) / Σ_{s″}(N₀ + N + λ), with built-in prior pseudo-counts N₀
(≈ 4.6–5.5 per row), observed counts N from the current conversation and λ = 1. Transitions with no
reply of yours in between are not credited to any action (reported as `unattributedTransitions`).
`empiricalShare` = ΣN / (ΣN + Σ(N₀ + λ)) over the current state's rows shows how much of the model is
learned from the conversation rather than assumed.

Q(s, a) = Σ_{s′} P(s′ | s, a)·R_goal(s′) + ρ(s, a), a one-step expected reward (no horizon or
discounting), where ρ are four documented context adjustments:

| Term | Condition |
|---|---|
| +0.14 strategic_space | archetype = withdrawn and z > 1 |
| +0.14 deescalate_anchor | arousal drift > 0.08 and valence < −0.2 |
| +0.12 direct_clarify | goal = extract_clarity and arousal < 0.4 |
| −0.20 playful_reframe | archetype = volatile or trust < −0.35 |

The recommendation is argmax_a Q. `preferenceMargin` is the Q gap to the runner-up (shown as
"clear favourite" ≥ 0.10, "leaning" ≥ 0.04, otherwise "close call"). `confidence` = softmax(5·Q) is
kept for API compatibility but is not a probability of being right.

A custom Sandbox equation, when supplied, replaces Q with a user-defined sum/product of terms; its
`markov_utility` term is the Q above (including ρ).

## 5. Learned emotion evidence

Per word w and emotion e ∈ {anger, disgust, fear, joy, sadness, surprise, neutral}, trained on
GoEmotions with Ekman grouping:
λ̃(w,e) = log[(c_we+α)/(m_e+2α)] − log[(n_w−c_we+α)/(N−m_e+2α)] multiplied by n_w/(n_w+κ),
α = 0.5, κ = 20. Message logits z_e = log π_e + n^−0.25 Σ_w λ̃(w,e) (negated words ×0.25);
p = softmax(z). Emotion valence/arousal = Σ_e p_e·(v_e, a_e) with circumplex coordinates in
`lib/behavior-engine/emotion.ts`.

Valence fed into the state vector: v = (h·v_lex + 0.5·n_e·v_emo)/(h + 0.5·n_e), h = lexicon hits,
n_e = words with emotion evidence.

Policy: Q(s,a) gains ζ·Σ_e q_e·A[e][a] with q_e ∝ p_e/π_e (base-rate corrected), ζ = 0.2 and the
affinity table A in `lib/behavior-engine/signals.ts`.
